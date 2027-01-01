import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const {Lote}=await import('../src/render/lote.js');
const {BUILD,dados}=await import('../src/render/models3d.js');
const {Color}=await import('three');
const l=new Lote();BUILD.etar(l,dados('reuse'));
for(const [rgb,x] of [[0x5f7f58,-.85],[0x3f8f9a,.39]]){
 const color=new Color(rgb),pts=[],b=l.buf.op;
 for(let i=0;i<b.c.length;i+=3)if(Math.abs(b.c[i]-color.r)<1e-5&&Math.abs(b.c[i+1]-color.g)<1e-5&&Math.abs(b.c[i+2]-color.b)<1e-5)pts.push(b.p.slice(i,i+3));
 assert.ok(pts.length>0);
 assert.ok(pts.every(p=>Math.abs(p[0]-x)<.485&&Math.abs(p[2])<.745&&p[1]>.10&&p[1]<.54));
 assert.ok(.70-Math.max(...pts.map(p=>p[1]))>.16);
 // Concrete geometry does not occupy the liquid interior at its upper surface.
 const concrete=new Color(0x9a9a96);
 for(let i=0;i<b.c.length;i+=3){
  if(Math.abs(b.c[i]-concrete.r)>1e-5||Math.abs(b.c[i+1]-concrete.g)>1e-5||Math.abs(b.c[i+2]-concrete.b)>1e-5)continue;
  const p=b.p.slice(i,i+3);
  assert.ok(!(Math.abs(p[0]-x)<.46&&Math.abs(p[2])<.72&&p[1]>.12&&p[1]<.69),'concrete overlaps liquid');
 }
}
console.log('Two separate recessed tanks; liquid surfaces below the rim and no concrete intrusion.');
