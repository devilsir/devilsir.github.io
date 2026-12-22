import assert from "node:assert/strict";
import {REGIONS} from "../js/data.js";
import {RouteGuide} from "../js/navigation.js";
import {ExplorationEngine} from "../js/exploration.js";
import {TowerEngine} from "../js/tower.js";
import {generateTowerFloor,validateTowerFloor} from "../js/tower_generator.js";

import {createNewState, saveGame, loadGame} from "../js/state.js";
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const save=createNewState("lucas");
save.position={x:543,y:852};
save.flags.openingPriority="care";
saveGame(save);
const restored=loadGame();
assert.deepEqual(restored.position,save.position);
assert.equal(restored.flags.openingPriority,"care");
const errors=[];
function check(ok,context){ if(!ok) errors.push(context); }
const world=Object.create(ExplorationEngine.prototype);
world.world={w:2172,h:1629};
world.callbacks={};
let routes=0;
for (const r of REGIONS) {
  const state={flags:{openingPriority:"care"},talkedNpcs:[],defeated:{[r.key]:[]},regionIndex:r.id,openedChests:[],inspectedAltars:[],tower:{unlocked:true}};
  world.getState=()=>state;
  world.buildEntities();
  const start=world.findSafeSpawn(r.id);
  const g=new RouteGuide(world.world,r.id?8:6,(x,y)=>!world.collides({x,y},r.id));
  function verify(pos,goal) {
    const path=g.route(pos,goal);
    const end=path.at(-1);
    check(end && Math.hypot(end.x-goal.x,end.y-goal.y)<100 && path.every((p,i)=>g.clearLine(path[i-1] || pos,p)),[r.key,goal.id]);
    // Simulate the same substeps and proximity checks used by the browser.
    state.position={...pos};
    state.settings={keys:{},reducedMotion:true};
    Object.assign(world,{guide:g,keys:new Set(),camera:{x:0,y:0},canvas:{width:390,height:600},dust:[],frame:0});
    world.setClickTarget(goal);
    for(let t=0;t<1300 && world.target;t++)world.update(.032);
    check(world.nearEntity===goal,[r.key,goal.id,"walk",Math.round(Math.hypot(state.position.x-goal.x,state.position.y-goal.y))]);
    routes++;
    return state.position;
  }
  for(const e of world.entities.filter(e=>e.type!=="encounter")) verify(start,e);
  if(!r.id)assert.equal(world.objectiveTarget().id,"npc");
  state.talkedNpcs.push(r.key);
  let pos=start;
  for(const id of ["normal","miniboss","boss1","boss2","portal"]) {
    world.buildEntities();
    const goal=world.objectiveTarget();
    assert.equal(goal.id,id);
    pos=verify(pos,goal);
    state.defeated[r.key].push(id);
  }
}
const types={};
const count=Number(process.argv[2]||50);
for(let i=1;i<=count;i++){
  const seed="TESTE-"+i;
  const floor=generateTowerFloor({runSeed:seed,floor:i%30+1,route:"lucas",difficulty:1});
  const engine=Object.create(TowerEngine.prototype);
  engine.floor=floor;engine.world=floor.world;engine.position={...floor.spawn};
  engine.buildSpatialIndex();
  const o=floor.objective;
  types[o.id]??=[seed,floor.floor];
  const targets=floor.entities.filter(e=>e.objective);
  const validation=validateTowerFloor(floor);
  check(validation.valid,[i,validation.errors]);
  check(o.id==="explore" || targets.length===o.targets,[i,o.id,targets.length]);
  check(engine.isWalkable(engine.position.x,engine.position.y),[i,"spawn"]);
  const g=engine.guide=new RouteGuide(floor.world,16,(x,y)=>engine.isWalkable(x,y));
  for(const e of floor.entities) {
    check(!floor.entities.some(other=>other!==e&&Math.hypot(e.x-other.x,e.y-other.y)<140),[i,"overlap",e.id]);
    if(e.objective || e.type==="exit")check(g.route(engine.position,e).length,[i,"route",e.id]);
  }
  if(o.id==="runes"){
    const run={activatedObjectives:[]};let resets=0,accepted=0;
    engine.getState=()=>({tower:{activeRun:run},companions:{eliara:{},dagra:{}}});
    engine.callbacks={onObjective:result=>{if(result.reset)resets++;},onInteract:()=>accepted++};
    engine.audio={};engine.explored=new Set();
    const first=engine.objectiveTarget();
    engine.collect(first);
    save.gameMode="tower";
    save.tower.activeRun={...run,seed,floor:floor.floor,floorSeed:floor.floorSeed};
    saveGame(save);
    const resumed=loadGame().tower.activeRun;
    assert.deepEqual(resumed.currentObjective.sequence,o.sequence);
    assert.equal(resumed.currentObjective.progress,1);
    assert.deepEqual(resumed.activatedObjectives,[first.id]);
    const wrong=targets.find(e=>!e.hidden&&e!==engine.objectiveTarget());
    engine.collect(wrong);
    assert.equal(resets,1);assert.equal(accepted,1);assert.equal(run.currentObjective.progress,0);
    assert.ok(targets.every(e=>!e.hidden));
    for (const index of o.sequence) {
      const current=engine.objectiveTarget();
      assert.equal(current.index,index);engine.collect(current);
    }
    assert.equal(engine.objectiveTarget().type,"exit");
    assert.ok(run.currentObjective.completed);
  }
}
console.log({routes,floors:count,types,failures:errors.length,examples:errors.slice(0,12)});
assert.equal(errors.length,0);

