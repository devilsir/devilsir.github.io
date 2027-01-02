import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados,porcelainInsulator}=await import('../src/render/models3d.js'),{buildHair}=await import('../src/render/hair-details.js');
const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
for(let r=0;r<4;r++){
 const angle=r*Math.PI/2,rot=(v)=>new T.Vector3(...v).applyAxisAngle(new T.Vector3(0,1,0),angle);
 const k=new Lote(),d=dados('catalog');k.em(0,0,0,angle,0,0,k=>BUILD.ac(k,d));
 const mesh=new T.Mesh(k.geometria('op'),mat);mesh.updateMatrixWorld();
 const depth=(x,y)=>new T.Raycaster(rot([x,y,.8]),rot([0,0,-1])).intersectObject(mesh)[0].point.dot(rot([0,0,1]));
 assert.ok(depth(-.32,.20)<.15,'recessed corner of airflow opening');assert.ok(depth(-.37,.20)>.195,'front frame');assert.equal(d.ventos.length,1);
 const i=new Lote();porcelainInsulator(i,0,0,0,.075,.05,5,10);
 assert.ok(i.min.y>=0&&i.max.y<=.250001);const rows=new Map();for(let j=0;j<i.buf.op.p.length;j+=3){const [x,y,z]=i.buf.op.p.slice(j,j+3);const radius=Math.hypot(x,z);rows.set(y,Math.max(radius,rows.get(y)||0));}const rims=[...rows].filter(([y,v])=>v>.05&&y>0&&y<.25);assert.ok(rims.length>=5,'skirts are shaped');
 for(const name of ['trafo','subest']){const b=new Lote();b.em(0,0,0,angle,0,0,k=>BUILD[name](k,dados(name)));assert.ok(b.buf.op.p.every(Number.isFinite));}
}
for(const idx of [4,11]){const k=new Lote();buildHair(k,{c:0x684528,l:'npcHair'},idx,false);assert.ok(k.max.y<1.56&&k.min.y>1.04);assert.ok(k.buf.op.n.every(Number.isFinite));assert.ok(k.max.x>-k.min.x-.04&&k.max.x<-k.min.x+.04);}
console.log('Four rotations: open recessed AC air outlet with fan, continuous porcelain skirts and varied curl geometry.');
