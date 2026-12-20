"""Beam search over CTC prefixes, with distinct blank vs nonblank path sums."""
import numpy as np
from math import inf,log1p,exp
def add(a,b):
    if b>a:a,b=b,a
    return a if b==-inf else a+log1p(exp(b-a))
def beam(logp,width=12):
    paths={():(0.,-inf)}
    for frame in logp:
        options=set(np.argsort(-frame)[:12].tolist())-{0}
        next_paths={}
        for seq,(blank,other) in paths.items():
            total=add(blank,other)
            cur=next_paths.setdefault(seq,[-inf,-inf])
            cur[0]=add(cur[0],total+float(frame[0]))
            for c in options.union(seq[-1:]):
                prob=float(frame[c])
                repeat=bool(seq and seq[-1]==c)
                if repeat: cur[1]=add(cur[1],other+prob)
                new=next_paths.setdefault(seq+(c,),[-inf,-inf])
                new[1]=add(new[1],(blank if repeat else total)+prob)
        paths=dict(sorted(next_paths.items(),key=lambda kv:add(*kv[1]),reverse=True)[:width])
    return next(iter(paths))

def decode(logp,tokens):
    return ''.join(tokens[int(c)] for c in beam(logp) if c not in (0,len(tokens)-1)).replace(chr(9601),' ').strip()

if __name__=='__main__':
    import itertools
    rng=np.random.default_rng(74)
    for _ in range(20):
        probs=rng.dirichlet([1,1,1],4)
        sums={}
        for path in itertools.product(range(3),repeat=4):
            prefix=tuple(k for k,_ in itertools.groupby(path) if k)
            sums[prefix]=sums.get(prefix,0.)+np.prod([row[c] for row,c in zip(probs,path)])
        assert beam(np.log(probs),100)==max(sums,key=sums.get)
    print("CTC OK • 20 matrizes comparadas com enumeração exaustiva")
