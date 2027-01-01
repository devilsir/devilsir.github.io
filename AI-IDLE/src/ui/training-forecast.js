import {calendarDuration} from '../sim/calendar.js';
import {helpHeading} from './training-help.js';
import { h, num, pct, tag, meter, liveReadout, fill } from './dom.js';
import { DOM } from '../data/models.js';
import { BENCHMARK_GENERAL } from '../sim/compute.js';
import { trainingForecast } from '../sim/training-forecast.js';
import { TECHMAP } from '../data/research.js';
import { techLink } from './requirement-links.js';

const DOMAIN_COLORS=['#7ec8e3','#a99bf5','#f2b35d','#70d9a5','#ed8db2','#88a9f9','#e5c885','#f28e7e','#a7c9aa','#c497e9','#5bb6be'];
const signed=n=>(n>0?'+':n<0?'−':'')+num(Math.abs(n),1);
const interval=x=>num(x.low,1)+'–'+num(x.high,1);
function segmented(G,key,items,describe) {
  const detail=h('div.forecast-detail'),buttons=[];
  const active=()=>items.find(x=>x.id===G.form[key])||items[0];
  const choose=item=>{
    if(!item)return;
    G.form[key]=item.id;
    selector.value=item.id;
    for(const [b,x] of buttons)b.setAttribute('aria-pressed',String(x.id===item.id));
    fill(detail,describe(item));
  };
  const selector=h('select.forecast-selector',{'aria-label':key==='forecast.factor'?'Fator da previsão':'Domínio da previsão',onchange:e=>choose(items.find(x=>x.id===e.target.value))},items.map(x=>h('option',{value:x.id,selected:active()?.id===x.id},x.n+' · '+pct(x.weight,1))));
  const barItems=items.filter(x=>x.weight>0),bar=barItems.length?h('div.forecast-track',{'aria-label':'Distribuição dos fatores'},barItems.map(x=>{
    const b=h('button.forecast-segment',{type:'button',style:{background:x.color,flexGrow:x.weight,flexBasis:'0'},'aria-label':x.n+' · '+pct(x.weight,1),'aria-pressed':String(active()?.id===x.id),title:x.n,onclick:()=>choose(x)});buttons.push([b,x]);return b;
  })):h('p.muted','Sem variação de nota nos cenários comparados.');
  if(active())fill(detail,describe(active()));
  return h('div.forecast-breakdown',bar,h('label.f.forecast-select-label',key==='forecast.factor'?'Escolher ajuste':'Escolher domínio',selector),detail);
}
function renderForecast(G,options) {
  const f=trainingForecast(G.S,options());
  if(f.locked)return h('div.card',h('h4','Previsão de benchmark'),h('p.muted','Desbloqueie esta pesquisa para estimar as notas antes de iniciar.'),techLink(G,f.next.id));
  const margin=pct(f.level.margin);
  if(f.empty)return h('div.card',h('h4','Previsão de benchmark'),tag('±'+margin,'i'),h('p','Selecione os dados de pré-treino para calcular a previsão.'),f.next?techLink(G,f.next.id):null);
  const domainItems=Object.entries(f.domains).map(([id,x],i)=>({id,n:DOM[id]||id,color:DOMAIN_COLORS[i],weight:x&&BENCHMARK_GENERAL.includes(id)?1/BENCHMARK_GENERAL.length:0,...(x||{value:null})}));
  return h('div.card.forecast-card',
    h('h4','Previsão de benchmark',tag('Margem ±'+margin,'i')),
    h('div.forecast-score',h('strong',num(f.overall.value,1)),h('small',' /100 · intervalo '+interval(f.overall))),
    h('div.forecast-score-track',{'aria-label':'Nota geral estimada'},h('i',{style:{width:pct(f.overall.value/100,2)}}),h('span',{style:{left:pct(f.overall.low/100,2),width:pct((f.overall.high-f.overall.low)/100,2)}})),
    h('p.muted','Previsão de treino completo e estável. A média geral usa os mesmos oito domínios do benchmark de mercado. Não é uma avaliação já realizada.'),
    !f.feasible?h('div.card.bad','Configuração ainda não executável.',f.req.map(id=>techLink(G,id)),f.needMedia?h('p','Selecione dados da modalidade.'):null,!f.hours?h('p','GPU/VRAM insuficiente.'):null):null,
    helpHeading(G,'forecast','Influência estimada dos ajustes'),
    h('p.muted','Clique na barra ou escolha um ajuste. A porcentagem mostra a parcela da sensibilidade local: maior variação absoluta em pontos entre as alternativas exibidas, normalizada entre fatores. Não é contribuição causal da nota. Os efeitos podem interagir.'),
    segmented(G,'forecast.factor',f.factors,x=>[h('b',x.n+' · '+pct(x.weight,1)),h('p',x.detail),x.alternatives.length?h('div.forecast-alts',x.alternatives.map(a=>h('div.row.sp',h('span',a.label),h('b',num(a.value,1)+'/100 · '+signed(a.delta)+' pts')))):h('p.muted','Sem variação direta na nota estável nesta configuração.'),x.operational?h('p.muted','Se escolher '+x.operational.label+': '+(x.operational.hours===null?'sem capacidade disponível':calendarDuration(x.operational.hours)+' de calendário')+' · '+num(x.operational.mem,1)+' GB VRAM · '+num(x.operational.pflops,2)+' PFLOPS efetivos · '+(x.operational.risk===null?'risco indisponível':pct(x.operational.risk,1)+' de risco')+' · comunicação '+pct(x.operational.comm,1)+'.'):null]),
    h('h4','Notas por domínio'),
    segmented(G,'forecast.domain',domainItems,x=>[h('b',x.n+' · '+(x.value===null?'Não habilitada':num(x.value,1)+'/100')),x.value===null?h('p.muted','Sem nota nesta configuração. Escolha arquitetura, pesquisa, finalidade e dados compatíveis.'):h('p','Intervalo estimado: '+interval(x)),h('p.muted',x.weight?'Peso na média geral: '+pct(x.weight,1):'Fora da média geral; quando disponível, avaliada separadamente.')]),
    h('h4','Condições operacionais'),
    h('div.grid2',meter('Instabilidade durante o treino',f.risk===null?'Sem duração estimada':pct(f.risk,1),f.risk??NaN,null,true),
      h('div.stat',h('small','Duração e memória'),h('b',f.hours===null?'Indisponível':calendarDuration(f.hours)+' de calendário'),h('small',num(f.mem,1)+' GB VRAM · '+num(f.pflops,2)+' PFLOPS efetivos'))),
    h('p.muted','Contexto '+num(f.context)+' mil · '+f.precision.toUpperCase()+' · lote '+num(f.batch)+' · checkpoint a cada '+f.checkpoint+'% · '+({all:'próprios + nuvem',own:'só próprios',cloud:'só nuvem'}[f.where])+'. Contexto pode afetar a qualidade de forma moderada, memória de treino e custo de inferência. Lote, precisão, checkpoint e origem afetam execução ou risco, mas não a nota estável. Falhas e interrupções podem produzir resultados fora da margem.'),
    f.next?h('div.row',h('small','Melhorar precisão:'),techLink(G,f.next.id)):tag('Precisão máxima: ±5%','g'));
}
export function forecastCard(G,options){return liveReadout(()=>renderForecast(G,options));}
