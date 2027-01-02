import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return{url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{carro}=await import('../src/render/cenario.js'),{carModel,truckModel,busModel,vehicleSeat,CABIN_LAYOUT,TRAFFIC_SCALE}=await import('../src/render/vehicle-models.js'),{pessoa}=await import('../src/render/pessoas.js'),{createVehicleCrew,VEHICLE_SEATS,STEERING,tickVehicleCrew}=await import('../src/render/vehicle-passengers.js'),{gripWorld}=await import('../src/render/hand-contact.js');
const V=(...v)=>new T.Vector3(...v),mat=new T.MeshBasicMaterial({side:T.DoubleSide}),R={op:mat,vd:new T.MeshBasicMaterial({side:T.DoubleSide}),fo:mat,tl:mat,ext:mat,extFolha:mat,folha:mat,copa:mat};
let poses=0,feet=0,minHead=Infinity,maxSoleGap=0,minGap=Infinity;
for(const [kind,cfg] of Object.entries(CABIN_LAYOUT)){
 const k=new Lote();
 if(kind==='bus')busModel(k,{dynamic:true});else if(kind==='truck')truckModel(k,0x4389ac,{dynamic:true});else carro(k,0,0,0,0x4389ac,kind==='van',{dynamic:true});
 const geo=k.geometria('op'),vehicle=new T.Mesh(geo,mat);
 const ray=(start,dir)=>new T.Raycaster(start,dir).intersectObject(vehicle)[0]?.point;
 for(const [idx,s] of VEHICLE_SEATS[kind].entries()){
  const floor=cfg.floor+cfg.offset;
  const legroom=s.x+.122;
  const clear=ray(V(legroom,s.y+.01,s.z),V(0,-1,0));
  assert.ok(clear&&clear.y< s.y-.053,kind+' genuine legroom, no body deck '+clear?.y+' seat '+s.y);
 }
 for(let id=0;id<12;id++){
  const root=new T.Group();const crew=createVehicleCrew((i,x,z,e)=>({g:pessoa(R,0x567b9d,[i%6,i%6,i%5],'',{v:i%12}),...e}),root,kind,id,VEHICLE_SEATS[kind].length);
  root.updateMatrixWorld(true);
  for(const turn of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
   root.rotation.y=turn;tickVehicleCrew(crew,turn,.08);root.updateMatrixWorld(true);
   for(const p of crew.list){
    const m=p.g.userData.malha;m.skeleton.update();const pos=m.geometry.attributes.position,si=m.geometry.attributes.skinIndex;
    const shoe=[[],[]],head=[];
    for(let i=0;i<pos.count;i++){
     const bone=si.getX(i);
     if((bone===8||bone===10)&&pos.getY(i)<.010||bone===2&&pos.getY(i)>1.32){
      const q=root.worldToLocal(m.getVertexPosition(i,V()).applyMatrix4(m.matrixWorld));
      if(bone===8||bone===10)shoe[bone===8?0:1].push(q);else head.push(q);
     }
    }
    for(const foot of shoe){
     const q=foot.reduce((a,b)=>a.y<b.y?a:b);
     const hit=ray(q.clone().add(V(0,.018,0)),V(0,-1,0));
     assert.ok(hit,kind+' missing floor beneath shoe');
     let gap=q.y-hit.y;maxSoleGap=Math.max(maxSoleGap,Math.abs(gap));
     minGap=Math.min(minGap,gap);assert.ok(gap>=-.00005&&gap<.018,kind+' sole penetrates or floats: '+gap+' floor '+hit.y);
     feet++;
    }
    const q=head.reduce((a,b)=>a.y>b.y?a:b);const hit=ray(q.clone().add(V(0,-.008,0)),V(0,1,0));
    assert.ok(hit&&hit.y>q.y+.002,kind+' roof penetration '+q.y+' '+hit?.y);minHead=Math.min(minHead,hit.y-q.y);
    if(p.seat.driver){const [x,y,z,r]=STEERING[kind];for(const side of [-1,1]){
      const grip=root.worldToLocal(gripWorld(p.g,side));assert.ok(grip.distanceTo(V(x,y,z-side*r))<.005,kind+' driver steering grip');
    }}
    poses++;
   }
  }
 }
}
console.log(poses+' seated poses across 48 appearances × four rotations; '+feet+' soles on actual floor mesh; max sole gap '+maxSoleGap.toFixed(4)+' m, minimum sole clearance '+minGap.toFixed(4)+' m, minimum roof clearance '+minHead.toFixed(4)+' m, open footwells and steering contact.');
