// Refratômetro manual (°Brix).
// Ref.: aula prática 1 p.2 (leitura refratométrica em temperatura ambiente); REL1 (calibração antes das medições).
// Limpeza/zero com água destilada e foco: aproximação didática do uso de refratômetro manual.
import { brixAparente, round, clamp } from '../chem.js';
import { InstrumentoBase } from './base.js';

export class Refratometro extends InstrumentoBase {
  constructor(seed) {
    super('Refratômetro', seed);
    this.escala = [0, 32];
    this.tampaAberta = false;
    this.prisma = { conteudo: 'seco', brix: 0, residuo: 0, sujo: true, gotas: 0, amostraId: null };
    this.offset = 0.8; // descalibrado de fábrica/uso
    this.zeroConferido = false;
    this.foco = 0.35; // 0..1 (nitidez ótima ~0.8)
    this.poco = null;
    this.modoLeitura = 'optico';
  }

  get nitido() {
    return Math.abs(this.foco - 0.8) < 0.08;
  }

  trocarEscala() {
    this.escala = this.escala[1] === 32 ? [28, 62] : [0, 32];
    return this.nota(`Escala ${this.escala[0]}–${this.escala[1]} °Brix.`);
  }

  passos() {
    const P = this.prisma;
    return [
      this.passo('tampa', this.tampaAberta ? 'Fechar a tampa do prisma' : 'Abrir a tampa do prisma', true),
      this.passo('limpar', 'Limpar prisma (água destilada + papel macio)', this.tampaAberta, 'Abra a tampa primeiro.'),
      this.passo('agua', 'Pingar água destilada (zero)', this.tampaAberta && !P.gotas, this.tampaAberta ? 'Limpe o prisma antes.' : 'Abra a tampa.'),
      this.passo('amostra', 'Pingar a amostra', this.tampaAberta && !!this.amostra && !P.gotas, !this.amostra ? 'Selecione uma amostra.' : 'Abra a tampa e limpe o prisma.', { arg: 'gotas' }),
      this.passo('foco', 'Girar a ocular (foco)', true, '', { ajuste: [-0.1, 0.1] }),
      this.passo('zero', 'Parafuso de calibração (ajusta a linha)', P.conteudo === 'agua' && !this.tampaAberta, 'O zero só se ajusta com água destilada e tampa fechada.', { ajuste: [-0.2, 0.2] }),
      this.passo('escala', `Trocar para a escala de ${this.escala[1] === 32 ? '28 a 62' : '0 a 32'} °Brix`, true),
      this.passo('ler', 'Olhar pela ocular e ler', !this.tampaAberta && P.gotas > 0, 'Coloque a gota e feche a tampa.'),
    ];
  }

  executar(id, arg) {
    this.modoLeitura = 'optico';
    const P = this.prisma;
    switch (id) {
      case 'tampa':
        this.tampaAberta = !this.tampaAberta;
        return this.nota(this.tampaAberta ? 'Tampa aberta.' : 'Tampa fechada sobre a gota.');
      case 'limpar':
        if (P.conteudo !== 'seco' && P.conteudo !== 'agua') P.residuo = P.brix;
        P.sujo = false;
        P.residuo = 0;
        P.conteudo = 'seco';
        P.gotas = 0;
        P.amostraId = null;
        return this.nota('Prisma lavado com água destilada e seco com papel macio.');
      case 'agua':
        P.conteudo = 'agua';
        P.brix = 0;
        P.gotas = 3;
        P.amostraId = null;
        if (P.sujo) P.residuo = P.residuo || 4;
        return this.nota('2–3 gotas de água destilada sobre o prisma.');
      case 'amostra': {
        const amostra = arg?.amostra ?? this.amostra;
        const g = clamp(Number(typeof arg === 'object' ? arg?.gotas ?? 3 : arg ?? 3), 1, 4);
        if (!this.tampaAberta) return { erro: 'Abra a tampa antes de aplicar a amostra.' };
        if (!amostra) return { erro: 'Selecione ou pegue uma amostra na estante.' };
        if (!amostra.consumir(0.1)) return { erro: 'Amostra insuficiente.' };
        if (P.conteudo === 'agua') P.residuo = 0.5; // diluiu com a água que ficou no prisma
        P.conteudo = 'amostra';
        P.gotas = g;
        P.amostraId = amostra.id;
        const pr = amostra.props;
        P.verdadeiro = pr.brix;
        P.abv = pr.abv;
        P.brix = brixAparente(pr.brix, pr.abv);
        return this.nota(`${g} gota(s) da ${amostra.id} no prisma.`);
      }
      case 'foco':
        this.foco = clamp(this.foco + Number(arg), 0, 1);
        return this.nota(this.nitido ? 'Linha de separação nítida.' : 'Imagem ainda desfocada.');
      case 'zero': {
        this.offset += Number(arg);
        const leitura = this.offset;
        if (Math.abs(leitura) < 0.1) {
          this.zeroConferido = true;
          return this.nota('Linha da água no 0,0 °Brix: zero ajustado.');
        }
        return this.nota(`Linha da água em ${round(leitura, 1)} °Brix.`);
      }
      case 'escala':
        return this.trocarEscala();
      case 'ler':
        return this.ler();
      default:
        return '';
    }
  }

  /** Imagem vista na ocular: posição da linha, nitidez e sintomas. */
  imagem() {
    const P = this.prisma;
    if (this.tampaAberta || !P.gotas) {
      return { linha: null, nitidez: 0, sintomas: ['Campo claro: sem amostra sob a tampa.'] };
    }
    const sintomas = [];
    let valor;
    if (P.conteudo === 'agua') {
      valor = P.residuo ? P.residuo * 0.25 : 0;
    } else {
      valor = P.brix;
      if (P.residuo) {
        valor = valor * 0.85 + P.residuo * 0.15;
        sintomas.push('Linha com franja dupla (resíduo no prisma).');
      }
    }
    valor += this.offset;
    let nit = 1 - Math.abs(this.foco - 0.8) * 3;
    if (P.gotas < 2) {
      nit *= 0.35;
      sintomas.push('Linha incompleta/difusa: gota não cobre o prisma.');
    }
    if (P.residuo && P.conteudo !== 'agua') nit *= 0.7;
    if (!this.nitido) sintomas.push('Imagem desfocada: ajuste a ocular.');
    const fora = valor < this.escala[0] || valor > this.escala[1];
    if (fora) sintomas.push(`Linha fora da escala ${this.escala[0]}–${this.escala[1]}.`);
    return { linha: valor, nitidez: clamp(nit, 0, 1), sintomas, fora };
  }

  ler() {
    const P = this.prisma;
    const img = this.imagem();
    if (img.linha == null) return { erro: 'Sem amostra sob a tampa.' };
    const erros = [];
    if (P.conteudo === 'agua') {
      return {
        tipo: 'zero',
        valor: round(img.linha, 1),
        unidade: '°Brix',
        sintomas: img.sintomas,
        texto: `Água destilada: ${round(img.linha, 1)} °Brix`,
      };
    }
    if (!this.zeroConferido) erros.push('calibração não conferida com água destilada');
    if (P.residuo) erros.push('prisma sujo (resíduo da gota anterior)');
    if (P.gotas < 2) erros.push('amostra mal aplicada (gota insuficiente)');
    if (!this.nitido) erros.push('leitura sem foco');
    if (img.fora) erros.push('fora da escala');
    const valor = img.fora ? null : round(img.linha + this.ruido(img.nitidez > 0.6 ? 0.05 : 0.4), 1);
    const fermentado = P.abv > 0.5;
    return {
      tipo: 'brix',
      amostraId: P.amostraId,
      valor,
      unidade: '°Brix',
      sintomas: img.sintomas,
      erros,
      valido: erros.length === 0,
      interferencia: fermentado ? 'Amostra contém etanol: °Brix refratométrico não é açúcar residual.' : '',
      verdadeiro: Number.isFinite(P.verdadeiro) ? round(P.verdadeiro, 2) : null,
      texto: valor == null ? 'Linha fora da escala' : `${valor} °Brix (leitura)`,
    };
  }

  aplicarDigital(amostra, agua = false) {
    this.modoLeitura = 'digital';
    if (agua) {
      this.poco = { agua: true, brix: 0 };
      return this.nota('Água destilada no poço. Use ZERO para conferir a calibração.');
    }
    if (!amostra) return { erro: 'Selecione ou pegue uma amostra na estante.' };
    if (!amostra.consumir(0.1)) return { erro: 'Amostra insuficiente.' };
    this.poco = {
      amostraId: amostra.id,
      props: amostra.props,
      brix: brixAparente(amostra.props.brix, amostra.props.abv),
    };
    return this.nota(`${amostra.id} no poço. Pressione START para medir.`);
  }

  lerDigital() {
    this.modoLeitura = 'digital';
    const P = this.poco;
    if (!P) return { erro: 'Aplique a amostra no poço antes de medir.' };
    P.medido = true;
    if (P.agua) return { tipo: 'zero', valor: 0, unidade: '°Brix', texto: 'Água destilada: 0,00 °Brix' };
    const valor = round(P.brix, 2);
    return {
      tipo: 'brix', amostraId: P.amostraId, valor, unidade: '°Brix', valido: true,
      verdadeiro: round(P.props.brix, 2),
      interferencia: P.props.abv > 0.5 ? 'Amostra contém etanol: °Brix refratométrico não é açúcar residual.' : '',
      texto: `${valor.toFixed(2)} °Brix (digital)`,
    };
  }
}
