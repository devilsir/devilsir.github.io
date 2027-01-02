import {sandboxFlag} from '../sim/sandbox.js';
import {timeAt,calendarDuration,calendarClock,CLOCK_EXPLANATION} from '../sim/calendar.js';
// Painéis: Empresa, Modelos (mercado, contratos, calculadora), Trabalho (agentes, fluxo), Pessoas (RH).
import { h, g, num, short, usd, pct, tok, dateStr, params, bar, meter, stat, liveReadout, refreshReadouts, tag, btn, edu, chart, hbars, RES, tt } from './dom.js';
import { MODELS, MODEL, VENDORS, LIC, PLANS, API_TIERS, DOM, DK } from '../data/models.js';
import { AGENT_ROLES, ROLES, DEPTS, SK, TRAITS, STAGES } from '../data/people.js';
import { GOALS } from '../data/market.js';
import { now, day, frontier, has, sum, CATS, post, can } from '../sim/core.js';
import { getModel, hosting, avgScore } from '../sim/compute.js';
import * as W from '../sim/work.js';
import { MISSIONS } from '../sim/missions.js';
import { researchRate } from '../sim/game.js';
import { fame, currentUsers } from '../sim/market.js';
import { stationRoster } from '../sim/stations.js';
import { agentBulk } from './agent-bulk.js';
import { activeCatalog, archivedCatalog, modelRetired,historicalRetired } from '../sim/model-lifecycle.js';
import { nomeNivel } from '../sim/niveis.js';
import { modelIdentityLabel } from './model-identity.js';

export const field = (G, k, def) => G.form[k] ?? def;
export function inp(G, k, def, a = {}) { const v = field(G, k, def); const el = h('input', { type: a.type || 'number', value: v, min: a.min, max: a.max, step: a.step || 'any', 'aria-label': a.label || k, style: a.w ? { width: a.w } : null, placeholder: a.ph, oninput: e => { G.form[k] = a.type === 'text' ? e.target.value : +e.target.value; a.on?.(); } }); return el; }
export function sel(G, k, def, opts, a = {}) { let v = field(G, k, def);if(opts.length&&!opts.some(([id])=>String(id)===String(v))){v=opts.find(([id])=>String(id)===String(def))?.[0]??opts.find(([, ,dis])=>!dis)?.[0]??opts[0][0];G.form[k]=v;} return h('select', { 'aria-label': a.label || k, onchange: e => { G.form[k] = e.target.value; a.on ? a.on() : G.rerender(); } }, opts.map(([val, txt, dis]) => h('option', { value: val, selected: String(val) === String(v), disabled: dis }, txt))); }
export const modelOpts = (S, o = {}) => { const r = []; for (const m of activeCatalog(S)) if ( (!o.host || (m.p && LIC[m.lic].host)) && (!o.api || m.pin)) r.push([`mkt:${m.id}`, `${m.n} · ${VENDORS[m.v].n}${m.pin ? '' : ' (pesos)'}${sandboxFlag(S,'allModels')?(m.t>now(S)?' · futuro liberado':historicalRetired(S,m.id)?' · descontinuado liberado':''):''}`]); for (const m of S.models) r.push([`own:${m.id}`, `★ ${m.n} ${m.ver} · ${modelIdentityLabel(m)} (seu)`]); return r; };
const avail = activeCatalog;
export function currentModelOption(S,ref,opts){return ref&&!opts.some(([id])=>id===ref)?[[ref,(getModel(S,ref)?.n||ref)+' · descontinuado',true],...opts]:opts;}

// ================================================================ EMPRESA
export const painel = {
  id: 'painel', n: 'Empresa', tabs: ['Visão geral', 'Metas', 'Diário'],
  render(G, tab) {
    const S = G.S; const M = S.months[S.months.length - 1];
    if (tab === 'Metas') {
      const goal = GOALS[S.goal], done = new Set(S.missions.done);
      return h('div', h('h3', 'Objetivo da partida'), h('div.card.hl', h('h4', goal.n, h('span.r', pct(Math.min(1, goal.get(S))))), h('p', goal.d), bar(goal.get(S))),
        h('h3', `Missões · ${done.size}/${MISSIONS.length} concluídas`), bar(done.size / MISSIONS.length),
        MISSIONS.map((q, i) => {
          const completed = done.has(q.id), next = i === S.missions.cur, show = completed || next;
          return h('div.card' + (next ? '.hl' : ''), { style: { opacity: show ? 1 : .55 } },
            h('h4', completed ? '✓ ' : next ? '▶ ' : '', q.t, completed ? h('span.r.muted', 'Concluída') : q.prize ? h('span.r.muted', '+' + usd(q.prize)) : null),
            show ? [h('p', q.d), h('div.edu', h('b', 'Conceito: '), q.learn), next ? btn('Ir para a tela', () => G.missao(q), { cls: 'sm' }) : null] : null);
        }));
    }
    if (tab === 'Diário') return h('div', h('h3', 'Registro de acontecimentos'), S.log.slice(0, 120).map(l => h('div.row', { style: { padding: '3px 0', borderBottom: '1px solid var(--line)', fontSize: '12.5px' } }, h('span.muted', { style: { width: '78px' } }, dateStr(timeAt(S,l.h))), tag(l.k, l.k === 'bom' ? 'g' : l.k === 'ruim' ? 'b' : l.k === 'alerta' ? 'w' : 'i'), h('span', { style: { flex: 1 } }, l.x), l.l ? btn('ver', () => G.go(l.l), { cls: 'sm' }) : null)));
    const hist = S.hist.slice(-240), dates = x => dateStr(timeAt(S,x*24));
    return h('div',
      h('div.grid3', stat('Caixa', usd(S.cash)), stat('Valor da empresa', usd(S.stat.valuation), `sua parte ${pct(S.equity, 1)}`), stat('Usuários', short(currentUsers(S))),
        stat('Receita do mês operacional anterior', usd(M?.rev || 0)), stat('Gastos do mês operacional anterior', usd(M?.exp || 0)), stat('Resultado', usd((M?.rev || 0) - (M?.exp || 0)))),
      h('h3', 'Tendências'), chart([{ n: 'Caixa', c: '#f2b35d', d: hist.map(r => [r[0], r[1]]), fmt: usd }, { n: 'Usuários', c: '#7ec8e3', d: hist.map(r => [r[0], r[2]]) }], { sep: true, xfmt: dates }),
      h('h3','Reconhecimento da empresa'),h('div.card',meter('Fama',num(fame(S).score,0)+'/100',fame(S).score/100,'Alcance e notoriedade; não é confiança.'),h('div.medidas',Object.entries(fame(S).factors).flatMap(([k,v])=>[{users:'Usuários',tasks:'Tarefas concluídas',models:'Modelos publicados',research:'Pesquisa',marketing:'Divulgação'}[k],num(v,1)+' pts']))), h('h3', 'Reputação'), h('div.grid3', rep('Confiança pública', S.rep.trust, 'Qualidade, incidentes, entregas e transparência.'), rep('Sustentabilidade', S.rep.green, 'Calculada a partir de PUE, emissões e água em regiões com estresse hídrico.'), rep('Transparência', S.rep.transp, 'Cartões de modelo, publicações, pesos abertos e relatórios.')),
      h('h3', 'Operação agora'), h('div.grid3', stat('Equipe', `${S.staff.length} pessoas`), stat('Agentes', S.agents.length), stat('Tarefas', S.tasks.length), stat('TI ativa', `${num(S.stat.kwIT, 1)} kW`), stat('Tokens servidos', tok(S.stat.tokOut)), stat('Pesquisa', S.research.active ? `${num(researchRate(S), 1)} pts/dia` : 'parada')),
      S.decisions.length ? [h('h3', 'Decisões pendentes'), S.decisions.map(d => G.decisionCard(d))] : null,
      h('h3', 'Situação do mercado'), h('p', 'Exigência média dos clientes (régua simulada): ', h('b', num(frontier(S), 0)), '/100. Ela sobe com cada geração de modelos lançada no mercado.'),
    );
  },
};
const rep = (n, v, d) => h('div.stat', tt(d), h('small', n), h('b', num(v, 0)), bar(v / 100, v < 35 ? 'b' : v > 65 ? 'g' : ''));

// ================================================================ MODELOS
export const modelos = {
  id: 'modelos', n: 'Modelos', tabs: ['Mercado', 'Contratos', 'Planos', 'Calculadora'], wide: true,
  render(G, tab) {
    const S = G.S;
    if (tab === 'Contratos') return contracts(G);
    if (tab === 'Planos') return plans(G);
    if (tab === 'Calculadora') return calc(G);
    const f = field(G, 'mk.f', 'todos'), vendor = field(G,'mk.vendor','todos'), future=f==='futuro'||f==='anunciados';
    const pool = future?MODELS.filter(m=>m.t>now(S)&&(f==='futuro'||m.status==='announced')):f==='arquivo'?archivedCatalog(S):avail(S);
    const list = pool.filter(m=>(vendor==='todos'||m.v===vendor)&&(future||f==='arquivo'||f==='todos'||(f==='api'&&m.pin)||(f==='pesos'&&m.p)||(f==='permissiva'&&(m.lic==='apache'||m.lic==='mit')))).sort((a,b)=>future?a.t-b.t:b.t-a.t);
    return h('div',
      edu('Diferencie: ', g('api', 'API'), ' (cobrança por milhão de tokens), ', g('assinatura', 'assinatura de aplicativo'), ' (cota por pessoa) e ', g('pesos_abertos', 'pesos abertos'), ' (você hospeda, segundo a licença). Notas por domínio, preços e velocidades são ', h('b', 'simulados'), ' para o jogo. Dados históricos vêm das fontes indicadas. Após dezembro de 2026, há anúncios com datas aproximadas e cenários hipotéticos explicitamente marcados; não são confirmação de lançamentos reais.'),
      h('div.row', 'Filtrar: ', sel(G, 'mk.f', 'todos', [['todos', 'Todos'], ['api', 'Com API'], ['pesos', 'Pesos abertos'], ['permissiva', 'Licença permissiva'],['arquivo','Descontinuados (histórico)'],['anunciados','Anunciados, ainda não lançados no jogo'],['futuro','Cronograma futuro até 2030']]), 'Empresa ',sel(G,'mk.vendor','todos',[['todos','Todas'],...Object.entries(VENDORS).map(([id,v])=>[id,v.n])])),
      h('table.t', h('thead', h('tr', h('th', 'Modelo'), h('th', 'Acesso e licença'), h('th.n', 'Média'), h('th.n', 'Entrada'), h('th.n', 'Saída'), h('th.n', 'Contexto'), h('th', ''))),
        h('tbody', list.map(m => h('tr.click', { onclick: () => { G.form.mk = m.id; G.rerender(); } }, h('td', h('b', m.n), h('div.muted', `${VENDORS[m.v].n} · ${dateStr(m.t)}`),m.status?tag(m.status==='announced'?'Anúncio oficial · data simulada':'Cenário hipotético','w'):null,m.mediaPurpose?tag('Geração de '+(m.mediaPurpose==='imagem'?'imagem':'vídeo'),'i'):null), h('td', m.t>now(S)?tag(sandboxFlag(S,'allModels')?'Liberado no sandbox':'Ainda não disponível','w'):historicalRetired(S,m.id)?tag(sandboxFlag(S,'allModels')?'Descontinuado · liberado':'Descontinuado','w'):m.pin ? tag('API', 'i') : null, m.p ? tag(LIC[m.lic].n.split(' ')[0], m.lic === 'pesquisa' ? 'w' : 'g') : tag(m.lic==='servico'?'serviço':'proprietária', 'v'), m.p ? h('div.muted', `${params(m.p)}${m.a !== m.p ? ` (${params(m.a)} ativos)` : ''}`) : null),
          h('td.n', num(avgScore(m.s))), h('td.n', m.pin ? usd(W.apiPrice(S, m.id, 'in'), 2) : '—'), h('td.n', m.pin ? usd(W.apiPrice(S, m.id, 'out'), 2) : '—'), h('td.n', m.ctx >= 1000 ? `${num(m.ctx / 1000, 0)} mi` : `${m.ctx} mil`), h('td', G.form.mk === m.id ? '▼' : '›'))))),
      h('div.muted', sandboxFlag(S,'allModels')?'Sandbox: todas as gerações disponíveis; datas e histórico preservados. ':'', 'Duas gerações mais recentes por família. Modelos descontinuados permanecem no histórico; pesos já hospedados continuam locais. Preços em US$ simulados por milhão de tokens.'),
      G.form.mk && list.some(m=>m.id===G.form.mk) ? modelCard(G, MODEL[G.form.mk]) : null);
  },
};
function modelCard(G, m) {
  const S = G.S, L = LIC[m.lic], A = S.apis[m.v], retired=modelRetired(S,m.id),upcoming=m.t>now(S)&&!sandboxFlag(S,'allModels');
  return h('div.card.hl', h('h4', m.n, h('span.r', VENDORS[m.v].n)),
    h('div.row', tag(L.n, m.lic === 'prop' ? 'v' : m.lic === 'pesquisa' ? 'w' : 'g'), upcoming?tag('Ainda não disponível','w'):historicalRetired(S,m.id)?tag(retired?'Descontinuado':'Descontinuado · liberado','w'):m.t>now(S)?tag('Liberado no sandbox','g'):m.pin ? tag('Disponível por API', 'i') : null,m.status?tag(m.status==='announced'?'Anúncio oficial · data simulada':'Cenário hipotético','w'):null, m.p ? tag(`${params(m.p)} parâmetros${m.a !== m.p ? `, ${params(m.a)} ativos` : ''}`) : null, tag(`contexto ${m.ctx >= 1000 ? num(m.ctx / 1000, 0) + ' milhão' : m.ctx + ' mil'} de tokens`)),
    h('p', L.d), m.note ? h('p.muted', 'Nota: ', m.note) : null,
    hbars(DK.filter(k => m.s[k] > 0).map(k => [DOM[k], m.s[k]]), v => num(v, 0), 100),
    m.src?h('div.src', 'Fonte: ', h('a', { href: m.src, target: '_blank', rel: 'noopener' }, m.src), ' · '+(m.chk==='pagina'?'página oficial':m.chk==='busca'?'resumo da fonte oficial':m.chk==='imprensa'?'cobertura de imprensa':'conhecimento geral')):h('p.muted','Sem fonte factual: esta geração é inteiramente hipotética.'),
    h('div.row', { style: { marginTop: '8px' } }, !upcoming&&!retired&&m.pin ? (A ? tag(`API contratada (${API_TIERS.find(t => t.id === A.tier).n})`, 'g') : btn(`Contratar API ${VENDORS[m.v].n}`, () => RES(W.signApi(S, m.v, 't1')) && G.rerender(), { cls: 'pri sm' })) : null,
      !upcoming&&!retired&&m.p && L.host ? btn('Hospedar em servidor próprio', () => G.go('hardware', 'Servidores'), { cls: 'sm' }) : null, m.p && !L.com ? tag('Uso comercial proibido', 'b') : null));
}
function contracts(G) {
  const S = G.S, vs = Object.keys(S.apis);
  return h('div', edu('Contratos de API têm níveis com ', h('b', 'limite de milhões de tokens por hora'), ' e, nos superiores, consumo mínimo mensal em troca de desconto. Se o limite estourar, agentes e produtos ficam sem resposta (fila).'),
    vs.length ? vs.map(v => { const A = S.apis[v], T = API_TIERS.find(t => t.id === A.tier); return h('div.card', h('h4', VENDORS[v].n, h('span.r', T.n)),
      h('div.grid3', stat('Mês atual', usd(A.m.cost)), stat('Tokens (entrada/saída)', `${tok(A.m.in)} / ${tok(A.m.out)}`), stat('Mês passado', usd(A.last?.cost || 0), A.last?.miss ? `+ ${usd(A.last.miss)} de mínimo não atingido` : '')),
      h('div.row', { style: { marginTop: '6px' } }, 'Limite: ', h('b', `${num(T.mtph)} mi tokens/h op.`), ' · uso nesta hora: ', bar(A.h / T.mtph, A.h / T.mtph > .9 ? 'b' : ''), sel(G, 'tier.' + v, A.tier, API_TIERS.map(t => [t.id, `${t.n} (${t.disc ? '−' + pct(t.disc) : 'sem desconto'}${t.commit ? `, mínimo ${usd(t.commit)}/mês` : ''})`]), { on: () => { RES(W.signApi(S, v, G.form['tier.' + v])); G.rerender(); } }), btn('Encerrar', () => { RES(W.dropApi(S, v)); G.rerender(); }, { cls: 'sm dng' }))); })
      : h('div.empty', 'Nenhum contrato de API. Contrate no Mercado.'),
    h('p.muted','As horas e os meses de cobrança aqui são operacionais.'),h('h3', 'Níveis disponíveis'), h('table.t', h('tr', h('th', 'Nível'), h('th.n', 'Limite'), h('th.n', 'Desconto'), h('th.n', 'Mínimo mensal')), API_TIERS.map(t => h('tr', h('td', t.n), h('td.n', `${t.mtph} mi tok/h`), h('td.n', pct(t.disc)), h('td.n', usd(t.commit))))));
}
function plans(G) {
  const S = G.S, vs = [...new Set(avail(S).filter(m => m.pin && !m.mediaPurpose).map(m => m.v))];
  return h('div', edu(h('b', 'Assinatura não é API. '), 'Planos dão a cada pessoa da equipe um assistente no aplicativo, com cota mensal de mensagens, e aumentam a produtividade humana. Agentes e produtos não podem usar assinaturas. Nomes e valores são equivalentes simulados, não ofertas reais.'),
    h('div.row', 'Fornecedor ', sel(G, 'pl.v', vs[0], vs.map(v => [v, VENDORS[v].n])), 'Assentos ', inp(G, 'pl.n', Math.max(1, S.staff.length), { min: 1, w: '70px' })),
    h('div.choices', { style: { marginTop: '8px' } }, PLANS.map(p => h('button.choice', { type: 'button', onclick: () => { RES(W.subscribe(S, field(G, 'pl.v', vs[0]), p.id, field(G, 'pl.n', Math.max(1, S.staff.length)))); G.rerender(); } }, h('b', `${p.n} · ${usd(p.price)}/mês`), h('small', `${num(p.msgs)} mensagens por assento · +${pct(p.boost)} de produtividade. ${p.d}`)))),
    h('h3', 'Assinaturas ativas'), S.subs.length ? h('table.t', h('tr', h('th', 'Fornecedor'), h('th', 'Plano'), h('th.n', 'Assentos'), h('th.n', 'Cota usada'), h('th', '')), S.subs.map(s => { const P = PLANS.find(p => p.id === s.plan); return h('tr', h('td', VENDORS[s.v].n), h('td', P.n), h('td.n', s.seats), h('td.n', pct(s.used / (P.msgs * s.seats))), h('td', btn('Cancelar', () => { RES(W.unsubscribe(S, s.v)); G.rerender(); }, { cls: 'sm dng' }))); })) : h('div.empty', 'Nenhuma assinatura.'),
    h('p.muted', `Ganho médio de produtividade da equipe: ${pct(W.subBoost(S))}. Pessoas sem assento não ganham nada.`));
}
function calc(G) {
  const S = G.S, apis = avail(S).filter(m => m.pin), id = apis.some(m=>m.id===G.form['c.m'])?G.form['c.m']:apis.at(-1)?.id, m = MODEL[id], inM = field(G, 'c.in', 300), outM = field(G, 'c.out', 60), cache = field(G, 'c.cache', 0), batch = field(G, 'c.batch', 0);
  const c = t => W.apiCost(S, id, inM, outM, { tier: t, cache: !!cache, batch: !!batch });
  return h('div', h('h3', 'Quanto custa um volume mensal operacional?'), h('div.row', 'Modelo ', sel(G, 'c.m', id, apis.map(m => [m.id, m.n]))),
    h('div.row', { style: { marginTop: '6px' } }, 'Entrada (mi tokens/mês) ', inp(G, 'c.in', 300, { on: () => G.rerender() }), 'Saída ', inp(G, 'c.out', 60, { on: () => G.rerender() })),
    h('div.row', h('label.ck', h('input', { type: 'checkbox', checked: !!cache, onchange: e => { G.form['c.cache'] = e.target.checked ? 1 : 0; G.rerender(); } }), 'Cache de prompts (metade da entrada repetida)'), h('label.ck', h('input', { type: 'checkbox', checked: !!batch, onchange: e => { G.form['c.batch'] = e.target.checked ? 1 : 0; G.rerender(); } }), 'Processamento em lote (assíncrono, −50%)')),
    m ? [h('div.formula', `Custo = ${num(inM)} mi × ${usd(W.apiPrice(S, id, 'in'), 2)} + ${num(outM)} mi × ${usd(W.apiPrice(S, id, 'out'), 2)} = ${usd(inM * W.apiPrice(S, id, 'in') + outM * W.apiPrice(S, id, 'out'))}  (antes de descontos)`),
      h('table.t', h('tr', h('th', 'Nível'), h('th.n', 'Custo/mês'), h('th.n', 'Limite em tok/h')), API_TIERS.map(t => h('tr', h('td', t.n), h('td.n', usd(Math.max(c(t.id), t.commit))), h('td.n', ((inM + outM) / 730 > t.mtph ? '⚠ ' : '') + t.mtph + ' mi')))),
      edu('Compare com hospedar um modelo aberto: um servidor de ', h('b', usd(9000)), ' consumindo ~1,5 kW custa por mês ≈ 1,5 kW × 730 h × tarifa + depreciação. Com volume alto e constante, servidor próprio tende a compensar; com volume baixo ou irregular, a API costuma ser mais barata, porque GPU ociosa também custa.')] : null);
}

// ================================================================ TRABALHO
export const trabalho = {
  id: 'trabalho', n: 'Trabalho', tabs: ['Tarefas', 'Agentes', 'Fluxo'],
  refresh(G,root,tab){
    if(tab!=='Agentes'||!root)return false;
    const node=root.querySelector('[data-agent-structure]');
    if(!node||node.dataset.agentStructure!==agentStructure(G.S))return false;
    refreshReadouts(node);return true;
  },
  render(G, tab) {
    const S = G.S;
    if (tab === 'Agentes') return agents(G);
    if (tab === 'Fluxo') return flow(G);
    const sum1 = S.stat.jobsOk + S.stat.jobsBad;
    return h('div',h('div.card',h('h4','Procura e ocupação da equipe'),liveReadout(()=>{const d=W.offerDemand(S),a=W.staffingStatus(S);return h('div',h('div.grid3',stat('Propostas esperadas/dia',num(d.rate,1),`até ${d.cap} na fila`),stat('Propostas disponíveis',a.offers),stat('Tarefas em andamento',a.work,`${a.blocked} aguardando`),meter('Projetos ocupados',`${a.active}/${a.project}`,a.project?a.active/a.project:0,`${a.waiting} livres; ${a.tired} cansados`,true),stat('Outros departamentos',a.passive,`${a.idleDepart} sem demanda agora`),stat('De folga/em greve',a.off),stat('Agentes em tarefas',a.agentsBusy)),h('p.muted',a.waiting&&!a.offers?'Equipe disponível sem propostas. Reforce o Comercial e divulgue sua empresa.':a.waiting&&a.offers?'Há pessoas disponíveis e propostas. Aceite encomendas para aumentar a carga.':'A demanda depende de equipe comercial, fama e confiança.'));}),h('div.row',btn('Ver departamentos',()=>G.go('pessoas','Departamentos'),{cls:'sm'}),btn('Ver equipe',()=>G.go('pessoas','Equipe'),{cls:'sm'}),G.opts?btn(G.opts.departments?'Ocultar departamentos na cena':'Mostrar departamentos na cena',()=>{G.opts.departments=!G.opts.departments;G.saveOpts();G.rerender();},{cls:'sm'}):null)),h('h3', 'Propostas de clientes'), S.offers.length ? S.offers.map(o => h('div.card', h('h4', o.t, h('span.r', usd(o.pay))), h('div.row', tag(`dificuldade ${o.dif}`, o.dif > 60 ? 'w' : ''), tag(`prazo ${o.days} dias`), tag(SK[o.k] || 'Educação'), o.priv ? tag('dados sensíveis', 'b') : null, o.soc ? tag('impacto social', 'g') : null, h('span.muted', `${num(sum(o.u))} h de esforço`)), h('div.row', { style: { marginTop: '6px' } }, btn('Aceitar', () => { RES(W.acceptOffer(S, o.id)); G.rerender(); }, { cls: 'pri sm' })))) : h('div.empty', 'Nenhuma proposta agora. A área comercial e a confiança pública atraem clientes.'),
      h('label.ck', h('input', { type: 'checkbox', checked: S.flow.auto, onchange: e => { S.flow.auto = e.target.checked; } }), 'Aceitar automaticamente quando houver equipe livre'),
      h('h3', 'Em andamento'), S.tasks.length ? S.tasks.map(t => taskCard(G, t)) : h('div.empty', 'Nada em andamento.'),
      sum1 ? [h('h3', 'Histórico'), h('div.grid3', stat('Entregues corretas', S.stat.jobsOk), stat('Com falhas', S.stat.jobsBad), stat('Custo médio por tarefa', usd((S.stat.taskCost || 0) / sum1), 'tokens + horas humanas'))] : null);
  },
};
export function taskCard(G, t) {
  const S = G.S, who = t.by.map(id => S.agents.find(a => a.id === id)?.n || S.staff.find(p => p.id === id)?.n).filter(Boolean);
  return h('div.card' + (t.wait ? '.bad' : ''), h('h4', t.t, h('span.r', t.kind === 'job' ? usd(t.pay) : tag('produto', 'v'))),
    h('div.dag', W.ST.map((s, i) => h('div.st' + (i < t.st ? '.done' : i === t.st ? '.cur' : ''), STAGES[s], i === t.st ? h('div.muted', pct(1 - t.left[i] / Math.max(.01, t.u[i]))) : null))),
    h('div.row', { style: { marginTop: '4px' } }, tag(`rodada ${t.round}/${t.cfg.rounds}`, t.round >= t.cfg.rounds ? 'w' : ''), tag(`tokens ${usd(t.spent)} de ${usd(t.cfg.budget)}`, t.spent > t.cfg.budget * .8 ? 'w' : ''), t.due ? tag(`entrega ${dateStr(timeAt(S,t.due))}`, S.hour > t.due ? 'b' : '') : null, tag(`${t.files} arquivo(s)`), who.length ? h('span.muted', who.join(', ')) : h('span', { style: { color: 'var(--warn)', fontSize: '12px' } }, W.stallReason(S, t))),
    t.log.length ? h('div.msgs', t.log.slice(0, 6).map(l => h('div', h('b', l.w + ': '), l.x))) : null,
    t.wait ? h('div.row', { style: { marginTop: '6px' } }, h('b', t.wait === 'aprovar' ? 'Aguardando sua aprovação.' : t.wait === 'orcamento' ? 'Orçamento de tokens esgotado.' : 'Limite de rodadas atingido.'), t.wait === 'aprovar' ? btn('Aprovar entrega', () => { RES(W.decideTask(S, t.id, 'entregar')); G.rerender(); }, { cls: 'pri sm' }) : [btn('Entregar assim', () => { RES(W.decideTask(S, t.id, 'entregar')); G.rerender(); }, { cls: 'sm' }), btn('Dobrar orçamento', () => { RES(W.decideTask(S, t.id, 'orcamento')); G.rerender(); }, { cls: 'sm' }), btn('Escalar para pessoas', () => { RES(W.decideTask(S, t.id, 'humano')); G.rerender(); }, { cls: 'sm' })]) : null,
    h('div.row', { style: { marginTop: '4px' } }, btn('Cancelar', () => { RES(W.cancelTask(S, t.id)); G.rerender(); }, { cls: 'sm dng' })));
}
const agentStructure=S=>JSON.stringify([W.agentCap(S),S.agents.map(a=>[a.id,a.ref,a.role]),modelOpts(S).map(([r])=>[r,W.refOk(S,r)]),['rag','memoria','ferramentas'].map(k=>has(S,k))]);
function agents(G) {
  const S = G.S, opts = modelOpts(S).filter(([r]) => !W.refOk(S, r)), all = modelOpts(S), cap = W.agentCap(S);
  return h('div',{'data-agent-structure':agentStructure(S)}, edu('Cada agente usa um modelo: contratado por ', g('api', 'API'), ' ou hospedado por você. Ferramentas, ', g('rag', 'RAG'), ' e memória externa mudam a qualidade e o custo. A métrica que importa é o ', h('b', 'custo por tarefa concluída corretamente'), '.'),
    h('div.card', h('h4', 'Ativar novo agente', h('span.r.muted', `${S.agents.length}/${cap} vagas`)), h('p.muted', `${W.desks(S)} estações: 1 pessoa e 2 agentes de IA por estação, ao mesmo tempo.`), S.agents.length > cap ? h('p.muted', `${S.agents.length - cap} agentes sem estação; construa mais mesas para acomodá-los.`) : null, h('div.row', sel(G, 'ag.role', 'programador', Object.entries(AGENT_ROLES).map(([k, r]) => [k, r.n])), sel(G, 'ag.ref', opts[0]?.[0] || '', all.map(([r, n]) => [r, n + (W.refOk(S, r) ? ' — ' + W.refOk(S, r) : ''), !!W.refOk(S, r)]))),
      h('p.muted', AGENT_ROLES[field(G, 'ag.role', 'programador')].d, ' Domínio mais importante: ', DOM[AGENT_ROLES[field(G, 'ag.role', 'programador')].dom], '.'),
      (() => { const ref = field(G, 'ag.ref', opts[0]?.[0]), m = getModel(S, ref), R = AGENT_ROLES[field(G, 'ag.role', 'programador')]; if (!m) return null; const q = W.agentQuality(S, { ref, role: field(G, 'ag.role', 'programador'), tools: has(S, 'ferramentas'), sup: true, xp: 0 }, 50, R.dom); return h('p', `Probabilidade estimada de acerto numa etapa de dificuldade 50: `, h('b', pct(W.pOk(q, 50))), m.m?.pin ? ` · custo estimado ≈ ${usd(W.TOK_UNIT.in * .85 * W.apiPrice(S, m.m.id, 'in') + W.TOK_UNIT.out * .85 * W.apiPrice(S, m.m.id, 'out'), 3)}/hora de trabalho` : ' · custo: capacidade do seu servidor'); })(),
      btn('Ativar agente', () => { RES(W.hireAgent(S, field(G, 'ag.role', 'programador'), field(G, 'ag.ref', opts[0]?.[0]))); G.rerender(); }, { cls: 'pri', disabled: !opts.length || S.agents.length >= cap })),
    agentBulk(G,modelOpts,sel,field),
    G.form.agSel && S.agents.find(a => a.id === G.form.agSel) ? agentCard(G, S.agents.find(a => a.id === G.form.agSel)) : null);
}
export function agentCard(G, a) {
  const S = G.S; const opt = (k, n, need) => h('label.ck', tt(need && !has(S, need) ? 'Requer pesquisa.' : ''), h('input', { type: 'checkbox', checked: a[k], disabled: need && !has(S, need), onchange: e => { RES(W.setAgent(S, a, { [k]: e.target.checked })); G.rerender(); } }), n);
  return h('div.card.hl', W.refOk(S,a.ref)?h('p.muted',W.refOk(S,a.ref)):null,h('h4', a.n, h('span.r', tag(AGENT_ROLES[a.role].n, 'v'))), h('div.row', 'Modelo: ', sel(G, 'agm.' + a.id, a.ref, currentModelOption(S,a.ref,modelOpts(S).map(([r, n]) => [r, n, !!W.refOk(S, r)])), { on: () => { RES(W.setAgent(S, a, { ref: G.form['agm.' + a.id] })); G.rerender(); } })),
    h('div.row', opt('tools', 'Ferramentas', 'ferramentas'), opt('rag', 'RAG', 'rag'), opt('mem', 'Memória externa', 'memoria'), opt('sup', 'Supervisão humana', null)),
    h('p.muted', `Supervisão disponível: ${pct(W.supervision(S))} (pessoas de Qualidade e o fundador dividem a atenção entre os agentes supervisionados). Tokens consumidos: ${tok(a.tok)}.`),
    btn('Desativar', () => { if(!confirm('Desativar '+a.n+'?'))return; RES(W.fireAgent(S, a.id)); G.form.agSel = null; G.rerender(); }, { cls: 'sm dng' }));
}
function flow(G) {
  const S = G.S, F = S.flow, who = [['qualquer', 'Agente ou pessoa'], ['agente', 'Só agentes'], ['humano', 'Só pessoas']];
  return h('div', edu('Fluxo padrão: ', h('b', 'planejar → implementar → testar → revisar'), '. Testes e revisões podem devolver o trabalho. Cada rodada custa tokens e tempo. Limites evitam que agentes gastem sem fim.'),
    h('div.card', h('h4', 'Configuração padrão para novas tarefas'),
      h('div.grid2', h('label.f', 'Limite de rodadas de correção', inp(G, 'fl.r', F.rounds, { min: 0, max: 12, on: () => F.rounds = G.form['fl.r'] })), h('label.f', 'Orçamento de tokens por tarefa (US$)', inp(G, 'fl.b', F.budget, { min: 1, on: () => F.budget = G.form['fl.b'] })), h('label.f', 'Prazo interno (dias)', inp(G, 'fl.t', F.timeout, { min: 3, on: () => F.timeout = G.form['fl.t'] })), h('label.ck', h('input', { type: 'checkbox', checked: F.approve, onchange: e => F.approve = e.target.checked }), 'Exigir minha aprovação antes da entrega')),
      h('h3', 'Quem executa cada etapa'), h('div.grid2', W.ST.map(s => h('label.f', STAGES[s], sel(G, 'fw.' + s, F.who[s], who, { on: () => F.who[s] = G.form['fw.' + s] }))))),
    h('h3', 'Desempenho do fluxo'), h('div.grid3', stat('Retrabalhos', S.stat.rework || 0), stat('Custo de tokens dos agentes', usd(S.stat.agentsCost)), meter('Supervisão', pct(W.supervision(S)), W.supervision(S))));
}

// ================================================================ PESSOAS
export const pessoas = {
  id: 'pessoas', n: 'Pessoas', tabs: ['Equipe', 'Contratar', 'Departamentos'],
  render(G, tab) {
    const S = G.S;
    if (tab === 'Contratar') return h('div', edu('Competência depende de habilidades e experiência individuais. Contratos temporários custam mais e terminam em 120 dias; terceirizados custam um pouco mais e não pagam rescisão.'), btn('Nova seleção (US$ 400)', () => { if (!can(S, 400)) { RES({ ok: false, msg: 'Caixa insuficiente.' }); return; } post(S, 'rh', -400); W.refreshPool(S); G.rerender(); }, { cls: 'sm' }),
      S.pool.map(p => personCard(G, p, true)));
    if (tab === 'Departamentos') return h('div', Object.entries(DEPTS).map(([k, d]) => { const ps = S.staff.filter(p => p.dept === k); return h('div.card', h('h4', d.n, h('span.r', `${ps.length} · força ${num(W.deptPower(S, k), 1)}`)), h('p', d.d), h('div.muted', ps.map(p => p.n).join(', ') || 'ninguém')); }));
    return h('div', S.strike ? h('div.card.bad', h('h4', 'Greve em andamento'), h('p', 'A equipe parou. Satisfação média baixa: salários, carga ou ambiente.'), h('div.row', btn('Acordo: +8% e jornada revista', () => { RES(W.settleStrike(S, 'acordo')); G.rerender(); }, { cls: 'pri sm' }), btn('Folga coletiva de 6 dias', () => { RES(W.settleStrike(S, 'folga')); G.rerender(); }, { cls: 'sm' }))) : null,
      h('div.grid3', stat('Pessoas', S.staff.length), stat('Folha mensal operacional', usd(sum(S.staff, p => p.sal))), meter('Mesas ocupadas', `${S.staff.length}/${W.desks(S)}`, W.desks(S) ? S.staff.length / W.desks(S) : 1, W.desks(S) < S.staff.length ? 'faltam mesas!' : '', true), meter('Vagas de IA', `${S.agents.length}/${W.agentCap(S)}`, W.agentCap(S) ? S.agents.length / W.agentCap(S) : 1, '2 agentes por estação', true)),
      S.staff.map(p => personCard(G, p, false)));
  },
};
export function personCard(G, p, hire) {
  const S = G.S, R = ROLES[p.role], T = TRAITS[p.trait], top = Object.entries(p.sk).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const dep = sel(G, 'dept.' + p.id, p.dept, Object.entries(DEPTS).map(([k, d]) => [k, d.n]), { label: 'Departamento', on: () => { p.dept = G.form['dept.' + p.id]; if (p.role !== 'fundador') p.task = null; G.rerender(); } }), faz = (n, f, o) => btn(n, () => { RES(f()); G.rerender(); }, { cls: 'sm', ...o });
  const situ = [p.kind === 'temp' ? tag('temporário', 'w') : p.kind !== 'fixo' ? tag('terceirizado', 'w') : null, p.course ? tag('em formação', 'i') : null, p.off ? tag('de folga', 'w') : null].filter(Boolean);
  return h('div.card', h('div.pessoa', h('span.av', { style: { background: R.c } }, p.n.split(' ').map(x => x[0]).slice(0, 2).join('')), h('b', p.n), h('span.sal', p.role === 'fundador' ? 'sócio(a)' : usd(p.sal) + '/mês op.'), h('span.muted', `${R.n}${p.lvl > 1 ? ` · nível ${p.lvl}` : ''}`), h('span')),
    !hire?(()=>{const slot=stationRoster(S).stations.find(q=>q.person?.id===p.id),site=S.sites.find(s=>s.id===slot?.siteId);return h('p.muted',slot?`Estação: ${site?.name||'Instalação'} · ${nomeNivel(slot.floor)}`:'Sem estação atribuída.');})():null, situ.length ? h('div.row', { style: { marginTop: '8px' } }, situ) : null, !hire?h('p.muted',p.off?'De folga':S.strike?'Em greve':p.task?'Em tarefa: '+(S.tasks.find(t=>t.id===p.task)?.t||'projeto'):p.dept!=='projetos'?(W.departmentActivity(S,p)?.label||DEPTS[p.dept].n+': sem demanda agora'):p.energy<=12?'Cansado; descansando':'Disponível, aguardando tarefa'):null,
    hire ? h('p.muted', `${p.exp} anos de experiência · ${p.edu} · ${top.map(([k, v]) => `${SK[k]} ${Math.round(v)}`).join(', ')}`) : h('div.grid2.need-grid', liveReadout(()=>meter('Energia', pct(p.energy / 100), p.energy / 100)), liveReadout(()=>meter('Satisfação', pct(p.mood / 100), p.mood / 100))),
    hire ? h('div.row', btn('Contratar', () => { RES(W.hire(S, p.id)); G.rerender(); }, { cls: 'pri sm', title: 'Taxa única de contratação' }), h('span.muted', `taxa de ${usd(p.sal * .25)} · ${T.n}: ${T.d}`))
      : h('details.mais', h('summary', 'Detalhes e ações'), h('div.corpo', h('p.muted', { style: { marginTop: 0 } }, `${p.exp} anos de experiência · ${p.edu} · ${T.n}: ${T.d}`), h('div.row', top.map(([k, v]) => tag(`${SK[k]} ${Math.round(v)}`))),
        h('label.f', 'Departamento', dep), p.role === 'fundador' ? faz('Tirar folga (10 dias)', () => W.vacation(S, p)) : [h('label.f', 'Formação', h('div.row', sel(G, 'crs.' + p.id, 'ml', Object.entries(SK).map(([k, n]) => [k, n]), { label: 'Curso', on: () => {} }), faz('Matricular (US$ 700)', () => W.train(S, p, field(G, 'crs.' + p.id, 'ml'))))),
          h('div.row', { style: { marginTop: '10px' } }, faz('Promover', () => W.promote(S, p), { disabled: p.xp < 100 * p.lvl, title: `Experiência ${Math.round(p.xp)}/${100 * p.lvl}` }), faz('Reajustar 8%', () => W.raise(S, p)), faz('Dar folga', () => W.vacation(S, p)), btn('Desligar', () => { if (confirm(`Desligar ${p.n}?`)) { RES(W.fire(S, p.id)); G.rerender(); } }, { cls: 'sm dng' }))])));
}
