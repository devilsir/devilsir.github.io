/* Regras que variam de partida para partida: melhorias, eventos espaciais, combos,
   desafios, desfazer e registro das respostas. */
const Expansion=(()=>{
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const perks=[
  {id:'precision',name:'Ótica de precisão',icon:'target',text:'Ataques causam +15% de dano.'},
  {id:'orbit',name:'Janela orbital',icon:'orbit',text:'Alcance +18%.'},
  {id:'rhythm',name:'Ressonância',icon:'wave',text:'Torres disparam 14% mais rápido.'},
  {id:'fusion',name:'Fusão estável',icon:'flare',text:'Mini Sóis produzem +25%.'},
  {id:'reserve',name:'Reserva de emergência',icon:'surge',text:'+240 de energia agora.'},
  {id:'shield',name:'Reparo geral',icon:'repair',text:'Construções recuperam 22% da vida.'},
  {id:'tide',name:'Maré estabilizadora',icon:'moon',text:'Inimigos 12% mais lentos.'},
  {id:'spark',name:'Bateria de manobras',icon:'shift',text:'+1 Erupção solar e +1 Manobra.'}
 ]
 const events=[
  {id:'storm',name:'Tempestade solar',icon:'flare',active:'Mini Sóis produzem 30% menos.',duration:11,color:'#ffb85e'},
  {id:'meteors',name:'Chuva de micrometeoritos',icon:'meteor',active:'Impactos leves caem sobre as construções.',duration:10,color:'#ffcf9c'},
  {id:'tide',name:'Maré gravitacional',icon:'moon',active:'Inimigos 18% mais lentos.',duration:12,color:'#b9b0ff'},
  {id:'ion',name:'Aurora ionizada',icon:'storm',active:'Dano elétrico +20%.',duration:10,color:'#7fe0ff'}
 ]
 const challenges=[
  {id:'lean',label:'Frota mínima',icon:'orbit',desc:'No máximo sete construções ao mesmo tempo.'},
  {id:'noSun',label:'Energia limitada',icon:'flare',desc:'Sem Mini Sóis, com +220 de energia no início.'},
  {id:'noUpgrades',label:'Engenharia inicial',icon:'up',desc:'Nada pode ser melhorado.'},
  {id:'fast',label:'Corrida de cometas',icon:'meteor',desc:'Inimigos 45% mais velozes.'},
  {id:'fragile',label:'Núcleo vulnerável',icon:'guard',desc:'O Sol começa com três pontos de vida.'},
  {id:'inner',label:'Duas rotas',icon:'target',desc:'Só as duas primeiras rotas ficam abertas.'},
  {id:'eccentric',label:'Alta excentricidade',icon:'wave',desc:'As rotas se curvam muito mais.'}
 ]
 const quiet=()=>({id:null,phase:'waiting',clock:0,next:24,index:0,hits:0})
 let chosen=[],physicsEffects=[],event=quiet(),undo=null,undoTimer=0,attempts={},stageSaved=false,pendingPerks=0,offered=null

 function reset(){chosen=[];physicsEffects=[];event=quiet();attempts={};stageSaved=false;pendingPerks=0;offered=null;invalidateUndo()}
 function nextRound(){stageSaved=false;attempts={};event=quiet()}
 const exportState=()=>({chosen,physicsEffects,event,attempts,pendingPerks,stageSaved})
 function importState(r){
  reset();if(!r||typeof r!=='object')return
  if(Array.isArray(r.chosen))chosen=r.chosen.filter(id=>perks.some(p=>p.id===id));if(Array.isArray(r.physicsEffects))physicsEffects=r.physicsEffects
  if(r.event&&typeof r.event==='object')event={...event,...r.event};attempts=r.attempts||{};pendingPerks=Math.max(0,Math.min(3,Number(r.pendingPerks)||0));stageSaved=!!r.stageSaved
 }
 const comboSeen=new Set()
 function prepareWave(){event=quiet();attempts={};comboSeen.clear()}
 const canAddTower=()=>randomModifier!=='lean'||defenders.length<LEAN_LIMIT

 /* ---------- multiplicadores ---------- */
 const PERK_STAT={precision:['damage',1.15],orbit:['range',1.18],rhythm:['rate',.86],fusion:['energy',1.25],tide:['speed',.88]}
 function stat(key){
  let v=1
  for(const id of chosen)if(PERK_STAT[id]?.[0]===key)v*=PERK_STAT[id][1]
  for(const x of physicsEffects)if(x.key===key)v*=x.factor
  if(event.phase==='active'){if(event.id==='storm'&&key==='energy')v*=.7;if(event.id==='ion'&&key==='electric')v*=1.2;if(event.id==='tide'&&key==='speed')v*=.82}
  return v
 }
 const enemySpeed=()=>stat('speed')

 /* ---------- eventos espaciais ---------- */
 const current=()=>event.phase==='warning'||event.phase==='active'?{...events.find(e=>e.id===event.id),warning:event.phase==='warning',seconds:Math.max(0,Math.ceil(event.clock))}:null
 function tick(dt){
  if(pendingPerks>0&&!TutorialGuide.locksSimulation()){offerPendingPerk();return}
  if(event.phase==='waiting'||event.phase==='cooldown'){
   event.next-=dt;if(event.next>0||event.index>=3)return
   event.id=events[(waveIndex+event.index)%events.length].id;event.phase='warning';event.clock=4;event.index++;AudioSystem.play('event');return
  }
  event.clock-=dt
  if(event.phase==='warning'){if(event.clock<=0){event.phase='active';event.clock=events.find(e=>e.id===event.id).duration;event.hits=0}return}
  if(event.id==='meteors'&&defenders.length&&(event.hits+=dt)>=2.5){
   event.hits=0;const d=defenders[Math.floor(Math.random()*defenders.length)],amount=Math.max(3,Math.min(18,d.maxHp*.065));damageTower(d,amount);FX.spray(d.x+10,d.y-20,-.9,'#ffc388',16,.8);FX.light(d.x,d.y,'#ffc388',120,.25);FX.text(d.x,d.y-46,'−'+Math.ceil(amount),'#ffc28a')
  }
  if(event.clock<=0){event.phase='cooldown';event.next=30;event.id=null}
 }

 /* ---------- combos entre planetas vizinhos ---------- */
 const combos=[
  {from:'mercury',with:'uranus',range:380,name:'Fratura criogênica',color:'#8befff',when:t=>t.slow<.7||t.freeze>0,extra:[.38,'pierce']},
  {from:'venus',with:'jupiter',range:270,name:'Atmosfera em chamas',color:'#ffbb7a',burn:[4.3,13]},
  {from:'mars',with:'earth',range:260,name:'Plasma gravitacional',color:'#fbb7f0',when:t=>t.slow<.95,extra:[.25,'plasma']},
  {from:'neptune',with:'uranus',range:290,name:'Tempestade crioelétrica',color:'#91edff',when:t=>t.slow<.9||t.freeze>0,extra:[.27,'electric']},
  {from:'venus',with:'mars',range:250,name:'Estufa de plasma',color:'#ffcc83',burn:[4.8,0]}
 ]
 const activeCombos=d=>combos.filter(c=>c.from===d.type&&nearby(d,c.with,c.range))
 function onHit(p,target){
  if(target.hp<=0||(target.comboCooldown||0)>simTime)return
  const c=activeCombos(p.owner).find(c=>!c.when||c.when(target));if(!c)return
  if(c.extra)applyDamage(target,p.damage*c.extra[0],c.extra[1],true)
  if(c.burn){target.burnTimer=Math.max(target.burnTimer,c.burn[0]);target.burnDps=Math.max(target.burnDps,c.burn[1])}
  target.comboCooldown=simTime+3.2;FX.burst(target.x,target.y,c.color,14);FX.ring(target.x,target.y,c.color,54,.4,2)
  // O nome aparece só na primeira vez de cada batalha; depois basta o efeito.
  if(!comboSeen.has(c.name)){comboSeen.add(c.name);FX.text(target.x,target.y-target.size*.6-10,c.name,c.color,true)}
  runStats.score+=10;AudioSystem.play('combo')
 }
 function onEnemyDefeated(e){
  if(e.type!=='cometBoss'||e.x<=sun.x+210||enemies.length>=72)return
  for(const offset of [-42,50])enemies.push(createEnemy('ice',e.lane,{x:e.x+offset,hp:95,maxHp:95,speed:35,reward:10,size:50,tag:'FRAGMENTO'}))
  showToast('O cometa se partiu em dois.')
 }

 /* ---------- perguntas e recompensas ---------- */
 const classDefaults=()=>({assessment:false,allowPenalty:false,questionMode:'mixed',questions:[],results:[],history:[],records:{}})
 function classroom(){
  const d=Progress.data;d.orbitalClass={...classDefaults(),...(d.orbitalClass&&typeof d.orbitalClass==='object'?d.orbitalClass:{})};const c=d.orbitalClass
  for(const id of ['questions','results','history'])if(!Array.isArray(c[id]))c[id]=[]
  if(!c.records||typeof c.records!=='object')c.records={}
  if(Progress.anonymous)Object.assign(c,{assessment:false,allowPenalty:false,questionMode:'original',questions:[]})
  else{const s=TeacherConsole.settings();Object.assign(c,{assessment:s.assessment,allowPenalty:s.allowPenalty,questionMode:s.questionMode,questions:[]})}
  return c
 }
 const attempt=cp=>Math.max(1,Number(attempts[cp]||1))
 const nextAttempt=cp=>{attempts[cp]=attempt(cp)+1}
 function question(phase,cp){
  const custom=Progress.anonymous?null:TeacherConsole.questionFor(phase,cp)
  return custom?{...custom,kind:'choice',skill:custom.skill||'Questão personalizada'}:questions[Math.min(7,phase)][cp]
 }
 const penaltyEnabled=()=>{const c=classroom();return !c.assessment||!!c.allowPenalty}
 function recordAnswer(correct,record){const r=classroom().results;r.push({...record,result:correct?'Acerto':'Erro'});if(r.length>1000)r.splice(0,r.length-1000)}
 const KNOWLEDGE={eccentricity:['range',1.08],focus:['damage',1.08],gravity:['speed',.92],mass:['damage',1.06],period:['rate',.94],speed:['rate',.96],areas:['range',1.06],escape:['damage',1.08],order:['range',1.07]}
 function physicsBonus(q){const [key,factor]=KNOWLEDGE[q.kind]||['damage',1.04];physicsEffects.push({key,factor});return {rate:'Até o fim da missão, as torres disparam mais rápido.',speed:'Até o fim da missão, os inimigos ficam mais lentos.',range:'Até o fim da missão, o alcance aumenta.',damage:'Até o fim da missão, os ataques ficam mais fortes.'}[key]}
 const addPerk=()=>{pendingPerks++;offered=null}
 const perkChoices=()=>offered||=shuffle([...perks]).slice(0,3)
 function takePerk(id){
  chosen.push(id);pendingPerks=Math.max(0,pendingPerks-1);offered=null
  if(id==='reserve')addEnergy(240)
  if(id==='shield')for(const d of defenders){d.hp=Math.min(d.maxHp,d.hp+d.maxHp*.22);FX.ring(d.x,d.y,'#9af0c8',56,.6,2)}
  if(id==='spark'){powerCharges.flare++;powerCharges.shift++}
  AudioSystem.play('perk')
 }
 function finishStage(win){
  if(stageSaved)return
  const c=classroom();c.history.push({date:new Date().toISOString(),chapter:waveIndex+1,mode:gameMode,challenge:randomModifier||'',victory:win?'Sim':'Não',score:runStats.score,correct:runStats.correct,kills:runStats.kills,health});if(c.history.length>300)c.history.splice(0,c.history.length-300)
  if(win&&gameMode==='challenge'&&randomModifier)c.records[randomModifier]=Math.max(c.records[randomModifier]||0,runStats.score)
  stageSaved=true
 }

 /* ---------- desfazer ---------- */
 const canUndo=()=>!!undo&&!gameOver&&!phaseCompletePending&&Date.now()-undo.at<=UNDO_MS
 function registerPlacement(d,type,cost){undo={id:d.id,type,cost,at:Date.now()};clearTimeout(undoTimer);undoTimer=setTimeout(()=>Interface.play(),UNDO_MS+100);Interface.play()}
 function invalidateUndo(){undo=null;clearTimeout(undoTimer);Interface.play()}
 function undoBuild(){
  if(!canUndo()||TutorialGuide.locksSimulation())return
  const d=defenders.find(t=>t.id===undo.id),moon=undo.type==='moon'
  if(!d||(moon?!d.moon||d.moon.level>1:d.level>1||d.hp<d.maxHp-.5))return invalidateUndo()
  if(moon)d.moon=null;else{defenders=defenders.filter(x=>x!==d);if(selectedTower===d)hideTowerPanel()}
  addEnergy(undo.cost);AudioSystem.play('undo');FX.burst(d.x,d.y,'#cfe0ff',10);invalidateUndo();Interface.hud();Interface.deck();saveRun()
 }
 return {challenges,events,init:classroom,reset,nextRound,exportState,importState,prepareWave,safeText:esc,stat,enemySpeed,current,tick,activeCombos,onHit,onEnemyDefeated,registerPlacement,invalidateUndo,undoBuild,canUndo,canAddTower,question,attempt,nextAttempt,penaltyEnabled,recordAnswer,physicsBonus,addPerk,perkChoices,takePerk,finishStage,records:()=>classroom().records}
})()
