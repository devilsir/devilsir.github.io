import * as THREE from 'three';
import {handDetail} from './hand-details.js';
export {faceProfile,faceSurface,sampledFaceSurface,headSurface,eyePatch,mouthPatch,earShape,noseDetails,beardPatch,ageDetails,lipAnchor} from './face-refinement.js';
const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
export const handMesh=handDetail;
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
export function morphNormals(count,patches){const a=new Float32Array(count*3);for(const q of patches)if(q.normalDelta)a.set(q.normalDelta,q.start*3);return new THREE.BufferAttribute(a,3);}
export function blinkEnvelope(t,offset){
 const x=((t+offset)%4.7+4.7)%4.7;
 const bounce=c=>Math.max(0,1-Math.abs(x-c)/.105);
 return Math.max(smooth(0,1,bounce(4.18)),offset%2<1?smooth(0,1,bounce(4.46)):0);
}
