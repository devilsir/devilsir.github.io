import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return{url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const I=await import('../src/sim/infra.js'),{newGame}=await import('../src/sim/state0.js'),{parse,serialize}=await import('../src/sim/save.js'),{MODULES,KITS}=await import('../src/data/hardware.js'),{allSandboxOptions}=await import('../src/sim/sandbox-actions.js'),{stationRoster}=await import('../src/sim/stations.js'),{createRoutineEngine}=await import('../src/render/npc-routines.js'),{Lote}=await import('../src/render/lote.js'),{BUILD,dados}=await import('../src/render/models3d.js'),{fencePlan,fenceLocalPlan}=await import('../src/data/fence-shapes.js');
const S=newGame({mode:'sandbox',cash:1e9,sandbox:allSandboxOptions(true),seed:13}),st=S.sites[0];st.mods=[];st.w=16;st.h=14;st.up=1;st.sub=1;st.patio=8;S.clockPaused=true;
const put=(t,x,y,r=0,f=0)=>{assert.ok(I.place(S,st,t,x,y,r,f).ok,t);return st.mods.at(-1);};
const desk=put('mesa',4,4);const c=I.center(desk),initial={...desk},before=S.cash,hr=S.hour,roster=stationRoster(S);
const E=createRoutineEngine();E.prepare(S);const old=E.map(st,0),out=process.env.TURN_PREVIEW;const seat=[...old.seats.values()].find(q=>q.key.startsWith(desk.id+':')),worker=Object.values(E.records(S))[0];assert.ok(seat&&worker);Object.assign(worker,{floor:0,phase:'seated',seat:seat.key,pos:[seat.p.x,seat.p.z],angle:seat.ry});
if(out)mkdirSync(out,{recursive:true});
function capture(m,id){if(!out)return;const k=new Lote(),d=dados(m.id);if(m.t.startsWith('barreira'))d.fencePaths=fenceLocalPlan(m,st.mods);const [x,z]=I.center(m);k.em(0,0,0,-m.r*Math.PI/2,0,0,k=>BUILD[m.t](k,d));const buf=k.buf.op;writeFileSync(out+'/'+id+'.json',JSON.stringify({xyz:buf.p,idx:buf.i,col:buf.c||[],center:[x,z],rotation:m.r,dims:I.dims(m.t,m.r),type:m.t}));}
capture(desk,'desk0');
for(let i=1;i<=4;i++){assert.ok(I.rotateMod(S,st,desk.id).ok);assert.equal(desk.r,i%4);assert.deepEqual(I.center(desk),c);assert.equal(S.cash,before);assert.equal(S.hour,hr);assert.deepEqual(stationRoster(S),roster);E.prepare(S);if(i===1){assert.notEqual(E.map(st,0),old);assert.equal(worker.phase,'stand');assert.equal(worker.seat,null);assert.ok(E.map(st,0).nav.custo(...worker.pos)<90);}capture(desk,'desk'+i);}
assert.deepEqual(desk,initial);
const block=put('planta',4,3),state=JSON.stringify(desk);assert.ok(!I.rotateMod(S,st,desk.id).ok);assert.equal(JSON.stringify(desk),state);st.mods=st.mods.filter(m=>m!==block);
const wall=put('mesa',0,0);assert.ok(!I.rotateMod(S,st,wall.id).ok);assert.equal(wall.x,0);
const front=put('mesa',8,12);assert.ok(!I.rotateMod(S,st,front.id).ok,'doorway overlaps new rotation');
for(const f of [-1,1,'r','p']){const m=put(f==='r'||f==='p'?'solar':'mesa',2,4,0,f);const center=I.center(m);for(let i=0;i<4;i++)assert.ok(I.rotateMod(S,st,m.id).ok);assert.equal(m.f,f);assert.deepEqual(I.center(m),center);}
const gate=put('barreira_l',1,8,0,'p'),a=put('barreira',2,8,0,'p'),b=put('barreira',1,9,0,'p');const plan=fencePlan(gate,st.mods);for(let i=0;i<4;i++){assert.ok(I.rotateMod(S,st,gate.id).ok);capture(gate,'barrier'+i);assert.deepEqual(fencePlan(gate,st.mods),plan);}
const bench=put('bancada',9,5),assembled=I.assemble(S,structuredClone(KITS[0].parts));assert.ok(assembled.ok);assert.ok(I.install(S,assembled.server.id,st.id,bench.id).ok);const server=st.servers[0],snapshot=JSON.stringify(server);assert.ok(I.rotateMod(S,st,bench.id).ok);assert.equal(JSON.stringify(server),snapshot);assert.ok(!I.removeMod(S,st,bench.id).ok);
assert.ok(I.rotateMod(S,st,desk.id).ok);const reloaded=parse(serialize(S)),m2=reloaded.sites[0].mods.find(m=>m.id===desk.id);assert.deepEqual(m2,desk);assert.deepEqual(I.center(m2),c);
const sale=put('planta',7,7),refund=I.resaleModule(sale),cash=S.cash;assert.ok(I.removeMod(S,st,sale.id).ok);assert.equal(S.cash,cash+refund);assert.ok(!I.removeMod(S,st,sale.id).ok);assert.equal(S.cash,cash+refund);
class El{constructor(tag,txt=''){this.tagName=tag;this.txt=txt;this.children=[];this.attrs={};this.style={};this.events={};this.disabled=false;}setAttribute(k,v){this.attrs[k]=String(v);}appendChild(c){this.children.push(c);return c;}addEventListener(k,v){this.events[k]=v;}get textContent(){return this.txt+this.children.map(c=>c.textContent).join('');}query(t){return this.children.flatMap(c=>[...(c.tagName===t?[c]:[]),...c.query(t)]);}click(){if(!this.disabled)this.events.click?.();}}
globalThis.Node=El;globalThis.document={createElement:t=>new El(t),createTextNode:t=>new El('#text',t),getElementById:()=>null};
const {moduleActions}=await import('../src/ui/module-actions.js');let moved=0,rotated=0,sold=0,confirm=false;
const panel=moduleActions(st,desk,{move:()=>moved++,rotate:()=>rotated++,sell:()=>sold++,confirmSale:()=>confirm}),buttons=panel.query('button');assert.deepEqual(buttons.map(b=>b.textContent),['Mover','Girar','Vender']);buttons[0].click();buttons[1].click();buttons[2].click();assert.deepEqual([moved,rotated,sold],[1,1,0]);confirm=true;buttons[2].click();assert.equal(sold,1);
assert.ok(moduleActions(st,bench,{move(){},rotate(){},sell(){}}).query('button')[2].disabled);
if(out)writeFileSync(out+'/controls.json',JSON.stringify({buttons:buttons.map(b=>b.textContent),refund:I.resaleModule(desk)}));
console.log('In-place rotation 4 directions, exact center, same ID/roster/state, all floors and barrier joins, collision/wall/door rejection, save, NPC nav and sale controls passed.');
