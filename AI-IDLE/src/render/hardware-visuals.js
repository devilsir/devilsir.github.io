import * as THREE from 'three';
import {Lote} from './lote.js';
import {P} from './models3d.js';

const frame={...P.aco,l:'furnitureSteel'},mesh={...P.grafite,l:'furniturePunched'},pcb={c:0x43765c,r:.65,l:'furniturePCB'};
export const HARDWARE_ROLE_COLORS={inf:0x55b7ec,treino:0x74de9b,aluguel:0xeeb158};
export const slotKind=s=>['torre','srv','portas','discos'].includes(s[6])?s[6]:'visor';
export const assignedServer=(r,map)=>map.get(r.m.id)?.[r.i]||null;
export const visualCardCount=v=>Math.max(0,Math.min(8,Math.floor(Number(v?.parts?.gpu?.[1])||0)));
export function hardwareChassis(k,type){
 if(type==='torre'){
  k.caixa(.97,.045,.90,frame,0,-.48,0,{b:.009});k.caixa(.97,.045,.90,frame,0,.435,0,{b:.009});
  k.caixa(.045,.87,.89,frame,-.462,-.435,0,{b:.006});k.caixa(.88,.87,.045,mesh,0,-.435,-.431,{b:.006});
  for(const z of [-.43,.43])k.caixa(.045,.87,.045,frame,.462,-.435,z,{b:.005});
  k.caixa(.017,.82,.835,P.vidro,.468,-.41,0,{b:0});
  k.caixa(.038,.69,.69,pcb,-.402,-.35,-.025,{b:.003});
  k.caixa(.22,.28,.23,{...P.aco,l:'furnitureHeatsink'},-.25,.12,-.09,{b:.012});
  for(const z of [-.16,.19])k.caixa(.03,.18,.25,P.escuro,-.37,.13,z,{b:.005});
 }else{
  k.caixa(.95,.91,.94,{...P.grafite,l:'furnitureSteel'},0,-.455,0,{b:.025});
  for(const x of [-.437,.437]){k.caixa(.085,.92,.065,frame,x,-.461,.448,{b:.008});k.caixa(.075,.59,.040,frame,x,-.28,.468,{b:.007});}
  k.caixa(.82,.23,.020,mesh,0,.205,-.477,{b:.005});
  k.caixa(.78,.035,.71,{...P.grafite,l:'furniturePunched'},0,.437,0,{b:.005});
  if(type==='discos')for(const x of [-.24,0,.24])k.caixa(.19,.29,.022,P.aco,x,-.39,.467,{b:.006});
 }
}
export function gpuCard(k){
 k.caixa(.78,.075,.76,pcb,0,-.19,0,{b:.007});
 k.caixa(.70,.26,.68,{...P.grafite,l:'furnitureHeatsink'},0,-.11,0,{b:.024});
 for(const x of [-.19,.19]){k.toro(.130,.013,mesh,x,.174,0,{rx:Math.PI/2,s1:5,s2:16});k.cil(.039,.039,.025,P.aco,x,.151,0,10,{b:.003});}
 k.caixa(.085,.10,.76,P.aco,-.422,-.14,0,{b:.007});k.caixa(.48,.025,.11,P.latao,.08,-.205,.385,{b:.003});
}
export function gpuRotor(k){
 for(let i=0;i<6;i++)k.em(0,0,0,i*Math.PI/3,0,0,q=>q.caixa(.075,.014,.033,P.grafite,.066,-.007,0,{ry:.18,b:.003}));
 k.cil(.036,.036,.019,P.aco,0,-.0095,0,10,{b:.002});
}
function baseMatrix(r,out=new THREE.Matrix4()){
 const [x,y,z,w,h,e]=r.s;return out.makeScale(w,h,e).setPosition(x,y+h/2,z).premultiply(r.M);
}
function ledMatrix(r,out=new THREE.Matrix4()){
 const [x,y,z,w,h,e]=r.s,kind=slotKind(r.s);
 if(kind==='visor')return baseMatrix(r,out);
 return out.makeScale(w*.80,h*.78,e*.035).setPosition(x,y+h/2,z+e*.4825).premultiply(r.M);
}
const offMatrix=new THREE.Matrix4().makeScale(0,0,0);
function batch(root,g,m,n){if(!g||!n){g?.dispose();return null;}const b=new THREE.InstancedMesh(g,m,n);b.frustumCulled=false;b.raycast=()=>{};b.receiveShadow=true;root.add(b);return b;}
export function createHardwareVisuals(records,leds,R,root){
 const groups=new Map(),lookup=new Map(),serverSlots=records.map((r,i)=>({r,i})).filter(q=>['torre','srv'].includes(slotKind(q.r.s)));
 for(let i=0;i<records.length;i++){const r=records[i],kind=slotKind(r.s);if(kind==='visor')continue;const q=groups.get(kind)||[];q.push({r,i});groups.set(kind,q);}
 for(const [kind,list] of groups){const k=new Lote();hardwareChassis(k,kind);const op=batch(root,k.geometria('op'),R.op,list.length),vd=batch(root,k.geometria('vd'),R.vd,list.length);for(let i=0;i<list.length;i++)lookup.set(list[i].i,{op,vd,i});}
 const k=new Lote();gpuCard(k);const towers=serverSlots.filter(q=>slotKind(q.r.s)==='torre'),gpu=batch(root,k.geometria('op'),R.op,towers.length*8),rotor=new Lote();gpuRotor(rotor);const fans=batch(root,rotor.geometria('op'),R.op,towers.length*16),fanRecords=[],angles=new Map(),fanLocal=new THREE.Matrix4();
 const badgeMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});badgeMat.userData.solto=1;
 const badges=batch(root,new THREE.BoxGeometry(1,1,1),badgeMat,serverSlots.length),badgeIndex=new Map(serverSlots.map((q,i)=>[q.i,i]));
 if(!badges)badgeMat.dispose();let fingerprint=null;const m=new THREE.Matrix4(),t=new THREE.Matrix4(),col=new THREE.Color();
 function sync(map){
  const key=serverSlots.map(({r})=>{const v=assignedServer(r,map);return v?`${v.id}:se:${v.role}:${visualCardCount(v)}`:'-';}).join('|');
  if(key===fingerprint)return false;fingerprint=key;let cards=0;fanRecords.length=0;
  for(const [i,r] of records.entries()){
   const kind=slotKind(r.s),server=kind==='srv'||kind==='torre'?assignedServer(r,map):null,visible=!['srv','torre'].includes(kind)||!!server,group=lookup.get(i);
   leds.setMatrixAt(i,visible?ledMatrix(r,m):offMatrix);
   if(group){const M=visible?baseMatrix(r,m):offMatrix;group.op?.setMatrixAt(group.i,M);group.vd?.setMatrixAt(group.i,M);}
   const bi=badgeIndex.get(i);
   if(bi!==undefined&&badges){if(!server)badges.setMatrixAt(bi,offMatrix);else{
      t.makeScale(.115,.10,.04).setPosition(.38,.36,.485);badges.setMatrixAt(bi,m.copy(baseMatrix(r)).multiply(t));badges.setColorAt(bi,col.set(HARDWARE_ROLE_COLORS[server.role]||HARDWARE_ROLE_COLORS.inf));}}
   if(server&&kind==='torre'&&gpu){const n=visualCardCount(server);for(let j=0;j<n;j++){
      const dy=n===1?-.20:-.32+(j/(n-1))*.48;t.makeScale(.83,Math.min(.32,.43/n),.72).setPosition(.045,dy,-.045);const M=m.copy(baseMatrix(r)).multiply(t);gpu.setMatrixAt(cards++,M);for(const x of [-.19,.19])fanRecords.push({r,key:server.id+':'+j+':'+x,matrix:M.clone().multiply(fanLocal.makeTranslation(x,.174,0))});
   }}
  }
  if(gpu){gpu.count=cards;gpu.instanceMatrix.needsUpdate=true;}
  if(badges){badges.instanceMatrix.needsUpdate=true;if(badges.instanceColor)badges.instanceColor.needsUpdate=true;}
  for(const q of new Set([...lookup.values()].flatMap(v=>[v.op,v.vd]).filter(Boolean)))q.instanceMatrix.needsUpdate=true;
  leds.instanceMatrix.needsUpdate=true;tick(map,0,true);return true;
 }
 function tick(map,dt,powered=true){if(!fans)return;fans.count=fanRecords.length;for(const [i,r] of fanRecords.entries()){const v=assignedServer(r.r,map),rate=powered&&v?.on&&!v.off&&v.state==='ok'?2+Math.max(0,Math.min(1,v.util||0))*18:0,a=((angles.get(r.key)||0)+Math.max(0,dt)*rate)%(Math.PI*2);angles.set(r.key,a);fans.setMatrixAt(i,m.copy(r.matrix).multiply(t.makeRotationY(a)));}fans.instanceMatrix.needsUpdate=true;}
 return {sync,tick,groups,lookup,gpu,badges,fans};
}
