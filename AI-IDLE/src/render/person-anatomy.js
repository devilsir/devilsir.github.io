import * as THREE from 'three';
const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
const FACE=[{y:1.325,z:0,a:.132*.92,b:.132*1.06,c:.132*.97},{y:1.245,z:.036,a:.075*1.02,b:.075*.66,c:.075*.92}];
export function faceSurface(x,y){
 return Math.max(...FACE.map(f=>{const p=1-(x/f.a)**2-((y-f.y)/f.b)**2;return p>=0?f.z+f.c*Math.sqrt(p):-Infinity;}));
}
function patch(k,material,map,closed,segments=10,rows=3){
 const a=[],b=[],ix=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=segments;i++){
  const u=i/segments*2-1,v=j/rows;const p=map(u,v),q=closed?closed(u,v):p;a.push(...p);b.push(...q);
 }
 for(let j=0;j<rows;j++)for(let i=0;i<segments;i++){
  const n=j*(segments+1)+i;ix.push(n,n+1,n+segments+2,n,n+segments+2,n+segments+1);
 }
 const center=map(0,0),end=map(0,1);if(end[1]<center[1])for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();
 const start=k.buf.op.p.length/3;k.geo(g,material);
 return {start,delta:b.map((v,i)=>v-a[i])};
}
export function eyePatch(k,skin,hair,iris,x,y=1.336){
 const z0=faceSurface(x,y)-.002,rx=.023,ry=.012,rz=.013;
 k.esf(1,{c:0xf1eee6,r:.24},x,y,z0,{sx:rx,sy:ry,sz:rz,seg:12,pil:7});
 k.esf(1,iris,x,y,z0+rz*.82,{sx:.0080,sy:.0094,sz:.0038,seg:8,pil:5});
 k.esf(1,{c:0x13171a,r:.11},x,y,z0+rz*.99,{sx:.0039,sy:.0053,sz:.0016,seg:6,pil:4});
 k.esf(.0018,{c:0xffffff,e:.9},x+.002,y+.003,z0+rz*1.04,{seg:5,pil:3});
 const lid=(upper,amount)=>(u,v)=>{
  const curve=Math.sqrt(Math.max(0,1-u*u)),lim=upper?(.79-.84*amount):(-.79+.74*amount),start=upper?1:-1;
  const nx=u*rx,ny=(start+(lim-start)*v)*ry*curve;
  const ez=z0+rz*Math.sqrt(Math.max(0,1-u*u-(ny/ry)**2));
  const xx=x+nx,yy=y+ny;
  return [xx,yy,Math.max(faceSurface(xx,yy)+.0008,ez+.0025)];
 };
 const lMat={...skin,k:.94};
 const upper=patch(k,lMat,lid(true,0),lid(true,1)),lower=patch(k,lMat,lid(false,0),lid(false,1));
 const brow=[];for(let i=0;i<5;i++){const u=i/4*2-1,xx=x+u*.022,yy=y+.026+.006*(1-u*u),zz=faceSurface(xx,yy)+.002;brow.push([xx,yy,zz]);}
 k.tubo(brow,.0035,hair,{n:4,seg:4});
 return [upper,lower];
}
export function mouthPatch(k,skin,look){
 const cx=0,cy=1.254,w=.033;
 const lipColor=new THREE.Color(skin.c).lerp(new THREE.Color(0xa44e49),.40).getHex();
 const lip={c:lipColor,r:.6},cavity={c:0x4a272d,r:.65},inner=(open)=>(u,v)=>{
  const curve=Math.sqrt(Math.max(0,1-u*u)),y=cy+.002*u*u+curve*(.0015+open*.009)*(v*2-1),x=cx+u*w;
  return [x,y,faceSurface(x,y)+.0018];
 };
 const lipMap=(upper,open)=>(u,v)=>{
  const curve=Math.sqrt(Math.max(0,1-u*u)),a=(upper?1:-1),base=.0015+open*.009,th=(upper?.0032:.0047);
  const y=cy+.002*u*u+a*curve*(base+th*v),x=u*w;
  return [x,y,faceSurface(x,y)+.0024+(Math.sin(v*Math.PI)*curve)*.0016];
 };
 const patches=[patch(k,cavity,inner(0),inner(1),10,2),patch(k,lip,lipMap(true,0),lipMap(true,1),10,2),patch(k,lip,lipMap(false,0),lipMap(false,1),10,2)];
 return patches;
}
export function handMesh(k,skin,side){
 const x=side*.186,start=k.buf.op.p.length/3;
 k.loft([[.644,.019,.017],[.658,.024,.019],[.681,.023,.022],[.694,.022,.023]],skin,x,0,.003,8);
 const lengths=[.033,.038,.035,.028];
 for(let i=0;i<4;i++){
  const dx=(i-1.5)*.0108,xx=x+dx,y=.65,L=lengths[side>0?i:3-i],r=.0060;
  k.tubo([[xx,y,.005],[xx,y-L*.48,.009],[xx+side*.001,y-L*.93,.014]],r,skin,{n:4,seg:5,pil:3});
  k.esf(r,skin,xx+side*.001,y-L*.93,.014,{sx:.95,sy:1.1,sz:.93,seg:5,pil:3});
 }
 k.tubo([[x-side*.019,.675,.010],[x-side*.027,.658,.022],[x-side*.025,.645,.027]],.0084,skin,{n:4,seg:5});
 k.esf(.008,skin,x-side*.025,.645,.027,{seg:6,pil:4});
 const end=k.buf.op.p.length/3,delta=[];
 for(let i=start;i<end;i++){const y=k.buf.op.p[i*3+1],u=smooth(.602,.65,y),bend=1-u;delta.push(0,.010*bend,.019*bend);}
 return {start,delta};
}
export function applyJointWeights(g){
 const p=g.attributes.position,idx=g.attributes.skinIndex,w=g.attributes.skinWeight;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),b=idx.getX(i);let pair=null;
  if([3,4,5,6].includes(b)){
   const left=b===3||b===4,upper=left?3:5,lower=left?4:6;
   if(y>.815&&y<.905){const u=smooth(.815,.905,y);pair=[upper,lower,u];}
   else if(b===upper&&y>1.048&&Math.abs(x)<.205){pair=[1,upper,1-smooth(.125,.208,Math.abs(x))];}
  }else if([7,8,9,10].includes(b)){
   const left=b===7||b===8,upper=left?7:9,lower=left?8:10;
   if(y>.326&&y<.438)pair=[upper,lower,smooth(.326,.438,y)];
   else if(b===upper&&y>.655)pair=[0,upper,smooth(.655,.742,y)*.85];
  }else if(b===1&&y<.805)pair=[0,1,1-smooth(.735,.805,y)];
  else if(b===1&&y>1.145&&Math.abs(x)<.055&&Math.abs(z)<.055)pair=[1,2,1-smooth(1.15,1.218,y)];
  if(pair){
   const [a,c,u]=pair;
   idx.setXYZW(i,a,c,0,0);w.setXYZW(i,u,1-u,0,0);
  }
 }
 idx.needsUpdate=w.needsUpdate=true;
}
export function morphDeltas(count,patches){
 const a=new Float32Array(count*3);
 for(const q of patches)a.set(q.delta,q.start*3);
 return new THREE.BufferAttribute(a,3);
}
export function blinkEnvelope(t,offset){
 const x=((t+offset)%4.7+4.7)%4.7;
 const bounce=c=>Math.max(0,1-Math.abs(x-c)/.105);
 return Math.max(smooth(0,1,bounce(4.18)),offset%2<1?smooth(0,1,bounce(4.46)):0);
}
