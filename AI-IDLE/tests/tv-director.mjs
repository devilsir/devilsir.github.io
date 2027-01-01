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
const n={kind:'projecao',t:'A nova cadeia global de tecnologia',f:'Novos acordos alteram a produção de chips.',fx:{chips:1.35,memoria:1.18,frete:1.2,demanda:.85,energia:1.1,tempUp:7},int:.8};
const s=broadcastStory(n);
assert.equal(s.effects.length,6);
assert.equal(s.effects[0].rendered,'+28%');assert.equal(s.effects[5].rendered,'+5,6 °C');
assert.equal(effectGroups(s.effects).length,2);
assert.ok(effectScale(s.effects,'%')>=28-1e-8);assert.equal(effectScale(s.effects,'°C'),5.6000000000000005);
assert.equal(shotAt(0,24,2).index,0);assert.equal(shotAt(13,24,2).index,1);
assert.equal(shotAt(24,24,2,true).index,0);assert.equal(shotAt(24,24,2,true).reveal,1);
const v=presenter(),root=v.node;
const get=c=>root.querySelector('.'+c),read=()=>get('tv-impact-board').textContent;
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function xml(x){if(x.tagName==='#text')return esc(x.txt);return '<'+x.tagName+Object.entries(x.attrs).map(([k,v])=>' '+k+'="'+esc(v)+'"').join('')+(x.tagName==='svg'?' xmlns="http://www.w3.org/2000/svg"':'')+'>'+esc(x.txt)+x.children.map(xml).join('')+'</'+x.tagName+'>';}
const out=process.env.TV_RENDER_DIR;if(out)mkdirSync(out,{recursive:true});
const capture=name=>{if(out)writeFileSync(out+'/'+name+'.svg',xml(root.children[0]));};
v.story(n,s,0,s.introduction,16);assert.equal(get('tv-bumper').attrs.opacity,'1');capture('opening');
v.update(2,false,false);assert.equal(get('tv-bumper').attrs.opacity,'0');capture('anchor');
const marker=get('tv-graphic-marker'),initial=marker.attrs.cx;v.update(.4,false,false);assert.notEqual(marker.attrs.cx,initial);
const pose=get('tv-anchor-shot').attrs.transform;v.story(n,s,1,s.impact,24);v.update(4,false,false);
assert.notEqual(get('tv-anchor-shot').attrs.transform,pose);assert.equal(get('tv-impact-board').attrs.opacity,'1');assert.match(read(),/\+28%/);capture('impact-one');
const rows=get('tv-impact-board').querySelectorAll('.tv-impact-row');assert.equal(rows.length,3);assert.ok(Number(rows[0].children[3].attrs.width)>0);
v.update(12,false,false);assert.match(read(),/Demanda/);assert.match(read(),/-12%/);assert.match(read(),/5,6 °C/);capture('impact-two');
const before=read();v.update(20,true,false);assert.equal(read(),before);v.update(10,false,true);assert.equal(get('tv-impact-board').attrs.opacity,'1');assert.match(read(),/\+28%/);assert.equal(get('tv-bumper').attrs.opacity,'0');
const categories=[['chip',{kind:'fato',fx:{chips:1.2}}],['energy',{kind:'fato',fx:{energia:1.2}}],['cargo',{kind:'fato',fx:{frete:1.2}}],['weather',{kind:'clima',fx:{tempUp:7}}],['people',{kind:'sociedade',fx:{demanda:.8}}],['chart',{kind:'fato',fx:{demanda:1.2}}]];
const shapes=new Set();
for(const [topic,event] of categories){
 const e={t:'Teste de tema',...event},story=broadcastStory(e);v.story(e,story,0,story.introduction,12);v.update(1.4,false,false);
 const a=get('tv-graphic-scene');assert.ok(a.children.length>=2);shapes.add(xml(a));capture('topic-'+topic);
 assert.ok(Number.isFinite(topicMotion(topic,1).offset));
}
assert.equal(shapes.size,6);
assert.ok(TIMELINE.length>0);
console.log('TV director: six moving graphics, opening, anchor framing, correctly signed multipage effects, pause and reduced motion passed');
