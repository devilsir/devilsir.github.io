// Cálculos e tabelas das referências. Funções puras (testadas em Node: tests/*.test.mjs).
// Cada constante indica a origem: REF = valor da referência; DID = aproximação didática; ver data/matriz.js.
import { DENSIDADE_ALCOOL } from './tabela_densidade_alcool.js';

export const round = (x, d = 2) => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : x);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/** Interpolação linear numa tabela [[x,y],...] ordenada por x crescente. Fora da faixa: null. */
export function interp(table, x) {
  if (x < table[0][0] || x > table[table.length - 1][0]) return null;
  for (let i = 1; i < table.length; i++) {
    const [x0, y0] = table[i - 1], [x1, y1] = table[i];
    if (x <= x1) return x1 === x0 ? y0 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return null;
}

// ---------- Diluição (REF: aula prática 1, Eq. 1; PRÁTICA cachaça; Lista 1) ----------
/** C1·V1 = C2·V2 → V2 */
export const diluir = (C1, V1, C2) => (C1 * V1) / C2;
/** Água a adicionar para levar V1 de C1 a C2 */
export const aguaParaDiluir = (C1, V1, C2) => diluir(C1, V1, C2) - V1;

// ---------- Cachaça (REF: PRÁTICA cachaça p.2; aula 4 p.21-22) ----------
/** Quantidade de cachaça = Y·(100/X); Y = litros de álcool no vinho; X = °GL desejado */
export function volumeCachaca(volVinhoL, glVinho, glAlvo) {
  const Y = (volVinhoL * glVinho) / 100;
  const fator = 100 / glAlvo;
  const total = Y * fator;
  return { alcoolL: Y, fator, total, cabeca: total * 0.1, coracao: total * 0.8, cauda: total * 0.1 };
}
/** Eficiência = (coração + cabeça + cauda) / esperado (aula 4 p.22) */
export const eficienciaDestilacao = (coracao, cabeca, cauda, esperado) => (coracao + cabeca + cauda) / esperado;

// ---------- Acidez volátil (REF: Protocolo AV, item 5) ----------
/** g ácido acético / 100 mL = n·N·Eq / (10·V) */
export function acidezVolatil({ n, N, V, Eq = 60 }) {
  return (n * N * Eq) / (10 * V);
}
/** g ácido acético / 100 mL de álcool anidro = A·100 / °GR */
export const acidezVolatilAlcoolAnidro = (A, GR) => (A * 100) / GR;

// ---------- Acidez titulável total (DID: estequiometria; roteiro específico ausente nas referências) ----------
/** meq/L = V_NaOH(mL) · N · 1000 / V_amostra(mL) – unidade usada na IN 34/2012 citada (UFPB) */
export const acidezTitulavelMeqL = (vNaOH, N, vAmostra) => (vNaOH * N * 1000) / vAmostra;
/** g/L expresso num ácido de equivalente-grama Eq (ex.: acético 60) */
export const acidezEmGL = (meqL, Eq) => (meqL * Eq) / 1000;

// ---------- Picnometria (REF: picnometria, Eq. 5.1 e Tabela 5.3) ----------
/** ρ20 = (ma − mp) / (mH2O − mp) */
export const densidadePicnometro = (mp, mH2O, ma) => (ma - mp) / (mH2O - mp);
const TAB_ALC_POR_RHO = DENSIDADE_ALCOOL.map(([pv, rho]) => [rho, pv]).reverse(); // rho crescente
export const alcoolPorDensidade = (rho) => interp(TAB_ALC_POR_RHO, rho);
export const densidadePorAlcool = (pv) => interp(DENSIDADE_ALCOOL, pv);

// Tabela 5.4 – massa específica da água × temperatura (REF; 27 °C lido como 0,9965: a fonte imprime "0,996").
export const AGUA_RHO_T = [[15, 0.9991], [16, 0.9989], [17, 0.9988], [18, 0.9986], [19, 0.9984], [20, 0.9982], [21, 0.998], [22, 0.9978], [23, 0.9975], [24, 0.9973], [25, 0.997], [26, 0.9968], [27, 0.9965], [28, 0.9962], [29, 0.9959], [30, 0.9956]];
export const rhoAgua = (T) => interp(AGUA_RHO_T, T);

// ---------- Chaptalização (REF: tabela chaptalização.pdf) ----------
// [°Babo, °Brix, álcool provável °GL, kg açúcar/100 L p/ 11 °GL, idem p/ 12 °GL]  (null = "-")
export const CHAPTALIZACAO = [
  [10.0, 10.8, 5.4, 10.0, 11.9], [10.5, 11.4, 5.7, 9.5, 11.3], [11.0, 12.4, 6.2, 8.6, 10.4], [11.5, 13.2, 6.6, 7.9, 9.7],
  [12.0, 13.8, 6.9, 7.4, 9.2], [12.5, 14.6, 7.3, 6.7, 8.4], [13.0, 15.6, 7.8, 5.8, 7.6], [13.5, 16.0, 8.0, 5.4, 7.2],
  [14.0, 16.8, 8.4, 4.7, 6.5], [14.5, 17.4, 8.7, 4.1, 5.9], [15.0, 18.2, 9.1, 3.4, 5.2], [15.5, 19.0, 9.5, 2.7, 4.5],
  [16.0, 19.8, 9.9, 2.0, 3.8], [16.5, 20.6, 10.3, 1.3, 3.1], [17.0, 21.6, 10.8, 0.4, 2.2], [17.5, 22.0, 11.0, null, 1.8],
  [18.0, 23.0, 11.5, null, 0.9], [18.5, 23.6, 11.8, null, 0.4], [19.0, 24.4, 12.2, null, null], [19.5, 25.2, 12.6, null, null],
  [20.0, 26.0, 13.0, null, null], [20.5, 26.8, 13.4, null, null], [21.0, 27.8, 13.9, null, null], [21.5, 28.4, 14.2, null, null],
  [22.0, 29.2, 14.6, null, null],
];
/** Consulta por °Brix (interpola entre linhas). alvo: 11 ou 12 (°GL). Retorna kg/100 L (0 se a tabela indica "-"). */
export function chaptalizacao(brix, alvo = 11) {
  const col = alvo === 12 ? 4 : 3;
  const rows = CHAPTALIZACAO;
  if (brix < rows[0][1]) return { foraDaTabela: true };
  if (brix > rows[rows.length - 1][1]) return { kg100L: 0, alcoolProvavel: rows[rows.length - 1][2], foraDaTabela: true };
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i];
    if (brix <= b[1]) {
      const t = (brix - a[1]) / (b[1] - a[1]);
      const ya = a[col] ?? 0, yb = b[col] ?? 0;
      return { kg100L: ya + (yb - ya) * t, alcoolProvavel: a[2] + (b[2] - a[2]) * t, babo: a[0] + (b[0] - a[0]) * t };
    }
  }
  return { foraDaTabela: true };
}
export const baboPorBrix = (brix) => interp(CHAPTALIZACAO.map((r) => [r[1], r[0]]), brix);

// Correção de leitura do mostímetro de Babo pela temperatura (REF: Indupropil p.1)
export const BABO_CORRECAO_T = [[14, -0.3], [16, -0.2], [18, -0.1], [20, 0], [22, 0.1], [24, 0.2], [26, 0.3], [28, 0.4], [30, 0.5], [32, 0.6]];
export const correcaoBabo = (T) => interp(BABO_CORRECAO_T, clamp(T, 14, 32));

// Estimativa por densímetro: (OG − FG)·0,133 com densidades no formato 1100 (REF: Indupropil p.1)
export const abvPorDensidades = (OG, FG) => (OG - FG) * 0.133;

// ---------- Cerveja: priming (REF: SIA p.7; slides p.105) ----------
export const PRIMING = { sacaroseG: 280, aguaML: 400, mlPor100mL: 1 };
export function priming(volCervejaL) {
  const mlSolucao = (volCervejaL * 1000 * PRIMING.mlPor100mL) / 100;
  return { mlSolucao, gSacarose: (mlSolucao * PRIMING.sacaroseG) / PRIMING.aguaML };
}

// ---------- Refrigerante (REF: aula refrigerantes, imagens 13-14 e 55) ----------
export const XAROPE_BEBIDA_BRIX = [[52.4, 10.45], [52.5, 10.47], [52.6, 10.5], [52.7, 10.52], [52.8, 10.54], [52.9, 10.57], [53.0, 10.59], [53.1, 10.62], [53.2, 10.64], [53.3, 10.66], [53.4, 10.69], [53.5, 10.71]];
export const bebidaBrixPorXarope = (brixXarope) => interp(XAROPE_BEBIDA_BRIX, brixXarope);
/** CO2 dissolvido em água a 1 atm (cm³/100 cm³) × temperatura (°C) */
export const CO2_SOLUBILIDADE = [[0, 171.3], [1, 164.6], [2, 154.8], [3, 152.7], [4, 147.3], [5, 142.4], [10, 119.4], [15, 101.9], [20, 87.8]];
/** Volumes de CO2 dissolvidos no equilíbrio: tabela da fonte × pressão absoluta (lei de Henry: DID). */
export function volumesCO2(T, pAbsAtm) {
  const s = interp(CO2_SOLUBILIDADE, clamp(T, 0, 20));
  return (s / 100) * pAbsAtm;
}
/** Diluição xarope:água (ex.: 5:1 → 1 parte de xarope + 5 de água). Brix por balanço de massa (DID: densidades aproximadas). */
export function brixMistura(brixXarope, partesAgua) {
  const rhoX = rhoSolucaoAcucar(brixXarope);
  const massaSol = brixXarope / 100 * rhoX; // kg sólidos por L de xarope
  const massaTot = rhoX + partesAgua * 0.9982;
  return (massaSol / massaTot) * 100;
}

// ---------- Relações açúcar/álcool (DID, com coeficiente da referência quando houver) ----------
/** ρ (kg/L) aproximada de solução de sacarose pelo °Brix (DID: ajuste linear-quadrático) */
export const rhoSolucaoAcucar = (brix) => 0.9982 + 0.00386 * brix + 0.0000146 * brix * brix;
/** g/L de açúcar a partir de °Brix real */
export const acucarGLPorBrix = (brix) => brix * 10 * rhoSolucaoAcucar(brix);
export const brixPorAcucarGL = (gL) => {
  let b = gL / 10;
  for (let i = 0; i < 6; i++) b = gL / (10 * rhoSolucaoAcucar(b));
  return b;
};
/** "16 – 17 g de açúcar devem resultar em 1 g de álcool" (REF: Indupropil p.1; usado como g/L → 1 % v/v) */
export const G_ACUCAR_POR_GL = 16.5;
/** massa de etanol (g/L) a partir de % v/v (ρ etanol 0,789: DID) */
export const etanolGL = (pv) => pv * 7.89;
/** CO2 formado (g/L) a partir do etanol formado – estequiometria glicose → 2 CO2 + 2 etanol (aula 3 p.2) */
export const co2PorEtanol = (etanolG) => (etanolG * 44.01) / 46.07;
/** Leitura aparente do refratômetro em meio alcoólico (DID: o etanol desloca o índice de refração) */
export const brixAparente = (brixReal, pv) => brixReal + 0.45 * pv;
/** Massa específica relativa (20/20) de mosto/bebida: álcool pela Tabela 5.3 + contribuição do açúcar (DID) */
export function densidadeBebida(brixReal, pv) {
  const base = densidadePorAlcool(clamp(pv, 0, 100)) ?? 1;
  return base + (rhoSolucaoAcucar(brixReal) - 0.9982);
}

// ---------- ABValuer (REF: manual LT2203, cap. 2, 5 e 6) ----------
export const ABV_PADROES_ML = { 0: 0, 0.2: 2.1, 0.5: 5.3, 1.0: 10.7, 2.0: 21.7 }; // mL de álcool 92,8° INPM por litro
export function abvFatorDiluicao(esperado) {
  if (esperado <= 2) return { fator: 1, amostraML: 150, aguaML: 0, faixa: '0–2 %: medição direta' };
  if (esperado <= 20) return { fator: 10, amostraML: 15, aguaML: 135, faixa: '2–20 %: 1:10' };
  return { fator: 100, amostraML: 1.5, aguaML: 148.5, faixa: '20–45 %: 1:100' };
}

// ---------- Lavoura (REF: aula 2 p.23; Lista 1) ----------
export const RENDIMENTO_CANA = { tPorHa: 70, litrosCaldoPorT: 600, litrosCachaca47PorT: 85 };
