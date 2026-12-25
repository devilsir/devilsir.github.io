import {T,V,S,rng} from './base.js';

// A estrutura final determina a vizinhança de cada micela. As posições, a
// aproximação e a espessura dos contatos podem ser reconstituídas em qualquer tempo.
export function network(root,mat,moves){
 const rand=rng(7821),sites=[],edges=[];
 for(let i=0;i<90;i++){
   const x=i%6,y=Math.floor(i/6)%5,z=Math.floor(i/30);
   const dest=V((x-2.5)*.59+(rand()-.5)*.405,(y-2)*.50+.16*Math.sin(x*2+z)+(rand()-.5)*.29,(z-1)*.62+(rand()-.5)*.46);
   const start=dest.clone().multiplyScalar(1.72).add(V(rand()-.5,rand()-.5,rand()-.5));
   const phase=rand()*6.28,r=.118+.079*rand(),delay=rand()*2.9;
   sites.push({dest,start,pos:V(),phase,r,delay});
   for(const j of [x?i-1:-1,y?i-6:-1,z?i-30:-1]){
     if(j>=0&&dest.distanceTo(sites[j].dest)<.94)edges.push([i,j,.032+rand()*.043,rand()*2.3]);
   }
 }
 const group=new T.Group();root.add(group);
 function batch(geo,mat,n,order=0){
   const o=new T.InstancedMesh(geo,mat,n);o.frustumCulled=false;o.renderOrder=order;
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(o);return o;
 }
 const proteins=batch(new T.SphereGeometry(1,16,12),mat([.99,.847,.629],9),sites.length);
 const neck=new T.LatheGeometry([[-.5,1.68],[-.34,1.44],[-.21,1.15],[0,1],[.21,1.15],[.34,1.44],[.5,1.68]].map(([y,x])=>new T.Vector2(x,y)),8);
 const contacts=batch(neck,mat([.96,.75,.48],9),edges.length);
 const pools=Array.from({length:34},(_,i)=>({
   home:V((i%5-2)*.61+(rand()-.5)*.24,(Math.floor(i/5)%4-1.5)*.51,(i<20?.39:-.34)+.16*Math.sin(i)),
   phase:rand()*6.28,r:.067+rand()*.058
 }));
 const liquid=batch(new T.SphereGeometry(1,14,10),mat([.17,.764,.94],9),pools.length);
 // O ácido dissolve os agregados de fosfato de cálcio, que deixam as micelas.
 const mineral=batch(new T.SphereGeometry(1,8,6),mat([1,.8,.25],13),108);
 const salts=Array.from({length:108},(_,i)=>{
   const dir=V(rand()-.5,rand()-.5,rand()-.32).normalize();
   return {site:i%90,dir,start:52.2+rand()*2.6,size:.026+.017*rand(),reach:.5+.75*rand(),phase:rand()*6.28};
 });
 const o=new T.Object3D(),delta=V(),up=V(0,1,0);
 moves.push((t,low)=>{
   group.rotation.set(.12*Math.cos(t*.63),.18*Math.sin(t*.52),.11+.046*Math.sin(t*.79));
   for(let i=0;i<sites.length;i++){
     const {pos,dest,start,phase,r,delay}=sites[i],f=S(51+delay,57.5+delay,t);
     pos.lerpVectors(start,dest,f);
     pos.x+=(.175-.154*f)*Math.sin(phase+t*1.1);
     pos.y+=(.21-.185*f)*Math.cos(phase+.93*t);
     pos.z+=.11*(1-f)*Math.cos(phase+1.31*t);
     o.position.copy(pos);o.rotation.set(phase,.31*t,phase*.66);
     o.scale.set(r*1.13,r*.96,r);o.updateMatrix();proteins.setMatrixAt(i,o.matrix);
   }
   mineral.count=low?60:108;
   for(let i=0;i<mineral.count;i++){
     const {site,dir,start,size,reach,phase}=salts[i],a=sites[site],f=S(start,start+3.4,t);
     o.position.copy(a.pos).addScaledVector(dir,a.r*1.02+reach*f);
     o.position.x+=.12*f*Math.sin(t*1.4+phase);o.position.y+=.12*f*Math.cos(t*1.2+phase);
     o.scale.setScalar(size*(1+.35*f)*(1-S(57.2,60.4,t)));o.updateMatrix();mineral.setMatrixAt(i,o.matrix);
   }
   let n=0;
   for(const [i,j,r,delay] of edges){
     const a=sites[i].pos,b=sites[j].pos;
     delta.subVectors(b,a);
     const len=delta.length(),w=r*S(54.5+delay,60+delay,t)*(1-S(.9,1.35,len));
     if(w<.001)continue;
     o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(up,delta.normalize());
     o.scale.set(w,len,w);o.updateMatrix();contacts.setMatrixAt(n++,o.matrix);
   }
   contacts.count=n;
   for(let i=0;i<pools.length;i++){
     const {home,phase,r}=pools[i],free=1-S(53,61,t);
     o.position.copy(home);
     o.position.x+=(.36*free+.045)*Math.sin(phase+t*1.6);
     o.position.y+=(.41*free+.057)*Math.cos(phase+t*1.29);
     o.position.z+=.89*free;
     o.scale.setScalar(r);o.updateMatrix();liquid.setMatrixAt(i,o.matrix);
   }
   for(const b of [contacts,proteins,liquid,mineral])b.instanceMatrix.needsUpdate=true;
 });
 return t=>[...(t<57.5?[['Cálcio e fosfato',group.localToWorld(sites[44].pos.clone().addScaledVector(salts[44].dir,.12+salts[44].reach*S(salts[44].start,salts[44].start+3.4,t)))]]:[]),['Caseína',group.localToWorld(sites[73].pos.clone())],['Gel',group.localToWorld(sites[69].pos.clone())]];
}
