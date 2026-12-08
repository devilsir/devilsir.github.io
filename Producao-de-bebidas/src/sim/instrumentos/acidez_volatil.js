// Acidez volátil por arraste a vapor (aparelho Cazenave-Ferré).
// Ref.: Protocolo AV (Tecnal) itens 4-5.
import { acidezVolatil, round } from '../chem.js';
import { InstrumentoBase } from './base.js';

export class AcidezVolatil extends InstrumentoBase {
  constructor(seed, bureta) {
    super('Acidez volátil (Cazenave-Ferré)', seed);
    this.b = bureta;
    this.reset();
  }

  reset() {
    this.s = {
      borbulhador: 0,
      amostraId: null,
      gerador: 0,
      conectado: false,
      aquecendo: false,
      ebulicao: false,
      arEliminado: false,
      torneiraVapor: 'aberta',
      destiladoML: 0,
      acidoColetado: 0,
      co2Coletado: 0,
      titulouDireto: false,
      tempo: 0,
    };
    this.acidoNaAmostra = 0;
  }

  passos() {
    const s = this.s;
    return [
      this.passo('amostra', 'Pipetar 10 mL da amostra no borbulhador', !s.borbulhador && !!this.amostra, !this.amostra ? 'Selecione uma amostra.' : 'Borbulhador já carregado.'),
      this.passo('agua', 'Colocar 250 mL de água destilada no gerador de vapor', !s.gerador, ''),
      this.passo('conectar', 'Conectar ao condensador', !s.conectado, ''),
      this.passo('aquecer', 'Ligar aquecimento (torneira de vapor ABERTA)', s.gerador && s.conectado && !s.aquecendo, 'Coloque água no gerador e conecte o condensador.'),
      this.passo('torneira', s.torneiraVapor === 'aberta' ? 'Fechar torneira de vapor (vapor passa pela amostra)' : 'Abrir torneira de vapor', s.aquecendo, 'Ligue o aquecimento.'),
      this.passo('destilar', 'Recolher destilado (+25 mL)', s.aquecendo && s.ebulicao, 'Aguarde a ebulição.'),
      this.passo('titular', 'Levar destilado à titulação (NaOH 0,1 N + fenolftaleína)', s.destiladoML > 0, 'Nenhum destilado recolhido.'),
      this.passo('direto', 'Titular a amostra SEM separar (atalho)', !!this.amostra, 'Selecione uma amostra.'),
      this.passo('reset', 'Desmontar e lavar o aparelho', true),
    ];
  }

  executar(id) {
    const s = this.s;
    switch (id) {
      case 'amostra': {
        if (!this.amostra.consumir(10)) return this.nota('Amostra insuficiente.');
        s.borbulhador = 10;
        s.amostraId = this.amostra.id;
        const p = this.amostra.props;
        this.acidoNaAmostra = ((p.avG100 * 0.1) / 60) * 1000; // meq de ácidos voláteis em 10 mL
        this.co2NaAmostra = ((p.co2Add + p.co2Ferm) / 44) * 2 * 0.01; // meq-equivalente de CO2 em 10 mL
        this.fixosNaAmostra = (p.taMeqL * 10) / 1000; // meq de acidez total (inclui fixos)
        return this.nota('10 mL da amostra no borbulhador.');
      }
      case 'agua':
        s.gerador = 250;
        return this.nota('250 mL de água destilada no gerador de vapor.');
      case 'conectar':
        s.conectado = true;
        return this.nota('Aparelho conectado ao condensador.');
      case 'aquecer':
        s.aquecendo = true;
        s.ebulicao = true;
        if (s.torneiraVapor === 'aberta') s.arEliminado = true;
        return this.nota(s.torneiraVapor === 'aberta' ? 'Água em ebulição com a torneira aberta: ar e CO2 da água eliminados.' : 'Ebulição.');
      case 'torneira':
        s.torneiraVapor = s.torneiraVapor === 'aberta' ? 'fechada' : 'aberta';
        return this.nota(s.torneiraVapor === 'fechada' ? 'Torneira fechada: o vapor borbulha na amostra e arrasta os ácidos voláteis.' : 'Torneira aberta: o vapor sai sem passar pela amostra.');
      case 'destilar': {
        const add = 25;
        s.destiladoML += add;
        if (s.torneiraVapor === 'fechada' && s.borbulhador) {
          const frac = 1 - Math.exp(-add / 40); // recuperação progressiva (DID): ~92 % em 100 mL
          const rest = this.acidoNaAmostra - s.acidoColetado;
          s.acidoColetado += rest * frac;
          if (!s.arEliminado) s.co2Coletado += 0.004;
          s.co2Coletado += (this.co2NaAmostra - s.co2Coletado) * 0.6;
        }
        return this.nota(`Destilado recolhido: ${s.destiladoML} mL.`);
      }
      case 'titular': {
        this.b.prepararErlen({
          meqAcido: s.acidoColetado,
          co2meq: s.co2Coletado,
          volML: s.destiladoML,
          origem: 'av',
          amostraId: s.amostraId,
          texto: `Destilado de ${s.destiladoML} mL no erlenmeyer de 250 mL.`,
        });
        this.b.erlen.fenol = true;
        this.b.erlen.av = { ...s };
        this.b.leituraInicial = null;
        return this.nota('Destilado com fenolftaleína sob a bureta.');
      }
      case 'direto': {
        if (!this.amostra.consumir(10)) return this.nota('Amostra insuficiente.');
        const p = this.amostra.props;
        this.b.prepararErlen({
          meqAcido: (p.taMeqL * 10) / 1000,
          volML: 60,
          origem: 'av',
          amostraId: this.amostra.id,
          texto: '10 mL da amostra titulados diretamente (sem arraste a vapor).',
        });
        this.b.erlen.fenol = true;
        this.b.erlen.av = { ...s, titulouDireto: true, destiladoML: 0 };
        return this.nota('Atenção: sem separação, a titulação mede ácidos fixos + voláteis.');
      }
      case 'reset':
        this.reset();
        if (this.b.erlen?.origem === 'av') {
          this.b.erlen = null;
          this.b.dispensado = 0;
          this.b.leituraInicial = null;
        }
        return this.nota('Aparelho desmontado e lavado.');
      default:
        return '';
    }
  }

  /** Chamado após titular na bureta. */
  calcular(leituraIni, leituraFim) {
    const e = this.b.erlen;
    const av = e.av;
    const n = round(leituraFim - leituraIni, 2);
    const N = this.b.N;
    const A = acidezVolatil({ n, N, V: 10 });
    const erros = [];
    const cor = this.b.cor();
    if (cor.rosa === 0) erros.push('titulação interrompida antes do ponto final');
    if (cor.rosa >= 0.55) erros.push('ponto final ultrapassado');
    if (av.titulouDireto) {
      erros.push('sem separação por arraste de vapor: resultado é acidez total, não volátil');
    } else {
      if (av.torneiraVapor !== 'fechada' || av.acidoColetado < this.acidoNaAmostra * 0.3) {
        erros.push('fração errada: vapor não passou pela amostra (torneira aberta)');
      }
      if (av.destiladoML < 100) erros.push(`destilado incompleto (${av.destiladoML} mL; o protocolo pede 100 mL)`);
      if (av.destiladoML > 150) erros.push('destilado além do volume do protocolo');
      if (!av.arEliminado) erros.push('ar/CO2 não eliminados antes de fechar a torneira');
    }
    const am = this.amostra;
    return {
      tipo: 'acidez volátil',
      amostraId: e.amostraId,
      valor: round(A, 4),
      unidade: 'g ác. acético/100 mL',
      vol: n,
      calculo: `AV = n·N·Eq/(10·V) = ${n.toFixed(2)} × ${N} × 60 / (10 × 10) = ${round(A, 4)} g/100 mL`,
      mg100: round(A * 1000, 1),
      erros,
      valido: erros.length === 0,
      sintomas: [cor.texto],
      verdadeiro: am ? round(am.props.avG100, 4) : null,
      texto: `${round(A * 1000, 1)} mg ác. acético/100 mL`,
    };
  }
}
