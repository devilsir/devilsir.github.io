import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three');
const {BUILD,dados,P}=await import('../src/render/models3d.js'),{Lote}=await import('../src/render/lote.js'),{FURNITURE_SURFACES}=await import('../src/render/furniture-materials.js'),{hollowVessel,basin,cabinetShell}=await import('../src/render/furniture-shapes.js'),{CAMADA,NOMES,criarTexturas}=await import('../src/render/texturas.js'),{MODULES}=await import('../src/data/hardware.js');
const {motionDelta}=await import('../src/render/equipment-motion.js');
const {newGame}=await import('../src/sim/state0.js'),{parse,serialize}=await import('../src/sim/save.js'),{place}=await import('../src/sim/infra.js');
const {readFileSync}=await import('node:fs');
const reference=JSON.parse(readFileSync(new URL('./fixtures-furniture-bounds.json',import.meta.url)));
const maps=criarTexturas(128,2),size=128*128*4;
for(const [name,def] of Object.entries(FURNITURE_SURFACES)){
 const i=CAMADA[name],a=maps.alb.image.data.slice(i*size,(i+1)*size),n=maps.nor.image.data.slice(i*size,(i+1)*size),al=new Set(),nm=new Set();
 for(let j=0;j<size;j+=4){al.add(a[j]);nm.add(n[j]+n[j+1]*256);let x=n[j]/127.5-1,y=n[j+1]/127.5-1;assert.ok(x*x+y*y<=1.015);assert.equal(n[j+2],0);}
 assert.ok(al.size>4&&nm.size>5,name+' meaningful map');assert.ok(def.esc>0);
 const x=[0,0,0,0,0,0],y=x.slice();def.g(.07,.43,x);def.g(1.07,1.43,y);assert.ok(x.every((v,k)=>Math.abs(v-y[k])<1e-8),name+' seamless');
}
const covered=new Set(),count=Object.keys(MODULES).length;let current=0,previous=0;
for(const id of Object.keys(MODULES)){
 const original=reference[id];assert.ok(original,id);let sum=0;
 for(let r=0;r<4;r++)for(const seed of ['catalog',id,'variant-2']){
  const d=dados(seed),k=new Lote();const ry=r*Math.PI/2;k.em(0,0,0,ry,0,0,(q)=>BUILD[id](q,d));const a=original[seed];
  const rotate=(x,z)=>[x*Math.cos(ry)+z*Math.sin(ry),-x*Math.sin(ry)+z*Math.cos(ry)],corners=[rotate(a.lo[0],a.lo[2]),rotate(a.lo[0],a.hi[2]),rotate(a.hi[0],a.lo[2]),rotate(a.hi[0],a.hi[2])],lo=[Math.min(...corners.map(t=>t[0])),a.lo[1],Math.min(...corners.map(t=>t[1]))],hi=[Math.max(...corners.map(t=>t[0])),a.hi[1],Math.max(...corners.map(t=>t[1]))];
  for(let i=0;i<3;i++){assert.ok(k.min.toArray()[i]>=lo[i]-.025,id+' min '+i);assert.ok(k.max.toArray()[i]<=hi[i]+.025,id+' max '+i);}
  for(const key of ['assentos','slots','ventos','luzes','motion'])assert.deepEqual(d[key],a[key],id+' '+key);
  const g=Object.entries(k.buf),layers=new Set();let tris=0;
  for(const [name,b] of g){
   assert.ok(b.p.every(Number.isFinite)&&b.n.every(Number.isFinite)&&b.u.every(Number.isFinite),id+' invalid geometry '+name);
   assert.ok(b.i.every(i=>i>=0&&i<b.p.length/3&&Number.isInteger(i)));assert.equal(b.u.length,b.p.length/3*2);tris+=b.i.length/3;
   if(name==='op')for(let i=2;i<b.s.length;i+=4){assert.ok(Number.isFinite(b.s[i])&&b.s[i]>=0&&b.s[i]<NOMES.length,id+' invalid material');layers.add(NOMES[b.s[i]]);}
   if(b.i.length){const geo=k.geometria(name);assert.ok(geo.attributes.normal.count===geo.attributes.position.count);geo.dispose();}
  }
  assert.ok([...layers].some(n=>n.startsWith('furniture')),id+' not using new maps');for(const n of layers)covered.add(n);
  assert.ok(tris<=a.tris*1.55+350,id+' excessive triangle budget '+tris+'/'+a.tris);
  if(r===0&&seed==='catalog'){current+=tris;previous+=a.tris;}sum++;
 }
 assert.equal(sum,12);
}
assert.ok(current/previous<1.14);assert.equal(covered.size>12,true);
const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
const ray=(k,origin,dir)=>{const m=new T.Mesh(k.geometria('op'),mat);m.updateMatrixWorld();const r=new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...dir));const h=r.intersectObject(m)[0];m.geometry.dispose();return h?.point;};
const mug=new Lote();hollowVessel(mug,0,0,0,[[.028,0],[.032,.067],[.032,.075]],P.ceramica,{wall:.004,floor:.006,seg:20});
assert.ok(Math.abs(ray(mug,[0,.15,0],[0,-1,0]).y-.006)<.0001,'mug cavity floor');
const wallHit=ray(mug,[0,.055,0],[1,0,0]);assert.ok(wallHit.x>.02&&wallHit.x<.03,'inner wall exists');
const sink=new Lote();basin(sink,0,.9,0,.43,.30,.13,P.aco,{wall:.014});assert.ok(Math.abs(ray(sink,[0,1.2,0],[0,-1,0]).y-.784)<.001,'sink cavity');
const caseK=new Lote();cabinetShell(caseK,.8,1.4,.7,P.claro,0,0,0);
assert.ok(ray(caseK,[0,.6,.9],[0,0,-1]).z<-.30,'cabinet open volume to back panel');
for(const id of ['rack','rackliq','switch','storage']){
 const k=new Lote(),d=dados('test');BUILD[id](k,d);const p=ray(k,[0,.70,.65],[0,0,-1]);assert.ok(p.z<-.32,id+' actual open depth: '+p.z);
}
assert.equal(motionDelta(.1,4,true),0);
const S=newGame({mode:'sandbox',allTech:true,cash:1e9,seed:33}),st=S.sites[0];st.mods=[];st.w=70;st.h=70;let i=0;
for(const id of Object.keys(MODULES)){const x=i%8*8,y=Math.floor(i/8)*8;i++;const p=place(S,st,id,x,y,i%4);if(!p.ok){assert.match(p.msg||'',/extern|laje|pátio/i);}}
const restored=parse(serialize(S));assert.deepEqual(restored.sites[0].mods.map(({id,t,x,y,r})=>({id,t,x,y,r})),st.mods.map(({id,t,x,y,r})=>({id,t,x,y,r})));
console.log(count+' catalog models × 4 rotations × 3 variants; all 12 shared material maps and hollow cavity rays; geometry '+previous+' → '+current+' triangles; assignments, placement and save verified');
