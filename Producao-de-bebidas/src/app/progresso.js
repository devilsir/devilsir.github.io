// Progresso das etapas: entrar, sair, rever, refazer e salvar a aula sem corromper o lote.
// Cada etapa guarda uma foto do lote na entrada. A etapa em andamento fica viva na memória quando a pessoa
// espia outra; uma etapa pronta abre como revisão, e nada feito nela altera o lote de verdade.
import { Lot, Sample, avancarSeq } from '../sim/lot.js';

const CHAVE = 'dtc.aula.v1';

export function copiar(o) {
  try { return structuredClone(o); } catch { return JSON.parse(JSON.stringify(o)); }
}

function fotografar(app) {
  const { lote, estado } = app;
  return { props: copiar(lote.props), dados: copiar(estado.dados), opcoes: { ...estado.opcoes }, status: lote.status, t: app.tSim };
}

function restaurar(app, foto) {
  const { lote, estado } = app;
  lote.props = copiar(foto.props);
  estado.dados = copiar(foto.dados);
  estado.opcoes = { ...foto.opcoes };
  lote.status = foto.status;
}

/** Só uma etapa em andamento fica guardada; guardar outra descarta a anterior (ela recomeça pela foto). */
function guardarViva(app, viva) {
  if (app._viva) app.motor.descartarEstacao(app._viva.estacao);
  app._viva = viva;
}

/** Resolve o destino da estação montada. Devolve true quando ela deve continuar na memória. */
function sairDaMontada(app) {
  const m = app._montada;
  app._montada = null;
  if (!m || !app.estados.has(m.lote)) return false;
  const estado = app.estados.get(m.lote), lote = app.lotes.get(m.lote);
  if (m.revisao) { encerrarRevisao(app, lote, estado); return false; }
  if (estado.concluidas.has(m.idx)) return false;
  guardarViva(app, { lote: m.lote, idx: m.idx, estacao: app.estacaoMontada, props: lote.props, dados: estado.dados });
  return true;
}

function iniciarRevisao(app, i) {
  const { lote, estado } = app;
  estado.real = { props: lote.props, dados: estado.dados, opcoes: estado.opcoes, status: lote.status, t: app.tSim,
    amostras: app.amostras.length, ensaios: app.ensaios.length, decisoes: app.decisoes.length, historico: lote.historico.length, serie: lote.serie.length };
  estado.revisando = i;
  const foto = estado.fotos.get(i) ?? fotografar(app);
  restaurar(app, foto);
}

function encerrarRevisao(app, lote, estado) {
  const r = estado.real;
  estado.revisando = null;
  estado.real = null;
  if (!r) return;
  Object.assign(estado, { dados: r.dados, opcoes: r.opcoes });
  Object.assign(lote, { props: r.props, status: r.status });
  app.tSim = r.t;
  // O que foi coletado ou medido durante a revisão era só treino.
  app.amostras.length = r.amostras;
  app.ensaios.length = r.ensaios;
  app.decisoes.length = r.decisoes;
  lote.historico.length = r.historico;
  lote.serie.length = r.serie;
}

async function prepararLivre(app, i) {
  const { estado } = app;
  const veioDaAnterior = estado.saida === i - 1 && i > 0;
  estado.saida = null;
  if (veioDaAnterior) return false;
  if (estado.fotos.has(i)) { restaurar(app, estado.fotos.get(i)); return false; }
  const { carregarDemo } = await import('../rotas/demos.js');
  return carregarDemo(app, i);
}

/** Troca a etapa em cena. `irEtapa` do App cuida das permissões e dos avisos. */
export async function trocarEtapa(app, i) {
  const { motor } = app;
  // A cena da fábrica precisa estar no motor para ser guardada ou descartada corretamente.
  if (app.local === 'lab') {
    app.estacaoLab.explorador?.alternar(false, { focar: false });
    motor.montarEstacao(app.estacaoFabrica, false);
  } else if (app.local === 'catalogo') motor.montarEstacao(app.estacaoFabrica ?? null, true);
  const manter = sairDaMontada(app);
  const { estado, lote } = app, et = app.rotaMod.etapas[i];
  Object.assign(app, { etapaIdx: i, local: 'fabrica' });
  estado.etapa = i;

  const viva = app._viva?.lote === lote.id && app._viva.idx === i ? app._viva : null;
  const revisao = !viva && app.modo !== 'livre' && estado.concluidas.has(i);
  let demo = false;
  if (viva) {
    app._viva = null;
    lote.props = viva.props;
    estado.dados = viva.dados;
  } else if (revisao) iniciarRevisao(app, i);
  else if (app.modo === 'livre') demo = await prepararLivre(app, i);
  else if (estado.fotos.has(i)) restaurar(app, estado.fotos.get(i));
  if (!viva && !revisao) estado.fotos.set(i, fotografar(app));

  let est = viva?.estacao;
  if (!est) {
    const montador = await et.estacao();
    est = await montador.default(app.contexto(), et);
  }
  app.estacao = app.estacaoMontada = est;
  app.estacaoFabrica = null;
  app._montada = { lote: lote.id, idx: i, revisao };
  motor.montarEstacao(est, !manter);
  if (app.modo === 'guiado' && !revisao) salvarAula(app);
  return { demo, revisao, retomada: !!viva };
}

/** Volta a etapa ao estado de entrada e apaga o que veio depois dela. */
export function voltarAoInicioDa(app, i) {
  const { estado, lote, rotaMod } = app;
  if (estado.revisando != null) encerrarRevisao(app, lote, estado);
  const foto = estado.fotos.get(i);
  if (!foto) return false;
  if (app._viva?.lote === lote.id) guardarViva(app, null);
  const depois = (id) => { const k = rotaMod.etapas.findIndex((e) => e.id === id); return k >= i; };
  const doLote = (id) => id === lote.id || id?.startsWith(`${lote.id}-`);
  app.amostras.splice(0, Infinity, ...app.amostras.filter((a) => !(doLote(a.lotId) && depois(a.etapaId))));
  app.ensaios.splice(0, Infinity, ...app.ensaios.filter((e) => !(doLote(e.lotId) && depois(e.etapaId))));
  app.decisoes.splice(0, Infinity, ...app.decisoes.filter((d) => !(d.lotId === lote.id && depois(d.etapaId))));
  for (const [id, l] of app.lotes) if (l.parent === lote.id && l.criadoEm >= foto.t) app.lotes.delete(id);
  for (const k of [...estado.concluidas]) if (k >= i) estado.concluidas.delete(k);
  for (const k of [...estado.fotos.keys()]) if (k > i) estado.fotos.delete(k);
  estado.saida = null;
  app.tSim = foto.t;
  restaurar(app, foto);
  lote.registrar(app.tSim, rotaMod.etapas[i].titulo, `Etapa recomeçada: ${rotaMod.etapas[i].titulo}`);
  // A estação em cena pertence ao estado antigo: sai sem ser guardada.
  if (app._montada) app._montada = null;
  return true;
}

export function descartarProgresso(app) {
  guardarViva(app, null);
  app._montada = null;
}

// ---------------- aula salva ----------------
export function salvarAula(app) {
  const { lote, estado, rotaMod } = app;
  if (!lote || !rotaMod || app.desafio) return;
  const meu = (id) => id === lote.id || id?.startsWith(`${lote.id}-`);
  try {
    localStorage.setItem(CHAVE, JSON.stringify({
      rota: rotaMod.id, nome: rotaMod.nome, etapa: app.etapaIdx, titulo: app.etapa.titulo, total: rotaMod.etapas.length, data: Date.now(), t: app.tSim, seq: app.seq,
      lote: { id: lote.id, status: lote.status, criadoEm: lote.criadoEm, props: lote.props, serie: lote.serie.slice(-300), historico: lote.historico.map(({ t, etapa, acao }) => ({ t, etapa, acao })) },
      dados: estado.dados, opcoes: estado.opcoes, concluidas: [...estado.concluidas], fotos: [...estado.fotos],
      amostras: app.amostras.filter((a) => meu(a.lotId)), ensaios: app.ensaios.filter((e) => meu(e.lotId)), decisoes: app.decisoes.filter((d) => d.lotId === lote.id),
    }));
  } catch { /* sem espaço ou armazenamento bloqueado: a aula continua só na memória */ }
}

export function aulaSalva() {
  try {
    const a = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    return a?.rota && a.lote?.props && Number.isInteger(a.etapa) ? a : null;
  } catch { return null; }
}

export function esquecerAula() { try { localStorage.removeItem(CHAVE); } catch { /* nada a fazer */ } }

/** Recoloca a aula salva na memória, no começo da etapa em que parou. */
export function reabrirAula(app, a, meta, mod) {
  const lote = new Lot({ bebida: a.rota, prefixo: mod.prefixo, nome: mod.nome, props: a.lote.props, t: a.lote.criadoEm });
  Object.assign(lote, { id: a.lote.id, status: a.lote.status, historico: a.lote.historico, serie: a.lote.serie ?? [] });
  avancarSeq({ lote: Number(a.lote.id.split('-')[1]), amostra: Math.max(0, ...a.amostras.map((x) => Number(x.id.split('-')[1]) || 0)) });
  app.lotes.set(lote.id, lote);
  app.estados.set(lote.id, { etapa: a.etapa, concluidas: new Set(a.concluidas), opcoes: { ...mod.opcoesPadrao, ...a.opcoes }, dados: a.dados, fotos: new Map(a.fotos), revisando: null, real: null, saida: null });
  app.amostras.push(...a.amostras.map((x) => Object.assign(Object.create(Sample.prototype), x)));
  app.ensaios.push(...a.ensaios);
  app.decisoes.push(...a.decisoes);
  app.seq = Math.max(app.seq, a.seq ?? 0);
  app.tSim = Math.max(app.tSim, a.t ?? 0);
  Object.assign(app, { rota: meta, rotaMod: mod, lote, etapaIdx: a.etapa, modo: 'guiado', desafio: null });
}
