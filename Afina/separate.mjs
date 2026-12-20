// Monaural source separation inspired by REPET-SIM (Rafii & Pardo).
// Median over recurring spectra estimates the backing. A soft mask
// reconstructs foreground with mixture phase. The residual is complementary.
const N=2048, bins=N/2+1, hop=N/4, bands=32, block=1200
const vector=n=>new Float32Array(n)
const table=f=>Float64Array.from({length:N},(_,i)=>f(2*Math.PI*i/N))
const cos=table(Math.cos), sin=table(Math.sin), windowFn=table(t=>.5-.5*Math.cos(t))
function fft(re,im,invert){
  for(let i=1,j=0;i<N;i++){
    let mask=N>>1
    while(j&mask){ j^=mask; mask>>=1 }
    j^=mask
    if(i<j){
      const a=re[i], b=im[i]
      re[i]=re[j]; im[i]=im[j]; re[j]=a; im[j]=b
    }
  }
  for(let half=1;half<N;half*=2){
    const stride=N/(2*half)
    for(let i=0;i<N;i+=2*half)for(let j=0;j<half;j++){
      const a=i+j,b=a+half,c=cos[j*stride],s=sin[j*stride]*(invert?1:-1)
      const x=re[b]*c-im[b]*s,y=re[b]*s+im[b]*c
      re[b]=re[a]-x; im[b]=im[a]-y
      re[a]+=x; im[a]+=y
    }
  }
}
function neighbors(feats,i,count){
  const indices=[], scores=[]
  for(let j=0;j<count;j+=3){
    if(Math.abs(j-i)<Math.min(65,count/6)) continue
    let dot=0
    for(let k=0;k<bands;k++) dot+=feats[i*bands+k]*feats[j*bands+k]
    let p=0
    while(p<scores.length && scores[p]>=dot) p++
    if(p>=96) continue
    indices.splice(p,0,j); scores.splice(p,0,dot)
    if(indices.length>96){indices.pop();scores.pop()}
  }
  const refs=[]
  for(const j of indices){
    if(refs.every(k=>Math.abs(j-k)>12)) refs.push(j)
    if(refs.length===19) break
  }
  return refs
}
export function separate(mix,progress=()=>{}){
  const voice=vector(mix.length), re=vector(N),im=vector(N)
  const frames=Math.ceil(mix.length/hop)+3
  const band=Uint8Array.from({length:bins},(_,k)=>Math.min(31,Math.floor(5*Math.log(1+k/2))))
  function read(f){
    const offset=f*hop-3*hop
    im.fill(0)
    for(let k=0;k<N;k++) re[k]=(mix[offset+k]||0)*windowFn[k]
    fft(re,im,false)
    return offset
  }
  for(let f=0;f<frames;f+=block){
    const from=Math.max(0,f-180), to=Math.min(frames,f+block+180)
    const mag=vector((to-from)*bins), features=vector((to-from)*bands)
    for(let i=0;i<to-from;i++){
      read(i+from)
      for(let k=0;k<bins;k++){
        const v=Math.sqrt(re[k]*re[k]+im[k]*im[k])
        mag[i*bins+k]=v
        features[i*bands+band[k]]+=v*(k<17?6:1)
      }
      let norm=1e-8
      for(let b=0;b<bands;b++) norm+=features[i*bands+b]
      for(let b=0;b<bands;b++) features[i*bands+b]=Math.sqrt(features[i*bands+b]/norm)
    }
    const values=vector(19)
    for(let j=f;j<Math.min(frames,f+block);j++){
      const i=j-from, refs=neighbors(features,i,to-from),offset=read(j)
      for(let k=0;k<bins;k++){
        for(let r=0;r<refs.length;r++){
          const v=mag[refs[r]*bins+k]
          let p=r
          while(p && values[p-1]>v){ values[p]=values[p-1];p-- }
          values[p]=v
        }
        const level=mag[i*bins+k], bg=Math.min(level,values[Math.floor(refs.length*(k<16?.73:k<24?.55:.38))])
        const fg=level-bg
        const mask= k<6?0:fg*fg/(fg*fg+1.6*bg*bg+1e-10)
        re[k]*=mask; im[k]*=mask
        if(k>0 && k<N/2){re[N-k]=re[k]; im[N-k]=-im[k]}
      }
      fft(re,im,true)
      for(let k=Math.max(0,-offset);k<N && offset+k<mix.length;k++)
        voice[offset+k]+=re[k]*windowFn[k]/(N*1.5)
      if(j%24===0) progress(j/frames)
    }
  }
  return {voice,base:mix.map((v,i)=>v-voice[i])}
}
