import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados}=await import('../src/render/models3d.js'),{buildHair}=await import('../src/render/hair-details.js');
const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
for(let r=0;r<4;r++){
 const angle=r*Math.PI/2,rot=v=>new T.Vector3(...v).applyAxisAngle(new T.Vector3(0,1,0),angle),meshFor=id=>{const k=new Lote(),d=dados('catalog');k.em(0,0,0,angle,0,0,k=>BUILD[id](k,d));const m=new T.Mesh(k.geometria('op'),mat);m.updateMatrixWorld();return [m,d];};
 const [ups,d]=meshFor('ups');
 const front=(x,y)=>new T.Raycaster(rot([x,y,.9]),rot([0,0,-1])).intersectObject(ups)[0].point.dot(rot([0,0,1]));
 assert.ok(front(0,.287)<.39,'ventilation gap recessed');assert.ok(front(.33,.287)>.40,'front frame');assert.equal(d.slots.length,1);
 const [board,bd]=meshFor('lazer');
 const height=(x,z)=>new T.Raycaster(rot([x,1.4,z]),rot([0,-1,0])).intersectObject(board)[0].point.y;
 for(let i=0;i<8;i++)assert.ok(height(-.21+i*.06,.03)>.71);
 assert.ok(height(.03,.21)>height(-.21,.21)+.015,'king taller than rook');
 assert.ok(height(-.21,.21)>.76&&height(-.09,.21)>.76);
 assert.equal(bd.assentos.length,2);
}
const hair=new Lote();buildHair(hair,{c:0x624426,l:'npcHair'},8);
assert.ok(hair.min.y>1.15&&hair.max.y<1.5);assert.ok(hair.buf.op.n.every(Number.isFinite));
console.log('Four rotations: recessed UPS grille gaps, 8×8 board and differentiated chess pieces, bob silhouette.');
