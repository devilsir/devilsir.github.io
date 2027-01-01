import { trainPool, trainMem, preTrainMem } from './compute.js';

const whereOf=j=>['own','cloud'].includes(j.where)?j.where:'all';
export const preJob=t=>({key:t.id,kind:'pre',where:whereOf(t),mem:preTrainMem(t.sp,t.prec,t.batch),order:t.sequence??t.started??0});
const postJob=m=>({key:'post:'+m.id,kind:'post',where:'all',mem:m.job.mem??trainMem(m.p,'bf16',m.job.kind==='lora'?'lora':'full',256),order:m.job.started??0});
const autoJob=m=>({key:'auto:'+m.id,kind:'auto',where:whereOf(m.continuous),mem:trainMem(m.p,'bf16','lora',256),order:m.continuous.started??0});
export function trainingJobs(S){
 return [
  ...S.trainings.filter(t=>t.status==='rodando'&&t.sp).slice().reverse().map(preJob),
  ...S.models.filter(m=>m.job).map(postJob),
  ...S.models.filter(m=>m.continuous?.on&&m.continuous.total>0&&!m.job&&S.hour>=m.continuous.next&&(!m.continuous.blocked||m.continuous.blocked==='memória')).map(autoJob)
 ];
}
export function trainingAllocations(S,extra=null){
 const jobs=trainingJobs(S);
 if(extra)jobs.push(extra);
 if(!jobs.length)return new Map();
 const pools={own:trainPool(S,'own'),cloud:trainPool(S,'cloud'),all:trainPool(S,'all')},free={own:1,cloud:1},result=new Map();
 const allowed=j=>whereOf(j)==='all'?['own','cloud']:[whereOf(j)];
 const cap=k=>pools[k].vram*.92;
 const order=jobs.slice().sort((a,b)=>(a.kind==='auto')-(b.kind==='auto')||Number(whereOf(a)==='all')-Number(whereOf(b)==='all')||a.order-b.order);
 for(const j of order){
  const ks=allowed(j),available=ks.reduce((s,k)=>s+free[k]*cap(k),0),shares={own:0,cloud:0};
  if(j.mem<=available+1e-8&&available>0){
   const fraction=Math.min(1,j.mem/available);
   for(const k of ks){shares[k]=free[k]*fraction;free[k]-=shares[k];}
  }
  const fits=available>0&&j.mem<=available+1e-8;
  result.set(j.key,{j,shares,fits,available});
 }
 for(const k of ['own','cloud']){
  const list=[...result.values()].filter(v=>v.fits&&allowed(v.j).includes(k));
  if(list.length&&free[k]>0)for(const v of list)v.shares[k]+=free[k]/list.length;
 }
 for(const v of result.values()){
  const {shares,fits,j}=v,ks=['own','cloud'].filter(k=>shares[k]>1e-10&&pools[k].raw>0),p=ks.length===2?pools.all:pools[ks[0]||whereOf(j)];
  const raw=ks.reduce((s,k)=>s+shares[k]*pools[k].raw,0),vram=ks.reduce((s,k)=>s+shares[k]*pools[k].vram,0),n=ks.reduce((s,k)=>s+shares[k]*pools[k].n,0),watts=ks.reduce((s,k)=>s+shares[k]*pools[k].watts,0);
  v.pool={...p,raw,vram,n,watts,eff:fits?raw*.35*p.comm:0,share:p.raw?raw/p.raw:0};
 }
 return result;
}
export const allocatedPool=(S,t)=>trainingAllocations(S).get(t.id)?.pool||{...trainPool(S,t.where),raw:0,vram:0,n:0,watts:0,eff:0,share:0};
export function canAllocate(S,extra){
 const a=trainingAllocations(S,extra);
 return a.get(extra.key)?.fits&&[...a.values()].filter(v=>v.j.kind==='pre'||v.j.kind==='post').every(v=>v.fits);
}
