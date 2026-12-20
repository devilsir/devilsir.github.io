"""Prepare a disjoint split (audio and references stay in VAL, outside the site)."""
from pathlib import Path
import os, io, json
import numpy as np
import pyarrow.parquet as pq
import soundfile as sf
root=Path(os.environ["VAL"])
for lang in ("pt","en"):
    folder=root/lang
    folder.mkdir(exist_ok=True)
    seen=set()
    rows=[]
    for batch in pq.ParquetFile(root/(lang+'.parquet')).iter_batches(8):
        for ex in batch.to_pylist():
            key=ex['transcription']
            if key in seen: continue
            seen.add(key)
            audio,rate=sf.read(io.BytesIO(ex['audio']['bytes']),dtype='float32')
            assert rate==16000 and audio.ndim==1
            name=f'{lang}/{len(rows)}'
            audio.tofile(root/(name+'.raw'))
            rows.append(dict(name=name,ref=key,sourceId=ex['id']))
            if len(rows)==200: break
        if len(rows)==200: break
    (root/(lang+'.json')).write_text(json.dumps(rows),encoding='utf8')
    print(lang,len(rows))
np.zeros(48000,dtype='float32').tofile(root/'zero.raw')
