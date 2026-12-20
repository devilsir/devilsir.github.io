"""CTC line readers. Provide pixels only."""
import numpy as np
import os, subprocess, json, io
from pathlib import Path
from PIL import Image,ImageOps
import onnxruntime as ort
root=Path(os.environ['VAL'])
def read(name): return json.loads((root/name).read_text(encoding='utf-8-sig'))

def load(model):
    opts=ort.SessionOptions()
    opts.intra_op_num_threads=2
    session=ort.InferenceSession(str(root/(model+'.onnx')),opts,providers=['CPUExecutionProvider'])
    htr=model=='htr'
    if htr:
        table={i:c for c,i in read('codec.json')['caracteres'].items()}
    else:
        table=dict(enumerate((root/'latin.txt').read_text(encoding='utf8').splitlines()+[' '],1))
    def recognize(img):
        img=img.convert('RGB')
        arr=np.asarray(img.convert('L'))
        if np.ptp(arr)<10:return ''
        if np.median(np.r_[arr[0],arr[-1],arr[:,0],arr[:,-1]])<128:
            img=ImageOps.invert(img)
        h=96 if htr else 48
        w=max(8,round(h*img.width/img.height))
        img=img.resize((w,h),Image.Resampling.BILINEAR)
        if htr:
            arr=np.array(ImageOps.expand(img,(16,0),fill='white'),np.float32)
            arr=(arr.max()-arr)/255
        else:
            arr=np.zeros((h,max(320,w),3),np.float32)
            arr[:,:w]=np.asarray(img,np.float32)[:,:,::-1]/127.5-1
        probs=session.run(None,{session.get_inputs()[0].name:arr.transpose(2,0,1)[None]})[0][0]
        if htr:probs=probs.T
        assert probs.shape[1]==len(table)+1,(probs.shape,len(table))
        ids=probs.argmax(1)
        return ''.join(table[i] for j,i in enumerate(ids) if i and (not j or ids[j-1]!=i)).strip()
    return recognize

def frame(file,t,roi):
    args=[os.environ['FFMPEG'],'-loglevel','error','-ss',str(t),'-i',str(root/(file+'.webm')),
          '-an','-sn','-vf','crop='+roi,'-frames:v','1','-f','image2pipe','-vcodec','png','-']
    return Image.open(io.BytesIO(subprocess.check_output(args)))

def main():
    pics={'kh':frame('kh',202,'458:100:582:88'),'kh2':frame('kh2',202,'566:108:528:158'),
          'hand':frame('hand',268.6,'1190:638:60:82'),'negative':frame('hand',5,'180:150:820:540'),
          'covered':Image.new('RGB',(320,64))}
    for model in ('htr','latin'):
        recognize=load(model)
        dest=root/(model+'-results.json')
        rows=read(dest) if dest.exists() else {}
        for k,img in pics.items():
            rows[k]=recognize(img)
            print(model,k,len(rows[k]),flush=True)
        for lang in ('pt','en'):
            file='lines-'+lang+'.json'
            if not (root/file).exists():continue
            for row in read(file):
                k=row['name']
                if k not in rows:rows[k]=recognize(Image.open(root/'lines'/(k+'.png')))
            print(model,lang,len(rows),flush=True)
        dest.write_text(json.dumps(rows))
if __name__=='__main__':main()
