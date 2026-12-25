// Lotes de demonstração: o estado real do lote ao chegar em cada etapa, para quem pula direto para ela.
// Os números ficam em demos_estados.js, gravado por "npm run rotas -- --gravar" ao percorrer cada rota do começo ao fim.
import { PROPS_PADRAO } from '../sim/lot.js';

/** Prepara o lote do App para entrar na etapa `i`. Devolve true quando usou uma demonstração. */
export async function carregarDemo(app, i = app.etapaIdx) {
  const { lote, estado, rotaMod } = app, etapa = rotaMod.etapas[i];
  const { ESTADOS } = await import('./demos_estados.js');
  const demo = i > 0 ? structuredClone(ESTADOS[rotaMod.id]?.[etapa.id]) : null;
  lote.props = { ...PROPS_PADRAO, ...rotaMod.loteInicial(estado.opcoes), ...demo?.props };
  estado.dados = demo?.dados ?? {};
  estado.opcoes = { ...demo?.opcoes, ...estado.opcoes };
  lote.status = 'em processo';
  if (!demo) return false;
  lote.registrar(app.tSim, etapa.titulo, 'Lote de demonstração: as etapas anteriores não foram feitas por você.');
  // Leituras de etapas anteriores que esta usa nas contas (ex.: teor antes da diluição).
  for (const l of demo.leituras) {
    if (app.ensaiosDe({ ponto: l.ponto, tipo: l.tipo }).length) continue;
    app.ensaios.push({ id: `EN-D${app.ensaios.length + 1}`, amostraId: 'demonstração', lotId: lote.id, ponto: l.ponto, pontoLabel: l.pontoLabel, etapaId: l.etapaId, tipo: l.tipo,
      resultado: { tipo: l.tipo, valor: l.valor, unidade: l.unidade, texto: l.texto, valido: true, erros: [] }, t: app.tSim, instrumento: 'Demonstração', demonstracao: true });
  }
  return true;
}
