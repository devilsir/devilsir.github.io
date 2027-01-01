import { h, btn, tag, meter, usd, liveReadout, RES } from './dom.js';
import { AGENT_ROLES } from '../data/people.js';
import { getModel } from '../sim/compute.js';
import { has } from '../sim/core.js';
import * as W from '../sim/work.js';

const choices=[['tools','Ferramentas','ferramentas'],['rag','RAG','rag'],['mem','Memória externa','memoria'],['sup','Supervisão humana',null]];
export function agentBulk(G,modelOpts,sel,field) {
  const S=G.S,all=S.agents,valid=new Set(all.map(a=>a.id));
  const selected=new Set((G.form.agBulkIds||[]).filter(id=>valid.has(id)));
  const role=field(G,'ag.filterRole','all'),ref=field(G,'ag.filterRef','all'),group=field(G,'ag.group','role');
  const visible=all.filter(a=>(role==='all'||a.role===role)&&(ref==='all'||a.ref===ref));
  const modelName=r=>getModel(S,r)?.n||r||'Sem modelo';
  const modelRefs=[...new Set(all.map(a=>a.ref))];
  const groups=new Map();for(const a of visible){const k=group==='role'?a.role:group==='model'?a.ref:'all';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(a);}
  const actual=()=>JSON.stringify([...selected].sort());
  const save=()=>{G.form.agBulkIds=[...selected];G.form.agBulkConfirm=null;G.rerender();};
  const pick=(list,on)=>{for(const a of list){if(on)selected.add(a.id);else selected.delete(a.id);}save();};
  const activeOptions=modelOpts(S).map(([r,n])=>[r,n+(W.refOk(S,r)?' — '+W.refOk(S,r):''),!!W.refOk(S,r)]).reverse();
  const ready=activeOptions.filter(x=>!x[2]);const chosen=G.form['ag.bulkRef'];
  if(!ready.some(x=>x[0]===chosen))G.form['ag.bulkRef']=ready[0]?.[0]||'';
  const hidden=selected.size-visible.filter(a=>selected.has(a.id)).length,confirming=G.form.agBulkConfirm===actual()&&selected.size>0;
  const apply=change=>{const r=W.bulkSetAgents(S,[...selected],change);RES(r);G.form.agBulkConfirm=null;if(r.ok){for(const id of selected)delete G.form['agm.'+id];}G.rerender();};
  const bulkControls=h('div.card.agent-bulk-controls',h('h4','Alterações em lote',h('span.r',tag(selected.size+' selecionados',selected.size?'g':''))),hidden?h('p.muted',hidden+' selecionado(s) de outros filtros continuam na seleção.'):null,
    h('div.row.agent-selection',btn('Selecionar filtrados',()=>pick(visible,true),{cls:'sm',disabled:!visible.length}),btn('Selecionar todos ('+all.length+')',()=>pick(all,true),{cls:'sm',disabled:!all.length}),btn('Limpar seleção',()=>{selected.clear();save();},{cls:'sm',disabled:!selected.size})),
    h('label.f','Novo modelo para a seleção',sel(G,'ag.bulkRef',ready[0]?.[0]||'',[['','Escolher modelo',true],...activeOptions],{label:'Novo modelo dos agentes selecionados',on:()=>{G.form.agBulkConfirm=null;G.rerender();}})),
    h('div.row',btn('Trocar modelo ('+selected.size+')',()=>apply({ref:G.form['ag.bulkRef']}),{cls:'pri sm',disabled:!selected.size||!G.form['ag.bulkRef']}),btn('Contratos de API',()=>G.go('modelos','Contratos'),{cls:'sm'})),
    ready.length?null:h('p.muted','Nenhum modelo utilizável. Contrate a API ou hospede um modelo.'),
    h('details.mais.agent-settings',h('summary','Configurações em lote'),h('div.corpo',choices.map(([k,n,need])=>h('div.row',h('b',n),btn('Ativar',()=>apply({[k]:true}),{cls:'sm',disabled:!selected.size||!!(need&&!has(S,need))}),btn('Desativar',()=>apply({[k]:false}),{cls:'sm',disabled:!selected.size}))))),
    confirming?h('div.card.bad',h('p','Desativar '+selected.size+' agente(s)? O progresso das tarefas fica salvo, mas esses agentes serão removidos.'),btn('Confirmar desativação',()=>{const r=W.bulkFireAgents(S,[...selected]);RES(r);if(r.ok){G.form.agBulkIds=[];G.form.agBulkConfirm=null;if(!S.agents.some(a=>a.id===G.form.agSel))G.form.agSel=null;}G.rerender();},{cls:'dng sm'}),btn('Cancelar',()=>{G.form.agBulkConfirm=null;G.rerender();},{cls:'sm'})):btn('Desativar selecionados',()=>{G.form.agBulkConfirm=actual();G.rerender();},{cls:'sm dng',disabled:!selected.size}));
  return h('div.agent-bulk',h('h3','Gerenciar agentes'),h('div.grid3.agent-filters',h('label.f','Função',sel(G,'ag.filterRole','all',[['all','Todas as funções'],...Object.entries(AGENT_ROLES).map(([k,v])=>[k,v.n])],{label:'Filtrar por função'})),h('label.f','Modelo atual',sel(G,'ag.filterRef','all',[['all','Todos os modelos'],...modelRefs.map(r=>[r,modelName(r)])],{label:'Filtrar por modelo'})),h('label.f','Agrupar por',sel(G,'ag.group','role',[['role','Função'],['model','Modelo'],['none','Sem grupo']],{label:'Agrupar agentes'}))),h('p.muted',visible.length+' de '+all.length+' agentes visíveis; seleções são mantidas ao trocar de filtro.'),bulkControls,
    visible.length?[...groups].map(([key,list])=>{
      const label=group==='role'?AGENT_ROLES[key]?.n||key:group==='model'?modelName(key):'Todos os agentes';
      const checked=list.every(a=>selected.has(a.id));
      return h('div.card.agent-group',h('div.row.agent-group-title',h('b',label+' · '+list.length),btn(checked?'Desmarcar grupo':'Selecionar grupo',()=>pick(list,!checked),{cls:'sm'})),
        list.map(a=>h('div.agent-row',h('label.agent-row-select',h('input',{type:'checkbox',checked:selected.has(a.id),'aria-label':'Selecionar '+a.n,onchange:e=>pick([a],e.target.checked)}),h('span',h('b',a.n),h('small',AGENT_ROLES[a.role]?.n||a.role+' · '+modelName(a.ref)))),h('span.agent-model',modelName(a.ref)),liveReadout(()=>h('span',tag(a.st,a.st==='trabalhando'?'g':a.st==='sem modelo'?'b':''),h('small',a.ok+'/'+(a.ok+a.bad)+' acertos · '+usd(a.cost,2)))),btn('Configurar',()=>{G.form.agSel=a.id;G.rerender();},{cls:'sm',label:'Configurar '+a.n}))));
    }):h('div.empty','Nenhum agente corresponde aos filtros.'));
}
