import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados,P}=await import('../src/render/models3d.js'),{MODULES}=await import('../src/data/hardware.js'),{buildHair,HAIR_STYLES}=await import('../src/render/hair-details.js'),{hollowVessel}=await import('../src/render/furniture-shapes.js'),{FURNITURE_SURFACES}=await import('../src/render/furniture-materials.js'),{NPC_SURFACES}=await import('../src/render/npc-materials.js');
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
function triangleMetrics(k){let zero=0,tri=0;for(const buf of Object.values(k.buf))for(let i=0;i<buf.i.length;i+=3){const [j,l,m]=buf.i.slice(i,i+3);a.fromArray(buf.p,j*3);b.fromArray(buf.p,l*3).sub(a);c.fromArray(buf.p,m*3).sub(a);zero+=+(b.cross(c).lengthSq()<1e-18);tri++;}return {zero,tri};}
let total=0,variants=0;
for(const id of Object.keys(MODULES))for(const seed of ['catalog','audit','variant-2'])for(let r=0;r<4;r++){const k=new Lote();k.em(0,0,0,r*Math.PI/2,0,0,k=>BUILD[id](k,dados(seed)));const m=triangleMetrics(k);assert.equal(m.zero,0,id+': degenerate');if(!r)total+=m.tri;variants++;}
assert.ok(total<496674*1.02);
for(const [r1,r2,h,b] of [[.17,.17,.01,0],[.035,.05,.15,.01],[.0,.06,.08,.02]]){const k=new Lote();k.cil(r1,r2,h,P.terra,0,0,0,12,{b});assert.equal(triangleMetrics(k).zero,0);}
for(const [t0,t1] of [[0,1],[0,.5],[.5,1],[.2,.7]]){const k=new Lote();k.esf(.12,P.ceramica,0,0,0,{t0,t1});assert.equal(triangleMetrics(k).zero,0);}
const vessel=new Lote();hollowVessel(vessel,0,0,0,[[.028,0],[.032,.067],[.032,.075]],P.ceramica,{wall:.004,floor:.006,seg:20});assert.equal(triangleMetrics(vessel).zero,0);const {p,u}=vessel.buf.op,ring=p.length/3/21;
for(let j=0;j<ring;j++){const first=j,last=j+20*ring;const du=u[last*2]-u[first*2];assert.ok(Math.abs(du-Math.round(du))<1e-6);if(j>0)assert.ok(u[j*2+1]>=u[(j-1)*2+1]);}
const geometry=vessel.geometria('op'),mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.updateMatrixWorld();const ray=new T.Raycaster(new T.Vector3(0,.15,0),new T.Vector3(0,-1,0));assert.ok(Math.abs(ray.intersectObject(mesh)[0].point.y-.006)<1e-5);
let hairFaces=0;for(let i=0;i<HAIR_STYLES.length;i++)for(const under of [false,true]){const k=new Lote();buildHair(k,{c:0x58432f,l:'npcHair'},i,under);const t=triangleMetrics(k);assert.equal(t.zero,0,HAIR_STYLES[i]);hairFaces+=t.tri;const p=k.buf.op.p;for(let j=1;j<=24;j++)assert.ok(a.fromArray(p,j*3).distanceTo(b.fromArray(p,0))<1e-7);}
for(const material of [FURNITURE_SURFACES.furnitureVeneer,FURNITURE_SURFACES.furniturePCB,NPC_SURFACES.npcHair]){const p=[],q=[],v=new Set();for(let i=0;i<64;i++)for(let j=0;j<64;j++){material.g(i/64,j/64,p);material.g(i/64+1,j/64-1,q);assert.ok(p.every((x,k)=>Math.abs(x-q[k])<1e-8));v.add(Math.round(p[4]*255));}assert.ok(v.size>10);}
console.log(variants+' variants, no degenerate triangle (2244 → 0); '+total+' catalog triangles; '+hairFaces+' real hair faces; crown/pole/lock closure, arc-length vessel UVs, cavity and seamless physical maps passed.');
