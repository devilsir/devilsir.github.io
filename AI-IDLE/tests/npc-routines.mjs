import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(id,c,n){if(id==='three')return{url:new URL('../vendor/three/three.module.js',import.meta.url).href,shortCircuit:true};return n(id,c);}});
const THREE=await import('three');
const {createRoutineEngine,floorNavigation,portalPoint}=await import('../src/render/npc-routines.js');
const {staffHomes,staffRoutinePlan,researchAssignments,researchAssignmentBonus}=await import('../src/sim/routines.js');
const {newGame,makePerson}=await import('../src/sim/state0.js');
const {place,layout}=await import('../src/sim/infra.js');
const {researchRate,labLevel}=await import('../src/sim/game.js');
const {deptPower}=await import('../src/sim/work.js');
const {has}=await import('../src/sim/core.js');
const {routeClear}=await import('../src/render/seat-access.js');
const {parse,serialize}=await import('../src/sim/save.js');
const {BUILD,dados}=await import('../src/render/models3d.js');
const {Lote}=await import('../src/render/lote.js');
const {pessoa,animar}=await import('../src/render/pessoas.js');
const {elevador,moveElevatorDoor}=await import('../src/render/blocos.js');
const {MODULES}=await import('../src/data/hardware.js');
const S=newGame({mode:'sandbox',seed:32,cash:1e8,allTech:true}),st=S.sites[0];st.mods=[];st.w=12;st.h=10;st.up=1;st.sub=1;S.hour=13;
const p=makePerson(S,'pesquisador',2);p.energy=80;S.staff.push(p);S.staff[0].energy=90;
assert.ok(place(S,st,'mesa',3,3,0,0).ok);assert.ok(place(S,st,'mesa',3,3,0,1).ok);
assert.ok(place(S,st,'labor',5,4,0,-1).ok);assert.ok(place(S,st,'cafe',4,6,0,0).ok);
assert.ok(place(S,st,'leitura',1,6,0,0).ok);assert.ok(place(S,st,'lazer',8,6,0,0).ok);
assert.equal(staffHomes(S).get(p.id).floor,1);
assert.equal(researchAssignments(S).get(p.id).floor,-1);
assert.equal(researchAssignmentBonus(S),.04);
const expected=(2+deptPower(S,'pesquisa','pes')*1.6+deptPower(S,'modelos','ml')*.3+labLevel(S)*.6)*(S.specBonus.pesquisa||1)*(has(S,'colab')?1.15:1);
assert.ok(Math.abs(researchRate(S)-expected*1.04)<1e-8,'research rate uses actual assigned capacity');
const E=createRoutineEngine();E.prepare(S);
assert.equal(Object.keys(E.records(S)).length,2);
let states=new Set();const run=(n=300)=>{for(let i=0;i<n;i++){
 E.tick(S,.12);const r=E.records(S)[p.id];states.add(r.phase+':'+r.floor);
 if(r.phase==='walk')assert.ok(E.map(st,r.floor).nav.custo(...r.pos)<90,JSON.stringify(r));
 assert.equal([-1,0,1].flatMap(f=>E.visible(S,st.id,f)).filter(([id])=>id===p.id).length,r.phase==='transfer'?0:1);
}};
run();assert.equal(E.records(S)[p.id].phase,'seated');assert.equal(E.records(S)[p.id].floor,1);
const prior=JSON.stringify(E.records(S)[p.id]);for(let f=-1;f<=1;f++){E.prepare(S);E.visible(S,st.id,f);}assert.equal(JSON.stringify(E.records(S)[p.id]),prior);
E.tick(S,0);assert.equal(JSON.stringify(E.records(S)[p.id]),prior);
S.research.active={id:'dados',pts:0,setback:0};run(500);const lab=E.records(S)[p.id];assert.equal(lab.floor,-1);assert.equal(lab.pose,'pesquisa');assert.equal(lab.phase,'seated');assert.ok(states.has('transfer:1')&&states.has('arrive:-1'));
const saved=parse(serialize(S)),E2=createRoutineEngine();E2.prepare(saved);assert.deepEqual(E2.records(saved)[p.id],lab);
p.energy=20;run(500);const rest=E.records(S)[p.id];assert.equal(rest.floor,0);assert.ok(['relaxa','bebe','leitura','joga'].includes(rest.pose));assert.equal(rest.phase,'seated');
const L=layout(S,st);assert.ok(L.rest>=12&&L.joy>=4);assert.equal(L.desks,2);
const {dailyStaff}=await import('../src/sim/work.js');
const noLeisure=parse(serialize(S)),withLeisure=parse(serialize(S));noLeisure.sites[0].mods=noLeisure.sites[0].mods.filter(m=>!['leitura','lazer'].includes(m.t));noLeisure.sites[0]._l=null;
for(const t of [noLeisure,withLeisure])for(const p of t.staff){p.energy=50;p.mood=50;}
dailyStaff(noLeisure);dailyStaff(withLeisure);
assert.ok(withLeisure.staff[0].mood>noLeisure.staff[0].mood,'new leisure produces real well-being effect');
p.energy=80;S.hour=13;run(500);assert.equal(E.records(S)[p.id].floor,-1);
for(let r=0;r<4;r++)for(const id of ['leitura','lazer','labor','mesa']){
 const l=new Lote(),d=dados(id);l.em(0,0,0,r*Math.PI/2,0,0,k=>BUILD[id](k,d));assert.ok(l.buf.op.p.every(Number.isFinite));assert.ok(d.assentos.length>=1);
 if(id==='leitura'||id==='lazer'){assert.ok(l.min.x>=-1.03&&l.max.x<=1.03&&l.min.z>=-1.03&&l.max.z<=1.03);}
}
for(let r=0;r<4;r++)for(const type of ['mesa','labor','leitura','lazer','reuniao']){
 const temp={...st,mods:[{id:'rot',t:type,x:4,y:3,r}],patio:0};
 const m=floorNavigation(temp,0),p=portalPoint(temp,m);assert.ok(p);
 for(const a of m.seats.values()){assert.ok(a.access,type+' rotation '+r);assert.ok(routeClear(m.nav,p,a.access.p));}
}
const patio={...st,mods:[{id:'patio-sofa',t:'sofa',x:1,y:4,r:0,f:'p'}],patio:5};
const yard=floorNavigation(patio,0);assert.ok(yard.seats.size===3);assert.ok([...yard.seats.values()].some(a=>a.access&&routeClear(yard.nav,[-1,1.7],a.access.p)),'courtyard via patio opening');
const mat=new THREE.MeshBasicMaterial(),R={op:mat,fo:mat,vd:mat,tl:mat,ext:mat,extFolha:mat,folha:mat,copa:mat};
for(const role of ['pesquisador','dev','comercial','tecnico','']){
 const g=pessoa(R,0x527591,[2,3,1],role,{v:5,workProps:true});assert.equal(g.userData.ossos.length,12);
 for(const pose of ['andar','pesquisa','leitura','joga','bebe','reuniao','conversa','digita']){
  for(let i=0;i<16;i++)animar(g,pose,i*.08,.08,{quadril:.47});
  const a=g.userData.malha.geometry;assert.ok(a.attributes.position.array.every(Number.isFinite));assert.equal(a.morphAttributes.position[0].count,a.attributes.position.count);
  assert.ok(g.userData.malha.morphTargetInfluences.every(Number.isFinite));
  assert.equal(g.userData.props.book.visible,pose==='leitura');assert.equal(g.userData.props.notes.visible,pose==='pesquisa');assert.equal(g.userData.props.cup.visible,pose==='bebe');
  assert.ok(g.userData.ossos.every(b=>b.position.toArray().every(Number.isFinite)));
 }
}
const extra=makePerson(S,'pesquisador',1);extra.energy=80;S.staff.push(extra);
assert.equal(researchAssignments(S).size,1,'one researcher per bench');assert.ok(place(S,st,'labor',1,3,0,-1).ok);assert.equal(researchAssignments(S).size,2);assert.equal(researchAssignmentBonus(S),.08);
const plans=staffRoutinePlan(S),keys=[...plans.values()].map(v=>v.key).filter(Boolean);assert.equal(new Set(keys).size,keys.length);
E.prepare(S);run(500);assert.equal(Object.keys(E.records(S)).length,3);assert.equal(E.records(S)[extra.id].phase,'seated');
const old=JSON.parse(serialize(S));delete old.S.visualRoutines;const migrated=parse(JSON.stringify(old));assert.deepEqual(migrated.visualRoutines,{});
const elevator=elevador(R,st,S.company.color);moveElevatorDoor(elevator,true,.25);assert.ok(elevator.userData.open>.9);const q=elevator.userData.open;moveElevatorDoor(elevator,false,0);assert.equal(elevator.userData.open,q);moveElevatorDoor(elevator,false,.25);assert.ok(elevator.userData.open<.1);
console.log('Rotina, mudança de andares, um único ator, pausa, save, laboratório, lazer e malhas/poses verificados.');
