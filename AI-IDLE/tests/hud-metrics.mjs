import assert from 'node:assert/strict';
import {newGame} from '../src/sim/state0.js';
import {step} from '../src/sim/game.js';
import {parse,serialize} from '../src/sim/save.js';
import {hudMetrics,sampleHudMetrics,evolveUserPlans} from '../src/sim/hud-metrics.js';
import {createProduct,onTaskDone,dailyProducts,closeProduct,makeViral,currentUsers} from '../src/sim/market.js';
import {makeTask,decideTask} from '../src/sim/work.js';
const S=newGame({seed:42,mode:'sandbox',cash:1e8,allTech:true,startDate:'2024-06-01'});
const p=createProduct(S,'chatbot','mkt:gpt4o','Teste').product;
assert.ok(p);
onTaskDone({S,t:{kind:'product',ref:p.id,bugs:0}});
assert.ok(currentUsers(S)>0);
let m=hudMetrics(S);
assert.equal(m.base,0);assert.equal(m.up,null);assert.equal(m.gained,currentUsers(S));assert.equal(m.lost,0);
S.tasks=[];
step(S,24);
m=hudMetrics(S);
assert.ok(m.base>0);
assert.ok(m.gained>0&&m.lost>0);assert.notEqual(m.gained,m.lost);assert.equal(m.gained-m.lost,currentUsers(S)-m.base);
assert.equal(m.window,24);
const saved=parse(serialize(S));assert.deepEqual(hudMetrics(saved),m);
const old=JSON.parse(serialize(S));delete old.S.hudMetrics;
const migrated=parse(JSON.stringify(old));assert.equal(hudMetrics(migrated).gained,0);assert.equal(hudMetrics(migrated).lost,0);assert.equal(hudMetrics(migrated).base,currentUsers(S));
const oldUsers=currentUsers(S),gainBefore=m.gained;
makeViral(S);assert.equal(hudMetrics(S).gained-gainBefore,currentUsers(S)-oldUsers);
const lostBefore=hudMetrics(S).lost,usersBefore=currentUsers(S);
p.state='pausa';assert.equal(currentUsers(S),0);assert.equal(hudMetrics(S).lost,lostBefore);
p.state='ativo';assert.equal(hudMetrics(S).lost,lostBefore);
assert.ok(closeProduct(S,p.id).ok);assert.equal(hudMetrics(S).lost-lostBefore,usersBefore);
const task=makeTask(S,{kind:'job',t:'Teste',k:'sof',dom:'cod',dif:1,u:[1,1,1,1],pay:100,due:S.hour+100});S.tasks.push(task);task.by=[S.staff[0].id];S.staff[0].task=task.id;
assert.equal(hudMetrics(S).active,1);task.wait='aprovar';assert.equal(hudMetrics(S).active,0);
assert.ok(decideTask(S,task.id,'entregar').ok);assert.equal(hudMetrics(S).delivered,1);
step(S,24);assert.equal(hudMetrics(S).delivered,0);assert.equal(hudMetrics(S).gained,0);assert.equal(hudMetrics(S).lost,0);
const all={free:{on:true},basic:{on:true},pro:{on:true}};
const pure=evolveUserPlans({free:1000,basic:500,pro:0},all,0,0,.1,.1);
assert.equal(pure.gained,0);assert.equal(pure.lost,0);
const both=evolveUserPlans({free:1000,basic:500,pro:100},all,100,.1,.01,.01);assert.ok(both.gained>0&&both.lost>0);
assert.equal(Object.values(both.next).reduce((a,b)=>a+b,0)-1600,both.gained-both.lost);
const disabled=evolveUserPlans({free:500,basic:500,pro:500},{free:{on:false},basic:{on:false},pro:{on:false}},100,.1,.01,.01);
assert.equal(Object.values(disabled.next).reduce((a,b)=>a+b,0)-1500,disabled.gained-disabled.lost);
class El{
 constructor(tag,text=''){this.txt=text;this.children=[];this.attrs={};this.dataset={};this.style={};this.className='';this.tagName=tag;}
 setAttribute(k,v){this.attrs[k]=v;}
 getAttribute(k){return this.attrs[k];}
 appendChild(c){this.children.push(c);return c;}
 get textContent(){return this.txt+this.children.map(x=>x.textContent).join('');}
 set textContent(v){this.txt=v;this.children=[];}
}
globalThis.Node=El;globalThis.document={createElement:t=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null};
const {createHudReadouts}=await import('../src/ui/hud-metrics.js');
const hud=createHudReadouts(),u=new El('button'),j=new El('button');hud.bindUsers(u);hud.bindTasks(j);
hud.update(saved,currentUsers(saved),saved.stat.jobsOk);
assert.match(hud.userLine.textContent,/↑.*%↓.*%/);
assert.match(u.attrs['aria-label'],/cancelamentos\/perdas/);
assert.match(j.attrs['aria-label'],/Tempo operacional/);
assert.match(hud.taskLine.textContent,/\(0\).*\/24h/);
const children=hud.userLine.children.slice();hud.update(saved,currentUsers(saved),saved.stat.jobsOk);assert.deepEqual(hud.userLine.children,children);
console.log('HUD: actual user acquisition and churn, migration, viral, closure, pause, deliveries, rolling window, old saves and stable DOM: passed');
