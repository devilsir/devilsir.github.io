import {T,mesh,shader,V,uniform,rng,S,mix} from './base.js';
import {medium} from './meio.js';
import {electrons,carrier,currency} from './cofatores.js';
import {paired,partner} from './dissacarideo.js';
// Esqueleto de carbonos e oxigênios. Os hidrogênios são omitidos.
const glucose=[
 [[.49,.28,0],[0,.56,.09],[-.49,.28,0],[-.49,-.28,.08],[0,-.56,0],[.49,-.28,.08],
  [-.93,.56,.1],[-1.36,.29,.21],[-.91,-.52,-.13],[0,-1,.12],[.91,-.5,-.06],[.91,.51,.17]],
 [1,7,8,9,10,11],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[2,6],[6,7],[3,8],[4,9],[5,10],[0,11]]
];
const pyruvate=[[[-.61,-.15,0],[-.09,.13,.05],[.43,-.15,0],[-.09,.66,.08],[.89,.1,.04],[.43,-.67,-.05]],
 [3,4,5],[[0,1],[1,2],[1,3,2],[2,4,2],[2,5]]];
const aldehyde=[[[-.52,-.14,0],[0,.15,0],[.46,-.11,0]],[2],[[0,1],[1,2,2]]];

const carbon=[[[-.42,0,0],[0,0,0],[.42,0,0]],[0,2],[[0,1,2],[1,2,2]]];
const ball=`
 uniform vec3 hue;
 void main(){
   vec3 N=normalize(n),V=normalize(v);
   vec3 L=normalize(vec3(.5,.82,.38));float a=dot(N,L),f=abs(dot(N,V));
   float key=dot(reflect(-V,N),L);
   vec3 c=hue*(.38+.55*max(0.,a)+.32*(1.-f));
   c+=hue*bell(a+.59,.24)*.55;
   c+=vec3(.98,.91,.74)*(.76*bell(1.-key,.036)+.27*bell(1.-key,.17));
   c+=mix(hue,vec3(1.),.39)*(.96*bell(f,.26)+.29*bell(f-.38,.053)*max(0.,a));
   gl_FragColor=vec4(grain(c),1.);
 }`;
export function create(root,base,product){
 const phase=({hidromel:1.8,cachaca:3.2,pao:4.6,leite:.8,queijo:4})[product]||0;
 const dairy=product==='leite'||product==='queijo';
 const env=medium(root,base,1);
 const sphere=new T.SphereGeometry(1,32,22),stick=new T.CylinderGeometry(.041,.041,1,12);
 const mat=hue=>shader({...base,hue:uniform(V(...hue))},ball);
 const ivory=mat([1,.86,.67]),bond=mat([.78,.58,.41]);
 // Cada átomo desenhado tem uma identidade contínua. O esquema acompanha os
 // carbonos e omite hidrogênios e os intermediários da glicólise.
 const teal=V(.11,.91,.81),gold=V(1,.51,.085),pink=V(1,.225,.32),violet=V(.71,.4,1),blue=V(.075,.79,1);
 const carbonBody=mat(gold.toArray()),carbonGas=mat(gold.toArray());
 const atoms=glucose[0].map((_,i)=>{
   const O=glucose[1].includes(i);
   const o=mesh(root,sphere,O?ivory:([3,4].includes(i)?carbonGas:carbonBody));
   return {o,r:O?.157:.224};
 });
 const sticks=Array.from({length:36},()=>mesh(root,stick,bond));
 // Cofatores: dois NADH levam elétrons da glicólise ao fim da via. Dois ATP ficam de saldo.
 const pair=paired(product)?partner(root,product,{sphere,stick,ivory,bond,mat}):null;
 const flow=electrons(root,base,4),shuttles=[0,1].map(()=>carrier(root,base)),energy=[0,1].map(()=>currency(root,base));
 const source=V(),goalPoint=V(),dock=V();
 const Y=V(0,1,0),delta=V(),offset=V();
 let used=0;
 function connect(spec,ids,weight,double=1){
   if(weight<=.001)return;
   for(const [i,j,k=1] of spec[2]){
     const a=atoms[ids[i]].o.position,b=atoms[ids[j]].o.position;
     delta.subVectors(b,a);
     const length=delta.length();delta.normalize();
     offset.set(-delta.y,delta.x,0).normalize();
     const second=k===2?(dairy&&i===2?1:double):0;
     for(let l=0;l<=(second>.001?1:0);l++){
       const link=sticks[used++],w=weight*(l?.65*second:1-.35*second);
       link.visible=true;link.position.lerpVectors(a,b,.5).addScaledVector(offset,(l-.5)*.104*second);
       link.scale.set(w,length,w);link.quaternion.setFromUnitVectors(Y,delta);
     }
   }
 }
 // Na glicólise os elétrons saem do açúcar. No fim, chegam ao acetaldeído (ou ao piruvato).
 function redox(side,s,ids,t,narrow,points){
   const drop=dairy?[40.6,43.1]:[44.3,46.7];
   const load=S(37.1,39.3,t),unload=S(...drop,t),show=S(35.7,36.9,t)*(1-S(48.4,50.2,t));
   const near=Math.sin(Math.PI*S(drop[0]-1.4,drop[1]+1.2,t));
   dock.set(mix(2.42,1.5,narrow)*s-.42*s*near,mix(-.98+.12*s,s*1.55-.62,narrow)+.1*Math.sin(t*1.1+s)+.2*near,.35+.12*Math.cos(t+s));
   const shuttle=shuttles[side],charge=S(.82,1,load)*(1-S(.05,.5,unload));
   shuttle.g.position.copy(dock);shuttle.g.rotation.set(.3*Math.sin(t*.8+s),.4*Math.cos(t*.7),s*.4+.2*Math.sin(t*.9));
   shuttle.set(charge,show);
   source.copy(atoms[ids[2]].o.position);goalPoint.copy(atoms[ids[1]].o.position);
   for(let k=0;k<2;k++){
     const i=side*2+k,lag=k*.09;
     if(t<drop[0])flow.set(i,source,dock,S(lag,.91+lag,load),t,S(36.7,37.4,t));
     else flow.set(i,dock,goalPoint,S(lag,.91+lag,unload),t,1-S(drop[1]-.15,drop[1]+.75,t),.35);
   }
   const token=energy[side],join=S(38.2,40.2,t),away=S(41.4,43.8,t);
   // Um acima e outro abaixo, na faixa livre entre os fragmentos, o menu e a legenda.
   token.g.position.set(mix(-.05+s*.14,s*1.24,narrow),mix(s<0?1.2:-1.02,-.04-s*.1,narrow)+.06*Math.sin(t*1.2+s)+-s*.22*(1-narrow)*away,.25);
   token.set(join,.92*S(37.3,38.4,t)*(1-S(42.2,43.9,t)),t+s);
   if(show>.5&&side===1)points.push(['NADH',shuttle.g.position]);
   if(t>38.6&&t<42.6&&side===0)points.push(['ATP',token.g.position]);
 }
 const halves=[[6,2,3,1,8,7],[0,5,4,11,9,10]];
 const glucoseIDs=atoms.map((_,i)=>i);
 const initial=glucose[0].map(a=>V(...a)),sugarTurn=new T.Euler(),turn=new T.Euler(),gasTurn=new T.Euler();
 const to=V(),mid=V(),axis=V();
 const arcs=[];
 const rand=rng(31);
 for(let j=0;j<12;j++){
   const pts=[];
   for(let i=0;i<=108;i++){
     const a=i/108*6.284;
     const r=2.69+j*.055+.19*Math.sin(3*a+j*.14)+.1*Math.cos(a*7);
     pts.push(V(Math.cos(a)*1.33*r,Math.sin(a)*r,Math.cos(4*a+j*.08)*.52-1.85));
   }
   const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xf3ad75,transparent:true,opacity:.05+.11*rand(),depthWrite:false}));
   root.add(line);arcs.push(line);
 }
 return (t,aspect,low)=>{
   env(low);
   const narrow=1-S(.93,1.12,aspect);
   const start=S(30.4,pair?33.4:35.15,t),split=S(36.05,39.15,t),release=S(40.75,43.65,t),reduce=S(44.85,47.12,t),end=S(49.1,53.6,t);
   const size=.22+.78*start;
   arcs.forEach((o,i)=>{o.visible=!low||i%3===0;o.rotation.z=t*.105+i*.014;o.rotation.x=.37+.22*Math.sin(t*.55+i*.09)});
   const points=[];
   used=0;
   carbonBody.uniforms.hue.value.copy(gold).lerp(pink,split).lerp(dairy?teal:violet,release).lerp(gold,dairy?0:reduce);
   carbonGas.uniforms.hue.value.copy(gold).lerp(pink,split).lerp(dairy?teal:blue,release);
   sugarTurn.set(.34*Math.sin(t*1.03+phase),.58*Math.sin(t*.94+phase)+.16,pair?.08+.13*Math.cos(t*1.3):.22*Math.cos(t*1.3)+phase*.48);
   const center=V(.12*size+.08*Math.cos(t),.061*Math.sin(t*1.6),0);
   if(pair)center.add(pair.shift(t).applyEuler(sugarTurn).multiplyScalar(size));
   if(pair)points.push(...pair.update(t,center,sugarTurn,size));
   for(const side of [0,1]){
     const s=side*2-1,ids=halves[side],a=t*.88+s*1.25+phase;
     // Os dois fragmentos contornam o centro em arcos opostos.
     const x=mix(1.35,0,narrow)*s+.11*Math.cos(a*1.3);
     const y=mix(.14,1.07,narrow)*s+.114*Math.sin(a*1.27);
     const z=.23*Math.cos(a);
     turn.set(.34*Math.sin(a),.44*Math.cos(a),.21*Math.sin(a*1.13));
     gasTurn.set(.24*Math.cos(a),.46*Math.sin(t*1.3+s),s*.35+.32*Math.sin(a));
     const ax=x-.31*narrow*release+end*s*1.34,ay=y-.51*release*(1-narrow)-end*.48;
     const gx=x+.71*narrow+.13*Math.cos(a*1.4)-end*x*.54;
     const gy=y+.77-.25*narrow+.1*Math.sin(a)+end*(.32-y*.7);
     for(let j=0;j<ids.length;j++){
       const i=ids[j],{o,r}=atoms[i],gas=j===2||j>=4;
       o.position.copy(initial[i]).applyEuler(sugarTurn).multiplyScalar(size);
       o.position.add(center);
       to.fromArray(pyruvate[0][j]).applyEuler(turn).add(axis.set(x,y,z));
       if(dairy){
         mid.fromArray(j===3?[.035,.565,.336]:pyruvate[0][j]).applyEuler(turn).add(axis.set(x,y,z));
         mid.x+=.13*Math.sin(t*1.1+s)+.28*s*end;
       }else if(gas){
         mid.fromArray(carbon[0][j===2?1:j===4?2:0]).applyEuler(gasTurn).add(axis.set(gx,gy,.23-z*.72+end*.82));
       }else{
         mid.fromArray(aldehyde[0][j===3?2:j]).applyEuler(turn).add(axis.set(ax,ay,z));
       }
       to.lerp(mid,release);
       o.position.lerp(to,split);
       // Escalona a abertura do anel em profundidade para reduzir o cruzamento dos átomos.
       const arc=Math.sin(split*Math.PI);
       o.position.z+=arc*(j%2?.23:-.23)+s*.67*arc+(dairy?.23:gas?.53:-.26)*Math.sin(release*Math.PI);
       o.position.x+=s*narrow*.39*Math.sin(split*Math.PI);
       o.position.y+=s*(1-narrow)*.45*Math.sin(split*Math.PI);
       o.scale.setScalar(size*r*(gas?1-.86*end:1-.76*end));
     }
     redox(side,s,ids,t,narrow,points);
     if(dairy){
       const lactate=[null,null,[[0,1],[1,2],[1,3,2],[2,4,2],[2,5]]];
       connect(lactate,ids,S(.45,.92,split)*(1-.83*end),1-release);
       if(split>.5)points.push([s<0?(release<.5?'Piruvato':'Lactato'):'Glicólise',atoms[ids[1]].o.position]);
       continue;
     }
     connect(pyruvate,ids,S(.45,.92,split)*(1-S(0,.4,release)));
     const formed=S(.45,.86,release);
     connect(aldehyde,[ids[0],ids[1],ids[3]],formed*(1-end),1-reduce);
     connect(carbon,[ids[5],ids[2],ids[4]],formed*(1-end));
     if(split>.5){
       if(release<.5)points.push([s<0?'Piruvato':'Glicólise',atoms[ids[1]].o.position]);
       else if(s<0)points.push([reduce>.5?'Etanol':'Acetaldeído',atoms[ids[1]].o.position]);
       else points.push(['CO₂',atoms[ids[2]].o.position]);
     }
   }
   connect(glucose,glucoseIDs,size*(1-S(.08,.51,split)));
   for(let i=used;i<sticks.length;i++)sticks[i].visible=false;
   if(split<=.5)points.push(['Glicose',atoms[2].o.position],['Oxigênio',atoms[10].o.position]);
   const emphasis=S(44.4,47.4,t)*(1-S(49.6,52.1,t));
   const follow=(product==='cachaca'?-.09:product==='pao'?.25:.11)*(1-narrow)*emphasis;
   const dist=(7.29+.94*split+.38*Math.sin(t*.89))*Math.max(1,mix(1.22,.94,split)/aspect,1+.72*narrow*split);
   return {target:V(.096*Math.sin(t*.93),-.023+.44*end+follow,0),dist:dist*(1.25-.25*start)*(1-.15*Math.abs(follow)),yaw:.21*Math.cos(t*.81+phase),pitch:.083*Math.sin(t*.86+phase),points};
 };
}
