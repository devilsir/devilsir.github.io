import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return {url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const T=await import('three'),{Lote}=await import('../src/render/lote.js'),{footballGoal}=await import('../src/render/predios.js'),{VEHICLE_SEATS}=await import('../src/render/vehicle-passengers.js'),{TRAFFIC_SCALE,carModel,busModel,truckModel}=await import('../src/render/vehicle-models.js'),{streetLayout}=await import('../src/render/street-layout.js'),{cityAccess}=await import('../src/render/street-plaza.js');
const k=new Lote();footballGoal(k);
assert.ok(k.min.x<-1.13&&k.max.x>1.13&&k.max.y>1.51&&k.min.z<-.82);
const geo=k.geometria('op'),m=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide})),hit=(p,d)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d)).intersectObject(m)[0]?.point;
assert.ok(Math.abs(hit([0,.62,2],[0,0,-1])?.z??-.62)>.25);
assert.ok(Math.abs(hit([1.1,.6,2],[0,0,-1]).z)<.047);
assert.ok(Math.abs(hit([0,1.48,2],[0,0,-1]).z)<.047);
for(const b of Object.values(k.buf))for(let i=0;i<b.i.length;i+=3){const p=b.i.slice(i,i+3).map(j=>new T.Vector3(...b.p.slice(j*3,j*3+3)));assert.ok(p[1].sub(p[0]).cross(p[2].sub(p[0])).length()>1e-10);}
for(const [type,seats] of Object.entries(VEHICLE_SEATS)){
 const model=new Lote();if(type==='bus')busModel(model);else if(type==='truck')truckModel(model,0x225588);else carModel(model,0x225588,type==='van');
 assert.ok(seats.every(x=>x.scale*TRAFFIC_SCALE>=.80&&x.scale*TRAFFIC_SCALE<=1));
 assert.ok((model.max.z-model.min.z)*TRAFFIC_SCALE<2.2,type+' fits road lane');
}
const l=streetLayout(18,12,{z:11.6,larg:4.4},'br'),p=cityAccess(18,12,0,l,{});
assert.equal(l.busX,l.stop-.63*TRAFFIC_SCALE);assert.ok(p.parking.w>=4.0);
console.log('Three-dimensional goal, free mouth, nondegenerate net and metal frame; four vehicle types fit lane and adult scale; bus stop and parking aligned.');
