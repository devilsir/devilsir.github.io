import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
registerHooks({resolve(s,c,n){if(s==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};if(s.startsWith('three/addons/'))return {url:new URL('../vendor/three/addons/'+s.slice(13),import.meta.url).href,shortCircuit:true};return n(s,c);}});
const THREE=await import('three');
const {pessoa,animar,guardaChuva}=await import('../src/render/pessoas.js');
const {faceSurface,blinkEnvelope}=await import('../src/render/person-anatomy.js');
const {createWorld}=await import('../src/render/world.js');
assert.equal(typeof createWorld,'function');
const mat=new THREE.MeshBasicMaterial({vertexColors:true}),R={op:mat,fo:mat,vd:mat,tl:mat,ext:mat,extFolha:mat,folha:mat,copa:mat};
const variants=[
 ['dev',[0,2,3],{v:2}],['pesquisador',[1,4,0],{v:5}],['comercial',[2,1,2],{v:4}],['tecnico',[3,3,1],{v:2,capacete:1}],
 ['suporte',[4,1,2],{v:2}],['professor',[5,2,3],{v:7}],['',[0,1,1],{v:7,roupa:'camiseta'}],['',[2,2,1],{v:8,frio:1,roupa:'jaqueta'}],
 ['',[4,3,4],{v:11,roupa:'listrada',shorts:1,mochila:1}],['',[3,2,0],{v:1,roupa:'camiseta',cartaz:1}],
 ['',[0,4,1],{v:2}],['',[5,3,0],{v:3}],['',[2,1,0],{v:0}],['',[1,2,0],{v:0}],['',[4,0,3],{v:0}]
];
const poses=['andar','digita','pesquisa','leitura','joga','bebe','reuniao','conversa','telefone','acena','inclina','relaxa','observa','protesta','conserta','cruzado','compra','sorvete','parado'];
const pos=new THREE.Vector3(),tris=[];
for(const [role,look,opt] of variants){
 const a=pessoa(R,0x527591,look,role,{...opt,workProps:true}),u=a.userData,m=u.malha,g=m.geometry,idx=g.attributes.skinIndex,W=g.attributes.skinWeight,P=g.attributes.position;
 const mouth=g.morphAttributes.position[0],blink=g.morphAttributes.position[1];
 assert.equal(u.ossos.length,12);assert.equal(g.morphAttributes.position.length,4);
 let joint=0,lips=0,eyelids=0,hands=0;
 for(let j=0;j<P.count;j++){
  const weights=[W.getX(j),W.getY(j),W.getZ(j),W.getW(j)];assert.ok(Math.abs(weights.reduce((a,b)=>a+b,0)-1)<1e-6);
  if(weights[0]>.05&&weights[1]>.05)joint++;
  const x=P.getX(j),y=P.getY(j),z=P.getZ(j);
  if([4,6].includes(idx.getX(j))&&y<.67&&y>.59)hands++;
  if(Math.abs(mouth.getY(j))+Math.abs(mouth.getZ(j))>1e-7){
   lips++;assert.equal(idx.getX(j),2);assert.ok(Math.abs(x)<.041&&y>1.23&&y<1.28);const part=g.userData.faceParts.find(q=>j>=q.start&&j<q.start+q.count);assert.ok(['mouth-skin','lip','mouth-cavity','teeth'].includes(part?.name));
  }
  if(Math.abs(blink.getY(j))+Math.abs(blink.getZ(j))>1e-7){
   eyelids++;assert.equal(idx.getX(j),2);assert.ok(Math.abs(x)>.02&&Math.abs(x)<.072&&y>1.319&&y<1.353);const part=g.userData.faceParts.find(q=>j>=q.start&&j<q.start+q.count);assert.ok(['upper-lid','lower-lid','lashes','lash-strand'].includes(part?.name));
  }
 }
 assert.ok(joint>100&&hands>80&&lips>50&&eyelids>30);
 tris.push(g.index.count/3);
 for(let r=0;r<4;r++){
  a.rotation.y=r*Math.PI/2;
  for(const pose of poses){
   for(let t=0;t<8;t++)animar(a,pose,t*.085,.085,{quadril:.47,vel:1.2,cartaz:opt.cartaz});
   a.updateMatrixWorld(true);m.skeleton.update();
   assert.ok(u.ossos.every(b=>b.position.toArray().every(Number.isFinite)&&b.quaternion.toArray().every(Number.isFinite)));
   for(let j=0;j<P.count;j+=Math.max(1,Math.floor(P.count/93))){m.getVertexPosition(j,pos);assert.ok(pos.toArray().every(Number.isFinite));assert.ok(pos.length()<3.1);}
   assert.ok(m.morphTargetInfluences.every(x=>Number.isFinite(x)&&x>=0&&x<=1));
  }
 }
 const frozen=JSON.stringify(u.ossos.map(b=>b.quaternion.toArray())),morph=[...m.morphTargetInfluences];
 animar(a,'andar',99,0,{quadril:.47});assert.equal(JSON.stringify(u.ossos.map(b=>b.quaternion.toArray())),frozen);assert.deepEqual(m.morphTargetInfluences,morph);
 const umbrella=guardaChuva(R,0x6789a0);a.add(umbrella);u.umbrella=umbrella;umbrella.visible=true;
 for(let t=0;t<20;t++)animar(a,'andar',t*.08,.08,{vel:1.2,guarda:true});
 a.updateMatrixWorld(true);const grip=u.ossos[6].localToWorld(new THREE.Vector3(0,-.205,.022));
 assert.ok(umbrella.getWorldPosition(pos).distanceTo(grip)<1e-5);
}
assert.ok(blinkEnvelope(4.18,0)>.99);assert.equal(blinkEnvelope(2,0),0);
console.log('Anatomy: '+variants.length+' avatar variants × '+poses.length+' states × 4 angles; attached morph vertices, weights, finite poses, grip and pause. '+Math.min(...tris)+'–'+Math.max(...tris)+' triangles.');
const dir=process.env.NPC_PREVIEW_DIR;
if(dir){
 mkdirSync(dir,{recursive:true});
 const fixtures=[
 ['face1','Pesquisa • jaleco',1,'conversa',true],['face2','Suporte • conversando',4,'telefone',true],['face3','Rua • touca',7,'conversa',true],['cap','Infraestrutura • capacete',3,'acena',true],
 ['body1','Pesquisa • postura sentada',1,'pesquisa',false],['body2','Desenvolvimento • trabalho',0,'digita',false],['body3','Rua • caminhada',8,'andar',false],['body4','Conversa • gestos',2,'conversa',false]
 ].map(([id,label,i,pose,head])=>{const [role,look,opt]=variants[i];return {id,label,actor:pessoa(R,0x527591,look,role,{...opt,workProps:true}),pose,head};});
 const toMesh=(mesh,head)=>{
  const g=mesh.geometry,p=g.attributes.position,c=g.attributes.color,v=[],colors=[],ix=[];
  for(let j=0;j<p.count;j++){
   if(mesh.isSkinnedMesh)mesh.getVertexPosition(j,pos);else pos.fromBufferAttribute(p,j);
   pos.applyMatrix4(mesh.matrixWorld);v.push(pos.toArray());colors.push(c?[c.getX(j),c.getY(j),c.getZ(j)]:[.6,.6,.6]);
  }
  const indices=g.index?.array||Array.from({length:p.count},(_,i)=>i);
  for(let j=0;j<indices.length;j+=3){const ids=[indices[j],indices[j+1],indices[j+2]];if(!head||ids.some(i=>v[i][1]>1.04))ix.push(...ids);}
  return {v,c:colors,i:ix};
 };
 for(let frame=0;frame<16;frame++){
  const panels=[];
  for(const f of fixtures){
   const a=f.actor,u=a.userData;for(let i=0;i<3;i++)animar(a,f.pose,frame*.15+i*.05,.05,{quadril:.47,vel:1.2,desktopAction:{action:'type',cursor:[128,80],t:frame*.15}});
   if(f.id==='face1'&&frame>=7&&frame<=10)u.malha.morphTargetInfluences[1]=blinkEnvelope(4.18+(frame-8)*.06,0);
   a.updateMatrixWorld(true);u.malha.skeleton.update();
   const meshes=[];a.traverse(o=>{if(o.isMesh&&o.visible&&o.parent.visible&&o.geometry?.attributes.position&&o.geometry!==a.children[1]?.geometry)meshes.push(toMesh(o,f.head));});
   const center=u.ossos[2].localToWorld(new THREE.Vector3(0,.15,0)).toArray();
   panels.push({id:f.id,label:f.label,head:f.head,center,meshes});
  }
  writeFileSync(dir+'/frame'+String(frame).padStart(2,'0')+'.json',JSON.stringify(panels));
 }
}
