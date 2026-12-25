// Utilitários compartilhados pelas rotas.
import { round, clamp } from '../sim/chem.js';
import { passoFermentacao, PERFIS_FERMENTACAO } from '../sim/process.js';
import { Lot } from '../sim/lot.js';

export const estacaoPadrao = () => import('../estacoes/padrao.js');

export function fmtH(h) {
  const n = (v) => round(v, 1).toLocaleString('pt-BR');
  if (h < 1) return `${Math.round(h * 60)} min`;
  if (h < 48) return `${n(h)} h`;
  if (h < 24 * 60) return `${n(h / 24)} dias`;
  return `${n(h / 24 / 30)} meses`;
}

/** ponto de coleta num vaso da célula */
export function pontoVaso(cel, vasoId, id, label, { volumeML = 500, minL = 0.05, nota = '' } = {}) {
  return { id, label, volumeML, nota, vasoId, motivoVazio: `${cel.vasos[vasoId].nome} vazio.`, get: () => (cel.vasos[vasoId].vol > minL ? { ...cel.vasos[vasoId].props, volumeL: cel.vasos[vasoId].vol } : null) };
}
/** ponto de coleta genérico */
export const ponto = (id, label, get, extra = {}) => ({ id, label, get, volumeML: 500, ...extra });

/** dosagem: campo numérico + botão "Adicionar" */
export function dosagem({ id, label, unidade, min = 0, max = 100, passo = 1, inicial = 0, aplicar, habilitado = () => true, motivo = '' }) {
  let valor = inicial;
  return (v) => ({ id, tipo: 'dosagem', label, unidade, min, max, passo, valor, enabled: habilitado(v), motivo, mudar: (x) => { valor = clamp(Number(x), min, max); }, acao: () => aplicar(v, valor) });
}

/** fermenta um vaso da célula */
export function fermentarVaso(v, dtH, perfil, cond = {}) {
  const fake = { props: v.props };
  const r = passoFermentacao(fake, dtH, typeof perfil === 'string' ? PERFIS_FERMENTACAO[perfil] : perfil, { ...cond, resfriamento: v.resfriando, setpoint: v.setpoint });
  v.taxaCO2 = r.taxa;
  return r;
}

/** decisão: estrutura consumida pela interface (ui/decisao.js) */
export function decisao(def) { return def; }

/** sublote (ex.: frações) */
export function sublote(app, base, sufixo, nome, props) {
  const l = base.derivar({ sufixo, nome, props, t: app.tSim });
  app.lotes.set(l.id, l);
  return l;
}

/** requisito por função */
export const req = (descricao, checar) => ({ descricao, checar });

/** último ensaio válido de um tipo num ponto, do lote atual */
export function ultimoValido(app, ponto, tipo) {
  const es = app.ensaiosDe({ ponto, tipo }).filter((e) => e.resultado.valido !== false);
  return es.at(-1) || null;
}
export function ultimo(app, ponto, tipo) { return app.ensaiosDe({ ponto, tipo }).at(-1) || null; }

export function linhaDado(e, rotuloPadrao = '') {
  if (!e) return `${rotuloPadrao || 'Leitura pedida'}: ainda não medido`;
  const r = e.resultado;
  // °Brix, pH, iodo e CO₂ já se identificam no próprio texto da leitura.
  const nome = /^(teor|acidez)/.test(r.tipo) ? `${r.tipo.split(' (')[0]} de ` : '';
  return `${e.pontoLabel || e.ponto} (${e.amostraId}, ${fmtH(e.tLote ?? e.t)}): ${nome}${r.texto.replace(/^Iodo: /, '')}${r.valido === false ? ' ⚠ com problemas de preparo ou medição' : ''}`;
}

export { Lot, round, clamp };
