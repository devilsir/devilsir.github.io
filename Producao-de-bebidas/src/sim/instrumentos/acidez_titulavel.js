// Acidez titulável total (DID – estequiometria; roteiro específico não existe nas referências).
import { acidezTitulavelMeqL, round } from '../chem.js';
import { InstrumentoBase } from './base.js';

export class AcidezTitulavel extends InstrumentoBase {
  constructor(seed, bureta) {
    super('Acidez titulável', seed);
    this.b = bureta;
    this.etapa = 'inicio';
    this.aliquota = 10;
    this.resultados = []; // { vol, meqL, valido, amostraId }
    this.branco = null;
  }

  passos() {
    const b = this.b;
    const e = b.erlen;
    return [
      this.passo('encher', 'Encher e zerar a bureta (NaOH 0,1 N)', true),
      this.passo('branco', 'Preparar branco: 50 mL água destilada + 3 gotas fenolftaleína', !e, 'Retire o erlenmeyer atual.'),
      this.passo('aliquota', `Pipeta volumétrica: ${this.aliquota} mL (trocar)`, !e, 'Retire o erlenmeyer atual.'),
      this.passo('pipetar', `Pipetar ${this.aliquota} mL da amostra + 50 mL de água no erlenmeyer`, !e && !!this.amostra, !this.amostra ? 'Selecione uma amostra.' : 'Retire o erlenmeyer atual.'),
      this.passo('fenol', 'Adicionar 3 gotas de fenolftaleína', e && !e.fenol, 'Prepare o erlenmeyer.'),
      this.passo('ler_ini', 'Anotar volume inicial (menisco)', b.leituraInicial == null && b.nivel > 0, 'Encha a bureta.'),
      this.passo('fluxo', 'Torneira: fluxo (0,50 mL)', e && b.nivel > 0, 'Prepare o erlenmeyer e encha a bureta.'),
      this.passo('gota', 'Torneira: gota a gota (0,05 mL)', e && b.nivel > 0, 'Prepare o erlenmeyer e encha a bureta.'),
      this.passo('ler_fim', 'Anotar volume final e calcular', e && b.leituraInicial != null && b.dispensado > 0, 'Anote o volume inicial e titule.'),
      this.passo('descartar', 'Descartar e lavar o erlenmeyer', !!e, ''),
    ];
  }

  executar(id) {
    const b = this.b;
    switch (id) {
      case 'encher':
        return b.encher();
      case 'branco':
        return b.prepararErlen({ meqAcido: 0.004, volML: 50, origem: 'branco', texto: 'Branco: água destilada no erlenmeyer.' });
      case 'aliquota': {
        const ops = [5, 10, 25];
        this.aliquota = ops[(ops.indexOf(this.aliquota) + 1) % 3];
        return this.nota(`Pipeta de ${this.aliquota} mL.`);
      }
      case 'pipetar': {
        if (!this.amostra.consumir(this.aliquota)) return this.nota('Amostra insuficiente para nova alíquota (recolete).');
        const p = this.amostra.props;
        const meq = (p.taMeqL * this.aliquota) / 1000;
        const co2meq = ((p.co2Add + p.co2Ferm) / 44) * 2 * (this.aliquota / 1000) * 0.5; // CO2 dissolvido também consome base (DID)
        return b.prepararErlen({
          meqAcido: meq,
          co2meq,
          volML: this.aliquota + 50,
          origem: 'amostra',
          amostraId: this.amostra.id,
          aliquotaML: this.aliquota,
          texto: `Alíquota de ${this.aliquota} mL da ${this.amostra.id} + 50 mL de água.`,
        });
      }
      case 'fenol':
        b.erlen.fenol = true;
        return this.nota('3 gotas de fenolftaleína.');
      case 'ler_ini':
        b.leituraInicial = b.leituraMenisco;
        return this.nota(`Volume inicial: ${b.leituraInicial.toFixed(2)} mL.`);
      case 'fluxo':
        b.gotejar(0.5);
        return this.nota(`Escoado 0,50 mL; cor: ${b.cor().texto}.`);
      case 'gota':
        b.gotejar(0.05);
        return this.nota(`1 gota; cor: ${b.cor().texto}.`);
      case 'ler_fim':
        return this.calcular();
      case 'descartar':
        b.erlen = null;
        b.dispensado = 0;
        b.leituraInicial = b.nivel > 0 ? b.leituraMenisco : null;
        return this.nota('Erlenmeyer descartado e lavado.');
      default:
        return '';
    }
  }

  calcular() {
    const b = this.b;
    const e = b.erlen;
    const vFinal = b.leituraMenisco;
    const v = round(vFinal - b.leituraInicial, 2);
    const erros = [];
    const cor = b.cor();
    if (!e.fenol) erros.push('sem indicador: ponto final invisível');
    if (cor.rosa === 0) erros.push(b.nivel < 0.05 ? 'bureta esvaziou antes do ponto final (use alíquota menor)' : 'titulação interrompida antes do ponto final');
    if (cor.rosa >= 0.55) erros.push('ponto final ultrapassado (rosa intenso)');
    if (e.origem === 'branco') {
      this.branco = v;
      return { tipo: 'branco', valor: v, unidade: 'mL', erros, valido: erros.length === 0, texto: `Branco: ${v.toFixed(2)} mL` };
    }
    const vc = v - (this.branco ?? 0);
    const meqL = acidezTitulavelMeqL(vc, b.N, e.aliquotaML);
    const res = { vol: v, meqL, valido: erros.length === 0, amostraId: e.amostraId };
    this.resultados.push(res);
    const validos = this.resultados.filter((x) => x.valido && x.amostraId === e.amostraId);
    const dup = validos.length >= 2 ? Math.abs(validos.at(-1).meqL - validos.at(-2).meqL) <= Math.max(1, 0.03 * meqL) : false;
    if (this.branco == null) erros.push('sem branco descontado');
    return {
      tipo: 'acidez titulável',
      amostraId: e.amostraId,
      valor: round(meqL, 1),
      unidade: 'meq/L',
      vol: v,
      vInicial: b.leituraInicial,
      vFinal,
      calculo: `(${v.toFixed(2)} − ${(this.branco ?? 0).toFixed(2)}) mL × 0,1 N × 1000 / ${e.aliquotaML} mL = ${round(meqL, 1)} meq/L`,
      duplicataOK: dup,
      erros,
      valido: erros.length === 0,
      sintomas: [cor.texto],
      verdadeiro: round(this.amostra?.props.taMeqL ?? 0, 1),
      texto: `${round(meqL, 1)} meq/L${dup ? ' (duplicata concordante)' : ''}`,
    };
  }
}
