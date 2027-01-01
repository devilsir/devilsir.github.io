import assert from 'node:assert/strict';
import { MODELS, MODEL, VENDORS, LIC } from '../src/data/models.js';
import { NAMED_PARTS, NEW_KITS } from '../src/data/hardware-expansion.js';
import { PARTS, KITS } from '../src/data/hardware.js';
import { TIMELINE } from '../src/data/timeline.js';
import { HISTORY_END, FORECAST_END } from '../src/data/market-expansion.js';
import { newGame } from '../src/sim/state0.js';
import { activeCatalog, modelFamily, modelRetired, marketRefError, syncModelLifecycle } from '../src/sim/model-lifecycle.js';
import { now, day } from '../src/sim/core.js';
import { getModel } from '../src/sim/compute.js';
import { serialize, parse } from '../src/sim/save.js';
import { PRODUCTS } from '../src/data/market.js';
import * as I from '../src/sim/infra.js';
import * as W from '../src/sim/work.js';
import * as Mk from '../src/sim/market.js';
import * as So from '../src/sim/society.js';
import { benchmarkScores } from '../src/sim/benchmarks.js';

const fresh = date => newGame({ mode:'sandbox', startDate:date, region:'br', seed:42,cash:1e8,allTech:true });
const scenarios=MODELS.filter(m=>m.status==='scenario'), announced=MODELS.filter(m=>m.status==='announced');
assert.equal(scenarios.length,64);
assert.ok(announced.length>=1);
assert.equal(new Set(MODELS.map(m=>m.id)).size,MODELS.length);
assert.equal(new Set(TIMELINE.map(e=>e.id)).size,TIMELINE.length);
for(const m of scenarios) {
  assert.ok(m.date>HISTORY_END&&m.date<=FORECAST_END&&!m.src);
  assert.match(m.n,/\(sim\.\)/);
  assert.ok(m.family&&LIC[m.lic]&&VENDORS[m.v]);
  assert.ok(Object.values(m.s).every(n=>Number.isFinite(n)&&n>=0&&n<=100));
}
for(const m of announced)assert.ok(m.src&&m.date>HISTORY_END&&m.note.includes('hipóteses'));
for(const m of MODELS.filter(m=>m.family&&!m.status))assert.ok(m.src&&m.date<=HISTORY_END);
let S=fresh('2026-12-31');
assert.equal(activeCatalog(S).some(m=>m.status),false);
assert.ok(marketRefError(S,'mkt:scenario_gpt_2027'));
assert.ok(!I.available(S,'amdMI500'));
const snapshot=S.staff.map(p=>p.n);
const old=serialize(S);
S=parse(old);
assert.deepEqual(S.staff.map(p=>p.n),snapshot);
assert.equal(activeCatalog(S).some(m=>m.status),false);
assert.ok(MODEL.gpt63 && KITS.find(k=>k.id==='k_a80'));

S=fresh('2030-12-31');
assert.equal(new Date(now(S)).toISOString().slice(0,10),FORECAST_END);
assert.ok(activeCatalog(S).some(m=>m.id==='scenario_gpt_2030'));
assert.ok(modelRetired(S,'scenario_gpt_2027'));
assert.ok(modelRetired(S,'gpt63'));
const by=new Map();
for(const m of activeCatalog(S)) {
  const f=modelFamily(m); if(!by.has(f))by.set(f,new Set());by.get(f).add(m.t);
}
assert.ok([...by.values()].every(s=>s.size<=2));
assert.equal(benchmarkScores(S).find(r=>r.id==='mkt:scenario_firefly-image_2030').overall,null);
assert.ok(W.signApi(S,'adobe','t1').ok);
let image=getModel(S,'mkt:scenario_firefly-image_2030'), vid=getModel(S,'mkt:scenario_firefly-video_2030');
assert.ok(Mk.acceptsProductModel(PRODUCTS.imagem,image));
assert.ok(Mk.acceptsProductModel(PRODUCTS.video,vid));
assert.ok(!Mk.acceptsProductModel(PRODUCTS.chatbot,image));
assert.ok(!Mk.acceptsProductModel(PRODUCTS.visao,image));
assert.ok(!Mk.acceptsProductModel(PRODUCTS.video,image));
assert.match(W.refOk(S,image.ref),/especializado/);
assert.ok(W.useApi(S,'scenario_firefly-image_2030',.1,.1)>0);
assert.ok(W.signApi(S,'openai','t1').ok);
assert.equal(W.useApi(S,'gpt63',1,1),0);
for(const k of NEW_KITS)assert.deepEqual(I.checkBuild(k.parts),[],k.id);
for(const [id,p] of Object.entries(NAMED_PARTS)){
  assert.ok(p.tag&&p.from<=FORECAST_END);assert.ok(!p.status||p.status==='scenario'||p.src);
  assert.ok(I.available(S,id),id);
}
const br=S.sites[0], before=S.cash;
assert.ok(I.buyPart(S,'amd7900',1,'global',br.region,br.id,'caminhao').ok);
assert.ok(S.cash<before&&S.orders.some(o=>o.part==='amd7900'));
assert.ok(I.rent(S,'nvFeynman',1).ok);
assert.ok(parse(serialize(S)).orders.some(o=>o.part==='amd7900'));
const E=TIMELINE.find(e=>e.id==='futureTrade');
const makeEventState=()=>{const Q=fresh('2028-04-11');Q.mode='historico';Q.events=[];Q.fired=Object.fromEntries(TIMELINE.filter(e=>e.id!==E.id).map(e=>[e.id,1]));return Q;};
let beforeState=makeEventState(), after=makeEventState();
beforeState.hour+=E.ramp*24;So.dailyEvents(after);assert.ok(after.events.some(e=>e.id===E.id));assert.equal(after.news.find(n=>n.id===E.id).kind,'ficcao');
after.hour+=E.ramp*24;
const base=I.partQuote(beforeState,'nvRubinU',1,'global','br','caminhao'), changed=I.partQuote(after,'nvRubinU',1,'global','br','caminhao');
assert.ok(changed.total>base.total&&changed.days>base.days, JSON.stringify({base,changed}));
assert.ok(I.stockOf(after,'nvRubinU','global')<I.stockOf(beforeState,'nvRubinU','global'));
console.log('Geopolitical change:', {priceBefore:Math.round(base.total),priceAfter:Math.round(changed.total),daysBefore:base.days,daysAfter:changed.days,stockBefore:I.stockOf(beforeState,'nvRubinU','global'),stockAfter:I.stockOf(after,'nvRubinU','global')});
const expired=makeEventState();expired.start=Date.parse('2030-01-01');expired.events=[];So.dailyEvents(expired);assert.ok(E.id in expired.fired);assert.ok(!expired.events.some(e=>e.id===E.id));
console.log('Future market, historical labels, two-generation retirement, GPU purchase/rent/save, creative models, historical-save compatibility and material trade effects: passed');
