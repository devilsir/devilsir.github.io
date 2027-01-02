import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return{url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados}=await import('../src/render/models3d.js'),{pessoa,animar}=await import('../src/render/pessoas.js'),{createDrinkMug,drinkFrame,DRINK_CYCLE,CUP_GRIP,CUP_RIM,drinkBusy}=await import('../src/render/drink-cycle.js'),{gripWorld}=await import('../src/render/hand-contact.js'),{HAIR_STYLES,buildHair}=await import('../src/render/hair-details.js'),{sampledFaceSurface}=await import('../src/render/person-anatomy.js');
const mat=new T.MeshBasicMaterial(),R={op:mat,vd:mat,fo:mat,tl:mat,ext:mat,folha:mat,copa:mat};
const V=(...a)=>new T.Vector3(...a),rot=(x,y,z,a)=>V(x,y,z).applyAxisAngle(V(0,1,0),a);
const shapes=new Set(),hairFixtures=Array.from({length:12},(_,i)=>({look:[0,0,0],v:i}));let maxTri=0,maxY=0;
for(let i=0;i<12;i++){
 const k=new Lote(),h=buildHair(k,{c:0x5b4234,l:'npcHair'},i,false);assert.equal(h.style,HAIR_STYLES[i]);assert.ok(h.count>200&&h.count<1300);assert.ok(k.buf.op.p.every(Number.isFinite)&&k.buf.op.u.every(Number.isFinite));shapes.add(JSON.stringify([k.min.toArray(),k.max.toArray()]));maxY=Math.max(maxY,k.max.y);assert.ok(k.max.y<1.58&&k.min.y>1.02&&k.max.x<.20&&k.min.x>-.20&&k.min.z>-.25,'hair physical extent');
 for(let j=0;j<k.buf.op.p.length;j+=3){const [x,y,z]=k.buf.op.p.slice(j,j+3);assert.ok(Math.abs(Math.hypot(...k.buf.op.n.slice(j,j+3))-1)<.003);if(Math.abs(x)<.073&&y<1.368&&y>1.20)assert.ok(z<0,'hair crosses front face');}
 const avatar=pessoa(R,0x547a91,[0,0,0],'',{v:i,workProps:true}),geo=avatar.userData.malha.geometry;maxTri=Math.max(maxTri,geo.index.count/3);assert.ok(geo.index.count/3<10500);
 const hair=geo.userData.accessories.find(p=>p.name==='hair');assert.ok(hair?.count>200);for(let j=hair.start;j<hair.start+hair.count;j++)assert.equal(geo.attributes.skinIndex.getX(j),2);
 for(let turn=0;turn<4;turn++){avatar.rotation.y=turn*Math.PI/2;for(const pose of ['andar','conversa','bebe','inclina','digita','motorista']){animar(avatar,pose,.8,.16,{quadril:.47});avatar.updateMatrixWorld(true);avatar.userData.malha.skeleton.update();const pt=avatar.userData.malha.getVertexPosition(hair.start,V());assert.ok(pt.toArray().every(Number.isFinite));}}
}
assert.equal(shapes.size,12);
for(const opt of [{v:7},{v:2,capacete:1},{v:4,frio:1}]){const a=pessoa(R,0x547a91,[2,1,3],'',opt),g=a.userData.malha.geometry,p=g.userData.accessories.find(x=>x.name==='hair');assert.equal(p.style,'under-headwear');let height=0;for(let i=p.start;i<p.start+p.count;i++)height=Math.max(height,g.attributes.position.getY(i));assert.ok(height<1.472,'hair does not protrude through headwear crown');}
let cycles=0,maxGrip=0,maxJump=0,maxAngle=0,minShell=Infinity,maxFace=0,maxFaceDepth=0,minSurface=Infinity,maxPlane=0;
for(let variant=0;variant<15;variant++)for(let turn=0;turn<4;turn++){
 const angle=turn*Math.PI/2,root=new T.Group(),seat=[-.45,.1,.65][variant%3],a=pessoa(R,0x527591,[variant%6,(variant*3+1)%6,variant%5],'dev',{v:variant%12,workProps:true});root.add(a);a.position.copy(rot(seat,0,.37,angle));a.rotation.y=Math.PI+angle;
 const mug=createDrinkMug(R,root,rot(seat-.025,.895,.102,angle),angle),id=mug.uuid;let old=null,oldQ=null,oldArm=null,phases=new Set();
 for(let frame=0;frame<=Math.ceil(DRINK_CYCLE/.05);frame++){
  const elapsed=frame*.05,f=drinkFrame(elapsed);animar(a,'bebe',elapsed,.05,{quadril:.7,drinkMug:mug,drinkElapsed:elapsed});root.updateMatrixWorld(true);a.userData.malha.skeleton.update();
  assert.equal(mug.uuid,id);assert.equal(mug.parent,root);assert.ok(mug.visible);phases.add(mug.userData.drink.phase);
  const d=mug.userData.drink,h=gripWorld(a,-1),handle=mug.localToWorld(V(...CUP_GRIP));
  if(f.reach===1){const error=h.distanceTo(handle);maxGrip=Math.max(maxGrip,error);if(error>.012)console.log('grip',variant,turn,f.phase,elapsed,error);assert.ok(error<.012,'handle reaches hand');}
  if(f.phase==='rest'||f.phase==='reach'||f.phase==='grasp'||f.phase==='release'||f.phase==='withdraw'){assert.ok(mug.position.distanceTo(d.rest)<1e-9&&mug.quaternion.angleTo(d.rot)<1e-6,'mug stable on surface');}
  if(old){const jump=mug.position.distanceTo(old),ang=mug.quaternion.angleTo(oldQ);maxJump=Math.max(maxJump,jump);maxAngle=Math.max(maxAngle,ang);assert.ok(jump<.065&&ang<.12,'cup moves continuously');}
  old=mug.position.clone();oldQ=mug.quaternion.clone();
  const arm=a.userData.ossos[6].quaternion.clone();if(oldArm&&frame>3){const jump=arm.angleTo(oldArm);assert.ok(jump<.6,"smooth wrist rotation "+f.phase+" "+elapsed+" "+jump);}oldArm=arm;
  const fluid=d.fluid.geometry.attributes.position,ys=[];for(let i=0;i<fluid.count;i++){const p=V().fromBufferAttribute(fluid,i);assert.ok(p.y>=.004&&p.y<.060);ys.push(mug.localToWorld(p).y);}maxPlane=Math.max(maxPlane,Math.max(...ys)-Math.min(...ys));assert.ok(Math.max(...ys)-Math.min(...ys)<.002,'liquid horizontal');
  // Measure the actual skinned hand against the cylindrical ceramic body and the grip line.
  if(f.reach===1&&f.grip>.97){
   const mesh=a.userData.malha,parts=mesh.geometry.userData.accessories.filter(p=>p.side===-1&&(p.name.startsWith('finger')||p.name==='thumb'||p.name==='palm')),axis=V(1,0,0).transformDirection(mug.matrixWorld);
   for(const part of parts)for(let j=part.start;j<part.start+part.count;j+=3){const p=mesh.getVertexPosition(j,V()).applyMatrix4(mesh.matrixWorld),q=mug.worldToLocal(p.clone());if(q.y>-.008&&q.y<.061){const radius=Math.hypot(q.x,q.z);assert.ok(radius>.026,'hand does not pass into ceramic');}if(q.x>.035&&q.x<.092){const gap=p.clone().sub(handle).cross(axis).length();minShell=Math.min(minShell,gap);}}
  }
  if(f.phase==='sip'){const rim=mug.localToWorld(V(...CUP_RIM)),mouth=V(...d.lip),error=rim.distanceTo(mouth);maxFace=Math.max(maxFace,error);assert.ok(error<.008,'rim reaches lips');
   const head=a.userData.ossos[2];mug.traverse(o=>{if(!o.isMesh||o===d.fluid)return;const pos=o.geometry.attributes.position;for(let j=0;j<pos.count;j+=3){const p=head.worldToLocal(V().fromBufferAttribute(pos,j).applyMatrix4(o.matrixWorld)),y=p.y+1.17;if(Math.abs(p.x)<.105&&y>1.18&&y<1.36&&p.z>0){const dep=sampledFaceSurface(p.x,y,a.userData.malha.geometry.userData.faceProfile)-p.z;maxFaceDepth=Math.max(maxFaceDepth,dep);}}});
  }
  if(frame===40){const p=mug.position.clone(),q=mug.quaternion.clone(),state=d.phase;animar(a,'bebe',99,0,{quadril:.7,drinkMug:mug,drinkElapsed:99});assert.ok(mug.position.equals(p)&&mug.quaternion.equals(q)&&d.phase===state,'pause');}
 }
 assert.equal(phases.size,8);assert.equal(mug.userData.drink.phase,'rest');cycles++;
}
assert.ok(maxFaceDepth<.002,"ceramic remains outside the face");
console.log(HAIR_STYLES.length+' distinct hair styles, '+maxTri+' triangles, '+cycles+' full drink cycles, max grip '+maxGrip.toFixed(4)+' m, jump '+maxJump.toFixed(4)+' m, liquid plane '+maxPlane.toFixed(4)+' m, rim error '+maxFace.toFixed(4)+' m; face depth '+maxFaceDepth.toFixed(4)+' m. Grip shell '+minShell.toFixed(4)+' m.');
