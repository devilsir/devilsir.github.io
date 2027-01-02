import {h,fill,btn,dateStr,num} from './dom.js';
import {REGIONS,ROTAS} from '../data/regions.js';
import {presenter} from './tv-studio.js';
import {TIMELINE,PROCEDURAL} from '../data/timeline.js';
import {editorial} from './news-context.js';
import {kindName,GROUP_INFO} from '../sim/society.js';

const FX={
 energia:['Custo da energia','contas de eletricidade'],chips:['Índice de chips','preços, estoque e prazos de compra de GPUs e aluguel na nuvem'],
 memoria:['Custo da memória','RAM, SSD e servidores'],frete:['Índice de frete','custos e prazos de entrega'],
 demanda:['Demanda','procura pelos produtos'],juros:['Juros','custo de crédito'],agua:['Custo da água','abastecimento e refrigeração'],
 obra:['Índice de obras','custos e prazos de construção'],rede:['Conectividade','acesso à rede e alcance de produtos'],risco:['Risco elétrico','probabilidade de interrupção'],
 trafo:['Índice de transformadores','custo e prazo dos equipamentos de energia'],talento:['Índice de salários','custos de especialistas'],
 regul:['Exigência regulatória','conformidade e contratos'],apiPrice:['Preço de APIs','custo de chamadas e referência de mercado'],
 tempUp:['Temperatura','temperatura externa'],oni:['Pacífico (ONI)','condições climáticas regionais'],sol:['Geração solar','produção solar'],ar:['Refrigeração a ar','eficiência de refrigeração']
};
const key=n=>[n.id||n.t,n.h].join('|');
export const broadcastEligible=n=>!!n?.t&&(n.kind!=='clima'||n.human||n.fx&&Object.entries(n.fx).some(([k,v])=>k==='tempUp'?Math.abs(v)>=6:k!=='oni'&&Math.abs(v-1)>=.3));
export function broadcastStory(n){
 const entries=Object.entries(n.fx||{}).filter(([,v])=>Number.isFinite(v));
 const effects=entries.map(([k,v])=>{
   const [label,detail]=FX[k]||[k,k], int=Number.isFinite(n.int)?n.int:1;
   const additive=k==='tempUp'||k==='oni', delta=additive?v*int:(v-1)*int*100;
   const rendered=(delta>0?'+':'')+num(delta,Math.abs(delta-Math.round(delta))>.01?1:0)+(additive?' °C':'%');
   return {key:k,label,detail,rendered,delta,unit:additive?'°C':'%'};
 });
 const scope=n.region?REGIONS[n.region]?.n:n.reg?(ROTAS[n.reg]?.n||'exposição a controles comerciais'):null;
 const ed=editorial(n),kind=ed?.kind||n.kind;
 const label=kind==='ficcao'?'Cenário':kindName(kind)||'Notícia';
 const specific=n.human?'Crise humanitária e efeitos econômicos em destaque. ':'';
 const headline=ed?.headline||(n.id==='nuvemgolfo'?'Conflito afeta infraestrutura civil no Golfo':n.t.replace(/^Cenário:\s*/i,''));
 const introduction=ed?.lead||specific+(n.human&&n.id==='iran'?'A escalada de um conflito internacional provocou preocupação com a população civil e apelos da ONU pelo fim das hostilidades.':n.f||headline);
 const origin=TIMELINE.find(e=>e.id===n.id)||PROCEDURAL.find(e=>String(n.id).split('#')[0]===e.id);
 const social=Object.entries(n.social||Object.fromEntries(Object.entries(origin?.soc||{}).map(([k,v])=>[k,v*(n.region?1:.6)]))).map(([k,v])=>GROUP_INFO[k]?.n+' '+(v>0?'+':'')+num(v,1)+' pts de pressão temporária');
 const impact=(!ed?.visual&&n.c&&n.c!==n.f?n.c.replace(/^Na simulação, /i,'').replace(/\s*O jogo não afirma como a situação terminou\.?/i,'')+' ':'')+(effects.length?'Impacto no jogo, no auge: '+effects.map(e=>e.label+' '+e.rendered+' ('+e.detail+')').join('; ')+'. ':'')+(n.dur&&effects.length?'Duração aproximada no calendário: '+n.dur+' dias. ':'')+(scope?'Exposição: '+scope+'. ':'')+(social.length?' Opinião: '+social.join('; ')+'. ':'')+(!effects.length&&!social.length&&(!n.c||ed)?'Sem alteração direta de índices neste boletim. ':'')+(origin?.trend?' Tendência temporária: '+({pesquisa:'pesquisa',agentes:'agentes',midia:'mídia',voz:'voz',multimodal:'multimodal'}[origin.trend]||origin.trend)+'. ':'')+(origin?.apiDown?' Interrupção temporária do provedor. ':'')+(n.ethics?'Opiniões e decisões em Mundo → Rede social e ética.':'');
 const pages=[{kind:'headline',text:introduction},...(ed?[{kind:'context',text:ed.context}]:[]),{kind:'impact',text:impact}];
 return {label,headline,introduction,impact,effects,pages,topic:ed?.topic,visual:ed?.visual,source:ed?.source||n.src,sourceName:ed?.sourceName||'Fonte do acontecimento',kind};
}

export function createTVNews(G,openHistory){
 const studio=presenter();
 const title=h('h3'),label=h('span.tv-label'),speech=h('p.tv-dialogue',{'aria-live':'polite'}),pageText=h('span.tv-page');
 const source=h('a.tv-source',{target:'_blank',rel:'noopener'},'Fonte do acontecimento');
 const progress=h('div.tv-progress',{'aria-hidden':'true'},h('i'));
 const next=btn('Próximo',()=>advance(),{cls:'sm'}), prev=btn('Voltar',()=>showPage(Math.max(0,page-1)),{cls:'sm'}), hold=btn('Pausar',()=>{manual=!manual;syncHold();},{cls:'sm tv-hold'});
 const panel=h('aside.tv-news',{hidden:true,'aria-label':'Telejornal do jogo'},
   h('header.tv-head',h('strong','Telejornal'),label,h('button.tv-x',{type:'button','aria-label':'Fechar telejornal',title:'Fechar',onclick:()=>dismiss()},'×')),
   studio.node,progress,title,speech,source,
   h('footer.tv-footer',prev,pageText,hold,next,btn('Histórico',()=>{dismiss();openHistory();},{cls:'sm'})));
 const pending=[];let active=null,story=null,page=0,remaining=0,total=0,cooldown=0,manual=false;
 function syncHold(){hold.textContent=manual?'Continuar':'Pausar';hold.setAttribute('aria-pressed',String(manual));hold.setAttribute('aria-label',manual?'Continuar telejornal':'Pausar telejornal');panel.setAttribute('data-reading',String(manual));}
 function showPage(p){
   if(!active)return;page=p;speech.textContent=story.pages[p].text;
   speech.scrollTop=0;pageText.textContent=(p+1)+'/'+story.pages.length;prev.hidden=p===0;
   next.textContent=p===story.pages.length-1?'Encerrar':'Próximo';remaining=total=Math.max(9,Math.min(60,4+speech.textContent.length/14));progress.firstChild?.style?.setProperty?.('width','0%');
   studio.story(active,story,p,speech.textContent,remaining,story.pages[p].kind);panel.setAttribute('data-page',p);
 }
 function start(n){active=n;manual=false;syncHold();story=broadcastStory(n);label.textContent=story.label;title.textContent=story.headline;source.hidden=!/^https?:\/\//i.test(story.source||'');if(!source.hidden)source.setAttribute('href',story.source);source.textContent=story.sourceName+(n.date&&!n.human?' · '+dateStr(Date.parse(n.date)):'');showPage(0);panel.hidden=false;}
 function dismiss(){active=null;panel.hidden=true;cooldown=7;}
 function advance(){if(!active)return;if(page+1<story.pages.length)showPage(page+1);else dismiss();}
 function enqueue(n){
   if(!broadcastEligible(n)||active&&key(active)===key(n)||pending.some(p=>key(p)===key(n)))return false;
   pending.push(n);if(pending.length>6){const low=pending.findIndex(p=>p.kind==='clima'&&!p.human);pending.splice(low>=0?low:0,1);}
   return true;
 }
 function replay(n){if(!n?.t)return;const i=pending.findIndex(p=>key(p)===key(n));if(i>=0)pending.splice(i,1);start(n);}
 function update(dt,paused,blocked){
   panel.setAttribute('data-paused',paused||blocked||manual?'true':'false');
   if(blocked){panel.hidden=true;return;}
   if(active){const held=!!(panel.matches?.(':hover')||panel.contains?.(document.activeElement));studio.update(dt,paused||held||manual,G.opts?.reduce||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);if(panel.hidden)panel.hidden=false;if(!paused&&!held&&!manual){remaining-=dt;progress.firstChild?.style?.setProperty?.('width',Math.max(0,Math.min(100,100*(1-remaining/total)))+'%');if(remaining<=0)advance();}return;}
   if(paused)return;
   cooldown=Math.max(0,cooldown-dt);
   if(!cooldown&&pending.length)start(pending.shift());
 }
 return {panel,enqueue,replay,update,dismiss,get active(){return active},get queued(){return pending.length},get page(){return page}};
}
