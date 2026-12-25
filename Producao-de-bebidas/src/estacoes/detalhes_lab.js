// Detalhes dos equipamentos de laboratório. As medidas são as do modelo em escala 1 (metros, frente em +z);
// cada conjunto vira poucas malhas e acompanha o tema (realista, ilustrado, lousa).
import * as THREE from '../../vendor/three.module.js';
import { fundirPorMaterial } from '../render/refino.js';
import {
  torno, manometro, parafusosCirculo, parafusosFace, flangeAnel, visorTanque, grade, emergencia, torreSinal, placaInox, aviso, mangueira, linha, dobradica, fecho, alca,
  filtroRespiro, sonda, bloco, solido,
} from './pecas_industriais.js';

const H = Math.PI / 2;

/** Teclas separadas de um teclado de computador, apoiadas em y = 0. */
function teclado(P, x, y, z, pai, e = 1) {
  const tecla = (w, px, pz) => P(bloco(w * e, .0055 * e, .0165 * e, 'grafite'), x + px * e, y + .003 * e, z + pz * e, 0, 0, 0, pai);
  for (let l = 0; l < 4; l++) for (let c = 0; c < 14; c++) tecla(.0175, -.147 + c * .0208 + (l % 2) * .004, -.034 + l * .0195);
  tecla(.022, -.145, .044); tecla(.022, -.12, .044); tecla(.112, -.045, .044); tecla(.022, .03, .044); for (const c of [.062, .083, .104]) tecla(.0175, c, .044);
}
const pesPar = (P, x, z, r = .015) => { for (const a of [-1, 1]) for (const b of [-1, 1]) P(solido(torno([[0, 0], [1, 0], [1.05, .12], [.8, .4], [0, .4]], r, 20), 'borracha'), a * x, 0, b * z); };

const DETALHES = {
  mufla({ P }, { porta }) {
    pesPar(P, .145, .145, .02);
    for (const s of [-1, 1]) { P(grade(.22, .1, 6), s * .1815, .2, -.02, 0, s * H); P(alca(.13, .024, .0055), s * .1805, .325, -.02, 0, s * H); P(bloco(.011, .284, .011, 'fosco'), s * .1765, .249, .1765); }
    for (const y of [.15, .3]) P(dobradica(.044, .0058), -.158, y, .196);
    P(solido(torno([[1.4, 0], [1.4, .1], [.2, .7], [0, .72]], .02, 26), 'polido'), 0, .45, -.06); P(solido(torno([[1, 0], [1.6, 0], [1.6, .2], [1.05, .34]], .0205, 26), 'polido'), 0, .39, -.06);
    P(sonda(.03, .0055, 'latao'), .09, .392, -.07); P(mangueira([[.09, .418, -.07], [.1, .45, -.09], [.13, .42, -.16], [.13, .3, -.19]], .003, 'preto', false));
    P(aviso('quente', .046), .15, .075, .0188, 0, 0, 0, porta); P(placaInox('1200 °C', 'FORNO MUFLA', .12, .036), .145, -.08, .0195, 0, 0, 0, porta); P(fecho(.034), .182, .225, .165, 0, H, 0);
    P(solido(torno([[0, 0], [1.2, 0], [1.2, .16], [.9, .24], [.84, .9], [0, .94]], .0125, 26), 'preto'), .155, .058, .1805, H); P(parafusosFace([[-.165, .372, .1805], [.165, .372, .1805], [-.165, .09, .181], [.168, .092, .181]], .0045));
    // Tenaz de cadinho apoiada no teto
    P(linha([[-.13, .394, .11], [.05, .394, .07], [.09, .4, .09]], .0032)); P(linha([[-.13, .394, .085], [.05, .397, .1], [.09, .4, .075]], .0032)); P(solido(torno([[0, 0], [1, 0], [1, .5], [0, .5]], .006, 14), 'latao'), -.01, .397, .087);
  },
  estufa({ P }, { porta }) {
    pesPar(P, .175, .145, .016);
    for (const s of [-1, 1]) { P(grade(.2, .1, 6), s * .2115, .2, -.03, 0, s * H); P(alca(.13, .024, .0055), s * .2105, .35, -.03, 0, s * H); }
    for (const y of [.15, .36]) P(dobradica(.05, .006), -.206, y, .206);
    P(sonda(.04, .0055, 'vermelho'), .09, .462, -.02); P(solido(torno([[1, 0], [1.7, 0], [1.7, .16], [1.05, .3]], .026, 26), 'polido'), 0, .46, 0); P(solido(torno([[1.15, 0], [1.2, .1], [.2, .62], [0, .64]], .024, 26), 'polido'), 0, .508, 0);
    P(placaInox('SECAGEM', '50 A 250 °C', .13, .034), .2, .1515, .0135, 0, 0, 0, porta); P(aviso('quente', .036), .2, -.152, .0135, 0, 0, 0, porta); P(parafusosFace([[.02, .155, .0125], [.38, .155, .0125], [.02, -.155, .0125], [.38, -.155, .0125]], .0042), 0, 0, 0, 0, 0, 0, porta);
    P(solido(torno([[0, 0], [1.2, 0], [1.2, .16], [.9, .24], [.84, .9], [0, .94]], .012, 26), 'preto'), .172, .045, .1815, H);
  },
  capela({ P }, { esq, dir }) {
    const W = 1.48, T = 2.32, Z = .43, b = .92;
    P(manometro(.028, { sub: 'Pa', haste: .003, valor: .45 }), -W / 2 + .04, b + .72, Z + .005); P(emergencia(.0165), -W / 2 + .04, b + .6, Z + .001);
    for (const s of [-1, 1]) { for (const y of [.24, .72]) P(dobradica(.075, .0085), s * (W / 2 - .014), y, Z + .004); P(grade(.5, .14, 5), s * (W / 2 + .001), T - .14, 0, 0, s * H); P(parafusosFace([[s * (W / 2 - .04), b + .1, Z + .001], [s * (W / 2 - .04), b + 1.06, Z + .001]], .009)); }
    P(aviso('atencao', .085), .36, .16, .0125, 0, 0, 0, esq); P(placaInox('ÁCIDOS', 'ARMÁRIO VENTILADO', .22, .06), .34, .29, .0125, 0, 0, 0, esq); P(placaInox('SOLVENTES', 'ARMÁRIO VENTILADO', .22, .06), -.34, .29, .0125, 0, 0, 0, dir);
    // Gaiola de hastes para montagens, no fundo da câmara
    for (const x of [-.42, 0, .42]) P(solido(new THREE.CylinderGeometry(.0062, .0062, .82, 14), 'polido'), x, b + .47, -.23);
    for (const y of [.36, .66]) { P(solido(new THREE.CylinderGeometry(.0062, .0062, 1.18, 14), 'polido'), 0, b + y, -.217, 0, 0, H); for (const x of [-.42, 0, .42]) { P(bloco(.028, .026, .032, 'fosco'), x, b + y, -.223); P(solido(torno([[0, 0], [.5, 0], [.5, 1.4], [1, 1.5], [1, 2], [0, 2]], .007, 14), 'preto'), x, b + y, -.206, H); } }
    for (const x of [-.42, 0, .42]) P(solido(torno([[0, 0], [2.6, 0], [2.6, .6], [1.2, 1.2], [1.1, 2.6], [0, 2.6]], .0068, 20), 'polido'), x, b + .031, -.23);
    // Bicos de gás, vácuo e ar com volantes coloridos
    ['amarelo', 'azul', 'verde'].forEach((cor, i) => { const x = -.58 + i * .09; P(solido(torno([[0, 0], [2, 0], [2, .4], [1, .7], [1, 3], [0, 3]], .011, 20), 'polido'), x, b + .3, -.292, H); P(linha([[x, b + .3, -.262], [x, b + .3, -.236], [x, b + .272, -.236]], .0055)); P(solido(torno([[0, 0], [1, 0], [1.1, .3], [1.1, .8], [.8, 1], [0, 1]], .0145, 10), cor), x, b + .312, -.262); });
    P(flangeAnel(.15, .032, .014, 14, .0065), 0, T + .01, -.1); for (const y of [.15, .3]) P(solido(torno([[1, -.06], [1.05, -.05], [1.05, .05], [1, .06]], .146, 44), 'fosco'), 0, T + y, -.1);
    P(alca(.3, .03, .007), 0, T - .262, Z + .001);
  },
  bomba({ P }, { corpo }) {
    P(visorTanque(.0135, { n: 6 }), .095, .083, .0585, 0, 0, 0, corpo); P(filtroRespiro(.0135, .075), .082, .176, -.032, 0, 0, 0, corpo); P(solido(torno([[0, 0], [1, 0], [1, .5], [.7, .9], [0, .9]], .011, 18), 'vermelho'), .112, .177, .03, 0, 0, 0, corpo);
    P(parafusosFace([[-.04, .155, 0], [.04, .155, 0], [-.04, .075, 0], [.04, .075, 0]], .0052), .1475, 0, 0, 0, H, 0, corpo);
    P(solido(torno([[.2, 0], [1, 0], [1.03, .1], [1.03, .5], [.95, .62], [.2, .62]], .069, 34), 'preto'), -.108, .105, 0, 0, 0, H, corpo); for (const r of [.02, .034, .048]) P(solido(new THREE.TorusGeometry(r, .0016, 6, 30), 'fosco'), -.1522, .105, 0, 0, H, 0, corpo);
    P(mangueira([[.172, .16, 0], [.205, .162, .004], [.225, .12, .02], [.222, .045, .05], [.17, .012, .1]], .0068, 'borracha', false)); P(mangueira([[-.06, .07, -.07], [-.09, .04, -.1], [-.16, .008, -.13], [-.2, .008, -.1]], .0038, 'preto', false));
    P(placaInox('VP-6', '6 m³/h', .062, .024), .03, .0245, .0915); P(aviso('raio', .02), -.072, .09, .0885, 0, 0, 0, corpo); P(parafusosCirculo(1, 0, .006), -.12, .035, .07); P(parafusosCirculo(1, 0, .006), .12, .035, .07);
  },
  centrifuga({ P }, { corpo, tampa }) {
    for (const s of [-1, 1]) { P(grade(.17, .05, 4), s * .1758, .112, -.01, 0, s * H, 0, corpo); P(solido(torno([[0, 0], [1, 0], [1, .34], [.7, .5], [0, .5]], .012, 18), 'fosco'), s * .13, .164, -.176, H, 0, 0, corpo); }
    P(aviso('atencao', .036), .125, .0288, .285, -H, 0, 0, tampa); P(placaInox('CF-6000', '6 × 15 mL', .092, .026), -.095, .0286, .292, -H, 0, 0, tampa); P(parafusosCirculo(8, .0755, .0032), 0, .0258, .15, 0, 0, 0, tampa);
    P(mangueira([[.1, .06, -.17], [.12, .035, -.2], [.18, .006, -.21], [.22, .006, -.15]], .0036, 'preto', false)); P(solido(torno([[1, -.1], [1.012, 0], [1, .1], [.98, 0]], .1, 40), 'polido'), 0, .1665, -.02, 0, 0, 0, corpo);
  },
  gcms({ P }, { forno, teclado: base, torrePc }) {
    P(grade(.2, .11, 6), -.1, .4358, -.155, -H); P(grade(.17, .26, 11), -.53, .4358, -.03, -H); P(grade(.3, .2, 9), -.7278, .19, 0, 0, -H); P(grade(.3, .2, 9), .0998, .2, .04, 0, H);
    P(parafusosCirculo(10, .0795, .0042), -.53, .295, .248, H); P(alca(.1, .02, .0045), -.53, .4, .2305); P(aviso('quente', .036), .3, -.13, .0225, 0, 0, 0, forno); for (const y of [.31, .15]) P(dobradica(.04, .005), -.403, y, .246);
    P(parafusosFace([[-.735 + .02, .42, .2305], [-.735 + .02, .05, .2305], [-.425, .42, .2305], [.092, .42, .2305], [.092, .05, .2305]], .0042));
    teclado(P, 0, .0095, 0, base); P(grade(.074, .15, 9, 'grafite'), 0, .11, .1812, 0, 0, 0, torrePc); for (const x of [-.026, -.008]) P(bloco(.012, .0055, .003, 'azul'), x, .225, .1812, 0, 0, 0, torrePc); P(solido(torno([[0, 0], [1, 0], [1, .3], [.8, .4], [0, .4]], .0075, 20), 'polido'), .03, .225, .18, H, 0, 0, torrePc);
    P(mangueira([[-.45, .1, -.232], [-.4, .04, -.28], [0, .012, -.3], [.2, .02, -.26], [.245, .08, -.192]], .0042, 'preto', false)); P(mangueira([[.27, .1, -.192], [.34, .02, -.24], [.5, .012, -.17], [.56, .04, -.08]], .0036, 'preto', false));
    P(torreSinal(.12, .009), .075, .4352, -.18);
  },
  edx({ P }, { cupula, monitor }) {
    for (const s of [-1, 1]) { P(grade(1.1, .55, 8), s * 1.212, .95, -.25, 0, s * H); P(bloco(.022, 1.36, .012, 'polido'), s * 1.05, .82, .722); P(bloco(.17, .1, .014, 'grafite'), s * 1.05, .2, .721); for (const z of [-.9, .5]) P(solido(torno([[0, 0], [1, 0], [1.05, .15], [.8, .4], [0, .4]], .085, 22), 'borracha'), s * 1.02, 0, z); }
    P(grade(1.7, .2, 3), 0, 1.606, -.96, -H); P(torreSinal(.46, .045), 1.05, 1.6, -.35);
    P(aviso('radiacao', .24), -.02, .28, .7095, 0, 0, 0, cupula); P(solido(torno([[1, -.02], [1.012, -.014], [1.012, .014], [1, .02]], .686, 56), 'polido'), 0, .93, 0, 0, 0, 0, cupula); P(solido(torno([[1, -.02], [1.012, -.014], [1.012, .014], [1, .02]], .7, 56), 'polido'), 0, .38, 0, 0, 0, 0, cupula);
    P(alca(.34, .07, .018), .0, .8, .69, 0, 0, 0, cupula);
    P(bloco(1.14, .035, .4, 'preto'), -.05, .02, .75, 0, 0, 0, monitor); teclado(P, -.02, .038, .74, monitor, 3.1);
  },
  balanca({ P }) {
    P(placaInox('0,1 mg', 'MÁX. 220 g', .08, .024), .1475, .041, -.03, 0, H); for (const s of [-1, 1]) P(grade(.11, .018, 3), s * .1475, .041, -.12, 0, s * H);
    for (const x of [-.09, -.05]) P(solido(torno([[0, 0], [1, 0], [1, 1], [.6, 1.4], [.5, 1.8], [0, 1.8]], .008, 16), 'preto'), x, .038, -.174, -H);
    P(mangueira([[-.09, .038, -.19], [-.1, .02, -.22], [-.16, .004, -.24], [-.2, .004, -.19]], .003, 'preto', false));
  },
};

/** Acrescenta os detalhes do equipamento `id` ao grupo `g`. `partes` traz os grupos móveis que recebem peças. */
export function detalharLab(id, g, escala = 1, partes = {}) {
  const f = DETALHES[id], destinos = new Map();
  if (!f) return g;
  const destino = (pai) => {
    if (!destinos.has(pai)) { const d = new THREE.Group(); d.name = 'Detalhes de acabamento'; d.scale.setScalar(escala); pai.add(d); destinos.set(pai, d); }
    return destinos.get(pai);
  };
  f({ P(o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, pai = g) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); destino(pai).add(o); return o; } }, partes);
  // Os cliques atravessam os detalhes e chegam à porta ou ao botão de trás.
  for (const d of destinos.values()) { fundirPorMaterial(d); d.traverse((o) => { o.userData.ignorarRaio = true; }); }
  return g;
}
