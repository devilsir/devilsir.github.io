export function streetLayout(w,h,street){
 const {z,larg}=street,far=z+larg,cross=-w*.1+1.17,stop=w*.31,first=Math.max(4,w*.24)+1.8;
 return {z,larg,far,cross,stop,shop:[{x:first,z:far+3.1,type:'ice',name:'SORVETES'},{x:first+4.5,z:far+3.1,type:'market',name:'MINIMERCADO'}],busX:stop-.63,busZ:z+larg/2-.52,dogX1:Math.min(cross-11,-w*.15-10),dogX2:Math.min(cross-3,-w*.15-4),serviceZ:z+.58,walkZ:far+1.71,lim:w/2+44};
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
