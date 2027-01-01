import assert from 'node:assert/strict';
import {newGame} from '../src/sim/state0.js';
import {TIMELINE,PROCEDURAL} from '../src/data/timeline.js';
import {CIVIC_EVENTS,CIVIC_PROCEDURAL} from '../src/data/civic-events.js';
import {dailyEvents} from '../src/sim/society.js';
import {CIVIC_TOPICS,CIVIC_POLICIES,civicState,civicPolicy,civicRespond,civicDemand,civicCyberRisk,civicExposure,civicQuote,dailyCivic,civicProductRisk,civicIncident} from '../src/sim/civic.js';
import {serialize,parse} from '../src/sim/save.js';
import {createProduct,onTaskDone,dailyProducts} from '../src/sim/market.js';
const hist=CIVIC_EVENTS.filter(e=>e.kind==='fato'),future=CIVIC_EVENTS.filter(e=>e.kind==='ficcao');
assert.equal(hist.length,14);assert.equal(future.length,4);
assert.ok(hist.every(e=>e.src&&e.date<='2026-12-31'));assert.ok(future.every(e=>!e.src&&e.date>'2026-12-31'));
assert.ok(CIVIC_PROCEDURAL.every(e=>PROCEDURAL.includes(e)&&CIVIC_TOPICS[e.ethics]));
const S=newGame({mode:'sandbox',startDate:'2024-12-18',cash:1e8,allTech:true,seed:42});
S.mode='historico';
S.fired=Object.fromEntries(TIMELINE.filter(e=>e.id!=='edpbAI').map(e=>[e.id,1]));
dailyEvents(S);
const D=civicState(S),c=D.cases[0];
assert.equal(c.topic,'privacidade');assert.equal(c.status,'pendente');assert.ok(c.src);
assert.equal(S.news.find(n=>n.id==='edpbAI').ethics,'privacidade');
assert.equal(new Set(c.voices.map(v=>v[2])).size,3);
const P={kind:'pesquisa'},other={kind:'traducao'};
assert.ok(civicDemand(S,P)<1);assert.equal(civicDemand(S,other),1);
const p0=civicDemand(S,P),risk=civicProductRisk(S,P),before=S.cash,quote=civicQuote(S,c);
assert.ok(civicRespond(S,c.id,'investir').ok);assert.equal(S.cash,before-quote);assert.ok(civicDemand(S,P)>p0);assert.ok(civicProductRisk(S,P)<risk);assert.equal(civicCyberRisk(S),.8);
assert.ok(!civicRespond(S,c.id,'investir').ok);
let r=parse(serialize(S));assert.deepEqual(r.civic,S.civic);assert.equal(civicDemand(r,P),civicDemand(S,P));
const old=JSON.parse(serialize(S));delete old.S.civic;assert.equal(parse(JSON.stringify(old)).civic.cases.length,0);
const cash=S.cash;dailyCivic(S);assert.equal(cash,S.cash);
S.models.push({id:'mtoy',published:true,risk:.8,pii:.65,s:{},ver:'V1',n:'Teste',sp:{},stage:[],vers:[]});
assert.ok(civicExposure(S)>.45);
dailyCivic(S);const fine=-S.today.multas;assert.ok(fine>0);const ck=S.cash;dailyCivic(S);assert.equal(S.cash,ck);
S.hour+=91*24;dailyCivic(S);assert.equal(civicDemand(S,P),1);assert.equal(civicCyberRisk(S),1);
assert.ok(civicPolicy(S,'privacy',true).ok);assert.ok(civicProductRisk(S,P)<1);const cash2=S.cash;dailyCivic(S);assert.ok(S.cash<cash2);
assert.ok(civicPolicy(S,'privacy',false).ok);
const f=newGame({mode:'sandbox',startDate:'2030-05-22',cash:1e8,allTech:true,seed:42});
f.mode='historico';f.fired=Object.fromEntries(TIMELINE.filter(e=>e.id!=='futureScience30').map(e=>[e.id,1]));
dailyEvents(f);const science=f.civic.cases.find(x=>x.topic==='ciencia');assert.equal(science.kind,'ficcao');
assert.ok(civicRespond(f,science.id,'investir').ok);assert.ok(civicDemand(f,{kind:'pesquisa'})>1);assert.equal(civicDemand(f,{kind:'traducao'}),1);
const p=createProduct(f,'pesquisa','mkt:scenario_gpt_2030','Pesquisa').product;assert.ok(p);onTaskDone({S:f,t:{kind:'product',ref:p.id,bugs:0}});p.served=1;p.lat=1;
const control=parse(serialize(f));control.civic={policies:{},cases:[],lastFine:-10000};
dailyProducts(f);dailyProducts(control);assert.ok(f.products[0].users.free>control.products[0].users.free);
const incidentCount=f.civic.cases.length;civicIncident(f,'privacidade','Incidente da empresa','Caso simulado.');civicIncident(f,'privacidade','Incidente repetido','Caso simulado.');assert.equal(f.civic.cases.length,incidentCount+1);assert.equal(f.news[0].ethics,'privacidade');
const expired=newGame({mode:'sandbox',startDate:'2030-06-20',cash:1e8});expired.mode='historico';expired.fired=Object.fromEntries(TIMELINE.filter(e=>e.id!=='edpbAI').map(e=>[e.id,1]));dailyEvents(expired);assert.ok(!expired.civic?.cases.length);
class El{
 constructor(t,text=''){this.tagName=t.toUpperCase();this.txt=text;this.children=[];this.attrs={};this.dataset={};this.style={};this.className='';this.events={};this.value='';}
 setAttribute(k,v){this.attrs[k]=String(v);}appendChild(c){this.children.push(c);return c;}replaceChildren(){this.children=[];}addEventListener(k,v){this.events[k]=v;}
 get textContent(){return this.txt+this.children.map(c=>c.textContent).join('');}
 set textContent(v){this.txt=v;this.children=[];}
 matches(s){return s.startsWith('.')?this.className.split(' ').includes(s.slice(1)):s===this.tagName;}
 querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}
 click(){this.events.click?.({target:this});}
}
globalThis.Node=El;globalThis.document={createElement:t=>new El(t),createTextNode:t=>new El('#text',t),createElementNS:(_,t)=>new El(t),getElementById:()=>null};
const {sociedade}=await import('../src/ui/panelsC.js');
const {broadcastStory}=await import('../src/ui/tv-news.js');
const G={S:f,form:{},go(){},rerender(){}};const panel=sociedade.render(G,'Debates');
assert.ok(panel.textContent.includes('Rede social'));assert.ok(panel.textContent.includes('Políticas permanentes'));assert.ok(panel.textContent.includes('Fonte do acontecimento')===false);
assert.equal(panel.querySelectorAll('.civic-post').length,6);
const button=panel.querySelectorAll('BUTTON').find(b=>b.textContent==='Dialogar e publicar posição');assert.ok(button);button.click();assert.equal(f.civic.cases[0].status,'respondido');
const story=broadcastStory(f.news.find(n=>n.id==='futureScience30'));assert.equal(story.label,'Cenário');assert.ok(!story.impact.includes('não é notícia real'));assert.ok(story.impact.includes('Rede social e ética'));
console.log('Civic: sourced timeline, future scenarios, plural simulated voices, actual demand, security, sanctions, cost, expiry, old saves, debate UI and TV: passed');
