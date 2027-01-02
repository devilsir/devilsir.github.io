// Corpo do prédio da empresa: andares vistos por fora, subsolo cortado na terra e pátio externo.
import * as THREE from 'three';
import { Lote } from './lote.js';
import { P, luz, tinta } from './models3d.js';
import { AMBIENTE } from './predios.js';
import { patioDoor,patioDoorCenter,overlapsDoor } from './patio-door.js';

export const ALT = 3.1;
const LADOS = (W, H) => [[0, -H / 2, Math.PI, W], [-W / 2, 0, -Math.PI / 2, H], [0, H / 2, 0, W], [W / 2, 0, Math.PI / 2, H]]; // frente local = +z, para fora

/** n andares fechados a partir de y0. teto = cobertura com equipamentos (vista do prédio inteiro) */
export function corpo(R, S, st, y0, n, teto) {
  const k = new Lote(), W = st.w, H = st.h, dc = st.type === 'datacenter', I = AMBIENTE[st.region] || AMBIENTE.br, cor = S.company.color, g = new THREE.Group(), par = dc ? { c: new THREE.Color(0x8f98a6).lerp(new THREE.Color(I.q), .3).getHex(), m: .2, r: .6, l: 'roofpanel' } : { c: I.p, r: .9, l: 'reboco' };
  k.caixa(W + .3, n * ALT - .02, H + .3, par, 0, y0, 0, { b: 0 });
  for (let i = 0; i < n; i++) {
    const y = y0 + i * ALT; k.caixa(W + .5, .16, H + .5, P.grafite, 0, y + ALT - .17, 0, { b: .02 }); k.caixa(W + .52, .03, H + .52, { c: cor, e: 1.1 }, 0, y + ALT - .24, 0, { b: 0 });
    for (const [x, z, ry, L] of LADOS(W + .3, H + .3)) k.em(x, y, z, ry, 0, 0, k => {
      const extDoor=st.patio&&Math.abs(y)<.01&&ry===Math.PI/2?-patioDoorCenter(H):null;if(extDoor!=null)patioDoor(k,extDoor,.07);const q = Math.max(2, Math.round(L / 2.4)), p = L / q; for (let j = 0; j < q; j++) { const px = -L / 2 + (j + .5) * p, terreo = Math.abs(y) < .01 && ry === 0, porta = terreo && j === q >> 1, acesa = Math.abs(Math.sin(j * 12.9 + y * 3.1 + ry * 7)) > .35;
        if(overlapsDoor(px-p/2,px+p/2,extDoor))continue;
        if (porta) { k.caixa(1.7, 2.3, .1, P.grafite, px, 0, .02); for (const s of [-1, 1]) k.caixa(.74, 2.1, .06, { c: 0xffd9a0, e: .8 }, px + s * .39, .06, .06, { b: 0 }); k.caixa(2.3, .09, 1.1, { c: cor, r: .5 }, px, 2.42, .5); continue; }
        if (dc) { k.caixa(.12, ALT - .2, .1, P.grafite, px - p / 2, 0, .03); if ((j + i) % 2) { k.caixa(p * .6, .8, .06, P.escuro, px, 1.3, .02); for (let m = 0; m < 6; m++) k.caixa(p * .56, .07, .05, P.aco, px, 1.36 + m * .12, .05, { rx: .6, b: 0 }); } else k.caixa(p * .5, .035, .05, luz(0xcfe6ff, 2.5), px, 2.45, .04, { b: 0 }); continue; }
        k.caixa(p * .74, 1.5, .06, P.grafite, px, .78, .01); for (const s of [-1, 1]) k.caixa(p * .33, 1.38, .05, acesa ? { c: 0xffcf96, e: .55, r: .2 } : { c: 0x22303f, r: .12, m: .2 }, px + s * p * .175, .84, .03, { b: 0 }); k.caixa(p * .8, .06, .16, P.claro, px, .72, .05); }
    });
  }
  if (teto) {
    const y=y0+n*ALT;
    k.caixa(W+.1,.03,H+.1,{c:0x70747b,r:1,l:'roofpanel'},0,y,0,{b:0});
    for(const [x,z,ry,L] of LADOS(W+.5,H+.5))k.caixa(ry%Math.PI?.18:L+.2,.42,ry%Math.PI?L+.2:.18,par,x,y,z);
  }
  k.malhas(R, g, 1, 2, true); return g;
}

export function laje(R,st){
  const k=new Lote(),g=new THREE.Group();
  k.chao(-st.w/2,-st.h/2,st.w/2,st.h/2,.036,{c:0x858d96,r:.92,l:'ceramic'});
  const piso=new THREE.Mesh(k.geometria('op'),R.piso);piso.receiveShadow=true;piso.renderOrder=1;g.add(piso);return {g,piso};
}

/** Subsolo: paredes de concreto e a terra cortada em volta. lados[i] acompanha a câmera, como nas paredes normais */
export function subsolo(R, st, chao, grama) {
  const W = st.w, H = st.h, g = new THREE.Group(), pi = new Lote(), f = new Lote(), h = 2.75, conc = { c: 0x8b8d8e, r: .92, l: 'reboco' }, terra = { c: 0x6a4c34, r: 1, l: 'reboco' };
  pi.chao(-W / 2, -H / 2, W / 2, H / 2, 0, { c: 0x8f9294, r: .5, m: .05, l: 'reboco' }); const piso = new THREE.Mesh(pi.geometria('op'), R.piso); piso.receiveShadow = true; piso.raycast = () => {}; piso.renderOrder = 1; g.add(piso);
  f.chao(-70, -70, 70, 70, -.12, { c: 0x2e231a, r: 1, l: 'reboco' }); f.malhas(R, g, 0, 3, true);
  const lados = [[0, -H / 2, 0, W], [-W / 2, 0, Math.PI / 2, H], [0, H / 2, Math.PI, W], [W / 2, 0, -Math.PI / 2, H]].map(([x, z, ry, L]) => { const k = new Lote(), t = new Lote(), q = new THREE.Group(), n = Math.max(2, Math.round(L / 3));
    k.em(x, 0, z, ry, 0, 0, k => { k.caixa(L, h, .18, conc, 0, 0, -.09, { b: 0 }); k.caixa(L + .3, .09, .26, P.grafite, 0, h, -.09); for (let i = 0; i <= n; i++) k.caixa(.24, h, .14, { ...conc, k: .85 }, -L / 2 + i * L / n, 0, .03, { b: .02 }); for (let i = 0; i < n; i++) { const c = -L / 2 + (i + .5) * L / n; k.caixa(L / n * .45, .05, .08, P.grafite, c, 2.3, .05); k.caixa(L / n * .42, .02, .05, luz(0xffe2b8, 6), c, 2.285, .06, { b: 0 }); if (i % 2) k.caixa(.5, .34, .02, tinta(0xe8b02c, .7), c, 1.25, .01, { b: 0 }); } for (const [y, c] of [[2.5, 0x2f74c0], [2.62, 0xb4bcc8]]) k.cil(.04, .04, L - .1, tinta(c, .4, .3), 0, y - (L - .1) / 2, .1, 9, { rz: Math.PI / 2 }); });
    t.em(x, 0, z, ry, 0, 0, t => { const C = L + 34; t.caixa(C, h + .05, 15, terra, 0, -.1, -7.7, { b: 0 }); t.caixa(C, .12, 15, { c: 0x4a3524, r: 1, l: 'reboco' }, 0, h - .1, -7.72, { b: 0 }); t.caixa(C, .05, 15, { c: chao, r: 1, l: grama ? 'grama' : 'reboco' }, 0, h + .02, -7.74, { b: 0 }); for (let i = 0; i < L / 1.3; i++) { const u = Math.abs(Math.sin(i * 12.99 + x + z * 3)), v = Math.abs(Math.sin(i * 78.2 + z)); t.esf(.12 + u * .2, { c: 0x8a7a68, r: 1, l: 'reboco' }, -L / 2 - 3 + i * 1.3 * (L + 6) / L, .5 + v * 1.8, -.2, { seg: 7, sz: .5 }); } });
    k.malhas(R, q, 1, 2); t.malhas(R, q, 0, 3, true); g.add(q); return q; });
  return { g, lados, piso };
}

/** Pátio: laje com juntas de 1 m, cerca baixa, portão e refletores. Vai no lote do cenário, no nível da rua */
export function patio(k, a, b, larg, cor, luzes) {
  const x0 = a + 1, x1 = x0 + larg, cx = (x0 + x1) / 2, l = { c: 0xa6a8a6, r: .95, l: 'reboco' }, n = Math.round(larg), m = Math.round(b * 2);
  k.caixa(x1 - a + .1, .1, b * 2 + .3, l, (a + .25 + x1) / 2 + .1, -.103, 0, { b: 0 }); for (let i = 0; i <= n; i++) k.caixa(.025, .004, b * 2, { ...l, k: .7 }, x0 + i, -.002, 0, { b: 0 }); for (let j = 0; j <= m; j++) k.caixa(larg, .004, .025, { ...l, k: .7 }, cx, -.002, -b + j, { b: 0 });
  for (const [x, z, w, e] of [[x1 + .2, 0, .07, b * 2 + .5], [cx, -b - .2, larg + .4, .07], [cx, b + .2, larg + .4, .07]]) { const fx = w > e; for (const y of [.25, .6, .95]) k.caixa(fx ? w : .03, .03, fx ? .03 : e, P.aco, x, y, z, { b: 0 }); const q = Math.ceil(Math.max(w, e) / 1.25); for (let i = 0; i <= q; i++) { const u = (i / q - .5) * Math.max(w, e); k.cil(.03, .03, 1.1, P.grafite, x + (fx ? u : 0), -.05, z + (fx ? 0 : u), 6, { b: 0 }); } }
  k.caixa(1.5, .9, .04, tinta(0xe8b02c, .5), cx, .05, b + .24); k.caixa(1.1, .28, .02, tinta(cor, .6), cx, .36, b + .27, { b: 0 });
  for (const z of [-b + .1, b - .1]) { k.cil(.045, .06, 3.2, P.grafite, x1 + .2, -.05, z, 8); k.caixa(.4, .12, .3, P.grafite, x1, 3.1, z); k.caixa(.32, .02, .22, luz(0xfff0d0, 7), x1 - .03, 3.08, z, { b: 0 }); luzes.push([x1 - 1.6, z * .7, 4.6, 0xffe6c0, 1]); }
}

/** Poço do elevador encostado na parede do fundo, presente em todos os níveis ligados */
export function elevador(R,st,cor){
 const k=new Lote(),g=new THREE.Group(),x=st.w/2-1,z=-st.h/2;
 k.caixa(1.5,2.72,.1,{c:0x59616d,m:.5,r:.45,l:'metal'},x,0,z+.03);
 k.caixa(1.05,2.1,.03,P.escuro,x,.015,z+.09,{b:.003});
 for(const s of [-1,1])k.caixa(.15,2.14,.04,P.grafite,x+s*.61,0,z+.13,{b:.008});
 k.caixa(.34,.13,.03,{c:cor,e:1.4},x,2.24,z+.1,{b:0});k.caixa(.09,.18,.03,P.escuro,x+.64,1,z+.1);k.caixa(.03,.03,.02,luz(0xffd28a,4),x+.64,1.1,z+.12,{b:0});k.malhas(R,g,0,1);
 const leaves=[];for(const s of [-1,1]){const l=new Lote(),q=new THREE.Group();l.caixa(.50,2.05,.05,{c:0xc2c8cf,m:.8,r:.3,l:'metal'},0,.02,0,{b:.004});l.malhas(R,q,0,1);q.position.set(x+s*.26,0,z+.13);g.add(q);leaves.push({g:q,s});}
 g.userData.leaves=leaves;g.userData.x=x;g.userData.open=0;return g;
}
export function moveElevatorDoor(g,on,dt){if(!g?.userData.leaves||dt<=0)return;const d=g.userData;d.open+=(Number(on)-d.open)*Math.min(1,dt*5);for(const q of d.leaves){q.g.position.x=d.x+q.s*(.26+.235*d.open);q.g.scale.x=Math.max(.08,1-.88*d.open);}}
