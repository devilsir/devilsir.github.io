// Corpo do prédio da empresa: andares vistos por fora, subsolo cortado na terra e pátio externo.
import * as THREE from 'three';
import { Lote } from './lote.js';
import { P, luz, tinta } from './models3d.js';
import { AMBIENTE } from './predios.js';
import { frameOpening,wallBay,wallLight } from './architecture.js';
import { patioDoor,patioDoorCenter,overlapsDoor,wallSegments } from './patio-door.js';

export const ALT = 3.1;
const LADOS = (W, H) => [[0, -H / 2, Math.PI, W], [-W / 2, 0, -Math.PI / 2, H], [0, H / 2, 0, W], [W / 2, 0, Math.PI / 2, H]]; // frente local = +z, para fora

/** n andares fechados a partir de y0. teto = cobertura com equipamentos (vista do prédio inteiro) */
export function corpo(R, S, st, y0, n, teto) {
  const k = new Lote(), W = st.w, H = st.h, dc = st.type === 'datacenter', I = AMBIENTE[st.region] || AMBIENTE.br, cor = S.company.color, g = new THREE.Group(), par = dc ? { c: new THREE.Color(0x8f98a6).lerp(new THREE.Color(I.q), .3).getHex(), m: .2, r: .6, l: 'roofpanel' } : { c: I.p, r: .9, l: 'reboco' };
  const wall={...par,l:dc?'envCladding':'envPlaster'},slab={c:dc?0x555d66:0x868585,r:.83,l:'envConcrete'};
  for(let i=0;i<n;i++){
    const y=y0+i*ALT,ground=Math.abs(y)<.01;
    k.caixa(W+.30,.12,H+.30,slab,0,y-.12,0,{b:.008});
    k.caixa(W+.50,.16,H+.50,P.grafite,0,y+ALT-.17,0,{b:.018});
    for(const [x,z,ry,length] of LADOS(W+.30,H+.30))k.em(x,y,z,ry,0,0,k=>{
      const L=length+(Math.abs(Math.sin(ry))>.5?-.18:.18);
      const extDoor=ground?(ry===0?0:st.patio&&ry===Math.PI/2?-patioDoorCenter(H):null):null;
      const q=Math.max(2,Math.round(L/2.4)),p=L/q;
      for(let j=0;j<q;j++){
        const px=-L/2+(j+.5)*p,lit=Math.abs(Math.sin(j*12.9+y*3.1+ry*7))>.35;
        if(overlapsDoor(px-p/2,px+p/2,extDoor)){
          for(const [a,b] of wallSegments(px-p/2,px+p/2,extDoor))k.caixa(b-a,ALT-.17,.18,wall,(a+b)/2,0,0,{b:0});
          const a=Math.max(px-p/2,extDoor-.65),b=Math.min(px+p/2,extDoor+.65);
          k.caixa(b-a,ALT-.17-2.14,.18,wall,(a+b)/2,2.14,0,{b:0});
          continue;
        }
        wallBay(k,px,p,ALT-.17,wall,{window:!dc,lit,z:0});
        if(dc){
          k.caixa(.11,ALT-.24,.07,P.grafite,px-p/2+.06,.035,.119,{b:.006});
          if((j+i)%2){k.caixa(p*.6,.78,.06,P.escuro,px,1.30,.124,{b:.005});for(let m=0;m<6;m++)k.caixa(p*.56,.065,.055,P.aco,px,1.34+m*.12,.159,{rx:.45,b:.005});}
          else wallLight(k,px,2.42,.12,p*.54,true);
        } else {
          k.caixa(.085,ALT-.20,.06,{c:I.q,r:.85,l:'envPlaster'},px-p/2+.045,.015,.119,{b:.004});
        }
      }
      if(extDoor!=null){
        if(ry===0){frameOpening(k,extDoor,.07,1.3,2.14,0,{open:true});k.caixa(2.20,.095,.90,{c:cor,r:.55,l:'envCladding'},extDoor,2.36,.48,{b:.012});for(const side of [-1,1])k.caixa(.065,.19,.56,P.aco,extDoor+side*.89,2.19,.30,{b:.004});}
        else patioDoor(k,extDoor,.065);
      }
      for(const [a,b] of wallSegments(-L/2,L/2,extDoor)) {
        k.caixa(b-a,.11,.04,slab,(a+b)/2,.01,.115,{b:.004});
        k.caixa(b-a,.033,.045,{c:cor,e:.62,r:.62,l:'envCladding'},(a+b)/2,ALT-.245,.115,{b:.004});
      }
    });
  }
  if (teto) {
    const y=y0+n*ALT;
    k.caixa(W+.1,.03,H+.1,{c:0x70747b,r:1,l:'envRoof'},0,y,0,{b:0});
    for(const [x,z,ry,L] of LADOS(W+.5,H+.5)){const vertical=Math.abs(Math.sin(ry))>.5;const len=L+(vertical?-.18:.18),cap=L+(vertical?-.22:.22);k.caixa(vertical?.18:len,.42,vertical?len:.18,wall,x,y,z,{b:.008});k.caixa(vertical?.22:cap,.045,vertical?cap:.22,P.aco,x,y+.42,z,{b:.006});}
  }
  k.malhas({...R,ext:R.arch||R.ext},g,1,2,true);return g;
}

export function laje(R,st){
  const k=new Lote(),g=new THREE.Group();
  k.chao(-st.w/2,-st.h/2,st.w/2,st.h/2,.036,{c:0x858d96,r:.92,l:'envRoof'});
  const piso=new THREE.Mesh(k.geometria('op'),R.piso);piso.receiveShadow=true;piso.renderOrder=1;g.add(piso);return {g,piso};
}

/** Subsolo: paredes de concreto e a terra cortada em volta. lados[i] acompanha a câmera, como nas paredes normais */
export function subsolo(R, st, chao, grama) {
  const W = st.w, H = st.h, g = new THREE.Group(), pi = new Lote(), f = new Lote(), h = 2.75, conc = { c: 0x8b8d8e, r: .92, l: 'envConcrete' }, terra = { c: 0x6a4c34, r: 1, l: 'envSoil' };
  pi.chao(-W / 2, -H / 2, W / 2, H / 2, 0, { c: 0x8f9294, r: .64, m: .05, l: 'envConcrete' }); const piso = new THREE.Mesh(pi.geometria('op'), R.piso); piso.receiveShadow = true; piso.raycast = () => {}; piso.renderOrder = 1; g.add(piso);
  f.chao(-70, -70, 70, 70, -.12, { c: 0x2e231a, r: 1, l: 'envSoil' }); f.malhas(R, g, 0, 3, true);
  const lados = [[0, -H / 2, 0, W], [-W / 2, 0, Math.PI / 2, H], [0, H / 2, Math.PI, W], [W / 2, 0, -Math.PI / 2, H]].map(([x, z, ry, L]) => { const k = new Lote(), t = new Lote(), q = new THREE.Group(), n = Math.max(2, Math.round(L / 3));
    k.em(x, 0, z, ry, 0, 0, k => { k.caixa(L, h, .18, conc, 0, 0, -.09, { b: 0 }); k.caixa(L + .3, .09, .26, P.grafite, 0, h, -.09); for (let i = 0; i <= n; i++) k.caixa(.24, h, .14, { ...conc, k: .85 }, -L / 2 + i * L / n, 0, .03, { b: .02 }); for (let i = 0; i < n; i++) { const c = -L / 2 + (i + .5) * L / n; wallLight(k,c,2.30,.06,L/n*.44,true); if (i % 2) k.caixa(.5, .34, .02, tinta(0xe8b02c, .7), c, 1.25, .01, { b: 0 }); } for (const [y, c] of [[2.5, 0x2f74c0], [2.62, 0xb4bcc8]]) k.cil(.04, .04, L - .1, tinta(c, .4, .3), 0, y - (L - .1) / 2, .1, 9, { rz: Math.PI / 2 }); });
    t.em(x, 0, z, ry, 0, 0, t => { const C = L + 34; t.caixa(C, h + .05, 15, terra, 0, -.1, -7.7, { b: 0 }); t.caixa(C, .12, 15, { c: 0x4a3524, r: 1, l: 'envSoil' }, 0, h - .1, -7.72, { b: 0 }); t.caixa(C, .05, 15, { c: chao, r: 1, l: grama ? 'grama' : 'envSoil' }, 0, h + .02, -7.74, { b: 0 }); for (let i = 0; i < L / 1.3; i++) { const u = Math.abs(Math.sin(i * 12.99 + x + z * 3)), v = Math.abs(Math.sin(i * 78.2 + z)); t.esf(.12 + u * .2, { c: 0x8a7a68, r: 1, l: 'reboco' }, -L / 2 - 3 + i * 1.3 * (L + 6) / L, .5 + v * 1.8, -.2, { seg: 7, sz: .5 }); } });
    k.malhas(R, q, 1, 2); t.malhas(R, q, 0, 3, true); g.add(q); return q; });
  return { g, lados, piso };
}

/** Pátio: laje com juntas de 1 m, cerca baixa, portão e refletores. Vai no lote do cenário, no nível da rua */
export function patio(k, a, b, larg, cor, luzes) {
  const x0 = a + 1, x1 = x0 + larg, cx = (x0 + x1) / 2, l = { c: 0xa6a8a6, r: .88, l: 'envConcrete' }, n = Math.round(larg), m = Math.round(b * 2);
  k.caixa(x1-a+.1,.10,b*2+.30,l,(a+x1)/2,-.103,0,{b:0}); for (let i = 0; i <= n; i++) k.caixa(.025,.002,b*2,{...l,k:.65},Math.min(x1,x0+i),-.002,0,{b:0}); for (let j = 0; j <= m; j++) k.caixa(larg,.002,.025,{...l,k:.65},cx,-.002,Math.min(b,-b+j),{b:0});
  for (const [x, z, w, e] of [[x1 + .2, 0, .07, b * 2 + .5], [cx, -b - .2, larg + .4, .07], [cx, b + .2, larg + .4, .07]]) { const fx = w > e; for (const y of [.25, .6, .95]) k.caixa(fx ? w : .03, .03, fx ? .03 : e, P.aco, x, y, z, { b: 0 }); const q = Math.ceil(Math.max(w, e) / 1.25); for (let i = 0; i <= q; i++) { const u = (i / q - .5) * Math.max(w, e); k.cil(.03, .03, 1.1, P.grafite, x + (fx ? u : 0), -.05, z + (fx ? 0 : u), 6, { b: 0 }); } }
  k.caixa(1.5, .9, .04, tinta(0xe8b02c, .5), cx, .05, b + .24); k.caixa(1.1, .28, .02, tinta(cor, .6), cx, .36, b + .27, { b: 0 });
  for (const z of [-b + .1, b - .1]) { k.cil(.045, .06, 3.2, P.grafite, x1 + .2, -.05, z, 8); k.caixa(.4, .12, .3, P.grafite, x1, 3.1, z); k.caixa(.32, .02, .22, luz(0xfff0d0, 7), x1 - .03, 3.08, z, { b: 0 }); luzes.push([x1 - 1.6, z * .7, 4.6, 0xffe6c0, 1]); }
}

/** Poço do elevador encostado na parede do fundo, presente em todos os níveis ligados */
export function elevador(R,st,cor){
 const k=new Lote(),g=new THREE.Group(),x=st.w/2-1,z=-st.h/2;
 const coat={c:0x59616d,m:.22,r:.55,l:'envCladding'},steel={c:0xc2c8cf,m:.72,r:.33,l:'furnitureSteel'};
 k.caixa(1.55,.57,.16,coat,x,2.15,z+.045,{b:.005});
 for(const s of [-1,1]){
   k.caixa(.245,2.15,.17,coat,x+s*.65,0,z+.035,{b:.006});
   k.caixa(.06,2.15,.10,P.aco,x+s*.526,0,z+.13,{b:.005});
   k.caixa(.245,2.12,.034,P.grafite,x+s*.65,.012,z+.169,{b:.008});
 }
 k.caixa(1.05,.055,.19,P.claro,x,2.10,z+.04,{b:.005});
 k.caixa(1.05,.025,.24,P.aco,x,0,z+.105,{b:.003});
 k.caixa(1.05,2.05,.015,{c:0x293542,r:.68,l:'envAcoustic'},x,.032,z-.015,{b:0});
 k.caixa(.45,.18,.04,P.escuro,x,2.26,z+.13,{b:.006});
 k.quad(.30,.105,{c:cor,e:1.25,r:.55,l:'envCladding'},x,2.35,z+.153);
 k.caixa(.092,.22,.045,P.escuro,x+.68,.97,z+.19,{b:.006});
 for(let i=0;i<2;i++)k.caixa(.040,.035,.013,luz(i?0xe6b66a:0x87d9ba,2),x+.68,1.03+i*.075,z+.219,{b:.003});
 k.malhas(R,g,0,1);
 const leaves=[];
 for(const s of [-1,1])for(const i of [0,1]){
   const l=new Lote(),q=new THREE.Group(),offset=i?.388:.129,travel=i?.25:.509;
   l.caixa(.252,2.045,.028,steel,0,.028,0,{b:.004});
   l.caixa(.014,1.96,.007,P.grafite,-s*.12,.07,.017,{b:.001});
   l.malhas(R,q,0,1);
   q.position.set(x+s*offset,0,z+.135-i*.036);g.add(q);leaves.push({g:q,s,offset,travel});
 }
 g.userData.leaves=leaves;g.userData.x=x;g.userData.open=0;return g;
}
export function moveElevatorDoor(g,on,dt){if(!g?.userData.leaves||dt<=0)return;const d=g.userData;d.open+=(Number(on)-d.open)*Math.min(1,dt*5);for(const q of d.leaves){q.g.position.x=d.x+q.s*(q.offset+q.travel*d.open);}}
