import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return{url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const THREE=await import('three');
const {Lote}=await import('../src/render/lote.js');
const {pessoa,guardaChuva}=await import('../src/render/pessoas.js');
const {streetLayout,lightPhase,vehicleStep,clearCrosswalk}=await import('../src/render/street-layout.js');
const {streetShop,streetBus,streetDog}=await import('../src/render/street-models.js');
const {createStreetLife,tickStreetLife}=await import('../src/render/street-life.js');
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})})};
const mat=new THREE.MeshBasicMaterial();const R={op:mat,vd:mat,fo:mat,tl:mat,ext:mat,extFolha:mat,folha:mat,copa:mat};
for(const w of [10,20,40,70]){
 const l=streetLayout(w,10,{z:10.6,larg:4.4});
 assert.ok(l.shop[0].x+1.45<l.shop[1].x-1.45);
 assert.ok(l.shop.every(v=>v.z-1.17>l.far+1.8));
 assert.ok(Math.abs(l.busX+1.26-l.stop)<1e-9);
 for(const dir of [-1,1]){
  const c={x:l.cross-dir*6,dir,half:.98,vel:5,v:5};
  for(let i=0;i<80;i++)vehicleStep(c,[c],l,{color:'red'},.05);
  assert.ok((l.cross-c.x)*dir>=2.47,'red light stops before zebra');
 }
}
for(const type of ['ice','market']){
 const k=new Lote();streetShop(k,type);assert.ok(k.buf.op.p.every(Number.isFinite));assert.ok(k.max.y<2.3&&k.min.x>=-1.6&&k.max.x<=1.6);
}
const k=new Lote();streetBus(k);assert.ok(k.max.x<=1.81&&k.min.x>=-1.81&&k.max.z<.6&&k.min.z>-.6);
const d=streetDog(R);assert.equal(d.legs.length,4);
for(const w of [10,30]){
 const street={z:9.6,larg:4.4},cen={rua:street,street:streetLayout(w,8,street),fora:new THREE.Group()};
 const gente=(i,x,z,extra)=>{
  const g=pessoa(R,0x4d7dc2,[i%6,(i+3)%6,i%5],'',{v:i%12});g.position.set(x,-.06,z);cen.fora.add(g);const gc=guardaChuva(R,0x34567a);g.add(gc);return {g,gc,...extra};
 };
 const life=createStreetLife(R,cen,{w,h:8},gente),cars=[-1,1].map((dir,i)=>({g:new THREE.Group(),dir,vel:4.2,v:4,half:.98}));
 cars.forEach((c,i)=>c.g.position.set(i?life.l.cross-10:life.l.cross+10,0,life.l.z+2-c.dir*.5));
 const weather={chuva:0,neve:0,areia:0,cheia:0};let maxDoors=0,seenDog=false,wasCrossing=false,seenBag=false,seenIce=false,seenBus=false;
 for(let i=0;i<1700;i++){
  tickStreetLife(life,cars,.05,i*.05,weather,1,()=>{},1);
  maxDoors=Math.max(maxDoors,Math.abs(life.bus.doors[0].g.position.x-(.63-.14)));
  if(life.dog.g.visible&&Math.abs(life.dog.g.position.x-life.l.cross+5)>1)seenDog=true;
  if(life.shoppers[0].prop.visible)seenIce=true;if(life.shoppers[1].prop.visible)seenBag=true;
  if(life.bus.phase==='boarding')seenBus=true;
  if(life.crossing&&wasCrossing)assert.ok(clearCrosswalk([...cars,life.bus],life.l),'pedestrian protected from traffic');
  wasCrossing=life.crossing;
 }
 assert.ok(life.purchases>=4&&seenIce&&seenBag,'shop visits and purchases');
 assert.ok(life.boarded>=1&&seenBus&&maxDoors>.25,'bus arrives, opens door and boards passenger');
 assert.ok(life.crossings>=1,'pedestrian crosses with traffic stopped');
 assert.ok(seenDog&&life.leash.geometry.attributes.position.array.every(Number.isFinite),'animated dog and leash');
 const boardingBefore=life.boarded,crossBefore=life.crossings;
 // A delivery already in progress takes priority over beginning the bus boarding and crossing.
 for(let i=0;i<40;i++)tickStreetLife(life,cars,.05,90+i*.05,weather,1,()=>{},1,true);
 assert.equal(life.boarded,boardingBefore);assert.ok(life.crossings<=crossBefore+1);
 const before=JSON.stringify([life.clock,life.bus.x,life.walker.pos,life.cross.pos,life.purchases]);
 tickStreetLife(life,cars,0,100,weather,1,()=>{},1);assert.equal(JSON.stringify([life.clock,life.bus.x,life.walker.pos,life.cross.pos,life.purchases]),before);
 tickStreetLife(life,cars,.05,101,{chuva:1},.1,()=>{},1);assert.ok(!life.walker.g.visible&&!life.shoppers[0].p.g.visible);
 console.log('Rua '+w+'m: '+life.purchases+' compras, '+life.boarded+' embarque(s), '+life.crossings+' travessia(s), cachorro animado, pausa e clima.');
}
