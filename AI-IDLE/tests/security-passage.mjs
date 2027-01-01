import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const THREE=await import('three');
const {Lote}=await import('../src/render/lote.js');
const {BUILD,dados}=await import('../src/render/models3d.js');
const {Nav}=await import('../src/render/nav.js');
const {fencePath,fenceConnects,fenceRotation,fencePlan,fenceLocalPlan,fencePlanConnects}=await import('../src/data/fence-shapes.js');
const {routeClear}=await import('../src/render/seat-access.js');
function add(nav,type,x,z,rot){
 const l=new Lote(),d=dados(type);l.em(x,0,z,-rot*Math.PI/2,0,0,k=>BUILD[type](k,d));
 nav.rasterizar(l.buf.op);nav.rasterizar(l.buf.vd);
 if(d.fence)nav.barreira(x,z,rot,type);
 if(d.gate)nav.catraca(x,z,rot);
 assert.ok(l.buf.op.p.every(Number.isFinite));
}
function sample(points, fn){
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.04));
  for(let j=0;j<=n;j++)fn(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n);
 }
}
for(let rot=0;rot<4;rot++){
 const nav=new Nav(7,7),horizontal=rot%2===0;
 for(let p=-3;p<=3;p++)add(nav,p?'barreira':'seguranca',horizontal?p:0,horizontal?0:p,rot);
 nav.folga();
 const start=horizontal?[-2,-2]:[-2,-2],end=horizontal?[2,2]:[2,2],route=nav.rota(...start,...end);
 assert.ok(!route.blocked&&route.pts.length,rot+' caminho');
 let crossed=false;sample([start,...route.pts],(x,z)=>{assert.ok(nav.custo(x,z)<90,'trajeto não pode atravessar grades: '+rot+' '+x+' '+z);if(Math.abs(horizontal?z:x)<.1){crossed=true;assert.ok(Math.abs(horizontal?x:z)<.26,'atravessa pelo centro da catraca');}});
 assert.ok(crossed);
 const reverse=nav.rota(...end,...start);assert.ok(!reverse.blocked&&routeClear(nav,end,start));
 const sealed=new Nav(7,7);for(let p=-3;p<=3;p++)add(sealed,'barreira',horizontal?p:0,horizontal?0:p,rot);sealed.folga();assert.ok(sealed.rota(...start,...end).blocked,'barreira fechada não permite teleporte');
 const only=new Nav(7,7);add(only,'seguranca',0,0,rot);only.folga();
 const a=horizontal?[.8,-2]:[-2,.8],b=horizontal?[.8,2]:[2,.8],r=only.rota(...a,...b);
 assert.ok(r.pts.some(([x,z])=>Math.abs(x)<.01&&Math.abs(z)<.01),'prefere passar pela catraca mesmo sem cercamento');
 console.log('Rotação',rot,': passagem central de ida e volta e bloqueio total sem abertura.');
}

for(const type of ['seguranca','barreira','barreira_l','barreira_u','cameras']){
 const l=new Lote();BUILD[type](l,dados(type));assert.ok(l.buf.op.p.length>100);
 assert.ok(l.min.x>=-.51&&l.max.x<=.51&&l.min.z>=-.51&&l.max.z<=.51,type+' cabe em um bloco');
 assert.ok(l.min.y>=-.03&&l.max.y<3);
}
console.log('Catraca, barreira e câmera: geometrias reais cabem em um bloco.');

for(const type of ['barreira_l','barreira_u']){
 for(let rot=0;rot<4;rot++){
  const nav=new Nav(7,7);add(nav,type,0,0,rot);nav.folga();
  const path=fencePath(type,rot);
  sample(path,(x,z)=>assert.equal(nav.custo(x,z),255,type+' região sólida'));
  const ends=path.filter(([x,z])=>Math.abs(x)===.5||Math.abs(z)===.5);
  assert.equal(ends.length,2);
  for(const [x,z] of ends){
   assert.ok(fenceConnects(type,rot,x*2,z*2));
   add(nav,'barreira',x*2,z*2,x===0?1:0);
   assert.equal(nav.custo(x*1.1,z*1.1),255,'junção bloqueada');
  }
 }
}
const square=new Nav(9,9);
for(const [x,z,r] of [[-2,-2,3],[2,-2,0],[2,2,1],[-2,2,2]])add(square,'barreira_l',x,z,r);
for(const p of [-1,0,1]){
 add(square,'barreira',-2,p,1);add(square,'barreira',2,p,1);
 add(square,p===0?'barreira_u':'barreira',p,-2,0);add(square,'barreira',p,2,0);
}
square.folga();
assert.ok(square.rota(0,0,3,3).blocked,'perímetro fechado por quinas e U');
assert.ok(!square.rota(0,0,1,0).blocked,'interior utilizável');
console.log('Quinas L e recuos U: quatro rotações, junções contínuas e perímetro fechado.');

const types=['barreira','barreira_l','barreira_u','seguranca'];
function meshAt(type,r,x=0,z=0){
 const l=new Lote();l.em(x,0,z,-r*Math.PI/2,0,0,k=>BUILD[type](k,dados(type)));
 return new THREE.Mesh(l.geometria('op'),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
}
function gapAt(mesh,dx,dz,x,z,height,side){
 const ray=new THREE.Raycaster(new THREE.Vector3(x,height,z),new THREE.Vector3(dx*side,0,dz*side),0,.1);
 return ray.intersectObject(mesh)[0]?.distance??Infinity;
}
for(const type of types){
 for(let r=0;r<4;r++){
  const p=meshAt(type,r);
  const ports=Object.entries({east:[1,0],west:[-1,0],south:[0,1],north:[0,-1]}).filter(([,d])=>fenceConnects(type,r,...d)).map(([,d])=>d);
  assert.equal(ports.length,2);
  const neighbors=ports.map(([dx,dz],i)=>({id:'n'+i,t:'barreira',x:dx,y:dz,r:dx?0:1,f:'p'}));
  for(let pref=0;pref<4;pref++){
   const best=fenceRotation(type,pref,neighbors,0,0,'p');
   assert.ok(ports.every(([dx,dz])=>fenceConnects(type,best,dx,dz)),type+' autoencaixe '+r+' '+pref);
   assert.equal(fenceRotation(type,pref,neighbors,0,0,0),pref,'não conecta em outro piso');
  }
  for(const [dx,dz] of ports){
   for(const second of types){
    for(let r2=0;r2<4;r2++){
     if(!fenceConnects(second,r2,-dx,-dz))continue;
     const q=meshAt(second,r2,dx,dz),a=gapAt(p,dx,dz,dx*.5,dz*.5,.2,-1),b=gapAt(q,dx,dz,dx*.5,dz*.5,.2,1);
     assert.ok(a+b<.002,type+' '+r+' '+second+' '+r2+' vão '+(a+b));
    }
   }
  }
 }
}
console.log('Encaixe real dos trilhos: pares compatíveis de todos os tipos e rotações; folga inferior a 2 mm, orientação automática e pisos independentes.');

for(let rot=0;rot<4;rot++){
 const rotate=([x,z])=>rot===0?[x,z]:rot===1?[-z,x]:rot===2?[-x,-z]:[z,-x];
 const pieces=[
  ['barreira',0,-1,0],
  ['barreira',-1,0,1],['barreira',1,0,1],
  ['barreira_l',-1,-1,3],['barreira_l',1,-1,0]
 ].map(([t,x,y,r],i)=>{const [a,b]=rotate([x,y]);return {id:'C'+i,t,x:a,y:b,r:(r+rot)%4};});
 // Peças reais: centro e laterais primeiro, quinas encaixadas automaticamente.
 const placed=pieces.slice(0,3);
 for(const p of pieces.slice(3)){
  p.r=fenceRotation(p.t,0,placed,p.x,p.y);
  placed.push(p);
 }
 const nav=new Nav(9,9);
 for(const p of pieces)add(nav,p.t,p.x,p.y,p.r);
 nav.folga();
 let joints=0;
 for(const p of pieces)for(const q of pieces){
  const dx=q.x-p.x,dz=q.y-p.y;
  if(Math.abs(dx)+Math.abs(dz)!==1||p.id>=q.id)continue;
  assert.ok(fenceConnects(p.t,p.r,dx,dz)&&fenceConnects(q.t,q.r,-dx,-dz),'C junta '+rot);
  const x=p.x+dx*.5,z=p.y+dz*.5;
  const gap=gapAt(meshAt(p.t,p.r,p.x,p.y),dx,dz,x,z,.2,-1)+gapAt(meshAt(q.t,q.r,q.x,q.y),dx,dz,x,z,.2,1);
  assert.ok(gap<.002,'C sem vão '+rot+' '+gap);
  joints++;
 }
 assert.equal(joints,4);
 const opening=rotate([0,2]),inside=rotate([0,0]),front=rotate([0,-2]);
 assert.ok(nav.passoLivre(opening,inside),'C aberto no lado certo');
 assert.ok(!nav.passoLivre(front,inside),'C fechado na frente');
}
console.log('C de cinco peças: três na frente e uma lateral de cada lado, quatro orientações, abertura correta e todas as junções encaixadas.');

function actualFence(mesh,mods){
 const l=new Lote(),d=dados(mesh.id);
 if(mesh.t!=='seguranca')d.fencePaths=fenceLocalPlan(mesh,mods);
 l.em(mesh.x,0,mesh.y,-mesh.r*Math.PI/2,0,0,k=>BUILD[mesh.t](k,d));
 return {l,mesh:new THREE.Mesh(l.geometria('op'),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}))};
}
function connected(p,q,mods){
 const dx=q.x-p.x,dz=q.y-p.y;
 assert.ok(fencePlanConnects(p,mods,dx,dz)&&fencePlanConnects(q,mods,-dx,-dz),'ports must align');
 const x=p.x+dx*.5,z=p.y+dz*.5;
 const a=actualFence(p,mods),b=actualFence(q,mods);
 const gap=gapAt(a.mesh,dx,dz,x,z,.2,-1)+gapAt(b.mesh,dx,dz,x,z,.2,1);
 assert.ok(gap<.002,'actual vertices leave gap '+gap);
}
for(let rot=0;rot<4;rot++){
 const rotate=([x,z])=>rot===0?[x,z]:rot===1?[-z,x]:rot===2?[-x,-z]:[z,-x];
 for(let mis=0;mis<4;mis++){
  // The five-piece C, saved with arbitrary WRONG rotations, no reliance on placement order.
  const mods=[['barreira',0,-1],['barreira_l',-1,-1],['barreira_l',1,-1],['barreira',-1,0],['barreira',1,0]].map(([t,x,y],i)=>{
   const [a,b]=rotate([x,y]);return {id:'old-'+i,t,x:a,y:b,r:(mis+i*3)%4};
  });
  const nav=new Nav(9,9);
  for(const p of mods){
   const {l}=actualFence(p,mods);nav.rasterizar(l.buf.op);nav.barreira(p.x,p.y,p.r,p.t,fencePlan(p,mods));
   for(const q of mods)if(p.id<q.id&&Math.abs(p.x-q.x)+Math.abs(p.y-q.y)===1)connected(p,q,mods);
  }
  nav.folga();
  assert.ok(nav.passoLivre(rotate([0,2]),rotate([0,0])),'C must keep intended opening');
  assert.ok(!nav.passoLivre(rotate([0,-2]),rotate([0,0])),'C must block front');
  // Extension placed AFTER the old corner must update that corner automatically.
  const corner=mods[1],rest=mods.filter(p=>p!==mods[3]),before=fencePlan(corner,rest),after=fencePlan(corner,mods);
  assert.ok(fencePlanConnects(corner,mods,mods[3].x-corner.x,mods[3].y-corner.y));
  for(const q of [mods[0],mods[3]])connected(corner,q,mods);
 }
}
const tee=[{id:'c',t:'barreira',x:0,y:0,r:0},...[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y],i)=>({id:'n'+i,t:i===0?'seguranca':'barreira_l',x,y,r:0}))];
for(const q of tee.slice(1))connected(tee[0],q,tee);
assert.equal(fencePlan(tee[0],tee).length,4);
const gate=tee[1];
assert.ok(!fencePlanConnects(gate,tee,0,1),'gate passage remains clear');
const floors=[{id:'a',t:'barreira',x:0,y:0,r:0,f:0},{id:'b',t:'barreira',x:0,y:1,r:0,f:1}];
assert.deepEqual(fencePlan(floors[0],floors),[fencePath('barreira',0)]);
console.log('Auto-completar: 16 C com rotações incorretas, junção de todas as peças, cruz/T, acesso de catraca e andares independentes.');
