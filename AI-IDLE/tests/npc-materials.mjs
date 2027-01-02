import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const THREE=await import('three'),{NPC_SURFACES,npcSurfaceSample}=await import('../src/render/npc-materials.js'),{criarTexturas,CAMADA,ESCALA,NOMES}=await import('../src/render/texturas.js'),{pessoa,animar}=await import('../src/render/pessoas.js'),{headSurface,faceSurface}=await import('../src/render/person-anatomy.js'),{Lote}=await import('../src/render/lote.js');
const R0=128,textures=criarTexturas(R0,4),normal=textures.nor.image.data,albedo=textures.alb.image.data,N=R0*R0*4;
assert.ok(textures.nor.generateMipmaps);assert.equal(textures.nor.wrapS,THREE.RepeatWrapping);
for(const name of Object.keys(NPC_SURFACES)){
 const i=CAMADA[name],uni=new Set(),color=new Set();
 for(const [u,v] of [[.1,.2],[.99,.01],[-.3,.412]]){const a=npcSurfaceSample(name,u,v),b=npcSurfaceSample(name,u+1,v-1);assert.ok(a.every((x,i)=>Math.abs(x-b[i])<1e-9),name);}
 for(let k=i*N;k<(i+1)*N;k+=4){const x=normal[k]/127.5-1,y=normal[k+1]/127.5-1;assert.ok(x*x+y*y<=1.02);uni.add(normal[k]+','+normal[k+1]);color.add(albedo[k]+','+albedo[k+1]+','+albedo[k+2]);}
 assert.ok(uni.size>=4,name+' normals');assert.ok(color.size>=4,name+' albedo');assert.ok(ESCALA[i]>0);
}
const base=new Lote();headSurface(base,{c:0xc79a80,l:'npcSkin'});const P=base.buf.op.p,UV=base.buf.op.u;
let front=0;for(let i=0;i<P.length;i+=3){const [x,y,z]=P.slice(i,i+3);assert.ok(Number.isFinite(x+y+z));const f=faceSurface(x,y);if(Math.abs(z-f)<.0003)front++;}assert.ok(front>300);assert.ok(UV.some(v=>Math.abs(v)>1));
const mat=new THREE.MeshBasicMaterial({vertexColors:true}),R=Object.fromEntries(['op','vd','fo','tl','ext','extFolha','folha','copa'].map(k=>[k,mat]));
const variants=[['dev',[0,2,3],{v:2}],['pesquisador',[1,4,0],{v:5}],['comercial',[2,1,2],{v:4}],['tecnico',[3,3,1],{v:2,capacete:1}],['suporte',[4,1,2],{v:2}],['professor',[5,2,3],{v:7}],['',[0,1,1],{v:7,roupa:'camiseta'}],['',[2,2,1],{v:8,frio:1,roupa:'jaqueta'}],['',[4,3,4],{v:11,roupa:'listrada',shorts:1,mochila:1}],['',[3,2,0],{v:1,roupa:'camiseta',cartaz:1}]];
const poses=['andar','digita','pesquisa','leitura','joga','bebe','reuniao','conversa','telefone','acena','inclina','relaxa','observa','protesta','conserta','cruzado','compra','sorvete','parado','pedala','rema'];
const seen=new Set(),pos=new THREE.Vector3(),tris=[];
for(const [role,look,opt] of variants){
 const actor=pessoa(R,0x527591,look,role,{...opt,workProps:true}),m=actor.userData.malha,geo=m.geometry,uv=geo.attributes.uv,surf=geo.attributes.aSurf,norm=geo.attributes.normal;
 assert.equal(actor.userData.ossos.length,12);assert.equal(geo.morphAttributes.normal.length,4);assert.ok(geo.morphAttributes.normal[0].array.some(x=>Math.abs(x)>.00001));assert.ok(geo.morphAttributes.normal[1].array.some(x=>Math.abs(x)>.00001));assert.ok(geo.morphAttributes.normal[3].array.some(x=>Math.abs(x)>.00001));
 assert.ok(geo.index.count/3<10000);tris.push(geo.index.count/3);
 const layers=new Set();for(let i=0;i<uv.count;i++){assert.ok(Number.isFinite(uv.getX(i)+uv.getY(i)));assert.ok(Math.abs(Math.hypot(norm.getX(i),norm.getY(i),norm.getZ(i))-1)<.002);layers.add(NOMES[Math.round(surf.getZ(i))]);}
 assert.ok(layers.has('npcSkin')&&layers.has('npcHair')&&layers.has('npcSole')&&layers.has('npcLips'));layers.forEach(l=>seen.add(l));
 let morphUV=new Set();for(let i=0;i<uv.count;i++)if(Math.abs(geo.morphAttributes.position[1].getY(i))>1e-6)morphUV.add(uv.getX(i).toFixed(4)+','+uv.getY(i).toFixed(4));assert.ok(morphUV.size>20);
 for(let yaw=0;yaw<4;yaw++){actor.rotation.y=yaw*Math.PI/2;for(const state of poses){animar(actor,state,.4,.17,{quadril:.47,vel:1.2});actor.updateMatrixWorld(true);m.skeleton.update();for(let i=0;i<uv.count;i+=137){m.getVertexPosition(i,pos);assert.ok(pos.toArray().every(Number.isFinite));}}}
 assert.equal(pessoa(R,0x527591,look,role,{...opt,workProps:true}).userData.malha.geometry,geo);
}
for(const layer of Object.keys(NPC_SURFACES))assert.ok(seen.has(layer),layer+' used by actual avatars');
console.log('12 shared NPC textures with actual albedo/normal variation, continuous head and physical UVs, actual texture assignments, morph normals, cache, 10 avatars ×21 poses ×4 angles, '+Math.min(...tris)+'–'+Math.max(...tris)+' triangles.');
