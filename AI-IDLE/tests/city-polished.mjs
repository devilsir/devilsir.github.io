import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return{url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const THREE=await import('three');
const {Lote}=await import('../src/render/lote.js');
const {Nav}=await import('../src/render/nav.js');
const {streetLayout,streetStyle,shopRoute,shopRouteClear,onStreetPaving,districtReserved,crossAccess}=await import('../src/render/street-layout.js');
const {cityAccess,curbPieces,drawCityAccess}=await import('../src/render/street-plaza.js');
const {streetShop}=await import('../src/render/street-models.js');
const {createStreetLife,tickStreetLife}=await import('../src/render/street-life.js');
const {P}=await import('../src/render/models3d.js');
const {areaLago}=await import('../src/render/paisagem.js');
const {pessoa,guardaChuva}=await import('../src/render/pessoas.js');
const regions=['br','us','no','eu','in','gc','sg','cn','ke'];
assert.equal(new Set(regions.map(r=>JSON.stringify(streetStyle(r)))).size,9);
let routes=0,total=0;
for(const region of regions)for(const [w,h,ext] of [[8,8,0],[20,12,0],[38,25,13],[70,45,40]]){
 const l=streetLayout(w,h,{z:h/2+5.6,larg:4.4},region),lake=areaLago(w/2+ext,h/2),A=cityAccess(w,h,ext,l,lake),d=l.district;
 assert.ok(A.lanes[0].x+2.35<-w/2-1.5);assert.ok(A.lanes[1].x-2.35>lake.x1);
 assert.ok(A.lanes.every(q=>q.end===l.z+.06));assert.equal(l.serviceZ,l.z+1.05);
 assert.ok(districtReserved(l,l.shop[0].x,l.shop[0].z,0));assert.ok(crossAccess(l,l.cross,l.far+.4));
 const gaps=curbPieces(-95,95,[[l.cross-1.42,l.cross+1.42],...A.lanes.map(q=>[q.x-1.3,q.x+1.3])]);assert.ok(gaps.every(([a,b])=>b>a));
 const k=new Lote();drawCityAccess(k,l,A,P.concreto,P.grafite,{folha:0x68965f});
 for(const s of l.shop)k.em(s.x,-.05,s.z,0,0,0,g=>streetShop(g,s.type,s));
 const nav=new Nav(d.x1-d.x0+.6,d.z1-d.z0+.2,(d.x0+d.x1)/2,(d.z0+d.z1)/2);
 nav.rasterizar(k.buf.op);nav.rasterizar(k.buf.vd);nav.folga();
 for(const s of l.shop)for(const lane of [0,1]){
  const r=shopRoute(l,s,lane),path=[...r.approach,...r.enter,...r.leave,...r.return];
  assert.ok(shopRouteClear(l,s,path),region+' '+s.type+' paved route');
  for(let i=1;i<path.length;i++)assert.ok(nav.passoLivre(path[i-1],path[i]),region+' '+w+' '+s.type+' geometry obstacle '+JSON.stringify([path[i-1],path[i]]));
  routes++;
 }
 assert.ok(k.buf.op.i.length/3<14000,'detailed trim and two shops triangle budget');
 assert.ok(k.buf.op.p.every(Number.isFinite));
 total+=k.buf.op.i.length/3;
}
console.log(routes+' rotas de lojas em nove regiões e quatro tamanhos: piso, entradas, geometria, calçada e lago; '+Math.round(total/36)+' triângulos médios.');
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})})};
const mat=new THREE.MeshBasicMaterial(),R={op:mat,vd:mat,fo:mat,tl:mat,ext:mat,extFolha:mat,folha:mat,copa:mat};
for(const [region,w] of [['br',8],['no',38],['cn',70]]){
 const st={w,h:12,region},rua={z:11.6,larg:4.4},cen={rua,street:streetLayout(w,12,rua,region),fora:new THREE.Group()};
 const gente=(i,x,z,extra)=>{const g=pessoa(R,0x4d7dc2,[i%6,(i+3)%6,i%5],'',{v:i%12});g.position.set(x,-.06,z);cen.fora.add(g);return {g,gc:guardaChuva(R,0x34567a),...extra};};
 const life=createStreetLife(R,cen,st,gente),weather={chuva:0,neve:0,areia:0,cheia:0};let queue=false,indoor=false;
 for(let i=0;i<2200;i++){
  tickStreetLife(life,[],.05,i*.05,weather,1,()=>{},1);
  for(const s of life.shoppers){
   assert.ok(onStreetPaving(life.l,...s.p.pos),region+' walking surface');
   if(s.phase==='queue')queue=true;
   if(s.shop.type==='market'&&s.p.pos[1]>s.shop.z-1.0&&s.p.pos[1]<s.shop.z+.9)indoor=true;
  }
  for(const shop of life.l.shop)assert.ok(life.shoppers.filter(s=>s.shop===shop&&['enter','pay','leave'].includes(s.phase)).length<=1);
 }
 assert.ok(queue&&indoor&&life.entries>=2&&life.exits>=2&&life.purchaseByShop.every(n=>n>=2));
 assert.ok(life.boarded>0&&life.crossings>0);
 const p=life.purchases,b=life.boarded,c=life.crossings;tickStreetLife(life,[],0,120,weather,1,()=>{},1);assert.equal(life.purchases,p);
 for(let i=0;i<20;i++)tickStreetLife(life,[],.05,121+i*.05,weather,1,()=>{},1,true);assert.equal(life.boarded,b);assert.ok(life.crossings<=c+1);
 console.log(region+' '+w+'m: '+life.purchases+' compras, '+life.entries+' entradas de mercado, '+life.exits+' saídas, '+life.queueVisits+' entradas na fila.');
}
const {montarCenario}=await import('../src/render/cenario.js');
const {newGame}=await import('../src/sim/state0.js');
let meshes=0;
for(const [i,region] of regions.entries()){
 const S=newGame({mode:'sandbox',seed:10+i*11,cash:1e8,allTech:true}),st=S.sites[0];st.region=region;st.w=10+i*2;st.h=10;st.patio=i%3?5:0;
 const cen=montarCenario({...R,piso:mat},S,st);
 assert.equal(cen.street.shop.length,2);assert.equal(cen.street.style,streetStyle(region));
 assert.ok(cen.street.shop.every(s=>districtReserved(cen.street,s.x,s.z)));
 assert.ok(cen.access.lanes[1].x-2.35>cen.lago.x1);
 cen.raiz.traverse(o=>{if(o.geometry){assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),region+' scenario mesh');meshes++;o.geometry.dispose();}});
}
console.log('Cenário real: nove regiões/sementes, '+meshes+' malhas finitas, com e sem pátio.');
