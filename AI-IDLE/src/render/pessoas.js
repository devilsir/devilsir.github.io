// Pessoas e agentes. Cada pessoa é uma única malha com esqueleto de 12 ossos (um draw call por pessoa).
// A aparência é sorteada e não tem relação com competência; a roupa segue o ofício.
import * as THREE from 'three';
import { Lote } from './lote.js';
import { P } from './models3d.js';
import {contactHand,gripWorld,GRIP} from './hand-contact.js';
import {accessoriesFor,wristWatch,earrings,necklace,eyeFrames,capDetails,gripAmount} from './npc-accessories.js';
import {faceSurface,headSurface,eyePatch,mouthPatch,handMesh,applyJointWeights,morphDeltas,morphNormals,blinkEnvelope} from './person-anatomy.js';

const PELE = [0xf0c3a0, 0xd8a078, 0xb27850, 0x8a5638, 0x643c26, 0xe6b490], CABELO = [0x1a1412, 0x4a2e1e, 0x8a5828, 0xd0aa62, 0x8f9094, 0x2c1a36], CALCA = [0x2c3a58, 0x35363b, 0x5a4a38, 0x2c4648, 0x1f2028];
// ossos: pai e posição de repouso (metros; pessoa com ~1,5 m, frente = +z)
const OSSOS = [[-1, 0, .7, 0], [0, 0, .76, 0], [1, 0, 1.17, 0], [1, .165, 1.1, 0], [3, .185, .86, 0], [1, -.165, 1.1, 0], [5, -.185, .86, 0], [0, .075, .69, 0], [7, .08, .38, 0], [0, -.075, .69, 0], [9, -.08, .38, 0], [2, 0, 1.336, .1]];
const O = { quadril: 0, tronco: 1, cabeca: 2, bracoE: 3, antE: 4, bracoD: 5, antD: 6, coxaE: 7, canelaE: 8, coxaD: 9, canelaD: 10, palpebra: 11 };
const ROUPA = { pesquisador: 'jaleco', cientista: 'jaleco', tecnico: 'colete', eletrico: 'colete', rede: 'colete', comercial: 'social', financeiro: 'social', juridico: 'social', rh: 'social', relacoes: 'social', dev: 'moletom', mleng: 'moletom', engdados: 'moletom', suporte: 'fone', professor: 'colarinho', fundador: 'blazer' };

const geos = new Map();
function geometria(cor, look, papel, x) {
  const ch = [cor, ...look, papel, x.cartaz, x.capacete, x.v, x.roupa, x.frio, x.shorts, x.mochila].join(), v = x.v || 0; if (geos.has(ch)) return geos.get(ch);
  const k = new Lote(), pele = { c: PELE[look[0] % 6], r: .70, l:'npcSkin' }, cab = { c: CABELO[look[1] % 6], r: .57, l: 'npcHair' }, cal = { c: CALCA[look[2] % 5], r: .92, l: 'npcDenim' }, tipo = x.roupa || ROUPA[papel] || 'camiseta', c0 = new THREE.Color(cor), top = { c: cor, r: .88, l: 'npcCotton' };
  const peca = tipo === 'jaleco' ? { c: 0xeceff2, r: .8, l: 'npcTwill' } : tipo === 'social' ? { c: [0x2b3346, 0x3b3d44, 0x4a3b34][look[2] % 3], r: .8, l: 'npcTwill' } : tipo === 'blazer' ? { c: 0x2d3344, r: .75, l: 'npcTwill' } : tipo === 'colete' ? { c: 0x35465e, r: .9, l: 'npcNylon' } : tipo === 'jaqueta' ? { c: [0x4a3a2c, 0x2f3f4f, 0x5a5f3a, 0x6a2f34][v % 4], r: .75, l: 'npcTwill' } : tipo==='moletom'?{...top,l:'npcKnit'}:top, camisa = tipo === 'jaqueta' ? { c: [0xe9e4d8, cor][v % 2], r: .8, l: 'npcTwill' } : tipo === 'social' || tipo === 'colarinho' ? { c: [0xe9ecf0, 0xcfdcec, 0xeadfe2][v % 3], r: .7, l: 'npcCotton' } : top, gr = [.93, 1, 1.09][v % 3], largo = l => l.map(([y, a, b, ...r]) => [y, a * gr, b * gr, ...r]), curta = tipo === 'camiseta' || tipo === 'fone' || tipo === 'listrada', manga = curta ? pele : peca, osso = i => { k.osso = i; };
  // pernas e sapatos
  for (const [s, coxa, can] of [[1, O.coxaE, O.canelaE], [-1, O.coxaD, O.canelaD]]) {
    osso(coxa); if (x.shorts) { k.loft([[.35, .04, .044], [.5, .05, .055]], pele, s * .077, 0, 0, 9); k.loft([[.45, .066, .073], [.55, .066, .074], [.7, .069, .078], [.74, .055, .06]], cal, s * .077, 0, 0, 9); } else k.loft([[.35, .046, .05], [.42, .052, .057], [.55, .06, .068], [.7, .066, .076], [.74, .055, .06]], cal, s * .077, 0, 0, 9);
    osso(can); if (x.shorts) { k.loft([[.07, .028, .031], [.2, .037, .042, 0, -.006], [.33, .038, .041], [.41, .036, .04]], pele, s * .08, 0, 0, 9); k.loft([[.07, .034, .037], [.13, .036, .039]], P.branco, s * .08, 0, 0, 9); } else k.loft([[.075, .043, .05], [.13, .041, .046], [.27, .047, .054, 0, -.006], [.37, .048, .052], [.41, .04, .044]], cal, s * .08, 0, 0, 9);
    const sp = [{ c: 0xe4e4e2, r: .6 }, { c: 0x24201e, r: .4 }, { c: 0x6a4028, r: .4 }, { c: 0xb5392f, r: .6 }, { c: 0x2f4a7a, r: .6 }][tipo === 'social' || tipo === 'blazer' ? 1 + v % 2 : (look[2] + v) % 5]; if (v % 2 && !x.shorts) k.loft([[.07, .047, .054], [.1, .047, .053]], { ...cal, k: .8 }, s * .08, 0, 0, 9); const formal=tipo==='social'||tipo==='blazer',shoe={...sp,l:formal?'npcLeather':'npcNylon'},sole={...((look[2]+v)%3?P.borracha:P.branco),l:'npcSole'};
    k.loft([[.003,.039,.080,0,.031],[.011,.045,.086,0,.031],[.022,.045,.085,0,.031],[.027,.039,.079,0,.031]],sole,s*.08,0,0,12);
    k.loft([[.023,.041,.080,0,.031],[.044,.045,.084,0,.027],[.066,.041,.074,0,.018],[.083,.036,.050,0,-.005],[.094,.032,.036,0,-.012]],shoe,s*.08,0,0,12);
    const cuff={...shoe,k:.85};k.loft([[.084,.037,.045,0,-.01],[.097,.036,.042,0,-.01]],cuff,s*.08,0,0,12,{tampa:false});
    if(!formal){for(let j=0;j<3;j++)k.tubo([[s*.08-.023,.077-j*.004,.048+j*.014],[s*.08,.081-j*.004,.050+j*.014],[s*.08+.023,.077-j*.004,.048+j*.014]],.0023,{...P.papel,l:'npcCotton'},{n:3,seg:4});}
    else{k.caixa(.057,.007,.016,{...shoe,k:.76},s*.08,.067,.047,{b:.004});}
  }
  // quadril e tronco
  osso(O.quadril); k.loft(largo([[.63, .085, .075], [.67, .135, .095], [.74, .14, .098], [.785, .128, .09]]), cal, 0, 0, 0, 14); 
  osso(O.tronco); if (tipo === 'jaleco') k.loft([[.625,.166,.125],[.68,.157,.119],[.76,.142,.106]], peca, 0, 0, -.004, 14, { tampa: false });
  const torso = [[.715, .15, .11], [.76, .149, .11], [.82, .142, .104], [.86,.141,.103], [.9, .147, .105], [1, .16, .108], [1.055,.165,.103], [1.08, .165, .1], [1.13, .135, .083], [1.165, .062, .058]]; k.loft(torso.map((p)=>p[0]<1.02?largo([p])[0]:p), peca, 0, 0, 0, 16);
  if (tipo === 'social' || tipo === 'colarinho') { k.loft(largo([[.712, .152, .112], [.742, .152, .112]]), { c: 0x2a1d14, r: .5 }, 0, 0, 0, 16, { tampa: false }); k.caixa(.04, .032, .012, P.latao, 0, .711, .114 * gr, { b: .003 }); }
  if (tipo === 'listrada') for (let i = 0; i < 5; i++) { const y = .76 + i * .068, a = [.15, .144, .147, .155, .163][i] * (i < 4 ? gr : 1) + .002, b = [.111, .105, .106, .109, .105][i] * (i < 4 ? gr : 1) + .002; k.loft([[y, a, b], [y + .026, a + .001, b + .0005]], { c: 0xf0ece2, r: .9, l: 'npcNylon' }, 0, 0, 0, 16, { tampa: false }); }
  if (tipo === 'camiseta' && v % 3 === 1) { k.caixa(.11, .1, .008, { c: 0xf0ece2, r: .9, l: 'npcNylon' }, 0, .95, .107, { b: .002 }); k.esf(.03, { ...top, k: .6 }, 0, 1, .11, { sz: .2, seg: 8 }); }
  if (x.mochila) { const mo = { c: [0x3a5f4a, 0x7a3f2f, 0x2f3f66, 0xb58a3a][v % 4], r: .9, l: 'npcNylon' }; k.loft([[.80,.105,.064,0,-.162],[.84,.125,.067,0,-.164],[1.05,.117,.064,0,-.165],[1.12,.096,.049,0,-.158]],mo,0,0,0,14); k.caixa(.18,.13,.05,{...mo,k:.82},0,.83,-.245,{b:.018});k.tubo([[-.082,.956,-.266],[0,.965,-.271],[.08,.956,-.266]],.0027,{...P.aco,l:'brushedTrim'},{n:5,seg:5}); for (const s of [-1, 1]) k.tubo([[s * .09, 1.1, -.1], [s * .1, 1.155, .02], [s * .105, 1.04, .112], [s * .12, .9, .1], [s * .13, .84, -.06]], .014, { ...mo, k: .75 }); }
  if (x.frio) { k.toro(.075, .034, { c: [0xb5392f, 0xe0b23a, 0x3f6f8a, 0x4f7a4a][v % 4], r: 1, l: 'npcKnit' }, 0, 1.17, .008, { rx: Math.PI / 2, s1: 8, s2: 16 }); k.caixa(.06, .24, .022, { c: [0xb5392f, 0xe0b23a, 0x3f6f8a, 0x4f7a4a][v % 4], r: 1, l: 'npcKnit' }, .05, .93, .122, { b: .008, rz: .08 }); }
  if (!['moletom', 'camiseta', 'fone', 'listrada'].includes(tipo)) { // abertura frontal: camisa, lapelas e gravata
    const AN = [[.745, .111], [.82, .104], [.9, .105], [1, .108], [1.08, .1], [1.125, .085]], zT = y => { let i = 1; while (i < AN.length - 1 && AN[i][0] < y) i++; const [a, b] = [AN[i - 1], AN[i]], u = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return (a[1] + (b[1] - a[1]) * u) * (y < 1 ? gr : 1); }, aberta = tipo === 'jaqueta', baixo = aberta ? .735 : .84, n = 15;
    for (let i = 0; i < n; i++) { const y = baixo + (i + .5) * (1.115 - baixo) / n, u = i / n, w = aberta ? .075 + u * .02 : tipo === 'colarinho' ? .03 : .02 + u * .085; k.caixa(w, (1.115 - baixo) / n + .004, .008, camisa, 0, y - .01, zT(y) - .001, { b: 0, rx: y > 1 ? -.28 : 0 }); for (const s of [-1, 1]) if (tipo !== 'colarinho') k.caixa(.016, (1.115 - baixo) / n + .006, .013, { ...peca, k: .8 }, s * (w / 2 + .005), y - .011, zT(y) - .001, { b: 0, rx: y > 1 ? -.28 : 0 }); }
    if (tipo !== 'jaqueta') for (const s of [-1, 1]) k.caixa(.052, .03, .014, { ...camisa, k: .95 }, s * .034, 1.118, .07, { rz: s * .5, rx: -.5, b: .004 }); if (tipo === 'colarinho') for (let i = 0; i < 4; i++) k.esf(.006, P.branco, 0, .88 + i * .06, zT(.88 + i * .06) + .006, { seg: 5 });
    if (tipo === 'social') { k.caixa(.026, .15, .01, top, 0, .92, .115, { b: .003, rx: -.04 }); k.caixa(.032, .028, .018, top, 0, 1.075, .098, { b: .005 }); }
  }
  if (tipo === 'moletom') { k.loft([[1.07,.10,.075,0,-.05],[1.13,.125,.085,0,-.045],[1.18,.10,.062,0,-.05]],{...peca,k:.88},0,0,0,14,{tampa:false});k.loft([[1.18,.091,.054,0,-.05],[1.13,.115,.075,0,-.045],[1.075,.091,.064,0,-.05]],{...peca,k:.57},0,0,0,14,{tampa:false});k.loft([[1.178,.101,.063,0,-.05],[1.182,.092,.055,0,-.05]],{...peca,k:.76},0,0,0,14,{tampa:false}); k.caixa(.17, .075, .014, { ...peca, k: .82 }, 0, .81, .101, { b: .006 }); for (const s of [-1, 1]) k.cil(.004, .004, .085, P.branco, s * .028, 1.025, .108, 5, { b: 0 }); }
  if (tipo === 'colete') { const v = { c: 0xff7a1a, r: .7, l: 'npcCotton', e: .12 }, f = { c: 0xf2f4d0, r: .25, e: .5 }; k.loft([[.74, .157, .117], [.82, .151, .112], [.9, .153, .112], [1, .167, .115], [1.09, .162, .106], [1.13, .125, .084]], v, 0, 0, 0, 16, { tampa: false }); for (const y of [.83, .95]) k.loft([[y, y > .9 ? .1615 : .1535, .1155], [y + .032, y > .9 ? .1665 : .1545, .1175]], f, 0, 0, 0, 16, { tampa: false }); }
  if (tipo === 'fone' || tipo === 'colete' || tipo === 'jaleco') { k.caixa(.05, .066, .006, P.branco, .065, .915, .118, { b: .002 }); k.quad(.036, .022, top, .065, .955, .1225); }
  k.loft([[1.126,.054,.052],[1.17,.047,.048],[1.225,.049,.05]],pele, 0, 0, 0, 10);
  // braços e mãos
  const gripPatches=[],details=[],acc=accessoriesFor(look,papel,v,x);
  for (const [s, br, an] of [[1, O.bracoE, O.antE], [-1, O.bracoD, O.antD]]) {
    osso(br); k.esf(.05, tipo === 'colete' ? { c: 0xff7a1a, r: .7, l: 'npcCotton', e: .12 } : peca, s * .16, 1.095, 0, { sy: .95, seg: 11 }); k.loft([[curta ? .985 : .84, .04, .043], [1.03, .044, .049], [1.11, .043, .047]], peca, s * .176, 0, 0, 9); if (curta) k.loft([[.84, .034, .036], [.93, .037, .04], [.99, .038, .041]], pele, s * .18, 0, 0, 8);
    osso(an); k.loft([[.685, .029, .031], [.72, manga === pele ? .028 : .036, .032], [.81, .037, .04], [.875, .038, .042]], manga, s * .186, 0, 0, 8); const hand=handMesh(k,pele,s,acc.ring?.side===s?acc.ring:null);gripPatches.push(...hand.patches);details.push(hand.palm,...hand.patches.map(({name,start,count,side,finger})=>({name,start,count,side,finger})));
    if(!curta)k.loft([[.687,.032,.033],[.706,.034,.035]],{...peca,k:.82},s*.186,0,0,8);
    k.esf(.024,{...manga,k:.97},s*.184,.858,0,{sx:1.05,sy:.94,sz:1.1,seg:8});
    if(acc.watch&&s===acc.watchSide)details.push(wristWatch(k,s,tipo==='social'||tipo==='blazer',acc.gold));
  }
  // cabeça
  osso(O.cabeca);
  headSurface(k,pele);
  k.esf(.017,{...pele,k:.98},0,1.312,.126,{sy:1.35,sz:1.05,seg:10});
  k.esf(.010,{...pele,k:.94},0,1.300,.137,{sx:1.35,sy:.68,sz:.68,seg:8});
  const blinkPatches=[];
  for(const sign of [-1,1]){
    k.esf(.026,pele,sign*.117,1.318,-.004,{sx:.56,sy:1.12,sz:.72,seg:8,pil:5});
    k.esf(.012,{...pele,k:.88},sign*.128,1.319,.003,{sx:.38,sy:1.12,sz:.66,seg:6,pil:4});
    blinkPatches.push(...eyePatch(k,pele,cab,{c:[0x2a1a10,0x274a66,0x35502c][look[1]%3],r:.15},sign*.046));
  }
  const mouthPatches=mouthPatch(k,pele,look);
  if(acc.ear)details.push(earrings(k,acc.ear,acc.earSide,acc.gold));
  const estilo = x.capacete ? 0 : (look[1] * 2 + look[2] + look[0] + v) % 12 % (x.frio || v === 7 && !ROUPA[papel] ? 1 : 12);
  const calota = (t, r = .142, o = {}) => k.esf(r, cab, 0, 1.334, -.008, { sx: .95, sy: 1.06, sz: 1, t1: t, rx: -.36, seg: 18, pil: 8, ruido: .025, ...o });
  if (estilo === 0) calota(.46); else if (estilo === 1) { calota(.47, .146); k.esf(.075, cab, .035, 1.455, .058, { sx: 1.35, sy: .5, sz: .9, ruido: .1 }); } else if (estilo === 2) { calota(.53, .145); k.esf(.055, cab, 0, 1.455, -.085, { ruido: .06 }); } else if (estilo === 3) { calota(.55, .148); k.loft([[1.18,.085,.035,0,-.10],[1.23,.118,.055,0,-.08],[1.32,.134,.085,0,-.055],[1.4,.11,.09,0,-.04]], cab, 0, 0, 0, 12); } else if (estilo === 4) k.esf(.165, cab, 0, 1.424, -.052, { sx: 1.02, sy: .91, sz: .92, seg: 16, ruido: .07 }); else if (estilo === 5) { calota(.47, .144); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.esf(.026 - i * .003, cab, s * .112, 1.32-i*.035,-.055, { seg: 7 }); } else if (estilo === 7) { calota(.5, .146); k.esf(.07, cab, 0, 1.5, -.05, { ruido: .05 }); k.toro(.045, .01, top, 0, 1.465, -.045, { rx: 1.3, s1: 5, s2: 12 }); } // coque alto
  else if (estilo === 8) { calota(.55, .15); k.loft([[1.213,.1,.05,0,-.075],[1.26,.145,.095,0,-.045], [1.34, .15, .11, 0, -.03]], cab, 0, 0, 0, 14); } // chanel
  else if (estilo === 9) { calota(.5, .145); k.tubo([[0, 1.4, -.13], [0, 1.37, -.19], [.01,1.25,-.2],[.02,1.18,-.20]], .034, cab, { n: 10, seg: 8 }); k.toro(.03, .01, top, 0, 1.385, -.165, { s1: 5, s2: 10 }); } // rabo de cavalo
  else if (estilo === 10) { calota(.5, .146); for (let i = 0; i < 16; i++) { const a = i / 16 * 5 + 2.2; k.tubo([[Math.cos(a) * .12, 1.38, Math.sin(a) * .12 - .01], [Math.cos(a) * .15, 1.27, Math.sin(a) * .14 - .01], [Math.cos(a) * .145, 1.21-(i%3)*.015, Math.sin(a) * .13 - .02]], .014, cab, { n: 5, seg: 5 }); } } // tranças
  else if (estilo === 11) { calota(.47, .1455); for (let i = 0; i < 9; i++) k.esf(.045, cab, Math.sin(i * 2.4) * .075, 1.455 + (i % 3) * .012, .03 - (i / 9) * .11 + Math.cos(i * 2.4) * .03, { ruido: .12, seg: 8 }); } // cacheado curto
  else calota(.4, .1375, { ruido: 0 });
  if(!x.capacete&&!x.frio&&!(acc.cap&&!ROUPA[papel])&&[0,1,2,11].includes(estilo)){
    for(let i=0;i<3;i++){const ux=-.052+i*.045;k.loft([[1.406,.008,.011,ux,.105],[1.426,.025,.019,ux+.004,.101],[1.447,.020,.022,ux+.012,.081],[1.456,.011,.012,ux+.019,.057]],cab,0,0,0,10);}
  }
  if (x.frio && !x.capacete) { const go = { c: [0x2f4a6a, 0x8a2f2a, 0xe0d8c4, 0x3f5f4a][(v + 1) % 4], r: 1, l: 'npcKnit' }; k.esf(.153, go, 0, 1.352, -.012, { sx: .96, sy: 1.02, t1:.47,rx:0,seg:16 }); k.loft([[1.36,.15,.156,0,-.012],[1.407,.151,.157,0,-.012]], { ...go, k: .8 }, 0, 0, 0, 16, { tampa: false }); k.esf(.036, { c: 0xf0ece2, r: 1, l: 'npcKnit' }, 0, 1.52, -.05, { ruido: .15, seg: 8 }); }
  else if (acc.cap&&!ROUPA[papel]) details.push(capDetails(k,top));
  if(look[0]%3===1&&[0,6,1,11].includes(estilo)){
    if(v%3===2)for(const sign of [-1,1]){const points=[];for(let i=0;i<4;i++){const x=sign*(.007+i*.009),y=1.272-i*.0014;points.push([x,y,faceSurface(x,y)+.0015]);}k.tubo(points,.005,cab,{n:5,seg:6});}
    else for(const sign of [-1,1])for(let i=0;i<5;i++){const x=sign*(.015+i*.011),y=1.224+i*.009;const z=faceSurface(x,y);if(Number.isFinite(z))k.esf(.011,cab,x,y,z-.002,{sx:1.2,sy:1.5,sz:.42,seg:7});}
  }
  if(acc.glasses)details.push(eyeFrames(k,acc.frame,acc.gold));
  if(acc.necklace){osso(O.tronco);details.push(necklace(k,acc.gold));osso(O.cabeca);}
  if (tipo === 'fone') { k.toro(.148, .0085, {...P.preto,l:'npcPlastic'}, 0, 1.335, -.005, { arco: Math.PI, s1: 6, s2: 16 }); for (const s of [-1, 1]) k.cil(.036, .036, .03, {...P.escuro,l:'npcLeather'}, s * .138, 1.31, -.005, 12, { rz: Math.PI / 2 }); k.tubo([[.142, 1.3, .01], [.125, 1.25, .1], [.05, 1.245, .135]], .005, P.preto); }
  if (x.capacete) { const m = { c: 0xf2f2ee, r: .3,l:'npcPlastic' }; k.esf(.16, m, 0, 1.372, -.005, { t1: .5, sy: .92, sz: 1.06, seg: 18 }); k.cil(.172, .175, .013, m, 0,1.398,.012,20); k.caixa(.03, .02, .3, m, 0, 1.5, -.005, { b: .008 }); k.quad(.05, .03, top, 0, 1.43, .162, { rx: -.35 }); }
  if (x.cartaz) { osso(O.antD); k.caixa(.02, .95, .02, P.madeira, -.187, .1, .03, { b: .003 }); k.caixa(.56, .36, .016, { c: 0xf4eeda, r: .9 }, -.187, -.14, .045, { b: .004 }); for (let i = 0; i < 3; i++) for (const [z, ry] of [[.055, 0], [.035, Math.PI]]) k.quad(.4 - i * .06, .04, { c: [0xb3342b, 0x2b3350, 0x2b3350][i], r: .9 }, -.187, .14 - i * .1, z, { ry }); }
  const g=k.geometria('op');applyJointWeights(g);
  g.morphAttributes.position=[morphDeltas(g.attributes.position.count,mouthPatches),morphDeltas(g.attributes.position.count,blinkPatches),morphDeltas(g.attributes.position.count,gripPatches)];
  g.morphAttributes.normal=[morphNormals(g.attributes.position.count,mouthPatches),morphNormals(g.attributes.position.count,blinkPatches),morphNormals(g.attributes.position.count,gripPatches)];
  g.morphTargetsRelative=true;g.userData.keep=1;g.userData.accessories=details;g.userData.glasses=k.geometria('vd');if(g.userData.glasses){g.userData.glasses.translate(0,-1.17,0);g.userData.glasses.userData.keep=1;}geos.set(ch,g);return g;
}

/** Cria uma pessoa. look = [pele, cabelo, estilo] */
export function pessoa(R, cor, look = [0, 0, 0], papel = '', x = {}) {
  const g = new THREE.Group(), geo = geometria(cor, look, papel, x), ossos = OSSOS.map(() => new THREE.Bone()); OSSOS.forEach(([p, a, b, c], i) => { const q = p < 0 ? [0, 0, 0] : OSSOS[p].slice(1); ossos[i].position.set(a - q[0], b - q[1], c - q[2]); if (p >= 0) ossos[p].add(ossos[i]); });
  const m = new THREE.SkinnedMesh(geo, R.op); m.add(ossos[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(ossos)); m.frustumCulled = false; m.receiveShadow = true; m.raycast = () => {}; m.scale.setScalar([1, .955, 1.035, .975, 1.055][(x.v || 0) % 5]); g.add(m);if(geo.userData.glasses){const lens=new THREE.Mesh(geo.userData.glasses,R.vd||R.op);lens.name='lentes';lens.renderOrder=3;lens.raycast=()=>{};ossos[2].add(lens);}
  const alvo = new THREE.Mesh(CAIXA_PICK, INVIS); alvo.position.y = .75; alvo.visible = false; g.add(alvo);
  const props={};
  if(x.workProps){
    const make=(name,bone,draw,pos)=>{const l=new Lote(),q=new THREE.Group();draw(l);l.malhas(R,q,0,2);q.position.set(...pos);bone.add(q);q.visible=false;props[name]=q;};
    make('book',ossos[4],l=>{l.caixa(.21,.008,.16,P.nogueira,0,-.006,0,{b:.002});l.caixa(.19,.012,.15,P.papel,0,.002,0,{b:.002});l.caixa(.008,.008,.145,P.grafite,0,.006,0,{b:0});},[-.078,-.219,.101]);
    make('notes',ossos[4],l=>{l.caixa(.14,.015,.20,P.carvalho,0,0,0,{b:.004});l.caixa(.12,.004,.17,P.papel,0,.016,0,{b:0});l.caixa(.055,.01,.025,P.aco,0,.022,-.073,{b:.002});},[0,-.19,.065]);
    make('cup',ossos[6],l=>{l.loft([[-.01,.026,.026],[.05,.032,.032],[.06,.032,.032]],{...P.ceramica,l:'ceramic'},0,0,0,12,{tampa:false});l.loft([[.06,.028,.028],[.05,.028,.028],[-.006,.022,.022]],{...P.ceramica,l:'ceramic',k:.8},0,0,0,12,{tampa:false});l.cil(.025,.025,.005,P.ceramica,0,-.01,0,12,{b:0});l.cil(.027,.027,.002,P.nogueira,0,.048,0,12,{b:0});l.tubo([[.030,.043,0],[.056,.043,0],[.092,.043,0],[.098,.025,0],[.095,.003,0],[.057,-.002,0],[.027,.003,0]],.004,{...P.ceramica,l:'ceramic'},{n:13,seg:6,tensao:0});},[-.065,-.262,.021]);
  }
  g.userData = { props,ossos, malha:m, j: new Float32Array(20), a: new Float32Array(20), fase: 0, h: look[0] * 1.7 + look[1] * .9 + look[2] * 2.3 }; g.userData.a[0] = g.userData.j[0] = .7; return g;
}
const CAIXA_PICK = new THREE.BoxGeometry(.6, 1.5, .6), INVIS = new THREE.MeshBasicMaterial(); CAIXA_PICK.userData.keep = 1;

// índices da pose: 0 altura do quadril, 1 rx quadril, 2 rx tronco, 3 ry tronco, 4 rx cabeça, 5 ry cabeça,
// 6 bE.x 7 bE.z 8 aE.x · 9 bD.x 10 bD.z 11 aD.x · 12 cE 13 jE 14 cD 15 jD · 16 rz quadril 17 rz cabeça 18 aE.y 19 aD.y
const poe = (a, ...v) => { for (let i = 0; i < 20; i++) a[i] = v[i] || 0; };
/** Anima a pose. estado: andar, acena, telefone, digita, reuniao, relaxa, bebe, observa, conserta, protesta, parado */
export function animar(g, estado, t, dt, v = {}) {
  if(!(dt>0))return;
  const u = g.userData, a = u.a, s = Math.sin, f = t + u.h * 3, H = v.quadril || .47, resp = s(f * 1.7) * .018, olha = s(f * .37) * s(f * .23 + 1) * .55;
  if (estado === 'andar') { // passada: apoio e balanço com quadril e ombros em oposição; a amplitude segue a velocidade
    const vel = v.vel || 1.3, m = Math.min(1, vel / 1.25); const A = Math.max(.14, .52 * m); u.fase += dt * vel * 2.28 / Math.sin(A); const p = u.fase, q = s(p), c = Math.cos(p), jo = x => .1 + Math.pow(Math.max(0, s(x + 1.95)), 1.4) * 1.05 * m;
    poe(a, .69 - .012 * m + Math.abs(c) * .024 * m, .02 + .05 * m, .03 + .03 * m, q * .15 * m, -.04, -q * .11 * m + olha * .25, q * .52 * m, .08, -.3 - Math.max(0, -q) * .45 * m, -q * .52 * m, -.08, -.3 - Math.max(0, q) * .45 * m, -q * A - .05 * m, jo(p), q * A - .05 * m, jo(p + Math.PI), c * .035 * m, -c * .02 * m);
  } else if (estado === 'digita') {
    const ds=v.desktopAction;
    const alonga=!ds&&s(f*.13)>.955,pensa=!ds&&!alonga&&s(f*.31)>.72,k=ds?Number(ds.action==='type'):pensa||alonga?0:1;
    if (alonga) poe(a, H, 0, -.2, 0, -.28, 0, -2.75, .34, -.5, -2.75, -.34, -.5, -1.35, 1.2, -1.35, 1.25, s(f * .9) * .04, 0, .5, -.5);
    else poe(a, H, 0, .07 + resp, olha * .15, .1, olha * .5, -.5 + s(f * 13) * .02 * k, -.1, -1.05 + s(f * 17) * .05 * k, pensa ? -1.15 : -.5 + s(f * 14 + 1) * .02, pensa ? .12 : .1, pensa ? -2 : -1.05 + s(f * 19 + 2) * .05, -1.5, 1.42, -1.5, 1.5, 0, pensa ? .07 : 0, .22, pensa ? .25 : -.22);
    if(ds&&ds.action!=='type'){
      const x=(ds.cursor[0]-128)/128,y=(ds.cursor[1]-80)/80,click=ds.action==='click'?Math.sin(ds.t*18)*.035:0;
      a[8]=-1.05;a[9]=-.38+y*.068;a[10]=-.20-x*.08;a[11]=-.94+click;a[19]=-.18+x*.14;
      a[5]=x*.10;a[4]=y*.06;
    }
  } else if(estado==='passageiro'||estado==='motorista'){
    const driver=estado==='motorista',turn=driver?Math.sin(f*.7)*.035:0;
    poe(a,.63,0,-.035,0,.035,driver?turn:olha*.20,
      driver?-1.23:-.34,.09,driver?-.45:-1.15,
      driver?-1.23:-.34,-.09,driver?-.45:-1.15,
      -1.55,3.02,-1.55,3.02,0,0,driver?.08:.25,driver?-.08:-.25);
  } else if(estado==='pedala'){
    const q=v.pedal||0, leg=phase=>{const dy=.69-(.33+.14*Math.cos(phase)+.065),dz=.08+.14*Math.sin(phase),l1=.31,l2=.30,dist=Math.min(l1+l2-.005,Math.hypot(dy,dz)),clamp=n=>Math.max(-1,Math.min(1,n));return [Math.atan2(-dz,dy)-Math.acos(clamp((l1*l1+dist*dist-l2*l2)/(2*l1*dist))),Math.PI-Math.acos(clamp((l1*l1+l2*l2-dist*dist)/(2*l1*l2)))];},left=leg(q),right=leg(q+Math.PI);
    poe(a,.70,0,.39,0,-.10,0,-.76,.1,-.42,-.76,-.1,-.42,left[0],left[1],right[0],right[1],0,0,.07,-.07);
  } else if(estado==='rema'){
    const q=s(v.stroke||0);poe(a,.28,.05,.15+q*.16,0,-.02,0,-.83-q*.36,.32,-.75,-.83-q*.36,-.32,-.75,-1.25,1.40,-1.25,1.40,0,0,.3,-.3);
  } else if(estado==='pesquisa'){
    const q=Math.sin(f*.72)*(v.reduce ? .35 : 1),exam=q>.22;
    poe(a,H,0,.10+resp,.09*q,.30+q*.06,.18*q,-.62,.12,exam?-1.35:-1.05,-.62+.18*q,-.12,-1.0+Math.sin(f*5)*.13,-1.48,1.42,-1.48,1.42,0,0,.16,-.2);
  }else if(estado==='leitura'){
    poe(a,H,-.05,-.03+resp,0,.25,Math.sin(f*.4)*.09,-.48,.12,-1.26,-.47,-.13,-1.24+Math.sin(f*1.15)*.08,-1.4,1.34,-1.4,1.34,0,0,.4,-.37);
  }else if(estado==='joga'){
    const q=Math.max(0,Math.sin(f*1.15))*(v.reduce ? .35 : 1);poe(a,H,0,.11+q*.10,.09*q,.18,.14*Math.sin(f*.8),-.46,.08,-1.0,-.57-q*.52,-.10,-.88+q*.35,-1.48,1.42,-1.48,1.42,0,0,.18,-.21);
  } else if (estado === 'acena') { const o = s(t * 9) * .32, st = v.sentado; poe(a, st ? H : .7, 0, -.02, 0, -.08, 0, st ? -.4 : .03, .1, st ? -1 : -.2, -2.55, -.42 + o * .4, -.45, st ? -1.45 : -.02, st ? 1.4 : .03, st ? -1.45 : .03, st ? 1.4 : .03, .03, .06, 0, -o); }
  else if (estado === 'inclina') poe(a, H + .02, .12, .46, 0, -.22, 0, -.5, .1, -.55, -.5, -.1, -.55, -1.42, 1.62, -1.42, 1.62); // leva o tronco à frente antes de levantar
  else if (estado === 'telefone') poe(a, .7, 0, .06 + resp, olha * .2, .3, s(f * .4) * .12, -.02, .1, -.25, -.62, .1, -1.72 + s(f * 3) * .02, -.02, .03, .06, .14, .035, 0, 0, -.5);
  else if (estado === 'reuniao') { const fala = s(f * .5) > .25, w = fala ? s(f * 3.1) : 0; poe(a, H, 0, .05 + resp, olha * .3, .02 + (fala ? s(f * 2.3) * .06 : .04), olha, -.45 - (fala ? .25 + w * .18 : 0), .12, -1.15 + w * .3, -.45, -.1, -1.2, -1.5, 1.45, -1.5, 1.38, 0, 0, .3, -.35); }
  else if (estado === 'relaxa') poe(a, H, -.12, -.12 + resp, 0, .12, olha * .8, -.3, .14, -.95, -.3, -.14, -.95, -1.42, 1.25, -1.42, 1.1, 0, .06, .4, -.4);
  else if (estado === 'bebe') { const b = Math.max(0, s(f * .6)); poe(a, H, 0, .04 + resp, .1, -.06 * b, olha * .7, -.35, .12, -1.2, -.75 - b * .45, .05, -1.1 - b * .75, -1.2, 1.25, -1.3, 1.35, 0, 0, .3, .3); }
  else if (estado === 'observa') poe(a, .7, .02, .1 + resp, olha * .2, .06, olha * .5, -.42, .05, -1.5, -.3 - Math.max(0, s(f * .8)) * .5, -.05, -1.6, -.02, .04, .03, .04, s(f * .5) * .02, .03, .7, -.5);
  else if (estado === 'conserta') poe(a, .66, .05, .22, s(f * 1.1) * .08, .05, s(f * 1.3) * .15, -1.35 + s(f * 7) * .14, .05, -.65, -1.2 + s(f * 6 + 1) * .2, -.05, -.8 + s(f * 9) * .2, -.22, .32, .1, .15);
  else if (estado === 'protesta') { const p = s(f * 4); poe(a, .69 + Math.abs(p) * .018, 0, -.04, s(f * 2) * .1, -.1, olha * .6, v.cartaz ? -.5 : -2.6 + p * .3, .2, v.cartaz ? -1.3 : -.35, v.cartaz ? -2.75 + p * .1 : -2.4 + s(f * 4 + 1) * .35, -.12, -.25, -.05, .08, .05, .08, p * .03); }
  else if (estado === 'conversa') {const fala=s(f*.82)>.05,w=fala?s(f*3.2):0;poe(a,.7,0,.04+resp,olha*.15,.02,olha*.35,-.25-(fala?.42+w*.22:0),.12,-.65+w*.35,-.22-(fala?.35:0),-.1,-.7-w*.2,-.02,.04,.04,.04,.02,0,.3,-.2);}
  else if (estado === 'compra') {const q=Math.max(0,s(f*2));poe(a,.7,0,.12,0,.12,0,-.15,.1,-.35,-.95-q*.3,-.05,-.8+q*.2,-.02,.05,0,.04,0,0,.1,-.2);}
  else if (estado === 'sorvete') {const q=Math.max(0,s(f*1.2));poe(a,.7,0,.02,0,.08*q,olha*.15,-.08,.05,-.25,-.65-.48*q,-.05,-.95-.65*q,-.02,.05,.03,.04,0,0,.035,-.33);}
  else if (estado === 'cruzado') poe(a, .7, -.01, .02 + resp, olha * .18, .03, olha * .8, -.62, -.1, -1.75, -.7, .1, -1.7, -.02, .03, .1, .12, .03 + s(f * .5) * .012, 0, 1.15, -1.1);
  else poe(a, .7, 0, resp, olha * .25, .02, olha, s(f * .9) * .03, .09, -.2, -s(f * .9) * .03, -.09, -.2, -.02, .03, .03, .03, s(f * .5) * .025);
  if (v.guarda) { a[9] = -1.1; a[10] = .06; a[11] = -1.5; a[19] = .1; } // segurando o guarda-chuva
  const j = u.j, k = 1 - Math.exp(-dt * (estado === 'andar' ? 18 : 6.5)), B = u.ossos; for (let i = 0; i < 20; i++) j[i] += (a[i] - j[i]) * k;
  if(u.malha.morphTargetInfluences){
    const talk=estado==='reuniao'?s(f*.5)>.25:estado==='conversa'?s(f*.82)>.05:estado==='telefone'?s(f*.62)>.05:estado==='compra'||estado==='protesta';
    const open=talk?Math.max(0,s(f*6.3))*(v.reduce?.18:.85):0;
    const blend=1-Math.exp(-dt*16);u.malha.morphTargetInfluences[0]+=(open-u.malha.morphTargetInfluences[0])*blend;
    const blink=v.reduce?0:blinkEnvelope(t*(.9+(u.h%5)*.07),u.h*1.37);
    u.malha.morphTargetInfluences[1]=blink;
    const grip=gripAmount(estado,f,v);
    u.malha.morphTargetInfluences[2]+=(grip-u.malha.morphTargetInfluences[2])*blend;
  }
  if(u.props){u.props.book&&(u.props.book.visible=estado==='leitura');u.props.notes&&(u.props.notes.visible=estado==='pesquisa');u.props.cup&&(u.props.cup.visible=estado==='bebe');}
  B[0].position.y = j[0]; B[0].rotation.set(j[1], 0, j[16]); B[1].rotation.set(j[2], j[3], 0); B[2].rotation.set(j[4], j[5], j[17]); B[3].rotation.set(j[6], 0, j[7]); B[4].rotation.set(j[8], 0, -j[18]); B[5].rotation.set(j[9], 0, j[10]); B[6].rotation.set(j[11], 0, -j[19]); B[7].rotation.x = j[12]; B[8].rotation.x = j[13]; B[9].rotation.x = j[14]; B[10].rotation.x = j[15];
  if(u.umbrella?.visible){g.updateMatrixWorld(true);const shoulder=B[5].getWorldPosition(new THREE.Vector3()),scale=B[5].getWorldScale(new THREE.Vector3()).x,forward=new THREE.Vector3(0,0,1).transformDirection(g.matrixWorld),right=new THREE.Vector3(-1,0,0).transformDirection(g.matrixWorld),target=shoulder.addScaledVector(forward,.29*scale).addScaledVector(right,.085*scale).add(new THREE.Vector3(0,-.15*scale,0));contactHand(g,-1,target,new THREE.Vector3(0,1,0));const p=B[6].localToWorld(new THREE.Vector3(0,-.205,.022)),grip=gripWorld(g,-1);u.umbrella.position.copy(g.worldToLocal(p));u.umbrella.updateMatrixWorld(true);if(u.umbrella.userData.content)u.umbrella.userData.content.position.copy(u.umbrella.worldToLocal(grip));}
  if(estado==='leitura'&&u.props?.book){const book=u.props.book;book.updateMatrixWorld(true);const target=book.localToWorld(new THREE.Vector3(-.088,0,-.08)),axis=new THREE.Vector3(1,0,0).transformDirection(book.matrixWorld);contactHand(g,-1,target,axis);}

}

/** Guarda-chuva preso à mão direita de quem anda na rua */
export function guardaChuva(R,cor){
  const k=new Lote(),g=new THREE.Group(),b={c:cor,r:.55,l:'roupa'};
  k.cil(.004,.004,.78,P.cromo,0,-.035,0,8);
  k.tubo([[0,.04,0],[0,-.05,0],[0,-.085,.026],[0,-.045,.05]],.004,P.borracha,{n:8,seg:6});
  k.loft([[.64,.49,.49],[.72,.43,.43],[.81,.27,.27],[.87,.1,.1],[.885,.012,.012]],b,0,0,0,12,{tampa:false});
  k.loft([[.638,.487,.487],[.718,.427,.427],[.808,.267,.267],[.883,.01,.01]].reverse(),{...b,k:.65},0,0,0,12,{tampa:false});
  for(let i=0;i<8;i++){const a=i*Math.PI/4;k.tubo([[0,.87,0],[Math.cos(a)*.25,.81,Math.sin(a)*.25],[Math.cos(a)*.48,.642,Math.sin(a)*.48]],.004,P.aco,{n:7,seg:4});}
  const content=new THREE.Group();k.malhas(R,content,0,2);g.add(content);g.userData.content=content;g.visible=false;return g;
}

// ---------- agentes digitais: pequeno robô flutuante, com visor, antenas e anel holográfico
const comp = {};
export function agente(R, cor) {
  const g = new THREE.Group(), c = new THREE.Color(cor);
  comp[cor] ||= (() => { const k = new Lote(), b = { c: 0xe9edf2, r: .22 }; k.esf(.17, b, 0, 0, 0, { sy: .9, seg: 28, pil: 20 }); k.esf(.135, { c: 0x07090d, r: .08 }, 0, .006, .052, { sx: .96, sy: .74, sz: .98, seg: 26, pil: 16 }); k.toro(.171, .009, { c: cor, r: .3, e: .7 }, 0, -.02, 0, { rx: Math.PI / 2, s2: 30 }); for (const s of [-1, 1]) { k.cil(.05, .05, .035, { c: cor, r: .35 }, s * .17, -.0175, 0, 14, { rz: Math.PI / 2 }); k.cil(.028, .028, .045, P.cromo, s * .175, -.0225, 0, 12, { rz: Math.PI / 2 }); } k.cil(.006, .008, .08, P.cromo, 0, .145, -.02, 6); k.esf(.016, { c: cor, e: 3 }, 0, .235, -.02, { seg: 8 }); k.loft([[-.2, .035, .035], [-.17, .07, .07], [-.14, .085, .085]], P.grafite, 0, 0, 0, 14); const q = k.geometria('op'); q.userData.keep = 1; return q; })();
  const corpo = new THREE.Mesh(comp[cor], R.op); corpo.raycast = () => {}; const lum = () => new THREE.MeshBasicMaterial({ color: c, transparent: true, toneMapped: false }), olhos = new THREE.Mesh(OLHOS, lum()); olhos.position.z = .1; corpo.add(olhos);
  const anel = new THREE.Mesh(ANEL, Object.assign(lum(), { opacity: .7 })), anel2 = new THREE.Mesh(ANEL, Object.assign(lum(), { opacity: .4 })); anel.rotation.x = Math.PI / 2; anel2.rotation.x = 1.1; anel2.scale.setScalar(.84);
  const feixe = new THREE.Mesh(CONE, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: c }, f: { value: .2 }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 c; uniform float f, t; varying vec2 u; void main(){ float l = .7 + .3 * sin(u.y * 60. - t * 9.); gl_FragColor = vec4(c, f * pow(clamp(u.y, 0., 1.), 1.6) * l); }' })); feixe.position.y = -.62;
  const alvo = new THREE.Mesh(CAIXA_AG, INVIS); alvo.visible = false; for (const m of [olhos, anel, anel2, feixe]) { m.raycast = () => {}; m.renderOrder = 4; } g.add(corpo, anel, anel2, feixe, alvo); g.userData = { corpo, olhos, anel, anel2, feixe, c }; return g;
}
const CAIXA_AG = new THREE.BoxGeometry(.6, .6, .6), ANEL = new THREE.TorusGeometry(.29, .007, 5, 48), CONE = new THREE.CylinderGeometry(.05, .3, .84, 24, 1, true), OLHOS = (() => { const k = new Lote(); for (const s of [-1, 1]) k.esf(.026, { c: 0xffffff }, s * .05, .012, .081, { sy: 1.5, sz: .5, seg: 10 }); return k.geometria('op'); })();
for (const g of [CAIXA_AG, ANEL, CONE, OLHOS]) g.userData.keep = 1;
export function animarAgente(g, i, estado, t, dt) {
  const u = g.userData, oc = estado === 'ocupado', er = estado === 'erro'; u.corpo.rotation.y += ((oc ? Math.sin(t * 1.3 + i) * .35 : Math.sin(t * .4 + i) * .9) - u.corpo.rotation.y) * Math.min(1, dt * 4); u.corpo.rotation.x = oc ? .22 + Math.sin(t * 3 + i) * .05 : er ? .45 : .06; u.corpo.rotation.z = Math.sin(t * .9 + i * 2) * .06;
  const pisca = Math.sin(t * .8 + i * 1.7) > .985 ? .1 : 1; u.olhos.scale.y += ((oc ? .72 : er ? .3 : 1) * pisca - u.olhos.scale.y) * Math.min(1, dt * 18); if (er) u.olhos.material.color.set(Math.sin(t * 10) > 0 ? 0xff4040 : 0x401010); else u.olhos.material.color.copy(u.c).lerp(BR, oc ? .45 : .15).multiplyScalar(oc ? 1.3 : .75);
  u.anel.rotation.z += dt * (oc ? 2.4 : .4); u.anel.rotation.y = Math.sin(t * (oc ? 1.7 : .5) + i) * .28; u.anel2.rotation.y += dt * (oc ? 2 : .35); u.anel.material.opacity = oc ? .85 : .3; u.anel2.material.opacity = oc ? .5 : .12; u.feixe.material.uniforms.f.value = oc ? .42 : .1; u.feixe.material.uniforms.t.value = t;
}
const BR = new THREE.Color(0xffffff);
