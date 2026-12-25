// HUD da visita: onde estou, que horas são, quanto tenho, qual é o próximo passo e o que a tecla E faz aqui.
// Todo o resto mora no menu (Esc) e no mapa (M).
import { movimentoReduzido } from '../render/movimento.js';
import { h, limpar } from './dom.js';
import { icone } from './icones.js';
import { textoHud } from './hud_visita_cache.js';
import { iconeTempo, chaveIconeTempo } from './jogo_tempo_visual.js';
import { climaDaFazenda } from '../sim/agro_vinicola.js';

/** Ação principal (tecla E) e atalhos de cada lugar. Os atalhos aparecem na página Hoje do menu. */
export const NESTE_LUGAR = {
  mercado: { atalhos: [['Preços e balcão', 'mercado'], ['Arrumar a loja em 3D', 'organizar'], ['Comprar decoração', 'compras', 'decoracao']] },
  adega: { usar: 'Cuidar da adega', atalhos: [['Lotes e barris', 'adega'], ['Comprar equipamentos', 'compras', 'equipamentos', 'adega']] },
  campo: { usar: 'Cuidar da plantação', atalhos: [['Plantação', 'plantacao'], ['Clima e estufa', 'agro']] },
  cantina: { usar: 'Escolher a receita', atalhos: [['Receita', 'receitas'], ['Safras', 'safras'], ['Comprar equipamentos', 'compras', 'equipamentos', 'cantina']] },
  lab: { usar: 'Usar o instrumento à frente', atalhos: [['Comprar equipamentos', 'compras', 'equipamentos', 'lab']] },
  fabrica: { usar: 'Operar a oficina', atalhos: [['Oficina', 'fermentados']] },
  praca: { usar: 'Cuidar da praça', atalhos: [['Praça de alimentação', 'praca']] },
  farmacia: { usar: 'Abrir o acervo', atalhos: [['Acervo da farmácia', 'farmacia']] },
  biblioteca: { usar: 'Pesquisar no acervo', atalhos: [['Pesquisar na biblioteca', 'biblioteca']] },
  estufa: { usar: 'Cuidar do cultivo', atalhos: [['Clima e estufa', 'agro']] },
  concurso: { usar: 'Ver os concursos', atalhos: [['Concursos', 'concursos']] },
  salao: { usar: 'Reservar o salão', atalhos: [['Salão de festas', 'salao']] },
  limpeza: { usar: 'Organizar a limpeza', atalhos: [['Limpeza', 'higiene']] },
};

export function montarHud(jogo, { dinheiro }) {
  const lugar = h('strong', { class: 'hud-lugar' });
  const tempo = h('span', { class: 'menu-hud-tempo' }), relogio = h('span', { 'data-relogio-jogo': true }), caixa = h('span', { class: 'hud-caixa' });
  const ganho = h('span', { class: 'hud-ganho', 'aria-hidden': 'true' });
  let irMeta = null, ultimoCaixa = null, chaveTempo = null;
  const meta = h('button', { class: 'hud-meta', type: 'button', onclick: () => irMeta?.() });
  const legenda = h('p', { class: 'hud-legenda', role: 'status' });
  const acoes = h('div', { class: 'hud-usar' });
  const modos = h('p', { class: 'hud-modos', role: 'status' });
  const atalho = (nome, tecla, ic, fn) => h('button', { class: 'hud-atalho', type: 'button', onclick: fn, 'aria-keyshortcuts': tecla }, icone(ic, 17), h('span', {}, nome), h('kbd', {}, tecla));
  const raiz = h('aside', { class: 'jogo-hud', hidden: true, 'aria-label': 'Visita da vinícola' },
    h('div', { class: 'hud-estado' }, lugar, h('p', { class: 'hud-linha' }, tempo, relogio, caixa, ganho), meta),
    h('div', { class: 'hud-atalhos' }, atalho('Mapa', 'M', 'compass', () => jogo.abrir('mapa')), atalho('Menu', 'Esc', 'sliders', () => jogo.abrirMenu())),
    modos,
    h('div', { class: 'hud-pe' }, legenda, acoes));

  const hud = {
    raiz,
    hora() {
      const s = jogo.dados.atual;
      if (!s) return;
      textoHud(relogio, jogo.horaJogo());
      const clima = climaDaFazenda(s), chave = chaveIconeTempo(clima);
      if (chave !== chaveTempo) { chaveTempo = chave; tempo.replaceChildren(...[iconeTempo(clima, { compacto: true })].filter(Boolean)); }
    },
    legenda(texto) { textoHud(legenda, texto || ''); legenda.hidden = !texto; },
    modo({ corrida, nado }) {
      const texto = nado === 'submerso' ? 'Mergulhando. Espaço para subir' : nado ? 'Nadando. Espaço para mergulhar' : corrida ? 'Correndo' : '';
      textoHud(modos, texto);
      modos.hidden = !texto;
    },
    /** `usar`: [texto, fn, desabilitado]; `outros`: botões secundários no mesmo formato. */
    atualizar({ nome, valor, objetivo, aviso, usar, outros = [], legenda: texto }) {
      textoHud(lugar, nome);
      textoHud(caixa, valor == null ? '' : dinheiro(valor));
      if (valor != null && ultimoCaixa != null && valor > ultimoCaixa && !document.hidden) {
        ganho.textContent = `+ ${dinheiro(valor - ultimoCaixa)}`;
        ganho.getAnimations().forEach((a) => a.cancel());
        ganho.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none', offset: .14 }, { opacity: 1, offset: .7 }, { opacity: 0, transform: 'translateY(-5px)' }], { duration: 2600, easing: 'ease-out' });
      }
      ultimoCaixa = valor;
      irMeta = objetivo?.ir ?? null;
      meta.hidden = !objetivo;
      meta.toggleAttribute('data-aviso', !!aviso);
      if (objetivo) meta.replaceChildren(h('span', { class: 'hud-meta-rotulo' }, objetivo.rotulo), h('span', {}, objetivo.texto));
      hud.legenda(texto);
      limpar(acoes).append(...[usar, ...outros].filter(Boolean).map(([rotulo, fn, desabilitado], i) => h('button', { type: 'button', class: `hud-bt-usar${i || !usar ? ' secundario' : ''}`, onclick: fn, disabled: !!desabilitado },
        i === 0 && usar && h('kbd', {}, 'E'), h('span', {}, rotulo))));
      hud.hora();
    },
    reiniciar() { ultimoCaixa = null; chaveTempo = null; },
  };
  hud.modo({});
  return hud;
}

/** Cartela com o nome do lugar, como num filme. */
export function cartela(titulo, subtitulo = '') {
  document.querySelector('.cartela')?.remove();
  const el = h('div', { class: 'cartela', 'aria-hidden': 'true' }, h('strong', {}, titulo), subtitulo && h('span', {}, subtitulo));
  const cena = document.getElementById('cena');
  el.style.setProperty('--u', `${cena.clientWidth / 100}px`); // o título acompanha a cena, não a janela
  cena.append(el);
  setTimeout(() => el.remove(), 3600);
}

/** Corte com escurecimento entre dois lugares do campus. */
export async function corte(fn) {
  const rapido = movimentoReduzido();
  const veu = h('div', { class: 'veu', 'aria-hidden': 'true' });
  document.body.append(veu);
  try {
    if (!rapido) await veu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 230, easing: 'ease-in', fill: 'forwards' }).finished;
    fn();
    if (!rapido) await veu.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' }).finished;
  } finally { veu.remove(); }
}
