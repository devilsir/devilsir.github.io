const Session=(()=>{
 const esc=Expansion.safeText;
 const fmt=n=>(Number(n)||0).toLocaleString('pt-BR'),sec=n=>`${(Number(n)||0).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})} s`;
 let inMenu=true,previousPaused=true,authBusy=false,unlockedId=null;
 const scoreData=()=>Progress.data.phaseRecords||{};
 const player=()=>Progress.anonymous||!!(unlockedId&&Progress.data.playerName&&Progress.data.profileId===unlockedId);
 function total(){return Array.from({length:8},(_,i)=>Math.max(Number(scoreData()[i]?.bestScore)||0,Number(Progress.data.scores?.[i])||0)).reduce((a,b)=>a+b,0)}
 // Menu curto: só o que faz sentido agora. O resto mora dentro de cada seção.
 function renderIntro(){
  $('frontMain').classList.remove('hidden');$('frontPanel').classList.add('hidden');$('frontPanelBody').replaceChildren();
  const inside=player(),battle=gameStarted&&!gameOver&&!phaseCompletePending,chapter=waves[Progress.data.chapter||0];
  const main=inside?[['Continuar',battle?`${waves[waveIndex].short} · batalha em andamento`:`Capítulo ${(Progress.data.chapter||0)+1} · ${chapter.short}`,resume],['Campanha','Capítulos, desafios e placar',()=>Interface.open('campaign')],['Oficina',`${fmt(Progress.data.research)} de pesquisa · ${fmt(Arsenal.data().coins)} moedas`,()=>Interface.open('research')],['Observatório','Corpos celestes, planetas e laboratório',()=>Interface.open('codex')]]
   :[['Jogar agora','Sem cadastro, salvo neste navegador',quickPlay],['Entrar no meu perfil','Continue de qualquer aparelho',viewLoad],['Criar perfil','Nome, turma e senha',viewNew]];
  $('frontNav').replaceChildren(...main.map(([name,note,run],i)=>{const b=document.createElement('button');b.type='button';b.className=i?'':'lead';b.innerHTML='<strong></strong><small></small>';b.firstChild.textContent=name;b.lastChild.textContent=note;b.onclick=run;return b}));
  const links=[['Como jogar',()=>Interface.open('help')],...(inside?[['Configurações',()=>Interface.open('settings')],['Trocar de jogador',leave]]:[]),['Área do professor',()=>openTeacherConsole('')],...(inside?[]:[['Créditos',()=>Interface.open('credits')]])];
  $('frontLinks').replaceChildren(...links.map(([name,run])=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=run;return b}));
  renderSyncStatus();
 }
 function renderSyncStatus(){
  const state=OrbitalCloud.state;let text='';
  if(Progress.anonymous)text=Progress.available?`Jogando sem cadastro · espaço ${Progress.anonymousSlot}`:'Este navegador não permitiu salvar';
  else if(state.student)text=`${Progress.data.playerName} · ${state.lastError?'aguardando conexão para sincronizar':state.pending?'salvando…':'progresso sincronizado'}`;
  else if(player())text=`${Progress.data.playerName} · salvo só neste aparelho`;
  $('cloudSyncStatus').textContent=text;
 }
 function resume(){enterPlay();if(!Progress.data.resume&&(gameOver||phaseCompletePending))startStage(Progress.data.chapter||0)}
 function quickPlay(){if(Progress.anonymousSlots().some(s=>s.occupied))viewAnonymous();else playAnonymous(1)}
 function leave(){saveRun();if(!Progress.anonymous&&OrbitalCloud.state.pending)OrbitalCloud.flush().finally(lock);else lock()}
 function lock(){OrbitalCloud.logout();TeacherConsole.destroy();TutorialGuide.resetForSave();if(Progress.anonymous)Progress.closeAnonymous();unlockedId=null;inMenu=true;gameMode='campaign';randomModifier=null;if(!loadRun())resetGame(Progress.data.chapter);paused=true;renderIntro()}
 function viewAnonymous(){
  if(authBusy)return;
  const slots=Progress.anonymousSlots();
  panel('Sem cadastro','Escolha um espaço','Cada um guarda uma campanha diferente, só neste navegador.',`<div class="save-slot-list">${slots.map(({slot,active,occupied,chapter,battle})=>`<article class="save-slot"><div><strong>Espaço ${slot}${active?' · em uso':''}</strong><small>${occupied?`Capítulo ${chapter}${battle?' · batalha salva':''}`:'Vazio'}</small></div>${occupied?`<button type="button" class="link-btn" data-anonymous-delete="${slot}" aria-label="Excluir espaço ${slot}">Excluir</button>`:''}<button type="button" class="${occupied?'primary':'ghost'}" data-anonymous-open="${slot}" aria-label="${occupied?'Continuar':'Começar'} no espaço ${slot}">${occupied?'Continuar':'Começar'}</button></article>`).join('')}</div><p class="front-hint" id="anonymousFeedback" role="status"></p>`);
  const body=$('frontPanelBody');
  body.querySelectorAll('[data-anonymous-open]').forEach(b=>b.onclick=()=>playAnonymous(Number(b.dataset.anonymousOpen)));
  body.querySelectorAll('[data-anonymous-delete]').forEach(b=>b.onclick=()=>{
   const slot=Number(b.dataset.anonymousDelete);
   if(!window.confirm(`Excluir o espaço ${slot}? O progresso dele será apagado.`))return;
   if(!Progress.eraseAnonymous(slot)){$('anonymousFeedback').textContent='Não foi possível excluir o save neste navegador.';return}
   renderSyncStatus();viewAnonymous();$('frontPanelBody').querySelector(`[data-anonymous-open="${slot}"]`)?.focus();
   $('anonymousFeedback').textContent=`Espaço ${slot} excluído.`;
  });
 }
 function playAnonymous(slot){
  if(authBusy)return;
  if(Progress.anonymousSlot===slot){resume();return}
  OrbitalCloud.logout();TeacherConsole.destroy();unlockedId=null;
  Progress.openAnonymous(slot);TutorialGuide.resetForSave();Interface.applySettings();begin();
  if(!Progress.persist())showToast('Este navegador não permitiu salvar: o progresso se perde ao fechar.');
 }
 // Abre a batalha salva ou, se não houver, o capítulo atual.
 function begin(){
  gameMode='campaign';randomModifier=null;previousPaused=false;
  if(loadRun()){previousPaused=paused;enterPlay();TutorialGuide.resumeUnlocks();Interface.all()}else startStage(Progress.data.chapter||0);
 }
 function showMenu(){
  if(checkpointInProgress)return;
  if(!inMenu){previousPaused=paused;paused=true;saveRun()}OrbitalCloud.logoutTeacher();hideTowerPanel();
  inMenu=true;document.body.classList.add('menu-visible');renderIntro();$('frontNav').firstElementChild?.focus({preventScroll:true});
 }
 function enterPlay(){
  if(!player())return false;OrbitalCloud.logoutTeacher();
  const hadMenu=inMenu;inMenu=false;document.body.classList.remove('menu-visible');Field.resize();
  if(hadMenu&&running&&!gameOver&&!checkpointInProgress)paused=previousPaused;
  if(hadMenu&&Mobile.touch&&!document.fullscreenElement){Interface.fullscreen();Mobile.lock()}
  Interface.all();TutorialGuide.render();return true;
 }
 function panel(tag,title,lead,markup){$('frontMain').classList.add('hidden');$('frontPanel').classList.remove('hidden');$('frontPanelTag').textContent=tag;$('frontPanelTitle').textContent=title;$('frontPanelLead').textContent=lead;$('frontPanelBody').innerHTML=markup;$('frontBack').focus()}
 function validation(input,error){const name=input.value.trim().replace(/\s+/g,' ');if(name.length<2||name.length>48){error.textContent='Digite um nome de 2 a 48 caracteres.';input.focus();return null}return name}
 const classes='<option value="Turma 1">Turma 1</option><option value="Turma 2">Turma 2</option>';
 function viewNew(){
  panel('Perfil online','Criar perfil','Seu progresso fica guardado na nuvem e abre em qualquer aparelho.',`<form id="newProfileForm" class="front-profile-form"><label>Seu nome<input id="newProfileName" minlength="2" maxlength="48" required autocomplete="off" placeholder="Seu nome"></label><label>Turma<select id="newProfileClass">${classes}</select></label><label>Crie sua senha<input id="newProfilePassword" type="password" minlength="6" maxlength="64" required autocomplete="new-password" placeholder="Pelo menos 6 caracteres"></label><label>Repita sua senha<input id="newProfileConfirm" type="password" minlength="6" maxlength="64" required autocomplete="new-password"></label><label class="password-visibility"><input id="newProfileShow" type="checkbox"> Mostrar as senhas</label><p class="front-hint">Guarde a senha: ela é pedida sempre que você abrir o jogo. Nem o professor consegue vê-la.</p><p id="profileError" class="profile-error" role="alert"></p><button class="primary-btn wide" type="submit">Criar perfil</button></form>`);
  $('newProfileName').focus();$('newProfileShow').onchange=e=>{for(const id of ['newProfilePassword','newProfileConfirm'])$(id).type=e.target.checked?'text':'password'};
  $('newProfileForm').onsubmit=async e=>{e.preventDefault();if(authBusy)return;const name=validation($('newProfileName'),$('profileError'));if(!name)return;
   const group=$('newProfileClass').value,password=$('newProfilePassword').value;if(password.length<6){$('profileError').textContent='Use uma senha de pelo menos 6 caracteres.';return}if(password!==$('newProfileConfirm').value){$('profileError').textContent='As senhas não conferem.';return}
   authBusy=true;const submit=$('newProfileForm').querySelector('[type="submit"]');submit.disabled=true;
   try{const id=await OrbitalCloud.signup(name,group,password);const profile=Progress.makeProfile(name,id,group);const saved=await OrbitalCloud.flush();if(!saved)throw Error(OrbitalCloud.state.lastError||'Não foi possível salvar na nuvem. Tente Carregar jogo salvo com a senha criada.');unlockedId=profile.profileId;await OrbitalCloud.getCurriculum();TutorialGuide.resetForSave();Interface.applySettings();begin()}
   catch(err){$('profileError').textContent='Não foi possível concluir: '+OrbitalCloud.pretty(err)}finally{authBusy=false;if(submit.isConnected)submit.disabled=false}
  };
 }
 function viewLoad(){
  const slots=Progress.profiles(),entries=Object.entries(slots).filter(([,v])=>v?.save?.playerName&&!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/.test(v.save.profileId||''));
  panel('Perfil online','Entrar','Use o mesmo nome, a mesma turma e a mesma senha do cadastro.',`<form id="cloudLoginForm" class="front-profile-form"><label>Seu nome<input id="cloudName" minlength="2" maxlength="48" required autocomplete="username" placeholder="Seu nome cadastrado"></label><label>Turma<select id="cloudClass">${classes}</select></label><label>Sua senha<input id="cloudPassword" type="password" minlength="6" maxlength="64" required autocomplete="current-password"></label><p id="cloudLoginError" class="profile-error" role="alert"></p><button class="primary-btn wide" type="submit">Entrar</button></form><details class="cloud-legacy"><summary>Progresso de versões anteriores neste aparelho (${entries.length})</summary><div class="save-slot-list">${entries.map(([id,v])=>`<article class="save-slot"><div><strong>${esc(v.name)}</strong><small>Capítulo ${Math.min(8,Number(v.chapter||0)+1)} · Salvo apenas aqui</small></div><button class="secondary-btn" data-load="${esc(id)}" ${!StudentAccess.has(id)?'disabled':''}>Abrir local</button></article>`).join('')||'<p>Não há perfis antigos neste navegador.</p>'}</div><div id="studentLoginBox"></div></details>`);
  $('frontPanelBody').querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>studentLogin(b.dataset.load,slots[b.dataset.load]?.name));
  $('cloudLoginForm').onsubmit=async e=>{e.preventDefault();if(authBusy)return;authBusy=true;const submit=$('cloudLoginForm').querySelector('[type="submit"]');submit.disabled=true;
   try{const name=validation($('cloudName'),$('cloudLoginError'));if(!name)return;const group=$('cloudClass').value,id=await OrbitalCloud.login(name,group,$('cloudPassword').value);$('cloudPassword').value='';const remote=await OrbitalCloud.retrieve();if(!remote){if(Progress.profiles()[id]?.save)Progress.restoreProfile(id);else Progress.makeProfile(name,id,group);if(!await OrbitalCloud.flush())throw Error(OrbitalCloud.state.lastError||'Não foi possível criar o save online.')}else{
     const local=Progress.profiles()[id];if(local?.save&&local.updated>Date.parse(remote.updated_at)+3000&&window.confirm('Há um salvamento mais recente neste dispositivo. Deseja enviar essa versão para a nuvem?')){Progress.restoreProfile(id);if(!await OrbitalCloud.flush())throw Error(OrbitalCloud.state.lastError||'Falha ao enviar save local.')}else Progress.acceptCloud(remote);
    }
    unlockedId=id;await OrbitalCloud.getCurriculum();TutorialGuide.resetForSave();Interface.applySettings();begin();
   }catch(err){$('cloudLoginError').textContent=OrbitalCloud.pretty(err)}finally{authBusy=false;if(submit.isConnected)submit.disabled=false}
  };
 }
 function studentLogin(id,name){
  if(!StudentAccess.has(id)){showToast('Somente o professor pode cadastrar a senha deste perfil.');return}
  const box=$('studentLoginBox');box.innerHTML=`<form id="studentLoginForm" class="front-profile-form login-form"><span class="panel-kicker">ACESSO INDIVIDUAL</span><h3>${esc(name||'Explorador')}</h3><label>Sua senha<input id="studentLoginPassword" type="password" maxlength="64" required autocomplete="off" placeholder="Digite sua senha"></label><label class="password-visibility"><input id="studentLoginShow" type="checkbox"> Mostrar senha</label><label class="password-visibility"><input id="migrateToCloud" type="checkbox"> Enviar meu progresso antigo para o Supabase</label><div id="legacyCloudFields" class="hidden"><label>Turma online<select id="legacyCloudClass">${classes}</select></label><label>Nova senha para a conta online (6 ou mais caracteres)<input id="legacyCloudPassword" type="password" minlength="6" maxlength="64" autocomplete="new-password"></label></div><p id="studentLoginError" class="profile-error" role="alert"></p><button class="primary-btn wide" type="submit">Entrar</button></form>`;
  $('migrateToCloud').onchange=e=>$('legacyCloudFields').classList.toggle('hidden',!e.target.checked);
  $('studentLoginShow').onchange=e=>$('studentLoginPassword').type=e.target.checked?'text':'password';
  $('studentLoginPassword').focus();
  $('studentLoginForm').onsubmit=async e=>{e.preventDefault();if(authBusy)return;authBusy=true;const submit=$('studentLoginForm').querySelector('[type="submit"]');submit.disabled=true;
   try{const okay=await StudentAccess.verify(id,$('studentLoginPassword').value);$('studentLoginPassword').value='';
    if(!okay){$('studentLoginError').textContent='Senha incorreta. Confira e tente novamente.';return}
    Progress.restoreProfile(id);let activeId=id;if($('migrateToCloud').checked){const group=$('legacyCloudClass').value,pw=$('legacyCloudPassword').value;if(pw.length<6)throw Error('Defina uma nova senha online de pelo menos 6 caracteres.');const cloudId=await OrbitalCloud.signup(Progress.data.playerName,group,pw);Progress.linkCloud(cloudId,group);if(!await OrbitalCloud.flush())throw Error('O cadastro iniciou, mas o save ainda não foi enviado. Tente entrar pelo login online.');activeId=cloudId;await OrbitalCloud.getCurriculum();}unlockedId=activeId;TutorialGuide.resetForSave();Interface.applySettings();begin();
   }catch(err){$('studentLoginError').textContent=err.message}
   finally{authBusy=false;if(submit.isConnected)submit.disabled=false}
  };
 }
 function teacherDirectory(teacherPassword,container=null){
  const entries=Object.entries(Progress.profiles()).filter(([id,v])=>v?.save?.playerName&&!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/.test(id)).sort((a,b)=>String(a[1].name).localeCompare(String(b[1].name),'pt-BR'));
  const listMarkup=`<p class="front-hint">Perfis antigos deste aparelho. As contas online são gerenciadas pela conta docente do Supabase; a senha original não fica disponível.</p><div class="teacher-student-list">${entries.map(([id,v])=>`<article class="teacher-student" data-student="${esc(id)}"><div><strong>${esc(v.name)}</strong><small>${StudentAccess.has(id)?'Senha cadastrada':'Perfil antigo · senha ainda não cadastrada'}</small><p class="teacher-secret hidden" data-secret="${esc(id)}"></p></div><div class="teacher-student-actions"><button class="secondary-btn" data-reveal="${esc(id)}" ${StudentAccess.has(id)?'':'disabled'}>Ver senha</button><button class="secondary-btn" data-change="${esc(id)}">${StudentAccess.has(id)?'Trocar senha':'Cadastrar senha'}</button><button class="danger-control" data-local-delete="${esc(id)}">Excluir aluno</button></div></article>`).join('')||'<p class="front-empty">Ainda não há alunos cadastrados.</p>'}</div><div id="teacherStudentEditor"></div><p id="teacherStudentError" class="profile-error" role="alert"></p>`;
  if(container)container.innerHTML=listMarkup;else panel('GESTÃO PROTEGIDA','Senhas dos alunos','Exclusivo do professor.',listMarkup);
  const target=container||$('frontPanelBody');
  target.querySelectorAll('[data-reveal]').forEach(btn=>btn.onclick=()=>{
   const secret=target.querySelector(`[data-secret="${btn.dataset.reveal}"]`);
   if(!secret.classList.contains('hidden')){secret.textContent='';secret.classList.add('hidden');btn.textContent='Ver senha';return}
   authorizeChange('Consultar senha do aluno','Confirme a autorização para consultar a senha deste perfil local.',async password=>{
    btn.disabled=true;
    try{secret.textContent='Senha: '+await StudentAccess.reveal(btn.dataset.reveal,password);secret.classList.remove('hidden');btn.textContent='Ocultar senha'}
    catch(err){$('teacherStudentError').textContent='Não foi possível consultar: '+err.message}
    finally{btn.disabled=false}
   });
  });
  target.querySelectorAll('[data-change]').forEach(btn=>btn.onclick=()=>{
   const id=btn.dataset.change,entry=Progress.profiles()[id];
   $('teacherStudentEditor').innerHTML=`<form id="teacherStudentForm" class="front-profile-form"><span class="panel-kicker">SENHA DE ACESSO</span><h3>${esc(entry?.name||'Aluno')}</h3><label>Nova senha do aluno<input id="teacherStudentPassword" type="password" minlength="4" maxlength="64" autocomplete="new-password" required placeholder="4 a 64 caracteres"></label><label>Confirme a nova senha<input id="teacherStudentConfirm" type="password" minlength="4" maxlength="64" autocomplete="new-password" required></label><label class="password-visibility"><input id="teacherStudentShow" type="checkbox"> Mostrar senha</label><p id="teacherStudentFormError" class="profile-error" role="alert"></p><button class="primary-btn wide" type="submit">Salvar nova senha</button></form>`;
   $('teacherStudentShow').onchange=e=>{for(const field of ['teacherStudentPassword','teacherStudentConfirm'])$(field).type=e.target.checked?'text':'password'};
   $('teacherStudentPassword').focus();
   $('teacherStudentForm').onsubmit=async e=>{e.preventDefault();if(authBusy)return;
    const pw=$('teacherStudentPassword').value;if(!StudentAccess.policy(pw)){$('teacherStudentFormError').textContent='Crie uma senha de 4 a 64 caracteres.';return}
    if(pw!==$('teacherStudentConfirm').value){$('teacherStudentFormError').textContent='As senhas não são iguais.';return}
    authorizeChange('Alterar senha do aluno','Confirme a autorização para alterar a senha deste perfil local.',async()=>{
     authBusy=true;try{await StudentAccess.create(id,pw);teacherDirectory('',container);showToast('Senha atualizada. Progresso preservado.')}catch(err){const msg=$('teacherStudentFormError');if(msg)msg.textContent=err.message;else showToast('Não foi possível alterar a senha.')}finally{authBusy=false}
    });
   }
  });
  target.querySelectorAll('[data-local-delete]').forEach(button=>button.onclick=()=>{
   const id=button.dataset.localDelete,profile=Progress.profiles()[id];if(!profile)return;
   const name=profile.name||profile.save?.playerName||'este aluno';
   if(!window.confirm(`Excluir ${name} deste dispositivo? Progresso, pontuações e respostas locais serão apagados. Essa ação não pode ser desfeita.`))return;
   const confirmation=window.prompt(`Para confirmar a exclusão do perfil ${name}, digite EXCLUIR:`);if(confirmation!=='EXCLUIR')return;
   authorizeChange('Excluir aluno do histórico',`Confirme a autorização para excluir definitivamente os dados locais de ${name}.`,()=>{
    StudentAccess.remove(id);Progress.forgetProfile(id);teacherDirectory('',container);showToast(`Perfil local de ${name} excluído.`)
   });
  });
  if(legacyAvailable()){
   const recover=document.createElement('button');recover.className='secondary-btn';recover.textContent='Recuperar progresso antigo sem nome';recover.onclick=()=>authorizeChange('Recuperar progresso antigo','Confirme a autorização para vincular um progresso antigo a um aluno.',password=>legacyRecovery(password));$('teacherStudentEditor').appendChild(recover);
  }
 }
 function legacyAvailable(){return !Progress.anonymous&&!Progress.data.profileId&&(Progress.data.unlocked>1||Progress.data.research>0||Object.keys(Progress.data.scores||{}).length>0||Progress.data.resume)}
 function legacyRecovery(teacherPassword){
  panel('RECUPERAÇÃO AUTORIZADA','Recuperar perfil antigo','O professor deve informar o nome do aluno e definir uma senha para proteger o progresso existente.',`<form id="legacyRecoveryForm" class="front-profile-form"><label>Nome do aluno<input id="legacyRecoveryName" maxlength="48" minlength="2" required></label><label>Senha do aluno<input id="legacyRecoveryPassword" type="password" minlength="4" maxlength="64" required></label><label>Repita a senha<input id="legacyRecoveryConfirm" type="password" minlength="4" maxlength="64" required></label><p id="legacyRecoveryError" class="profile-error" role="alert"></p><button class="primary-btn wide" type="submit">Vincular e proteger progresso</button></form>`);
  $('legacyRecoveryForm').onsubmit=async e=>{e.preventDefault();if(authBusy)return;const name=validation($('legacyRecoveryName'),$('legacyRecoveryError'));if(!name)return;
   const pwd=$('legacyRecoveryPassword').value;
   if(!StudentAccess.policy(pwd)||pwd!==$('legacyRecoveryConfirm').value){$('legacyRecoveryError').textContent='Informe e confirme uma senha de 4 a 64 caracteres.';return}
   if(Object.values(Progress.profiles()).some(x=>x?.save?.playerName?.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR'))){$('legacyRecoveryError').textContent='Esse nome já está vinculado a outro perfil.';return}
   authBusy=true;try{const credentials=await StudentAccess.prepare(pwd),profile=Progress.claimLegacy(name);StudentAccess.store(profile.profileId,credentials);teacherDirectory(teacherPassword);showToast('Progresso antigo protegido. O aluno já pode entrar com sua senha.')}catch(err){$('legacyRecoveryError').textContent=err.message}finally{authBusy=false}
  }
 }
 function stringifyAnswer(a){return a?.selectedAnswer||'Interação / simulação'}
 function scoring(){
  const scores=scoreData(),all=Progress.data.answerHistory||[],correct=all.filter(x=>x.correct).length,first=all.filter(x=>x.correct&&x.attempt===1).length,ledger=Arsenal.data().ledger;
  const phase=(w,i)=>{
   const d=scores[i],last=d?.latest,badge=(k,v)=>`<span>${k} <b>${v}</b></span>`;
   if(!last)return `<div class="score-phase empty"><i>${i+1}</i><strong>${esc(w.short)}</strong><span>${Progress.data.scores?.[i]?fmt(Progress.data.scores[i])+' pontos':'Ainda não jogado'}</span></div>`;
   return `<details class="score-phase"><summary><i>${i+1}</i><strong>${esc(w.short)}</strong><span>${fmt(d.bestScore||0)} pontos</span></summary><div class="score-badges">${badge(last.status==='Derrota'?'Última partida: derrota,':'Última partida:',fmt(last.score)+' pontos')}${badge('Acertos',last.correct+' de 3')}${badge('Tempo',Math.max(1,Math.round((last.seconds||0)/60))+' min')}${badge('Partidas',(d.history||[]).length)}</div>${answerTable(last.answers||[])}</details>`;
  };
  return `<div class="numbers"><div><small>Pontos</small><b>${fmt(total())}</b></div><div><small>Respostas certas</small><b>${correct} de ${all.length}</b></div><div><small>Certas de primeira</small><b>${first}</b></div></div><div class="score-phases">${waves.map(phase).join('')}</div><details class="score-phase"><summary><strong>Todas as respostas</strong><span>${all.length}</span></summary>${answerTable(all.slice().reverse())}</details><details class="score-phase"><summary><strong>Moedas e poderes</strong><span>${ledger.length} movimentos</span></summary>${ledger.length?`<div class="score-table-wrap"><table class="score-table"><thead><tr><th>Data</th><th>Movimento</th><th>Poder</th><th>Moedas</th><th>Saldo</th></tr></thead><tbody>${ledger.slice().reverse().map(r=>`<tr><td>${esc(new Date(r.date).toLocaleString('pt-BR'))}</td><td>${esc(r.kind)}</td><td>${esc(Arsenal.catalog[r.item]?.name||'—')}</td><td>${r.delta>0?'+':''}${r.delta||'—'}</td><td>${fmt(r.coins)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="front-hint">Nenhum movimento ainda.</p>'}</details><div class="row"><button id="scoreCsv" type="button" class="ghost">Exportar respostas (CSV)</button></div>`;
 }
 function answerTable(rows){
  if(!rows.length)return '<p class="front-empty">Nenhuma resposta registrada até agora.</p>';
  return `<div class="score-table-wrap"><table class="score-table"><thead><tr><th>Fase / checkpoint</th><th>Pergunta</th><th>Alternativa escolhida</th><th>Resposta correta</th><th>Tentativa</th><th>Tempo</th><th>Resultado</th></tr></thead><tbody>${rows.map(a=>`<tr><td>${a.chapter} · ${a.checkpoint}</td><td title="${esc(a.question)}">${esc(a.question)}</td><td>${esc(stringifyAnswer(a))}</td><td>${esc(a.correctAnswer||'Interação')}</td><td>${a.attempt}ª</td><td>${sec(a.responseSeconds)}</td><td><span class="score-status ${a.correct?'score-yes':'score-no'}">${a.correct?'Acerto':'Erro'}</span></td></tr>`).join('')}</tbody></table></div>`
 }
 function downloadScore(){
  const rows=Progress.data.answerHistory||[],keys=['player','chapter','chapterTitle','checkpoint','question','selectedAnswer','correctAnswer','attempt','responseSeconds','correct','date','mode'];const label=['Jogador','Capítulo','Fase','Checkpoint','Pergunta','Alternativa escolhida','Resposta correta','Tentativa','Tempo (s)','Acerto','Data','Modo'];
  const quote=v=>{let value=String(v??'');if(/^[=+\-@\t\r]/.test(value))value="'"+value;return '"'+value.replace(/"/g,'""')+'"'};const csv='\ufeff'+[label.map(quote).join(';'),...rows.map(a=>keys.map(k=>quote(k==='correct'?(a[k]?'Sim':'Não'):a[k])).join(';'))].join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=`orbital-placar-${(Progress.data.playerName||'aluno').replace(/[^a-z0-9_-]+/gi,'_')}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
 }
 function score(el,head){head(Progress.anonymous?'Placar':`Placar de ${Progress.data.playerName}`,'O total soma o melhor resultado de cada capítulo.');el.innerHTML=scoring();$('scoreCsv').onclick=downloadScore}
 function sha256Local(input){
  const bytes=Array.from(new TextEncoder().encode(input)),bitLen=bytes.length*8,hi=Math.floor(bitLen/4294967296),lo=bitLen>>>0;
  bytes.push(128);while(bytes.length%64!==56)bytes.push(0);
  for(const v of [hi,lo])for(let shift=24;shift>=0;shift-=8)bytes.push((v>>>shift)&255);
  const primes=[];for(let candidate=2;primes.length<64;candidate++){let prime=true;for(let n=2;n*n<=candidate;n++)if(candidate%n===0){prime=false;break}if(prime)primes.push(candidate)}
  const fractional=x=>(x-Math.floor(x))*4294967296>>>0;
  const K=primes.map(p=>fractional(Math.cbrt(p))),H=primes.slice(0,8).map(p=>fractional(Math.sqrt(p)));
  const rotr=(v,n)=>(v>>>n)|(v<<(32-n));
  for(let offset=0;offset<bytes.length;offset+=64){
   const w=Array(64);for(let t=0;t<16;t++){const j=offset+t*4;w[t]=((bytes[j]<<24)|(bytes[j+1]<<16)|(bytes[j+2]<<8)|bytes[j+3])>>>0}
   for(let t=16;t<64;t++){const x=w[t-15],y=w[t-2];const s0=rotr(x,7)^rotr(x,18)^(x>>>3),s1=rotr(y,17)^rotr(y,19)^(y>>>10);w[t]=(w[t-16]+s0+w[t-7]+s1)>>>0}
   let [a,b,c,d,e,f,g,h]=H;
   for(let t=0;t<64;t++){
    const s1=rotr(e,6)^rotr(e,11)^rotr(e,25),choice=(e&f)^(~e&g),temp1=(h+s1+choice+K[t]+w[t])>>>0;
    const s0=rotr(a,2)^rotr(a,13)^rotr(a,22),majority=(a&b)^(a&c)^(b&c),temp2=(s0+majority)>>>0;
    h=g;g=f;f=e;e=(d+temp1)>>>0;d=c;c=b;b=a;a=(temp1+temp2)>>>0;
   }
   for(const [j,v] of [a,b,c,d,e,f,g,h].entries())H[j]=(H[j]+v)>>>0;
  }
  return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
 }
 const pepper='ORBITAL·PROFESSOR·2026·v2.1:';
 const passwordDigest='9ac4d62650eb13864cf783ece16918eb89ce126846d8233f5cab950b992aa327';
 async function digest(value){
  if(!globalThis.crypto?.subtle)return sha256Local(pepper+value);
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(pepper+value));
  return [...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('');
 }
 function openTeacherConsole(password,section='overview'){
  panel('Acesso docente','Área do professor','Perguntas, turmas e resultados.','');
  const root=document.createElement('div');$('frontPanelBody').appendChild(root);TeacherConsole.mount(root,{password,tab:section,students:el=>teacherDirectory(password,el)});
 }
 function authorizeChange(title,description,onApprove,onCancel){
  const existing=$('teacherConfirm');if(existing)existing.remove();
  const focusReturn=document.activeElement;
  const overlay=document.createElement('div');overlay.id='teacherConfirm';overlay.className='teacher-confirm-mask';overlay.setAttribute('role','presentation');
  overlay.innerHTML=`<section class="teacher-confirm-card" role="dialog" aria-modal="true" aria-labelledby="teacherConfirmTitle" aria-describedby="teacherConfirmDescription"><span class="panel-kicker">ÁREA RESTRITA · PROFESSOR</span><div class="teacher-confirm-heading"><span class="teacher-confirm-icon" aria-hidden="true">🔒</span><h2 id="teacherConfirmTitle"></h2></div><p id="teacherConfirmDescription"></p><form id="teacherConfirmForm"><label for="teacherConfirmPass">Senha do professor</label><input id="teacherConfirmPass" type="password" required autocomplete="off" spellcheck="false" placeholder="Digite a senha do professor"><p id="teacherConfirmError" class="profile-error" role="alert"></p><div class="teacher-confirm-buttons"><button class="secondary-btn" type="button" id="teacherConfirmCancel">Cancelar</button><button class="primary-btn" type="submit">Autorizar ação</button></div></form></section>`;
  document.body.appendChild(overlay);$('teacherConfirmTitle').textContent=title;$('teacherConfirmDescription').textContent=description;
  let busy=false;
  function dismiss(cancelled=false){document.removeEventListener('keydown',onKey,true);overlay.remove();if(cancelled)onCancel?.();if(focusReturn?.isConnected)focusReturn.focus()}
  function onKey(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!busy)dismiss(true)}if(e.key==='Tab'){const controls=[...overlay.querySelectorAll('input,button')];const first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}
  document.addEventListener('keydown',onKey,true);
  $('teacherConfirmCancel').onclick=()=>{if(!busy)dismiss(true)};
  $('teacherConfirmForm').onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const submit=overlay.querySelector('[type="submit"]');submit.disabled=true;try{
   if(await digest($('teacherConfirmPass').value)!==passwordDigest){$('teacherConfirmError').textContent='Senha incorreta. Nenhuma alteração foi feita.';$('teacherConfirmPass').value='';$('teacherConfirmPass').focus();return}
   const entered=$('teacherConfirmPass').value;dismiss();await onApprove(entered);
  }catch(err){if(overlay.isConnected)$('teacherConfirmError').textContent='Não foi possível autorizar: '+err.message;else showToast('Não foi possível concluir a alteração.')}finally{busy=false;if(overlay.isConnected)submit.disabled=false}}
  $('teacherConfirmPass').focus();
 }
 function initialize(){
  $('frontBack').onclick=()=>{TeacherConsole.destroy();OrbitalCloud.logoutTeacher();renderIntro();$('frontNav').firstElementChild?.focus({preventScroll:true})};
  $('menuHomeBtn').onclick=showMenu;
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;if(running&&!paused&&!checkpointInProgress){setPaused(true);saveRun()}if(!Progress.anonymous&&OrbitalCloud.state.pending)OrbitalCloud.flush().catch(()=>{})});
  setInterval(()=>{if(inMenu)renderSyncStatus()},3000);
  addEventListener('pagehide',()=>{saveRun();unlockedId=null;OrbitalCloud.logout()});
  // Voltar pelo histórico do navegador não pode reabrir a conta de outro aluno.
  addEventListener('pageshow',e=>{if(e.persisted)lock()});
  renderIntro();
 }
 return {init:initialize,showMenu,enterPlay,score,authorizeChange,refresh(){if(inMenu&&$('frontPanel').classList.contains('hidden'))renderIntro()},get authenticated(){return player()},get canSaveRun(){return player()&&(!authBusy||!inMenu)},get visible(){return inMenu}}
})();
