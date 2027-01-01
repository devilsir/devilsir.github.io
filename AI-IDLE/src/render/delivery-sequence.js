export const DELIVERY_TIMES={approach:4.2,unload:4.6,leave:3.3,drop:3.8};
export function deliveryDelta(dt, simulationRate=1){
  if(!Number.isFinite(dt)||dt<=0||!Number.isFinite(simulationRate)||simulationRate<=0)return 0;
  return dt*Math.sqrt(simulationRate);
}
const ease=x=>x*x*(3-2*x);
export function deliveryFrame(elapsed,start,stop,end){
  const {approach,unload,leave,drop}=DELIVERY_TIMES;
  if(elapsed<approach){const k=ease(Math.min(1,elapsed/approach));return {phase:'approach',x:start+(stop-start)*k,unloading:0,drop:false,finished:false};}
  if(elapsed<approach+unload){const t=elapsed-approach;return {phase:'unload',x:stop,unloading:t,drop:t>=drop,finished:false};}
  const t=Math.min(1,Math.max(0,(elapsed-approach-unload)/leave));
  return {phase:'leave',x:stop+(end-stop)*ease(t),unloading:unload,drop:true,finished:t>=1};
}
