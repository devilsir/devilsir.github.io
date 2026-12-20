"""Exploration on the same video set after first scoring. Not a held-out test."""
from compare_audio import read,root,WhisperModel,np,json,enough
import os
pt=bool(os.getenv('CV_PT'))
model=WhisperModel(str(root/('cv' if pt else 'small')),device='cpu',compute_type='int8',cpu_threads=2,local_files_only=True)
rows=[]
for case in read('audio2.json'):
    if case['kind']=='read' or (pt and case['lang']!='pt'):continue
    audio=np.fromfile(root/(case['name']+'.raw'),np.float32)
    assert enough(audio)==case['energy']
    out=''
    if case['windows'] and case['energy']:
        parts,_=model.transcribe(audio,language=case['lang'],task='transcribe',beam_size=3,
            temperature=0.,condition_on_previous_text=False,without_timestamps=False,vad_filter=False)
        out=' '.join(s.text.strip() for s in parts)
        print(case['name'],len(out),flush=True)
    rows.append(dict(name=case['name'],lang=case['lang'],kind=case['kind'],out=out))
    (root/('cv.json' if pt else 'continuous.json')).write_text(json.dumps(rows))
