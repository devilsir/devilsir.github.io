import { frameOpening,wallLight } from './architecture.js';
import {createUrbanClearance,appendLote} from './city-clearance.js';
import {BRAND_SYMBOLS,cleanBrand,brandAccent} from '../data/branding.js';
// Cenário fixo de uma instalação: piso, paredes, terreno, rua, vegetação e prédios, mais o mapa de luz.
// As paredes e prédios ficam em quatro lados independentes; a cena mostra só os dois opostos à câmera.
import * as THREE from 'three';
import { Lote } from './lote.js';
import { P, luz, tinta, dados, vaso } from './models3d.js';
import { arvore, moita, tufo, copa, CEL } from './flora.js';
import { Nav } from './nav.js';
import { predio, marco, AMBIENTE } from './predios.js';
import {streetLayout,districtReserved,crossAccess} from './street-layout.js';
import {cityAccess,drawCityAccess,curbPieces} from './street-plaza.js';
import { patio } from './blocos.js';
import { patioDoor,patioDoorCenter,wallSegments,overlapsDoor,PATIO_DOOR_WIDTH } from './patio-door.js';
import { areaLago, bacia, captacao, galpao, linhaAlta, guarita } from './paisagem.js';

/** Clima visual por região: chão, vegetação e tom do entardecer */
const BIOMA = { // flor = florada típica: ipê, jacarandá, flamboyant, cerejeira, bordo
  br: { chao: 0x7f9e66, arv: ['copa', 'palma', 'flor', 'copa'], folha: 0x6fb052, flor: 0xf4c22e }, us: { chao: 0x8fa866, arv: ['copa', 'flor', 'pinho', 'copa'], folha: 0x86ab4a, flor: 0xe0743a }, no: { chao: 0xcfd9e6, neve: 1, arv: ['pinho'], folha: 0x4f8062 }, eu: { chao: 0x7dab60, arv: ['copa', 'pinho', 'flor', 'copa'], folha: 0x74aa4e, flor: 0xf2c4d2 }, in: { chao: 0xa9a066, arv: ['palma', 'flor', 'acacia', 'copa'], folha: 0x7fb050, flor: 0xe8582e },
  gc: { chao: 0xd9b888, areia: 1, arv: ['palma', 'palma', 'pedra'], folha: 0x9ab863, flor: 0xe08ab0 }, sg: { chao: 0x6aa35c, arv: ['copa', 'palma', 'flor', 'palma'], folha: 0x58ad5c, flor: 0xf0a0c8 }, cn: { chao: 0x88a068, arv: ['flor', 'pinho', 'copa'], folha: 0x78a656, flor: 0xf4b6c8 }, ke: { chao: 0xb5a06c, arv: ['acacia', 'acacia', 'flor', 'pedra'], folha: 0xa8b454, flor: 0xa488dc },
};
export const MARGEM = 16;

export function carro(k, x, z, ry, cor, van) {
  const c = { c: cor, m: .35, r: .22 }, v = { c: 0x0c1118, m: .3, r: .06 }; k.em(x, -.09, z, ry, 0, 0, k => {
    k.caixa(1.92, .3, .86, c, 0, .17, 0, { b: .07 }); if (van) { k.caixa(1.5, .5, .82, c, -.16, .42, 0, { b: .07 }); k.caixa(1.3, .22, .835, v, -.1, .6, 0, { b: .02 }); k.caixa(.03, .24, .68, v, .59, .58, 0, { b: .01 }); } else { k.caixa(1.02, .27, .76, v, -.1, .43, 0, { b: .1 }); k.caixa(.72, .035, .7, c, -.12, .69, 0, { b: .015 }); }
    const chrome=tinta(0xb4bec7,.23,.6),trim=tinta(0x35444b,.42,.2);
    for(const side of [-1,1]){k.caixa(1.45,.018,.024,chrome,-.03,.39,side*.433,{b:0});k.caixa(.13,.024,.027,chrome,-.09,.44,side*.43,{b:.004});k.caixa(.036,.17,.016,trim,-.24,.47,side*.382,{b:0});}
    k.caixa(.028,.11,.50,trim,.958,.18,0,{b:0});for(let i=0;i<5;i++)k.caixa(.033,.012,.44,chrome,.976,.19+i*.017,0,{b:0});
    k.caixa(.023,.07,.20,P.branco,-.977,.25,0,{b:0});
    k.caixa(1.96, .07, .84, {...P.preto,l:'brushedTrim'}, 0, .13, 0, { b: .02 }); for (const a of [-.6, .6]) for (const s of [-1, 1]) { k.cil(.16, .16, .1, {...P.borracha,l:'rubberTread'}, a, .11, s * .39, 16, { rx: Math.PI / 2 }); k.cil(.09, .09, .11, {...P.cromo,l:'brushedTrim'}, a, .105, s * .395, 10, { rx: Math.PI / 2 });for(let j=0;j<5;j++){const f=j*Math.PI*2/5;k.cil(.012,.012,.013,P.grafite,a+Math.cos(f)*.059,.15+Math.sin(f)*.059,s*.451,6,{rx:Math.PI/2,b:0});} }
    for (const s of [-1, 1]) { k.caixa(.03, .07, .17, luz(0xfff0d0, 3.5), .955, .29, s * .29, { b: .008 }); k.caixa(.03, .06, .17, luz(0xff2a20, 2.2), -.955, .32, s * .3, { b: .008 }); k.caixa(.06, .05, .08, c, .32, .47, s * .46, { b: .015 });k.caixa(.008,.032,.054,v,.286,.48,s*.46,{b:.002});
      k.caixa(.48,.016,.018,trim,-.32,.435,s*.425,{b:0});k.caixa(.026,.235,.012,trim,-.18,.185,s*.435,{b:0}); }
  });
}
function poste(k, x, z, dx, dz) { k.cil(.07, .09, .14, P.grafite, x, -.1, z, 10); k.cil(.028, .04, 3.1, P.grafite, x, 0, z, 8); k.tubo([[x, 3.05, z], [x + dx * .25, 3.26, z + dz * .25], [x + dx * .75, 3.3, z + dz * .75]], .024, P.grafite); k.caixa(dx ? .4 : .14, .045, dz ? .4 : .14, P.grafite, x + dx * .85, 3.27, z + dz * .85); k.caixa(dx ? .34 : .1, .012, dz ? .34 : .1, luz(0xffd49a, 9), x + dx * .85, 3.258, z + dz * .85, { b: 0 }); }
const canteiro = (k, d, x, z, w, B, ry = 0) => k.em(x, 0, z, ry, 0, 0, k => { const m={c:0xb9b3a8,r:.92,l:'envConcrete'};k.caixa(w,.055,.56,m,0,-.05,0,{b:.009});for(const s of [-1,1]){k.caixa(.05,.305,.56,m,s*(w-.05)/2,.005,0,{b:.005});k.caixa(w-.1,.305,.05,m,0,.005,s*.255,{b:.005});}k.caixa(w-.11,.013,.45,{...P.terra,l:'envSoil'},0,.265,0,{b:0}); const n = Math.round(w / .42); for (let i = 0; i < n; i++) { const px = -w / 2 + (i + .5) * w / n; moita(k, d, px, .27, (d.r() - .5) * .1, .22 + d.r() * .05, B.folha, { n: 11, neve: B.neve }); if (!B.neve) tufo(k, d, CEL.flores, px + .15, .3, .16, .3, .34, 0xffffff, 1.1); } });
function parada(k, x, z) { // ponto de ônibus com painel aceso
  k.em(x, -.05, z, 0, 0, 0, k => { for (const [a, b] of [[-1.05, -.4], [1.05, -.4], [-1.05, .35], [1.05, .35]]) k.cil(.03, .03, 1.95, P.grafite, a, 0, b, 7); k.caixa(2.4, .06, 1.05, P.grafite, 0, 1.93, -.02); k.caixa(2.3, .015, .95, luz(0xffe6c0, 1.4), 0, 1.915, -.02, { b: 0 }); k.caixa(2.05, 1.45, .02, P.vidro, 0, .25, -.4, { b: 0 }); k.caixa(1.5, .05, .32, P.madeira, -.2, .4, -.2); for (const s of [-.8, .4]) k.caixa(.05, .4, .26, P.grafite, s, 0, -.2); k.caixa(.08, 1.4, .72, P.grafite, 1.05, .28, -.02); k.caixa(.09, 1.25, .6, luz(0x8fd0e8, .9), 1.05, .35, -.02, { b: 0 }); });
}
function bicicletas(k, x, z) { for (let i = 0; i < 3; i++) { const p = x + i * .5; k.toro(.24, .018, P.aco, p, .22, z, { ry: Math.PI / 2, s1: 5, s2: 14 }); if (i === 1) continue; const c = tinta([0x2f7f8f, 0, 0xc4513f][i], .4); for (const s of [-.32, .32]) k.toro(.19, .014, P.borracha, p + .14, .15, z + s, { ry: Math.PI / 2, s1: 5, s2: 18 }); k.tubo([[p + .14, .15, z - .32], [p + .14, .42, z - .1], [p + .14, .15, z + .04], [p + .14, .44, z + .22], [p + .14, .42, z - .1]], .014, c, { tensao: 0 }); k.tubo([[p + .14, .15, z + .32], [p + .14, .5, z + .22], [p + .3, .53, z + .2]], .012, c); k.caixa(.08, .03, .18, P.preto, p + .14, .47, z - .13); } }
const mesinha = (k, x, z, cor) => { k.cil(.34, .34, .03, P.branco, x, .5, z, 20); k.cil(.02, .02, 1.75, P.aco, x, 0, z, 7); k.cil(.2, .22, .04, P.grafite, x, -.04, z, 14); k.loft([[1.5, .82, .82], [1.74, .4, .4], [1.86, .03, .03]], { c: cor, r: .9, l: 'roupa' }, x, 0, z, 8, { tampa: false }); k.loft([[1.86, .03, .03], [1.73, .4, .4], [1.49, .82, .82]], { c: cor, k: .6, r: .9, l: 'roupa' }, x, -.005, z, 8, { tampa: false }); for (let i = 0; i < 3; i++) { const a = i * 2.09 + .5; k.cil(.13, .12, .035, P.madeira, x + Math.cos(a) * .58, .3, z + Math.sin(a) * .58, 12); k.cil(.018, .018, .32, P.grafite, x + Math.cos(a) * .58, -.03, z + Math.sin(a) * .58, 6); } };
const lixeira = (k, x, z) => { for (const [i, c] of [[0, 0x2f7f6e], [1, 0x3f5f9a]]) { const X=x+i*.32,m=tinta(c,.6);k.caixa(.26,.028,.26,m,X,-.04,z,{b:.005});for(const side of [-1,1]){k.caixa(.026,.472,.26,m,X+side*.117,-.012,z,{b:.004});k.caixa(.208,.472,.026,m,X,-.012,z+side*.117,{b:.003});k.caixa(.28,.05,.055,P.grafite,X,.46,z+side*.1125,{b:.004});k.caixa(.055,.05,.17,P.grafite,X+side*.1125,.46,z,{b:.004});}k.quad(.125,.10,P.papel,X,.29,z+.131); } };

/** Transformações dos quatro lados: 0 = fundo (-z), 1 = esquerda (-x), 2 = frente (+z), 3 = direita (+x) */
const LADO = (W, H) => [[0, -H / 2, 0, W], [-W / 2, 0, Math.PI / 2, H], [0, H / 2, Math.PI, W], [W / 2, 0, -Math.PI / 2, H]];

export function paredeEscritorio(k, d, L, lado, cor, luzes, I,door=null) {
  const h = 2.6, m = { c:I.p,r:.92,l:'envPlaster' }, m2={c:I.q,r:.88,l:'envAcoustic'}, z = -.09, vaos = Math.max(1, Math.floor(L / 3)), pas = L / vaos;
  for(const [a,b] of wallSegments(-L/2,L/2,door))k.caixa(b-a,.09,.035,P.nogueira,(a+b)/2,0,.012,{b:.008}); k.caixa(L+.30,.07,.24,P.grafite,0,h,z,{b:.015});k.caixa(L+.10,.045,.11,{c:I.q,r:.85,l:'envPlaster'},0,h-.052,.012,{b:.003});
  for (let i = 0; i < vaos; i++) {
    const x = -L / 2 + (i + .5) * pas, janela = lado === 0 || lado === 2 ? i % 3 !== 1 || vaos < 3 : i % 2 === 0, w = Math.min(2.3, pas - .6), pr = (pas - w) / 2;
    if(overlapsDoor(x-pas/2,x+pas/2,door)){for(const [a,b] of wallSegments(x-pas/2,x+pas/2,door))k.caixa(b-a,h,.18,m,(a+b)/2,0,z,{b:0});const a=Math.max(x-pas/2,door-PATIO_DOOR_WIDTH/2),b=Math.min(x+pas/2,door+PATIO_DOOR_WIDTH/2);k.caixa(b-a,h-2.14,.18,m,(a+b)/2,2.14,z,{b:0});continue;}
    if (janela) {
      k.caixa(pas, .82, .18, m, x, 0, z, { b: 0 }); k.caixa(pas, .32, .18, m, x, h - .32, z, { b: 0 }); for (const s of [-1, 1]) k.caixa(pr, h - 1.14, .18, m, x + s * (w + pr) / 2, .82, z, { b: 0 });
      k.caixa(w+.1,.04,.27,P.carvalho,x,.81,.015);k.caixa(w+.11,.033,.24,P.claro,x,h-.36,.005,{b:.004}); for (const s of [-1, 0, 1]) k.caixa(.045, h - 1.14, .07, P.grafite, x + s * (w / 2 - .02), .82, z); for (const y of [.84, h - .36]) k.caixa(w, .045, .07, P.grafite, x, y, z); k.caixa(w, h - 1.2, .012, P.vidro, x, .86, z, { b: 0 });
      if (i % 2) for (let j = 0; j < 7; j++) k.caixa(w - .06, .006, .045, P.branco, x, h - .42 - j * .055, .02, { rx: .5, b: 0 }); luzes.push([x, 'jan']);
    } else {
      k.caixa(pas, h, .18, m, x, 0, z, { b: 0 }); const q = (i + lado) % 3; k.caixa(w, 1.9, .03, q === 1 ? { c: 0x9a6a42, r: .55, l:'furnitureVeneer', gira:1 } : m2, x, .38, .012, { b: .01 }); if (q === 1) for (let j = 0; j < 14; j++) k.caixa(.045, 1.88, .03, P.nogueiraV, x - w / 2 + .09 + j * (w - .18) / 13, .39, .035, { b: .006 });
      else if (q === 0) [[-.5, 1.35, .6, .8, 'a'], [.32, 1.5, .8, .52, 'b']].forEach(([a, b, c, e, t]) => { k.caixa(c, e, .03, P.preto, x + a, b - e / 2, .04, { b: .006 }); k.quad(c - .06, e - .06, P.papel, x + a, b, .057); if (t === 'a') { k.quad(c * .5, c * .5, tinta(cor, .8), x + a, b + .08, .06, { rz: .785 }); k.quad(c * .5, .03, P.escuro, x + a, b - .27, .06); } else for (let j = 0; j < 5; j++) k.quad(.07, .1 + d.r() * .22, tinta([0x3f6fa8, cor, 0x4d9a72][j % 3], .8), x + a - .24 + j * .12, b - .04, .06); });
      else { for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) k.caixa(.36, .4, .025 + ((a * 3 + b * 5) % 3) * .012, { c: [0x5b6f8f, 0x46566f, 0x6d7f9c][(a + b * 2) % 3], r:1,l:'envAcoustic' }, x - w / 2 + .23 + a * (w - .46) / 4, .5 + b * .43, .035, { b: .012 }); }
      for (const s of [-1, 1]) { k.caixa(.07, .24, .07, P.latao, x + s * (w / 2 + .14), 1.7, .045); k.caixa(.05, .012, .05, luz(0xffc988, 8), x + s * (w / 2 + .14), 1.945, .05, { b: 0 }); k.caixa(.05, .012, .05, luz(0xffc988, 8), x + s * (w / 2 + .14), 1.69, .05, { b: 0 }); luzes.push([x + s * (w / 2 + .14), 'arandela']); }
    }
  }
}
export function paredeDC(k, d, L, lado, cor, luzes, I,door=null) {
  const h = 3.1, m = { c: new THREE.Color(0x8f98a6).lerp(new THREE.Color(I.q), .3).getHex(), m: .3, r:.55,l:'envCladding' }; for(const [a,b] of wallSegments(-L/2,L/2,door)){k.caixa(b-a,h,.16,m,(a+b)/2,0,-.09,{b:0});k.caixa(b-a,.32,.05,{c:0x2c333e,r:.6,m:.3,l:'envCladding'},(a+b)/2,0,.01,{b:.01});}if(door!=null)k.caixa(PATIO_DOOR_WIDTH,h-2.14,.16,m,door,2.14,-.09,{b:0}); k.caixa(L + .3, .1, .26, P.escuro, 0, h, -.09, { b: .02 });
  const n = Math.max(2, Math.round(L / 4)); for (let i = 0; i <= n; i++) { const x = -L / 2 + i * L / n; if(!overlapsDoor(x-.08,x+.08,door)){k.caixa(.16,h,.06,P.grafite,x,0,.02);k.caixa(.05,h,.1,P.grafite,x,0,.05);} if (i < n) { const c = x + L / n / 2; wallLight(k,c,2.62,.05,L/n-.7,true); luzes.push([c, 'tubo']); } }
  for(const [a,b] of wallSegments(-L/2,L/2,door))k.caixa(b-a,.05,.05,{c:cor,r:.4,e:.5},(a+b)/2,.42,.02,{b:.01}); for (const [y, c] of [[2.86, 0x2f74c0], [2.98, 0xb93a2a]]) k.cil(.035, .035, L - .2, tinta(c, .4, .3), 0, y - (L - .2) / 2, .11, 10, { rz: Math.PI / 2 });
  if ((lado === 1 || lado === 3)&&door==null) { const x = L * .28; k.caixa(1.9, 2.3, .05, P.claro, x, 0, .03, { b: .01 }); for (let j = 0; j < 11; j++) k.caixa(1.76, .17, .03, P.chapa, x, .06 + j * .2, .06, { b: .02 }); for (const s of [-1, 1]) k.caixa(.08, 2.36, .1, P.amarelo, x + s * .97, 0, .05); k.caixa(.32, .12, .03, luz(0x3fdc7f, 1.8), x, 2.42, .05); }
  for (let i = 0; i < n; i += 2) { const x = -L / 2 + (i + .5) * L / n; if (overlapsDoor(x-.7,x+.7,door)||((lado===1||lado===3)&&door==null&&Math.abs(x-L*.28)<1.8))continue; k.caixa(1.3, .72, .04, P.escuro, x, 1.35, .02); for (let j = 0; j < 7; j++) k.caixa(1.2, .06, .03, P.aco, x, 1.39 + j * .094, .045, { rx: .6, b: .004 }); }
}

export function montarCenario(R, S, st) {
  const W = st.w, H = st.h, dc = st.type === 'datacenter', B = BIOMA[st.region] || BIOMA.br, I = AMBIENTE[st.region] || AMBIENTE.br, cor = S.company.color, raiz = new THREE.Group(), d = dados(st.id + st.region), luzes = [], base = new Lote(), carros = new Lote(), piso = new Lote(), sombras = [], longas = [], mudo = B.neve || B.areia, a = W / 2, b = H / 2, ext = st.patio ? st.patio + 1 : 0, aD = a + ext, dentro = new THREE.Group(), fora = new THREE.Group(), borda = new Lote(), entrada = new Lote(), rodape = new Lote(), gEnt = new THREE.Group(), gRod = new THREE.Group(); dentro.add(gEnt, gRod); raiz.add(dentro, fora); // aD = limite direito do lote, já com o pátio
  // piso interno, com camadas próprias para grade e mapas
  piso.chao(-a, -b, a, b, 0, dc ? { c: 0xa9adb3, m: .2, r: .38, l:'envRaisedFloor' } : { c: I.f, r: .46, l:'envParquet' }); const gp = piso.geometria('op'), malhaPiso = new THREE.Mesh(gp, R.piso); malhaPiso.receiveShadow = true; dentro.add(malhaPiso);
  // soleira, mureta e filete com a cor da marca
  const s = .22; for (const [x, z, w, e] of [[0, -b - s / 2, W + s * 2, s], [0, b + s / 2, W + s * 2, s], [-a - s / 2, 0, s, H], [a + s / 2, 0, s, H]]) { borda.caixa(w, .3, e, { c:dc?0x39424f:0x8d8a86,r:.8,l:'envConcrete' }, x, -.2, z, { b: .02 }); borda.caixa(Math.max(.02, w - (w > e ? .4 : .2)), .014, Math.max(.02, e - (w > e ? .2 : .4)), { c: cor, e: 1.5 }, x, .098, z, { b: 0 }); }
  // calçada, gramado e rua
  const c = 1.5, frente = 5.6, calc = { c: I.calc, r: .95, l: 'calcada' }, ch = { c: B.chao, r: 1, m: 1, l:B.neve?'envSnow':B.areia?'envSand':'grama' }, asf = { c: 0x474e5c, r: .95, l: 'asfalto' }, R0 = Math.max(95,aD+30,b+50), rz = b + frente, rl = 4.4, lago = areaLago(aD, b), porte = dc ? st.porte || 'regional' : '', grande = porte === 'campus' || porte === 'hiper', noLago = (x, z, f = 0) => x > lago.x0 - f && x < lago.x1 + f && z > lago.z0 - f && z < lago.z1 + f;
  const street=streetLayout(W,H,{z:rz,larg:rl},st.region),access=cityAccess(W,H,ext,street,lago),clearance=createUrbanClearance(street,access,{R0,w:W,h:H,ext,lake:lago});
  const zf = rz - .02; for (const q of [[-a - c, -b - c, aD + c, -b], [-a - c, b, aD + c, zf], [-a - c, -b, -a, b], [a, -b, aD + c, b]]) base.chao(...q, -.045, calc); // moldura em volta do piso, sem sobrepor o interior
  for (const q of [[-R0, -R0, R0, -b - c], [-R0, -b - c, -a - c, rz], [aD + c, -b - c, lago.x0, rz], [lago.x1, -b - c, R0, rz], [lago.x0, -b - c, lago.x1, lago.z0], [lago.x0, lago.z1, lago.x1, rz]]) base.chao(...q, -.1, ch); const infoLago = bacia(base, d, lago, B); if(dc){const utility=new Lote();captacao(utility,d,st.agua?.fonte||'rede',aD,b,lago);const transform=new THREE.Matrix4();if(clearance.record(utility,transform,'captação',{roadOnly:true}))appendLote(base,utility,transform);} base.chao(-R0, rz + rl, R0, R0, -.1, ch); base.chao(-R0, rz, R0, rz + rl, -.105, asf); for(const z of [rz,rz+rl]){
 for(const [u,v] of curbPieces(-R0,R0,[[street.cross-1.42,street.cross+1.42],...(z===rz?access.lanes.map(r=>[r.x-1.3,r.x+1.3]):[])]))base.caixa(v-u,.09,.14,P.concreto,(u+v)/2,-.12,z,{b:.02});
 } base.chao(-R0, rz + rl + .07, R0, rz + rl + 2.2, -.06, calc); for(const [u,v] of curbPieces(-R0,R0,access.lanes.map(r=>[r.x-1.3,r.x+1.3])))base.chao(u,rz-.07-1.1,v,rz-.07,-.052,calc);
  drawCityAccess(base,street,access,calc,asf,B);
 for(const shop of street.shop)luzes.push([shop.x,shop.z-.7,2.8,0xffd4aa,.8]);
 base.chao(street.cross-1.42,rz- .18,street.cross+1.42,rz+.16,-.075,calc);
 base.chao(street.cross-1.42,street.far-.16,street.cross+1.42,street.far+.12,-.075,calc);
  for(const z of [rz-.25,street.far+.27])for(let i=0;i<8;i++)for(let j=0;j<2;j++)base.cil(.025,.025,.008,{c:0xd5b349,r:.96},street.cross-.7+i*.2,-.048,z+j*.10,6,{b:0});
  if (ext) patio(base, a, b, st.patio, cor, luzes);
  for(let x=-street.lim;x<street.lim;x+=2.4)if(Math.abs(x+.55-street.cross)>2.0)base.chao(x,rz+1.04,x+1.1,rz+1.075,-.098,{c:0xb6bfca,r:.8});
  for(let x=-street.lim;x<street.lim;x+=2.4)if(Math.abs(x+.6-street.cross)>1.9)base.chao(x, rz + rl / 2 - .05, x + 1.2, rz + rl / 2 + .05, -.098, { c: 0xe9e2c8, r: .8, e: .06 }); for(let i=0;i<6;i++)base.chao(street.cross-1.3+i*.43,rz+.23,street.cross-1.3+i*.43+.25,rz+rl-.23,-.097,{c:0xe8e8e4,r:.8});
  // postes e carros (neve e areia devolvem muita luz: postes mais fracos)
  const fp = mudo ? .42 : st.region === 'ke' ? .7 : 1;
  for (const x of [-a - 5, -a * .35, a * .45, aD + 5]) { poste(base, x, rz - .35, 0, 1); luzes.push([x, rz + .5, 4.4, 0xffc27a, 1.5 * Math.max(.7, fp)]); } for (const z of [-b - 3.4]) for (const x of [-a * .55, a * .55]) { poste(base, x, z, 0, 1); luzes.push([x, z + .8, 3.6, 0xffc27a, fp]); } for (const z of [-b * .3, b * .6]) { poste(base, aD + 3.2, z, -1, 0); luzes.push([aD + 2.4, z, 3.6, 0xffc27a, fp]); poste(base, -a - 3.2, z, 1, 0); luzes.push([-a - 2.4, z, 3.6, 0xffc27a, fp]); }
  [[access.parking.x,access.parking.z-1.85,0,I.car[1]],[access.parking.x,access.parking.z+1.85,Math.PI,I.car[3]]].forEach(q => { carro(carros, ...q); sombras.push([q[0] - .85, q[1] - .32, q[0] + .85, q[1] + .32]); });
  // jardim: cerca viva junto às paredes, canteiros, bancos, tufos de capim e flores
  const nz = { neve: B.neve }; for (let x = -a - .5; x < a + .6; x += .62) moita(base, d, x, -.06, -b - .78, .33 + d.r() * .07, B.folha, { ...nz, k: .9 }); for (let z = -b - .3; z < b - .4; z += .62) for (const q of ext ? [-1] : [-1, 1]) if (Math.abs(z - b * .35) > .9) moita(base, d, q * (a + .78), -.06, z, .31 + d.r() * .07, B.folha, { ...nz, k: .9 });
  for (const x of [-a - 3.4, aD + 3.4]) { base.caixa(1.3, .05, .4, P.madeira, x, .3, rz - 1.9); base.caixa(1.3, .3, .04, P.madeira, x, .42, rz - 1.72, { rx: -.18 }); for (const q of [-.5, .5]) base.caixa(.05, .4, .36, P.grafite, x + q, -.08, rz - 1.9); lixeira(base, x + 1, rz - 1.9); }

  if (dc) for (let i = 0; i < 6; i++) { const x = -a + .8 + i * (W - 1.6) / 5; base.cil(.06, .06, .7, P.amarelo, x, -.05, b + .62, 10); base.cil(.062, .062, .1, P.preto, x, .35, b + .62, 10, { b: 0 }); }
  else { for (const x of [-a - .75, a + .75]) vaso(base, d, x, b + .7, 1.5, 1); for (const q of [-1, 1]) { mesinha(base, q * a * .52, b + 2.1, cor); mesinha(base, q * a * .8, b + 3, 0xf1ece0); } }
  canteiro(base, d, -a * .25, b + 3.7, 2.3, B); canteiro(base, d, a * .3, b + 3.7, 2.3, B); parada(base, a * .62, rz - .75); bicicletas(base, -a * .72, rz - 1.35); for (const x of [-a*.5,a*.06]){if(crossAccess(street,x,rz-.85,.7))continue;const [r,h]=arvore(base, d, B.arv[x < 0 ? 0 : B.arv.length > 2 ? 2 : 0], x, rz - .85, B, .72); longas.push([x - r, rz - .85 - r, x + r, rz - .85 + r, h]); base.caixa(.8, .05, .8, { c: 0x5a4a3a, r: 1, l: 'asfalto' }, x, -.09, rz - .85, { b: .01 }); }
  const farTrees=[];
  for(let i=0;i<18;i++)farTrees.push({x:(i/17-.5)*(W+44)+d.r()*2,z:rz+rl+3+d.r()*11,kind:B.arv[i%B.arv.length],scale:.8+d.r()*.4});
  const landmarks={e:[-a-3.2,-b*.28],d:[aD+3.2,b+.6],r:[street.district.x0-2.8,street.far+3.4]};
  for(const [key,rot] of [['e',.5],['d',-.35],['r',0]]){
    const mesh=new Lote();marco(mesh,d,st.region,key,true);
    const [x,z]=landmarks[key];for(const [dx,dz] of [[0,0],[-3,0],[3,0],[-5,-3],[5,-3],[0,4],[-5,4],[5,4]]){
      const transform=new THREE.Matrix4().makeRotationY(rot).setPosition(x+dx,0,z+dz);
      const item=clearance.record(mesh,transform,'marco '+key+(key==='e'&&st.region==='ke'?' (quiosque)':''),{access:key==='e'&&st.region==='ke'});
      if(!item)continue;
      const q=item.box;base.chao(q[0]-.18,q[1]-.18,q[2]+.18,q[3]+.18,-.063,calc);appendLote(base,mesh,transform);clearance.drawPath(base,item,calc);break;
    }
  }
  // borda escura no piso do escritório e tapete de entrada
  if (!dc) { const t = P.nogueira, y = .004, o = .3, l = .09; for (const q of [[-a + o, -b + o, a - o, -b + o + l], [-a + o, b - o - l, a - o, b - o]]) rodape.chao(...q, y, t); for (const q of [[-a + o, -b + o, -a + o + l, b - o], [a - o - l, -b + o, a - o, b - o]]) rodape.chao(...q, y, { ...t, gira: 1 }); entrada.chao(-.9, b - .95, .9, b - .12, .009, { c: 0x3a3d44, r: 1, l: 'tapete' }); entrada.chao(-.8, b - .85, .8, b - .22, .011, { c: 0x4c5059, r: 1, l: 'tapete' }); }
  entrada.chao(-.60,b-.10,.60,b+.18,.006,{c:0x7a838a,r:.71,l:'envConcrete'});
  // lados: paredes completas, prédios e árvores altas
  const deferredTrees=[];
  const lados = LADO(W, H).map(([x, z, ry, L], i) => {
    const protectedPlot=(lx,lz,pad)=>{const wx=x+lx*Math.cos(ry)+lz*Math.sin(ry),wz=z-lx*Math.sin(ry)+lz*Math.cos(ry);return access.reserved(wx,wz,pad)||noLago(wx,wz,pad)||clearance.reserved(wx,wz,pad);};
    const k = new Lote(), pr = new Lote(), g = new THREE.Group(), gf = new THREE.Group(), li = [], marca = (lx, lz, rx, rz, h) => { const v = new THREE.Vector3(lx, 0, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry), [p, q] = i % 2 ? [rz, rx] : [rx, rz]; longas.push([x + v.x - p, z + v.z - q, x + v.x + p, z + v.z + q, h]); }; pr.em(x,0,z,ry,0,0,k=>{const door=i===2?0:ext&&i===3?patioDoorCenter(L):null;(dc?paredeDC:paredeEscritorio)(k,d,L,i,cor,li,I,door);if(door!=null){if(i===2)frameOpening(k,door,-.025,1.30,2.14,0,{open:true});else patioDoor(k,door,-.01);}}); k.em(x, 0, z, ry, 0, 0, k => {
      if(i!==2){
        const n=Math.ceil((L+26)/7.5);
        const add=(mesh,px,pz,kind,frontZ,frontWidth)=>{
          const transform=k.M.clone().multiply(new THREE.Matrix4().makeTranslation(px,0,pz));
          const item=clearance.record(mesh,transform,kind,{access:true,frontZ,frontWidth});
          if(!item)return;
          appendLote(k,mesh,transform);clearance.drawPath(base,item,calc);
          longas.push([...item.box,item.height]);
        };
        for(let j=0;j<n;j++){
          const px=-(L+26)/2+(j+.5)*7.5+(d.r()-.5)*1.5;
          if(grande&&i<2){
            if(j%2)continue;const w=porte==='hiper'?13:11,e=7.5,h=porte==='hiper'?4.1:3.4,mesh=new Lote();
            galpao(mesh,d,0,0,w,h,e,cor);add(mesh,px+3.7,-13.5,'galpão',e/2,w);continue;
          }
          if(d.r()<=.14)continue;
          const pz=(i===1?-14.2:i===3?-28.5-ext:-11.5)-d.r()*4,mesh=new Lote(),[w,h,e]=predio(mesh,d,0,0,4.5+d.r()*1.5,4+d.r()*1.5,B,st.region,dc?4:9,true);
          add(mesh,px,pz,'prédio',e/2,w);
        }
 for(let j=0;j<L/2.6+4;j++){
 const ax=-(L+14)/2+j*2.7+d.r(),az=-4.4-d.r()*3-(i===3?16+ext:0);
 if((i===1&&(-ax>b+2.4||Math.abs(-ax-b*.3)<3))||(i===3&&ax>b+3.4)||(dc&&i===0&&ax>a+.5)||(grande&&i<2&&j%3))continue;
 const worldX=x+ax*Math.cos(ry)+az*Math.sin(ry),worldZ=z-ax*Math.sin(ry)+az*Math.cos(ry);
 deferredTrees.push({x:worldX,z:worldZ,kind:B.arv[j%B.arv.length],scale:.85+d.r()*.4,group:gf});
 } if (grande && i === 0) linhaAlta(k, porte === 'hiper' ? [-a - 20, -a - 4, a * .2, a + 12, a + 30] : [-a - 14, 0, a + 14], -7.8); } });
    for (const [lx, t] of li) { const v = new THREE.Vector3(lx, 0, t === 'jan' ? .7 : .35).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); luzes.push([x + v.x, z + v.z, t === 'jan' ? 1.9 : t === 'tubo' ? 2.6 : 1.3, t === 'jan' ? 0x7fa8ff : t === 'tubo' ? 0xdce9ff : 0xffb46a, t === 'jan' ? .32 : t === 'tubo' ? .5 : .75]); }
    pr.malhas(R, g, 1, 2); k.malhas(R, gf, 0, 3, true); g.userData.fora = gf; dentro.add(g); fora.add(gf); return g;
  });

  if (grande) { const guard=new Lote();guarita(guard,-a+1.6,b+1.6,cor);const identity=new THREE.Matrix4();if(clearance.record(guard,identity,'guarita',{roadOnly:true}))appendLote(carros,guard,identity); for (const q of [-1, 1]) { const x = q * (a + 1.42) + (q > 0 ? ext : 0); for (let z = -b - 1.2; z < b + 1; z += 2.1) base.cil(.03, .03, 1.5, P.aco, x, -.05, z, 6, { b: 0 }); for (const y of [.3, .85, 1.4]) base.caixa(.018, .018, H + 2.4, P.aco, x, y, 0, { b: 0 }); } }
  const groupedTrees=new Map();
  for(const tree of [...farTrees,...deferredTrees]){
    if(clearance.reserved(tree.x,tree.z,1.8)||access.reserved(tree.x,tree.z,1.8))continue;
    const mesh=new Lote();arvore(mesh,d,tree.kind,0,0,B,tree.scale);
    const matrix=new THREE.Matrix4().makeTranslation(tree.x,0,tree.z),item=clearance.record(mesh,matrix,'árvore');
    if(!item)continue;
    longas.push([...item.box,item.height]);
    if(tree.group){const lot=groupedTrees.get(tree.group)||new Lote();appendLote(lot,mesh,matrix);groupedTrees.set(tree.group,lot);}
    else appendLote(base,mesh,matrix);
  }
  for(const [group,lot] of groupedTrees)lot.malhas(R,group,0,3,true);
  const livre = (x, z) => !(x > -a - c - .25 && x < aD + c + .25 && z > -b - c - .25) && !(z > rz - 1.45 && z < rz + rl + 2.25)&&!access.reserved(x,z,.45), cap = mudo ? 0xb8b48a : new THREE.Color(B.chao).lerp(new THREE.Color(B.folha), .45).getHex(); for (let i = 0, q = B.neve ? 70 : B.areia ? 110 : 620; i < q; i++) { const x = (d.r() - .5) * (W + 24) + d.r() * ext, z = -b - 11 + d.r() * (H + 30); if (!livre(x, z) ||clearance.reserved(x,z,.65)|| noLago(x, z, .3) || (dc && x > aD + 1.5 && z < -b - 1)) continue; const f = !mudo && i % 6 === 0; for (let j = 0; j < 3; j++) tufo(base, d, f ? CEL.flores : CEL.capim, x + (d.r() - .5) * .6, -.12, z + (d.r() - .5) * .6, (f ? .24 : .17) + d.r() * .14, .28 + d.r() * .2, f ? 0xffffff : cap); }
  // praça em frente: onde dá para ficar de pé sem atravessar mesas, canteiros, árvores e bancos
  const praca = new Nav(W + 7, frente - .9, 0, b + .35 + (frente - .9) / 2); const calcada = new Nav(W + 80, 2.25, 0, rz + rl + 1.1); for (const k of ['op', 'vd', 'fo']) for (const l of [base, carros]) { if (!l.buf[k]) continue; if (k !== 'fo') praca.rasterizar(l.buf[k]); calcada.rasterizar(l.buf[k]); } praca.folga(); calcada.folga();
  base.malhas(R, fora, 0, 3, true); carros.malhas(R, fora, 0, 2); borda.malhas(R, dentro, 0, 2); entrada.malhas(R, gEnt, 0, 2); rodape.malhas(R, gRod, 0, 2); malhaPiso.renderOrder = 1;
  if (!dc) for (let x = 2; x < W; x += 4) for (let z = 2; z < H; z += 4) luzes.push([x - a, z - b, 3, 0xffe0b4, .34]); else for (let x = 2; x < W; x += 4) for (let z = 2; z < H; z += 4) luzes.push([x - a, z - b, 3, 0xe2ecff, .22]);
  return { clearance,raiz, dentro, fora, entrada: gEnt, rodape: gRod, bioma: B, lados, luzes, sombras, longas, piso: malhaPiso, rua: { z: rz, larg: rl }, street,access, lago: { ...lago, ...infoLago }, praca, calcada };
}

/** Luminoso com o nome da empresa, preso à parede do fundo */
export function letreiro(texto, cor, dc, symbol='prisma') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const x = c.getContext('2d'); let t = 104; x.textBaseline = 'middle'; do x.font = `700 ${t}px "Segoe UI", system-ui, sans-serif`; while (x.measureText(texto).width > 820 && (t -= 6) > 30); const w = x.measureText(texto).width + 140;
  x.translate(66,80);const b=cleanBrand({color:cor,logo:symbol}),shape=BRAND_SYMBOLS[b.logo];x.save();x.translate(-46,-46);x.scale(92/32,92/32);x.shadowColor=brandAccent(b.color);x.shadowBlur=22;x.fillStyle=b.color;x.strokeStyle=b.color;x.lineJoin='round';x.lineCap='round';if(typeof Path2D!=='undefined'){const path=new Path2D(shape.d);if(shape.stroke){x.lineWidth=shape.width;x.stroke(path);}else x.fill(path,'evenodd');}else{x.beginPath();for(let i=0;i<6;i++)x.lineTo(16+Math.sin(i*1.047)*14,16-Math.cos(i*1.047)*14);x.closePath();for(let i=0;i<6;i++){const px=16+Math.sin(i*1.047)*7,py=16-Math.cos(i*1.047)*7;if(!i)x.moveTo(px,py);else x.lineTo(px,py);}x.closePath();x.fill('evenodd');}x.restore(); x.fillStyle = '#fff6e6'; x.shadowBlur = 16; x.fillText(texto, 62, 4);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; tx.repeat.set(w / 1024, 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(w / 160 * .46, .46), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false })); m.raycast = () => {}; m.position.y = dc ? 2.12 : 2.42; return m;
}

/** Assa o mapa de luz do terreno: rgb = luz ambiente / 2, a = oclusão de contato dos módulos e paredes */
export function assarLuz(W, H, dc, caixas, luzes, longas = []) {
  const q = 6, w = Math.round((W + MARGEM * 2) * q), h = Math.round((H + MARGEM * 2) * q), x0 = -W / 2 - MARGEM, z0 = -H / 2 - MARGEM, L = new Float32Array(w * h * 3), A = new Float32Array(w * h).fill(1), dentro = dc ? [.7, .73, .8] : [.84, .76, .68], fora = [.5, .52, .66], c = new THREE.Color();
  for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) { const x = x0 + (k + .5) / q, z = z0 + (j + .5) / q, dx = W / 2 - Math.abs(x), dz = H / 2 - Math.abs(z), m = Math.min(dx, dz), f = m > 0 ? dentro : fora; L[i * 3] = f[0]; L[i * 3 + 1] = f[1]; L[i * 3 + 2] = f[2]; const s = Math.abs(m); A[i] = m > 0 ? 1 - .4 * Math.exp(-s * 2.6) : 1 - .5 * Math.exp(-s * 1.6); }
  const faixa = (a, b, n) => [Math.max(0, Math.floor(a)), Math.min(n - 1, Math.ceil(b))];
  for (const [lx, lz, r, cor, f] of luzes) { c.set(cor); const [k0, k1] = faixa((lx - r - x0) * q, (lx + r - x0) * q, w), [j0, j1] = faixa((lz - r - z0) * q, (lz + r - z0) * q, h), din = Math.abs(lx) < W / 2 && Math.abs(lz) < H / 2; for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) { const x = x0 + (k + .5) / q, z = z0 + (j + .5) / q; if ((Math.abs(x) < W / 2 && Math.abs(z) < H / 2) !== din) continue; const d = Math.hypot(x - lx, z - lz) / r; if (d >= 1) continue; const v = f * Math.pow(1 - d * d, 2), i = (j * w + k) * 3; L[i] += c.r * v; L[i + 1] += c.g * v; L[i + 2] += c.b * v; } }
  for (const [ax, az, bx, bz] of caixas) { const r = .5, [k0, k1] = faixa((ax - r - x0) * q, (bx + r - x0) * q, w), [j0, j1] = faixa((az - r - z0) * q, (bz + r - z0) * q, h); for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) { const x = x0 + (k + .5) / q, z = z0 + (j + .5) / q, d = Math.hypot(Math.max(ax - x, 0, x - bx), Math.max(az - z, 0, z - bz)); A[j * w + k] *= 1 - .52 * Math.exp(-d * 5.2); } }
  for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) { const e = Math.min(j, k, h - 1 - j, w - 1 - k) / (q * 2.5); if (e >= 1) continue; const f = e * e * (3 - 2 * e); for (let c = 0; c < 3; c++) L[i * 3 + c] = fora[c] + (L[i * 3 + c] - fora[c]) * f; A[i] = 1 + (A[i] - 1) * f; } // a borda some no tom externo, senão a última linha se estica até o horizonte
  const D = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) D[i * 4 + k] = Math.min(255, L[i * 3 + k] * 127.5); D[i * 4 + 3] = A[i] * 255; }
  const t = new THREE.DataTexture(D, w, h); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { t, x0, z0, w: 1 / (W + MARGEM * 2), h: 1 / (H + MARGEM * 2) };
}
