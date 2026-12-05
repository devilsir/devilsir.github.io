"""Local, read-only BLEND, FBX and glTF preview conversion for the asset catalog."""
import hashlib
import gzip
import zlib
import json
from urllib.parse import urlsplit,unquote
import os
from pathlib import Path
import re
import shutil
import struct
import subprocess
import tempfile
import threading

ROOT=Path(__file__).resolve().parent.parent
SCRIPT=Path(__file__).with_name("convert-blender.py")
KEY_VERSION="v4"
MAX_SOURCE_BYTES=384*1024**2
MAX_CACHE_BYTES=640*1024**2
MAX_CACHE_FILES=80
MAX_GLTF_BYTES=256*1024**2
WAIT=45
PRIVATE={"album-familia","album-world-stars","album-world-stars-android","silvinho","timbo-speaker","supabase"}
TIMEOUT=185
_GUARD=threading.Semaphore(1)

class ModelConversionError(Exception):
    def __init__(self,code,message):
        super().__init__(message)
        self.code=code

def _version_key(p):
    return tuple(int(x) for x in re.findall(r"\d+", p.parent.name)) or (0,)

def find_blender():
    configured=os.environ.get("CATALOGO_BLENDER")
    if configured:
        p=Path(configured.strip('"'))
        if p.is_file(): return p
    candidates=[]
    for key in ("ProgramW6432","ProgramFiles","ProgramFiles(x86)","LOCALAPPDATA"):
        home=os.environ.get(key)
        if not home: continue
        p=Path(home)
        for folder in (p/"Blender Foundation",p/"Programs"/"Blender Foundation",p/"Programs"/"Blender"):
            if not folder.is_dir(): continue
            candidates.extend(x for x in folder.glob("Blender */blender.exe") if x.is_file())
            direct=folder/"blender.exe"
            if direct.is_file(): candidates.append(direct)
    override=shutil.which("blender")
    if candidates:
        return max(candidates,key=_version_key)
    if override:
        return Path(override)
    raise ModelConversionError("unavailable","Para abrir BLEND ou FBX, instale o Blender ou defina CATALOGO_BLENDER com o caminho de blender.exe.")

def embedded_blend_thumbnail(source):
    """Return the authored thumbnail (PNG bytes), without starting Blender."""
    src=_validated(source)
    if src.suffix.lower()!=".blend":return None
    try:
        with src.open("rb") as f: magic=f.read(4)
        opener=open
        if magic.startswith(b"\x1f\x8b"):
            opener=gzip.open
        elif magic==b"\x28\xb5\x2f\xfd":
            from compression import zstd
            opener=zstd.open
        with opener(src,"rb") as f:
            h=f.read(12)
            if len(h)!=12 or h[:7]!=b"BLENDER":return None
            if h[7:12]==b"17-01":
                if not re.fullmatch(rb"v[0-9]{4}",f.read(5)):return None
                step,off,end,fmt=32,16,"<","q"
            elif h[7:8] in {b"-",b"_"} and re.fullmatch(rb"[vV][0-9]{3}",h[8:]):
                step,off,end,fmt=(24 if h[7:8]==b"-" else 20),4,("<" if h[8:9]==b"v" else ">"),"i"
            else:return None
            for _ in range(16):
                code=f.read(step)
                if len(code)!=step:return None
                size=struct.unpack_from(end+fmt,code,off)[0]
                if size<0 or size>8*1024**2:return None
                if code[:4]==b"TEST":
                    wh=f.read(8)
                    if len(wh)!=8:return None
                    w,h=struct.unpack(end+"II",wh)
                    if not (2<=w<=1024 and 2<=h<=1024 and 8+4*w*h==size):return None
                    raw=f.read(size-8)
                    if len(raw)!=size-8:return None
                    sample=range(0,len(raw),4*max(1,w*h//32768))
                    colors=set()
                    seen=lit=0
                    for i in sample:
                        r,g,b,a=raw[i:i+4]
                        if a<24:continue
                        seen+=1
                        if max(r,g,b)>24:lit+=1
                        colors.add((r>>4,g>>4,b>>4))
                    if seen<max(16,len(sample)//150) or lit<16 or len(colors)<5:return None
                    stride=w*4
                    rowdata=b"".join(b"\x00"+raw[row*stride:(row+1)*stride] for row in range(h-1,-1,-1))
                    def chunk(kind,data):
                        return struct.pack(">I",len(data))+kind+data+struct.pack(">I",zlib.crc32(kind+data))
                    return b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",w,h,8,6,0,0,0))+chunk(b"IDAT",zlib.compress(rowdata))+chunk(b"IEND",b"")
                if code[:4] not in {b"REND",b"GLOB"}:return None
                f.seek(size,os.SEEK_CUR)
    except (OSError,ValueError,struct.error,ImportError,EOFError):
        return None
    return None


def _stat_key(p):
    s=p.stat()
    return (s.st_size,s.st_mtime_ns)

def preflight_gltf(src):
    """Preflight companion resources before starting the Blender importer."""
    with src.open("rb") as f:
        if src.suffix.lower()==".glb":
            magic,version,total,n,kind=struct.unpack("<4sIIII",f.read(20))
            if magic!=b"glTF" or version!=2 or total!=src.stat().st_size or kind!=0x4e4f534a or n>32*1024**2:
                raise ValueError("Cabeçalho GLB inválido")
            doc=json.loads(f.read(n))
        else:
            doc=json.loads(f.read(32*1024**2))
    for group in ("buffers","images"):
        for item in doc.get(group,[]):
            uri=item.get("uri")
            if not uri or uri.startswith("data:"):continue
            u=urlsplit(uri)
            if u.scheme or u.netloc or u.query or u.fragment or not u.path or "\\" in unquote(u.path):
                raise ModelConversionError("invalid","O modelo glTF referencia recursos externos ao repositório.")
            p=(src.parent/unquote(u.path)).resolve()
            if not p.is_relative_to(ROOT) or any(x.startswith(".") or x.casefold() in PRIVATE for x in p.relative_to(ROOT).parts):
                raise ModelConversionError("invalid","O modelo glTF referencia recursos externos ao repositório.")

def preflight_blend(src):
    """Check BLEND block headers before letting Blender load linked datablocks."""
    with src.open("rb") as f:
        magic=f.read(4)
    opener=open
    if magic.startswith(b"\x1f\x8b"):
        opener=gzip.open
    elif magic==b"\x28\xb5\x2f\xfd":
        try:
            from compression import zstd
            opener=zstd.open
        except ImportError as err:
            raise ModelConversionError("unavailable","A prévia BLEND comprimida requer Python 3.14 ou superior.") from err
    # Header variants: Blender's BLO_core_blend_header.hh and BLO_core_bhead.hh.
    with opener(src,"rb") as f:
        h=f.read(12)
        if len(h)!=12 or h[:7]!=b"BLENDER":raise ValueError()
        if h[7:12]==b"17-01":
            extra=f.read(5)
            if len(extra)!=5 or not re.fullmatch(rb"v[0-9]{4}",extra):raise ValueError()
            step,off,fmt=32,16,"<q"
        elif h[7:8] in {b"-",b"_"} and re.fullmatch(rb"[vV][0-9]{3}",h[8:]):
            step,off,fmt=(24 if h[7:8]==b"-" else 20),4,("<i" if h[8:9]==b"v" else ">i")
        else:
            raise ValueError("Formato BLEND não reconhecido")
        total=0
        while True:
            head=f.read(step)
            if len(head)!=step:raise ValueError("BLEND incompleto")
            code=head[:4]
            if code in {b"LI\x00\x00",b"\x00\x00IL",b"LIBR",b"RBIL"}:
                raise ModelConversionError("invalid","Este BLEND contém bibliotecas vinculadas. Faça uma versão com os dados locais para pré-visualizar.")
            size=struct.unpack_from(fmt,head,off)[0]
            if code==b"ENDB":return
            total+=step+size
            if size<0 or total>1400*1024**2:
                raise ModelConversionError("invalid","O conteúdo descomprimido é grande demais para esta prévia.")
            f.seek(size,os.SEEK_CUR)

def _validated(source):
    try:
        src=Path(source).resolve(strict=True)
        rel=src.relative_to(ROOT)
        if (not src.is_file() or src.suffix.lower() not in {".blend",".fbx",".glb",".gltf"}
            or any(not s or s.startswith(".") or s.casefold() in PRIVATE for s in rel.parts)):
            raise ValueError()
        if src.stat().st_size>MAX_SOURCE_BYTES:
            raise ModelConversionError("invalid","O original é grande demais para converter automaticamente nesta prévia.")
        return src
    except (OSError,ValueError,RuntimeError,struct.error,AttributeError,TypeError) as err:
        raise ModelConversionError("invalid","Este arquivo não pode ser convertido pelo catálogo.") from err

def _valid_file(path):
    try:
        new_size=path.stat().st_size
        if not 20<=new_size<=MAX_GLTF_BYTES:return False
        with path.open("rb") as stream:
            hdr=stream.read(12)
        return struct.unpack("<4sII",hdr)==(b"glTF",2,new_size)
    except (OSError,struct.error):
        return False

def _trim(cache,keep):
    found=[]
    for p in cache.glob("*.glb"):
        if p.is_symlink():continue
        try:
            s=p.stat()
            found.append((s.st_mtime,p,s.st_size))
        except OSError: pass
    total=sum(x[2] for x in found)
    count=len(found)
    for _,p,size in sorted(found):
        if total<=MAX_CACHE_BYTES and count<=MAX_CACHE_FILES:break
        if p==keep:continue
        try:
            p.unlink();total-=size;count-=1
        except OSError:pass

def convert(source):
    """Convert a server-authorized Path; result is transient, never change source."""
    src=_validated(source)
    blender=find_blender()
    sig=_stat_key(src)
    repo_tag=hashlib.sha256(os.fsencode(str(ROOT))).hexdigest()[:14]
    cache=Path(tempfile.gettempdir())/("catalogo-assets-modelos-"+repo_tag)
    cache.mkdir(parents=True,exist_ok=True)
    key=str((KEY_VERSION,str(src),sig,src.parent.stat().st_mtime_ns,str(blender),_stat_key(blender),_stat_key(SCRIPT))).encode("utf-8")
    dst=cache/(hashlib.sha256(key).hexdigest()+".glb")
    if _valid_file(dst):return dst
    if not _GUARD.acquire(timeout=WAIT):
        raise ModelConversionError("busy","O Blender está preparando outra prévia. Tente novamente em instantes.")
    try:
        if _valid_file(dst):return dst
        try:
            if src.suffix.lower()==".blend":
                preflight_blend(src)
            elif src.suffix.lower() in {".glb",".gltf"}:
                preflight_gltf(src)
        except (OSError,ValueError,RuntimeError,struct.error,AttributeError,TypeError,EOFError) as err:
            raise ModelConversionError("invalid","O conteúdo do modelo não pôde ser validado para conversão local.") from err
        with tempfile.TemporaryDirectory(prefix="job-",dir=cache) as work:
            tmp=Path(work)/"modelo.glb"
            env=os.environ.copy()
            for key in ("BLENDER_USER_CONFIG","BLENDER_USER_SCRIPTS","BLENDER_USER_DATAFILES","BLENDER_USER_EXTENSIONS"):
                env[key]=str(Path(work)/key.lower())
            args=[str(blender),"--background","--factory-startup","--disable-autoexec","--python-exit-code","2","--python",str(SCRIPT),"--",str(src),str(tmp),str(ROOT)]
            try:
                with (Path(work)/"blender.log").open("wb") as logs:
                    rr=subprocess.run(args,stdin=subprocess.DEVNULL,stdout=logs,stderr=subprocess.STDOUT,timeout=TIMEOUT,env=env,cwd=work,
                       creationflags=getattr(subprocess,"CREATE_NO_WINDOW",0)|getattr(subprocess,"BELOW_NORMAL_PRIORITY_CLASS",0))
            except subprocess.TimeoutExpired as err:
                raise ModelConversionError("timeout","O Blender não terminou a prévia a tempo.") from err
            except OSError as err:
                raise ModelConversionError("unavailable","Não consegui iniciar o Blender para gerar a prévia.") from err
            if rr.returncode or not _valid_file(tmp):
                msg=""
                with (Path(work)/"blender.log").open("rb") as log:
                    log.seek(max(0,os.fstat(log.fileno()).st_size-16384))
                    msg=log.read().decode("utf-8","replace")
                if "CATALOGO:EXTERNAL" in msg:
                    raise ModelConversionError("invalid","O modelo referencia recursos externos ao repositório. Abra o original no Blender.")
                if "CATALOGO:EMPTY" in msg:
                    raise ModelConversionError("invalid","O arquivo não tem uma malha visível para a prévia.")
                raise ModelConversionError("failed","O Blender não conseguiu converter este arquivo para uma prévia GLB.")
            if _stat_key(src)!=sig:
                raise ModelConversionError("busy","O original mudou enquanto a prévia era preparada. Tente novamente.")
            os.replace(tmp,dst)
        _trim(cache,dst)
        return dst
    finally:
        _GUARD.release()
