import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados,tec}=await import('../src/render/models3d.js'),{buildHair}=await import('../src/render/hair-details.js');
const gold=new T.Color(0xd9a441),color=[gold.r,gold.g,gold.b];
for(let r=0;r<4;r++){
 const k=new Lote(),d=dados('catalog');k.em(0,0,0,r*Math.PI/2,0,0,q=>BUILD.sofa(q,d));
 assert.equal(d.assentos.length,3);
 const b=k.buf.op,indices=[];for(let i=0;i<b.c.length;i+=3)if(color.every((v,j)=>Math.abs(v-b.c[i+j])<1e-6))indices.push(i/3);
 assert.ok(indices.length>65,'pillow profile should have intermediate rings');
 const normals=indices.map(i=>b.n.slice(i*3,i*3+3).map(v=>v.toFixed(3)).join(','));
 assert.ok(new Set(normals).size>=25,'continuous pillow surface');
}
const hair=new Lote();buildHair(hair,{c:0x624426,l:'npcHair'},5);assert.ok(hair.min.y>1.15&&hair.max.y<1.52);assert.ok(hair.buf.op.n.every(Number.isFinite));
console.log('Four sofa rotations, sculpted fabric profile and shaped short-wave hair, preserved seat anchors.');
