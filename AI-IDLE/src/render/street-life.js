import * as THREE from 'three';
import { Lote } from './lote.js';
import { P,luz,tinta } from './models3d.js';
import { streetLayout,shopRoute,lightPhase,vehicleStep,clearCrosswalk,movePoint } from './street-layout.js';
import { streetShop,streetBus,streetDog,streetProp } from './street-models.js';
import { animar } from './pessoas.js';
import {vehicleWheels,rotateVehicleWheels,busDoors,setBusDoor,TRAFFIC_SCALE} from './vehicle-models.js';
import {bikeLane,bikeModel,tickBike} from './urban-activity.js';
import {createBusTransit,tickBusTransit,tickVehicleCrew,snapshotBusTransit,restoreBusTransit} from './vehicle-passengers.js';

function sign(text,color,w=2.3,h=.32){
 const c=document.createElement('canvas');c.width=512;c.height=96;
 const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,512,96);x.font='bold 51px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillStyle='white';x.fillText(text,256,49,490);
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,toneMapped:false,side:THREE.DoubleSide}));m.material.userData.solto=1;m.raycast=()=>{};return m;
}
function signal(R,group,x,z,ry){
 const g=new THREE.Group(),k=new Lote();
 k.cil(.035,.075,2.35,P.grafite,0,-.06,0,9);
 k.caixa(.22,.65,.16,P.grafite,0,1.8,0,{b:.025});
 k.malhas(R,g,0,2);g.position.set(x,0,z);g.rotation.y=ry;group.add(g);
 const lamps={};
 for(const [key,y,c] of [['red',2.3,0xe53638],['yellow',2.08,0xffc349],['green',1.88,0x4add7c]]){
  const mat=new THREE.MeshBasicMaterial({color:c,toneMapped:false});mat.userData.solto=1;
  const m=new THREE.Mesh(new THREE.SphereGeometry(.071,12,8),mat);m.scale.z=.35;m.position.set(0,y,.09);m.raycast=()=>{};g.add(m);lamps[key]={m,c};
 }
 return lamps;
}
function actor(g,point){
 g.g.position.set(point[0],-.055,point[1]);if(g.gc)g.gc.visible=false;return {...g,pos:[...point],angle:0,clock:0};
}
function face(g,angle,dt){
 const d=angle-g.rotation.y;g.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*9);
}
function act(p,target,pose,t,dt,speed=1.05){
 const m=target?movePoint(p.pos,target,speed,dt):{moving:false,arrived:true,angle:p.angle};
 if(m.moving){p.angle=m.angle;face(p.g,p.angle,dt);}
 else face(p.g,p.angle,dt);
 p.g.position.set(p.pos[0],-.055,p.pos[1]);animar(p.g,m.moving?'andar':pose,t,dt,{vel:speed,guarda:!!p.gc?.visible});
 return m.arrived;
}
export function pedestrianJourney(l,visits=0){
 const near=[l.cross-.95,l.z-1.05],nearCurb=[l.cross,l.z-.23],farCurb=[l.cross,l.far+.22],bench=[visits%2?l.district.x0+.8:l.district.x1-.8,l.district.z1-.35],benchApproach=[bench[0],bench[1]-.55],farPath=[[l.cross,l.district.walk],[bench[0],l.district.walk],benchApproach],nearPath=[[l.cross,l.z-.9],near];
 return {near,nearCurb,farCurb,bench,benchApproach,farPath,nearPath};
}
function advanceJourney(L,light,traffic,t,dt,deliveryActive,day){
 const q=L.journey,p=L.cross,l=L.l,route=pedestrianJourney(l,q.visits),next=(state,points=[])=>{q.state=state;q.way=0;q.timer=0;q.path=points.map(v=>[...v]);};
 const walk=()=>{if(q.way>=q.path.length)return true;if(act(p,q.path[q.way],'parado',t,dt,1.22))q.way++;return q.way>=q.path.length;};
 if(q.state==='home'){
  q.timer+=dt;p.angle=Math.PI/2;act(p,null,'observa',t,dt);
  if(q.timer>=6+q.visits%3*3&&day)next('approachOut',[...route.nearPath.slice(0,-1).reverse(),route.nearCurb]);
 }else if(q.state==='approachOut'){if(walk())next('waitOut');}
 else if(q.state==='approachBack'){if(walk())next('waitBack');}
 else if(q.state==='waitOut'||q.state==='waitBack'){
  const outbound=q.state==='waitOut';p.angle=outbound?0:Math.PI;act(p,null,'parado',t,dt);
  if(!deliveryActive&&light.walk&&clearCrosswalk(traffic,l)){L.crossing=true;next(outbound?'crossOut':'crossBack',[outbound?route.farCurb:route.nearCurb]);}
 }else if(q.state==='crossOut'||q.state==='crossBack'){
  if(walk()){
   L.crossing=false;L.crossings++;
   if(q.state==='crossOut')next('visitWalk',route.farPath);else next('homeWalk',route.nearPath);
  }
 }else if(q.state==='visitWalk'){if(walk())next('sitDown');}
 else if(['sitDown','visit','standUp'].includes(q.state)){
  if(p.gc)p.gc.visible=false;
  const sitting=q.state!=='standUp',duration=.82,progress=q.state==='visit'?1:Math.min(1,(q.timer+=dt)/duration),e=progress*progress*(3-2*progress),f=q.state==='standUp'?1-e:e;
  p.angle=Math.PI;face(p.g,p.angle,dt);p.pos=[route.bench[0],route.benchApproach[1]+(route.bench[1]-route.benchApproach[1])*f];p.g.position.set(p.pos[0],-.055,p.pos[1]);
  const scale=p.g.userData.malha?.scale.y||1,hip=(.365+.055+.048)/scale;
  animar(p.g,sitting?(q.visits%2?'relaxa':'leitura'):'parado',t,dt,{quadril:hip,guarda:false});
  if(q.state==='sitDown'&&progress===1)next('visit');
  else if(q.state==='visit'){q.timer+=dt;if(q.timer>=14+3*(q.visits%4))next('standUp');}
  else if(q.state==='standUp'&&progress===1){q.visits++;next('approachBack',[...route.farPath.slice(0,-1).reverse(),route.farCurb]);}
 }else if(q.state==='homeWalk'){if(walk())next('home');}
}
function shopActor(R,shop,gente,id,l,lane=0){
 const route=shopRoute(l,shop,lane),origin=route.origin,p=actor(gente(id,origin[0],origin[1],{}),origin);
 const prop=streetProp(R,shop.type==='ice');p.g.userData.ossos[6].add(prop);prop.position.set(0,-.19,.03);prop.visible=false;
 return {p,prop,shop,route,lane,origin,phase:'approach',timer:0,way:0,visits:0,walked:0};
}
export function createStreetLife(R,cen,st,gente){
 const l=cen.street||streetLayout(st.w,st.h,cen.rua,st.region),root=new THREE.Group();cen.fora.add(root);
 const signs=[],openSigns=[],people=[],shoppers=[],shopDoors=[];
 for(const [i,shop] of l.shop.entries()){
  const k=new Lote(),g=new THREE.Group();streetShop(k,shop.type,shop);k.malhas(R,g,0,2);g.position.set(shop.x,-.05,shop.z);root.add(g);
  const label=sign(shop.name,'#'+shop.color.toString(16).padStart(6,'0'),2.30,.235);label.rotation.y=Math.PI;label.position.set(0,1.948,-1.125);g.add(label);signs.push(label);
  const opened=sign('ABERTO','#387b62',.58,.15),closed=sign('FECHADO','#975655',.58,.15);
  for(const status of [opened,closed]){status.rotation.y=Math.PI;status.position.set(-.83,1.49,-1.105);g.add(status);}closed.visible=false;openSigns.push({opened,closed});
  if(shop.type==='market'){
   const doors=[];
   for(const side of [-1,1]){const d=new THREE.Group(),f=new Lote();f.caixa(.43,1.78,.025,P.vidro,0,0,0,{b:0});for(const x of [-.21,.21])f.caixa(.028,1.81,.039, P.aco,x,0,0,{b:0});f.caixa(.42,.035,.038,P.aco,0,.02,0,{b:0});f.caixa(.42,.035,.038,P.aco,0,1.75,0,{b:0});f.caixa(.035,.14,.04,P.aco,-side*.12,.82,-.04,{b:.005});f.malhas(R,d,0,2);d.position.set(.78+side*.22,.04,-1.125);g.add(d);doors.push({g:d,side});}
   shopDoors.push({shop,doors,amount:0});
  }
  const seller=actor(gente(13+i,...shop.seller,{}),shop.seller);seller.angle=Math.PI;people.push(seller);
  shoppers.push(shopActor(R,shop,gente,15+i,l,0));
 }
 for(const [i,shop] of l.shop.entries())shoppers.push(shopActor(R,shop,gente,23+i,l,1));
 const chatX=l.shop[1].x+3.1,chatZ=l.far+3.8;
 const chats=[actor(gente(17,chatX-.47,chatZ,{}),[chatX-.47,chatZ]),actor(gente(18,chatX+.47,chatZ,{}),[chatX+.47,chatZ])];
 chats[0].angle=Math.PI/2;chats[1].angle=-Math.PI/2;
 const dogStart=[(l.dogX1+l.dogX2)/2,l.walkZ],walker=actor(gente(19,...dogStart,{}),dogStart),dog=streetDog(R);root.add(dog.g);
 const leash=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(6),3)),new THREE.LineBasicMaterial({color:0x574635}));leash.material.userData.solto=1;leash.frustumCulled=false;root.add(leash);
 const lamps=[signal(R,root,l.cross-1.55,l.z-.21,-Math.PI/2),signal(R,root,l.cross+1.55,l.far+.28,Math.PI/2)];
 const indicator=sign('PEDESTRES','#424d55',.66,.22);indicator.position.set(l.cross-1.55,1.38,l.z-.21);indicator.rotation.y=Math.PI/2;root.add(indicator);
 const pedestrianLight=new THREE.Mesh(new THREE.BoxGeometry(.14,.14,.14),new THREE.MeshBasicMaterial({color:0xdd4947,toneMapped:false}));pedestrianLight.material.userData.solto=1;pedestrianLight.position.set(l.cross-1.55,1.54,l.z-.21);root.add(pedestrianLight);
 const journeyRoute=pedestrianJourney(l),cross=actor(gente(20,...journeyRoute.near,{visitProps:true}),journeyRoute.near);cross.angle=Math.PI/2;const journey={state:'home',timer:0,way:0,path:[],visits:0};
 const busK=new Lote(),busG=new THREE.Group();streetBus(busK,{dynamic:true});busK.malhas(R,busG,0,2);const wheels=vehicleWheels(R,busG,'bus');root.add(busG);
 const busSign=sign('ÔNIBUS 01','#29475a',.68,.14);busSign.position.set(-.45,1.11,-.48);busSign.rotation.y=Math.PI;busG.add(busSign);const bs2=sign('ÔNIBUS 01','#29475a',.68,.14);bs2.position.set(-.45,1.11,.48);busG.add(bs2);
 const doors=busDoors(R,busG);
 busG.scale.setScalar(TRAFFIC_SCALE);wheels.radius*=TRAFFIC_SCALE;const x=l.busX-14,bus={g:busG,x,dir:1,half:1.79*TRAFFIC_SCALE,vel:4.4,v:3,stop:l.busX,phase:'approach',dwell:0,doors,wheels};busG.position.set(x,-.065,l.busZ);
 const transit=createBusTransit(gente,bus,root,l);
 const lane=bikeLane(l),bike=bikeModel(R,gente(28,lane.x0,lane.z,{}),lane);root.add(bike.g);
 return {l,root,people,shoppers,openSigns,shopDoors,bike,shopOwner:new Map(),entries:0,exits:0,queueVisits:0,purchaseByShop:[0,0],chats,walker,dog,leash,lamps,indicator,pedestrianLight,cross,journey,crossing:false,bus,transit,dogDir:1,dogWait:0,clock:0,chatCycle:0,boarded:0,crossings:0,purchases:0};
}

export function tickStreetLife(life,cars,dt,t,weather,daylight,sombra,quality=1,deliveryActive=false,reduce=false){
 if(!life||dt<=0)return;
 const L=life,l=L.l,wet=Math.max(weather.chuva||0,weather.neve||0,weather.areia||0,weather.cheia||0),day=daylight==null||daylight>.22,open=day&&wet<.7;
 L.clock+=dt;
 tickBike(L.bike,dt,t,weather,day,reduce);
 const umbrella=weather.chuva>.22&&(weather.vento||0)<.75;
 for(const p of [...L.chats,L.walker,L.cross])if(p.gc)p.gc.visible=umbrella;
 for(const s of L.shoppers)if(s.p.gc)s.p.gc.visible=umbrella&&!['enter','pay','leave'].includes(s.phase);
 for(const p of L.people)if(p.gc)p.gc.visible=false;
 for(const d of L.shopDoors){const current=L.shopOwner.get(d.shop.index),target=open&&current&&['enter','leave','pay'].includes(current.phase)?1:0;d.amount+=Math.sign(target-d.amount)*Math.min(Math.abs(target-d.amount),dt*4);for(const o of d.doors)o.g.position.x=.78+o.side*(.22+(o.side>0?.275:.40)*d.amount);}
for(const v of L.openSigns){v.opened.visible=open;v.closed.visible=!open;}
 let light=lightPhase(L.clock);
 if(L.crossing)light={...light,color:'red'};
 for(const ls of L.lamps)for(const [key,item] of Object.entries(ls))item.m.material.color.set(key===light.color?item.c:0x292d34);
 L.pedestrianLight.material.color.set(light.walk||L.crossing?0x4add7c:0xdd4947);
 const traffic=[...cars,L.bus];
 for(const c of cars){c.x=c.g.position.x;c.half??=.98;if(c.headlight)c.headlight.visible=!day||wet>.45;}
 const bus=L.bus;
 if(bus.phase==='boarding'){bus.stop=l.busX;if(!deliveryActive)bus.dwell+=dt;}
 const weatherSlow=Math.max(weather.cheia||0,(weather.neve||0)*.6,(weather.areia||0)*.5);
 for(const c of traffic.slice().sort((a,b)=>a.dir===b.dir?(b.x-a.x)*a.dir:a.dir-b.dir)){
  if(c.fora)continue;
  const xBefore=c.x,wrapped=vehicleStep(c,traffic,l,light,dt,weatherSlow);
  if(wrapped){
   const neighbors=traffic.filter(o=>o!==c&&o.dir===c.dir&&Math.abs(o.x-c.x)<(o.half||.98)+c.half+.48);
   if(neighbors.length)c.x=Math.min(c.x*c.dir,...neighbors.map(o=>o.x*c.dir-(o.half||.98)-c.half-.5))*c.dir;
   if(c===bus){bus.phase='approach';bus.stop=l.busX;bus.dwell=0;}
  }
  if(c===bus&&bus.phase==='approach'&&Math.abs(bus.x-l.busX)<.055){bus.x=l.busX;bus.v=0;bus.phase='boarding';bus.dwell=0;}
  rotateVehicleWheels(c.wheels,wrapped?Math.abs(c.v*dt):Math.abs(c.x-xBefore));c.g.position.x=c.x;if(c!==bus)c.g.position.y=.075+Math.sin(t*11+c.vel)*.003;
 }
 tickBusTransit(L.transit,dt,t,deliveryActive,reduce);setBusDoor(bus.doors,L.transit.door);L.boarded=L.transit.boarded;
 for(const c of cars)tickVehicleCrew(c.crew,t,dt,reduce);
 advanceJourney(L,light,traffic,t,dt,deliveryActive,day&&wet<.7);
 // Visitors use the continuous pedestrian corridor and one checkout per shop.
 const walkRoute=(s,points,speed=1.22)=>{
   if(s.way>=points.length)return true;
   const before=[...s.p.pos];if(act(s.p,points[s.way],'parado',t,dt,speed))s.way++;
   s.walked+=Math.hypot(s.p.pos[0]-before[0],s.p.pos[1]-before[1]);
   const inside=s.shop.type==='market'&&s.p.pos[1]>s.shop.z-1.01&&s.p.pos[1]<s.shop.z+.9;
   if(inside)s.p.g.position.y=-.015;
   return s.way>=points.length;
 };
 const phase=(s,p)=>{s.phase=p;s.way=0;s.timer=0;};
 for(const s of L.shoppers){
  const i=s.shop.index;s.p.g.visible=open;s.prop.visible=open&&['leave','enjoy','return'].includes(s.phase);L.people[i].g.visible=open;
  if(!open)continue;
  if(s.phase==='approach'){if(walkRoute(s,s.route.approach)){phase(s,'queue');L.queueVisits++;s.p.angle=0;}}
  else if(s.phase==='queue'){
   if(!L.shopOwner.has(i)){L.shopOwner.set(i,s);phase(s,'enter');}
   else {s.p.angle=0;act(s.p,null,'parado',t,dt);}
  }else if(s.phase==='enter'){if(s.shop.type==='market'&&L.shopDoors.find(d=>d.shop===s.shop)?.amount<.92){act(s.p,null,'parado',t,dt);continue;}if(walkRoute(s,s.route.enter,.92)){phase(s,'pay');s.p.angle=0;if(s.shop.type==='market')L.entries++;}}
  else if(s.phase==='pay'){s.timer+=dt;act(s.p,null,'compra',t,dt);if(s.shop.type==='market')s.p.g.position.y=-.015;act(L.people[i],null,'compra',t,dt);if(s.timer>=2.8){phase(s,'leave');L.purchases++;L.purchaseByShop[i]++;s.visits++;}}
  else if(s.phase==='leave'){if(walkRoute(s,s.route.leave,1.08)){phase(s,'enjoy');L.shopOwner.delete(i);if(s.shop.type==='market')L.exits++;s.p.angle=Math.PI/2;}}
  else if(s.phase==='enjoy'){s.timer+=dt;act(s.p,null,s.shop.type==='ice'?'sorvete':'conversa',t,dt);if(s.timer>5){phase(s,'return');}}
  else if(s.phase==='return'){if(walkRoute(s,s.route.return,1.32)){const origin=s.lane?[l.district.x1-.6-(1-s.shop.index)*1.0,l.far+.78]:[Math.max(l.district.x0+.6,l.cross+.7),l.district.walk];s.route=shopRoute(l,s.shop,s.lane,origin);s.origin=origin;phase(s,'transit');}}
  else if(s.phase==='transit'){if(walkRoute(s,[s.origin],1.4))phase(s,'approach');}
 }
 for(const [i,p] of L.people.entries())if(open){if(L.shopOwner.get(i)?.phase!=='pay')act(p,null,'parado',t,dt);p.g.position.y=-.015;}
 // Meet, gesture, separate, and meet again.
 L.chatCycle=(L.chatCycle+dt)%29;
 const chatX=l.shop[1].x+3.1;
 for(const [i,p] of L.chats.entries()){
  const side=i?1:-1;p.g.visible=open;if(!open)continue;
  const target=[chatX+side*(L.chatCycle<4||L.chatCycle>21?.92:.46),l.far+3.8+(L.chatCycle>21?.12:0)];
  p.angle=i?-Math.PI/2:Math.PI/2;act(p,target,L.chatCycle>4&&L.chatCycle<21?'conversa':'parado',t,dt,.62);
 }
 // Leashed dog uses a separate sidewalk strip and animated gait/tail.
 const dogVisible=day&&wet<.75;L.walker.g.visible=dogVisible;L.dog.g.visible=dogVisible;L.leash.visible=dogVisible;
 if(dogVisible){
  const x1=l.dogX1,x2=l.dogX2;
  if(L.dogWait>0){L.dogWait-=dt;act(L.walker,null,'parado',t,dt);}
  else if(act(L.walker,[L.dogDir>0?x2:x1,l.walkZ],'parado',t,dt,.86)){L.dogDir*=-1;L.dogWait=1.2;}
  const p=L.walker.g.position,q=L.dog.g.position,desired=[p.x-L.dogDir*.52,p.z+.25],dogPos=[q.x,q.z];
  if(!L.dog.initialized){dogPos[0]=desired[0];dogPos[1]=desired[1];L.dog.initialized=true;}
  const r=movePoint(dogPos,desired,1.4,dt);q.set(dogPos[0],-.055,dogPos[1]);if(r.moving)face(L.dog.g,r.angle,dt);
  for(const [i,leg] of L.dog.legs.entries())leg.rotation.x=(r.moving?Math.sin(t*9+(i===0||i===3?0:Math.PI))*.52:0);
  L.dog.tail.rotation.y=Math.sin(t*6)*.45;
  L.walker.g.updateMatrixWorld(true);L.root.updateMatrixWorld(true);const from=L.root.worldToLocal(L.walker.g.userData.ossos[4].localToWorld(new THREE.Vector3(0,-.19,0)));
  const to=new THREE.Vector3(0,.33,.18).applyAxisAngle(new THREE.Vector3(0,1,0),L.dog.g.rotation.y).add(q),a=L.leash.geometry.attributes.position;a.setXYZ(0,from.x,from.y,from.z);a.setXYZ(1,to.x,to.y,to.z);a.needsUpdate=true;
 }
 for(const p of [...L.people,...L.shoppers.map(s=>s.p),...L.chats,L.walker,L.cross])if(p.g.visible)sombra(p.g.position,.58,-.04);
 for(const p of L.transit.passengers)if(p.state==='waiting'||p.state==='departed')sombra(p.g.position,.24,-.04);
}

export const snapshotStreetTraffic=(life,cars)=>({transit:snapshotBusTransit(life.transit),pedestrian:{layout:[life.l.cross,life.l.z,life.l.far,life.l.district.x1],journey:structuredClone(life.journey),pos:[...life.cross.pos],angle:life.cross.angle,crossing:life.crossing,crossings:life.crossings,clock:life.clock},cars:cars.map(c=>({x:c.g.position.x,v:c.v,angle:c.wheels?.angle||0,dir:c.dir}))});
export function restoreStreetTraffic(life,cars,s){
 if(!s)return;
 const q=s.pedestrian;if(q&&q.layout.every((x,i)=>x===[life.l.cross,life.l.z,life.l.far,life.l.district.x1][i])){
  life.journey=structuredClone(q.journey);life.cross.pos=[...q.pos];life.cross.angle=q.angle;life.cross.g.position.set(q.pos[0],-.055,q.pos[1]);life.cross.g.rotation.y=q.angle;life.crossing=q.crossing;life.crossings=q.crossings;life.clock=q.clock;
 }
 restoreBusTransit(life.transit,s.transit);setBusDoor(life.bus.doors,life.transit.door);life.boarded=life.transit.boarded;
 const dx=life.l.stop-s.transit.stop,lim=life.l.lim,placed=[life.bus];
 for(let i=0;i<cars.length;i++){
  const c=cars[i],old=s.cars[i],wrap=x=>x>=-lim&&x<=lim?x:((x+lim)%(2*lim)+2*lim)%(2*lim)-lim;
  c.half??=.98;c.x=wrap(old?.dir===c.dir?old.x+dx:c.g.position.x);
  for(let j=0;j<12&&placed.some(o=>o.dir===c.dir&&Math.abs(o.x-c.x)<(o.half||.98)+c.half+.48);j++)c.x=wrap(c.x-c.dir*4.2);
  c.v=old?.v??c.v;c.g.position.x=c.x;placed.push(c);if(c.wheels&&old){c.wheels.angle=old.angle;for(const g of c.wheels.groups)g.rotation.z=old.angle;}
 }
}
