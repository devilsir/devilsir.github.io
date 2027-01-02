import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados}=await import('../src/render/models3d.js'),{buildHair}=await import('../src/render/hair-details.js');
const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
for(let r=0;r<4;r++){
 const angle=r*Math.PI/2,rot=a=>new T.Vector3(...a).applyAxisAngle(new T.Vector3(0,1,0),angle),meshFor=id=>{const k=new Lote(),d=dados('catalog');k.em(0,0,0,angle,0,0,k=>BUILD[id](k,d));const m=new T.Mesh(k.geometria('op'),mat);m.updateMatrixWorld();return [m,d];};
 const [chair,d]=meshFor('leitura');
 for(const x of [-.48,.48])for(const s of [-1,1])for(const z of [-.56,-.10]){
  const hit=new T.Raycaster(rot([x+s*.235,.04,z+.04]),rot([0,0,-1])).intersectObject(chair);
  assert.ok(hit.some(h=>h.distance<.032),'all four supports reach floor');
 }
 assert.equal(d.assentos.length,2);
 const [fiber]=meshFor('fibra');
 for(const x of [-.1,0,.1]){
  const hits=new T.Raycaster(rot([x+.020,1.30,0]),rot([0,-1,0])).intersectObject(fiber);
  assert.ok(hits.some(h=>h.point.y>1.16&&h.point.y<1.195),'cable gland above enclosure');
 }
}
const k=new Lote();buildHair(k,{c:0x413027,l:'npcHair'},3);
assert.ok(k.min.y>1.03&&k.min.y<1.12);assert.ok(k.buf.op.n.every(Number.isFinite));
console.log('Four rotations: reading chair supports, fiber cable glands, directional long hair.');
