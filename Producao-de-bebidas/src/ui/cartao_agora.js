// Cartão "Agora": uma coisa de cada vez, com a razão dela e o botão que resolve.
import { h, limpar, toast } from './dom.js';
import { icone } from './icones.js';
import { fmtH } from '../rotas/comum.js';
import { abrirDecisao } from './decisao.js';
import { executarPasso } from './passos.js';

const RITMOS = [[60, 'Normal'], [600, 'Rápido'], [3600, 'Muito rápido']];
const duracao = (s) => (s < 8 ? 'Quase lá.' : s < 90 ? `Cerca de ${Math.round(s / 5) * 5} segundos neste ritmo.` : `Cerca de ${Math.round(s / 60)} minutos neste ritmo.`);

export function cartaoAgora(ui) {
  const { app } = ui;
  const rotulo = h('p', { class: 'agora-rotulo' }), texto = h('p', { class: 'agora-texto', role: 'status' }), porque = h('p', { class: 'agora-porque' });
  const resta = h('p', { class: 'agora-resta' }), acoes = h('div', { class: 'agora-acoes' });
  const el = h('section', { class: 'agora', 'aria-label': 'Próximo passo' }, rotulo, texto, porque, resta, acoes);
  let chave = null, passo = null;

  const bt = (nome, fn, { principal = false, ic = '' } = {}) => h('button', { type: 'button', class: `bt${principal ? ' destaque' : ''}`, onclick: fn }, ic && icone(ic, 15), nome);
  const elo = (nome, fn) => h('button', { type: 'button', class: 'elo', onclick: fn }, nome);
  const fazer = () => {
    if (!executarPasso(app, passo)) toast('Este controle ainda não pode ser usado.');
    ui.atualizarAgora();
  };
  const mostrar = () => ui.mostrarPasso(passo);

  function botoes() {
    if (passo.espera) return RITMOS.map(([v, nome]) => h('button', { type: 'button', class: 'bt mini', 'aria-pressed': String(app.acel === v), onclick: (e) => {
      app.acel = v;
      ui.relogio();
      for (const b of acoes.children) b.setAttribute('aria-pressed', String(b === e.currentTarget));
    } }, nome));
    if (passo.instr) return [bt('Abrir o laboratório', () => ui.abrirLab(passo.instr, passo.amostra), { principal: true, ic: 'flask' })];
    if (passo.decisao) return [bt('Decidir', () => abrirDecisao(ui, app.etapa), { principal: true, ic: 'scale' })];
    if (passo.refazer != null) return [bt(passo.refazer === app.etapaIdx ? 'Recomeçar a etapa' : `Voltar a ${app.rotaMod.etapas[passo.refazer].titulo}`, () => ui.recomecarEtapa(passo.refazer), { principal: true, ic: 'rotate' })];
    if (passo.proxima) {
      const ultima = app.etapaIdx === app.rotaMod.etapas.length - 1;
      return [bt(ultima ? 'Concluir a rota' : 'Próxima etapa', () => ui.concluir(), { principal: true, ic: ultima ? 'flag' : 'arrowRight' })];
    }
    if (passo.ponto) return [bt('Coletar amostra', fazer, { principal: true, ic: 'pipette' })];
    if (passo.horas) return [bt(`Avançar ${fmtH(passo.horas)}`, fazer, { principal: true, ic: 'fastForward' })];
    if (passo.maquina) return [bt('Mostrar onde', mostrar, { ic: 'target' }), elo('Fazer por mim', fazer)];
    return [];
  }

  return {
    el,
    atualizar(novo) {
      el.hidden = !novo;
      if (!novo) { chave = null; return; }
      passo = novo;
      el.toggleAttribute('data-espera', !!passo.espera);
      // Os números da espera mudam o tempo todo: o leitor de tela não precisa ouvir cada um.
      texto.setAttribute('aria-live', passo.espera ? 'off' : 'polite');
      if (texto.textContent !== passo.texto) texto.textContent = passo.texto;
      const razao = passo.porque ?? '';
      if (porque.textContent !== razao) porque.textContent = razao;
      const falta = passo.espera && passo.restaMin > 0 ? duracao(passo.restaMin * 60 / app.acel) : '';
      if (resta.textContent !== falta) resta.textContent = falta;
      const nova = JSON.stringify([passo.espera, passo.maquina, passo.id, passo.ponto, passo.instr, passo.amostra, passo.horas, passo.decisao, passo.proxima, passo.refazer]);
      if (nova === chave) return;
      chave = nova;
      rotulo.textContent = passo.espera ? 'Em andamento' : passo.proxima ? 'Etapa pronta' : 'Agora';
      limpar(acoes).append(...botoes());
    },
  };
}
