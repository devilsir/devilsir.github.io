export function effectGroups(effects,size=3){
 const list=effects||[];
 return list.length?Array.from({length:Math.ceil(list.length/size)},(_,i)=>list.slice(i*size,i*size+size)):[[]];
}
export const smooth=t=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x);};
export function shotAt(t,total,groups,reduced=false){
 const duration=Math.max(1,total),count=Math.max(1,groups),intro=reduced?1:smooth(t/.92);
 const progress=Math.max(0,Math.min(.99999,t/duration)),index=reduced?0:Math.min(count-1,Math.floor(progress*count));
 const local=reduced?1:(progress*count-index)*duration/count;
 const reveal=reduced?1:smooth(local/.62);
 return {intro,index,reveal,local,progress};
}
export function effectScale(effects,unit){
 return Math.max(unit==='°C'?5:20,...effects.filter(e=>e.unit===unit).map(e=>Math.abs(e.delta)));
}
export function topicMotion(topic,t,reduced=false){
 const clock=reduced?0:t;
 switch(topic){
 case 'chip':return {pulse:.4+.6*Math.sin(clock*2.8)**2,offset:clock*34%34};
 case 'energy':return {pulse:.6+.4*Math.sin(clock*5)**2,offset:clock*38%38};
 case 'cargo':return {pulse:1,offset:clock*18%38};
 case 'weather':return {pulse:.65+.35*Math.sin(clock*1.7)**2,offset:clock*26%28};
 case 'people':return {pulse:.5+.5*Math.sin(clock*2.1)**2,offset:clock*13%34};
 default:return {pulse:.7+.3*Math.sin(clock*1.1)**2,offset:clock*17%34};
 }
}
