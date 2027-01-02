import * as THREE from 'three';
import {Lote} from './lote.js';
import {P,tinta,luz} from './models3d.js';
import {animar} from './pessoas.js';
import {contactHand} from './hand-contact.js';

export function bikeLane(l){return {x0:-l.lim+3,x1:l.dogX1-2.1,z:l.far+1.80};}
export function drawBikeLane(k,l){
 const b=bikeLane(l);
 k.chao(b.x0-.7,b.z-.29,b.x1+.7,b.z+.29,-.057,{c:0x778b80,r:.94});
 for(let x=b.x0;x<b.x1;x+=2.2)k.chao(x,b.z-.025,x+.7,b.z+.025,-.054,{c:0xd6e5d7,r:.9});
 for(const z of [b.z-.29,b.z+.29])k.chao(b.x0-.7,z,b.x1+.7,z+.025,-.054,P.branco);
}
function mesh(R,g,k){k.malhas(R,g,0,2);return g;}
export function bikeModel(R,person,point){
 const g=new THREE.Group(),k=new Lote(),m=tinta(0xc35735,.32,.22),tube=(a,b,r,c=m)=>k.tubo([a,b],r,c,{tensao:0,n:3,seg:6});
 const a=[0,.255,-.42],b=[0,.255,.42],c=[0,.33,-.05],d=[0,.66,-.16],e=[0,.63,.30];
 for(const [p,q] of [[a,d],[a,c],[c,d],[c,e],[d,e],[e,b]])tube(p,q,.025);
 tube([0,.47,-.16],[0,.70,-.16],.023,P.aco);k.caixa(.18,.045,.23,P.grafite,0,.68,-.17,{b:.014});
 tube(e,[0,.77,.27],.023,P.aco);tube([-.16,.735,.27],[.16,.735,.27],.012,P.grafite);for(const s of [-1,1])tube([s*.16,.735,.27],[s*.25,.735,.27],.004,P.borracha);
 k.caixa(.06,.05,.09,luz(0xffe4b4,2),0,.66,.35,{b:.004});
 k.caixa(.055,.045,.07,luz(0xec3636,1.4),0,.69,-.30,{b:.004});
 mesh(R,g,k);const wheels=[];
 for(const z of [-.42,.42]){
  const w=new THREE.Group(),q=new Lote();q.toro(.235,.022,P.borracha,0,0,0,{ry:Math.PI/2,s1:6,s2:20});q.toro(.201,.008,P.aco,0,0,0,{ry:Math.PI/2,s1:4,s2:20});
  for(let i=0;i<8;i++){const angle=i*Math.PI/4;q.caixa(.012,.395,.012,P.aco,0,-.198,0,{rx:angle,b:0});}
  q.cil(.033,.033,.10,P.grafite,0,-.05,0,8,{rz:Math.PI/2,b:0});mesh(R,w,q);w.position.set(0,.257,z);g.add(w);wheels.push(w);
 }
 const crank=new THREE.Group(),ck=new Lote();
 for(const side of [-1,1]){ck.caixa(.025,.14,.025,P.aco,side*.12,side>0?0:-.14,0,{b:0});ck.caixa(.09,.025,.075,P.grafite,side*.15,side*.14-.012,0,{b:0});}
 mesh(R,crank,ck);crank.position.set(0,.33,-.05);g.add(crank);
 const rider=person.g;g.add(rider);rider.position.set(0,0,-.13);animar(rider,'pedala',0,1,{pedal:0});if(person.gc)person.gc.visible=false;
 g.position.set(point.x0,-.055,point.z);
 return {g,wheels,crank,rider,lane:point,x:point.x0,dir:1,travel:0,turn:0};
}
export function tickBike(b,dt,t,weather,day,reduce=false){
 if(!b||dt<=0)return;
 b.g.visible=day&&Math.max(weather.chuva||0,weather.neve||0,weather.areia||0,weather.cheia||0,weather.vento||0)<.45;
 if(!b.g.visible)return;
 const pace=reduce?1.65:2.4;let distance=Math.min(pace*dt, b.dir>0?b.lane.x1-b.x:b.x-b.lane.x0);
 if(distance<=1e-6){b.turn+=dt;if(b.turn>.65){b.dir*=-1;b.turn=0;}}else{b.x+=b.dir*distance;b.travel+=distance;}
 b.g.position.x=b.x;b.g.rotation.y=b.dir*Math.PI/2;
 for(const w of b.wheels)w.rotation.x=b.travel/.257;b.crank.rotation.x=b.travel*3.7;
 animar(b.rider,'pedala',t,dt,{pedal:b.crank.rotation.x,reduce});b.g.updateMatrixWorld(true);for(const side of [-1,1])contactHand(b.rider,side,b.g.localToWorld(new THREE.Vector3(side*.208,.735,.27)),new THREE.Vector3(1,0,0).transformDirection(b.g.matrixWorld));
}
export function rowerModel(R,boat,person){
 const rider=person.g;boat.add(rider);rider.position.set(.10,.08,0);rider.rotation.y=-Math.PI/2;
 if(person.gc)person.gc.visible=false;
 const oars=[];
 for(const s of [-1,1]){const g=new THREE.Group(),k=new Lote();k.caixa(.024,.024,.55,P.madeira,0,-.012,s*.16,{b:.004});k.caixa(.12,.028,.28,P.carvalho,0,-.014,s*.48,{b:.012});mesh(R,g,k);g.position.set(.02,.24,s*.17);boat.add(g);oars.push({g,s});}
 const vest=new Lote(),v=new THREE.Group();vest.caixa(.28,.23,.13,tinta(0xe9a543,.8),0,-.13,.065,{b:.024});mesh(R,v,vest);rider.userData.ossos[1].add(v);v.position.y=.25;
 return {rider,oars,clock:0};
}
export function tickRower(boat,rower,lake,dt,t,level,weather,day,reduce=false){
 if(!rower)return false;
 if(dt<=0)return rower.rider.visible;
 const depthOkay=rower.depthOkay??(rower.depthOkay=!lake.depthAt||Array.from({length:32},(_,i)=>{const a=i*Math.PI/16;return lake.depthAt(lake.cx+Math.cos(a)*lake.rx*.29,lake.cz+Math.sin(a)*lake.rz*.25)>1.0;}).every(Boolean));
 const safe=day&&level>=64&&depthOkay&&Math.max(weather.chuva||0,weather.neve||0,weather.areia||0,weather.cheia||0,weather.vento||0,weather.raio||0)<.28;
 rower.rider.visible=safe;for(const o of rower.oars)o.g.visible=safe;
 if(!safe)return false;
 rower.clock+=dt*(reduce?.55:1);const p=rower.clock*.23;
 boat.position.x=lake.cx+Math.cos(p)*lake.rx*.29;boat.position.z=lake.cz+Math.sin(p)*lake.rz*.25;
 boat.rotation.y=Math.atan2(-Math.cos(p)*lake.rz*.25,-Math.sin(p)*lake.rx*.29);
 for(const o of rower.oars){o.g.rotation.y=o.s*(.55+Math.sin(rower.clock*2.8)*.40);o.g.rotation.z=o.s*Math.cos(rower.clock*2.8)*.13;}
 animar(rower.rider,'rema',t,dt,{stroke:rower.clock*2.8,reduce});
 return true;
}
