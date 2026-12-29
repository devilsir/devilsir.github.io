/* Descobertas: a pergunta, a explicação e a melhoria escolhida, tudo na mesma janela. */
const quizModal=$('quizModal'),quizContinue=$('quizContinue'),quizRetry=$('quizRetry')
let quizAttemptStartedAt=0

function openQuizWindow({kicker,title,skill='',mentor}){
 hideTowerPanel();Interface.enemy(null);$('toast').classList.remove('show');quizModal.querySelector('.sheet').classList.remove('done')
 $('quizKicker').textContent=kicker;$('quizQuestion').textContent=title;$('quizSkill').textContent=skill;$('quizMentor').src=assetPath(mentor)
 for(const id of ['quizVisual','quizOptions','quizFeedback','quizPerks'])$(id).replaceChildren()
 $('quizFeedback').className='quiz-feedback hidden';$('quizPerks').classList.add('hidden');quizContinue.classList.add('hidden');quizRetry.classList.add('hidden')
 quizModal.classList.remove('hidden');quizModal.querySelector('.sheet').scrollTop=0
}
function showCheckpoint(phase,cp){
 checkpointInProgress=true;setPaused(true)
 const q=Expansion.question(phase,cp),visual=$('quizVisual')
 openQuizWindow({kicker:`Descoberta ${cp+1} de 3`,title:q.q,skill:q.skill||'',mentor:phase<4?'kepler_retrato.png':'newton_retrato.png'})
 if(q.kind==='choice'){
  shuffle(q.options.map((text,index)=>({text,index}))).forEach(({text,index},i)=>{
   const b=document.createElement('button');b.type='button';b.className='quiz-option';b.dataset.choice=index;b.innerHTML='<i></i><span></span>';b.firstChild.textContent='ABCD'[i]||i+1;b.lastChild.textContent=text;b.onclick=()=>answerCheckpoint(index);$('quizOptions').appendChild(b)
  })
 }else Physics.renderChallenge(q,visual,answerCheckpoint)
 quizAttemptStartedAt=Date.now();quizSession={phase,cp,startedAt:quizAttemptStartedAt};AudioSystem.play('question');Interface.all()
 quizModal.querySelector('#quizOptions button,#quizVisual button,#quizVisual input')?.focus({preventScroll:true});saveRun()
}
const EXPECTED={order:'1 → 2 → 3 UA',speed:'Periélio',areas:'Áreas iguais',focus:'Um dos focos da elipse'}
function answerCheckpoint(choice,details=null){
 if(!checkpointInProgress||!quizSession)return
 const phase=waveIndex,cp=checkpointIndex,q=Expansion.question(phase,cp),multiple=q.kind==='choice',correct=multiple?choice===q.correct:choice===true,attempt=Expansion.attempt(cp),feedback=$('quizFeedback'),why=Expansion.safeText(q.why)
 const record={
  date:new Date().toISOString(),player:Progress.data.playerName||'',profileId:Progress.data.profileId||'',chapter:phase+1,chapterTitle:waves[phase].short,checkpoint:cp+1,question:q.q,kind:q.kind,skill:q.skill||'',attempt,correct,
  selectedIndex:multiple?choice:null,selectedAnswer:multiple?String(q.options[choice]??''):details?.label||(correct?'Interação correta':'Interação incorreta'),
  correctIndex:multiple?q.correct:null,correctAnswer:multiple?String(q.options[q.correct]??''):Number.isFinite(q.target)?`${q.target.toLocaleString('pt-BR',{maximumFractionDigits:3})} (valor-alvo)`:EXPECTED[q.kind]||'Configuração correta',
  options:multiple?[...q.options]:[],responseSeconds:Math.round((Date.now()-quizAttemptStartedAt)/100)/10,mode:gameMode
 }
 runStats.answers.push(record);const history=Array.isArray(Progress.data.answerHistory)?Progress.data.answerHistory:Progress.data.answerHistory=[];history.push(record);if(history.length>1200)history.splice(0,history.length-1200)
 Expansion.recordAnswer(correct,record)
 const last=correct||attempt>=3
 $('quizOptions').querySelectorAll('button').forEach(b=>{const i=Number(b.dataset.choice);b.disabled=true;if(i===choice&&!correct)b.classList.add('wrong');if(i===q.correct&&last)b.classList.add('correct')})
 AudioSystem.play(correct?'correct':'wrong')
 if(!last){
  // Errar não revela a resposta: o aluno ainda tem outra tentativa.
  feedback.className='quiz-feedback bad';feedback.innerHTML=`<strong>Ainda não.</strong> ${multiple?'Releia o enunciado e compare as grandezas.':'Observe como os números mudam na simulação.'}`
  quizRetry.textContent=attempt===1?'Tentar de novo':'Última tentativa';quizRetry.classList.remove('hidden');quizRetry.focus();Expansion.nextAttempt(cp);saveRun();return
 }
 quizModal.querySelector('.sheet').classList.add('done');checkpointStates[cp]=correct?'ok':'failed';runStats.checkpointAttempts[cp]=correct?attempt:0;quizSession=null;checkpointIndex++
 if(correct){
  const [points,reward,science]=[[250,90,3],[160,60,2],[100,35,1]][attempt-1]
  addEnergy(reward);runStats.correct++;runStats.score+=points;runStats.checkpointScore+=points;temporaryBuff=12;Progress.earn(science)
  feedback.className='quiz-feedback good';feedback.innerHTML=`<strong>Certo!</strong> ${why}<p class="gains"><b>+${points}</b> pontos <b>+${reward}</b> energia <b>+${science}</b> pesquisa</p><p>${Expansion.physicsBonus(q)}</p>`
 }else{
  const boss=Expansion.penaltyEnabled();pendingSuperboss=boss?{phase,checkpoint:cp}:null
  feedback.className='quiz-feedback bad';feedback.innerHTML=`<strong>A resposta era outra.</strong> ${why}${boss?'<p>Uma anomalia se aproxima. Você recebe +180 de energia para enfrentá-la.</p>':''}`
 }
 // O bônus fica guardado: fechar a página agora não faz perdê-lo.
 if(tutorialDone||waveIndex!==0){Expansion.addPerk();renderPerks()}else{quizContinue.classList.remove('hidden');quizContinue.focus()}
 Interface.all();saveRun();(tutorialDone||waveIndex!==0?$('quizPerks'):feedback).scrollIntoView({block:'nearest'})
}
function renderPerks(){
 const box=$('quizPerks');box.classList.remove('hidden')
 box.innerHTML='<h3>Escolha uma melhoria para esta batalha</h3>'
 for(const p of Expansion.perkChoices()){const b=document.createElement('button');b.type='button';b.className='perk';b.innerHTML=`${icon(p.icon)}<strong>${p.name}</strong><span>${p.text}</span>`;b.onclick=()=>{Expansion.takePerk(p.id);closeCheckpoint()};box.appendChild(b)}
 box.querySelector('.perk')?.focus({preventScroll:true})
}
// Retoma uma escolha pendente de um save fechado no meio da descoberta.
function offerPendingPerk(){checkpointInProgress=true;setPaused(true);openQuizWindow({kicker:'Recompensa pendente',title:'Sua descoberta rendeu uma melhoria.',mentor:waveIndex<4?'kepler_retrato.png':'newton_retrato.png'});renderPerks()}
function closeCheckpoint(){
 quizModal.classList.add('hidden');checkpointInProgress=false;setPaused(false);tutorialEvent('checkpoint');TutorialGuide.resumeUnlocks()
 if(pendingSuperboss){const b=pendingSuperboss;pendingSuperboss=null;spawnSuperboss(b.phase,b.checkpoint)}
 Interface.all();saveRun()
}
quizContinue.onclick=closeCheckpoint
quizRetry.onclick=()=>{if(checkpointInProgress)showCheckpoint(waveIndex,checkpointIndex)}
