import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados,networkSocket}=await import('../src/render/models3d.js'),{buildHair}=await import('../src/render/hair-details.js');
const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
function hit(k,p,d){const m=new T.Mesh(k.geometria('op'),mat),r=new T.Raycaster(p,d);m.updateMatrixWorld();const h=r.intersectObject(m)[0];m.geometry.dispose();return h.point;}
for(let r=0;r<4;r++){
 const k=new Lote(),a=r*Math.PI/2; k.em(0,0,0,a,0,0,k=>networkSocket(k,0,0,0));
 const rot=(v)=>new T.Vector3(...v).applyAxisAngle(new T.Vector3(0,1,0),a),depth=(v)=>v.dot(rot([0,0,1]));
 const floor=depth(hit(k,rot([0,.026,.1]),rot([0,0,-1]))),lip=depth(hit(k,rot([.024,.026,.1]),rot([0,0,-1])));
 assert.ok(floor<-.003&&lip>.005&&lip-floor>.008);
 for(const id of ['switchdesk','switchfabric','cafe']){const k=new Lote(),d=dados('catalog');k.em(0,0,0,a,0,0,k=>BUILD[id](k,d));assert.ok(k.buf.op.p.every(Number.isFinite));if(id==='cafe'){const h=hit(k,rot([-.73,1.50,-.24]),rot([0,-1,0]));assert.ok(h.y<1.307&&h.y>1.295);assert.equal(d.assentos.length,3);}else assert.equal(d.motion.length,id==='switchdesk'?8:32);}
}
const hair=new Lote();buildHair(hair,{c:0x674427,l:'npcHair'},1,false);assert.ok(hair.min.y>1.10&&hair.max.y<1.56);assert.ok(hair.buf.op.n.every(Number.isFinite));console.log('Four rotations: real recessed network socket and open espresso cups; swept hair, seat and animation anchors validated.');
