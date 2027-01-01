import * as THREE from 'three';
import {Lote} from './lote.js';
import {cameraHead} from './models3d.js';
import {desktopAnimationRate} from './desktop-screen.js';

const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(n)?n:0));
const seed=id=>[...String(id)].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7)%1009/1009;
const TAU=Math.PI*2;
export function fanBlades(k){for(let i=0;i<7;i++){const a=i/7*TAU;k.caixa(.58,.19,.02,{c:0x4a525e,m:.3,r:.4},Math.cos(a)*.48,Math.sin(a)*.48-.095,0,{rz:a+.2,rx:.35,b:.006});}}
export const motionDelta=(dt,speed=1,paused=false,reduce=false)=>paused||reduce?0:Math.max(0,Math.min(.25,dt))*desktopAnimationRate(speed);
export function equipmentContext(S,st,L,servers,gates=[]){
  const q=st.live||{},cool=new Map([...L.air,...L.liq].map(c=>[c.m.id,clamp(c.use)])),net=new Map(),activeLabs=new Set(),gate=new Map(gates.map(g=>[g.g.userData.mod.id,g.open]));
  for(const link of L.links||[])if(link.k==='net'){
    const v=servers.get(link.b)||[],u=v.filter(s=>s.on&&!s.off&&s.state==='ok').reduce((a,s)=>a+clamp(s.util),0);
    const m=net.get(link.a)||{ports:0,activity:0};m.ports+=L.byMod?.[link.b]?.M?.racks||1;m.activity+=u;net.set(link.a,m);
  }
  for(const r of Object.values(S.visualRoutines||{}))if(r.site===st.id&&r.phase==='seated'&&r.seat&&['pesquisa','digita','observa'].includes(r.pose))activeLabs.add(r.seat.split(':')[0]);
  const water=[...L.air].some(c=>c.M.evap&&c.use>.001);
  return {q,live:q.powered!==false,gen:q.gen||0,cool,net,activeLabs,gate,water,capacity:L.batt||0,backup:!!S.trainings?.some(t=>t.status==='rodando'),hour:S.hour};
}
export function motorFrame(state,key,dt,rate){
  const a=state.get(key)??seed(key)*TAU,next=(a+Math.max(0,dt)*Math.max(0,rate))%TAU;
  state.set(key,next);return next;
}
export function fanRate(ctx,m,r){
  if(m.t==='gerador')return ctx.gen>0?18*Math.min(1,.5/r):0;
  if(!ctx.live)return 0;
  const util=ctx.cool.get(m.id)||0;
  return util>.001?(3+24*util)*Math.min(1,.5/r):0;
}
export function equipmentPose(rec,ctx,state,dt){
  const {m,d}=rec,kind=d.kind,powered=ctx.live,key=m.id+':'+kind+':'+(d.index||0);
  const busy=ctx.activeLabs.has(m.id),net=ctx.net.get(m.id),gate=ctx.gate.get(m.id)||0;
  let rate=0;
  if(kind==='camera')rate=powered?.63:0;
  else if(kind==='water')rate=powered&&ctx.water?1.65:0;
  else if(['lab','scan','experiment'].includes(kind))rate=powered&&busy?2.1:0;
  else if(kind==='network')rate=powered&&net?.activity>0?3+Math.min(6,net.activity):0;
  else if(kind==='backup')rate=powered&&ctx.backup?3:0;
  else if(kind==='firewall')rate=powered?3:0;
  const a=motorFrame(state,key,dt,rate),p=(Math.sin(a)+1)/2;
  const frame={x:d.x,y:d.y,z:d.z,rx:d.horizontal?-Math.PI/2:0,ry:0,rz:0,sx:d.w||1,sy:d.h||1,sz:1,color:0x253944,visible:true,active:false};
  if(kind==='camera'){
    frame.ry=.25+.76*Math.sin(a);frame.rx=.16+.04*Math.sin(a*2);frame.color=powered?0x59d39a:0x30343b;frame.active=powered;return frame;
  }
  if(kind==='water'){
    frame.rx=-Math.PI/2;frame.sx=frame.sy=d.r*(.40+.58*p);frame.color=0x91d3dd;frame.visible=powered&&ctx.water;frame.active=frame.visible;return frame;
  }
  if(kind==='scan'){
    frame.rx=-Math.PI/2;frame.x=d.x+.026*Math.sin(a);frame.color=0x89eaff;frame.visible=powered&&busy;frame.active=frame.visible;return frame;
  }
  if(kind==='experiment'){
    frame.rx=.5;frame.ry=a;frame.rz=.7;frame.sx=frame.sy=d.r*1.18;frame.color=powered&&busy?0x7edbff:0x315b70;frame.visible=powered&&busy;frame.active=frame.visible;return frame;
  }
  if(kind==='battery'){
    const fill=clamp(ctx.capacity?ctx.q.bat/ctx.capacity:0);frame.sy=Math.max(.002,d.h*fill);frame.y=d.y+frame.sy/2;frame.color=fill<.2?0xeab35a:0x59d39a;frame.visible=fill>.001;frame.active=fill>0;return frame;
  }
  if(!powered){frame.color=0x26343b;return frame;}
  if(kind==='gate'){frame.color=gate>.7?0x59d39a:0xe1a449;frame.active=gate>.7;return frame;}
  if(kind==='electric'){frame.color=ctx.q.over?0xff9a48:ctx.q.out?0xf2b35d:0x59d39a;frame.active=true;return frame;}
  if(kind==='network'){frame.active=(d.index||0)<(net?.ports||0);frame.color=frame.active?(net.activity>0&&p>.5?d.base:0x3c876e):0x283c43;return frame;}
  if(kind==='backup'){frame.active=ctx.backup;frame.color=ctx.backup&&p>.48?d.base:0x315165;return frame;}
  if(kind==='firewall'){frame.active=true;frame.color=ctx.q.secUntil>ctx.hour?0xd97d52:p>.55?d.base:0x356172;return frame;}
  if(kind==='lab'){frame.active=busy;frame.color=busy?p>.5?0x7ce9bc:0x3a996b:0x28433a;return frame;}
  frame.color=d.base||0x59d39a;return frame;
}
const markerMaterial=()=>new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,side:THREE.DoubleSide});
export function createEquipmentBatch(records,root,R,state=new Map()){
  const ledSize=new THREE.Vector3(.018,.018,1),transforms=new THREE.Matrix4(),local=new THREE.Matrix4(),obj=new THREE.Object3D(),colour=new THREE.Color(),cameraRecords=records.filter(r=>r.d.kind==='camera'),ringRecords=records.filter(r=>['water','experiment'].includes(r.d.kind)),lights=records.filter(r=>!['camera','water','experiment'].includes(r.d.kind)),batches=[];
  function batch(geometry,material,list){
    if(!list.length){geometry.dispose();if(material?.userData.solto)material.dispose();return null;}
    const mesh=new THREE.InstancedMesh(geometry,material,list.length);mesh.frustumCulled=false;mesh.raycast=()=>{};root.add(mesh);batches.push(mesh);return mesh;
  }
  const cameraMesh=cameraRecords.length?(()=>{const k=new Lote();cameraHead(k);return batch(k.geometria('op'),R.op,cameraRecords);})():null;
  const mk=(geometry,list)=>{if(!list.length)return null;const mat=markerMaterial();mat.userData.solto=1;return batch(geometry(),mat,list);};
  const markers=mk(()=>new THREE.PlaneGeometry(1,1),[...lights,...cameraRecords]);
  const rings=mk(()=>new THREE.RingGeometry(.89,1,28),ringRecords);
  const apply=(mesh,i,r,f,offset=null)=>{
    obj.position.set(f.x,f.y,f.z);obj.rotation.set(f.rx,f.ry,f.rz,'YXZ');obj.scale.set(f.visible?f.sx:0,f.visible?f.sy:0,f.visible?f.sz:0);obj.updateMatrix();transforms.multiplyMatrices(r.matrix,obj.matrix);
    if(offset)transforms.multiply(local.makeTranslation(...offset));
    mesh.setMatrixAt(i,transforms);
  };
  function update(ctx,dt){
    for(const [i,r] of cameraRecords.entries()){
      const f=equipmentPose(r,ctx,state,dt);apply(cameraMesh,i,r,f);
      if(markers){obj.position.set(f.x,f.y,f.z);obj.rotation.set(f.rx,f.ry,0,'YXZ');obj.scale.setScalar(1);obj.updateMatrix();transforms.multiplyMatrices(r.matrix,obj.matrix).multiply(local.makeTranslation(.065,.06,.153)).scale(ledSize);markers.setMatrixAt(lights.length+i,transforms);markers.setColorAt(lights.length+i,colour.set(f.color));}
    }
    for(const [i,r] of lights.entries()){const f=equipmentPose(r,ctx,state,dt);apply(markers,i,r,f);markers.setColorAt(i,colour.set(f.color));}
    for(const [i,r] of ringRecords.entries()){const f=equipmentPose(r,ctx,state,dt);apply(rings,i,r,f);rings.setColorAt(i,colour.set(f.color));}
    for(const b of batches){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true;}
  }
  return {update,batches,records};
}
