// Bureta de 10 mL graduada em 1/20 mL, NaOH 0,1 N, fenolftaleína 1 % (Protocolo AV, item 3).
// Compartilhada entre AcidezTitulavel e AcidezVolatil.
import { round } from '../chem.js';
import { InstrumentoBase } from './base.js';

export class Bureta extends InstrumentoBase {
  constructor(seed) {
    super('Bureta', seed);
    this.cap = 10;
    this.N = 0.1;
    this.nivel = 0; // mL de NaOH dentro (0 = vazia)
    this.leituraInicial = null; // registrada pelo aluno
    this.dispensado = 0;
    this.erlen = null; // { meqAcido, volML, fenol, origem, aliquotaML, amostraId, co2meq }
    this.torneira = 0; // 0 fechada, 1 gota, 2 fluxo
    this.historicoTit = [];
  }

  get leituraMenisco() {
    return round(this.cap - this.nivel, 2);
  }

  encher() {
    this.nivel = this.cap;
    this.dispensado = 0;
    this.leituraInicial = null;
    return this.nota('Bureta zerada com NaOH 0,1 N (menisco no 0,00 mL).');
  }

  prepararErlen(info) {
    this.erlen = { ...info, fenol: false, excesso: 0 };
    this.dispensado = 0;
    return this.nota(info.texto);
  }

  gotejar(ml) {
    if (!this.erlen) return this.nota('Sem erlenmeyer sob a bureta.');
    const v = Math.min(ml, this.nivel);
    this.nivel -= v;
    this.dispensado += v;
    return v;
  }

  cor() {
    if (!this.erlen || !this.erlen.fenol) return { rosa: 0, texto: 'incolor' };
    const meqBase = this.dispensado * this.N;
    const exc = meqBase - (this.erlen.meqAcido + (this.erlen.co2meq || 0));
    if (exc <= -0.004) return { rosa: 0, texto: 'incolor' };
    if (exc < 0.004) return { rosa: 0.25, texto: 'rosa muito claro, persistente' };
    if (exc < 0.03) return { rosa: 0.55, texto: 'rosa' };
    return { rosa: 1, texto: 'rosa intenso (ponto final ultrapassado)' };
  }

  pontoFinalUltrapassado() {
    return this.cor().rosa >= 0.55;
  }
}
