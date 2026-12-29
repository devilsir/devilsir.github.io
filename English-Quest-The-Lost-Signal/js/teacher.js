/* Área do professor: turma, desafio em equipes, questões próprias e dados. */
(function(){
  window.EQ=window.EQ||{};
  const esc=EQ.esc, icon=EQ.icon, GRADES=[6,7,8,9], pct=(n,d)=>d?Math.round(100*n/d):0;
  const TABS=[['turma','Turma'],['desafio','Desafio'],['questoes','Questões'],['dados','Dados']];
  const SELF={pouco:'Precisa praticar',quase:'Quase lá',bem:'Já sabe bem'};
  const TYPES={choice:'Múltipla escolha',sentence:'Montar frase',match:'Ligar pares',order:'Pôr em ordem',write:'Escrever a resposta'};
  let help={}, editing=null;

  const counted=()=>EQ.Store.get().sessions.filter(s=>s.mode!=='practice');
  /** Acertos de primeira por conteúdo, dos mais fracos para os mais fortes. */
  function topics(ss){const m=new Map();ss.forEach(s=>s.answers.forEach(a=>{const e=m.get(a.c)||{c:a.c,ok:0,n:0};e.n++;if(a.first)e.ok++;m.set(a.c,e)}));return [...m.values()].map(e=>Object.assign(e,{p:pct(e.ok,e.n)})).sort((a,b)=>a.p-b.p||b.n-a.n)}
  const bank=g=>EQ.CONTENT.missions.filter(m=>m.grade===g).concat(EQ.CONTENT.bosses[g]).flatMap(m=>m.questions).concat(EQ.Store.get().customQuestions.filter(q=>q.grade===g));

  /* ---------- turma ---------- */
  function classHTML(){
    const d=EQ.Store.get(),ss=counted(),weak=topics(ss).filter(t=>t.n>=2&&t.p<80).slice(0,6),texts=ss.filter(s=>s.text).slice(-8).reverse();
    const rows=d.profiles.map(p=>{const mine=ss.filter(s=>s.profileId===p.id),a=mine.flatMap(s=>s.answers),done=[...EQ.App.ORDER[p.grade],'boss-'+p.grade].filter(id=>p.bars[id]).length,w=topics(mine).find(t=>t.p<70),self=mine.filter(s=>s.self).pop()?.self;
      return `<tr><th scope="row">${esc(p.nickname)}</th><td>${p.grade}º</td><td>${done} de 4</td><td>${a.length?pct(a.filter(x=>x.first).length,a.length)+'%':'—'}</td><td lang="en">${w?esc(w.c):'—'}</td><td>${SELF[self]||'—'}</td><td class="acoes-linha"><button class="mini" data-rename="${esc(p.id)}" aria-label="Editar ${esc(p.nickname)}">${icon('edit')}</button><button class="mini" data-remove="${esc(p.id)}" aria-label="Remover ${esc(p.nickname)}">${icon('trash')}</button></td></tr>`}).join('');
    return `<div class="cabeca"><h1>Turma</h1><button class="btn fio" data-new>Adicionar aluno</button></div>
      ${rows?`<div class="rolagem"><table><thead><tr><th>Aluno</th><th>Ano</th><th>Missões</th><th>Acerto de primeira</th><th>Rever</th><th>Como se sente</th><th><span class="oculto">Ações</span></th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p class="vazio">Ninguém jogou neste aparelho ainda. Quando um aluno entrar com o apelido, aparece aqui.</p>'}
      ${weak.length?`<section class="bloco"><div class="cabeca"><h2>Onde a turma mais erra</h2><button class="btn" data-train>Treinar estes assuntos</button></div><ul class="barras-assunto">${weak.map(t=>`<li><span lang="en">${esc(t.c)}</span><i style="--v:${t.p}%"></i><b>${t.p}%</b></li>`).join('')}</ul></section>`:''}
      ${texts.length?`<section class="bloco"><h2>Frases dos alunos</h2><ul class="frases">${texts.map(s=>`<li><p lang="en">${esc(s.text)}</p><small>${esc(d.profiles.find(p=>p.id===s.profileId)?.nickname||'Sem nome')} · ${esc(s.label)}</small></li>`).join('')}</ul></section>`:''}`;
  }
  function bindClass(r,go){
    const again=()=>go('professor/turma');
    r.querySelector('[data-new]').addEventListener('click',()=>EQ.Dialog.open({title:'Adicionar aluno',html:playerForm(),mount(d,close){d.querySelector('input').focus();d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),n=String(f.get('n')).trim();if(!n)return;if(EQ.Store.get().profiles.some(p=>p.nickname.toLowerCase()===n.toLowerCase()))return EQ.App.toast('Já existe um aluno com esse apelido.');const was=EQ.Store.get().activeProfileId;EQ.Store.enter(n,f.get('g'));if(was)EQ.Store.update(x=>{x.activeProfileId=was});close();again()})}}));
    r.querySelectorAll('[data-rename]').forEach(b=>b.addEventListener('click',()=>{const p=EQ.Store.get().profiles.find(x=>x.id===b.dataset.rename);EQ.Dialog.open({title:'Editar aluno',html:playerForm(p),mount(d,close){d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),n=String(f.get('n')).trim().slice(0,24);if(!n)return;if(EQ.Store.get().profiles.some(x=>x!==p&&x.nickname.toLowerCase()===n.toLowerCase()))return EQ.App.toast('Já existe um aluno com esse apelido.');EQ.Store.update(()=>{p.nickname=n;p.grade=+f.get('g')});close();again()})}})}));
    r.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',async()=>{const p=EQ.Store.get().profiles.find(x=>x.id===b.dataset.remove);if(await EQ.Dialog.confirm(`Remover ${p.nickname}?`,'O progresso e as respostas deste aluno serão apagados deste aparelho.','Remover')){EQ.Store.update(d=>{d.profiles=d.profiles.filter(x=>x!==p);d.sessions=d.sessions.filter(s=>s.profileId!==p.id);if(d.activeProfileId===p.id)d.activeProfileId=d.profiles[0]?.id||null});again()}}));
    r.querySelector('[data-train]')?.addEventListener('click',()=>{
      const weak=topics(counted()).filter(t=>t.n>=2&&t.p<80).slice(0,6).map(t=>t.c),n=GRADES.map(g=>[g,bank(g).filter(q=>weak.includes(q.category)).length]).sort((a,b)=>b[1]-a[1])[0];
      const q=EQ.Minigames.shuffle(bank(n[0]).filter(x=>weak.includes(x.category))).slice(0,8);if(!q.length)return EQ.App.toast('Não há questões desses assuntos.');EQ.App.startChallenge({grade:n[0],questions:q,back:'professor/turma',teams:[]});
    });
  }
  const playerForm=p=>`<form class="campos"><label class="campo">Apelido<input type="text" name="n" maxlength="24" autocomplete="off" value="${esc(p?.nickname||'')}" required></label><fieldset class="seg"><legend>Ano</legend>${GRADES.map((g,i)=>`<label><input type="radio" name="g" value="${g}" ${(p?p.grade===g:!i)?'checked':''}><span>${g}º</span></label>`).join('')}</fieldset><button class="btn escuro">Salvar</button></form>`;

  /* ---------- desafio ---------- */
  const last={g:6,t:'',n:6,k:2};
  function challengeHTML(){
    const seg=(n,l,o,c)=>`<fieldset class="seg"><legend>${l}</legend>${o.map(([v,t])=>`<label><input type="radio" name="${n}" value="${v}" ${v===c?'checked':''}><span>${t}</span></label>`).join('')}</fieldset>`;
    const cats=[...new Set(bank(last.g).map(q=>q.category))].sort();
    return `<div class="cabeca"><h1>Desafio</h1></div><p class="descricao">Para jogar com a turma toda numa tela só. Se uma equipe erra, a vez passa e a próxima pode responder.</p>
      <form class="campos desafio">${seg('g','Ano',GRADES.map(g=>[g,g+'º']),last.g)}${seg('k','Equipes',[[0,'Sem equipes'],[2,'2'],[3,'3'],[4,'4']],last.k)}${seg('n','Questões',[[6,'6'],[10,'10'],[15,'15']],last.n)}
      <label class="campo">Assunto<select name="t"><option value="">Todos do ano</option>${cats.map(c=>`<option ${c===last.t?'selected':''}>${esc(c)}</option>`).join('')}</select></label>
      <button class="btn">Começar o desafio</button></form>`;
  }
  function bindChallenge(r,go){
    const f=r.querySelector('form'),read=()=>{const d=new FormData(f);last.k=+d.get('k');last.n=+d.get('n');last.t=d.get('t');return d};
    f.querySelectorAll('[name=g]').forEach(i=>i.addEventListener('change',()=>{read();last.g=+i.value;last.t='';go('professor/desafio')}));
    f.addEventListener('submit',e=>{e.preventDefault();read();const q=EQ.Minigames.shuffle(bank(last.g).filter(x=>!last.t||x.category===last.t)).slice(0,last.n);EQ.App.startChallenge({grade:last.g,questions:q,teams:EQ.CURRICULUM.teams.slice(0,last.k)})});
  }

  /* ---------- questões do professor ---------- */
  const FORM={
    choice:['Alternativas, uma por linha. A primeira é a certa.','goes\ngo\ngoing\nis go',q=>[q.answer,...q.options.filter(o=>o!==q.answer)].join('\n'),L=>({answer:L[0],options:L}),2],
    sentence:['A frase certa. O jogo separa as palavras.','She does her homework after school',q=>q.answer.join(' '),L=>({answer:L.join(' ').replace(/[.]$/,'').split(/\s+/)}),1],
    match:['Um par por linha, separado por =','mother = a female parent\ncousin = your aunt’s child',q=>q.answer.map(a=>a.join(' = ')).join('\n'),L=>({answer:L.map(l=>l.split('=').map(x=>x.trim())).filter(a=>a.length===2&&a[0]&&a[1])}),2],
    order:['Uma etapa por linha, já na ordem certa.','I wake up.\nI have breakfast.\nI go to school.',q=>q.answer.join('\n'),L=>({answer:L}),2],
    write:['A resposta certa. Outras respostas aceitas vão nas linhas de baixo.','children',q=>[q.answer,...q.accept].join('\n'),L=>({answer:L[0],accept:L.slice(1)}),1]
  };
  function questionsHTML(){
    const list=EQ.Store.get().customQuestions,q=list.find(x=>x.id===editing)||null,t=q?.type||help.type||'choice',F=FORM[t];
    return `<div class="cabeca"><h1>Questões</h1></div><p class="descricao">As suas questões entram no Desafio, junto com as do jogo.</p>
      <form class="campos editor"><fieldset class="seg"><legend>Ano</legend>${GRADES.map(g=>`<label><input type="radio" name="grade" value="${g}" ${g===(q?.grade||help.grade||6)?'checked':''}><span>${g}º</span></label>`).join('')}</fieldset>
      <label class="campo">Tipo<select name="type">${Object.entries(TYPES).map(([v,n])=>`<option value="${v}" ${v===t?'selected':''}>${n}</option>`).join('')}</select></label>
      <label class="campo toda">Pergunta em inglês<input name="prompt" maxlength="500" required value="${esc(q?.prompt||help.prompt||'')}" placeholder="${t==='choice'||t==='write'?'Kai ____ to school every day.':'Build the sentence.'}"><small>${t==='choice'||t==='write'?'Use ____ para marcar a lacuna.':''}</small></label>
      <label class="campo toda">Resposta<textarea name="body" rows="4" required placeholder="${esc(F[1])}">${q?esc(F[2](q)):''}</textarea><small>${F[0]}</small></label>
      <label class="campo">Assunto<input name="category" maxlength="60" value="${esc(q?.category||'')}" placeholder="Simple Present"></label><label class="campo">Pista<input name="hint" maxlength="300" value="${esc(q?.hint||'')}"></label>
      <div class="linha-botoes toda"><button class="btn">${q?'Salvar alterações':'Criar questão'}</button>${q?'<button class="btn fio" type="button" data-cancel>Cancelar</button>':''}</div></form>
      ${list.length?`<section class="bloco"><h2>${list.length} ${list.length>1?'questões criadas':'questão criada'}</h2><ul class="lista">${list.map(x=>`<li><span><b lang="en">${esc(x.prompt)}</b><small>${x.grade}º ano · ${TYPES[x.type]} · ${esc(x.category)}</small></span><button class="mini" data-edit="${esc(x.id)}" aria-label="Editar">${icon('edit')}</button><button class="mini" data-copy="${esc(x.id)}" aria-label="Duplicar">${icon('copy')}</button><button class="mini" data-del="${esc(x.id)}" aria-label="Excluir">${icon('trash')}</button></li>`).join('')}</ul></section>`:''}`;
  }
  function bindQuestions(r,go){
    const again=()=>go('professor/questoes'),f=r.querySelector('.editor');
    f.type.addEventListener('change',()=>{const d=new FormData(f);help={type:d.get('type'),grade:+d.get('grade'),prompt:d.get('prompt')};if(editing){editing=null}again()});
    r.querySelector('[data-cancel]')?.addEventListener('click',()=>{editing=null;again()});
    f.addEventListener('submit',e=>{
      e.preventDefault();const d=new FormData(f),t=d.get('type'),L=String(d.get('body')).split('\n').map(x=>x.trim()).filter(Boolean),F=FORM[t];
      const q=L.length>=F[4]&&EQ.Store.cleanQuestion(Object.assign({id:editing||EQ.Store.uid('custom'),grade:+d.get('grade'),type:t,prompt:d.get('prompt'),category:d.get('category'),hint:d.get('hint')},F[3](L)));
      if(!q||q.type!==t)return EQ.App.toast(t==='choice'?'Escreva pelo menos duas alternativas diferentes, uma por linha.':t==='match'?'Escreva pelo menos dois pares, no formato: palavra = par.':'Falta conteúdo na resposta.');
      if(new Set(t==='match'?q.answer.map(a=>a[1]):t==='order'?q.answer:[]).size<(t==='match'||t==='order'?q.answer.length:0))return EQ.App.toast('Há itens repetidos. Cada um precisa ser único.');
      EQ.Store.update(s=>{const i=s.customQuestions.findIndex(x=>x.id===q.id);if(i>=0)s.customQuestions[i]=q;else s.customQuestions.push(q)});help={type:t,grade:q.grade};editing=null;EQ.App.toast('Questão salva.');again();
    });
    r.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>{editing=b.dataset.edit;again()}));
    r.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',()=>{EQ.Store.update(s=>{const q=s.customQuestions.find(x=>x.id===b.dataset.copy);s.customQuestions.push(Object.assign(JSON.parse(JSON.stringify(q)),{id:EQ.Store.uid('custom')}))});again()}));
    r.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',async()=>{if(await EQ.Dialog.confirm('Excluir esta questão?','Ela sai dos próximos desafios.','Excluir')){EQ.Store.update(s=>{s.customQuestions=s.customQuestions.filter(x=>x.id!==b.dataset.del)});if(editing===b.dataset.del)editing=null;again()}}));
  }

  /* ---------- dados ---------- */
  const dataHTML=()=>`<div class="cabeca"><h1>Dados</h1></div><p class="descricao">Tudo fica neste aparelho. Para levar a outro computador, baixe a cópia aqui e abra lá.</p>
    <ul class="lista dados"><li><span><b>Planilha de resultados</b><small>Uma linha por atividade, para abrir no Excel.</small></span><button class="btn fio" data-csv>Baixar</button></li>
    <li><span><b>Cópia de segurança</b><small>Alunos, resultados, questões e ajustes.</small></span><button class="btn fio" data-save>Baixar</button></li>
    <li><span><b>Abrir uma cópia</b><small>Substitui o que está neste aparelho.</small></span><label class="btn fio">Escolher arquivo<input type="file" accept=".json,application/json" class="oculto" data-open></label></li>
    <li><span><b>Apagar tudo</b><small>Alunos, resultados e questões criadas.</small></span><button class="btn fio perigo" data-wipe>Apagar</button></li></ul>
    <p class="nota sobre">English Quest: The Lost Signal, inglês do 6º ao 9º ano. Falas geradas com Piper (voz Amy, en-US). Letras DM Sans e JetBrains Mono, licença OFL. Os códigos da BNCC devem ser conferidos no documento adotado pela escola.</p>`;
  function download(name,type,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
  function csv(){
    const d=EQ.Store.get(),safe=v=>{v=String(v??'');if(/^[=+\-@\t]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""').replace(/\r?\n/g,' ')+'"'}; // apóstrofo: o Excel não executa a frase como fórmula
    const rows=[['Aluno','Ano','Atividade','Concluída','Acertos de primeira','Questões','Precisão (%)','Minutos','Como se sente','Frase','Data']];
    counted().forEach(s=>rows.push([d.profiles.find(p=>p.id===s.profileId)?.nickname||(s.mode==='challenge'?'Turma':''),s.grade,s.label,s.done?'sim':'não',s.first,s.total,pct(s.first,s.total),Math.max(1,Math.round(s.seconds/60)),SELF[s.self]||'',s.text,new Date(s.at).toLocaleString('pt-BR')]));
    return '\ufeff'+rows.map(r=>r.map(safe).join(';')).join('\r\n');
  }
  function bindData(r,go){
    const day=new Date().toISOString().slice(0,10);
    r.querySelector('[data-csv]').addEventListener('click',()=>counted().length?download(`english-quest-resultados-${day}.csv`,'text/csv;charset=utf-8',csv()):EQ.App.toast('Ainda não há resultados para baixar.'));
    r.querySelector('[data-save]').addEventListener('click',()=>download(`english-quest-copia-${day}.json`,'application/json',EQ.Store.exportJSON()));
    r.querySelector('[data-open]').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const text=await f.text();JSON.parse(text);if(!await EQ.Dialog.confirm('Abrir esta cópia?','Ela substitui os alunos, resultados e questões deste aparelho.','Substituir'))return;EQ.Store.importJSON(text);EQ.Accessibility.apply();EQ.App.toast('Cópia aberta.');go('professor/turma')}catch(err){EQ.App.toast(err instanceof SyntaxError?'Este arquivo não é uma cópia do English Quest.':err.message)}});
    r.querySelector('[data-wipe]').addEventListener('click',async()=>{if(await EQ.Dialog.confirm('Apagar tudo?','Todos os alunos, resultados e questões criadas saem deste aparelho. Não dá para desfazer.','Apagar tudo')){EQ.Store.reset();EQ.App.toast('Dados apagados.');go('professor/turma')}});
  }

  function screen(app,tab,ui){
    tab=TABS.some(t=>t[0]===tab)?tab:'turma'; const V={turma:[classHTML,bindClass],desafio:[challengeHTML,bindChallenge],questoes:[questionsHTML,bindQuestions],dados:[dataHTML,bindData]}[tab];
    app.innerHTML=`<div class="professor">${ui.top(`<button class="ico" data-go="" aria-label="Voltar à abertura">${icon('back')}</button>`)}<nav class="abas" aria-label="Área do professor">${TABS.map(([k,n])=>`<button data-go="professor/${k}" ${k===tab?'aria-current="page"':''}>${n}</button>`).join('')}</nav><div class="miolo">${V[0]()}</div></div>`;
    V[1](app.querySelector('.miolo'),ui.go);
  }
  EQ.Teacher={screen,topics,csv};
})();
