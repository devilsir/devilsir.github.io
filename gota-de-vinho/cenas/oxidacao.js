import {T,V,S,mix} from './base.js';
import {studio} from './atelier.js';
import {medium} from './meio.js';
import {electrons} from './cofatores.js';
export function create(root,base){
 const haze=medium(root,base,1),{material:mat,ball,cyl}=studio(root,base);
 const group=new T.Group();root.add(group);
 const body=mat([.17,.82,.67],13),oxygen=mat([1,.88,.67],13),bond=mat([.82,.62,.4],4);
 const atoms=[[-.86,-.19,0],[0,.22,0],[.76,-.26,0],[-.08,1.58,-.9]].map(([x,y,z],i)=>ball(group,i>1?oxygen:body,x,y,z,i>1?.235:.324));
 const links=[[0,1],[1,2],[1,2],[1,3]].map(([a,b])=>[a,b,cyl(group,bond,.058,1)]);
 // Duas oxidações de dois elétrons cada. Os quatro reduzem um O₂ a duas águas.
 const flow=electrons(root,base,4),air=new T.Group();root.add(air);
 const pale=mat([.9,.96,1],13),water=mat([.42,.77,1],13),ends=[-1,1].map(s=>{
   const g=new T.Group();air.add(g);
   const dry=ball(g,oxygen,0,0,0,.235),wet=ball(g,water,0,0,0,.235);
   const hs=[-1,1].map(k=>ball(g,pale,k*.21,.17,.03,.12));
   return {g,s,dry,wet,hs};
 });
 const twin=[-1,1].map(()=>cyl(air,bond,.05,1));
 const origin=V(),goal=V();
 const direction=V(),up=V(0,1,0);
 return(t,aspect,low)=>{
   haze(low);
   const start=S(30.3,35,t),aldehyde=S(36,39.7,t),acid=S(41.1,45.3,t),end=S(49,54,t);
   group.rotation.set(.23*Math.cos(t*.6),.42*Math.sin(t*.7),.24*Math.cos(t*.83)-.12);
   group.position.y=-.054-.192*acid+.073*Math.sin(t);
   group.scale.setScalar((.23+.77*start)*(1-.77*end));
   const attach=S(41.2,44.5,t);
   atoms[3].position.set(.071+.52*(1-attach),mix(1.16,1.01,attach),-.53*(1-attach));
   atoms[3].visible=attach>0;
   atoms[3].scale.setScalar(.236*attach);
   for(let j=0;j<links.length;j++){
     const [a,b,o]=links[j],u=atoms[a].position,v=atoms[b].position;
     direction.subVectors(v,u);o.position.lerpVectors(u,v,.5);
     if(j===1||j===2)o.position.addScaledVector(V(-direction.y,direction.x,0).normalize(),(j===1?-1:1)*.084*aldehyde);
     const scale=j===3?S(.31,.94,attach):j===2?aldehyde*.63:j===1?1-.37*aldehyde:1;
     o.visible=scale>.001;o.scale.set(scale,direction.length(),scale);o.quaternion.setFromUnitVectors(up,direction.normalize());
   }
   const wide=S(.8,1.15,aspect),arrive=S(33.6,36,t),leave=S(47.6,50,t),part=S(45.4,47.3,t);
   air.position.set(mix(.15,2.1,wide),mix(-1.95,.62,wide)+.08*Math.sin(t*1.3),.2);
   air.position.x+=(1-arrive)*1.6;air.scale.setScalar(Math.max(.001,arrive*(1-leave)));air.visible=air.scale.x>.01;
   air.rotation.set(.2*Math.sin(t*.7),.3*Math.cos(t*.6),.35+.15*Math.sin(t*.8));
   for(const {g,s,dry,wet,hs} of ends){
     g.position.x=s*(.27+.27*part);g.rotation.z=s*.5*part;
     dry.visible=part<.5;wet.visible=!dry.visible;
     for(const h of hs)h.scale.setScalar(.12*S(.3,.9,part));
   }
   twin.forEach((o,i)=>{o.rotation.z=Math.PI/2;o.position.y=(i-.5)*.13;const w=1-S(0,.35,part);o.visible=w>.01;o.scale.set(w,.5,w)});
   for(let i=0;i<4;i++){
     const first=i<2,f=first?S(36.6+i*.25,39.3+i*.25,t):S(41.9+i*.2,44.3+i*.2,t);
     atoms[first?1:0].getWorldPosition(origin).lerp(atoms[1].getWorldPosition(goal),.7);root.worldToLocal(origin);
     goal.copy(air.position);
     flow.set(i,origin,goal,f,t+i,S(first?36.2:41.4,first?37:42.2,t)*(1-S(45.5,46.5,t))*arrive,.45);
   }
   return {target:V(.42*wide*arrive*(1-leave),-.45*(1-wide)*arrive*(1-leave),0),dist:(6.11+.95*arrive*(1-leave)+.31*Math.sin(t*.57)+.59*S(40,42,t))*Math.max(1,.91/aspect),yaw:.3*Math.sin(t*.62),pitch:.13*Math.sin(t*.67),
   points:[[acid>.55?'Ácido acético':aldehyde>.5?'Acetaldeído':'Etanol',atoms[0].getWorldPosition(V())],['Oxigênio',atoms[2].getWorldPosition(V())],...(air.visible?[[part<.5?'Oxigênio do ar':'Água formada',air.position]]:[]),...(t>36.8&&t<45?[['Elétrons',flow.items[t<41?0:2].position]]:[])]};
 };
}
