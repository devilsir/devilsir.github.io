import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const {Lote}=await import('../src/render/lote.js');
const {BUILD,dados}=await import('../src/render/models3d.js');
const {Nav}=await import('../src/render/nav.js');
const {routeClear}=await import('../src/render/seat-access.js');
function add(nav,type,x,z,rot){
 const l=new Lote(),d=dados(type);l.em(x,0,z,-rot*Math.PI/2,0,0,k=>BUILD[type](k,d));
 nav.rasterizar(l.buf.op);nav.rasterizar(l.buf.vd);
 if(d.fence)nav.barreira(x,z,rot);
 if(d.gate)nav.catraca(x,z,rot);
 assert.ok(l.buf.op.p.every(Number.isFinite));
}
function sample(points, fn){
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.04));
  for(let j=0;j<=n;j++)fn(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n);
 }
}
for(let rot=0;rot<4;rot++){
 const nav=new Nav(7,7),horizontal=rot%2===0;
 for(let p=-3;p<=3;p++)add(nav,p?'barreira':'seguranca',horizontal?p:0,horizontal?0:p,rot);
 nav.folga();
 const start=horizontal?[-2,-2]:[-2,-2],end=horizontal?[2,2]:[2,2],route=nav.rota(...start,...end);
 assert.ok(!route.blocked&&route.pts.length,rot+' caminho');
 let crossed=false;sample([start,...route.pts],(x,z)=>{assert.ok(nav.custo(x,z)<90,'trajeto não pode atravessar grades: '+rot+' '+x+' '+z);if(Math.abs(horizontal?z:x)<.1){crossed=true;assert.ok(Math.abs(horizontal?x:z)<.26,'atravessa pelo centro da catraca');}});
 assert.ok(crossed);
 const reverse=nav.rota(...end,...start);assert.ok(!reverse.blocked&&routeClear(nav,end,start));
 const sealed=new Nav(7,7);for(let p=-3;p<=3;p++)add(sealed,'barreira',horizontal?p:0,horizontal?0:p,rot);sealed.folga();assert.ok(sealed.rota(...start,...end).blocked,'barreira fechada não permite teleporte');
 const only=new Nav(7,7);add(only,'seguranca',0,0,rot);only.folga();
 const a=horizontal?[.8,-2]:[-2,.8],b=horizontal?[.8,2]:[2,.8],r=only.rota(...a,...b);
 assert.ok(r.pts.some(([x,z])=>Math.abs(x)<.01&&Math.abs(z)<.01),'prefere passar pela catraca mesmo sem cercamento');
 console.log('Rotação',rot,': passagem central de ida e volta e bloqueio total sem abertura.');
}

for(const type of ['seguranca','barreira','cameras']){
 const l=new Lote();BUILD[type](l,dados(type));assert.ok(l.buf.op.p.length>100);
 assert.ok(l.min.x>=-.51&&l.max.x<=.51&&l.min.z>=-.51&&l.max.z<=.51,type+' cabe em um bloco');
 assert.ok(l.min.y>=-.03&&l.max.y<3);
}
console.log('Catraca, barreira e câmera: geometrias reais cabem em um bloco.');
