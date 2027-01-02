import * as THREE from 'three';
import { Lote } from './lote.js';
import { P,luz,tinta } from './models3d.js';
import {retailShelves} from './urban-products.js';

export function streetShop(k,type,style={}){
 const ice=type==='ice',accent=tinta(style.color||(ice?0xec8aa2:0x3d8870),.55),wall={...tinta(ice?0xffe4dc:0xe5ecdf,.83),l:ice?'ceramic':'masonry'},trim=tinta(style.trim||0xe4c49d,.76);

 k.caixa(2.9,.1,2.35,{...P.concreto,l:'ceramic'},0,-.065,0,{b:.014});
 k.caixa(2.8,.13,.42,accent,0,2.04,.87,{b:.022});
 k.caixa(2.72,.62,.12,wall,0,.035,1.02);
 for(const x of [-1.31,1.31]){
  k.caixa(.13,.83,2.07,wall,x,.035,.01);
  k.caixa(.09,1.25,.09,accent,x,.86,.91);
  k.caixa(.09,1.25,.09,accent,x,.86,-.87);
 }
 k.caixa(2.74,.11,.15,accent,0,2.04,-.88,{b:.01});
 if(ice){k.caixa(2.66,.78,.38,wall,0,.035,-.82,{b:.025});k.caixa(2.74,.08,.48,P.madeira,0,.79,-.83,{b:.018});}
 else{
  k.caixa(1.53,.55,.15,wall,-.485,.035,-.98,{b:.01});
  k.caixa(1.5,.04,.055,P.aco,-.48,.60,-1.066,{b:.005});
  k.caixa(1.5,.62,.018,P.vidro,-.48,.64,-1.067,{b:0});
  for(const x of [-1.23,-.48,.28])k.caixa(.037,1.24,.065,accent,x,.035,-1.05,{b:.004});
  k.caixa(.05,1.87,.075,accent,1.23,.035,-1.045,{b:.005});
  k.caixa(.96,.075,.09,accent,.76,1.86,-1.04,{b:.006});
  k.caixa(1.4,.71,.29,wall,-.55,.035,-.025,{b:.02});
  k.caixa(1.45,.065,.32,P.madeira,-.55,.745,-.025,{b:.014});
  k.caixa(.27,.11,.22,P.grafite,-.25,.81,-.025,{b:.01});
  k.caixa(.19,.06,.03,luz(0x9be2bf,1.8),-.25,.90,-.14,{b:.003});
  for(let i=0;i<4;i++)k.caixa(.15,.10,.12,tinta([0xbcd49a,0xe1aa6e,0xc97164,0x7eb4d2][i],.73),-.95+i*.18,.81,.02,{b:.006});
 }
 const roof={...(style.roof==='gable'?tinta(style.trim||0xb98461,.82):tinta(style.trim||0xbdc9c8,.75)),l:'roofpanel'};

 k.caixa(2.74,.025,1.40,{...P.vidro,c:0xbdd9e4},0,2.18,-.09,{b:0});
 // Roof cutaway remains visually legible from the isometric camera: tinted skylight and opaque perimeter.
 for(const x of [-1.38,1.38])k.caixa(.065,.055,2.16,accent,x,2.23,0,{b:0});
 k.caixa(2.82,.055,.36,roof,0,2.23,.91,{b:0});
 k.caixa(2.82,.055,.24,roof,0,2.23,-.98,{b:0});
 for(const x of [-.86,0,.86])k.caixa(.035,.035,1.66,trim,x,2.18,0,{b:0});
 for(const x of [-1.02,1.02]){k.caixa(.38,.024,.095,luz(0xffe9c8,1.2),x,2.09,.17,{b:0});}
 k.caixa(2.76,.035,.27,trim,0,2.17,.91,{b:.01});
 for(const z of [-1.09,1.09]){k.caixa(2.80,.065,.065,{...P.aco,l:'brushedTrim'},0,2.18,z,{b:.007});k.caixa(.045,2.00,.045,P.aco,1.34,.16,z,{b:.008});}
 for(const x of [-.7,.7])k.caixa(.025,.026,1.58,trim,x,2.14,-.03,{b:0});

 for(const x of [-1.30,1.30])k.caixa(.07,.035,1.63,accent,x,2.17,.08,{b:.004});
 for(const x of [-1.24,1.24])k.caixa(.06,1.18,.06,accent,x,.87,-.95);
 k.caixa(2.9,.21,.11,accent,0,1.79,-1.07);
 for(let i=0;i<10;i++){const x=-1.35+i*.3;
  const mat=style.roof==='flat'?trim:style.roof==='gable'?(i%2?accent:trim):(i%2?P.branco:accent);
  k.caixa(.29,.055,.72,mat,x,1.98,-1.32,{rx:style.roof==='flat'?.02:style.roof==='gable'?.30:.12,b:.005});
  k.caixa(.28,.13,.04,mat,x,1.83,-1.67,{b:.006});}
 for(const x of [-1.08,1.08])k.quad(.14,.028,luz(0xffd8a6,2.2),x,1.76,-1.01);

 if(ice){
  k.caixa(1.5,.11,.43,P.branco,-.45,.9,-.26,{b:.025});
  for(let i=0;i<5;i++){const x=-1.02+i*.26,flavor=tinta([0xefb266,0xf1ced6,0x91c996,0xe6d7a6,0xa77858][i],.75);k.caixa(.22,.09,.21,{...P.aco,l:'brushedTrim'},x,1.01,-.25,{b:.016});for(const dx of [-.055,.055])k.esf(.057,flavor,x+dx,1.10,-.25,{seg:10,pil:6});} 
  k.caixa(1.55,.23,.03,P.vidro,-.45,1.02,-.47,{b:.004});
  for(const x of [-1.16,-.64,-.12,.4])k.caixa(.025,.23,.025,trim,x,1.02,-.49,{b:0});
  k.caixa(.38,.07,.24,P.grafite,.65,.80,-.78,{b:.01});k.caixa(.26,.15,.025,P.vidro,.65,.87,-.83,{b:.006});
  for(const x of [-.82,-.48,-.14]){k.cil(.075,.063,.12,{...P.branco,l:'carton'},x,.85,-.83,9,{b:0});k.cil(.08,.08,.012,P.aco,x,.97,-.83,10,{b:0});}
  k.cil(.09,.025,.22,P.madeira,.9,1.4,-.92,12);k.esf(.115,tinta(0xffd6e1,.6),.9,1.66,-.92,{seg:12});
 }else{
  retailShelves(k,wall,trim);
  k.caixa(.18,.24,.025,P.grafite,-1.18,.96,-.12,{b:.008});
 }
 for(const x of [-1.16,1.16])k.caixa(.19,.20,.19,P.concreto,x,.04,-1.24,{b:.01});
}
export function streetBus(k){
 const body=tinta(0x3484a3,.37,.25),white=P.branco,glass={c:0x182d42,r:.12,m:.15};
 k.caixa(3.55,.12,.94,P.grafite,0,.13,0,{b:.025});
 for(const [a,b] of [[-1.78,.34],[.92,1.78]]){
  k.caixa(b-a,.48,.94,body,(a+b)/2,.25,0,{b:.025});
  k.caixa(b-a,.58,.91,white,(a+b)/2,.72,0,{b:.025});
 }
 k.caixa(.58,1.03,.08,body,.63,.25,.42,{b:.005});
 k.caixa(.58,.06,.83,P.grafite,.63,.24,0,{b:.006});
 k.caixa(.58,.75,.08,P.grafite,.63,.3,.32,{b:.006});
 k.caixa(3.48,.1,.91,body,-.02,1.27,0,{b:.025});
 for(const x of [-1.22,-.57,.05])for(const s of [-1,1])k.caixa(.55,.36,.025,glass,x,.85,s*.465,{b:.018});
 k.caixa(.57,.36,.025,glass,1.03,.85,.465,{b:.018});
 k.caixa(.035,.39,.74,glass,1.69,.84,0,{b:.035});
 k.caixa(.035,.3,.67,glass,-1.73,.86,0,{b:.03});
 for(const x of [-1.05,1.08])for(const s of [-1,1]){k.cil(.195,.195,.13,{...P.borracha,l:'rubberTread'},x,.105,s*.43,16,{rx:Math.PI/2});k.cil(.106,.106,.135,P.cromo,x,.11,s*.445,12,{rx:Math.PI/2});}
 for(const s of [-1,1]){k.caixa(.03,.075,.17,luz(0xffefd0,3),1.78,.42,s*.32);k.caixa(.03,.085,.15,luz(0xe63b32,2),-1.78,.42,s*.32);}
 k.caixa(.65,.13,.035,P.grafite,.64,1.12,-.48,{b:.008});
 for(const x of [-1.22,-.57,.05])for(const side of [-1,1]){k.caixa(.52,.035,.025,body,x,.79,side*.47,{b:0});k.caixa(.025,.36,.025,body,x-.28,.85,side*.477,{b:0});}
 k.caixa(1.10,.07,.65,P.claro,-.45,1.37,0,{b:.015});
 for(let i=0;i<5;i++)k.caixa(.11,.015,.50,P.grafite,-.89+i*.20,1.44,0,{b:0});
 k.caixa(.022,.12,.30,P.grafite,1.79,.22,0,{b:0});k.caixa(.022,.065,.20,P.branco,-1.79,.27,0,{b:0});
 for(const s of [-1,1]){k.caixa(2.7,.025,.018,{...P.aco,l:'brushedTrim'},-.25,.67,s*.469,{b:0});k.caixa(.68,.11,.018,body,-1.23,.56,s*.477,{b:.005}); for(let i=0;i<4;i++)k.caixa(.10,.018,.019,P.grafite,-1.46+i*.13,.585,s*.49,{b:0});}
 k.caixa(.025,.10,.60,P.grafite,1.77,.57,0,{b:.004});for(let i=0;i<4;i++)k.caixa(.028,.008,.57,P.aco,1.785,.58+i*.022,0,{b:0});
 for(const side of [-1,1]){k.caixa(.04,.06,.08,P.grafite,1.43,.91,side*.54,{b:.006});k.caixa(.25,.025,.025,P.aco,1.41,.74,side*.46,{b:0});}

}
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
