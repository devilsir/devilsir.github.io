// Modelos de processo (didáticos). Faixas e alvos vêm das referências; as curvas são aproximações didáticas.
import { G_ACUCAR_POR_GL, acucarGLPorBrix, brixPorAcucarGL, etanolGL, co2PorEtanol, clamp, volumesCO2 } from './chem.js';
import { obterCepa, CONTAMINANTES } from './leveduras.js';

// ---------------- Fermentação alcoólica ----------------
// perfil: { rMax (g/L/h de açúcar), Ks, tMin, tMax (faixa ótima °C), pHmin, pHmax, abvMax }
export const PERFIS_FERMENTACAO = {
  // cachaça: 26–32 °C (PRÁTICA cachaça); ~24 h até ~0 °Brix (PRÁTICA cachaça; Relatório 2)
  cachaca: { rMax: 13, Ks: 5, tMin: 26, tMax: 32, pHmin: 4.0, pHmax: 5.0, abvMax: 12 },
  // vinho: 20–25 °C (Indupropil p.2)
  vinho: { rMax: 3.2, Ks: 10, tMin: 20, tMax: 25, pHmin: 3.0, pHmax: 4.0, abvMax: 14.5 },
  // cerveja ale 18–22 °C, ~5 dias (SIA p.6-7)
  cerveja: { rMax: 1.6, Ks: 6, tMin: 18, tMax: 22, pHmin: 4.0, pHmax: 5.6, abvMax: 9 },
  // hidromel: 10 dias a temperatura ambiente (apostila hidromel)
  hidromel: { rMax: 1.4, Ks: 8, tMin: 18, tMax: 26, pHmin: 3.7, pHmax: 4.5, abvMax: 14 },
  // uísque: 20 °C, 2–5 dias (aula whisky p.41)
  uisque: { rMax: 1.4, Ks: 6, tMin: 18, tMax: 25, pHmin: 4.0, pHmax: 5.8, abvMax: 10 },
  // priming na garrafa (refermentação)
  priming: { rMax: 0.09, Ks: 0.5, tMin: 18, tMax: 25, pHmin: 3.5, pHmax: 5.6, abvMax: 16 },
};

function fatorTemp(T, p) {
  if (T >= p.tMin && T <= p.tMax) return 1;
  if (T < p.tMin) return clamp(1 - (p.tMin - T) * 0.09, 0.05, 1);
  // acima do ótimo: ainda fermenta, mas estressa levedura (DID)
  return clamp(1 - (T - p.tMax) * 0.06, 0.1, 1);
}

/**
 * Avança a fermentação de um lote líquido por dtH horas.
 * cond: { fechado (garrafa: retém CO2), resfriamento (bool), tempAmb, contaminanteO2 }
 * retorna { consumoGL, co2Liberado_gL_h, calor }
 */
export function passoFermentacao(lot, dtH, perfil, cond = {}) {
  const p = lot.props;
  const cepa = obterCepa(p.leveduraCepa);
  const agente = CONTAMINANTES[p.contaminanteTipo || 'nenhum'] || CONTAMINANTES.nenhum;
  const nut = clamp(p.leveduraNutricao ?? 0.85, 0.35, 1.15);
  const gen = p.leveduraGeracao ?? 1;
  // Combina faixa do estilo da bebida com as características biológicas da cepa escolhida!
  const tMinEf = (perfil.tMin + cepa.tMin) * 0.5;
  const tMaxEf = (perfil.tMax + cepa.tMax) * 0.5;
  const abvMaxEf = Math.min(perfil.abvMax * 1.35, cepa.abvMax);
  const perfilEf = { ...perfil, tMin: tMinEf, tMax: tMaxEf, abvMax: abvMaxEf };

  const subH = Math.max(1, Math.ceil(dtH / 0.5));
  const h = dtH / subH;
  let consumoTot = 0, co2Tot = 0;
  for (let i = 0; i < subH; i++) {
    const S = acucarGLPorBrix(p.brix) - (p.naoFermentaveisGL ?? 0);
    if (S <= 0.05 || p.leveduraViab <= 0.001) {
      if (S <= 0.05) {
        p.leveduraFase = 'Estacionária / Floculação';
        p.leveduraBrotamento = Math.max(2, (p.leveduraBrotamento ?? 10) * Math.exp(-0.15 * h));
        // Sedimentação da "lama" ativa no fundo cônico ao terminar o açúcar!
        const volL = p.volumeL || 50;
        p.lamaSedimentadaL = clamp((p.lamaSedimentadaL ?? 0) + volL * 0.004 * cepa.floculacao * h, 0, volL * 0.14);
        p.turbidez = Math.max(4, p.turbidez - 1.8 * cepa.floculacao * h);
      }
      break;
    }
    const fT = fatorTemp(p.tempC, perfilEf);
    const fpH = p.pH < Math.min(perfil.pHmin, cepa.pHmin) - 0.5 ? 0.52 : 1;
    const fEt = clamp(1 - p.abv / abvMaxEf, 0, 1);
    const fOsmo = p.brix > cepa.brixMax ? clamp(1 - (p.brix - cepa.brixMax) * 0.06, 0.35, 1) : 1;
    const fCont = 1 - 0.58 * (p.contaminacao ?? 0);
    const fNut = 0.65 + 0.38 * nut;
    const fGen = gen >= 2 && gen <= 4 ? 1.06 : gen >= 6 ? 0.82 : 1.0;

    let r = perfil.rMax * cepa.velRel * fT * fpH * fEt * fOsmo * fCont * fNut * fGen * p.leveduraViab * (S / (perfil.Ks + S));
    r = Math.min(r, S / h);
    const dS = r * h;
    consumoTot += dS;
    const novoAcucar = acucarGLPorBrix(p.brix) - dS;
    p.brix = Math.max(0, brixPorAcucarGL(novoAcucar));

    // Produção de álcool real influenciada pelo rendimento da cepa e perda por desvio bacteriano!
    const desvioContam = 1 - 0.25 * (p.contaminacao ?? 0);
    const dAbv = (dS / G_ACUCAR_POR_GL) * cepa.rendimentoEtanol * desvioContam;
    p.abv += dAbv;
    const co2 = co2PorEtanol(etanolGL(dAbv));
    co2Tot += co2;
    if (cond.fechado) p.co2Ferm += co2;
    else p.co2Ferm = Math.max(p.co2Ferm, volumesCO2(clamp(p.tempC, 0, 20), 1) * 1.977);

    // Subprodutos bioquímicos específicos da cepa (ésteres, glicerol, diacetil, málico, cabeça/cauda)
    p.esteresRel = clamp((p.esteresRel ?? 0) + dS * 0.008 * cepa.esteres, 0, 10);
    p.glicerolGL = clamp((p.glicerolGL ?? 0) + dS * 0.032 * cepa.glicerol, 0, 18);
    p.diacetil = clamp((p.diacetil ?? 0) + dS * 0.004 * cepa.diacetilFator + (p.contaminacao ?? 0) * agente.impactoDiacetil * 0.08 * h, 0, 5);
    p.cabecaRel = clamp((p.cabecaRel ?? 0) + dS * 0.0012 * cepa.cabecaFator, 0, 5);
    p.caudaRel = clamp((p.caudaRel ?? 0) + dS * 0.0014 * cepa.caudaFator, 0, 5);
    if (p.malico > 0 && cepa.malicoConsumo > 0) {
      p.malico = Math.max(0, p.malico - dS * 0.006 * cepa.malicoConsumo);
    }

    // Crescimento populacional celular (×10^6 cél/mL), taxa de brotamento, fase biológica e OD600!
    const capCel = 165 * nut * (1 - 0.35 * (p.contaminacao ?? 0));
    const celAt = p.leveduraCelulasMl || 24;
    const mu = 0.24 * fT * fEt * fOsmo * nut * (S / (perfil.Ks + S));
    const dCel = celAt * mu * (1 - celAt / Math.max(30, capCel)) * h;
    p.leveduraCelulasMl = clamp(celAt + dCel, 5, 240);
    p.leveduraBrotamento = clamp((cepa.morfologia.brotamentoBase * 100) * fT * fEt * (S / (12 + S)) * 1.25, 2, 68);
    p.leveduraFase = fEt < 0.15 ? 'Estresse alcoólico' : dCel > 1.2 ? 'Exponencial (Log)' : 'Fermentação ativa';
    const volL = p.volumeL || 50;
    p.lamaSedimentadaL = clamp((p.lamaSedimentadaL ?? 0) + volL * 0.0012 * cepa.floculacao * h * (1 - fEt * 0.5), 0, volL * 0.14);

    // Acidificação natural + impacto de contaminantes (Lactobacillus / Pediococcus / Acetobacter / Levulia)
    p.pH = Math.max(Math.min(perfil.pHmin, cepa.pHmin) - 0.85, p.pH - (0.0009 * r + (p.contaminacao ?? 0) * agente.impactoTA * 0.025) * h);
    p.taMeqL += (0.006 * r + (p.contaminacao ?? 0) * agente.impactoTA * 1.6 + (cepa.malicoConsumo < 0 ? 0.015 * r : 0)) * h;

    // Calor metabólico da fermentação
    if (!cond.fechado) {
      const amb = cond.tempAmb ?? 25;
      const alvo = cond.setpoint ?? amb;
      p.tempC += 0.09 * r * h;
      if (cond.resfriamento) p.tempC += (alvo - p.tempC) * Math.min(1, 0.5 * h);
      else p.tempC += (amb - p.tempC) * Math.min(1, 0.05 * h);
    }

    // Turbidez + densidade óptica OD600 (espectrofotômetro!)
    p.turbidez = clamp(p.turbidez + (0.36 * r - 0.12 * cepa.floculacao) * h + (p.contaminacao ?? 0) * 1.2 * h, 0, 100);
    p.od600 = clamp(0.12 + p.leveduraCelulasMl * 0.0135 + (p.contaminacao ?? 0) * 0.85, 0.05, 3.2);

    // Acidez volátil + crescimento de contaminação se O2 alto, temperatura alta ou falta de sanitização!
    p.avG100 += dS * 0.00028 * cepa.avFator;
    const riscoAc = (p.o2mgL > 2 ? 0.0024 : 0) + (p.tempC > cepa.tMax + 2 ? 0.004 : 0) + (p.contaminacao ?? 0) * (0.004 + agente.impactoAV * 0.25);
    p.avG100 += riscoAc * h * 0.01;
    if ((p.contaminacao ?? 0) > 0.05 && (p.tempC > 26 || p.o2mgL > 1.5 || p.pH > 4.4)) {
      p.contaminacao = clamp(p.contaminacao + (0.008 + (p.sanitizado === false ? 0.012 : 0)) * h * (cepa.killer ? 0.6 : 1), 0, 1);
    }
    if (p.tempC > cepa.tMax + 4 || p.abv > abvMaxEf * 0.96) {
      p.leveduraViab = Math.max(0.05, p.leveduraViab - 0.018 * h);
    }
    p.o2mgL = Math.max(0, p.o2mgL - 1.5 * h);
  }
  return { consumoGL: consumoTot, co2gL: co2Tot, taxa: consumoTot / Math.max(dtH, 1e-6) };
}

// ---------------- Mosturação (enzimas do malte) ----------------
// Rampa SIA p.9: 45 °C (proteases), 67 °C (β-amilase), 72 °C (α-amilase), 76 °C (inativação).
// Lista 2 (apoio): aquecimento a 75 °C no lugar de 66 °C → iodo positivo.
export function passoMostura(lot, dtMin) {
  const p = lot.props;
  const T = p.tempC;
  // desnaturação: acima de ~74 °C as enzimas perdem atividade rapidamente (DID)
  if (T >= 74) p.enzimasAtivas = Math.max(0, p.enzimasAtivas - 0.05 * dtMin * (T - 73));
  let k = 0;
  if (T >= 60 && T < 70) k = 0.045; // β-amilase: açúcares fermentescíveis
  else if (T >= 70 && T < 76) k = 0.03; // α-amilase: dextrinas (menos fermentescível)
  else if (T >= 50 && T < 60) k = 0.004;
  k *= p.enzimasAtivas;
  const conv = p.amido * (1 - Math.exp(-k * dtMin));
  p.amido = Math.max(0, p.amido - conv);
  const potencial = p.extratoPotencialBrix ?? 14;
  const ganho = conv * potencial;
  p.brix += ganho;
  if (T >= 70) p.naoFermentaveisGL = (p.naoFermentaveisGL ?? 0) + ganho * 10 * 0.45;
  else p.naoFermentaveisGL = (p.naoFermentaveisGL ?? 0) + ganho * 10 * 0.18;
  return conv;
}

// ---------------- Destilação em alambique / coluna ----------------
// Frações: cabeça 10 %, coração 80 %, cauda 10 % (aula 4 p.4; PRÁTICA cachaça p.2)
// Equilíbrio líquido-vapor etanol-água simplificado: y = Kx/(1+(K−1)x) com K efetivo (DID).
export function teorVapor(abvLiq, pratos = 0, deflegmador = false) {
  const x = clamp(abvLiq / 100, 0, 0.98);
  let K = 32 + pratos * 10 + (deflegmador ? 10 : 0);
  const y = (K * x) / (1 + (K - 1) * x);
  return clamp(y * 100, 0, pratos > 0 ? 96 : 92);
}
export function temperaturaEbulicao(abv) {
  return 100 - 22 * (1 - Math.exp(-abv / 12)); // DID
}

/**
 * caldeira: { volL, abv, avG100, cabeca (rel), cauda(rel), tempC }
 * potencia 0..1 ; retorna { vazaoLh, abvSaida, tempVapor, cabecaSaida, caudaSaida, avSaida }
 */
export function passoDestilacao(caldeira, dtH, { potencia = 0, pratos = 0, deflegmador = false, resfriamentoOK = true }) {
  const out = { vazaoLh: 0, abvSaida: 0, volL: 0, etanolL: 0, cabeca: 0, cauda: 0, av: 0, tempVapor: caldeira.tempC, vapor: 0, perdaVapor: 0 };
  const Tb = temperaturaEbulicao(caldeira.abv);
  if (potencia <= 0 || caldeira.volL <= 0.02) {
    caldeira.tempC += (25 - caldeira.tempC) * Math.min(1, 0.3 * dtH);
    return out;
  }
  // aquecimento até a ebulição
  if (caldeira.tempC < Tb - 0.2) {
    caldeira.tempC = Math.min(Tb, caldeira.tempC + potencia * 700 * dtH / Math.max(1, caldeira.volL / 8) ** 0.5);
    out.tempVapor = caldeira.tempC;
    return out;
  }
  caldeira.tempC = Tb;
  const vazaoLh = potencia * 1.6 * Math.max(1, caldeira.volL / 8) ** 0.5; // L/h de destilado (escala didática)
  let vol = Math.min(vazaoLh * dtH, caldeira.volL * 0.98);
  const abvS = teorVapor(caldeira.abv, pratos, deflegmador);
  let etanol = (vol * abvS) / 100;
  const etanolCald = (caldeira.volL * caldeira.abv) / 100;
  if (etanol > etanolCald) { etanol = etanolCald; }
  // componentes de cabeça saem cedo; de cauda (ácidos voláteis etc.) crescem quando o teor cai
  const fracCab = clamp(caldeira.cabeca * 0.35 * dtH * potencia * 4, 0, caldeira.cabeca);
  caldeira.cabeca -= fracCab;
  const pesoCauda = (1 - abvS / 100) ** 2;
  const fracCau = clamp(caldeira.cauda * 0.08 * pesoCauda * dtH * potencia * 4, 0, caldeira.cauda);
  caldeira.cauda -= fracCau;
  const avOut = Math.min(caldeira.avG100 * (0.3 + 1.6 * pesoCauda), (caldeira.avG100 * caldeira.volL) / Math.max(vol, 1e-9));
  caldeira.avG100 = Math.max(0, (caldeira.avG100 * caldeira.volL - avOut * vol) / Math.max(1e-9, caldeira.volL - vol));
  // condensador sem água: parte do vapor não condensa (perda)
  const fracCond = resfriamentoOK ? 1 : 0.25;
  out.perdaVapor = vol * (1 - fracCond);
  caldeira.volL -= vol;
  caldeira.abv = caldeira.volL > 0 ? Math.max(0, ((etanolCald - etanol) / caldeira.volL) * 100) : 0;
  vol *= fracCond;
  etanol *= fracCond;
  Object.assign(out, { vazaoLh: vazaoLh * fracCond, abvSaida: abvS, volL: vol, etanolL: etanol, cabeca: fracCab * fracCond, cauda: fracCau * fracCond, av: avOut, tempVapor: Tb, vapor: 1 });
  return out;
}

/** receptor de fração: acumula volume e composição */
export function acumular(recep, saida) {
  const v0 = recep.volL;
  recep.volL += saida.volL;
  recep.etanolL += saida.etanolL;
  recep.cabeca += saida.cabeca;
  recep.cauda += saida.cauda;
  recep.avG100 = recep.volL > 0 ? (recep.avG100 * v0 + saida.av * saida.volL) / recep.volL : 0;
  recep.abv = recep.volL > 0 ? (recep.etanolL / recep.volL) * 100 : 0;
}
export const novoReceptor = (nome) => ({ nome, volL: 0, etanolL: 0, abv: 0, cabeca: 0, cauda: 0, avG100: 0 });

// ---------------- Carbonatação (CO2 adicionado) ----------------
// Processo a ~4 °C e sob pressão (aula refrigerantes, imagem 55); solubilidade × T da tabela da fonte.
export function passoCarbonatacao(lot, dtMin, { pManAtm, T }) {
  const p = lot.props;
  const pAbs = pManAtm + 1;
  const eq = volumesCO2(T, pAbs) * 1.977; // g/L (1 volume ≈ 1,977 g/L a 0 °C, 1 atm: DID)
  const k = 0.12; // contato no carbonatador (DID)
  p.co2Add += (eq - p.co2Add) * (1 - Math.exp(-k * dtMin));
  p.tempC += (T - p.tempC) * (1 - Math.exp(-0.2 * dtMin));
  return { equilibrio: eq };
}
/** volumes de CO2 totais de uma bebida (adicionado + de fermentação retido) */
export const volumesTotais = (props) => (props.co2Add + props.co2Ferm) / 1.977;
