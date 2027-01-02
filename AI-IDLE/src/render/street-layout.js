import {TRAFFIC_SCALE} from './vehicle-models.js';
const REGION_STREET={
 br:{names:['SORVETES','MINIMERCADO'],colors:[0xc46d82,0x33836f],trim:0xd9a447,roof:'awning'},
 us:{names:['ICE CREAM','MARKET'],colors:[0x447ca7,0x9a504a],trim:0xead4b5,roof:'flat'},
 no:{names:['ISKREM','MARKED'],colors:[0x866c91,0xad5c51],trim:0xe6edf6,roof:'gable'},
 eu:{names:['GELATO','MERCADO'],colors:[0x846c9d,0x56806c],trim:0xe4d3b8,roof:'gable'},
 in:{names:['KULFI','MARKET'],colors:[0xe28a42,0x398a82],trim:0xe8c56d,roof:'awning'},
 gc:{names:['ICE CREAM','MARKET'],colors:[0x398b9b,0xb68b54],trim:0xe9d5a8,roof:'flat'},
 sg:{names:['ICE CREAM','MARKET'],colors:[0xd77989,0x46a398],trim:0xf3dbb5,roof:'awning'},
 cn:{names:['BING QI LIN','BIAN LI DIAN'],colors:[0xb85654,0x477d9b],trim:0xe7c271,roof:'gable'},
 ke:{names:['ICE CREAM','DUKA'],colors:[0xe28751,0x458c76],trim:0xe8c77d,roof:'flat'}
};
export const streetStyle=region=>REGION_STREET[region]||REGION_STREET.br;
export function streetLayout(w,h,street,region='br'){
 const {z,larg}=street,far=z+larg,cross=-w*.1+1.17,stop=w*.31,first=Math.max(4,w*.24)+1.8,style=streetStyle(region);
 const shop=[{x:first,z:far+4.05,type:'ice'},{x:first+4.5,z:far+4.05,type:'market'}].map((s,i)=>({...s,index:i,name:style.names[i],color:style.colors[i],roof:style.roof,trim:style.trim,entry:s.type==='ice'?0:.78}));
 const district={x0:Math.min(cross-2,first-5),x1:shop[1].x+4.4,z0:far+.07,z1:far+6.1,plaza0:far+2.2,walk:far+1.55};
 const l={z,larg,far,cross,stop,shop,district,style,busX:stop-.63*TRAFFIC_SCALE,busZ:z+larg/4,dogX1:Math.min(cross-11,-w*.15-10),dogX2:Math.min(cross-3,-w*.15-4),serviceZ:z+1.05,walkZ:far+1.71,lim:w/2+44};
 for(const s of shop){
  s.apron=[s.x-1.65,far+2.2,s.x+1.65,s.z+1.32];
  s.queue=[s.x+s.entry,far+2.35];
  s.counter=s.type==='ice'?[s.x,s.z-1.32]:[s.x-.38,s.z-.50];
  s.seller=s.type==='ice'?[s.x,s.z-.12]:[s.x-.45,s.z+.28];
  s.entryRoute=s.type==='ice'?[s.counter]:[[s.x+.78,s.z-1.00],[s.x+.78,s.z-.50],s.counter];
  s.exitRoute=s.type==='ice'?[[s.x,s.z-1.65]]:[[s.x+.78,s.z-.50],[s.x+.78,s.z-1.00],[s.x+.78,far+2.35]];
  s.enjoy=[s.x+1.78,far+2.8];
 }
 return l;
}
export function districtReserved(l,x,z,pad=0){
 const d=l.district;
 return x>=d.x0-pad&&x<=d.x1+pad&&z>=d.z0-pad&&z<=d.z1+pad;
}
export function crossAccess(l,x,z,pad=0){return Math.abs(x-l.cross)<1.5+pad&&z>l.z-1.8-pad&&z<l.far+2.2+pad;}
export function shopRoute(l,shop,lane=0,origin=null){
 const d=l.district,walk=lane?l.far+.78:d.walk,queue=lane?[shop.queue[0]+.72,shop.queue[1]]:[...shop.queue];
 const start=origin||[lane?d.x1-.6-(1-shop.index)*1.0:Math.max(d.x0+.6,shop.x-3.2),walk];
 const entry=[queue[0],walk],enjoy=[shop.enjoy[0]+(lane?.48:0),shop.enjoy[1]];
 const approach=[start,[start[0],walk],entry,queue];
 return {origin:start,queue,approach,enter:lane?[shop.queue,...shop.entryRoute]:shop.entryRoute,
  leave:[...shop.exitRoute,[enjoy[0],farSafe(l,shop)],enjoy],return:[[enjoy[0],walk],[start[0],walk],start]};
}
const farSafe=(l,shop)=>Math.min(shop.z-1.55,l.far+2.35);
export function onStreetPaving(l,x,z){const d=l.district;return x>=-l.lim-1&&x<=l.lim+1&&z>=l.far+.055&&z<=l.far+2.22||x>=d.x0-.02&&x<=d.x1+.02&&z>=d.plaza0-.02&&z<=d.z1+.02;}
export function shopObstacles(shop){
 const {x,z}=shop;
 const box=(ax,az,bx,bz)=>[x+ax,z+az,x+bx,z+bz];
 const walls=[box(-1.39,-1.04,-1.24,1.05),box(1.24,-1.04,1.39,1.05),box(-1.34,.81,1.34,1.11)];
 if(shop.type==='ice')walls.push(box(-1.38,-1.07,1.38,-.58));
 else walls.push(box(-1.25,-1.05,.28,-.86),box(-1.25,-.15,.15,.12));
 return walls;
}
export function shopRouteClear(l,shop,route,r=.13){
 const obstacles=shopObstacles(shop);
 for(let i=0;i<route.length;i++){
  const a=route[Math.max(0,i-1)],b=route[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.08));
  for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;
   if(!onStreetPaving(l,x,z)||obstacles.some(q=>x>=q[0]-r&&x<=q[2]+r&&z>=q[1]-r&&z<=q[3]+r))return false;
  }
 }
 return true;
}
export const lightPhase=t=>{const phase=((t%31)+31)%31;return {color:phase<15?'green':phase<18?'yellow':'red',walk:phase>=20&&phase<=24,remaining:phase<18?0:31-phase};};
export function vehicleStep(c,traffic,layout,light,dt,weather=0){
 const dir=c.dir,half=c.half||.98;
 let available=Infinity;
 for(const o of traffic){
  if(o===c||o.fora||o.dir!==dir)continue;
  const delta=(o.x-c.x)*dir;
  if(delta>0)available=Math.min(available,Math.max(0,delta-half-(o.half||.98)-.48));
 }
 const stopLine=layout.cross-dir*(1.85+half);
 const redDist=(stopLine-c.x)*dir;
 if(light.color!=='green'&&redDist>=0)available=Math.min(available,redDist);
 if(c.stop!=null){const d=(c.stop-c.x)*dir;if(d>=0)available=Math.min(available,d);}
 const target=Math.min(c.vel*(1-.55*weather),Math.max(0,available)*1.65),v=c.v+(target-c.v)*Math.min(1,dt*2.8);
 const travel=Math.min(Math.max(0,v*dt),available);
 c.x+=dir*travel;c.v=dt>0?travel/dt:c.v;
 if(c.x*dir>layout.lim){c.x=-layout.lim*dir;return true;}
 return false;
}
export function clearCrosswalk(traffic,l){
 return !traffic.some(c=>!c.fora&&Math.abs(c.x-l.cross)<(c.half||.98)+1.7);
}
export function movePoint(p,target,speed,dt){
 const dx=target[0]-p[0],dz=target[1]-p[1],distance=Math.hypot(dx,dz),step=Math.min(distance,speed*dt);
 if(distance>1e-8){p[0]+=dx/distance*step;p[1]+=dz/distance*step;}
 return {arrived:distance<=speed*dt+.015,angle:Math.atan2(dx,dz),moving:step>.0001};
}
