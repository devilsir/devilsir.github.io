import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{folhao,cameraHead,BUILD,dados,P}=await import('../src/render/models3d.js'),{buildHair,HAIR_STYLES}=await import('../src/render/hair-details.js');
for(let r=0;r<4;r++){
 const k=new Lote();folhao(k,0,.24,0,r*Math.PI/2,.62,.14,.48,P.folha);
 const b=k.buf.fo;assert.equal(b.p.length/3,35);assert.equal(b.i.length/3,40);
 for(let j=0;j<b.p.length/3;j++)assert.ok(Math.abs(Math.hypot(...b.n.slice(j*3,j*3+3))-1)<1e-5);
 for(let j=0;j<6;j++)for(let i=0;i<5;i++){const a=new T.Vector3().fromArray(b.p,(j*5+i)*3),z=new T.Vector3().fromArray(b.p,((j+1)*5+i)*3);assert.ok(a.distanceTo(z)<.13);}
 const cam=new Lote();cam.em(0,0,0,r*Math.PI/2,0,0,cameraHead);
 const obj=new T.Mesh(cam.geometria('op'),new T.MeshBasicMaterial({side:T.DoubleSide}));obj.updateMatrixWorld();
 const dir=new T.Vector3(0,0,-1).applyAxisAngle(new T.Vector3(0,1,0),r*Math.PI/2);
 const cast=(x)=>new T.Raycaster(new T.Vector3(x,.012,.4).applyAxisAngle(new T.Vector3(0,1,0),r*Math.PI/2),dir).intersectObject(obj)[0];
 const center=cast(0),rim=cast(.051);assert.ok(center&&rim);assert.ok(center.distance>rim.distance+.005,'recessed glass');
}
const k=new Lote();BUILD.mesa(k,dados('catalog'));assert.ok(k.keyContacts.length&&k.min.y>-.1);
const lines=[];for(let i=0;i<HAIR_STYLES.length;i++){const h=new Lote();buildHair(h,{c:0x503324,l:'npcHair'},i,false);const p=h.buf.op.p;lines.push(p.slice(225*3,225*3+75).map(x=>x.toFixed(5)).join(','));}
assert.equal(new Set(lines).size,12);
console.log('4 leaf and camera rotations: continuous tessellated foliage, unit normals, recessed lens; 12 distinct hairlines and workstation contacts preserved.');
