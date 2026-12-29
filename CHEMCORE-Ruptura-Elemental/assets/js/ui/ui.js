// Telas: título, setores, missões, jogo, desafios e resultados.
(function(){
  const C = window.ChemCore = window.ChemCore || {}, U = C.Utils;
  const ORD = ['', '1º ano', '2º ano', '3º ano'];
  const TYPE = {sort:'Triagem', link:'Conexões', process:'Processo', evidence:'Evidências', identify:'Modelo 3D', choice:'Decisão', states:'Partículas', atom:'Átomo', ionic:'Encaixe de cargas', balance:'Balança', weigh:'Balança', dial:'Medida', limiting:'Reator', solution:'Solução', dilution:'Diluição', gas:'Gás', profile:'Energia', equilibrium:'Equilíbrio', hess:'Entalpia', titration:'Titulação', cell:'Pilha', nox:'NOX', corrosion:'Corrosão', carbon:'Bancada do carbono', decay:'Decaimento'};

  class App {
    constructor(root, save, audio, input) {
      Object.assign(this, {root, save, audio, input}); this.game = null; this.scene = null; this.terminal = new C.Terminal(audio);
      this.notebook = new C.NotebookUI(this); this.lab = new C.LabUI(this); this.teacher = new C.TeacherUI(this);
      document.addEventListener('pointerdown', () => audio.resume(), {capture:true}); document.addEventListener('keydown', () => audio.resume(), {capture:true});
      document.addEventListener('click', e => { if (e.target.closest?.('button') && !e.target.closest('.terminal,.game')) audio.sfx('ui'); }, {capture:true});
    }
    get p() { return this.save.data.progress; }
    get t() { return this.save.data.teacher; }
    accent(y) { return C.Scenery.palette[y].accent; }
    show(html, cls = '') { this.leave(); this.root.innerHTML = html; this.root.className = cls; window.scrollTo(0, 0); this.root.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { const [fn, ...a] = b.dataset.go.split(':'); this[fn](...a); })); return this.root.firstElementChild; }
    leave() { this.scene?.stop(); this.scene = null; this.input.active = false; if (this.game) { this.game.stop(); this.game = null; } this.terminal.dispose(); }
    bar(back, label, right = '') { return `<header class="bar"><button type="button" class="back" data-go="${back}"><span aria-hidden="true">←</span> ${label}</button>${right}</header>`; }

    // ---------- título ----------
    nextMission() { const last = C.Data.getMission(this.p.last) || C.Data.missions[0], open = C.Data.missions.filter(m => m.year === last.year && this.save.isUnlocked(m.id) && !this.p.completed[m.id]); return open[0] || (this.p.completed[last.id] ? C.Data.missions.find(m => this.save.isUnlocked(m.id) && !this.p.completed[m.id]) : null) || last; }
    title() {
      const m = this.nextMission(), begun = !!this.p.last || Object.keys(this.p.completed).length > 0;
      const e = this.show(`<section class="title" style="--accent:${this.accent(m.year)}"><canvas aria-hidden="true"></canvas><div class="copy"><h1>Chemcore<small>Ruptura Elemental</small></h1><p>A matéria está entrando em colapso. Domine a Química antes que o núcleo se desfaça.</p>
        <button type="button" class="main big" data-go="${begun ? `sector:${m.year}:${m.id}` : 'sectors'}">${begun ? 'Continuar' : 'Começar'}${begun ? `<small>${U.escape(m.title)}</small>` : ''}</button>
        <nav aria-label="Menu principal"><button type="button" data-go="sectors">Setores</button><button type="button" data-go="trials">Desafios</button><button type="button" data-go="openLab">Laboratório</button><button type="button" data-go="openNotebook">Caderno</button></nav>
        <nav class="minor" aria-label="Outras opções"><button type="button" data-go="openTeacher">Professor</button><button type="button" data-go="settings">Ajustes</button></nav></div></section>`, 'at-title');
      this.scene = new C.TitleScene(e.querySelector('canvas'), m.year, this.save.data.settings.reducedMotion); this.audio.startMusic(0);
    }

    // ---------- setores ----------
    sectors() {
      const e = this.show(`<section class="screen">${this.bar('title', 'Início')}<div class="sectors">${[1, 2, 3].map(y => { const s = C.Data.sectors[y], g = this.save.campaignProgress(y); return `<button type="button" class="sector" style="--accent:${this.accent(y)}" data-go="sector:${y}"><canvas aria-hidden="true"></canvas><span class="txt"><em>${ORD[y]}</em><strong>${s.name}</strong><span>${s.description}</span><i class="track"><b style="width:${g.done / g.total * 100}%"></b></i><small>${g.done ? `${g.done} de ${g.total} missões` : 'Ainda não explorado'}</small></span></button>`; }).join('')}</div></section>`, 'at-sectors');
      e.querySelectorAll('canvas').forEach((c, i) => C.still(c, i + 1)); this.audio.startMusic(0);
    }
    sector(year, id) {
      year = +year; const s = C.Data.sectors[year], list = C.Data.missions.filter(m => m.year === year); this.year = year;
      const e = this.show(`<section class="screen sector-screen" style="--accent:${this.accent(year)}"><canvas class="backdrop" aria-hidden="true"></canvas>${this.bar('sectors', 'Setores', this.p.diagnostic[year] ? '' : `<button type="button" class="quiet" data-go="diagnostic:${year}">Diagnóstico rápido</button>`)}<div class="split"><div class="list"><p class="kicker">${ORD[year]}</p><h1>${s.name}</h1><ol>${list.map(m => { const d = this.p.completed[m.id], open = this.save.isUnlocked(m.id); return `<li><button type="button" data-id="${m.id}" class="${open ? '' : 'shut'}"><b>${m.mastery ? '✦' : m.index}</b><span>${U.escape(m.title)}<small>${m.boss ? 'Chefe do setor' : m.mastery ? 'Missão extra' : U.escape(m.subtitle)}</small></span><i>${d ? d.bestRank || d.rank : open ? '' : '<svg viewBox="0 0 16 16" aria-label="Bloqueada"><path d="M4 7V5a4 4 0 0 1 8 0v2M3 7h10v7H3z"/></svg>'}</i></button></li>`; }).join('')}</ol></div><article class="detail" data-detail></article></div></section>`, 'at-sector');
      C.still(e.querySelector('.backdrop'), year); this.audio.startMusic(0);
      const pick = m => { e.querySelectorAll('[data-id]').forEach(b => b.toggleAttribute('aria-current', b.dataset.id === m.id)); this.detail(e.querySelector('[data-detail]'), m); };
      e.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { pick(C.Data.getMission(b.dataset.id)); if (innerWidth < 900) e.querySelector('[data-detail]').scrollIntoView({behavior:this.save.data.settings.reducedMotion ? 'auto' : 'smooth'}); });
      pick(C.Data.getMission(id) || list.find(m => this.save.isUnlocked(m.id) && !this.p.completed[m.id]) || list[0]);
    }
    detail(box, m) {
      const open = this.save.isUnlocked(m.id), d = this.p.completed[m.id], els = C.elementsOf(m.id), got = els.filter(z => this.p.elements.includes(z)), short = this.t.sessionMode === 'short';
      box.innerHTML = `<h2>${U.escape(m.title)}</h2><p class="lead">${U.escape(m.learningObjective)}</p>
        <div class="actions"><button type="button" class="main" data-play ${open ? '' : 'disabled'}>${open ? d ? 'Jogar de novo' : 'Iniciar missão' : 'Conclua a missão anterior'}</button>${open ? `<button type="button" class="quiet" data-short>${short ? 'Com fase de ação' : 'Só os três desafios'}</button>` : ''}</div>
        <ul class="three">${m.challenges.map(c => `<li><small>${TYPE[c.type]}</small>${U.escape(c.title)}</li>`).join('')}</ul>
        <div class="cells" aria-label="${got.length} de ${els.length} elementos encontrados">${els.map(z => { const x = C.Data.elements[z - 1], ok = got.includes(z); return `<span class="${ok ? 'got' : ''}" title="${ok ? x.name : 'Ainda escondido nesta missão'}"><small>${z}</small>${ok ? x.symbol : '?'}</span>`; }).join('')}</div>
        ${d ? `<p class="best">Melhor conceito <b>${d.bestRank || d.rank}</b> · melhor tempo <b>${U.formatTime(d.bestTime || d.time)}</b></p>` : ''}
        <details><summary>Ficha pedagógica</summary><dl><dt>Tópico</dt><dd>${U.escape(m.topic)}</dd><dt>Pré-requisitos</dt><dd>${U.escape(m.prerequisites)}</dd><dt>Evidência</dt><dd>${U.escape(m.evidence)}</dd><dt>BNCC</dt><dd>${m.bncc.map(k => `<abbr title="${U.escape(C.Data.curriculum.skills[k] || '')}">${k}</abbr>`).join(' ')}</dd><dt>CRMG</dt><dd>${U.escape(m.crmg)}</dd><dt>Duração</dt><dd>${m.estimated}</dd></dl></details>`;
      const full = () => this.play(m), quick = () => this.playShort(m); if (open) { box.querySelector('[data-play]').onclick = short ? quick : full; box.querySelector('[data-short]').onclick = short ? full : quick; }
    }

    // ---------- jogo ----------
    opts(m, extra = {}) { return {accent:this.accent(m.year), guided:this.t.guided && !m.mastery, project:this.t.sessionMode === 'project', allowReveal:this.t.allowReveal, ...extra}; }
    play(m, rush = null) {
      const year = m.year; this.p.last = m.id; this.save.save(); this.year = year;
      const key = n => U.keyName(this.save.data.settings.controls[n]);
      const e = this.show(`<section class="game" style="--accent:${this.accent(year)}"><canvas tabindex="0" aria-label="Fase ${U.escape(m.title)}"></canvas><div class="hud">
        <div class="vitals"><div class="life" role="img" aria-label="Vida"><i></i><b></b></div><div class="power"><i></i></div></div>
        <div class="corner"><span class="marks" aria-hidden="true"><i></i><i></i><i></i></span><button type="button" class="round" data-pause aria-label="Pausar">❙❙</button></div>
        <div class="boss" hidden><p><strong></strong><span></span></p><div><i></i></div></div>
        <div class="modes" role="group" aria-label="Modulador">${U.modes.map((k, i) => `<button type="button" data-m="${i}" style="--c:${U.modeColor[k]}" aria-label="${U.modeLabel[k]}, tecla ${key('mode' + (i + 1))}"><b>${U.modeSign[k]}</b><small>${U.modeLabel[k]}</small></button>`).join('')}</div>
        <p class="say" role="status"></p><button type="button" class="main use" hidden>Usar terminal</button></div>
        <div class="touch" aria-hidden="true"><div class="pad"><button type="button" data-t="left">◀</button><button type="button" data-t="right">▶</button></div><div class="acts"><button type="button" data-t="dash">»</button><button type="button" data-t="fire">✦</button><button type="button" data-t="jump">▲</button></div></div></section>`, 'at-game');
      const q = s => e.querySelector(s), cv = q('canvas'), last = {}, life = q('.life i'), guard = q('.life b'), power = q('.power i'), marks = [...e.querySelectorAll('.marks i')], modes = [...e.querySelectorAll('[data-m]')], boss = q('.boss'), use = q('.use'), say = q('.say'); let sayT;
      const put = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };
      const hud = h => { put('l', Math.round(h.health), v => { life.style.transform = `scaleX(${v / 100})`; e.classList.toggle('low', v < 30); }); put('g', Math.round(h.shield * 50), v => guard.style.transform = `scaleX(${v / 50})`); put('w', Math.round(h.energy * 60), v => power.style.transform = `scaleX(${v / 60})`); h.solved.forEach((v, i) => put('s' + i, v, x => marks[i].classList.toggle('on', x))); put('m', h.mode, v => modes.forEach((b, i) => b.setAttribute('aria-pressed', String(i === v)))); put('p', h.prompt, v => { use.hidden = !v; if (v) use.textContent = v; });
        put('b', !!h.boss, v => boss.hidden = !v); if (h.boss) { put('bn', h.boss.name, v => boss.querySelector('strong').textContent = v); put('bf', h.boss.phase, () => { boss.querySelector('span').textContent = h.boss.title; boss.style.setProperty('--c', C.bossAura[h.boss.mode]); boss.style.setProperty('--n', h.boss.count); }); put('bh', Math.round(h.boss.health * 200), v => boss.querySelector('i').style.transform = `scaleX(${v / 200})`); } };
      const scale = this.save.data.settings.simplifiedEffects ? 1 : U.clamp(innerWidth * Math.min(2, devicePixelRatio || 1) / C.VIEW.w, 1, 1.5);
      const game = this.game = new C.Game(cv, m, {input:this.input, audio:this.audio, save:this.save, onHUD:hud, onPause:() => this.pause(), onSay:(text, secs) => { clearTimeout(sayT); say.innerHTML = U.chem(text); say.classList.add('on'); sayT = setTimeout(() => say.classList.remove('on'), secs * 1000); }, onElement:z => this.save.addElement(z), onComplete:r => rush ? rush(r) : this.results(m, r),
        onTerminal:(t, done) => { this.input.active = false; e.classList.add('veiled'); this.terminal.open(t.challenge, this.opts(m, {kicker:`Terminal ${t.index + 1} de 3`, closeLabel:'Voltar à fase', partial:t.partial, onClose:(r, s) => { t.partial = s; e.classList.remove('veiled'); this.input.active = true; done(r); }})); }}, {rush:!!rush, scale});
      q('[data-pause]').onclick = () => this.pause(); modes.forEach((b, i) => b.onclick = () => game.setMode(i)); use.onclick = () => this.input.tap('interact'); this.bindTouch(e, game);
      cv.addEventListener('pointerdown', v => { cv.focus({preventScroll:true}); if (v.pointerType !== 'touch' && v.button === 0) this.input.setVirtual('fire', true); if (v.button === 2) this.input.tap('dash'); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) cv.addEventListener(n, () => this.input.setVirtual('fire', false)); cv.addEventListener('contextmenu', v => v.preventDefault()); cv.addEventListener('wheel', v => { v.preventDefault(); game.setMode((game.mode + (v.deltaY > 0 ? 1 : 2)) % 3); }, {passive:false});
      this.input.clearAll(); this.input.active = true; cv.focus({preventScroll:true}); game.start();
      if (!rush && !this.p.taught) this.teach(m); else if (!rush && m.boss) this.game.say(m.brief, 5);
    }
    // Primeira partida: três linhas de controle, e só.
    teach(m) {
      const k = n => `<kbd>${U.keyName(this.save.data.settings.controls[n])}</kbd>`, touch = matchMedia('(pointer:coarse)').matches; this.game.setPaused(true); this.input.active = false;
      const s = C.sheet({title:'Como jogar', cls:'small', close:'Começar', onClose:() => { this.p.taught = true; this.save.save(); if (this.game) { this.game.setPaused(false); this.input.active = true; this.game.canvas.focus({preventScroll:true}); this.game.say(m.brief, 6); } }});
      s.body.innerHTML = `${touch ? '' : `<ul class="howto"><li>${k('left')}${k('right')}<span>mover</span></li><li>${k('jump')}<span>pular, e de novo no ar</span></li><li>${k('fire')}<span>disparar (ou clique)</span></li><li>${k('dash')}<span>impulso</span></li><li>${k('interact')}<span>usar terminal</span></li></ul>`}<div class="charges"><p style="--c:${U.modeColor.electron}"><b>−</b>Elétrons neutralizam cátions <i>+</i></p><p style="--c:${U.modeColor.proton}"><b>+</b>Prótons neutralizam ânions <i>−</i></p><p style="--c:${U.modeColor.thermal}"><b>Δ</b>Calor funde os cristais</p></div><div class="actions"><button type="button" class="main" data-ok>Começar</button></div>`; s.body.querySelector('[data-ok]').onclick = () => s.close();
    }
    bindTouch(e, game) {
      const pad = e.querySelector('.pad'), [l, r] = pad.children; let id = null; const dir = d => { this.input.setVirtual('left', d < 0); this.input.setVirtual('right', d > 0); l.classList.toggle('on', d < 0); r.classList.toggle('on', d > 0); }, side = v => { const b = pad.getBoundingClientRect(); return v.clientX < b.left + b.width / 2 ? -1 : 1; };
      pad.addEventListener('pointerdown', v => { v.preventDefault(); game.touch = true; id = v.pointerId; pad.setPointerCapture(id); dir(side(v)); }); pad.addEventListener('pointermove', v => { if (v.pointerId === id) dir(side(v)); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, v => { if (v.pointerId === id) { id = null; dir(0); } });
      e.querySelectorAll('.acts [data-t]').forEach(b => { const on = v => { v.preventDefault(); game.touch = true; b.setPointerCapture(v.pointerId); this.input.setVirtual(b.dataset.t, true); b.classList.add('on'); }, off = () => { this.input.setVirtual(b.dataset.t, false); b.classList.remove('on'); }; b.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off); }); e.querySelector('.touch').addEventListener('contextmenu', v => v.preventDefault());
    }
    pause() {
      if (!this.game || this.game.paused) return; const game = this.game, m = game.mission; game.setPaused(true); this.input.active = false; this.audio.sfx('ui');
      const back = () => { if (this.game === game) { game.setPaused(false); this.input.active = true; game.canvas.focus({preventScroll:true}); } }, s = C.sheet({title:'Pausa', cls:'small', close:'Continuar', onClose:back});
      s.body.innerHTML = `<div class="stack"><button type="button" class="main" data-a="go">Continuar</button><button type="button" data-a="note">Caderno</button><button type="button" data-a="set">Ajustes</button><button type="button" data-a="exit">Sair da missão</button></div>`;
      const act = {go:() => s.close(), note:() => this.notebook.open(), set:() => this.settings(), exit:() => { s.close(true); this.sector(m.year, m.id); }}; s.body.querySelectorAll('[data-a]').forEach(b => b.onclick = act[b.dataset.a]);
    }
    // Versão de aula: só os três desafios, sem plataforma.
    playShort(m) {
      this.p.last = m.id; this.save.save(); const t0 = performance.now(), done = []; this.show(`<section class="screen sector-screen"><canvas class="backdrop" aria-hidden="true"></canvas></section>`, 'at-short'); C.still(this.root.querySelector('canvas'), m.year); this.audio.startMusic(m.year);
      const step = i => { if (i === 3) { const acc = done.reduce((a, r) => a + r.accuracy, 0) / 3, sum = k => done.reduce((a, r) => a + r[k], 0); return this.results(m, {shortMode:true, time:(performance.now() - t0) / 1000, cores:done.filter(r => !r.errors && !r.revealed).length, accuracy:acc, hints:sum('hints'), conceptErrors:sum('errors'), attemptsUsed:sum('errors') + 3, deaths:0, elements:[], details:done}); } this.terminal.open(m.challenges[i], this.opts(m, {kicker:`${m.title} · ${i + 1} de 3`, closeLabel:'Sair da missão', onClose:r => { if (r.solved) { done.push(r); step(i + 1); } else this.sector(m.year, m.id); }})); }; step(0);
    }

    // ---------- resultados ----------
    results(m, r) {
      const {next, prev} = this.save.completeMission(m, r), names = r.elements.map(z => C.Data.elements[z - 1]), rushNow = this.save.rushOpen && m.boss && !prev;
      const e = this.show(`<section class="screen result" style="--accent:${this.accent(m.year)}"><canvas class="backdrop" aria-hidden="true"></canvas><article><p class="kicker">${U.escape(m.title)}</p><div class="grade" aria-label="Conceito ${r.rank}">${r.rank}</div><p class="lead">${m.outro ? U.escape(m.outro) : r.conceptErrors ? `Setor estabilizado com ${r.conceptErrors} ajuste${r.conceptErrors > 1 ? 's' : ''} de rota.` : 'Setor estabilizado sem nenhum erro de conceito.'}</p>
        <ul class="tri">${m.challenges.map((c, i) => { const d = r.details[i] || {}; return `<li class="${d.revealed ? 'seen' : d.errors ? 'ok' : 'clean'}"><strong>${U.escape(c.title)}</strong><small>${d.revealed ? 'Resolução consultada' : d.errors ? `${d.errors} erro${d.errors > 1 ? 's' : ''} antes de acertar` : 'De primeira'}</small></li>`; }).join('')}</ul>
        ${names.length ? `<div class="cells">${names.map(x => `<span class="got" title="${x.name}"><small>${x.number}</small>${x.symbol}</span>`).join('')}</div>` : ''}
        <p class="best">Aproveitamento <b>${Math.round(r.accuracy * 100)}%</b>${this.t.timers ? ` · tempo <b>${U.formatTime(r.time)}</b>` : ''} · pesquisa <b>+${r.researchPoints}</b></p>${rushNow ? '<p class="best">A <b>Corrida de chefes</b> foi liberada em Desafios.</p>' : ''}
        <div class="actions">${next ? `<button type="button" class="main" data-go="sector:${next.year}:${next.id}">Próxima missão</button>` : `<button type="button" class="main" data-go="sectors">Escolher setor</button>`}<button type="button" class="quiet" data-again>Repetir</button><button type="button" class="quiet" data-go="sector:${m.year}:${m.id}">Voltar ao setor</button></div></article></section>`, 'at-result');
      C.still(e.querySelector('.backdrop'), m.year); this.audio.startMusic(0); e.querySelector('[data-again]').onclick = () => r.shortMode ? this.playShort(m) : this.play(m); e.querySelector('.main').focus({preventScroll:true});
    }

    // ---------- desafios ----------
    trials() {
      const d = this.p.daily, today = d.lastDate === U.dayKey(), en = this.p.enem, list = this.t.playlist.length, rush = this.save.rushOpen, row = (go, name, text, state = '', off = false) => `<li><button type="button" data-go="${go}" ${off ? 'disabled' : ''}><strong>${name}</strong><span>${text}</span><i>${state}</i></button></li>`;
      const e = this.show(`<section class="screen sector-screen"><canvas class="backdrop" aria-hidden="true"></canvas>${this.bar('title', 'Início')}<div class="page narrow"><h1>Desafios</h1><ul class="rows">${row('daily', 'Experimento do dia', 'Um mini game sorteado, o mesmo para toda a turma.', today ? 'Feito hoje' : d.streak > 1 ? `${d.streak} dias seguidos` : '')}${row('practice', 'Treino livre', 'Os 54 mini games, em qualquer ordem.')}${row('enem', 'Protocolo ENEM', 'Dez questões contextualizadas.', en.attempts ? `Melhor: ${en.best} de 10` : '')}${list ? row('classroom', 'Lista da turma', 'As missões que o professor escolheu.', `${list} ${list > 1 ? 'missões' : 'missão'}`) : ''}${row('bossRush', 'Corrida de chefes', rush ? 'Os três chefes em sequência, contra o relógio.' : 'Vença os três chefes para abrir.', this.p.rush.best ? U.formatTime(this.p.rush.best) : '', !rush)}</ul></div></section>`); C.still(e.querySelector('.backdrop'), this.year || 1); this.audio.startMusic(0);
    }
    pool() { return C.Data.missions.flatMap(m => m.challenges.map((c, i) => ({m, c, i}))); }
    daily() {
      const key = U.dayKey(), all = this.pool(), x = all[Math.floor(U.seeded(+key.replaceAll('-', '') * 7919)() * all.length)];
      this.terminal.open(x.c, this.opts(x.m, {kicker:'Experimento do dia', onClose:r => { if (!r.solved) return; const d = this.p.daily, y = new Date(); y.setDate(y.getDate() - 1); if (d.lastDate !== key) { d.streak = d.lastDate === U.dayKey(y) ? d.streak + 1 : 1; d.completed++; d.lastDate = key; this.save.save(); } this.trials(); C.toast(d.streak > 1 ? `Experimento concluído. ${d.streak} dias seguidos.` : 'Experimento concluído. Volte amanhã.'); }}));
    }
    practice(year) {
      year = +year || this.year || 1; this.year = year; const e = this.show(`<section class="screen" style="--accent:${this.accent(year)}">${this.bar('trials', 'Desafios')}<div class="page"><h1>Treino livre</h1><div class="tabs">${[1, 2, 3].map(y => `<button type="button" data-go="practice:${y}" ${y === year ? 'aria-current="true"' : ''}>${ORD[y]}</button>`).join('')}</div><div class="grid">${C.Data.missions.filter(m => m.year === year).map(m => m.challenges.map((c, i) => { const k = `${m.id}.${i}`, ok = this.p.practice[k]; return `<button type="button" class="chip ${ok ? 'done' : ''}" data-k="${k}"><small>${TYPE[c.type]}</small><strong>${U.escape(c.title)}</strong></button>`; }).join('')).join('')}</div></div></section>`);
      e.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const [id, i] = b.dataset.k.split('.'), m = C.Data.getMission(id); this.terminal.open(m.challenges[+i], this.opts(m, {kicker:'Treino livre', guided:true, onClose:r => { if (r.solved && !r.revealed) { this.p.practice[b.dataset.k] = 1; this.save.save(); b.classList.add('done'); } b.focus({preventScroll:true}); }})); });
    }
    classroom() {
      const list = this.t.playlist.map(id => C.Data.getMission(id)).filter(Boolean); this.show(`<section class="screen">${this.bar('trials', 'Desafios')}<div class="page narrow"><h1>Lista da turma</h1><ul class="rows">${list.map(m => { const d = this.p.completed[m.id]; return `<li><button type="button" data-go="launch:${m.id}"><strong>${U.escape(m.title)}</strong><span>${U.escape(m.topic)}</span><i>${d ? d.bestRank || d.rank : ORD[m.year]}</i></button></li>`; }).join('')}</ul></div></section>`);
    }
    launch(id) { const m = C.Data.getMission(id); this.t.sessionMode === 'short' ? this.playShort(m) : this.play(m); }
    bossRush() {
      if (!this.save.rushOpen) return; const ids = ['a5', 't5', 'c5']; let time = 0, falls = 0;
      const go = i => this.play(C.Data.getMission(ids[i]), r => { time += r.time; falls += r.deaths; if (i < 2) return go(i + 1); const b = this.p.rush, record = !b.best || time < b.best; if (record) b.best = time; this.save.save(); const e = this.show(`<section class="screen result" style="--accent:${this.accent(3)}"><canvas class="backdrop" aria-hidden="true"></canvas><article><p class="kicker">Corrida de chefes</p><div class="grade time">${U.formatTime(time)}</div><p class="lead">${record ? 'Novo recorde deste aparelho.' : `Seu recorde é ${U.formatTime(b.best)}.`} ${falls ? `${falls} queda${falls > 1 ? 's' : ''} no caminho.` : 'Sem nenhuma queda.'}</p><div class="actions"><button type="button" class="main" data-go="bossRush">Tentar de novo</button><button type="button" class="quiet" data-go="trials">Voltar</button></div></article></section>`, 'at-result'); C.still(e.querySelector('.backdrop'), 3); this.audio.startMusic(0); }); go(0);
    }

    // ---------- questões ----------
    diagnostic(year) { year = +year; this.quiz({title:`Diagnóstico, ${ORD[year]}`, back:`sector:${year}`, list:U.shuffle(C.Data.questions.filter(q => q.year === year)).slice(0, 5), done:score => { this.p.diagnostic[year] = {score, date:new Date().toISOString()}; if (score < 4) this.t.guided = true; this.save.save(); return score < 4 ? 'Os indícios vão acompanhar você nos desafios.' : 'Boa base. Pode começar a campanha.'; }}); }
    enem() { this.quiz({title:'Protocolo ENEM', back:'trials', list:U.shuffle(C.Data.questions).slice(0, 10), done:score => { const e = this.p.enem, old = e.best; e.attempts++; e.best = Math.max(e.best, score); this.save.save(); return score > old && e.attempts > 1 ? 'É a sua melhor marca.' : `Melhor marca: ${e.best} de 10.`; }}); }
    quiz({title, back, list, done}) {
      let i = 0; const wrong = []; let score = 0; const render = () => {
        const q = list[i], opts = U.shuffle(q.options.map((t, n) => ({t, ok:n === q.answer}))); const e = this.show(`<section class="screen">${this.bar(back, 'Sair')}<div class="page narrow quiz"><p class="kicker">${title} · ${i + 1} de ${list.length}</p><i class="track"><b style="width:${i / list.length * 100}%"></b></i><p class="context">${U.chem(q.context)}</p><h1>${U.chem(q.prompt)}</h1><div class="answers">${opts.map((o, n) => `<button type="button" data-n="${n}"><b>${'ABCDE'[n]}</b><span>${U.chem(o.t)}</span></button>`).join('')}</div><div class="after" role="status"></div></div></section>`), bs = [...e.querySelectorAll('[data-n]')];
        bs.forEach((b, n) => b.onclick = () => { bs.forEach((x, k) => { x.disabled = true; if (opts[k].ok) x.classList.add('ok'); }); const ok = opts[n].ok; if (ok) score++; else { b.classList.add('bad'); wrong.push(q); } this.audio.sfx(ok ? 'success' : 'error'); const a = e.querySelector('.after'); a.innerHTML = `<p>${U.chem(q.feedback)}</p><button type="button" class="main">${i === list.length - 1 ? 'Ver resultado' : 'Próxima'}</button>`; const nx = a.querySelector('button'); nx.onclick = () => ++i < list.length ? render() : finish(); nx.focus({preventScroll:true}); nx.scrollIntoView({block:'nearest'}); });
      }, finish = () => { const note = done(score), codes = [...new Set(wrong.flatMap(q => q.codes))]; this.show(`<section class="screen">${this.bar(back, 'Voltar')}<div class="page narrow quiz"><p class="kicker">${title}</p><h1>${score} de ${list.length}</h1><p class="context">${note}</p>${codes.length ? `<h2>Para revisar</h2><ul class="skills">${codes.map(k => `<li><b>${k}</b> ${U.escape(C.Data.curriculum.skills[k] || '')}</li>`).join('')}</ul>` : ''}<div class="actions"><button type="button" class="main" data-go="${back}">Continuar</button></div></div></section>`); }; render();
    }

    // ---------- ajustes ----------
    settings() {
      const s = this.save.data.settings, sh = C.sheet({title:'Ajustes'}), pct = v => `${Math.round(v * 100)}%`, range = (k, l, min, max) => `<div class="field"><label for="r-${k}">${l}</label><output>${pct(s[k])}</output><input id="r-${k}" type="range" min="${min}" max="${max}" step=".05" value="${s[k]}" data-r="${k}"></div>`, toggle = (k, l, h) => `<div class="switch-row"><span id="l-${k}">${l}<small>${h}</small></span><button type="button" class="switch" role="switch" aria-labelledby="l-${k}" aria-checked="${!!s[k]}" data-s="${k}"></button></div>`;
      sh.body.innerHTML = `<h3>Som</h3><div class="two">${range('effectsVolume', 'Efeitos', 0, 1)}${range('musicVolume', 'Música', 0, 1)}</div><h3>Imagem</h3>${toggle('reducedMotion', 'Menos animação', 'Acalma a abertura e as transições.')}${toggle('shake', 'Tremor de tela', 'Impactos balançam a câmera.')}${toggle('simplifiedEffects', 'Efeitos leves', 'Para computadores mais simples.')}${toggle('highContrast', 'Alto contraste', 'Fundos escuros e bordas nítidas.')}<div class="two">${range('textScale', 'Tamanho do texto', .9, 1.35)}</div><h3>Teclas</h3><div class="keys">${Object.entries(s.controls).map(([k, v]) => `<div><span>${U.actionLabel[k] || k}</span><button type="button" data-k="${k}">${U.escape(U.keyName(v))}</button></div>`).join('')}</div>`;
      const fill = r => r.style.setProperty('--fill', `${(r.value - r.min) / (r.max - r.min) * 100}%`); sh.body.querySelectorAll('[data-r]').forEach(r => { fill(r); r.oninput = () => { this.save.set(r.dataset.r, +r.value); r.previousElementSibling.textContent = pct(+r.value); fill(r); }; }); sh.body.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const k = b.dataset.s; this.save.set(k, !this.save.data.settings[k]); b.setAttribute('aria-checked', String(this.save.data.settings[k])); if (this.scene && k === 'reducedMotion') this.scene.calm = this.save.data.settings[k]; if (this.game && k === 'simplifiedEffects') { this.game.lite = this.save.data.settings[k]; if (this.game.lite && this.game.scale > 1) this.game.setScale(1); } });
      const keys = [...sh.body.querySelectorAll('[data-k]')]; let undo = null; keys.forEach(b => b.onclick = () => { undo?.(); b.textContent = 'Aperte uma tecla'; const grab = e => { e.preventDefault(); e.stopImmediatePropagation(); undo(); if (e.code !== 'Escape' || b.dataset.k === 'pause') { const c = this.save.data.settings.controls, other = Object.keys(c).find(k => c[k] === e.code && k !== b.dataset.k); if (other) c[other] = c[b.dataset.k]; c[b.dataset.k] = e.code; this.save.save(); } keys.forEach(x => x.textContent = U.keyName(this.save.data.settings.controls[x.dataset.k])); }; undo = () => { window.removeEventListener('keydown', grab, true); undo = null; b.textContent = U.keyName(this.save.data.settings.controls[b.dataset.k]); }; const h = grab; window.addEventListener('keydown', h, true); });
    }
    openNotebook() { this.notebook.open(); }
    openLab() { this.lab.open(); }
    openTeacher() { this.teacher.open(); }
  }
  C.AppUI = App;
})();
