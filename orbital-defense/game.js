/* ORBITAL! Defense — regras da batalha.
   Dados em js/units.js e js/content.js, desenho em js/render.js, telas em js/ui.js. */
const $=id=>document.getElementById(id)
const canvas=$('gameCanvas'),gameStage=$('gameStage')

const W=1280,H=720
const laneY=[150,255,360,465,570]
const laneSpeed=[1.35,1.18,1,.86,.74]
const gridX=[300,410,520,630,740,850,960]
const sun={x:112,y:360,r:74}
const BALANCE={towerDamage:1.05,towerHp:1.05,enemySpeed:.94,enemyContact:.95,mainSunInterval:10,mainSunEnergy:75,miniSunEnergy:40,venusSplashRadius:145,venusSplashDamage:.68}
const ENERGY_MAX=9999,ORB_LIFE=25,UNDO_MS=8000,LEAN_LIMIT=7
const CHECKPOINTS=[.20,.52,.84]
const FREE_CHARGES={flare:1,freeze:1,shift:2,slingshot:1,eclipse:1,supernova:1,meteor:0,repair:0,surge:0,storm:0,guard:0}
const NO_MOON=['miniSun','gravity','probe','belt']

/* ---------- estado ---------- */
let selected='mercury',energy=520,health=8,initialHealth=8,waveIndex=0
let running=false,paused=false,gameOver=false,gameStarted=false,phaseCompletePending=false
let gameMode='campaign',endlessRound=1,randomModifier=null,orbitConfig={e:.45,v:1,bonus:false}
let defenders=[],enemies=[],projectiles=[],energyOrbs=[],spawnQueue=[]
let spawnTimer=0,waveSpawned=0,waveTotal=0,orbTimer=0,saveTimer=0,uiTimer=0
let checkpointIndex=0,checkpointStates=[null,null,null],checkpointInProgress=false,quizSession=null
let pendingSuperboss=null,penaltyBossActive=false
let powerCharges={...FREE_CHARGES},powerMode=null
let simTime=0,sunAppear=0,globalFreeze=0,temporaryBuff=0,cinematic=0,slowMotion=0,speedScale=1
let selectedTower=null,pendingSale=null,hoverCell=null,hoverEnemy=null,keyboardCell={lane:2,col:0}
let runStats=newRunStats(),runKey='',nextEntityId=1,phaseElapsedMs=0
let tutorialStep=0,tutorialDone=false
let last=performance.now(),fps=60
const debugState={invincible:false,hitboxes:false,fps:false,slow:false}

function newRunStats(){return {kills:0,score:0,correct:0,superbosses:0,barriersLost:0,types:[],energyCollected:0,answers:[],checkpointAttempts:{},checkpointScore:0,drops:[],powersUsed:[],coinsEarned:0}}
const newRunKey=()=>`${Date.now()}-${Math.random().toString(36).slice(2,10)}`
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const isBoss=e=>e.isSuperboss||BOSS_TYPES.includes(e.type)
const addEnergy=n=>{energy=Math.max(0,Math.min(ENERGY_MAX,energy+n))}
function showToast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(showToast.t);showToast.t=setTimeout(()=>t.classList.remove('show'),2200)}
function setPaused(value){paused=value;Interface.play()}

function difficultyStats(){return ({student:{hp:.8,speed:.85,energy:1.15,health:12},standard:{hp:1,speed:1,energy:1,health:8},expert:{hp:1.3,speed:1.1,energy:.8,health:6}})[Progress.data.settings.difficulty]||{hp:1,speed:1,energy:1,health:8}}

/* ---------- liberação de construções ---------- */
function unitUnlockStage(id){return Content.unitUnlockStages[id]??99}
function isUnlocked(id){
 if(id==='jupiter'&&waveIndex===0&&gameMode==='campaign')return checkpointIndex>=1||Progress.data.unlocked>1
 return unitUnlockStage(id)<=Math.max(0,(Progress.data.unlocked||1)-1)
}
function canPlace(id){return !!unitDefs[id]&&isUnlocked(id)&&!(randomModifier==='noSun'&&id==='miniSun')}
const deckUnits=()=>Object.keys(unitDefs).filter(canPlace)
const openLanes=()=>randomModifier==='inner'?waves[waveIndex].lanes.filter(l=>l<2):waves[waveIndex].lanes

/* ---------- atributos ---------- */
function nearby(d,type,radius=175){return defenders.some(n=>n!==d&&n.type===type&&dist(n,d)<=radius)}
function towerSynergies(d){return Content.synergies.filter(s=>s.a===d.type?(s.b==='moon'?!!d.moon:nearby(d,s.b)):s.b===d.type&&nearby(d,s.a))}
const BRANCH_MULTIPLIERS=new Set(['damage','rate','range','hp','energy','area','burnDps','fracture','shield','vulnerability','rear','ring','allyRate','collectorSpeed','energyBonus'])
function scaleBranch(base,level){
 const power=level>=2?1.45:1,out={}
 for(const [key,value] of Object.entries(base)){
  if(typeof value!=='number')out[key]=value
  else if(key==='jumps'||key==='pierces')out[key]=Math.max(1,Math.round(value+level-1))
  else if((key==='slow'||key==='field')&&value<1)out[key]=Math.max(.08,1-(1-value)*power)
  else if(BRANCH_MULTIPLIERS.has(key))out[key]=1+(value-1)*power
  else out[key]=value*power
 }
 return out
}
function getBranch(d){const row=d.branch&&Content.branches[d.type]?.[d.branch==='a'?0:1];return row?scaleBranch(row[2],d.branchLevel||1):{}}
const LEVELS={damage:[1,1.22,1.48,1.78],rate:[1,.92,.84,.76],range:[1,1.05,1.10,1.15],hp:[1,1.25,1.55,1.9],energy:[1,1.25,1.5,1.8],barrier:[0,.07,.13,.18]}
function getTowerStats(tower,levelOverride=null){
 const u=unitDefs[tower.type],level=Math.max(1,Math.min(4,levelOverride||tower.level||1)),i=level-1,branch=getBranch(tower)
 let damage=u.damage*BALANCE.towerDamage*LEVELS.damage[i]*(branch.damage||1),rate=u.rate*LEVELS.rate[i]*(branch.rate||1),range=u.range*LEVELS.range[i]*(branch.range||1)
 if(Progress.has('precision')&&['mercury','pulsar'].includes(tower.type))damage*=1.15
 if(Progress.has('neutron')&&tower.type==='neutron')damage*=1.2
 if(Progress.has('gravity')&&['earth','gravity'].includes(tower.type))range*=1.2
 if(tower.type==='mars'&&nearby(tower,'miniSun'))damage*=1.2
 if(tower.type==='mercury'&&nearby(tower,'miniSun'))damage*=1.15
 if(tower.moon)range*=(tower.moon.branch==='b'?(tower.moon.branchLevel>=2?1.45:1.35):1.14+(tower.moon.level-1)*.04)*(Progress.has('moon')?1.08:1)
 const probes=defenders.filter(d=>d!==tower&&d.type==='probe'&&dist(d,tower)<=210)
 if(probes.length){range*=1.1;rate*=Math.min(1,...probes.map(d=>getBranch(d).allyRate||1))}
 if(orbitConfig.bonus)damage*=1.1
 if(temporaryBuff>0)damage*=1.15
 damage*=Expansion.stat('damage');rate*=Expansion.stat('rate');range*=Expansion.stat('range')
 return {
  level,damage,rate,range,branch,damageType:branch.type||u.damageType,
  maxHp:Math.round(u.hp*BALANCE.towerHp*LEVELS.hp[i]*(branch.hp||1)*(Progress.has('defense')?1.2:1)),
  energyValue:Math.round(BALANCE.miniSunEnergy*LEVELS.energy[i]*(branch.energy||1)*(Progress.has('economy')?1.2:1)*difficultyStats().energy*Expansion.stat('energy')),
  blockDamageMultiplier:Math.max(.23,(u.blockDamageMultiplier||1)-(u.kind==='barrier'?LEVELS.barrier[i]:0))
 }
}
const liveStats=new WeakMap()
const statsOf=d=>liveStats.get(d)||getTowerStats(d)

function getUpgradeCost(tower){
 const cost=unitDefs[tower.type].cost,level=tower.level||1,round=(k,least)=>Math.max(least,Math.round(cost*k/5)*5)
 if(level<4)return round([.72,1.02,1.34][level-1],25)
 if(!tower.branch)return round(1.62,35)
 return (tower.branchLevel||1)<2?round(1.95,45):0
}
function getMoonUpgradeCost(moon){
 const level=moon.level||1
 if(level<4)return [55,75,95][level-1]
 if(!moon.branch)return 120
 return (moon.branchLevel||1)<2?145:0
}
const refundOf=t=>Math.round(((t.spent??unitDefs[t.type].cost)+(t.moon?.spent||0))*.65)

/* ---------- melhorar e vender ---------- */
// Vale para torres e para a Lua: níveis 1–4, depois especialização 1–2.
function climb(item,branch){
 if((item.level||1)<4)item.level=(item.level||1)+1
 else if(!item.branch){item.branch=branch;item.branchLevel=1}
 else item.branchLevel=(item.branchLevel||1)+1
}
function payUpgrade(item,cost,branch){
 if(gameOver||pendingSale)return false
 if(randomModifier==='noUpgrades'){showToast('Este desafio não permite melhorias.');return false}
 if(!cost)return false
 if((item.level||1)>=4&&!item.branch&&!branch){showToast('Escolha uma das duas especializações.');return false}
 if(energy<cost){showToast('Energia insuficiente.');return false}
 energy-=cost;Expansion.invalidateUndo();return true
}
function upgradeSelectedTower(branch=null){
 const t=selectedTower;if(!t||!defenders.includes(t))return
 const cost=getUpgradeCost(t),before=getTowerStats(t);if(!payUpgrade(t,cost,branch))return
 t.spent=(t.spent??unitDefs[t.type].cost)+cost;climb(t,branch)
 const stats=getTowerStats(t);liveStats.set(t,stats)
 t.maxHp=stats.maxHp;t.hp=Math.min(stats.maxHp,t.hp+stats.maxHp-before.maxHp+stats.maxHp*.12);t.cooldown=Math.min(t.cooldown||0,stats.rate||0)
 FX.ring(t.x,t.y,'#ffe2a6',82,.6,4);FX.light(t.x,t.y,'#ffd890',220,.45);for(let i=0;i<12;i++)FX.ember(t.x+(Math.random()-.5)*60,t.y+22,'#ffd890',6,0,-70,1)
 AudioSystem.play('upgrade');tutorialEvent('upgrade');Interface.hud();Interface.deck();saveRun()
}
const moonHp=level=>Math.round(180*BALANCE.towerHp*LEVELS.hp[Math.max(0,Math.min(3,level-1))])
function upgradeMoon(host,branch=null){
 const moon=host?.moon;if(!moon)return
 const cost=getMoonUpgradeCost(moon);if(!payUpgrade(moon,cost,branch))return
 moon.spent=(moon.spent||unitDefs.moon.cost)+cost;climb(moon,branch)
 const old=moon.maxHp;moon.maxHp=moonHp(moon.level);moon.hp=Math.min(moon.maxHp,moon.hp+moon.maxHp-old)
 FX.ring(host.x,host.y,'#dfe6f5',74,.6,3);AudioSystem.play('upgrade');Interface.hud();saveRun()
}
function hideTowerPanel(){selectedTower=null;Interface.tower()}
function selectTower(d){selectedTower=d;Interface.tower();AudioSystem.play('click')}
function sellSelectedTower(){
 const t=selectedTower;if(pendingSale||!t||!defenders.includes(t)||gameOver)return
 pendingSale={tower:t,wasPaused:paused};setPaused(true);Interface.sale(t)
}
function closeSale(confirmed){
 if(!pendingSale)return
 const {tower,wasPaused}=pendingSale;pendingSale=null;Interface.sale(null)
 if(confirmed&&defenders.includes(tower)){
  const refund=refundOf(tower);addEnergy(refund);FX.burst(tower.x,tower.y,'#ffd890',18);FX.text(tower.x,tower.y-40,'+'+refund,'#ffd890',true)
  defenders=defenders.filter(d=>d!==tower);hideTowerPanel();Expansion.invalidateUndo()
 }
 setPaused(wasPaused);Interface.hud();Interface.deck();saveRun()
}

/* ---------- salvar e retomar ---------- */
function saveRun(){
 if(!Session.canSaveRun||gameOver||phaseCompletePending)return
 if(gameMode==='campaign')Progress.data.chapter=Math.min(7,waveIndex)
 Progress.data.resume=JSON.parse(JSON.stringify({version:2,waveIndex,energy,health,initialHealth,gameMode,endlessRound,randomModifier,orbitConfig,runStats,powerCharges,runKey,simTime,spawnQueue,spawnTimer,waveSpawned,waveTotal,checkpointIndex,checkpointStates,pendingSuperboss,penaltyBossActive,running,gameStarted,defenders,enemies,energyOrbs,selected,tutorialStep,tutorialDone,tutorialVersion:TutorialGuide.version,nextEntityId,phaseElapsedMs,quizSession:checkpointInProgress?quizSession:null,expansion:Expansion.exportState()}))
 Progress.persist()
}
function loadRun(){
 const r=Progress.data.resume
 if(!r||r.version!==2||!Array.isArray(r.defenders)||!Array.isArray(r.enemies))return false
 clearField()
 waveIndex=Math.max(0,Math.min(7,r.waveIndex||0));gameMode=r.gameMode||'campaign';endlessRound=r.endlessRound||1;randomModifier=r.randomModifier||null
 orbitConfig=r.orbitConfig||{e:.45,v:1,bonus:false};energy=Math.max(0,Math.min(ENERGY_MAX,r.energy||0));health=Math.max(1,r.health||8);initialHealth=r.initialHealth||8
 runStats={...newRunStats(),...r.runStats};powerCharges={...FREE_CHARGES,...r.powerCharges};runKey=r.runKey||newRunKey();simTime=r.simTime||0;phaseElapsedMs=Number(r.phaseElapsedMs)||0
 spawnQueue=(r.spawnQueue||[]).filter(t=>enemyDefs[t]);spawnTimer=r.spawnTimer||1;waveSpawned=r.waveSpawned||0;waveTotal=r.waveTotal||0
 checkpointIndex=Math.min(3,r.checkpointIndex||0);checkpointStates=r.checkpointStates||[null,null,null];pendingSuperboss=r.pendingSuperboss||null;penaltyBossActive=!!r.penaltyBossActive;quizSession=r.quizSession||null
 running=!!r.running;gameStarted=!!r.gameStarted;sunAppear=gameStarted?1:0
 defenders=r.defenders.filter(d=>unitDefs[d.type])
 // Saves antigos podiam ter especialização antes do nível 4.
 for(const item of defenders.flatMap(d=>[d,d.moon]).filter(Boolean))if(item.branch){item.level=4;item.branchLevel=item.branchLevel||1}
 enemies=r.enemies.filter(e=>e.type==='superboss'||enemyDefs[e.type]);for(const e of enemies)if(!imgs[e.img])e.img=enemyDefs[e.type]?.img||'enemy_boss'
 energyOrbs=(r.energyOrbs||[]).filter(o=>Number(o?.life)>0).map(o=>({...o,life:Math.min(ORB_LIFE,Number(o.life))}))
 selected=unitDefs[r.selected]?r.selected:'mercury';nextEntityId=r.nextEntityId||1000
 tutorialDone=!!r.tutorialDone;tutorialStep=r.tutorialStep||0;if(!tutorialDone&&r.tutorialVersion!==TutorialGuide.version){tutorialStep=0;tutorialDone=running}
 Expansion.importState(r.expansion);paused=running;Interface.all()
 if(quizSession&&quizSession.cp===checkpointIndex)showCheckpoint(waveIndex,checkpointIndex)
 return true
}
function clearField(){
 if(pendingSale){pendingSale=null;Interface.sale(null)}
 defenders=[];enemies=[];projectiles=[];energyOrbs=[];spawnQueue=[];spawnTimer=0;waveSpawned=0;waveTotal=0;orbTimer=0;saveTimer=0;uiTimer=0
 running=false;paused=false;gameOver=false;gameStarted=false;phaseCompletePending=false;sunAppear=0;simTime=0
 globalFreeze=0;temporaryBuff=0;cinematic=0;slowMotion=0;powerMode=null;selectedTower=null;hoverEnemy=null;hoverCell=null;resetCheckpoints();FX.clear();Render.reset();Interface.closeBattleModals()
}
function resetCheckpoints(){checkpointIndex=0;checkpointStates=[null,null,null];quizSession=null;checkpointInProgress=false;pendingSuperboss=null;penaltyBossActive=false}
function resetGame(stage=0){
 clearField()
 waveIndex=Math.max(0,Math.min(7,stage));energy=waves[waveIndex].start+(Progress.has('battery')?120:0);initialHealth=health=difficultyStats().health
 orbitConfig={e:.45,v:1,bonus:false};runStats=newRunStats();runKey=newRunKey();phaseElapsedMs=0;powerCharges={...FREE_CHARGES}
 if(randomModifier==='noSun')addEnergy(220)
 if(randomModifier==='fragile')initialHealth=health=3
 if(randomModifier==='eccentric')orbitConfig.e=.8
 if(!canPlace(selected))selected='mercury'
 tutorialStep=0;tutorialDone=waveIndex!==0||gameMode!=='campaign'||Progress.data.achievements.includes('tutorial')||!!Progress.data.tutorialDismissed
 Expansion.reset();Interface.all()
 if(!Progress.available)showToast('Este navegador não está salvando. Exporte o progresso nas configurações.')
}
function startStage(index,mode='campaign',modifier=null){
 Session.enterPlay();gameMode=mode;endlessRound=1;randomModifier=modifier
 resetGame(mode==='endless'?3:index);saveRun();TutorialGuide.scanUnlocks();TutorialGuide.resumeUnlocks()
}
const restartStage=()=>startStage(waveIndex,gameMode,randomModifier)

/* ---------- começo da batalha ---------- */
function shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
function beginPhase(){
 const w=waves[waveIndex],extra=gameMode==='endless'?Math.floor(endlessRound/3):0,units=[],bosses=[]
 for(const [type,count] of w.spawns){const boss=BOSS_TYPES.includes(type);for(let i=0;i<count+(boss?0:extra);i++)(boss?bosses:units).push(type)}
 // A campanha abre com os inimigos que a construção nova sabe enfrentar.
 const training=gameMode==='campaign'?[...(w.trainingWave||[])]:[]
 for(const type of training){const i=units.indexOf(type);if(i>=0)units.splice(i,1)}
 shuffle(units)
 if(waveIndex===0&&gameMode==='campaign'){const i=units.indexOf('asteroid');if(i>0)[units[0],units[i]]=[units[i],units[0]]}
 spawnQueue=[...training,...units,...bosses];waveTotal=spawnQueue.length;waveSpawned=0;spawnTimer=2
 resetCheckpoints();Expansion.prepareWave();running=true;paused=false;gameStarted=true;sunAppear=.01
 FX.light(sun.x,sun.y,'#ffc46a',900,.9);FX.ring(sun.x,sun.y,'#ffd890',420,1.1,4);FX.shake(.3)
 tutorialEvent('start');Interface.all();saveRun()
}
function startWave(){
 AudioSystem.unlock()
 if(gameOver){restartStage();return}
 if(running&&paused&&!checkpointInProgress){
  if(TutorialGuide.locksSimulation()){showToast('Siga o destaque do tutorial para continuar.');TutorialGuide.render();return}
  setPaused(false);if(pendingSuperboss){const b=pendingSuperboss;pendingSuperboss=null;spawnSuperboss(b.phase,b.checkpoint)}
  return
 }
 if(running)return
 beginPhase();AudioSystem.play('start')
}
function togglePause(){
 if(pendingSale||!running||gameOver||checkpointInProgress||Interface.blocked())return
 if(TutorialGuide.locksSimulation()){showToast('Siga o destaque do tutorial para continuar.');TutorialGuide.render();return}
 if(paused){startWave();return}
 setPaused(true);saveRun()
}

/* ---------- inimigos ---------- */
function curveY(lane,x){const t=Math.max(0,Math.min(1,(x-220)/1060));return laneY[lane]+Math.sin(t*Math.PI)*(lane-2)*18*(1+orbitConfig.e)}
function createEnemy(type,laneOverride=null,override={}){
 const d=enemyDefs[type],config=difficultyStats(),lanes=openLanes(),lane=laneOverride??lanes[Math.floor(Math.random()*lanes.length)]
 const ease=gameMode==='campaign'&&waveIndex<3?.85:1,scale=(gameMode==='endless'?1+(endlessRound-1)*.2:1+waveIndex*.08)*(BOSS_TYPES.includes(type)?waves[waveIndex].bossScale||1:1)*config.hp*ease
 const hp=Math.max(1,Math.round(d.hp*scale)),shield=Math.round(d.shield*scale)
 const e={id:nextEntityId++,type,name:d.name,tag:d.tag,lane,x:W+55,y:curveY(lane,W+55),hp,maxHp:hp,speed:d.speed*config.speed,size:d.size,img:d.img,reward:Math.round(d.reward*config.energy),coreDamage:d.coreDamage,armor:d.armor,shield,maxShield:shield,contactDps:d.contactDps,resist:{...d.resist},behavior:d.behavior,regen:d.regen||0,shieldRegen:d.shieldRegen||0,splitOnDeath:d.splitOnDeath||0,slow:1,slowTimer:0,flash:0,phase:Math.random()*6.2,phaseClock:0,burnTimer:0,burnDps:0,vulnerableTimer:0,vulnerability:1.18,hitTimer:0,isSuperboss:false,bossPhase:1,abilityTimer:7,freeze:0,lastLaneSwitch:0,escaped:false,...override}
 e.speed=Math.max(1,e.speed*BALANCE.enemySpeed);e.contactDps=Math.max(0,e.contactDps*BALANCE.enemyContact*ease)
 return e
}
function spawnEnemy(type){
 const w=waves[waveIndex],lanes=openLanes(),campaign=gameMode==='campaign';let lane=lanes[Math.floor(Math.random()*lanes.length)]
 if(campaign&&waveSpawned<(w.trainingWave?.length||0))lane=w.trainingLanes?.[waveSpawned]??2
 else if(campaign&&waveIndex===0)lane=waveSpawned%2?2:0
 if(BOSS_TYPES.includes(type))lane=2
 if(!lanes.includes(lane))lane=lanes[lanes.length-1]
 const e=createEnemy(type,lane);enemies.push(e)
 if(type==='binaryObject'){const twin=createEnemy(type,lane,{x:e.x+70,size:55});e.link=twin.id;twin.link=e.id;enemies.push(twin)}
 FX.warp(W,e.y,isBoss(e))
 if(Progress.discover(type))showToast(`Novo no Observatório: ${e.name}`)
 if(isBoss(e)){AudioSystem.play('boss');FX.shake(.6);cinematic=.45}
}
function spawnSuperboss(phase,checkpoint){
 const index=phase%superBosses.length,b=superBosses[index],scale=(.48+phase*.065)*(1+checkpoint*.1)*difficultyStats().hp,hp=Math.round(b.hp*scale),shield=Math.round(b.shield*scale),lanes=openLanes()
 const e=createEnemy('boss',lanes.includes(2)?2:lanes[0],{type:'superboss',name:b.name,tag:'SUPERBOSS',x:W+80,hp,maxHp:hp,speed:b.speed,size:b.size,img:b.img,reward:180+phase*40,coreDamage:b.coreDamage,armor:b.armor,shield,maxShield:shield,contactDps:b.contactDps,resist:{...b.resist},behavior:b.behavior,isSuperboss:true,abilityTimer:5})
 if(waveIndex===0){e.lane=0;e.y=curveY(0,e.x)}
 enemies.push(e);Progress.discover('super'+index);penaltyBossActive=true;runStats.superbosses++;addEnergy(180)
 AudioSystem.play('boss');FX.shake(.8);FX.screen('#ff6a4d',.22,.6);FX.warp(W,e.y,true);cinematic=.7
 showToast(`${b.name} apareceu · reforço de +180 de energia`);Interface.hud();saveRun()
}
function setupJanusTraining(tower){
 if(enemies.some(e=>e.trainingJanus))return
 const mk=x=>createEnemy('phase',tower.lane,{x,hp:70,maxHp:70,speed:16,reward:0,coreDamage:0,armor:0,shield:0,maxShield:0,behavior:'normal',trainingJanus:true,size:54})
 enemies.push(mk(Math.min(W-70,tower.x+185)),mk(Math.max(sun.x+130,tower.x-185)))
}
function setupCollectorTraining(tower){
 if(energyOrbs.some(o=>o.trainingCollector))return
 for(const [dx,dy,value] of [[-170,-60,15],[130,-85,15],[185,55,20]])energyOrbs.push({x:Math.max(sun.x+70,Math.min(W-55,tower.x+dx)),y:Math.max(90,Math.min(H-90,tower.y+dy)),value,life:ORB_LIFE,phase:Math.random()*6,vy:0,trainingCollector:true})
}
function ensureTrainingHost(){
 const eligible=defenders.find(d=>!NO_MOON.includes(d.type)&&!d.moon);if(eligible)return eligible
 const cell=freeCell([2,2]);if(!cell)return null
 const t=buildTower('earth',cell,0);showToast('Uma Terra de treino foi colocada sem custo.');return t
}

/* ---------- cliques no campo ---------- */
function nearestCell(p){
 let cell=null,best=Infinity
 for(let lane=0;lane<5;lane++)for(let col=0;col<gridX.length;col++){const x=gridX[col],y=curveY(lane,x),d=Math.hypot(p.x-x,p.y-y);if(d<best&&Math.abs(p.x-x)<55&&Math.abs(p.y-y)<50){best=d;cell={lane,col,x,y}}}
 return cell
}
const towerAt=cell=>cell&&defenders.find(d=>d.lane===cell.lane&&d.col===cell.col)
function enemyAt(p){let hit=null,best=Infinity;for(const e of enemies){const d=Math.hypot(p.x-e.x,p.y-e.y);if(e.hp>0&&d<Math.max(32,e.size*.48)&&d<best){best=d;hit=e}}return hit}
const slotBlocked=cell=>enemies.some(e=>e.behavior==='vortex'&&e.bossPhase>=2&&e.phaseClock%9<3&&Math.abs(e.x-cell.x)<145&&Math.abs(e.lane-cell.lane)<=1)
const cellFree=cell=>openLanes().includes(cell.lane)&&!towerAt(cell)&&!slotBlocked(cell)
// A casa pedida pelo tutorial ou, se já estiver ocupada, a livre mais próxima.
function freeCell([lane,col]){
 const at=(l,c)=>({lane:l,col:c,x:gridX[c],y:curveY(l,gridX[c])}),want=at(lane,col);if(cellFree(want))return want
 return Array.from({length:35},(_,i)=>at(Math.floor(i/7),i%7)).filter(cellFree).sort((a,b)=>dist(a,want)-dist(b,want))[0]||null
}
function inspectEnemy(e){Interface.enemy(e,true);if(tutorialEvent('inspect'))saveRun()}
function buildTower(type,cell,cost){
 const u=unitDefs[type],t={id:nextEntityId++,type,lane:cell.lane,col:cell.col,x:cell.x,y:cell.y,level:1,hp:u.hp,maxHp:u.hp,cooldown:u.kind==='harvest'?u.rate:1,pulse:0,spent:cost,disabled:0,hitTimer:0}
 defenders.push(t);t.hp=t.maxHp=getTowerStats(t).maxHp;addEnergy(-cost)
 FX.ring(cell.x,cell.y,u.color,70,.5,3);FX.light(cell.x,cell.y,u.color,190,.4);FX.burst(cell.x,cell.y,u.color,10);AudioSystem.play('place')
 return t
}
function placeAt(p){
 if(gameOver||checkpointInProgress||pendingSale)return
 const guided=TutorialGuide.pausedCanvasAction(),expected=TutorialGuide.expectedPlacementType()
 if(guided==='inspect'){const e=enemyAt(p);if(e)inspectEnemy(e);return}
 if(guided==='placement'&&expected&&selected!==expected){showToast(`Escolha ${unitDefs[expected].name} para continuar.`);return}
 // Com a batalha pausada dá para construir e melhorar; poderes e coleta esperam.
 const live=running&&!paused,cell=nearestCell(p),tower=towerAt(cell)
 if(live){
  if(powerMode&&usePowerAt(p))return
  const orb=energyOrbs.findIndex(o=>Math.hypot(p.x-o.x,p.y-o.y)<36);if(orb>=0){collectOrb(orb);return}
  const e=enemyAt(p);if(e&&!(tower&&Math.hypot(p.x-tower.x,p.y-tower.y)<dist(p,e))){inspectEnemy(e);return}
 }
 Interface.enemy(null)
 if(!cell){if(!guided)hideTowerPanel();return}
 if(tower&&selected==='moon'&&!NO_MOON.includes(tower.type)&&!tower.moon){attachMoon(tower);return}
 if(tower){if(guided==='placement'&&expected!=='moon')showToast('Use o espaço livre em destaque.');else{selectTower(tower);tutorialEvent('tower-inspect')}return}
 if(!openLanes().includes(cell.lane)){showToast('Esta rota está fechada nesta missão.');return}
 if(slotBlocked(cell)){showToast('O horizonte distorce este espaço. Espere o pulso passar.');return}
 if(selectedTower){hideTowerPanel();return}
 if(!selected){showToast('Escolha uma construção no baralho.');return}
 if(selected==='moon'){showToast('A Lua precisa de um planeta: clique em um já colocado.');return}
 const u=unitDefs[selected]
 if(!canPlace(selected))return
 if(energy<u.cost){showToast(`Faltam ${Math.ceil(u.cost-energy)} de energia.`);AudioSystem.play('deny');return}
 if(!Expansion.canAddTower()){showToast(`Frota mínima: no máximo ${LEAN_LIMIT} construções.`);return}
 const t=buildTower(selected,cell,u.cost);Expansion.registerPlacement(t,selected,u.cost)
 if(!runStats.types.includes(selected))runStats.types.push(selected)
 tutorialEvent(u.kind==='harvest'?'miniSun':u.kind==='barrier'?'barrier':'attacker');TutorialGuide.afterPlacement(t,selected);Interface.hud();Interface.deck();saveRun()
}
function attachMoon(tower){
 const cost=unitDefs.moon.cost
 if(!canPlace('moon'))return
 if(energy<cost){showToast(`Faltam ${Math.ceil(cost-energy)} de energia.`);AudioSystem.play('deny');return}
 addEnergy(-cost);tower.moon={level:1,hp:moonHp(1),maxHp:moonHp(1),spent:cost,phase:0}
 FX.ring(tower.x,tower.y,'#dfe6f5',74,.6,3);AudioSystem.play('place')
 if(!runStats.types.includes('moon'))runStats.types.push('moon')
 Expansion.registerPlacement(tower,'moon',cost);TutorialGuide.afterPlacement(tower,'moon');Interface.hud();Interface.deck();saveRun()
}
function collectOrb(index,multiplier=1,automatic=false){
 const o=energyOrbs[index];if(!o)return
 const gained=Math.max(1,Math.round(o.value*multiplier));addEnergy(gained);runStats.energyCollected+=gained;energyOrbs.splice(index,1)
 FX.text(o.x,o.y-12,'+'+gained,'#ffd873');FX.burst(o.x,o.y,'#ffd36b',7,.7);Render.fly(o.x,o.y);AudioSystem.play('collect')
 if(!automatic)tutorialEvent('collect');Interface.hud()
}
function spawnEnergyOrb(x,y,value){if(running&&!paused&&!gameOver&&energyOrbs.length<35)energyOrbs.push({x,y,value,life:ORB_LIFE,phase:Math.random()*6,vy:-8})}
function tutorialEvent(name){return !tutorialDone&&waveIndex===0&&gameMode==='campaign'&&TutorialGuide.event(name)}

/* ---------- dano ---------- */
const ARMOR_FACTOR={pierce:.08,plasma:.5,gravity:.65,electric:.7,solar:.55,cryo:.8,kinetic:1}
const SHIELD_FACTOR={gravity:1.55,electric:1.6,plasma:1.2,kinetic:.72,pierce:.75,solar:1.05}
function elementalAdvantage(e,type){
 const is=(...k)=>k.includes(e.type)||k.includes(e.tag)||k.includes(e.behavior)
 if(type==='cryo'&&is('fire','parasite','solarBoss','FOGO'))return 2.05
 if(type==='plasma'&&is('ice','runner','cometBoss','GELO'))return 1.65
 if(type==='electric'&&is('shield','magnetic','shieldRegen','ESCUDO'))return 1.55
 if(type==='pierce'&&is('armored','iron','armor'))return 1.5
 if(type==='solar'&&is('swarm','split'))return 1.35
 return 1
}
function applyDamage(e,amount,type,quiet=false){
 if(e.hp<=0||e.escaped||amount<=0)return 0
 if(type==='electric')amount*=Expansion.stat('electric')
 const resist=e.resist[type]??1,matchup=elementalAdvantage(e,type),intangible=e.behavior==='phase'&&Math.sin(e.phaseClock*2.4)>.55&&!['gravity','pierce'].includes(type)
 let raw=amount*resist*matchup*(e.vulnerableTimer>0?e.vulnerability||1.18:1)*(intangible?.35:1)*(type==='electric'&&(e.freeze>0||e.cryoTimer>0)?1.45:1),absorbed=0
 e.hitTimer=2.5
 if(e.shield>0){
  const factor=SHIELD_FACTOR[type]||1,dealt=raw*factor;absorbed=Math.min(e.shield,dealt);e.shield-=absorbed;raw=Math.max(0,dealt-absorbed)/factor
  if(!quiet)e.shieldFlash=.25
  if(e.shield<=0){FX.ring(e.x,e.y,'#8fe6ff',e.size*.9,.5,4);FX.burst(e.x,e.y,'#8fe6ff',14,1.3);AudioSystem.play('shield')}
 }
 const dealt=raw>0?Math.max(raw*.1,raw-(quiet?0:e.armor*ARMOR_FACTOR[type])):0;e.hp-=dealt
 if(!quiet){
  if(matchup>1&&simTime>(e.elementLabelAt||0)){e.elementLabelAt=simTime+2.5;FX.text(e.x,e.y-e.size*.6-8,'Fraqueza','#a8fbd5')}
  e.flash=.12;FX.text(e.x,e.y-e.size*.4,Math.round(dealt+absorbed),absorbed>0?'#9be7ff':resist>1.25||matchup>1?'#c5ffd9':resist<.7?'#a7a9bd':damageColors[type]);AudioSystem.play('impact')
 }
 return dealt+absorbed
}
function damageTower(d,amount){
 if(debugState.invincible)return
 d.hitTimer=2.5
 if(d.moon?.hp>0){
  const share=(d.moon.branch==='a'?(d.moon.branchLevel>=2?.58:.45):.3)+(Progress.has('moon')?.05:0),taken=amount*share;d.moon.hp-=taken;amount-=taken
  if(d.moon.hp<=0){FX.burst(d.x,d.y,'#dfe6f5',14);d.moon=null}
 }
 d.hp-=amount
}
const DEFENDER_RADIUS={jupiter:48,saturn:55,gravity:40,collector:40,miniSun:32,belt:42}
const contactGap=(e,d)=>Math.max(25,e.size*.42)+(DEFENDER_RADIUS[d.type]||36)

/* ---------- disparos ---------- */
function launch(d,target,u,stats,mult=1,offset=24){
 if(!target||projectiles.length>150)return false
 projectiles.push({x:d.x+offset,y:d.y-4,lane:d.lane,target,owner:d,damage:stats.damage*mult,speed:u.kind==='pierce'?540:u.kind==='neutron'?360:420,color:damageColors[stats.damageType]||u.color,type:u.kind,damageType:stats.damageType,life:5,hitsLeft:stats.branch.pierces||(u.kind==='pierce'?3+(Progress.has('pulsar')?2:0):1),hitIds:[],branch:stats.branch,age:0,angle:offset<0?Math.PI:0})
 d.recoil=.18;d.aim=offset<0?-1:1;FX.light(d.x+offset,d.y-4,damageColors[stats.damageType],70,.14);return true
}
const ahead=(d,range)=>enemies.reduce((best,e)=>e.hp>0&&e.lane===d.lane&&e.x>d.x-30&&e.x-d.x<range&&(!best||e.x<best.x)?e:best,null)
function shoot(d,target,u,stats){if(launch(d,target,u,stats)){d.cooldown=stats.rate;AudioSystem.play(u.kind==='neutron'?'heavy':'shot',stats.damageType)}}
function shootDual(d,u,stats){
 const near=enemies.filter(e=>e.hp>0&&e.lane===d.lane&&Math.abs(e.x-d.x)<stats.range)
 const front=near.filter(e=>e.x>=d.x-20).reduce((b,e)=>!b||e.x<b.x?e:b,null),back=near.filter(e=>e.x<d.x-20).reduce((b,e)=>!b||e.x>b.x?e:b,null)
 const a=front&&launch(d,front,u,stats),b=back&&launch(d,back,u,stats,stats.branch.rear||1,-24)
 if(a||b){d.cooldown=stats.rate;AudioSystem.play('shot',stats.damageType)}
}
function pulseDefender(d,u,stats){
 const targets=enemies.filter(e=>e.hp>0&&Math.abs(e.lane-d.lane)<=(u.kind==='probe'?1:0)&&Math.abs(e.x-d.x)<stats.range);if(!targets.length)return
 for(const e of targets){
  if(u.kind==='probe'){e.vulnerableTimer=5.1;e.vulnerability=stats.branch.vulnerability||1.18;continue}
  applyDamage(e,stats.damage,u.damageType);e.slow=Math.min(e.slow,stats.branch.slow||.36);e.slowTimer=3;e.vulnerableTimer=Math.max(e.vulnerableTimer,3.4)
  if(stats.branch.pull&&!isBoss(e))e.x+=(d.x-e.x)*.18
 }
 FX.ring(d.x,d.y,u.color,u.kind==='probe'?170:stats.range*.8,.8,u.kind==='probe'?2:4,u.kind==='probe'?.7:.42);d.cooldown=stats.rate;AudioSystem.play('pulse')
}
function hitTarget(p){
 const t=p.target,b=p.branch,o=p.owner,thermal=(p.type==='burn'&&nearby(o,'venus'))||(o.type==='venus'&&nearby(o,'mars')),trapped=e=>p.type==='neutron'&&e.vulnerableTimer>0&&nearby(o,'gravity')?1.35:1
 FX.impact(p,t)
 applyDamage(t,p.damage*(b.fracture&&t.slow<.7?b.fracture:1)*trapped(t)*(t.shield>0?b.shield||1:1),p.damageType);Expansion.onHit(p,t)
 if(b.corrosion)t.armor=Math.max(0,t.armor-b.corrosion)
 if(p.type==='burn'||b.burn){t.burnTimer=Math.max(t.burnTimer,3.4*(thermal?1.5:1));t.burnDps=Math.max(t.burnDps,10*(b.burnDps||1))}
 if(p.type==='solarburst'||b.splash||p.type==='neutron'){
  const radius=(p.type==='neutron'?165:p.type==='solarburst'?BALANCE.venusSplashRadius:115)*(b.area||1),share=p.type==='solarburst'?BALANCE.venusSplashDamage:.55
  for(const e of enemies)if(e!==t&&e.hp>0&&dist(e,t)<=radius){const dealt=applyDamage(e,p.damage*share*trapped(e),p.damageType,true);e.flash=Math.max(e.flash,.08);if(dealt>=1)FX.text(e.x,e.y-e.size*.4,Math.round(dealt),damageColors[p.damageType])}
 }
 if(p.type==='chain'){
  let from=t,jumps=0;FX.bolt(p.x,p.y,t.x,t.y,'#8fdcff',.2,2.6)
  for(const e of enemies.filter(e=>e!==t&&e.hp>0&&dist(e,t)<190).sort((a,b)=>dist(a,t)-dist(b,t))){applyDamage(e,p.damage*(jumps?.43:.68),'electric');FX.bolt(from.x,from.y,e.x,e.y,'#8fdcff',.3,2.6);FX.light(e.x,e.y,'#8fdcff',90,.24);from=e;if(++jumps>=(b.jumps||2))break}
 }
 if(p.type==='slow'){t.slow=Math.min(t.slow,b.slow||(o.moon?.hp>0?.46:.63));t.slowTimer=2.8;t.vulnerableTimer=2;t.vulnerability=b.vulnerability||1.18}
 else if(b.slow){t.slow=Math.min(t.slow,b.slow);t.slowTimer=2.5}
 if(p.type==='cryo'){t.slow=Math.min(t.slow,.43);t.slowTimer=2.8;t.freeze=Math.max(t.freeze,b.freeze||.28);t.cryoTimer=2.8}
 p.life=0
 if(p.type==='pierce'&&--p.hitsLeft>0){
  p.hitIds.push(t.id)
  const next=enemies.reduce((best,e)=>e.hp>0&&e.lane===p.lane&&!p.hitIds.includes(e.id)&&e.x>t.x-5&&e.x-t.x<250&&(!best||e.x<best.x)?e:best,null)
  if(next){p.target=next;p.damage*=.86;p.life=3}
 }
}

/* ---------- chefes ---------- */
function displaceDefender(e,d){
 if(d.lastBossDisplaceId===e.id&&simTime-(d.lastBossDisplaceAt||0)<3.8)return
 const col=d.col+(d.x<e.x?-1:1);if(col<0||col>=gridX.length||defenders.some(n=>n!==d&&n.lane===d.lane&&n.col===col))return
 d.col=col;d.x=gridX[col];d.y=curveY(d.lane,d.x);d.lastBossDisplaceId=e.id;d.lastBossDisplaceAt=simTime;FX.burst(d.x,d.y,'#c9a6ff',12)
}
function updateBoss(e,dt){
 const ratio=e.hp/e.maxHp,phase=ratio<.33?3:ratio<.67?2:1
 if(phase>e.bossPhase){e.bossPhase=phase;FX.shake(.45);FX.ring(e.x,e.y,'#ffb08a',e.size*1.5,.8,5);AudioSystem.play('boss');if(e.behavior==='binaryBoss')e.shield=Math.min(e.maxShield,e.shield+e.maxShield*.45)}
 e.abilityTimer-=dt
 // Aviso visual: o anel se fecha sobre o chefe antes do golpe.
 e.windup=e.abilityTimer<1.4?1-Math.max(0,e.abilityTimer)/1.4:0
 if(e.abilityTimer>0)return
 e.abilityTimer=phase===3?4:6;e.windup=0
 const reach=phase>1?270:170,close=defenders.filter(d=>dist(d,e)<reach),hit=(d,base)=>damageTower(d,base*phase*BALANCE.enemyContact)
 const color={rogueBoss:'#c9a6ff',neutronBoss:'#8edcff',cometBoss:'#a8e8ff',solarBoss:'#ffa05e',vortex:'#b173ee',binaryBoss:'#ff9fd8'}[e.behavior]
 FX.ring(e.x,e.y,color,reach,.7,6);FX.ring(e.x,e.y,'#ffffff',reach*.7,.45,2);FX.light(e.x,e.y,color,reach*2,.4,.7);if(close.length)FX.shake(.25);AudioSystem.play('pulse')
 for(const d of close){
  if(e.behavior==='rogueBoss'){hit(d,12);d.disabled=Math.max(d.disabled,1);if(phase===3)displaceDefender(e,d)}
  if(e.behavior==='neutronBoss'){d.disabled=Math.max(d.disabled,1+phase*.5);hit(d,9)}
  if(e.behavior==='cometBoss')hit(d,10)
  if(e.behavior==='solarBoss')hit(d,18)
  if(e.behavior==='vortex')d.disabled=Math.max(d.disabled,1.2)
  if(e.behavior==='binaryBoss')hit(d,10)
 }
 if(e.behavior==='vortex'&&phase===3&&enemies.length<55){enemies.push(createEnemy('phase',e.lane,{x:e.x+60,hp:95,maxHp:95,reward:10}));Progress.discover('phase')}
 if(e.behavior==='binaryBoss'&&phase===3)e.vulnerableTimer=3
}

/* ---------- poderes ---------- */
const POWER_RESEARCH={slingshot:'powers',eclipse:'powers',supernova:'supernova'}
const freePowerCount=id=>POWER_RESEARCH[id]&&!Progress.has(POWER_RESEARCH[id])?0:powerCharges[id]||0
const availablePower=id=>freePowerCount(id)+Arsenal.stock(id)
function takePower(id){
 if(freePowerCount(id)>0)powerCharges[id]--;else if(!Arsenal.spend(id))return false
 runStats.powersUsed.push({item:id,name:Arsenal.catalog[id].name,at:Math.round(simTime),chapter:waveIndex+1});return true
}
function usePower(id){
 if(!running||paused||gameOver||!availablePower(id))return
 if(powerMode?.id===id){powerMode=null;Interface.powers();return}
 if(id==='shift'||id==='slingshot'){powerMode={id,tower:null};Interface.powers();showToast(id==='shift'?'Clique em uma construção e depois no espaço de destino.':'Clique no inimigo que deve ser lançado para trás.');return}
 if(id==='repair'&&!defenders.some(d=>d.hp<d.maxHp)){showToast('Nenhuma construção precisa de reparo.');return}
 if(id==='guard'&&health>=initialHealth){showToast('O núcleo já está com a vida cheia.');return}
 if(!takePower(id))return
 AudioSystem.play(id==='supernova'?'nova':'power');FX.power(id,enemies.filter(e=>e.hp>0))
 if(id==='flare')for(const e of enemies)applyDamage(e,145,'solar')
 if(id==='supernova')for(const e of enemies)applyDamage(e,850,'pierce')
 if(id==='meteor')for(const e of enemies)for(let i=0;i<3;i++)applyDamage(e,75,'kinetic',true)
 if(id==='storm')for(const e of enemies)applyDamage(e,175,'electric')
 if(id==='freeze')globalFreeze=Math.max(globalFreeze,6)
 if(id==='eclipse')globalFreeze=Math.max(globalFreeze,4)
 if(id==='repair')for(const d of defenders)d.hp=Math.min(d.maxHp,d.hp+d.maxHp*.4)
 if(id==='surge'){addEnergy(185);FX.text(sun.x+60,sun.y-90,'+185','#ffd873',true)}
 if(id==='guard')health=Math.min(initialHealth,health+2)
 Interface.hud();saveRun()
}
function usePowerAt(p){
 const id=powerMode.id,done=()=>{powerMode=null;AudioSystem.play('power');Interface.hud();saveRun();return true}
 if(!availablePower(id)){powerMode=null;return true}
 if(id==='slingshot'){
  const e=enemyAt(p);if(!e){showToast('Clique em um inimigo.');return true}
  if(!takePower(id))return true
  const from=e.x;e.x=Math.min(W+65,e.x+(e.behavior==='heavy'||isBoss(e)?65:250));e.slow=.5;e.slowTimer=2;FX.ring(from,e.y,'#c9a6ff',90,.5,4);FX.spray(from,e.y,0,'#c9a6ff',14,.3);return done()
 }
 const cell=nearestCell(p);if(!cell)return true
 if(!defenders.includes(powerMode.tower)){powerMode.tower=towerAt(cell)||null;if(powerMode.tower)showToast('Agora clique no espaço de destino.');return true}
 if(!cellFree(cell)){showToast('Escolha um espaço livre em uma rota aberta.');return true}
 if(!takePower(id))return true
 const t=powerMode.tower;FX.burst(t.x,t.y,'#c9d6ff',12);Object.assign(t,cell);FX.ring(t.x,t.y,'#c9d6ff',70,.5,3);return done()
}

/* ---------- simulação ---------- */
function update(dt){
 if(paused||gameOver||!running)return
 if(cinematic>0){cinematic=Math.max(0,cinematic-dt);return}
 simTime+=dt;Expansion.tick(dt);if(paused)return
 sunAppear=Math.min(1,sunAppear+dt*1.1);globalFreeze=Math.max(0,globalFreeze-dt);temporaryBuff=Math.max(0,temporaryBuff-dt)
 if((saveTimer+=dt)>=5){saveTimer=0;saveRun()}
 if((orbTimer+=dt)>=BALANCE.mainSunInterval){orbTimer=0;spawnEnergyOrb(sun.x+120+Math.random()*70,sun.y-95+Math.random()*190,BALANCE.mainSunEnergy)}
 for(const o of energyOrbs){o.life-=dt;o.y+=o.vy*dt;o.vy*=Math.pow(.2,dt)}
 energyOrbs=energyOrbs.filter(o=>o.life>0)
 if(!penaltyBossActive){
  spawnTimer-=dt
  if(spawnQueue.length&&spawnTimer<=0&&enemies.length<80){
   spawnEnemy(spawnQueue.shift());waveSpawned++
   const training=gameMode==='campaign'?waves[waveIndex].trainingWave?.length||0:0
   spawnTimer=waveSpawned<training?.9:waveIndex===0?4.1:Math.max(1.5,3.2-waveIndex*.16)
  }
  if(checkpointIndex<3&&waveTotal&&waveSpawned/waveTotal+1e-6>=CHECKPOINTS[checkpointIndex]){showCheckpoint(waveIndex,checkpointIndex);return}
 }
 if((uiTimer+=dt)>.2){uiTimer=0;Interface.hud()}
 updateDefenders(dt);updateProjectiles(dt);if(!updateEnemies(dt))return
 buryTheDead()
 if(!spawnQueue.length&&!enemies.length&&checkpointIndex>=3&&!checkpointInProgress&&!penaltyBossActive)finishPhase()
}
function updateDefenders(dt){
 const magnetic=enemies.filter(e=>e.behavior==='magnetic'),drains=enemies.filter(e=>e.behavior==='leech'||e.behavior==='parasite')
 for(const d of defenders){
  d.x=gridX[d.col];d.y=curveY(d.lane,d.x);d.disabled=Math.max(0,(d.disabled||0)-dt);d.hitTimer=Math.max(0,(d.hitTimer||0)-dt);d.recoil=Math.max(0,(d.recoil||0)-dt);if(d.moon)d.moon.phase=(d.moon.phase||0)+dt*1.5
  const u=unitDefs[d.type],stats=getTowerStats(d);liveStats.set(d,stats)
  if(stats.branch.regen&&d.hitTimer<=0)d.hp=Math.min(stats.maxHp,d.hp+stats.branch.regen*dt)
  if(d.disabled>0)continue
  if(u.kind==='collector'){
   const step=Math.min(1,3.6*(stats.branch.collectorSpeed||1)*dt);d.pulse=Math.max(0,d.pulse-dt)
   for(let i=energyOrbs.length-1;i>=0;i--){const o=energyOrbs[i],gap=dist(o,d);if(gap>stats.range)continue;d.pulse=.55;o.x+=(d.x-o.x)*step;o.y+=(d.y-o.y)*step;o.vy=0;if(gap<30)collectOrb(i,stats.branch.energyBonus||1,true)}
   continue
  }
  if(u.kind==='harvest'&&drains.some(e=>dist(e,d)<180)){d.pulse=.6;continue}
  d.cooldown-=dt*(stats.damageType==='electric'&&magnetic.some(e=>dist(e,d)<220)?.5:1);d.pulse=Math.max(0,d.pulse-dt)
  if(u.kind==='barrier'){
   const field=d.type==='jupiter'&&(nearby(d,'earth')||stats.branch.field)?200:0
   if(field)for(const e of enemies)if(Math.abs(e.lane-d.lane)<=1&&dist(e,d)<field){e.slow=Math.min(e.slow,stats.branch.field||.78);e.slowTimer=.3}
   if(d.type==='saturn'){const well=nearby(d,'gravity',230);for(const e of enemies){const gap=dist(e,d);if(gap<75||(e.lane===d.lane&&gap<contactGap(e,d)+4)||(well&&e.vulnerableTimer>0&&gap<210)){applyDamage(e,12*BALANCE.towerDamage*(stats.branch.ring||1)*dt,'pierce',true);d.pulse=.3}}}
   continue
  }
  if(d.cooldown>0)continue
  if(u.kind==='harvest'){d.cooldown=stats.rate;spawnEnergyOrb(d.x+22,d.y-31,stats.energyValue);FX.light(d.x,d.y,'#ffd36b',170,.35);FX.burst(d.x,d.y-10,'#ffd661',7)}
  else if(u.kind==='well'||u.kind==='probe')pulseDefender(d,u,stats)
  else if(u.kind==='dualshot')shootDual(d,u,stats)
  else{const target=ahead(d,stats.range);if(target)shoot(d,target,u,stats)}
 }
}
function updateProjectiles(dt){
 for(const p of projectiles){
  p.life-=dt;p.age+=dt
  if(p.target.hp<=0||!enemies.includes(p.target)){
   // O alvo caiu: o tiro segue para o próximo da fila, se houver um por perto.
   const next=enemies.reduce((b,e)=>e.hp>0&&e.lane===p.lane&&!p.hitIds.includes(e.id)&&Math.abs(e.x-p.x)<170&&(!b||Math.abs(e.x-p.x)<Math.abs(b.x-p.x))?e:b,null)
   if(!next){p.life=0;FX.burst(p.x,p.y,p.color,4,.5);continue}
   p.target=next
  }
  const vortex=p.damageType!=='pierce'&&enemies.find(e=>e.behavior==='vortex'&&e.bossPhase>=2&&e.hp>0&&dist(e,p)<190);if(vortex&&p.target!==vortex){p.target=vortex;p.damage*=.96}
  const dx=p.target.x-p.x,dy=p.target.y-p.y,gap=Math.hypot(dx,dy)||1,travel=p.speed*dt
  p.angle=Math.atan2(dy,dx);p.x+=dx/gap*Math.min(gap,travel);p.y+=dy/gap*Math.min(gap,travel)
  if(gap<travel+20+p.target.size*.14)hitTarget(p)
 }
 projectiles=projectiles.filter(p=>p.life>0)
}
function updateEnemies(dt){
 for(const e of enemies){
  if(e.hp<=0)continue
  e.phase+=dt*2;e.phaseClock+=dt
  for(const k of ['flash','shieldFlash','vulnerableTimer','hitTimer','freeze','cryoTimer'])if(e[k]>0)e[k]=Math.max(0,e[k]-dt)
  if(e.burnTimer>0){e.burnTimer-=dt;applyDamage(e,e.burnDps*dt,'plasma',true);if(e.hp<=0)continue}else e.burnDps=0
  if(e.regen>0&&e.hitTimer<=0)e.hp=Math.min(e.maxHp,e.hp+e.regen*dt)
  if(e.shieldRegen>0&&e.hitTimer<=0)e.shield=Math.min(e.maxShield,e.shield+e.shieldRegen*dt)
  if(e.slowTimer>0)e.slowTimer-=dt;else e.slow=Math.min(1,e.slow+dt*.55)
  if(e.behavior==='jumper'&&e.phaseClock-e.lastLaneSwitch>7){const lanes=openLanes();FX.burst(e.x,e.y,'#ae7df6',10);e.lane=lanes[(lanes.indexOf(e.lane)+1)%lanes.length];e.lastLaneSwitch=e.phaseClock;FX.ring(e.x,curveY(e.lane,e.x),'#ae7df6',60,.4,3)}
  if(e.behavior==='parasite')for(const d of defenders)if(d.type==='miniSun'&&dist(d,e)<150)d.disabled=Math.max(d.disabled,1)
  if(BOSS_BEHAVIORS.includes(e.behavior))updateBoss(e,dt)
  let speed=1
  if(e.behavior==='rage'&&e.hp/e.maxHp<.5)speed=1.5
  if(e.behavior==='phase')speed=1+Math.max(0,Math.sin(e.phaseClock*1.9))*.35
  if(e.behavior==='runner'||e.behavior==='cometBoss')speed=1+(1-Math.min(1,(e.x-sun.x)/(W-sun.x)))*(e.behavior==='cometBoss'?1.1:.7)
  if(randomModifier==='fast')speed*=1.45
  speed*=Expansion.enemySpeed()
  if(e.freeze>0)speed=0
  if(globalFreeze>0)speed*=Progress.has('powers')?0:.3
  e.x-=e.speed*speed*laneSpeed[e.lane]*e.slow*dt
  let blocker=null;for(const d of defenders)if(d.lane===e.lane&&d.hp>0&&e.x>=d.x&&e.x-d.x<=contactGap(e,d)&&(!blocker||d.x>blocker.x))blocker=d
  if(blocker){
   e.x=blocker.x+contactGap(e,blocker);const stats=statsOf(blocker);damageTower(blocker,e.contactDps*stats.blockDamageMultiplier*dt)
   if(stats.branch.reflect)applyDamage(e,stats.branch.reflect*dt,'electric',true)
   if(Math.random()<dt*9)FX.spray(blocker.x+(DEFENDER_RADIUS[blocker.type]||36),e.y+(Math.random()-.5)*30,Math.random()*1.4-.7,'#ffd2a0',2,.8)
  }
  e.y=curveY(e.lane,e.x)
  if(e.x<sun.x+45){
   e.hp=0;e.escaped=true;if(e.isSuperboss)penaltyBossActive=false
   if(!e.coreDamage)continue
   if(!debugState.invincible)health-=e.coreDamage
   FX.burst(sun.x+40,e.y,'#ff7a55',26,1.5);FX.ring(sun.x,sun.y,'#ff7a55',170,.7,6);FX.screen('#ff3a20',.36,.6);FX.shake(.6);AudioSystem.play('core');showToast(`Núcleo atingido · −${e.coreDamage}`)
   if(health<=0){endGame(false);return false}
  }
 }
 return true
}
function buryTheDead(){
 const lost=defenders.filter(d=>d.hp<=0),dead=enemies.filter(e=>e.hp<=0);if(!lost.length&&!dead.length)return
 for(const d of lost){if(unitDefs[d.type].kind==='barrier')runStats.barriersLost++;FX.light(d.x,d.y,unitDefs[d.type].color,320,.4);FX.burst(d.x,d.y,unitDefs[d.type].color,26,1.4);FX.ring(d.x,d.y,'#ffffff',90,.5,4);AudioSystem.play('lost');if(selectedTower===d)hideTowerPanel()}
 defenders=defenders.filter(d=>d.hp>0)
 for(const e of dead){
  if(e.escaped){if(e.isSuperboss)showToast(`${e.name} atravessou a defesa.`);continue}
  const boss=isBoss(e);FX.explode(e,boss);AudioSystem.play(boss?'bossDown':'explode');Expansion.onEnemyDefeated(e)
  if(boss){slowMotion=.7;Arsenal.bossDrop(e,runKey,waveIndex,runStats)}
  addEnergy(e.reward);runStats.kills++;runStats.score+=e.isSuperboss?800:Math.round(e.maxHp*.4);if(e.reward)FX.text(e.x,e.y+6,'+'+e.reward,'#ffd873')
  const partner=e.link&&enemies.find(n=>n.id===e.link&&n.hp>0);if(partner){partner.speed*=1.35;partner.hp+=100;partner.maxHp+=100;partner.contactDps*=1.3;partner.enraged=true}
  if(e.splitOnDeath>0&&e.x>sun.x+130&&enemies.length<55){const lanes=openLanes();for(let i=0;i<e.splitOnDeath;i++)enemies.push(createEnemy('asteroid',lanes[(lanes.indexOf(e.lane)+i)%lanes.length],{x:e.x+30+i*20,hp:45,maxHp:45,speed:34,size:38,reward:6,tag:'FRAGMENTO'}))}
  if(e.isSuperboss)penaltyBossActive=false
 }
 enemies=enemies.filter(e=>e.hp>0);if(hoverEnemy&&hoverEnemy.hp<=0)Interface.enemy(null);Interface.hud()
}

/* ---------- fim da fase ---------- */
function phaseReport(status,stars,perfect){
 return {chapter:waveIndex+1,title:waves[waveIndex].short,mode:gameMode,status,score:Math.round(runStats.score),checkpointScore:runStats.checkpointScore,combatScore:Math.round(runStats.score-runStats.checkpointScore),answers:runStats.answers.map(a=>({...a})),correct:runStats.correct,kills:runStats.kills,health,stars,seconds:Math.round(phaseElapsedMs/1000),completedAt:new Date().toISOString(),perfect,coinsEarned:runStats.coinsEarned,coinsBalance:Arsenal.data().coins,drops:[...runStats.drops],powersUsed:[...runStats.powersUsed]}
}
function storeReport(report){
 const records=Progress.data.phaseRecords||={},old=records[waveIndex]||{},history=[...(Array.isArray(old.history)?old.history:[]),report].slice(-20),won=report.status==='Vitória'
 records[waveIndex]={bestScore:won?Math.max(Number(old.bestScore)||0,report.score):old.bestScore||0,best:won&&(!old.best||report.score>=old.best.score)?report:old.best||null,latest:report,history}
}
function grant(...ids){for(const id of ids)if(!Progress.data.achievements.includes(id))Progress.data.achievements.push(id)}
function finishPhase(){
 const data=Progress.data,attempts=Object.values(runStats.checkpointAttempts),perfect=attempts.length===3&&attempts.every(n=>n===1),stars=1+(health>=initialHealth*.6)+perfect,previous=data.stars[waveIndex]||0,campaign=gameMode==='campaign'
 Expansion.finishStage(true);running=false;phaseCompletePending=true;data.resume=null
 if(campaign){
  data.unlocked=Math.max(data.unlocked,Math.min(8,waveIndex+2));data.chapter=Math.min(7,waveIndex+1)
  data.stars[waveIndex]=Math.max(previous,stars);data.scores[waveIndex]=Math.max(data.scores[waveIndex]||0,runStats.score);Progress.earn(previous?2:8+waveIndex*2)
  if(!runStats.barriersLost)grant('muralha');if(!runStats.superbosses)grant('sem-superboss');if(runStats.types.length<=3)grant('minimalista');if(energy>=800)grant('reserva');if(waveIndex===7)grant('campanha')
 }else{if(gameMode==='endless')data.endlessBest=Math.max(data.endlessBest,endlessRound);Progress.earn(gameMode==='endless'?3:4)}
 const prize=Arsenal.phaseRewards(waveIndex,gameMode,perfect,health/Math.max(1,initialHealth),previous===0,runKey,runStats)
 if(campaign)storeReport(phaseReport('Vitória',stars,perfect))
 Progress.persist();AudioSystem.play('victory');FX.ring(sun.x,sun.y,'#ffe2a6',1300,1.8,6);FX.screen('#ffe7b8',.25,.8);hideTowerPanel();paused=true;Interface.all();Interface.result({win:true,stars,prize,perfect})
}
function endGame(win){
 if(!win&&gameMode==='campaign')storeReport(phaseReport('Derrota',0,false))
 Expansion.finishStage(win);gameOver=true;running=false;paused=true;checkpointInProgress=false;Progress.data.resume=null;Progress.persist()
 FX.screen('#ff4a2a',.6,1.4);FX.explode({x:sun.x,y:sun.y,size:150,type:'sun',img:'enemy_boss'},true);AudioSystem.play('defeat');hideTowerPanel();Interface.all();Interface.result({win:false})
}
// Botão principal da tela de resultado.
function continueAfterResult(){
 if(gameOver||!phaseCompletePending){restartStage();return}
 phaseCompletePending=false
 if(gameMode==='endless'){
  endlessRound++;waveIndex=3+endlessRound%5;gameStarted=false;paused=false;sunAppear=0;addEnergy(300);initialHealth=Math.max(initialHealth,health);runKey=newRunKey();phaseElapsedMs=0
  Object.assign(runStats,{correct:0,checkpointAttempts:{},drops:[],coinsEarned:0});resetCheckpoints();Expansion.nextRound();Interface.all();saveRun();return
 }
 if(gameMode==='challenge'||waveIndex===7){restartStage();return}
 Progress.data.chapter=waveIndex+1;startStage(waveIndex+1)
}

/* ---------- laço principal ---------- */
function frame(t){
 const elapsed=Math.min(1000,t-last),raw=Math.min(.05,elapsed/1000);last=t;fps=fps*.95+(1000/Math.max(1,elapsed))*.05
 if(gameStarted&&!gameOver&&!phaseCompletePending&&!Session.visible)phaseElapsedMs+=elapsed
 slowMotion=Math.max(0,slowMotion-raw)
 const dt=raw*speedScale*(debugState.slow?.25:1)*(slowMotion>0?.35:1),steps=Math.max(1,Math.ceil(dt/.025))
 for(let i=0;i<steps;i++)update(dt/steps)
 FX.update(slowMotion>0?raw*.6:raw)
 AudioSystem.tick(!document.hidden,running&&!paused);Physics.tick(raw);Render.draw(raw);requestAnimationFrame(frame)
}
