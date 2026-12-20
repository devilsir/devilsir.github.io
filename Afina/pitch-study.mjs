// Offline comparison only. YIN-style cumulative normalized difference, first trough.
import {hz,rate,detect} from './dsp.mjs'
function difference(x,offset){
 const stride=3,sr=rate/stride,len=290,upper=110,c=new Float32Array(upper+1)
 let sum=0
 for(let k=1;k<=upper;k++){
   let sq=0
   for(let j=0;j<len;j++)sq+=(x[offset+stride*j]-x[offset+stride*(j+k)])**2
   sum+=sq;c[k]=sq*k/(sum||1)
 }
 for(let k=7;k<upper;k++)if(c[k]<.15&&c[k]<=c[k-1]&&c[k]<c[k+1]){
   return sr/(k+.5*(c[k-1]-c[k+1])/(c[k-1]+c[k+1]-2*c[k]))
 }
}
const cases=[]
for(const f of [82.41,110,146.83,220,261.63,329.63,440,523.25,659.26])
 for(const [a,b,c] of [[1,0,0],[.3,.75,.2],[.08,.65,.14],[.28,.33,.58]]){
   const x=Float32Array.from({length:rate},(_,i)=>{
    const t=2*Math.PI*i*f/rate
    return .6*(a*Math.sin(t)+b*Math.sin(t*2)+c*Math.sin(t*3))
   })
   cases.push({f,x})
 }
for(const fn of [function normalized(x,i){return hz(detect(x,rate,i).midi)},difference]){
 const start=performance.now(),errors=[]
 let octaves=0,jumps=0
 for(const {f,x} of cases){
   let prior=0
   for(let i=0;i<20;i++){
     const estimate=fn(x,i*882)
     if(!estimate)continue
     const cents=1200*Math.log2(estimate/f)
     if(i&&Math.abs(prior-cents)>1100)jumps++
     prior=cents;errors.push(Math.abs(cents));if(Math.abs(cents)>1100)octaves++
   }
 }
 errors.sort((a,b)=>a-b)
 console.log(fn.name,{ms:performance.now()-start,frames:20*cases.length,valid:errors.length,medianCents:errors[errors.length>>1],octaves,jumps})
}
