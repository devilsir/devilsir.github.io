import * as THREE from 'three';
import {CAMADA,ESCALA} from './texturas.js';
const V=(...p)=>new THREE.Vector3(...p),TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),g=(x,m,s)=>Math.exp(-(((x-m)/s)**2)),mix=(a,b,t)=>a+(b-a)*t;
const FACES=[{y:1.325,z:0,a:.132*.92,b:.132*1.06,c:.132*.97},{y:1.245,z:.036,a:.075*1.02,b:.075*.66,c:.075*.92}];
const LO=FACES[0].y-FACES[0].b,HI=FACES[0].y+FACES[0].b;
const MOUTH_Y=1.254,BORDER=.039,ROW0=1.235,ROW1=1.273,CORE=12;
const ROWS=[LO,1.192,1.205,1.219,1.230,ROW0,1.244,1.254,1.263,ROW1,1.281,1.288,1.293,1.297,1.300,1.303,1.307,1.310,1.318,1.326,1.336,1.345,1.355,1.365,1.375,1.388,1.403,1.418,1.449,HI];
const SHAPES=[
 {name:'oval',jaw:-.025,cheek:0,depth:0},
 {name:'round',jaw:.065,cheek:.035,depth:-.001},
 {name:'square',jaw:.12,cheek:-.008,depth:.001},
 {name:'heart',jaw:-.105,cheek:.045,depth:.0005},
 {name:'long',jaw:-.07,cheek:-.035,depth:-.0015},
 {name:'soft-diamond',jaw:-.045,cheek:.065,depth:.001}
];
export function faceProfile(look=[0,0,0],v=0){
 const id=((look[2]*5+look[0]*3+look[1]*7+v*11)%6+6)%6,age=(look[2]*3+look[1]*5+v*7)%4,style=(v*3+look[0]+look[2]*2+look[1])%10;
 return {...SHAPES[id],id,age,eyeRx:.0215+((v+look[2])%3)*.0007,eyeRy:.0108+((v+look[1])%3)*.00055,nose:.92+((v+look[0])%5)*.045,mouthW:.030+((v+look[2])%4)*.0007,brow:.85+((v+look[1])%4)*.12,beard:style===1?'stubble':style===3?'goatee':style===5?'moustache':style===7?'short':'none',iris:(look[1]*2+look[2]+v)%5};
}
export const DEFAULT_FACE=faceProfile();
const rawWidth=y=>Math.max(...FACES.map(f=>f.a*Math.sqrt(Math.max(0,1-((y-f.y)/f.b)**2))));
const widthFactor=(y,p)=>1+p.jaw*g(y,1.233,.043)+p.cheek*g(y,1.300,.030)*(1-clamp((y-1.326)/.031));
export const headWidth=(y,p=DEFAULT_FACE)=>rawWidth(y)*widthFactor(y,p);
function oldZ(x,y,front){
 const z=FACES.flatMap(f=>{const q=1-(x/f.a)**2-((y-f.y)/f.b)**2;return q< -1e-7?[]:[f.z+(front?1:-1)*f.c*Math.sqrt(Math.max(0,q))];});
 if(!z.length)return 0;if(z.length===1)return z[0];
 const d=Math.abs(z[0]-z[1]),a=Math.max(0,.006-d)/.006;
 return (front?Math.max(...z):Math.min(...z))+(front?1:-1)*a*a*.0015;
}
export function faceSurface(x,y,p=DEFAULT_FACE){
 const rx=headWidth(y,p);if(Math.abs(x)>rx+1e-6)return -Infinity;
 const xn=x/widthFactor(y,p),side=rx>1e-6?Math.sqrt(Math.max(0,1-(x/rx)**2)):0,ax=Math.abs(x);
 let z=oldZ(xn,y,true);
 const eye=g(ax,.046,.024)*g(y,1.336,.015),ridge=g(ax,.045,.030)*g(y,1.357,.012),cheek=g(ax,.066,.029)*g(y,1.301,.023);
 const bridge=g(x,0,.013)*g(y,1.325,.030),tip=g(x,0,.014)*g(y,1.303,.014),ala=g(ax,.014,.008)*g(y,1.299,.008),nostril=g(ax,.010,.006)*g(y,1.293,.004);
 const wrinkle=p.age>=2?(p.age-1)*(.0006*g(y,1.377,.0025)*g(x,0,.063)+.0005*g(y,1.367,.002)*g(x,0,.070)+.0006*g(ax,.071,.009)*g(y,1.329,.007)):0;
 z+=side*(-.0085*eye+.0042*ridge+.0036*cheek+p.nose*(.009*bridge+.017*tip+.0046*ala-.0036*nostril)+p.depth*g(y,1.25,.04)-wrinkle);
 return z;
}
const BACK=10,FRONT=24,START=(FRONT-CORE)/2;
function frontX(i,rx){
 const b=Math.min(BORDER,rx*.62),outer=START;
 if(i<outer){const t=i/outer;return -rx+(rx-b)*Math.sin(t*Math.PI/2);}
 if(i<=outer+CORE)return -b+2*b*(i-outer)/CORE;
 const t=(FRONT-i)/outer;return rx-(rx-b)*Math.sin(t*Math.PI/2);
}
const grids=new WeakMap();
function faceGrid(p){let q=grids.get(p);if(q)return q;q=ROWS.map(y=>Array.from({length:FRONT+1},(_,i)=>{const x=frontX(i,headWidth(y,p));return [x,faceSurface(x,y,p)];}));grids.set(p,q);return q;}
export function sampledFaceSurface(x,y,p=DEFAULT_FACE){
 if(y<LO||y>HI)return faceSurface(x,y,p);
 let j=0;while(j<ROWS.length-2&&ROWS[j+1]<y)j++;
 const a=ROWS[j],b=ROWS[j+1],t=clamp((y-a)/(b-a)),grid=faceGrid(p),A=grid[j],B=grid[j+1];
 for(let i=0;i<FRONT;i++){
  const [x00,z00]=A[i],[x01,z01]=A[i+1],[x10,z10]=B[i],[x11,z11]=B[i+1],left=mix(x00,x10,t),right=mix(x01,x11,t);
  if(x<left-1e-8||x>right+1e-8)continue;
  const middle=mix(x01,x10,t);
  if(x<=middle&&middle-left>1e-9)return mix(mix(z00,z10,t),mix(z01,z10,t),clamp((x-left)/(middle-left)));
  if(right-middle>1e-9)return mix(mix(z01,z10,t),mix(z01,z11,t),clamp((x-middle)/(right-middle)));
  return faceSurface(x,y,p);
 }
 return faceSurface(x,y,p);
}
const faceNormal=(x,y,p)=>{
 const h=.0005,zx1=faceSurface(x+h,y,p),zx0=faceSurface(x-h,y,p),zy1=faceSurface(x,y+h,p),zy0=faceSurface(x,y-h,p);
 if(![zx1,zx0,zy1,zy0].every(Number.isFinite))return null;
 return V(-(zx1-zx0)/(2*h),-(zy1-zy0)/(2*h),1).normalize().toArray();
};
function normArray(pos,idx,front=false){
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
 const n=Array.from(geo.attributes.normal.array);geo.dispose();
 for(let i=0;i<n.length;i+=3){
  if(Math.hypot(n[i],n[i+1],n[i+2])<.1){n[i]=0;n[i+1]=0;n[i+2]=1;}
  if(front&&n[i+2]<0){n[i]*=-1;n[i+1]*=-1;n[i+2]*=-1;}
 }
 return n;
}
function emit(k,mat,pos,uv,idx,{open=pos,blink=pos,smile=pos,front=false,materialAt=null,normalAt=null,name='face',side=0}={}){
 const B=k.buf[mat.q||'op'],start=B.p.length/3,es=ESCALA[CAMADA[mat.l||'liso']],clean=[];
 for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ab=V(pos[b]-pos[a],pos[b+1]-pos[a+1],pos[b+2]-pos[a+2]),ac=V(pos[c]-pos[a],pos[c+1]-pos[a+1],pos[c+2]-pos[a+2]);if(ab.cross(ac).lengthSq()>1e-18)clean.push(idx[i],idx[i+1],idx[i+2]);}idx=clean;const zero=normArray(pos,idx,front);
 const override=(norm,pts)=>{if(normalAt)for(let i=0;i<pts.length/3;i++){const n=normalAt(i,pts.slice(i*3,i*3+3));if(n)norm.splice(i*3,3,...n);}return norm;};override(zero,pos);const no=open===pos?zero:override(normArray(open,idx,front),open),nb=blink===pos?zero:override(normArray(blink,idx,front),blink),ns=smile===pos?zero:override(normArray(smile,idx,front),smile);
 k._pre(0,0,0,{});
 for(let i=0;i<pos.length/3;i++){const m=materialAt?materialAt(i):mat;k._v(B,m,...pos.slice(i*3,i*3+3),...zero.slice(i*3,i*3+3),uv[i*2]/es,uv[i*2+1]/es);}
 for(const i of idx)B.i.push(i+start);
 const morph=(target,norm)=>({start,delta:target.map((x,i)=>x-pos[i]),normalDelta:norm.map((x,i)=>x-zero[i])});
 return {name,side,start,count:pos.length/3,open:morph(open,no),blink:morph(blink,nb),smile:morph(smile,ns)};
}
function shadeSkin(s,p,x,y,z,front){
 if(!front)return {...s,k:.99};
 const cheek=g(Math.abs(x),.070,.030)*g(y,1.297,.027),nose=g(x,0,.020)*g(y,1.304,.023),chin=g(x,0,.050)*g(y,1.222,.016),under=g(Math.abs(x),.046,.027)*g(y,1.320,.0065);
 const stubble=p.beard==='stubble'&&y<1.267&&Math.abs(x)<.071?g(y,1.235,.030):0;
 const a=Math.round(clamp((cheek*.085+nose*.07)*1.2)*20)/20,base=new THREE.Color(s.c).lerp(new THREE.Color(0xb66c60),a);
 if(stubble>0)base.lerp(new THREE.Color(0x50413a),Math.round(stubble*4)*.025);
 return {...s,c:base.getHex(),k:clamp(1-.048*under-.022*chin,.84,1)};
}
export function headSurface(k,skin,p=DEFAULT_FACE){
 if(typeof p==='number')p=DEFAULT_FACE;
 const pos=[],uv=[],indices=[],total=FRONT+BACK,stride=total+1,material=[];
 for(let j=0;j<ROWS.length;j++){
  const y=ROWS[j],rx=headWidth(y,p);
  for(let i=0;i<=total;i++){
   const front=i<=FRONT,x=front?frontX(i,rx):rx*Math.cos((i-FRONT)/BACK*Math.PI),z=front?faceSurface(x,y,p):oldZ(x/widthFactor(y,p),y,false);
   const zz=i===total?faceSurface(-rx,y,p):Number.isFinite(z)?z:0;pos.push(x,y,Number.isFinite(zz)?zz:0);uv.push(i/total*.68,y-LO);material.push(i===0||i===FRONT||i===total?{...skin,k:.99}:shadeSkin(skin,p,x,y,zz,front));
  }
 }
 for(let j=0;j<ROWS.length-1;j++)for(let i=0;i<total;i++){
  if(i>=START&&i<START+CORE&&ROWS[j]>=ROW0&&ROWS[j+1]<=ROW1)continue;
  const a=j*stride+i;indices.push(a,a+1,a+stride,a+1,a+stride+1,a+stride);
 }
 // Front x progresses left to right; cross(x,y) points outwards.
 return emit(k,skin,pos,uv,indices,{materialAt:i=>material[i],name:'head',normalAt:(i,q)=>{const col=i%stride;if(col===0||col===FRONT||col===total){if(q[1]<=LO+.00001)return [0,-1,0];if(q[1]>=HI-.00001)return [0,1,0];const w=(headWidth(q[1]+.0005,p)-headWidth(q[1]-.0005,p))/.001;return V(col===FRONT?1:-1,-w,0).normalize().toArray();}return col<=FRONT&&Math.abs(q[0])<headWidth(q[1],p)*.95?faceNormal(q[0],q[1],p):null;}});
}
function strip(k,mat,a,b,opts={}){
 const n=a.length,pos=[...a.flat(),...b.flat()],uv=[...a,...b].flatMap(q=>[q[0],q[1]]),idx=[];
 for(let i=0;i<n-1;i++)idx.push(i,i+1,n+i+1,i,n+i+1,n+i);
 if(opts.loop)idx.push(n-1,0,n,n-1,n,n*2-1);
 const map=(aa,bb)=>aa&&bb?[...aa.flat(),...bb.flat()]:pos;
 const open=map(opts.ao,opts.bo),blink=map(opts.ab,opts.bb),smile=map(opts.as,opts.bs);
 for(let i=0;i<idx.length;i+=3){const [j,l,m]=idx.slice(i,i+3).map(x=>x*3),n=V(...pos.slice(l,l+3)).sub(V(...pos.slice(j,j+3))).cross(V(...pos.slice(m,m+3)).sub(V(...pos.slice(j,j+3))));if(n.lengthSq()<1e-14)continue;if(n.z<0)for(let q=0;q<idx.length;q+=3)[idx[q+1],idx[q+2]]=[idx[q+2],idx[q+1]];break;}
 return emit(k,mat,pos,uv,idx,{open,blink,smile,front:true,name:opts.name,side:opts.side,normalAt:opts.normalAt,materialAt:opts.materialAt});
}
function gridPatch(k,mat,rows,{blinkRows=null,smileRows=null,name,side}={}){
 const pos=rows.flat(2),uv=rows.flat().flatMap(q=>[q[0],q[1]]),idx=[],n=rows[0].length;
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;idx.push(a,a+1,a+n+1,a,a+n+1,a+n);}
 for(let i=0;i<idx.length;i+=3){const [j,l,m]=idx.slice(i,i+3).map(x=>x*3),q=V(...pos.slice(l,l+3)).sub(V(...pos.slice(j,j+3))).cross(V(...pos.slice(m,m+3)).sub(V(...pos.slice(j,j+3))));if(q.lengthSq()<1e-14)continue;if(q.z<0)for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];break;}
 return emit(k,mat,pos,uv,idx,{blink:blinkRows?blinkRows.flat(2):pos,smile:smileRows?smileRows.flat(2):pos,front:true,name,side});
}
function surfaceRibbon(k,mat,points,width,p,name,smile=null){
 const map=(offset,exp=0)=>points.map(([x,y],i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,r=typeof width==='function'?width(i/(points.length-1)):width;
  const xx=x-dy/len*r*offset,yy=y+dx/len*r*offset+(smile?smile(i/(points.length-1))*exp:0);return [xx,yy,sampledFaceSurface(xx,yy,p)+.0012];});
 return strip(k,mat,map(-1),map(1),{as:map(-1,1),bs:map(1,1),name});
}
function spot(k,mat,x,y,rx,ry,p,name){
 const a=Array.from({length:9},(_,i)=>{const t=i/8*TAU,xx=x+rx*Math.cos(t),yy=y+ry*Math.sin(t);return [xx,yy,sampledFaceSurface(xx,yy,p)+.0010];});
 const b=a.map(()=>[x,y,sampledFaceSurface(x,y,p)+.0012]);return strip(k,mat,b,a,{name});
}
export function noseDetails(k,skin,p){
 const m={...skin,k:.55,r:.90};return [-1,1].map(side=>spot(k,m,side*.009,1.293,.0042,.0018,p,'nostril'));
}
export function earShape(k,skin,side,p){
 const pos=[],uv=[],idx=[],material=[],rad=[0,.26,.50,.75,1],depth=[.119,.124,.121,.139,.115],n=14;
 for(let j=0;j<rad.length;j++)for(let i=0;i<=n;i++){
  const a=i/n*TAU,r=rad[j],y=1.318+r*.029*Math.cos(a),z=-.004+r*.018*Math.sin(a)*(.86+.14*Math.cos(a))+.002*r*Math.cos(a),x=side*(depth[j]+.004*r*Math.cos(a)-.003*r*g(y,1.296,.010));
  pos.push(x,y,z);uv.push(r*Math.cos(a)*.03,r*Math.sin(a)*.03);material.push({...skin,k:mix(.82,1,r)+.05*Math.cos(a)*r});
 }
 for(let j=0;j<rad.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;idx.push(a,a+1,a+n+2,a,a+n+2,a+n+1);}
 // Front-facing pinna bowl is oriented sideways; outward normal matches the side.
 const i=idx.findIndex((v,i)=>i%3===0&&V(...pos.slice(idx[i+1]*3,idx[i+1]*3+3)).sub(V(...pos.slice(v*3,v*3+3))).cross(V(...pos.slice(idx[i+2]*3,idx[i+2]*3+3)).sub(V(...pos.slice(v*3,v*3+3)))).lengthSq()>1e-10);
 if(i>=0){const a=V(...pos.slice(idx[i]*3,idx[i]*3+3)),b=V(...pos.slice(idx[i+1]*3,idx[i+1]*3+3)),c=V(...pos.slice(idx[i+2]*3,idx[i+2]*3+3));if(b.sub(a).cross(c.sub(a)).x*side<0)for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];}
 return emit(k,skin,pos,uv,idx,{materialAt:i=>material[i],name:'ear',side});
}
const IRIS=[0x593a20,0x365c76,0x48654b,0x856843,0x382b27];
function disk(k,mat,x,y,rx,ry,surface,segments=16,rings=[0,.35,.72,1],materialAt=null,name='eye',side=0){
 const p=[],uv=[],idx=[],mm=[];
 for(let j=0;j<rings.length;j++)for(let i=0;i<=segments;i++){const a=i/segments*TAU,r=rings[j],xx=x+rx*r*Math.cos(a),yy=y+ry*r*Math.sin(a);p.push(xx,yy,surface(xx,yy,r,a));uv.push(xx,yy);mm.push(materialAt?materialAt(j,i,a,r):mat);}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<segments;i++){const a=j*(segments+1)+i;idx.push(a,a+segments+1,a+segments+2,a,a+segments+2,a+1);}
 return emit(k,mat,p,uv,idx,{front:true,materialAt:i=>mm[i],name,side});
}
export function eyePatch(k,skin,hair,iris,sx,y=1.336,p=DEFAULT_FACE){
 const side=Math.sign(sx),x=sx,rx=p.eyeRx,ry=p.eyeRy,rz=.0118,z0=sampledFaceSurface(x,y,p)-.003;
 const Z=(xx,yy)=>z0+rz*Math.sqrt(Math.max(0,1-((xx-x)/rx)**2-((yy-y)/ry)**2));
 const sclera=disk(k,{c:0xf3eee8,r:.25,l:'npcPlastic'},x,y,rx,ry,(xx,yy)=>Z(xx,yy),14,[0,.45,.78,1],null,'sclera',side);
 const ic=IRIS[p.iris],irisPart=disk(k,{c:ic,r:.23,l:'npcPlastic'},x,y,.0084,.0088,(xx,yy)=>Z(xx,yy)+.0009,16,[0,.36,.43,.78,.93,1],(j,i,a,r)=>({c:j<2?0x111719:j===5?new THREE.Color(ic).multiplyScalar(.43).getHex():new THREE.Color(ic).multiplyScalar(.72+.27*Math.sin(a*9+j)*Math.sin(a*5-j)+.15*(j===3)).getHex(),r:.22,l:'npcPlastic'}),'iris-pupil',side);
 const gleam=disk(k,{c:0xffffff,r:.16,e:.45},x+.002,y+.002,.0017,.0017,(xx,yy)=>Z(xx,yy)+.0014,8,[0,1],null,'catchlight',side);
 const make=(upper,blink=0,smile=0,row=1)=>Array.from({length:13},(_,i)=>{
  const u=i/12*2-1,c=Math.sqrt(Math.max(0,1-u*u)),sign=upper?1:-1,lim=mix(upper?.79:.70,-.035,blink),xx=x+u*rx*1.075,yy=y+sign*ry*c*mix(1.32,lim,row)+(upper?-.0008:.0012)*c*smile*row;
  const skinZ=sampledFaceSurface(xx,yy,p)+.0009,eye=Z(xx,yy)+.0026+(upper?.0004:0),q=((xx-x)/rx)**2+((yy-y)/ry)**2,zz=Math.max(skinZ,mix(skinZ,eye,clamp((1.18-q)/.18)));
  return [xx,yy,zz];
 });
 const parts=[sclera,irisPart,gleam];for(const upper of [true,false]){
  const rows=5,seq=(bl,sm)=>Array.from({length:rows+1},(_,j)=>make(upper,bl,sm,j/rows));
  parts.push(gridPatch(k,{...skin,k:upper?.96:.985},seq(0,0),{blinkRows:seq(1,0),smileRows:seq(0,1),name:upper?'upper-lid':'lower-lid',side}));
  if(upper){
   const b=make(upper,0,0,1),bb=make(upper,1,0,1),bs=make(upper,0,1,1);
   const lash=arr=>arr.map(([x,y,z],i)=>[x,y+.0016*Math.sqrt(Math.max(0,1-(i/6-1)**2)),z+.0006]);
   parts.push(strip(k,{...hair,k:.70,r:.65},b,lash(b),{ab:bb,bb:lash(bb),as:bs,bs:lash(bs),name:'lashes',side}));
   for(const i of (side<0?[1,2]:[10,11])){const shape=arr=>{const [x,y,z]=arr[i];return [x-.00025,y,z,x+.00025,y,z,x+side*.0012,y+.0020,z+.0010];};const a=shape(b),q=shape(bb),sm=shape(bs);parts.push(emit(k,{...hair,k:.66,r:.65},a,[0,0,.0005,0,0,.002],[0,1,2],{blink:q,smile:sm,front:true,name:'lash-strand',side}));}
  }
 }
 const brow=Array.from({length:9},(_,i)=>{const u=i/8*2-1,xx=x+u*.022,yy=y+.024+.005*p.brow*(1-u*u)+side*u*.0014;return [xx,yy];});
 parts.push(surfaceRibbon(k,{...hair,l:'npcFacialHair'},brow,t=>.0010+.0015*Math.sin(Math.PI*t),p,'brow',t=>.0028*Math.sin(Math.PI*t)));
 return parts;
}
function perimeter(){
 const result=[];for(let i=0;i<=CORE;i++)result.push([-BORDER+2*BORDER*i/CORE,ROW0]);
 for(const y of ROWS.filter(y=>y>ROW0&&y<=ROW1))result.push([BORDER,y]);
 for(let i=CORE-1;i>=0;i--)result.push([-BORDER+2*BORDER*i/CORE,ROW1]);
 for(const y of ROWS.filter(y=>y>ROW0&&y<ROW1).reverse())result.push([-BORDER,y]);
 return result;
}
export function mouthPatch(k,skin,look,p=DEFAULT_FACE){
 const border=perimeter(),w=p.mouthW,lip={c:new THREE.Color(skin.c).lerp(new THREE.Color(0xa44e49),.43).getHex(),r:.58,l:'npcLips'},cavity={c:0x392027,r:.83},teeth={c:0xe9dfd0,r:.45};
 const ring=(r,open=0,smile=0)=>border.map(([bx,by])=>{
  if(r===0)return [bx,by,sampledFaceSurface(bx,by,p)];
  const a=Math.atan2((by-MOUTH_Y)/.019,bx/BORDER),cs=Math.cos(a),sn=Math.sin(a),upper=sn>=0,curve=Math.abs(sn),corner=.006*smile*Math.pow(Math.abs(cs),2.5),mouthHeight=(upper?.0048:.0092)*open+.00085,cupid=upper?.0012*g(Math.abs(cs),.27,.21):0;
  const outerW=w+.001,th=upper?.0034:.0048,xx=(r===1?outerW:r===2?w:r===3?w-.001:r===4?w*.84:w*.55)*cs;
  let y=MOUTH_Y+corner+Math.sign(sn)*curve*(mouthHeight+(r===1?th:r===2?th*.53:0))+cupid*(r===1?1:r===2?.65:0);
  if(r>=4)y=MOUTH_Y+corner*.7+sn*curve*(mouthHeight*(r===4?.83:.47))-.0006;
  const z=sampledFaceSurface(xx,y,p)+(r===1?.0008:r===2?.0044:r===3?.0023:r===4?-.0065:-.014);
  return [xx,y,z];
 });
 const parts=[],rings=[0,1,2,3,4,5];
 for(let i=0;i<rings.length-1;i++){const a=rings[i],b=rings[i+1],m=i===0?skin:i<3?lip:cavity,A=ring(a),B=ring(b);parts.push(strip(k,m,A,B,{ao:ring(a,1),bo:ring(b,1),as:ring(a,0,1),bs:ring(b,0,1),loop:true,name:i===0?'mouth-skin':i<3?'lip':'mouth-cavity',normalAt:i===0?(j,q)=>faceNormal(q[0],q[1],p):null,materialAt:i===0?j=>{const q=(j<border.length?A:B)[j%border.length];return shadeSkin(skin,p,...q,true);}:null}));}
 const inner=ring(5),center=inner.map(()=>[0,MOUTH_Y-.001,sampledFaceSurface(0,MOUTH_Y,p)-.016]);parts.push(strip(k,cavity,inner,center,{ao:ring(5,1),bo:center,as:ring(5,0,1),bs:center,loop:true,name:'mouth-cavity'}));
 // Upper tooth row sits inside the opening and does not overlap the lips.
 const ts=Array.from({length:9},(_,i)=>{const x=(i/8*2-1)*w*.67;return [x,MOUTH_Y+.0025,sampledFaceSurface(x,MOUTH_Y,p)-.023];}),tb=ts.map(([x,y,z])=>[x,y-.0035,z]);parts.push(strip(k,teeth,tb,ts,{ao:tb.map(([x,y,z])=>[x,y,z+.018]),bo:ts.map(([x,y,z])=>[x,y,z+.018]),name:'teeth'}));
 return parts;
}
export function beardPatch(k,skin,hair,p){
 if(p.beard==='none'||p.beard==='stubble')return [];
 const parts=[],make=(x,y,depth=.0015)=>[x,y,sampledFaceSurface(x,y,p)+depth];
 if(p.beard==='goatee'||p.beard==='short'){
  const n=17,rows=4,ring=t=>Array.from({length:n},(_,i)=>{const u=i/(n-1)*2-1,x=u*(p.beard==='short'?.067:.025),bottom=1.213+(p.beard==='short'?.032:.018)*Math.pow(Math.abs(u),1.6),top=(p.beard==='short'?1.235+.045*Math.pow(Math.abs(u),2):1.235-.003*Math.abs(u))+.00115*Math.sin(i*2.4)*(1-Math.abs(u)),y=mix(bottom,top,t);return make(x,y,.0011+.0019*Math.sin(Math.PI*t));});
  for(let j=0;j<rows;j++)parts.push(strip(k,{...hair,l:'npcFacialHair',k:.91},ring(j/rows),ring((j+1)/rows),{name:'beard',materialAt:i=>{const t=(j+(i>=n?1:0))/rows;return {...hair,l:'npcFacialHair',c:new THREE.Color(hair.c).lerp(new THREE.Color(skin.c),.16*Math.abs(2*t-1)**3).getHex(),k:.93};}}));
 }
 if(p.beard==='moustache'||p.beard==='short'){
  for(const side of [-1,1]){const a=[],b=[];for(let i=0;i<7;i++){const t=i/6,x=side*(.004+t*.027),y=1.274-.009*t*t;a.push(make(x,y-.002,.0016));b.push(make(x,y+.0025*Math.sin(Math.PI*t)+.001,.0022));}parts.push(strip(k,{...hair,l:'npcFacialHair'},a,b,{name:'moustache'}));}
 }
 return parts;
}
export function ageDetails(k,skin,p){
 if(p.age<2)return [];
 const out=[],m={...skin,k:p.age===3?.91:.95};
 for(let j=0;j<p.age-1;j++){const y=1.369+j*.008,points=Array.from({length:9},(_,i)=>{const u=i/4-1;return [u*.047,y+.003*(1-u*u)];});out.push(surfaceRibbon(k,m,points,t=>.00025+.00028*Math.sin(Math.PI*t),p,'wrinkle'));}
 for(const side of [-1,1]){for(let j=0;j<2;j++){const points=Array.from({length:5},(_,i)=>[side*(.070+i*.004),1.329+j*.008-i*.0015]);out.push(surfaceRibbon(k,m,points,.00035,p,'wrinkle'));}const points=Array.from({length:6},(_,i)=>[side*(.027+.0044*i),1.290-.0055*i]);out.push(surfaceRibbon(k,{...m,k:.94},points,.0004,p,'expression-line'));if(p.age===3){const q=Array.from({length:7},(_,i)=>[side*(.026+i*.006),1.317-.002*Math.sin(i*Math.PI/6)]);out.push(surfaceRibbon(k,{...m,k:.92},q,t=>.00030+.00022*Math.sin(Math.PI*t),p,'wrinkle'));}}
 return out;
}
export function lipAnchor(profile=DEFAULT_FACE){return [0,MOUTH_Y-1.17,sampledFaceSurface(0,MOUTH_Y,profile)+.0045];}
