import * as THREE from 'three';
const TAU=Math.PI*2,V=(...a)=>new THREE.Vector3(...a),smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},lerp=(a,b,t)=>a+(b-a)*t;
const scalp={x:.132*.92,y:.132*1.06,z:.132*.97,cy:1.325};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const styles=[
 {id:'crop',thick:.007,flow:8,wave:.0017},{id:'swept',thick:.015,flow:7,wave:.0038},{id:'taper',thick:.013,flow:4,wave:.0030},
 {id:'long-straight',thick:.015,flow:7,wave:.0018,curtain:1.065},{id:'coily',thick:.031,flow:11,wave:.0075},{id:'short-waves',thick:.017,flow:6,wave:.0045},
 {id:'buzz',thick:.0035,flow:9,wave:.0007},{id:'bun',thick:.013,flow:7,wave:.0015},{id:'bob',thick:.017,flow:5,wave:.0027,curtain:1.19},
 {id:'ponytail',thick:.012,flow:6,wave:.0016},{id:'braids',thick:.013,flow:12,wave:.0025},{id:'curly',thick:.026,flow:7,wave:.008}
];
export const HAIR_STYLES=styles.map(x=>x.id);
function addMesh(k,material,verts,uv,indices,flip=false){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(flip)for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];g.setIndex(indices);g.computeVertexNormals();const n=g.attributes.normal,duplicates=new Map();
 for(let i=0;i<n.count;i++){const key=verts.slice(i*3,i*3+3).map(x=>Math.round(x*1e7)).join(',');let entry=duplicates.get(key);if(!entry){entry={sum:V(0,0,0),ids:[]};duplicates.set(key,entry);}entry.ids.push(i);entry.sum.add(V(n.getX(i),n.getY(i),n.getZ(i)));}
 for(const {sum,ids} of duplicates.values()){if(sum.lengthSq()<1e-10)sum.set(0,1,0);else sum.normalize();for(const i of ids)n.setXYZ(i,...sum.toArray());}
 k.geo(g,material,0,0,0,{uv:1,prune:true});
}
function thetaLimit(phi,s,under){
 const a=Math.cos(phi),side=Math.abs(Math.sin(phi));
 const front=under?1.08:({swept:1.16,taper:1.04,buzz:1.00,bun:1.04,ponytail:1.065,bob:1.15,'long-straight':1.08,'short-waves':1.13,curly:1.14,coily:1.11,braids:1.06}[s.id]??1.10);
 const base=a>=0?front+(1.48-front)*Math.pow(1-a,.75):1.48+.48*Math.pow(-a,.83)+(s.id==='coily'?.07:0);
 if(under)return base;
 const fringe=a>=0?(.026*Math.sin(phi*7)+.018*Math.sin(phi*13))*a+.022*Math.sin(phi*3)*(1-a):.017*Math.sin(phi*9);
 const widow=({crop:.026,taper:.028,buzz:.035,bun:.026,ponytail:.026,braids:.018}[s.id]??0)*Math.exp(-((wrap(phi)/.22)**2));
 const temple=({taper:.09,buzz:.06,crop:.04}[s.id]??.018)*Math.exp(-(((Math.abs(wrap(phi))-.78)/.30)**2));
 return base+fringe+widow-temple;
}
function volume(theta,phi,s,under){
 const f=Math.sin(theta),ca=Math.cos(phi),base=under?.0036:s.thick;
 let height=base+(under?0:s.wave*(Math.sin(phi*s.flow+theta*5.1)+.42*Math.sin(phi*(s.flow+3)-theta*9))*Math.pow(Math.max(0,f),.55));
 if(!under&&s.id==='crop'){const fade=smooth((theta-.2)/.4)*smooth((1.65-theta)/.7);height+=fade*(.0042*Math.cos(phi*5+theta*12+.55*Math.sin(phi*3))+.0095*Math.exp(-((wrap(phi+.40)/.72)**2)-((theta-.68)/.64)**2));}
 if(!under&&s.id==='swept')height+=.021*Math.exp(-((wrap(phi-.48)/.82)**2)-((theta-.62)/.62)**2);
 if(!under&&s.id==='taper')height+=.010*Math.exp(-(((theta-.32)/.65)**2));
 if(!under&&s.id==='coily')height+=.009*Math.cos(phi*9+theta*15)*Math.cos(theta*11)+.003*Math.sin(phi*6-theta*8)*f;
 if(!under&&s.id==='short-waves'){const fade=smooth((theta-.12)/.36)*smooth((1.65-theta)/.55),phase=theta*14+phi*4+.85*Math.sin(phi*2-theta*2);height+=fade*(.0055*Math.sin(phase)+.0018*Math.sin(phase*2));height+=.008*Math.exp(-(((theta-.55)/.45)**2)-((wrap(phi+.33)/.88)**2));}
 if(!under&&['long-straight','bob','ponytail','bun'].includes(s.id))height+=.0024*Math.cos(phi*9+Math.sin(theta*3)*1.5)*Math.sin(theta)**1.3;
 if(!under&&s.id==='curly')height+=.008*Math.sin(theta*12-phi*7)*Math.cos(theta*5)+.003*Math.cos(phi*5+theta*8)*f;
 if(!under&&['swept','long-straight','bob','bun','ponytail'].includes(s.id)){
  const part=s.id==='swept'?-.52:s.id==='bob'?.12:s.id==='long-straight'?-.24:.06;
  const p=wrap(phi-part-.10*Math.sin(theta*3)),amount=s.id==='swept'?.009:.0055;
  height-=amount*Math.exp(-((p/.105)**2))*smooth((theta-.05)/.3)*smooth((1.32-theta)/.45);
  height+=amount*.63*Math.exp(-(((Math.abs(p)-.24)/.17)**2))*Math.sin(theta);
 }
 if(!under&&s.id==='taper'){
  const fade=smooth((theta-.47)/.76);
  height=height*(1-.86*fade)+.0025*fade;
  height+=.012*Math.exp(-(((theta-.37)/.39)**2)-((wrap(phi-.38)/.92)**2));
  height+=.003*Math.sin(phi*5-theta*11)*Math.sin(theta)*(1-fade);
 }
 return Math.max(.0025,height);
}
function scalpPoint(theta,phi,s,under,edge=0){
 const sin=Math.sin(theta),raw=V(scalp.x*sin*Math.sin(phi),scalp.cy+scalp.y*Math.cos(theta),scalp.z*sin*Math.cos(phi)),n=V(raw.x/(scalp.x**2),(raw.y-scalp.cy)/(scalp.y**2),raw.z/(scalp.z**2)).normalize();
 const t=volume(theta,phi,s,under),thick=edge?Math.max(0,t*(1-edge))-.001:t;
 return raw.addScaledVector(n,thick);
}
function shell(k,mat,s,under){
 const n=24,rows=8,verts=[],uv=[],ix=[],stride=n+1;
 for(let j=0;j<=rows+1;j++)for(let i=0;i<=n;i++){
  const phi=i/n*TAU,theta=j===rows+1?thetaLimit(phi,s,under):.005+(thetaLimit(phi,s,under)-.005)*j/rows;
  const a=j===0?scalpPoint(0,0,s,under):scalpPoint(theta,phi,s,under,j===rows+1?1:0);verts.push(...a.toArray());const curl=!under&&(s.id==='coily'||s.id==='curly')?Math.sin(theta)*.016*Math.sin(phi/2)**2*Math.sin(phi*7+theta*19):0;const fadeUV=!under&&s.id==='taper'?.095*smooth((theta-.55)/.85):0;uv.push(phi/TAU*.125*7+curl,theta*.14+curl*.45+fadeUV);
 }
 for(let j=0;j<rows+1;j++)for(let i=0;i<n;i++){const a=j*stride+i;ix.push(a,a+stride,a+1,a+1,a+stride,a+stride+1);}
 // Surface parameter starts at crown and advances downwards. Correct the winding once.
 const v=i=>V(...verts.slice(i*3,i*3+3)),a=5*stride+3,b=a+stride,c=a+1,normal=v(b).sub(v(a)).cross(v(c).sub(v(a))),center=v(a).sub(V(0,scalp.cy,0));
 addMesh(k,mat,verts,uv,ix,normal.dot(center)<0);
}
function curtain(k,mat,s){
 const n=20,rows=6,verts=[],uv=[],ix=[],stride=n+1;
 // Front edges are tucked behind the pinna and glasses, leaving the face unobstructed.
 for(let inner=0;inner<2;inner++)for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
  const t=j/rows,phi=1.29+i/n*(TAU-2*1.29),side=Math.abs(Math.sin(phi)),back=Math.max(0,-Math.cos(phi)),bottom=s.id==='bob'?s.curtain+.038*back-.018*side+.014*Math.sin(phi)+.006*Math.sin(phi*7):s.curtain+.026*side+.008*Math.sin(phi*5)+.008*Math.sin(phi*13+.3)+.004*Math.sin(phi*19),y=lerp(1.386,bottom,t),root=.127+Math.sin(Math.PI*t)*.010,amp=s.id==='bob'?.021:.013,rad=root+amp*Math.sin(Math.PI*t*.8)-(s.id==='bob'?.018*smooth((t-.58)/.42):0)+s.wave*1.1*Math.sin(phi*8+t*5)+.0018*Math.cos(phi*17+Math.sin(t*4))*smooth(t*3)-inner*.008;
  const flow=s.id==='long-straight'?smooth(t*2)*(.012*Math.sin(phi*3+.9)+.009*Math.sin(phi*6+t*3)):0,fall=s.id==='long-straight'?smooth(t*2)*(.008*Math.sin(phi*7+.8)+.012*side):0;const x=(rad+flow)*Math.sin(phi),z=(rad+.006+flow)*Math.cos(phi)-(.025+.017*t)*smooth(t*3)-.011*back*t;
  verts.push(x,y+fall,z);uv.push(phi*.14+(s.id==='long-straight'?.006*Math.sin(phi*4+t*2)*smooth(t*2):0),t*Math.abs(1.386-bottom));
 }
 const layer=(rows+1)*stride;
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=j*stride+i,b=a+layer;ix.push(a,a+1,a+stride,a+1,a+stride+1,a+stride,b,b+stride,b+1,b+1,b+stride,b+stride+1);}
 for(let i=0;i<n;i++){const a=rows*stride+i,b=a+layer;ix.push(a,b,a+1,a+1,b,b+1);}
 for(let j=0;j<rows;j++)for(const i of [0,n]){const a=j*stride+i,b=a+layer;ix.push(a,a+stride,b,b,a+stride,b+stride);}
 const v=i=>V(...verts.slice(i*3,i*3+3)),a=3*stride+Math.floor(n/2),normal=v(a+1).sub(v(a)).cross(v(a+stride).sub(v(a))),center=v(a).sub(V(0,scalp.cy,-.025));
 addMesh(k,mat,verts,uv,ix,normal.dot(center)<0);
}
function lock(k,mat,points,radius,{steps=9,segments=7,twist=0,elliptic=.76,braid=false}={}){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p)),false,'catmullrom',.25),frames=curve.computeFrenetFrames(steps,false),verts=[],uv=[],ix=[],stride=segments+1,length=curve.getLength();
 for(let j=0;j<=steps;j++){
  const t=j/steps,center=curve.getPointAt(t),r=radius*(.86+.18*Math.sin(t*Math.PI))*Math.pow(Math.max(0,1-t),.31);
  for(let i=0;i<=segments;i++){const a=i/segments*TAU+twist*t,bump=braid?1+.23*Math.cos(a*3+t*20)+.045*Math.cos(a*6-t*40):1+.08*Math.cos(a*3+t*5);const q=center.clone().addScaledVector(frames.normals[j],r*Math.cos(a)*bump).addScaledVector(frames.binormals[j],r*Math.sin(a)*elliptic*bump);verts.push(...q.toArray());uv.push(i/segments*.125*Math.max(1,Math.round(TAU*radius/.125)),t*length);}
 }
 for(let j=0;j<steps;j++)for(let i=0;i<segments;i++){const a=j*stride+i;ix.push(a,a+stride,a+1,a+1,a+stride,a+stride+1);}
 const v=i=>V(...verts.slice(i*3,i*3+3)),a=2*stride+1,normal=v(a+stride).sub(v(a)).cross(v(a+1).sub(v(a))),center=v(a).sub(curve.getPointAt(2/steps));
 addMesh(k,mat,verts,uv,ix,normal.dot(center)<0);
}
function knot(k,mat,x,y,z,r,n=16,rows=8,coil=false){
 const verts=[],uv=[],ix=[],stride=n+1;
 for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){const phi=i/n*TAU,theta=Math.PI*j/rows,w=coil?(.94+.13*Math.sin(theta)**1.3*Math.cos(phi*5-theta*8)+.035*Math.sin(theta*11)): .96+.07*Math.cos(phi*5+theta*7);verts.push(x+Math.sin(theta)*Math.sin(phi)*r*w,y+Math.cos(theta)*r*(coil?.74:.87),z+Math.sin(theta)*Math.cos(phi)*r*w*(coil?1.10:1));uv.push(phi/TAU*.125*Math.max(1,Math.round(TAU*r/.125)),theta*r);}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=j*stride+i;ix.push(a,a+stride,a+1,a+1,a+stride,a+stride+1);}
 const v=i=>V(...verts.slice(i*3,i*3+3)),a=4*stride+3,normal=v(a+stride).sub(v(a)).cross(v(a+1).sub(v(a))),center=v(a).sub(V(x,y,z));addMesh(k,mat,verts,uv,ix,normal.dot(center)<0);
}
export function buildHair(k,mat,index,under=false,accent={c:0x445b70,r:.8,l:'npcCotton'}){
 const style=styles[index%styles.length]||styles[0],s=under?styles[0]:style,start=k.buf.op.p.length/3;
 shell(k,mat,s,under);
 if(!under){
  if(s.curtain)curtain(k,mat,s);
  if(s.id==='swept'){
   for(let i=0;i<3;i++){const x=-.055+i*.041;lock(k,{...mat,k:1.025+i*.016},[[x,1.448,.026],[x+.018+i*.005,1.477-i*.004,.051],[x+.039-i*.005,1.461-i*.004,.080],[x+.035-i*.006,1.423+i*.006,.099-i*.006]],.018-i*.0015,{steps:7,segments:6,twist:.35+i*.18,elliptic:.62+i*.045});}
  }
  if(s.id==='coily'||s.id==='curly'){
   for(let i=0;i<9;i++){const a=.4+i*TAU/9+.095*Math.sin(i*2.41),theta=(i%2?.69:.91)+.055*Math.cos(i*1.97),p=scalpPoint(theta,a,s,false),r=(s.id==='coily'?.024:.029)*(.88+.18*(.5+.5*Math.cos(i*1.73)));knot(k,{...mat,k:.99+(i%3)*.021},p.x*.92,p.y-.018,p.z*.92,r,8,5);}
   knot(k,mat,.012,1.474,-.014,s.id==='coily'?.032:.035,10,5);

  }
  if(s.id==='bun'){knot(k,mat,0,1.466,-.134,.067,16,8,true);k.toro(.037,.005,accent,0,1.434,-.119,{rx:Math.PI/2,s1:5,s2:14});}
  if(s.id==='ponytail'){lock(k,mat,[[0,1.405,-.12],[.007,1.397,-.16],[.022,1.32,-.18],[-.009,1.25,-.184],[-.022,1.18,-.169],[.01,1.105,-.15]],.042,{steps:12,segments:9,twist:1.05,elliptic:.81});k.toro(.033,.005,accent,0,1.401,-.144,{ry:.08,s1:5,s2:14});}
  if(s.id==='braids'){for(let i=0;i<6;i++){const a=1.39+i*(TAU-2*1.39)/5,x=.124*Math.sin(a),z=.126*Math.cos(a)-.025,root=scalpPoint(1.08,a,s,false),side=Math.sin(a),sway=.009*Math.sin(i*1.9),bottom=1.115+(i%2)*.015+.017*Math.abs(side)+.006*Math.cos(i*2.1);lock(k,mat,[[root.x*.96,root.y-.002,root.z-.008],[x*1.06,1.355,z-.008],[x*1.03+sway,1.245,z-.025],[x*.86+sway,bottom,z-.035]],.0128*(.92+.11*Math.cos(i*1.3)),{steps:8,segments:7,twist:3.7+i*.14,elliptic:.83,braid:true});}}
  if(s.id==='bob'){for(const sign of [-1,1])lock(k,mat,[[sign*.105,1.407,-.025],[sign*.14,1.332,-.04],[sign*.137,1.245,-.051],[sign*.108,1.197,-.058]],.024,{steps:8,segments:7,elliptic:.68});}
 }
 return {name:'hair',style:under?'under-headwear':style.id,index,start,count:k.buf.op.p.length/3-start,under};
}
