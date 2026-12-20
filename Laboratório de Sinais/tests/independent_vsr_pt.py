"""CPU probe of the Portuguese vsr-low encoder and CTC head. No audio or decoder.
Architecture and parameter names per Yeo et al., vsr-low, revision in INDEPENDENTE.md.
"""
import os, json, math, hashlib, subprocess
import torch
import torch.nn.functional as F
import numpy as np
from independent_video import root
torch.set_num_threads(2)
alt=bool(os.getenv('MTED'))
path=root/('mted.pth' if alt else 'vsrpt.pth')
if alt:
    assert hashlib.sha256((root/'mted.txt').read_bytes()).hexdigest()=='ac08c00ec7ea60b33f894f1aa1f8351db163550abfaa412b2f44f6f5d082abae'
with path.open('rb') as f:
    assert hashlib.file_digest(f,'sha256').hexdigest()==('765195ea86db04645187cd3e94c8f687165b0b12cbb4df07dc172ef990c9fa8a' if alt else '222ba9582bdd9d125d0117d76e6316af9faffd529a7139be11e44127746d0929')
weights=torch.load(path,weights_only=True,map_location='cpu',mmap=True)
tokens=['<blank>']+[line.split()[0] for line in (root/('mted.txt' if alt else 'ptsrc/unigram1000_units.txt')).read_text(encoding='utf8').splitlines()]+['<eos>']
assert weights['ctc.ctc_lo.weight'].shape==(len(tokens),768)

def params(prefix):
    return weights[prefix+'.weight'],weights.get(prefix+'.bias')

def bn(x,p):
    return F.batch_norm(x,weights[p+'.running_mean'],weights[p+'.running_var'],*params(p))

def norm(x,p):
    return F.layer_norm(x,(768,),*params(p),eps=1e-12)

def frontend(x):
    p='encoder.frontend.frontend3D.'
    x=F.conv3d(x,*params(p+'0'),stride=(1,2,2),padding=(2,3,3))
    x=F.max_pool3d(F.silu(bn(x,p+'1')),(1,3,3),(1,2,2),(0,1,1))[0].transpose(0,1)
    for i in range(1,5):
        for j in (0,1):
            p=f'encoder.frontend.trunk.layer{i}.{j}.'
            s=2 if i>1 and j==0 else 1
            res=x if s==1 else bn(F.conv2d(x,*params(p+'downsample.0'),stride=2),p+'downsample.1')
            x=F.silu(bn(F.conv2d(x,*params(p+'conv1'),stride=s,padding=1),p+'bn1'))
            x=F.silu(bn(F.conv2d(x,*params(p+'conv2'),padding=1),p+'bn2')+res)
    return x.mean((2,3))

def attention(x,pos,p):
    t=x.shape[0]
    def project(a,name):
        return F.linear(a,*params(p+'linear_'+name)).reshape(-1,12,64).transpose(0,1)
    q,k,v=[project(x,name) for name in 'qkv']
    bias=lambda k:weights[p+'pos_bias_'+k][:,None,:]
    content=(q+bias('u'))@k.transpose(1,2)
    rel=(q+bias('v'))@project(pos,'pos').transpose(1,2)
    idx=torch.arange(t)
    rel=rel.gather(2,(t-1+idx[None,:]-idx[:,None]).expand(12,t,t))
    y=((content+rel)/8).softmax(-1)@v
    return F.linear(y.transpose(0,1).reshape(t,768),*params(p+'linear_out'))

def feed(x,p):
    return F.linear(F.relu(F.linear(x,*params(p+'w_1'))),*params(p+'w_2'))*.5

def temporal(x,p):
    def conv(a,key,pad=0,groups=1):
        return F.conv1d(a,*params(p+key),padding=pad,groups=groups)
    a=F.glu(conv(x.T[None],'pointwise_cov1'),dim=1)
    a=F.silu(bn(conv(a,'depthwise_conv',15,768),p+'norm'))
    return conv(a,'pointwise_cov2')[0].T

@torch.inference_mode()
def decode(frames):
    t=len(frames)
    data=(torch.from_numpy(frames.copy()).float()/255-.421)/.165
    y=torch.cat([frontend(data[None,None,max(0,i-2):i+34])[min(i,2):min(i,2)+32] for i in range(0,t,32)])
    x=F.linear(y,*params('encoder.embed.0'))*math.sqrt(768)
    phase=torch.arange(t-1,-t,-1)[:,None]*torch.exp(-math.log(10000)/768*torch.arange(0,768,2))
    pos=torch.stack([phase.sin(),phase.cos()],dim=-1).flatten(1)
    for i in range(12):
        p=f'encoder.encoders.{i}.'
        x=x+feed(norm(x,p+'norm_ff_macaron'),p+'feed_forward_macaron.')
        x=x+attention(norm(x,p+'norm_mha'),pos,p+'self_attn.')
        x=x+temporal(norm(x,p+'norm_conv'),p+'conv_module.')
        x=norm(x+feed(norm(x,p+'norm_ff'),p+'feed_forward.'),p+'norm_final')
    logits=F.linear(norm(x,'encoder.after_norm'),*params('ctc.ctc_lo'))
    if alt:
        from ctc_prefix import decode as prefix
        return prefix(logits.log_softmax(-1).numpy(),tokens)
    pred=logits.argmax(-1).unique_consecutive()
    return ''.join(tokens[i] for i in pred.tolist() if i not in (0,len(tokens)-1)).replace(chr(9601),' ').strip()

def frames(source,a,b,roi,extra=''):
    cmd=[os.environ['FFMPEG'],'-loglevel','error','-ss',str(a),'-t',str(b-a),'-i',str(root/(source+'.webm')),'-an','-sn','-vf','scale=852:480,crop='+roi+',fps=25,scale=88:88,format=gray'+extra,'-f','rawvideo','-pix_fmt','gray','-']
    return np.frombuffer(subprocess.check_output(cmd),np.uint8).reshape(-1,88,88)
dest=root/('beam-pt.json' if alt else 'vsr-pt-local.json')
out=json.loads(dest.read_text()) if dest.exists() else {'rows':[],'negatives':[]}
for source,a,b,roi in [('pt1',11.65,20.8,'104:104:454:240'),('pt2',11.65,19.92,'124:124:418:164')]:
    if any(r['source']==source for r in out['rows']):continue
    original=frames(source,a,b,roi)
    row=dict(start=a,end=b,source=source,inputs=len(original),clear=decode(original))
    print(source,len(original),flush=True)
    row.update(hidden=decode(np.zeros_like(original)),blur=decode(frames(source,a,b,roi,',gblur=sigma=6')))
    out['rows'].append(row)
    dest.write_text(json.dumps(out),encoding='utf8')
for idx,args in enumerate([('hand',5,10,'200:200:292:160'),('pt1',6.6,11.55,'120:120:360:120')]):
    if idx<len(out['negatives']):continue
    out['negatives'].append(decode(frames(*args)))
    dest.write_text(json.dumps(out),encoding='utf8')
