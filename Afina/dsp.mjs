export const rate = 22050
export const hz = n => 440 * 2 ** ((n-69)/12)
export const label = n => ['Dó','Dó♯','Ré','Ré♯','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Lá♯','Si'][Math.round(n)%12]
export const note = n => label(n) + (Math.floor(Math.round(n)/12)-1)
export const step = 0.04
export const clamp = (x,a,b) => Math.min(b, Math.max(a,x))

// Normalized autocorrelation. Short, overlapping windows keep quiet or
// aperiodic frames out of the score. Use the earliest strong local maximum.
export function detect(data, sr, start=0) {
  const stride = Math.max(1, Math.round(sr/8000))
  const fs = sr / stride
  const len = Math.min(Math.floor(.055*fs), Math.floor((data.length-start)/stride))
  if(len < fs*.028) return {state:'espera'}
  const x = new Float32Array(len)
  let sum=0, energy=0
  for(let i=0;i<len;i++) {
    let a=0
    for(let j=0;j<stride;j++) a+=data[start+i*stride+j]
    sum += x[i] = a/stride
  }
  for(let i=0;i<len;i++){ x[i]-=sum/len; energy+=x[i]*x[i] }
  if(energy/len<.000025) return {state:'silêncio'}
  const max=Math.ceil(fs/68), c=new Float32Array(max+2)
  let left=energy,right=energy,peak=0
  for(let k=1;k<=max+1;k++) {
    left-=x[len-k]**2
    right-=x[k-1]**2
    let s=0
    for(let j=0;j<len-k;j++) s+=x[j]*x[j+k]
    c[k]=2*s/(left+right+1e-12)
    if(k>fs/1100 && c[k-1]>c[k-2] && c[k-1]>=c[k]) peak=Math.max(peak,c[k-1])
  }
  if(peak<.78) return {state:'incerto'}
  for(let k=Math.floor(fs/1100);k<=max;k++){
    if(c[k]>=Math.max(.78,peak*.94) && c[k]>c[k-1] && c[k]>=c[k+1]){
      const lag=k+.5*(c[k-1]-c[k+1])/(c[k-1]+c[k+1]-2*c[k])
      return {state:'ok', midi:69+12*Math.log2(fs/lag/440), confidence:c[k]}
    }
  }
  return {state:'incerto'}
}

export function melody(voice, progress=()=>{}, mixed=false, curve=null){
  const frames=[], notes=[]
  for(let i=0;i*step*rate<voice.length;i++){
    const result=detect(voice,rate,Math.round(i*rate*step))
    frames.push(result.midi ?? null)
    if(curve)curve.push(result.midi??(result.state==='incerto'?-1:0))
    if(i%100===0) progress(i*step*rate/voice.length)
  }
  // Reject one-frame jumps and short transients. Never fill an unvoiced gap.
  const smooth=frames.map((m,i)=>{
    if(m===null) return null
    const near=frames.slice(Math.max(0,i-2),i+3).filter(v=>v!==null).sort((a,b)=>a-b)
    return Math.round(near[near.length>>1])
  })
  // First voiced 55 ms window, corrected by half a 40 ms frame, to 10 ms precision.
  for(let i=0;i<smooth.length;){
    let end=i+1
    while(end<smooth.length && smooth[end]===smooth[i]) end++
    if(smooth[i]!==null && end-i>=3)
      notes.push({m:smooth[i],a:i===0?0:i*step+.01,b:Math.min(end*step+.01,voice.length/rate)})
    i=end
  }
  if(!mixed) return notes
  // Very short notes in a separated signal are often backing leakage.
  // Absorb brief, large pitch jumps surrounded by the same pitch.
  const clean=[]
  for(let i=0;i<notes.length;i++){
    const n=notes[i],prev=clean.at(-1),next=notes[i+1]
    if(n.b-n.a<.19){
      if(prev && next && prev.m===next.m && Math.abs(prev.m-n.m)>=8 &&
         n.a-prev.b<.045 && next.a-n.b<.045){
        prev.b=next.b;i++
      }
      continue
    }
    clean.push(n)
  }
  return clean
}

// Compare the microphone with the actual post-volume mix, not the target pitch.
// Search for a delayed copy, allowing attenuation and reversed polarity.
export function isPlaybackEcho(mic,output,sr){
  const length=Math.min(mic.length,Math.round(.085*sr))
  const stride=Math.max(1,Math.floor(sr/8000))
  const start=mic.length-length, end=output.length-length
  const maxLag=Math.min(end,Math.round(.4*sr))
  let energy=0
  for(let i=0;i<length;i+=stride) energy+=mic[start+i]**2
  if(!energy) return false
  for(let lag=0;lag<=maxLag;lag+=stride){
    let dot=0,power=0
    for(let i=0;i<length;i+=stride){
      const v=output[end-lag+i]
      dot+=mic[start+i]*v
      power+=v*v
    }
    if(power>1e-6 && dot*dot>.94**2*energy*power) return true
  }
  return false
}

export function targetAt(notes,t){
  let l=0,r=notes.length
  while(l<r){const mid=(l+r)>>1; if(notes[mid].b<=t) l=mid+1; else r=mid}
  return notes[l]?.a<=t ? notes[l]:null
}
export function judge(pitch, target, shift, t, tolerance=50){
  if(t<0) return {state:'Sincronizando'}
  if(!target) return {state:'Pausa da referência'}
  if(pitch.state!=='ok') return {state:({silêncio:'Silêncio',incerto:'Som incerto',espera:'Aguardando'})[pitch.state]}
  if(t-target.a<.06 || target.b-t<.04) return {state:'Transição'}
  const cents=Math.round(100*(pitch.midi-target.m-shift))
  return {cents,state:Math.abs(cents)<=tolerance?'Afinado':cents>0?'Acima':'Abaixo'}
}

// Resample each grain for pitch, then align to the previous overlap by
// normalized cross-correlation (WSOLA). Output clock stays at one sample per sample.
export function transpose(x, semis, progress=()=>{}){
  if(!semis) return x
  const ratio=2**(semis/12), hop=768, out=new Float32Array(x.length)
  const fade=Float32Array.from({length:hop},(_,i)=>.5-.5*Math.cos(Math.PI*i/hop))
  for(let i=0;i<x.length;i+=hop){
    let best=i, score=-Infinity
    if(i && i+hop*2*ratio+320<x.length){
      const check=(j,inc)=>{
        let ab=0,aa=0
        for(let k=0;k<hop;k+=inc){
          const a=x[j+Math.round(k*ratio)]
          ab+=a*out[i+k]; aa+=a*a
        }
        const s=ab/Math.sqrt(aa+1e-9)
        if(s>score){ score=s; best=j }
      }
      for(let j=i-300;j<=i+300;j+=4) check(j,6)
      const center=best
      score=-Infinity
      for(let j=center-4;j<=center+4;j++) check(j,2)
    }
    for(let k=0;k<2*hop && i+k<x.length;k++){
      const pos=best+k*ratio, a=Math.floor(pos), f=pos-a
      const v=(x[a]||0)*(1-f)+(x[a+1]||0)*f
      out[i+k]=i && k<hop ? out[i+k]*(1-fade[k])+v*fade[k]:v
    }
    if(i%(hop*120)===0) progress(i/x.length)
  }
  return out
}

export function sample(){
  const seq=[60,62,64,67,69,67,64,62,65,64,62,60]
  const voice=new Float32Array(rate*13), base=new Float32Array(voice.length)
  for(let i=0;i<voice.length;i++){
    const t=i/rate, j=Math.floor(t-.5), u=t-.5-j
    const tau=2*Math.PI
    if(j>=0 && j<seq.length && u<.84){
      const p=tau*hz(seq[j])*u+.25*Math.sin(tau*5*u)
      voice[i]=Math.min(1,u*15,(.84-u)*12)*(.29*Math.sin(p)+.12*Math.sin(2*p)+.08*Math.sin(3*p))
    }
    let v=t%.5
    const q=tau*hz([36,43,48,43][Math.floor(t*2)%4])*v
    base[i]=Math.min(1,60*v,30*(.5-v))*Math.exp(-3*v)*(.27*Math.sin(q)+.09*Math.sin(2*q))
  }
  return {voice,base}
}
