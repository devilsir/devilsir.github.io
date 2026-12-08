// Célula de processo (sem 3D): vasos, linhas (bomba + válvulas), aquecimento, agitação, dosagens.
// A transferência só acontece com bomba ligada (se houver), TODAS as válvulas abertas, líquido na sucção e espaço no destino.
import { clamp, round, rhoSolucaoAcucar } from './chem.js';

export const PROPS_AGUA = { brix: 0, abv: 0, pH: 7.0, taMeqL: 0.4, avG100: 0, tempC: 22, co2Add: 0, co2Ferm: 0, o2mgL: 8, amido: 0, turbidez: 0, cor: '#cfe8ff', leveduraViab: 0, contaminacao: 0, so2mgL: 0, malico: 0, cabecaRel: 0, caudaRel: 0 };

const INTENSIVAS = ['brix', 'abv', 'taMeqL', 'avG100', 'tempC', 'co2Add', 'co2Ferm', 'o2mgL', 'amido', 'turbidez', 'leveduraViab', 'leveduraNutricao', 'leveduraCelulasMl', 'leveduraBrotamento', 'lamaSedimentadaL', 'esteresRel', 'glicerolGL', 'od600', 'contaminacao', 'so2mgL', 'malico', 'cabecaRel', 'caudaRel', 'diacetil', 'enzimasAtivas', 'naoFermentaveisGL', 'extratoPotencialBrix', 'idadeMeses'];

/** mistura propriedades por volume (pH pela média de [H+]) */
export function misturar(pa, va, pb, vb) {
  if (vb <= 0) return pa;
  if (va <= 0) return { ...pb };
  const r = { ...pa };
  const t = va + vb;
  for (const k of INTENSIVAS) {
    const a = pa[k] ?? 0, b = pb[k] ?? 0;
    r[k] = (a * va + b * vb) / t;
  }
  // °Brix é % em massa: mistura pela massa de cada parte
  const ma = va * rhoSolucaoAcucar(pa.brix ?? 0), mb = vb * rhoSolucaoAcucar(pb.brix ?? 0);
  r.brix = ((pa.brix ?? 0) * ma + (pb.brix ?? 0) * mb) / (ma + mb);
  const h = (10 ** -(pa.pH ?? 7) * va + 10 ** -(pb.pH ?? 7) * vb) / t;
  r.pH = -Math.log10(h);
  if (vb > va) r.cor = pb.cor;
  return r;
}

export class Celula {
  /**
   * spec.vasos: { id: { nome, cap (L), props?, vol?, camisa?, aquecedor?, agitador?, aberto?, setpoint? } }
   * spec.linhas: [{ id, de, para, bomba: true|false, valvulas: n, vazao (L/min), nome }]
   */
  constructor(spec, { tAmb = 25 } = {}) {
    this.spec = spec;
    this.tAmb = tAmb;
    this.vasos = {};
    for (const [id, v] of Object.entries(spec.vasos)) {
      this.vasos[id] = { id, nome: v.nome, cap: v.cap, vol: v.vol ?? 0, props: { ...PROPS_AGUA, ...(v.props || {}) }, aquecendo: false, potencia: 0, resfriando: false, setpoint: v.setpoint ?? 20, agitando: false, aberto: !!v.aberto, camisa: !!v.camisa, aquecedor: !!v.aquecedor, termostato: !!v.termostato, agitador: !!v.agitador, manometro: v.manometro, manometroMax: v.manometroMax, tetoTemp: v.tetoTemp, ...v.extra };
      this.vasos[id].props.volumeL = this.vasos[id].vol;
    }
    this.linhas = {};
    for (const l of spec.linhas || []) {
      this.linhas[l.id] = { ...l, bombaLigada: false, valv: Array.from({ length: l.valvulas ?? 1 }, () => false), vazaoAtual: 0, status: 'parada', transferido: 0 };
    }
    this.eventos = [];
  }
  ev(txt) { this.eventos.push(txt); if (this.eventos.length > 40) this.eventos.shift(); }
  vaso(id) { return this.vasos[id]; }
  nivel(id) { const v = this.vasos[id]; return v.cap ? v.vol / v.cap : 0; }
  /** estado detalhado da linha, explicando bloqueios */
  diagnostico(l) {
    const o = this.vasos[l.de], d = this.vasos[l.para];
    const fechadas = l.valv.map((x, i) => (!x ? `V${l.id}.${i + 1}` : null)).filter(Boolean);
    if (l.bomba && !l.bombaLigada) return { flui: false, status: fechadas.length ? 'parada' : 'parada (válvulas abertas, bomba desligada)' };
    if (fechadas.length) return { flui: false, status: l.bomba ? `BLOQUEADA: bomba ligada contra ${fechadas.join(', ')} fechada(s) — sem vazão` : `fechada (${fechadas.join(', ')})`, alerta: l.bomba };
    if (o.vol <= (o.minimo ?? 0) + 0.01) return { flui: false, status: o.minimo ? `sem líquido livre em ${o.nome} (o restante fica retido)` : `sem líquido em ${o.nome} (sucção vazia)`, alerta: l.bomba };
    if (d.vol >= d.cap - 0.01) return { flui: false, status: `${d.nome} cheio`, alerta: true };
    return { flui: true, status: 'transferindo' };
  }
  passo(dtMin) {
    const n = Math.max(1, Math.ceil(dtMin / 0.25));
    for (let i = 0; i < n; i++) this.subpasso(dtMin / n);
  }
  subpasso(dtMin) {
    for (const l of Object.values(this.linhas)) {
      const dg = this.diagnostico(l);
      const antes = l.status;
      l.status = dg.status; l.alerta = !!dg.alerta;
      if (antes !== l.status && dg.alerta) this.ev(`${l.nome || l.id}: ${l.status}`);
      if (!dg.flui) { l.vazaoAtual = 0; continue; }
      const o = this.vasos[l.de], d = this.vasos[l.para];
      let dv = Math.min(l.vazao * dtMin, o.vol - (o.minimo ?? 0), d.cap - d.vol);
      if (l.meta != null) dv = Math.min(dv, Math.max(0, l.meta - l.transferido));
      d.props = misturar(d.props, d.vol, o.props, dv);
      o.vol -= dv; d.vol += dv; l.transferido += dv;
      o.props.volumeL = o.vol; d.props.volumeL = d.vol;
      l.vazaoAtual = dv / Math.max(dtMin, 1e-6);
      if (l.meta != null && l.transferido >= l.meta - 1e-9) { l.bombaLigada = false; l.vazaoAtual = 0; this.ev(`${l.nome || l.id}: corte automático do hidrômetro em ${round(l.meta, 2)} L`); l.meta = null; }
    }
    for (const v of Object.values(this.vasos)) {
      const p = v.props;
      if (v.vol <= 0) continue;
      const massa = Math.max(1, v.vol);
      const termostatoCorta = v.termostato && p.tempC >= v.setpoint;
      if (v.aquecendo && v.potencia > 0 && !termostatoCorta) p.tempC = Math.min(v.tetoTemp ?? 100, p.tempC + (v.potencia * 60 * dtMin) / massa);
      if (v.resfriando && !v.termostato) p.tempC += (v.setpoint - p.tempC) * (1 - Math.exp(-dtMin / Math.max(2, massa / 40)));
      if (!(v.aquecendo && !termostatoCorta) && !v.resfriando) p.tempC += (this.tAmb - p.tempC) * (1 - Math.exp(-dtMin / (300 + massa)));
      if (v.agitando) p.turbidez = clamp(p.turbidez + 0.02 * dtMin, 0, 100);
      else if (!v.agitando && p.turbidez > 0 && v.decanta) p.turbidez = Math.max(0, p.turbidez - 0.08 * dtMin);
    }
  }
  /** dosagem de um ingrediente num vaso (efeito definido pela etapa) */
  dosar(id, efeito, qtd) {
    const v = this.vasos[id];
    efeito(v, qtd);
    v.props.volumeL = v.vol;
  }
  /** adiciona volume de água ao vaso */
  adicionarAgua(id, L, props = PROPS_AGUA) {
    const v = this.vasos[id];
    const add = Math.min(L, v.cap - v.vol);
    v.props = misturar(v.props, v.vol, props, add);
    v.vol += add; v.props.volumeL = v.vol;
    return add;
  }
  resumo() {
    return Object.values(this.vasos).map((v) => `${v.nome}: ${round(v.vol, 1)} L`).join(' · ');
  }
}
