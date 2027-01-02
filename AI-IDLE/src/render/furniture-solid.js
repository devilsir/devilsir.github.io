import * as THREE from 'three';
import {CAMADA,ESCALA} from './texturas.js';

const vec=p=>new THREE.Vector3(...p);
function ring(w,d,r,dx,dz,steps=3){
 r=Math.max(.001,Math.min(r,Math.min(w,d)*.495));const p=[];
 for(let c=0;c<4;c++){
  const a=c*Math.PI/2,xc=Math.sign(Math.cos(a+.2))*(w/2-r),zc=Math.sign(Math.sin(a+.2))*(d/2-r);
  for(let j=0;j<=steps;j++){const t=a+j*Math.PI/(2*steps);p.push([dx+xc+Math.cos(t)*r,dz+zc+Math.sin(t)*r]);}
 }
 return p;
}
export function sculptedSolid(k,profiles,m,x=0,y=0,z=0,o={}){
 const rings=profiles.map(([Y,w,d,r,dx=0,dz=0])=>ring(w,d,r,dx,dz,o.steps||3).map(([X,Z])=>[X,Y,Z])),n=rings[0].length,B=k.buf[m.q||'op'],es=ESCALA[CAMADA[m.l||'liso']],ids=[];
 k._pre(x,y,z,o);
 for(let a=0;a<rings.length;a++){
  const p=rings[a];let u=0,row=[];
  for(let j=0;j<=n;j++){
   const i=j%n,pr=p[(i+n-1)%n],nx=p[(i+1)%n];if(j)u+=vec(p[i]).distanceTo(vec(p[(i+n-1)%n]));
   const tangent=vec(nx).sub(vec(pr)),vertical=vec(rings[Math.min(a+1,rings.length-1)][i]).sub(vec(rings[Math.max(a-1,0)][i])),normal=vertical.cross(tangent).normalize();if(normal.lengthSq()<.1)normal.set(p[i][0],0,p[i][2]).normalize();
   row.push(k._v(B,m,...p[i],...normal.toArray(),(m.gira?p[i][1]:u)/es,(m.gira?u:p[i][1])/es));
  }
  ids.push(row);
 }
 for(let a=0;a<rings.length-1;a++)for(let j=0;j<n;j++)B.i.push(ids[a][j],ids[a+1][j],ids[a+1][j+1],ids[a][j],ids[a+1][j+1],ids[a][j+1]);
 for(const [idx,sign] of [[0,-1],[rings.length-1,1]]){
  const p=rings[idx],q=p.reduce((a,v)=>a.map((x,i)=>x+v[i]/n),[0,0,0]),center=k._v(B,m,...q,0,sign,0,(m.gira?q[2]:q[0])/es,(m.gira?q[0]:q[2])/es);
  const r=p.map(v=>k._v(B,m,...v,0,sign,0,(m.gira?v[2]:v[0])/es,(m.gira?v[0]:v[2])/es));
  for(let i=0;i<n;i++)sign>0?B.i.push(center,r[(i+1)%n],r[i]):B.i.push(center,r[i],r[(i+1)%n]);
 }
 return k;
}
export function moldedSlab(k,w,h,d,m,x=0,y=0,z=0,o={}){
 const r=o.radius??Math.min(w,d)*.18,b=Math.min(h*.30,.024,Math.min(w,d)*.12);
 return sculptedSolid(k,[[0,w-2*b,d-2*b,Math.max(.003,r-b)],[b,w,d,r],[h-b,w,d,r],[h,w-2*b,d-2*b,Math.max(.003,r-b)]],m,x,y,z,{...o,steps:o.steps||2});
}
export function upholsteredCushion(k,w,h,d,m,x,y,z,o={}){
 const r=Math.min(w,d)*.22;
 return sculptedSolid(k,[[0,w*.88,d*.88,r*.8],[h*.23,w,d,r],[h*.74,w*.99,d*.99,r],[h,w*.81,d*.82,r*.82]],m,x,y,z,{...o,steps:2});
}
