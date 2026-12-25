// Lotes e amostras. O lote é o "valor verdadeiro"; a amostra é uma cópia congelada no momento da coleta.
// Os instrumentos (sim/instruments.js) leem a AMOSTRA, nunca o lote: se o tanque muda depois, a amostra não muda.

let seqLot = 0;
let seqAm = 0;

export const PROPS_PADRAO = {
  volumeL: 0, // líquido
  massaKg: 0, // sólidos (uva, cana, grão, mel)
  brix: 0, // sólidos solúveis REAIS (açúcar + outros), °Brix
  abv: 0, // % v/v etanol
  pH: 7,
  taMeqL: 0, // acidez titulável total (meq/L)
  avG100: 0, // acidez volátil real (g ác. acético / 100 mL)
  tempC: 25,
  co2Ferm: 0, // g/L de CO2 gerado na fermentação e retido (garrafa fechada)
  co2Add: 0, // g/L de CO2 adicionado (carbonatação)
  o2mgL: 0,
  amido: 0, // 0..1 fração de amido não convertido (mostura)
  turbidez: 0, // escala relativa 0..100
  cor: '#d9c27a',
  so2mgL: 0,
  malico: 0, // g/L (vinho)
  cabecaRel: 0, // compostos de cabeça (metanol/aldeídos), escala relativa
  caudaRel: 0, // compostos de cauda, escala relativa
  leveduraViab: 0, // 0..1
  leveduraCepa: 'ca11', // id em CEPAS_LEVEDURA
  leveduraGeracao: 1, // G1 (nova) .. G6+ (lama reutilizada)
  leveduraNutricao: 0.85, // 0.35..1.15 (YAN + vitaminas + Zn/Mg)
  leveduraAtivada: false,
  leveduraCelulasMl: 0, // ×10^6 cél/mL (Câmara de Neubauer)
  leveduraBrotamento: 0, // % células em brotamento
  leveduraFase: 'Sem inóculo',
  lamaSedimentadaL: 0, // volume de lama/borra sedimentada no fundo (L)
  esteresRel: 0, // perfil aromático de ésteres
  glicerolGL: 0, // corpo/glicerol (g/L)
  od600: 0.05, // densidade óptica 600 nm (espectrofotômetro)
  contaminacao: 0, // 0..1
  contaminanteTipo: 'nenhum', // nenhum | lactobacillus | acetobacter | brettanomyces | pediococcus | mofo_flor
  sanitizado: true,
  diacetil: 0, // relativo (cerveja)
  enzimasAtivas: 1, // 0..1 (malte/mostura)
  umidadeGrao: 0, // % (maltagem)
  idadeMeses: 0,
};

export class Lot {
  constructor({ bebida, prefixo, nome, props = {}, parent = null, t = 0 }) {
    seqLot += 1;
    this.id = `${prefixo}-${String(seqLot).padStart(3, '0')}${parent ? '' : ''}`;
    this.bebida = bebida;
    this.nome = nome;
    this.parent = parent;
    this.criadoEm = t;
    this.props = { ...PROPS_PADRAO, ...props };
    this.historico = [{ t, etapa: 'criação', acao: `Lote criado: ${nome}`, props: snapshot(this.props) }];
    this.status = 'em processo'; // em processo | retido | liberado | descartado | envasado
    this.serie = []; // série temporal para gráficos {t, brix, abv, tempC, pH, dens}
  }
  registrar(t, etapa, acao, extra = {}) {
    this.historico.push({ t, etapa, acao, ...extra, props: snapshot(this.props) });
  }
  ponto(t) {
    const p = this.props;
    this.serie.push({ t, brix: p.brix, abv: p.abv, tempC: p.tempC, pH: p.pH, vol: p.volumeL });
    if (this.serie.length > 2000) this.serie.splice(0, this.serie.length - 2000);
  }
  /** cria um sublote (ex.: frações de destilação) que herda o histórico por referência ao pai */
  derivar({ sufixo, nome, props, t }) {
    const l = new Lot({ bebida: this.bebida, prefixo: this.id.split('-')[0], nome, props: { ...this.props, ...props }, parent: this.id, t });
    l.id = `${this.id}${sufixo}`;
    l.historico.unshift({ t, etapa: 'origem', acao: `Derivado do lote ${this.id}` });
    return l;
  }
}

export function snapshot(o) {
  return JSON.parse(JSON.stringify(o));
}

export class Sample {
  constructor({ lot, ponto, pontoLabel, t, volumeML = 100, recipiente = 'frasco', nota = '' }) {
    seqAm += 1;
    this.id = `AM-${String(seqAm).padStart(4, '0')}`;
    this.lotId = lot.id;
    this.bebida = lot.bebida;
    this.ponto = ponto;
    this.pontoLabel = pontoLabel;
    this.t = t; // tempo simulado da coleta (h)
    this.coletadaEm = new Date().toISOString();
    this.volumeML = volumeML;
    this.volumeInicialML = volumeML;
    this.recipiente = recipiente;
    this.props = snapshot(lot.props); // CONGELADO
    this.nota = nota;
    this.ensaios = [];
  }
  consumir(ml) {
    if (ml > this.volumeML + 1e-9) return false;
    this.volumeML -= ml;
    return true;
  }
}

/** Duas amostras com a mesma composição, dentro do que os instrumentos distinguem. */
export function mesmaComposicao(p, q) {
  const perto = (k, tol) => Math.abs((p?.[k] ?? 0) - (q?.[k] ?? 0)) < tol;
  return perto('brix', .06) && perto('abv', .06) && perto('taMeqL', 1.5) && perto('amido', .03) && perto('pH', .04) && perto('avG100', .002) && perto('co2Add', .15) && perto('co2Ferm', .15) && perto('malico', .1);
}

/** Depois de reabrir uma aula salva, os próximos códigos continuam da maior numeração. */
export function avancarSeq({ lote = 0, amostra = 0 }) {
  seqLot = Math.max(seqLot, lote || 0);
  seqAm = Math.max(seqAm, amostra || 0);
}

export function resetSeq() {
  seqLot = 0;
  seqAm = 0;
}
