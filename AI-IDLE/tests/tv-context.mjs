import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {effectGroups,shotAt,effectScale,topicMotion} from '../src/ui/tv-graphics.js';
class El{
 constructor(tag,text=''){this.tagName=tag;this.txt=text;this.children=[];this.attrs={};this.className='';this.style={};}
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='class')this.className=String(v);}
 cloneNode(deep){const e=new El(this.tagName,this.txt);e.attrs={...this.attrs};e.className=this.className;if(deep)e.children=this.children.map(c=>c.cloneNode(true));return e;}
 appendChild(c){this.children.push(c);return c;}
 replaceChildren(...c){this.children=c;this.txt='';}
 get textContent(){return this.txt+this.children.map(x=>x.textContent).join('');}
 set textContent(t){this.txt=String(t);this.children=[];}
 querySelectorAll(s){return this.children.flatMap(c=>[...(c.className.split(' ').includes(s.slice(1))?[c]:[]),...c.querySelectorAll(s)]);}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
}
globalThis.Node=El;globalThis.document={createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null};
const {presenter}=await import('../src/ui/tv-studio.js');
const {broadcastStory}=await import('../src/ui/tv-news.js');
const {TIMELINE}=await import('../src/data/timeline.js');
const {NEWS_CONTEXT}=await import('../src/ui/news-context.js');
const v=presenter(),root=v.node,get=c=>root.querySelector('.'+c);
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function xml(x){if(x.tagName==='#text')return esc(x.txt);return '<'+x.tagName+Object.entries(x.attrs).map(([k,v])=>' '+k+'="'+esc(v)+'"').join('')+(x.tagName==='svg'?' xmlns="http://www.w3.org/2000/svg"':'')+'>'+esc(x.txt)+x.children.map(xml).join('')+'</'+x.tagName+'>';}
const out=process.env.TV_RENDER_DIR;if(out)mkdirSync(out,{recursive:true});
const capture=name=>{if(out)writeFileSync(out+'/'+name+'.svg',xml(root.children[0]));};
const seen=new Set();let count=0;
for(const n of TIMELINE){const story=broadcastStory(n);assert.ok(story.pages.length>=2);if(!NEWS_CONTEXT[n.id])continue;
 assert.equal(story.pages.length,3);assert.match(story.source,/^https:\/\//);assert.ok(story.pages.every(x=>x.text.length>20));assert.equal(story.pages[1].kind,'context');count++;
 v.story(n,story,1,story.pages[1].text,20,'context');v.update(2,false,false);
 assert.equal(get('tv-context-art').attrs.opacity,'1');assert.equal(get('tv-impact-board').attrs.opacity,'0');const old=xml(get('tv-context-art'));v.update(.4,false,false);assert.notEqual(xml(get('tv-context-art')),old);
 const paused=xml(get('tv-context-art'));v.update(1,true,false);assert.equal(xml(get('tv-context-art')),paused);
 v.update(1,false,true);const reduced=xml(get('tv-context-art'));v.update(2,false,true);assert.equal(xml(get('tv-context-art')),reduced);
 if(!seen.has(story.topic)){seen.add(story.topic);v.story(n,story,1,story.pages[1].text,20,'context');for(let i=0;i<12;i++){v.update(.25,false,false);capture(story.topic+'-'+String(i).padStart(2,'0'));}}
 v.story(n,story,2,story.impact,20,'impact');v.update(2,false,false);assert.equal(get('tv-context-art').attrs.opacity,'0');assert.equal(get('tv-impact-board').attrs.opacity,'1');
}
assert.ok(count>=30);assert.equal(seen.size,11);
assert.equal(broadcastStory(TIMELINE.find(n=>n.id==='nylei')).kind,'projecao');
assert.equal(broadcastStory(TIMELINE.find(n=>n.id==='ormuzjun')).kind,'projecao');
const h=broadcastStory({...TIMELINE.find(n=>n.id==='hormuz'),int:.5});assert.ok(h.effects.some(e=>e.rendered==='+22,5%'));
console.log(count+' sourced stories, '+seen.size+' moving contexts, pause/reduced motion and actual effects passed.');
