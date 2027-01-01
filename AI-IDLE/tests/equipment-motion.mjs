import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const THREE=await import('three');
const {BUILD,dados}=await import('../src/render/models3d.js');
const {Lote}=await import('../src/render/lote.js');
const {createEquipmentBatch,equipmentContext,equipmentPose,fanRate,motionDelta,motorFrame,fanBlades}=await import('../src/render/equipment-motion.js');
const {newGame}=await import('../src/sim/state0.js');
const {parse,serialize}=await import('../src/sim/save.js');
const {layout,place,tickInfra}=await import('../src/sim/infra.js');
const {MODULES}=await import('../src/data/hardware.js');
const root=new THREE.Group(),R={op:new THREE.MeshBasicMaterial({vertexColors:true})};
const S=newGame({mode:'sandbox',startDate:'2025-01-01',allTech:true,cash:1e9,seed:42}),st=S.sites[0];
const ids=['cameras','labor','simulador','etar','switchdesk','switchfabric','quadro','bateria','seguranca','backupseg','firewall','ac','freecool','gerador','cdu','rack'];
const mk=(id,i,rot=0)=>{const m={id:'test'+i,t:id},d=dados(m.id),k=new Lote();d.dynamicMotion=true;const matrix=new THREE.Matrix4().makeRotationY(-rot*Math.PI/2);BUILD[id](k,d);const rec=d.motion.map(x=>({m,d:x,matrix}));return {m,k,rec,d};};
const mat=new THREE.Matrix4(),pos=new THREE.Vector3(),q=new THREE.Quaternion(),scale=new THREE.Vector3();
const state=new Map();
st.live.powered=true;st.live.gen=0;st.live.bat=40;
const ctx={q:st.live,live:true,gen:0,cool:new Map(),net:new Map(),activeLabs:new Set(),gate:new Map(),water:true,capacity:100,backup:true,hour:S.hour};
for(let i=0;i<ids.length;i++)for(let rot=0;rot<4;rot++){
 const {m,k,rec,d}=mk(ids[i],i,rot);ctx.activeLabs.add(m.id);ctx.net.set(m.id,{ports:4,activity:2});ctx.gate.set(m.id,1);
 const g=new THREE.Group(),batch=createEquipmentBatch(rec,g,R,state);batch.update(ctx,.15);
 assert.ok(batch.batches.length<=3);
 for(const b of batch.batches)for(let j=0;j<b.count;j++){
  b.getMatrixAt(j,mat);assert.ok(mat.elements.every(Number.isFinite));mat.decompose(pos,q,scale);
  if(scale.x<.00001)continue;
  const box=new THREE.Box3().setFromBufferAttribute(b.geometry.attributes.position).applyMatrix4(mat);
  assert.ok(box.min.y>=-.03&&box.max.y<3.3,ids[i]+' height');
  const M=MODULES[ids[i]],w=rot%2?M.h:M.w,h=rot%2?M.w:M.h;
  assert.ok(box.min.x>=-w/2-.06&&box.max.x<=w/2+.06,ids[i]+' x');
  assert.ok(box.min.z>=-h/2-.06&&box.max.z<=h/2+.06,ids[i]+' z');
 }
 const f=rec.find(x=>x.d.kind==='camera');
 if(f){const a=equipmentPose(f,ctx,state,.2),b=equipmentPose(f,ctx,state,.2);assert.notEqual(a.ry,b.ry);const frozen=equipmentPose(f,{...ctx,live:false},state,.2);assert.equal(frozen.ry,b.ry);assert.equal(equipmentPose(f,{...ctx,live:false},state,0).ry,frozen.ry);}
 for(const r of rec){const a=equipmentPose(r,ctx,state,0),b=equipmentPose(r,ctx,state,0);assert.deepEqual(a,b);}
 for(const b of Object.values(k.buf))assert.ok(b.p.every(Number.isFinite));
 const staticD=dados(m.id),staticK=new Lote();BUILD[ids[i]](staticK,staticD);assert.deepEqual(d.assentos,staticD.assentos);assert.deepEqual(d.slots,staticD.slots);
}
assert.equal(motionDelta(.1,4,true,false),0);assert.equal(motionDelta(.1,4,false,true),0);assert.equal(motionDelta(.1,4),.2);
assert.equal(fanRate(ctx,{id:'z',t:'gerador'},.3),0);assert.ok(fanRate({...ctx,gen:1},{id:'z',t:'gerador'},.3)>0);assert.equal(fanRate(ctx,{id:'z',t:'ac'},.3),0);
ctx.cool.set('z',.5);assert.ok(fanRate(ctx,{id:'z',t:'ac'},.3)>0);assert.equal(fanRate({...ctx,live:false},{id:'z',t:'ac'},.3),0);
const blade=new Lote();fanBlades(blade);for(let i=0;i<blade.buf.op.p.length;i+=3)assert.ok(Math.hypot(blade.buf.op.p[i],blade.buf.op.p[i+1])<.96);
const et=mk('etar',99).rec[0];assert.equal(equipmentPose(et,{...ctx,water:false},state,.1).visible,false);
const lab=mk('labor',100).rec.find(x=>x.d.kind==='scan');assert.equal(equipmentPose(lab,ctx,state,.1).visible,false);ctx.activeLabs.add(lab.m.id);assert.equal(equipmentPose(lab,ctx,state,.1).visible,true);
st.mods=[];st.w=20;st.h=20;for(const [id,x,y] of [['gerador',1,1],['quadro',4,1],['ac',5,1],['cameras',6,1],['labor',8,1]])assert.ok(place(S,st,id,x,y).ok);
for(const m of st.mods)m.wait=0;st._l=null;st.live.out=5;tickInfra(S,1);assert.ok(st.live.gen>0);const C=equipmentContext(S,st,layout(S,st),new Map());assert.equal(C.gen,st.live.gen);
const restored=parse(serialize(S));assert.equal(restored.sites[0].mods.length,st.mods.length);
console.log('Equipment geometry: 16 types × 4 rotations; pivots, real energy, water/lab triggers, frozen state and instancing passed');

const dir=process.env.EQUIPMENT_PREVIEW_DIR;
if(dir){
 mkdirSync(dir,{recursive:true});
 const selections=['cameras','etar','labor','simulador','switchfabric','bateria','ac','gerador'];
 const toBuf=(geometry,matrix,color=null)=>{
  const p=geometry.attributes.position,co=geometry.attributes.color,vs=[],cs=[],ix=geometry.index?.array||Array.from({length:p.count},(_,i)=>i);
  for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(matrix);vs.push(v.toArray());const c=color||new THREE.Color(co?co.getX(i):.6,co?co.getY(i):.6,co?co.getZ(i):.6);cs.push([c.r,c.g,c.b]);}
  return {v:vs,c:cs,i:Array.from(ix)};
 };
 const fixtures=selections.map((id,i)=>mk(id,i));
 for(let frame=0;frame<16;frame++){
  const panels=[];
  for(const {m,k,rec,d} of fixtures){
   const local=new THREE.Group(),batch=createEquipmentBatch(rec,local,R,state);ctx.activeLabs.add(m.id);ctx.net.set(m.id,{ports:23,activity:5});ctx.cool.set(m.id,.85);ctx.gen=50;batch.update(ctx,frame===0?0:.18);
   const meshes=[];for(const name of ['op','vd','tl']){const g=k.geometria(name);if(g)meshes.push(toBuf(g,new THREE.Matrix4()));}
   for(const b of batch.batches)for(let i=0;i<b.count;i++){b.getMatrixAt(i,mat);if(Math.abs(mat.determinant())<1e-9)continue;const color=b.instanceColor?new THREE.Color().fromBufferAttribute(b.instanceColor,i):null;meshes.push(toBuf(b.geometry,mat,color));}
   for(const [x,y,z,r,vert] of d.ventos){const a=motorFrame(state,m.id+':preview:'+x,.18,fanRate(ctx,m,r)),f=new THREE.Matrix4().makeRotationX(vert?0:-Math.PI/2).setPosition(x,y,z).multiply(new THREE.Matrix4().makeRotationZ(a)).scale(new THREE.Vector3(r,r,1));meshes.push(toBuf(blade.geometria('op'),f));}
   panels.push({id:m.t,label:MODULES[m.t].n,meshes});
  }
  writeFileSync(dir+'/frame'+String(frame).padStart(2,'0')+'.json',JSON.stringify(panels));
 }
}
