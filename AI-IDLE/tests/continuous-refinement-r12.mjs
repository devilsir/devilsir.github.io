import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados}=await import('../src/render/models3d.js'),{buildHair}=await import('../src/render/hair-details.js');
const material=new T.MeshBasicMaterial({side:T.DoubleSide});
for(let r=0;r<4;r++){
 const angle=r*Math.PI/2,rot=v=>new T.Vector3(...v).applyAxisAngle(new T.Vector3(0,1,0),angle);
 const meshFor=id=>{const k=new Lote(),d=dados('catalog');k.em(0,0,0,angle,0,0,k=>BUILD[id](k,d));const m=new T.Mesh(k.geometria('op'),material);m.updateMatrixWorld();return [m,d,k];};
 const [solar]=meshFor('solar');
 for(const q of [-1,1]){
  const z=-.42+q*.319*Math.cos(.5)-.034*Math.sin(.5),y=.5-q*.319*Math.sin(.5)-.034*Math.cos(.5);
  const hits=new T.Raycaster(rot([.28,y-.009,z+.09]),rot([0,0,-1])).intersectObject(solar);
  assert.ok(hits.some(h=>Math.abs(h.point.dot(rot([0,0,1]))-z)<.04),'support reaches mounting rail');
 }
 const [tank]=meshFor('reservatorio');
 for(const y of [.35,1.2,2.05]) {
   const dir=new T.Vector3(.62,0,.66).normalize(),origin=rot([.62,y+.015,.66]);
   const hits=new T.Raycaster(origin,rot([-dir.x,0,-dir.z])).intersectObject(tank);
   assert.ok(hits.length,'tank attachment and tank remain present');
 }
}
const hair=new Lote();buildHair(hair,{c:0x624426,l:'npcHair'},0);
assert.ok(hair.min.y>1.15&&hair.max.y<1.51);assert.ok(hair.buf.op.n.every(Number.isFinite));
console.log('Four rotations: solar supports reach rails and reservoir ladder brackets; sculpted cropped hair.');
