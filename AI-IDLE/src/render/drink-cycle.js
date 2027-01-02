import * as THREE from 'three';
import {Lote} from './lote.js';
import {P} from './models3d.js';
import {contactHand} from './hand-contact.js';
import {lipAnchor} from './person-anatomy.js';
const V=(...a)=>new THREE.Vector3(...a),Q=()=>new THREE.Quaternion(),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
export const DRINK_CYCLE=6.8;
export const CUP_GRIP=Object.freeze([.065,.043,0]),CUP_RIM=Object.freeze([0,.061,.029]),CUP_BOTTOM=-.01;
export function drinkFrame(elapsed){
 const cycles=Math.max(0,Math.floor(elapsed/DRINK_CYCLE)),t=((elapsed%DRINK_CYCLE)+DRINK_CYCLE)%DRINK_CYCLE;
 if(t<.65)return {phase:'rest',reach:0,grip:.13,lift:0,sip:0,cycles,consumed:0,t};
 if(t<1.48)return {phase:'reach',reach:ease((t-.65)/.83),grip:.13,lift:0,sip:0,cycles,consumed:0,t};
 if(t<1.82)return {phase:'grasp',reach:1,grip:.13+.87*ease((t-1.48)/.34),lift:0,sip:0,cycles,consumed:0,t};
 if(t<2.83)return {phase:'lift',reach:1,grip:1,lift:ease((t-1.82)/1.01),sip:0,cycles,consumed:0,t};
 if(t<3.73)return {phase:'sip',reach:1,grip:1,lift:1,sip:ease((t-2.83)/.9),cycles,consumed:ease((t-2.83)/.9),t};
 if(t<4.83)return {phase:'lower',reach:1,grip:1,lift:1-ease((t-3.73)/1.1),sip:1-ease((t-3.73)/1.1),cycles,consumed:1,t};
 if(t<5.18)return {phase:'release',reach:1,grip:1-.87*ease((t-4.83)/.35),lift:0,sip:0,cycles,consumed:1,t};
 if(t<5.95)return {phase:'withdraw',reach:1-ease((t-5.18)/.77),grip:.13,lift:0,sip:0,cycles,consumed:1,t};
 return {phase:'rest',reach:0,grip:.13,lift:0,sip:0,cycles,consumed:1,t};
}
export const drinkBusy=t=>drinkFrame(t).phase!=='rest';
export function createDrinkMug(R,parent,p,yaw=0,color=0xe6e3d9){
 const g=new THREE.Group(),k=new Lote(),cer={...P.ceramica,c:color,l:'ceramic'},inside={...cer,k:.82};
 k.loft([[-.01,.024,.024],[-.007,.027,.027],[.014,.030,.030],[.055,.032,.032],[.06,.032,.032],[.063,.031,.031],[.063,.028,.028],[.060,.0275,.0275],[.053,.0275,.0275],[.004,.022,.022]],cer,0,0,0,18,{tampa:false});
 k.cil(.024,.024,.006,cer,0,-.010,0,18,{b:0});k.cil(.022,.022,.004,inside,0,.002,0,18,{b:0});
 k.tubo([[.030,.043,0],[.056,.043,0],[.092,.043,0],[.098,.025,0],[.095,.003,0],[.057,-.002,0],[.027,.003,0]],.0037,cer,{n:15,seg:7,tensao:0});
 k.malhas(R,g,0,2);
 const lk=new Lote(),disk=new THREE.CircleGeometry(.0254,24);disk.rotateX(-Math.PI/2);lk.geo(disk,{c:0x573526,r:.24,l:'ceramic'},0,0,0,{uv:.06});const fluid=lk.malhas(R,g,0,2).op;
 fluid.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);fluid.geometry.attributes.normal.setUsage(THREE.DynamicDrawUsage);
 g.position.copy(p);g.rotation.y=yaw;parent.add(g);g.userData.drink={rest:p.clone(),rot:g.quaternion.clone(),fluid,fill:.039,phase:'rest',held:false,progress:0};updateLiquid(g,.039);return g;
}
function updateLiquid(mug,fill){
 const d=mug.userData.drink,fluid=d.fluid,world=mug.getWorldQuaternion(Q()),up=V(0,1,0).applyQuaternion(world.invert()),p=fluid.geometry.attributes.position,n=fluid.geometry.attributes.normal,slope=Math.hypot(up.x,up.z)/Math.max(.3,up.y),center=Math.max(.009,Math.min(fill,.057-.0254*slope));
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=center-(up.x*x+up.z*z)/Math.max(.3,up.y);p.setY(i,Math.max(.005,Math.min(.059,y)));n.setXYZ(i,up.x,up.y,up.z);}
 p.needsUpdate=n.needsUpdate=true;d.fill=center;
}
export function restDrinkMug(mug){
 if(!mug)return;const d=mug.userData.drink;if(d.phase==='rest'&&mug.position.distanceToSquared(d.rest)<1e-12)return;mug.position.copy(d.rest);mug.quaternion.copy(d.rot);mug.updateMatrixWorld(true);d.phase='rest';d.held=false;updateLiquid(mug,d.fill);
}
const cubic=(a,b,c,d,t)=>a.clone().multiplyScalar((1-t)**3).addScaledVector(b,3*(1-t)**2*t).addScaledVector(c,3*(1-t)*t*t).addScaledVector(d,t**3);
export function poseDrinking(actor,mug,elapsed,dt){
 if(!mug||dt<=0)return;const d=mug.userData.drink,frame=drinkFrame(elapsed),parent=mug.parent;
 actor.updateMatrixWorld(true);parent.updateMatrixWorld(true);
 const restP=parent.localToWorld(d.rest.clone()),restQ=parent.getWorldQuaternion(Q()).multiply(d.rot),head=actor.userData.ossos[2];
 const mouth=head.localToWorld(V(...lipAnchor(actor.userData.malha.geometry.userData.faceProfile))),forward=V(0,0,1).transformDirection(actor.matrixWorld),side=V(-1,0,0).transformDirection(actor.matrixWorld);
 const sipQ=restQ.clone().multiply(Q().setFromAxisAngle(V(1,0,0),.47)),rim=V(...CUP_RIM).applyQuaternion(sipQ),sipP=mouth.clone().addScaledVector(forward,.004).sub(rim);
 const t=frame.lift,worldP=t===0?restP:cubic(restP,restP.clone().add(V(0,.23,0)),sipP.clone().addScaledVector(forward,.12).addScaledVector(side,.035),sipP,t);
 const worldQ=restQ.clone().slerp(sipQ,ease(t));
 mug.position.copy(parent.worldToLocal(worldP));mug.quaternion.copy(parent.getWorldQuaternion(Q()).invert().multiply(worldQ));mug.updateMatrixWorld(true);
 if(frame.reach>0){
  const actual=mug.localToWorld(V(...CUP_GRIP)),ax=V(1,0,0).transformDirection(mug.matrixWorld),upper=actor.userData.ossos[5],lower=actor.userData.ossos[6],baseUpper=upper.quaternion.clone(),baseLower=lower.quaternion.clone();
  contactHand(actor,-1,actual,ax);
  if(frame.reach<1){upper.quaternion.copy(baseUpper.slerp(upper.quaternion,frame.reach));lower.quaternion.copy(baseLower.slerp(lower.quaternion,frame.reach));actor.updateMatrixWorld(true);}

 }
 d.phase=frame.phase;d.progress=frame.t;d.held=frame.lift>0;d.grip=frame.grip;d.lip=mouth.toArray();d.restWorld=restP.toArray();d.handle=mug.localToWorld(V(...CUP_GRIP)).toArray();
 updateLiquid(mug,Math.max(.014,.039-.004*(frame.cycles+frame.consumed)));
 return frame;
}
