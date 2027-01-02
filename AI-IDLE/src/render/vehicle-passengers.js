import {animar} from './pessoas.js';
import * as THREE from 'three';
import {contactHand} from './hand-contact.js';
import {TRAFFIC_SCALE,CABIN_LAYOUT} from './vehicle-models.js';

const HALF=Math.PI/2;
const sat=(x,y,z,scale,driver=false)=>({x,y,z,scale,driver});
export const VEHICLE_SEATS={
 car:[sat(.08,.342,-.20,.40,true),sat(.08,.342,.20,.40),sat(-.32,.342,-.20,.40),sat(-.32,.342,.20,.40)],
 van:[sat(.08,.381,-.20,.40,true),sat(.08,.381,.20,.40),sat(-.32,.381,-.20,.40),sat(-.32,.381,.20,.40)],
 truck:[sat(1.02,.525,-.20,.46,true),sat(1.02,.525,.20,.46)],
 bus:[sat(1.12,.83,.24,.43,true),...[-.01,-.42,-.85,-1.28].flatMap(x=>[-.265,.265].map(z=>sat(x,.83,z,.43)))]
};
const scaleFor=(p,s)=>s/(p.g.userData.malha?.scale.x||1);
function size(p,s){p.g.scale.setScalar(scaleFor(p,s));}
export const STEERING=Object.fromEntries(Object.entries(CABIN_LAYOUT).map(([kind,c])=>[kind,c.steering.map((v,i)=>i===1?v+c.offset:v)]));
const seatRoot=s=>[s.x-.027,s.y+.05-.57*s.scale,s.z];
function hideUmbrella(p){if(p.gc)p.gc.visible=false;}
function pose(p,state,t,dt,reduce){animar(p.g,state,t,dt,{reduce,vel:1.2});}
export function seatPassenger(p,vehicle,seat,t=0,dt=.05,reduce=false){
 const first=p.g.parent!==vehicle||p.seat!==seat;
 if(p.g.parent!==vehicle)vehicle.add(p.g);
 size(p,seat.scale);p.g.position.set(...seatRoot(seat));p.g.rotation.set(0,HALF,0);
 p.seat=seat;hideUmbrella(p);p.g.visible=true;
 pose(p,seat.driver?'motorista':'passageiro',t,first?1:dt,reduce);
 if(seat.driver&&(dt>0||first)){const type=Object.keys(VEHICLE_SEATS).find(k=>VEHICLE_SEATS[k][0]===seat),q=STEERING[type];if(q){vehicle.updateMatrixWorld(true);for(const side of [-1,1]){const target=vehicle.localToWorld(new THREE.Vector3(q[0],q[1],q[2]-side*q[3])),axis=new THREE.Vector3(0,1,0).transformDirection(vehicle.matrixWorld);contactHand(p.g,side,target,axis);}}}
}
export function createVehicleCrew(gente,vehicle,type,id,count=1){
 const list=VEHICLE_SEATS[type].slice(0,count).map((s,i)=>{const p=gente(id+i,0,0,{vehicle:true});seatPassenger(p,vehicle,s);return p;});
 return {vehicle,list};
}
export function tickVehicleCrew(crew,t,dt,reduce=false){if(!crew||dt<=0)return;for(const p of crew.list)seatPassenger(p,crew.vehicle,p.seat,t,dt,reduce);}
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=n=>Math.max(0,Math.min(1,n));
export const BUS_CAPACITY=8;
const BUS_SIZE=.43, WALK=1.05;
const dockZ=l=>l.z+.48*TRAFFIC_SCALE;
const busY=-.065;
const seatedWorld=(l,slot)=>{const [x,y,z]=seatRoot(VEHICLE_SEATS.bus[slot+1]);return [l.busX+x*TRAFFIC_SCALE,busY+y*TRAFFIC_SCALE,dockZ(l)+z*TRAFFIC_SCALE];};
function localPath(slot){const s=VEHICLE_SEATS.bus[slot+1];return [[.63,.29,-.40],[.63,.485,-.28],[.63,.647,-.135],[.63,.732,.015],[s.x-.027,.732,.015]];}
function worldPath(l,slot){return [[l.stop,-.055,l.z-.25],[l.stop,-.02,l.z-.095],...localPath(slot).map(([x,y,z])=>[l.busX+x*TRAFFIC_SCALE,busY+y*TRAFFIC_SCALE,dockZ(l)+z*TRAFFIC_SCALE])];}
export const busPassengerRoute=worldPath;
function place(p,root,xyz,yaw){if(p.g.parent!==root)root.add(p.g);p.g.position.set(...xyz);p.g.rotation.set(0,yaw,0);}
function walk(p,root,path,t,dt,reduce){
 let budget=WALK*dt;
 while(p.way<path.length&&budget>=0){
  const q=path[p.way],v=p.xyz,dx=q[0]-v[0],dy=q[1]-v[1],dz=q[2]-v[2],d=Math.hypot(dx,dy,dz);
  if(d<1e-6){p.way++;continue;}
  const f=Math.min(1,budget/d);p.xyz=[lerp(v[0],q[0],f),lerp(v[1],q[1],f),lerp(v[2],q[2],f)];
  if(Math.hypot(dx,dz)>.005)p.yaw=Math.atan2(dx,dz);
  budget-=d*f;if(f>=1)p.way++;else break;
 }
 place(p,root,p.xyz,p.yaw);size(p,BUS_SIZE*TRAFFIC_SCALE);hideUmbrella(p);
 pose(p,'andar',t,dt,reduce);return p.way>=path.length;
}
export function createBusTransit(gente,bus,root,l){
 const passengers=Array.from({length:5},(_,i)=>{
  const p=gente(40+i,l.stop, l.z-.24,{vehicle:true}),slot=i<3?i*2:null;
  Object.assign(p,{id:i,slot,state:slot==null?'waiting':'seated',way:0,yaw:0,trips:0});
  if(slot==null){p.xyz=[l.stop+(i-2)*.30,-.055,l.z-.28];place(p,root,p.xyz,0);size(p,BUS_SIZE*TRAFFIC_SCALE);pose(p,'parado',0,1);}
  else seatPassenger(p,bus.g,VEHICLE_SEATS.bus[slot+1]);
  return p;
 });
 const q={passengers,root,bus,l,phase:'travel',door:0,active:null,boarded:0,alighted:0,visits:0,round:0};
 q.crew=createVehicleCrew(gente,bus.g,'bus',47);return q;
}
function startWalk(q,p,state,path){p.state=state;p.path=path;p.way=0;p.xyz=[...path[0]];p.yaw=0;place(p,q.root,p.xyz,p.yaw);q.active=p;}
function transfer(q,p,into,t,dt,reduce){
 const a=worldPath(q.l,p.slot).at(-1),b=seatedWorld(q.l,p.slot),f=clamp((p.transferTime=(p.transferTime||0)+dt)/.65),e=f*f*(3-2*f);
 p.xyz=(into?a:b).map((v,i)=>lerp(v,(into?b:a)[i],e));
 place(p,q.root,p.xyz,HALF);size(p,BUS_SIZE*TRAFFIC_SCALE);hideUmbrella(p);pose(p,into?'passageiro':'parado',t,dt,reduce);
 return f===1;
}
function sidewalk(q,p){return [q.l.stop+.30+(p.id%3)*.27,-.055,q.l.z-.27];}
function queue(p,q,t,dt,reduce){const end=sidewalk(q,p),d=Math.hypot(end[0]-p.xyz[0],end[2]-p.xyz[2]);if(d>.025){if(!p.queuePath){p.way=0;p.queuePath=[end];}walk(p,q.root,p.queuePath,t,dt,reduce);}
 else {p.queuePath=null;place(p,q.root,p.xyz,0);pose(p,'parado',t,dt,reduce);}}
export function tickBusTransit(q,dt,t,deliveryActive=false,reduce=false){
 if(!q||dt<=0)return;
 const {bus,l}=q;tickVehicleCrew(q.crew,t,dt,reduce);
 for(const p of q.passengers){if(p.state==='seated')seatPassenger(p,bus.g,VEHICLE_SEATS.bus[p.slot+1],t,dt,reduce);else if(p!==q.active){if(p.state==='departed'){if(walk(p,q.root,p.path,t,dt,reduce)){p.state='waiting';p.queuePath=null;}}else queue(p,q,t,dt,reduce);}}
 if(bus.phase!=='boarding'){q.phase='travel';q.door=0;return;}
 if(deliveryActive)return;
 const curb=dockZ(l);
 if(q.phase==='travel')q.phase='dock';
 if(q.phase==='dock'){if(deliveryActive)return;bus.g.position.z=Math.max(curb,bus.g.position.z-dt*1.5);if(bus.g.position.z<=curb+.001){bus.g.position.z=curb;q.phase='open';q.visits++;}return;}
 if(q.phase==='open'){q.door=Math.min(1,q.door+dt*2.8);if(q.door===1)q.phase='exit';return;}
 if(q.phase==='exit'){
  if(!q.active){
   const p=q.passengers.find(p=>p.state==='seated'&&p.trips<=q.round);
   if(p){const path=worldPath(l,p.slot).reverse();path.push(sidewalk(q,p));p.state='standing';p.path=path;p.transferTime=0;p.xyz=seatedWorld(l,p.slot);p.way=0;q.active=p;}
   else q.phase='enter';
  }
  if(q.active?.state==='standing'){if(transfer(q,q.active,false,t,dt,reduce))q.active.state='alighting';return;}
  if(q.active&&walk(q.active,q.root,q.active.path,t,dt,reduce)){const p=q.active;p.state='departed';p.slot=null;p.seat=null;p.trips=q.round+1;p.queuePath=null;p.way=0;p.path=[[l.stop+3.15,-.055,l.z-.31],[l.stop+3.15,-.055,l.z-.50],[l.stop+.7,-.055,l.z-.50]];q.alighted++;q.active=null;q.phase='enter';}
  return;
 }
 if(q.phase==='enter'){
  if(!q.active){
   const p=q.passengers.find(p=>p.state==='waiting'&&p.trips<=q.round);
   const free=Array.from({length:BUS_CAPACITY},(_,i)=>i).find(i=>!q.passengers.some(p=>p.slot===i));
   if(p&&free!==undefined){p.slot=free;const path=[p.xyz,[l.stop,-.055,l.z-.25],...worldPath(l,free).slice(1)];startWalk(q,p,'boarding',path);}
   else q.phase='close';
  }
  if(q.active?.state==='sitting'){if(transfer(q,q.active,true,t,dt,reduce)){const p=q.active;p.state='seated';p.trips=q.round+1;seatPassenger(p,bus.g,VEHICLE_SEATS.bus[p.slot+1],t,dt,reduce);q.boarded++;q.active=null;q.phase='close';}return;}
  if(q.active&&walk(q.active,q.root,q.active.path,t,dt,reduce)){q.active.state='sitting';q.active.transferTime=0;}
  return;
 }
 if(q.phase==='close'){q.door=Math.max(0,q.door-dt*2.8);if(q.door===0)q.phase='merge';return;}
 if(q.phase==='merge'){if(deliveryActive)return;bus.g.position.z=Math.min(l.busZ,bus.g.position.z+dt*1.5);if(bus.g.position.z>=l.busZ-.001){bus.g.position.z=l.busZ;bus.phase='depart';bus.stop=null;bus.dwell=0;q.round++;q.phase='travel';}}
}
export function snapshotBusTransit(q){
 if(!q)return null;
 const {bus,l}=q;
 return {stop:l.stop,z:l.z,busX:bus.x,busZ:bus.g.position.z,v:bus.v,busPhase:bus.phase,dwell:bus.dwell,phase:q.phase,door:q.door,round:q.round,visits:q.visits,boarded:q.boarded,alighted:q.alighted,active:q.active?.id??null,
 passengers:q.passengers.map(p=>({id:p.id,slot:p.slot,state:p.state,way:p.way,yaw:p.yaw,trips:p.trips,xyz:p.xyz&&[...p.xyz],path:p.path?.map(v=>[...v]),queuePath:p.queuePath?.map(v=>[...v]),transferTime:p.transferTime}))};
}
export function restoreBusTransit(q,s){
 if(!q||!s)return;
 const {bus,l}=q,dx=l.stop-s.stop,dz=l.z-s.z,shift=v=>v&&[v[0]+dx,v[1],v[2]+dz];
 Object.assign(q,{phase:s.phase,door:s.door,round:s.round,visits:s.visits,boarded:s.boarded,alighted:s.alighted});
 bus.x=Math.max(-l.lim+.05,Math.min(l.lim-.05,s.busX+dx));bus.g.position.x=bus.x;bus.g.position.z=s.busZ+dz;bus.v=s.v;bus.phase=s.busPhase;bus.dwell=s.dwell;bus.stop=bus.phase==='depart'?null:l.busX;
 for(const p of q.passengers){const old=s.passengers.find(v=>v.id===p.id);if(!old)continue;Object.assign(p,old,{xyz:shift(old.xyz),path:old.path?.map(shift),queuePath:old.queuePath?.map(shift)});if(p.state==='seated')seatPassenger(p,bus.g,VEHICLE_SEATS.bus[p.slot+1]);else {p.seat=null;place(p,q.root,p.xyz,p.yaw);size(p,BUS_SIZE*TRAFFIC_SCALE);pose(p,p.state==='sitting'?'passageiro':'parado',0,1);}}
 q.active=q.passengers.find(p=>p.id===s.active)||null;
}
