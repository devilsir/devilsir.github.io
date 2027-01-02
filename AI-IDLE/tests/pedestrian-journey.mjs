import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{P}=await import('../src/render/models3d.js'),{streetShop}=await import('../src/render/street-models.js'),{pessoa}=await import('../src/render/pessoas.js'),{streetLayout,lightPhase,clearCrosswalk,onStreetPaving}=await import('../src/render/street-layout.js'),{createStreetLife,tickStreetLife,pedestrianJourney,snapshotStreetTraffic,restoreStreetTraffic}=await import('../src/render/street-life.js'),{drawCityAccess,cityAccess}=await import('../src/render/street-plaza.js'),{Nav}=await import('../src/render/nav.js'),{areaLago}=await import('../src/render/paisagem.js');
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})})};
const m=new T.MeshBasicMaterial(),R={op:m,vd:m,fo:m,ext:m,extFolha:m,folha:m,copa:m,tl:m};
let layouts=0,walks=0,visits=0,restored=0,maxCross=0;
const weather={chuva:0,neve:0,areia:0,cheia:0};
for(const [i,region] of ['br','us','no','eu','in','gc','sg','cn','ke'].entries()){
 const w=[8,18,36,70][i%4],h=12,l=streetLayout(w,h,{z:11.6,larg:4.4},region),k=new Lote(),access=cityAccess(w,h,0,l,areaLago(w/2,h/2));
 drawCityAccess(k,l,access,P.concreto,P.grafite,{folha:0x68965f});
 for(const s of l.shop)k.em(s.x,-.05,s.z,0,0,0,g=>streetShop(g,s.type,s));
 const d=l.district,nav=new Nav(d.x1-d.x0+.6,d.z1-d.z0+.2,(d.x0+d.x1)/2,(d.z0+d.z1)/2);nav.rasterizar(k.buf.op);nav.rasterizar(k.buf.vd);nav.folga();
 for(let j=0;j<2;j++){
  const route=pedestrianJourney(l,j),way=[route.farCurb,...route.farPath];
  for(let a=0;a<way.length;a++){assert.ok(onStreetPaving(l,...way[a]),region+' paved crossing destination');if(a>0)assert.ok(nav.passoLivre(way[a-1],way[a]),region+' bench path obstacle '+JSON.stringify([way[a-1],way[a]]));}
 }
 const make=()=>{const cen={rua:{z:l.z,larg:l.larg},street:l,fora:new T.Group()};return createStreetLife(R,cen,{w,h,region},(i,x,z,e)=>{const g=pessoa(R,0x5688ac,[i%6,i%6,i%5],'',{v:i%12,workProps:!!e?.visitProps});g.position.set(x,-.055,z);cen.fora.add(g);return {g,...e};});};
 const life=make(),p=life.cross,cars=[-1,1].map((dir,i)=>({g:new T.Group(),dir,vel:4.2,v:4,half:1.98}));cars.forEach((c,i)=>c.g.position.set(i?l.cross-10:l.cross+10,0,l.z+l.larg/2-c.dir*l.larg/4));
 let old=life.journey.state,lastCrossEnd=-1,crossTime=0,firstVisit=false,visitBegin=0,recorded=false,paused=false,freeCount=0;
 for(let t=0;t<300;t+=.1){
  const pending=t<35,tick=()=>tickStreetLife(life,cars,.1,t,weather,1,()=>{},1,pending,false);
  tick();const q=life.journey,state=q.state;
  if(!recorded&&state==='visit'){
   const snap=snapshotStreetTraffic(life,cars),other=make(),otherCars=cars.map(c=>({...c,g:new T.Group()}));restoreStreetTraffic(other,otherCars,snap);
   assert.deepEqual(snapshotStreetTraffic(other,otherCars).pedestrian,snap.pedestrian);restored++;recorded=true;
  }
  if(!paused&&life.crossing){
   const snap=snapshotStreetTraffic(life,cars).pedestrian;tickStreetLife(life,cars,0,t,weather,1,()=>{},1,false,false);
   assert.deepEqual(snapshotStreetTraffic(life,cars).pedestrian,snap);paused=true;
  }
  if(pending)assert.ok(!life.crossing,'no crossing during delivery');
  if(life.crossing){
   assert.ok(state==='crossOut'||state==='crossBack');
   assert.ok(Math.abs(p.pos[0]-l.cross)<.04);
   assert.ok(clearCrosswalk([...cars,life.bus],l),region+' pedestrian and moving vehicle overlap');
   crossTime+=.1;
   if(old!==state){
    assert.ok(lightPhase(life.clock).walk,region+' pedestrian starts only on walk');
    assert.ok(lastCrossEnd<0||t-lastCrossEnd>=12,region+' pedestrian cannot immediately recross');
   }
  }else{
   if(crossTime>0){maxCross=Math.max(maxCross,crossTime);crossTime=0;lastCrossEnd=t;walks++;}
   assert.ok(p.pos[1]<=l.z+1e-4||p.pos[1]>=l.far-1e-4,'pedestrian in road without crossing');
  }
  if(state==='visit'){
   if(old!==state)visitBegin=t;const route=pedestrianJourney(l,q.visits);
   assert.deepEqual(p.pos,route.bench);
   if(q.timer>1){assert.ok(Math.abs(p.g.userData.ossos[0].getWorldPosition(new T.Vector3()).y-.413)<.026,'hip aligned on real bench');if(q.visits%2===0)assert.ok(p.g.userData.props.book.visible,'reads actual book');firstVisit=true;}
  }
  if(old==='visit'&&state==='standUp'){assert.ok(t-visitBegin>=13.9);visits++;}
  if(state==='home'&&q.visits>0)freeCount++;
  old=state;
 }
 assert.ok(recorded&&paused&&firstVisit&&life.crossings>=2&&freeCount>0,region+' completed destination and returned');
 layouts++;
}
console.log(layouts+' regional layouts: '+walks+' safe crossings, '+visits+' real bench visits, '+restored+' phase restorations, delivery/pause respected, max crossing time '+maxCross.toFixed(1)+' s; no immediate return.');
