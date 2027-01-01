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
  const detail=h('div.forecast-detail');
  const active=()=>items.find(x=>x.id===G.form[key])||items[0];
  const buttons=[];
  const select=item=>{
    G.form[key]=item.id;
    for(const [b,x] of buttons)b.setAttribute('aria-pressed',String(x.id===item.id));
    fill(detail,describe(item));
  };
  const make=(x,bar)=>{
    const b=h('button'+(bar?'.forecast-segment':'.forecast-choice'),{
      type:'button',style:bar?{background:x.color,flexGrow:x.weight,flexBasis:'0'}:{outlineColor:x.color},
      'aria-label':x.n+(bar?' · '+pct(x.weight,1):''),'aria-pressed':String(active()?.id===x.id),
      title:x.n,onclick:()=>select(x)
    },bar?null:[h('i',{style:{background:x.color}}),x.n+' · '+pct(x.weight,1)]);
    buttons.push([b,x]);return b;
  };
  const barItems=items.filter(x=>x.weight>0);
  const bar=barItems.length?h('div.forecast-track',{'aria-label':'Distribuição dos fatores'},barItems.map(x=>make(x,true))):h('p.muted','Sem diferença em relação às referências escolhidas.');
  if(active())fill(detail,describe(active()));
  return h('div.forecast-breakdown',bar,h('div.forecast-legend',items.map(x=>make(x,false))),detail);
}
function renderForecast(G,options) {
  const f=trainingForecast(G.S,options());
  if(f.locked)return h('div.card',h('h4','Previsão de benchmark'),h('p.muted','Desbloqueie esta pesquisa para estimar as notas antes de iniciar.'),techLink(G,f.next.id));
  const margin=pct(f.level.margin);
  if(f.empty)return h('div.card',h('h4','Previsão de benchmark'),tag('±'+margin,'i'),h('p','Selecione os dados de pré-treino para calcular a previsão.'),f.next?techLink(G,f.next.id):null);
  const domainItems=Object.entries(f.domains).filter(([,v])=>v).map(([id,x],i)=>({id,n:DOM[id]||id,color:DOMAIN_COLORS[i],weight:BENCHMARK_GENERAL.includes(id)?1/BENCHMARK_GENERAL.length:0,...x}));
  return h('div.card.forecast-card',
    h('h4','Previsão de benchmark',tag('Margem ±'+margin,'i')),
    h('div.forecast-score',h('strong',num(f.overall.value,1)),h('small',' /100 · intervalo '+interval(f.overall))),
    h('div.forecast-score-track',{'aria-label':'Nota geral estimada'},h('i',{style:{width:pct(f.overall.value/100,2)}}),h('span',{style:{left:pct(f.overall.low/100,2),width:pct((f.overall.high-f.overall.low)/100,2)}})),
    h('p.muted','Previsão de treino completo e estável. A média geral usa os mesmos oito domínios do benchmark de mercado. Não é uma avaliação já realizada.'),
    !f.feasible?h('div.card.bad','Configuração ainda não executável.',f.req.map(id=>techLink(G,id)),f.needMedia?h('p','Selecione dados da modalidade.'):null,!f.hours?h('p','GPU/VRAM insuficiente.'):null):null,
    h('h4','Influência estimada dos ajustes'),
    h('p.muted','Clique em uma cor. A porcentagem é a parcela da sensibilidade total: diferença absoluta em pontos ao substituir um fator por sua referência, mantendo o restante. Interações não são aditivas.'),
    segmented(G,'forecast.factor',f.factors,x=>[h('b',x.n+' · '+pct(x.weight,1)),h('p',x.detail),h('p','Influência: '+signed(x.delta)+' pontos em relação a '+x.ref+'.'),h('small.muted','Referência estimada: '+num(x.reference,1)+'/100 (comparação de sensibilidade, não outro benchmark).')]),
    h('h4','Notas por domínio'),
    segmented(G,'forecast.domain',domainItems,x=>[h('b',x.n+' · '+num(x.value,1)+'/100'),h('p','Intervalo estimado: '+interval(x)),h('p.muted',x.weight?'Peso na média geral: '+pct(x.weight,1):'Modalidade avaliada separadamente da média geral.')]),
    h('h4','Condições operacionais'),
    h('div.grid2',meter('Instabilidade durante o treino',f.risk===null?'Sem duração estimada':pct(f.risk,1),f.risk??NaN,null,true),
      h('div.stat',h('small','Duração e memória'),h('b',f.hours===null?'Indisponível':num(f.hours/24,2)+' dias'),h('small',num(f.mem,1)+' GB VRAM'))),
    h('p.muted','Contexto '+num(f.context)+' mil · '+f.precision.toUpperCase()+' · lote '+num(f.batch)+' · checkpoint a cada '+f.checkpoint+'% · '+({all:'próprios + nuvem',own:'só próprios',cloud:'só nuvem'}[f.where])+'. Esses ajustes afetam execução, risco ou uso futuro; não ganham peso artificial na nota de um treino estável. Falhas e interrupções podem produzir resultados fora da margem.'),
    f.next?h('div.row',h('small','Melhorar precisão:'),techLink(G,f.next.id)):tag('Precisão máxima: ±5%','g'));
}
export function forecastCard(G,options){return liveReadout(()=>renderForecast(G,options));}
