import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const {Lote}=await import('../src/render/lote.js'),{BUILD,dados,cadeira}=await import('../src/render/models3d.js'),{buildHair}=await import('../src/render/hair-details.js');
for(let r=0;r<4;r++){
 const k=new Lote(),d=dados('catalog');k.em(0,0,0,r*Math.PI/2,0,0,k=>cadeira(k,0,0));
 assert.ok(k.min.y>=-.02&&k.max.y<.88);
 const {p}=k.buf.op;assert.ok(p.filter((_,i)=>i%3===1&&p[i]<.05).length>150);
 for(const id of ['mesa','reuniao','rackliq','salaoliq']){const a=new Lote(),b=dados('catalog');a.em(0,0,0,r*Math.PI/2,0,0,k=>BUILD[id](k,b));assert.ok(a.buf.op.p.every(Number.isFinite));assert.equal(b.slots.length,id==='rackliq'?6:id==='salaoliq'?36:0);}
}
const k=new Lote();buildHair(k,{c:0x674427,l:'npcHair'},7,false);assert.ok(k.min.y>1.05&&k.max.y<1.56&&k.min.z<-.15);assert.ok(k.buf.op.n.every(Number.isFinite));
console.log('4 rotations: twin caster geometry, liquid rack fittings, coiled bun bounds and existing slots preserved.');
