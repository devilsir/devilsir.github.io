import * as THREE from 'three';
import {CAMADA,ESCALA} from './texturas.js';

export function hollowVessel(k,x,y,z,profile,m,{wall=.008,floor=.009,seg=20}={}){
  const [loR,loY]=profile[0], [hiR,hiY]=profile.at(-1);
  const inside=profile.slice().reverse().map(([r,h])=>[Math.max(.001,r-wall),Math.max(loY+floor,h)]).filter((p,i,a)=>!i||p[1]<a[i-1][1]-.000001);
  const rim=[hiR-wall*.46,hiY+.00015],points=[[0,loY],[loR,loY],...profile.slice(1),[hiR-wall*.18,hiY+.00012],rim,[hiR-wall*.80,hiY+.00008],[hiR-wall,hiY-.0005],...inside.slice(1),[0,loY+floor]];
  const geometry=new THREE.LatheGeometry(points.map(([r,h])=>new THREE.Vector2(r,h)),seg),uv=geometry.attributes.uv,es=ESCALA[CAMADA[m.l||'liso']],repeat=Math.max(1,Math.round(2*Math.PI*hiR/es)),distance=[0];
  for(let j=1;j<points.length;j++)distance.push(distance[j-1]+Math.hypot(points[j][0]-points[j-1][0],points[j][1]-points[j-1][1]));
  for(let i=0;i<=seg;i++)for(let j=0;j<points.length;j++)uv.setXY(i*points.length+j,i/seg*repeat*es,distance[j]);
  k.geo(geometry,m,x,y,z,{uv:1});
}
export function cabinetShell(k,w,h,e,m,x=0,y=0,z=0,{wall=.022,back=wall,bottom=true,top=true}={}){
  if(bottom)k.caixa(w,wall,e,m,x,y,z,{b:0});
  if(top)k.caixa(w,wall,e,m,x,y+h-wall,z,{b:0});
  const a=bottom?wall:0,b=h-a-(top?wall:0);
  for(const s of [-1,1])k.caixa(wall,b,e,m,x+s*(w-wall)/2,y+a,z,{b:0});
  k.caixa(w-2*wall,b,back,m,x,y+a,z-(e-back)/2,{b:0});
}
export function basin(k,x,y,z,w,e,depth,m,{wall=.012}={}){
  k.caixa(w,wall,e,m,x,y-depth,z,{b:0});
  for(const s of [-1,1]){
    k.caixa(wall,depth-wall,e,m,x+s*(w-wall)/2,y-depth+wall,z,{b:0});
    k.caixa(w-2*wall,depth-wall,wall,m,x,y-depth+wall,z+s*(e-wall)/2,{b:0});
  }
}
