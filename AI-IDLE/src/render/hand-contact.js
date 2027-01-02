import * as THREE from 'three';
const V=(...a)=>new THREE.Vector3(...a),Q=()=>new THREE.Quaternion(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const GRIP=Object.freeze([0,-.219,.021]),KEY_CONTACT=Object.freeze([0,-.238,.010]);
export function gripWorld(actor,side,anchor=GRIP){const b=actor.userData.ossos[side===1?4:6];actor.updateMatrixWorld(true);return b.localToWorld(V(...anchor));}
const localQuat=(bone,q)=>bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(q));
export function contactHand(actor,side,target,axis,anchor=GRIP,palmDown=false){
 const u=actor.userData,b=u.ossos,upper=b[side===1?3:5],lower=b[side===1?4:6],A=V(...anchor);actor.updateMatrixWorld(true);
 const shoulder=upper.getWorldPosition(V()),oldElbow=lower.getWorldPosition(V()),scale=upper.getWorldScale(V()).x,L=lower.position.length()*scale,H=A.length()*scale;
 const dir=target.clone().sub(shoulder),raw=dir.length();if(raw<1e-5||!Number.isFinite(raw))return false;dir.normalize();
 const d=clamp(raw,Math.abs(L-H)+.001*scale,L+H-.001*scale),point=shoulder.clone().addScaledVector(dir,d);
 const mid=(L*L-H*H+d*d)/(2*d),height=Math.sqrt(Math.max(0,L*L-mid*mid));
 let pole=oldElbow.clone().sub(shoulder);pole.addScaledVector(dir,-pole.dot(dir));
 if(pole.lengthSq()<1e-7)pole=V(0,-1,0).addScaledVector(dir,dir.y);
 if(pole.lengthSq()<1e-7)pole=V(1,0,0).addScaledVector(dir,-dir.x);
 pole.normalize();
 if(axis&&height>1e-5){const a=axis.clone().normalize(),proj=a.clone().addScaledVector(dir,-a.dot(dir)),len=proj.length();if(len>1e-5){proj.divideScalar(len);const q=clamp((d-mid)*a.dot(dir)/(height*len),-1,1),orth=dir.clone().cross(proj).normalize();if(orth.dot(pole)<0)orth.negate();pole=proj.multiplyScalar(q).addScaledVector(orth,Math.sqrt(Math.max(0,1-q*q)));}}
 const elbow=shoulder.clone().addScaledVector(dir,mid).addScaledVector(pole,height);
 const uq=upper.getWorldQuaternion(Q()),original=lower.position.clone().normalize().applyQuaternion(uq),next=elbow.clone().sub(shoulder).normalize();uq.premultiply(Q().setFromUnitVectors(original,next));localQuat(upper,uq);actor.updateMatrixWorld(true);
 const actualElbow=lower.getWorldPosition(V()),fore=point.clone().sub(actualElbow).normalize(),lq=lower.getWorldQuaternion(Q()),origin=A.clone().normalize().applyQuaternion(lq);
 lq.premultiply(Q().setFromUnitVectors(origin,fore));
 if(axis){const want=axis.clone().addScaledVector(fore,-axis.dot(fore)),have=V(1,0,0).applyQuaternion(lq);have.addScaledVector(fore,-have.dot(fore));if(want.lengthSq()>1e-6&&have.lengthSq()>1e-6){want.normalize();have.normalize();const theta=Math.atan2(fore.dot(have.clone().cross(want)),clamp(have.dot(want),-1,1));lq.premultiply(Q().setFromAxisAngle(fore,theta));}}
 if(palmDown&&V(0,0,1).applyQuaternion(lq).y>0)lq.premultiply(Q().setFromAxisAngle(fore,Math.PI));
 localQuat(lower,lq);actor.updateMatrixWorld(true);return Math.abs(raw-d)<.004*scale;
}
export function surfaceGap(actor,side,keys,mouse,stride=3){
 const u=actor.userData,m=u.malha,geo=m.geometry,p=geo.attributes.position,dp=geo.morphAttributes.position[2],grip=m.morphTargetInfluences[2]||0,b=u.ossos[side===1?4:6],ref=mouse?keys.mouse:keys.center,wx=mouse?.026:.16,wz=mouse?.038:.052,plane=ref.y-(mouse?.008:.007),v=V(),d=V();let min=Infinity;
 for(const part of geo.userData.accessories||[])if(part.side===side&&(part.name.startsWith('finger')||part.name==='thumb'||part.name==='palm')){
  for(let i=part.start;i<part.start+part.count;i+=stride){
   v.set(p.getX(i)-side*.185+dp.getX(i)*grip,p.getY(i)-.86+dp.getY(i)*grip,p.getZ(i)+dp.getZ(i)*grip).applyMatrix4(b.matrixWorld);
   d.copy(v).sub(ref);const x=Math.abs(d.dot(keys.axis)),z=Math.abs(d.dot(keys.front));if(x<wx&&z<wz){const depression=mouse?.012*Math.max(0,x/wx-.50,z/wz-.58):0;min=Math.min(min,v.y-plane+depression);}
  }
 }
 return min;
}
export function contactKeyboard(actor,keys,t,action){
 if(!keys)return;
 const x=keys.axis.clone(),front=keys.front.clone(),right=action&&['move','click','drag'].includes(action.action),targets=[];
 for(const side of [-1,1]){
  const target=side===-1&&right?keys.mouse.clone():keys.center.clone().addScaledVector(x,side*.079+.010*Math.sin(t*8+side));
  if(!right||side===1)target.addScaledVector(front,.014*Math.sin(t*7+side));
  targets.push({side,target,anchor:side===-1&&right?GRIP:KEY_CONTACT});
 }
 const u=actor.userData,b=u.ossos;if(u.contactKeys!==keys){u.contactKeys=keys;u.contactLift={};}actor.updateMatrixWorld(true);
 for(let i=0;i<5;i++){const excess=Math.max(...targets.map(({side,target,anchor})=>{const shoulder=b[side===1?3:5],elbow=b[side===1?4:6],scale=shoulder.getWorldScale(V()).x;return shoulder.getWorldPosition(V()).distanceTo(target)-(elbow.position.length()+V(...anchor).length())*scale;}));if(excess<.001||b[1].rotation.x>.43)break;b[1].rotation.x+=.075;actor.updateMatrixWorld(true);}
 for(const {side,target,anchor} of targets){
  const mouse=side===-1&&right,cacheKey=side+':'+(mouse?'mouse':'key'),initial=target.y;target.y+=u.contactLift[cacheKey]||0;
  for(let attempt=0;attempt<4;attempt++){
   contactHand(actor,side,target,x,anchor,true);let gap=surfaceGap(actor,side,keys,mouse,attempt>1?1:3);if(!Number.isFinite(gap))break;if(Math.abs(gap-.003)<.0015){gap=surfaceGap(actor,side,keys,mouse,1);if(Math.abs(gap-.003)<.0015)break;}
   target.y+=clamp(.003-gap,-.018,.040);
  }
  u.contactLift[cacheKey]=clamp(target.y-initial,-.03,.09);
 }

}
