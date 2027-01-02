import * as THREE from 'three';
import { Lote } from './lote.js';
import { P,luz,tinta } from './models3d.js';
import {busModel,surface} from './vehicle-models.js';
import {retailShelves} from './urban-products.js';

const chrome={...P.aco,l:'brushedTrim'};
const shopGlass={...P.vidro,c:0xb5d5e3,r:.10};
const shopWindow=(k,x,z,w,h,y,side,frame)=>{
 k.em(x,y,z,side,0,0,k=>{
  for(const q of [-1,1])k.caixa(.045,h,.075,frame,q*(w/2-.023),0,0,{b:.004});
  for(const t of [0,h-.045])k.caixa(w,.045,.075,frame,0,t,0,{b:.004});
  k.caixa(.035,h-.09,.065,frame,0,.045,0,{b:.003});
  for(const q of [-1,1])k.caixa(w/2-.065,h-.09,.018,shopGlass,q*w/4,.045,0,{b:0});
 });
};
function shopRoof(k,ice,style,accent,trim,wall,cutaway){
 const roof={c:style.trim||(ice?0xa86155:0x586d65),m:ice?.15:.24,r:.82,l:'shopRoof'};
 const arch=ice||style.roof==='gable',x0=-1.44,x1=1.44,z0=-1.125,z1=1.125;
 // Full opaque waterproof roof; preview cutaway is an explicit separate view.
 if(!cutaway){
  if(arch){
   const zs=[z0,-.78,-.36,0,.36,.78,z1],yy=z=>2.075+.19*(1-Math.abs(z)/1.125);
   const rows=zs.map(z=>[[x0,yy(z),z],[0,yy(z),z],[x1,yy(z),z]]);
   surface(k,rows,roof,[0,1,0]);surface(k,rows.map(r=>r.map(([x,y,z])=>[x,y-.049,z])),{...wall,l:'envAcoustic'},[0,-1,0]);
   for(const x of [x0,x1])surface(k,zs.map(z=>[[x,2.03,z],[x,yy(z),z]]),roof,[Math.sign(x),0,0]);
   for(const z of [z0,z1])k.caixa(x1-x0,.065,.056,trim,0,2.017,z,{b:.005});
   k.caixa(2.88,.021,.065,roof,0,2.265,0,{b:.004});
  }else{
   k.caixa(2.88,.075,2.25,roof,0,2.105,0,{b:.012});
   for(const side of [-1,1]){k.caixa(.065,.10,2.25,accent,side*1.407,2.17,0,{b:.005});k.caixa(2.80,.10,.065,accent,0,2.17,side*1.095,{b:.004});}
  }
 }
 // Real ceiling beams and luminaires stay mounted on structural columns.
 for(const z of [-.83,0,.83])k.caixa(2.68,.052,.075,trim,0,2.015,z,{b:.006});
 for(const x of [-.72,.72])k.caixa(.06,.045,1.72,trim,x,2.01,0,{b:.006});
 for(const x of [-.74,.74]){k.caixa(.49,.045,.12,P.grafite,x,1.966,.12,{b:.008});k.caixa(.44,.019,.085,luz(0xffe8c9,2.5),x,1.949,.12,{b:.004});}
}
export function streetShop(k,type,style={}){
 const ice=type==='ice',cutaway=!!style.cutaway,accent={c:style.color||(ice?0xec8aa2:0x3d8870),r:.50,l:'furnitureEnamel'},wall={c:ice?0xffe9dd:0xdfe7d8,r:.84,l:ice?'shopCeramic':'masonry'},trim={c:style.trim||0xd9c4a0,r:.75,l:'furnitureVeneer'},frame=ice?accent:{...P.grafite,l:'brushedTrim'};
 // Existing footprint and shop route remain unchanged.
 k.caixa(2.9,.10,2.35,{...P.concreto,l:'shopCeramic'},0,-.065,0,{b:.012});
 k.chao(-1.34,-1.045,1.34,1.045,.036,{c:ice?0xf5e4d4:0xbfccbf,r:.60,l:'shopCeramic'});
 // Real side walls with low masonry, window openings and engaged column ends.
 for(const side of [-1,1]){
  const x=side*1.31;
  k.caixa(.13,.68,2.07,wall,x,.035,.01,{b:.009});
  k.caixa(.13,.29,2.07,wall,x,1.755,.01,{b:.005});
  for(const z of [-.96,.96])k.caixa(.13,1.10,.14,wall,x,.697,z,{b:.006});
  shopWindow(k,x,.02,1.82,1.06,.70,side*Math.PI/2,frame);
  k.caixa(.19,.065,1.92,trim,x,.655,.02,{b:.008});
 }
 k.caixa(2.70,2.01,.13,wall,0,.035,.98,{b:.008});
 for(const x of [-1.27,1.27])k.caixa(.13,2.06,.13,accent,x,.035,-.98,{b:.009});
 // Fascia is fixed and roof covers room; glass creates actual view to the interior.
 k.caixa(2.79,.27,.14,accent,0,1.815,-1.045,{b:.009});
 k.caixa(2.81,.036,.17,trim,0,2.087,-1.05,{b:.004});
 k.caixa(2.74,.045,.13,frame,0,1.78,-1.035,{b:.005});
 if(ice){
  k.caixa(2.50,.73,.36,wall,0,.035,-.82,{b:.025});
  k.caixa(2.61,.055,.45,trim,0,.765,-.82,{b:.012});
  // Sculpted refrigerated display, glass angled over five real inset trays.
  k.caixa(1.5,.11,.42,{...P.branco,l:'furnitureEnamel'},-.42,.82,-.64,{b:.018});
  for(let i=0;i<5;i++){
   const x=-.99+i*.27,c=[0xe5a85b,0xeab1c9,0x9ac87d,0xeedabc,0xa66d49][i],m={c,r:.78,l:'furnitureGlaze'};
   k.caixa(.23,.07,.26,P.aco,x,.93,-.64,{b:.006});
   k.caixa(.195,.018,.22,m,x,1.001,-.64,{b:.006});
   for(const dx of [-.05,.05])k.esf(.057,m,x+dx,1.027,-.64,{seg:10,pil:6,sy:.65});
  }
  surface(k,[[[-1.19,1.00,-.855],[.35,1.00,-.855]],[[-1.19,1.25,-.775],[.35,1.25,-.775]]],shopGlass,[0,0,-1]);
  surface(k,[[[-1.19,1.25,-.775],[.35,1.25,-.775]],[[-1.19,1.27,-.43],[.35,1.27,-.43]]],shopGlass,[0,1,0]);
  for(const x of [-1.19,.35])k.tubo([[x,.95,-.855],[x,1.25,-.775],[x,1.27,-.43]],.014,trim,{n:5,seg:5});
  k.caixa(.42,.10,.24,P.grafite,.82,.82,-.71,{b:.015});k.caixa(.25,.13,.025,P.aco,.82,.91,-.79,{b:.005});k.quad(.20,.08,luz(0x86d9c2,1.5),.82,.98,-.807,{ry:Math.PI});
  // Rear counter, cups, mixer and hanging menu; seller's position is still open.
  k.caixa(1.95,.74,.34,wall,-.22,.04,.73,{b:.012});k.caixa(2.00,.045,.38,trim,-.22,.78,.73,{b:.009});
  for(const x of [-.93,-.62,-.31]){k.cil(.062,.045,.17,{...P.branco,l:'carton'},x,.825,.73,12,{b:.003});k.cil(.066,.066,.012,P.aco,x,.995,.73,12,{b:0});}
  k.caixa(.24,.32,.24,P.claro,.49,.825,.73,{b:.023});k.cil(.065,.085,.16,P.ceramica,.49,1.14,.73,12);
  k.caixa(1.85,.46,.045,frame,-.19,1.4,.89,{b:.008});
  for(let i=0;i<5;i++){k.quad(.27,.30,{c:[0xf0d2a2,0xe6b1bf,0xb5cb9d,0xeadfc1,0xbd8460][i],r:.8,l:'shopCeramic'},-.91+i*.36,1.64,.861,{ry:Math.PI});}
  // Striped rounded canopy, closed roof above; each bay curves, continuous visible silhouette.
  for(let i=0;i<10;i++){
   const l=-1.44+i*.288,r=l+.288,m=i%2?{c:0xf7e6d0,r:.9,l:'shopAwning'}:{...accent,r:.90,l:'shopAwning'};
   const profile=[[1.84,-1.115],[1.90,-1.24],[1.88,-1.40],[1.80,-1.57],[1.73,-1.65]];
   surface(k,profile.map(([y,z])=>[[l,y,z],[r,y,z]]),m,[0,1,-.4]);
   k.caixa(.282,.11,.044,m,(l+r)/2,1.62,-1.644,{b:.006});
  }
 }else{
  // Front display window to left, existing door track at x=.78 to right.
  k.caixa(1.53,.53,.14,wall,-.485,.035,-.98,{b:.010});
  shopWindow(k,-.485,-1.035,1.52,1.18,.565,Math.PI,frame);
  k.caixa(1.55,.044,.20,trim,-.485,.545,-1.04,{b:.008});
  for(const x of [.31,1.245])k.caixa(.045,1.81,.08,frame,x,.035,-1.055,{b:.006});
  k.caixa(.96,.055,.09,frame,.78,1.79,-1.055,{b:.006});k.caixa(.16,1.76,.065,accent,1.36,.035,-1.146,{b:.006});
  k.caixa(.96,.020,.12,P.aco,.78,.035,-1.055,{b:.004});
  k.caixa(1.40,.71,.29,wall,-.55,.035,-.025,{b:.020});k.caixa(1.45,.055,.32,trim,-.55,.745,-.025,{b:.012});
  k.caixa(.27,.11,.22,P.grafite,-.27,.80,-.025,{b:.010});k.caixa(.19,.075,.034,luz(0x9be2bf,1.8),-.27,.91,-.14,{b:.003});
  for(let i=0;i<4;i++)k.caixa(.15,.085,.12,{c:[0xbcd49a,0xe1aa6e,0xc97164,0x7eb4d2][i],r:.8,l:'carton'},-.98+i*.18,.80,.02,{b:.006});
  retailShelves(k,wall,trim);
  // Distinct metal canopy and recessed service frame; no columns in the doorway path.
  k.caixa(2.86,.078,.60,{...accent,l:'shopRoof'},0,1.866,-1.36,{rx:.11,b:.012});
  k.caixa(2.86,.085,.059,trim,0,1.825,-1.65,{b:.008});
  for(const x of [-1.27,1.27])k.tubo([[x,1.58,-1.09],[x,1.86,-1.56]],.020,chrome,{n:3,seg:5,tensao:0});
  // Small produce stack behind side glass, outside visitor path.
  k.caixa(.33,.63,.33,P.carvalho,1.04,.09,.52,{b:.008});
  for(const y of [.35,.60])k.caixa(.31,.037,.32,trim,1.04,y,.52,{b:.004});
  for(let j=0;j<3;j++)k.esf(.055,{c:[0xb74b36,0x83a84d,0xe1ad4d][j],r:.8,l:'furnitureGlaze'},1.04+(j-1)*.08,.71,.52,{seg:9,pil:5});
 }
 shopRoof(k,ice,style,accent,trim,wall,cutaway);
}
export function streetBus(k,opts={}){busModel(k,opts);}

export function streetDog(R){
 const group=new THREE.Group(),fur=tinta(0xc48c55,.92),dark=tinta(0x82512c,.93),white=tinta(0xf2e5cc,.9),body=new Lote();
 body.esf(.17,fur,0,.29,0,{sx:.64,sy:.78,sz:1.55,seg:12});body.esf(.13,fur,0,.39,.22,{sx:.82,sy:1.1,sz:.95,seg:10});
 body.esf(.12,white,0,.34,.31,{sx:.85,sy:.59,sz:.86,seg:10});body.esf(.033,P.preto,0,.37,.409,{seg:8});
 for(const s of [-1,1]){body.esf(.045,dark,s*.105,.37,.19,{sy:1.7,sz:1.25,seg:8});body.esf(.014,P.preto,s*.07,.431,.307,{seg:7});}
 body.toro(.098,.015,tinta(0xc84544,.7),0,.33,.18,{s1:6,s2:12});
 body.malhas(R,group,0,2);
 const legs=[];for(const [x,z] of [[-.082,.13],[.082,.13],[-.082,-.16],[.082,-.16]]){const l=new Lote(),g=new THREE.Group();l.cil(.039,.027,.23,fur,0,-.23,0,8);l.esf(.047,white,0,-.225,.025,{sy:.6,sz:1.35,seg:8});l.malhas(R,g,0,2);g.position.set(x,.245,z);group.add(g);legs.push(g);}
 const tail=new THREE.Group(),l=new Lote();l.tubo([[0,0,0],[0,.075,-.12],[0,.16,-.19]],.026,fur,{seg:6,n:6});l.malhas(R,tail,0,2);tail.position.set(0,.34,-.23);group.add(tail);
 return {g:group,legs,tail};
}
export function streetProp(R,ice){
 const k=new Lote(),g=new THREE.Group();
 if(ice){k.cil(.045,.012,.12,P.madeira,0,-.06,0,12);k.esf(.053,tinta(0xf3bdcb,.65),0,.075,0,{seg:10});}
 else{k.caixa(.15,.17,.1,tinta(0xc4a476,.85),0,-.2,0,{b:.012});for(const z of [-.03,.03])k.toro(.044,.007,P.madeira,0,-.043,z,{s1:5,s2:12});}
 k.malhas(R,g,0,2);return g;
}
