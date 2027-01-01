import assert from 'node:assert/strict';
import {BRAND_SYMBOLS,BRAND_COLORS,cleanBrand,brandLuminance,brandAccent} from '../src/data/branding.js';
import {setBrand,modelBrand} from '../src/sim/branding.js';
import {newGame} from '../src/sim/state0.js';
import {parse,serialize} from '../src/sim/save.js';
import {startTraining,trainCtl} from '../src/sim/lab.js';
import {rent} from '../src/sim/infra.js';
assert.equal(Object.keys(BRAND_SYMBOLS).length,24);
assert.equal(BRAND_COLORS.length,24);
assert.equal(new Set(BRAND_COLORS.map(([,c])=>c)).size,24);
assert.equal(new Set(Object.values(BRAND_SYMBOLS).map(s=>s.d)).size,24);
assert.ok(brandLuminance(brandAccent('#000000'))>=.24);
assert.equal(cleanBrand({color:'red',logo:'bad'}).logo,'prisma');
const S=newGame({mode:'sandbox',startDate:'2024-03-01',cash:1e8,seed:19,logo:'atomo',color:'#ABCDEF'});
assert.deepEqual(modelBrand(S),{logo:'atomo',color:'#abcdef'});
assert.ok(!setBrand(S,'company',null,{color:'bad',logo:'cubo'}).ok);
assert.equal(S.company.logo,'atomo');
assert.ok(setBrand(S,'company',null,{color:'#112233',logo:'flor'}).ok);
S.datasets.push({id:'mixed',n:'Dados diversos',tok:1,q:.8,dup:.05,div:.7,mix:{ling:1},contam:0,pii:0,risk:0});
assert.ok(rent(S,'a80',4).ok);
const train=startTraining(S,{n:'Teste',p:.1,where:'cloud',data:['mixed'],brand:{logo:'estrela',color:'#123456'}});assert.ok(train.ok,train.msg);
train.t.done=train.t.total;assert.ok(trainCtl(S,train.t.id,'parar').ok);
const m=S.models.at(-1);assert.deepEqual(m.brand,{logo:'estrela',color:'#123456'});
assert.ok(setBrand(S,'company',null,{color:'#000000',logo:'raio'}).ok);assert.equal(m.brand.logo,'estrela');
const before={s:JSON.stringify(m.s),ver:m.ver,id:m.id,n:m.n};
assert.ok(setBrand(S,'model',m.id,{logo:'infinito',color:'#ffee11'}).ok);
assert.deepEqual({s:JSON.stringify(m.s),ver:m.ver,id:m.id,n:m.n},before);
assert.deepEqual(parse(serialize(S)).models.at(-1).brand,m.brand);
const old=JSON.parse(serialize(S));delete old.S.models.at(-1).brand;delete old.S.company.logo;
const legacy=parse(JSON.stringify(old));assert.deepEqual(modelBrand(legacy,legacy.models.at(-1)),{logo:'prisma',color:'#000000'});
class El{
 constructor(tag,text=''){this.tagName=tag.toUpperCase();this.txt=text;this.className='';this.children=[];this.attrs={};this.dataset={};this.style={};this.events={};this.hidden=false;this.open=false;this.value='';this.parent=null;}
 setAttribute(k,v){this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(v);}
 appendChild(c){c.parent=this;this.children.push(c);return c;}
 append(...nodes){nodes.forEach(n=>this.appendChild(n));}
 replaceChildren(...nodes){this.children=[];this.append(...nodes);}
 addEventListener(k,f){this.events[k]=f;}
 get textContent(){return this.txt+this.children.map(c=>c.textContent).join('');}
 set textContent(t){this.txt=String(t);this.children=[];}
 matches(s){return s[0]==='.'?this.className.split(' ').includes(s.slice(1)):s[0]==='['?Object.hasOwn(this.attrs,s.slice(1,-1)):this.tagName===s.toUpperCase();}
 querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
 click(){this.events.click?.({target:this});}
}
globalThis.Node=El;
globalThis.document={activeElement:null,createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null};
globalThis.requestAnimationFrame=()=>0;globalThis.localStorage={getItem:()=>null};
const {brandPicker}=await import('../src/ui/branding.js');
const {laboratorio}=await import('../src/ui/panelsB.js');
const {ajustes}=await import('../src/ui/panelsC.js');
const {logo}=await import('../src/ui/icones.js');
let selected=null;
const picker=brandPicker(S.company,b=>selected=b);
assert.equal(picker.querySelectorAll('.brand-option').length,24);
assert.equal(picker.querySelectorAll('.brand-swatch').length,24);
picker.querySelectorAll('.brand-option').find(b=>b.attrs['aria-label']==='Órbita').click();
assert.equal(selected.logo,'orbita');
picker.querySelectorAll('.brand-swatch')[2].click();assert.equal(selected.color,BRAND_COLORS[2][1]);
const hex=picker.querySelectorAll('INPUT')[1];hex.value='#44AA77';hex.events.change();assert.equal(selected.color,'#44aa77');hex.value='invalid';hex.events.change();assert.equal(selected.color,'#44aa77');
for(const k of Object.keys(BRAND_SYMBOLS)){const svg=logo('#000000',k);assert.equal(svg.attrs['data-brand-symbol'],k);assert.equal(svg.querySelector('PATH').attrs.d,BRAND_SYMBOLS[k].d);assert.ok(svg.querySelector('RECT'));}
const G={S,form:{labM:m.id},rerender(){},go(){},opts:{},applyBrand(){G.updated=true;}};
const modelPage=laboratorio.render(G,'Modelos');
modelPage.querySelectorAll('.brand-option').find(b=>b.attrs['aria-label']==='Chip').click();assert.equal(m.brand.logo,'chip');
assert.equal(modelPage.querySelector('.model-brand-title').querySelector('SVG').attrs['data-brand-symbol'],'chip');
const trainPage=laboratorio.render(G,'Treinar');trainPage.querySelectorAll('.brand-option').find(b=>b.attrs['aria-label']==='Sol').click();assert.equal(G.form['tr.brand'].logo,'sol');
const game=ajustes.render(G,'Jogo');game.querySelectorAll('.brand-option').find(b=>b.attrs['aria-label']==='Onda' || b.attrs['aria-label']==='Ondas').click();assert.equal(S.company.logo,'onda');assert.ok(G.updated);
assert.equal(m.brand.logo,'chip');
console.log('24 symbols and palettes, validated custom colors, live selection in training, model and settings panels, persistence, old saves, model identity independent: passed');
