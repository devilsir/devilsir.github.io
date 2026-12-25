// Corpos: esqueletos, figurinos e poses dos intérpretes. Medidas em metros, y para cima,
// z para a frente da pessoa. Um molde diz em que osso mora cada grão; a pose diz onde estão as
// juntas. Nada aqui é dado científico: é o elenco.

import { Molde, JUNTAS } from "../nucleo/materia.js";

// juntas de uma pessoa
export const Q = {
  quadril: 0, cintura: 1, peito: 2, pescoco: 3, topo: 4,
  ombroE: 5, cotoveloE: 6, punhoE: 7, dedosE: 8, ombroD: 9, cotoveloD: 10, punhoD: 11, dedosD: 12,
  coxaE: 13, joelhoE: 14, tornozeloE: 15, peE: 16, coxaD: 17, joelhoD: 18, tornozeloD: 19, peD: 20,
  barra: 21, nariz: 22, coque: 23, extraA: 24, extraB: 25, caudaE: 26, caudaD: 27, objetoA: 28, objetoB: 29, objetoC: 30,
};

// ---------- moldes ----------
function sorteio(semente) {
  let a = semente >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const elipse = (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));
const valor = (v, ...a) => (typeof v === "function" ? v(...a) : v);

/**
 * Monta o molde com exatamente n grãos, repartidos pela área de cada osso.
 * osso: { a, b, ra, rb, plano, cor, tom, pano, tam, peso, perfil, pontas, lado }
 */
export function molde(ossos, n, semente = 7) {
  const rnd = sorteio(semente);
  const partes = ossos.map((o) => {
    const p = { plano: 1, cor: 0, tom: 1, pano: 0, tam: 1, peso: 1, perfil: null, pontas: !o.perfil, comprimento: 0.3, ...o };
    p.r = (t) => (p.ra + (p.rb - p.ra) * t) * (p.perfil ? p.perfil(t) : 1);
    let soma = 0;
    p.cdf = Array.from({ length: 33 }, (_, i) => (soma += Math.max(1e-4, p.r(i / 32))));
    p.cdf = p.cdf.map((v) => v / soma);
    p.area = p.peso * (soma / 33) * p.comprimento * (0.55 + 0.45 * p.plano);
    return p;
  });
  const total = partes.reduce((s, p) => s + p.area, 0);
  const graos = [];
  partes.forEach((p, i) => {
    const quantos = i === partes.length - 1 ? n - graos.length : Math.min(n - graos.length, Math.round((n * p.area) / total));
    for (let j = 0; j < quantos; j++) {
      const s = rnd();
      let k = p.cdf.findIndex((v) => v >= s);
      if (k < 0) k = 32;
      let t = Math.min(1, Math.max(0, (k + rnd() - 0.5) / 32));
      let fora = 0;
      let r = p.r(t);
      const g = rnd() * Math.PI * 2;
      if (p.pontas) { // as pontas são meias esferas
        const beira = (p.ra + p.rb) / 2 / (p.comprimento + p.ra + p.rb);
        const x = rnd();
        if (x < beira || x > 1 - beira) {
          const f = Math.asin(rnd());
          t = x < beira ? 0 : 1;
          const R = t ? p.rb : p.ra;
          fora = (t ? 1 : -1) * R * Math.sin(f);
          r = R * Math.cos(f);
        }
      }
      if (p.lado && Math.sin(g) * p.lado < 0) { graos.push([p.a, p.b, t, fora, r, -g, p.plano, 0, p.tam * (0.7 + 0.6 * rnd()), valor(p.tom, t, g), p.pano, valor(p.cor, t, g)]); continue; }
      graos.push([p.a, p.b, t, fora, r, g, p.plano, 0, p.tam * (0.7 + 0.6 * rnd()), valor(p.tom, t, g), p.pano, valor(p.cor, t, g)]);
    }
  });
  for (let i = graos.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [graos[i], graos[j]] = [graos[j], graos[i]]; }
  const d = new Float32Array(n * 12);
  graos.slice(0, n).forEach((g, i) => { g[7] = rnd(); d.set(g, i * 12); });
  return new Molde(d);
}

// cores: 0 pele, 1 tecido, 2 tecido escuro, 3 cabelo, 4 brilho, 5 adereço
const perna = (l, { r = 0.062, cor = 0, tom = 1, peso = 1 } = {}) => [
  { a: Q[`coxa${l}`], b: Q[`joelho${l}`], ra: r * 1.28, rb: r * 0.86, comprimento: 0.46, cor, tom, peso },
  { a: Q[`joelho${l}`], b: Q[`tornozelo${l}`], ra: r * 0.86, rb: r * 0.5, comprimento: 0.46, cor, tom, peso, perfil: (t) => 1 + 0.28 * Math.exp(-(((t - 0.28) / 0.18) ** 2)) },
  { a: Q[`tornozelo${l}`], b: Q[`pe${l}`], ra: r * 0.55, rb: r * 0.36, comprimento: 0.17, cor, tom, peso: peso * 1.3 }];
const braco = (l, { r = 0.04, cor = 0, corMao = 0, tom = 1, peso = 1 } = {}) => [
  { a: Q[`ombro${l}`], b: Q[`cotovelo${l}`], ra: r * 1.18, rb: r * 0.88, comprimento: 0.28, cor, tom, peso },
  { a: Q[`cotovelo${l}`], b: Q[`punho${l}`], ra: r * 0.92, rb: r * 0.6, comprimento: 0.25, cor, tom, peso },
  { a: Q[`punho${l}`], b: Q[`dedos${l}`], ra: r * 0.66, rb: r * 0.34, comprimento: 0.16, cor: corMao, tom: 1.15, peso: peso * 1.5, plano: 0.7 }];
const cabeca = ({ cabelo = 3, tom = 1, peso = 1.5 } = {}) => [
  { a: Q.peito, b: Q.pescoco, ra: 0.052, rb: 0.046, comprimento: 0.12, cor: 0, peso: 1.2 },
  { a: Q.pescoco, b: Q.topo, ra: 0.098, rb: 0.105, comprimento: 0.27, perfil: elipse, plano: 1.12, tom, peso, cor: (t, g) => (t > 0.62 + 0.3 * Math.sin(g) ? cabelo : 0) }];
const nariz = { a: Q.nariz, b: Q.extraB, ra: 0.02, rb: 0.012, comprimento: 0.05, cor: 0, tom: 1.2, peso: 1.6 };

/** O maestro: casaca com cauda, gola clara, batuta. */
export const ossosDoMaestro = () => [
  { a: Q.quadril, b: Q.peito, ra: 0.135, rb: 0.185, plano: 0.62, comprimento: 0.5, cor: (t, g) => (Math.sin(g) > 0.62 + 0.36 * (1 - t) && t > 0.2 ? 4 : 1), tom: (t, g) => (Math.sin(g) > 0.62 + 0.36 * (1 - t) && t > 0.2 ? 1.5 : 1), perfil: (t) => 1 - 0.12 * Math.sin(t * Math.PI), pontas: true, peso: 1.15 },
  { a: Q.ombroE, b: Q.ombroD, ra: 0.066, rb: 0.066, comprimento: 0.34, cor: 1, peso: 1.1 },
  { a: Q.quadril, b: Q.caudaE, ra: 0.12, rb: 0.075, comprimento: 0.6, plano: 0.45, cor: 1, pano: 0.6, peso: 1.2, pontas: false, tom: (t) => 0.55 + 0.6 * t },
  { a: Q.quadril, b: Q.caudaD, ra: 0.12, rb: 0.075, comprimento: 0.6, plano: 0.45, cor: 1, pano: 0.6, peso: 1.2, pontas: false, tom: (t) => 0.55 + 0.6 * t },
  ...perna("E", { r: 0.062, cor: 2, tom: 0.6, peso: 0.7 }), ...perna("D", { r: 0.062, cor: 2, tom: 0.6, peso: 0.7 }),
  ...braco("E", { r: 0.05, cor: 1 }), ...braco("D", { r: 0.05, cor: 1 }),
  ...cabeca(), nariz,
  { a: Q.punhoE, b: Q.dedosE, ra: 0.04, rb: 0.03, comprimento: 0.04, cor: 4, peso: 1 },
  { a: Q.dedosD, b: Q.objetoA, ra: 0.007, rb: 0.003, comprimento: 0.38, cor: 4, tom: 1.7, tam: 0.8, peso: 8 },
];

/** Estado A: tutu em três camadas, uma nuvem rasa em volta do quadril. */
export const ossosDeA = () => [
  ...[[0.46, 0.5, 1], [0.4, 0.42, 0.85], [0.3, 0.4, 0.7]].map(([r, pano, tom]) => (
    { a: Q.cintura, b: Q.barra, ra: 0.1, rb: r, comprimento: 0.5, cor: (t) => (t > 0.86 ? 4 : 1), tom, pano, perfil: (t) => 1 - 0.25 * Math.sin(t * Math.PI), pontas: false, peso: 1.5, tam: 1.05 })),
  { a: Q.cintura, b: Q.peito, ra: 0.095, rb: 0.135, plano: 0.68, comprimento: 0.32, cor: 1, tom: 1.15, peso: 1.8 },
  { a: Q.ombroE, b: Q.ombroD, ra: 0.042, rb: 0.042, comprimento: 0.3, cor: 0, peso: 1.1 },
  ...perna("E", { peso: 1.3, tom: 1.25 }), ...perna("D", { peso: 1.3, tom: 1.25 }), ...braco("E", { r: 0.036, peso: 2.1, tom: 1.25 }), ...braco("D", { r: 0.036, peso: 2.1, tom: 1.25 }),
  ...cabeca({ peso: 2.3, tom: 1.2 }),
  { a: Q.topo, b: Q.coque, ra: 0.05, rb: 0.05, comprimento: 0.05, cor: 3, peso: 1.2 },
];

/** Estado B: vestido em cone, com faixas de luz que dão a volta, e um diadema alto. */
export const ossosDeB = () => {
  const faixa = (t) => (Math.floor(t * 6.5 + 0.35) % 2 ? 2 : 1);
  return [
    { a: Q.cintura, b: Q.barra, ra: 0.09, rb: 0.42, comprimento: 0.95, cor: faixa, tom: (t) => (faixa(t) === 1 ? 1 : 0.8), pano: 0.42, pontas: false, peso: 1.75, tam: 1.05, perfil: (t) => 1 - 0.3 * Math.sin(t * Math.PI) },
    { a: Q.cintura, b: Q.barra, ra: 0.07, rb: 0.33, comprimento: 0.8, cor: faixa, tom: 0.5, pano: 0.3, pontas: false, peso: 0.6, perfil: (t) => 1 - 0.3 * Math.sin(t * Math.PI) },
    { a: Q.cintura, b: Q.peito, ra: 0.09, rb: 0.135, plano: 0.68, comprimento: 0.32, cor: 1, peso: 1.1 },
    { a: Q.ombroE, b: Q.ombroD, ra: 0.044, rb: 0.044, comprimento: 0.3, cor: 1, peso: 1.1 },
    ...perna("E", { peso: 0.3 }), ...perna("D", { peso: 0.3 }), ...braco("E", { r: 0.036, peso: 1.35 }), ...braco("D", { r: 0.036, peso: 1.35 }),
    ...cabeca(),
    { a: Q.topo, b: Q.coque, ra: 0.075, rb: 0.012, comprimento: 0.24, cor: (t) => (Math.floor(t * 4) % 2 ? 2 : 1), pontas: false, peso: 1.7 },
  ];
};

/** Nair, contrarregra: coque baixo, avental, mangas arregaçadas. */
export const ossosDeNair = () => [
  { a: Q.quadril, b: Q.peito, ra: 0.17, rb: 0.175, plano: 0.72, comprimento: 0.5, cor: (t, g) => (Math.sin(g) > 0.25 && Math.abs(Math.cos(g)) < 0.8 && t < 0.78 ? 2 : 1), perfil: (t) => 1 - 0.14 * Math.sin(t * Math.PI), pontas: true, peso: 1.3 },
  { a: Q.ombroE, b: Q.ombroD, ra: 0.062, rb: 0.062, comprimento: 0.32, cor: 1, peso: 1.2 },
  ...perna("E", { r: 0.078, cor: 1, tom: 0.7, peso: 0.6 }), ...perna("D", { r: 0.078, cor: 1, tom: 0.7, peso: 0.6 }),
  { a: Q.ombroE, b: Q.cotoveloE, ra: 0.056, rb: 0.05, comprimento: 0.28, cor: 1, peso: 1.2 }, { a: Q.ombroD, b: Q.cotoveloD, ra: 0.056, rb: 0.05, comprimento: 0.28, cor: 1, peso: 1.2 },
  ...braco("E", { r: 0.042, peso: 1.3 }).slice(1), ...braco("D", { r: 0.042, peso: 1.3 }).slice(1),
  ...cabeca({ peso: 2.6 }), { ...nariz, peso: 3 },
  { a: Q.coque, b: Q.coque, ra: 0.07, rb: 0.07, comprimento: 0.02, cor: 3, peso: 3.4 },
  { a: Q.objetoA, b: Q.objetoB, ra: 0.007, rb: 0.007, comprimento: 0.2, cor: 5, peso: 5, tom: 1.3, tam: 0.8 },
  { a: Q.objetoB, b: Q.objetoC, ra: 0.032, rb: 0.032, comprimento: 0.09, perfil: elipse, plano: 0.4, cor: 5, peso: 4, tom: 1.4, tam: 0.8 },
];

/** Tomé, iluminação: alto e estreito, cabo enrolado no ombro. */
export const ossosDeTome = () => [
  { a: Q.quadril, b: Q.peito, ra: 0.145, rb: 0.17, plano: 0.62, comprimento: 0.54, cor: 1, perfil: (t) => 1 - 0.08 * Math.sin(t * Math.PI), pontas: true, peso: 1.2 },
  { a: Q.ombroE, b: Q.ombroD, ra: 0.06, rb: 0.06, comprimento: 0.36, cor: 1, peso: 1.2 },
  ...perna("E", { r: 0.07, cor: 1, tom: 0.7, peso: 0.6 }), ...perna("D", { r: 0.07, cor: 1, tom: 0.7, peso: 0.6 }),
  ...braco("E", { r: 0.046, cor: 1, peso: 1.2 }), ...braco("D", { r: 0.046, cor: 1, peso: 1.2 }),
  ...cabeca({ peso: 2.6 }), { ...nariz, peso: 3 },
  { a: Q.extraA, b: Q.caudaE, ra: 0.022, rb: 0.022, comprimento: 0.4, cor: 2, peso: 1.8 }, { a: Q.caudaE, b: Q.caudaD, ra: 0.022, rb: 0.022, comprimento: 0.26, cor: 2, peso: 1.8 }, { a: Q.caudaD, b: Q.extraA, ra: 0.022, rb: 0.022, comprimento: 0.4, cor: 2, peso: 1.8 },
  { a: Q.objetoA, b: Q.objetoB, ra: 0.011, rb: 0.011, comprimento: 0.2, cor: 5, peso: 5, tom: 1.2, tam: 0.8 },
  { a: Q.objetoB, b: Q.objetoC, ra: 0.012, rb: 0.012, comprimento: 0.08, cor: 4, peso: 5, tom: 1.6, tam: 0.8 },
];

// ---------- poses ----------
const mist = (a, b, u) => a + (b - a) * u;
const mais = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const girarY = ([x, y, z], g) => { const c = Math.cos(g); const s = Math.sin(g); return [x * c + z * s, y, -x * s + z * c]; };
const girarX = ([x, y, z], g) => { const c = Math.cos(g); const s = Math.sin(g); return [x, y * c - z * s, y * s + z * c]; };
const girarZ = ([x, y, z], g) => { const c = Math.cos(g); const s = Math.sin(g); return [x * c - y * s, x * s + y * c, z]; };

/** Dois ossos até um alvo, dobrando para o lado da dica. */
export function dobrar(a, alvo, l1, l2, dica) {
  let d = mais(alvo, a, -1);
  let c = Math.hypot(...d) || 1e-4;
  const max = (l1 + l2) * 0.998;
  d = d.map((v) => v / c);
  const chega = c <= max;
  c = Math.min(c, max);
  const k = (l1 * l1 - l2 * l2 + c * c) / (2 * c);
  const alto = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const p = d[0] * dica[0] + d[1] * dica[1] + d[2] * dica[2];
  let n = mais(dica, d, -p);
  const ln = Math.hypot(...n) || 1;
  n = n.map((v) => v / ln);
  return [mais(mais(a, d, k), n, alto), chega ? alvo : mais(a, d, c)];
}

/**
 * Pose em juntas. Mãos: posição em relação ao meio do peito, no corpo da pessoa
 * (x positivo é a esquerda dela). Pés: em relação ao chão debaixo da raiz.
 */
export function esqueleto(p, saida = new Float32Array(JUNTAS * 3)) {
  const {
    raiz = [0, 0, 0], giro = 0, altura = 1, inclina = 0, tomba = 0, torce = 0, olhar = [0, 0], cx = 0, cz = 0,
    maoE = [0.25, -0.5, 0.05], maoD = [-0.25, -0.5, 0.05], cotE = [0.6, -0.5, -0.6], cotD = [-0.6, -0.5, -0.6], pulsoE = null, pulsoD = null,
    peE = [0.1, 0, 0], peD = [-0.1, 0, 0], joeE = [0.25, 0, 1], joeD = [-0.25, 0, 1], ponta = 0, saia = 0, saiaR = [0, 0], larg = 1, escala = 1,
    batuta = null, objeto = null, tronco = 0.46,
  } = p;
  const J = (i, v) => { const w = girarY([v[0] * escala, v[1] * escala, v[2] * escala], giro); saida[i * 3] = w[0] + raiz[0]; saida[i * 3 + 1] = w[1] + raiz[1]; saida[i * 3 + 2] = w[2] + raiz[2]; };
  const q = [cx, altura, cz];
  const eixo = (v) => girarZ(girarX(v, inclina), tomba);
  const cintura = mais(q, eixo([0, 0.17, 0]));
  const peito = mais(q, eixo([0, tronco, 0.012]));
  const pescoco = mais(peito, eixo([0, 0.1, 0.018]));
  const virar = (v) => girarY(v, olhar[0]);
  const cab = (v) => mais(pescoco, virar(eixo(girarX(v, olhar[1]))));
  const topo = cab([0, 0.245, 0.012]);
  const om = (l) => mais(peito, eixo(girarY([l * 0.165 * larg, -0.015, 0], torce)));
  const [oE, oD] = [om(1), om(-1)];
  const mao = (v) => mais(peito, girarY(v, torce * 0.6));
  const [cE, pE] = dobrar(oE, mao(maoE), 0.285, 0.255, cotE);
  const [cD, pD] = dobrar(oD, mao(maoD), 0.285, 0.255, cotD);
  const seguir = (cot, pul, dir) => { // a mão continua o antebraço, a não ser que a pose diga outra coisa
    const d = dir ?? mais(pul, cot, -1);
    const l = Math.hypot(...d) || 1;
    return mais(pul, d, 0.15 / l);
  };
  const [dE, dD] = [seguir(cE, pE, pulsoE), seguir(cD, pD, pulsoD)];
  const bacia = (l) => mais(q, [l * 0.085, -0.03, 0]);
  const [bE, bD] = [bacia(1), bacia(-1)];
  const sola = 0.075 + 0.1 * ponta;
  const [jE, tE] = dobrar(bE, [peE[0], peE[1] + sola, peE[2]], 0.46, 0.45, joeE);
  const [jD, tD] = dobrar(bD, [peD[0], peD[1] + sola, peD[2]], 0.46, 0.45, joeD);
  const pe = (j, t, l) => { // em ponta, o pé continua a perna
    const d = mais(t, j, -1);
    const n = Math.hypot(...d) || 1;
    const k = 0.17;
    const chao = [l * 0.05, -0.05, 0.155];
    return mais(t, d.map((v, i) => mist(chao[i], (v / n) * k, ponta)));
  };
  J(0, q); J(1, cintura); J(2, peito); J(3, pescoco); J(4, topo);
  J(5, oE); J(6, cE); J(7, pE); J(8, dE); J(9, oD); J(10, cD); J(11, pD); J(12, dD);
  J(13, bE); J(14, jE); J(15, tE); J(16, pe(jE, tE, 1)); J(17, bD); J(18, jD); J(19, tD); J(20, pe(jD, tD, -1));
  J(21, mais(mais(cintura, [saiaR[0], -mist(0.13, 0.96, saia), saiaR[1]]), [0, 0, 0]));
  J(22, cab([0, 0.12, 0.1])); J(25, cab([0, 0.095, 0.125]));
  J(23, p.coque ? cab(p.coque) : cab([0, mist(0.27, 0.47, saia), -0.02]));
  J(26, mais(q, [0.17 + saiaR[0], -0.5, -0.12 + saiaR[1]])); J(27, mais(q, [-0.17 + saiaR[0], -0.5, -0.12 + saiaR[1]]));
  if (p.cabo) { J(24, mais(oE, [0.0, 0.05, 0])); J(26, mais(oE, [0.1, -0.33, 0.09])); J(27, mais(oE, [-0.12, -0.36, 0.09])); }
  else J(24, topo);
  J(28, dD); J(29, dD); J(30, dD); // sem nada na mão, os grãos do adereço ficam recolhidos nela
  if (batuta) J(28, mais(dD, batuta, 0.4 / Math.hypot(...batuta)));
  if (objeto) { // colher ou termômetro na mão
    const d = objeto.dir; const l = Math.hypot(...d); const m = objeto.lado === "E" ? dE : dD;
    J(28, mais(m, d, -0.05 / l)); J(29, mais(m, d, (objeto.cabo ?? 0.17) / l)); J(30, mais(m, d, ((objeto.cabo ?? 0.17) + (objeto.ponta ?? 0.1)) / l));
  }
  return saida;
}
export const frenteDe = (giro) => [Math.sin(giro), 0, Math.cos(giro)];

/** Mistura duas poses (números e listas), para uma dança não ter corte seco. */
export function misturar(a, b, u) {
  if (u <= 0) return a;
  if (u >= 1) return b;
  const s = { ...a, ...b };
  for (const k of Object.keys(s)) {
    const [x, y] = [a[k], b[k]];
    if (typeof x === "number" && typeof y === "number") s[k] = mist(x, y, u);
    else if (Array.isArray(x) && Array.isArray(y)) s[k] = x.map((v, i) => mist(v, y[i], u));
  }
  return s;
}

const PADRAO = {
  altura: 0.93, inclina: 0, tomba: 0, torce: 0, olhar: [0, 0], cx: 0, cz: 0, maoE: [0.25, -0.5, 0.05], maoD: [-0.25, -0.5, 0.05], cotE: [0.6, -0.5, -0.6], cotD: [-0.6, -0.5, -0.6],
  peE: [0.1, 0, 0], peD: [-0.1, 0, 0], joeE: [0.25, 0, 1], joeD: [-0.25, 0, 1], ponta: 0, saia: 0, saiaR: [0, 0], larg: 1,
};

/**
 * O maestro. direita e esquerda: de 0 a 1 entre uma nota e a próxima de cada série (0 = agora);
 * vao: o tempo até a próxima. Notas próximas pedem gestos curtos; um silêncio longo, um arco largo.
 */
export function regencia(t, { direita = null, esquerda = null, vaoD = 1, vaoE = 1, forca = 1 } = {}) {
  const arco = (f, vao, lado) => {
    const largo = Math.min(1, 0.42 + vao * 0.26);
    const sobe = Math.sin(Math.PI * Math.min(1, f) ** 0.8); // o braço cai na batida e volta
    const volta = Math.sin(2 * Math.PI * f);
    return [lado * (0.3 + 0.17 * largo * sobe + 0.05 * volta), -0.12 + 0.47 * largo * sobe, 0.36 - 0.1 * sobe];
  };
  const calmo = (lado, f) => [lado * (0.36 + 0.07 * Math.sin(t * 0.8 + f)), -0.02 + 0.12 * Math.sin(t * 1.1 + f), 0.32 + 0.05 * Math.sin(t * 0.9 + f)];
  const mD = direita == null ? calmo(-1, 0) : arco(direita, vaoD, -1);
  const mE = esquerda == null ? calmo(1, 1.4) : arco(esquerda, vaoE, 1);
  const peso = forca * 0.03 * ((mD[1] - mE[1]) * 2);
  return {
    ...PADRAO, altura: 0.955 + 0.012 * Math.sin(t * 1.6), cx: peso, inclina: 0.05 + 0.05 * Math.sin(t * 0.7), tomba: -peso * 1.2, torce: (mD[2] - mE[2]) * 0.9 + 0.06 * Math.sin(t * 0.6),
    olhar: [0.35 * Math.sin(t * 0.37), 0.08 * Math.sin(t * 1.2)], larg: 1.14,
    maoD: mD, maoE: mE, cotE: [0.8, -0.75, -0.15], cotD: [-0.8, -0.75, -0.15], peE: [0.13, 0, 0.03], peD: [-0.13, 0, -0.03],
    batuta: [0.16 + 0.2 * mD[0], 0.55 + mD[1] * 0.9, 0.62], pulsoE: [-0.15, 0.55 + mE[1] * 0.8, 0.6],
    saiaR: [-peso * 2 + 0.02 * Math.sin(t * 1.3), -0.03],
  };
}

/** Quem está em A: em ponta, braços em coroa, uma perna recolhida. Respira sem sair do lugar. */
export function repousoA(t, f = 0) {
  const s = Math.sin(t * 1.15 + f);
  const c = Math.cos(t * 0.8 + f * 1.7);
  return {
    ...PADRAO, altura: 1.0 + 0.008 * s, ponta: 1, saia: 0, tomba: 0.035 * c, inclina: 0.02 * s, torce: 0.16 * c, olhar: [0.35 * c, -0.1 + 0.06 * s],
    maoE: [0.15 + 0.05 * s, 0.47 + 0.02 * c, 0.1], maoD: [-0.15 - 0.05 * s, 0.47 - 0.02 * c, 0.1], cotE: [1, 0.2, 0.15], cotD: [-1, 0.2, 0.15], pulsoE: [-0.6, 0.55, 0.05], pulsoD: [0.6, 0.55, 0.05],
    peE: [0.0, 0, 0], peD: [0.03, 0.42 + 0.02 * s, 0.05], joeD: [-1, 0.1, 0.45], joeE: [0.1, 0, 1], saiaR: [0.015 * c, 0.02 * s],
  };
}

/** Quem está em B: aberto, o vestido ondula, os braços fazem uma onda lenta. */
export function repousoB(t, f = 0) {
  const s = Math.sin(t * 1.05 + f);
  const c = Math.cos(t * 0.75 + f * 1.3);
  return {
    ...PADRAO, altura: 0.96 + 0.008 * s, ponta: 0.35, saia: 1, tomba: 0.05 * c, inclina: -0.03, torce: 0.2 * s, olhar: [0.3 * s, 0.08 * c],
    maoE: [0.5, 0.06 + 0.13 * s, 0.08], maoD: [-0.5, 0.06 - 0.13 * s, 0.08], cotE: [0.1, -1, -0.5], cotD: [-0.1, -1, -0.5], pulsoE: [0.8, 0.35 - 0.6 * c, 0.1], pulsoD: [-0.8, 0.35 + 0.6 * c, 0.1],
    peE: [0.07, 0, 0.02], peD: [-0.07, 0, -0.02], saiaR: [0.07 * c, 0.04 * s],
  };
}

/**
 * A travessia, u de 0 a 1: preparação, salto aberto, giro fechado no centro (é aí que os grãos
 * se rearranjam), segundo salto e chegada. sentido: 1 vai para a direita da tela.
 */
export function travessia(u, sentido, t, f) {
  const sai = sentido > 0 ? repousoA(t, f) : repousoB(t, f);
  const chega = sentido > 0 ? repousoB(t, f) : repousoA(t, f);
  const saia = u < 0.5 ? sai.saia : chega.saia;
  const salto = (v) => ({ // grand jeté: as pernas abrem na linha da corrida
    ...PADRAO, saia, altura: 1.02, ponta: 1, inclina: 0.1, tomba: 0, torce: 0.25, olhar: [0, -0.12],
    maoE: [0.36, 0.26, 0.24], maoD: [-0.4, 0.16, -0.2], cotE: [0.4, -0.8, 0], cotD: [-0.4, -0.8, 0],
    peE: [0.04, 0.42 + 0.14 * v, 0.62], peD: [-0.04, 0.5 + 0.14 * v, -0.62], joeE: [0, 1, 0.2], joeD: [0, -1, 0.3], saiaR: [0, -0.16],
  });
  const giro = {
    ...PADRAO, saia, altura: 1.03, ponta: 1, maoE: [0.1, 0.02, 0.27], maoD: [-0.1, -0.02, 0.27], cotE: [1, 0.05, 0.1], cotD: [-1, 0.05, 0.1], pulsoE: [-0.8, 0.1, 0.1], pulsoD: [0.8, 0.1, 0.1],
    peE: [0, 0, 0], peD: [0.05, 0.42, 0.06], joeD: [-0.9, 0.1, 0.5], joeE: [0.1, 0, 1], saiaR: [0, 0],
  };
  const entre = (a, b) => { const v = Math.min(1, Math.max(0, (u - a) / (b - a))); return v * v * (3 - 2 * v); };
  let p = misturar({ ...sai }, salto(1), entre(0, 0.14));
  p = misturar(p, giro, entre(0.27, 0.38));
  p = misturar(p, salto(1), entre(0.63, 0.74));
  p = misturar(p, chega, entre(0.86, 1));
  p.saia = mist(sai.saia, chega.saia, entre(0.4, 0.6));
  // de frente para a corrida nos saltos; três voltas no meio, mais depressa com os braços fechados
  const corre = sentido * (Math.PI / 2) * 0.86;
  const v = entre(0.3, 0.7);
  p.giro = corre * (entre(0, 0.12) - entre(0.86, 1)) + sentido * Math.PI * 6 * v;
  p.salto = 0.34 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.07) / 0.24))) + 0.34 * Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.69) / 0.24)));
  p.troca = Math.min(1, Math.max(0, (u - 0.36) / 0.28));
  return p;
}

/** Sentado à mesa. gesto: "fala", "mostra" ou "escuta"; g: quanto do gesto já se fez. */
export function sentado(t, { gesto = "escuta", g = 1, lado = 1, voz = 0, alto = 0, f = 0 }) {
  const s = Math.sin(t * 1.1 + f);
  const base = {
    ...PADRAO, altura: 0.5, tronco: 0.47 + alto * 0.05, inclina: 0.12 + 0.012 * s, olhar: [0.05 * Math.sin(t * 0.5 + f), 0.06], larg: 1.08,
    peE: [0.13, 0, 0.42], peD: [-0.13, 0, 0.4], joeE: [0.1, 1, 0.3], joeD: [-0.1, 1, 0.3], cotE: [0.8, -0.7, -0.4], cotD: [-0.8, -0.7, -0.4],
    maoE: [0.2, -0.3, 0.33 + 0.01 * s], maoD: [-0.16, -0.3, 0.35], pulsoE: [-0.5, -0.1, 0.8], pulsoD: [0.5, -0.1, 0.8],
  };
  const fala = {
    ...base, inclina: 0.2 + 0.03 * Math.sin(t * 2.1), torce: 0.12 * Math.sin(t * 1.7), olhar: [0.08 * Math.sin(t * 1.4), 0.05 * voz],
    maoE: [0.27 + 0.05 * Math.sin(t * 2.6), -0.12 + 0.09 * Math.sin(t * 3.3) * (0.4 + voz), 0.42], maoD: [-0.2, -0.24 + 0.07 * Math.sin(t * 2.9 + 1) * (0.4 + voz), 0.42],
    pulsoE: [0.3, 0.6, 0.7], pulsoD: [-0.2, 0.5, 0.8],
  };
  const mostra = {
    ...base, inclina: 0.17, olhar: [0.12 * lado, 0.0], maoD: [-0.19, 0.0 + 0.02 * s, 0.4], pulsoD: [0.1, 0.9, 0.45], cotD: [-0.7, -0.9, -0.1],
    maoE: [0.24, -0.2, 0.4], pulsoE: [0.1, 0.5, 0.8],
  };
  return misturar(base, { fala, mostra, escuta: base }[gesto], g);
}

/** Em pé, de mãos dadas com quem está ao lado, esperando os aplausos. */
export function emPe(t, f = 0) {
  const s = Math.sin(t * 1.1 + f);
  return { ...PADRAO, altura: 0.945 + 0.006 * s, tomba: 0.012 * Math.sin(t * 0.6 + f), olhar: [0.18 * Math.sin(t * 0.4 + f), -0.04], maoE: [0.4, -0.33 + 0.01 * s, 0.1], maoD: [-0.4, -0.33 - 0.01 * s, 0.1], cotE: [0.6, -0.6, -0.4], cotD: [-0.6, -0.6, -0.4] };
}

/** Agradecimento: u de 0 (em pé) a 1 (curvado). */
export function reverencia(u, base, t, f = 0) {
  const e = u * u * (3 - 2 * u);
  return misturar(base, {
    ...PADRAO, saia: base.saia ?? 0, altura: 0.88, cz: -0.1, inclina: 1.05, olhar: [0, 0.35], ponta: 0,
    maoE: [0.44, -0.16, 0.12], maoD: [-0.44, -0.16, 0.12], cotE: [0.4, 0.2, -1], cotD: [-0.4, 0.2, -1], peE: [0.1, 0, 0.06], peD: [-0.1, 0, -0.16], saiaR: [0, -0.02], larg: base.larg ?? 1,
  }, e);
}

// ---------- a mão e as colheres (Testemunhas) ----------
/** Mão direita vista de perto. Juntas: 0 cotovelo, 1 punho, 2 a 5 nós, depois três por dedo, e o polegar. */
export const ossosDaMao = () => {
  const l = [{ a: 0, b: 1, ra: 0.62, rb: 0.46, comprimento: 2.4, plano: 0.8, cor: (t) => (t < 0.42 ? 1 : 0), peso: 1 }];
  for (let i = 0; i < 4; i++) {
    const r = [0.215, 0.225, 0.21, 0.175][i];
    l.push({ a: 1, b: 2 + i, ra: 0.3, rb: 0.25, comprimento: 1.5, plano: 0.95, peso: 0.85 });
    for (let k = 0; k < 3; k++) l.push({ a: k ? 5 + i * 3 + k : 2 + i, b: 6 + i * 3 + k, ra: r * (1 - k * 0.09), rb: r * (0.91 - k * 0.1), comprimento: [0.8, 0.52, 0.42][k], peso: 1.25, cor: k === 2 ? 2 : 0 });
  }
  l.push({ a: 1, b: 18, ra: 0.3, rb: 0.27, comprimento: 0.9, peso: 0.9 }, { a: 18, b: 19, ra: 0.26, rb: 0.21, comprimento: 0.72, peso: 1.2 }, { a: 19, b: 20, ra: 0.21, rb: 0.15, comprimento: 0.55, peso: 1.2 });
  return l;
};

/** toque: 0 a mão espera no alto, 1 os dedos encostam no cabo (y = 0). x é a direção do cabo. */
export function poseDaMao(toque, t, saida = new Float32Array(JUNTAS * 3)) {
  const J = (i, v) => { saida[i * 3] = v[0]; saida[i * 3 + 1] = v[1]; saida[i * 3 + 2] = v[2]; };
  const e = toque * toque * (3 - 2 * toque);
  const respira = 0.05 * Math.sin(t * 1.3) * (1 - e);
  const y = 1.05 * (1 - e) + respira;
  const punho = [1.75, y + 1.0 + 0.25 * (1 - e), -0.1];
  J(0, [3.7, y + 2.5, -0.55]); J(1, punho);
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.43;
    const no = [0.62 - 0.1 * Math.abs(i - 1.2), y + 0.88 - 0.05 * Math.abs(i - 1.2), z * 1.04 + 0.05];
    J(2 + i, no);
    const l = [0.78, 0.86, 0.8, 0.64][i];
    const onda = (1 - e) * 0.12 * Math.sin(t * 1.6 + i * 0.7);
    const ponta = [no[0] - l * 1.72, y + 0.19 + (1 - e) * 0.22 + onda, z * 0.93];
    const [meio, fim] = dobrar(no, ponta, l * 0.98, l * 1.02, [0, 1, 0]);
    J(6 + i * 3, meio);
    J(7 + i * 3, mais(meio, mais(fim, meio, -1), 0.54));
    J(8 + i * 3, fim);
  }
  J(18, [1.05, y + 0.68, 0.78]); J(19, [0.42, y + 0.44, 1.02]); J(20, [-0.06, y + 0.24 + (1 - e) * 0.1, 0.98]);
  return saida;
}

/** A colher deitada ao longo de x, com o cabo debaixo dos dedos e a concha à esquerda. */
export const ossosDaColher = (madeira) => [
  { a: 0, b: 1, ra: madeira ? 0.17 : 0.13, rb: madeira ? 0.15 : 0.17, comprimento: 5.4, plano: madeira ? 0.9 : 0.6, peso: 1.5, cor: (t, g) => (madeira && Math.sin(g * 3 + t * 26) > 0.72 ? 1 : 0) },
  { a: 2, b: 0, ra: 0.66, rb: 0.66, comprimento: 2, perfil: (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 0.96) ** 2)), plano: madeira ? 0.42 : 0.34, peso: 1.35, cor: (t, g) => (Math.sin(g) > 0.35 ? 2 : 0) },
];
export function poseDaColher(saida = new Float32Array(JUNTAS * 3)) {
  saida.set([-2.15, 0, 0, 2.9, 0.02, 0, -4.05, 0.05, 0]);
  return saida;
}
