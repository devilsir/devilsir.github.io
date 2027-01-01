import {researchAssignments,researchAssignmentBonus} from '../sim/routines.js';
import {timeAt,calendarDuration,calendarClock,CLOCK_EXPLANATION} from '../sim/calendar.js';
import {civicPanel} from './civic.js';
import {brandPicker,brandBadge} from './branding.js';
import {setBrand} from '../sim/branding.js';
// Painéis: Produtos, Mercado, Pesquisa, Finanças, Sociedade, Notícias, Mundo, Enciclopédia, Ajustes.
import { h, g, num, short, usd, pct, tok, kw, kwh, dateStr, params, bar, meter, stat, liveReadout, refreshReadouts, tag, btn, edu, chart, hbars, RES, tt, toast } from './dom.js';
import { PRODUCTS } from '../data/market.js';
import { DOM } from '../data/models.js';
import { REGIONS } from '../data/regions.js';
import { SITE_TYPES } from '../data/hardware.js';
import { PORTES, PROTECOES, ROTAS, ESTAGIOS, porteDe } from '../data/geo.js';
import * as Ge from '../sim/geo.js';
import { estagio, nivel, alvoManancial } from '../sim/agua.js';
import { oni, fase, riscos, tempPacifico, chuvaPacifico } from '../sim/clima.js';
import { dayLight, weatherAt, formatLocalHour } from '../sim/daylight.js';
import { TELE, TEMPO, NOME_FENOMENO } from '../data/clima.js';
import { techLink, targetLink, jumpSection } from './requirement-links.js';
import { TECH, TECHMAP, BRANCHES } from '../data/research.js';
import { ENCYCLO, GLOSS } from './glossary.js';
import { CATS, has, sum, idx, now, day, growth, frontier, trendOn, inflation, envelope, sandboxUnlimited, setSandboxCash, setSandboxUnlimited, MAX_SANDBOX_CASH } from '../sim/core.js';
import { getModel, hosting } from '../sim/compute.js';
import * as Mk from '../sim/market.js';
import { benchmarkScores, runBenchmark, benchmarkHistory } from '../sim/benchmarks.js';
import * as F from '../sim/finance.js';
import * as So from '../sim/society.js';
import * as I from '../sim/infra.js';
import { startResearch, cancelResearch, researchRate, labLevel, publishPaper, licenseTech, doMarketing } from '../sim/game.js';
import { field, inp, sel, modelOpts, currentModelOption } from './panelsA.js';
import * as A from '../audio.js';
import { save, download, parse, meta, remove } from '../sim/save.js';

// ================================================================ PRODUTOS
const productStructure=S=>JSON.stringify([S.products.map(p=>[p.id,p.kind,p.state,p.ref]),modelOpts(S).map(([r])=>r)]);
const quotaNames={principal:'Cota principal',h5:'Limite de 5 horas',semana:'Limite semanal'};
const tokenText=v=>num(Math.round(v*1e6))+' tokens';
function quotaReadouts(S,p,k) {
  const box=h('div.live-readout',{'data-live-readout':''}), rows=new Map();
  const user=h('b');box.append(user);
  box._refreshReadout=()=>{
    const plan=p.plans[k],states=Mk.planQuotaStatus(S,plan),keys=new Set(states.map(q=>q.key));
    for(const [key,row] of rows)if(!keys.has(key)){row.remove();rows.delete(key);}
    for(const q of states){
      let row=rows.get(q.key);
      const value=tokenText(q.used)+' / '+tokenText(q.cap), ratio=q.cap?q.used/q.cap:1, r=Math.min(1,Math.max(0,ratio)), color=ratio>=1?'b':ratio>=.8?'w':'g';
      if(!row){row=meter(quotaNames[q.key],value,ratio,'Renova em '+q.reset+' h',true);rows.set(q.key,row);box.append(row);}
      const val=row.querySelector('b'), track=row.querySelector('.bar'), desc=row.querySelector('.muted'), fill=track.querySelector('i');
      if(val.textContent!==value)val.textContent=value;
      const reset='Renova em '+q.reset+' h';if(desc.textContent!==reset)desc.textContent=reset;
      if(track.className!=='bar meter-track '+color)track.className='bar meter-track '+color;
      if(fill.style.width!==(r*100)+'%')fill.style.width=(r*100)+'%';
      track.setAttribute('aria-valuenow',Math.round(r*100));track.setAttribute('aria-valuetext',value);
    }
    const n=short(p.users[k])+' usuários';if(user.textContent!==n)user.textContent=n;
  };
  box._refreshReadout();return box;
}
function quotaEditor(G,p,k,n){
  const S=G.S, plan=p.plans[k], live=quotaReadouts(S,p,k), f=v=>Math.round(v*1e6), update=(key,value)=>{const r=Mk.setPlanPolicy(S,p.id,k,{[key]:value/1e6});if(!r.ok)RES(r);live._refreshReadout();return r;};
  const control=(key,label)=>{
    const val=()=>f(plan[key]||0), minimum=key==='quota'?0:1, step=()=>Math.max(1000,10**Math.floor(Math.log10(Math.max(1000,val()/5))));
    const input=h('input.quota-input',{type:'number',min:minimum,max:1e12,step:1,inputMode:'numeric',value:val(),'aria-label':n+' '+label+' em tokens',onchange:e=>{const v=Number(e.target.value);if(e.target.value!==''&&Number.isFinite(v)&&v>=minimum&&v<=1e12)update(key,Math.round(v));e.target.value=val();}});
    const move=dir=>{update(key,Math.min(1e12,Math.max(minimum,val()+dir*step())));input.value=val();};
    return h('div.quota-control',h('small',label+' (tokens por pessoa)'),h('div.quota-stepper',btn('−',()=>move(-1),{cls:'sm',label:'Diminuir '+label}),input,btn('+',()=>move(1),{cls:'sm',label:'Aumentar '+label})));
  };
  const extra=(key,label)=>{
    const ctl=control(key,label), input=ctl.querySelector('input');
    ctl.hidden=!(plan[key]>0);
    const checkbox=h('input',{type:'checkbox',checked:!ctl.hidden,onchange:e=>{const active=e.target.checked;update(key,active?Math.max(1000,Math.round(f(plan.quota)/(key==='limit5'?Math.max(1,Mk.quotaHours(plan)/5):Math.max(1,Mk.quotaHours(plan)/168)))):0);input.value=f(plan[key]||0);ctl.hidden=!active;}});
    return h('div.quota-extra',h('label.ck',checkbox,label),ctl);
  };
  return h('div.stat.plan-policy',h('small',n),h('label.ck',h('input',{type:'checkbox',checked:plan.on,onchange:e=>{plan.on=e.target.checked;G.rerender();}}),'Plano ativo'),
    k!=='free'?h('label.f','Mensalidade (US$)',h('input',{type:'number',min:0,value:plan.price,onchange:e=>{RES(Mk.setPlanPolicy(S,p.id,k,{price:+e.target.value}));e.target.value=plan.price;}})):null,
    control('quota','Quantidade liberada'),h('label.f','Renovar a cada',sel(G,'period.'+p.id+'.'+k,plan.period||'mes',[['h5','5h op. = 1h15 calendário'],['dia','24h op. = 6h calendário'],['semana','7d op. = 1d18h calendário'],['mes','730h op. = ~7d14h calendário']],{on:()=>{RES(Mk.setPlanPolicy(S,p.id,k,{period:G.form['period.'+p.id+'.'+k]}));live._refreshReadout();}})),
    h('details.mais.quota-extras',h('summary','Limites extras (opcionais)'),h('div.corpo',h('p.muted','Se ativar, o uso é limitado também por estas janelas.'),extra('limit5','Limitar a cada 5 h operacionais'),extra('limitWeek','Limitar a cada 7 dias operacionais'))),live);
}
export const produtos = {
  id: 'produtos', n: 'Produtos', tabs: ['Seus produtos', 'Novo produto'], wide: true,
  refresh(G,root,tab) {
    if(tab!=='Seus produtos'||!root)return false;
    const content=root.querySelector('[data-product-structure]');
    if(!content||content.dataset.productStructure!==productStructure(G.S))return false;
    refreshReadouts(content);return true;
  },
  render(G, tab) {
    const S = G.S;
    if (tab === 'Novo produto') { const k = field(G, 'np.k', 'chatbot'), P = PRODUCTS[k], opts = modelOpts(S, { host: P.own }).filter(([ref])=>Mk.acceptsProductModel(P,getModel(S,ref)));
      return h('div', h('div.choices', Object.entries(PRODUCTS).map(([id, p]) => h('button.choice' + (k === id ? '.on' : ''), { type: 'button', onclick: () => { G.form['np.k'] = id; G.rerender(); } }, h('b', p.n), h('small', p.d + (p.need && !has(S, p.need) ? ' (requer pesquisa)' : ''))))),
        h('div.card.hl', h('h4', P.n), P.size ? h('div.row', tag(`mercado potencial ${short(P.size * growth(S))} pessoas agora`), tag(`~${tok(P.tok)} tokens de saída por usuário/mês`), tag(`latência tolerada ${P.tol} s`), P.trend ? tag(`moda: ${pct(trendOn(S, P.trend))}`, 'i') : null) : null,
          P.kind !== 'gpu' ? h('div.row', 'Modelo: ', sel(G, 'np.ref', opts[0]?.[0], opts)) : null, h('div.row', 'Nome: ', inp(G, 'np.n', P.n, { type: 'text', w: '220px' })),
          P.need&&!has(S,P.need)?techLink(G,P.need):null,h('p.muted', 'A equipe precisa construir o produto (aparece em Trabalho). Depois do lançamento, você ajusta preço, planos e capacidade.'), btn('Iniciar projeto', () => { RES(Mk.createProduct(S, k, field(G, 'np.ref', opts[0]?.[0]), field(G, 'np.n', P.n))); G.go('produtos', 'Seus produtos'); }, { cls: 'pri',disabled:!!(P.need&&!has(S,P.need)) })));
    }
    if (!S.products.length) return h('div.empty',{'data-product-structure':productStructure(S)}, 'Nenhum produto ainda. Crie o primeiro no botão acima.');
    return h('div',{'data-product-structure':productStructure(S)}, liveReadout(()=>stat('Total de usuários dos produtos ativos',short(Mk.currentUsers(S)), 'Mesmo total do cabeçalho; o jogo soma as contas por produto.')), S.products.map(p => prodCard(G, p)));
  },
};
function prodCard(G, p) {
  const S = G.S, P = PRODUCTS[p.kind], m = getModel(S, p.ref), u = Mk.totalUsers(p), last = p.hist[p.hist.length - 1];
  if (p.state === 'obra') return h('div.card', h('h4', m?.own?brandBadge(S,m.m):null,p.n, h('span.r', tag('em construção', 'i'))), h('p.muted', 'Acompanhe em Trabalho.'));
  const tokM = p.tokH * 730, costM = m && !m.own && m.m.pin ? (p.tokH * P.ratio * m.m.pin + p.tokH * m.m.pout) * 730 * idx(S, 'apiPrice') : 0;
  const pl=(k,n)=>quotaEditor(G,p,k,n);
  return h('div.card' + (p.served < .9 ? '.bad' : ''), h('h4', m?.own?brandBadge(S,m.m):null,p.n, h('span.r',liveReadout(()=>p.state === 'pausa' ? tag('fora do ar','b') : p.viral ? tag('VIRALIZANDO','w') : tag('no ar','g')))),
    P.kind === 'api' ? apiProd(G, p) : P.kind === 'gpu' ? gpuProd(G, p) : [
      h('div.grid3', liveReadout(()=>stat('Usuários', short(Mk.totalUsers(p)), p.ent ? `+${short(p.ent)} corporativos` : '')), liveReadout(()=>stat('Receita/dia op.', usd(p.hist.at(-1)?.[2] || 0))), liveReadout(()=>meter('Satisfação', pct(p.sat/100), p.sat/100, `cancelamento ${pct(p.churn, 1)}/dia op.`)), liveReadout(()=>meter('Atendidos', pct(p.served), p.served, p.queue > 0 ? `fila ${num(p.queue, 2)} mi tok` : '')), liveReadout(()=>stat(h('span', g('latencia', 'Latência')), `${num(p.lat, 1)} s`, `tolerância ${P.tol} s`)), liveReadout(()=>{const t=p.tokH||0,c=getModel(S,p.ref),cost=c&&!c.own&&c.m.pin?(t*P.ratio*c.m.pin+t*c.m.pout)*730*idx(S,'apiPrice'):0;return stat('Tokens/mês op.',tok(t*730),cost?`≈ ${usd(cost)} de API/mês`:c?.own||c?.p?'servidor próprio':'');})),
      h('div.row', { style: { margin: '6px 0' } }, 'Modelo: ', sel(G, 'pm.' + p.id, p.ref, currentModelOption(S,p.ref,modelOpts(S, { host: P.own }).filter(([ref])=>Mk.acceptsProductModel(P,getModel(S,ref)))), { on: () => { RES(Mk.setProduct(S, p.id, { ref: G.form['pm.' + p.id] })); G.rerender(); } }), h('label.ck', tt('Busca documentos e coloca no contexto: mais factualidade, mais tokens de entrada. Não altera os pesos.'), h('input', { type: 'checkbox', checked: p.rag, disabled: !has(S, 'rag'), onchange: e => { RES(Mk.setProduct(S, p.id, { rag: e.target.checked })); } }), 'RAG'), 'Suporte ', sel(G, 'ps.' + p.id, p.support, [[.5, 'mínimo'], [1, 'padrão'], [1.5, 'premium']], { on: () => { RES(Mk.setProduct(S,p.id,{support:+G.form['ps.' + p.id]})); G.rerender(); } })), liveReadout(()=>h('p.muted', `Suporte: ≈ ${usd(Mk.supportMonthlyCost(p),2)}/mês op. · mínimo US$ 0,02, padrão US$ 0,06, premium US$ 0,18 por usuário/mês. O benefício depende da equipe de suporte; valores simulados.`)),
      h('p.muted','Cotas por usuário médio de cada plano, com janelas fixas no relógio do jogo. O primeiro limite atingido restringe novas solicitações. Mensalidade operacional independente da janela; horas/dias das cotas são operacionais e o calendário avança a ¼ desse ritmo.'), h('div.grid3.plan-grid', pl('free', 'Gratuito'), pl('basic', 'Básico'), pl('pro', 'Profissional')),
      edu(h('b', 'Margem: '), `cada usuário consome tokens. Com ${m?.m?.pin ? 'API' : 'servidor próprio'}, ${m?.m?.pin ? `1 milhão de tokens de saída custa ${usd(m.m.pout * idx(S, 'apiPrice'), 2)}` : 'o custo é energia, aluguel e depreciação dos servidores'}. Cotas generosas no plano gratuito atraem usuários, mas podem consumir toda a receita.`),
      liveReadout(()=>p.hist.length>2?chart([{n:'Usuários',c:'#7ec8e3',d:p.hist.map(r=>[r[0],r[1]])},{n:'Receita/dia',c:'#f2b35d',d:p.hist.map(r=>[r[0],r[2]]),fmt:usd}],{sep:true}):h('div'),()=>p.hist.at(-1)?.join('|')||'')],
    h('div.row', { style: { marginTop: '6px' } }, btn('Campanha (US$ 5 mil)', () => { RES(doMarketing(S, 5000, p.id)); }, { cls: 'sm' }), btn('Descontinuar', () => { if (confirm('Descontinuar o produto?')) { RES(Mk.closeProduct(S, p.id)); G.rerender(); } }, { cls: 'sm dng' })));
}
function apiProd(G, p) { const S = G.S; return [h('div.grid3', liveReadout(()=>stat('Tokens servidos/h op.', tok(p.tokH || 0))), liveReadout(()=>meter('Atendimento',pct(p.served||0),p.served||0)), liveReadout(()=>stat('Receita acumulada',usd(p.rev)))), h('div.row', 'Modelo: ', sel(G, 'pm.' + p.id, p.ref, modelOpts(S, { host: true }), { on: () => { RES(Mk.setProduct(S, p.id, { ref: G.form['pm.' + p.id] })); G.rerender(); } })), h('div.row', 'Preço por milhão: entrada US$ ', h('input', { type: 'number', value: p.apiPrice.in, step: .05, style: { width: '70px' }, onchange: e => RES(Mk.setApiPrice(S, p.id, e.target.value, p.apiPrice.out)) }), ' saída US$ ', h('input', { type: 'number', value: p.apiPrice.out, step: .05, style: { width: '70px' }, onchange: e => RES(Mk.setApiPrice(S, p.id, p.apiPrice.in, e.target.value)) })), edu('Desenvolvedores comparam qualidade e preço com o mercado. Sua capacidade de inferência limita quanto você vende: o que não couber vira demanda perdida.')]; }
function gpuProd(G, p) { const S = G.S; return [h('div.grid3', liveReadout(()=>stat('GPU-horas vendidas/h',num(p.tokH||0,1))),liveReadout(()=>meter('Ocupação',pct(p.served||0),p.served||0,null,true)),liveReadout(()=>stat('Receita acumulada',usd(p.rev)))), h('div.row', 'Preço por GPU-hora: US$ ', h('input', { type: 'number', value: p.gpuPrice, step: .1, style: { width: '70px' }, onchange: e => { p.gpuPrice = Math.max(.1, +e.target.value); } })), edu('Coloque servidores na função "Aluguel" em Hardware. Preço abaixo do mercado aumenta a ocupação; GPUs paradas continuam custando energia em repouso e depreciação.')]; }

// ================================================================ MERCADO
export const mercado = {
  id: 'mercado', n: 'Mercado', tabs: ['Concorrentes', 'Contratos corporativos', 'Tendências','Benchmarks'],
  render(G, tab) {
    const S = G.S;
    if(tab==='Benchmarks')return benchmarkPanel(G);
    if (tab === 'Contratos corporativos') return h('div', !has(S, 'corporativo') ? h('div.card.bad', 'Pesquise "Contratos corporativos" para receber propostas com SLA.') : null, edu(g('sla', 'SLA'), ': descumprir disponibilidade ou latência gera desconto na fatura. Clientes podem exigir privacidade dos dados ou segurança física.'),
      h('h3', 'Propostas'), S.dealOffers.length ? S.dealOffers.map(d => { const p = S.products.find(x => x.id === d.prod); return h('div.card', h('h4', d.cli, h('span.r', `${usd(d.seats * d.price)}/mês`)), h('div.row', tag(p?.n || '?'), tag(`${d.seats} assentos × ${usd(d.price)}`), tag(`SLA ${pct(d.sla, 1)}`, 'w'), tag(`latência ≤ ${d.lat} s`), tag(`${d.months} meses op.`), d.priv ? tag('privacidade exigida', 'b') : null, d.guard ? tag('segurança física', 'b') : null), btn('Assinar', () => { RES(Mk.signDeal(S, d.id)); G.rerender(); }, { cls: 'pri sm' })); }) : h('div.empty', 'Sem propostas agora.'),
      h('h3', 'Contratos ativos'), S.deals.length ? h('table.t', h('tr', h('th', 'Cliente'), h('th.n', 'Receita/mês op.'), h('th.n', 'Falhas de SLA'), h('th.n', 'Até')), S.deals.map(d => h('tr', h('td', d.cli), h('td.n', usd(d.seats * d.price)), h('td.n', d.miss || 0), h('td.n', dateStr(timeAt(S,d.until)))))) : h('div.empty', 'Nenhum.'));
    if (tab === 'Tendências') return h('div', h('div.grid3', stat('Adoção de IA (curva simulada)', pct(growth(S))), stat('Exigência média dos clientes', num(frontier(S), 0)), stat('Índice de demanda', '×' + num(idx(S, 'demanda'), 2))),
      h('h3', 'Modas do momento'), hbars(['chat', 'agentes', 'voz', 'midia', 'educacao', 'pesquisa', 'multimodal'].map(k => [{ chat: 'Assistentes', agentes: 'Agentes', voz: 'Voz', midia: 'Mídia gerada', educacao: 'Educação', pesquisa: 'Pesquisa', multimodal: 'Multimodal' }[k], trendOn(S, k)]), v => pct(v), 1.5),
      edu('Ondas de popularidade sobem e caem. Produtos alinhados à moda crescem mais rápido, mas a moda passa. Nem toda tecnologia em alta resolve um problema real dos seus clientes.'));
    return h('div', edu('Concorrentes simulados seguem estratégias diferentes. A qualidade deles acompanha a exigência do mercado. Pequenas empresas especializadas podem vencer em nichos.'),
      h('table.t', h('tr', h('th', 'Empresa'), h('th', 'Estratégia'), h('th.n', 'Qualidade'), h('th.n', 'Preço'), h('th.n', 'Confiança')), Mk.rivalTable(S).map(r => h('tr', h('td', h('b', { style: { color: r.c } }, r.n), h('div.muted', r.foc.map(k => PRODUCTS[k].n).join(', '))), h('td', r.st), h('td.n', num(r.qual, 0)), h('td.n', '×' + num(r.price, 2)), h('td.n', num(r.trust, 0))))),
      h('h3', 'Sua posição'), h('div.grid3', stat('Melhor modelo próprio', num(S.stat.bestModel || 0, 0)), stat('Usuários', short(S.stat.users)), stat('Confiança', num(S.rep.trust, 0))));
  },
};

function benchmarkPanel(G){
  const S=G.S, reports=benchmarkHistory(S), pick=field(G,'bench.report','atual'), report=reports.find(r=>r.id===pick), domain=field(G,'bench.domain','overall'), rows=(report?.rows||benchmarkScores(S,false)).filter(r=>(domain==='overall'?r.overall:r.scores[domain])!=null).sort((a,b)=>(domain==='overall'?b.overall-a.overall:b.scores[domain]-a.scores[domain]));
  return h('div',h('h3','Avaliações comparativas'),h('p.muted','Notas, custos e velocidades são simulados para o jogo, não resultados oficiais. A média geral cobre domínios textuais; selecione uma modalidade para comparar especialistas. Modelos privados só aparecem numa avaliação interna.'),
    h('div.row',sel(G,'bench.report',pick,[['atual','Comparação atual'],...reports.map(r=>[r.id,dateStr(timeAt(S,r.hour))+' · '+(r.internal?'interno':r.reason)])]),sel(G,'bench.domain',domain,[['overall','Média geral'],...Object.entries(DOM)])),
    h('div.row',btn('Avaliação interna (US$ 1.200)',()=>{const r=runBenchmark(S,'avaliação interna',true);RES(r);if(r.ok)G.form['bench.report']=r.report.id;G.rerender();},{cls:'pri sm'})),rows.length?h('table.t',h('tr',h('th','#'),h('th','Modelo'),h('th','Nota /100'),h('th','Custo / tarefa'),h('th','Velocidade')),rows.map((r,i)=>h('tr',h('td',i+1),h('td',h('b',r.own?brandBadge(S,S.models.find(m=>'own:'+m.id===r.id)):null,r.label||r.n),h('div.muted',r.company),r.own?tag(r.private?'Seu modelo privado':'Seu modelo','g'):null),h('td',meter('Nota',num(domain==='overall'?r.overall:r.scores[domain],1),(domain==='overall'?r.overall:r.scores[domain])/100)),h('td',r.cost==null?'—':usd(r.cost,4)),h('td',r.speed==null?'—':num(r.speed)+' tok/s')))):h('div.empty','Nenhum modelo disponível nesta modalidade.'));
}

// ================================================================ PESQUISA
export const pesquisa = {
  id: 'pesquisa', n: 'Pesquisa', tabs: ['Árvore', 'Publicações'], wide: true,
  render(G, tab) {
    const S = G.S, a = S.research.active, focus=TECHMAP[G.form.tech];
    if (tab === 'Publicações') return h('div', edu('Publicar aumenta a transparência e atrai pesquisadores, mas também ajuda os concorrentes. Licenciar uma tecnologia rende dinheiro agora.'), h('div.row', btn('Publicar artigo', () => { RES(publishPaper(S)); G.rerender(); }, { cls: 'pri' }), h('span.muted', `${S.research.pubs} publicações`)),
      h('h3', 'Licenciar tecnologias dominadas'), S.research.done.map(id => h('div.row.sp', { style: { padding: '3px 0' } }, TECHMAP[id].n, (S.licensed || []).includes(id) ? tag('licenciada', 'g') : btn(`Licenciar (${usd(TECHMAP[id].cost * 1.4 * inflation(S))})`, () => { RES(licenseTech(S, id)); G.rerender(); }, { cls: 'sm' }))));
    return h('div', h('div.grid3', stat('Ritmo', `${num(researchRate(S), 1)} pts/dia op.`), stat('Laboratório', `nível ${labLevel(S)}`), stat('Pesquisadores nas bancadas',researchAssignments(S).size+' · +'+Math.round(researchAssignmentBonus(S)*100)+'%', 'Bônus por alocação e capacidade; não depende da câmera.'), stat('Concluídas', `${S.research.done.length}/${TECH.length}`)),
      a ? h('div.card.hl', h('h4', TECHMAP[a.id].n, h('span.r', `${num(a.pts, 0)}/${TECHMAP[a.id].pts}`)), bar(a.pts / TECHMAP[a.id].pts), h('p.muted', `≈ ${calendarDuration(Math.max(0,Math.ceil((TECHMAP[a.id].pts-a.pts)/researchRate(S))*24-S.hour%24))} de calendário · ${a.setback} revés(es)`), btn('Cancelar', () => { RES(cancelResearch(S)); G.rerender(); }, { cls: 'sm dng' })) : h('p', 'Nenhuma pesquisa em andamento. Pesquisadores, engenheiros de ML e bancadas aceleram o ritmo.'),
      focus?h('div.card.hl.tech-focus',{id:'tech-focused'},h('h4',focus.n,h('span.r',tag(has(S,focus.id)?'Concluída':a?.id===focus.id?'Em andamento':'Pesquisa','i'))),h('p',focus.u),h('p.muted',focus.e),h('p.muted',focus.pts+' pontos · '+usd(focus.cost*inflation(S))),focus.req.length?h('div.row',focus.req.map(id=>techLink(G,id))):null,(focus.lab||0)>labLevel(S)?targetLink(G,'Construir laboratório nível '+focus.lab,'construir','Módulos',()=>{G.form['b.g']='Laboratório';}):null,!has(S,focus.id)&&focus.req.every(id=>has(S,id))&&(focus.lab||0)<=labLevel(S)&&!a?btn('Pesquisar '+focus.n,()=>{RES(startResearch(S,focus.id));G.rerender();},{cls:'pri sm'}):null):null,
      Object.entries(BRANCHES).map(([b, B]) => [h('h3', { style: { color: B.c } }, B.n), h('div.tree', TECH.filter(t => t.b === b).map(t => { const done = has(S, t.id), lock = t.req.some(r => !has(S, r)) || (t.lab || 0) > labLevel(S);
        return h('div.tech' + (done ? '.done' : lock ? '.lock' : a?.id === t.id ? '.act' : ''), { tabIndex: 0, role: 'button', onclick: () => { G.form.tech = t.id; G.rerender();jumpSection('tech-focused'); } }, h('b', (done ? '✓ ' : '') + t.n), h('small', `${t.pts} pts · ${usd(t.cost * inflation(S))}${t.lab ? ` · lab ${t.lab}` : ''}`), G.form.tech === t.id ? [h('p', { style: { fontSize: '12px', margin: '4px 0' } }, h('b', 'Desbloqueia: '), t.u), h('p.muted', t.e), t.req.length?h('div.row',t.req.map(id=>techLink(G,id))):null,(t.lab||0)>labLevel(S)?targetLink(G,'Construir laboratório','construir','Módulos',()=>G.form['b.g']='Laboratório'):null, !done && !lock && !a ? btn('Pesquisar', e => { e.stopPropagation(); RES(startResearch(S, t.id)); G.rerender(); }, { cls: 'pri sm' }) : null] : null); }))]));
  },
};

// ================================================================ FINANÇAS
export const financas = {
  id: 'financas', n: 'Finanças', tabs: ['Resultado', 'Gráficos', 'Crédito'], wide: true,
  render(G, tab) {
    const S = G.S, ms = S.months, last = ms[ms.length - 1], cur = S.month, dt = x => dateStr(timeAt(S,x*24));
    if (tab === 'Gráficos') { const hs = S.hist; return h('div', h('h3', 'Receitas × gastos por mês operacional'),h('p.muted','Cada ponto representa um fechamento operacional, não um mês do calendário histórico.'), chart([{ n: 'Receita', c: '#59d39a', d: ms.map(m => [m.d, m.rev]), fmt: usd }, { n: 'Gastos', c: '#ff6b6b', d: ms.map(m => [m.d, m.exp]), fmt: usd }], { xfmt: dt, tall: true }),
      h('h3', 'Custos de IA'), chart([{ n: 'APIs contratadas', c: '#a99bf5', d: ms.map(m => [m.d, -(m.M.apis || 0)]), fmt: usd }, { n: 'Nuvem', c: '#7ec8e3', d: ms.map(m => [m.d, -(m.M.nuvem || 0)]), fmt: usd }, { n: 'Energia', c: '#f2b35d', d: ms.map(m => [m.d, -(m.M.energia || 0)]), fmt: usd }, { n: 'Dados e pesquisa', c: '#ff9ec7', d: ms.map(m => [m.d, -(m.M.dados || 0) - (m.M.pesquisa || 0)]), fmt: usd }], { xfmt: dt }),
      h('h3', 'Tokens, energia e água'), chart([{ n: 'Tokens servidos (mi)', c: '#7ec8e3', d: hs.map(r => [r[0], r[4]]) }, { n: 'TI (kW)', c: '#f2b35d', d: hs.map(r => [r[0], r[5]]), fmt: v => kw(v) }, { n: 'Água consumida acumulada (m³)', c: '#59d39a', d: hs.map(r => [r[0], r[8]]) }], { sep: true, xfmt: dt }),
      h('h3', 'Valor da empresa'), chart([{ n: 'Valor', c: '#f2b35d', d: hs.map(r => [r[0], r[3]]), fmt: usd, fill: 1 }], { xfmt: dt })); }
    if (tab === 'Crédito') return h('div', edu('Juros mudam com a economia (índice ×', num(idx(S, 'juros'), 2), ') e com a sua confiança pública. Investidores trazem caixa em troca de participação (', g('diluicao', 'diluição'), ').'),
      h('div.grid3', stat('Taxa oferecida', pct(F.rate(S), 1) + ' a.a.'), stat('Limite de crédito', usd(F.loanLimit(S))), stat('Sua participação', pct(S.equity, 1))),
      h('div.row', { style: { marginTop: '8px' } }, 'Valor ', inp(G, 'ln.v', 20000, { min: 1000 }), 'Prazo (meses) ', inp(G, 'ln.m', 24, { min: 6, max: 60, w: '60px' }), btn('Contratar empréstimo', () => { RES(F.borrow(S, field(G, 'ln.v', 20000), field(G, 'ln.m', 24))); G.rerender(); }, { cls: 'pri sm' })),
      S.loans.length ? h('table.t', h('tr', h('th.n', 'Saldo'), h('th.n', 'Taxa'), h('th.n', 'Parcela'), h('th', '')), S.loans.map((l, i) => h('tr', h('td.n', usd(l.left)), h('td.n', pct(l.r, 1)), h('td.n', usd(l.pmt)), h('td', btn('Quitar', () => { RES(F.repay(S, i)); G.rerender(); }, { cls: 'sm' }))))) : null,
      h('h3', 'Investidores'), h('p', `Valor estimado da empresa: ${usd(S.stat.valuation)}. Uma rodada vende 15% da empresa.`), btn('Buscar rodada de investimento', () => { RES(F.raiseRound(S)); G.rerender(); }, { cls: 'sm' }));
    const rows = (M) => Object.keys(CATS).filter(k => M[k]).sort((a, b) => M[b] - M[a]).map(k => [CATS[k][0], M[k]]);
    const sandbox = S.mode === 'sandbox' ? h('div.card.hl', h('h3', 'Controle de recursos do sandbox'), h('p.muted', 'Os custos e efeitos econômicos continuam sendo registrados. Se os recursos forem ilimitados, o sandbox repõe apenas o dinheiro necessário.'), h('div.row', h('label.ck', h('input', { type: 'checkbox', checked: sandboxUnlimited(S), onchange: e => { RES(setSandboxUnlimited(S, e.target.checked)); G.rerender(); } }), 'Recursos ilimitados')), h('div.row', h('label', 'Novo saldo (US$) ', inp(G, 'sandbox.cash', Math.max(0, Math.round(S.cash)), { min: 0, max: MAX_SANDBOX_CASH, label: 'Novo saldo do sandbox', w: '160px' })), btn('Definir saldo', () => { RES(setSandboxCash(S, field(G, 'sandbox.cash', S.cash))); G.rerender(); }, { cls: 'sm pri' })), h('p.muted', 'Os mesmos eventos automáticos e climáticos do modo livre continuam ativos; cenários manuais ficam em Notícias → Índices.')) : null;
    return h('div', sandbox, h('div.grid3', stat('Caixa', usd(S.cash)), stat('Ativos (equipamentos)', usd(S.assets), h('span', g('depreciacao', 'deprecia 2%/mês'))), stat('Dívida', usd(sum(S.loans, l => l.left)))),
      h('p.muted',CLOCK_EXPLANATION+' Fechamentos, juros, salários e assinaturas seguem o mês operacional, com receitas e despesas no mesmo ciclo.'),h('h3', 'Mês operacional corrente (até agora)'), hbars(rows(cur), usd), h('h3', 'Mês operacional anterior'), last ? [hbars(rows(last.M), usd), h('div.row.sp', h('b', 'Resultado operacional'), h('b', usd(last.rev - last.exp)))] : h('p.muted', 'Ainda não houve fechamento mensal.'),
      edu('Custos fixos (aluguel, salários) existem mesmo sem clientes. Custos variáveis (tokens, energia de uso) crescem com a demanda. Compras de hardware são investimento: saem do caixa e viram ativo, que se deprecia.'));
  },
};

// ================================================================ SOCIEDADE
export const sociedade = {
  id: 'sociedade', n: 'Sociedade', tabs: ['Regiões', 'Programas','Debates'],
  render(G, tab) {
    const S = G.S;
    if(tab==='Debates')return civicPanel(G);
    if (tab === 'Programas') return h('div', edu('Programas contínuos custam por dia e mudam a relação com grupos sociais. Responsabilidade é estratégia: melhora contratação, licenças, demanda e confiança.'),
      [['requal', 'Requalificação profissional', 'Formação para trabalhadores afetados pela automação.'], ['criadores', 'Fundo para criadores', 'Remunera artistas e autores cujos dados são usados.'], ['relatorio', 'Relatório público de transparência', 'Divulga incidentes, uso de dados e impactos.']].map(([k, n, d]) => h('div.card', h('h4', n, h('span.r', S.programs[k] ? tag('ativo', 'g') : tag('inativo'))), h('p', d), btn(S.programs[k] ? 'Encerrar' : `Ativar (${usd(120 * inflation(S))}/dia)`, () => { RES(So.program(S, k, !S.programs[k])); G.rerender(); }, { cls: 'sm' }))),
      S.decisions.length ? [h('h3', 'Decisões pendentes'), S.decisions.map(d => G.decisionCard(d))] : null);
    const r = field(G, 'soc.r', S.company.region), soc = S.society[r], Im = So.regionImpact(S, r), R = REGIONS[r];
    return h('div', h('div.row', 'Região: ', sel(G, 'soc.r', r, Object.entries(REGIONS).map(([k, x]) => [k, x.n + (S.society[k].protests.length ? ' (protesto)' : '')]))),
      h('div.grid3', meter('Manancial', `${num(nivel(S, r), 0)}%`, nivel(S, r)/100, `${ESTAGIOS[estagio(S, r)].n.toLowerCase()} · estresse ${pct(R.stress)}`), stat('Água consumida/dia', `${num(Im.water, 2)} m³`), stat('Emissões/dia', `${num(Im.co2, 0)} kg CO₂`), stat('Demanda elétrica', kw(Im.mw * 1000)), stat('Empregos diretos', Im.jobs), stat('Calor reaproveitado', kw(Im.heat))),
      soc.protests.map(p => h('div.card.bad', h('h4', `Mobilização: ${So.GROUP_INFO[p.g].n}`, h('span.r', `${p.size} pessoas`)), h('p', `Causa: ${p.cause}. ${p.talks ? `${p.talks} rodada(s) de diálogo.` : ''}`))),
      h('h3', 'Grupos de interesse'), Object.entries(soc.groups).map(([k, x]) => h('div.card', h('h4', So.GROUP_INFO[k].n, h('span.r', num(x.v, 0))), bar(x.v / 100, x.v < 30 ? 'b' : x.v > 65 ? 'g' : ''), h('p.muted', So.GROUP_INFO[k].d), x.why.length ? h('div', { style: { fontSize: '12px' } }, 'Fatores: ', x.why.join(' · ')) : null)),
      h('h3', 'Respostas possíveis'), edu('Diálogo e publicidade têm efeito curto se nada material muda. Eficiência hídrica, compensação de impactos comprovados, requalificação e revisão de licenças tratam as causas.'),
      Object.entries(So.RESPONSES).map(([k, x]) => h('div.row.sp', { style: { padding: '4px 0', borderBottom: '1px solid var(--line)' } }, h('div', h('b', x.n), h('div.muted', x.d)), btn(x.cost ? usd(x.cost * inflation(S) * (R.rent * .5 + .5)) : 'Grátis', () => { RES(So.respond(S, r, k)); G.rerender(); }, { cls: 'sm' }))),
      soc.hist.length > 2 ? [h('h3', 'Histórico de aprovação'), chart(Object.keys(soc.groups).map((k, i) => ({ n: So.GROUP_INFO[k].n, c: ['#f2b35d', '#7ec8e3', '#ff9ec7', '#59d39a', '#a99bf5', '#c5d86d'][i], d: soc.hist.map(r => [r[0], r[i + 1]]) })))] : null);
  },
};

// ================================================================ NOTÍCIAS
export const noticias = {
  id: 'noticias', n: 'Notícias', tabs: ['Manchetes', 'Índices'],
  render(G, tab) {
    const S = G.S;
    if (tab === 'Índices') { const reg = S.company.region; return h('div', edu('Índices de jogo: 1,00 = normal. São efeitos simulados dos acontecimentos (hipóteses), não medições reais. Choques regionais pesam conforme a exposição de cada região.'), hbars([['Energia (sua região)', idx(S, 'energia', reg)], ['Chips', idx(S, 'chips', reg)], ['Memória', idx(S, 'memoria')], ['Frete', idx(S, 'frete', reg)], ['Juros', idx(S, 'juros')], ['Demanda', idx(S, 'demanda')], ['Preço de APIs', idx(S, 'apiPrice')], ['Prazo de transformadores', idx(S, 'trafo')], ['Salários de especialistas', idx(S, 'talento')]], v => '×' + num(v, 2), 2.2), S.mode === 'sandbox' ? [h('h3', 'Cenários contrafactuais (sandbox)'), h('p.muted', 'Explorações hipotéticas: não são previsões nem fatos.'), h('div.row', Object.entries(So.SCENARIOS).map(([k, x]) => btn(x.t.replace('Contrafactual: ', ''), () => { RES(So.scenario(S, k)); G.rerender(); }, { cls: 'sm' })))] : null); }
    return h('div', S.news.length ? S.news.map(n => h('div.card', h('h4', h('span.kind.' + n.kind, So.kindName(n.kind)), n.kind==='ficcao'?n.t.replace(/^Cenário:\s*/i,''):n.t), h('div.muted', dateStr(timeAt(S,n.h)), n.date ? ` · data do acontecimento: ${dateStr(Date.parse(n.date))}` : ''), h('p', n.f), n.c && n.c !== n.f ? h('p', h('b', 'Consequências no jogo: '), n.c.replace(/^Na simulação, /i,'')) : null, n.areas?.length ? h('div.row', n.areas.map(a => tag(a))) : null,
      G.replayNews ? btn('Rever telejornal',()=>G.replayNews(n),{cls:'sm'}) : null,n.ethics?btn('Ver debate →',()=>{G.form['civic.filter']=n.ethics;G.go('sociedade','Debates');},{cls:'sm'}):null,
      n.fx ? h('div.muted', `Impacto no jogo, no auge: ${Object.entries(n.fx).map(([k, v]) => `${NOME_FX[k] || k} ${efeito(k, v)}`).join(', ')}, por cerca de ${n.dur} dias de calendário${n.region ? `, só em ${REGIONS[n.region].n.split(' · ')[0]}` : n.reg && ROTAS[n.reg] ? ', conforme a dependência da rota' : ''}`) : null, n.src ? h('div.src', 'Fonte: ', h('a', { href: n.src, target: '_blank', rel: 'noopener' }, n.src), n.chk === 'imprensa' ? ' (confirmado em cobertura de imprensa; página original inacessível para verificação automática)' : n.chk === 'busca' ? ' (conferido em resumo de busca da própria fonte)' : n.chk === 'geral' ? ' (contexto geral; data aproximada, não verificada diretamente)' : '') : null)) : h('div.empty', 'Nenhuma notícia ainda.'));
  },
};

// ================================================================ MUNDO
export const mundo = {
  id: 'mundo', n: 'Mundo', tabs: ['Regiões', 'Clima', 'Geopolítica', 'Instalações'],
  render(G, tab) {
    const S = G.S;
    if (tab === 'Clima') return clima(G);
    if (tab === 'Geopolítica') return geopolitica(G);
    if (tab === 'Instalações') return h('div', S.sites.map(s => h('div.card', h('h4', s.name, h('span.r', REGIONS[s.region].n)), h('div.row', tag(porteDe(s) ? `Datacenter ${porteDe(s).n.toLowerCase()}` : SITE_TYPES[s.type].n), s.building ? tag(`obra: ${calendarDuration(s.building)}`, 'w') : tag(kw(s.live.it) + ' TI'), tag(`${s.servers.length} servidores`)), btn('Ver no 3D', () => { G.world.setView('site'); G.world.show(s.id); G.view = 'site'; G.rerender(); }, { cls: 'sm' }))));
    const r = field(G, 'w.r', S.company.region), R = REGIONS[r];
    return h('div', h('div.row', btn('Abrir globo', () => { G.setView('globe'); }, { cls: 'sm' + (G.view === 'globe' ? ' pri' : '') }), 'Região: ', sel(G, 'w.r', r, Object.entries(REGIONS).map(([k, x]) => [k, x.n]))),
      h('div.card.hl', h('h4', R.n), h('p', R.d), h('div.grid3', stat('Clima médio', `${R.temp} °C ±${R.amp}`), stat('Energia', usd(R.kwh * idx(S, 'energia', r), 3) + '/kWh', R.mix), stat('Emissão da rede', `${R.co2} g/kWh`), meter('Manancial', `${num(nivel(S, r), 0)}%`, nivel(S, r)/100, ESTAGIOS[estagio(S, r)].n.toLowerCase()), stat('Impostos', pct(R.tax)), stat('Terreno', '×' + R.rent), stat('Mão de obra', '×' + R.labor), stat('Latência média', `${R.lat_ms} ms`), stat('Aceitação social', num(Object.values(S.society[r].groups).reduce((a, g) => a + g.v, 0) / 6, 0))),
        R.ctrl ? h('p', { style: { color: 'var(--warn)' } }, 'Aceleradores de datacenter importados estão sujeitos a licença de exportação (regra simulada inspirada em controles reais).') : null, R.hormuz > 1 ? h('p', { style: { color: 'var(--warn)' } }, 'Alta exposição a perturbações no Golfo (energia, seguros, frete).') : null,
        h('div.row', btn(`Abrir escritório (${usd(I.newSiteCost(S, 'escritorio', r))})`, () => { const x = RES(I.newSite(S, 'escritorio', r)); if (x.ok) G.rerender(); }, { cls: 'sm' }), null)),
      h('h3', 'Construir um datacenter aqui'), Object.entries(PORTES).map(([k, p]) => { const mo = Ge.moratoria(S, r, k), ap = S.society[r].groups.comunidade.v, dias = Math.round(p.build * (R.reg || 1) * idx(S, 'obra', r)); return h('div.card', h('h4', p.n, h('span.r', usd(I.newSiteCost(S, 'datacenter', r, k)))), h('p', p.d), h('p.muted', `${p.w}×${p.h} m, até ${p.max} de largura · ${kw(p.grid)} iniciais · ${num(p.agua)} m³ de água por dia · obra de ${calendarDuration(dias*24)}`), h('div.row', btn('Construir', () => { const x = RES(I.newSite(S, 'datacenter', r, null, k)); if (x.ok) G.rerender(); }, { cls: 'sm pri', disabled: !!mo || ap < p.com }), mo ? tag('moratória em vigor', 'b') : ap < p.com ? tag(`aprovação ${num(ap, 0)}, mínimo ${p.com}`, 'w') : null)); }),
      edu('Uma instalação mal planejada pode ficar cara: clima quente aumenta a refrigeração, energia suja piora emissões, estresse hídrico gera conflitos, terreno caro pesa no aluguel e regiões remotas aumentam a latência.'));
  },
};

/** El Niño e La Niña, influência por região e riscos da estação */
function clima(G) {
  const S = G.S, t = now(S), v = oni(S), f = fase(v), M = 30.44 * 864e5, antes = [], depois = []; for (let i = -18; i <= 0; i++) antes.push([t + i * M, oni(S, t + i * M)]); for (let i = 0; i <= 6; i++) depois.push([t + i * M, oni(S, t + i * M)]);
  const sube = depois[3][1] - v, pico = Math.abs(v) >= Math.max(...antes.slice(-5).concat(depois).map(p => Math.abs(p[1]))) - .1, rumo = pico && f.k ? 'perto do auge, deve enfraquecer nos próximos meses' : Math.abs(sube) < .25 ? 'estável' : Math.abs(depois[3][1]) > Math.abs(v) ? 'ganhando força' : 'perdendo força', meus = [...new Set(S.sites.map(s => s.region))], outros = Object.keys(REGIONS).filter(r => !meus.includes(r)), mes = t + 30 * 864e5;
  const chuva = r => { const c = chuvaPacifico(S, r) * 15; return Math.abs(c) < 1 ? 'chuva normal' : `manancial ${sinal(c)} pontos`; }, calor = r => { const c = tempPacifico(S, r); return Math.abs(c) < .15 ? 'temperatura normal' : `${sinal(c, 1)} °C`; };
  const localCards=meus.map(r=>{
    const l=dayLight(S,r),w=weatherAt(S,r);
    return h('div.card',h('h4',REGIONS[r].n,h('span.r',formatLocalHour(l.hour)+' · '+l.period)),
      h('div.grid3',stat('Temperatura',num(w.temp,1)+' °C'),stat('Tempo',w.label),stat('Vento relativo',pct(w.wind)),stat('Nascer do sol',formatLocalHour(l.sunrise)),stat('Pôr do sol',formatLocalHour(l.sunset)),meter('Luz solar',pct(l.sun*(1-.7*w.cloud)),l.sun*(1-.7*w.cloud))),
      h('div.weather-forecast',{role:'list','aria-label':'Previsão simulada nas próximas seis horas'},[1,2,3,4,5,6].map(i=>{const f=weatherAt(S,r,S.hour+i),d=dayLight(S,r,S.hour+i);return h('div',{role:'listitem'},h('b',formatLocalHour(d.hour)),h('small',num(f.temp,0)+'°'),h('small',f.storm>.45?'⚡':f.snow>.2?'❄':f.rain>.18?'☂':f.cloud>.6?'☁':d.daylight<.25?'☾':'☀'));})));
  });
  return h('div', h('h3','Tempo local e ciclo de luz'),localCards,h('p.muted','Previsão simulada; horários regionais aproximados, sem horário de verão. Tempestades podem causar interrupções de energia e reparos.'), h('div.card' + (Math.abs(v) >= 1.5 ? '.hl' : ''), h('h4', f.k ? `${f.n} ${f.f}` : 'Pacífico neutro', h('span.r', `${sinal(v, 1)} °C`)), h('p', f.k > 0 ? 'O Pacífico equatorial está mais quente que o normal. Isso muda chuva e calor pelo mundo.' : f.k < 0 ? 'O Pacífico equatorial está mais frio que o normal. Os efeitos costumam ser o contrário dos do El Niño.' : 'Sem El Niño nem La Niña. O tempo segue a estação de cada região.', f.k ? ` ${rumo[0].toUpperCase() + rumo.slice(1)}.` : ''),
    chart([{ n: 'Até hoje', d: antes, c: '#f0a35e', fmt: x => sinal(x, 1) + ' °C' }, { n: 'Projeção, 6 meses', d: depois, c: '#7fb4ff', fmt: x => sinal(x, 1) + ' °C' }], { label: 'Anomalia de temperatura do Pacífico equatorial', xfmt: x => dateStr(x) }), h('div.row', btn('Ver no globo', () => G.setView('globe'), { cls: 'sm' })),
    S.mode === 'historico' ? h('p.muted', 'Índice ONI: ', h('a', { href: 'https://cpc.ncep.noaa.gov/products/analysis_monitoring/enso/oni/v6/', target: '_blank', rel: 'noopener' }, 'NOAA'), t > Date.parse('2026-10-31') ? '. Valores a partir de novembro de 2026 são projeção do jogo.' : '. Efeitos por região são simulados.') : h('p.muted', 'Nesta partida, o ciclo é sorteado.')),
    h('h3', 'Onde você está'), meus.map(r => { const e = S.events.find(e => e.clima && (!e.region || e.region === r) && envelope(S, e) > .05), ri = riscos(S, r, mes).concat(riscos(S, r)).filter((q, i, l) => l.findIndex(x => x.f.id === q.f.id) === i).sort((a, b) => b.p - a.p); return h('div.card' + (e ? '.bad' : ''), h('h4', REGIONS[r].n, e ? h('span.r', TEMPO[e.clima]) : null), h('p', `Pacífico: ${calor(r)}, ${chuva(r)}. Manancial em ${num(nivel(S, r), 0)}%, indo para ${num(alvoManancial(S, r), 0)}%.`), ri.length ? [h('p.muted', 'Risco na estação'), h('div.medidas', ri.flatMap(q => [NOME_FENOMENO[q.f.id], bar(q.p, q.p > .5 ? 'b' : q.p > .25 ? 'w' : 'g')]))] : h('p.muted', 'Nenhum fenômeno típico neste mês ou no próximo.')); }),
    h('div.card' + (Ge.protecao(S, 'clima') ? '.hl' : ''), h('h4', PROTECOES.clima.n, h('span.r', `${usd(Ge.custoProtecao(S, 'clima'))}/dia`)), h('p', 'Reduz em 70% os reparos após raios, furacões, tufões e enchentes, e encurta os cortes de energia. No-breaks e geradores ajudam a manter os servidores ligados.'), btn(Ge.protecao(S, 'clima') ? 'Encerrar' : 'Contratar', () => { RES(Ge.proteger(S, 'clima')); G.rerender(); }, { cls: 'sm' })),
    h('h3', 'Outras regiões'), outros.map(r => h('div.row.sp', { style: { padding: '7px 0', borderTop: '1px solid var(--line)' } }, h('div', { style: { flex: 1 } }, REGIONS[r].n, h('div.muted', f.k > 0 ? TELE[r].d[0].toUpperCase() + TELE[r].d.slice(1) : `${calor(r)}, ${chuva(r)}`)), h('span.muted', `água ${num(nivel(S, r), 0)}%`))),
    edu('El Niño é o aquecimento do Pacífico equatorial; La Niña, o resfriamento. Como o oceano muda os ventos, o mesmo evento seca uma região e alaga outra. Por isso vale espalhar instalações e guardar água antes do pico.'));
}

/** Rotas, exposição por região, proteções e acontecimentos em curso */
function geopolitica(G) {
  const S = G.S, ro = Ge.rotas(S), regs = [...new Set(S.sites.map(s => s.region))], EX = { energia: 'Energia', frete: 'Frete', chips: 'Chips', agua: 'Água', social: 'Social' }, ativos = S.events.filter(e => (e.fx || e.mor) && envelope(S, e) > .05).sort((a, b) => b.d0 - a.d0);
  return h('div', h('h3', 'Passagens estratégicas'), Object.entries(ROTAS).map(([k, x]) => h('div.card' + (ro[k] > .5 ? '.bad' : ''), h('h4', x.n, h('span.r', ro[k] > .5 ? 'crítica' : ro[k] > .12 ? 'apertada' : 'livre')), bar(ro[k], ro[k] > .5 ? 'b' : ro[k] > .12 ? 'w' : 'g'), h('p.muted', x.d))), h('div.row', btn('Ver no globo', () => G.setView('globe'), { cls: 'sm' })),
    h('h3', 'Sua exposição'), regs.map(r => { const x = Ge.exposicao(S, r); return h('div.card', h('h4', REGIONS[r].n), h('div.medidas', Object.entries(EX).flatMap(([k, n]) => [n, bar(x[k] / 100, x[k] > 55 ? 'b' : x[k] > 25 ? 'w' : 'g')]))); }), edu('Cada região depende de rotas, energia, água e licenças diferentes. Espalhar instalações reduz o risco de um único choque parar tudo, mas custa mais para operar.'),
    h('h3', 'Proteções'), Object.entries(PROTECOES).map(([k, p]) => h('div.card' + (Ge.protecao(S, k) ? '.hl' : ''), h('h4', p.n, h('span.r', `${usd(Ge.custoProtecao(S, k))}/dia`)), h('p', p.d), btn(Ge.protecao(S, k) ? 'Encerrar' : 'Contratar', () => { RES(Ge.proteger(S, k)); G.rerender(); }, { cls: 'sm' }))), S.protec?.lic > S.hour ? h('p.muted', `Equipe de conformidade ativa por mais ${calendarDuration(S.protec.lic-S.hour)}.`) : null,
    h('h3', 'Em curso'), ativos.length ? ativos.slice(0, 10).map(e => h('div.row.sp', { style: { padding: '7px 0', borderTop: '1px solid var(--line)' } }, h('div', { style: { flex: 1 } }, e.t, h('div.muted', Object.entries(e.fx || {}).filter(([k]) => NOME_FX[k]).map(([k, v]) => `${NOME_FX[k]} ${efeito(k, v)}`).join(' · '))), h('span.muted', e.region ? REGIONS[e.region].n.split(' · ')[0] : ROTAS[e.reg]?.n || 'mundo'))) : h('div.empty', 'Nada relevante agora.'));
}
export const NOME_FX = { energia: 'energia', chips: 'chips', memoria: 'memória', frete: 'frete', juros: 'juros', demanda: 'demanda', agua: 'preço da água', obra: 'obras', rede: 'conectividade', risco: 'risco de queda de energia', trafo: 'transformadores', talento: 'salários', regul: 'exigência regulatória', apiPrice: 'preço de APIs', tempUp: 'temperatura', oni: 'Pacífico', sol: 'energia solar', ar: 'refrigeração a ar' };
const sinal = (v, c = 0) => (v < 0 ? '−' : '+') + num(Math.abs(v), c), efeito = (k, v) => k === 'tempUp' || k === 'oni' ? `${sinal(v, v % 1 ? 1 : 0)} °C` : v >= 3 ? `×${num(v, 1)}` : `${sinal((v - 1) * 100)}%`;

// ================================================================ ENCICLOPÉDIA
export const enciclopedia = {
  id: 'enciclopedia', n: 'Saber', tabs: ['Artigos', 'Glossário', 'Conquistas'],
  render(G, tab) {
    const S = G.S;
    if (tab === 'Glossário') return h('div', Object.values(GLOSS).sort((a, b) => a.t.localeCompare(b.t)).map(x => h('div.card', h('h4', x.t), h('p', x.d))));
    if (tab === 'Conquistas') return h('div', G.ACH.map(a => h('div.row', { style: { padding: '5px 0', opacity: S.ach.includes(a.id) ? 1 : .45 } }, h('span.dot', { style: { background: S.ach.includes(a.id) ? 'var(--acc)' : 'var(--line2)' } }), a.n)));
    return h('div', ENCYCLO.map(e => h('details.card', h('summary', { style: { fontWeight: 600 } }, e.t), h('p', e.b), h('div.edu', h('b', 'Experimente: '), e.exp))), h('p.muted', 'Premissas, fórmulas e fontes completas: docs/ na pasta do jogo.'));
  },
};

// ================================================================ AJUSTES
export const ajustes = {
  id: 'ajustes', n: 'Ajustes', tabs: ['Jogo', 'Som e imagem', 'Acessibilidade'],
  render(G, tab) {
    const S = G.S, o = G.opts, V = A.getVol();
    if (tab === 'Som e imagem') return h('div', h('h3', 'Som'), h('label.ck', h('input', { type: 'checkbox', checked: V.muted, onchange: e => { A.setMuted(e.target.checked); o.muted = e.target.checked; G.saveOpts(); } }), 'Silenciar tudo'),
      [['master', 'Volume geral'], ['sfx', 'Efeitos'], ['amb', 'Ambiente (máquinas)'], ['mus', 'Trilha']].map(([k, n]) => h('label.f', n, h('input', { type: 'range', min: 0, max: 1, step: .05, value: V[k], oninput: e => { A.setVolume(k, +e.target.value); o.vol = { ...A.getVol() }; G.saveOpts(); } }))),
      h('h3', 'Imagem'), h('label.f', 'Qualidade', sel(G, 'q', o.quality, [['baixo', 'Baixa, para computadores modestos'], ['medio', 'Média'], ['alto', 'Alta, com reflexos e sombras dinâmicas'], ['ultra', 'Ultra']], { on: () => { o.quality = G.form.q; G.world.setQuality(o.quality); G.saveOpts(); } })),
      h('label.ck', h('input', { type: 'checkbox', checked: o.auto, onchange: e => { o.auto = e.target.checked; G.saveOpts(); } }), 'Reduzir sozinho se o jogo ficar lento'), h('label.ck', h('input', { type: 'checkbox', checked: o.bubbles, onchange: e => { o.bubbles = e.target.checked; G.saveOpts(); } }), 'Balões de status dos agentes'),h('label.ck',h('input',{type:'checkbox',checked:o.departments,onchange:e=>{o.departments=e.target.checked;G.saveOpts();}}),'Identificar departamentos no cenário'), h('p.muted', `${num(G.world.fps, 0)} quadros por segundo agora.`));
    if (tab === 'Acessibilidade') return h('div', [['reduce', 'Reduzir movimento e animações'], ['contrast', 'Alto contraste'], ['bigtext', 'Texto maior']].map(([k, n]) => h('label.ck', { style: { margin: '6px 0' } }, h('input', { type: 'checkbox', checked: o[k], onchange: e => { o[k] = e.target.checked; G.applyOpts(); G.saveOpts(); } }), n)),
      h('h3', 'Atalhos de teclado'), h('table.t', [['Espaço', 'Pausar / continuar'], ['1 a 4', 'Velocidade'], ['G', 'Alternar globo e instalação'], ['R', 'Girar módulo (construção)'], ['Esc', 'Fechar painel ou cancelar construção'], ['F1 a F5', 'Abrir as seções'], ['Tab', 'Navegar pelos controles']].map(([a, b]) => h('tr', h('td', h('b', a)), h('td', b)))));
    const M = meta();
    return h('div', h('h3','Identidade da empresa'),brandPicker(S.company,b=>{const r=setBrand(S,'company',null,b);if(r.ok)G.applyBrand?.();else RES(r);},{previewName:S.company.name}),h('p.muted','Altere o símbolo e a cor a qualquer momento. Modelos com identidade própria não mudam.'), h('h3', 'Salvar'), h('div.row', btn('Salvar agora', () => { RES(save(S, 'manual') ? { ok: true, msg: 'Jogo salvo.' } : { ok: false, msg: 'Falha ao salvar (armazenamento cheio?).' }); G.rerender(); }, { cls: 'pri sm' }), btn('Exportar arquivo', () => download(S), { cls: 'sm' }), h('label.btn.sm', { style: { cursor: 'pointer' } }, 'Importar arquivo', h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async e => { try { const S2 = parse(await e.target.files[0].text()); G.load(S2); toast('Save importado.', 'bom'); } catch (err) { toast(err.message, 'erro'); } } }))),
      h('table.t', Object.entries(M).map(([k, m]) => h('tr', h('td', k === 'auto' ? 'Automático' : 'Manual'), h('td', m.name), h('td', dateStr(m.date)), h('td.muted', new Date(m.t).toLocaleString('pt-BR'))))),
      h('p.muted', 'O jogo salva sozinho a cada minuto e ao fechar a aba. Uma cópia de segurança do save anterior é mantida.'),
      h('h3', 'Partida'), h('p', `Semente ${S.seed} · modo ${S.mode} · dificuldade ${S.diff.n}`), btn('Voltar ao menu principal', () => { save(S, 'auto'); G.menu(); }, { cls: 'sm' }),
      h('h3', 'Sobre'), h('p.muted', 'AI IDLE é uma simulação educacional. Preços, notas de modelos, concorrentes, fabricantes e efeitos econômicos são simulados. Datas, licenças e parâmetros de modelos e acontecimentos históricos vêm das fontes citadas. O jogo não usa APIs pagas nem contas reais.'));
  },
};
