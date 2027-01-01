import assert from 'node:assert/strict';
import {newGame} from '../src/sim/state0.js';
import {TIMELINE} from '../src/data/timeline.js';
import {dailyEvents,scenario} from '../src/sim/society.js';
import {on} from '../src/sim/core.js';
import {parse,serialize} from '../src/sim/save.js';
class El{
 constructor(tag,text=''){this.tagName=tag.toUpperCase();this.txt=text;this.children=[];this.attrs={};this.dataset={};this.events={};this.hidden=false;this.style={};this.className='';}
 setAttribute(k,v){this.attrs[k]=String(v);}
 appendChild(c){this.children.push(c);return c;}
 addEventListener(k,f){this.events[k]=f;}
 replaceChildren(){this.children=[];this.txt='';}
 get textContent(){return this.txt+this.children.map(x=>x.textContent).join('');}
 set textContent(t){this.txt=String(t);this.children=[];}
 contains(x){return this===x||this.children.some(c=>c.contains(x));}
 matches(s){return s.startsWith('.')?this.className.split(' ').includes(s.slice(1)):this.tagName===s.toUpperCase();}
 querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
 click(){this.events.click?.();}
}
globalThis.Node=El;
globalThis.document={createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null,activeElement:null};
const {createTVNews,broadcastStory,broadcastEligible}=await import('../src/ui/tv-news.js');
const {noticias}=await import('../src/ui/panelsC.js');
const {createNotifications}=await import('../src/ui/notifications.js');
const S=newGame({mode:'sandbox',startDate:'2028-04-11',seed:24,cash:1e8,allTech:true});
S.mode='historico';
const event=TIMELINE.find(e=>e.id==='futureTrade');
S.fired=Object.fromEntries(TIMELINE.filter(e=>e.id!==event.id).map(e=>[e.id,1]));
let history=0,replayed=null;
const G={S,opts:{reduce:false},replayNews:n=>replayed=n};
const tv=createTVNews(G,()=>history++);
on('news',n=>tv.enqueue(n));
dailyEvents(S);
const news=S.news.find(n=>n.id===event.id);
assert.ok(news&&broadcastEligible(news));
const story=broadcastStory(news);
assert.equal(story.label,'Simulação');assert.match(story.impact,/\+35%/);assert.match(story.impact,/\+18%/);assert.match(story.impact,/prazo/);
assert.equal(tv.enqueue(news),false);
tv.update(1,true,false);assert.ok(tv.panel.hidden);
tv.update(1,false,true);assert.ok(tv.panel.hidden);
tv.update(1,false,false);assert.equal(tv.active,news);assert.equal(tv.panel.hidden,false);
assert.equal(tv.panel.querySelector('.tv-mouth').tagName,'I');
assert.equal(tv.panel.querySelector('.tv-arm').tagName,'DIV');
tv.update(100,true,false);assert.equal(tv.page,0);assert.equal(tv.panel.attrs['data-paused'],'true');
tv.update(100,false,true);assert.ok(tv.panel.hidden);assert.equal(tv.page,0);
tv.update(1,false,false);assert.ok(!tv.panel.hidden);
const button=(text,scope=tv.panel)=>scope.querySelectorAll('button').find(x=>x.textContent===text);
button('Próximo').click();assert.equal(tv.page,1);assert.match(tv.panel.querySelector('.tv-dialogue').textContent,/\+35%/);
button('Voltar').click();assert.equal(tv.page,0);
tv.update(100,false,false);assert.equal(tv.page,1);
for(let i=0;i<100;i++)tv.enqueue({...news,id:'q'+i});
assert.equal(tv.queued,6);
tv.panel.querySelector('.tv-x').click();assert.ok(tv.panel.hidden);
tv.update(6,false,false);assert.equal(tv.active,null);
tv.update(1,false,false);assert.ok(tv.active);
button('Histórico').click();assert.equal(history,1);
const restored=parse(serialize(S));assert.deepEqual(broadcastStory(restored.news.find(n=>n.id===event.id)),story);
tv.replay(news);assert.equal(tv.active,news);
const hist=noticias.render(G,'Manchetes');button('Rever telejornal',hist).click();assert.equal(replayed,news);
const ui=createNotifications(G,()=>{},()=>{});ui.open();
replayed=null;button('Rever telejornal',ui.drawer).click();assert.equal(replayed,news);
const old={h:3,id:'old',kind:'fato',t:'Notícia histórica',f:'Uma fonte histórica.'};assert.ok(broadcastStory(old).impact.includes('não medições reais'));tv.replay(old);
const proj={...old,kind:'projecao',src:'https://example.org'};tv.replay(proj);assert.equal(tv.panel.querySelector('.tv-source').hidden,false);assert.match(broadcastStory(proj).impact,/não confirmação/);
const disaster={...old,kind:'clima',fx:{tempUp:7},int:.7};assert.ok(broadcastStory(disaster).impact.includes('+4,9 °C'));assert.ok(!broadcastEligible({...old,kind:'clima',fx:{energia:1.01}}));
S.mode='sandbox';scenario(S,'energia');assert.ok(S.news[0].cf);assert.match(broadcastStory(S.news[0]).impact,/\+80%/);
console.log('TV news actual timeline and sandbox triggers, effects, queue, pause, navigation, notifications, replay and saves: passed');
