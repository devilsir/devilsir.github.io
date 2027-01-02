import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados}=await import('../src/render/models3d.js'),{buildHair}=await import('../src/render/hair-details.js');
const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
for(let r=0;r<4;r++){
 const angle=r*Math.PI/2,rot=v=>new T.Vector3(...v).applyAxisAngle(new T.Vector3(0,1,0),angle),meshFor=id=>{const k=new Lote(),d=dados('catalog');k.em(0,0,0,angle,0,0,k=>BUILD[id](k,d));const m=new T.Mesh(k.geometria('op'),mat);m.updateMatrixWorld();return [m,d];};
 const [cool,d]=meshFor('crac');
 const front=(x,y)=>new T.Raycaster(rot([x,y,.9]),rot([0,0,-1])).intersectObject(cool)[0].point.dot(rot([0,0,1]));
 assert.ok(front(0,.313)<.35,'air gap reveals recessed heat exchanger');assert.ok(front(0,.284)>.40,'louver remains visible');assert.equal(d.ventos.length,2);
 const [gen,g]=meshFor('gerador');
 const height=(x,z)=>new T.Raycaster(rot([x,2,z]),rot([0,-1,0])).intersectObject(gen)[0].point.y;
 assert.ok(height(.6,-.12)<1.3,'exhaust has open center');assert.ok(height(.6,-.064)>1.45,'exhaust rim');
 assert.equal(g.ventos.length,1);assert.equal(g.fumaca[1],1.6);
}
const hair=new Lote();buildHair(hair,{c:0x624426,l:'npcHair'},2);
assert.ok(hair.min.y>1.15&&hair.max.y<1.51);assert.ok(hair.buf.op.n.every(Number.isFinite));
console.log('Four rotations: open CRAC louvers, hollow generator exhaust with hinged rain cap, tapered side fade.');
