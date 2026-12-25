// Gestos dos personagens em fases (antecipar, agir, recolher), com mãos, tronco, cabeça e pernas coordenados.
// Convenções: o corpo olha para -z. ombro + = braço à frente; fora + = para a direita do corpo; torc + = antebraço direito para dentro;
// inclina - = tronco à frente; cx + = queixo para cima; agacha de 0 a 1 dobra os joelhos.
// rolo = giro do antebraço, igual para as duas mãos: 0 palma para cima (ou para a frente, com o braço caído), 1,4 palma para dentro, 2,8 palma para baixo.
import * as THREE from '../../vendor/three.module.js';

const suave = (v, a, b) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Sobe entre a e b, sustenta, e desce entre c e d. */
const arco = (p, a, b, c, d) => suave(p, a, b) * (1 - suave(p, c, d));
const mix = (a, b, k) => a + (b - a) * k;
const { sin, cos, max, abs, PI } = Math;

const novo = () => ({ ombro: 0, fora: 0, dobra: 0, torc: 0, punho: 0, rolo: 0, fechar: 0 });
/** Mão relaxada: palma quase virada para a coxa. */
export const ROLO_SOLTO = 1.15;
const saida = { d: novo(), e: novo(), usaD: false, usaE: false, inclina: 0, pende: 0, giro: 0, agacha: 0, cx: 0, cy: 0, cz: 0, peso: 0 };
function braco(m, ombro, fora, dobra, torc = 0, punho = 0, fechar = .3, rolo = 0) { m.ombro = ombro; m.fora = fora; m.dobra = dobra; m.torc = torc; m.punho = punho; m.fechar = fechar; m.rolo = rolo; }
/** Interpola do repouso até a pose indicada. */
function levar(m, k, ombro, fora, dobra, torc = 0, punho = 0, fechar = .3, rolo = 1.35, repousoFora = .08) {
  braco(m, mix(.08, ombro, k), mix(repousoFora, fora, k), mix(.22, dobra, k), torc * k, punho * k, mix(.16, fechar, k), mix(ROLO_SOLTO, rolo, k));
}
const direita = (o, ...a) => { o.usaD = true; levar(o.d, ...a); };
const esquerda = (o, k, ombro, fora, dobra, torc = 0, punho = 0, fechar = .3, rolo = 1.35) => { o.usaE = true; levar(o.e, k, ombro, fora, dobra, torc, punho, fechar, rolo, -.08); };
/** Segura uma caixa com as duas mãos à altura `h` (0 = cintura baixa, 1 = peito). */
function caixa(o, k, h) { direita(o, k, .42 + h * .5, -.16, 1.18 - h * .28, .20, .1, .5, 1.5); esquerda(o, k, .42 + h * .5, .16, 1.18 - h * .28, -.20, .1, .5, 1.5); }

const G = {
  // ---------------- campo ----------------
  plantar(o, p, t) {
    const k = arco(p, 0, .14, .88, 1), cava = sin(p * PI * 7), forca = max(0, cava);
    o.agacha = 1 * k; o.inclina = -.46 * k - forca * .06; o.giro = -.10 * k; o.cx = -.34 * k; o.cy = -.10 * k;
    direita(o, k, .74 + cava * .14, -.06, .24 - cava * .16, .10, -.25 + forca * .45, .85, 1.5); esquerda(o, k, .70, .02, .40 + .06 * sin(t * 2.1), -.28, .3, .22, 2.5);
  },
  colher(o, p, t) {
    const corta = arco(p, .02, .18, .46, .58), guarda = arco(p, .52, .68, .82, .96), tique = max(0, sin(p * PI * 14)) * corta;
    o.inclina = -.05 * corta - .15 * guarda; o.giro = .06 * corta - .34 * guarda; o.agacha = .22 * guarda; o.cx = .06 * corta - .36 * guarda; o.cy = -.10 * corta - .42 * guarda; o.peso = guarda - corta * .4;
    direita(o, max(corta, guarda), mix(1.36, .52, guarda) + tique * .05, mix(-.05, .20, guarda), mix(.52, .62, guarda), .12, tique * .22, mix(.55 + tique * .35, .8, guarda), 1.7);
    esquerda(o, corta + guarda * .5, mix(1.24, .5, guarda), .02, .66, -.18, -.2, .46, .5);
  },
  erguerCaixa(o, p) { const baixa = arco(p, 0, .24, .34, .66), sobe = suave(p, .34, .74), k = arco(p, .1, .26, .94, 1.02); o.agacha = .9 * baixa; o.inclina = -.34 * baixa + .05 * sobe * (1 - suave(p, .85, 1)); o.cx = -.3 * baixa; caixa(o, k, mix(-.5, .55, sobe)); },
  guardarCaixa(o, p) { const k = 1 - suave(p, .82, 1), baixa = suave(p, .28, .72) * k; o.agacha = .72 * baixa; o.inclina = -.30 * baixa; o.giro = -.22 * suave(p, .1, .45) * k; o.cx = -.28 * baixa; caixa(o, k, mix(.55, -.35, baixa)); },
  limparTesta(o, p) { const k = arco(p, .08, .34, .72, .96), passa = suave(p, .36, .7); direita(o, k, 1.42, -.05, 2.04, .42 - passa * .55, .1, .25, mix(.5, .1, passa)); o.cx = .10 * k - .05; o.cz = .10 * k; o.inclina = .03 * k; o.peso = .5 * k; },

  // ---------------- laboratório ----------------
  pipetar(o, p, t) {
    const aspira = arco(p, .02, .16, .34, .46), solta = arco(p, .44, .58, .84, .97), k = max(aspira, solta), gota = solta * max(0, sin(p * PI * 26)) * .06;
    o.inclina = -.10 * k; o.giro = -.16 * aspira + .16 * solta; o.cx = -.26 * k; o.cy = -.16 * aspira + .16 * solta;
    direita(o, k, .92 + .10 * solta - gota, mix(.12, -.20, solta), 1.02 - gota, .34, -.55, .62); esquerda(o, k, .74, .08, 1.12, -.42, .05, .55);
  },
  examinar(o, p, t) {
    const k = arco(p, .02, .24, .84, 1), gira = sin(t * 1.7);
    direita(o, k, 1.12, -.06, 1.62, .16, -.1, .58, 1.3 + gira * .42); esquerda(o, k, .46, .05, 1.42, -.72, 0, .24, .6);
    o.cx = .10 * k; o.cz = -.12 * k + gira * .03; o.inclina = -.03 * k; o.peso = .6 * k; o.cy = -.10 * k;
  },
  conferir(o, p, t) {
    // Prancheta no braço esquerdo, a mão direita marca os itens
    const k = arco(p, 0, .16, .9, 1), linha = (p * 3.2) % 1, marca = max(0, sin(p * PI * 18));
    esquerda(o, k, .50, .06, 1.52, -.55, .1, .4, .35); direita(o, k, .74 - linha * .10, -.18, 1.30 + marca * .05, .50, -.2 - marca * .12, .6, 1.9);
    o.cx = -.34 * k; o.cy = -.12 * k + sin(p * PI * 6.4) * .05; o.inclina = -.04 * k; o.peso = -.5 * k;
  },

  // ---------------- máquinas ----------------
  ajustarPainel(o, p, t) {
    const k = arco(p, 0, .2, .84, 1), toque = max(0, sin(p * PI * 9)) ** 2, lado = sin(p * PI * 4.5) * .14;
    direita(o, k, 1.12 + toque * .10, -.10 + lado, .56 - toque * .24, .12, -.15, .12 + .2 * (1 - toque), 2.6); esquerda(o, k * .7, .30, -.12, .95, -.4, 0, .3, 2); o.inclina = -.09 * k; o.cx = -.08 * k; o.cy = lado * .8; o.peso = .4 * k;
  },
  operar(o, p, t) {
    // Alavanca com as duas mãos: puxa com o peso do corpo
    const k = arco(p, 0, .14, .9, 1), puxa = (1 - cos(p * PI * 4)) / 2; o.inclina = mix(-.14, .08, puxa) * k; o.agacha = .20 * k * puxa; o.cx = -.12 * k; o.giro = .12 * (puxa - .5) * k;
    direita(o, k, mix(1.08, .62, puxa), -.06, mix(.32, 1.22, puxa), .22, 0, .86, 2.5); esquerda(o, k, mix(1.02, .58, puxa), .08, mix(.38, 1.26, puxa), -.24, 0, .86, 2.5);
  },
  checarPainel(o, p, t) {
    const k = arco(p, 0, .2, .85, 1), segue = p * 2 - 1; direita(o, k, 1.16, -.16 + segue * .20, .42, .08, .05, .55 - .4 * k, 2.4); esquerda(o, k, .22, -.20, 1.30, -.95, 0, .3, 1.6);
    o.inclina = -.13 * k; o.cy = segue * .16 * k; o.cx = -.05 * k; o.cz = .06 * k;
  },
  regularValvula(o, p, t) {
    const k = arco(p, 0, .16, .88, 1), g = (p * 3) % 1, volta = suave(g, 0, .62) * (1 - suave(g, .7, 1));
    direita(o, k, .98, -.05, .74, .1 + volta * .25, -.1, .82 * (g < .68 ? 1 : .35), mix(1.2, 2.7, volta)); esquerda(o, k, .88, .06, .84, -.24, 0, .7, 2);
    o.inclina = -.11 * k; o.pende = (volta - .5) * .07 * k; o.cx = -.18 * k; o.giro = (volta - .5) * .14 * k;
  },
  desengacar(o, p, t) { G.operar(o, p, t); },

  // ---------------- envase ----------------
  alinharFrasco(o, p, t) { const k = arco(p, .02, .2, .84, 1), fino = sin(p * PI * 8) * .06 * k; direita(o, k, .90, -.30 + fino, .86, .30, -.2, .6); esquerda(o, k, .90, .30 + fino, .86, -.30, -.2, .6); o.inclina = -.15 * k; o.cx = -.28 * k; o.cz = .08 * k; o.agacha = .12 * k; },
  envasar(o, p, t) {
    const pega = arco(p, 0, .16, .24, .38), poe = arco(p, .26, .42, .52, .64), tampa = arco(p, .58, .7, .88, .99), k = max(pega, poe, tampa), torce = sin(p * PI * 16) * tampa;
    direita(o, k, .84 + .10 * poe + .3 * tampa, .26 * pega - .22 * poe - .30 * tampa, .66 + .18 * tampa, .15 + .2 * tampa, -.2, .74, 1.4 + torce * .5); esquerda(o, max(poe, tampa), .80, .30, .90, -.34, -.1, .72);
    o.giro = -.26 * pega + .06 * poe; o.cy = -.34 * pega + .04 * poe; o.cx = -.28 * k; o.inclina = -.10 * k; o.peso = pega * .7 - poe * .4;
  },
  lerRotulo(o, p, t) { const k = arco(p, .02, .22, .86, 1), r = sin(t * 1.3) * .22; direita(o, k, .86, -.10, 1.62, .34, .05, .62, 1.1 + r); esquerda(o, k * .9, .72, .10, 1.46, -.42, .1, .34, .5); o.cx = -.20 * k; o.cy = -.10 * k; o.cz = .07 * k; o.inclina = -.03 * k; o.peso = .5 * k; },
  lavar(o, p, t) { const k = arco(p, 0, .1, .92, 1), a = p * PI * 13; direita(o, k, .86 + sin(a) * .14, -.18 + cos(a) * .10, .76 - sin(a) * .16, .28, -.2, .7, 1.9); esquerda(o, k, .80, .14, .86, -.30, -.1, .6, 1.3 + sin(a * .5) * .2); o.inclina = -.18 * k; o.cx = -.34 * k; o.pende = sin(a) * .012 * k; o.giro = sin(a) * .035 * k; },
  enxaguar(o, p, t) { const k = arco(p, 0, .12, .9, 1), v = sin(p * PI * 5); direita(o, k, .84, -.12, .70 + v * .06, .2, 0, .66, 1.4 + v * .8); esquerda(o, k, .84, .12, .70 - v * .06, -.2, 0, .66, 1.4 - v * .5); o.inclina = -.16 * k; o.cx = -.32 * k; },
  adega(o, p, t) { G.regularValvula(o, p, t); },
  carregarUvas(o, p, t) { const k = arco(p, 0, .12, .92, 1); caixa(o, k, .28 + .05 * sin(t * 4.2)); o.inclina = .05 * k; o.pende = sin(t * 2.1) * .02 * k; o.cx = -.05 * k; },
  carregar(o, p, t) { caixa(o, 1, .32 + .03 * sin(t * 5)); o.inclina = .045; },

  // ---------------- loja e convivência ----------------
  atender(o, p, t) { const k = arco(p, .02, .22, .84, 1), v = suave(p, .3, .6); direita(o, k, .78, mix(.05, .30, v), .86, mix(.2, -.12, v), .35, .12, mix(.8, .2, v)); esquerda(o, k * .9, .52, .02, 1.22, -.42, 0, .45, .5); o.inclina = -.07 * k; o.cx = -.05 * k + max(0, sin(p * PI * 6)) * -.06; o.cz = .07 * k; },
  mostrar(o, p, t) { const k = arco(p, .02, .26, .8, 1); direita(o, k, .98, .44, .40, -.25, .3, .06, .05); esquerda(o, k * .6, .24, -.06, .9, -.5, 0, .25, 1); o.giro = -.20 * k; o.cy = -.36 * k; o.pende = -.03 * k; o.peso = .7 * k; },
  agradecer(o, p, t) { const k = arco(p, .04, .3, .66, .96); direita(o, k, .40, -.24, 1.86, .62, .2, .14, .4); o.inclina = -.20 * k; o.cx = -.22 * k; esquerda(o, k * .5, .1, -.1, .3, 0, 0, .2); },
  pegar(o, p, t) { const estica = arco(p, .04, .4, .52, .78), traz = arco(p, .56, .8, .94, 1.02), k = max(estica, traz); direita(o, k, mix(1.44, .72, traz), -.04, mix(.16, 1.22, traz), .2 * traz, -.1, mix(.1, .82, suave(p, .38, .5)), 1.45); o.inclina = -.14 * estica; o.giro = .20 * estica; o.cx = .04 * estica - .24 * traz; o.peso = .8 * estica; esquerda(o, estica * .5, -.12, -.16, .25, 0, 0, .2); },
  pagar(o, p, t) { const k = arco(p, .05, .34, .7, .96); direita(o, k, 1.10, -.06, .46, .1, .1, .56, 1.7); o.inclina = -.10 * k; o.giro = .14 * k; o.cx = -.14 * k; },
  abrir(o, p, t) { const k = arco(p, 0, .16, .88, 1), g = (p * 3.5) % 1, v = suave(g, 0, .6) * (1 - suave(g, .7, 1)); direita(o, k, .74, -.12, 1.02, .34, 0, .78); esquerda(o, k, .96, .16, 1.0, -.38, -.3, .8, mix(1.2, 2.5, v)); o.inclina = -.07 * k; o.cx = -.26 * k; o.pende = (v - .5) * .04 * k; },
  servir(o, p, t) { const k = arco(p, 0, .18, .88, 1), verte = arco(p, .22, .42, .68, .84); esquerda(o, k, 1.06 + .10 * verte, .10, .84, -.24, 0, .74, 1.4 + .5 * verte); direita(o, k, .80, -.10, .96, .30, .05, .5, 1.35); o.cx = -.24 * k; o.cz = .08 * k; o.inclina = -.07 * k; },
  limpar(o, p, t) { const a = p * PI * 4; direita(o, 1, 1.02 + cos(a) * .15, -.10 + sin(a) * .32, .46 - cos(a) * .16, .12, -.35, .3, 2.7); esquerda(o, 1, .52, -.02, .70, -.35, .2, .2, 2.5); o.inclina = -.22 + cos(a) * .03; o.giro = -sin(a) * .13; o.pende = -sin(a) * .03; o.cx = -.26; o.cy = -sin(a) * .16; o.peso = sin(a) * .6; },
  varrer(o, p, t) { const a = p * PI * 2, v = sin(a); direita(o, 1, .70 + v * .10, .02 + v * .22, .80, .3, -.1, .8); esquerda(o, 1, 1.02 - v * .08, -.10 + v * .18, .96, -.46, -.1, .8); o.giro = -v * .22; o.inclina = -.12; o.pende = -v * .035; o.cx = -.30; o.cy = -v * .2; o.peso = v * .8; },

  // ---------------- pausas ----------------
  olharAoRedor(o, p, t) { const a = arco(p, .06, .24, .40, .54), b = arco(p, .46, .64, .82, .98); o.cy = .72 * a - .66 * b; o.giro = .16 * a - .15 * b; o.cx = .06 * (a + b); o.peso = a - b; direita(o, b * .5, .1, .14, .5, 0, 0, .2); },
  comparar(o, p, t) { G.olharAoRedor(o, (p * 1.6) % 1, t); o.cy *= .55; o.cx = -.12; direita(o, .8, .62, -.12, 1.62, .55, .1, .3, .7); },
  alongar(o, p, t) {
    const k = arco(p, .06, .36, .66, .94), solta = arco(p, .7, .82, .88, 1); direita(o, k, -.42, .34, .62, -.4, 0, .5); esquerda(o, k, -.42, -.34, .62, .4, 0, .5); o.inclina = .13 * k - .04 * solta; o.cx = .30 * k; o.pende = sin(p * PI * 2) * .04; o.peso = .3 * sin(p * PI * 2);
  },
  consultarHora(o, p, t) { const k = arco(p, .06, .3, .76, .96); esquerda(o, k, .74, .06, 1.66, -.86, .1, .3, 2.7); o.cx = -.36 * k; o.cy = .10 * k; o.cz = -.05 * k; direita(o, k * .7, .60, -.18, 1.30, .72, 0, .3); o.peso = -.4 * k; },
  pensar(o, p, t) { direita(o, 1, .84, -.20, 2.06, .50, .3, .42, .5); esquerda(o, 1, .46, .06, 1.42, -.92, 0, .4, 1.8); o.cx = .08 + sin(t * .9) * .05; o.cy = sin(t * .7) * .26; o.cz = .10; o.peso = .7; },
  confuso(o, p, t) { const k = .75 + .25 * sin(t * 1.6); direita(o, k, .42, .42, 1.18, -.6, .3, .06, .05); esquerda(o, k, .42, -.42, 1.18, .6, .3, .06, .05); o.cz = .17 * k; o.cy = sin(t * 1.9) * .22; o.inclina = .02; },
  assentir(o, p, t) { const k = arco(p, .05, .2, .8, .98); o.cx = -max(0, sin(p * PI * 5)) * .24 * k; o.inclina = -.03 * k; },
  acenar(o, p, t) { const v = sin(t * 7.2); direita(o, 1, 1.42, 1.62, 1.22 - v * .24, 0, 0, .04, 1.45); o.d.torc = v * .08; o.pende = -.04; o.cz = -.07; o.peso = .6; },
};

/** Pose do gesto no instante. `p` ausente vira um ciclo de 2,4 s. Devolve null se o gesto não tem coreografia. O objeto é reaproveitado. */
export function poseGesto(nome, p, t, fase = 0) {
  const f = typeof nome === 'string' ? G[nome] : null;
  if (!f) return null;
  const o = saida; o.usaD = o.usaE = false; o.inclina = o.pende = o.giro = o.agacha = o.cx = o.cy = o.cz = o.peso = 0;
  f(o, Number.isFinite(p) ? max(0, Math.min(1, p)) : ((t / 2.4 + fase) % 1 + 1) % 1, t);
  return o;
}

// ---------------- passada ----------------
/** Perna no instante u do ciclo (0 = calcanhar toca o chão). `s` = fração apoiada. Grava coxa, joelho e inclinação do pé, normalizados. */
function perna(u, s, corrida, m) {
  if (u < s) {
    // Apoio: o pé fica parado no chão, então a coxa recua em velocidade constante.
    const v = u / s; m.coxa = 1 - 2 * v;
    m.joelho = .17 * arco(v, 0, .16, .3, .56) * (1 + corrida * 1.5) + .42 * suave(v, .74, 1);
    m.pe = .30 * (1 - suave(v, 0, .17)) * (1 - corrida * .7) - .66 * suave(v, .58, 1);
  } else {
    // Balanço: dobra o joelho para o pé passar e estende antes de tocar
    const v = (u - s) / (1 - s); m.coxa = -1 + 2.1 * suave(v, .02, .86) - .1 * suave(v, .84, 1);
    m.joelho = .42 * (1 - suave(v, 0, .3)) + .84 * arco(v, 0, .34, .42, .94) * (1 + corrida * .85) + .04;
    m.pe = -.66 * (1 - suave(v, 0, .36)) + .30 * suave(v, .5, .96) * (1 - corrida * .7);
  }
}
const pernas = [{}, {}];
/**
 * Preenche `s` com a passada na fase dada. O avanço da fase sai da distância andada e da abertura das pernas,
 * de modo que o pé apoiado não escorrega.
 */
export function passada(s, distancia, amplitude) {
  const apoio = mix(.60, .38, s.corrida), abre = s.quadril * amplitude, volta = 2 * PI * apoio / Math.max(.12, 1.34 * sin(abre));
  s.fase = (s.fase + distancia * volta) % (2 * PI);
  const u = s.fase / (2 * PI);
  s.coxas ??= [0, 0]; s.joelhos ??= [0, 0]; s.pes ??= [0, 0]; s.bracos ??= [0, 0]; s.cotovelos ??= [0, 0];
  for (const i of [0, 1]) {
    const m = pernas[i]; perna((u + i * .5) % 1, apoio, s.corrida, m);
    s.coxas[i] = m.coxa * abre + (s.corrida * .16); s.joelhos[i] = m.joelho * s.joelhoMax * (.72 + .28 * amplitude); s.pes[i] = m.pe * (.6 + .4 * amplitude);
    // Cada braço acompanha a perna do outro lado, com um leve atraso; dobra mais quando vai à frente
    const f = cos(2 * PI * (u + (1 - i) * .5) - .32); s.bracos[i] = f * s.braco * amplitude + .05; s.cotovelos[i] = .16 + s.cotovelo * (.55 + .75 * max(0, f)) + s.corrida * .46;
  }
  const a = 2 * PI * u;
  s.frente = cos(a) * amplitude;            // + = perna esquerda à frente
  s.lateral = -sin(a - .12) * amplitude;     // + = peso sobre a perna direita
  s.salto = s.corrida * .05 * max(0, sin(2 * a - .5));
  return s;
}

// ---------------- alcance ----------------
const BRACO = .26, ANTEBRACO = .305, u3 = new THREE.Vector3(), v3 = new THREE.Vector3(), w3 = new THREE.Vector3(), base = new THREE.Matrix4(), local = new THREE.Matrix4(), alcance = { q: new THREE.Quaternion(), dobra: 0 };
/**
 * Leva a palma até `alvo` (vetor a partir do ombro, no espaço do corpo). O cotovelo fica para baixo e para fora, como num braço de verdade.
 * Devolve o giro do ombro e a dobra do cotovelo; o objeto é reaproveitado.
 */
export function alcancar(alvo, lado) {
  const d = THREE.MathUtils.clamp(alvo.length(), .12, (BRACO + ANTEBRACO) * .995), c = THREE.MathUtils.clamp((d * d - BRACO ** 2 - ANTEBRACO ** 2) / (2 * BRACO * ANTEBRACO), -1, 1);
  alcance.dobra = Math.acos(c);
  // No braço em repouso: direção ombro→palma e, perpendicular a ela, o lado para onde o cotovelo aponta
  u3.set(0, -BRACO - ANTEBRACO * c, -ANTEBRACO * Math.sin(alcance.dobra)).normalize();
  v3.set(0, -1, 0).addScaledVector(u3, u3.y); if (v3.lengthSq() < 1e-6) v3.set(0, 0, 1); v3.normalize();
  local.makeBasis(u3, v3, w3.crossVectors(u3, v3)).transpose();
  u3.copy(alvo).normalize(); v3.set(lado * .55, -1, .3); v3.addScaledVector(u3, -v3.dot(u3)).normalize();
  alcance.q.setFromRotationMatrix(base.makeBasis(u3, v3, w3.crossVectors(u3, v3)).multiply(local));
  return alcance;
}
