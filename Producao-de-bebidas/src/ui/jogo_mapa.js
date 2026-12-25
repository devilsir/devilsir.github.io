// Mapa do campus desenhado com as medidas reais dos prédios. Clicar num lugar leva a pessoa até ele.
import { h } from './dom.js';
import { SETORES_MAPA } from '../sim/mapa_vinicola.js';
import { FUNDOS_MERCADO } from '../sim/layout_mercado.js';
import { SETORES } from '../sim/vinicola.js';

const X0 = -37, X1 = 43, Z0 = -22.5, Z1 = 36, LARG = X1 - X0, ALT = Z1 - Z0;
const px = (x) => (x - X0) / LARG * 100, pz = (z) => (z - Z0) / ALT * 100;

const LUGARES = {
  mercado: ['Loja', 'Balcão, prateleiras e clientes.'], adega: ['Adega', 'Barris e garrafas guardadas, no subsolo da loja.'],
  campo: ['Plantação', 'Talhões de uva e outras culturas.'], cantina: ['Cantina', 'Preparo e envase das bebidas.'],
  lab: ['Laboratório', 'Análise e liberação dos lotes.'], fabrica: ['Oficina', 'Pães, laticínios, conservas e licores.'],
  estufa: ['Estufa', 'Cultivo protegido.'], praca: ['Praça', 'Vitrine e mesas para visitantes.'],
  biblioteca: ['Biblioteca', 'Livros e glossário para consultar.'], farmacia: ['Farmácia', 'Galeria didática de biotecnologia.'],
  concurso: ['Concursos', 'Provas e julgamento dos produtores.'], salao: ['Salão', 'Festas, buffet e piscina.'], limpeza: ['Limpeza', 'Lavatório e depósito de materiais.'],
};
const EQUIPE = { concurso: 'pavilhao' };

function area(id, s) {
  if (id === 'mercado') return [-6.2, 6.2, -FUNDOS_MERCADO[s.ampliacaoMercado], 4.9];
  if (id === 'adega') return [-6.2, 6.2, 5.6, 9.6];
  const [x0, x1, z0, z1] = SETORES_MAPA[id].area;
  return [x0, x1, Math.max(z0, Z0 + 1), z1];
}

/** O que pede atenção em cada lugar. */
export function avisoDoLugar(s, id) {
  if (id === 'cantina' && s.pronto.length) return 'Há bebida pronta para engarrafar.';
  if (id === 'lab' && s.fermentando.some((l) => l.dia <= s.dia)) return 'Há lotes prontos para análise.';
  if (id === 'adega' && s.paraAdega.length) return 'Há vinho esperando barris.';
  if (id === 'mercado' && s.fiscal.suspenso) return 'A loja está interditada.';
  if (id === 'mercado' && !s.garrafas.some((g) => g.qtd > 0)) return 'As prateleiras estão vazias.';
  return '';
}

const VIAS = 'M-18 12H37.5M-18 8.4V12M-11 12V14.7M15 12V14.7M1.9 12V14.9M32 12V14.5M-27 12H-18M-24.2 12V16M0 9.6V12M13.4 -4.5V12M25.4 8.8V12M37.5 7.8V12M-8 -9.5H13.4M24.5 -7.8V-6';

export function painelMapa(jogo, s) {
  const naCena = jogo.app.local === 'mercado' && jogo.app.estacao?.mercado;
  const aqui = naCena ? naCena.setor() : null, pos = naCena && jogo.app.estacao.explorador.pos;
  const legenda = h('p', { class: 'mapa-legenda', 'aria-live': 'polite' });
  const contar = (id) => {
    const [nome, texto] = LUGARES[id], n = s.equipe[EQUIPE[id] ?? id], aviso = avisoDoLugar(s, id);
    legenda.replaceChildren(h('strong', {}, nome), ` ${texto} `, n > 0 ? `${n} ${n === 1 ? 'pessoa' : 'pessoas'} na equipe. ` : SETORES[EQUIPE[id] ?? id] ? 'Sem equipe. ' : '', aviso && h('em', {}, aviso));
  };
  const padrao = () => { if (aqui && LUGARES[aqui]) contar(aqui); else legenda.textContent = 'Escolha um lugar para ir até lá.'; };
  const lugares = Object.keys(LUGARES).map((id) => {
    const [x0, x1, z0, z1] = area(id, s), aviso = avisoDoLugar(s, id);
    return h('button', { type: 'button', class: 'mapa-lugar', 'data-lugar': id, 'data-jogo-foco': `ir-${id}`, 'aria-current': id === aqui ? 'location' : null,
      'aria-label': `Ir para ${LUGARES[id][0]}${id === aqui ? ' (você está aqui)' : ''}${aviso ? `. ${aviso}` : ''}`,
      style: { left: `${px(x0)}%`, top: `${pz(z0)}%`, width: `${(x1 - x0) / LARG * 100}%`, height: `${(z1 - z0) / ALT * 100}%` },
      onclick: () => jogo.visitar(id), onmouseenter: () => contar(id), onfocus: () => contar(id), onmouseleave: padrao },
    h('span', {}, LUGARES[id][0]), aviso && h('i', { class: 'mapa-aviso', 'aria-hidden': 'true' }));
  });
  const planta = h('div', { class: 'mapa-planta', html:
    `<svg viewBox="${X0} ${Z0} ${LARG} ${ALT}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path class="mapa-via" d="${VIAS}"/>
      <g class="mapa-fileiras">${Array.from({ length: 11 }, (_, i) => `<path d="M${-34.5 + i * 2.55} -4V7.4"/>`).join('')}</g>
    </svg>` });
  planta.append(...lugares);
  if (pos) planta.append(h('span', { class: 'mapa-voce', 'aria-hidden': 'true', style: { left: `${Math.max(1, Math.min(99, px(pos.x)))}%`, top: `${Math.max(1, Math.min(99, pz(aqui === 'adega' ? 7.6 : pos.z)))}%` } }));
  padrao();
  return h('div', { class: 'mapa-campus' }, planta, legenda,
    h('p', { class: 'capitulo-extras' }, 'Consultar sem sair daqui: ',
      h('button', { type: 'button', class: 'elo', onclick: () => jogo.irTab('biblioteca') }, 'Biblioteca'),
      h('button', { type: 'button', class: 'elo', onclick: () => jogo.irTab('farmacia') }, 'Acervo da farmácia')));
}
