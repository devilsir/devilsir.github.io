import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
class El{
 constructor(tag,txt=''){this.tag=tag;this.tagName=tag.toUpperCase();this.txt=txt;this.children=[];this.attrs={};this.dataset={};this.events={};this.hidden=false;this.className='';this.style={setProperty(k,v){this[k]=v;}};}
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='class')this.className=String(v);}
 cloneNode(deep){const e=new El(this.tag,this.txt);e.attrs={...this.attrs};e.className=this.className;if(deep)e.children=this.children.map(c=>c.cloneNode(true));return e;}
 appendChild(c){this.children.push(c);return c;}
 replaceChildren(...c){this.children=c;this.txt='';}
 addEventListener(k,f){this.events[k]=f;}
 get textContent(){return this.txt+this.children.map(c=>c.textContent).join('');}
 set textContent(v){this.txt=String(v);this.children=[];}
 contains(e){return this===e||this.children.some(c=>c.contains(e));}
 matches(s){return s.startsWith('.')?this.className.split(' ').includes(s.slice(1)):this.tagName===s.toUpperCase();}
 querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
 get firstChild(){return this.children[0];}
 click(){this.events.click?.();}
}
globalThis.Node=El;globalThis.document={createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null,activeElement:null};
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const xml=x=>x.tag==='#text'?esc(x.txt):'<'+x.tag+Object.entries(x.attrs).map(([k,v])=>' '+k+'="'+esc(v)+'"').join('')+(x.tag==='svg'?' xmlns="http://www.w3.org/2000/svg"':'')+'>'+esc(x.txt)+x.children.map(xml).join('')+'</'+x.tag+'>';
const {SCENES,sceneFor}=await import('../src/ui/tv-scenes.js'),{presenter,visualTopic}=await import('../src/ui/tv-studio.js'),{broadcastStory,createTVNews}=await import('../src/ui/tv-news.js'),{NEWS_CONTEXT}=await import('../src/ui/news-context.js'),{TIMELINE,PROCEDURAL}=await import('../src/data/timeline.js');
const out=process.env.TV_FINAL_PREVIEW;if(out)mkdirSync(out,{recursive:true});
const capture=(name,x)=>{if(out)writeFileSync(out+'/'+name+'.svg',xml(x));};
const check=x=>{const str=xml(x);assert.ok(!/NaN|Infinity|undefined/.test(str),'finite animation');return str;};
let totalNodes=0;
for(const name of Object.keys(SCENES)){
 const s=sceneFor(name),before=s.nodes.map(xml).join(''),phases=new Set();
 for(const t of [.1,.7,1.5,2.6,3.8,6.1,9.1]){phases.add(s.animate(t));s.nodes.forEach(check);}
 assert.notEqual(s.nodes.map(xml).join(''),before,name+' moves');assert.ok(phases.size>=2,name+' editorial transitions');
 const count=s.nodes[0].querySelectorAll('path').length+s.nodes[0].querySelectorAll('rect').length+s.nodes[0].querySelectorAll('circle').length;assert.ok(count<=180,name+' animation complexity');totalNodes+=count;
}
const studio=presenter(),root=studio.node,art=()=>root.querySelector('.tv-context-art'),mouth=()=>root.querySelector('.tv-mouth'),head=()=>root.querySelector('.tv-head-art'),anchor=()=>root.querySelector('.tv-anchor-shot');
let curated=0,paths=0,procedural=0;const coverage={},chosen=new Set(),sources=new Set();
for(const n of [...TIMELINE,...PROCEDURAL]){
 const s=broadcastStory(n),isCurated=!!NEWS_CONTEXT[n.id],topic=s.visual||s.topic||visualTopic(n);
 assert.ok(topic in SCENES);(coverage[topic]??=[]).push(n.id);
 if(isCurated){curated++;assert.equal(s.pages.length,3);assert.match(s.source,/^https:\/\//);sources.add(s.source);}if(PROCEDURAL.includes(n))procedural++;
 for(const [i,p] of s.pages.entries()){
  studio.story(n,s,i,p.text,18,p.kind);
  const initial=check(root.children[0]),poses=new Set(),heads=new Set(),arms=new Set();
  for(let f=0;f<8;f++){studio.update(.31,false,false);poses.add(mouth().attrs.d);heads.add(head().attrs.transform);arms.add(root.querySelector('.tv-forearm').attrs.transform);check(root.children[0]);}
  assert.ok(poses.size>=2&&heads.size>=2&&arms.size>=2,n.id+' articulates '+p.kind);assert.notEqual(check(root.children[0]),initial);
  if(p.kind==='context'){assert.equal(art().attrs.opacity,'1');assert.equal(root.querySelector('.tv-impact-board').attrs.opacity,'0');}
  if(p.kind==='impact'){assert.equal(root.querySelector('.tv-impact-board').attrs.opacity,'1');assert.ok(anchor().attrs.transform.includes('scale'));}
  const paused=check(root.children[0]);studio.update(.6,true,false);assert.equal(check(root.children[0]),paused);studio.update(.6,false,true);const calm=check(root.children[0]);studio.update(.9,false,true);assert.equal(check(root.children[0]),calm);paths++;
 }
 if(!chosen.has(topic)){chosen.add(topic);const p=s.pages.findIndex(x=>x.kind==='context'),i=p>=0?p:0;studio.story(n,s,i,s.pages[i].text,20,s.pages[i].kind);for(let f=0;f<12;f++){studio.update(.25,false,false);capture(topic+'-'+String(f).padStart(2,'0'),root.children[0]);}}
}
assert.equal(curated,64);assert.ok(procedural>=10);assert.equal(chosen.size,Object.keys(SCENES).length);
const n=TIMELINE.find(e=>e.id==='hormuz'),s=broadcastStory(n),G={opts:{reduce:false}},tv=createTVNews(G,()=>{});tv.replay(n);tv.update(1,false,false);
const btn=t=>tv.panel.querySelectorAll('button').find(b=>b.textContent===t);
btn('Pausar').click();const hold=check(tv.panel.querySelector('.tv-studio-svg'));tv.update(20,false,false);assert.equal(check(tv.panel.querySelector('.tv-studio-svg')),hold);assert.equal(tv.page,0);assert.equal(tv.panel.attrs['data-reading'],'true');
btn('Continuar').click();tv.update(1,false,false);assert.notEqual(check(tv.panel.querySelector('.tv-studio-svg')),hold);btn('Próximo').click();assert.equal(tv.page,1);btn('Voltar').click();assert.equal(tv.page,0);
if(out)writeFileSync(out+'/coverage.json',JSON.stringify(coverage,null,2));
console.log(curated+' curated stories, '+procedural+' procedural events, '+paths+' narrative paths, '+chosen.size+' distinct animated scenes, '+sources.size+' verified source URLs retained, '+totalNodes+' aggregate graphic primitives, articulation, explicit pause, reduced motion and replay.');
