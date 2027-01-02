import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{streetShop,streetBus}=await import('../src/render/street-models.js'),{carro}=await import('../src/render/cenario.js'),{caminhao}=await import('../src/render/paisagem.js'),{VEHICLE_AXLES,vehicleWheels,rotateVehicleWheels,truckRollup,setTruckDoor,busDoors,setBusDoor,surface}=await import('../src/render/vehicle-models.js'),{VEHICLE_SURFACES}=await import('../src/render/vehicle-materials.js'),{CAMADA,criarTexturas}=await import('../src/render/texturas.js'),{streetLayout,shopRoute,shopRouteClear,vehicleStep}=await import('../src/render/street-layout.js'),{deliveryFrame}=await import('../src/render/delivery-sequence.js');
const mat=new T.MeshBasicMaterial({side:T.DoubleSide}),glass=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true}),R={op:mat,vd:glass,fo:mat,tl:mat,ext:mat,extFolha:mat,folha:mat,copa:mat,piso:mat,arch:mat};
const maps=criarTexturas(128,2),size=128*128*4;
for(const [name,def] of Object.entries(VEHICLE_SURFACES)){const a=maps.alb.image.data.slice(CAMADA[name]*size,(CAMADA[name]+1)*size),n=maps.nor.image.data.slice(CAMADA[name]*size,(CAMADA[name]+1)*size),aa=new Set(),nn=new Set();for(let i=0;i<size;i+=4){aa.add(a[i]);nn.add(n[i]*256+n[i+1]);assert.ok((n[i]/127.5-1)**2+(n[i+1]/127.5-1)**2<1.015);assert.equal(n[i+2],0);}assert.ok(aa.size>5&&nn.size>8);const x=[],y=[];def.g(.07,.34,x);def.g(1.07,1.34,y);assert.ok(x.every((v,i)=>Math.abs(v-y[i])<1e-9));}
const build=(id,dynamic=false,style={})=>{const k=new Lote(),g=new T.Group();if(id==='car'||id==='van')carro(k,0,0,0,0x567d99,id==='van',{dynamic});else if(id==='truck')caminhao(k,0x396e84,{dynamic});else if(id==='bus')streetBus(k,{dynamic});else streetShop(k,id,style);k.malhas(R,g,0,2);return {k,g};};
const ray=(g,start,dir,opaque=true)=>{g.updateMatrixWorld(true);const meshes=[];g.traverse(m=>{if(m.isMesh&&(!opaque||m.material!==glass)){m.raycast=T.Mesh.prototype.raycast;meshes.push(m);}});return new T.Raycaster(new T.Vector3(...start),new T.Vector3(...dir)).intersectObjects(meshes,false)[0]?.point;};
const valid=k=>{let faces=0;for(const b of Object.values(k.buf)){assert.ok(b.p.every(Number.isFinite)&&b.u.every(Number.isFinite)&&b.n.every(Number.isFinite));for(let i=0;i<b.n.length;i+=3)assert.ok(Math.abs(Math.hypot(...b.n.slice(i,i+3))-1)<.002);assert.ok(b.i.every(i=>Number.isInteger(i)&&i>=0&&i<b.p.length/3));faces+=b.i.length/3;}return faces;};
const stats={};
for(const id of ['car','van','bus','truck']){
 const {k,g}=build(id),dynamic=build(id,true),a=VEHICLE_AXLES[id];stats[id]=valid(k);assert.ok(stats[id]<14500,id+' geometry budget');
 const wheels=vehicleWheels(R,dynamic.g,id);assert.equal(wheels.groups.length,a.ax.length*2);const before=wheels.groups.map(m=>m.rotation.z);
 rotateVehicleWheels(wheels,0);assert.deepEqual(wheels.groups.map(m=>m.rotation.z),before);rotateVehicleWheels(wheels,.3);assert.ok(wheels.groups.every(o=>Math.abs(o.rotation.z+.3/a.r)<1e-9));
 const b=new T.Box3().setFromObject(dynamic.g);assert.ok(b.min.x>=k.min.x-.04&&b.max.x<=k.max.x+.04&&b.min.z>=k.min.z-.025&&b.max.z<=k.max.z+.025);
 // Real wheel arch openings, no black solid block through outer wheel volume.
 if(id!=='truck')for(const x of a.ax){
  const hit=ray(build(id,true).g,[x,a.y+a.center+a.r*.68,.75],[0,0,-1]);assert.ok(!hit||hit.z<.33,id+' wheel arch blocks tire volume at '+hit?.z);
 }
 // Cabin side has transparent surface, roof and real seats, not a black block.
 assert.ok(k.buf.vd.i.length>80,id+' actual glass surfaces');
}
const bus=build('bus',true).g;
for(const y of [.58,.92]){const h=ray(bus,[.63,y,-.75],[0,0,1]);assert.ok(!h||h.z>-.30,'bus doorway obstruction '+h?.z);}
const bd=busDoors(R,bus);const closed=bd.map(d=>d.g.position.x);setBusDoor(bd,1);assert.ok(bd.every((d,i)=>Math.abs(d.g.position.x-closed[i])>.27));setBusDoor(bd,0);assert.deepEqual(bd.map(d=>d.g.position.x),closed);
const truck=build('truck',true).g,door=truckRollup(R,truck);
setTruckDoor(door,0);let h=ray(truck,[-2.0,.75,0],[1,0,0]);assert.ok(h.x<-1.66,'closed rear shutter');
setTruckDoor(door,1);h=ray(truck,[-2.0,.75,0],[1,0,0]);assert.ok(!h||h.x>-1.55,'open cargo hatch obstructed');
for(let j=0;j<=10;j++){setTruckDoor(door,j/10);truck.updateMatrixWorld(true);for(const s of door.slats){const b=new T.Box3().setFromObject(s);assert.ok(b.min.x>=-1.745&&b.max.x<-.56&&b.min.y>=.34&&b.max.y<1.41,'shutter stays inside cargo shell');}}
let routes=0;
for(const reg of ['br','us','no','eu','in','gc','sg','cn','ke'])for(const w of [8,18,36,70]){
 const l=streetLayout(w,12,{z:11.6,larg:4.4},reg);
 for(const shop of l.shop){
  const full=build(shop.type,false,shop),cut=build(shop.type,false,{...shop,cutaway:true});stats[shop.type]=valid(full.k);assert.ok(stats[shop.type]<14500);
  for(const x of [-1.1,-.55,.43,1.1])for(const z of [-.72,-.30,.33,.72]){const hit=ray(full.g,[x,2.6,z],[0,-1,0]);assert.ok(hit?.y>2.035,reg+' '+shop.type+' incomplete roof at '+x+','+z);}
  assert.ok(ray(cut.g,[.43,2.6,.33],[0,-1,0]).y<1.8,'intentional cutaway only');
  assert.ok(full.k.buf.vd.i.length&&full.k.min.x>=-1.5&&full.k.max.x<=1.5);
  for(const lane of [0,1]){const r=shopRoute(l,shop,lane);for(const p of [r.approach,r.enter,r.leave,r.return])assert.ok(shopRouteClear(l,shop,p));routes++;}
  if(shop.type==='market'){const hit=ray(full.g,[.78,.60,-1.55],[0,0,1]);assert.ok(!hit||hit.z>-.80,'real doorway path');const ground=ray(cut.g,[.78,.30,-.50],[0,-1,0]);assert.ok(ground&&Math.abs(ground.y-.036)<.004,'walk surface unchanged');}
 }
}
const l=streetLayout(20,12,{z:11.6,larg:4.4},'br'),c={x:l.cross-8,dir:1,half:.98,vel:5,v:5},other={x:l.cross-2.8,dir:1,half:1.79,vel:0,v:0};
for(let i=0;i<40;i++)vehicleStep(c,[c,other],l,{color:'red'},.05);assert.ok(c.x+.98+.48<=other.x-1.79+.001);
const f=deliveryFrame(5,0,5,10);assert.equal(f.phase,'unload');assert.equal(deliveryFrame(9,0,5,10).phase,'leave');
console.log(routes+' actual regional shop routes; opaque roof rays, open storefront and cargo, cabin windows, real arches, unit normals, clearance and rolling wheels; triangles '+JSON.stringify(stats));
