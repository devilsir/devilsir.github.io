import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const {Lote}=await import('../src/render/lote.js');
const {BUILD,dados}=await import('../src/render/models3d.js');
const {MODULES}=await import('../src/data/hardware.js');
for(const id of ['avalia','curadoria','simulador','socsec','firewall','backupseg','switchdesk','switch200','switchfabric']){
 const l=new Lote(),d=dados(id);BUILD[id](l,d);
 const m=MODULES[id];assert.ok(l.buf.op.p.length>100,id);
 assert.ok(l.min.x>=-m.w/2-.02&&l.max.x<=m.w/2+.02,id+' largura');
 assert.ok(l.min.z>=-m.h/2-.02&&l.max.z<=m.h/2+.02,id+' profundidade');
 assert.ok(l.min.y>=-.03&&l.max.y<3,id+' altura');
 assert.ok(l.buf.op.p.every(Number.isFinite),id+' vértices');
 console.log(id,l.buf.op.p.length/3,'vértices',d.assentos.length,'assentos');
}
