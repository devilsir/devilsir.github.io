from pathlib import Path
from urllib.parse import urlsplit, unquote, quote, parse_qs
from html.parser import HTMLParser
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from collections import Counter
import argparse, json, os, re, shutil, stat, struct, threading, time, webbrowser

CENTRAL_FILES={'index.html','index.css','index.js','pwa-install.js','private-assets-sw.js','manifest.webmanifest','favicon.ico'}
APP=Path(__file__).resolve().parent
ROOT=APP.parent
SKIP={'.git','.github','node_modules','dist','__pycache__','tests','test','backups','backup','.venv','supabase'}
PRIVATE={'album-familia','album-world-stars','album-world-stars-android','silvinho','timbo-speaker'}
FORMATS={**dict.fromkeys('png jpg jpeg webp avif gif svg bmp ico apng heic tif tiff psd'.split(),'2D'),
         **dict.fromkeys('glb gltf fbx obj stl ply blend babylon dae usdz vox'.split(),'3D'),
         **dict.fromkeys('mp4 webm mov m4v ogv'.split(),'Vídeo'),
         **dict.fromkeys('mp3 wav flac ogg opus m4a aac'.split(),'Áudio')}
class Cards(HTMLParser):
    def __init__(self):
        super().__init__(); self.cards=[]; self.names={}; self.current=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and 'project-link' in (a.get('class') or '').split():
            self.current=a; self.cards.append(a)
        if tag=='h2' and self.current and a.get('id'):
            self.h=a['id']; self.names[self.h]=''
    def handle_data(self,s):
        if getattr(self,'h',None): self.names[self.h]+=s
    def handle_endtag(self,tag):
        if tag=='h2': self.h=None
        if tag=='a': self.current=None

def allowed_parts(parts):
    return all(x and not x.startswith('.') and x.lower() not in SKIP|PRIVATE and ':' not in x and '\\' not in x for x in parts)
def plain(path):
    try:
        s=path.lstat(); return not (path.is_symlink() or getattr(s,'st_file_attributes',0)&getattr(stat,'FILE_ATTRIBUTE_REPARSE_POINT',0))
    except OSError: return False
def clean(parts):
    p=ROOT
    for x in parts:
        p=p/x
        if not plain(p): return None
    return p
def url(path): return '/'+quote(path,safe='/')
from functools import lru_cache

def discover():
    return {k:dict(v) for k,v in read_cards((ROOT/"index.html").stat().st_mtime_ns).items()}

@lru_cache(maxsize=2)
def read_cards(revision):
    p=Cards(); p.feed((ROOT/'index.html').read_text(encoding='utf-8-sig'))
    projects={}
    for a in p.cards:
        h=urlsplit(a.get('href') or '')
        if h.scheme or h.netloc or 'nofollow' in (a.get('rel') or '').split(): continue
        parts=tuple(x for x in unquote(h.path).split('/') if x and x!='.')
        if not parts or not allowed_parts(parts): continue
        f=clean(parts)
        if f and f.is_file() and f.name.lower().endswith('.html'): parts=parts[:-1]; f=f.parent
        if not parts or not f or not f.is_dir(): continue
        name=p.names.get((a.get('aria-labelledby') or ' ').split(' ')[0],'').strip() or parts[-1]
        projects['/'.join(parts)]={'id':'/'.join(parts),'name':name,'url':url('/'.join(parts))+'/'}
    return projects
def walk(folder):
    for current, dirs, files in os.walk(folder,followlinks=False):
        here=Path(current)
        dirs[:]=sorted(d for d in dirs if allowed_parts([d]) and plain(here/d))
        for n in sorted(files):
            f=here/n
            if allowed_parts([n]) and plain(f): yield f
SIG={
 '3D por código': re.compile(r'THREE\.|three/module|three\.module|@babylonjs|BABYLON\.|WebGLRenderer|<model-viewer|react-three',re.I),
 'Canvas / 2D':re.compile(r"""getContext\(\s*['"]2d|drawImage\(|\bPhaser\b|\bPIXI\b""",re.I),
 'Animação CSS/SVG':re.compile(r'@keyframes\s|\banimateTransform\b|\bgsap\.',re.I),
 'Movimento por código':re.compile(r'requestAnimationFrame\b|\.animate\(',re.I)}
def safe_path_exists(source):
    parts=tuple(source.split('/'))
    if not allowed_parts(parts): return False
    f=clean(parts)
    return bool(f and f.is_file())

def enrich_credits(rows):
    path=APP/'asset-credits.json'
    records=json.loads(path.read_text(encoding='utf-8')) if path.is_file() and plain(path) else []
    if not isinstance(records,list): records=[]
    records=sorted((r for r in records if isinstance(r,dict) and isinstance(r.get('prefix'),str)),key=lambda r:len(r['prefix']),reverse=True)
    for x in rows:
        rel=x['path'].casefold()
        picked=None
        for r in records:
            key=r['prefix'].casefold().rstrip('/')
            if key and (rel==key or rel.startswith(key+'/')):
                picked=r;break
        if picked:
            x['credit']={k:picked[k] for k in ('author','source','license','note') if isinstance(picked.get(k),str)}
        elif x.get('project')=='simoens-vidrarias':
            x['credit']={'author':'Lucas Xavier Nardelli e equipe SiMoEns / Química Visual (UFV)','source':x['url'],'note':'Catálogo de Vidrarias criado por Lucas Xavier Nardelli em colaboração com a equipe SiMoEns.'}
        elif x.get('project') in {'simoens-xadrez','simoens-gemas'}:
            x['credit']={'author':'Equipe SiMoEns / Química Visual (UFV)','source':x['url']}
        else:
            x['credit']={'author':'Lucas Xavier Nardelli'}

def read_model_clips(f,ext):
    if ext not in {'glb','gltf'}: return None
    try:
        if ext=='glb':
            with f.open('rb') as h:
                magic,v,_,length,typ=struct.unpack('<4sIIII',h.read(20))
                if magic!=b'glTF' or v!=2 or typ!=0x4e4f534a or length>4_000_000: return None
                raw=h.read(length)
        else:
            if f.stat().st_size>4_000_000: return None
            raw=f.read_bytes()
        j=json.loads(raw)
        return [str(a.get('name') or f'Animação {i+1}') for i,a in enumerate(j.get('animations',[])) if isinstance(a,dict)]
    except (OSError,ValueError,struct.error,TypeError,AttributeError): return None

def inventory(report=None):
    projects=discover(); rows=[]
    roots={**projects,'capas-projetos':{'id':'capas-projetos','name':'Capas da Central','url':''}}
    total=len(roots)+1  # Uma etapa por pasta, mais a integração dos modelos e créditos.
    if report: report(0,total)
    for done,(key,p) in enumerate(roots.items(),1):
        base=ROOT/key; req=Counter(); examples={}
        for f in walk(base):
            rel=f.relative_to(ROOT).as_posix()
            if any(rel.startswith(k+'/') for k in projects if k!=key and k.startswith(key+'/')): continue
            ext=f.suffix.lower().lstrip('.')
            if ext in FORMATS:
                try: info=f.stat(); size=info.st_size
                except OSError: continue
                row=dict(id=rel,name=f.stem,path=rel,url=url(rel),project=key,kind=FORMATS[ext],format=ext,size=size,revision=info.st_mtime_ns//1000000)
                motions=read_model_clips(f,ext)
                if motions is not None: row['clips']=motions
                rows.append(row)
            elif ext in {'html','js','ts','mjs','css','jsx','tsx'} and not re.search(r'(^|/)(vendor|vendors|libs|third.party)/|\.min\.',rel,re.I):
                try:
                    with f.open('rb') as handle: src=handle.read(384000).decode('utf-8','replace')
                except OSError: continue
                for label,pat in SIG.items():
                    if pat.search(src):
                        req[label]+=1; examples.setdefault(label,rel)
                if re.search(r"""['"]Z2xURg[A-Za-z0-9+/]{40}""",src):
                    rows.append(dict(id=rel+'#embedded',name=f.stem+' · 3D embutido',path=rel,url=p['url'],project=key,kind='Em código',format='GLB embutido',note='Modelo embutido no código. Abra no projeto de origem.'))
        p['signals']=dict(req)
        if req:
            rows.append(dict(id=key+'#runtime',name=p['name'],path=examples[next(iter(req))],url=p['url'],project=key,kind='Em código',format=' / '.join(req),note='Indícios encontrados no código. A cena roda no projeto, não é um arquivo independente.'))
        if report: report(done,total)
    ww='Wonder World'
    if ww in projects:
        files=['src/ui/CatalogModels.js','src/ui/CatalogScenery.js']
        for sub in files:
            f=ROOT/ww/sub
            if not f.is_file() or not plain(f): continue
            src=f.read_text(encoding='utf-8')
            found={}
            for line in src.splitlines():
                for ident,name in re.findall(r'(?:asset\(|fixture\(|scenery\(|\[)\s*"([\w-]+)"\s*,\s*"([^"]+)"',line):
                    if re.search(r'(?:asset\(|fixture\(|scenery\(|structures|^\s*\[|\.{3}\[)',line): found.setdefault(ident,name)
            for ident,name in found.items():
                actions={'door':['Abrir e fechar'],'chest':['Abrir e fechar'],'cabinet':['Abrir e fechar'],'torch-model':['Acender e apagar'],'player':['Caminhar com a tocha'],'noah':['Andar'],'mannequin':['Perseguir'],'mannequin-burned':['Perseguir'],'crawler':['Preparar e investir'],'watcher':['Preparar e investir'],'bruiser':['Preparar e investir'],'body':['Varredura'],'mimic':['Revelação'],'jesse':['Sair da caixa'],'experiment':['Preparar e golpear'],'junction':['Abrir e fechar'],'safety-case':['Abrir e fechar'],'flicker-light':['Oscilação'],'checkpoint':['Pulso de ativação']}
                rows.append(dict(id=ww+'#catalog-'+ident,name=name,path=ww+'/'+sub,url=projects[ww]['url'],project=ww,kind='Em código',format='Catálogo 3D nativo',adapter=ident,clips=actions.get(ident,[]),note='Montado diretamente pelo código do jogo. Não é um GLB separado.'))
        native_sources=[('ParkingCar.js','PARKING_CAR_VARIANTS','car'),('WorldBuilder.js','ITEM_CATALOG','item')]+[(f'Chapter{i}World.js',f'CHAPTER{i}_ITEMS','item') for i in range(2,6)]
        for filename,constant,group in native_sources:
            sub='src/world/'+filename
            src=ROOT/ww/sub
            if not src.is_file() or not plain(src): continue
            code=src.read_text(encoding='utf-8')
            m=re.search(r'export const '+constant+r'\s*=\s*[\[\{]([\s\S]*?)^\s*[\]\}];',code,re.M)
            if not m: continue
            for ident,name in re.findall(r'\bid:\s*"([\w-]+)"\s*,\s*name:\s*"([^"]+)"',m.group(1)):
                if ident in {'torch','replacementTorch'}: continue
                if group=='car':
                    ident='car' if ident=='sedan' else 'car-'+ident
                    clips=['Abrir e fechar','Faróis']
                else: clips=['Inspecionar','Coletar','Repouso']
                rows.append(dict(id=ww+'#catalog-'+ident,name=name,path=ww+'/'+sub,url=projects[ww]['url'],project=ww,kind='Em código',format='Catálogo 3D nativo',adapter=ident,clips=clips,note='Modelo nativo do Wonder World.'))
    for project,src,registry in [
       ('QuimiCraft','js/vehicle-models.js',{'cart':'Carrinho','drill':'Perfuratriz','bucket':'Caçamba','glider':'Planador','dinghy':'Bote','boat':'Barco','ship':'Navio','speedboat':'Lancha','dinghy_tractor':'Bote com rodas','boat_tractor':'Barco com rodas','ship_tractor':'Navio com rodas','speedboat_tractor':'Lancha com rodas'}),
       ('BackRooms','engine/entity/stalker.js',{'stalker-fallback':'Stalker · modelo procedural'})]:
        parts=tuple((project+'/'+src).split('/'))
        source=clean(parts) if project in projects else None
        if source and source.is_file():
            for ident,name in registry.items():
                rows.append(dict(id=project+'#'+ident,name=name,path='/'.join(parts),url=projects[project]['url'],project=project,kind='Em código',format='Prévia procedural',adapter=ident,clips=['Animação do modelo'],note='Prévia montada diretamente pelo código original; os controles da prévia não alteram o jogo.'))
    for project,manifest,default_kind in [
        ('animacoes/hotel-alchy','proc-hotel.json','3D'),
        ('animacoes/rpg_raio_atomico','proc-raio.json','2D')
    ]:
        f=APP/manifest
        if project not in projects or not f.is_file() or not plain(f): continue
        for x in json.loads(f.read_text(encoding='utf-8')):
            if not isinstance(x,dict): continue
            ident=x.get('id',''); source=x.get('source','')
            if not isinstance(ident,str) or not ident or not isinstance(source,str) or not source.startswith(project+'/'): continue
            if not safe_path_exists(source): continue
            kind=x.get('kind',default_kind)
            if kind not in {'2D','3D','Em código'}: kind=default_kind
            rows.append(dict(id=project+'#'+ident,name=x.get('name') or ident,path=source,url=projects[project]['url'],project=project,kind=kind,format='Modelo procedural' if kind=='3D' else 'Desenho procedural',adapter=ident,clips=x.get('clips') or [],note='Prévia criada pelo código original deste projeto.'))
    quimi=APP/'proc-quimicraft.json'
    qnative=APP/'proc-quimicraft-native.json'
    if 'QuimiCraft' in projects and qnative.is_file() and plain(qnative):
        native_rows=json.loads(qnative.read_text(encoding='utf-8'))
        if native_rows:
            rows=[row for row in rows if not (row['project']=='QuimiCraft' and row.get('adapter'))]
        for asset in native_rows:
            ident=asset['id']
            rows.append(dict(id='QuimiCraft#native-'+ident,name=asset['name'],path='QuimiCraft/js/game.js',url=projects['QuimiCraft']['url'],project='QuimiCraft',
                kind='Em código',format='Modelo 3D nativo',adapter=ident,nativeQuimi=True,
                category=asset['category'],faction=asset['faction'],alias=asset['alias'],
                clips=asset['clips'],hasMotion=asset['hasMotion'],note=asset['detail'] or 'Modelo do catálogo original do QuimiCraft.'))
    elif 'QuimiCraft' in projects and quimi.is_file() and plain(quimi):
        for asset in json.loads(quimi.read_text(encoding='utf-8')):
            source=asset.get('source','')
            if not isinstance(source,str) or not source.startswith('QuimiCraft/') or not safe_path_exists(source):continue
            ident=asset['id']
            rows.append(dict(id='QuimiCraft#'+ident,name=asset['name'],path=source,url=projects['QuimiCraft']['url'],project='QuimiCraft',kind='Em código',format='Veículo procedural',adapter=ident,clips=asset.get('clips',[]),note=asset.get('note') or 'Veículo nativo do QuimiCraft.'))
    demo=APP/'simoens-vidrarias'/'inventory.json'
    if demo.is_file():
        key='simoens-vidrarias'
        source='https://quimicavisualufv.github.io/Quimica-Visual/Ensino/Animacao/catalogo-de-vidrarias-animado/'
        roots[key]={'id':key,'name':'Vidrarias e Equipamentos · SiMoEns','url':source,'signals':{'3D por código':1}}
        for i in json.loads(demo.read_text(encoding='utf-8')):
            rows.append(dict(id=key+'#'+i['id'],name=i['name'],path='catalogo-assets/simoens-vidrarias/assets/vidrarias-native.js',url=source,project=key,kind='Em código',format='3D procedural SiMoEns',adapter=i['id'],clips=i['clips'],note='Modelo original do Catálogo de Vidrarias do SiMoEns, salvo localmente. Não é um arquivo GLB.'))
    gems=APP/'simoens-gemas'/'gemas.json'
    if gems.is_file() and plain(gems):
        key='simoens-gemas'
        source='https://quimicavisualufv.github.io/Quimica-Visual/Ensino/Animacao/gemviewer/'
        roots[key]={'id':key,'name':'Gemas · SiMoEns','url':source,'signals':{'3D por código':1}}
        for gem in json.loads(gems.read_text(encoding='utf-8')):
            shades=gem['colors']
            rows.append(dict(id=key+'#'+gem['id'],name=gem['name'],path='catalogo-assets/simoens-gemas/geometry.mjs',
                             url=source,project=key,kind='3D',format='Gema procedural',adapter=gem['id'],
                             alias=' '.join(v['name'] for v in shades),note=f"{len(shades)} cores / variedades do modelo original. Escolha uma no visualizador."))
    xadrez=APP/'simoens-xadrez'/'inventory.json'
    if xadrez.is_file() and plain(xadrez):
        key='simoens-xadrez'
        source='https://quimicavisualufv.github.io/Quimica-Visual/Ensino/jogo/xadrez-quimico/'
        roots[key]={'id':key,'name':'Xadrez Químico · SiMoEns','url':'/catalogo-assets/simoens-xadrez/','origin':source,'signals':{'Vista procedural':1}}
        for asset in json.loads(xadrez.read_text(encoding='utf-8')):
            ident=asset['id']
            local=asset.get('source','catalogo-assets/simoens-xadrez/preview.html')
            if not isinstance(local,str) or not local.startswith('catalogo-assets/simoens-xadrez/') or not safe_path_exists(local):
                local='catalogo-assets/simoens-xadrez/preview.html'
            kind=asset.get('kind','3D').split(' ',1)[0]
            if kind not in {'2D','3D','Em código'}:kind='2D'
            row=dict(id=key+'#'+ident,name=asset['name'],path=local,url=source,project=key,kind=kind,format='Peça de xadrez',adapter=ident,clips=asset.get('clips',[]),note=asset.get('note') or 'Peça e movimentos do Xadrez Químico. A movimentação no tabuleiro não é uma simulação da vidraria.')
            still='catalogo-assets/simoens-xadrez/posters/'+ident+'.webp'
            if safe_path_exists(still):row['poster']=url(still)
            rows.append(row)
    back=APP/'proc-backrooms.json'
    if 'BackRooms' in projects and back.is_file() and plain(back):
        originals={r['path']:r for r in rows if r.get('project')=='BackRooms' and r.get('kind')=='3D' and not r.get('adapter')}
        for asset in json.loads(back.read_text(encoding='utf-8')):
            source=asset.get('source','')
            if not isinstance(source,str) or not source.startswith('BackRooms/') or not safe_path_exists(source):continue
            ident=asset['id']
            old=originals.get(source)
            fields=dict(adapter=ident,assetUrl=url(source),note=asset.get('note') or 'Prévia do BackRooms com materiais e animações usadas no jogo.')
            if asset.get('clips'):fields['clips']=asset['clips']
            if old:old.update(fields)
            else:rows.append(dict(id='BackRooms#'+ident,name=asset['name'],path=source,url=projects['BackRooms']['url'],project='BackRooms',kind='3D',format='Modelo nativo',**fields))
    native_back=APP/'proc-backrooms-catalog.json'
    if 'BackRooms' in projects and native_back.is_file() and plain(native_back):
        for asset in json.loads(native_back.read_text(encoding='utf-8')):
            source=asset.get('source','')
            ident=asset.get('id','')
            if not isinstance(ident,str) or not ident.startswith('br-native:') or not isinstance(source,str) or not source.startswith('BackRooms/') or not safe_path_exists(source): continue
            kind='Em código'
            fields=dict(name=asset['name'],category=asset['category'],adapter=ident,nativeBack=True,kind=kind,format='Modelo 3D nativo',
                        clips=asset.get('clips',[]),hasMotion=asset.get('hasMotion',False),note=asset.get('note') or 'Prévia do catálogo original do BackRooms.')
            if ident=='br-native:entity:jerry':
                original=next((r for r in rows if r['path']=='BackRooms/models/arara_azul.glb'),None)
                if original:
                    fields.update(name='Jerry · Arara-azul com poleiro',kind='3D',assetUrl=url(source),
                        note='Prévia original do jogo, com a arara texturizada e o poleiro. O GLB baixado contém apenas a ave: o jogo monta o poleiro separadamente.')
                    original.update(fields)
                    continue
            rows.append(dict(id='BackRooms#'+ident,path=source,url=projects['BackRooms']['url'],project='BackRooms',**fields))
    if (ROOT/'model.glb').is_file() and plain(ROOT/'model.glb'):
        roots['@raiz']={'id':'@raiz','name':'Arquivos visuais da raiz','url':'','signals':{}}
        f=ROOT/'model.glb'; rows.append(dict(id=f.name,name=f.stem,path=f.name,url=url(f.name),project='@raiz',kind='3D',format='glb',size=f.stat().st_size,note='Arquivo da raiz; confira a origem antes de reutilizar.'))
    legacy={
       'BackRooms/models/jerry_flying.glb':('Papagaio voador · modelo antigo','Modelo low-poly com um clipe de voo. As cores são pintadas nos vértices: o arquivo não usa mapa de textura. A arara atual do jogo é outro modelo.'),
       'BackRooms/models/jerry_macaw.glb':('Arara no poleiro · modelo antigo','Arquivo antigo com poleiro e textura embutida. Não tem clipes de animação.'),
       'BackRooms/models/jerry_procedural.glb':('Jerry procedural · ave e poleiro (GLB)','O arquivo contém a ave e o poleiro juntos, com materiais e texturas próprias. Esta exportação GLB é estática; a versão abaixo reproduz os movimentos no código do jogo.'),
       'BackRooms/models/arara_azul.blend':('Arara-azul · fonte do Blender','Projeto-fonte da ave. O poleiro da cena do jogo é montado separadamente; para ver a combinação original, abra a prévia do Jerry no poleiro.'),
    }
    for x in rows:
        if x['path'] in legacy:
            x['name'],x['note']=legacy[x['path']]
            x['relatedJerry']=True
            if x['path']=='BackRooms/models/arara_azul.blend' and safe_path_exists('BackRooms/models/arara_azul.glb'):
                # The paired export has the original Blender procedural materials baked to maps.
                x['previewModel']=url('BackRooms/models/arara_azul.glb')
                x['previewRevision']=(ROOT/'BackRooms/models/arara_azul.glb').stat().st_mtime_ns//1000000
                x['clips']=read_model_clips(ROOT/'BackRooms/models/arara_azul.glb','glb') or []
                x['note']='Arquivo-fonte do Blender. A miniatura e a prévia usam a exportação texturizada da mesma ave; a cena completa, com o galho do Blender, está no arquivo original.'
    rows=list({r['id']:r for r in rows}.values())
    enrich_credits(rows)
    for p in roots.values(): p['counts']=dict(Counter(r['kind'] for r in rows if r['project']==p['id']))
    return {'version':1,'projectCount':len(projects),'projects':list(roots.values()),'assets':rows}

_catalog_cache=(0,None)
_catalog_lock=threading.Lock()
def catalog_bytes(refresh=False,report=None):
    global _catalog_cache
    with _catalog_lock:
        stamp,value=_catalog_cache
        if refresh or value is None or time.monotonic()-stamp>60:
            value=json.dumps(inventory(report),ensure_ascii=False).encode('utf-8')
            _catalog_cache=(time.monotonic(),value)
        return value

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**k): super().__init__(*a,directory=str(ROOT),**k)
    def end_headers(self):
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Cache-Control','no-cache' if self.path.startswith('/catalogo-assets/') else 'private, max-age=45')
        super().end_headers()
    def list_directory(self,path): self.send_error(404); return None
    def send_json(self,status,body):
        b=json.dumps(body,ensure_ascii=False).encode('utf-8')
        self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def model_preview(self,embedded=False):
        if self.headers.get('X-Catalog-Preview')!='1' or self.headers.get('Sec-Fetch-Site','none') not in {'same-origin','none'}:
            return self.send_json(403,{'message':'A prévia deve ser aberta pelo catálogo local.'})
        args=parse_qs(urlsplit(self.path).query)
        parts=tuple(args.get('path',[''])[0].split('/'))
        rel='/'.join(parts)
        if not allowed_parts(parts) or not (rel=='model.glb' or any(rel.startswith(x+'/') for x in discover())):
            return self.send_json(404,{'message':'O arquivo não pertence aos projetos públicos do catálogo.'})
        src=clean(parts)
        if not src or not src.is_file() or src.suffix.lower() not in {'.fbx','.blend','.glb','.gltf'}:
            return self.send_json(404,{'message':'Arquivo de modelo indisponível.'})
        try:
            from model_convert import convert,ModelConversionError
        except ImportError:
            return self.send_json(503,{'message':'Conversor local indisponível.'})
        try:
            if embedded:
                if src.suffix.lower()!='.blend':return self.send_json(404,{'message':'Sem miniatura embutida.'})
                from model_convert import embedded_blend_thumbnail
                png=embedded_blend_thumbnail(src)
                if not png:return self.send_json(404,{'message':'Sem miniatura embutida utilizável.'})
                self.send_response(200);self.send_header('Content-Type','image/png');self.send_header('Content-Length',str(len(png)));self.end_headers();self.wfile.write(png);return
            f=convert(src)
            with f.open('rb') as h:
                self.send_response(200);self.send_header('Content-Type','model/gltf-binary');self.send_header('Content-Length',str(f.stat().st_size));self.end_headers();shutil.copyfileobj(h,self.wfile)
        except ModelConversionError as e:
            details={'unavailable':'Blender não encontrado neste computador.','invalid':'Modelo inválido ou incompatível.','busy':'Conversor ocupado. Tente de novo.','timeout':'O modelo demorou demais para abrir.','failed':'O Blender não conseguiu preparar a prévia.'}
            return self.send_json(503 if e.code in {'busy','unavailable'} else 422,{'message':details.get(e.code,'Prévia indisponível.'),'code':e.code})
        except (BrokenPipeError,ConnectionResetError,ConnectionAbortedError):
            return
    def catalog_stream(self,refresh):
        self.send_response(200)
        self.send_header('Content-Type','application/x-ndjson; charset=utf-8')
        self.send_header('Connection','close')
        self.end_headers()
        self.close_connection=True

        def report(done,total):
            self.wfile.write(json.dumps({'done':done,'total':total}).encode('ascii')+b'\n')

        try:
            body=catalog_bytes(refresh,report)
            self.wfile.write(b'{"catalog":')
            self.wfile.write(body)
            self.wfile.write(b'}\n')
        except (BrokenPipeError,ConnectionResetError,ConnectionAbortedError):
            return
        except (OSError,ValueError):
            try: self.wfile.write(b'{"error":true}\n')
            except OSError: pass

    def do_GET(self):
        request=urlsplit(self.path)
        if request.path.startswith('/catalogo-assets/quimicraft-native/'):
            from quimicraft_native import PREFIX, SOURCES, content
            key=request.path[len(PREFIX):]
            if key not in SOURCES or 'QuimiCraft' not in discover():
                self.send_error(404); return
            if not clean(('QuimiCraft',*SOURCES[key].split('/'))):
                self.send_error(404); return
            try: body=content(ROOT,APP,key)
            except (OSError,ValueError):
                self.send_error(503,'Catalogo original indisponivel'); return
            self.send_response(200)
            self.send_header('Content-Type',('text/html' if key.endswith('.html') else 'text/javascript')+'; charset=utf-8')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers(); self.wfile.write(body); return
        if request.path=='/catalogo-assets/api/status':
            body=b'{"catalog":"devilsir-local"}'
            self.send_response(200)
            self.send_header('Content-Type','application/json; charset=utf-8')
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers(); self.wfile.write(body); return
        if request.path=='/catalogo-assets/api/catalogo-progresso':
            return self.catalog_stream(request.query=='refresh=1')
        if urlsplit(self.path).path=='/catalogo-assets/api/model-poster':
            return self.model_preview(True)
        if urlsplit(self.path).path=='/catalogo-assets/api/model-preview':
            return self.model_preview()
        if urlsplit(self.path).path=='/catalogo-assets/api/catalogo':
            try: b=catalog_bytes(urlsplit(self.path).query=='refresh=1')
            except (OSError,ValueError): self.send_error(500,'Inventario indisponivel'); return
            self.send_response(200); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b); return
        super().do_GET()
    def translate_path(self,path):
        parts=unquote(urlsplit(path).path).strip('/').split('/')
        if parts==['']: parts=['index.html']
        s='/'.join(parts)
        public=(s in CENTRAL_FILES or s=='model.glb' or any(s==x or s.startswith(x+'/') for x in ('catalogo-assets','capas-projetos','pwa-icons',*discover())))
        if not public or not allowed_parts(parts): return str(APP/'.blocked')
        p=clean(parts)
        if not p or p.suffix.lower() in {'.py','.cmd','.ps1','.env'}: return str(APP/'.blocked')
        return str(p)
    def log_message(self,*a): pass

class CatalogServer(ThreadingHTTPServer):
    request_queue_size=64

if __name__=='__main__':
    p=argparse.ArgumentParser(); p.add_argument('--port',type=int,default=8862); p.add_argument('--no-browser',action='store_true'); p.add_argument('--inventory',action='store_true'); a=p.parse_args()
    if a.inventory:
        print(json.dumps(inventory(),ensure_ascii=True)); raise SystemExit
    try: srv=CatalogServer(('127.0.0.1',a.port),Handler)
    except OSError as err:
        print('Nao consegui abrir a porta:',err); raise SystemExit(1)
    address=f'http://127.0.0.1:{srv.server_port}/#catalogo-assets'
    print('Catalogo:',address,flush=True)
    if not a.no_browser: threading.Timer(.25,lambda:webbrowser.open(address)).start()
    try: srv.serve_forever()
    except KeyboardInterrupt: pass
    finally: srv.server_close()
