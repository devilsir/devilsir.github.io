import {T,V,S,mix,rng} from './base.js';
import {studio} from './atelier.js';
import {medium} from './meio.js';
export function create(root,base,product){
 const haze=medium(root,base),tea=product==='kombucha',cheese=product==='queijo';
 const {material:mat,add,ball,rim}=studio(root,base);
 const rod=mat(tea?[.29,.84,.72]:cheese?[.99,.54,.13]:[.22,.79,.91],11);
 const bead=mat([1,.76,.31],11),seam=mat([1,.88,.59],4),rand=rng(581);
 const colony=new T.Group();root.add(colony);
 const shell=cheese?new T.SphereGeometry(.424,40,24):new T.CapsuleGeometry(.315,.5,12,28);
 const pair=[-1,1].map(s=>add(colony,shell,rod,0,s*.33,0));
 const neck=ball(colony,rod,0,0,0,.316,.41,.316);
 const band=rim(colony,seam,.315,.011,0,0,0);
 if(cheese){
   for(const s of [-1,1]){
     const o=ball(pair[s===1?1:0],rod,.17,s*.784,0,.395);
     ball(o,rod,.78,s*1.72,0,.92);
   }
 }
 const others=[];
 for(let i=0;i<17;i++){
   const g=new T.Group();root.add(g);
   const x=(i%2?1:-1)*(2.48+rand()*3.4),y=rand()*6-3,z=-1-rand()*5;
   if(cheese||(!tea&&i%3===0)){
     for(let j=-2;j<=2;j++)ball(g,bead,.08*j*j,j*.45,0,.241);
   }else add(g,shell,rod);
   g.position.set(x,y,z);g.rotation.set(rand(),rand(),2*rand());
   others.push([g,x,y]);
 }
 const yeast=new T.Group();root.add(yeast);yeast.visible=tea;
 ball(yeast,bead,0,0,0,.61,.74,.61);
 const bud=ball(yeast,bead,.41,.61,0,.31);
 const ring=rim(yeast,seam,.208,.024,-.09,.17,.55);ring.rotation.x=.28;
 return (t,aspect,low)=>{
   haze(low);
   const enter=S(11.6,20.9,t),grow=S(18,25,t),division=S(22,28,t),dive=S(28,33.6,t),m=t-20;
   const x=tea?.89:0;
   colony.rotation.set(.23*Math.sin(m*.61),.28*Math.cos(m*.48),(cheese?-1.02:.77)+.24*Math.sin(m*.56));
   colony.position.set(x+.092*Math.sin(m),.07*Math.cos(m*.8),.15*Math.cos(m*.71));
   pair.forEach((o,i)=>{
     const s=i*2-1,drift=S(24.2,29.2,t);
     o.position.y=s*(cheese?.334+.092*grow+.19*division:.281+.139*grow+.237*division+.175*drift);
     o.position.x=s*(cheese?.064:.141)*drift;
     o.rotation.z=s*(cheese?.075:.24)*drift;
     o.scale.y=cheese?1:.86+.23*grow;
   });
   const pinch=S(21.6,26.7,t);
   const width=.312*(1-.94*pinch**2);
   neck.visible=band.visible=pinch<.998&&!cheese;
   neck.scale.set(width,.51-.28*pinch,width);
   band.scale.set(width/.312,width/.312,1);
   yeast.position.set(-.86+.09*Math.sin(m),.03+.19*Math.cos(m*.85),-.51);
   yeast.rotation.z=.32*Math.sin(m*.41);
   if(tea){
     const g=S(15.7,25.9,t),r=.076+.245*g;
     bud.position.set(.297+.18*g,.52+.113*g,.016);
     bud.scale.set(r,.99*r,r);
     yeast.rotation.y=.38*Math.cos(m*.67);
   }
   others.forEach(([o,x,y],i)=>{
     o.visible=i<9||!low;o.position.x=x+.29*Math.sin(.51*t+i);o.position.y=y+.33*Math.cos(.6*t+i);
     o.rotation.z=i*3+.39*Math.cos(.54*t+i);
     o.rotation.x=.59*Math.sin(t*.36+i);
     o.position.z=-3.15-1.43*Math.sin(i*1.9+t*.38);
     o.scale.setScalar(.62+.13*Math.cos(i*5.8));
   });
   const focus=pair[1].getWorldPosition(V());
   return {target:V(0,.09,0).lerp(focus,dive),dist:mix(mix(16,(cheese?9.8:tea?8.25:7.24)+Math.sin(m*.76)*.34,enter)*Math.max(1,(tea?.9:cheese?.87:.64)/aspect),.44,dive),pitch:.13*Math.sin(m*.54),yaw:.37*Math.sin(m*.55),
     points:[[tea?'Bactéria acética':'Bactéria lática',focus],[tea?'Levedura':'Divisão',tea?yeast.position:pair[0].getWorldPosition(V())]]};
 };
}
