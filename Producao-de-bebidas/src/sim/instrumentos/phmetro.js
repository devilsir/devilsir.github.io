// pHmetro de bancada com calibração em 2 pontos (pH 7,00 e 4,00).
// Ref.: aula prática 1 p.3: calibrar diariamente com soluções tampão de pH conhecido.
// Valores 7,00 e 4,00 dos tampões: aproximação didática (a referência não especifica os tampões).
import { round } from '../chem.js';
import { InstrumentoBase } from './base.js';

export class PHmetro extends InstrumentoBase {
  constructor(seed) {
    super('pHmetro', seed);
    this.ligado = false;
    this.cal = { p7: false, p4: false };
    this.offset = 0.32;
    this.slope = 0.93; // eletrodo descalibrado
    this.imerso = null; // 'b7' | 'b4' | 'amostra' | 'agua' | null
    this.ultimo = 'agua'; // última solução em contato (carryover)
    this.lavado = true;
    this.t = 0; // s desde a imersão
    this.v0 = 7;
  }

  medidoDe(pHreal) {
    return 7 + (pHreal - 7) * this.slope + this.offset;
  }

  alvoImerso() {
    if (this.imerso === 'b7') return 7.0;
    if (this.imerso === 'b4') return 4.0;
    if (this.imerso === 'agua') return 6.4;
    if (this.imerso === 'amostra') return this.pHamostra;
    return null;
  }

  passos() {
    return [
      this.passo('ligar', this.ligado ? 'Desligar' : 'Ligar', true),
      this.passo('lavar', 'Lavar eletrodo (pisseta) e secar', this.ligado && this.imerso === null, this.imerso ? 'Retire o eletrodo antes.' : 'Ligue o aparelho.'),
      this.passo('b7', 'Imergir no tampão pH 7,00', this.ligado && this.imerso === null, 'Retire o eletrodo da solução atual.'),
      this.passo('b4', 'Imergir no tampão pH 4,00', this.ligado && this.imerso === null, 'Retire o eletrodo da solução atual.'),
      this.passo('amostra', 'Imergir na amostra', this.ligado && this.imerso === null && !!this.amostra, !this.amostra ? 'Selecione uma amostra.' : 'Retire o eletrodo da solução atual.'),
      this.passo('esperar', 'Aguardar estabilização (10 s)', this.imerso !== null, 'Eletrodo fora de solução.'),
      this.passo('calibrar', 'Confirmar ponto de calibração', this.imerso === 'b7' || (this.imerso === 'b4' && this.cal.p7), 'Calibre com tampão 7 primeiro, depois tampão 4.'),
      this.passo('retirar', 'Retirar eletrodo', this.imerso !== null, ''),
      this.passo('ler', 'Registrar leitura', this.imerso === 'amostra', 'Eletrodo não está na amostra.'),
    ];
  }

  executar(id) {
    switch (id) {
      case 'ligar':
        this.ligado = !this.ligado;
        return this.nota(this.ligado ? 'pHmetro ligado.' : 'Desligado.');
      case 'lavar':
        this.lavado = true;
        this.ultimo = 'agua';
        return this.nota('Eletrodo lavado com água destilada e seco com papel.');
      case 'b7':
      case 'b4':
      case 'amostra': {
        if (id === 'amostra' && !this.amostra.consumir(20)) return this.nota('Amostra insuficiente (precisa de ~20 mL).');
        this.carry = this.lavado ? null : this.ultimo;
        if (id === 'amostra') {
          this.pHamostra = this.amostra.props.pH;
          this.idImerso = this.amostra.id;
        }
        this.imerso = id;
        this.t = 0;
        this.lavado = false;
        this.v0 = this.leituraBruta(0);
        return this.nota(`Eletrodo imerso em ${id === 'amostra' ? this.amostra.id : id === 'b7' ? 'tampão pH 7,00' : 'tampão pH 4,00'}${this.carry ? ' (sem lavar antes!)' : ''}.`);
      }
      case 'esperar':
        this.t += 10;
        return this.nota(`t = ${this.t} s; leitura ${this.display()}`);
      case 'calibrar': {
        const est = this.t >= 20;
        if (this.imerso === 'b7') {
          this.offset = est ? (this.carry ? 0.05 : 0) : this.offset * 0.5;
          this.cal.p7 = true;
          return this.nota(est ? 'Ponto pH 7,00 aceito.' : 'Ponto 7 aceito com leitura instável (calibração ruim).');
        }
        this.slope = est ? (this.carry ? 0.97 : 1) : 0.96;
        this.cal.p4 = true;
        return this.nota(est ? 'Ponto pH 4,00 aceito: inclinação ajustada.' : 'Ponto 4 aceito com leitura instável.');
      }
      case 'retirar':
        this.ultimo = this.imerso;
        this.imerso = null;
        return this.nota('Eletrodo fora da solução (lave antes da próxima).');
      case 'ler':
        return this.ler();
      default:
        return '';
    }
  }

  leituraBruta() {
    const alvo = this.alvoImerso();
    if (alvo == null) return null;
    let real = alvo;
    if (this.carry) {
      const c = this.carry === 'b7' ? 7 : this.carry === 'b4' ? 4 : this.carry === 'amostra' ? 3.5 : 6.4;
      real = alvo * 0.88 + c * 0.12;
    }
    return this.medidoDe(real);
  }

  display() {
    if (!this.ligado) return '----';
    const final = this.leituraBruta(this.t);
    if (final == null) return '---';
    const tau = 8;
    const ini = this.v0 ?? 7;
    const v = final + (ini - final) * Math.exp(-this.t / tau) + this.ruido(this.t < 20 ? 0.06 : 0.01);
    return round(v, 2).toFixed(2);
  }

  ler() {
    const erros = [];
    if (!this.cal.p7 || !this.cal.p4) erros.push('pHmetro não calibrado com os dois tampões');
    if (this.carry) erros.push('eletrodo não lavado entre soluções');
    if (this.t < 20) erros.push('leitura antes da estabilização');
    const v = Number(this.display());
    return {
      tipo: 'pH',
      amostraId: this.idImerso,
      valor: v,
      unidade: 'pH',
      erros,
      valido: erros.length === 0,
      sintomas: this.t < 20 ? ['Valor ainda variando no visor.'] : [],
      verdadeiro: round(this.pHamostra, 2),
      texto: `pH ${v.toFixed(2)}`,
    };
  }
}
