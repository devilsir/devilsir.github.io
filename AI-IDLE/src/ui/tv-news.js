import {h,fill,btn,dateStr,num} from './dom.js';
import {REGIONS,ROTAS} from '../data/regions.js';
import {kindName} from '../sim/society.js';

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
   return {label,detail,rendered};
 });
 const scope=n.region?REGIONS[n.region]?.n:n.reg?(ROTAS[n.reg]?.n||'exposição a controles comerciais'):null;
 const label=kindName(n.kind)||'Notícia';
 const specific=n.human?'Crise humanitária e efeitos econômicos em destaque. ':'';
 const historic=n.kind==='fato'||n.kind==='lancamento'||n.kind==='anuncio';
 const headline=n.id==='nuvemgolfo'?'Conflito afeta infraestrutura civil no Golfo':n.t;
 const introduction=specific+(n.human&&n.id==='iran'?'A escalada de um conflito internacional provocou preocupação com a população civil e apelos da ONU pelo fim das hostilidades.':n.f||headline);
 const impact=(n.c&&n.c!==n.f?n.c+' ':'')+(effects.length?'Na simulação, no auge: '+effects.map(e=>e.label+' '+e.rendered+' ('+e.detail+')').join('; ')+'. ':'')+(n.dur&&effects.length?'Duração aproximada no jogo: '+n.dur+' dias. ':'')+(scope?'Exposição: '+scope+'. ':'')+(!effects.length&&!n.c?'Sem multiplicador econômico direto registrado para este boletim. ':'')+(historic?'As consequências econômicas são simuladas, não medições reais.':n.kind==='projecao'?'Projeção, não confirmação de que ocorrerá. Efeitos simulados.':'Cenário de jogo; não é notícia real.');
 return {label,headline,introduction,impact,effects};
}

function presenter(){
 return h('div.tv-screen',{'aria-hidden':'true'},
   h('div.tv-studio',h('div.tv-world','◎'),h('span.tv-live','● BOLETIM'),h('div.tv-anchor',
     h('div.tv-hair'),h('div.tv-face',h('i.tv-brow.left'),h('i.tv-brow.right'),h('i.tv-eye.left'),h('i.tv-eye.right'),h('i.tv-nose'),h('i.tv-mouth')),
     h('div.tv-neck'),h('div.tv-jacket',h('i.tv-lapel.left'),h('i.tv-lapel.right'),h('i.tv-shirt'),h('i.tv-tie')),
     h('div.tv-arm',h('i.tv-hand')),h('div.tv-desk',h('i.tv-paper'))),
     h('div.tv-station','AI / NEWS')));
}

export function createTVNews(G,openHistory){
 const title=h('h3'),label=h('span.tv-label'),speech=h('p.tv-dialogue',{'aria-live':'polite'}),pageText=h('span.tv-page');
 const source=h('a.tv-source',{target:'_blank',rel:'noopener'},'Fonte do acontecimento');
 const next=btn('Próximo',()=>advance(),{cls:'sm'}), prev=btn('Voltar',()=>showPage(0),{cls:'sm'});
 const panel=h('aside.tv-news',{hidden:true,'aria-label':'Telejornal do jogo'},
   h('header.tv-head',h('strong','Telejornal'),label,h('button.tv-x',{type:'button','aria-label':'Fechar telejornal',title:'Fechar',onclick:()=>dismiss()},'×')),
   presenter(),title,speech,source,
   h('footer.tv-footer',prev,pageText,next,btn('Histórico',()=>{dismiss();openHistory();},{cls:'sm'})));
 const pending=[];let active=null,story=null,page=0,remaining=0,cooldown=0;
 function showPage(p){
   if(!active)return;page=p;speech.textContent=p?story.impact:story.introduction;
   speech.scrollTop=0;pageText.textContent=(p+1)+'/2';prev.hidden=p===0;
   next.textContent=p?'Encerrar':'Próximo';remaining=Math.max(8,Math.min(45,4+speech.textContent.length/15));
 }
 function start(n){active=n;story=broadcastStory(n);label.textContent=story.label;title.textContent=story.headline;source.hidden=!/^https?:\/\//i.test(n.src||'');if(!source.hidden)source.setAttribute('href',n.src);showPage(0);panel.hidden=false;}
 function dismiss(){active=null;panel.hidden=true;cooldown=7;}
 function advance(){if(!active)return;if(!page)showPage(1);else dismiss();}
 function enqueue(n){
   if(!broadcastEligible(n)||active&&key(active)===key(n)||pending.some(p=>key(p)===key(n)))return false;
   pending.push(n);if(pending.length>6){const low=pending.findIndex(p=>p.kind==='clima'&&!p.human);pending.splice(low>=0?low:0,1);}
   return true;
 }
 function replay(n){if(!n?.t)return;const i=pending.findIndex(p=>key(p)===key(n));if(i>=0)pending.splice(i,1);start(n);}
 function update(dt,paused,blocked){
   panel.setAttribute('data-paused',paused||blocked?'true':'false');
   if(blocked){panel.hidden=true;return;}
   if(active){if(panel.hidden)panel.hidden=false;if(!paused&&!(panel.matches?.(':hover'))&&!panel.contains?.(document.activeElement)){remaining-=dt;if(remaining<=0)advance();}return;}
   if(paused)return;
   cooldown=Math.max(0,cooldown-dt);
   if(!cooldown&&pending.length)start(pending.shift());
 }
 return {panel,enqueue,replay,update,dismiss,get active(){return active},get queued(){return pending.length},get page(){return page}};
}
