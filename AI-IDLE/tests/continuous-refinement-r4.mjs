import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{lampShade,BUILD,dados,P}=await import('../src/render/models3d.js'),{buildHair}=await import('../src/render/hair-details.js');
for(let r=0;r<4;r++){
 const k=new Lote();k.em(0,0,0,r*Math.PI/2,0,0,k=>lampShade(k,0,0,0,.14,.03,.13,P.latao,.006));
 const mesh=new T.Mesh(k.geometria('op'),new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.updateMatrixWorld();
 assert.equal(new T.Raycaster(new T.Vector3(0,-.3,0),new T.Vector3(0,1,0)).intersectObject(mesh).length,0,'open axial passage');
 const ray=new T.Raycaster(new T.Vector3(0,.07,.3),new T.Vector3(0,0,-1));assert.ok(ray.intersectObject(mesh).length>=4,'inside and outside shell');
 for(const name of ['cafe','sofa','incendio']){const b=new Lote(),d=dados('catalog');b.em(0,0,0,r*Math.PI/2,0,0,k=>BUILD[name](k,d));assert.ok(b.buf.op.p.every(Number.isFinite));}
}
for(const i of [3,8,10]){
 const k=new Lote();buildHair(k,{c:0x513426,l:'npcHair'},i,false);
 const {p,n}=k.buf.op;assert.ok(p.every(Number.isFinite));assert.ok(n.every(Number.isFinite));assert.ok(k.min.y>1.04&&k.max.y<1.56);
}
console.log('4 rotations: physical double-wall open lamp shade, extinguisher geometry, long hair and braids validated.');
