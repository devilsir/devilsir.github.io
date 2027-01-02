import {drinkBusy} from './drink-cycle.js';
import {MODULES} from '../data/hardware.js';
import {nivelDe,andares,desloca} from '../sim/niveis.js';
import {staffRoutinePlan,normalizeVisualRoutines,roomKey} from '../sim/routines.js';
import {BUILD,dados} from './models3d.js';
import {Lote} from './lote.js';
import {Nav} from './nav.js';
import {meetingAccess,routeClear} from './seat-access.js';
import {fencePlan,fenceLocalPlan,isFence} from '../data/fence-shapes.js';
import {movePoint} from './street-layout.js';

const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const eq=(a,b)=>a?.site===b?.site&&a?.floor===b?.floor&&a?.key===b?.key&&a?.module===b?.module&&a?.pose===b?.pose;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const snap=(n,p)=>n.custo(...p)<90?p.slice():n.perto(...p);
export function npcSeatAccess(nav,a){
 if(a.pose==='reuniao'){const q=meetingAccess(nav,a);if(q)return q;}
 const x=a.p.x,z=a.p.z,fx=Math.sin(a.ry),fz=Math.cos(a.ry),sx=fz,sz=-fx,candidates=[];
 const dirs=['relaxa','leitura'].includes(a.pose)?[[fx,fz],[sx,sz],[-sx,-sz]]:[[sx,sz],[-sx,-sz],[-fx,-fz],[fx,fz]];
 for(const [dx,dz] of dirs)for(const d of [.38,.50,.65,.80,.95]){
  const p=[x+dx*d,z+dz*d],q=[x+dx*.22,z+dz*.22];
  if(nav.custo(...p)>=90)continue;
  candidates.push({p,q,cost:d+(nav.custo(...p)>1?.08:0)+(Math.abs(dx*fx+dz*fz)<.5?.02:0)});
 }
 return candidates.sort((a,b)=>a.cost-b.cost)[0]||null;
}
export function floorNavigation(st,floor){
 const ext=floor===0&&st.patio?st.patio+1:0,nav=new Nav(st.w+ext,st.h,ext/2),seats=new Map(),modules=new Map(),k=new Lote();
 if(ext){const gap=st.h*.175;for(const [a,b] of [[-st.h/2,gap-.6],[gap+.6,st.h/2]])nav.caixa(st.w/2+.2,(a+b)/2,.18,(b-a)/2);}
 for(const m of st.mods){
  if((nivelDe(m)!==floor&&!(floor===0&&nivelDe(m)==='p'))||m.wait>0||!BUILD[m.t])continue;
  const M=MODULES[m.t],w=m.r%2?M.h:M.w,h=m.r%2?M.w:M.h,x=m.x+desloca(st,m.f)+w/2-st.w/2,z=m.y+h/2-st.h/2,ry=-m.r*Math.PI/2,d=dados(m.id);
  modules.set(m.id,{x,z,ry,w,h,front:M.h});
  if(isFence(m.t))d.fencePaths=fenceLocalPlan(m,st.mods);
  const a=k.buf.op.i.length,b=k.buf.vd.i.length;k.em(x,0,z,ry,0,0,g=>BUILD[m.t](g,d));nav.rasterizar(k.buf.op,a);nav.rasterizar(k.buf.vd,b);
  if(d.fence)nav.barreira(x,z,m.r,m.t,fencePlan(m,st.mods));if(d.gate)nav.catraca(x,z,m.r);
  d.assentos.forEach(([dx,dz,r,h,pose],i)=>{const p={x:x+dx*Math.cos(ry)+dz*Math.sin(ry),z:z-dx*Math.sin(ry)+dz*Math.cos(ry)};seats.set(roomKey(m.id,i),{key:roomKey(m.id,i),p,ry:ry+r,h,pose});});
 }
 nav.folga();
 for(const s of seats.values())s.access=npcSeatAccess(nav,s);
 return {nav,seats,modules};
}
export function portalPoint(st,map,avoid=()=>false){
 const x=st.w/2-1,z=-st.h/2+.35,nav=map.nav;
 const options=[];
 for(let dx=-.8;dx<=.8;dx+=.2)for(let dz=0;dz<=1.2;dz+=.2){const q=[x+dx,z+dz];if(nav.custo(...q)<90&&!avoid(q))options.push(q);}
 return options.sort((a,b)=>dist(a,[x,z])-dist(b,[x,z]))[0]||null;
}
const signature=st=>[st.w,st.h,st.up,st.sub,st.patio,...st.mods.map(m=>[m.id,m.t,m.x,m.y,m.r,m.f||0,+(m.wait>0)].join(':'))].join('|');
export function createRoutineEngine(){
 let current=null,cache=new Map(),plans=new Map(),pending=0;
 function refresh(st){const sig=signature(st),site=cache.get(st.id);if(!site||site.sig!==sig){cache.set(st.id,{sig,maps:new Map()});return site;}return null;}
 function map(st,f){if(!cache.has(st.id))refresh(st);const site=cache.get(st.id);if(!site.maps.has(f))site.maps.set(f,floorNavigation(st,f));return site.maps.get(f);}
 function valid(S,r){const st=S.sites.find(s=>s.id===r?.site);return st&&!st.building&&andares(st).includes(r.floor);}
 function prepare(S){
  if(current!==S){current=S;normalizeVisualRoutines(S);cache=new Map();pending=0;}
  plans=staffRoutinePlan(S);const previous=new Map();for(const st of S.sites){const old=refresh(st);if(old)previous.set(st.id,old);}const records=S.visualRoutines;
  for(const id of Object.keys(records))if(!plans.has(id))delete records[id];
  for(const [id,target] of plans){
   const st=S.sites.find(s=>s.id===target.site);if(!st)continue;let r=records[id];
   if(!valid(S,r)||r.site!==target.site){const f=target.floor,m=map(st,f),h=hash(id),seed=[(h%5)*.35-.7,st.h/2-.5],p=m.nav.perto(...(f===0?seed:portalPoint(st,m)||seed),(x,z)=>Object.values(records).some(q=>q.site===st.id&&q.floor===f&&dist(q.pos,[x,z])<.48));r=records[id]={site:st.id,floor:f,pos:p.slice(),angle:Math.PI,phase:'stand',timer:0,path:[],target:null,seat:null,pose:'parado',step:0};}
   const m=map(st,r.floor),seat=m.seats.get(r.seat),oldSeat=previous.get(st.id)?.maps.get(r.floor)?.seats.get(r.seat);
   const changedSeat=oldSeat&&(!seat||Math.hypot(seat.p.x-oldSeat.p.x,seat.p.z-oldSeat.p.z)>.02||Math.abs(Math.sin(seat.ry-oldSeat.ry))>.02||Math.cos(seat.ry-oldSeat.ry)<.99);
   if(changedSeat&&['walk','sit','rise','seated'].includes(r.phase)){r.seat=null;r.phase='stand';r.path=[];r.target=null;r.timer=0;r.pose='parado';}
   if(r.phase==='seated'&&(!seat||dist(r.pos,[seat.p.x,seat.p.z])>.08)){r.seat=null;r.phase='stand';r.path=[];r.target=null;}
   if(r.phase==='walk'&&r.path.some((p,i)=>!m.nav.passoLivre(i?r.path[i-1]:r.pos,p))){r.path=[];r.phase='stand';r.target=null;}
   if(!['seated','sit','rise','transfer'].includes(r.phase)&&m.nav.custo(...r.pos)>=90){r.pos=snap(m.nav,r.pos);r.path=[];r.phase='stand';r.target=null;}
  }
  return records;
 }
 function route(r,map,dest){
  if(!dest||map.nav.custo(...dest)>=90||!routeClear(map.nav,r.pos,dest))return false;
  const q=map.nav.rota(...r.pos,...dest);if(q.blocked)return false;r.path=q.pts.filter(p=>dist(r.pos,p)>.035);r.phase='walk';r.timer=0;r.arriveAt=dest;return true;
 }
 function go(r,st,target){
  const m=map(st,r.floor);r.target={...target};r.seat=null;
  if(target.floor!==r.floor){
   const p=portalPoint(st,m),arr=portalPoint(st,map(st,target.floor));
   if(p&&arr&&route(r,m,p)){r.next='transfer';r.destination=target.floor;r.portalDest=arr;return;}
   r.phase='stand';r.timer=1.4;r.pose='parado';return;
  }
  const a=m.seats.get(target.key);
  if(target.module&&!target.key){const mod=m.modules.get(target.module);if(mod){const d=mod.front/2+.48,p=snap(m.nav,[mod.x+Math.sin(mod.ry)*d,mod.z+Math.cos(mod.ry)*d]);if(route(r,m,p)){r.next='idle';r.pose=target.pose;return;}}}
  if(a?.access&&route(r,m,a.access.p)){r.next='seat';r.seat=a.key;r.pose=target.pose;return;}
  const seed=hash(st.id+':'+r.step+':'+(target.key||target.pose)+':'+r.pos[0]);r.step=(r.step||0)+1;
  for(let j=0;j<12;j++){const x=(((seed+j*137)%Math.max(1,Math.floor((st.w-1)*10)))/10)-st.w/2+.5,z=(((seed>>>7)+j*89)%Math.max(1,Math.floor((st.h-1)*10)))/10-st.h/2+.5,p=snap(m.nav,[x,z]);if(dist(p,r.pos)>.5&&route(r,m,p)){r.next='idle';r.pose=target.pose==='passeia'?'parado':target.pose;return;}}
  r.phase='stand';r.timer=1;r.pose='parado';
 }
 function tick(S,dt){
  if(current!==S||pending<=0){prepare(S);pending=.6;}pending-=Math.max(0,dt);
  if(dt<=0)return false;let changed=false;
  for(const [id,r] of Object.entries(S.visualRoutines||{})){
   const desired=plans.get(id),st=S.sites.find(s=>s.id===r.site);if(!desired||!valid(S,r))continue;
   const m=map(st,r.floor),seat=m.seats.get(r.seat);
   if(r.phase==='transfer'){
    r.timer-=dt;if(r.timer<=0){const arrival=portalPoint(st,map(st,r.destination),p=>Object.values(S.visualRoutines).some(q=>q!==r&&q.site===r.site&&q.floor===r.destination&&q.phase!=='transfer'&&dist(p,q.pos)<.43));if(!arrival){r.timer=.25;continue;}r.floor=r.destination;r.pos=arrival;r.phase='arrive';r.timer=.5;r.angle=0;r.seat=null;changed=true;}
    continue;
   }
   if(r.phase==='arrive'){r.timer-=dt;if(r.timer<=0){r.phase='stand';r.target=null;}continue;}
   if(r.phase==='rise'){
    r.timer+=dt;const phase=Math.min(1,r.timer/.85),q=seat?.access?.p||snap(m.nav,r.pos),p=r.from||r.pos,mid=seat?.access?.q||q;r.pos=phase<.48?[p[0]+(mid[0]-p[0])*phase/.48,p[1]+(mid[1]-p[1])*phase/.48]:[mid[0]+(q[0]-mid[0])*(phase-.48)/.52,mid[1]+(q[1]-mid[1])*(phase-.48)/.52];if(phase>=1){r.phase='stand';r.seat=null;r.target=null;r.timer=0;}continue;
   }
   if(r.phase==='sit'){
    if(!seat){r.phase='stand';r.target=null;r.seat=null;continue;}
    r.timer+=dt;const phase=Math.min(1,r.timer/.85),p=r.from||r.pos,mid=seat.access?.q||p;r.pos=phase<.52?[p[0]+(mid[0]-p[0])*phase/.52,p[1]+(mid[1]-p[1])*phase/.52]:[mid[0]+(seat.p.x-mid[0])*(phase-.52)/.48,mid[1]+(seat.p.z-mid[1])*(phase-.52)/.48];r.angle=seat.ry;if(phase>=1){r.phase='seated';r.timer=0;}continue;
   }
   if(r.phase==='seated'){
    if(r.pose==='bebe'){r.timer+=dt;if(eq(r.target,desired)||drinkBusy(r.timer))continue;}else if(eq(r.target,desired))continue;r.phase='rise';r.timer=0;r.from=r.pos.slice();continue;
   }
   if(r.phase==='walk'){
    if(!eq(r.target,desired)){r.phase='stand';r.path=[];r.seat=null;r.target=null;continue;}
    let left=dt;while(r.path.length&&left>0){
     const p=r.path[0],v=1.15,d=dist(r.pos,p),candidate=r.pos.slice(),r0=movePoint(candidate,p,v,left),others=Object.values(S.visualRoutines).filter(q=>q!==r&&q.site===r.site&&q.floor===r.floor&&q.phase!=='transfer');
     const clear=q=>m.nav.passoLivre(r.pos,q)&&others.every(o=>dist(q,o.pos)>=.36||dist(q,o.pos)>dist(r.pos,o.pos)+.001);
     if(!clear(candidate)){
      const a=r0.angle,step=Math.min(.18,left*v),side=(hash(id)%2?1:-1),xs=Math.cos(a),zs=-Math.sin(a);
      const attempts=[side,-side].map(sign=>[r.pos[0]+xs*step*sign,r.pos[1]+zs*step*sign]);
      const alt=attempts.find(q=>clear(q));if(alt){r.angle=Math.atan2(alt[0]-r.pos[0],alt[1]-r.pos[1]);r.pos=alt;r.blocked=0;}
      else {r.blocked=(r.blocked||0)+left;if(r.blocked>1.2){r.path=[];r.phase='stand';r.timer=.25;r.target={...desired};r.blocked=0;}}
      break;
     }
     r.blocked=0;r.pos=candidate;if(r0.moving)r.angle=r0.angle;if(!r0.arrived)break;r.pos=p.slice();r.path.shift();left-=d/v;
    }
    if(!r.path.length&&r.phase==='walk'){
     if(r.next==='transfer'){r.phase='transfer';r.timer=1.35+Math.abs(r.destination-r.floor)*.45;changed=true;}
     else if(r.next==='seat'&&seat){if(Object.values(S.visualRoutines).some(q=>q!==r&&q.site===r.site&&q.floor===r.floor&&q.seat===r.seat&&['sit','seated','rise'].includes(q.phase)))continue;r.phase='sit';r.timer=0;r.from=r.pos.slice();}
     else{r.phase='stand';r.timer=2+hash(id)%3;}
    }continue;
   }
   r.timer=Math.max(0,(r.timer||0)-dt);
   if(!eq(r.target,desired)||r.timer<=0){go(r,st,desired);}
  }
  return changed;
 }
 return {prepare,tick,map,records:S=>S.visualRoutines||{},visible(S,site,floor){return Object.entries(S.visualRoutines||{}).filter(([,r])=>r.site===site&&r.floor===floor&&r.phase!=='transfer');},portalActive(S,site,floor){return Object.values(S.visualRoutines||{}).some(r=>r.site===site&&((r.floor===floor&&((r.phase==='walk'&&r.next==='transfer'&&dist(r.pos,r.arriveAt)<.9)||r.phase==='transfer'||r.phase==='arrive'))||(r.phase==='transfer'&&r.destination===floor&&r.timer<.6)));}};
}
