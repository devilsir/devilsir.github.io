import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(s,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados,P}=await import('../src/render/models3d.js'),{MODULES}=await import('../src/data/hardware.js'),{paredeEscritorio,paredeDC}=await import('../src/render/cenario.js'),{AMBIENTE}=await import('../src/render/predios.js'),{frameOpening,wallBay}=await import('../src/render/architecture.js'),{patioDoor}=await import('../src/render/patio-door.js'),{rectangularShell,planarTube}=await import('../src/render/surface-assembly.js'),{geometryMetrics,audit}=await import('./helpers/coplanar.mjs');
const ref=JSON.parse(readFileSync(new URL('./fixtures-geometry-glitches.json',import.meta.url)));
const metric=x=>({count:x.count,area:x.area,diff:x.diff,diffArea:x.diffArea,exposed:x.exposed,triangles:x.triangles}),zero=()=>({count:0,area:0,diff:0,diffArea:0,exposed:0,triangles:0}),add=(a,b)=>{for(const k in a)a[k]+=b[k];},round=x=>x.toFixed(5);
const old=zero(),now=zero();let variants=0;
for(const id of Object.keys(MODULES))for(const seed of ['catalog','audit','variant-2']){
 const base=ref.modules[id][seed];add(old,metric(base));
 let first;
 for(let r=0;r<4;r++){const k=new Lote(),d=dados(seed);k.em(0,0,0,r*Math.PI/2,0,0,k=>BUILD[id](k,d));const next=geometryMetrics(k);for(const buf of Object.values(k.buf)){assert.ok(buf.p.every(Number.isFinite)&&buf.n.every(Number.isFinite)&&buf.u.every(Number.isFinite),id+' finite geometry');assert.ok(buf.i.every(i=>i>=0&&i<buf.p.length/3));}if(!r){first=next;add(now,metric(next));if(next.diffArea>base.diffArea+.001||next.exposed>base.exposed+.01)console.log('increase',id,seed,base,next);}else{assert.ok(Math.abs(next.area-first.area)<.005,id+' rotation-invariant overlap');assert.equal(next.triangles,first.triangles);}
 variants++;}
}
assert.ok(now.exposed<old.exposed*.25,'visible-facing coplanar overlap decreased substantially');assert.ok(now.diffArea<old.diffArea*.25,'cross-material coplanar overlap decreased substantially');assert.ok(now.triangles<old.triangles*1.12,'triangle budget');
const testShell=new Lote();rectangularShell(testShell,[-2,0,2,3],.18,P.concreto,[[-.65,0,.65,2.14],[-1.7,.82,-.8,2.1]],-.09);
assert.equal(audit(testShell).length,0,'no coplanar shell triangles');
const buf=testShell.buf.op;
for(let i=0;i<buf.i.length;i+=3){const ids=buf.i.slice(i,i+3),v=ids.map(j=>new T.Vector3().fromArray(buf.p,j*3)),n=new T.Vector3().fromArray(buf.n,ids[0]*3);assert.ok(v[1].sub(v[0]).cross(v[2].sub(v[0])).dot(n)>1e-8,'shell outward winding');}
const tube=new Lote();planarTube(tube,[[-.7,0,0],[.6,0,0],[.7,.1,0],[.6,.2,0],[-.7,.2,0]],.025,P.cobre,8);
for(let i=0;i<tube.buf.op.i.length;i+=3){const b=tube.buf.op,ids=b.i.slice(i,i+3),v=ids.map(j=>new T.Vector3().fromArray(b.p,j*3)),n=ids.map(j=>new T.Vector3().fromArray(b.n,j*3)).reduce((x,y)=>x.add(y));assert.ok(v[1].sub(v[0]).cross(v[2].sub(v[0])).dot(n)>1e-8,'tube outward winding');}
const thin=new Lote();thin.caixa(.2,.006,.2,P.aco,0,0,0,{b:.02});assert.ok(thin.min.y>=0&&thin.max.y<=.0060001,'bevel stays inside physical thickness');assert.equal(audit(thin).length,0);
let wold=zero(),wnew=zero(),walls=0,maxWall=0;
for(const fn of [paredeEscritorio,paredeDC])for(const L of [8,10,16,22,34])for(let side=0;side<4;side++){
 const door=side===2?0:side===3?L*.175:null,base=ref.walls[[fn.name,L,side].join(':')];add(wold,metric(base));
 for(let r=0;r<4;r++){const k=new Lote();k.em(0,0,0,r*Math.PI/2,0,0,k=>fn(k,dados('audit'),L,side,0x6699aa,[],AMBIENTE.br,door));const m=geometryMetrics(k);if(!r)add(wnew,metric(m));maxWall=Math.max(maxWall,m.diffArea);if(m.diffArea>.0005)console.log('wall residual',fn.name,L,side,r,m);walls++;}
}
assert.ok(wnew.diffArea<.00001,'wall conflicts removed');
let combined=0;
for(const region of Object.keys(AMBIENTE))for(const fn of [paredeEscritorio,paredeDC])for(const [W,H] of [[10,8],[22,16],[34,21]]){const k=new Lote();for(const [x,z,ry,L,side] of [[0,-H/2,0,W,0],[-W/2,0,Math.PI/2,H,1],[0,H/2,Math.PI,W,2],[W/2,0,-Math.PI/2,H,3]])k.em(x,0,z,ry,0,0,k=>{const door=side===2?0:side===3?H*.175:null;fn(k,dados('audit'),L,side,0x6699aa,[],AMBIENTE[region],door);if(side===2)frameOpening(k,door,-.025,1.3,2.14,0,{open:true});if(side===3)patioDoor(k,door,-.01);});assert.ok(geometryMetrics(k).area<.0001,region+' '+fn.name+' joined corners');combined++;}
for(const opt of [{door:true},{window:true},{}]){const k=new Lote();wallBay(k,0,2.4,2.93,P.concreto,opt);assert.equal(audit(k).length,0,'exterior bay has no overlapping faces');}
for(const open of [true,false]){const k=new Lote();frameOpening(k,0,0,1.3,2.14,0,{open});assert.ok(geometryMetrics(k).diffArea<.0005);if(open)for(const b of [k.buf.op,k.buf.vd])for(let i=0;i<b.p.length;i+=3)assert.ok(!(Math.abs(b.p[i])<.36&&b.p[i+1]>.15&&b.p[i+1]<2.02),'door opening usable');}
const patio=new Lote();patioDoor(patio,0,0);for(const b of [patio.buf.op,patio.buf.vd])for(let i=0;i<b.p.length;i+=3)assert.ok(!(Math.abs(b.p[i])<.36&&b.p[i+1]>.15&&b.p[i+1]<2.02),'patio doorway usable');
console.log(variants+' module geometries; '+walls+' walls; '+combined+' complete four-wall shells and 3 exterior bay types; all rotations, 3 variants, shell winding. Coplanar area '+round(old.area)+' → '+round(now.area)+' m²; exposed-facing '+round(old.exposed)+' → '+round(now.exposed)+' m²; cross-material '+round(old.diffArea)+' → '+round(now.diffArea)+' m². Wall cross-material '+round(wold.diffArea)+' → '+round(wnew.diffArea)+' m²; max wall '+round(maxWall)+'. Triangles '+old.triangles+' → '+now.triangles+'.');
