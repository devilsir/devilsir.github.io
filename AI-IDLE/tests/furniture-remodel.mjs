import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
registerHooks({resolve(s,c,n){if(s==='three')return{url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados,P}=await import('../src/render/models3d.js'),{MODULES}=await import('../src/data/hardware.js'),{REMODEL_SURFACES}=await import('../src/render/furniture-remodel-materials.js'),{CAMADA,NOMES,criarTexturas}=await import('../src/render/texturas.js'),{sculptedSolid,moldedSlab,upholsteredCushion}=await import('../src/render/furniture-solid.js'),{hardwareChassis,gpuCard,gpuRotor,createHardwareVisuals,visualCardCount,HARDWARE_ROLE_COLORS}=await import('../src/render/hardware-visuals.js');
const {motionDelta}=await import('../src/render/equipment-motion.js');
const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),R={op:m,vd:m,fo:m,tl:m,copa:m,ext:m,piso:m,extFolha:m,folha:m};
const maps=criarTexturas(128,2),size=128*128*4;
for(const [name,def] of Object.entries(REMODEL_SURFACES)){
 const i=CAMADA[name],a=maps.alb.image.data.slice(i*size,(i+1)*size),n=maps.nor.image.data.slice(i*size,(i+1)*size),aa=new Set(),nn=new Set();
 for(let j=0;j<size;j+=4){aa.add(a[j]);nn.add(n[j]*256+n[j+1]);assert.ok((n[j]/127.5-1)**2+(n[j+1]/127.5-1)**2<1.015);assert.equal(n[j+2],0);}
 assert.ok(aa.size>5&&nn.size>5,name+' meaningful material');
 const x=[],y=[];def.g(.17,.41,x);def.g(1.17,1.41,y);assert.ok(x.every((p,i)=>Math.abs(p-y[i])<1e-8),name+' periodic');
}
const ref=JSON.parse(readFileSync(new URL('./fixtures-furniture-remodel-bounds.json',import.meta.url)));
let current=0,before=0,checked=0,changed=0;const used=new Set();
for(const id of Object.keys(MODULES)){
 let n=0;
 for(const seed of ['catalog',id,'variant-2'])for(let r=0;r<4;r++){
  const k=new Lote(),d=dados(seed),ry=r*Math.PI/2;k.em(0,0,0,ry,0,0,q=>BUILD[id](q,d));const original=ref[id][seed];
  const rot=(x,z)=>[x*Math.cos(ry)+z*Math.sin(ry),-x*Math.sin(ry)+z*Math.cos(ry)],corners=[rot(original.lo[0],original.lo[2]),rot(original.lo[0],original.hi[2]),rot(original.hi[0],original.lo[2]),rot(original.hi[0],original.hi[2])],lo=[Math.min(...corners.map(v=>v[0])),original.lo[1],Math.min(...corners.map(v=>v[1]))],hi=[Math.max(...corners.map(v=>v[0])),original.hi[1],Math.max(...corners.map(v=>v[1]))];
  for(let j=0;j<3;j++){assert.ok(k.min.toArray()[j]>=lo[j]-.025,id+' expanded min '+j);assert.ok(k.max.toArray()[j]<=hi[j]+.025,id+' expanded max '+j);}
  for(const key of ['assentos','slots','ventos','luzes','motion'])assert.deepEqual(d[key],original[key],id+' '+key);
  let tris=0;for(const [key,b] of Object.entries(k.buf)){assert.ok(b.p.every(Number.isFinite)&&b.n.every(Number.isFinite)&&b.u.every(Number.isFinite),id+' finite geometry');assert.ok(b.i.every(i=>i>=0&&i<b.p.length/3));tris+=b.i.length/3;if(key==='op')for(let i=2;i<b.s.length;i+=4)used.add(NOMES[b.s[i]]);}
  assert.ok(tris<original.tris*1.70+400,id+' local budget');if(r===0&&seed==='catalog'){before+=original.tris;current+=tris;if(tris!==original.tris)changed++;}n++;
 }assert.equal(n,12);checked++;
}
assert.ok(current/before<1.09);for(const name of Object.keys(REMODEL_SURFACES))assert.ok(used.has(name)||name==='furnitureHeatsink',name+' applied');
const shaped=new Lote();moldedSlab(shaped,1,.1,.6,P.madeira,0,0,0,{radius:.13});upholsteredCushion(shaped,.5,.15,.5,P.claro,0,.11,0);
for(const b of Object.values(shaped.buf))for(let i=0;i<b.i.length;i+=3){const q=b.i.slice(i,i+3),v=q.map(j=>new T.Vector3().fromArray(b.p,j*3)),n=q.map(j=>new T.Vector3().fromArray(b.n,j*3)),cross=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));assert.ok(cross.lengthSq()>1e-11,'no collapsed faces');assert.ok(cross.dot(n[0].add(n[1]).add(n[2]))>0,'outward winding');}
const root=new T.Group(),leds=new T.InstancedMesh(new T.BoxGeometry(1,1,1),m,4);
const rec=[{m:{id:'rack'},i:0,s:[0,.1,.2,.7,.4,.46,'srv'],M:new T.Matrix4()},{m:{id:'rack'},i:1,s:[0,.6,.2,.7,.4,.46,'srv'],M:new T.Matrix4()},{m:{id:'bench'},i:0,s:[0,.65,-.02,.26,.5,.52,'torre'],M:new T.Matrix4().makeTranslation(3,0,0)},{m:{id:'switch'},i:0,s:[0,.22,.15,.74,.26,.5,'portas'],M:new T.Matrix4().makeTranslation(4,0,0)}];
const v={id:'srv',role:'treino',parts:{gpu:['real',4]},state:'ok',on:true,util:.7},w={id:'pc',role:'inf',parts:{gpu:['real',2]},state:'ok',on:true,util:.8},map=new Map([['rack',[v]],['bench',[w]]]),batch=createHardwareVisuals(rec,leds,R,root),M=new T.Matrix4();
assert.equal(batch.sync(map),true);assert.equal(batch.gpu.count,2);assert.equal(batch.fans.count,4);leds.getMatrixAt(1,M);assert.equal(M.determinant(),0);leds.getMatrixAt(0,M);assert.ok(M.determinant()>0);
const color=new T.Color();batch.badges.getColorAt(0,color);assert.equal(color.getHex(),HARDWARE_ROLE_COLORS.treino);
batch.fans.getMatrixAt(0,M);const prior=M.elements.slice();batch.tick(map,0,true);batch.fans.getMatrixAt(0,M);assert.deepEqual(M.elements,prior);
batch.tick(map,.15,true);batch.fans.getMatrixAt(0,M);assert.notDeepEqual(M.elements,prior);const spun=M.elements.slice();batch.tick(map,.15,false);batch.fans.getMatrixAt(0,M);assert.deepEqual(M.elements,spun);
w.parts.gpu[1]=4;w.role='aluguel';assert.ok(batch.sync(map));assert.equal(batch.gpu.count,4);assert.equal(batch.fans.count,8);batch.badges.getColorAt(2,color);assert.equal(color.getHex(),HARDWARE_ROLE_COLORS.aluguel);
assert.equal(batch.sync(map),false);map.delete('bench');assert.equal(batch.sync(map),true);assert.equal(batch.gpu.count,0);assert.equal(batch.fans.count,0);
assert.equal(visualCardCount({parts:{gpu:['x',50]}}),8);assert.equal(motionDelta(.15,2,true),0);
// rotor clears actual ring at every angle and within axial envelope of GPU fan.
const k=new Lote();gpuRotor(k);for(let i=0;i<k.buf.op.p.length;i+=3){const [x,y,z]=k.buf.op.p.slice(i,i+3);assert.ok(Math.hypot(x,z)<.117,'radial cage clearance');assert.ok(Math.abs(y)<.013,'axial cage clearance');}
console.log(checked+' catalog modules, 4 rotations × 3 variants, '+changed+' changed triangle counts, '+before+' → '+current+' triangles; rounded solids, all maps, installed slots/GPU count/role, empty bays and actual frozen rotor verified.');
