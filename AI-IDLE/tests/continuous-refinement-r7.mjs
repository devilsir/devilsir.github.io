import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados,lampShade,P}=await import('../src/render/models3d.js'),{buildHair}=await import('../src/render/hair-details.js');
const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
for(let r=0;r<4;r++){
 const a=r*Math.PI/2,rot=(v)=>new T.Vector3(...v).applyAxisAngle(new T.Vector3(0,1,0),a);
 const b=new Lote(),d=dados('catalog');b.em(0,0,0,a,0,0,k=>BUILD.labor(k,d));
 const mesh=new T.Mesh(b.geometria('op'),mat);mesh.updateMatrixWorld();
 const height=x=>new T.Raycaster(rot([x,.9352,-.09]),rot([0,-1,0])).intersectObject(mesh)[0].point.y;
 assert.ok(height(-.65)<.918,'open aperture above condenser');assert.ok(height(-.705)>.93,'stage rail');
 assert.equal(d.assentos.length,1);assert.ok(d.motion.some(x=>x.kind==='scan'));
 const k=new Lote();lampShade(k,0,0,0,.06,.025,.07,P.latao,.004);
 const shade=new T.Mesh(k.geometria('op'),mat);shade.updateMatrixWorld();assert.equal(new T.Raycaster(new T.Vector3(0,-.02,0),new T.Vector3(0,1,0)).intersectObject(shade).length,0);
}
const k=new Lote();buildHair(k,{c:0x684528,l:'npcHair'},9,false);assert.ok(k.min.y>1.04&&k.max.y<1.56);assert.ok(k.buf.op.n.every(Number.isFinite));const pts=k.buf.op.p;assert.ok(pts.some((x,i)=>i%3===0&&x<-.025&&pts[i+1]<1.23&&pts[i+2]<-.12));
console.log('Four rotations: open microscope stage and lamp, slide supports, ponytail silhouette, scan and seat anchors preserved.');
