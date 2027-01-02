import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados}=await import('../src/render/models3d.js'),{buildHair}=await import('../src/render/hair-details.js');
const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
for(let r=0;r<4;r++){
 const angle=r*Math.PI/2,rot=v=>new T.Vector3(...v).applyAxisAngle(new T.Vector3(0,1,0),angle),meshFor=id=>{const k=new Lote(),d=dados('catalog');k.em(0,0,0,angle,0,0,q=>BUILD[id](q,d));const m=new T.Mesh(k.geometria('op'),mat);m.updateMatrixWorld();return [m,d];};
 const [m,d]=meshFor('cafe');
 for(const x of [-.45,.1,.65])for(const [dx,dz] of [[.055,0],[-.055,0],[0,.055],[0,-.055],[.1,0],[0,.1]]){
  const hits=new T.Raycaster(rot([x+dx,.30,.36+dz]),rot([0,-1,0])).intersectObject(m);
  assert.ok(hits.some(h=>h.point.y>.232&&h.point.y<.249),'ring or structural support');
 }
 assert.equal(d.assentos.length,3);
}
const k=new Lote();buildHair(k,{c:0x413027,l:'npcHair'},10);
assert.ok(k.min.y>1.09&&k.min.y<1.15);assert.ok(k.buf.op.n.every(Number.isFinite));
console.log('Four rotations: supported stool footrests and braided hair roots, preserved seats.');
