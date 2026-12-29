/* Telas: HUD, baralho, painel da torre, resultado e a central (campanha, oficina, observatório). */
const Interface=(()=>{
 const esc=Expansion.safeText,fmt=n=>Math.round(Number(n)||0).toLocaleString('pt-BR'),dec=(n,d=1)=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:d})
 const art=id=>assetPath(imageMap[id]),show=(id,on)=>$(id).classList.toggle('hidden',!on),set=(id,text)=>{const n=$(id);if(n.textContent!==String(text))n.textContent=text}
 const stars=n=>[0,1,2].map(i=>icon('star',i<n?'on':'')).join('')
 let hubMode=null,wasPaused=false,focusBefore=null,towerKey='',cardTimer=0,hoverUnit=null

 const MODALS=['quizModal','resultModal','sellConfirmModal','hubModal']
 const blocked=()=>MODALS.some(id=>!$(id).classList.contains('hidden'))||!!document.querySelector('.teacher-confirm-mask')
 function all(){deck();powers();brief();tower();hud();play()}

 /* ---------- HUD ---------- */
 function hud(){
  set('energyValue',fmt(Math.floor(energy)));set('healthValue',Math.max(0,health));document.querySelector('.vital.core').classList.toggle('low',health<=initialHealth*.35)
  const progress=waveTotal?Math.min(100,waveSpawned/waveTotal*100):0;$('missionProgress').style.width=progress+'%';document.querySelector('.timeline').setAttribute('aria-valuenow',Math.round(progress))
  ;[...$('checkpointTrack').children].forEach((n,i)=>{n.className=checkpointStates[i]||'';n.style.left=CHECKPOINTS[i]*100+'%'})
  for(const c of $('cardDeck').querySelectorAll('.card')){const cost=unitDefs[c.dataset.unit].cost;c.classList.toggle('poor',energy<cost);c.style.setProperty('--fill',Math.min(1,energy/cost))}
  bossBar();eventBar();if(selectedTower)tower();powers();TutorialGuide.tick()
 }
 function bossBar(){
  const b=enemies.filter(e=>isBoss(e)&&e.hp>0).sort((a,b)=>b.maxHp-a.maxHp)[0],box=$('bossBar');box.classList.toggle('hidden',!b);document.querySelector('.timeline').classList.toggle('hidden',!!b);if(!b)return
  box.firstElementChild.textContent=b.name;const life=box.querySelector('span'),shield=box.querySelector('em');life.style.width=Math.max(0,b.hp/b.maxHp*100)+'%';shield.style.width=b.maxShield?Math.max(0,b.shield/b.maxShield*100)+'%':0
 }
 function eventBar(){
  const e=Expansion.current(),box=$('spaceEvent');box.classList.toggle('hidden',!e);if(!e){box.dataset.key='';return}
  const key=e.id+e.warning+e.seconds;if(box.dataset.key===key)return;box.dataset.key=key;box.classList.toggle('warning',e.warning);box.innerHTML=`${icon(e.icon)}<strong>${e.name}</strong><span>${e.warning?'Em '+e.seconds+' s. ':''}${e.active}</span>${e.warning?'':`<b>${e.seconds} s</b>`}`
 }
 function play(){
  const boss=running&&penaltyBossActive,state=gameOver?'Fim de jogo':phaseCompletePending?'Sistema estável':!running?'Preparação':paused?'Em pausa':boss?'Superboss':'Batalha'
  set('phaseBadge',(gameMode==='endless'?`Onda ${endlessRound} · `:gameMode==='challenge'?'Desafio · ':`Capítulo ${waveIndex+1} · `)+state);set('missionTitle',waves[waveIndex].short)
  const start=$('startWaveBtn'),live=running&&!paused;start.classList.toggle('hidden',live||phaseCompletePending);start.textContent=gameOver?'Jogar de novo':running?'Continuar':gameMode==='endless'&&endlessRound>1?'Próxima onda':'Iniciar batalha'
  show('pauseBtn',live);show('undoBuildBtn',Expansion.canUndo());show('labBtn',!live)
  document.body.classList.toggle('in-battle',running);document.body.classList.toggle('is-paused',running&&paused);$('wavePreview').classList.toggle('gone',running||gameOver||!!selectedTower)
 }
 const pulseEnergy=()=>{const n=document.querySelector('.vital.energy');n.classList.remove('pulse');void n.offsetWidth;n.classList.add('pulse')}

 /* ---------- baralho ---------- */
 function deck(){
  const box=$('cardDeck'),units=deckUnits(),key=units.join()
  if(box.dataset.key!==key){
   box.dataset.key=key;box.style.setProperty('--n',units.length)
   box.replaceChildren(...units.map((id,i)=>{
    const u=unitDefs[id],b=document.createElement('button');b.type='button';b.className='card';b.dataset.unit=id;b.setAttribute('aria-label',`${u.name}, ${u.role}, ${u.cost} de energia. ${u.tip}`)
    b.innerHTML=`${i<10?`<kbd>${(i+1)%10}</kbd>`:''}<img src="${art(id)}" alt="" draggable="false"><strong>${u.short||u.name}</strong><span class="cost">${u.cost}</span>`
    b.onclick=()=>selectUnit(selected===id&&!TutorialGuide.expectedPlacementType()?null:id);b.onpointerenter=e=>{if(e.pointerType==='mouse'){hoverUnit=id;info()}};b.onpointerleave=()=>{hoverUnit=null;info()};return b
   }))
   if(gameMode==='campaign'){const next=Object.keys(unitDefs).length-units.length;if(next>0&&randomModifier===null){const n=document.createElement('span');n.className='more';n.textContent=`+${next} nos próximos capítulos`;box.appendChild(n)}}
  }
  for(const c of box.querySelectorAll('.card')){const on=c.dataset.unit===selected;c.classList.toggle('selected',on);c.setAttribute('aria-pressed',on)}
  info()
 }
 function info(){const u=unitDefs[hoverUnit||selected];$('dockInfo').innerHTML=u?`<strong>${u.name}</strong><em>${u.role}</em>${u.tip}`:'Escolha uma construção para posicionar.'}
 function selectUnit(id){
  selected=id;powerMode=null;hideTowerPanel();deck();powers();if(!id)return
  AudioSystem.play('click');$('cardDeck').querySelector('.selected')?.scrollIntoView({block:'nearest',inline:'nearest'});TutorialGuide.unitSelected(id)
 }
 function brief(){
  const w=waves[waveIndex],rule=Expansion.challenges.find(c=>c.id===randomModifier);set('briefTopic',gameMode==='challenge'&&rule?rule.label:w.topic);set('hintText',gameMode==='challenge'&&rule?rule.desc:gameMode==='endless'?'Cada onda chega mais forte. Suas construções permanecem.':w.dialogue)
  $('incomingEnemies').innerHTML=w.spawns.map(([type,count])=>`<span class="${BOSS_TYPES.includes(type)?'boss':''}" title="${behaviorLabel(enemyDefs[type].behavior)}"><img src="${art(enemyDefs[type].img)}" alt=""><b>${enemyDefs[type].name}</b><i>${count}</i></span>`).join('')
 }

 /* ---------- poderes ---------- */
 function powers(){
  const rail=$('powerRail'),ids=Object.keys(Arsenal.catalog).filter(id=>availablePower(id)>0),key=ids.map(id=>id+availablePower(id)).join()+(running&&!paused)+(powerMode?.id||'')
  if(rail.dataset.key===key)return;rail.dataset.key=key
  rail.replaceChildren(...ids.map(id=>{const p=Arsenal.catalog[id],b=document.createElement('button');b.type='button';b.className='power'+(powerMode?.id===id?' on':'');b.disabled=!running||paused;b.title=`${p.name} — ${p.desc}`;b.setAttribute('aria-label',`${p.name}, ${availablePower(id)} cargas. ${p.desc}`);b.innerHTML=`${icon(p.icon)}<b>${availablePower(id)}</b>`;b.onclick=()=>usePower(id);return b}))
  const shop=document.createElement('button');shop.type='button';shop.className='power shop';shop.title='Comprar poderes';shop.setAttribute('aria-label','Comprar poderes');shop.innerHTML=icon('plus');shop.onclick=()=>open('shop');rail.appendChild(shop)
 }

 /* ---------- inimigo ---------- */
 function enemy(e,pin=false){
  const box=$('enemyCard');clearTimeout(cardTimer);cardTimer=0
  if(!e){box.classList.add('hidden');hoverEnemy=null;return}
  hoverEnemy=e;const rank=Object.entries(e.resist).map(([t,v])=>[t,v*elementalAdvantage(e,t)]).sort((a,b)=>b[1]-a[1]),chip=([t])=>`<span style="--c:${damageColors[t]}">${damageNames[t]}</span>`
  box.innerHTML=`<strong>${esc(e.name)}</strong><p class="life"><b>${fmt(Math.max(0,e.hp))}</b> de ${fmt(e.maxHp)} de vida${e.shield>=1?` · escudo ${fmt(e.shield)}`:''}${e.armor?` · armadura ${fmt(e.armor)}`:''}</p><p class="chips"><small>Fraco contra</small>${rank.filter(([,v])=>v>1.12).slice(0,3).map(chip).join('')||'<span>nada em especial</span>'}</p><p class="chips weak"><small>Resiste a</small>${rank.filter(([,v])=>v<.85).slice(-3).map(chip).join('')||'<span>nada em especial</span>'}</p><p>${behaviorLabel(e.behavior)}</p>${pin&&Content.facts[e.type]?`<p class="fact">${Content.facts[e.type]}</p>`:''}`
  box.classList.remove('hidden');if(pin)cardTimer=setTimeout(()=>enemy(null),8000)
 }

 /* ---------- torre ---------- */
 function change(label,now,next,unit=''){const up=next!==undefined&&next!==now;return `<div><small>${label}</small><b>${now}${unit}</b>${up?`<i>${next}${unit}</i>`:''}</div>`}
 function towerStats(t,s,n){
  const u=unitDefs[t.type],x=k=>n?n[k]:undefined
  const life=change('Vida',fmt(s.maxHp),n&&fmt(n.maxHp))
  if(u.kind==='harvest')return change('Energia','+'+s.energyValue,n&&'+'+n.energyValue)+change('A cada',dec(s.rate),n&&dec(n.rate),' s')+life
  if(u.kind==='barrier')return life+change('Absorve',Math.round((1-s.blockDamageMultiplier)*100),n&&Math.round((1-n.blockDamageMultiplier)*100),'%')
  if(u.kind==='collector'||u.kind==='probe')return change('Alcance',fmt(s.range),n&&fmt(x('range')))+life
  return change('Dano',fmt(s.damage),n&&fmt(n.damage))+change('A cada',dec(s.rate,2),n&&dec(n.rate,2),' s')+change('Alcance',fmt(s.range),n&&fmt(n.range))+life
 }
 const pips=(level,branch)=>`<span class="pips">${[1,2,3,4].map(i=>`<i class="${i<=level?'on':''}"></i>`).join('')}${[1,2].map(i=>`<i class="branch ${i<=branch?'on':''}"></i>`).join('')}</span>`
 function upgradeBlock(item,type,cost,forbidden){
  const level=item.level||1,rank=item.branch?item.branchLevel||1:0,rows=Content.branches[type]||[],poor=energy<cost,off=poor||forbidden?'disabled':'',tag=item===selectedTower?'data-up':'data-moon'
  if(item.branch&&rank>=2)return `<p class="maxed">${rows[item.branch==='a'?0:1][0]} no nível máximo.</p>`
  if(level>=4&&!item.branch)return `<p class="choose">Escolha uma especialização · ${cost} de energia</p><div class="branches">${rows.map(([name,desc],i)=>`<button type="button" ${tag}="${i?'b':'a'}" ${off}><strong>${name}</strong><span>${desc}</span></button>`).join('')}</div>`
  return `<button type="button" class="primary wide" ${tag}="" ${off}>${item.branch?`Aprimorar ${rows[item.branch==='a'?0:1][0]}`:type==='moon'?'Melhorar a Lua':'Melhorar'} <span>${cost}</span></button>`
 }
 function tower(){
  const box=$('towerPanel'),t=selectedTower;if(!t||!defenders.includes(t)){if(!box.classList.contains('hidden')){box.classList.add('hidden');play()}towerKey='';return}
  const u=unitDefs[t.type],s=getTowerStats(t),cost=getUpgradeCost(t),m=t.moon,moonCost=m?getMoonUpgradeCost(m):0,forbidden=randomModifier==='noUpgrades',key=[t.id,t.level,t.branch,t.branchLevel,energy>=cost,m?.level,m?.branch,m?.branchLevel,energy>=moonCost,Math.round(s.damage),Math.round(s.range),s.rate.toFixed(2),forbidden].join()
  if(key!==towerKey){
   towerKey=key;const next=(t.level||1)<4?getTowerStats(t,(t.level||1)+1):null,links=[...towerSynergies(t).map(x=>`${x.name}: ${x.desc}`),...Expansion.activeCombos(t).map(c=>`${c.name}: combo com ${unitDefs[c.with].name}.`)]
   box.innerHTML=`<button type="button" class="icon-btn panel-close" aria-label="Fechar">${icon('close')}</button><header><img src="${art(t.type)}" alt=""><div><h2>${u.name}</h2>${pips(t.level||1,t.branch?t.branchLevel||1:0)}</div></header><div class="life-bar"><span></span></div><div class="numbers">${towerStats(t,s,next)}</div>${links.length?`<ul class="links">${links.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${forbidden?'<p class="maxed">Este desafio não permite melhorias.</p>':upgradeBlock(t,t.type,cost,forbidden)}${m?`<div class="moon-block"><p><b>Lua</b>${pips(m.level||1,m.branch?m.branchLevel||1:0)}</p>${forbidden?'':upgradeBlock(m,'moon',moonCost,forbidden)}</div>`:''}<button type="button" class="link-btn sell">Vender por ${refundOf(t)}</button>`
   box.querySelector('.panel-close').onclick=hideTowerPanel;box.querySelector('.sell').onclick=sellSelectedTower
   box.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>upgradeSelectedTower(b.dataset.up||null));box.querySelectorAll('[data-moon]').forEach(b=>b.onclick=()=>upgradeMoon(t,b.dataset.moon||null))
  }
  const ratio=Math.max(0,t.hp/s.maxHp),bar=box.querySelector('.life-bar');bar.firstChild.style.width=ratio*100+'%';bar.title=`${fmt(t.hp)} de ${fmt(s.maxHp)} de vida`;bar.classList.toggle('low',ratio<.35)
  if(box.classList.contains('hidden')){box.classList.remove('hidden');enemy(null);play()}
 }
 function sale(t){show('sellConfirmModal',!!t);if(!t)return;$('sellConfirmTitle').textContent=`Vender ${unitDefs[t.type].name}?`;$('sellConfirmDescription').textContent=`Você recebe ${refundOf(t)} de energia de volta e o espaço fica livre.`;$('sellCancelBtn').focus()}

 /* ---------- resultado ---------- */
 function result({win,stars:n=0,prize,perfect}){
  const w=waves[waveIndex],l=lessons[w.lesson],finale=win&&gameMode==='campaign'&&waveIndex===7
  set('resultKicker',win?gameMode==='challenge'?'Desafio vencido':gameMode==='endless'?`Onda ${endlessRound} vencida`:`Capítulo ${waveIndex+1} concluído`:gameMode==='endless'?`Você chegou à onda ${endlessRound}`:'O Sol se apagou')
  set('resultTitle',finale?'O sistema está a salvo':win?l.title:'Dá para virar este jogo');set('resultText',finale?'Kepler e Newton têm um sucessor. A Órbita infinita e os desafios continuam abertos.':win?l.text:advice());set('resultFormula',win?l.formula:'')
  $('resultStars').innerHTML=win?stars(n):'';$('resultStars').title=win&&!perfect?'A terceira estrela pede três acertos de primeira.':''
  $('resultStats').innerHTML=[[fmt(runStats.score),'pontos'],[runStats.kills,'inimigos'],[runStats.correct+' de 3','descobertas'],[`${Math.max(0,health)} de ${initialHealth}`,'núcleo']].map(([v,k])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')
  $('resultPrize').innerHTML=win&&prize?.coins?`${icon('coin')} +${prize.coins} moedas ${prize.item?`${icon(Arsenal.catalog[prize.item].icon)} ${Arsenal.catalog[prize.item].name}`:''}`:''
  $('resultAction').textContent=!win?'Tentar de novo':gameMode==='endless'?'Próxima onda':finale||gameMode==='challenge'?'Jogar de novo':'Próximo capítulo';setTimeout(()=>{show('resultModal',true);$('resultAction').focus({preventScroll:true})},win?900:1300)
 }
 // Um conselho ligado ao que aconteceu nesta partida.
 function advice(){
  const kinds=new Set(runStats.types.map(id=>unitDefs[id].kind)),count=type=>waves[waveIndex].spawns.some(([t])=>t===type)
  if(!kinds.has('harvest')&&randomModifier!=='noSun')return 'Nenhum Mini Sol entrou em campo. Comece por eles: sem energia, a defesa não cresce.'
  if(!kinds.has('barrier'))return 'Faltou uma barreira. Coloque uma à direita dos atiradores para segurar os inimigos mais tempo.'
  if((count('ice')||count('runner'))&&!runStats.types.includes('mars')&&canPlace('mars'))return 'Vieram muitos corpos de gelo. O plasma de Marte causa quase o dobro de dano neles.'
  if(count('fire')&&!runStats.types.includes('uranus')&&canPlace('uranus'))return 'Meteoros de fogo resistem ao calor. Use Urano para congelá-los.'
  if((count('shield')||count('magnetic'))&&!runStats.types.includes('neptune')&&canPlace('neptune'))return 'Os escudos seguraram seus tiros. A eletricidade de Netuno os descarrega.'
  return 'Melhore as torres que já estão em campo antes de abrir novas, e guarde um poder para o chefe.'
 }
 function closeBattleModals(){for(const id of ['quizModal','resultModal','sellConfirmModal'])show(id,false);enemy(null)}

 /* ---------- central ---------- */
 const groups=[[['campaign','Capítulos'],['challenges','Desafios'],['score','Placar']],[['research','Pesquisa'],['shop','Poderes']],[['codex','Corpos celestes'],['atlas','Planetas'],['lab','Laboratório']],[['settings','Configurações'],['help','Como jogar'],['credits','Créditos']],[['debug','Testes']]]
 function open(mode){
  if(checkpointInProgress)return
  if(hubMode===null){wasPaused=paused;focusBefore=document.activeElement;if(running)setPaused(true);hideTowerPanel()}
  hubMode=mode;Physics.labUnmount();show('hubModal',true);const tabs=groups.find(g=>g.some(([id])=>id===mode)).filter(([id])=>Session.authenticated||!['score','settings'].includes(id))
  $('hubTabs').replaceChildren(...(tabs.length>1?tabs:[]).map(([id,name])=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.setAttribute('role','tab');b.setAttribute('aria-selected',id===mode);b.onclick=()=>open(id);return b}))
  const box=$('hubContent');box.innerHTML='';box.className=mode;$('hubIntro').textContent='';({campaign,challenges,score:el=>Session.score(el,head),research,shop,codex,atlas,lab,settings,help,credits,debug})[mode](box);document.querySelector('.hub').scrollTop=0;$('hubClose').focus({preventScroll:true})
 }
 function close(){
  if(hubMode===null)return;hubMode=null;Physics.labUnmount();show('hubModal',false);$('hubContent').innerHTML=''
  if(running&&!Session.visible)setPaused(wasPaused);all();Session.refresh();focusBefore?.isConnected&&focusBefore.focus({preventScroll:true});TutorialGuide.resumeUnlocks()
 }
 function head(title,intro=''){$('hubTitle').textContent=title;$('hubIntro').textContent=intro}
 function begin(index,mode,modifier){
  const go=()=>{close();startStage(index,mode,modifier)}
  if(!(gameStarted&&!gameOver&&!phaseCompletePending))return go()
  const box=$('hubContent');box.className='';head('Trocar de batalha?','A batalha em andamento será perdida. Estrelas, pesquisa e moedas continuam salvas.');box.innerHTML='<div class="row"><button type="button" class="ghost">Voltar</button><button type="button" class="primary">Começar outra</button></div>';box.querySelector('.ghost').onclick=()=>open(mode==='challenge'?'challenges':'campaign');box.querySelector('.primary').onclick=go
 }
 function campaign(box){
  const d=Progress.data,total=Object.values(d.stars).reduce((a,b)=>a+Number(b),0);head('Campanha',`${total} de 24 estrelas`)
  box.innerHTML=`<div class="chapters">${waves.map((w,i)=>{const open=i<d.unlocked;return `<button type="button" class="chapter${i===waveIndex&&gameMode==='campaign'?' current':''}" data-i="${i}" ${open?'':'disabled'} style="--c:${w.color}"><i>${i+1}</i><strong>${w.short}</strong><small>${w.topic}</small><span class="stars">${open?stars(d.stars[i]||0):icon('lock')}</span></button>`}).join('')}</div><button type="button" class="wide-card" id="endlessBtn" ${d.unlocked<5?'disabled':''}>${icon('orbit')}<span><strong>Órbita infinita</strong><small>${d.unlocked<5?'Abre depois do capítulo 4.':`Ondas cada vez mais fortes. Seu recorde: onda ${d.endlessBest}.`}</small></span></button>`
  box.querySelectorAll('.chapter').forEach(b=>b.onclick=()=>begin(Number(b.dataset.i)));$('endlessBtn').onclick=()=>begin(3,'endless')
 }
 function challenges(box){
  const saved=Expansion.records(),today=new Date().toLocaleDateString('sv-SE'),pool=['inner','noSun','fast','noUpgrades','eccentric'],daily=pool[([...today].reduce((s,c)=>s*31+c.charCodeAt(0),7)>>>0)%pool.length],last=Math.min(3,Progress.data.unlocked-1)
  head('Desafios','Uma regra diferente em cada batalha. O progresso da campanha não muda.')
  const order=[...Expansion.challenges].sort((a,b)=>(b.id===daily)-(a.id===daily))
  box.innerHTML=`<label class="field">Capítulo <select id="specialChapter">${waves.slice(0,Progress.data.unlocked).map((w,i)=>`<option value="${i}" ${i===last?'selected':''}>${i+1}. ${esc(w.short)}</option>`).join('')}</select></label><div class="grid">${order.map(c=>`<button type="button" class="tile${c.id===daily?' daily':''}" data-id="${c.id}">${icon(c.icon)}<strong>${c.label}</strong><span>${c.desc}</span><small>${c.id===daily?'Desafio de hoje':''}${saved[c.id]?`${c.id===daily?' · ':''}Recorde: ${fmt(saved[c.id])}`:''}</small></button>`).join('')}</div>`
  box.querySelectorAll('.tile').forEach(b=>b.onclick=()=>begin(Number($('specialChapter').value),'challenge',b.dataset.id))
 }
 function research(box){
  const d=Progress.data;head('Pesquisa',`${d.research} pontos para gastar. As melhorias valem em todos os capítulos.`)
  box.innerHTML=[...new Set(Content.research.map(n=>n.category))].map(group=>`<h3>${group}</h3><div class="grid two">${Content.research.filter(n=>n.category===group).map(n=>{const owned=Progress.has(n.id),missing=n.needs.filter(id=>!Progress.has(id)).map(id=>Content.research.find(x=>x.id===id).name);return `<button type="button" class="tile node${owned?' owned':''}" data-id="${n.id}" ${owned||missing.length||d.research<n.cost?'disabled':''}><strong>${n.name}</strong><span>${n.desc}</span><small>${owned?icon('check')+' Pesquisado':missing.length?'Antes: '+missing.join(' e '):n.cost+' pontos'}</small></button>`}).join('')}</div>`).join('')
  box.querySelectorAll('.node').forEach(b=>b.onclick=()=>{
   const n=Content.research.find(x=>x.id===b.dataset.id);if(Progress.has(n.id)||d.research<n.cost)return
   d.research-=n.cost;d.nodes.push(n.id);if(n.id==='defense')for(const t of defenders){const s=getTowerStats(t);t.hp+=s.maxHp-t.maxHp;t.maxHp=s.maxHp}
   Progress.persist();saveRun();AudioSystem.play('upgrade');research(box)
  })
 }
 function shop(box){
  head('Poderes',`Você tem ${fmt(Arsenal.data().coins)} moedas. Fases vencidas rendem mais.`)
  box.innerHTML=`<div class="grid two">${Object.entries(Arsenal.catalog).map(([id,p])=>`<article class="tile power-row">${icon(p.icon)}<div><strong>${p.name}</strong><span>${p.desc}</span>${Arsenal.stock(id)?`<small>${Arsenal.stock(id)} no estoque</small>`:''}</div><button type="button" class="ghost" data-id="${id}" aria-label="Comprar ${p.name} por ${p.price} moedas" ${Arsenal.data().coins<p.price||Arsenal.stock(id)>=99?'disabled':''}>${icon('coin')} ${p.price}</button></article>`).join('')}</div>`
  box.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{if(Arsenal.purchase(b.dataset.id)){showToast(`${Arsenal.catalog[b.dataset.id].name} no estoque.`);shop(box)}})
 }
 function codex(box){
  const bodies={...enemyDefs};superBosses.forEach((b,i)=>bodies['super'+i]={...b,tag:'SUPERBOSS'});const known=Progress.data.codex.filter(id=>bodies[id]);head('Observatório',`${known.length} de ${Object.keys(bodies).length} corpos encontrados em batalha.`)
  box.innerHTML=`<div class="codex-list">${Object.entries(bodies).map(([id,b])=>`<button type="button" data-id="${id}" ${known.includes(id)?'':'disabled'}><img src="${art(b.img)}" alt="${known.includes(id)?esc(b.name):'Ainda não encontrado'}" title="${known.includes(id)?esc(b.name):'Ainda não encontrado'}"></button>`).join('')}</div><article class="codex-entry"></article>`
  const entry=box.querySelector('.codex-entry'),pick=id=>{
   const b=bodies[id];box.querySelectorAll('[data-id]').forEach(n=>n.classList.toggle('on',n.dataset.id===id));if(!b){entry.innerHTML='<p>Enfrente um corpo em batalha para estudá-lo aqui.</p>';return}
   const line=(test)=>Object.entries(b.resist).filter(([,v])=>test(v)).map(([t])=>`<span style="--c:${damageColors[t]}">${damageNames[t]}</span>`).join('')||'<span>nada em especial</span>'
   entry.innerHTML=`<img src="${art(b.img)}" alt=""><div><h3>${b.name}</h3><p>${behaviorLabel(b.behavior)}</p><div class="numbers"><div><small>Vida</small><b>${fmt(b.hp)}</b></div><div><small>Armadura</small><b>${b.armor}</b></div><div><small>Escudo</small><b>${b.shield}</b></div></div><p class="chips"><small>Fraco contra</small>${line(v=>v>1.12)}</p><p class="chips weak"><small>Resiste a</small>${line(v=>v<.85)}</p><p class="fact">${Content.facts[id]||'Criatura de ficção: não representa um corpo celeste real.'}</p></div>`
  };box.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>pick(b.dataset.id));pick(known[known.length-1])
 }
 function atlas(box){
  const planets=[['mercury','Mercúrio',.383,.39,88,'Rochoso e quase sem atmosfera.'],['venus','Vênus',.949,.72,225,'Atmosfera densa, rica em dióxido de carbono.'],['earth','Terra',1,1,365,'O único planeta com vida confirmada.'],['mars','Marte',.532,1.52,687,'Tem a maior montanha vulcânica conhecida do Sistema Solar.'],['jupiter','Júpiter',11.2,5.20,4333,'Gigante gasoso com uma tempestade maior que a Terra.'],['saturn','Saturno',9.45,9.58,10759,'Anéis feitos sobretudo de gelo e fragmentos.'],['uranus','Urano',4.01,19.2,30688,'Gira praticamente deitado.'],['neptune','Netuno',3.88,30.1,60182,'Tem os ventos mais fortes entre os planetas.']]
  head('Planetas','Dados reais. Os poderes que eles têm no jogo são ficção.')
  box.innerHTML=`<div class="tabs small">${planets.map(([id,name])=>`<button type="button" data-id="${id}">${name}</button>`).join('')}</div><div class="atlas-view"><canvas width="720" height="300" role="img"></canvas><div class="numbers"></div><p class="fact"></p></div>`
  const c=box.querySelector('canvas'),g=c.getContext('2d');let current=planets[2]
  const pick=p=>{current=p;const [id,name,r,a,T,fact]=p;box.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-selected',b.dataset.id===id));c.setAttribute('aria-label',`${name} e a Terra na mesma escala de tamanho`);box.querySelector('.numbers').innerHTML=[['Raio',`${dec(r,3)} × Terra`],['Distância ao Sol',`${dec(a,2)} UA`],['Ano',T<1000?`${T} dias`:`${dec(T/365.25,1)} anos`],['a³ ÷ T²',dec(a**3/(T/365.25)**2,2)]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('');box.querySelector('.fact').textContent=fact+' A última conta dá perto de 1 em todos: é a terceira lei de Kepler.'}
  const loop=()=>{
   if(!c.isConnected)return;const [id,,r]=current,big=Math.max(r,1),top=id==='saturn'?92:122,R=top/big*r,E=top/big,gap=id==='saturn'?118:60,total=R*2+(id==='earth'?0:gap+E*2),x=360-total/2+R;g.clearRect(0,0,720,300);g.globalCompositeOperation='lighter';g.globalAlpha=.35;g.drawImage(Art.glow('#8fb6ff'),x-R*2,150-R*2,R*4,R*4);g.globalAlpha=1;g.globalCompositeOperation='source-over'
   Render.on(g,()=>Render.unitArt(id,x,150,id==='saturn'?R*2/.86:R*2))
   if(id!=='earth'){Render.on(g,()=>Render.unitArt('earth',x+R+gap+E,150,Math.max(10,E*2)));g.fillStyle='#a3a8bd';g.font='600 13px Manrope,sans-serif';g.textAlign='center';g.fillText('Terra',x+R+gap+E,150+E+22)}
   requestAnimationFrame(loop)
  };box.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>pick(planets.find(p=>p[0]===b.dataset.id)));pick(current);loop()
 }
 function lab(box){head('Laboratório orbital','Mexa nos controles e veja a órbita responder.');Physics.labMount(box);tutorialEvent('lab')}
 function help(box){
  head('Como jogar')
  box.innerHTML=`<div class="grid two help"><article><i>1</i><h3>Construa</h3><p>Escolha uma carta e clique num espaço da rota. Mini Sóis dão energia, atiradores causam dano e barreiras seguram o inimigo.</p></article><article><i>2</i><h3>Defenda</h3><p>Cada torre só atira na própria rota. Clique num planeta para melhorá-lo; no nível 4 ele ganha uma especialização.</p></article><article><i>3</i><h3>Descubra</h3><p>Três vezes por batalha aparece uma pergunta de Física. Acertar de primeira rende 250 pontos, 90 de energia e 3 de pesquisa.</p></article><article><i>4</i><h3>Evolua</h3><p>Pesquisa melhora sua defesa para sempre. Moedas compram poderes. A terceira estrela pede três acertos de primeira.</p></article></div><p class="keys"><kbd>1</kbd>–<kbd>0</kbd> escolher <kbd>Espaço</kbd> pausar <kbd>F</kbd> tela cheia <kbd>C</kbd> coletar energia <kbd>Esc</kbd> cancelar <kbd>Ctrl Z</kbd> desfazer</p><p class="fact">As rotas, os poderes e as colisões são invenções do jogo. As leis de Kepler e Newton aparecem nas descobertas, no laboratório e nos dados dos planetas.</p><button type="button" class="ghost" id="tutorialReplay">Rever o tutorial</button>`
  const replay=$('tutorialReplay');replay.classList.toggle('hidden',!Session.authenticated);replay.onclick=()=>{const go=()=>{wasPaused=false;close();TutorialGuide.restart()};Progress.anonymous?go():Session.authorizeChange('Rever o tutorial','A batalha atual será trocada pela primeira fase. O desempenho anterior continua salvo.',go)}
 }
 function credits(box){head('Créditos');box.innerHTML='<div class="grid two"><article class="tile"><small>Criação e desenvolvimento</small><strong>Lucas Xavier Nardelli</strong></article><article class="tile"><small>Criação e desenvolvimento</small><strong>Thiago Teodoro</strong></article></div><p class="fact">Fontes Cormorant Garamond e Manrope, sob licença SIL Open Font.</p>'}

 /* ---------- configurações ---------- */
 function applySettings(){const s=Progress.data.settings;for(const [cls,on] of [['high-contrast',s.contrast],['large-ui',s.large],['reduced-motion',s.reduced]])document.body.classList.toggle(cls,!!on);AudioSystem.volumes();Field.resize()}
 function settings(box){
  const s=Progress.data.settings,local=Progress.anonymous,confirmChange=(title,desc,ok,cancel)=>local?(window.confirm(`${title}?\n\n${desc}`)?ok():cancel?.()):Session.authorizeChange(title,desc,ok,cancel);head('Configurações')
  box.innerHTML=`<div class="settings-grid"><section><label class="line">Dificuldade<select id="difficultySelect"><option value="student">Estudante</option><option value="standard">Padrão</option><option value="expert">Astrofísico</option></select></label><p class="fact">Vale a partir da próxima batalha.</p>${[['master','Volume geral'],['music','Música'],['sfx','Efeitos']].map(([id,n])=>`<label class="line">${n}<input type="range" min="0" max="1" step="0.05" value="${s[id]}" data-range="${id}"></label>`).join('')}</section><section>${[['numbers','Números de dano'],['shake','Tremor de câmera'],['reduced','Menos animações'],['contrast','Alto contraste'],['large','Interface maior']].map(([id,n])=>`<label class="line">${n}<input type="checkbox" ${s[id]?'checked':''} data-check="${id}"></label>`).join('')}</section></div><div class="row wrap"><button type="button" class="ghost" id="exportSave">Exportar progresso</button><label class="ghost file">Importar progresso<input id="importSave" type="file" accept=".json,application/json"></label><button type="button" class="danger" id="resetSave">Apagar progresso</button></div><p id="saveFeedback" role="status"></p>`
  const say=t=>$('saveFeedback').textContent=t,save=()=>{Progress.persist();applySettings()};$('difficultySelect').value=s.difficulty;$('difficultySelect').onchange=e=>{s.difficulty=e.target.value;save()}
  box.querySelectorAll('[data-range]').forEach(n=>n.oninput=()=>{s[n.dataset.range]=Number(n.value);save()});box.querySelectorAll('[data-check]').forEach(n=>n.onchange=()=>{s[n.dataset.check]=n.checked;save()})
  $('exportSave').onclick=()=>{saveRun();const a=document.createElement('a'),url=URL.createObjectURL(new Blob([Progress.export()],{type:'application/json'}));a.href=url;a.download=local?`orbital-anonimo-save-${Progress.anonymousSlot}.json`:'orbital-progresso.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Progresso exportado.')}
  $('importSave').onchange=e=>{const input=e.target,file=input.files?.[0];if(!file)return;confirmChange('Importar progresso','As fases, as notas e o histórico deste jogador serão substituídos pelos do arquivo.',async()=>{try{const me={playerName:Progress.data.playerName,profileId:Progress.data.profileId},parsed=JSON.parse(await file.text());if(parsed.profileId&&parsed.profileId!==me.profileId)throw Error('este arquivo pertence a outro perfil.');Progress.import(JSON.stringify({...parsed,...me}));gameMode='campaign';randomModifier=null;if(!loadRun())resetGame(Progress.data.chapter);applySettings();wasPaused=running;settings(box);say('Progresso importado.')}catch(err){say('Não foi possível importar: '+err.message)}finally{input.value=''}},()=>{input.value=''})}
  $('resetSave').onclick=()=>confirmChange('Apagar progresso','Capítulos, pesquisa, moedas, recordes e respostas deste perfil serão apagados. Não dá para desfazer.',()=>{const {playerName,profileId,classroom}=Progress.data;Progress.reset();if(playerName&&profileId){Object.assign(Progress.data,{playerName,profileId,classroom});Progress.persist()}wasPaused=false;TutorialGuide.resetForSave();close();startStage(0);applySettings();showToast('Progresso apagado.')})
 }
 // Só em servidor local: no site publicado, os alunos chegariam aqui com F8.
 const canDebug=['localhost','127.0.0.1','[::1]',''].includes(location.hostname)
 function debug(box){
  head('Testes','Disponível só neste computador.')
  box.innerHTML=`<div class="row wrap"><button type="button" class="ghost" data-do="energy">+1.000 de energia</button><button type="button" class="ghost" data-do="kill">Eliminar alvos</button><button type="button" class="ghost" data-do="quiz">Próxima descoberta</button><button type="button" class="ghost" data-do="super">Superboss</button><button type="button" class="ghost" data-do="unlock">Liberar tudo</button></div><label class="field">Inimigo <select id="debugEnemy">${Object.entries(enemyDefs).map(([id,d])=>`<option value="${id}">${d.name}</option>`).join('')}</select><button type="button" class="ghost" data-do="spawn">Invocar</button></label>${[['invincible','Invencível'],['hitboxes','Áreas de colisão'],['fps','Quadros por segundo'],['slow','Câmera lenta']].map(([id,n])=>`<label class="line">${n}<input type="checkbox" data-flag="${id}" ${debugState[id]?'checked':''}></label>`).join('')}`
  const live=()=>{close();if(!running)beginPhase();setPaused(false)},acts={energy(){addEnergy(1000);hud()},kill(){enemies.forEach(e=>e.hp=0);live()},quiz(){if(checkpointIndex<3){live();showCheckpoint(waveIndex,checkpointIndex)}},super(){live();spawnSuperboss(waveIndex,Math.min(2,checkpointIndex))},unlock(){Progress.data.unlocked=8;Object.keys(unitDefs).forEach(id=>Progress.data.unlockTipsSeen.includes(id)||Progress.data.unlockTipsSeen.push(id));Progress.persist();all()},spawn(){const type=$('debugEnemy').value;live();enemies.push(createEnemy(type,2,{x:1100}));Progress.discover(type)}}
  box.querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>acts[b.dataset.do]());box.querySelectorAll('[data-flag]').forEach(n=>n.onchange=()=>{debugState[n.dataset.flag]=n.checked})
 }

 /* ---------- controles ---------- */
 const fullscreen=()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.({navigationUI:'hide'});p?.catch(()=>{})}catch{}}
 function pointer(e){
  const p=Field.fromClient(e.clientX,e.clientY);hoverCell=nearestCell(p);const live=running&&!paused,near=enemyAt(p)
  // Passar o cursor já recolhe a energia: menos cliques, mais estratégia.
  if(live&&!powerMode)for(let i=energyOrbs.length-1;i>=0;i--)if(Math.hypot(p.x-energyOrbs[i].x,p.y-energyOrbs[i].y)<30)collectOrb(i)
  if(e.pointerType==='mouse'){if(near){if(near!==hoverEnemy)enemy(near)}else if(hoverEnemy&&!cardTimer)enemy(null);canvas.style.cursor=powerMode||near||towerAt(hoverCell)?'pointer':hoverCell&&selected&&cellFree(hoverCell)?'copy':'default'}
 }
 function cancel(){if(powerMode){powerMode=null;powers()}else if(selectedTower)hideTowerPanel();else if(selected)selectUnit(null)}
 function keys(e){
  if(e.key==='F8'&&canDebug&&Session.authenticated){e.preventDefault();hubMode==='debug'?close():open('debug');return}
  if(e.key==='Tab'){trap(e);return}
  if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return
  if(e.key==='Escape'){if(hubMode!==null){e.preventDefault();close()}else if(!Session.visible&&!blocked())cancel();return}
  if(Session.visible||blocked())return
  if(e.code==='Space'){e.preventDefault();togglePause();return}
  if(e.ctrlKey||e.metaKey){if(e.key.toLowerCase()==='z'){e.preventDefault();Expansion.undoBuild()}return}
  if(e.key.toLowerCase()==='f'){fullscreen();return}
  if(e.key.toLowerCase()==='c'&&running&&!paused){for(let i=energyOrbs.length-1;i>=0;i--)collectOrb(i);return}
  if(/^\d$/.test(e.key)){const id=deckUnits()[(Number(e.key)+9)%10];if(id)selectUnit(id);return}
  const move={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key]
  if(e.target===canvas&&(move||e.key==='Enter')){e.preventDefault();if(move){keyboardCell.lane=Math.max(0,Math.min(4,keyboardCell.lane+move[0]));keyboardCell.col=Math.max(0,Math.min(6,keyboardCell.col+move[1]))}const x=gridX[keyboardCell.col];hoverCell={...keyboardCell,x,y:curveY(keyboardCell.lane,x)};if(!move)placeAt(hoverCell)}
 }
 function trap(e){
  const box=[...document.querySelectorAll('.modal:not(.hidden)')].pop();if(!box)return
  const list=[...box.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled)')].filter(n=>n.offsetParent!==null),first=list[0],end=list[list.length-1];if(!first)return
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();end.focus()}else if(!e.shiftKey&&(document.activeElement===end||!box.contains(document.activeElement))){e.preventDefault();first.focus()}
 }
 function init(){
  $('hubClose').onclick=close;$('hubModal').onclick=e=>{if(e.target===$('hubModal'))close()};$('labBtn').onclick=()=>open('lab');$('fullBtn').onclick=fullscreen;$('undoBuildBtn').onclick=Expansion.undoBuild;$('startWaveBtn').onclick=startWave;$('pauseBtn').onclick=togglePause
  $('speedBtn').onclick=()=>{const top=Progress.has('supernova')?3:2;speedScale=speedScale>=top?1:speedScale+1;$('speedBtn').textContent=speedScale+'×';$('speedBtn').classList.toggle('on',speedScale>1)}
  $('sellCancelBtn').onclick=()=>closeSale(false);$('sellConfirmBtn').onclick=()=>closeSale(true);$('resultAction').onclick=()=>{show('resultModal',false);continueAfterResult()};$('resultCampaignBtn').onclick=()=>{show('resultModal',false);phaseCompletePending=false;gameOver=true;Progress.data.resume=null;Progress.persist();all();open('campaign')}
  canvas.addEventListener('pointermove',pointer);canvas.addEventListener('pointerleave',()=>{hoverCell=null;if(!cardTimer)enemy(null)});canvas.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')hoverCell=null});canvas.addEventListener('click',e=>placeAt(Field.fromClient(e.clientX,e.clientY)));canvas.addEventListener('contextmenu',e=>{e.preventDefault();cancel()})
  $('cardDeck').addEventListener('wheel',e=>{const d=$('cardDeck');if(d.scrollWidth>d.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();d.scrollLeft+=e.deltaY}},{passive:false})
  addEventListener('keydown',keys)
 }
 return {init,all,hud,play,deck,brief,powers,tower,enemy,sale,result,blocked,closeBattleModals,pulseEnergy,open,close,applySettings,fullscreen}
})()
