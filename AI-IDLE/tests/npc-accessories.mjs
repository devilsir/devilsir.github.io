import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return{url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const T=await import('three'),{pessoa,animar,guardaChuva}=await import('../src/render/pessoas.js'),{gripWorld,GRIP,KEY_CONTACT,contactKeyboard,surfaceGap}=await import('../src/render/hand-contact.js'),{createVehicleCrew,STEERING,VEHICLE_SEATS,tickVehicleCrew}=await import('../src/render/vehicle-passengers.js'),{bikeModel,tickBike}=await import('../src/render/urban-activity.js'),{BUILD,dados}=await import('../src/render/models3d.js'),{Lote}=await import('../src/render/lote.js'),{accessoriesFor}=await import('../src/render/npc-accessories.js');
const mat=new T.MeshBasicMaterial(),R={op:mat,vd:mat,fo:mat,tl:mat,ext:mat,folha:mat,copa:mat};
const variants=Array.from({length:24},(_,i)=>({look:[i%6,(i*3+1)%6,(i*7)%5],role:['dev','pesquisador','comercial','tecnico','suporte','professor',''][i%7],opt:{v:i%12,capacete:i===3,frio:i===8,workProps:true}}));variants.push({look:[1,4,2],role:'',opt:{v:7,workProps:true}});
const states=['andar','digita','pesquisa','leitura','joga','bebe','reuniao','conversa','telefone','acena','inclina','relaxa','observa','protesta','conserta','cruzado','compra','sorvete','parado','pedala','rema','passageiro','motorista'];
const seen=new Set(),V=(...x)=>new T.Vector3(...x);
function update(g){g.updateMatrixWorld(true);g.userData.malha.skeleton.update();}
function points(g,part){const m=g.userData.malha;return Array.from({length:part.count},(_,i)=>m.getVertexPosition(part.start+i,V()).applyMatrix4(m.matrixWorld));}
function hands(g,s){return g.userData.malha.geometry.userData.accessories.filter(p=>p.side===s&&(p.name.startsWith('finger')||['palm','thumb'].includes(p.name))).flatMap(p=>points(g,p));}
function lineClear(pts,center,axis){return Math.min(...pts.map(p=>p.clone().sub(center).cross(axis).length()));}
let maxTriangles=0;
for(const v of variants){
 const g=pessoa(R,0x547a91,v.look,v.role,v.opt),m=g.userData.malha,geo=m.geometry,parts=geo.userData.accessories,skin=geo.attributes.skinIndex,grip=geo.morphAttributes.position[2],normal=geo.morphAttributes.normal[2];
 maxTriangles=Math.max(maxTriangles,geo.index.count/3);assert.ok(geo.index.count/3<10500);
 for(const p of parts){seen.add(p.name);assert.ok(p.count>0&&p.start+p.count<=geo.attributes.position.count);if(['watch','ring','palm','thumb','nail'].includes(p.name)||p.name.startsWith('finger'))for(let i=p.start;i<p.start+p.count;i++)assert.equal(skin.getX(i),p.side===1?4:6);if(['earring','glasses','cap'].includes(p.name))for(let i=p.start;i<p.start+p.count;i++)assert.equal(skin.getX(i),2);}
 assert.equal(parts.filter(p=>p.name==='nail').length,10);assert.equal(parts.filter(p=>p.name==='thumb').length,2);
 for(const p of parts.filter(p=>p.name==='ring'||p.name==='nail'||p.name.startsWith('finger')))assert.ok(Array.from({length:p.count},(_,i)=>p.start+i).some(i=>Math.abs(grip.getY(i))+Math.abs(grip.getZ(i))>.001&&Math.abs(normal.getY(i))+Math.abs(normal.getZ(i))>.001));
 const lens=g.getObjectByName('lentes');if(lens){assert.equal(lens.parent,g.userData.ossos[2]);assert.ok(lens.geometry.attributes.position.count>20);assert.equal(lens.geometry.userData.keep,1);}
 for(let yaw=0;yaw<4;yaw++){
  g.rotation.y=yaw*Math.PI/2;
  for(const state of states){animar(g,state,.4,.18,{quadril:.47,vel:1.2});update(g);for(const p of parts){const pt=points(g,{...p,count:1})[0];assert.ok(pt.toArray().every(Number.isFinite)&&pt.length()<3.2);}}
 }
 const before=[...m.morphTargetInfluences];animar(g,'acena',50,0);assert.deepEqual(m.morphTargetInfluences,before);
}
for(const p of ['watch','earring','glasses','cap','ring','necklace','nail'])assert.ok(seen.has(p),p+' real variant');
let minSkin=Infinity,maxAnchor=0;
const sample=g=>{update(g);for(const side of [-1,1]){const b=g.userData.ossos[side===1?4:6],a=gripWorld(g,side),axis=V(1,0,0).transformDirection(b.matrixWorld),d=lineClear(hands(g,side),a,axis);minSkin=Math.min(minSkin,d);assert.ok(d>.0035*b.getWorldScale(V()).x);}};
const actor=pessoa(R,0x547a91,[1,2,3],'dev',{v:5,workProps:true});
for(let t=0;t<24;t++)animar(actor,'bebe',t*.08,.08);
update(actor);sample(actor);let cup=actor.userData.props.cup;assert.ok(cup.visible);assert.ok(cup.localToWorld(V(.065,.043,0)).distanceTo(gripWorld(actor,-1))<1e-6);assert.ok(lineClear(hands(actor,-1),gripWorld(actor,-1),V(1,0,0).transformDirection(cup.matrixWorld))>.0035*actor.userData.malha.scale.x);
for(let i=0;i<20;i++)animar(actor,'leitura',i*.08,.08);update(actor);const book=actor.userData.props.book;assert.ok(book.visible);const targetBook=book.localToWorld(V(-.088,0,-.08)),distBook=targetBook.distanceTo(gripWorld(actor,-1));console.log('book contact',distBook);assert.ok(distBook<.025);
const umb=guardaChuva(R,0x325f86);actor.add(umb);actor.userData.umbrella=umb;umb.visible=true;
for(let i=0;i<20;i++){animar(actor,'andar',i*.07,.07,{guarda:true});update(actor);const target=umb.userData.content.localToWorld(V(0,0,0)),d=target.distanceTo(gripWorld(actor,-1));maxAnchor=Math.max(maxAnchor,d);assert.ok(d<1e-5);const clear=lineClear(hands(actor,-1),target,V(0,1,0).transformDirection(umb.matrixWorld));assert.ok(clear>.0025,'umbrella shaft skin clearance');}
umb.visible=false;
for(const type of Object.keys(VEHICLE_SEATS)){
 const root=new T.Group(),crew=createVehicleCrew(()=>({g:pessoa(R,0x658e9a,[1,2,3],'',{v:5})}),root,type,0,1),g=crew.list[0].g;for(let i=0;i<6;i++)tickVehicleCrew(crew,i*.1,.1);
 update(g);sample(g);
 for(const side of [-1,1]){const [x,y,z,r]=STEERING[type],target=V(x,y,z-side*r),d=target.distanceTo(gripWorld(g,side));maxAnchor=Math.max(maxAnchor,d);assert.ok(d<.003,type+' grip reaches wheel');const rad=type==='car'?.00085:type==='truck'?.00155:.00135;const distances=hands(g,side).map(p=>Math.hypot(p.x-x,Math.hypot(p.y-y,p.z-z)-r));const closest=Math.min(...distances);console.log('rim '+type,closest,rad);assert.ok(closest>rad-.00015,type+' wheel surface excessive overlap');}
}
const biker=pessoa(R,0x547a91,[1,2,3],'dev',{v:5}),bike=bikeModel(R,{g:biker},{x0:0,x1:4,z:0});for(let f=0;f<24;f++){tickBike(bike,.05,f*.05,{},true);update(biker);for(const side of [-1,1]){const target=bike.g.localToWorld(V(side*.208,.735,.27)),d=target.distanceTo(gripWorld(biker,side));maxAnchor=Math.max(maxAnchor,d);assert.ok(d<.025,'bike grip');const axis=V(1,0,0).transformDirection(bike.g.matrixWorld),clear=lineClear(hands(biker,side),target,axis);assert.ok(clear>.0025,'bike grip surface');}}sample(biker);
let keyboardChecks=0,mouseChecks=0;
for(const id of Object.keys(BUILD))for(let turn=0;turn<4;turn++){
 const k=new Lote(),d=dados(id),angle=turn*Math.PI/2;k.em(0,0,0,angle,0,0,k=>BUILD[id](k,d));if(!k.keyContacts.length)continue;
 for(const seat of d.assentos.filter(a=>a[4]==='digita')){
  const a=pessoa(R,0x547a91,[1,2,3],'dev',{v:5});a.position.copy(V(seat[0],0,seat[1]).applyAxisAngle(V(0,1,0),angle));a.rotation.y=seat[2]+angle;
  const keys=k.keyContacts.slice().sort((a,b)=>a.center.distanceToSquared(a.position||V(seat[0],0,seat[1]).applyAxisAngle(V(0,1,0),angle))-b.center.distanceToSquared(V(seat[0],0,seat[1]).applyAxisAngle(V(0,1,0),angle)))[0];
  for(let i=0;i<12;i++)animar(a,'digita',i*.08,.08,{quadril:seat[3],desktopAction:{action:'type',cursor:[128,80],t:i*.08}});
  contactKeyboard(a,keys,0,{action:'type'});update(a);
  for(const side of [-1,1]){const target=keys.center.clone().addScaledVector(keys.axis,side*.079+.010*Math.sin(side)).addScaledVector(keys.front,.014*Math.sin(side));const delta=target.distanceTo(gripWorld(a,side,KEY_CONTACT));assert.ok(delta<.060,id+' reaches keyboard rotation '+turn);const gap=surfaceGap(a,side,keys,false,1);if(turn===0)console.log('keySurface',id,gap);assert.ok(gap>-.003&&gap<.011,id+' finger skin contact with keys');}
  keyboardChecks++;
  for(let i=0;i<8;i++)animar(a,'digita',i*.08,.08,{quadril:seat[3],desktopAction:{action:'move',cursor:[128,80],t:i*.08}});contactKeyboard(a,keys,0,{action:'move'});update(a);
  const delta=keys.mouse.distanceTo(gripWorld(a,-1));if(delta>.025)console.log('mouse',id,delta);assert.ok(delta<.060,id+' reaches mouse');const gap=surfaceGap(a,-1,keys,true,1);assert.ok(gap>-.003&&gap<.011,id+' finger skin contact with mouse');const mp=hands(a,-1).filter(p=>Math.abs(p.clone().sub(keys.mouse).dot(keys.axis))<.024&&Math.abs(p.clone().sub(keys.mouse).dot(keys.front))<.033);if(turn===0)console.log('mouseSurface',id,mp.length,Math.min(...mp.map(p=>p.y-(keys.mouse.y-.008))));mouseChecks++;
 }
}
assert.ok(keyboardChecks>0);
console.log(variants.length+' variants × '+states.length+' poses × 4 angles; '+seen.size+' actual parts; '+maxTriangles+' triangle budget, grip cavity, cup handle, book, umbrella, '+keyboardChecks+' keyboards, '+mouseChecks+' mouse anchors, wheel and bicycle anchors; max anchor error '+maxAnchor.toFixed(4)+' m, min measured hand radial clearance '+minSkin.toFixed(4)+' m.');
