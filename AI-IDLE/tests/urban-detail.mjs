import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const THREE=await import('three'),{Lote}=await import('../src/render/lote.js'),{P}=await import('../src/render/models3d.js');
const {streetLayout,onStreetPaving}=await import('../src/render/street-layout.js'),{bikeLane,bikeModel,tickBike,rowerModel,tickRower}=await import('../src/render/urban-activity.js'),{createStreetLife,tickStreetLife}=await import('../src/render/street-life.js'),{pessoa,guardaChuva}=await import('../src/render/pessoas.js'),{areaLago,bacia}=await import('../src/render/paisagem.js'),{dados}=await import('../src/render/models3d.js');
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})})};
const R=Object.fromEntries(['op','vd','fo','tl','ext','extFolha','folha','copa'].map(k=>[k,new THREE.MeshBasicMaterial()]));
const gente=(id,x,z)=>{const g=pessoa(R,0x376f9a,[id%6,1,1],'',{v:id%12});g.position.set(x,-.055,z);const gc=guardaChuva(R,0x7766a0);g.add(gc);g.userData.umbrella=gc;return {g,gc};};
const dry={chuva:0,vento:0,neve:0,cheia:0,areia:0},rain={...dry,chuva:.4};
let lanes=0;
for(const region of ['br','us','no','eu','in','gc','sg','cn','ke'])for(const w of [8,18,36,70]){
 const l=streetLayout(w,12,{z:11.6,larg:4.4},region),b=bikeLane(l);
 assert.ok(b.x0<b.x1&&b.x1+1<l.dogX1);
 for(const x of [b.x0,b.x1])for(const z of [b.z-.29,b.z+.29])assert.ok(onStreetPaving(l,x,z));
 const life=createStreetLife(R,{street:l,rua:{z:l.z,larg:l.larg},fora:new THREE.Group()},{w,h:12,region},gente);
 let door=false,pass=false,umb=false;
 for(let i=0;i<1200;i++){
  tickStreetLife(life,[],.05,i*.05,i<100?rain:dry,1,()=>{});
  const b=life.bike,d=life.shopDoors[0];
  assert.ok(b.x>=b.lane.x0-1e-6&&b.x<=b.lane.x1+1e-6);
  assert.ok(b.g.position.z>l.far&&b.g.position.z<l.far+2.2);
  if(d.amount>.92)door=true;if(life.entries>0)pass=true;
  if(i<100&&life.cross.gc.visible)umb=true;
  if(i>200&&b.g.visible){assert.ok(b.rider.userData.ossos[1].rotation.x>.30);assert.ok(b.rider.userData.ossos[8].rotation.x>.1);assert.ok(b.wheels.every(w=>Math.abs(w.rotation.x-b.travel/.257)<1e-8));}
  for(const s of life.shoppers)if(s.shop.type==='market'&&s.p.pos[1]>s.shop.z-1.02&&s.phase==='enter')assert.ok(d.amount>.9);
 }
 assert.ok(door&&pass&&umb,region+' actual interaction');
 const b0=life.bike.travel,clock=life.clock;tickStreetLife(life,[],0,100,rain,1,()=>{});assert.equal(life.bike.travel,b0);assert.equal(life.clock,clock);
 tickStreetLife(life,[],.05,100,{...dry,chuva:1},1,()=>{});assert.equal(life.bike.g.visible,false);
 lanes++;
}
const lake0=areaLago(5,5),k=new Lote(),lake={...lake0,...bacia(k,dados('depth'),lake0,{chao:0x7e9c65})};
const boat=new THREE.Group(),rower=rowerModel(R,boat,gente(29,0,0));
let moved=false;
for(let i=0;i<200;i++){const active=tickRower(boat,rower,lake,.05,i*.05,90,dry,true);assert.ok(active);assert.ok(lake.depthAt(boat.position.x,boat.position.z)>1.0);if(Math.abs(boat.position.x-lake.cx)>1)moved=true;}
assert.ok(moved&&rower.rider.visible);assert.ok(rower.rider.userData.ossos[0].position.y<.35);
const q=boat.position.clone();assert.ok(tickRower(boat,rower,lake,0,100,90,dry,true));assert.ok(q.equals(boat.position));
for(const [level,weather,day] of [[30,dry,true],[90,{...dry,raio:1},true],[90,dry,false]]){assert.ok(!tickRower(boat,rower,lake,.1,100,level,weather,day));assert.ok(!rower.rider.visible);}
console.log(lanes+' regional/site combinations; paved bicycle rides, pause, rain umbrellas, automatic shop door and entry; safe depth/visibility for rowing.');
