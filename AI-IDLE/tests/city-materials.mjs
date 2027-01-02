import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
registerHooks({resolve(id,c,n){if(id==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const THREE=await import('three'),{Lote}=await import('../src/render/lote.js'),{streetShop,streetBus}=await import('../src/render/street-models.js'),{carro}=await import('../src/render/cenario.js'),{caminhao,galpao}=await import('../src/render/paisagem.js'),{predio,tronco}=await import('../src/render/predios.js'),{dados}=await import('../src/render/models3d.js'),{URBAN_SURFACES,urbanSurfaceSample}=await import('../src/render/urban-materials.js'),{criarTexturas,CAMADA,ESCALA}=await import('../src/render/texturas.js'),{shelfProduct,retailShelves}=await import('../src/render/urban-products.js');
const R=64,textures=criarTexturas(R,4),data=textures.nor.image.data;
assert.equal(textures.alb.wrapS,THREE.RepeatWrapping);assert.equal(textures.nor.wrapT,THREE.RepeatWrapping);assert.ok(textures.nor.generateMipmaps);
for(const name of Object.keys(URBAN_SURFACES)){
 for(const [u,v] of [[.1,.2],[.99,.01],[-.3,.412]]){const a=urbanSurfaceSample(name,u,v),b=urbanSurfaceSample(name,u+1,v-1);assert.ok(a.every((x,i)=>Math.abs(x-b[i])<1e-9),name+' periodic');}
 assert.ok(ESCALA[CAMADA[name]]>0);
 const layer=data.slice(CAMADA[name]*R*R*4,(CAMADA[name]+1)*R*R*4),unique=new Set();for(let i=0;i<layer.length;i+=4){const x=layer[i]/127.5-1,y=layer[i+1]/127.5-1;assert.ok(x*x+y*y<=1.02);assert.equal(layer[i+2],0);unique.add(layer[i]+','+layer[i+1]);}
 assert.ok(unique.size>5,name+' meaningful normals');
}
function valid(k){for(const b of Object.values(k.buf)){assert.ok(b.p.every(Number.isFinite));assert.ok(b.u.every(Number.isFinite));for(let i=0;i<b.n.length;i+=3)assert.ok(Math.abs(Math.hypot(...b.n.slice(i,i+3))-1)<.002);assert.ok(b.i.every(i=>i>=0&&i<b.p.length/3));}}
const out=process.env.URBAN_MATERIAL_PREVIEW;if(out)mkdirSync(out,{recursive:true});
const dump=(name,k)=>{if(!out)return;writeFileSync(out+'/'+name+'.json',JSON.stringify({parts:Object.entries(k.buf).filter(([,b])=>b.i.length).map(([type,b])=>({type,p:b.p,i:b.i,c:b.c,u:b.u,n:b.n,s:b.s})),min:k.min.toArray(),max:k.max.toArray()}));};
const shopBox=[-1.50,-.065,-1.69,1.50,2.285,1.175];
const assets=[['market',streetShop,['market',{roof:'gable'}],shopBox,3604],['ice',streetShop,['ice'],shopBox,2756],['bus',streetBus,[],[-1.801,-.025,-.58,1.801,1.455,.58],2292],['car',carro,[0,0,0,0x5a779c,false],[-.9885,-.09,-.5,.9925,.635,.5],1492],['van',carro,[0,0,0,0x5a779c,true],[-.9885,-.09,-.5,.9925,.83,.5],1536],['truck',caminhao,[0x2c8495],[-1.75,-.07024,-.48,1.43,1.43,.48],1372]];
for(const [name,after,args,bounds,tri] of assets){const b=new Lote();after(b,...args);valid(b);for(let i=0;i<3;i++){assert.ok(b.min.getComponent(i)>=bounds[i]-.003,name+' min expanded');assert.ok(b.max.getComponent(i)<=bounds[i+3]+.003,name+' max expanded');}assert.ok(b.buf.op.i.length/3<14000,name+' budget');assert.ok(b.buf.op.i.length/3>tri);dump(name+'-after',b);}
if(out&&process.env.URBAN_MATERIAL_BASE){const base=process.env.URBAN_MATERIAL_BASE,oldM=await import(base+'/src/render/street-models.js'),oldC=await import(base+'/src/render/cenario.js'),oldP=await import(base+'/src/render/paisagem.js');for(const [name,_,args] of assets){const b=new Lote();({market:oldM.streetShop,ice:oldM.streetShop,bus:oldM.streetBus,car:oldC.carro,van:oldC.carro,truck:oldP.caminhao}[name])(b,...args);dump(name+'-before',b);}}
const shelves=new Lote();retailShelves(shelves,{c:0xe5ecdf,l:'masonry',r:.83},{c:0xe4c49d,r:.76});valid(shelves);dump('shelves',shelves);
for(const kind of ['bottle','can','carton','fruit']){const k=new Lote();shelfProduct(k,kind,0,0,0,1);valid(k);assert.ok(k.min.y>=-.002&&k.max.y<.25);dump(kind,k);}
for(const reg of ['br','us','no','eu','in','gc','sg','cn','ke']){const k=new Lote();predio(k,dados(reg),0,0,4.5,4.5,{folha:0x70a369,neve:reg==='no'},reg,3,true);valid(k);assert.ok(k.max.y>1);dump('building-'+reg,k);}
const k=new Lote();tronco(k,4,3,4,0,1,{c:0x964e31,l:'roofpanel'},0,0,0);valid(k);assert.ok(k.buf.op.u.some(x=>Math.abs(x)>1));
const warehouse=new Lote();galpao(warehouse,dados('shed'),0,0,8,3,7,0x68a7c0);valid(warehouse);dump('warehouse',warehouse);
if(out){writeFileSync(out+'/textures.json',JSON.stringify({size:R,layers:Object.keys(URBAN_SURFACES).map(n=>{const i=CAMADA[n]*R*R*4;return {name:n,albedo:Array.from(textures.alb.image.data.slice(i,i+R*R*4)),normal:Array.from(data.slice(i,i+R*R*4))};})}));}
console.log('Seven periodic surfaces, actual array normal maps, UV and unit vertex normals, six asset bounds/budgets, four products, nine regional buildings and warehouse passed.');
