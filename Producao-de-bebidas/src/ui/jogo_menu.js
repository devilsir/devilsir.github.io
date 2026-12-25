// Estrutura do menu da vinícola: poucos capítulos no trilho e, dentro de cada um, uma página com o que há nele.
// Regra da casa: no máximo dois níveis, e só um deles visível por vez.
import { h } from './dom.js';
import { icone } from './icones.js';
import { estoqueLoja, campanhaLoja } from '../sim/progressao_loja.js';
import { resumoHigiene } from '../sim/higiene_setores.js';
import { BEBIDAS } from '../sim/catalogo_jogo.js';
import { cotarMercado, duracaoDiaVinicola } from '../sim/vinicola.js';

/** `direto`: o capítulo abre uma página própria em vez da lista. `extras`: abas que ficam como atalho discreto. */
export const MENU_JOGO = [
  { id: 'inicio', nome: 'Hoje', icone: 'clock', direto: 'gestao', extras: [],
    abas: [['gestao', 'Hoje'], ['relatorios', 'Relatórios'], ['eventos', 'Avaliações e inspeções'], ['concursos', 'Concursos'], ['salao', 'Salão de festas']] },
  { id: 'producao', nome: 'Produzir', icone: 'grape', extras: ['vinho', 'agro'],
    abas: [['safras', 'Safras'], ['receitas', 'Receita'], ['plantacao', 'Plantação'], ['adega', 'Adega'], ['fermentados', 'Oficina'], ['vinho', 'Garrafa e rótulo'], ['agro', 'Clima e estufa']] },
  { id: 'loja', nome: 'Vender', icone: 'market', extras: ['embalagens', 'terminal', 'organizar'],
    abas: [['mercado', 'Preços e balcão'], ['estrutura', 'Estoque e estrutura'], ['campanhas', 'Divulgação'], ['praca', 'Praça de alimentação'], ['degustacao', 'Degustação'],
      ['embalagens', 'Embalagens'], ['terminal', 'Caixa'], ['organizar', 'Arrumar a loja em 3D']] },
  { id: 'compras', nome: 'Comprar', icone: 'tag', direto: 'compras', extras: [], abas: [['compras', 'Comprar']] },
  { id: 'operacao', nome: 'Equipe', icone: 'people', extras: [], abas: [['equipe', 'Pessoas'], ['higiene', 'Limpeza'], ['verbas', 'Verbas']] },
  { id: 'mapa', nome: 'Mapa', icone: 'compass', direto: 'mapa', extras: [], abas: [['mapa', 'Mapa'], ['farmacia', 'Farmácia'], ['biblioteca', 'Biblioteca']] },
  { id: 'opcoes', nome: 'Ajustes', icone: 'gear', extras: [],
    abas: [['saves', 'Partidas'], ['personagem', 'Personagem'], ['ritmo', 'Duração do dia'], ['graficos', 'Gráficos'], ['controles', 'Controles']] },
];

export const paginaDoCapitulo = (grupo) => grupo.direto ?? `capitulo-${grupo.id}`;
export const capituloDa = (tab) => MENU_JOGO.find((g) => tab === `capitulo-${g.id}` || g.abas.some(([id]) => id === tab));
export const nomeDaAba = (tab) => capituloDa(tab)?.abas.find(([id]) => id === tab)?.[1] ?? capituloDa(tab)?.nome ?? '';

const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const conta = (n, um, varios) => `${numero.format(n)} ${n === 1 ? um : varios}`;
const naEquipe = (n) => (n ? conta(n, 'pessoa na equipe', 'pessoas na equipe') : 'Sem equipe');
const litros = (lotes) => lotes.reduce((n, l) => n + (Number(l.litros) || 0), 0);

/** Uma linha de situação por página: a pessoa decide sem precisar abrir. */
const SITUACAO = {
  safras: (s) => { const n = s.fermentando.length + s.paraAdega.length + s.liberando.length + s.pronto.length; return n ? `${conta(n, 'lote', 'lotes')} em andamento` : 'Nenhum lote em andamento'; },
  receitas: (s) => `${BEBIDAS[s.produto].nome} em produção`,
  plantacao: (s) => naEquipe(s.equipe.campo),
  adega: (s) => (s.liberando.length ? `${numero.format(litros(s.liberando))} L em maturação` : s.paraAdega.length ? `${conta(s.paraAdega.length, 'lote espera', 'lotes esperam')} barris` : 'Nada em maturação'),
  fermentados: (s) => { const n = Object.keys(s.fermentados?.lotes ?? {}).length; return n ? `${conta(n, 'lote', 'lotes')} em preparo` : 'Pães, laticínios, conservas e licores'; },
  mercado: (s) => (s.fiscal.suspenso ? 'Interditado até a reinspeção' : `Procura de mais ${conta(cotarMercado(s).disponivel, 'garrafa', 'garrafas')} hoje`),
  estrutura: (s) => { const e = estoqueLoja(s); return `${numero.format(e.estoque)} de ${numero.format(e.capacidade)} garrafas`; },
  campanhas: (s) => { const c = campanhaLoja(s); return c ? `${c.nome}: ${conta(c.restantes, 'dia restante', 'dias restantes')}` : 'Nenhuma campanha no ar'; },
  praca: (s) => naEquipe(s.equipe.praca),
  degustacao: (s) => (s.amostrasMesa.length ? `${conta(s.amostrasMesa.length, 'vinho servido', 'vinhos servidos')}` : 'Mesa vazia'),
  equipe: (s) => { const n = Object.values(s.equipe).reduce((t, v) => t + v, 0); return n ? conta(n, 'pessoa contratada', 'pessoas contratadas') : 'Ninguém contratado ainda'; },
  higiene: (s) => `Nota sanitária ${resumoHigiene(s).notaVistoria}%`,
  verbas: () => 'Quanto cada setor pode gastar',
  saves: () => 'Trocar, copiar ou começar outra',
  personagem: () => 'Rosto, roupa e acessórios',
  ritmo: (s) => `${duracaoDiaVinicola(s)} minutos por dia`,
  graficos: () => 'Desempenho e decorações de festa',
  controles: () => 'Teclado, mouse e toque',
};

const ICONES = { safras: 'layers', receitas: 'clipboard', plantacao: 'grape', adega: 'barrel', fermentados: 'factory', mercado: 'tag', estrutura: 'cube', campanhas: 'flag', praca: 'cup',
  degustacao: 'wineGlass', equipe: 'people', higiene: 'droplet', verbas: 'sliders', saves: 'book', personagem: 'compass', ritmo: 'clock', graficos: 'gear', controles: 'help' };

/** Página de um capítulo: lista curta, com a situação atual de cada item. */
export function paginaCapitulo(jogo, s, grupo) {
  const principais = grupo.abas.filter(([id]) => !grupo.extras.includes(id));
  const extras = grupo.abas.filter(([id]) => grupo.extras.includes(id));
  return h('div', { class: 'capitulo' },
    h('ul', { class: 'capitulo-lista' }, ...principais.map(([id, nome]) => h('li', {},
      h('button', { type: 'button', class: 'capitulo-item', 'data-jogo-foco': `abrir-${id}`, onclick: () => jogo.irTab(id) },
        icone(ICONES[id] ?? 'clipboard', 22, 'capitulo-icone'),
        h('span', { class: 'capitulo-nome' }, nome),
        h('span', { class: 'capitulo-situacao' }, SITUACAO[id]?.(s) ?? ''),
        icone('chevRight', 16, 'capitulo-seta'))))),
    extras.length > 0 && h('p', { class: 'capitulo-extras' }, 'Também aqui: ', ...extras.map(([id, nome]) =>
      h('button', { type: 'button', class: 'elo', 'data-jogo-foco': `abrir-${id}`, onclick: () => jogo.irTab(id) }, nome))),
    grupo.id === 'opcoes' && h('button', { type: 'button', class: 'bt capitulo-sair', onclick: () => jogo.sairParaInicio() }, icone('arrowLeft', 15), 'Salvar e sair para o início'));
}

/** Trilho lateral. As classes de estado são atualizadas no lugar, sem reconstruir os botões. */
export function montarTrilho(jogo) {
  const botoes = MENU_JOGO.map((g) => [g, h('button', { type: 'button', class: 'trilho-item', 'data-capitulo': g.id, onclick: () => jogo.irTab(paginaDoCapitulo(g)) },
    icone(g.icone, 19), h('span', {}, g.nome))]);
  const buscar = h('button', { type: 'button', class: 'trilho-item trilho-buscar', onclick: () => jogo.irTab('buscar') }, icone('search', 19), h('span', {}, 'Buscar'), h('kbd', {}, '/'));
  const el = h('nav', { class: 'cine-trilho', 'aria-label': 'Menu da vinícola' }, ...botoes.map(([, b]) => b), buscar);
  return { el, atualizar(tab) {
    const atual = capituloDa(tab);
    for (const [g, b] of botoes) {
      if (g === atual) b.setAttribute('aria-current', tab === paginaDoCapitulo(g) ? 'page' : 'true');
      else b.removeAttribute('aria-current');
    }
    if (tab === 'buscar') buscar.setAttribute('aria-current', 'page'); else buscar.removeAttribute('aria-current');
    // Em telas estreitas o trilho rola na horizontal.
    el.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  } };
}

const TECLAS = [
  ['Andar', 'W A S D ou setas'], ['Olhar', 'Arraste com o mouse'], ['Interagir', 'E'], ['Menu', 'Esc'], ['Mapa', 'M'], ['Correr', 'Shift liga e desliga'],
  ['Pular ou mergulhar', 'Espaço'], ['Agachar', 'C'], ['Aproximar', 'Z ou roda do mouse'], ['Trocar a câmera', 'V'], ['Esconder a interface', 'H'], ['Buscar no menu', '/'],
];
export const paginaControles = () => h('div', { class: 'jogo-pilha' },
  h('dl', { class: 'controles' }, ...TECLAS.map(([nome, tecla]) => h('div', {}, h('dt', {}, nome), h('dd', {}, tecla)))),
  h('p', { class: 'jogo-texto' }, 'No celular, use o joystick para andar e arraste a cena para olhar. O tempo para enquanto o menu está aberto.'));
