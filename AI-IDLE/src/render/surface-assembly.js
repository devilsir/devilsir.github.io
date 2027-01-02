import {CAMADA,ESCALA} from './texturas.js';

export function rectangularShell(k,rect,depth,material,holes=[],z=0){
 const [x0,y0,x1,y1]=rect,t=depth/2;
 const xs=[...new Set([x0,x1,...holes.flatMap(q=>[Math.max(x0,q[0]),Math.min(x1,q[2])])].filter(x=>x>=x0&&x<=x1))].sort((a,b)=>a-b);
 const ys=[...new Set([y0,y1,...holes.flatMap(q=>[Math.max(y0,q[1]),Math.min(y1,q[3])])].filter(y=>y>=y0&&y<=y1))].sort((a,b)=>a-b);
 const valid=(i,j)=>i>=0&&j>=0&&i<xs.length-1&&j<ys.length-1&&xs[i+1]-xs[i]>1e-7&&ys[j+1]-ys[j]>1e-7&&!holes.some(q=>(xs[i]+xs[i+1])/2>q[0]&&(xs[i]+xs[i+1])/2<q[2]&&(ys[j]+ys[j+1])/2>q[1]&&(ys[j]+ys[j+1])/2<q[3]);
 const B=k.buf[material.q||'op'],es=ESCALA[CAMADA[material.l||'liso']];
 k._pre(0,0,z,{});
 const face=(p,n,ax,ay)=>{
  const i=p.map(q=>k._v(B,material,...q,...n,q[ax]/es,q[ay]/es));B.i.push(i[0],i[1],i[2],i[0],i[2],i[3]);
 };
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){
  if(!valid(i,j))continue;const a=xs[i],b=xs[i+1],c=ys[j],d=ys[j+1];
  face([[a,c,t],[b,c,t],[b,d,t],[a,d,t]],[0,0,1],0,1);
  face([[b,c,-t],[a,c,-t],[a,d,-t],[b,d,-t]],[0,0,-1],0,1);
  if(!valid(i-1,j))face([[a,c,-t],[a,c,t],[a,d,t],[a,d,-t]],[-1,0,0],2,1);
  if(!valid(i+1,j))face([[b,c,t],[b,c,-t],[b,d,-t],[b,d,t]],[1,0,0],2,1);
  if(!valid(i,j-1))face([[a,c,-t],[b,c,-t],[b,c,t],[a,c,t]],[0,-1,0],0,2);
  if(!valid(i,j+1))face([[a,d,t],[b,d,t],[b,d,-t],[a,d,-t]],[0,1,0],0,2);
 }
 return k;
}

export function framedOpening(k,x,y,width,height,z,material,{depth=.075,frame=.045,mullions=1,glass=null}={}){
 const left=x-width/2,right=x+width/2,bottom=y,top=y+height,holeW=(width-frame*(mullions+2))/(mullions+1),holes=[];
 for(let i=0;i<=mullions;i++){
  const a=left+frame+i*(holeW+frame),b=a+holeW;holes.push([a,bottom+frame,b,top-frame]);
 }
 rectangularShell(k,[left,bottom,right,top],depth,material,holes,z);
 if(glass)for(const [a,c,b,d] of holes)k.caixa(b-a-.005,d-c-.005,.014,glass,(a+b)/2,c+.0025,z,{b:0});
 return holes;
}

// Contiguous cover, sides and spine: page block inset and actual seam instead of stacked coplanar panels.
export function bookBinding(k,e,h,depth,paper,cover,spine){
 const board=Math.min(.004,e*.12),back=.012;
 k.caixa(e-2*board-.001,h-.010,depth-back-.012,paper,0,-h/2+.005,-.003,{b:0});
 for(const q of [-1,1])k.caixa(board,h,depth-back,cover,q*(e-board)/2,-h/2,-back/2,{b:0});
 k.caixa(e,h,back,spine,0,-h/2,depth/2-back/2,{b:0});
}

export function planarTube(k,points,r,material,seg=8){
 const B=k.buf[material.q||'op'],es=ESCALA[CAMADA[material.l||'liso']],ids=[];let u=0;
 k._pre(0,0,0,{});
 for(let j=0;j<points.length;j++){
  const p=points[j],prev=points[Math.max(0,j-1)],next=points[Math.min(points.length-1,j+1)];
  if(j)u+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);
  const a=Math.atan2(next[1]-prev[1],next[0]-prev[0]),normal=[-Math.sin(a),Math.cos(a)],row=[];
  for(let i=0;i<=seg;i++){const t=i/seg*Math.PI*2,nx=normal[0]*Math.cos(t),ny=normal[1]*Math.cos(t),nz=Math.sin(t);row.push(k._v(B,material,p[0]+nx*r,p[1]+ny*r,p[2]+nz*r,nx,ny,nz,u/es,t*r/es));}ids.push(row);
 }
 for(let j=0;j<ids.length-1;j++)for(let i=0;i<seg;i++){const a=ids[j][i],b=ids[j][i+1],c=ids[j+1][i+1],d=ids[j+1][i];B.i.push(a,b,c,a,c,d);}
 return k;
}
