// Densímetro de massa específica / mostímetro de Babo / alcoômetro Gay-Lussac.
// Ref.: Indupropil p.1 (Babo: flutuar livre, leitura no topo do menisco, correção por temperatura);
// picnometria – uso do alcoômetro (250 mL em proveta, anotar temperatura).
import { correcaoBabo, densidadeBebida, round } from '../chem.js';
import { InstrumentoBase } from './base.js';

export class Densimetro extends InstrumentoBase {
  constructor(seed) {
    super('Densímetro', seed);
    this.tipo = 'densidade'; // 'densidade' | 'babo' | 'alcoometro'
    this.s = { proveta: false, homog: false, imerso: false, encostado: false, T: 25 };
  }

  passos() {
    const s = this.s;
    return [
      this.passo('tipo', `Instrumento: ${this.tipo === 'babo' ? 'mostímetro de Babo' : this.tipo === 'alcoometro' ? 'alcoômetro Gay-Lussac' : 'densímetro de massa específica'} (trocar)`, !s.imerso, 'Retire o instrumento da proveta.'),
      this.passo('proveta', 'Encher proveta de 250 mL com a amostra', !s.proveta && !!this.amostra, !this.amostra ? 'Selecione uma amostra.' : ''),
      this.passo('homog', 'Homogeneizar e aguardar estabilizar', s.proveta && !s.homog, ''),
      this.passo('imergir', 'Imergir girando, sem tocar as paredes', s.proveta && !s.imerso, ''),
      this.passo('encostar', 'Soltar encostado na parede (erro)', s.proveta && !s.imerso, ''),
      this.passo('termometro', 'Medir temperatura', s.proveta, ''),
      this.passo('ler', 'Ler no menisco', s.imerso, 'Imerja o instrumento.'),
      this.passo('esvaziar', 'Esvaziar e lavar proveta', s.proveta, ''),
    ];
  }

  executar(id) {
    const s = this.s;
    switch (id) {
      case 'tipo':
        this.tipo = this.tipo === 'densidade' ? 'babo' : this.tipo === 'babo' ? 'alcoometro' : 'densidade';
        return this.nota(`Selecionado: ${this.tipo}.`);
      case 'proveta':
        if (!this.amostra.consumir(250)) return this.nota('Amostra insuficiente: a proveta pede 250 mL.');
        s.proveta = true;
        s.props = { ...this.amostra.props };
        s.amostraId = this.amostra.id;
        s.T = this.amostra.props.tempC ?? 25;
        s.homog = false;
        return this.nota('Proveta com 250 mL.');
      case 'homog':
        s.homog = true;
        return this.nota('Amostra homogênea, sem bolhas nem cascas.');
      case 'imergir':
        s.imerso = true;
        s.encostado = false;
        return this.nota('Instrumento flutuando livre.');
      case 'encostar':
        s.imerso = true;
        s.encostado = true;
        return this.nota('Instrumento encostado na parede da proveta.');
      case 'termometro':
        s.temperaturaLida = true;
        return this.nota(`Temperatura: ${s.T.toFixed(1)} °C`);
      case 'ler':
        return this.ler();
      case 'esvaziar':
        this.s = { proveta: false, homog: false, imerso: false, encostado: false, T: 25 };
        return this.nota('Proveta lavada.');
      default:
        return '';
    }
  }

  ler() {
    const s = this.s;
    const p = s.props || this.amostra.props;
    const erros = [];
    if (!s.homog) erros.push('amostra não homogeneizada');
    if (s.encostado) erros.push('instrumento encostado na proveta');
    const bolhas = p.co2Add + p.co2Ferm > 3;
    if (bolhas) erros.push('bolhas de CO2 sustentam o instrumento');
    let valor;
    let unidade;
    let calculo = '';
    const vies = (s.encostado ? 0.6 : 0) + (bolhas ? 0.5 : 0);
    if (this.tipo === 'babo') {
      const brixReal = p.brix;
      const babo = brixReal / 1.12 - p.abv * 0.4; // Babo ≈ Brix/1,12 (tabela chaptalização) (DID); álcool reduz densidade
      const corr = correcaoBabo(s.T);
      const lido = babo - corr + vies;
      valor = round(lido, 1);
      unidade = '°Babo (lido)';
      calculo = `Lido ${valor} °Babo a ${s.T.toFixed(0)} °C; correção ${corr >= 0 ? '+' : ''}${corr} → ${round(lido + corr, 1)} °Babo a 20 °C`;
      if (p.abv > 1) erros.push('mostímetro em meio já fermentado não mede açúcar');
    } else if (this.tipo === 'alcoometro') {
      if (s.T !== 20) erros.push('alcoômetro lido fora de 20 °C (sem tabela de correção nas referências)');
      if (p.brix > 1 || p.abv < 15) erros.push('alcoômetro só vale para destilados (mistura água-álcool)');
      const lido = p.abv - p.brix * 2 + (s.T - 20) * 0.35 - vies * 3;
      valor = round(lido, 1);
      unidade = '°GL (% v/v)';
    } else {
      const d = densidadeBebida(p.brix, p.abv);
      const lido = d * 1000 - vies * 2;
      valor = Math.round(lido);
      unidade = 'densidade (×1000)';
    }
    return {
      tipo: this.tipo === 'babo' ? 'Babo' : this.tipo === 'alcoometro' ? 'teor alcoólico (alcoômetro)' : 'densidade',
      amostraId: s.amostraId,
      valor,
      unidade,
      calculo,
      erros,
      valido: erros.length === 0,
      sintomas: s.encostado ? ['Instrumento inclinado tocando a parede.'] : [],
      texto: `${valor} ${unidade}`,
      verdadeiro: this.tipo === 'alcoometro' ? round(p.abv, 1) : null,
    };
  }
}
