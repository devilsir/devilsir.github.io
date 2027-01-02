import struct, zipfile, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

source=Path(sys.argv[1])
out=Path(__file__).resolve().parent.parent/'assets/globe'
out.mkdir(exist_ok=True,parents=True)
W,H=4096,2048
R=Image.Resampling.LANCZOS

def shapes(name):
    with zipfile.ZipFile(source/(name+'.zip')) as z:
        p=z.read(next(p for p in z.namelist() if p.endswith('.shp')))
    i=100
    while i<len(p):
        _,nw=struct.unpack_from('>ii',p,i);i+=8
        block=p[i:i+nw*2];i+=nw*2
        typ=struct.unpack_from('<i',block)[0]
        if typ==1:
            yield [list([struct.unpack_from('<dd',block,4)])]
        elif typ in (3,5):
            n,m=struct.unpack_from('<ii',block,36)
            starts=list(struct.unpack_from('<'+'i'*n,block,44))+[m]
            pts=list(struct.iter_unpack('<dd',block[44+4*n:44+4*n+16*m]))
            yield [pts[a:b] for a,b in zip(starts,starts[1:])]

def uv(p,w,h):
    return ((p[0]+180)*w/360,(90-p[1])*h/180)

def ringarea(r):
    return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]))/2

def poly(mask,name,value,w,h):
    d=ImageDraw.Draw(mask)
    for rings in shapes(name):
        for ring in sorted(rings,key=lambda r:abs(ringarea(r)),reverse=True):
            d.polygon([uv(p,w,h) for p in ring],fill=value if ringarea(ring)<0 else 255-value)

def lines(draw,name,w,h):
    for parts in shapes(name):
        for path in parts:
            chain=[]
            for p in path:
                if chain and abs(p[0]-chain[-1][0])>180:
                    if len(chain)>1:draw.line([uv(a,w,h) for a in chain],fill=255,width=3)
                    chain=[]
                chain.append(p)
            if len(chain)>1:draw.line([uv(a,w,h) for a in chain],fill=255,width=3)

mask=Image.new('L',(W*2,H*2));poly(mask,'land',255,W*2,H*2);poly(mask,'lakes',0,W*2,H*2)
land=mask.resize((W,H),R);del mask
border=Image.new('L',(W*2,H*2));lines(ImageDraw.Draw(border),'borders',W*2,H*2);border=border.resize((W,H),R)
raster=source/'source.tif'
if not raster.exists():
    with zipfile.ZipFile(source/'raster.zip') as z, z.open('NE1_50M_SR/NE1_50M_SR.tif') as f, raster.open('wb') as dest:
        while b:=f.read(1024*1024):dest.write(b)
with Image.open(raster) as im:
    assert im.size==(10800,5400)
    physical=im.resize((W,H),R).convert('RGB')
physical=ImageEnhance.Contrast(physical).enhance(1.08)
physical=ImageEnhance.Color(physical).enhance(1.16)
# Coast water accent is stylized; coastline, land relief, lakes and borders come from Natural Earth.
shore=land.filter(ImageFilter.GaussianBlur(7))
shore=ImageEnhance.Brightness(shore).enhance(1.5)
water=Image.composite(Image.new('RGB',(W,H),(38,111,146)),Image.new('RGB',(W,H),(18,56,87)),shore)
base=Image.composite(physical,water,land)
political=ImageEnhance.Brightness(border).enhance(.48)
base=Image.composite(Image.new('RGB',(W,H),(51,64,60)),base,political)
lights=Image.new('L',(W//2,H//2));d=ImageDraw.Draw(lights)
for parts in shapes('places'):
    for points in parts:
        for p in points:
            x,y=uv(p,W//2,H//2)
            for xx in (x,x-W//2,x+W//2):
                d.ellipse((xx-1.2,y-1.2,xx+1.2,y+1.2),fill=175)
lights=lights.filter(ImageFilter.GaussianBlur(.6))
for width in (4096,2048):
    height=width//2
    mapimg=base if width==W else base.resize((width,height),R)
    mapimg.save(out/f'earth-{width}.jpg',quality=87 if width==4096 else 89,optimize=True,subsampling=0)
    mw,mh=width//2,height//2
    ocean=land.resize((mw,mh),R).point(lambda x:255-x)
    li=lights if mw==W//2 else lights.resize((mw,mh),R)
    packed=Image.merge('RGB',(ocean,li,Image.new('L',(mw,mh))))
    packed.save(out/f'earth-mask-{mw}.png',optimize=True)
    print(width,mapimg.size,packed.size,(out/f'earth-{width}.jpg').stat().st_size)
