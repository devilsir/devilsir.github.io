import assert from 'node:assert/strict';
import {newGame} from '../src/sim/state0.js';
import {KITS} from '../src/data/hardware.js';
import * as I from '../src/sim/infra.js';
import {serialize,parse} from '../src/sim/save.js';
const fresh=()=>newGame({seed:42,cash:1e8,mode:'sandbox',startDate:'2025-01-01',allTech:true});
const S=fresh(),P=structuredClone(KITS[0].parts),st=S.sites[0];
const stock=(S,n)=>{for(const [part,q] of I.kitParts({parts:P}))S.inventory.push({part,qty:q*n,used:false});};
stock(S,20);
assert.ok(I.place(S,st,"bancada",2,1).ok);assert.ok(I.place(S,st,"bancada",3,1).ok);
const balance=S.cash;
assert.ok(I.assemblyQuote(S,P).ok);
assert.ok(!I.assemble(S,{...P,gpu:[P.gpu[0],0]}).ok);
assert.ok(!I.assemble(S,{...P,gpu:[P.gpu[0],.5]}).ok);
assert.ok(!I.assemble(S,{...P,board:P.cpu}).ok);
const built=Array.from({length:9},()=>I.assemble(S,P).server);
assert.equal(S.stock.length,9);
const chosen=built.slice(0,2).map(v=>v.id),preview=I.installPreview(S,[...chosen,chosen[0]],st.id);
assert.equal(preview.done.length,2);
let r=I.installBulk(S,[...chosen,chosen[0]],st.id);assert.equal(r.done.length,2);
assert.equal(S.stock.length,7);assert.equal(st.servers.length,2);
const pending=S.stock.map(v=>v.id);
const peek=I.installPreview(S,pending,st.id);
assert.ok(peek.skipped.length>0);
r=I.installBulk(S,pending,st.id);
assert.deepEqual(r.done,peek.done);assert.deepEqual(r.skipped,peek.skipped);
assert.equal(S.stock.length,r.skipped.length);
assert.equal(new Set([...st.servers,...S.stock].map(v=>v.id)).size,9);
assert.equal(S.cash,balance);
r=I.installBulk(S,chosen,st.id);assert.equal(r.done.length,0);
const v=st.servers[0];v.model='mkt:mistral7';v.bits=4;
const people=JSON.stringify(S.people),old=JSON.stringify(v.parts);
assert.ok(I.changeServerRoles(S,[v.id,v.id], 'treino').ok);assert.equal(v.role,'treino');assert.equal(v.model,'mkt:mistral7');assert.equal(v.bits,4);
assert.ok(!I.changeServerRoles(S,[v.id],'nonsense').ok);
assert.ok(I.changeServerRoles(S,[v.id],'inf').ok);assert.equal(JSON.stringify(v.parts),old);assert.equal(JSON.stringify(S.people),people);
const back=parse(serialize(S));assert.equal(back.sites[0].servers[0].model,v.model);assert.equal(back.sites[0].servers[0].role,'inf');assert.equal(back.stock.length,S.stock.length);
const before=JSON.stringify(S.inventory);
assert.ok(!I.implantar(S,KITS[0].id,st.id).ok);assert.equal(JSON.stringify(S.inventory),before);
const T=fresh();stock(T,4);
assert.ok(I.place(T,T.sites[0],"bancada",2,1).ok);
T.sites[0].building=3;const tv=I.assemble(T,P).server;assert.ok(!I.install(T,tv.id,T.sites[0].id).ok);assert.equal(T.stock.length,1);
T.sites[0].building=0;
const empty=fresh();assert.ok(!I.assemblyQuote(empty,P).ok);
class El{
constructor(tag,text=''){this.tagName=tag.toUpperCase();this.txt=text;this.className='';this.children=[];this.attrs={};this.style={};this.events={};this.value='';this.disabled=false;this.checked=false;}
setAttribute(k,v){this.attrs[k]=String(v);}
appendChild(c){c.parent=this;this.children.push(c);return c;}
replaceChildren(...c){this.children=[];c.forEach(x=>this.appendChild(x));}
addEventListener(k,f){this.events[k]=f;}
get textContent(){return this.txt+this.children.map(c=>c.textContent).join('');}
set textContent(v){this.txt=String(v);this.children=[];}
querySelectorAll(s){return this.children.flatMap(c=>[...( (s[0]==='.'?c.className.split(' ').includes(s.slice(1)):s.toUpperCase()===c.tagName)?[c]:[]),...c.querySelectorAll(s)]);}
click(){this.events.click?.({target:this});}
}
globalThis.Node=El;globalThis.document={createElement:t=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null};
const {assemblyEditor,hardwareBulk}=await import('../src/ui/hardware-bulk.js');
let rerenders=0;
const G={S:T,form:{},world:{site:T.sites[0].id,rebuild(){}},rerender(){rerenders++;}};
const p=structuredClone(P),editor=assemblyEditor(G,p),number=editor.querySelectorAll('input')[0],mount=editor.querySelectorAll('button')[0];
assert.equal(mount.disabled,false);
number.events.input({target:{value:'2'}});
assert.equal(mount.disabled,true);assert.match(editor.textContent,/aceita até/);assert.equal(rerenders,0);
number.events.input({target:{value:''}});assert.equal(mount.disabled,true);assert.match(editor.textContent,/inteiros positivos/);
number.events.input({target:{value:'1'}});assert.equal(mount.disabled,false);
const select=editor.querySelectorAll('select').find(x=>x.attrs['aria-label']==='ram');
select.events.change({target:{value:'invalid'}});assert.equal(mount.disabled,true);
select.events.change({target:{value:P.ram[0]}});assert.equal(mount.disabled,false);
assert.equal(editor.querySelectorAll('input')[0],number);
const origHour=T.hour;mount.click();assert.equal(T.stock.length,2);assert.equal(T.hour,origHour);
const bulk=hardwareBulk(G,true);const buttons=bulk.querySelectorAll('button');buttons.find(b=>b.textContent==='Selecionar todos').click();assert.match(bulk.textContent,/2 selecionado/);buttons.find(b=>b.textContent==='Instalar 2').click();assert.equal(T.stock.length,0);assert.equal(T.sites[0].servers.length,2);
const roles=hardwareBulk(G,false),rb=roles.querySelectorAll('button');rb.find(b=>b.textContent==='Selecionar todos').click();rb.find(b=>b.textContent==='Alterar função').click();assert.ok(T.sites[0].servers.every(v=>v.role==='inf'));rb.find(b=>b.textContent==='Confirmar alteração').click();assert.ok(T.sites[0].servers.every(v=>v.role==='treino'));
console.log('hardware bulk: capacity, migration, repeat safety, roles, immediate paused UI validation and confirmation passed');
