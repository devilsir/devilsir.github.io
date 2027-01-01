import assert from 'node:assert/strict';
import {newGame} from '../src/sim/state0.js';
import {startTraining,trainCtl,trainingInputs,trainingOutcome,trainingEstimate,planSpec,publish,retire} from '../src/sim/lab.js';
import {trainingForecast} from '../src/sim/training-forecast.js';
import {rent} from '../src/sim/infra.js';
import {parse,serialize} from '../src/sim/save.js';
import {familyName,ownModelsNewest,ownModelRetired} from '../src/sim/model-versions.js';
const S=newGame({mode:'sandbox',startDate:'2024-03-01',cash:1e9,allTech:true,seed:42});
S.research.done.push('forecast1','forecast2','forecast3');
assert.ok(rent(S,'a80',8).ok);
const d=(id,src,extra={})=>({id,src,n:id,tok:5,q:.8,dup:.05,div:.7,mix:{ling:.4,cod:.4,fac:.2},pii:0,contam:0,risk:0,...extra});
S.datasets.push(d('WEB','web'),d('CODE','codigo'),d('SCIENCE','ciencia'),d('POST','humanos',{human:1}),d('PROCESS','livros',{work:2}),d('EMPTY','livros',{tok:0}));
const base={n:'Aurora',p:1,act:.15,arch:'denso',purpose:'geral',epochs:1,lr:3,batch:512,ctx:4,prec:'bf16',where:'cloud',ck:5,data:['WEB','CODE']};
let tr=startTraining(S,base);assert.ok(tr.ok);tr.t.done=tr.t.total;assert.ok(trainCtl(S,tr.t.id,'parar').ok);
const first=S.models.at(-1);
tr=startTraining(S,{...base,n:'  aurora  '});assert.ok(tr.ok);tr.t.done=tr.t.total;assert.ok(trainCtl(S,tr.t.id,'parar').ok);
const v2=S.models.at(-1);assert.equal(v2.ver,'v2');
const inputs=trainingInputs(S,{...base,data:['WEB','WEB','PROCESS','POST','missing','EMPTY']});assert.equal(inputs.tok,5);assert.deepEqual(inputs.data,['WEB']);
const small=planSpec({...base,p:.1,arch:'moe',act:.03});assert.ok(small.a>0);
const f=trainingForecast(S,base);
for(const id of ['capacity','architecture','volume','quality','purpose','mix','context','epochs','lr'])assert.ok(f.factors.find(x=>x.id===id).alternatives.length,id);
assert.ok(f.factors.find(x=>x.id==='capacity').sensitivity>0);
assert.ok(f.factors.find(x=>x.id==='epochs').sensitivity>0);
assert.ok(f.factors.find(x=>x.id==='lr').sensitivity>0);
assert.ok(f.factors.find(x=>x.id==='purpose').sensitivity>0);
assert.ok(f.factors.find(x=>x.id==='context').sensitivity>0);
assert.ok(f.factors.find(x=>x.id==='batch').operational);
assert.equal(f.factors.find(x=>x.id==='identity').weight,0);
assert.equal(f.factors.find(x=>x.id==='checkpoint').weight,0);
assert.ok(Math.abs(f.factors.reduce((n,x)=>n+x.weight,0)-1)<1e-8);
const bigger={...base,ctx:32};
const big=trainingForecast(S,bigger);assert.ok(big.domains.rob.value>f.domains.rob.value);assert.ok(big.domains.fac.value>f.domains.fac.value);assert.ok(big.mem>f.mem);
assert.equal(trainingForecast(S,{...base,n:'Outro',brand:{logo:'sol',color:'#ff0000'}}).overall.value,f.overall.value);
assert.equal(trainingForecast(S,{...base,ck:20}).overall.value,f.overall.value);
const legacy=trainingInputs(S,bigger);delete legacy.sp.contextVersion;
const legacyShort=trainingInputs(S,base);delete legacyShort.sp.contextVersion;
assert.deepEqual(trainingOutcome(S,legacy).s,trainingOutcome(S,legacyShort).s);
const saved=parse(serialize(S));assert.deepEqual(saved.models[0].s,first.s);
class El{
 constructor(tag,text=''){this.tagName=tag.toUpperCase();this.txt=text;this.className='';this.children=[];this.attrs={};this.dataset={};this.style={};this.events={};this.hidden=false;this.value='';this.parent=null;this.open=false;this.disabled=false;this.checked=false;}
 setAttribute(k,v){this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(v);}
 appendChild(c){c.parent=this;this.children.push(c);return c;}
 append(...c){c.forEach(x=>this.appendChild(x));}
 replaceChildren(...c){this.children=[];this.append(...c);}
 addEventListener(k,f){this.events[k]=f;}
 get textContent(){return this.txt+this.children.map(c=>c.textContent).join('');}
 set textContent(v){this.txt=String(v);this.children=[];}
 matches(s){return s[0]==='.'?this.className.split(' ').includes(s.slice(1)):s[0]==='['?Object.hasOwn(this.attrs,s.slice(1,-1)):s.toUpperCase()===this.tagName;}
 querySelectorAll(s){return this.children.flatMap(c=>[...(c.matches(s)?[c]:[]),...c.querySelectorAll(s)]);}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
 click(){this.events.click?.({target:this});}
}
globalThis.Node=El;globalThis.document={createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null,activeElement:null};globalThis.requestAnimationFrame=()=>0;
const {laboratorio}=await import('../src/ui/panelsB.js');
const {modelFamilies,trainingDataPicker,selectedPretrain,trainingNamePicker,trainingModelName}=await import('../src/ui/training-selection.js');
const G={S,form:{'tr.n':'Nome reservado',trData:['WEB','WEB','missing','POST']},rerender(){},go(){}};
assert.equal(modelFamilies(S).length,1);assert.equal(modelFamilies(S)[0][0],familyName('Aurora'));
assert.deepEqual(selectedPretrain(G).ids,['WEB']);
let picker=trainingDataPicker(G),cat=picker.querySelector('select');
cat.events.change({target:{value:'codigo'}});
assert.ok(picker.textContent.includes('CODE'));assert.ok(!picker.textContent.includes('WEB'));
picker.querySelectorAll('button').find(b=>b.textContent==='Selecionar visíveis').click();
assert.deepEqual(G.form.trData,['WEB','CODE']);
picker=trainingDataPicker(G);picker.querySelectorAll('button').find(b=>b.textContent==='Selecionar todos aptos').click();
assert.deepEqual(G.form.trData,['WEB','CODE','SCIENCE']);
picker=trainingDataPicker(G);picker.querySelectorAll('button').find(b=>b.textContent==='Limpar seleção').click();assert.deepEqual(G.form.trData,[]);
picker=trainingDataPicker(G);picker.querySelectorAll('button').find(b=>b.textContent==='Selecionar todos aptos').click();
const namePicker=trainingNamePicker(G);namePicker.querySelector('select').events.change({target:{value:familyName('Aurora')}});
assert.equal(familyName(trainingModelName(G)),familyName('Aurora'));assert.equal(G.form['tr.n'],'Nome reservado');
const page=laboratorio.render(G,'Treinar'),card=page.querySelector('.forecast-card');
assert.ok(card&&card.querySelectorAll('.forecast-choice').length===0);assert.ok(page.querySelectorAll('.training-help-button').some(b=>b.attrs['aria-label']==='Ajuda: Família do modelo'));assert.ok(card.querySelectorAll('.training-help-button').some(b=>b.attrs['aria-label']==='Ajuda: Influência estimada dos ajustes'));
assert.equal(card.querySelectorAll('.forecast-selector').length,2);
assert.ok(card.querySelectorAll('.forecast-selector')[0].textContent.includes('Janela de contexto'));
assert.ok(card.querySelectorAll('.forecast-selector')[1].textContent.includes('0,0%'));
card.querySelectorAll('.forecast-selector')[0].events.change({target:{value:'context'}});
assert.match(card.querySelector('.forecast-detail').textContent,/Janela de contexto/);
const hour=S.hour;G.form.trData=['WEB'];page.querySelectorAll('[data-live-readout]').forEach(x=>x._refreshReadout?.());assert.equal(S.hour,hour);assert.ok(page.textContent.includes('5,00 bi tokens'));G.form.trData=['WEB','CODE','SCIENCE'];page.querySelectorAll('[data-live-readout]').forEach(x=>x._refreshReadout?.());assert.ok(page.textContent.includes('15,00 bi tokens'));
const beforeTrain=S.trainings.length;page.querySelectorAll('button').find(b=>b.textContent==='Iniciar treinamento').click();assert.ok(S.trainings.length>beforeTrain);
const task=S.trainings[0];assert.equal(familyName(task.sp.n),familyName('Aurora'));task.done=task.total;assert.ok(trainCtl(S,task.id,'parar').ok);
assert.equal(S.models.at(-1).ver,'v3');assert.equal(S.models[0].ver,'v1');
const back=trainingNamePicker(G);back.querySelector('select').events.change({target:{value:'new'}});assert.equal(trainingModelName(G),'Nome reservado');
// Models selector sorts chronology, not family version number, and never changes a selected ID.
const chronological=S.models.slice();S.hour+=24;
const newer=startTraining(S,{...base,n:'Zeta'});assert.ok(newer.ok);newer.t.done=newer.t.total;assert.ok(trainCtl(S,newer.t.id,'parar').ok);
const z=S.models.at(-1);assert.equal(z.ver,'v1');
assert.equal(ownModelsNewest(S)[0].id,z.id);assert.deepEqual(ownModelsNewest(S).slice(1).map(x=>x.id),chronological.slice().reverse().map(x=>x.id));
const MG={S,form:{},rerender(){},go(){}};
let modelPage=laboratorio.render(MG,'Modelos');
const modelSelect=()=>modelPage.querySelectorAll('select').find(x=>x.attrs['aria-label']==='labM');
assert.equal(MG.form.labM,z.id);assert.equal(modelSelect().querySelectorAll('option')[0].value,z.id);
modelSelect().events.change({target:{value:first.id}});assert.equal(MG.form.labM,first.id);
S.hour+=24;chronological[1].versionAt=S.hour;
modelPage=laboratorio.render(MG,'Modelos');assert.equal(modelSelect().querySelectorAll('option')[0].value,chronological[1].id);assert.equal(MG.form.labM,first.id);
assert.ok(!retire(S,first.id).ok);assert.equal(ownModelRetired(first),false);
assert.ok(publish(S,z.id,{access:['app'],lic:'prop'}).ok);assert.ok(retire(S,z.id).ok);assert.equal(ownModelRetired(z),true);
modelPage=laboratorio.render(MG,'Modelos');assert.match(modelSelect().querySelectorAll('option').find(x=>x.value===z.id).textContent,/\(desativado\)/);
assert.ok(!modelSelect().querySelectorAll('option').find(x=>x.value===first.id).textContent.includes('(desativado)'));
assert.equal(ownModelRetired(parse(serialize(S)).models.find(m=>m.id===z.id)),true);
assert.ok(publish(S,z.id,{access:['app'],lic:'prop'}).ok);assert.equal(ownModelRetired(z),false);
assert.ok(retire(S,z.id).ok);
const legacyModels=JSON.parse(serialize(S));for(const m of legacyModels.S.models){delete m.retired;delete m.versionAt;}
legacyModels.S.models.reverse();const migrated=parse(JSON.stringify(legacyModels));
assert.equal(ownModelsNewest(migrated)[0].id,z.id);assert.equal(ownModelRetired(migrated.models.find(m=>m.id===z.id)),true);
assert.equal(ownModelRetired(migrated.models.find(m=>m.id===first.id)),false);
const ambiguous={published:false,derivedFrom:first.id,pubAt:10,born:12};assert.equal(ownModelRetired(ambiguous),false);
console.log('Model chronology, stable manual selection, retirement vs private, re-publication and migration: passed');
console.log('Training data category and bulk actions, stale/duplicate IDs, local sensitivities and context cost, old saves, clean selectable bars, model family selection and v3 preservation: passed');
