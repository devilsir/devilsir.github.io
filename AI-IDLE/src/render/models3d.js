import {rectangularShell,bookBinding,framedOpening,planarTube} from './surface-assembly.js';
// Geometrias procedurais dos módulos (sem arquivos externos). Cada função desenha no lote "k", já
// posicionado no centro do módulo (frente = +z), e anota em "d" o que a cena anima ou consulta:
//   assentos [x, z, rotY, alturaQuadril, pose] · slots [x, y, z, w, h, d, camada] (frentes com LED)
//   ventos (hélices) · luzes [x, z, raio, cor, força] · brilho, nevoa, fumaca, holo, gira
import {Vector3,Vector2,LatheGeometry,BufferGeometry,Float32BufferAttribute} from 'three';
import {sculptedSolid,moldedSlab,upholsteredCushion} from './furniture-solid.js';
import {hollowVessel,cabinetShell,basin} from './furniture-shapes.js';
import {fanHousing,fanBlades} from './fan-geometry.js';
import { CAMADA } from './texturas.js';
import { FENCE_PATHS } from '../data/fence-shapes.js';
import { copa, CEL } from './flora.js';

/** Paleta: c cor · m metal · r rugosidade · l textura · e emissão · q lote (vd = vidro, fo = folha dupla) */
export const P = {
  grafite: { c: 0x2b313c, m: .7, r: .5, l: 'furnitureSteel' }, escuro: { c: 0x181c24, m: .35, r: .55, l: 'furniturePolymer' }, preto: { c: 0x0b0d11, m: .2, r: .45, l: 'furniturePolymer' }, aco: { c: 0xb4bcc8, m: .95, r: .34, l: 'furnitureSteel' }, cromo: { c: 0xd8dde4, m: 1, r: .14, l: 'furnitureSteel' },
  claro: { c: 0xc3cad3, m: .1, r: .5, l: 'furnitureEnamel' }, branco: { c: 0xe6e8ea, r: .42, l: 'furnitureEnamel' }, cinza: { c: 0x78818f, m: .2, r: .55, l: 'furnitureEnamel' }, chapa: { c: 0xa9b2bd, m: .55, r: .5, l: 'canelado' },
  madeira: { c: 0xb98252, r: .5, l: 'furnitureVeneer' }, madeiraV: { c: 0xb98252, r: .5, l: 'furnitureVeneer', gira: 1 }, nogueira: { c: 0x7a4c2f, r: .48, l: 'furnitureVeneer' }, nogueiraV: { c: 0x7a4c2f, r: .48, l: 'furnitureVeneer', gira: 1 }, carvalho: { c: 0xd2ab7a, r: .55, l: 'furnitureVeneer' },
  vidro: { c: 0xa9d4ee, r: .1, q: 'vd' }, folha: { c: 0x5fae5a, r: .75, l: 'folha' }, folha2: { c: 0x86b84f, r: .7, l: 'folha' }, terra: { c: 0x3a2a1e, r: 1, l: 'asfalto' }, ceramica: { c: 0xe8ddcb, r: .3, l: 'furnitureGlaze' }, terracota: { c: 0xb8663e, r: .75, l: 'reboco' },
  amarelo: { c: 0xe8b02c, r: .45, m: .1, l: 'furnitureEnamel' }, vermelho: { c: 0xb92626, r: .28, m: .1, l: 'furnitureEnamel' }, cobre: { c: 0xd08a55, m: 1, r: .26, l: 'furnitureCopper' }, azul: { c: 0x2f74c0, r: .4, m: .3, l: 'furnitureEnamel' }, latao: { c: 0xd4a850, m: 1, r: .25, l: 'furnitureCopper' }, malha: { c: 0x59616e, m: .7, r: .5, l: 'malha' },
  verdeT: { c: 0x5f7360, m: .3, r: .55, l: 'furnitureEnamel' }, borracha: { c: 0x101216, r: .9, l: 'furnitureRubber' }, papel: { c: 0xf1efe8, r: .9, l: 'furniturePaper' }, concreto: { c: 0x9a9a96, r: .9, l: 'furnitureStone' }, solar: { c: 0x1c3f86, m: .6, r: .22, l: 'solar' },
};
export const tec = (c, l = 'furnitureUpholstery') => ({ c, r: .95, l }), luz = (c, e = 2) => ({ c, e, r: .5 }), tinta = (c, r = .45, m = .05) => ({ c, r, m, l:'furnitureEnamel' });
const CORES = [0xc0553f, 0x3f6fa8, 0xd9a441, 0x4d9a72, 0x7a5aa8, 0xe3ded2, 0x2f3b52], pick = (d, a) => a[Math.floor(d.r() * a.length)];

// ---------- peças reutilizáveis
export function cadeira(k,x,z,ry=0,cor=0x33425f){
 const f=tec(cor),frame=P.grafite,accent={...f,k:.86};
 k.em(x,0,z,ry,0,0,k=>{
  // continuous ergonomic seat and lumbar back, with actual edge rounding.
  k.caixa(.388,.038,.36,frame,0,.338,0,{b:.015});
  upholsteredCushion(k,.42,.064,.40,f,0,.366,0);
  sculptedSolid(k,[[0,.285,.061,.025,0,.010],[.085,.363,.068,.030,0,.006],[.205,.372,.066,.029,0,-.016],[.325,.332,.055,.026,0,-.028],[.38,.265,.038,.018,0,-.022]],f,0,.46,-.183,{rx:-.035,steps:2});
  k.caixa(.26,.020,.029,frame,0,.467,-.197,{b:.004});
  k.tubo([[0,.345,-.187],[0,.437,-.21],[0,.520,-.213]],.021,frame,{n:4,seg:6,tensao:.1});
  k.cil(.047,.068,.115,frame,0,.052,0,10,{b:.004});k.cil(.024,.028,.177,P.cromo,0,.166,0,10);
  k.caixa(.15,.018,.12,frame,0,.32,0,{b:.006});
  // compact star base and wheels attached to the ends, not floating.
  for(let i=0;i<5;i++){const a=i/5*6.283+.3,X=Math.cos(a),Z=Math.sin(a);k.caixa(.137,.029,.035,frame,X*.1215,.058,Z*.1215,{ry:-a,b:0});k.em(X*.18,.025,Z*.18,-a,0,0,k=>{for(const side of [-1,1])k.cil(.022,.022,.009,P.borracha,0,-.003,side*.010,8,{rx:Math.PI/2,b:0});k.caixa(.022,.038,.010,frame,0,-.003,0,{b:0});});}
  for(const q of [-1,1]){
   k.caixa(.023,.116,.025,frame,q*.210,.42,-.022,{b:0,rz:-q*.16});k.caixa(.028,.025,.036,frame,q*.221,.518,-.006,{b:0});k.caixa(.035,.025,.20,accent,q*.221,.535,.02,{b:.010});
  }
 });
}

export function lampShade(k,x,y,z,low,high,height,mat,wall=.004,compact=false){
 const profile=compact?[[low,0],[high,height],[high-wall,height],[low-wall,0],[low,0]]:[[low,0],[low,height*.035],[low*.97+(high-low)*.20,height*.20],[high,height],[high-wall,height],[low*.97+(high-low)*.20-wall,height*.20],[low-wall,height*.035],[low-wall,0],[low,0]];
 const geo=new LatheGeometry(profile.map(([r,h])=>new Vector2(r,h)),compact?12:18);
 k.geo(geo,mat,x,y,z,{uv:.32,prune:true});
}
const monitor=(k,x,y,z,tipo,w=.5,h=.29,ry=0)=>k.em(x,y,z,ry,0,0,k=>{
  k.tela(w,h,tipo,0,.13+h/2,0);
  k.caixa(w*.54,h*.52,.012,P.grafite,0,.13+h*.24,-.035,{b:.006});
  k.caixa(.055,.176,.031,P.cinza,0,.006,-.040,{b:.009});
  k.caixa(.23,.017,.125,P.grafite,0,0,-.035,{b:.008});
  k.caixa(.08,.01,.075,P.aco,0,.017,-.036,{b:.004});
  k.quad(.016,.006,luz(0x7eb4e7,1.3),w*.41,.12,-.001);
});
const teclado=(k,x,y,z)=>{
 k.keyContacts.push({center:new Vector3(x,y+.024,z).applyMatrix4(k.M),mouse:new Vector3(x+.25,y+.048,z).applyMatrix4(k.M),axis:new Vector3(-1,0,0).transformDirection(k.M),front:new Vector3(0,0,-1).transformDirection(k.M)});
 moldedSlab(k,.34,.012,.12,P.escuro,x,y,z,{radius:.014,steps:1});
 k.quad(.320,.103,{c:0x979ca6,r:.72,l:'furnitureKeyboard'},x,y+.014,z,{rx:-Math.PI/2,uv:[1,1]});
 k.caixa(.109,.004,.012,P.grafite,x-.018,y+.017,z+.037,{b:0});
 moldedSlab(k,.10,.008,.135,tec(0x334351),x+.25,y,z,{radius:.022,steps:1});
 sculptedSolid(k,[[0,.048,.066,.023],[.009,.055,.076,.026],[.022,.050,.069,.024],[.032,.026,.046,.012,0,.006]],P.grafite,x+.25,y+.008,z,{steps:2});
 k.caixa(.004,.010,.024,P.cinza,x+.25,y+.030,z-.016,{b:.002});
};
const puxador=(k,x,y,z,w=.14)=>{
 for(const sign of [-1,1])k.caixa(.023,.027,.012,P.aco,x+sign*w*.38,y,z-.013,{b:0});
 const a=w*.38;k.em(x,y+.013,z,0,0,0,k=>k.tubo([[-a,0,-.008],[-a,0,.008],[-a*.80,0,.018],[a*.80,0,.018],[a,0,.008],[a,0,-.008]],.009,P.aco,{n:7,seg:6,tensao:.12}));
};
const pesAjuste=(k,x,z)=>k.cil(.035,.036,.025,P.borracha,x,0,z,8,{b:.003});
const edge=(k,w,e,x,y,z,m=P.grafite)=>{k.caixa(w-.035,.025,.014,m,x,y,z+e/2-.015,{b:.003});};
const painelTorre=(k,x,y,z,w,h)=>{
  k.caixa(w*.76,h*.82,.014,P.grafite,x,y+h*.07,z,{b:.008});
  k.quad(w*.6,h*.47,{...P.malha,l:'furniturePunched'},x,y+h*.39,z+.008);
  k.quad(w*.14,h*.07,luz(0x7cbfff,2.2),x+w*.21,y+h*.82,z+.009);
  for(let i=0;i<2;i++)k.quad(w*.15,.014,P.preto,x-w*.16+i*w*.19,y+h*.79,z+.009);
};
const caneca = (k,x,y,z,c) => { const m={c,r:.27,l:'furnitureCeramicGlaze'};hollowVessel(k,x,y,z,[[.028,0],[.032,.067],[.032,.075]],m,{wall:.004,floor:.006,seg:10});k.cil(.0275,.0275,.002,{c:0x2a170d,r:.25,l:'furnitureWater'},x,y+.052,z,12,{b:0});k.toro(.02,.006,m,x+.036,y+.038,z,{s1:5,s2:10}); };
const livros=(k,d,x,y,z,w)=>{let a=0;while(a<w-.05){const e=.025+d.r()*.035,h=.17+d.r()*.11,c=pick(d,CORES),depth=.17+d.r()*.04,rz=d.r()<.08?-.14:0;
 const spine={c,r:.74,l:'furnitureVeneer'};
 k.em(x+a+e/2,y+h/2,z,0,0,0,k=>bookBinding(k,e,h,depth,P.papel,spine,{c,r:.68,l:'furniturePaper'}));
 a+=e+.003;}};

export function vaso(k, d, x, z, tam = 1, tipo = 0) {
  k.em(x, 0, z, d.r() * 6, 0, 0, k => {
    const pt = tipo === 1 ? P.terracota : P.ceramica; hollowVessel(k,0,0,0,[[.13,0],[.15,.03],[.19,.26],[.20,.30]],pt,{wall:.023,floor:.025,seg:24}); k.cil(.17, .17, .01, P.terra, 0, .25, 0, 12, { b: 0 });
    if (tipo === 0) { for (let i = 0; i < 11; i++) { const a = i * 2.4, q = .3 + d.r() * .35; folhao(k, 0, .26, 0, a, .42 + d.r() * .35, .11 + d.r() * .05, q, i % 3 ? P.folha : P.folha2); } }
    else { k.cil(.018, .03, .4, P.nogueira, 0, .25, 0, 7, { rz: .05, b: 0 }); copa(k, d, 0, .8, 0, .27, .25, .27, 34, .27, 0x6fae52, { cel: CEL.cerca, vento: .25, corte: .95 }); }
  }, tam);
}
/** Folha larga e curva, com nervura dobrada (dupla face) */
export function folhao(k,x,y,z,ang,comp,larg,abre,m){
 const rows=6,positions=[],uv=[],indices=[],g=new BufferGeometry();
 let px=0,py=0,inc=Math.PI/2-abre*.5;const spine=[[0,0]];for(let j=0;j<5;j++){px+=Math.cos(inc)*comp/5;py+=Math.sin(inc)*comp/5;spine.push([px,py]);inc-=abre*.62;}
 for(let j=0;j<=rows;j++){
  const t=j/rows,w=larg*.5*Math.pow(Math.sin(Math.PI*t),.78),a=Math.min(4,Math.floor(t*5)),f=t*5-a;px=spine[a][0]+(spine[a+1][0]-spine[a][0])*f;py=spine[a][1]+(spine[a+1][1]-spine[a][1])*f;
  for(const side of [-1,-.48,0,.48,1]){
   const edge=Math.abs(side),fold=w*(.20*edge+.045*Math.sin(t*Math.PI*6)*edge);
   positions.push(px,py-fold,side*w);uv.push(side*.5+.5,t);
  }
 }
 for(let j=0;j<rows;j++)for(let i=0;i<4;i++){const a=j*5+i;indices.push(a,a+5,a+1,a+1,a+5,a+6);}
 g.setAttribute('position',new Float32BufferAttribute(positions,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 const normals=g.attributes.normal;for(let i=0;i<normals.count;i++)if(Math.hypot(normals.getX(i),normals.getY(i),normals.getZ(i))<.01)normals.setXYZ(i,0,1,0);
 k.em(x,y,z,-ang,0,0,k=>k.geo(g,{...m,q:'fo'},0,0,0,{uv:.35,prune:true}));
}
export function networkSocket(k,x,y,z,w=.052,h=.057){
 const lip=.005,front=z+.006,back=z-.005;
 const ring=new BufferGeometry(),p=[],uv=[],ix=[];
 const outer=[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]],inner=[[-w/2+lip,lip],[w/2-lip,lip],[w/2-lip,h-lip],[-w/2+lip,h-lip]];
 const face=(a,b,c,d)=>{const i=p.length/3;for(const v of [a,b,c,d]){p.push(...v);uv.push(v[0]/w+.5,v[1]/h);}ix.push(i,i+1,i+2,i,i+2,i+3);};
 for(let i=0;i<4;i++){const j=(i+1)%4,a=outer[i],b=outer[j],c=inner[i],d=inner[j];face([...a,front-z],[...b,front-z],[...d,front-z],[...c,front-z]);face([...c,front-z],[...d,front-z],[...d,back-z],[...c,back-z]);face([...b,front-z],[...a,front-z],[...a,back-z],[...b,back-z]);}
 ring.setAttribute('position',new Float32BufferAttribute(p,3));ring.setAttribute('uv',new Float32BufferAttribute(uv,2));ring.setIndex(ix);ring.computeVertexNormals();k.geo(ring,P.aco,x,y,z,{uv:1,prune:true});
 k.quad(w-2*lip,h-2*lip,P.preto,x,y+h/2,back+.0006);
 k.quad(w*.55,.004,P.latao,x,y+h*.77,back+.0012);
}
const statusMarker=(k,d,kind,x,y,z,w,h,base=0x59d39a,index=0)=>{
  d.motion.push({kind,x,y,z,w,h,index,base});
  if(!d.dynamicMotion)k.quad(w,h,luz(base,2),x,y,z);
};
export function cameraHead(k){
  moldedSlab(k,.18,.14,.3,P.branco,0,-.06,0,{radius:.045,steps:2});
  k.em(0,.012,.153,0,Math.PI/2,0,k=>{
   hollowVessel(k,0,0,0,[[.054,0],[.061,.010],[.061,.034],[.057,.046]],P.preto,{wall:.018,floor:.006,seg:16});
   k.cil(.038,.038,.004,P.grafite,0,.025,0,14,{b:0});
   k.esf(.036,{c:0x2f7c96,m:.35,r:.12},0,.030,0,{sx:1,sy:.29,sz:1,t0:0,t1:.5,seg:16,pil:5});
   k.toro(.043,.004,P.grafite,0,.043,0,{rx:Math.PI/2,s1:5,s2:16});
  });
  moldedSlab(k,.22,.025,.33,P.grafite,0,.08,0,{radius:.032,steps:1});
  k.caixa(.045,.015,.06,P.aco,0,-.075,0,{b:.004});
}
const ventilador=(k,d,x,y,z,r,vert)=>{
  k.em(x,y,z,0,vert?0:-Math.PI/2,0,k=>{
    fanHousing(k,r);
    if(!d.dynamicMotion)k.em(0,0,0,0,0,0,fanBlades,r);
  });
  d.ventos.push([x,y,z,r,!!vert]);
};
const etiqueta = (k, x, y, z, w = .12) => { k.quad(w, w * .5, P.papel, x, y, z); k.quad(w * .8, w * .08, P.preto, x, y + w * .1, z + .002); };
const raio = (k, x, y, z) => { k.quad(.16, .16, P.amarelo, x, y, z, { rz: Math.PI / 4 }); k.quad(.03, .09, P.preto, x, y + .012, z + .002, { rz: -.35 }); };
const aletas = (k, w, h, d, m, x, y, z, n, vert) => { for (let i = 0; i < n; i++) vert ? k.caixa(.018, h, d, m, x - w / 2 + (i + .5) * w / n, y, z, { b: .004 }) : k.caixa(w, .018, d, m, x, y + (i + .5) * h / n, z, { b: .004, rx: .45 }); };
const pe = (k, w, d) => { for (const x of [-1, 1]) for (const z of [-1, 1]) k.cil(.03, .035, .05, P.borracha, x * (w / 2 - .08), 0, z * (d / 2 - .08), 8, { b: 0 }); };

const equipTrim=(k,w,e,H)=>{
  for(const x of [-1,1]){k.caixa(.012,H-.16,e*.72,P.grafite,x*(w/2+.002),.08,0,{b:.004});
    k.em(x*(w/2+.009),H*.63,0,x*Math.PI/2,0,0,k=>{k.quad(e*.55,.2,{...P.malha,l:'furniturePunched'},0,0,0);k.quad(e*.32,.015,P.claro,0,.145,.001);});}
  k.chao(-w*.35,-e*.235,w*.35,e*.235,H+.002,P.grafite);
};
export function porcelainInsulator(k,x,y,z,baseR,step,count,seg=12){
 const points=[[0,0],[baseR*.58,0]],core=baseR*.43;
 for(let i=0;i<count;i++){
  const h=i*step,r=baseR*(1-.055*i);
  points.push([r,h+step*.18],[r*.94,h+step*.29],[core,h+step*.58],[core,h+step*.90]);
 }
 points.push([core,count*step],[0,count*step]);
 const geometry=new LatheGeometry(points.map(([r,h])=>new Vector2(r,h)),seg);
 k.geo(geometry,{c:0x8a4a34,r:.2,l:'furnitureGlaze'},x,y,z,{prune:true});
}
export const BUILD = {
  mesa(k, d) {
    const tampo = pick(d, [P.madeira, P.carvalho, P.nogueira]), y = .645; moldedSlab(k,1.72,.035,.72,tampo,0,.61,-.08,{radius:.085});
    for (const s of [-1, 1]) { k.caixa(.065,.45,.055,P.grafite,s*.78,.03,-.08,{b:.007});k.caixa(.045,.147,.041,P.aco,s*.78,.48,-.08,{b:0}); moldedSlab(k,.090,.03,.62,P.grafite,s*.78,.025,-.08,{radius:.041,steps:1}); k.caixa(.04, .035, .56, P.grafite, s * .78, .575, -.08); } k.caixa(1.5, .05, .03, P.grafite, 0, .5, -.3); k.caixa(1.3,.24,.015,tec(0x5b6678),0,.34,-.4);
    edge(k,1.72,.72,0,.595,-.08,P.nogueira);
    for(const x of [-.78,.78]){pesAjuste(k,x,-.34);pesAjuste(k,x,.18);k.caixa(.075,.08,.075,P.aco,x,.46,-.08,{b:.006});}
    k.caixa(1.28,.065,.12,P.escuro,0,.53,-.33,{b:.008});k.tubo([[-.22,.62,-.32],[-.22,.49,-.34],[.35,.49,-.34],[.52,.40,-.31]],.009,P.borracha,{n:12,seg:5});
    monitor(k, -.29, y, -.24, pick(d, ['codigo', 'codigo', 'graficos', 'design']), .52, .3, .2); monitor(k, .29, y, -.24, pick(d, ['terminal', 'graficos', 'texto', 'perda']), .52, .3, -.2); teclado(k, -.04, y, .1);
    cabinetShell(k,.19,.4,.38,P.escuro,.58,.06,-.12,{wall:.013});k.caixa(.16,.35,.022,{...P.malha,l:'furniturePunched'},.58,.08,.055,{b:.003});k.caixa(.014,.32,.25,P.vidro,.667,.095,-.12,{b:0});k.caixa(.012,.22,.19,{c:0x386b4c,r:.6,l:'furniturePCB'},.643,.115,-.14,{b:.003});painelTorre(k,.58,.06,.077,.19,.4);k.quad(.012,.26,luz(pick(d,[0x5ab0ff,0xf2b35d,0x59d39a]),2.4),.53,.27,.086);k.caixa(.17,.022,.29,P.grafite,.58,.031,-.12,{b:.006}); caneca(k, -.58 + d.r() * .1, y, .06, pick(d, CORES));
    if (d.r() < .55) { k.caixa(.17, .02, .23, tinta(pick(d, CORES), .7), .56, y, .08, { ry: .2, b: .004 }); k.caixa(.15, .018, .21, P.papel, .565, y + .02, .08, { ry: .05, b: .003 }); } else { hollowVessel(k,.66,y,-.2,[[.035,0],[.037,.012],[.045,.07]],P.ceramica,{wall:.006,floor:.007,seg:10});k.cil(.038,.038,.004,P.terra,.66,y+.052,-.2,10,{b:0}); for (let i = 0; i < 6; i++) folhao(k, .66, y + .06, -.2, i * 1.05, .13, .035, .5, P.folha); }
    if (d.r() < .5) { k.cil(.05, .06, .015, P.latao, -.7, y, -.27, 12); k.tubo([[-.7, y, -.27], [-.7, y + .24, -.27], [-.62, y + .33, -.22]], .008, P.latao); k.em(-.6,y+.27,-.2,0,0,.5,k=>{lampShade(k,0,0,0,.06,.025,.07,P.latao,.004,true);k.esf(.021,luz(0xffd9a0,5),0,.029,0,{seg:6});}); d.luzes.push([-.6, -.1, 1.1, 0xffc27a, .5]); }
    cadeira(k, 0, .5, Math.PI, pick(d, [0x33425f, 0x3d3f47, 0x4a5f58, 0x6b3f3a])); d.assentos.push([0, .5, Math.PI, .47, 'digita']); d.luzes.push([0, .1, 1.3, 0x7fb4ff, .22]);
  },
  bancada(k, d) {
    moldedSlab(k,.92,.035,.74,P.carvalho,0,.61,0,{radius:.045}); for (const x of [-.4, .4]) for (const z of [-.3, .3]) k.caixa(.045, .585, .045, P.grafite, x, .025, z); k.caixa(.8, .025, .6, P.grafite, 0, .16, 0); k.caixa(.18, .1, .28, P.cinza, .22, .185, 0);
    edge(k,.92,.74,0,.595,0);for(const x of [-.4,.4])for(const z of [-.3,.3])pesAjuste(k,x,z);
    k.caixa(.72,.06,.032,P.aco,0,.38,-.32,{b:.005});k.caixa(.27,.12,.19,P.claro,-.17,.20,.07,{b:.007});puxador(k,-.17,.255,.176,.12);
    k.caixa(.29,.008,.30,tec(0x426064),.29,.645,.08,{b:.004});
    d.slots.push([0,.65,-.02,.26,.5,.52,'torre']); k.caixa(.24, .012, .15, P.escuro, .28, .653, .18, { ry: -.4 }); k.tubo([[-.1, .7, -.3], [-.2, .66, -.36], [-.3, .3, -.34], [-.3, .02, -.3]], .009, P.borracha);
  },
  reuniao(k, d) {
    moldedSlab(k,1.32,.045,.62,P.nogueira,0,.675,0,{radius:.16});
    k.caixa(1.23,.04,.54,P.grafite,0,.635,0,{b:.012});k.caixa(.19,.012,.17,P.aco,0,.72,-.16,{b:.003});
    for(const x of [-.06,0,.06])k.chao(x-.014,-.18,x+.014,-.15,.733,P.preto); k.em(0, 0, 0, 0, 0, 0, k => { k.cil(.09, .11, .65, P.grafite, -.45, .03, 0, 14); k.cil(.09, .11, .65, P.grafite, .45, .03, 0, 14); k.cil(.3, .32, .03, P.grafite, -.45, 0, 0, 18); k.cil(.3, .32, .03, P.grafite, .45, 0, 0, 18); });
    k.chao(-1.46, -.94, 1.46, .96, .008, { c: 0x46536e, r: 1, l: 'tapete' });
    for(const [x,z,ry] of [[-.44,.72,Math.PI],[.44,.72,Math.PI],[-1.06,-.08,Math.PI/2],[1.06,-.08,-Math.PI/2]]) {cadeira(k,x,z,ry,0x5a4a78);d.assentos.push([x,z,ry,.43,'reuniao']);}
    k.caixa(.24, .012, .17, P.aco, .3, .72, .15, { ry: .3 }); k.tela(.22, .14, 'texto', .32, .80, .1, .3, -.3); caneca(k, -.35, .72, -.15, 0xe3ded2); caneca(k, -.1, .72, .17, 0xc0553f); k.cil(.085, .088, .03, P.escuro, 0, .72, .018, 18); k.toro(.075, .004, luz(0x59d39a, 3), 0, .751, .018, { rx: Math.PI / 2, s1: 4 });
    k.tela(1.5, .84, 'graficos', 0, 1.42, -.93); d.luzes.push([0, 0, 1.7, 0xffe2b8, .5], [0, -.7, 1.2, 0x7fb4ff, .3]);
    k.caixa(3,2.1,.025,P.vidro,0,.05,-.98,{b:0});for(const x of [-1.48,1.48])k.caixa(.025,2.1,1.9475,P.vidro,x,.05,.00625,{b:0});for(const y of [0,2.14]){k.caixa(3.02,.05,.045,P.grafite,0,y,-.98);for(const x of [-1.48,1.48])k.caixa(.045,.05,1.9475,P.grafite,x,y,.01625);}for(const x of [-1.48,1.48])for(const z of [-.98,.97])k.caixa(.05,2.20,.05,P.grafite,x,0,z);
    k.quad(2.88,.09,{c:0xe8eef6,r:.9},0,.95,-.963);
  },
  cafe(k, d) {
    cabinetShell(k,1.86,.78,.5,{c:0x2f4a4a,r:.6,l:'furnitureEnamel'},0,.06,-.2);for(const x of [-.465,0,.465])k.caixa(.022,.735,.45,P.claro,x,.082,-.2,{b:0});for(const [a,b] of [[-.908,-.476],[-.454,-.011],[.011,.454],[.476,.908]])k.caixa(b-a,.022,.45,P.claro,(a+b)/2,.43,-.2,{b:0}); k.caixa(1.8, .06, .44, P.preto, 0, 0, -.2); k.caixa(1.30,.045,.62,P.madeira,-.32,.84,-.16,{b:.012});k.caixa(.64,.045,.17,P.madeira,.65,.84,-.385,{b:.008});k.caixa(.64,.045,.15,P.madeira,.65,.84,.075,{b:.008});k.caixa(.11,.045,.30,P.madeira,.915,.84,-.15,{b:.008});k.caixa(.11,.045,.30,P.madeira,.385,.84,-.15,{b:.008});basin(k,.65,.883,-.15,.43,.30,.13,P.aco,{wall:.014});k.cil(.047,.047,.006,P.grafite,.65,.767,-.15,12,{b:0});k.tubo([[.82,.885,-.30],[.82,1.09,-.30],[.76,1.15,-.20],[.68,1.11,-.13]],.015,P.cromo,{n:12,seg:8}); for(let i=1;i<4;i++){moldedSlab(k,.44,.70,.012,{c:0x37585a,r:.55,l:'furnitureEnamel'},-.69+i*.46,.10,.055,{radius:.006,steps:1});puxador(k,-.69+i*.46,.70,.08,.14);}for(let i=0;i<4;i++)k.cil(.105,.105,.012,P.ceramica,-.69,.14+i*.015,-.14,10,{b:.002});caneca(k,-.78,.455,-.14,0xe6e0d2);hollowVessel(k,-.59,.455,-.14,[[.04,0],[.08,.025],[.085,.04]],P.ceramica,{wall:.008,floor:.008,seg:8});
    cabinetShell(k,.34,.36,.32,P.grafite,-.62,.885,-.24,{wall:.027});
    k.caixa(.27,.055,.018,P.escuro,-.62,1.061,-.069,{b:.008});
    k.caixa(.30,.03,.18,P.aco,-.62,.906,-.034,{b:.006});
    for(const x of [-.705,-.62,-.535])k.caixa(.012,.005,.14,P.grafite,x,.938,-.034,{b:0});
    k.cil(.016,.016,.08,P.cromo,-.76,1.07,-.04,8,{rz:.25});
    k.caixa(.035,.035,.014,P.escuro,-.73,1.19,-.074,{b:.004}); moldedSlab(k,.36,.05,.34,P.cromo,-.62,1.245,-.24,{radius:.045,steps:2}); k.caixa(.26, .02, .16, P.cromo, -.62, .9, -.04); for (const s of [-1, 1]) { k.cil(.03, .025, .04, P.cromo, -.62 + s * .07, 1.05, -.04, 10); k.caixa(.02, .02, .1, P.nogueira, -.62 + s * .07, 1.07, .03); } k.quad(.12, .03, luz(0x59d39a, 2.4), -.62, 1.2, -.078); for (let i = 0; i < 4; i++) {const x=-.73+i*.07;const g=new LatheGeometry([[0,0],[.026,0],[.03,.05],[.0265,.05],[.023,.005],[0,.005]].map(([r,h])=>new Vector2(r,h)),10);k.geo(g,P.ceramica,x,1.295,-.24,{prune:true});k.toro(.015,.0035,P.ceramica,x,1.322,-.282,{ry:Math.PI/2,s1:4,s2:8});}
    hollowVessel(k,.05,.885,-.16,[[.10,0],[.115,.02],[.16,.055],[.165,.07]],P.ceramica,{wall:.012,floor:.012,seg:20}); [0xc0392b, 0xe0a030, 0x8cb84a, 0xc0392b].forEach((c, i) => k.esf(.045, tinta(c, .35), .05 + Math.cos(i * 1.6) * .06, .96, -.16 + Math.sin(i * 1.6) * .06, { seg: 8 }));
    hollowVessel(k,.26,.885,-.32,[[.05,0],[.054,.025],[.054,.18],[.05,.2]],{c:0x9fd2e8,r:.15,q:'vd'},{wall:.004,floor:.006,seg:14});k.cil(.048,.048,.09,{c:0x82bdd0,r:.18,l:'furnitureWater'},.26,.892,-.32,12,{b:0});
    for (const x of [-.45, .1, .65]) { k.cil(.15, .14, .045, tec(0xc56f35), x, .6, .36, 16, { b: .02 }); k.cil(.018, .018, .58, P.cromo, x, .02, .36, 8); k.cil(.13, .14, .02, P.cromo, x, 0, .36, 16); k.geo(new LatheGeometry([[.092,0],[.108,0],[.108,.016],[.092,.016],[.092,0]].map(([r,y])=>new Vector2(r,y)),14),P.cromo,x,.232,.36,{prune:true});k.caixa(.194,.012,.023,P.cromo,x,.234,.36,{b:0});for(const side of [-1,1])k.caixa(.023,.012,.0855,P.cromo,x,.234,.36+side*.05425,{b:0}); d.assentos.push([x, .37, Math.PI, .7, 'bebe']); }
    for (const x of [-.5, .3]) { k.cil(.004, .004, .7, P.preto, x, 1.9, -.1, 5, { b: 0 }); lampShade(k,x,1.77,-.1,.14,.03,.13,P.latao,.006); k.esf(.045, luz(0xffd08a,7),x,1.81,-.1,{seg:8}); } k.caixa(1.3, .02, .03, P.latao, -.1, 2.6, -.1); d.luzes.push([-.1, .1, 1.9, 0xffb968, 1]);
  },
  sofa(k, d) {
    const f=tec(0x8c5f4d,'furnitureQuilt'),g=tec(0x9a6b57,'furnitureQuilt'); k.chao(-.96, -.96, .96, .96, .008, { c: 0x5e6b86, r: 1, l: 'tapete' }); k.chao(-.86, -.86, .86, .86, .011, { c: 0xcabfa8, r: 1, l: 'tapete' });
    k.caixa(1.8,.2,.56,f,0,.08,-.48,{b:.04}); k.caixa(1.8, .56, .2, f, 0, .1, -.86, { b: .06 }); k.caixa(.72,.2,1.025,f,-.56,.08,.3125,{b:.04}); k.caixa(.2,.56,1.62,f,-.88,.1,.04,{b:.06}); k.caixa(.16, .4, .74, f, .86, .1, -.56, { b: .05 });
    for(const x of [-.32,.38]){upholsteredCushion(k,.68,.13,.6,g,x,.27,-.45);
      k.caixa(.64,.009,.009,tec(0xa47a67),x,.355,-.149,{b:.002});moldedSlab(k,.64,.34,.09,g,x,.32,-.737,{radius:.037,rx:-.10,steps:2});}
    for(const z of [.1,.55]){upholsteredCushion(k,.6,.13,.44,g,-.47,.27,z);moldedSlab(k,.09,.34,.40,g,-.752,.32,z,{radius:.037,rz:.10,steps:2});}
    k.caixa(.15,.045,.68,g,.86,.49,-.56,{b:.018}); [[-.55, -.595, 0xd9a441, .25], [.55, -.585, 0x3f7a7a, -.2], [.25, -.595, 0xe3ded2, .1], [-.668, .5, 0x3f7a7a, 1.4]].forEach(([x, z, c, r]) => k.em(x,.53,z,r,-.28,0,k=>sculptedSolid(k,[[0,.255,.075,.033],[.055,.305,.106,.052],[.15,.32,.11,.054],[.24,.308,.098,.042],[.30,.256,.071,.031]],tec(c),0,-.15,0,{steps:2})));
    for (const [x, z] of [[-.85, -.88], [.85, -.88], [.85, -.25], [-.85, .78], [-.25, .78]]) k.cil(.022, .016, .09, P.nogueira, x, 0, z, 7);
    k.cil(.36, .36, .035, P.nogueira, .42, .33, .36, 24); for (let i = 0; i < 3; i++) { const a = i * 2.09; k.cil(.014, .012, .35, P.grafite, .42 + Math.cos(a) * .2, 0, .36 + Math.sin(a) * .2, 6, { rz: Math.cos(a) * .2, rx: -Math.sin(a) * .2 }); } k.caixa(.2, .02, .27, tinta(0x3f6fa8, .5), .36, .365, .4, { ry: .5 }); caneca(k, .56, .365, .28, 0xe3ded2);
    k.cil(.13, .15, .02, P.latao, .82, 0, .02, 16); k.cil(.01, .01, 1.35, P.latao, .82, .02, .02, 7); lampShade(k,.82,1.3,.02,.17,.12,.22,{c:0xffdca8,r:.8,e:.85,l:'furnitureUpholstery'},.006); k.esf(.05, luz(0xffd9a0, 7), .82, 1.38, .02, { seg: 8 }); d.luzes.push([.6, 0, 2, 0xffb464, 1.1]);
    d.assentos.push([-.3, -.42, 0, .47, 'relaxa'], [.38, -.42, 0, .47, 'relaxa'], [-.45, .5, Math.PI / 2, .47, 'relaxa']);
  },
  leitura(k,d){
    k.chao(-.94,-.94,.94,.94,.008,tec(0x607285,'tapete'));
    for(const x of [-.48,.48]){const f=tec(x<0?0x536b73:0x6d647c);k.caixa(.67,.19,.68,f,x,.10,-.33,{b:.04});sculptedSolid(k,[[0,.63,.15,.06],[.12,.67,.16,.07],[.41,.66,.15,.07,0,-.015],[.48,.57,.12,.054,0,-.013]],f,x,.16,-.61,{steps:2});upholsteredCushion(k,.50,.095,.50,f,x,.28,-.28);for(const s of [-1,1]){k.caixa(.10,.32,.62,f,x+s*.28,.18,-.33,{b:.03});for(const z of [-.56,-.10]){k.cil(.024,.032,.097,P.nogueira,x+s*.235,.007,z,8,{b:0});k.cil(.026,.027,.009,P.borracha,x+s*.235,0,z,8,{b:0});}}d.assentos.push([x,-.26,0,.44,'leitura']);}
    k.caixa(.56,.06,.35,P.carvalho,0,.38,.56,{b:.012});for(const x of [-.22,.22])k.caixa(.035,.38,.26,P.grafite,x,0,.56,{b:.004});k.caixa(.17,.025,.22,P.papel,-.11,.44,.56,{ry:.25,b:.003});k.caixa(.18,.004,.226,P.nogueira,-.11,.437,.56,{ry:.25,b:0});k.caixa(.18,.004,.226,P.nogueira,-.11,.465,.56,{ry:.25,b:0});k.caixa(.20,.035,.20,tinta(0xa75e52,.65),.12,.44,.55,{ry:-.2,b:.004});
  },
  lazer(k,d){
    k.chao(-.94,-.94,.94,.94,.008,tec(0x576e69,'tapete'));moldedSlab(k,.89,.045,.75,P.carvalho,0,.64,0,{radius:.11});k.caixa(.20,.62,.22,P.grafite,0,0,0,{b:.018});k.caixa(.55,.045,.55,P.grafite,0,0,0,{b:.012});k.caixa(.50,.025,.50,P.nogueira,0,.685,0,{b:.004});
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)k.chao(-.24+i*.06,-.24+j*.06,-.18+i*.06,-.18+j*.06,.712,(i+j)%2?P.carvalho:P.nogueira);
    const pieces={pawn:[[0,.019],[.006,.019],[.012,.012],[.028,.008],[.031,.013],[.041,.009],[.044,0]],rook:[[0,.021],[.007,.021],[.013,.014],[.037,.012],[.041,.019],[.053,.019],[.053,0]],bishop:[[0,.021],[.008,.021],[.015,.012],[.035,.007],[.042,.015],[.054,.012],[.064,0]],queen:[[0,.023],[.007,.023],[.015,.012],[.045,.008],[.054,.018],[.062,.012],[.07,.008],[.074,0]],king:[[0,.024],[.008,.024],[.016,.013],[.046,.01],[.057,.017],[.064,.009],[.07,0]]};
    for(const [side,m] of [[-1,P.ceramica],[1,P.escuro]])for(const [file,rank,type] of [[0,0,'rook'],[2,0,'bishop'],[3,0,'queen'],[4,0,'king'],[7,0,'rook'],[1,1,'pawn'],[3,2,'pawn']]){
      const x=-.21+file*.06,z=side*(.21-rank*.06),profile=pieces[type];
      const g=new LatheGeometry([[0,0],...profile.map(([y,r])=>[r,y])].map(([r,h])=>new Vector2(r,h)),8);k.geo(g,m,x,.713,z,{prune:true});
      if(type==='king'){k.caixa(.009,.019,.009,m,x,.78,z,{b:0});k.caixa(.023,.007,.009,m,x,.788,z,{b:0});}
    }
    cadeira(k,0,.71,Math.PI,0x3e6d66);cadeira(k,0,-.71,0,0x5d6479);d.assentos.push([0,.71,Math.PI,.47,'joga'],[0,-.71,0,.47,'joga']);
  },
  planta(k, d) { vaso(k, d, 0, 0, 1.25, d.r() < .5 ? 0 : 1); },
  arte(k, d) { k.loft([[0,.34,.34],[.04,.335,.335],[.07,.285,.285],[.25,.27,.27],[.30,.30,.30]],P.concreto,0,0,0,24); k.cil(.27, .27, .02, luz(0xf2b35d, 2.5), 0, .3, 0, 24); d.gira = [0, .92, 0]; d.luzes.push([0, 0, 1.7, 0xffb355, .9]); },
  estante(k, d) {
    k.caixa(1.84, .06, .38, P.nogueira, 0, 0, -.25); k.caixa(1.84, .04, .38, P.nogueira, 0, 1.9, -.25); k.caixa(1.8, 1.86, .015, { ...P.nogueira, k: .6 }, 0, .05, -.43); for (const x of [-.9, -.3, .3, .9]) k.caixa(.035, 1.86, .37, P.nogueiraV, x, .05, -.25);
    for (let r = 0; r < 5; r++) { if (r) k.caixa(1.8, .025, .36, P.nogueira, 0, .06 + r * .37, -.25, { b: .005 }); for (let c = 0; c < 3; c++) { const x = -.88 + c * .6, y = (r ? .085 : .06) + r * .37, q = (r * 3 + c * 5 + Math.floor(d.r() * 2)) % 7; if (q === 2) { livros(k, d, x, y, -.2, .3); vasinho(k, x + .43, y, -.18); } else if (q === 5) { k.esf(.1, tinta(0x3f7a9a, .3), x + .3, y + .15, -.18, { seg: 14 }); k.toro(.12, .008, P.latao, x + .3, y + .15, -.18, { rz: .4 }); k.cil(.04, .07, .052, P.latao, x + .3, y, -.18, 12, {b:.004}); } else livros(k, d, x, y, -.2, .54); } }
    for (let c = 0; c < 3; c++) k.caixa(.5, .008, .02, luz(0xffd6a0, 3), -.6 + c * .6, 1.885, -.1, { b: 0 }); d.luzes.push([0, .1, 1.1, 0xffc888, .5]);
  },
  labor(k, d) {
    cabinetShell(k,1.78,.72,.8,P.branco,0,.06,0);for(const x of [-.29,.29])k.caixa(.025,.676,.75,P.claro,x,.082,0,{b:0});for(const y of [.30,.525])for(const [a,b] of [[-.865,-.3025],[-.2775,.2775],[.3025,.865]])k.caixa(b-a,.022,.75,P.claro,(a+b)/2,y,0,{b:0}); k.caixa(1.7, .06, .72, P.preto, 0, 0, 0); k.caixa(1.88, .035, .92, { c: 0x23272f, r: .25,l:'furniturePolymer' }, 0, .78, 0, { b: .01 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { k.caixa(.5, .2, .012, P.claro, -.58 + i * .58, .1 + j * .225, .402, { b: .006 }); puxador(k,-.58+i*.58,.26+j*.225,.425,.16); }
    const y = .815; moldedSlab(k,.21,.029,.25,P.grafite,-.65,y,-.12,{radius:.038});
    k.tubo([[-.65,y+.027,-.216],[-.65,y+.13,-.216],[-.65,y+.247,-.185],[-.65,y+.285,-.105]],.038,P.branco,{n:9,seg:10});
    k.em(-.65,y+.111,-.09,0,Math.PI/2,0,k=>rectangularShell(k,[-.0775,-.065,.0775,.065],.018,P.grafite,[[-.0335,-.021,.0335,.021]])); k.caixa(.08,.003,.052,P.vidro,-.65,y+.121,-.09,{b:0});k.caixa(.024,.006,.009,P.aco,-.68,y+.124,-.113,{b:.001});k.caixa(.024,.006,.009,P.aco,-.62,y+.124,-.067,{b:.001});k.cil(.018,.018,.013,P.cromo,-.65,y+.084,-.09,8,{b:0});
    k.cil(.042,.036,.11,P.escuro,-.65,y+.202,-.13,10,{rx:.38});k.cil(.043,.043,.03,P.borracha,-.65,y+.301,-.111,10,{rx:.38});
    k.cil(.052,.052,.02,P.cromo,-.65,y+.190,-.09,12);for(const dx of [-.026,.026])k.cil(.017,.019,.057,P.aco,-.65+dx,y+.135,-.09,8);
    for(const sign of [-1,1])k.cil(.025,.025,.019,P.grafite,-.65+sign*.048,y+.141,-.19,10,{rz:Math.PI/2});
    moldedSlab(k,.44,.30,.32,P.claro,.62,y,-.2,{radius:.045});k.caixa(.365,.135,.016,P.grafite,.62,y+.027,-.035,{b:.006});
    k.quad(.29,.085,P.malha,.62,y+.098,-.026);k.caixa(.39,.015,.28,P.aco,.62,y+.30,-.2,{b:.004}); statusMarker(k,d,'lab',.56,y+.2,-.038,.2,.1,0x59d39a); d.motion.push({kind:'scan',x:-.65,y:y+.128,z:-.09,w:.009,h:.038}); for (let i = 0; i < 3; i++) k.cil(.014, .014, .015, P.grafite, .74, y + .08 + i * .07, -.035, 8, { rx: Math.PI / 2 });
    [0x59d39a, 0x7ec8e3, 0xf2b35d, 0xff9ec7].forEach((c, i) => { const x = -.3 + i * .09; hollowVessel(k,x,y,-.26,[[.034,0],[.034,.016],[.013,.093],[.013,.15]],{...P.vidro,c:0xe4f1fa},{wall:.003,floor:.004,seg:12});k.cil(.020,.030,.055,{c,r:.17,l:'furnitureWater'},x,y+.005,-.26,12,{b:0}); }); k.caixa(.34, .02, .05, P.madeira, -.15, y + .09, -.1); for (let i = 0; i < 7; i++) k.cil(.01, .01, .12, { c: CORES[i % 6], r: .1, e: .25 }, -.29 + i * .046, y + .01, -.1, 6);
    monitor(k, .16, y, -.22, 'perda', .44, .27, 0); teclado(k, .1, y, .2); k.caixa(.3, .08, .24, { c: 0x2f7a4a, r: .5,l:'furniturePCB' }, -.55, y, .22, { b: .006 }); for (let i = 0; i < 6; i++) k.caixa(.03 + d.r() * .03, .02, .03, i % 2 ? P.preto : P.latao, -.65 + (i % 3) * .09, y + .08, .17 + Math.floor(i / 3) * .09, { b: .003 }); // placa de protótipo
    cadeira(k, -.1, .72, Math.PI, 0x3d3f47); d.assentos.push([-.1, .72, Math.PI, .47, 'digita']); d.luzes.push([0, 0, 1.6, 0xcfe4ff, .5]);
  },
  holo(k, d) {
    k.cil(.78, .88, .1, P.escuro, 0, 0, 0, 36); k.loft([[0,.70,.70],[.07,.65,.65],[.24,.60,.60],[.44,.68,.68],[.48,.74,.74]],P.grafite,0,.10,0,30); k.cil(.86, .74, .07, P.escuro, 0, .58, 0, 36); k.toro(.8, .012, luz(0x4ab4ff, 3), 0, .652, 0, { rx: Math.PI / 2, s2: 40 }); k.toro(.73, .01, luz(0x4ab4ff, 2.2), 0, .11, 0, { rx: Math.PI / 2, s2: 40 }); k.cil(.52, .52, .012, luz(0x1c5a94, 1.1), 0, .648, 0, 36); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; k.caixa(.1, .3, .02, { c: 0x2a6fb3, e: .7 }, Math.cos(a) * .655, .2, Math.sin(a) * .655, { ry: -a + Math.PI / 2 }); }
    k.toro(.51,.009,P.aco,0,.663,0,{rx:Math.PI/2,s1:5,s2:24});d.holo = [0, 1.45, 0]; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, x = Math.cos(a) * 1.12, z = Math.sin(a) * 1.12; d.assentos.push([x, z, Math.atan2(-x, -z), 0, 'observa']); } d.luzes.push([0, 0, 2.1, 0x52b4ff, 1]);
  },
  anotacao(k, d) {
    for (const z of [-.5, .42]) { moldedSlab(k,1.76,.035,.56,P.carvalho,0,.61,z,{radius:.06}); for (const s of [-1, 1]) { k.caixa(.04, .61, .46, P.branco, s * .82, 0, z); } for (const x of [-.45, .45]) { k.em(x, .645, z - .1, 0, 0, 0, k => { k.caixa(.32, .012, .2, P.aco, 0, 0, .08, { b: .005 }); k.caixa(.27, .004, .1, P.escuro, 0, .012, .06, { b: 0 }); k.tela(.31, .19, pick(d, ['texto', 'design', 'graficos', 'texto']), 0, .115, -.05, 0, -.25); }); k.caixa(.13, .05, .18, tinta(pick(d, CORES), .7), x + .3, .645, z + .06, { b: .004 }); } }
    k.caixa(.014, .34, 1.5, tec(0x6f86a6), 0, .66, -.04, { b: .005 }); cadeira(k, -.45, -.06, Math.PI, 0x4a5f58); cadeira(k, .45, -.06, Math.PI, 0x4a5f58); d.assentos.push([-.45, -.06, Math.PI, .47, 'digita'], [.45, -.06, Math.PI, .47, 'digita'], [-.45, .82, Math.PI, .47, 'digita']); cadeira(k, -.45, .82, Math.PI, 0x4a5f58); d.luzes.push([0, 0, 1.5, 0xffe6c4, .45]);
  },
  rack(k, d, liq) {
    const n = liq ? 6 : 4, H = 2.08; k.caixa(.86, .07, .92, P.preto, 0, 0, 0); for (const s of [-1, 1]) { k.caixa(.035,H-.07,.9,{...P.grafite,l:'furniturePunched'},s*.4125,.07,0, { b: .006 }); k.caixa(.045,H-.1,.03,P.aco,s*.375,.08,.435, { b: .004 }); for (let i = 0; i < 14; i++) k.quad(.012, .012, P.preto, s * .375, .18 + i * .135, .452); }
    k.caixa(.86, .05, .92, P.escuro, 0, H, 0); k.caixa(.78, H - .12, .02, {...P.malha,l:'furniturePunched'}, 0, .09, -.44, { b: .004 }); k.caixa(.03, .2, .025, P.aco, .3, 1, -.46); k.caixa(.74,H-.12,.018,P.preto,0,.09,-.404,{b:0});
    for(let i=0;i<n;i++){const h=(H-.26)/n,y=.14+i*h;d.slots.push([0,y,.2,.7,h*.9,.46,'srv']);
      for(const sign of [-1,1]){k.caixa(.018,h*.76,.019,P.grafite,sign*.352,y+h*.06,.441,{b:0});k.caixa(.024,h*.23,.024,P.aco,sign*.354,y+h*.14,.447,{b:0});}
      k.caixa(.68,.011,.022,P.grafite,0,y+h*.92,.432,{b:0});
    } k.quad(.5, .022, luz(liq ? 0x4ab4ff : 0xf2b35d, 2.2), 0, H + .025, .462);
    for(const x of [-.32,.32]){k.caixa(.036,.075,.62,P.aco,x,.014,0,{b:.007});
      k.caixa(.028,.88,.02,P.grafite,x,.70,-.462,{b:.004});k.caixa(.026,.08,.025,P.aco,x,.68,-.466,{b:.004});}
    k.caixa(.66,.018,.35,P.malha,0,H+.05,.11,{b:.005});k.caixa(.34,.05,.2,P.escuro,0,H+.05,-.25); for (const x of [-.12, 0, .12]) k.cil(.03, .03, .02, P.borracha, x, H + .1, -.25, 8); d.brilho = [0, H + .12, 0];
    if (liq) { k.cil(.028, .028, H - .1, P.azul, -.33, .08, -.49, 9); k.cil(.028, .028, H - .1, P.vermelho, .33, .08, -.49, 9); for (let i = 0; i < 6; i++) { for(const side of [-1,1]){const y=.24+i*.3,x=side*.33;k.cil(.033,.033,.022,P.aco,x,y-.011,-.49,6,{b:0});k.tubo([[x,y,-.49],[side*.27,y,-.49],[side*.254,y,-.422]],.012,P.borracha,{n:3,seg:5,tensao:.05});} } } d.luzes.push([0, .7, .9, liq ? 0x54b8ff : 0x58e0c0, .3]);
  },
  /** Seis racks em corredor confinado, com teto e portas de vidro */
  salao(k, d, liq) {
    for (let i = 0; i < 6; i++) { const x = -2.5 + i, q = { ...dados('s' + i), r: d.r }; k.em(x, 0, -.46, 0, 0, 0, k => BUILD.rack(k, q, liq)); for (const s of q.slots) d.slots.push([s[0] + x, s[1], s[2] - .46, ...s.slice(3)]); (d.brilhos ||= []).push([x, q.brilho[1], -.46]); }
    const c = liq ? 0x4ab4ff : 0xf2b35d; for (const x of [-2.96, 2.96]) { k.caixa(.06, 2.3, .06, P.grafite, x, 0, .95); k.caixa(.05, 2.2, .86, P.vidro, x, .03, .5, { b: 0 }); } k.caixa(5.96, .07, .07, P.grafite, 0, 2.28, .95); for(let i=0;i<6;i++)k.caixa(.956,.03,.92,P.vidro,-2.5+i,2.281,.48,{b:0}); k.caixa(5.9, .02, .04, luz(c, 2.4), 0, 2.25, .9, { b: 0 }); for (let i = 1; i < 6; i++) k.caixa(.03, .05, .92, P.grafite, -3 + i, 2.27, .48, { b: 0 });
    k.chao(-2.9, .06, 2.9, .9, .006, { c: 0x6f7988, m: .5, r: .5, l: 'malha' }); if (liq) for (const [y, m] of [[2.5, P.azul], [2.62, P.vermelho]]) k.cil(.055, .055, 5.9, m, 0, y - 2.95, -.85, 10, { rz: Math.PI / 2 }); else k.caixa(5.9, .05, .3, P.aco, 0, 2.45, -.6, { b: .01 }); d.luzes.push([-1.5, .5, 2, liq ? 0x54b8ff : 0x9fe8d8, .5], [1.5, .5, 2, liq ? 0x54b8ff : 0x9fe8d8, .5]);
  },
  reservatorio(k, d) {
    k.cil(.98, 1, .12, P.concreto, 0, 0, 0, 30); k.loft([[0,.83,.83],[.045,.86,.86],[2.23,.86,.86],[2.30,.84,.84],[2.40,.72,.72],[2.49,.48,.48],[2.55,.07,.07]],{c:0xdfe5ea,r:.53,l:'furnitureEnamel',m:.20},0,.12,0,30);k.toro(.07,.008,P.aco,0,2.64,0,{rx:Math.PI/2,s1:5,s2:16}); for (const y of [.5, 1.3, 2.1]) k.toro(.87, .02, P.aco, 0, y, 0, { rx: Math.PI / 2, s2: 34, s1: 5 }); k.caixa(.2,1.9,.05,P.grafite,0,.32,.87,{b:.01});for(const x of [-.082,.082])k.caixa(.022,1.82,.020,P.aco,x,.36,.895,{b:.003}); d.nivel = [0, .36, .9, .13, 1.82, .03]; for (const s of [-.11, .11]) k.caixa(.02, 2.5, .02, P.amarelo, .62 + s * .8, .1, .66 - s * .8, { b: 0 }); for (let i = 0; i < 9; i++) k.caixa(.22, .015, .015, P.amarelo, .62, .4 + i * .25, .66, { ry: .78, b: 0 }); for(const y of [.35,1.2,2.05])for(const s of [-1,1]){const X=.62+s*.088,Z=.66-s*.088,L=Math.hypot(X,Z),ux=X/L,uz=Z/L;const a=.854,b=L+.010;k.caixa(b-a,.034,.042,P.aco,ux*(a+b)/2,y,uz*(a+b)/2,{ry:-Math.atan2(uz,ux),b:0});k.caixa(.042,.075,.065,P.grafite,ux*.856,y-.02,uz*.856,{ry:-Math.atan2(uz,ux),b:0});} k.tubo([[-.78,.05,.55],[-.78,.32,.55],[-.78,.55,.55],[-.62,.62,.55]],.075,P.azul,{n:8,seg:8});k.toro(.085,.013,P.aco,-.78,.34,.55,{rx:Math.PI/2,s1:5,s2:14}); k.quad(.5, .24, P.azul, 0, 2.3, .872);
  },
  etar(k, d) {
    for (const x of [-.85,.39]) {
      const w=1.14,e=1.66,t=.085,base=.10,rim=.70,water=.53;
      k.caixa(w,base,e,P.concreto,x,0,0,{b:.018});
      for(const side of [-1,1]){
        k.caixa(t,rim-base,e,P.concreto,x+side*(w-t)/2,base,0,{b:.008});
        k.caixa(w-2*t,rim-base,t,P.concreto,x,base,side*(e-t)/2,{b:.006});
      }
      k.caixa(w-2*t-.018,water-base-.008,e-2*t-.018,{c:x<0?0x5f7f58:0x3f8f9a,r:.12,l:'furnitureWater'},x,base+.005,0,{b:0});
      d.motion.push({kind:'water',x,y:water+.008,z:0,r:.34,index:x<0?0:1});
      k.caixa(w,.045,.15,{...P.aco,l:'furniturePunched'},x,.735,.1,{b:.006});for(const side of [-1,1])k.caixa(.043,.046,.14,P.grafite,x+side*.51,.69,.1,{b:0});k.tubo([[x-.38,.54,-.62],[x-.38,.64,-.62],[x-.38,.69,-.36]],.021,P.aco,{n:5,seg:6,tensao:0});k.cil(.065,.065,.06,P.grafite,x-.38,.55,-.62,10,{b:.004});
      for(const side of [-1,1])k.caixa(w,.019,.014,P.amarelo,x,.795,.1+side*.065,{b:0});
    } const rx = { c: 0x7a4fa8, r: .45, m: .2 };
    k.caixa(.42, 1.5, 1.5, P.claro, 1.27, .02, 0, { b: .02 }); aletas(k, .02, .7, 1.2, P.cinza, 1.49, .5, 0, 6); k.tubo([[-.85, .5, -.9], [-.85, .9, -.95], [.39, .9, -.95], [1.25, .9, -.95], [1.25, .9, -.7]], .06, rx, { tensao: 0 }); k.cil(.07, .07, .8, rx, 1.2, 1.5, .4, 10); d.slots.push([1.28, .95, .3, .26, .2, .46, 'visor']); raio(k, 1.27, .7, .757);
  },
  switch(k, d) { k.caixa(.86, .07, .9, P.preto); for (const s of [-1, 1]) k.caixa(.04,1.13,.88,{...P.grafite,l:'furniturePunched'},s*.41,.07,0); k.caixa(.74,1.1,.018,P.preto,0,.08,-.404,{b:0}); k.caixa(.86, .04, .9, P.escuro, 0, 1.2, 0); for (let i = 0; i < 3; i++) d.slots.push([0, .22 + i * .31, .15, .74, .26, .5, 'portas']); k.caixa(.78,1.08,.02,{...P.malha,l:'furniturePunched'},0,.09,-.43);equipTrim(k,.86,.9,1.24); for (let i = 0; i < 7; i++) { const x = -.3 + i * .1; k.tubo([[x, .55, .41], [x + .01, .46, .47], [x - .03, .3, .46], [-.36, .16, .44]], .009, tinta([0x3f7ad0, 0xe0b030, 0x3fa070][i % 3], .5)); } k.quad(.4, .02, luz(0x7ec8ff, 2.4), 0, 1.22, .452); d.luzes.push([0, .7, .8, 0x7ec8ff, .25]); },
  switchdesk(k,d) {
    k.caixa(.62,.08,.48,P.grafite,0,0,0,{b:.02});
    sculptedSolid(k,[[0,.46,.29,.04],[.045,.50,.32,.05],[.42,.50,.32,.05],[.48,.46,.28,.04]],P.aco,0,.08,0,{steps:1});
    moldedSlab(k,.68,.13,.42,P.escuro,0,.56,0,{radius:.042,steps:1});
    for(let i=0;i<8;i++){const x=-.277+i*.079;networkSocket(k,x,.59,.216);statusMarker(k,d,'network',x,.659,.219,.021,.011,0x59d39a,i);}
    for(let i=0;i<4;i++){const x=-.24+i*.16;k.tubo([[x,.61,.226],[x,.54,.29],[x*.8,.19,.31]],.009,tinta(i%2?0x3f7ad0:0xe0b030,.5));}
    d.luzes.push([0,.35,.7,0x7ec8ff,.25]);
  },
  switch200(k,d) {
    BUILD.switch(k,d);k.quad(.75,.07,luz(0x55e0d0,2.6),0,1.12,.454);
  },
  switchfabric(k,d) {
    k.caixa(.88,.08,.88,P.grafite,0,0,0);cabinetShell(k,.83,1.82,.78,P.escuro,0,.08,0,{wall:.025});
    k.caixa(.77,1.62,.03,P.claro,0,.14,.399,{b:.01});
    for(let j=0;j<4;j++){k.caixa(.7,.31,.032,P.grafite,0,.24+j*.35,.428);for(let i=0;i<8;i++){const x=-.292+i*.083;networkSocket(k,x,.33+j*.35,.449,.053,.054);statusMarker(k,d,'network',x,.42+j*.35,.451,.021,.012,j%2?0x55e0d0:0x7b9dff,j*8+i);}}
    k.quad(.66,.05,luz(0x8eb8ff,3),0,1.85,.399);d.luzes.push([0,.45,1.15,0x7b9dff,.35]);
  },
  storage(k, d) { k.caixa(.86, .07, .9, P.preto); for (const s of [-1, 1]) k.caixa(.04,1.8,.88,{...P.claro,l:'furnitureSteel'},s*.41,.07,0); k.caixa(.74,1.78,.018,P.preto,0,.08,-.404,{b:0}); k.caixa(.86, .05, .9, P.claro, 0, 1.87, 0); for (let i = 0; i < 3; i++) d.slots.push([0, .16 + i * .56, .18, .74, .5, .46, 'discos']); k.caixa(.78,1.76,.02,{...P.malha,l:'furniturePunched'},0,.09,-.43);equipTrim(k,.86,.9,1.92); k.quad(.4, .02, luz(0xa99bf5, 2.4), 0, 1.895, .452); d.luzes.push([0, .7, .8, 0x9a8cff, .25]); },
  fibra(k, d) { sculptedSolid(k,[[0,.36,.24,.034],[.04,.40,.28,.042],[1.01,.40,.28,.042],[1.05,.36,.24,.034]],P.claro,0,.1,0,{steps:2}); k.caixa(.34, .1, .22, P.concreto, 0, 0, 0); k.caixa(.34,.9,.012,P.branco,0,.18,.142);for(const x of [-.145,.145])k.caixa(.018,.64,.012,P.grafite,x,.25,.15,{b:.002});k.quad(.21,.10,P.malha,0,.32,.149); k.cil(.012, .012, .02, P.cromo, .12, .6, .15, 8, { rx: Math.PI / 2 }); etiqueta(k, 0, .95, .151); for (let i = 0; i < 4; i++) k.quad(.018, .018, luz(i ? 0x59d39a : 0xf2b35d, 3.4), -.06 + i * .04, .8, .151); for(let i=0;i<3;i++){const x=-.1+i*.1;const g=new LatheGeometry([[.015,0],[.025,0],[.025,.012],[.021,.017],[.020,.040],[.016,.043],[.015,.031],[.015,0]].map(([r,h])=>new Vector2(r,h)),8);k.geo(g,P.aco,x,1.146,0,{prune:true});} for (let i = 0; i < 3; i++) k.tubo([[-.1 + i * .1, 1.14, 0], [-.1 + i * .1, 1.35, 0], [-.16 + i * .09, 1.55, -.1], [-.3, 1.7, -.32]], .014, i === 1 ? P.amarelo : P.borracha); },
  noc(k, d) {
    for (let i = -1; i <= 1; i++) { k.em(i * .92, 0, .12 - Math.abs(i) * .02, -i * .16, 0, 0, k => { moldedSlab(k,.86,.035,.56,{c:0x2a303b,r:.4,l:'furniturePolymer'},0,.61,0,{radius:.045}); k.caixa(.81,.56,.03,P.grafite,0,.05,-.22);k.caixa(.81,.01,.01,luz(0x4ab4ff, 2.4), 0, .59, .26, { b: 0 }); monitor(k, -.22, .645, -.1, ['rede', 'terminal', 'graficos'][i + 1], .4, .24, .12); monitor(k, .22, .645, -.1, ['graficos', 'rede', 'perda'][i + 1], .4, .24, -.12); teclado(k, i<0?.19:i>0?-.25:0, .645, .20); }); }
    k.caixa(2.8, .08, .12, P.grafite, 0, 1.05, -.88); for (const s of [-1.3, 1.3]) k.caixa(.08, 2.3, .1, P.grafite, s, 0, -.9); [['mapa', 0, 1.22], ['perda', -.98, .68], ['rede', .98, .68]].forEach(([t, x, w]) => k.tela(w, .84, t, x, 1.62, -.82)); k.caixa(2.75, .03, .05, luz(0x4ab4ff, 2), 0, 2.1, -.86);
    cadeira(k, -.5, .68, Math.PI, 0x2f3b52); cadeira(k, .5, .68, Math.PI, 0x2f3b52); d.assentos.push([-.5, .68, Math.PI, .47, 'digita'], [.5, .68, Math.PI, .47, 'digita']); d.luzes.push([0, -.1, 2, 0x5aa8ff, .8]);
  },
  quadro(k, d) { cabinetShell(k,.72,1.5,.28,P.claro,0,.08,-.3,{wall:.023});k.caixa(.65,1.37,.020,P.grafite,0,.13,-.18,{b:.004}); k.caixa(.72, .08, .28, P.preto, 0, 0, -.3); moldedSlab(k,.62,.85,.015,P.branco,0,.66,-.155,{radius:.006,steps:1}); k.caixa(.62, .42, .015, P.branco, 0, .18, -.155); raio(k, 0, 1.3, -.145); k.caixa(.03, .12, .03, P.escuro, .25, .98, -.14); for (let i = 0; i < 4; i++) statusMarker(k,d,'electric',-.2+i*.05,.82,-.145,.022,.022,0x59d39a,i); d.slots.push([.02, .86, -.29, .3, .16, .29, 'visor']); for (const x of [-.2, 0, .2]) k.cil(.03, .03, 1.2, P.aco, x, 1.58, -.36, 8); },
  trafo(k, d) {
    k.caixa(1.7, .1, 1.5, P.concreto); sculptedSolid(k,[[0,1.07,.70,.10],[.07,1.15,.78,.13],[.99,1.15,.78,.13],[1.05,1.08,.71,.10]],P.verdeT,0,.16,0,{steps:2}); k.caixa(1.25, .06, .88, P.verdeT, 0, 1.2, 0); for (const s of [-1, 1]) { aletas(k, 1.05, .82, .2, P.verdeT, 0, .26, s * .5, 13, true); k.cil(.03, .03, 1.05, P.verdeT, 0, .56, s * .5, 8, { rz: Math.PI / 2 }); }
    for (const x of [-.36, 0, .36]) { porcelainInsulator(k,x,1.26,.12,.075,.05,5,10); k.cil(.018, .018, .1, P.cobre, x, 1.5, .12, 8); k.tubo([[x, 1.58, .12], [x, 1.72, .05], [x * .8, 1.75, -.3], [x * .8, 1.55, -.62]], .014, P.borracha); } k.cil(.12, .12, .6, P.verdeT, .1, 1.36, -.24, 14, { rz: Math.PI / 2 }); raio(k, .32, .8, .605); etiqueta(k, -.3, .85, .605, .2);
  },
  subest(k, d) {
    k.chao(-1.95, -1.45, 1.95, 1.45, .012, { c: 0x8d8a84, r: 1, l: 'asfalto' }); const f = P.aco; for (const x of [-1.6, 1.6]) for (const z of [-1.1, 1.1]) { k.caixa(.3, .12, .3, P.concreto, x, 0, z); for (const a of [-1, 1]) for (const b of [-1, 1]) k.caixa(.03, 3, .03, f, x + a * .09, .1, z + b * .09, { b: 0 }); for (let i = 0; i < 6; i++) { k.caixa(.02,.51,.02,f, x, .15 + i * .48, z + .09, { rz: i % 2 ? .4 : -.4, b: 0 }); k.caixa(.02,.51,.02,f, x + .09, .15 + i * .48, z, { rx: i % 2 ? .4 : -.4, b: 0 }); } }
    for (const z of [-1.1, 1.1]) { k.caixa(3.5, .1, .1, f, 0, 3.05, z); k.caixa(3.5, .06, .06, f, 0, 2.8, z); for (const x of [-1, 0, 1]) { porcelainInsulator(k,x,2.5,z,.06,.055,5,10); } } for (const x of [-1, 0, 1]) k.tubo([[x, 2.5, -1.1], [x, 2.3, 0], [x, 2.5, 1.1]], .012, P.cobre, { tensao: .5, n: 14 });
    for (const x of [-.85, .85]) { k.caixa(1.35, .1, 1.2, P.concreto, x, 0, 0); sculptedSolid(k,[[0,.84,.64,.09],[.06,.90,.70,.10],[1.04,.90,.70,.10],[1.10,.84,.64,.09]],P.verdeT,x,.15,0,{steps:1}); for (const s of [-1, 1]) aletas(k, .8, .85, .18, P.verdeT, x, .25, s * .44, 10, true); for (const q of [-.25, 0, .25]) { porcelainInsulator(k,x+q,1.25,0,.065,.06,4,10); k.tubo([[x + q, 1.5, 0], [x + q, 1.8, .2], [Math.sign(x) + q * .2, 2.4, .5]], .01, P.cobre); } k.cil(.09, .09, .5, P.verdeT, x, 1.36, -.25, 12, { rz: Math.PI / 2 }); raio(k, x + .2, .9, .54); }
    for (let i = 0; i <= 8; i++) k.cil(.02, .02, 1, P.aco, -1.92 + i * .48, 0, 1.42, 6); for (const y of [.12, .5, .95]) k.caixa(3.86, .02, .015, P.aco, 0, y, 1.42, { b: 0 }); k.caixa(3.84, .85, .008, { ...P.vidro, c: 0xcfd6de }, 0, .1, 1.42, { b: 0 }); raio(k, 0, .65, 1.44);
  },
  ups(k, d) { k.caixa(.8, .06, .8, P.preto); cabinetShell(k,.84,1.7,.82,P.claro,0,.06,0,{wall:.025});equipTrim(k,.84,.82,1.76);rectangularShell(k,[-.365,.09,.365,1.73],.022,P.grafite,[[-.30,.23,.30,.66]],.374); rectangularShell(k,[-.36,.12,.36,.73],.015,P.branco,[[-.30,.23,.30,.66]],.404); k.caixa(.61,.45,.012,P.preto,0,.22,.33,{b:0}); for(let i=0;i<8;i++)k.caixa(.59,.021,.045,P.cinza,0,.255+i*.049,.403,{b:0,rx:.42}); d.slots.push([0, 1.36, .19, .44, .22, .46, 'visor']); k.caixa(.72, .56, .015, P.branco, 0, .76, .412, { b: .005 }); etiqueta(k, -.2, 1.2, .422); k.caixa(.02,.3,.03,P.escuro,.3,.9,.425);k.quad(.18,.05,P.papel,-.15,.68,.421); k.caixa(.6, .03, .5, P.grafite, 0, 1.76, 0); aletas(k, .5, .03, .4, P.preto, 0, 1.785, 0, 9, true); },
  gerador(k, d) {
    const c = { c: 0x3a6a8f, m: .15, r: .42,l:'furnitureEnamel' }; for(const z of [-.365,.365])k.caixa(1.86,.10,.13,P.grafite,0,0,z,{b:.012});for(const x of [-.77,.77])k.caixa(.13,.10,.60,P.grafite,x,0,0,{b:.008});cabinetShell(k,1.8,.93,.8,c,0,.15,0,{wall:.032});k.caixa(.56,.64,.52,P.grafite,-.25,.19,-.03,{b:.025});k.cil(.18,.18,.52,P.aco,.43,.29,-.03,16,{rz:Math.PI/2});rectangularShell(k,[-.86,.16,.86,1.04],.023,c,[[-.83,.28,-.41,.90]],.376);k.caixa(.405,.604,.018,{...P.malha,l:'furniturePunched'},-.62,.288,.372,{b:.003});aletas(k,.398,.606,.028,P.preto,-.62,.287,.403,11);framedOpening(k,-.62,.27,.43,.64,.405,P.grafite,{depth:.023,frame:.021,mullions:0});for(const x of [-.05,.5]){moldedSlab(k,.48,.031,.71,{...c,k:1.12},x,.57,.389,{radius:.056,rx:Math.PI/2,steps:2});for(const y of [.30,.83])k.cil(.014,.014,.049,P.aco,x-.232,y,.413,8,{b:.002});k.em(x+.163,.57,.419,0,0,Math.PI/2,k=>puxador(k,0,0,0,.105));} raio(k,.5,.72,.422); d.slots.push([-.05, .62, .18, .24, .15, .46, 'visor']);
    const profile=[[.045,0],[.055,0],[.055,.375],[.064,.395],[.064,.42],[.047,.42],[.045,.398],[.045,0]],exhaust=new LatheGeometry(profile.map(([r,h])=>new Vector2(r,h)),12),uv=exhaust.attributes.uv,arcs=[0];for(let j=1;j<profile.length;j++)arcs.push(arcs[j-1]+Math.hypot(profile[j][0]-profile[j-1][0],profile[j][1]-profile[j-1][1]));for(let i=0;i<=12;i++)for(let j=0;j<profile.length;j++)uv.setXY(i*profile.length+j,i/12*.31,arcs[j]);k.geo(exhaust,P.aco,.6,1.08,-.12,{uv:1,prune:true}); k.cil(.09, .09, .34, P.grafite, .3, 1.1, -.12, 14, { rz: Math.PI / 2 }); k.caixa(.105,.009,.12,P.aco,.663,1.507,-.12,{rz:.72,b:0});k.caixa(.024,.041,.036,P.grafite,.657,1.462,-.12,{b:0}); for (const x of [-.7, .7]) k.toro(.05, .012, P.amarelo, x, 1.1, .2, { ry: Math.PI / 2, s1: 6, s2: 12 }); ventilador(k,d,-.55,1.126,0,.24); k.caixa(1.82, .05, .82, P.amarelo, 0, .1, 0, { b: .02 }); d.fumaca = [.6, 1.6, -.12];
  },
  bateria(k, d) { k.caixa(1.84, .08, .82, P.preto); cabinetShell(k,1.82,1.2,.8,P.branco,0,.08,0,{wall:.027});for(const x of [-.735,-.441,-.147,.147,.441,.735])k.caixa(.24,.88,.60,P.grafite,x,.16,-.01,{b:.012}); for (let i = 0; i < 6; i++) { moldedSlab(k,.27,.96,.014,P.claro,-.735+i*.294,.18,.402,{radius:.006,steps:1}); k.caixa(.04,.55,.014,P.grafite,-.735+i*.294,.42,.412,{b:.004});d.motion.push({kind:'battery',x:-.735+i*.294,y:.42,z:.424,w:.028,h:.54,index:i}); k.caixa(.1, .016, .02, P.grafite, -.735 + i * .294, .28, .414); } aletas(k, 1.5, .03, .5, P.grafite, 0, 1.28, 0, 16, true); etiqueta(k, .7, 1.2, .402, .14); d.luzes.push([0, .6, 1, 0x59d39a, .35]); },
  solar(k, d) { for (let i = -1; i <= 1; i++) for (let j = 0; j < 2; j++) { const x = i * .96, z = -.42 + j * .92; k.em(x, .5, z, 0, .5, 0, k => { k.caixa(.876,.024,.818,P.solar,0,.003,0,{b:.004}); for (const s of [-1,1]) { k.caixa(.922,.035,.022,P.aco,0,-.005,s*.42,{b:.004});k.caixa(.022,.035,.818,P.aco,s*.45,-.005,0,{b:.004}); k.caixa(.80,.025,.035,P.grafite,0,-.034,s*.319,{b:0}); } }); for(const side of [-1,1]){const X=x+side*.28;for(const q of [-1,1]){const Z=z+q*.319*Math.cos(.5)-.034*Math.sin(.5),Y=.5-q*.319*Math.sin(.5)-.034*Math.cos(.5);k.caixa(.037,Y-.04,.037,P.aco,X,.04,Z,{b:0});k.caixa(.09,.024,.065,P.grafite,X,Y-.020,Z,{b:0});}k.tubo([[X,.12,z+.270],[X,.54,z-.290]],.012,P.aco,{n:1,seg:5,tensao:0});} k.caixa(.5, .05, .12, P.concreto, x, 0, z - .28); k.caixa(.5, .05, .12, P.concreto, x, 0, z + .28); } k.caixa(.28, .34, .12, P.claro, 1.3, .1, .02); },
  ac(k, d) { cabinetShell(k,.86,.62,.5,P.branco,0,.1,-.05,{wall:.024});rectangularShell(k,[-.385,.14,.385,.68],.025,P.branco,[[-.345,.18,.105,.64],[.195,.19,.375,.625]],.188);k.caixa(.72,.48,.012,P.grafite,0,.17,.135,{b:0}); for (const x of [-.3, .3]) k.caixa(.08, .1, .46, P.grafite, x, 0, -.05); ventilador(k,d,-.12,.41,.242,.22,true); aletas(k,.18,.435,.022,P.cinza,.285,.19,.198,9); k.tubo([[.36, .3, -.28], [.4, .3, -.4], [.4, .05, -.42]], .02, P.cobre); etiqueta(k, .3, .66, .206); },
  crac(k, d) { k.caixa(1.84, .08, .8, P.preto); cabinetShell(k,1.84,1.78,.8,P.claro,0,.08,0,{wall:.026});k.caixa(1.70,.9,.48,{...P.malha,l:'furnitureHeatsink'},0,.24,-.045,{b:.006}); for (const x of [-.6, 0, .6]) { k.caixa(.46,.76,.012,{...P.malha,l:'furnitureHeatsink'},x,.27,.319,{b:0});for(const s of [-1,1])k.caixa(.045,1.6,.020,P.claro,x+s*.256,.18,.406,{b:.004});moldedSlab(k,.46,.024,.43,P.branco,x,1.485,.393,{radius:.037,rx:Math.PI/2,steps:2});k.caixa(.46,.075,.016,P.branco,x,.18,.404,{b:.004});for(let i=0;i<15;i++)k.caixa(.46,.018,.040,P.cinza,x,.275+i*.052,.409,{b:0,rx:.42}); k.caixa(.025, .16, .025, P.escuro, x + .22, 1.2, .415); } d.slots.push([0, 1.44, .18, .32, .18, .46, 'visor']); for (const x of [-.45, .45]) ventilador(k,d,x,1.915,0,.32); k.cil(.05, .05, .5, P.azul, .82, 1.84, -.3, 10); k.cil(.05, .05, .5, P.vermelho, .68, 1.84, -.3, 10); d.luzes.push([0, .7, 1.2, 0x9fd0ff, .3]); },
  torre(k, d) {
    hollowVessel(k,0,0,0,[[.96,0],[1,.025],[.98,.16]],P.concreto,{wall:.10,floor:.03,seg:28});k.cil(.86,.86,.012,{c:0x3a6f8a,r:.12,l:'furnitureWater'},0,.125,0,28,{b:0}); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2; k.caixa(.05, .34, .05, P.aco, Math.cos(a) * .82, .14, Math.sin(a) * .82, { ry: -a }); }
    k.loft([[.44, .9, .9], [.46, .92, .92], [.7, .86, .86], [1.1, .76, .76], [1.5, .71, .71], [1.72, .74, .74], [1.95, .8, .8], [1.98, .8, .8], [1.98, .74, .74], [1.7, .68, .68]], { c: 0xc9d2da, m: .15, r: .5, l: 'canelado' }, 0, 0, 0, 32, { tampa: false }); k.cil(.7, .7, .02, P.preto, 0, 1.68, 0, 24, { b: 0 }); for (const y of [.62, 1.2, 1.9]) k.toro(y < 1 ? .885 : y < 1.5 ? .755 : .81, .014, P.aco, 0, y, 0, { rx: Math.PI / 2, s2: 32, s1: 5 });
    ventilador(k, d, 0, 1.93, 0, .7); for (const s of [-.1, .1]) k.caixa(.02, 1.6, .02, P.amarelo, s, .4, .93, { rx: -.08 }); for (let i = 0; i < 7; i++) k.caixa(.2, .015, .015, P.amarelo, 0, .5 + i * .22, .925 - i * .018, { b: 0 }); k.cil(.07, .07, .7, P.azul, .9, .02, -.5, 12); d.nevoa = [0, 2.1, 0];
  },
  freecool(k, d) { for (const x of [-1.25, 0, 1.25]) for (const z of [-.3, .3]) k.caixa(.08, .36, .08, P.aco, x, 0, z); cabinetShell(k,2.84,.52,.82,P.claro,0,.34,0,{wall:.025});k.caixa(2.68,.43,.62,{...P.malha,l:'furnitureHeatsink'},0,.385,0,{b:.01}); for(const s of [-1,1]){for(const x of [-.615,.615])moldedSlab(k,1.168,.020,.40,{...P.chapa,l:'furnitureHeatsink'},x,.60,s*.404,{radius:.025,rx:s*Math.PI/2,steps:2});for(const y of [.38,.80])k.caixa(2.70,.02,.025,P.aco,0,y,s*.414,{b:.004});for(const x of [-1.23,0,1.23])k.caixa(.058,.40,.020,P.aco,x,.40,s*.419,{b:.003});} for (const x of [-.92, 0, .92]) ventilador(k,d,x,.918,0,.35); k.cil(.05, .05, .5, P.azul, 1.44, .5, -.2, 10, { rz: Math.PI / 2 }); k.cil(.05, .05, .5, P.vermelho, 1.44, .5, .15, 10, { rz: Math.PI / 2 }); },
  cdu(k, d) { k.caixa(.84, .07, .78, P.preto); cabinetShell(k,.84,1.62,.78,P.claro,0,.07,0,{wall:.025});equipTrim(k,.84,.78,1.69); k.caixa(.72, .82, .012, P.vidro, 0, .16, .4, { b: 0 }); k.caixa(.70,.75,.012,P.preto,0,.22,-.32,{b:0});k.caixa(.72,.67,.025,P.branco,0,1.0,.378,{b:.006});k.caixa(.72,.08,.025,P.grafite,0,.08,.378,{b:.004});for(const y of [.17,.98])k.caixa(.71,.05,.65,P.grafite,0,y,0,{b:.005}); for (const [x, m] of [[-.18, P.azul], [.18, P.vermelho]]) { k.tubo([[x,.2,.26],[x,.40,.26],[x,.80,.26],[x,.92,.08 ]],.045,m,{n:6,seg:7});for(const y of [.34,.77])k.toro(.055,.010,P.aco,x,y,.26,{rx:Math.PI/2,s1:4,s2:10}); k.cil(.09, .09, .16, P.grafite, x, .42, .26, 14); k.cil(.07, .07, .56, m, x, 1.69, 0, 12); k.cil(.095, .095, .05, P.aco, x, 1.72, 0, 14); k.toro(.075, .012, P.amarelo, x, 1.98, .1, { s1: 6, s2: 14 }); } d.slots.push([0, 1.2, .17, .4, .24, .46, 'visor']); d.luzes.push([0, .6, .9, 0x54b8ff, .3]); },
  calor(k, d) { k.caixa(1.84, .1, .72, P.preto); cabinetShell(k,1.8,.62,.68,P.claro,0,.10,0,{wall:.025});for(const z of [-.12,.12]){const p=[[-.72,.23,z],[.68,.23,z]];for(let i=1;i<=7;i++){const a=-Math.PI/2+i*Math.PI/7;p.push([.68+.076*Math.cos(a),.306+.076*Math.sin(a),z]);}p.push([-.68,.382,z]);for(let i=1;i<=7;i++){const a=-Math.PI/2-i*Math.PI/7;p.push([-.68+.076*Math.cos(a),.458+.076*Math.sin(a),z]);}p.push([.72,.534,z]);planarTube(k,p,.039,P.cobre,8);} for (const s of [-1, 1]) k.caixa(.05, .32, .62, P.grafite, s * .76, .72, 0); k.quad(.5, .05, luz(0xff8a40, 2), 0, .5, .345); aletas(k,1.2,.24,.015,P.cinza,0,.18,.342,6);for(const side of [-1,1])k.caixa(.045,.52,.035,P.grafite,side*.75,.15,.329,{b:.004}); k.cil(.06, .06, .5, P.vermelho, .84, .3, -.2, 12, { rz: Math.PI / 2 }); d.luzes.push([0, .4, 1.1, 0xff8a40, .4]); },
  avalia(k, d) {
    moldedSlab(k,1.7,.07,.76,P.claro,0,.7,-.28,{radius:.08});
    for(const x of [-.78,.78]){k.caixa(.10,.7,.62,P.grafite,x,0,-.28,{b:.014});k.caixa(.13,.028,.64,P.aco,x,.018,-.28,{b:.006});}edge(k,1.7,.76,0,.685,-.28);
    monitor(k,-.48,.77,-.48,'graficos',.66,.38,.12); monitor(k,.48,.77,-.48,'terminal',.66,.38,-.12);
    teclado(k,0,.77,-.04); k.caixa(.18,.28,.35,P.preto,.74,.77,-.31);
    cadeira(k,0,.48,Math.PI,0x315b76);d.assentos.push([0,.48,Math.PI,.47,'digita']);
    d.luzes.push([0,-.1,1.25,0x6cb9ff,.5]);
  },
  curadoria(k,d) {
    moldedSlab(k,1.76,.08,.84,P.madeira,0,.72,-.28,{radius:.07});
    for(const x of [-.79,.79]){k.caixa(.13,.72,.78,P.grafite,x,0,-.28,{b:.018});k.caixa(.16,.028,.76,P.aco,x,.018,-.28,{b:.006});}edge(k,1.76,.84,0,.705,-.28);
    monitor(k,-.48,.8,-.48,'texto',.65,.36,.1); monitor(k,.3,.8,-.48,'graficos',.65,.36,-.1);teclado(k,-.1,.8,-.04);
    for(let i=0;i<4;i++){k.caixa(.25,.055,.3,P.aco,.68,.8+i*.075,.02);k.quad(.045,.024,luz(0x66e1a9,3),.68,.831+i*.075,.173);}
    cadeira(k,0,.48,Math.PI,0x3f7165);d.assentos.push([0,.48,Math.PI,.47,'digita']);
  },
  simulador(k,d) {
    moldedSlab(k,2.68,.09,.8,P.grafite,0,.7,-.42,{radius:.12});
    for(const x of [-1.16,1.16]){k.caixa(.22,.7,.75,P.claro,x,0,-.42,{b:.025});k.caixa(.25,.035,.73,P.grafite,x,.02,-.42,{b:.007});}edge(k,2.68,.8,0,.685,-.42,P.aco);
    d.experimentScreens=true;
    for(const x of [-.9,0,.9])monitor(k,x,.79,-.61,'perda',.75,.42,x*.13);
    teclado(k,-.88,.79,-.09);teclado(k,.88,.79,-.09);
    for(const x of [-.88,.88]){cadeira(k,x,.43,Math.PI,0x57518a);d.assentos.push([x,.43,Math.PI,.47,'digita']);}
    k.cil(.16,.2,.07,P.aco,0,.79,-.16,18);k.esf(.12,{c:0x356888,r:.28},0,1.02,-.16,{seg:12});d.motion.push({kind:'experiment',x:0,y:1.02,z:-.16,r:.121});d.luzes.push([0,-.2,1.4,0x9b86ff,.45]);
  },
  socsec(k,d) {
    moldedSlab(k,2.72,.10,.82,P.escuro,0,.72,-.42,{radius:.12});
    for(const x of [-1.19,1.19]){k.caixa(.2,.72,.72,P.grafite,x,0,-.42,{b:.02});k.caixa(.23,.035,.70,P.aco,x,.02,-.42,{b:.007});}edge(k,2.72,.82,0,.705,-.42);
    for(const x of [-.91,0,.91]){monitor(k,x,.82,-.61,'graficos',.78,.41,x*.12); k.quad(.09,.025,luz(0x57e6aa,2),x, .88,-.12);}
    for(const x of [-.84,.84]){teclado(k,x,.82,-.078);cadeira(k,x,.47,Math.PI,0x294b54);d.assentos.push([x,.47,Math.PI,.47,'digita']);}
    d.luzes.push([0,-.1,1.5,0x43e0ba,.4]);
  },
  firewall(k,d) {
    k.caixa(.82,.08,.68,P.grafite,0,0,0); cabinetShell(k,.75,1.1,.62,P.escuro,0,.08,0,{wall:.024});
    for(let i=0;i<5;i++){k.caixa(.66,.13,.025,{...P.aco,l:'furniturePunched'},0,.15+i*.19,.323,{b:.006});k.caixa(.17,.075,.012,P.grafite,.22,.17+i*.19,.337,{b:.003});for(let j=0;j<4;j++)statusMarker(k,d,'firewall',-.24+j*.075,.21+i*.19,.34,.025,.025,j%2?0x55df9a:0x62baff,i*4+j);}
    k.quad(.3,.07,P.amarelo,0,1.09,.342);d.luzes.push([0,.35,1,0x41b5ff,.25]);
  },
  backupseg(k,d) {
    k.caixa(.84,.08,.8,P.grafite,0,0,0);cabinetShell(k,.78,1.42,.74,P.claro,0,.08,0,{wall:.025});
    moldedSlab(k,.7,1.28,.05,P.grafite,0,.15,.395,{radius:.021,steps:1});
    for(let i=0;i<4;i++){k.caixa(.54,.15,.035,P.aco,0,.27+i*.22,.435);statusMarker(k,d,'backup',.2,.32+i*.22,.456,.035,.035,0x72d6ff,i);}
    k.toro(.09,.016,P.cromo,-.18,1.26,.439,{s1:8,s2:18});k.caixa(.17,.027,.027,P.cromo,-.18,1.245,.451);
  },
  incendio(k, d) { k.caixa(.5, .04, .34, P.grafite); for (const x of [-.12, .12]) { k.loft([[0,.067,.067],[.045,.095,.095],[.72,.095,.095],[.78,.086,.086],[.82,.063,.063],[.85,.035,.035]],P.vermelho,x,.04,0,18); k.cil(.025, .035, .1, P.latao, x, .89, 0, 10); k.toro(.05,.008,P.vermelho,x,1.01,0,{rx:Math.PI/2,s1:5,s2:12}); k.caixa(.10,.016,.035,P.grafite,x,1.004,0,{b:.004}); k.caixa(.074,.012,.024,P.vermelho,x+.012,1.026,.003,{b:.003,rz:.13}); k.tubo([[x+.029,.95,.009],[x+.068,.88,.071],[x+.068,.70,.087],[x+.066,.62,.091]],.010,P.borracha,{n:6,seg:6}); k.cil(.013,.009,.038,P.grafite,x+.066,.588,.091,7,{b:.001}); etiqueta(k, x, .5, .097, .1); } k.tubo([[-.12, .96, 0], [0, 1.08, .02], [.12, .96, 0]], .014, P.cromo); k.caixa(.46, .03, .02, P.aco, 0, .55, -.1); k.caixa(.03, 1.46, .03, P.vermelho, -.225, .04, -.12); k.quad(.26, .26, P.vermelho, -.12, 1.42, -.1); k.quad(.08, .16, P.branco, -.12, 1.42, -.098); },
  seguranca(k,d) {
    for(const x of [-.43,.43]){
      sculptedSolid(k,[[0,.126,.68,.06],[.045,.139,.74,.06],[.70,.139,.74,.06],[.77,.132,.70,.055]],P.aco,x,0,0,{steps:2});
      k.caixa(.139,.035,.74,P.grafite,x,.77,0,{b:.01});
      statusMarker(k,d,'gate',x,.69,.376,.07,.032,0x59d39a,x<0?0:1);
      d.motion.push({kind:'gate',x,y:.806,z:.22,w:.07,h:.07,horizontal:true,index:x<0?0:1,base:0x59d39a});if(!d.dynamicMotion)k.quad(.07,.07,luz(0x59d39a,2.5),x,.806,.22,{rx:-Math.PI/2});
    }
    k.caixa(.68,.012,.04,P.amarelo,0,.014,-.37,{b:0});
    k.caixa(.68,.012,.04,P.amarelo,0,.014,.37,{b:0});
    d.gate=true;
  },
  barreira(k,d) { gradeDobrada(k,d,'barreira'); },
  barreira_l(k,d) { gradeDobrada(k,d,'barreira_l'); },
  barreira_u(k,d) { gradeDobrada(k,d,'barreira_u'); },
  cameras(k,d) {
    k.cil(.16,.18,.045,P.grafite,0,0,0,16);k.cil(.036,.04,2.15,P.aco,0,.045,0,12);
    k.caixa(.22,.035,.045,P.grafite,0,2.12,0,{b:.008});
    k.cil(.055,.055,.05,P.grafite,.13,2.135,.02,12);
    k.cil(.035,.035,.038,P.aco,.13,2.155,.02,12);
    d.motion.push({kind:'camera',x:.13,y:2.215,z:.02});
    if(!d.dynamicMotion)k.em(.13,2.215,.02,.25,.17,0,k=>{cameraHead(k);k.quad(.018,.018,luz(0x59d39a,2),.065,.06,.153);});
    d.luzes.push([0,0,1.3,0x99b8dc,.16]);
  },

};
function gradeDobrada(k,d,type) {
  const paths=d.fencePaths||[FENCE_PATHS[type]],points=new Map(),segments=new Map();
  for(const path of paths)for(let i=0;i<path.length;i++){
    const pt=path[i],key=pt.join(',');points.set(key,pt);
    if(i){const a=path[i-1],b=pt,k=[a.join(','),b.join(',')].sort().join(';');segments.set(k,[a,b]);}
  }
  const inset=([x,z])=>[Math.abs(x)===.5?Math.sign(x)*.468:x,Math.abs(z)===.5?Math.sign(z)*.468:z];
  for(const pt of points.values()){
    const [x,z]=inset(pt);
    k.caixa(.058,.055,.058,P.grafite,x,0,z,{b:.008});
    k.caixa(.042,1.23,.042,P.aco,x,.055,z,{b:.006});
    moldedSlab(k,.062,.05,.062,P.grafite,x,1.25,z,{radius:.018,steps:1});
  }
  for(const [[ax,az],[bx,bz]] of segments.values()){
    const len=Math.hypot(bx-ax,bz-az),ry=-Math.atan2(bz-az,bx-ax);
    if(len<.005)continue;
    const aEdge=Math.abs(ax)===.5||Math.abs(az)===.5,bEdge=Math.abs(bx)===.5||Math.abs(bz)===.5;
    const insetA=aEdge?.0005:.018,insetB=bEdge?.0005:.018,railLen=len-insetA-insetB;
    if(railLen<=0)continue;
    k.em((ax+bx)/2,0,(az+bz)/2,ry,0,0,k=>{
      const offset=(insetA-insetB)/2;
      for(const y of [.18,1.18])k.caixa(railLen,.044,.045,P.grafite,offset,y,0,{b:.005});
      k.caixa(railLen,.022,.024,P.aco,offset,.65,0,{b:.003});
      const n=Math.max(0,Math.ceil(len/.1)-1);
      for(let j=1;j<=n;j++)k.caixa(.017,.96,.025,P.aco,-len/2+len*j/(n+1),.224,0,{b:.003});
    });
  }
  d.fence=true;
}
const vasinho = (k, x, y, z) => { hollowVessel(k,x,y,z,[[.04,0],[.042,.012],[.05,.08]],P.ceramica,{wall:.006,floor:.008,seg:10});k.cil(.043,.043,.004,P.terra,x,y+.06,z,10,{b:0}); for (let i = 0; i < 5; i++) folhao(k, x, y + .07, z, i * 1.26, .14, .04, .6, P.folha2); };
BUILD.rackliq = (k, d) => BUILD.rack(k, d, true); BUILD.switch2 = BUILD.switch; BUILD.salaoliq = (k, d) => BUILD.salao(k, d, true);

/** Anotações vazias de um módulo, com sorteio estável pela identidade */
export function dados(id) { let s = 7; for (const c of String(id)) s = (s * 31 + c.charCodeAt(0)) >>> 0; for (let i = 0; i < 3; i++) s = (s * 1664525 + 1013904223) >>> 0; return { assentos: [], slots: [], ventos: [], luzes: [], motion:[], r: () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) }; }
export { CAMADA };
