import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const {Lote}=await import('../src/render/lote.js');
const {BUILD,dados}=await import('../src/render/models3d.js');
const {Nav}=await import('../src/render/nav.js');
const {meetingAccess,routeClear}=await import('../src/render/seat-access.js');
const {patioDoor,wallSegments,overlapsDoor,patioDoorCenter,PATIO_DOOR_WIDTH}=await import('../src/render/patio-door.js');
for(let r=0;r<4;r++){
 const ry=r*Math.PI/2,k=new Lote(),d=dados('meet'),nav=new Nav(12,12);k.em(0,0,0,ry,0,0,l=>BUILD.reuniao(l,d));nav.rasterizar(k.buf.op);nav.rasterizar(k.buf.vd);nav.folga();
 let accessible=0;
 const rotate=(x,z)=>[x*Math.cos(ry)+z*Math.sin(ry),-x*Math.sin(ry)+z*Math.cos(ry)];
 const start=rotate(0,2.2);
 for(const [x,z,angle] of d.assentos){
  assert.ok(Math.abs(x)>.66||Math.abs(z)>.31,'chair center outside tabletop');
  const [tx,tz]=rotate(x,z),a={p:{x:tx,z:tz},ry:ry+angle,pose:'reuniao'};
  const access=meetingAccess(nav,a);if(access&&routeClear(nav,start,access.p))accessible++;
 }
 console.log('meeting rotation',r,'reachable chairs',accessible,'of',d.assentos.length);assert.equal(accessible,d.assentos.length);
}
for(const H of [8,10,14,20,30]){
 const c=patioDoorCenter(H),segs=wallSegments(-H/2,H/2,c);assert.equal(segs.length,2);assert.ok(Math.abs(segs[1][0]-segs[0][1]-PATIO_DOOR_WIDTH)<1e-8);
 assert.ok(segs.every(([a,b])=>!overlapsDoor(a,b,c)));const k=new Lote();patioDoor(k,c,0);assert.ok(k.buf.op.i.length&&k.buf.vd.i.length);
}
console.log('Door segments and procedural geometry verified.');
const {paredeEscritorio,paredeDC}=await import('../src/render/cenario.js');
for(const H of [8,10,14,20,30]){
 const c=patioDoorCenter(H);
 for(const fn of [paredeEscritorio,paredeDC]){
  const k=new Lote();fn(k,dados('wall'),H,3,0x5588bb,[],{p:0x777777,q:0x999999},c);
  for(const b of [k.buf.op,k.buf.vd]){for(let i=0;i<b.p.length;i+=3){const x=b.p[i],y=b.p[i+1];assert.ok(!(Math.abs(x-c)<.60&&y>.15&&y<2.02),fn.name+' wall or window in door gap');}}
 }
}
console.log('Office and datacenter wall geometry leaves a clear door opening.');
