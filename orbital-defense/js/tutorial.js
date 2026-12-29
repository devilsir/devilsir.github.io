/* Tutorial da primeira missão e treino curto de cada construção nova.
   Um cartão por vez: diz o que fazer, destaca onde e espera. */
const TutorialGuide=(()=>{
 const version=3
 const steps=[
  {title:'Bem-vindo, defensor',text:'Meteoros avançam pelas rotas em direção ao Sol. Coloque planetas no caminho e não deixe nada chegar ao núcleo.',manual:true,next:'Começar'},
  {title:'Primeiro, energia',text:'O Mini Sol produz a energia que paga todo o resto. Escolha a carta dele.',event:'select-miniSun',card:'miniSun'},
  {title:'Coloque-o na rota de cima',text:'Clique no espaço em destaque.',event:'miniSun',cell:[0,1],unit:'miniSun'},
  {title:'Agora, um atirador',text:'Mercúrio dispara em tudo o que vier pela mesma rota.',event:'select-mercury',card:'mercury'},
  {title:'Cubra a outra rota',text:'Cada torre só alcança a própria rota, então nenhuma pode ficar vazia.',event:'attacker',cell:[2,2],unit:'mercury'},
  {title:'Tudo pronto',text:'A batalha só começa quando você quiser. Dá para construir com o jogo pausado também.',event:'start',el:'#startWaveBtn'},
  {title:'Colete a energia',text:'Passe o cursor ou toque na partícula dourada antes que o anel se feche.',event:'collect',orb:true,soft:true},
  {title:'Conheça o inimigo',text:'Clique no asteroide para ver a vida e o tipo de dano que funciona melhor.',event:'inspect',enemy:true,pause:true},
  {title:'Três descobertas por batalha',text:'Quando a linha do topo chega a um marcador, tudo para e vem uma pergunta de Física. Acertar rende energia.',manual:true,pause:true,el:'.timeline',next:'Entendi'},
  {event:'checkpoint',wait:true},
  {title:'Júpiter chegou',text:'Ele não ataca: é a muralha que segura os inimigos enquanto os outros atiram.',event:'select-jupiter',card:'jupiter',pause:true},
  {title:'Barreiras vão na frente',text:'Coloque Júpiter à direita dos atiradores.',event:'barrier',cell:[0,5],unit:'jupiter',pause:true},
  {title:'Melhore quem já está em campo',text:'Clique em um planeta e depois em Melhorar. No nível 4 você escolhe uma especialização.',event:'upgrade',upgrade:true,pause:true},
  {title:'Guarde os poderes para emergências',text:'Cada um tem poucas cargas. Vencer fases e chefes rende outras.',manual:true,pause:true,el:'#powerRail',next:'Jogar'}
 ]
 let unlock=null,queue=[],autoPaused=false,raf=0,shown=''
 const inMain=()=>!tutorialDone&&waveIndex===0&&gameMode==='campaign'
 const training=id=>Content.training[id]||{}
 const mentor=()=>assetPath(waveIndex>=4?'newton_retrato.png':'kepler_retrato.png')
 function unlockStep({id,phase,cell,hostId}){
  const u=unitDefs[id],t=training(id)
  if(phase==='intro')return {title:u.name,kicker:'Nova construção',text:`${u.tip} Neste capítulo, use contra ${t.enemy}.`,manual:true,pause:true,card:id,next:'Experimentar'}
  if(phase==='select')return {title:`Escolha ${u.name}`,text:'Clique na carta em destaque.',card:id,pause:true}
  return {title:id==='moon'?'Clique na Terra':`Posicione ${u.name}`,text:id==='moon'?'A Lua se prende a um planeta que já está em campo.':'Clique no espaço em destaque.',cell,hostId,unit:id,pause:true}
 }
 const step=()=>unlock?unlockStep(unlock):inMain()?steps[tutorialStep]:null
 const visibleEnemy=()=>enemies.find(e=>e.hp>0&&e.x<W-40)
 // Alguns passos esperam algo aparecer em campo antes de surgir.
 const ready=s=>!!s&&!s.wait&&(!s.orb||energyOrbs.length>0)&&(!s.enemy||!!visibleEnemy())&&(!s.upgrade||defenders.length>0)
 const blocked=()=>Session.visible||checkpointInProgress||gameOver||phaseCompletePending||Interface.blocked()
 const locksSimulation=()=>{const s=step();return !blocked()&&ready(s)&&!!s.pause}
 function autoPause(on){if(on&&running&&!paused){autoPaused=true;setPaused(true)}else if(!on&&autoPaused){autoPaused=false;if(running&&!gameOver)setPaused(false)}}
 const seen=()=>Array.isArray(Progress.data.unlockTipsSeen)?Progress.data.unlockTipsSeen:Progress.data.unlockTipsSeen=['miniSun','mercury']
 function markSeen(id){if(!seen().includes(id))seen().push(id);queue=queue.filter(x=>x!==id)}
 function hide(){cancelAnimationFrame(raf);raf=0;shown='';$('tutorial').classList.add('hidden')}

 function advance(){
  if(unlock){if(unlock.phase==='intro'){unlock.phase='select';render()}return}
  const s=step();if(!s?.manual)return
  tutorialStep++;if(tutorialStep>=steps.length)finish(false);else{saveRun();render()}
 }
 function event(name){
  if(!inMain()||unlock||steps[tutorialStep]?.event!==name)return false
  tutorialStep++;if(steps[tutorialStep]?.card==='jupiter')markSeen('jupiter');if(name==='select-jupiter'||name==='upgrade')hideTowerPanel();saveRun();render();return true
 }
 function finish(skipped){
  tutorialDone=true;tutorialStep=steps.length;hide();autoPause(false);Progress.data.tutorialDismissed=skipped
  if(!skipped){markSeen('jupiter');grant('tutorial')}
  Progress.persist();saveRun();scanUnlocks();resumeUnlocks()
 }
 function skip(){if(unlock)finishUnlock();else if(inMain())finish(true)}
 function unitSelected(id){
  if(unlock?.phase==='select'&&unlock.id===id){
   const t=training(id);if(t.host){const h=ensureTrainingHost();if(!h){finishUnlock();return}unlock.hostId=h.id}else{unlock.cell=freeCell(t.cell);if(!unlock.cell){finishUnlock();return}}
   unlock.phase='placement';render()
  }
  tutorialEvent('select-'+id)
 }
 function afterPlacement(tower,id){
  if(unlock?.phase!=='placement'||unlock.id!==id)return
  if(id==='janus')setupJanusTraining(tower);if(id==='collector')setupCollectorTraining(tower)
  finishUnlock()
 }
 function finishUnlock(){markSeen(unlock.id);unlock=null;hide();if(!next())autoPause(false);saveRun()}
 function scanUnlocks(){for(const id of Content.stageUnlocks[waveIndex]||[])if(isUnlocked(id)&&!seen().includes(id)&&!queue.includes(id)&&unlock?.id!==id)queue.push(id)}
 function next(){
  if(unlock||inMain()||blocked())return !!unlock
  while(queue.length){const id=queue.shift();if(!seen().includes(id)&&canPlace(id)&&unitUnlockStage(id)===waveIndex){unlock={id,phase:'intro'};break}}
  if(unlock)render();return !!unlock
 }
 function resumeUnlocks(){scanUnlocks();if(inMain())render();else next()}

 /* ---------- quem pode clicar onde ---------- */
 function pausedCanvasAction(){const s=step();if(!paused||!ready(s)||!s.pause||blocked())return null;return s.event==='inspect'?'inspect':s.unit?'placement':null}
 function expectedPlacementType(){const s=step();return s?.unit&&!blocked()?s.unit:null}
 // Só completa a energia que falta para a ação obrigatória do treino.
 function ensureEnergy(s){const need=s.unit?unitDefs[s.unit].cost:s.upgrade&&selectedTower?getUpgradeCost(selectedTower):0;if(need>energy){energy=need;Interface.hud()}}

 /* ---------- destaque ---------- */
 const around=(x,y,r)=>{const p=Field.toClient(x,y),k=Math.max(30,r*Field.s);return {left:p.x-k,top:p.y-k,width:k*2,height:k*2}}
 function target(s){
  if(s.upgrade){const b=!$('towerPanel').classList.contains('hidden')&&$('towerPanel').querySelector('[data-up]');if(b)return b.getBoundingClientRect();const d=defenders.find(t=>t.type==='jupiter')||defenders[0];return around(d.x,d.y,64)}
  if(s.hostId){const d=defenders.find(t=>t.id===s.hostId);return d&&around(d.x,d.y,62)}
  if(s.cell){const c=Array.isArray(s.cell)?{lane:s.cell[0],col:s.cell[1]}:s.cell;return around(gridX[c.col],curveY(c.lane,gridX[c.col]),50)}
  if(s.orb){const o=energyOrbs[0];return o&&around(o.x,o.y,40)}
  if(s.enemy){const e=visibleEnemy();return e&&around(e.x,e.y,Math.max(46,e.size*.7))}
  const el=s.card?document.querySelector(`.card[data-unit="${s.card}"]`):s.el&&document.querySelector(s.el);if(!el)return null
  if(s.card){const deck=$('cardDeck'),a=deck.getBoundingClientRect(),b=el.getBoundingClientRect();if(b.left<a.left||b.right>a.right)deck.scrollLeft+=b.left-a.left-a.width/2+b.width/2;if(b.top<a.top||b.bottom>a.bottom)deck.scrollTop+=b.top-a.top-a.height/2+b.height/2}
  return el.getBoundingClientRect()
 }
 function place(){
  const s=step();if(blocked()||!ready(s)){hide();return}
  const r=target(s),shades=$('tutorial').querySelectorAll('.shade'),spot=$('tutorialSpotlight'),card=$('tutorialCard'),set=(n,l,t,w,h)=>{n.style.cssText=`left:${l}px;top:${t}px;width:${Math.max(0,w)}px;height:${Math.max(0,h)}px`}
  $('tutorial').classList.toggle('soft',!!s.soft);const vw=innerWidth,vh=innerHeight
  if(!r){set(shades[0],0,0,vw,vh);for(let i=1;i<4;i++)set(shades[i],0,0,0,0);spot.classList.add('hidden');card.style.cssText='left:50%;top:50%;transform:translate(-50%,-50%)'}
  else{
   const pad=8,l=Math.max(0,r.left-pad),t=Math.max(0,r.top-pad),w=Math.min(vw-l,r.width+pad*2),h=Math.min(vh-t,r.height+pad*2)
   set(shades[0],0,0,vw,t);set(shades[1],0,t,l,h);set(shades[2],l+w,t,vw-l-w,h);set(shades[3],0,t+h,vw,vh-t-h);spot.classList.remove('hidden');set(spot,l,t,w,h);spot.classList.toggle('round',!!(s.cell||s.orb||s.enemy||s.hostId))
   const cw=card.offsetWidth,ch=card.offsetHeight,gap=18,fits=v=>Math.max(10,Math.min(vh-ch-10,v));let x=l+w+gap,y=fits(t+h/2-ch/2)
   if(x+cw>vw-10)x=l-cw-gap
   if(x<10){x=Math.max(10,Math.min(vw-cw-10,l+w/2-cw/2));y=t-ch-gap>10?t-ch-gap:fits(t+h+gap)}
   card.style.cssText=`left:${x}px;top:${y}px`
  }
  raf=requestAnimationFrame(place)
 }
 function render(){
  const s=step();if(blocked()||!ready(s)){hide();if(!s||s.wait||!blocked())autoPause(false);return}
  ensureEnergy(s);autoPause(!!s.pause)
  const key=unlock?`${unlock.id}:${unlock.phase}`:String(tutorialStep);if(key===shown)return;shown=key
  $('tutorialTitle').textContent=s.title;$('tutorialText').textContent=s.text;$('tutorialMentor').src=mentor();$('tutorialNext').classList.toggle('hidden',!s.manual);$('tutorialNext').textContent=s.next||'Continuar';$('tutorialSkip').textContent=unlock?'Pular treino':'Pular tutorial'
  $('tutorial').classList.remove('hidden');cancelAnimationFrame(raf);place()
 }
 // Chamado pelo HUD: faz surgir o passo que estava esperando.
 function tick(){if(unlock||inMain()){if(unlock||ready(step()))render()}}
 function restart(){resetForSave();Progress.data.tutorialDismissed=false;Progress.data.achievements=Progress.data.achievements.filter(a=>a!=='tutorial');startStage(0);render()}
 function resetForSave(){unlock=null;queue=[];autoPaused=false;hide()}
 function init(){$('tutorialNext').onclick=advance;$('tutorialSkip').onclick=skip}
 return {version,init,event,render,tick,skip,restart,resetForSave,scanUnlocks,resumeUnlocks,unitSelected,afterPlacement,pausedCanvasAction,expectedPlacementType,locksSimulation}
})()
