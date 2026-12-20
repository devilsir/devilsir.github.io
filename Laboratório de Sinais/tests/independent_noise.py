"""Local preparation. Each file is a different source, with no adjustment to model output."""
from pathlib import Path
import json,os,subprocess
import numpy as np
import soundfile as sf
root=Path(os.environ['VAL'])
rows=json.loads((root/'esc.json').read_text())
assert len(rows)==len(set(x['src'] for x in rows))==50
sounds=[]
for i,ex in enumerate(rows):
    y,sr=sf.read(root/'esc'/ex['filename'],dtype='float32')
    assert sr==44100 and y.ndim==1 and len(y)==sr*5
    sounds.append(y)
# One resampling pass with 1 s of zero padding between files to avoid mixing.
stream=np.stack([np.pad(y,(0,44100)) for y in sounds])
resampled=subprocess.check_output([os.environ['FFMPEG'],'-v','error','-f','f32le','-ar','44100','-ac','1','-i','-','-ar','16000','-f','f32le','-'],input=stream.tobytes())
sounds=np.frombuffer(resampled,np.float32).reshape(50,-1)[:,:80000]
for i,y in enumerate(sounds):
    y.tofile(root/f'esc{i}.raw')
for i in range(10):
    sf.write(root/f'listen{i}.wav',sounds[i*5:i*5+5,::2].reshape(-1),8000)
if os.getenv('RUN_ESC'):
    path=root/'clips.json'
    clips=[r for r in json.loads(path.read_text()) if not r['name'].startswith('esc')]
    clips.extend(dict(name=f'esc{i}',lang=l) for i in range(50) for l in ('pt','en'))
    (root/'esc-tmp.json').write_text(json.dumps(clips),encoding='utf8')
    (root/'esc-tmp.json').replace(path)
