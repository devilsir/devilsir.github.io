import assert from 'node:assert/strict';
class El {
  constructor(tag,text='') { this.tagName=tag.toUpperCase();this.txt=text;this.className='';this.children=[];this.attrs={};this.dataset={};this.style={};this.events={};this.hidden=false;this.open=false;this.value='';this.parent=null; }
  setAttribute(k,v) { this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(v); }
  appendChild(c) { c.parent=this;this.children.push(c);return c; }
  append(...nodes) { nodes.forEach(n=>this.appendChild(n)); }
  replaceChildren(...nodes) { this.children=[];this.append(...nodes); }
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
  addEventListener(k,f) { this.events[k]=f; }
  get textContent(){return this.txt+this.children.map(c=>c.textContent).join('');}
  set textContent(t){this.txt=String(t);this.children=[];}
  matches(s){return s[0]==='.'?this.className.split(' ').includes(s.slice(1)):s[0]==='['?Object.hasOwn(this.attrs,s.slice(1,-1)):this.tagName===s.toUpperCase();}
  querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
  contains(el){return this===el||this.children.some(c=>c.contains(el));}
  click(){this.events.click?.({target:this});}
  focus(){document.activeElement=this;this.events.focus?.({target:this});}
}
globalThis.Node=El;
globalThis.document={activeElement:null,createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null};
globalThis.requestAnimationFrame=()=>0;
const {newGame}=await import('../src/sim/state0.js');
const L=await import('../src/sim/lab.js');
const I=await import('../src/sim/infra.js');
const {trainingForecast}=await import('../src/sim/training-forecast.js');
const {overallBenchmark}=await import('../src/sim/compute.js');
const {benchmarkScores}=await import('../src/sim/benchmarks.js');
const {laboratorio}=await import('../src/ui/panelsB.js');
const {TECHMAP}=await import('../src/data/research.js');
const S=newGame({mode:'sandbox',startDate:'2024-03-01',cash:1e8,seed:7});
S.research.done.push('visao','video','audio','moe','dedup','contam');
S.datasets.push({id:'mixed',n:'Dados diversos',tok:12,q:.8,dup:.05,div:.7,mix:{ling:.3,vis:.2,aud:.15,vid:.1,cod:.15,cie:.1},contam:0,pii:0,risk:0});
S.datasets.push({id:'dirty',n:'Dados de baixa qualidade',tok:5,q:.3,dup:.6,div:.2,mix:{ling:1},contam:.2,pii:.2,risk:.5});
assert.ok(I.rent(S,'a80',8).ok);
const o={n:'Teste',p:1,arch:'denso',purpose:'geral',epochs:1,lr:3,batch:512,prec:'bf16',ctx:4,ck:5,where:'cloud',data:['mixed']};
assert.equal(trainingForecast(S,o).locked,true);
const G={S,form:Object.fromEntries(Object.entries(o).filter(([k])=>k!=='data').map(([k,v])=>['tr.'+k,v])),world:{site:S.sites[0].id},rerender(){},go(){}};
G.form.trData=['mixed'];
let page=laboratorio.render(G,'Treinar');
assert.ok(page.textContent.includes('Desbloqueie esta pesquisa'));
for(const [id,margin] of [['forecast1',.2],['forecast2',.1],['forecast3',.05]]){
 assert.ok(TECHMAP[id]);S.research.done.push(id);
 assert.equal(trainingForecast(S,o).level.margin,margin);
}
assert.ok(trainingForecast(S,{...o,data:[]}).empty);
assert.equal(trainingForecast(S,{...o,where:'own'}).feasible,false);
const before=JSON.stringify({rng:S.rng,cash:S.cash,models:S.models,trainings:S.trainings,datasets:S.datasets});
const f=trainingForecast(S,o);
assert.equal(JSON.stringify({rng:S.rng,cash:S.cash,models:S.models,trainings:S.trainings,datasets:S.datasets}),before);
assert.equal(f.level.margin,.05);assert.ok(Math.abs(f.factors.reduce((v,x)=>v+x.weight,0)-1)<1e-9);
assert.notEqual(trainingForecast(S,{...o,p:2}).overall.value,f.overall.value);
assert.notEqual(trainingForecast(S,{...o,epochs:3}).overall.value,f.overall.value);
assert.ok(trainingForecast(S,{...o,lr:20,prec:'fp8',batch:32}).risk>f.risk);
assert.notEqual(trainingForecast(S,{...o,data:['dirty']}).overall.value,f.overall.value);
assert.notEqual(trainingForecast(S,{...o,purpose:'codigo'}).overall.value,f.overall.value);
assert.notEqual(trainingForecast(S,{...o,arch:'moe',act:.25}).overall.value,f.overall.value);
assert.ok(trainingForecast(S,{...o,ctx:16,ck:10}).overall.value>f.overall.value);
assert.ok(trainingForecast(S,{...o,ctx:16,ck:10}).mem>f.mem);
assert.equal(trainingForecast(S,{...o,ctx:16,ck:10}).checkpoint,10);
assert.equal(trainingForecast(S,{...o,purpose:'video',data:['dirty']}).needMedia,true);
for(const opts of [o,{...o,arch:'multimodal',purpose:'video'},{...o,purpose:'codigo',lr:10,epochs:2},{...o,p:.2,data:['dirty']}]){
 const predicted=trainingForecast(S,opts);const r=L.startTraining(S,opts);assert.ok(r.ok,r.msg);
 r.t.done=r.t.total;assert.ok(L.trainCtl(S,r.t.id,'parar').ok);
 const m=S.models.at(-1), actual=overallBenchmark(m.s);
 assert.ok(actual>=predicted.overall.low&&actual<=predicted.overall.high,[actual,predicted.overall]);
 for(const [k,v] of Object.entries(predicted.domains))if(v)assert.ok(m.s[k]>=v.low&&m.s[k]<=v.high,k);
 assert.equal(benchmarkScores(S,true).find(x=>x.id==='own:'+m.id).overall,actual);
}
page=laboratorio.render(G,'Treinar');
const card=page.querySelector('.forecast-card');assert.ok(card);
assert.ok(card.textContent.includes('Margem ±5%'));
assert.equal(card.querySelectorAll('.forecast-choice').length,0);
const seg=card.querySelectorAll('.forecast-segment');assert.ok(seg.length>=8);
const selectors=card.querySelectorAll('.forecast-selector');assert.equal(selectors.length,2);
selectors[0].events.change({target:{value:'epochs'}});
assert.equal(G.form['forecast.factor'],'epochs');assert.ok(card.querySelectorAll('.forecast-detail')[0].textContent.includes('Épocas'));
G.form['tr.p']=3;
page.querySelectorAll('[data-live-readout]').forEach(x=>x._refreshReadout?.());
assert.ok(page.querySelector('.forecast-card').textContent.includes('Épocas'));
assert.equal(G.form['forecast.factor'],'epochs');
console.log('Três níveis, sem dados/GPU, margens e notas reais, sensibilidade, oito domínios e painel interativo: OK');
