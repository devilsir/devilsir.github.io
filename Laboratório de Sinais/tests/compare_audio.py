"""Offline research probe. Never pass file paths, video or reference text to Whisper."""
import os, json, time
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel
from faster_whisper.vad import VadOptions, get_speech_timestamps

root=Path(os.environ['VAL'])
def read(file):
    return json.loads((root/file).read_text(encoding='utf-8-sig'))
def enough(samples):
    if len(samples)<1920 or not np.isfinite(samples).all(): return False
    frames=samples[:len(samples)//320*320].reshape(-1,320)
    active=np.var(frames,axis=1,dtype=np.float64)>10**(-6.5)
    return bool(np.any(active[:-2]&active[1:-1]&active[2:]))

def main():
    opts=VadOptions(threshold=.65,min_speech_duration_ms=192,
        min_silence_duration_ms=420,speech_pad_ms=160,max_speech_duration_s=27)
    baseline=bool(os.getenv('CT_BASE'))
    model=WhisperModel(str(root/('ctbase' if baseline else 'small')),device='cpu',compute_type='int8',
                       cpu_threads=3,local_files_only=True)
    def decode(audio,language):
        parts,_=model.transcribe(audio,language=language,task='transcribe',
            beam_size=1,temperature=0.0,condition_on_previous_text=False,
            without_timestamps=True,vad_filter=False)
        return ' '.join(s.text.strip() for s in parts)
    np.zeros(48000,np.float32).tofile(root/'zero.raw')
    clips=read('clips.json')
    cases=[('zero',l,'silence') for l in ('pt','en')]
    for i,c in enumerate(clips):
        cases.append((c['name'],c['lang'],'video' if i<8 else 'control' if i<12 else 'esc'))
    for i in range(20):
        for l in ('pt','en'):
            if (root/l/f'{i}.raw').exists(): cases.append((f'{l}/{i}',l,'read'))
    dest=root/('baseline2.json' if baseline else 'audio2.json')
    rows=read(dest) if dest.exists() else []
    for name,lang,kind in cases:
        if baseline and kind!='read':continue
        if any(r['name']==name and r['lang']==lang for r in rows): continue
        t=time.time()
        audio=np.fromfile(root/(name+'.raw'),np.float32)
        energy=enough(audio)
        windows=get_speech_timestamps(audio,opts) if energy else []
        whole=windows==[dict(start=0,end=len(audio))]
        out=' '.join(decode(audio[w['start']:w['end']],lang) for w in windows)
        raw=(out if whole else decode(audio,lang)) if kind in ('video','control','silence') else None
        rows.append(dict(name=name,lang=lang,kind=kind,energy=energy,windows=windows,out=out,raw=raw))
        dest.with_suffix('.tmp').write_text(json.dumps(rows,default=int))
        dest.with_suffix('.tmp').replace(dest)
        if kind!='esc' or windows: print(name,lang,len(windows),round(time.time()-t,2),flush=True)
if __name__=='__main__': main()
