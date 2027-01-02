import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t;
const stations=[0,.43,.77,1],full=Array.from({length:7},(_,i)=>i*Math.PI/3);
function sample(s,t,a,closed,r){
 const p=V(...s.base);let ny,nz;
 if(closed){
  const cy=.641,cz=.021,start=s.thumb?-.64:-1.02,end=s.thumb?.22:-4.12,R=s.thumb?.014:.0115,entry=.20;
  const theta=mix(start,end,Math.max(0,(t-entry)/(1-entry)));
  const y=cy+R*Math.cos(theta),z=cz+R*Math.sin(theta),f=Math.min(1,t/entry);
  p.x+=s.spread*s.length*t;p.y=mix(p.y,y,f);p.z=mix(p.z,z,f);
  ny=-Math.cos(theta);nz=-Math.sin(theta);
 }else{
  const angles=s.thumb?[.20,.31,.40]:[.035,.12,.26];let angle=angles[0];
  for(let j=0;j<3;j++){const d=Math.max(0,Math.min(t,stations[j+1])-stations[j])*s.length,b=angles[j];p.x+=s.spread*d;p.y-=Math.cos(b)*d;p.z+=Math.sin(b)*d;if(t>=stations[j])angle=b;}
  for(let j=1;j<3;j++)if(Math.abs(t-stations[j])<.035)angle=mix(angles[j-1],angles[j],(t-stations[j]+.035)/.07);
  ny=Math.sin(angle);nz=Math.cos(angle);
 }
 const n=V(Math.cos(a),Math.sin(a)*ny,Math.sin(a)*nz);
 return {p:p.addScaledVector(n,r),n};
}
function strip(k,mat,name,s,rows,angles,radius,meta){
 const a=[],b=[],uv=[],ix=[],w=angles.length;
 for(const t of rows)for(const theta of angles){a.push(sample(s,t,theta,false,radius(t)));b.push(sample(s,t,theta,true,radius(t)));uv.push(theta*s.r,t*s.length);}
 for(let j=0;j+1<rows.length;j++)for(let i=0;i+1<w;i++){const q=j*w+i;ix.push(q,q+w,q+1,q+1,q+w,q+w+1);}
 if(ix.length){const [i,j,f]=ix,n=a[j].p.clone().sub(a[i].p).cross(a[f].p.clone().sub(a[i].p));if(n.dot(a[i].n)<0)for(let z=0;z<ix.length;z+=3)[ix[z+1],ix[z+2]]=[ix[z+2],ix[z+1]];}
 const start=k.buf.op.p.length/3,g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(a.flatMap(v=>v.p.toArray()),3));g.setAttribute('normal',new THREE.Float32BufferAttribute(a.flatMap(v=>v.n.toArray()),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);k.geo(g,mat,0,0,0,{uv:1});
 return {start,count:a.length,delta:b.flatMap((v,i)=>v.p.clone().sub(a[i].p).toArray()),normalDelta:b.flatMap((v,i)=>v.n.clone().sub(a[i].n).toArray()),name,...meta};
}
export function handDetail(k,skin,side,ring=null){
 const x=side*.186,patches=[],start=k.buf.op.p.length/3;
 k.loft([[.644,.018,.016],[.651,.023,.019],[.666,.025,.020],[.680,.023,.022],[.691,.023,.024],[.704,.025,.027]],skin,x,0,.003,10);
 const nail={...skin,c:new THREE.Color(skin.c).lerp(new THREE.Color(0xf4d6c4),.32).getHex(),r:.42,l:'npcNail'};
 const specs=Array.from({length:4},(_,i)=>({base:[x+(i-1.5)*.011,.651,.006],length:[.034,.039,.035,.028][side>0?i:3-i],r:[.0054,.0056,.0054,.0049][side>0?i:3-i],spread:(i-1.5)*.038,thumb:false}));
 specs.push({base:[x-side*.019,.674,.010],length:.039,r:.0080,spread:-side*.30,thumb:true});
 for(const [i,s] of specs.entries()){
  const name=s.thumb?'thumb':'finger'+i,rows=[0,.40,.46,.73,.79,.94,1];
  const radius=t=>s.r*(t>.94?Math.sqrt(Math.max(0,1-((t-.94)/.060)**2))*.81:1-.19*t);
  patches.push(strip(k,skin,name,s,rows,full,radius,{side,finger:i}));
  const angles=Array.from({length:4},(_,j)=>-Math.PI/2+(j-1.5)*.34);
  patches.push(strip(k,nail,'nail',s,[.75,.86,.96],angles,t=>radius(t)+.00035,{side,finger:i}));
  if(ring&&i===ring.finger){
   const metal={c:ring.gold?0xd7b15d:0xc0cbd4,m:.78,r:.24,l:'brushedTrim'};
   patches.push(strip(k,metal,'ring',s,[.18,.205,.27,.295],full,t=>radius(t)+(.205<=t&&t<=.27?.0017:.0006),{side,finger:i}));
  }
 }
 return {patches,palm:{start,count:patches[0].start-start,side,name:'palm'}};
}
