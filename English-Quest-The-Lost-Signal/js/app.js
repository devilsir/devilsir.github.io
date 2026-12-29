/* Telas e navegação: abertura, estação (mapa), missão, treino e desafio. */
(function(){
  window.EQ=window.EQ||{};
  const app=document.getElementById('app'), esc=EQ.esc, icon=EQ.icon, C=EQ.CONTENT, K=EQ.CURRICULUM, GRADES=[6,7,8,9];
  const ORDER={6:['6-1','6-2','6-3'],7:['7-1','7-2','7-3'],8:['8-1','8-2','8-3'],9:['9-1','9-2','9-3']};
  const mission=id=>C.missions.find(m=>m.id===id)||C.bosses[String(id).replace('boss-','')]||null;
  const bars=id=>EQ.Store.activeProfile()?.bars[id]||0;
  const restored=g=>ORDER[g].filter(bars).length;
  const lights=g=>restored(g)===3&&bars('boss-'+g)?4:restored(g);
  const nextOf=g=>ORDER[g].find(id=>!bars(id))||(bars('boss-'+g)?null:'boss-'+g);
  const art=(g,n)=>`assets/arte/${K.grades[g].art}-${n}.webp`;
  let leave=null, station=null, challenge=null;

  const go=h=>{const t='#/'+h;if(location.hash===t)render();else location.hash=t};
  function toast(text){const r=document.getElementById('avisos'),e=document.createElement('div');e.className='aviso';e.textContent=text;r.append(e);setTimeout(()=>e.remove(),4200)}
  const hour=g=>{document.documentElement.dataset.hora=g||'0';EQ.Audio.ambient(g||0)};
  const soundBtn=()=>{const on=EQ.Store.get().settings.sound||EQ.Store.get().settings.voice||EQ.Store.get().settings.music;return `<button class="ico" data-mute aria-label="${on?'Silenciar tudo':'Ligar o som'}">${icon(on?'sound':'mute')}</button>`};
  const top=(left,mid)=>`<header class="topo">${left||'<span></span>'}<span class="topo-meio">${mid||''}</span><span class="topo-fim">${soundBtn()}<button class="ico" data-settings aria-label="Ajustes">${icon('gear')}</button></span></header>`;
  /* Um ouvinte só para voltar, navegar, som e ajustes: as telas podem se redesenhar à vontade. */
  app.addEventListener('click',e=>{
    const g=e.target.closest('[data-go]'); if(g){EQ.Audio.tap();go(g.dataset.go);return}
    if(e.target.closest('[data-settings]'))return EQ.Accessibility.settings();
    if(e.target.closest('[data-mute]'))mute();
  });
  function mute(){
    const s=EQ.Store.get().settings,on=s.sound||s.voice||s.music; let back=[true,true,false];
    try{if(on)sessionStorage.setItem('eq-som',JSON.stringify([s.sound,s.voice,s.music]));else back=JSON.parse(sessionStorage.getItem('eq-som'))||back}catch(x){}
    if(on)EQ.Audio.hush();
    EQ.Store.update(d=>{[d.settings.sound,d.settings.voice,d.settings.music]=on?[false,false,false]:back});
    EQ.Audio.refresh();soundIcon(true);
  }
  function soundIcon(focus){const b=app.querySelector('[data-mute]');if(!b)return;b.outerHTML=soundBtn();if(focus)app.querySelector('[data-mute]').focus({preventScroll:true})}

  /* ---------- abertura ---------- */
  function title(){
    hour(0); const p=EQ.Store.activeProfile(), all=GRADES.every(g=>lights(g)===4);
    app.innerHTML=`<div class="abertura">${top()}
      <div class="maquete flutua"><img src="assets/arte/estacao.webp" width="1200" height="1000" alt="Maquete noturna: um radiotelescópio num morro, uma cabana acesa e Echo, uma esfera de luz, pairando no ar"></div>
      <div class="letreiro"><canvas class="onda" aria-hidden="true"></canvas><p>English Quest</p><h1>The Lost Signal</h1>
        <p class="chamada">${all?'O sinal está limpo. A noite inteira foi recuperada.':'Uma voz se perdeu no rádio. Use o seu inglês para trazê-la de volta.'}</p>
        <div class="linha-botoes">${p?`<button class="btn" data-go="estacao/${p.grade}">Continuar<small>${esc(p.nickname)} · ${p.grade}º ano</small></button><button class="btn fio" data-who>Trocar jogador</button>`:'<button class="btn" data-who>Começar</button>'}</div>
        <p class="rodape"><button class="texto" data-go="professor/turma">Área do professor</button>${!EQ.motion()&&EQ.Store.get().settings.motion==='auto'?'<button class="texto" data-motion>Ligar animações</button>':''}</p></div></div>`;
    const w=EQ.Wave.mount(app.querySelector('.onda'),all?1:.5);
    app.querySelector('[data-who]').addEventListener('click',who);
    app.querySelector('[data-motion]')?.addEventListener('click',()=>{EQ.Accessibility.set('motion','on');render()});
    leave=()=>w.destroy();
  }
  function who(){
    const list=EQ.Store.get().profiles; EQ.Audio.tap();
    EQ.Dialog.open({title:list.length?'Quem está jogando?':'Como podemos chamar você?',html:`
      ${list.length?`<div class="jogadores">${list.map(p=>`<button data-p="${esc(p.id)}"><b>${esc(p.nickname)}</b><span>${p.grade}º ano</span></button>`).join('')}</div>`:''}
      <form class="campos"><label class="campo">${list.length?'Novo jogador':'Apelido'}<input type="text" name="n" maxlength="24" autocomplete="off" placeholder="Um apelido basta" required></label>
      <fieldset class="seg"><legend>Ano</legend>${GRADES.map((g,i)=>`<label><input type="radio" name="g" value="${g}" ${i?'':'checked'}><span>${g}º</span></label>`).join('')}</fieldset>
      <button class="btn escuro">Entrar</button></form><p class="nota">Fica salvo só neste aparelho.</p>`,
      mount(d,close){
        const enter=p=>{close();go('estacao/'+p.grade)};
        d.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>{const p=list.find(x=>x.id===b.dataset.p);EQ.Store.update(s=>{s.activeProfileId=p.id});enter(p)}));
        d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);if(String(f.get('n')).trim())enter(EQ.Store.enter(f.get('n'),f.get('g')))});
        if(!list.length)d.querySelector('input').focus();
      }});
  }

  /* ---------- estação: um distrito por vez ---------- */
  function stationScreen(g){
    g=GRADES.includes(+g)?+g:EQ.Store.activeProfile()?.grade||6;
    if(station&&app.contains(station.el)){station.tune(g);return}
    app.innerHTML=`<div class="estacao">${top(`<button class="ico" data-go="" aria-label="Voltar à abertura">${icon('back')}</button>`)}
      <div class="palco"><div class="maquete flutua"></div></div><section class="ficha-distrito" aria-live="polite"></section>
      <nav class="sintonia" aria-label="Escolher o ano"><div class="regua" aria-hidden="true"></div><i class="agulha" aria-hidden="true"></i>${GRADES.map(x=>`<button data-g="${x}"><b>${x}º ano</b><span>${K.grades[x].name}</span></button>`).join('')}</nav></div>`;
    const el=app.firstElementChild,stage=el.querySelector('.maquete'),card=el.querySelector('.ficha-distrito');
    station={el,g:0,tune(n){
      const first=!this.g,dir=Math.sign(n-this.g); if(this.g===n&&!first)return; this.g=n; hour(n); if(!first)EQ.Audio.tune();
      const d=K.grades[n],lit=lights(n),img=new Image(); img.width=1200;img.height=1000;img.alt=`Maquete de ${d.name}, com ${lit} de 4 partes acesas`;img.src=art(n,lit);
      const old=stage.querySelector('img:not(.sai)'); if(old){if(EQ.motion()){old.classList.add('sai');old.style.setProperty('--d',-dir);setTimeout(()=>old.remove(),520)}else old.remove()}
      img.style.setProperty('--d',dir||0); img.className='chega'; stage.append(img);
      el.querySelector('.agulha').style.setProperty('--p',n-6);
      el.querySelectorAll('.sintonia button').forEach(b=>{if(+b.dataset.g===n)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
      const nx=nextOf(n),rev=(EQ.Store.activeProfile()?.review||[]).filter(id=>findQ(id)?.grade===n).length;
      const row=(m,id,lock)=>`<li><button class="faixa ${bars(id)?'feita':''} ${id===nx?'proxima':''}" data-m="${id}" ${lock?'aria-disabled="true"':''}><i class="lampada" aria-hidden="true"></i><span><b lang="en">${esc(m.title)}</b><small>${lock?'Abre depois das três primeiras':esc(m.theme)}</small></span>${lock?icon('lock'):bars(id)?EQ.bars(bars(id)):id===nx?icon('play'):''}</button></li>`;
      card.innerHTML=`<p class="hora">${d.hour}</p><h1 lang="en">${d.name}</h1><p class="descricao">${esc(d.description)}</p>
        <ol class="faixas">${ORDER[n].map(id=>row(mission(id),id)).join('')}${row(C.bosses[n],'boss-'+n,restored(n)<3)}</ol>
        <p class="extras">${rev?`<button class="texto" data-go="revisao/${n}">Rever ${rev} ${rev>1?'questões':'questão'}</button>`:''}<button class="texto" data-go="treino/${n}">Treino livre</button></p>`;
      card.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{if(b.getAttribute('aria-disabled')){EQ.Audio.bad();toast('Recupere as três primeiras transmissões para abrir a final.');return}EQ.Audio.tap();go('missao/'+b.dataset.m)}));
      if(EQ.motion()){card.classList.remove('entra');void card.offsetWidth;card.classList.add('entra')}
    }};
    const pick=n=>{if(GRADES.includes(n))go('estacao/'+n)};
    el.querySelectorAll('.sintonia button').forEach(b=>b.addEventListener('click',()=>pick(+b.dataset.g)));
    const key=e=>{if(document.querySelector('dialog[open]')||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;if(e.key==='ArrowRight')pick(station.g+1);if(e.key==='ArrowLeft')pick(station.g-1)};
    let x0=null; stage.addEventListener('pointerdown',e=>{x0=e.clientX});stage.addEventListener('pointerup',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>50)pick(station.g+(e.clientX<x0?1:-1));x0=null});
    document.addEventListener('keydown',key); leave=()=>{document.removeEventListener('keydown',key);station=null};
    station.tune(g);
  }
  const findQ=id=>{for(const m of [...C.missions,...Object.values(C.bosses)]){const q=m.questions.find(x=>x.id===id);if(q)return Object.assign({grade:m.grade},q)}return null};

  /* ---------- missão: história, questões e resultado ---------- */
  function missionScreen(id){
    const m=mission(id); if(!m)return go('estacao/'+(EQ.Store.activeProfile()?.grade||6));
    const boss=String(id).startsWith('boss-'); if(boss&&restored(m.grade)<3)return go('estacao/'+m.grade);
    hour(m.grade); let i=0,dead=false,runner=null; const lit=lights(m.grade), code=boss?m.grade:m.id;
    app.innerHTML=`<div class="historia">${top(`<button class="ico" data-go="estacao/${m.grade}" aria-label="Voltar ao mapa">${icon('back')}</button>`,`<b lang="en">${esc(m.title)}</b><small>${esc(m.theme)}</small>`)}
      <div class="maquete flutua"><img src="${art(m.grade,lit)}" width="1200" height="1000" alt=""></div>
      <div class="dialogo"><img class="retrato" alt="" width="560" height="600"><div class="papel fala"><p class="quem"></p><p class="dito" lang="en" aria-live="polite"></p><p class="traducao" lang="pt-BR"></p>
        <div class="fala-pe"><button class="mini" data-hear>${icon('sound')}Ouvir</button><button class="mini" data-pt>${icon('talk')}Traduzir</button><span class="passos-fala" aria-hidden="true">${m.story.map(()=>'<i></i>').join('')}</span><button class="btn escuro" data-next></button></div></div></div></div>`;
    const $=s=>app.querySelector(s); let pt=EQ.Store.get().settings.translate;
    const speak=()=>EQ.Audio.say(`h-${code}-${i}`,m.story[i].en);
    const line=()=>{
      const l=m.story[i],c=K.characters[l.who],r=$('.retrato'); r.src=`assets/arte/${c.art}.webp`; $('.dialogo').dataset.quem=c.art;
      $('.quem').textContent=l.who; $('.dito').textContent=l.en; $('.fala .traducao').textContent=l.pt; $('.fala .traducao').hidden=!pt; $('[data-pt]').setAttribute('aria-pressed',String(pt));
      app.querySelectorAll('.passos-fala i').forEach((e,n)=>e.classList.toggle('on',n<=i)); $('[data-next]').textContent=i<m.story.length-1?'Continuar':boss?'Enfrentar':'Começar';
      if(EQ.motion())[r,$('.dito')].forEach(e=>{e.classList.remove('entra');void e.offsetWidth;e.classList.add('entra')});
      if(EQ.Store.get().settings.voice)speak();
    };
    const next=()=>{EQ.Audio.tap();if(++i<m.story.length)line();else play()};
    $('[data-next]').addEventListener('click',next);$('[data-hear]').addEventListener('click',speak);$('[data-pt]').addEventListener('click',()=>{pt=!pt;$('.fala .traducao').hidden=!pt;$('[data-pt]').setAttribute('aria-pressed',String(pt))});
    if(lit<4)new Image().src=art(m.grade,lit+1); m.story.forEach(l=>{new Image().src=`assets/arte/${K.characters[l.who].art}.webp`}); line(); $('[data-next]').focus({preventScroll:true});
    function play(){
      EQ.Audio.hush();app.innerHTML='';
      runner=new EQ.Minigames.Runner(app,{questions:m.questions,guide:K.grades[m.grade].guide,message:m.message,art:art(m.grade,lit),meta:{mode:boss?'boss':'mission',missionId:id,grade:m.grade,label:m.title},
        onExit:()=>go('estacao/'+m.grade),onDone:s=>{runner=null;if(!dead)result(s)}});
    }
    function result(s){
      const pct=100*s.first/s.total,pass=!boss||pct>=60,before=lights(m.grade),had=bars(id),got=EQ.Store.barsFor(pct);
      if(pass)EQ.Store.update(()=>{const p=EQ.Store.activeProfile();if(p)p.bars[id]=Math.max(had,got)});
      const after=lights(m.grade),nx=nextOf(m.grade),words=m.message.split(' ');
      app.innerHTML=`<div class="fim ${boss?'final':''}">${top(`<button class="ico" data-go="estacao/${m.grade}" aria-label="Voltar ao mapa">${icon('back')}</button>`)}
        <div class="maquete"><img src="${art(m.grade,before)}" width="1200" height="1000" alt="">${after!==before?`<img class="acende" src="${art(m.grade,after)}" width="1200" height="1000" alt="Uma parte da maquete se acende">`:''}</div>
        <section class="fim-texto">${pass?`${boss?`<ol class="recados" lang="en">${ORDER[m.grade].map(x=>`<li>${esc(mission(x).message)}</li>`).join('')}</ol>`:''}<p class="recebida" lang="en" aria-label="${esc(m.message)}">${words.map(w=>`<span aria-hidden="true">${esc(w)}</span>`).join(' ')}</p><p class="recebida-pt">${esc(m.messagePt)}</p>`:`<h1>O sinal escapou por pouco.</h1><p class="recebida-pt">A transmissão final precisa de 4 acertos de primeira em 6. Reveja as pistas e tente de novo.</p>`}
          <p class="placar">${EQ.bars(got)}<span><b>${s.first} de ${s.total}</b> de primeira</span></p>
          ${boss&&pass?'':`<fieldset class="seg sentir"><legend>Como você se sente com este assunto?</legend>${[['pouco','Preciso praticar'],['quase','Quase lá'],['bem','Já sei bem']].map(([v,t])=>`<label><input type="radio" name="self" value="${v}"><span>${t}</span></label>`).join('')}</fieldset>`}
          <div class="linha-botoes">${!pass?`<button class="btn" data-again>Tentar de novo</button>`:nx?`<button class="btn" data-go="missao/${nx}">${nx.startsWith('boss')?'Transmissão final':'Próxima transmissão'}</button>`:`<button class="btn" data-go="estacao/${m.grade}">Ver o distrito aceso</button>`}<button class="btn fio" data-write>Escrever uma frase</button></div></section></div>`;
      app.querySelector('[data-again]')?.addEventListener('click',()=>{i=0;play()});
      app.querySelectorAll('[name=self]').forEach(r=>r.addEventListener('change',()=>{EQ.Audio.tap();EQ.Store.patchSession(s.sessionId,{self:r.value})}));
      app.querySelector('[data-write]').addEventListener('click',()=>EQ.Dialog.open({title:'Escreva uma frase em inglês',html:`<form class="campos"><label class="campo">Use algo desta missão: ${esc(m.theme)}.<textarea rows="4" maxlength="600" lang="en" required></textarea></label><button class="btn escuro">Enviar para o professor</button></form><p class="nota">O professor lê na área dele, neste mesmo aparelho.</p>`,mount(d,close){d.querySelector('textarea').focus();d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const t=d.querySelector('textarea').value.trim();if(!t)return;EQ.Store.patchSession(s.sessionId,{text:t});close();toast('Frase guardada.')})}}));
      if(pass){
        const sp=[...app.querySelectorAll('.recebida span')];
        if(EQ.motion())sp.forEach((e,n)=>setTimeout(()=>{if(!dead&&e.isConnected){e.classList.add('lida');EQ.Audio.tick()}},900+n*210)); else sp.forEach(e=>e.classList.add('lida'));
        setTimeout(()=>{if(!dead)EQ.Audio.light()},250); if(EQ.Store.get().settings.voice)setTimeout(()=>{if(!dead&&app.querySelector('.recebida'))readAll(boss?[...ORDER[m.grade],m.grade]:[code])},1500);
      }
      app.querySelector('.fim .btn').focus({preventScroll:true});scrollTo(0,0);
    }
    /** Lê as mensagens recuperadas, uma depois da outra (na final, as quatro). */
    async function readAll(ids){for(const x of ids){if(dead||!app.querySelector('.recebida'))return;const t=x===m.grade?m.message:mission(x)?.message||m.message;if(!await EQ.Audio.say('m-'+x,t))return;await new Promise(r=>setTimeout(r,450))}}
    leave=()=>{dead=true;if(runner)runner.finish(false);EQ.Audio.hush()};
  }

  /* ---------- treino livre, revisão e desafio da turma ---------- */
  function run(o){
    hour(o.grade); app.innerHTML=''; let r=new EQ.Minigames.Runner(app,{questions:o.questions,guide:K.grades[o.grade].guide,art:art(o.grade,lights(o.grade)),teams:o.teams,meta:{mode:o.mode,grade:o.grade,label:o.label},onExit:()=>go(o.back),onDone:s=>{r=null;simple(o,s)}});
    leave=()=>{if(r)r.finish(false);EQ.Audio.hush()};
  }
  function simple(o,s){
    const t=s.teams.slice().sort((a,b)=>b.points-a.points),draw=t.length>1&&t[0].points===t[1].points; EQ.Audio.light();
    app.innerHTML=`<div class="fim simples">${top()}<section class="fim-texto"><h1>${t.length?draw?'Empate!':`${esc(t[0].name)} venceu!`:s.first===s.total?'Sinal perfeito.':'Treino concluído.'}</h1>
      ${t.length?`<ol class="podio">${t.map(x=>`<li style="--time:${x.color}"><b>${esc(x.name)}</b><span>${x.points}</span></li>`).join('')}</ol>`:`<p class="placar">${EQ.bars(EQ.Store.barsFor(100*s.first/s.total))}<span><b>${s.first} de ${s.total}</b> de primeira</span></p>`}
      <div class="linha-botoes"><button class="btn" data-again>Jogar de novo</button><button class="btn fio" data-go="${o.back}">Voltar</button></div></section></div>`;
    app.querySelector('[data-again]').addEventListener('click',()=>{if(o.mode==='review')go(o.back);else run(Object.assign({},o,{questions:EQ.Minigames.shuffle(o.questions)}))}); if(o.mode==='review')app.querySelector('[data-again]').remove();
    app.querySelector('.fim .btn').focus({preventScroll:true});
  }
  function practice(g){g=GRADES.includes(+g)?+g:6;const all=[...ORDER[g].map(mission),C.bosses[g]].flatMap(m=>m.questions);run({mode:'practice',grade:g,label:'Treino livre',back:'estacao/'+g,questions:EQ.Minigames.shuffle(all).slice(0,8)})}
  function review(g){g=GRADES.includes(+g)?+g:6;const q=(EQ.Store.activeProfile()?.review||[]).map(findQ).filter(x=>x&&x.grade===g).slice(0,10);if(!q.length)return go('estacao/'+g);run({mode:'review',grade:g,label:'Revisão',back:'estacao/'+g,questions:EQ.Minigames.shuffle(q)})}
  function startChallenge(o){challenge=Object.assign({mode:'challenge',label:'Desafio da turma',back:'professor/desafio'},o);go('desafio')}

  /* ---------- rotas ---------- */
  const OLD={title:'',mode:'',credits:'',accessibility:'','student-entry':'',worlds:'estacao',missions:'estacao',story:'missao',play:'missao',decision:'missao',exit:'missao',results:'missao',boss:'estacao',freeplay:'treino',progress:'estacao',teacher:'professor/turma','quick-play':'professor/desafio'};
  function render(){
    if(leave){const f=leave,keep=station&&/^#\/estacao/.test(location.hash);if(!keep){leave=null;f()}}
    const [head,arg]=location.hash.replace(/^#\/?/,'').split('/');
    if(head in OLD&&head){const to=OLD[head]+(arg&&!OLD[head].includes('/')&&OLD[head]?'/'+arg:'');history.replaceState(null,'','#/'+to);return render()}
    try{
      if(!head)title(); else if(!EQ.Store.activeProfile()&&/^(estacao|missao|treino|revisao)$/.test(head)){history.replaceState(null,'','#/');title();who()}
      else if(head==='estacao')stationScreen(arg); else if(head==='missao')missionScreen(arg); else if(head==='treino')practice(arg); else if(head==='revisao')review(arg);
      else if(head==='desafio')challenge?run(challenge):go('professor/desafio'); else if(head==='professor'){hour(0);leave=EQ.Teacher.screen(app,arg,{top,go})||null} else go('');
    }catch(err){console.error(err);app.innerHTML=`<div class="fim simples"><section class="fim-texto"><h1>O sinal falhou nesta tela.</h1><p class="recebida-pt">${esc(err.message)}</p><div class="linha-botoes"><button class="btn" data-go="">Voltar ao início</button></div></section></div>`}
    scrollTo(0,0);
  }
  /** Depois de mudar os ajustes: só a abertura se redesenha; nas outras há jogo ou texto em andamento. */
  function refresh(){if(/^#\/?$|^$/.test(location.hash))render();else soundIcon()}
  addEventListener('hashchange',render);
  EQ.App={go,toast,refresh,startChallenge,findQ,mission,ORDER,bars};
  document.addEventListener('DOMContentLoaded',()=>{EQ.Accessibility.apply();render();const n=EQ.Store.takeNotice();if(n)toast(n)});
})();
