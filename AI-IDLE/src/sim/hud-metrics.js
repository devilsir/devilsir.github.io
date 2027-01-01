import {PRODUCTS} from '../data/market.js';

export const METRIC_HOURS=24;
const count=x=>Number.isFinite(x)?Math.max(0,Math.round(x)):0;
export const registeredUsers=p=>p.state==='obra'?0:['gpu','api'].includes(PRODUCTS[p.kind]?.kind)?count(p.ent):count(p.users?.free)+count(p.users?.basic)+count(p.users?.pro);
const population=S=>S.products.reduce((s,p)=>s+registeredUsers(p),0);
export function initHudMetrics(S){
 const d=S.hudMetrics;
 if(!d||!Number.isFinite(d.since)||d.since>S.hour||!Array.isArray(d.hours)||d.hours.some((x,i)=>!Array.isArray(x)||x.length!==5||x.some(v=>!Number.isFinite(v)||v<0)||x[0]>S.hour||(i>0&&d.hours[i-1][0]>=x[0])))S.hudMetrics={since:S.hour,hours:[]};
 return S.hudMetrics;
}
export function sampleHudMetrics(S){
 const d=initHudMetrics(S);
 const min=S.hour-METRIC_HOURS+1;
 while(d.hours.length&&d.hours[0][0]<min)d.hours.shift();
 if(!d.hours.length||d.hours.at(-1)[0]!==S.hour)d.hours.push([S.hour,population(S),0,0,0]);
 return d.hours.at(-1);
}
export function recordUserFlow(S,gains,losses){
 const row=sampleHudMetrics(S);row[2]+=count(gains);row[3]+=count(losses);
}
export function recordDelivered(S){sampleHudMetrics(S)[4]++;}
export function hudMetrics(S){
 const d=initHudMetrics(S),rows=d.hours.filter(r=>r[0]>S.hour-METRIC_HOURS&&r[0]<=S.hour);
 const base=rows[0]?.[1]??population(S), gained=rows.reduce((s,r)=>s+r[2],0), lost=rows.reduce((s,r)=>s+r[3],0),delivered=rows.reduce((s,r)=>s+r[4],0);
 return {base,gained,lost,delivered,up:base?gained/base*100:null,down:base?lost/base*100:null,window:Math.min(METRIC_HOURS,Math.max(1,S.hour-d.since+1)),active:S.tasks.filter(t=>t.kind==='job'&&!t.wait&&!t.end&&t.by?.length).length};
}
export function evolveUserPlans(old,plans,add,churn,conv,up){
 const evolve=(U,newUsers)=>{
  const nf=U.free*conv,nb=U.basic*up;
  const R={free:Math.max(0,U.free+newUsers*(plans.free.on?.8:0)-nf-U.free*churn*1.3),
   basic:Math.max(0,U.basic+nf*(plans.basic.on?1:0)+newUsers*(plans.free.on?.15:.7)-nb-U.basic*churn),
   pro:Math.max(0,U.pro+nb*(plans.pro.on?1:0)+newUsers*.05-U.pro*churn*.8)};
  if(!plans.free.on)R.free*=.7;
  if(!plans.basic.on){R.pro+=R.basic*.2;R.basic*=.6;}
  if(!plans.pro.on){R.basic+=R.pro*.5;R.pro*=.5;}
  return R;
 };
 const before=count(old.free)+count(old.basic)+count(old.pro),next=evolve(old,add),retained=evolve(old,0);
 let survivors=0,total=0;
 for(const k of ['free','basic','pro']){
  next[k]=Math.round(next[k]);total+=next[k];survivors+=Math.min(next[k],Math.round(retained[k]));
 }
 survivors=Math.min(before,survivors);
 return {next,gained:total-survivors,lost:before-survivors};
}
