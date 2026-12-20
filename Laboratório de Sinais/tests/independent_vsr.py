"""Isolated English visual CTC probe. No sound, file names, references or prompts enter the model."""
import os,subprocess,json,hashlib
import numpy as np
import onnxruntime as ort
from independent_video import root,spans
def check(name,digest):
    path=root/name
    if hashlib.sha256(path.read_bytes()).hexdigest()!=digest: raise ValueError(name)
    return path
tokens=json.loads(check('tokens.json','97f0f20cfebadaf51f7cdb9e7a26835fa0fbd6a956701434e899a4f9934d979c').read_text(encoding='utf8'))
opt=ort.SessionOptions()
opt.intra_op_num_threads=2
session=ort.InferenceSession(str(check('vsr.onnx','da02d72ee472eb3d7d50f7dd309bfe81973acb4cac8bb770dd86aa97872f195b')),opt,providers=['CPUExecutionProvider'])
def decode(images):
    x=(images.astype(np.float32)/255.-.421)/.165
    probs=session.run(['log_probs'],{'video':x[None,None]})[0]
    if os.getenv('PREFIX_BEAM'):
        from ctc_prefix import decode as prefix
        return prefix(probs,tokens)
    prev=None
    out=[]
    for i in probs.argmax(-1):
        if i!=prev and i not in (0,len(tokens)-1):out.append(tokens[int(i)])
        prev=i
    return ''.join(out).replace(chr(9601),' ').strip()
def frames(source,a,b,x,y,size,extra=''):
    cmd=[os.environ['FFMPEG'],'-loglevel','error','-ss',str(a),'-t',str(b-a),'-i',str(root/(source+'.webm')),'-an','-sn','-vf',f'crop={size}:{size}:{x}:{y},fps=25,scale=88:88,format=gray'+extra,'-f','rawvideo','-pix_fmt','gray','-']
    return np.frombuffer(subprocess.check_output(cmd),np.uint8).reshape(-1,88,88)
prevpath=root/('beam-en.json' if os.getenv('PREFIX_BEAM') else 'vsr-local.json')
rows=json.loads(prevpath.read_text())['rows'] if prevpath.exists() else []
for (source,a,b),center in zip([s for s in spans if s[0].startswith('en')],[(394,168),(399,166),(397,173),(404,170),(436,281),(310,348)],strict=True):
    if any(row['start']==a for row in rows):continue
    half={'en2':48,'en3':64,'en4':80}[source]
    args=(source,a,b,center[0]-half,center[1]-half,half*2)
    img=frames(*args)
    row=dict(start=a,end=b,inputs=len(img),clear=decode(img),hidden=decode(np.zeros_like(img)),blur=decode(frames(*args,',gblur=sigma=6')))
    rows.append(row)
    print(a,len(img),flush=True)
negatives=[decode(frames('hand',5,10,440,240,300)),decode(frames('pt1',6.6,11.55,360,120,120))]
prevpath.write_text(json.dumps(dict(rows=rows,negatives=negatives)),encoding='utf8')
