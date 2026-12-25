// Elenco: moldes prontos (feitos uma vez e guardados) e as cores de cada intérprete.

import { paleta } from "../nucleo/materia.js";
import * as corpos from "./corpos.js";

const OSSOS = {
  maestro: corpos.ossosDoMaestro, a: corpos.ossosDeA, b: corpos.ossosDeB, nair: corpos.ossosDeNair, tome: corpos.ossosDeTome,
  mao: corpos.ossosDaMao, metal: () => corpos.ossosDaColher(false), madeira: () => corpos.ossosDaColher(true),
  pauta: () => ossosDaPauta(), mesa: () => ossosDaMesa(),
};
const feitos = new Map();

/** O molde de alguém com n grãos. k encolhe ou aumenta os raios (a mão é feita em escala própria). */
export function interprete(nome, n, k = 1) {
  const chave = `${nome}|${n}|${k}`;
  if (!feitos.has(chave)) {
    const ossos = OSSOS[nome]().map((o) => (k === 1 ? o : { ...o, ra: o.ra * k, rb: o.rb * k, comprimento: (o.comprimento ?? 0.3) * k }));
    feitos.set(chave, corpos.molde(ossos, n, nome.length * 7 + n));
  }
  return feitos.get(chave);
}

// pele, tecido, tecido escuro, cabelo, brilho, adereço
export const CORES = {
  maestro: paleta("#ffd6a8", "#e8963a", "#8a5226", "#8a4a20", "#fff6e2", "#ffffff"),
  a: paleta("#ffd9bd", "#ff4a78", "#c01f52", "#8a2a40", "#ffc9d5", "#ffffff"),
  b: paleta("#ffe8d2", "#e4eaff", "#4f5fd8", "#8a90d0", "#ffffff", "#ffffff"),
  nair: paleta("#ffbe8c", "#5b93c4", "#e8436a", "#7a4a40", "#ffeedd", "#dff2ff"),
  tome: paleta("#c4835a", "#cdbb86", "#6a6048", "#5a4038", "#ff5a7c", "#f0fbff"),
  mao: paleta("#ffab6e", "#4f86b4", "#ffc48f"),
  metal: paleta("#b4d2e4", "#ffffff", "#7fa3bc"),
  madeira: paleta("#d99a5c", "#8a5228", "#a86e3a"),
  pauta: paleta("#ffc36a", "#fff0cf", "#ff8f4a"),
  mesa: paleta("#c98a52", "#ffd9a0", "#fff2d0"),
};

// ---------- a pauta: cinco cordas de luz e as notas que correm nelas ----------
const TRECHOS = 7;
function ossosDaPauta() {
  const l = [];
  for (let c = 0; c < 5; c++) for (let i = 0; i < TRECHOS; i++) l.push({ a: c * 8 + i, b: c * 8 + i + 1, ra: 0.007, rb: 0.007, comprimento: 0.6, cor: 0, peso: 4, tam: 0.85, tom: 0.9 });
  for (const [c, i] of [[0, 2], [3, 1], [1, 4], [4, 5], [2, 6], [2, 3], [0, 5]]) l.push({ a: c * 8 + i, b: c * 8 + i, ra: 0.055, rb: 0.055, comprimento: 0.01, cor: 1, peso: 5, tom: 1.5 });
  return l;
}
export function poseDaPauta(t, saida, { largura = 3.8, y = 1.2, z = -0.5, forca = 1 } = {}) {
  for (let c = 0; c < 5; c++) for (let i = 0; i < 8; i++) {
    const u = i / 7 - 0.5;
    const k = c - 2;
    const j = (c * 8 + i) * 3;
    saida[j] = u * largura;
    saida[j + 1] = y + k * (0.07 + 0.13 * (0.5 + u)) + 0.2 * Math.sin(u * 4.2 + t * 0.35) + forca * 0.05 * Math.sin(u * (7 + k) - t * (1.5 + 0.2 * k) + k * 2);
    saida[j + 2] = z + 0.7 * u * u * 2 + 0.1 * Math.sin(t * 0.7 + u * 3);
  }
  return saida;
}

// ---------- a mesa de adereços, com a lâmpada que pende sobre ela ----------
function ossosDaMesa() {
  return [
    { a: 0, b: 1, ra: 0.02, rb: 0.02, comprimento: 1, cor: 0, peso: 0.4 }, // coluna
    { a: 1, b: 2, ra: 0.62, rb: 0.62, comprimento: 1, pontas: false, perfil: (t) => Math.sqrt(t), cor: 0, peso: 1.6, tom: (t) => 0.4 + 0.5 * (1 - t) }, // tampo
    { a: 2, b: 2, ra: 0.62, rb: 0.62, comprimento: 0.1, cor: 1, peso: 0.001 },
    { a: 3, b: 4, ra: 0.045, rb: 0.2, comprimento: 0.3, cor: 1, peso: 3.4, pontas: false, tom: 1.2 }, // cúpula
    { a: 5, b: 3, ra: 0.005, rb: 0.005, comprimento: 1, cor: 1, peso: 4, tom: 0.5, tam: 0.7 }, // fio
    { a: 6, b: 6, ra: 0.05, rb: 0.05, comprimento: 0.02, cor: 2, peso: 9, tom: 2.6 }, // a lâmpada acesa
  ];
}
