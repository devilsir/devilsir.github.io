import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return{url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{pessoa}=await import('../src/render/pessoas.js'),{createVehicleCrew,seatPassenger,tickVehicleCrew,VEHICLE_SEATS,busPassengerRoute,BUS_CAPACITY,snapshotBusTransit,restoreBusTransit}=await import('../src/render/vehicle-passengers.js'),{streetLayout}=await import('../src/render/street-layout.js'),{createStreetLife,tickStreetLife,snapshotStreetTraffic,restoreStreetTraffic}=await import('../src/render/street-life.js');
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})})};
const mat=new T.MeshBasicMaterial(),R={op:mat,vd:mat,fo:mat,tl:mat,ext:mat,extFolha:mat,folha:mat,copa:mat};
const buildGente=root=>(i,x,z,ext)=>{const g=pessoa(R,0x3e7593,[i%6,i%6,i%5],'',{v:i%12});g.position.set(x,-.055,z);root.add(g);return {g,...ext};};
function bounds(g){g.updateMatrixWorld(true);const m=g.userData.malha;m.skeleton.update();const b=new T.Box3(),v=new T.Vector3();for(let i=0;i<m.geometry.attributes.position.count;i++)b.expandByPoint(m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld));return b;}
const limits={car:[.33,.752,.327],van:[.37,.95,.355],truck:[.50,1.35,.36],bus:[.73,1.60,.408]},wheels={car:[.139,.486,-.20,.049],van:[.189,.580,-.20,.073],truck:[1.153,.751,-.20,.084],bus:[1.23,.919,.24,.075]};
let occupied=0;
for(const [type,seats] of Object.entries(VEHICLE_SEATS))for(const v of [0,1,2,3,4,5,6,7,8,9,10,11]){
 const root=new T.Group(),crew=createVehicleCrew(buildGente(root),root,type,50+v,seats.length),lim=limits[type],volumes=[];
 for(let turn=0;turn<4;turn++){
  tickVehicleCrew(crew,turn*.32,.32,false);
  for(const p of crew.list){
   const b=bounds(p.g);assert.ok(b.min.y>lim[0]-.016&&b.max.y<lim[1]-.004,type+' roof or floor '+b.min.y+' '+b.max.y);assert.ok(Math.abs(b.min.z)<lim[2]&&Math.abs(b.max.z)<lim[2],type+' side window');assert.ok(b.min.x>p.seat.x-.20&&b.max.x<p.seat.x+.25,type+' overlaps row');
   if(turn===0){for(const other of volumes)assert.ok(!b.intersectsBox(other),type+' occupant overlap');volumes.push(b);}
   if(p.seat.driver){const [x,y,z,r]=wheels[type];for(const i of [4,6]){const hand=p.g.userData.ossos[i].localToWorld(new T.Vector3(0,-.19,.025));assert.ok(Math.abs(hand.x-x)<.013&&Math.abs(Math.hypot(hand.y-y,hand.z-z)-r)<.017,type+' grips wheel');}}
  }
 }
 occupied+=crew.list.length;
}
const weather={chuva:0,neve:0,areia:0,cheia:0};let layouts=0,boards=0,alights=0;
for(const reg of ['br','us','no','eu','in','gc','sg','cn','ke'])for(const w of [8,18,36,70]){
 const street={z:11.6,larg:4.4},cen={rua:street,street:streetLayout(w,12,street,reg),fora:new T.Group()},create=()=>createStreetLife(R,cen,{w,h:12,region:reg},buildGente(cen.fora)),life=create();
 const q=life.transit,ids=q.passengers.map(p=>p.g.uuid);let sawDoor=false,sawBoard=false,sawExit=false,snapshotTest=false,previous=q.passengers.map(p=>p.state);
 for(let i=0;i<2500;i++){
  const dt=.05,t=i*dt;tickStreetLife(life,[],dt,t,weather,1,()=>{},1,false,false);
  assert.deepEqual(q.passengers.map(p=>p.g.uuid),ids);
  const slots=q.passengers.filter(p=>p.slot!==null).map(p=>p.slot);assert.equal(new Set(slots).size,slots.length);assert.ok(slots.length<=BUS_CAPACITY);
  if(q.door>0){assert.equal(life.bus.phase,'boarding');assert.ok(life.bus.v<.001&&Math.abs(life.bus.g.position.z-(q.l.z+.96))<.001);sawDoor=true;}
  if(q.active){assert.equal(q.door,1);assert.ok(q.active.g.parent===q.root||q.active.state==='standing');assert.ok(q.active.g.position.toArray().every(Number.isFinite));if(q.active.state==='boarding')sawBoard=true;if(q.active.state==='alighting')sawExit=true;}
  for(const p of q.passengers){p.g.updateMatrixWorld(true);const size=p.g.userData.malha.getWorldScale(new T.Vector3()).x;assert.ok(Math.abs(size-.86)<.0001,'same adult scale from sidewalk to cabin');}
  const n=q.passengers.filter(p=>p.state==='seated'||p.state==='standing'||p.state==='alighting').length;
  assert.equal(n,3+q.boarded-q.alighted,reg+' seat accounting');
  for(const p of q.passengers){if(p.state==='seated'){assert.equal(p.g.parent,life.bus.g);assert.ok(p.g.visible);}else if(p.state==='waiting'||p.state==='departed'){assert.ok(p.g.position.z<q.l.z-.08,'pedestrian left safe curb');}}
  if(!snapshotTest&&q.active?.state==='boarding'){
   const shot=snapshotBusTransit(q),other=create();restoreBusTransit(other.transit,shot);assert.deepEqual(snapshotBusTransit(other.transit),shot);snapshotTest=true;
   tickStreetLife(life,[],0,t,weather,1,()=>{},1,false,false);assert.deepEqual(snapshotBusTransit(q),shot);
  }
 }
 assert.ok(sawDoor&&sawBoard&&sawExit&&snapshotTest&&q.boarded>=1&&q.alighted>=1,reg+' transit cycle');
 boards+=q.boarded;alights+=q.alighted;layouts++;
}
console.log(occupied+' representative skinned seat poses across vehicle/appearance variants; '+layouts+' transit layouts: '+boards+' boardings / '+alights+' exits; unique occupancy, curb paths, grip, doors, pause and scene restoration verified.');

const l=streetLayout(18,12,{z:11.6,larg:4.4},'br'),cen={street:l,rua:{z:l.z,larg:l.larg},fora:new T.Group()},make=()=>createStreetLife(R,cen,{w:18,h:12},buildGente(cen.fora)),life=make(),cars=[{g:new T.Group(),dir:1,v:2,half:.98},{g:new T.Group(),dir:-1,v:3,half:.98}];
cars[0].g.position.x=life.bus.x-6;cars[1].g.position.x=life.bus.x;const snapshot=snapshotStreetTraffic(life,cars),newLife=make(),newCars=cars.map(c=>({...c,g:new T.Group()}));restoreStreetTraffic(newLife,newCars,snapshot);assert.equal(newCars[0].g.position.x,cars[0].g.position.x);assert.equal(newCars[1].g.position.x,cars[1].g.position.x);
const crowded={...snapshot,cars:[{x:life.bus.x,dir:1,v:0},snapshot.cars[1]]};restoreStreetTraffic(newLife,newCars,crowded);assert.ok(Math.abs(newCars[0].g.position.x-newLife.bus.x)>=3.58+.98+.48);assert.equal(newLife.transit.passengers.filter(p=>p.state==='seated').length,3);
