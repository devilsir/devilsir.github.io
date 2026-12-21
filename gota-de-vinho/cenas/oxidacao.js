import {T,V,S,mix} from './base.js';
import {studio} from './atelier.js';
import {medium} from './meio.js';
export function create(root,base){
 const haze=medium(root,base,1),{material:mat,ball,cyl}=studio(root,base);
 const group=new T.Group();root.add(group);
 const body=mat([.17,.82,.67],13),oxygen=mat([1,.88,.67],13),bond=mat([.82,.62,.4],4);
 const atoms=[[-.86,-.19,0],[0,.22,0],[.76,-.26,0],[-.08,1.58,-.9]].map(([x,y,z],i)=>ball(group,i>1?oxygen:body,x,y,z,i>1?.235:.324));
 const links=[[0,1],[1,2],[1,2],[1,3]].map(([a,b])=>[a,b,cyl(group,bond,.058,1)]);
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
   return {target:V(0,0,0),dist:(6.11+.31*Math.sin(t*.57)+.59*S(40,42,t))*Math.max(1,.91/aspect),yaw:.3*Math.sin(t*.62),pitch:.13*Math.sin(t*.67),
   points:[[acid>.55?'Ácido acético':aldehyde>.5?'Acetaldeído':'Etanol',atoms[0].getWorldPosition(V())],['Oxigênio',atoms[2].getWorldPosition(V())]]};
 };
}
