// Picnômetro 25 mL + balança analítica + banho termostático + micro-destilação.
// Ref.: picnometria, uso do picnômetro passos 1-6; bebidas fermentadas: destilar 50 mL, recolher ~60 %, completar a 50 mL.
import { densidadePicnometro, alcoolPorDensidade, densidadePorAlcool, rhoAgua, densidadeBebida, round } from '../chem.js';
import { InstrumentoBase } from './base.js';

export class Picnometro extends InstrumentoBase {
  constructor(seed) {
    super('Picnômetro 25 mL', seed);
    this.massaVidro = 21.4562 + this.ruido(0.3); // g (DID)
    this.vol = 25.012; // mL (DID)
    this.reset();
  }

  reset() {
    this.s = {
      estado: 'sujo',
      conteudo: null,
      tampa: false,
      bolha: false,
      molhadoFora: false,
      T: 24,
      mp: null,
      mH2O: null,
      ma: null,
      destilado: null,
    };
  }

  /** Preparo para fermentados: micro-destilação (50 mL → ~60 % destilado → completar a 50 mL). */
  destilar(sample, fracRecolhida = 0.6) {
    if (!sample.consumir(50)) return this.nota('Amostra insuficiente: a destilação pede 50 mL.');
    const ok = fracRecolhida >= 0.55;
    const recuperacao = ok ? 0.998 : 0.85 + 0.2 * fracRecolhida; // pouco destilado perde etanol
    this.s.destilado = {
      origem: sample.id,
      abv: sample.props.abv * recuperacao,
      brix: 0,
      completado: false,
      frac: fracRecolhida,
      ok,
    };
    return this.nota(`Destilados ${Math.round(fracRecolhida * 50)} mL de 50 mL (${Math.round(fracRecolhida * 100)} %).`);
  }

  completar() {
    if (this.s.destilado) {
      this.s.destilado.completado = true;
      return this.nota('Destilado completado a 50 mL com água destilada em proveta e homogeneizado.');
    }
    return '';
  }

  passos() {
    const s = this.s;
    return [
      this.passo('lavar', 'Lavar, enxaguar com álcool e secar', s.conteudo === null, 'Esvazie o picnômetro.'),
      this.passo('pesar_vazio', 'Pesar vazio (mp)', s.estado === 'seco' && s.conteudo === null, 'Lave e seque antes.'),
      this.passo('banho', 'Banho termostático a 20 °C', true),
      this.passo('encher_agua', 'Encher com água destilada', s.conteudo === null && s.mp != null, 'Pese o picnômetro vazio primeiro.'),
      this.passo('encher_amostra', 'Encher com a amostra devagar, pela parede', s.conteudo === null && s.mH2O != null && !!this.amostra, s.mH2O == null ? 'Pese com água antes.' : 'Selecione/prepare a amostra.'),
      this.passo('encher_rapido', 'Encher depressa (atalho)', s.conteudo === null && s.mH2O != null && !!this.amostra, 'Pese com água antes.'),
      this.passo('tampa', 'Colocar tampa capilar e enxugar o excesso', s.conteudo !== null && !s.tampa, 'Encha primeiro.'),
      this.passo('pesar', 'Pesar cheio', s.conteudo !== null && s.tampa, 'Tampe e enxugue.'),
      this.passo('esvaziar', 'Esvaziar, lavar e secar', s.conteudo !== null, ''),
    ];
  }

  executar(id) {
    const s = this.s;
    switch (id) {
      case 'lavar':
        s.estado = 'seco';
        return this.nota('Lavado, enxaguado com álcool e seco.');
      case 'pesar_vazio':
        s.mp = round(this.massaVidro + this.ruido(0.0001), 4);
        this.ultimaMassa = s.mp;
        return this.nota(`mp = ${s.mp.toFixed(4)} g`);
      case 'banho':
        s.T = 20.0;
        return this.nota('Picnômetro e amostra a 20,0 °C.');
      case 'encher_agua':
        s.conteudo = { tipo: 'agua' };
        s.tampa = false;
        s.bolha = false;
        return this.nota('Cheio com água destilada.');
      case 'encher_amostra':
      case 'encher_rapido': {
        const d = s.destilado && s.destilado.origem === this.amostra.id ? s.destilado : null;
        if (!d && !this.amostra.consumir(25)) return this.nota('Amostra insuficiente (precisa de ~25 mL).');
        s.ma = null;
        s.conteudo = {
          tipo: 'amostra',
          amostraId: this.amostra.id,
          props: { ...this.amostra.props },
          viaDestilado: !!d,
          destilado: d ? { ...d } : null,
        };
        s.bolha = id === 'encher_rapido' || (!d && this.amostra.props.co2Add + this.amostra.props.co2Ferm > 1.5);
        s.tampa = false;
        return this.nota(s.bolha ? 'Cheio, mas há bolha visível junto à parede.' : 'Cheio até transbordar, sem bolhas.');
      }
      case 'tampa':
        s.tampa = true;
        s.molhadoFora = false;
        return this.nota('Tampa capilar colocada; excesso enxugado.');
      case 'pesar':
        return this.pesar();
      case 'esvaziar':
        s.conteudo = null;
        s.tampa = false;
        s.estado = 'seco';
        s.bolha = false;
        return this.nota('Esvaziado, lavado e seco.');
      default:
        return '';
    }
  }

  rhoConteudo() {
    const s = this.s;
    const c = s.conteudo;
    const fT = rhoAgua(s.T) / rhoAgua(20); // dilatação aproximada igual à da água (DID)
    if (c.tipo === 'agua') return 0.9982 * fT;
    if (c.viaDestilado) {
      const d = c.destilado;
      const pv = d.completado ? d.abv : d.abv * (1 / Math.max(0.55, d.frac));
      return (densidadePorAlcool(Math.min(pv, 99)) ?? 1) * 0.9982 * fT;
    }
    const p = c.props;
    return densidadeBebida(p.brix, p.abv) * 0.9982 * fT;
  }

  pesar() {
    const s = this.s;
    const c = s.conteudo;
    let m = this.massaVidro + this.vol * this.rhoConteudo();
    if (s.bolha) m -= 0.012 + this.r() * 0.01; // bolha de ~0,01–0,02 mL
    m = round(m + this.ruido(0.00008), 4);
    this.ultimaMassa = m;
    if (c.tipo === 'agua') {
      s.mH2O = m;
      s.TH2O = s.T;
      return this.nota(`mH2O = ${m.toFixed(4)} g (T = ${s.T.toFixed(1)} °C)`);
    }
    s.ma = m;
    return this.nota(`ma = ${m.toFixed(4)} g (T = ${s.T.toFixed(1)} °C)`);
  }

  resultado() {
    const s = this.s;
    if (s.mp == null || s.mH2O == null || s.ma == null) return { erro: 'Faltam pesagens (mp, mH2O, ma).' };
    const rho = densidadePicnometro(s.mp, s.mH2O, s.ma);
    const pv = alcoolPorDensidade(rho);
    const erros = [];
    const c = s.conteudo || {};
    const am = this.amostra;
    const p = c.props || am?.props || {};
    const fermentadoAcucarado = p.brix > 0.8 || p.abv < 20;
    if (s.T !== 20 || s.TH2O !== 20) erros.push('pesagem fora de 20 °C');
    if (s.bolha) erros.push('bolha no picnômetro');
    if (!c.viaDestilado && fermentadoAcucarado && am) {
      erros.push('bebida fermentada/açucarada sem destilação prévia: densidade inclui açúcares e extrato');
    }
    if (c.viaDestilado && !c.destilado.completado) erros.push('destilado não completado a 50 mL');
    if (c.viaDestilado && !c.destilado.ok) erros.push('destilação incompleta (menos de ~60 % recolhido)');
    return {
      tipo: 'teor alcoólico (picnometria)',
      amostraId: c.amostraId ?? am?.id,
      valor: pv == null ? null : round(pv, 1),
      unidade: '% v/v',
      rho: round(rho, 5),
      calculo: `ρ20 = (ma − mp)/(mH2O − mp) = (${s.ma.toFixed(4)} − ${s.mp.toFixed(4)})/(${s.mH2O.toFixed(4)} − ${s.mp.toFixed(4)}) = ${round(rho, 5)} → Tabela 5.3: ${pv == null ? 'fora da tabela' : round(pv, 1) + ' % v/v'}`,
      erros,
      valido: erros.length === 0,
      sintomas: s.bolha ? ['Bolha visível no bulbo.'] : [],
      verdadeiro: round(p.abv, 2),
      texto: pv == null ? `ρ ${round(rho, 5)} (fora da tabela)` : `${round(pv, 1)} % v/v (ρ20 ${round(rho, 5)})`,
    };
  }
}
