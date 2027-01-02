import * as THREE from 'three';
const V=new THREE.Vector3(),N=new THREE.Vector3(),normal=new THREE.Matrix3();
export const overlaps=(a,b,p=0)=>a[0]<b[2]+p&&a[2]>b[0]-p&&a[1]<b[3]+p&&a[3]>b[1]-p;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function footprint(lote,transform=new THREE.Matrix4()){
 const b=[Infinity,Infinity,-Infinity,-Infinity];let height=-Infinity;
 for(const q of Object.values(lote.buf))for(let i=0;i<q.p.length;i+=3){
  V.fromArray(q.p,i).applyMatrix4(transform);b[0]=Math.min(b[0],V.x);b[1]=Math.min(b[1],V.z);b[2]=Math.max(b[2],V.x);b[3]=Math.max(b[3],V.z);height=Math.max(height,V.y);
 }
 return {box:b,height};
}
export function appendLote(dst,src,transform){
 normal.getNormalMatrix(transform);
 for(const [key,q] of Object.entries(src.buf)){
  const b=dst.buf[key],base=b.p.length/3;
  for(let i=0;i<q.p.length;i+=3){V.fromArray(q.p,i).applyMatrix4(transform);N.fromArray(q.n,i).applyMatrix3(normal).normalize();b.p.push(V.x,V.y,V.z);b.n.push(N.x,N.y,N.z);dst.min.min(V);dst.max.max(V);}
  for(const x of q.u)b.u.push(x);for(const x of q.c)b.c.push(x);for(const x of q.s)b.s.push(x);for(const x of q.i)b.i.push(x+base);for(const x of q.b)b.b.push(x);
 }
}
export function streetSurfaces(l,access,R0){
 const road=[[-R0,l.z,R0,l.far],...access.lanes.map(r=>[r.x-1.3,r.start,r.x+1.3,r.end])];
 const p=access.parking;road.push([p.x-p.w/2,p.z-p.h/2,p.x+p.w/2,p.z+p.h/2],[p.x+p.w/2,p.z-1.3,access.lanes[0].x-1.3,p.z+1.3]);
 const walk=[[-R0,l.z-1.17,R0,l.z-.07],[-R0,l.far+.07,R0,l.far+2.2],...access.lanes.flatMap(r=>[[r.x-2.35,r.start,r.x-1.31,r.end],[r.x+1.31,r.start,r.x+2.35,r.end]])];
 return {road,walk,district:[l.district.x0,l.district.z0,l.district.x1,l.district.z1]};
}
const segBox=(a,b,p=.45)=>[Math.min(a[0],b[0])-p,Math.min(a[1],b[1])-p,Math.max(a[0],b[0])+p,Math.max(a[1],b[1])+p];
const point=(m,x,z)=>{V.set(x,0,z).applyMatrix4(m);return [V.x,V.z];};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function connect(start,walk,blocked){
 const targets=walk.map(q=>q[2]-q[0]>q[3]-q[1]?[clamp(start[0],q[0]+.45,q[2]-.45),(q[1]+q[3])/2]:[(q[0]+q[2])/2,clamp(start[1],q[1]+.45,q[3]-.45)]).sort((a,b)=>dist(start,a)-dist(start,b));
 for(const end of targets){
  for(const middle of [[end[0],start[1]],[start[0],end[1]]]){
   const p=[start,middle,end].filter((x,i,a)=>!i||dist(x,a[i-1])>.015);
   if(p.length<2)continue;
   const seg=p.slice(1).map((x,i)=>segBox(p[i],x));
   if(!seg.some(box=>blocked.some(q=>overlaps(box,q,.04))))return {points:p,segments:seg};
  }
 }
 return null;
}
export function createUrbanClearance(l,access,{R0,w,h,ext,lake}){
 const surfaces=streetSurfaces(l,access,R0),{road,walk,district}=surfaces;
 const lakeBox=[lake.x0,lake.z0,lake.x1,lake.z1],siteBox=[-w/2-1.6,-h/2-1.6,w/2+ext+1.6,h/2+1.6],records=[],paths=[],rejected=[];
 const fixed=[...road,...walk,district,lakeBox,siteBox];
 const blocked=()=>[...fixed,...records.map(r=>r.box),...paths];
 const canPlace=box=>box.every(Number.isFinite)&&!blocked().some(q=>overlaps(box,q,.20));
 const record=(lote,transform,kind,options={})=>{
  const f=footprint(lote,transform),box=f.box;
  if(options.roadOnly){if(road.some(q=>overlaps(box,q,.05))){rejected.push({kind,box,why:'rua'});return null;}const item={...f,kind,route:null};records.push(item);return item;}
  if(!canPlace(box)){rejected.push({kind,box,why:'área reservada'});return null;}
  let route=null,apron=null;
  if(options.access){
   const z=lote.max.z+.68,x=options.frontX||0,start=point(transform,x,z);
   const front=point(transform,x,options.frontZ??lote.max.z),half=options.frontWidth?options.frontWidth/2:.49;
   const corners=[point(transform,x-half,options.frontZ??lote.max.z),point(transform,x+half,options.frontZ??lote.max.z),point(transform,x-half,z),point(transform,x+half,z)];
   apron=[Math.min(...corners.map(p=>p[0]))-.08,Math.min(...corners.map(p=>p[1]))-.08,Math.max(...corners.map(p=>p[0]))+.08,Math.max(...corners.map(p=>p[1]))+.08];
   const obstacles=[...road,lakeBox,siteBox,district,...records.map(r=>r.box),box];
   route=connect(start,walk,obstacles);
   if(!route||[...road,lakeBox,siteBox,district,...records.map(r=>r.box)].some(q=>overlaps(apron,q,.10))){
    rejected.push({kind,box,why:'sem acesso seguro'});return null;
   }
  }
  const item={...f,kind,route,apron};records.push(item);
  if(route){paths.push(apron,...route.segments);}
  return item;
 };
 return {surfaces,records,paths,rejected,record,canPlace,reserved:(x,z,p=0)=>blocked().some(q=>overlaps([x-p,z-p,x+p,z+p],q)),drawPath(k,item,material){if(item?.route)for(const q of [item.apron,...item.route.segments])k.chao(...q,-.065,material);}};
}
