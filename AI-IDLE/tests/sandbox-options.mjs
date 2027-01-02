import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {newGame} from '../src/sim/state0.js';
import {SANDBOX_OPTIONS,sandboxFlag} from '../src/sim/sandbox.js';
import {allSandboxOptions,setSandboxOptions} from '../src/sim/sandbox-actions.js';
import {serialize,parse} from '../src/sim/save.js';
import {TECH} from '../src/data/research.js';
import {MODELS} from '../src/data/models.js';
import {PARTS,KITS,MODULES,CLOUD} from '../src/data/hardware.js';
import * as I from '../src/sim/infra.js';
import * as W from '../src/sim/work.js';
import * as A from '../src/sim/agua.js';
import {activeCatalog,historicalRetired,marketRefError,modelRetired} from '../src/sim/model-lifecycle.js';
import {mailbox,collectDelivery} from '../src/sim/deliveries.js';
import {cloudQuota} from '../src/sim/compute.js';
const fresh=(flags={},date='2022-12-01')=>newGame({seed:42,cash:1e9,mode:'sandbox',startDate:date,sandbox:flags});
const all=allSandboxOptions(true),none=allSandboxOptions(false),future=Object.keys(PARTS).find(id=>Date.parse(PARTS[id].from)>Date.parse('2028-01-01'));
assert.ok(future);
const late=MODELS.filter(m=>m.pin&&m.lic==='prop').at(-1);
assert.ok(late.t>Date.parse('2022-12-01'));
const base=fresh();
for(const [key] of SANDBOX_OPTIONS){const S=fresh({[key]:true});for(const [id] of SANDBOX_OPTIONS)assert.equal(sandboxFlag(S,id),id===key);}
assert.ok(!I.available(base,future));
const e=fresh({allEquipment:true});
assert.equal(e.research.done.length,0);
assert.ok(Object.keys(PARTS).every(id=>I.available(e,id)));
assert.ok(KITS.every(k=>I.kitAvailable(e,k)));
assert.ok(CLOUD.every(c=>I.cloudAvailable(e,c)));
assert.equal(activeCatalog(e).length,activeCatalog(base).length);
const lockedMod=Object.keys(MODULES).find(k=>MODULES[k].need&&MODULES[k].w===1&&MODULES[k].h===1&&!['subest','torre'].includes(k)&&I.fits(e.sites[0],k,0,0,0));
assert.ok(lockedMod);assert.ok(!I.place(base,base.sites[0],lockedMod,0,0).ok);assert.ok(I.place(e,e.sites[0],lockedMod,0,0).ok);
const r=fresh({allTech:true});assert.equal(r.research.done.length,TECH.length);assert.ok(!I.available(r,future));
const m=fresh({allModels:true});assert.equal(activeCatalog(m).length,MODELS.length);assert.equal(marketRefError(m,'mkt:'+late.id),'');assert.ok(!I.available(m,future));
assert.ok(W.signApi(m,late.v,'t1').ok);assert.ok(W.useApi(m,late.id,.1,.1)>0);assert.ok(marketRefError(base,'mkt:'+late.id));
const archived=fresh({allModels:true},'2030-12-31'),ret=MODELS.find(x=>historicalRetired(archived,x.id)&&x.pin&&x.lic==='prop');
assert.ok(ret);assert.ok(!modelRetired(archived,ret.id));assert.ok(W.signApi(archived,ret.v,'t1').ok);assert.ok(W.useApi(archived,ret.id,.1,.1)>0);
setSandboxOptions(archived,{allModels:false});assert.ok(modelRetired(archived,ret.id));assert.equal(W.useApi(archived,ret.id,.1,.1),0);
const S=fresh(all),site=S.sites[0],hour=S.hour;
S.clockPaused=true;
assert.ok(I.buyPart(S,future,2,'global',site.region,site.id).ok);assert.equal(S.orders.length,0);assert.equal(mailbox(site).length,1);assert.equal(I.inv(S,future),0);
assert.equal(S.hour,hour);assert.ok(collectDelivery(S,site.id).ok);assert.equal(I.inv(S,future),2);assert.ok(!collectDelivery(S,site.id).ok);
const other=I.newSite(S,'datacenter','br').site;assert.ok(other&&!other.building);assert.ok(I.buyPart(S,'g12',1,'global','br',other.id).ok);assert.equal(mailbox(site).length,0);assert.equal(mailbox(other).length,1);
assert.ok(I.buyKit(S,KITS[0].id,2,'global','br',other.id).ok);assert.equal(mailbox(other).length,7);assert.equal(I.inv(S,KITS[0].parts.board),0);
const P=structuredClone(KITS[0].parts),before=S.cash,q=I.assemblyQuote(S,P);
assert.ok(q.ok&&q.extra>0);assert.ok(!I.assemble(S,{...P,gpu:[P.gpu[0],999]}).ok);assert.equal(S.cash,before);
const sr=I.assemble(S,P);assert.ok(sr.ok);assert.ok(Math.abs(before-S.cash-q.extra)<.001);assert.equal(S.stock.length,1);assert.ok(S.inventory.every(x=>x.qty>=0));
assert.ok(I.disassemble(S,sr.server.id).ok);assert.ok(!I.disassemble(S,sr.server.id).ok);assert.equal(I.inv(S,P.board),1);
assert.ok(I.place(S,site,'bancada',2,1).ok);
const ss=I.assemble(S,P);assert.ok(ss.ok);assert.ok(I.install(S,ss.server.id,site.id).ok);assert.equal(site.servers.length,1);assert.ok(!I.install(S,ss.server.id,site.id).ok);
assert.ok(I.ampliar(S,site,'andar').ok);assert.equal(site.up,1);assert.ok(I.ampliar(S,site,'subsolo').ok);assert.equal(site.sub,1);assert.ok(I.ampliar(S,site,'patio').ok);assert.equal(site.patio,5);assert.equal(Object.keys(I.obrasAtivas(site)).length,0);
assert.ok(I.stockOf(S,future,'global')>=10000);assert.ok(cloudQuota(S,CLOUD.at(-1).gpu)>=10000);assert.ok(I.rent(S,CLOUD.at(-1).gpu,1).ok);
assert.equal(S.hour,hour);assert.ok(S.clockPaused);
const pending=fresh({allEquipment:true}),p0=pending.sites[0];assert.ok(I.ampliar(pending,p0,'andar').ok);assert.ok(I.buyPart(pending,future,1,'global','br',p0.id).ok);assert.equal(mailbox(p0).length,0);assert.ok(pending.orders.length>0);
const dc=I.newSite(pending,'datacenter','br').site;assert.ok(dc.building>0);const h=pending.hour,cash=pending.cash;setSandboxOptions(pending,{instantDelivery:true,instantConstruction:true,allTech:true});
assert.equal(pending.hour,h);assert.equal(pending.cash,cash);assert.equal(dc.building,0);assert.equal(p0.up,1);assert.equal(pending.orders.length,0);assert.equal(mailbox(p0).length,1);assert.ok(A.setFonte(pending,dc,'reuso').ok);assert.equal(dc.agua.fonte,'reuso');assert.ok(!dc.agua.obra);
const c0=pending.cash;setSandboxOptions(pending,none);assert.equal(pending.cash,c0);assert.equal(p0.up,1);assert.equal(pending.research.done.length,TECH.length);assert.equal(mailbox(p0).length,1);
const exact=fresh({instantDelivery:true,allEquipment:true}),ek=KITS[0],cost=I.kitQuote(exact,ek,1,'global','br').total;
exact.cash=cost-1;assert.ok(!I.buyKit(exact,ek.id,1,'global','br',exact.sites[0].id).ok);assert.equal(mailbox(exact.sites[0]).length,0);assert.equal(Object.keys(exact.sold).length,0);
exact.cash=cost;assert.ok(I.buyKit(exact,ek.id,1,'global','br',exact.sites[0].id).ok);assert.equal(mailbox(exact.sites[0]).length,6);assert.ok(exact.cash>=0&&exact.cash<1e-6);
const restored=parse(serialize(S));assert.deepEqual(restored.sandbox,all);assert.equal(restored.sites[0].up,1);assert.equal(mailbox(restored.sites[1]).length,7);
const old=fresh();old.sandbox={unlimited:true};const migrated=parse(serialize(old));assert.equal(migrated.sandbox.unlimited,true);assert.ok(Object.entries(migrated.sandbox).filter(([k])=>k!=='unlimited').every(([,v])=>!v));
for(const mode of ['historico','livre','desafio']){const normal=newGame({mode,sandbox:all,...all,seed:42});assert.ok(!normal.sandbox);normal.sandbox={...all};assert.ok(!setSandboxOptions(normal,all).ok);assert.ok(!I.available(normal,future));assert.ok(activeCatalog(normal).length<MODELS.length);assert.ok(!I.assemblyQuote(normal,P).ok);assert.ok(!sandboxFlag(normal,'instantDelivery'));assert.ok(!parse(serialize(normal)).sandbox);}
class El{
 constructor(tag,text=''){this.tagName=tag.toUpperCase();this.txt=text;this.className='';this.children=[];this.attrs={};this.style={};this.events={};this.value='';this.disabled=false;this.checked=false;}
 setAttribute(k,v){this.attrs[k]=String(v);}
 appendChild(c){this.children.push(c);return c;}
 replaceChildren(...c){this.children=[];c.forEach(x=>this.appendChild(x));}
 addEventListener(k,f){this.events[k]=f;}
 get textContent(){return this.txt+this.children.map(c=>c.textContent).join('');}
 set textContent(v){this.txt=String(v);this.children=[];}
 querySelectorAll(s){return this.children.flatMap(c=>[...((s[0]==='.'?c.className.split(' ').includes(s.slice(1)):s.toUpperCase()===c.tagName)?[c]:[]),...c.querySelectorAll(s)]);}
 click(){this.events.click?.({target:this});}
}
globalThis.Node=El;globalThis.document={createElement:t=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null};
const {sandboxOptions}=await import('../src/ui/sandbox-options.js');
let state=none;const panel=sandboxOptions({unlimited:true},v=>state=v),inputs=panel.querySelectorAll('input'),buttons=panel.querySelectorAll('button');assert.equal(inputs.length,SANDBOX_OPTIONS.length);
assert.ok(inputs[0].checked&&!inputs[1].checked);
buttons.find(b=>b.textContent==='Selecionar tudo').click();assert.deepEqual(state,all);assert.ok(inputs.every(b=>b.checked));assert.match(panel.textContent,/8 de 8/);
buttons.find(b=>b.textContent==='Limpar seleção').click();assert.deepEqual(state,none);assert.ok(inputs.every(b=>!b.checked));
inputs[6].checked=true;inputs[6].events.change({target:inputs[6]});assert.equal(state.instantDelivery,true);assert.equal(state.instantConstruction,false);assert.equal(state.unlimited,false);
buttons.find(b=>b.textContent==='Selecionar tudo').click();
if(process.env.SANDBOX_PREVIEW)writeFileSync(process.env.SANDBOX_PREVIEW,JSON.stringify({title:panel.querySelectorAll('legend')[0].textContent,buttons:buttons.map(b=>b.textContent),count:panel.querySelectorAll('span')[0].textContent,options:panel.querySelectorAll('label').map(e=>({name:e.querySelectorAll('b')[0].textContent,description:e.querySelectorAll('small')[0].textContent,checked:e.querySelectorAll('input')[0].checked})),foot:panel.querySelectorAll('p')[0].textContent}));
console.log('8 independent options, actual market/API availability, open and closed builds, manual mailbox, payment/stock/installation, paused operations, old saves, normal-mode isolation, real checkbox interactions.');
