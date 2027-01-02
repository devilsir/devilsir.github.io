import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {NEWS_EXPANSION} from '../src/data/news-expansion.js';
import {TIMELINE} from '../src/data/timeline.js';
import {newGame} from '../src/sim/state0.js';
import {dailyEvents} from '../src/sim/society.js';
import {operationHourAt} from '../src/sim/calendar.js';
import {idx,trendOn} from '../src/sim/core.js';
import {parse,serialize} from '../src/sim/save.js';
class El{
 constructor(tag,text=''){this.tagName=tag.toUpperCase();this.tag=tag;this.txt=text;this.children=[];this.attrs={};this.dataset={};this.events={};this.hidden=false;this.style={};this.className='';}
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='class')this.className=String(v);}
 cloneNode(deep){const e=new El(this.tag,this.txt);e.attrs={...this.attrs};e.className=this.className;if(deep)e.children=this.children.map(c=>c.cloneNode(true));return e;}
 appendChild(c){this.children.push(c);return c;}
 addEventListener(k,f){this.events[k]=f;}
 replaceChildren(...c){this.children=c;this.txt='';}
 get textContent(){return this.txt+this.children.map(x=>x.textContent).join('');}
 set textContent(t){this.txt=String(t);this.children=[];}
 contains(x){return this===x||this.children.some(c=>c.contains(x));}
 matches(s){return s.startsWith('.')?this.className.split(' ').includes(s.slice(1)):this.tagName===s.toUpperCase();}
 querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
 click(){this.events.click?.();}
}
globalThis.Node=El;globalThis.document={createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null,activeElement:null};
const {createTVNews,broadcastStory}=await import('../src/ui/tv-news.js');
const {noticias}=await import('../src/ui/panelsC.js');
const {VISUALS}=await import('../src/ui/tv-illustrations.js');
const src=new Set(),visuals=new Set(),ids=new Set(TIMELINE.map(n=>n.id));assert.equal(ids.size,TIMELINE.length);assert.equal(NEWS_EXPANSION.length,24);
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function xml(x){if(x.tag==='#text')return esc(x.txt);return '<'+x.tag+Object.entries(x.attrs).map(([k,v])=>' '+k+'="'+esc(v)+'"').join('')+(x.tag==='svg'?' xmlns="http://www.w3.org/2000/svg"':'')+'>'+esc(x.txt)+x.children.map(xml).join('')+'</'+x.tag+'>';}
const out=process.env.TV_MORE_PREVIEW;if(out)mkdirSync(out,{recursive:true});
for(const e of NEWS_EXPANSION){
 assert.ok(e.date>='2022-11-30'&&e.date<'2027');assert.ok(!['ficcao','projecao','rumor'].includes(e.kind));assert.ok(e.fx||e.soc||e.trend||e.ethics);
 assert.equal(TIMELINE.filter(n=>n.id===e.id).length,1);assert.match(e.src,/^https:\/\//);assert.ok(e.sourceName);src.add(e.src);
 const date=Date.parse(e.date),S=newGame({mode:'historico',startDate:'2022-11-30',seed:19,cash:1e8});
 S.fired=Object.fromEntries(TIMELINE.filter(n=>n.id!==e.id).map(n=>[n.id,0]));S.hour=operationHourAt(S,date)-1;dailyEvents(S);assert.ok(!S.news.some(n=>n.id===e.id));
 const before=e.soc?Object.fromEntries(Object.keys(e.soc).map(k=>[k,S.society[e.region||'br'].groups[k].tmp])):{};
 S.hour++;dailyEvents(S);const n=S.news.find(n=>n.id===e.id);assert.ok(n,e.id+' fired on date');assert.equal(n.date,e.date);
 dailyEvents(S);assert.equal(S.news.filter(n=>n.id===e.id).length,1);const story=broadcastStory(n);assert.equal(story.visual,e.visual);assert.equal(story.pages.length,3);assert.equal(story.source,e.src);
 for(const [k,v] of Object.entries(e.soc||{}))assert.ok(Math.abs(S.society[e.region||'br'].groups[k].tmp-before[k]-v*(e.region?1:.6))<1e-6,e.id+' actual opinion');
 S.hour+=e.ramp*96;for(const [k,v] of Object.entries(e.fx||{})){const actual=idx(S,k,e.region||'br');assert.ok((actual-1)*(v-1)>0,e.id+' '+k+' actual modifier');assert.ok(story.effects.some(x=>x.key===k&&Math.abs(x.delta-(v-1)*100)<1e-8));}
 if(e.trend)assert.ok(trendOn(S,e.trend)>0);
 const saved=parse(serialize(S));assert.deepEqual(broadcastStory(saved.news.find(n=>n.id===e.id)),story);
 let replayed=null;const G={S,opts:{reduce:false},replayNews:n=>replayed=n};const tv=createTVNews(G,()=>{});tv.replay(n);
 const button=t=>tv.panel.querySelectorAll('button').find(b=>b.textContent===t);
 assert.equal(tv.page,0);assert.equal(tv.panel.querySelector('.tv-source').attrs.href,e.src);button('Próximo').click();assert.equal(tv.page,1);
 const art=tv.panel.querySelector('.tv-context-art'),board=tv.panel.querySelector('.tv-impact-board');
 tv.update(2,false,false);assert.equal(art.attrs.opacity,'1');assert.equal(board.attrs.opacity,'0');const one=xml(art);tv.update(.35,false,false);assert.notEqual(xml(art),one);
 const frozen=xml(art);tv.update(10,true,false);assert.equal(xml(art),frozen);G.opts.reduce=true;tv.update(.1,false,false);const calm=xml(art);tv.update(.2,false,false);assert.equal(xml(art),calm);
 button('Próximo').click();assert.equal(tv.page,2);G.opts.reduce=false;tv.update(2,false,false);assert.equal(art.attrs.opacity,'0');assert.equal(board.attrs.opacity,'1');
 button('Voltar').click();assert.equal(tv.page,1);button('Voltar').click();assert.equal(tv.page,0);
 if(!visuals.has(e.visual)){visuals.add(e.visual);if(out){button('Próximo').click();for(let i=0;i<12;i++){tv.update(.24,false,false);writeFileSync(out+'/'+e.visual+'-'+String(i).padStart(2,'0')+'.svg',xml(tv.panel.querySelector('.tv-studio-svg')));}}}
 const hist=noticias.render(G,'Manchetes');assert.match(hist.textContent,new RegExp(e.sourceName.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')));hist.querySelectorAll('button').find(b=>b.textContent==='Rever telejornal').click();assert.equal(replayed,n);
}
assert.equal(src.size,24);assert.equal(visuals.size,Object.keys(VISUALS).length);
const late=newGame({mode:'historico',startDate:'2022-11-30',seed:19});late.hour=operationHourAt(late,Date.parse('2026-01-01'));late.fired=Object.fromEntries(TIMELINE.filter(e=>e.id!=='news_unesco23').map(e=>[e.id,1]));dailyEvents(late);assert.ok(!late.news.some(n=>n.id==='news_unesco23'));assert.ok('news_unesco23' in late.fired);
console.log('24 unique primary-source news, exact slower-calendar trigger and once-only, actual market/opinion/trend, old saves, 11 new animated scenes, pause/reduced motion, three-page navigation and replay passed.');
