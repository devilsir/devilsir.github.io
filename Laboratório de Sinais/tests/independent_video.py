"""Extract only audio samples for ASR. References are loaded separately for scoring."""
from pathlib import Path
import os,subprocess,json
root=Path(os.environ['VAL'])
spans=[('en2',0,5.32),('en2',5.32,7.4),('en2',7.4,9.93),('en2',9.93,17.4),
       ('pt1',11.65,20.8),('pt2',11.65,19.92),('en3',9,14.12),('en4',8.6,16.1)]
if __name__=='__main__':
    clips=[]
    for source,a,b in spans+[('hand',5,15),('pt1',6.6,11.55)]:
        name=source+'-'+str(a)
        subprocess.run([os.environ['FFMPEG'],'-loglevel','error','-y','-ss',str(a),'-t',str(b-a),'-i',str(root/(source+'.webm')),'-vn','-ar','16000','-ac','1','-f','f32le',str(root/(name+'.raw'))],check=True)
        for lang in ([source[:2]] if (source,a,b) in spans else ['pt','en']):
            clips.append(dict(name=name,lang=lang,start=a,end=b))
    (root/'clips-tmp.json').write_text(json.dumps(clips),encoding='utf8')
    (root/'clips-tmp.json').replace(root/'clips.json')
