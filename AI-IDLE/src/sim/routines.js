import {MODULES} from '../data/hardware.js';
import {stationRoster} from './stations.js';
import {nivelDe,andares} from './niveis.js';

const hash=s=>[...String(s)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
export const roomKey=(id,index=0)=>id+':'+index;
const CAPACITY={cafe:3,sofa:3,leitura:2,lazer:2,reuniao:4,labor:1,avalia:1,simulador:2};
const active=m=>!(m.wait>0)&&(Number.isInteger(nivelDe(m))||nivelDe(m)==='p');
const roomFloor=m=>nivelDe(m)==='p'?0:nivelDe(m);
export function staffHomes(S){
 const roster=stationRoster(S),home=S.sites[0],out=new Map();
 for(const st of roster.stations)if(st.person)out.set(st.person.id,{site:st.siteId,floor:st.floor,desk:st.moduleId});
 for(const p of roster.extraPeople){const site=p.dept==='infra'?S.sites.find(s=>s.type==='datacenter'&&!s.building)||home:home;if(site)out.set(p.id,{site:site.id,floor:0,desk:null});}
 return out;
}
export function researchAssignments(S,homes=staffHomes(S)){
 const result=new Map(),claimed=new Set();
 for(const p of S.staff){
  if(p.dept!=='pesquisa'||p.off||S.strike||p.energy<12)continue;
  const h=homes.get(p.id),site=S.sites.find(s=>s.id===h?.site);if(!site||site.building)continue;
  const options=site.mods.filter(m=>active(m)&&['labor','avalia','simulador'].includes(m.t)).flatMap(m=>Array.from({length:CAPACITY[m.t]},(_,index)=>({site:site.id,floor:roomFloor(m),module:m.id,index,key:roomKey(m.id,index),pose:'pesquisa'})));
  options.sort((a,b)=>Math.abs(a.floor-h.floor)-Math.abs(b.floor-h.floor));
  const seat=options.find(q=>!claimed.has(q.key));
  if(seat){claimed.add(seat.key);result.set(p.id,seat);}
 }
 return result;
}
export const researchAssignmentBonus=S=>Math.min(.12,researchAssignments(S).size*.04);
export function staffRoutinePlan(S){
 const homes=staffHomes(S),assigned=researchAssignments(S,homes),used=new Set(),out=new Map(),hour=((Math.floor(S.hour)%24)+24)%24;
 const reserve=(site,h,types,hsh,prefer=[])=>{
  const choices=site.mods.filter(m=>active(m)&&types.includes(m.t)).flatMap(m=>Array.from({length:CAPACITY[m.t]||0},(_,i)=>({site:site.id,floor:roomFloor(m),module:m.id,index:i,key:roomKey(m.id,i),pose:m.t==='cafe'?'bebe':m.t==='sofa'?'relaxa':m.t==='leitura'?'leitura':m.t==='lazer'?'joga':'reuniao',type:m.t}))).filter(a=>!used.has(a.key));
  choices.sort((a,b)=>Number(prefer.includes(b.type))-Number(prefer.includes(a.type))||Math.abs(a.floor-h.floor)-Math.abs(b.floor-h.floor)||(hash(a.key+hsh)%99)-(hash(b.key+hsh)%99));
  return choices[0]||null;
 };
 for(const p of S.staff){
  const h=homes.get(p.id),site=S.sites.find(s=>s.id===h?.site),seed=hash(p.id);
  if(!site||site.building)continue;
  let target=null;
  const coffee=hour>=10+seed%2&&hour<12+seed%2,breakTime=hour>=15+seed%2&&hour<17+seed%2;
  const task=S.tasks.find(t=>t.id===p.task),working=!p.off&&!S.strike;
  if(working&&(p.energy<35||coffee||breakTime)){
    const pref=coffee?['cafe']:breakTime?[['sofa','leitura','lazer'][seed%3]]:['sofa','leitura'];
    target=reserve(site,h,['cafe','sofa','leitura','lazer'],seed,pref);
  }
  if(!target&&working&&S.research.active&&assigned.has(p.id))target=assigned.get(p.id);
  if(!target&&working&&((task&&(task.st===0||task.st===3))||(!task&&['gestao','comercial'].includes(p.dept)&&hour===9)))target=reserve(site,h,['reuniao'],seed);
  const occupied=!!p.task||['comercial','gestao'].includes(p.dept)||p.dept==='pesquisa'&&!!S.research.active||p.dept==='modelos'&&(S.trainings.some(t=>t.status==='rodando')||S.datasets.some(x=>x.work)||S.models.some(x=>x.job))||p.dept==='qualidade'&&(S.tasks.length||S.products.some(x=>x.state==='ativo'))||p.dept==='infra'&&site.servers.length||p.dept==='suporte'&&S.products.some(x=>x.state==='ativo');
  if(!target&&working&&!occupied&&(hour===14||hour===18+seed%3)){
   target=reserve(site,h,['reuniao','leitura','lazer'],seed,['reuniao']);
   if(!target)target={site:site.id,floor:h.floor,module:null,index:0,key:null,pose:'passeia'};
  }
  if(!target&&working&&p.dept==='infra'){
    const fail=site.servers.find(v=>v.state==='falha'),m=site.mods.find(m=>m.id===fail?.mod&&active(m));
    if(m)target={site:site.id,floor:roomFloor(m),module:m.id,index:0,key:null,pose:'conserta'};
  }
  if(!target&&working&&h.desk)target={site:site.id,floor:h.floor,module:h.desk,index:0,key:roomKey(h.desk),pose:'digita'};
  if(!target)target={site:site.id,floor:h.floor,module:null,index:0,key:null,pose:S.strike?'protesta':working?'passeia':'parado'};
  if(target.key)used.add(target.key);out.set(p.id,target);
 }
 return out;
}
export function normalizeVisualRoutines(S){
 const valid=new Set(S.staff.map(p=>p.id)),old=S.visualRoutines&&typeof S.visualRoutines==='object'?S.visualRoutines:{},out={};
 for(const [id,raw] of Object.entries(old)){let r=raw;
  const site=S.sites.find(s=>s.id===r?.site);
  if(!valid.has(id)||!site||!andares(site).includes(r.floor)||!Array.isArray(r.pos)||r.pos.length!==2||!r.pos.every(Number.isFinite))continue;
  const pos=r.pos.map(Number),path=Array.isArray(r.path)?r.path.filter(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite)).slice(0,200):[];
  if(r.phase==='transfer'&&(!andares(site).includes(r.destination)||!Array.isArray(r.portalDest)||r.portalDest.length!==2||!r.portalDest.every(Number.isFinite))){r={...r,phase:'stand',target:null,path:[],seat:null};}
  out[id]={...r,pos,path:r.phase==='stand'?[]:path,angle:Number.isFinite(r.angle)?r.angle:0,phase:['stand','walk','sit','seated','rise','transfer','arrive'].includes(r.phase)?r.phase:'stand',timer:Math.max(0,Math.min(12,Number(r.timer)||0)),floor:r.floor,site:site.id};
 }
 return S.visualRoutines=out;
}
