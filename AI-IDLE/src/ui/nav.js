// Mapa de navegação. Um só nível: cada destino abre uma lista curta; cada linha abre uma tela, com "voltar".
// Linha: [painel, aba, nome, situação(S), atalho opcional no topo da tela: [texto, painel, aba]]
import { h, usd, short, num, kw } from './dom.js';
import { icone } from './icones.js';
import { REGIONS } from '../data/regions.js';
import { oni, fase } from '../sim/clima.js';
import { rotas } from '../sim/geo.js';
import { readyCount } from '../sim/deliveries.js';

const n = (q, um, varios, zero) => q ? `${q} ${q === 1 ? um : varios}` : zero, protestos = S => Object.values(S.society).filter(r => r.protests.length).length;
export const HUBS = [
  { id: 'trabalho', n: 'Trabalho', p: [
    ['trabalho', 'Tarefas', 'Tarefas', S => [n(S.offers.length, 'proposta nova', 'propostas novas'), n(S.tasks.length, 'em andamento', 'em andamento')].filter(Boolean).join(', ') || 'nenhuma agora'],
    ['trabalho', 'Agentes', 'Agentes de IA', S => n(S.agents.length, 'agente', 'agentes', 'nenhum ainda')],
    ['produtos', 'Seus produtos', 'Produtos', S => S.products.length ? `${S.products.length} no total, ${short(S.stat.users)} usuários` : 'nenhum ainda', ['Novo produto', 'produtos', 'Novo produto']],
  ], mais: [['mercado', 'Contratos corporativos', 'Contratos com empresas', S => n(S.dealOffers.length, 'proposta', 'propostas', '')], ['mercado', 'Concorrentes', 'Concorrentes'], ['mercado','Benchmarks','Benchmarks'], ['mercado', 'Tendências', 'Tendências'], ['trabalho', 'Fluxo', 'Etapas do trabalho'], ['produtos', 'Novo produto', 'Novo produto']] },
  { id: 'ia', n: 'IA', p: [
    ['modelos', 'Mercado', 'Modelos à venda', () => 'comparar e contratar'],
    ['modelos', 'Planos', 'Assinaturas', S => n(S.subs.length, 'ativa', 'ativas', 'nenhuma ainda')],
    ['laboratorio', 'Treinar', 'Treinar um modelo', S => S.trainings.some(t => t.status === 'rodando') ? n(S.trainings.filter(t=>t.status==='rodando').length,'treino em andamento','treinos em andamento','') : n(S.models.length, 'modelo seu', 'modelos seus', 'nenhum ainda'), ['Comprar dados', 'laboratorio', 'Dados']],
    ['pesquisa', 'Árvore', 'Pesquisa', S => S.research.active ? 'em andamento' : 'parada'],
  ], mais: [['laboratorio', 'Dados', 'Dados de treino', S => n(S.datasets.length, 'conjunto', 'conjuntos', '')], ['laboratorio', 'Modelos', 'Seus modelos', S => n(S.models.length, 'modelo', 'modelos', '')], ['modelos', 'Contratos', 'Contratos de API'], ['modelos', 'Calculadora', 'Calcular custo'], ['laboratorio', 'Experimentos', 'Experimentos e auditorias'], ['laboratorio', 'Arquitetura', 'Arquitetura do modelo'], ['pesquisa', 'Publicações', 'Publicações']] },
  { id: 'infra', n: 'Servidores', p: [
    ['hardware', 'Servidores', 'Seus servidores', S => { const v = S.sites.flatMap(s => s.servers), f = v.filter(x => x.state === 'falha').length; return f ? `${f} com defeito` : n(v.length, 'instalado', 'instalados', 'nenhum ainda'); }, ['Comprar', 'hardware', 'Comprar']],
    ['construir', 'Módulos', 'Construir', () => 'móveis, racks e refrigeração'],
    ['hardware', 'Entregas', 'Caixa de entregas', S => readyCount(S) ? n(readyCount(S), 'encomenda para retirar', 'encomendas para retirar') : n(S.orders.length, 'entrega a caminho', 'entregas a caminho', 'nenhuma encomenda')],
    ['construir', 'Ampliar', 'Ampliar o prédio', S => S.sites.some(s => s.obra) ? 'obra em andamento' : 'andares, subsolo e pátio'],
    ['construir', 'Instalação', 'Energia e temperatura', S => kw(S.stat.kwIT) + ' em uso'],
  ], mais: [['hardware', 'Comprar', 'Comprar', S => n(S.orders.length, 'entrega a caminho', 'entregas a caminho', 'kits e peças')], ['hardware', 'Estoque', 'Montar e instalar', S => n(S.stock.length, 'pronto para instalar', 'prontos para instalar', '')], ['hardware', 'Nuvem', 'Alugar na nuvem', S => n(S.cloud.length, 'aluguel', 'aluguéis', '')], ['construir', 'Energia', 'Contrato de energia'], ['construir', 'Água', 'Água'], ['construir', 'Segurança', 'Segurança das instalações'], ['hardware', 'Cabe?', 'O modelo cabe?']] },
  { id: 'mundo', n: 'Mundo', p: [
    ['mundo', 'Regiões', 'Abrir em outra região', S => n(S.sites.length, 'local', 'locais')],
    ['noticias', 'Manchetes', 'Notícias', S => S.news[0]?.t || ''],
    ['mundo', 'Clima', 'Clima', S => { const f = fase(oni(S)); return f.k ? `${f.n} ${f.f}` : 'sem El Niño'; }],
    ['sociedade', 'Regiões', 'Opinião pública', S => n(protestos(S), 'região com protesto', 'regiões com protesto', 'tudo calmo')],
  ], mais: [['mundo', 'Instalações', 'Seus locais'], ['mundo', 'Geopolítica', 'Rotas e proteções', S => n(Object.values(rotas(S)).filter(x => x > .12).length, 'rota apertada', 'rotas apertadas', '')], ['sociedade', 'Programas', 'Programas sociais'],['sociedade','Debates','Rede social e ética',S=>n((S.civic?.cases||[]).filter(c=>c.status==='pendente').length,'decisão pendente','decisões pendentes','sem decisões')], ['noticias', 'Índices', 'Índices de preços']] },
  { id: 'empresa', n: 'Empresa', p: [
    ['pessoas', 'Equipe', 'Equipe', S => S.strike ? 'em greve' : n(S.staff.length, 'pessoa', 'pessoas'), ['Contratar', 'pessoas', 'Contratar']],
    ['financas', 'Resultado', 'Dinheiro', S => usd(S.cash) + ' em caixa'],
    ['financas', 'Crédito', 'Empréstimo e investidores', S => S.loans?.length ? n(S.loans.length, 'empréstimo', 'empréstimos') : ''],
    ['painel', 'Metas', 'Metas', S => `${S.missions.done.length} missões concluídas`],
  ], mais: [['painel', 'Visão geral', 'Resumo geral'], ['financas', 'Gráficos', 'Gráficos'], ['pessoas', 'Contratar', 'Contratar'], ['pessoas', 'Departamentos', 'Departamentos'], ['painel', 'Diário', 'Diário']] },
  { id: 'menu', n: 'Menu', fora: 1, p: [
    ['ajustes', 'Jogo', 'Salvar e sair'], ['ajustes', 'Som e imagem', 'Som e imagem'], ['ajustes', 'Acessibilidade', 'Acessibilidade e atalhos'], ['enciclopedia', 'Artigos', 'Aprender sobre IA'], ['enciclopedia', 'Glossário', 'Glossário'], ['enciclopedia', 'Conquistas', 'Conquistas'],
  ], mais: [] },
];
/** Para onde cada missão leva */
export const MISSAO = { m1: ['modelos', 'Planos'], m2: ['trabalho', 'Agentes'], m4: ['pessoas', 'Contratar'], m5: ['hardware', 'Comprar'], m6: ['produtos', 'Novo produto'], m9: ['laboratorio', 'Dados'], m10: ['laboratorio', 'Treinar'], m11: ['laboratorio', 'Modelos'], m12: ['mundo', 'Regiões'], m13: ['construir', 'Instalação'], m14: ['construir', 'Água'] };
const todas = q => [...q.p, ...q.mais];
export const hubDe = id => HUBS.find(q => 'h.' + q.id === id || todas(q).some(l => l[0] === id));
export const pagina = (id, aba) => { const l = HUBS.flatMap(todas).filter(l => l[0] === id); return l.find(l => l[1] === aba) || l[0]; };

const lineKey = l => l[0] + ':' + l[1];
const linha = (G, l, aviso) => h('button.linha', { type: 'button', 'data-nav-key': lineKey(l), onclick: () => G.go(l[0], l[1]) }, h('span.nome', l[2], aviso ? h('span.dot') : null), h('small', l[3]?.(G.S) || ''), icone('seta', 16));
export const painelHub = (q, avisos, topo) => ({
  id: 'h.' + q.id, n: q.n, tabs: [''], hub: q,
  render(G) {
    const root = h('div.hub', h('div.hub-urgent', topo?.(G)), h('div.linhas', q.p.map(l => linha(G, l, avisos(l[0], l[1])))),
      q.mais.length ? h('details.mais', h('summary', 'Mais opções'), h('div.corpo.linhas', q.mais.map(l => linha(G, l, avisos(l[0], l[1]))))) : null);
    root._urgentKey = JSON.stringify(G.S.decisions || []);
    return root;
  },
  refresh(G, root) {
    if (!root) return false;
    const rows = new Map([...root.querySelectorAll('[data-nav-key]')].map(el => [el.dataset.navKey, el]));
    for (const l of todas(q)) {
      const el = rows.get(lineKey(l)); if (!el) continue;
      const small = el.querySelector('small'), text = l[3]?.(G.S) || '';
      if (small.textContent !== text) small.textContent = text;
      const nome = el.querySelector('.nome'), dot = nome.querySelector('.dot'), show = avisos(l[0], l[1]);
      if (show && !dot) nome.append(h('span.dot')); else if (!show && dot) dot.remove();
    }
    if (topo) {
      const key = JSON.stringify(G.S.decisions || []);
      if (root._urgentKey !== key) { root._urgentKey = key; root.querySelector('.hub-urgent').replaceChildren(...(topo(G) || []).flat(Infinity).filter(Boolean)); }
    }
    return true;
  },
});

// Seções que nunca ficam recolhidas: o que é ação ou urgência
const ABERTA = /^(Tempo local|Caixa de entregas|Disponíveis para retirada|Em trânsito|Decis|Propostas|Em andamento|Novo trein|Construir um|Seus conj|Entregas|Servidores (instalados|prontos)|Missões|Grupos|Contratos (ativos|de energia)|Implantar|Assinaturas|Onde você|Respostas|Montar|Imagem|Dados de pré|Investidores)/;
/** Enxuga uma tela: mostra a primeira seção, recolhe as demais pelo título e deixa só três números à vista */
export function enxugar(raiz, chave, G) {
  if (!raiz || raiz.tagName !== 'DIV') return raiz; const mem = G.abertas ||= {};
  const dobra = (titulo, k, filhos, padrao, cls) => { const d = h('details.' + cls, h('summary', titulo), h('div.corpo', filhos)), ab = mem[k] ?? padrao; d.open = ab; d.dataset.k = k; d.addEventListener('toggle', () => { if (d.open === (mem[k] ?? padrao)) return; mem[k] = d.open; if (d.open && d.querySelector('canvas')) G.rerender(); }); return d; };
  for (const g of raiz.querySelectorAll(':scope > .grid3')) if (g.children.length > 4) { const resto = [...g.children].slice(3), d = dobra('Mais números', chave + '/num', h('div.grid3', resto), false, 'mais'); g.after(d); }
  const ajuda = [...raiz.querySelectorAll(':scope > details.edu')]; for (const e of ajuda) e.remove(); const fim = () => { if (ajuda.length) { const d = ajuda[0], a = d.lastElementChild; for (const e of ajuda.slice(1)) a.append(...e.lastElementChild.childNodes); raiz.append(d); } return raiz; };
  const nos = [...raiz.childNodes], ini = nos.findIndex(x => x.tagName === 'H3'); if (ini < 0) return fim(); const secs = []; for (const x of nos.slice(ini)) x.tagName === 'H3' ? secs.push([x, []]) : secs.at(-1)[1].push(x);
  secs.forEach(([t, c], i) => { if (i === 0 || ABERTA.test(t.textContent)) return; t.remove(); const d = dobra([...t.childNodes], `${chave}/${t.textContent.replace(/\d+/g, '')}`, c, false, 'sec'); (i + 1 < secs.length ? raiz.insertBefore(d, secs[i + 1][0]) : raiz.append(d)); }); return fim();
}
