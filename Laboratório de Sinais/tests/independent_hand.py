"""Recortes de manuscritos reais, sem entregar as referências ao OCR."""
import os, io, json, zipfile
from pathlib import Path
from collections import defaultdict
import pyarrow.parquet as pq
from PIL import Image,ImageOps
root=Path(os.environ['VAL'])
out=root/'lines'
out.mkdir(exist_ok=True)
def write(lang,rows):
    (root/('lines-'+lang+'.json')).write_text(json.dumps(rows),encoding='utf8')
    print(lang,len(rows),flush=True)
def english():
    rows=[]
    for batch in pq.ParquetFile(root/'gnhk.parquet').iter_batches(2):
        for ex in batch.to_pylist():
            groups=defaultdict(list)
            for word in json.loads(ex['annotations']):
                groups[word['line_idx']].append(word)
            for idx,words in sorted(groups.items()):
                if any(w['type']!='H' or not w['text'].strip() or '%' in w['text'] or '...' in w['text'] for w in words):continue
                ref=' '.join(w['text'] for w in sorted(words,key=lambda w:w['polygon']['x0']))
                if len(ref.strip())<5:continue
                image=ImageOps.exif_transpose(Image.open(io.BytesIO(ex['image']['bytes'])))
                x,y=([int(w['polygon'][k+str(i)]) for w in words for i in range(4)] for k in 'xy')
                rec=(max(0,min(x)-6),max(0,min(y)-6),min(image.width,max(x)+7),min(image.height,max(y)+7))
                name='corrected'+str(len(rows))
                image.crop(rec).convert('RGB').save(out/(name+'.png'))
                rows.append(dict(name=name,ref=ref,sourceId=ex['filename'],line=idx))
                break
            if len(rows)==100:return rows
    return rows
def portuguese():
    rows=[]
    with zipfile.ZipFile(root/'bressay.zip') as z:
        files=defaultdict(list)
        for path in z.namelist():
            if path.startswith('bressay/data/lines/') and path.endswith('.txt'):
                files[path.split('/')[3]].append(path)
        for key in z.read('bressay/sets/test.txt').decode('utf-8-sig').splitlines():
            for path in sorted(files[key]):
                ref=z.read(path).decode('utf-8-sig').strip()
                if len(ref)<5 or '###' in ref:continue
                name='pt'+str(len(rows))
                (out/(name+'.png')).write_bytes(z.read(path[:-3]+'png'))
                rows.append(dict(name=name,ref=ref,sourceId=key,line=path.split('/')[-1]))
                break
            if len(rows)==100:break
    return rows
if not os.getenv('ONLY_PT'):write('en',english())
if not os.getenv('ONLY_EN'):write('pt',portuguese())
