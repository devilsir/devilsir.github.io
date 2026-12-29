(function () {
  'use strict';
  const { escapeHTML: esc, shuffle, solved } = window.LexiconEducationUtils;
  const store = window.LexiconStorage, edu = window.LexiconEducation, audio = window.LexiconAudio, S = window.LexiconScenery, F = window.LexiconFigures, icon = window.LexiconIcons.ui;
  const curriculum = window.LexiconCurriculum, YEARS = [6, 7, 8, 9], TOTAL = YEARS.reduce((n, y) => n + curriculum.getYear(y).missions.length, 0);
  const $ = (s, root = document) => root.querySelector(s), $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const clock = s => { s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m}:${String(s % 60).padStart(2, '0')}`; };
  const SUPPORT = { 1: ['Com apoio', 'Questões iniciais e figuras'], 2: ['Guiado', 'O caminho do meio'], 3: ['Independente', 'Todas as questões, sem filtro'] };
  const ACHIEVEMENTS = {
    'First Light': ['Primeira luz', 'Conclua uma missão'], 'Core Trinity': ['Trindade', 'Reúna os 3 Cores em uma missão'], 'No-Hint Streak': ['De memória', 'Termine uma missão sem erros nem dicas'],
    'Grammar Chain': ['Corrente', 'Chegue a uma sequência de 5'], 'Sector Restored': ['Setor restaurado', 'Conclua todas as missões de um ano']
  };
  const gems = n => `<span class="gems" aria-label="${n} de 3 Cores">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}">${icon('gem')}</i>`).join('')}</span>`;
  const yearTabs = active => `<div class="segmented years" role="group" aria-label="Ano escolar">${YEARS.map(y => `<button type="button" data-year="${y}" aria-pressed="${y === active}">${y}º ano</button>`).join('')}</div>`;

  /* ---------- paisagem viva atrás dos menus ---------- */
  class Scene {
    constructor(canvas) { this.canvas = canvas; this.c = canvas.getContext('2d', { alpha: false }); this.t = 40; this.raf = 0; this.px = 0; this.look = 0; window.addEventListener('pointermove', e => { this.look = e.clientX / innerWidth - .5; }, { passive: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden && this.live) this.play(); }); }
    show(year, { live = false, words = [], x = 910, y = 292, scale = .93, a = 0, hero = false } = {}) {
      const s = clampScale(innerWidth * (devicePixelRatio || 1) / S.W), changed = this.year !== year || this.s !== s || this.words !== words.join();
      if (changed) { this.year = year; this.s = s; this.words = words.join(); this.canvas.width = S.W * s; this.canvas.height = S.H * s; this.set = S.backdrop(year, s); const R = window.LexiconLevels.random(year * 77); const [cv, c] = S.sheet(S.W + 80, S.H, s); const T = this.set.T; [[1010, 'letter'], [640, 'books'], [1190, 'lamp'], [760, 'flowers'], [90, 'bush'], [400, 'column']].forEach(([px, kind]) => { c.save(); c.translate(px, 0); S.PROPS[kind](c, 640, T, R, words.length ? words : ['aegis']); c.restore(); }); S.paintGround(c, { x: -10, y: 640, w: S.W + 100 }, T, words.length ? words : ['lexicon', 'aegis'], R, 0); this.ground = cv; this.cape = F.makeCape(880, 594); }
      this.aegis = S.paintAegis(store.activeProfile()?.completedMissions, 460, s); this.view = { x, y, scale, a }; this.hero = hero; this.live = live && !window.LexiconAccessibility.calm(); cancelAnimationFrame(this.raf); for (let i = 0; i < 40; i++) this.step(1 / 30); this.paint(); if (this.live) this.play();
    }
    play() { cancelAnimationFrame(this.raf); let last = performance.now(); const tick = now => { if (!this.live || document.hidden) return; this.raf = requestAnimationFrame(tick); if (now - last < 31) return; this.step(Math.min(.06, (now - last) / 1000)); last = now; this.paint(); }; this.raf = requestAnimationFrame(tick); }
    stop() { this.live = false; cancelAnimationFrame(this.raf); }
    step(dt) { this.t += dt; this.px += (this.look * 60 - this.px) * Math.min(1, dt * 2); F.moveCape(this.cape, 876, 598, dt, -.24 + Math.sin(this.t * 1.1) * .16); }
    paint() { const c = this.c, cam = 300 + Math.sin(this.t * .06) * 50 + this.px; c.setTransform(this.s, 0, 0, this.s, 0, 0); S.drawBackdrop(c, this.set, cam, this.t, this.aegis, Object.assign({}, this.view, { x: this.view.x + cam * .02 })); c.drawImage(this.ground, 0, 0, S.W + 80, S.H); if (this.hero) F.drawHero(c, { x: 880, y: 641, facing: 1, run: 0, speed: 0, vy: 0, ground: true, charge: 0, aim: { x: .82, y: .5 }, cape: this.cape, avatar: store.activeProfile()?.avatar, t: this.t, shield: 0 }, this.set.T); }
  }
  const clampScale = v => Math.max(1, Math.min(1.5, Math.round(v * 4) / 4));

  class App {
    constructor() { this.root = $('#root'); this.teacher = new window.LexiconTeacherMode({ app: this, launch: c => this.launchTeacher(c) }); this.hudCache = {}; this.busy = false; this.length = 10; }

    async init() {
      this.renderShell(); window.LexiconAccessibility.apply(store.state.settings);
      // As letras gravadas no cenário precisam da fonte pronta antes da primeira pintura.
      if (document.fonts) await Promise.race([Promise.all([document.fonts.load('700 40px Cinzel'), document.fonts.load('600 16px Cinzel'), document.fonts.load('700 20px "Plus Jakarta Sans"')]).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
      this.scene = new Scene($('#scene')); this.year = store.activeProfile()?.year || 6; this.length = store.state.settings.sessionLength || 10; this.bind(); this.setupGame();
      if (!document.hidden) { $('#game-screen').hidden = false; try { await this.game.warmUp(v => { $('#boot-bar').style.transform = `scaleX(${v})`; }); } catch (error) { console.warn('A preparação do vídeo foi interrompida.', error); } }
      this.showHome();
      requestAnimationFrame(() => $('#boot')?.classList.add('done')); setTimeout(() => $('#boot')?.remove(), 700);
      if (!store.activeProfile()) this.openProfile();
    }
    renderShell() {
      this.root.innerHTML = `
        <div id="boot" class="boot"><div><p>Lexicon Aegis</p><i id="boot-bar"></i></div></div>
        <canvas id="scene" class="scene" aria-hidden="true"></canvas>
        <div id="app-screen" class="app">
          <header class="top">
            <button class="brand" data-go="home" aria-label="Lexicon Aegis, página inicial"><img src="./favicon.svg?v=6" alt="" width="34" height="34"><span>Lexicon Aegis</span></button>
            <nav class="nav" aria-label="Principal"><button data-go="campaign">Campanha</button><button data-go="train">Treinar</button><button data-go="progress">Progresso</button><button data-go="teacher">Professor</button></nav>
            <div class="top-end"><button class="icon-button" data-go="settings" aria-label="Ajustes">${icon('gear')}</button><button class="chip" id="profile-chip" data-go="profiles"></button></div>
          </header>
          <main id="view-root" class="view"></main>
        </div>
        <div id="game-screen" class="game" hidden>
          <canvas id="game-canvas" tabindex="0" aria-label="Jogo de plataforma. Setas para andar, Espaço para pular, Shift para o impulso, J para disparar e E para abrir livros."></canvas>
          <div class="stage" id="stage">
            <div class="hud" id="hud"><div class="hud-life"><span class="hearts" id="hud-lives"></span><div class="bar"><i id="hud-health"></i><b id="hud-shield"></b></div></div><strong class="hud-combo" id="hud-combo"></strong><div class="hud-end"><span id="hud-cores"></span><button class="icon-button" id="pause-button" aria-label="Pausar">${icon('pause')}</button></div></div>
            <div class="title-card" id="title-card" hidden></div>
            <div class="arena-card" id="arena-card" aria-live="polite" hidden></div>
            <div class="boss-bar" id="boss-bar" hidden><span id="boss-name" lang="en"></span><div class="bar"><i id="boss-health"></i></div></div>
            <button class="prompt" id="prompt" hidden></button>
            <div class="touch" id="touch" aria-label="Controles de toque"><div class="touch-move" id="touch-move"><button data-touch="left" aria-label="Esquerda">${icon('left')}</button><button data-touch="right" aria-label="Direita">${icon('right')}</button></div><div class="touch-act"><button data-touch="interact" class="small" aria-label="Abrir livro">${icon('use')}</button><button data-touch="dash" class="small" aria-label="Impulso">${icon('dash')}</button><button data-touch="fire" aria-label="Disparar">${icon('fire')}</button><button data-touch="jump" aria-label="Pular">${icon('jump')}</button></div></div>
          </div>
          <div class="rotate-hint">Gire o celular para jogar na horizontal</div>
          <div id="state-layer" class="state-layer"></div>
        </div>
        <div id="challenge-layer" class="layer page-layer" aria-hidden="true"></div>
        <div id="modal-layer" class="layer" aria-hidden="true"></div>
        <div id="toasts" class="toasts" aria-live="polite"></div>`;
    }
    bind() {
      document.addEventListener('click', e => { const go = e.target.closest('[data-go]')?.dataset.go; if (!go) return; audio.ui(); ({ home: () => this.showHome(), campaign: () => this.showCampaign(), train: () => this.showTrain(), progress: () => this.showProgress(), teacher: () => this.showTeacher(), settings: () => this.openSettings(), profiles: () => this.openProfiles(), continue: () => this.continueCampaign() })[go]?.(); });
      document.addEventListener('pointerdown', () => audio.ensure(), { once: true });
      $('#pause-button').addEventListener('click', () => this.game.pause()); $('#prompt').addEventListener('click', () => this.game.interact());
      $('#modal-layer').addEventListener('pointerdown', e => { if (e.target.id === 'modal-layer' && this.modalClose) this.modalClose(); });
      document.addEventListener('keydown', e => {
        const layer = $('#modal-layer'); if (!layer.classList.contains('open')) return;
        if (e.key === 'Escape' && this.modalClose && !this.remapping) { e.preventDefault(); this.modalClose(); }
        if (e.key === 'Tab') { const list = $$('button:not([disabled]),input,select,a[href]', layer).filter(x => x.offsetParent); if (!list.length) return; const first = list[0], last = list[list.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
      });
      const pad = $('#touch-move'); let moving = null;
      const steer = dir => ['left', 'right'].forEach(k => { this.game.setTouch(k, k === dir); $(`[data-touch="${k}"]`, pad).classList.toggle('active', k === dir); });
      const side = e => { const r = pad.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? 'left' : 'right'; };
      pad.addEventListener('pointerdown', e => { e.preventDefault(); moving = e.pointerId; pad.setPointerCapture?.(e.pointerId); steer(side(e)); }); pad.addEventListener('pointermove', e => { if (moving === e.pointerId) steer(side(e)); });
      const stop = e => { if (moving === e.pointerId) { moving = null; steer(null); } }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => pad.addEventListener(t, stop));
      $$('.touch-act [data-touch]').forEach(b => { let id = null; b.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; b.setPointerCapture?.(id); b.classList.add('active'); this.game.setTouch(b.dataset.touch, true); }); const end = e => { if (id !== e.pointerId) return; id = null; b.classList.remove('active'); this.game.setTouch(b.dataset.touch, false); }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, end)); });
      $('#touch').addEventListener('contextmenu', e => e.preventDefault());
      let timer; window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if ($('#game-screen').hidden && this.sceneArgs) this.scene.show(...this.sceneArgs); }, 250); });
    }
    setupGame() {
      this.game = new window.LexiconGame($('#game-canvas'), {
        isBlocked: () => $('#modal-layer').classList.contains('open'), onState: s => this.onState(s), onHUD: d => this.updateHUD(d), onPrompt: p => this.updatePrompt(p), onToast: (t, k) => this.toast(t, k), onIntro: (m, y, boss) => this.showTitle(m, y, boss),
        onArena: (q, touch, state) => this.updateArena(q, touch, state), onBoss: b => { const bar = $('#boss-bar'); bar.hidden = !b; if (b) $('#boss-name').textContent = b.name; }, onVictory: r => this.showVictory(r), onAbort: () => this.leaveGame(), onClearInput: () => $$('#touch .active').forEach(b => b.classList.remove('active'))
      });
    }

    /* ---------- telas ---------- */
    view(name, html, scene = {}) {
      this.current = name; if (this.game?.running) this.game.stopLoop(); audio.stopMusic(); $('#game-screen').hidden = true; $('#app-screen').hidden = false; $('#scene').hidden = false; document.body.dataset.view = name; const p = store.activeProfile(), y = scene.year || this.year, T = S.THEMES[y];
      document.documentElement.style.setProperty('--primary', T.primary); document.documentElement.style.setProperty('--secondary', T.secondary); document.documentElement.style.setProperty('--night', T.sky[0]); document.documentElement.style.setProperty('--dusk', T.sky[1]);
      $('#profile-chip').innerHTML = p ? `<i class="swatch" style="--a:${this.cape(p)[0]};--b:${this.cape(p)[1]}"></i><span>${esc(p.name)}</span>` : 'Criar perfil';
      $$('.nav button').forEach(b => { if (b.dataset.go === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      $('#view-root').innerHTML = html; window.scrollTo(0, 0); this.sceneArgs = [y, scene]; this.scene.show(y, scene);
    }
    cape(p) { return (F.CAPES[p?.avatar] || F.CAPES.nova).tones; }
    needProfile(then) { if (store.activeProfile()) return true; this.openProfile(null, then); return false; }
    nextMission(p = store.activeProfile()) {
      const order = [p?.year || 6, ...YEARS.filter(y => y !== (p?.year || 6))]; for (const y of order) { const info = curriculum.getYear(y), i = info.missions.findIndex(m => !p?.completedMissions.includes(m.id)); if (i >= 0) return { info, index: i, mission: info.missions[i] }; } const info = curriculum.getYear(p?.year || 6); return { info, index: 0, mission: info.missions[0], all: true };
    }
    showHome() {
      const p = store.activeProfile(), next = this.nextMission(p), topic = curriculum.getTopic(next.info.id, next.mission.topic), done = p?.completedMissions.length || 0; this.year = next.info.id;
      this.view('home', `<section class="home">
          <h1><span>Lexicon</span><span>Aegis</span></h1>
          <p class="entry"><b lang="en">aegis</b> <span lang="en">/ˈiː.dʒɪs/</span> <i>noun</i> · escudo, proteção</p>
          <p class="lede">NULL-VERB separou as palavras dos seus sentidos. Cada missão vencida reacende um pedaço do escudo que protege a língua.</p>
          <div class="home-actions"><button class="primary-button big" data-go="continue"><span>${next.all ? 'Jogar de novo' : done ? 'Continuar' : 'Começar'}</span><small><span lang="en">${esc(next.mission.name)}</span> · ${next.info.label}</small></button><button class="quiet-button" data-go="train">Treinar questões</button></div>
          <p class="home-count"><b>${done}</b> de ${TOTAL} missões acesas no Aegis</p>
        </section>`, { live: true, hero: true, a: 1, words: topic.words });
    }
    continueCampaign() { if (!this.needProfile(() => this.continueCampaign())) return; const n = this.nextMission(); this.launch(n.info.id, n.index); }

    showCampaign(year = this.year, pick = null) {
      this.year = Number(year); const info = curriculum.getYear(year), p = store.activeProfile(), done = id => p?.completedMissions.includes(id), n = info.missions.length, first = info.missions.findIndex(m => !done(m.id)), selected = pick ?? (first < 0 ? n - 1 : first), ys = [66, 34, 60, 28, 56, 24], pts = info.missions.map((m, i) => [7 + i * 86 / (n - 1), ys[i]]);
      const line = pts.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = pts[i - 1], mx = (a + x) / 2; return `C${mx} ${b} ${mx} ${y} ${x} ${y}`; }).join('');
      this.view('campaign', `<section class="campaign">
          <header class="campaign-head"><div><h1 lang="en">${esc(info.sector)}</h1><p>${esc(info.subtitle)}</p></div>${yearTabs(info.id)}</header>
          <div class="path"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${line}"/></svg>
            <ol>${info.missions.map((m, i) => `<li style="--x:${pts[i][0]}%;--y:${pts[i][1]}%"><button type="button" class="node ${done(m.id) ? 'done' : ''} ${i === first ? 'next' : ''}" data-node="${i}" aria-pressed="${i === selected}"><i>${done(m.id) ? icon('check') : i === n - 1 ? icon('crown') : i + 1}</i><span lang="en">${esc(m.name)}</span></button></li>`).join('')}</ol></div>
          <article class="mission" id="mission"></article>
        </section>`, { words: info.missions.map(m => m.name.split(' ')[0]), scale: 1.2, x: 640, y: 372, a: .34 });
      const select = i => { const m = info.missions[i], topic = curriculum.getTopic(info.id, m.topic), last = i === n - 1; $$('.node').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); $('#mission').innerHTML = `<div class="mission-text"><h2 lang="en">${esc(m.name)}</h2><p>${esc(m.introPt)}</p><p class="mission-meta"><span>${esc(topic.pt)}</span>${last ? `<span>Chefe: <span lang="en">${esc(info.boss)}</span></span>` : ''}</p></div><div class="mission-score">${gems(p?.languageCores[m.id] || 0)}${p?.bestRanks[m.id] ? `<b class="rank">${p.bestRanks[m.id]}</b>` : ''}</div><div class="mission-go">${last ? '<button class="quiet-button" id="only-boss">Só o chefe</button>' : ''}<button class="primary-button" id="play">${done(m.id) ? 'Jogar de novo' : 'Jogar'}</button></div>`; $('#play').onclick = () => this.launch(info.id, i); if (last) $('#only-boss').onclick = () => this.launch(info.id, i, { bossOnly: true }); };
      $$('.node').forEach(b => { b.onclick = () => { audio.ui(); select(Number(b.dataset.node)); }; b.ondblclick = () => this.launch(info.id, Number(b.dataset.node)); }); $$('[data-year]').forEach(b => { b.onclick = () => { audio.ui(); this.showCampaign(Number(b.dataset.year)); }; }); select(selected);
    }

    weakest(year) { const p = store.activeProfile(); return curriculum.getYear(year).topics.map(t => ({ t, m: store.mastery(p, t.id) })).sort((a, b) => a.m.percent - b.m.percent || a.m.attempts - b.m.attempts); }
    showTrain(year = this.year) {
      this.year = Number(year); const info = curriculum.getYear(year), p = store.activeProfile(), weak = this.weakest(info.id), started = weak.some(w => w.m.attempts);
      this.view('train', `<section class="sheet">
          <header class="sheet-head"><h1>Treinar</h1>${yearTabs(info.id)}</header>
          <div class="train-top"><button class="review" id="review"><b>Revisão recomendada</b><span>${started ? `Começa por onde você mais precisa: ${esc(weak[0].t.pt)}` : 'Um pouco de cada tópico para descobrir seu nível'}</span></button>
            <div class="segmented" role="group" aria-label="Quantidade de questões">${[5, 10, 15].map(n => `<button type="button" data-len="${n}" aria-pressed="${n === this.length}">${n}</button>`).join('')}<em>questões</em></div></div>
          <ul class="topics">${info.topics.map(t => { const m = store.mastery(p, t.id); return `<li><button data-topic="${t.id}"><span class="ring" style="--v:${m.percent}"><b>${m.percent}</b></span><span class="topic-name"><strong lang="en">${esc(t.label)}</strong><small>${esc(t.pt)}</small></span><span class="topic-state">${edu.stateLabel(m.state)}</span></button></li>`; }).join('')}</ul>
        </section>`);
      $$('[data-year]').forEach(b => { b.onclick = () => { audio.ui(); this.showTrain(Number(b.dataset.year)); }; }); $$('[data-len]').forEach(b => { b.onclick = () => { audio.ui(); this.length = Number(b.dataset.len); store.setSettings({ sessionLength: this.length }); $$('[data-len]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }; });
      const base = () => ({ year: info.id, supportLevel: store.activeProfile().supportLevel, sessionLength: this.length, mode: 'practice' });
      $$('[data-topic]').forEach(b => { b.onclick = () => { if (this.needProfile(() => this.showTrain(info.id))) this.practice(Object.assign(base(), { topic: b.dataset.topic })); }; }); $('#review').onclick = () => { if (this.needProfile(() => this.showTrain(info.id))) this.practice(Object.assign(base(), { topic: 'all', review: true })); };
    }
    // Revisão: metade das questões vem do tópico mais fraco, o resto dos dois seguintes.
    reviewQuestions(c) { const list = [], seen = new Set(), weak = this.weakest(c.year), share = [.5, .3, .2]; weak.slice(0, 3).forEach((w, i) => { edu.selectSession({ year: c.year, topic: w.t.id, supportLevel: c.supportLevel }, Math.max(1, Math.round(c.sessionLength * share[i]))).forEach(q => { if (!seen.has(q.id)) { seen.add(q.id); list.push(q); } }); }); return shuffle(list).slice(0, c.sessionLength); }
    async practice(config) {
      if (this.busy) return; const questions = config.review ? this.reviewQuestions(config) : edu.selectSession(config, config.sessionLength || 10); if (!questions.length) { this.toast('Não há questões com essa combinação.'); return; }
      this.busy = true; this.year = config.year; this.view('practice', '', { year: config.year }); const answers = [], started = performance.now(); let exit = false;
      try { for (let i = 0; i < questions.length && !exit; i++) { const q = questions[i], r = await edu.show(q, { supportLevel: config.supportLevel, ptSupport: config.ptSupport, assessment: config.mode === 'assessment', teacher: config.teacher, timeLimit: config.timers ? 45 : 0, progress: { index: i + 1, total: questions.length }, allowExit: true }); exit = !!r.exit; if (r.attempts || r.timeout) { edu.record(q, r.firstTry, r.usedHint); answers.push({ id: q.id, prompt: q.prompt, topic: q.topic, answer: r.answer, correct: r.firstTry, usedHint: r.usedHint, correctAnswer: q.correctAnswer, explanation: q.explanation }); } } } finally { this.busy = false; }
      if (!answers.length) { if (config.teacher) this.showTeacher(); else this.showTrain(config.year); return; }
      const correct = answers.filter(a => a.correct).length, result = { correct, total: answers.length, hints: answers.filter(a => a.usedHint).length, accuracy: Math.round(correct / answers.length * 100), time: (performance.now() - started) / 1000 };
      store.addSession({ profileId: store.activeProfile()?.id, type: config.mode, year: config.year, topic: config.topic, correct, incorrect: answers.length - correct, accuracy: result.accuracy, time: Math.round(result.time) }); this.showResult(config, result, answers);
    }
    showResult(config, r, answers) {
      const misses = answers.filter(a => !a.correct), line = r.accuracy >= 90 ? 'Excelente domínio.' : r.accuracy >= 70 ? 'Muito bem. Falta pouco.' : r.accuracy >= 40 ? 'Bom treino. Reveja os pontos abaixo.' : 'Todo começo é assim. Reveja e tente de novo.';
      if (r.accuracy >= 70) audio.achievement();
      this.view('result', `<section class="sheet result"><span class="ring large" style="--v:${r.accuracy}"><b>${r.accuracy}<small>%</small></b></span><h1>${r.correct} de ${r.total} de primeira</h1><p class="lede">${line}</p><p class="result-meta">${clock(r.time)} de treino${r.hints ? ` · ${r.hints} ${r.hints > 1 ? 'dicas' : 'dica'}` : ''}</p>
          <div class="row"><button class="primary-button" id="again">Treinar de novo</button><button class="quiet-button" data-go="${config.teacher ? 'teacher' : 'train'}">Voltar</button></div>
          ${misses.length ? `<h2>Para rever</h2><ul class="misses">${misses.map(a => `<li>${solved(a)}<p lang="en">${esc(a.explanation)}</p></li>`).join('')}</ul>` : ''}</section>`, { year: config.year }); $('#again').onclick = () => this.practice(config);
    }

    showProgress(year = this.year) {
      if (!this.needProfile(() => this.showProgress())) return; this.year = Number(year); const p = store.activeProfile(), info = curriculum.getYear(year), cores = Object.values(p.languageCores).reduce((a, b) => a + b, 0), sessions = store.state.sessions.filter(s => s.profileId === p.id).slice(0, 6);
      this.view('progress', `<section class="sheet progress">
          <header class="sheet-head"><h1>${esc(p.name)}</h1>${yearTabs(info.id)}</header>
          <div class="progress-top"><canvas id="aegis" width="520" height="520" aria-label="Aegis com ${p.completedMissions.length} de ${TOTAL} missões acesas" role="img"></canvas><dl><div><dt>Missões</dt><dd>${p.completedMissions.length}<small>/${TOTAL}</small></dd></div><div><dt>Cores</dt><dd>${cores}<small>/${TOTAL * 3}</small></dd></div><div><dt>Tempo de jogo</dt><dd>${clock(p.playTime)}</dd></div></dl></div>
          <h2>Domínio por tópico</h2><ul class="mastery">${info.topics.map(t => { const m = store.mastery(p, t.id); return `<li><span><strong lang="en">${esc(t.label)}</strong><small>${m.attempts ? `${m.correct} de ${m.attempts} de primeira` : 'Ainda não praticado'}</small></span><i style="--v:${m.percent}%"></i><b>${m.percent}%</b></li>`; }).join('')}</ul>
          <h2>Conquistas</h2><ul class="badges">${Object.entries(ACHIEVEMENTS).map(([id, [name, how]]) => `<li class="${p.achievements.includes(id) ? 'on' : ''}">${icon('gem')}<span><strong>${name}</strong><small>${how}</small></span></li>`).join('')}</ul>
          ${sessions.length ? `<h2>Últimas atividades</h2><ul class="sessions">${sessions.map(s => `<li><span ${s.missionName ? 'lang="en"' : ''}>${esc(s.missionName || (s.topic === 'all' ? 'Revisão' : curriculum.findTopic(s.topic)?.pt || 'Treino'))}</span><small>${new Date(s.date).toLocaleDateString('pt-BR')}</small><b>${s.accuracy ?? 0}%</b></li>`).join('')}</ul>` : ''}</section>`);
      $$('[data-year]').forEach(b => { b.onclick = () => { audio.ui(); this.showProgress(Number(b.dataset.year)); }; }); const c = $('#aegis').getContext('2d'); S.shine(c, S.THEMES[info.id].light, 260, 260, 260, .35); S.drawAegis(c, S.paintAegis(p.completedMissions, 500), 260, 260, 1, 20, 1);
    }
    showTeacher() { this.year = Number(store.state.teacher.year) || 6; this.view('teacher', '<div id="teacher-root"></div>'); this.teacher.render($('#teacher-root')); }
    launchTeacher(config) {
      if (!this.needProfile(() => this.launchTeacher(config))) return; if (config.mode !== 'random') { this.practice(Object.assign({ teacher: true }, config)); return; }
      const info = curriculum.getYear(config.year), pool = info.missions.filter(m => config.topic === 'all' || m.topic === config.topic), m = pool[Math.floor(Math.random() * pool.length)] || info.missions[0];
      this.launch(config.year, info.missions.indexOf(m), { supportLevel: config.supportLevel, ptSupport: config.ptSupport, combat: config.combat, bosses: config.bosses, teacher: true, timeLimit: config.timers ? 45 : 0 });
    }

    /* ---------- jogo ---------- */
    launch(year, missionIndex, extra = {}) {
      if (!this.needProfile(() => this.launch(year, missionIndex, extra))) return; const p = store.activeProfile(); this.scene.stop(); this.year = year; document.body.dataset.view = 'game'; $('#app-screen').hidden = true; $('#scene').hidden = true; $('#game-screen').hidden = false; $('#state-layer').innerHTML = ''; $('#boss-bar').hidden = true; $('#arena-card').hidden = true; this.hudCache = {}; $('#toasts').innerHTML = '';
      const T = S.THEMES[year]; document.documentElement.style.setProperty('--primary', T.primary); document.documentElement.style.setProperty('--secondary', T.secondary); document.documentElement.style.setProperty('--night', T.sky[0]); document.documentElement.style.setProperty('--dusk', T.sky[1]);
      this.game.start(Object.assign({ year, missionIndex, supportLevel: p.supportLevel, ptSupport: store.state.settings.ptSupport, combat: true, bosses: true }, extra)); $('#game-canvas').focus({ preventScroll: true });
    }
    leaveGame() { this.game.stopLoop(); $('#state-layer').innerHTML = ''; if (this.game.config.teacher) this.showTeacher(); else this.showCampaign(this.game.config.year, this.game.config.missionIndex); }
    showTitle(m, y, boss) { const card = $('#title-card'), keys = store.state.settings.keymap, touch = this.game.touchUsed; card.innerHTML = `<h2 lang="en">${esc(m.name)}</h2><p lang="en">${esc(m.intro)}</p>${store.state.settings.ptSupport ? `<p class="pt">${esc(m.introPt)}</p>` : ''}${touch ? '' : `<p class="keys"><kbd>${this.key(keys.left)}</kbd><kbd>${this.key(keys.right)}</kbd> andar <kbd>${this.key(keys.jump)}</kbd> pular <kbd>${this.key(keys.dash)}</kbd> impulso <kbd>${this.key(keys.fire)}</kbd> disparar <kbd>${this.key(keys.interact)}</kbd> abrir livro</p>`}`; card.hidden = false; }
    onState(state) {
      if (state === 'intro') { $('#state-layer').innerHTML = ''; return; } $('#title-card').hidden = true; if (state === 'playing') { $('#state-layer').innerHTML = ''; $('#game-canvas').focus({ preventScroll: true }); }
      if (state === 'paused' || state === 'gameover') $('#toasts').innerHTML = ''; if (state === 'paused') this.showPause(); if (state === 'gameover') this.showGameOver();
    }
    updateHUD(d) {
      const h = this.hudCache, set = (k, v, fn) => { if (h[k] !== v) { h[k] = v; fn(v); } };
      set('health', d.health, v => { $('#hud-health').style.transform = `scaleX(${v / 100})`; $('#hud-health').classList.toggle('low', v <= 30); }); set('shield', d.shield, v => { $('#hud-shield').style.transform = `scaleX(${Math.min(1, v / 50)})`; }); set('lives', d.lives, v => { $('#hud-lives').innerHTML = [1, 2, 3].map(i => `<i class="${i <= v ? 'on' : ''}">${icon('heart')}</i>`).join(''); $('#hud-lives').setAttribute('aria-label', `${v} vidas`); });
      set('cores', d.cores, v => { $('#hud-cores').innerHTML = gems(v); }); set('combo', d.combo > 1 ? d.combo : 0, v => { const el = $('#hud-combo'); el.textContent = v ? `×${v}` : ''; if (v) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } }); set('boss', d.boss, v => { if (v !== null) $('#boss-health').style.transform = `scaleX(${v / 100})`; }); set('open', d.open, v => $('#boss-bar').classList.toggle('open', v));
    }
    updatePrompt(p) { const id = p ? p.kind + p.touch : ''; if (this.promptId === id) return; this.promptId = id; const el = $('#prompt'); el.hidden = !p; if (p) { const text = { knowledge: 'Abrir o livro', bridge: 'Refazer a frase da ponte', target: 'Chamar os selos' }[p.kind]; el.innerHTML = p.touch ? `${icon('use')} ${text}` : `<kbd>${this.key(store.state.settings.keymap.interact)}</kbd> ${text}`; } $('[data-touch="interact"]').classList.toggle('ready', !!p); }
    updateArena(q, touch, state) { const el = $('#arena-card'); el.hidden = !q; if (!q) return; if (!state) $('#toasts').innerHTML = ''; const fill = state === 'success' ? esc(q.prompt).replace('___', `<b class="slot filled">${esc(q.correctAnswer)}</b>`) : esc(q.prompt).replace('___', '<b class="slot"></b>'); el.className = `arena-card ${state || ''}`; el.innerHTML = `<p lang="en">${fill}</p><small>${state === 'success' ? esc(q.explanation) : state === 'error' ? 'Esse não. Leia de novo e tente outro selo.' : touch ? 'Toque no selo com a resposta certa' : 'Acerte o selo certo: mire com o mouse ou use as teclas 1, 2 e 3'}</small>`; }
    showPause() {
      const g = this.game, up = window.LexiconGame.UPGRADES.filter(u => g.upgrades[u.key]); $('#state-layer').innerHTML = `<section class="card" role="dialog" aria-modal="true" aria-label="Jogo pausado"><h2>Pausa</h2><p lang="en" class="card-sub">${esc(g.mission.name)}</p>${up.length ? `<ul class="boons">${up.map(u => `<li><b>${u.title}</b>${g.upgrades[u.key] > 1 ? ` ×${g.upgrades[u.key]}` : ''}</li>`).join('')}</ul>` : ''}<button class="primary-button" id="resume">Continuar</button><button class="quiet-button" id="pause-settings">Ajustes e controles</button><button class="quiet-button" id="quit">Sair da missão</button></section>`;
      $('#resume').onclick = () => g.resume(); $('#pause-settings').onclick = () => this.openSettings('controls'); $('#quit').onclick = async () => { if (await this.confirm('Sair da missão?', 'O avanço desta missão será perdido. As respostas já contam no seu progresso.', 'Sair')) g.abort(); else $('#quit')?.focus(); }; $('#resume').focus();
    }
    showGameOver() { const g = this.game; $('#state-layer').innerHTML = `<section class="card" role="dialog" aria-modal="true" aria-label="Fim de jogo"><h2>A luz se apagou</h2><p class="card-sub">Respire e tente outra vez. As fases são sempre iguais: você já conhece o caminho.</p>${gems(g.cores)}<button class="primary-button" id="retry">Tentar de novo</button><button class="quiet-button" id="quit">Voltar ao mapa</button></section>`; $('#retry').onclick = () => g.restart(); $('#quit').onclick = () => g.abort(); $('#retry').focus(); }
    showVictory(r) {
      $('#toasts').innerHTML = '';
      const info = curriculum.getYear(r.year), next = this.game.config.missionIndex + 1, more = next < info.missions.length && !this.game.config.teacher, text = { S: 'Impecável', A: 'Excelente', B: 'Muito bem', C: 'Missão cumprida' }[r.rank];
      $('#state-layer').innerHTML = `<section class="card victory" role="dialog" aria-modal="true" aria-label="Missão concluída"><div class="medal"><b>${r.rank}</b></div><h2>${text}</h2><p class="card-sub" lang="en">${esc(r.bossOnly ? this.game.boss.name : r.missionName)}</p>${r.bossOnly ? '' : gems(r.cores)}<dl><div><dt>De primeira</dt><dd>${r.accuracy}%</dd></div><div><dt>Tempo</dt><dd>${clock(r.time)}</dd></div><div><dt>Pontos</dt><dd>${r.score.toLocaleString('pt-BR')}</dd></div></dl>${r.achievements.length ? `<p class="earned">${icon('gem')} ${r.achievements.map(a => ACHIEVEMENTS[a]?.[0] || a).join(' · ')}</p>` : ''}<button class="primary-button" id="go">${more ? `Próxima: <span lang="en">${esc(info.missions[next].name)}</span>` : 'Voltar ao mapa'}</button><div class="row"><button class="quiet-button" id="replay">Jogar de novo</button>${more ? '<button class="quiet-button" id="map">Mapa</button>' : ''}</div></section>`;
      $('#go').onclick = () => more ? this.launch(r.year, next) : this.leaveGame(); $('#replay').onclick = () => this.game.restart(); if (more) $('#map').onclick = () => this.leaveGame(); $('#go').focus();
    }

    /* ---------- janelas ---------- */
    modal(html, { closable = true, onClose = null, label = '' } = {}) {
      const layer = $('#modal-layer'), back = document.activeElement; layer.innerHTML = `<section class="card dialog" role="dialog" aria-modal="true" aria-label="${esc(label)}">${closable ? '<button class="icon-button close" data-close aria-label="Fechar">×</button>' : ''}${html}</section>`; layer.classList.add('open'); layer.setAttribute('aria-hidden', 'false');
      const close = silent => { cancelAnimationFrame(this.previewRaf); layer.classList.remove('open'); layer.setAttribute('aria-hidden', 'true'); layer.innerHTML = ''; this.modalClose = null; if (back?.isConnected) back.focus({ preventScroll: true }); if (silent !== true) onClose?.(); }; this.modalClose = closable ? () => close() : null; $('[data-close]', layer)?.addEventListener('click', () => close()); setTimeout(() => $('[autofocus],input,.primary-button,button:not([data-close])', layer)?.focus({ preventScroll: true }), 40); return close;
    }
    confirm(title, text, ok) { return new Promise(resolve => { const close = this.modal(`<h2>${esc(title)}</h2><p class="card-sub">${esc(text)}</p><button class="primary-button" id="yes">${esc(ok)}</button><button class="quiet-button" id="no">Cancelar</button>`, { label: title, onClose: () => resolve(false) }); $('#yes').onclick = () => { close(true); resolve(true); }; $('#no').onclick = () => { close(true); resolve(false); }; }); }
    openProfile(profile = null, then = null) {
      const first = !store.state.profiles.length, v = profile || { name: '', year: 6, supportLevel: 2, avatar: 'nova' }; let avatar = F.CAPES[v.avatar] ? v.avatar : 'nova';
      const close = this.modal(`<form id="profile-form" class="profile-form"><canvas id="preview" width="220" height="260" aria-hidden="true"></canvas><div class="fields"><h2>${profile ? 'Editar perfil' : first ? 'Quem vai jogar?' : 'Novo perfil'}</h2><label>Nome ou apelido<input name="name" maxlength="24" required autocomplete="off" value="${esc(v.name)}"></label>
          <fieldset><legend>Ano escolar</legend><div class="segmented">${YEARS.map(y => `<label><input type="radio" name="year" value="${y}" ${y === v.year ? 'checked' : ''}><span>${y}º</span></label>`).join('')}</div></fieldset>
          <fieldset><legend>Nível das questões</legend><div class="choices">${[1, 2, 3].map(n => `<label><input type="radio" name="supportLevel" value="${n}" ${n === v.supportLevel ? 'checked' : ''}><span><b>${SUPPORT[n][0]}</b><small>${SUPPORT[n][1]}</small></span></label>`).join('')}</div></fieldset>
          <fieldset><legend>Capa do guardião</legend><div class="swatches">${Object.entries(F.CAPES).map(([id, c]) => `<label title="${c.name}"><input type="radio" name="avatar" value="${id}" aria-label="${c.name}" ${id === avatar ? 'checked' : ''}><i class="swatch" style="--a:${c.tones[0]};--b:${c.tones[1]}"></i></label>`).join('')}</div></fieldset>
          <button class="primary-button" type="submit">${profile ? 'Salvar' : 'Entrar'}</button><p class="note">Tudo fica salvo só neste aparelho.</p></div></form>`, { closable: !first || !!then, label: 'Perfil' });
      const cv = $('#preview'), c = cv.getContext('2d'), cape = F.makeCape(50, 60), T = S.THEMES[6]; let last = performance.now(), t = 0;
      const draw = now => { if (!cv.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; F.moveCape(cape, 50, 65, dt, -.26 + Math.sin(t * 1.2) * .15); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 220, 260); c.scale(2.15, 2.15); S.shine(c, T.light, 54, 70, 58, .4); F.drawHero(c, { x: 54, y: 108, facing: 1, run: 0, speed: 0, vy: 0, ground: true, charge: 0, aim: { x: .85, y: .4 }, cape, avatar, t, shield: 0 }, T); this.previewRaf = requestAnimationFrame(draw); }; this.previewRaf = requestAnimationFrame(draw);
      const form = $('#profile-form'); form.addEventListener('change', () => { avatar = form.avatar.value; }); form.onsubmit = e => { e.preventDefault(); const d = { name: form.name.value.trim(), year: Number(form.year.value), supportLevel: Number(form.supportLevel.value), avatar: form.avatar.value }; if (!d.name) { form.name.value = ''; form.name.reportValidity(); return; } if (profile) store.updateProfile(profile.id, d); else store.createProfile(d); this.year = d.year; close(true); audio.correct(); if (then) then(); else this.showHome(); };
    }
    openProfiles() {
      const list = store.state.profiles, active = store.activeProfile(); if (!list.length) { this.openProfile(); return; }
      const close = this.modal(`<h2>Perfis</h2><ul class="profiles">${list.map(p => `<li class="${p.id === active?.id ? 'on' : ''}"><button data-use="${p.id}"><i class="swatch" style="--a:${this.cape(p)[0]};--b:${this.cape(p)[1]}"></i><span><strong>${esc(p.name)}</strong><small>${p.year}º ano · ${SUPPORT[p.supportLevel][0].toLowerCase()} · ${p.completedMissions.length} ${p.completedMissions.length === 1 ? 'missão' : 'missões'}</small></span></button><button class="quiet-button" data-edit="${p.id}">Editar</button><button class="quiet-button danger" data-remove="${p.id}" aria-label="Excluir ${esc(p.name)}">Excluir</button></li>`).join('')}</ul><button class="quiet-button" id="new-profile">Novo perfil</button>`, { label: 'Perfis' });
      $$('[data-use]').forEach(b => { b.onclick = () => { store.setActiveProfile(b.dataset.use); this.year = store.activeProfile().year; close(true); this.showHome(); }; }); $$('[data-edit]').forEach(b => { b.onclick = () => { const p = list.find(x => x.id === b.dataset.edit); close(true); this.openProfile(p); }; }); $('#new-profile').onclick = () => { close(true); this.openProfile(); };
      $$('[data-remove]').forEach(b => { b.onclick = async () => { const p = list.find(x => x.id === b.dataset.remove); close(true); if (await this.confirm(`Excluir ${p.name}?`, 'O progresso deste perfil será apagado deste aparelho. Não dá para desfazer.', 'Excluir')) { store.deleteProfile(p.id); this.year = store.activeProfile()?.year || 6; this.showHome(); if (!store.activeProfile()) this.openProfile(); } else this.openProfiles(); }; });
    }
    openSettings(tab = 'sound') { this.modal(`<h2>Ajustes</h2><div class="segmented" role="group">${[['sound', 'Som'], ['comfort', 'Conforto'], ['controls', 'Controles']].map(([id, n]) => `<button type="button" data-tab="${id}">${n}</button>`).join('')}</div><div id="settings-body" class="settings"></div>`, { label: 'Ajustes', onClose: () => { if (this.game.mode === 'paused') $('#resume')?.focus(); } }); $$('[data-tab]').forEach(b => { b.onclick = () => this.settingsTab(b.dataset.tab); }); this.settingsTab(tab); }
    settingsTab(tab) {
      const s = store.state.settings, body = $('#settings-body'); $$('[data-tab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === tab)));
      const range = (k, n, min, max, step, show) => `<label class="slider"><span>${n}</span><input type="range" name="${k}" min="${min}" max="${max}" step="${step}" value="${s[k]}"><output>${show(s[k])}</output></label>`, percent = v => Math.round(v * 100) + '%', speed = v => Number(v).toLocaleString('pt-BR') + '×', toggle = (k, n) => `<label class="toggle"><span>${n}</span><input type="checkbox" name="${k}" ${s[k] ? 'checked' : ''}><i></i></label>`;
      if (tab === 'sound') body.innerHTML = [['music', 'Música'], ['sfx', 'Efeitos'], ['voice', 'Voz em inglês'], ['ui', 'Botões']].map(([k, n]) => range(k, n, 0, 1, .05, percent)).join('');
      else if (tab === 'comfort') body.innerHTML = toggle('ptSupport', 'Instruções em português') + toggle('listenText', 'Mostrar o texto das questões de ouvir') + toggle('largeText', 'Texto maior') + toggle('dyslexia', 'Leitura para dislexia') + toggle('highContrast', 'Alto contraste') + toggle('reducedMotion', 'Menos movimento') + toggle('screenShake', 'Tremor de tela') + range('gameSpeed', 'Velocidade do jogo', .65, 1.25, .05, speed);
      else { const names = { left: 'Esquerda', right: 'Direita', jump: 'Pular (duas vezes no ar)', dash: 'Impulso', fire: 'Disparar (segure para carregar)', interact: 'Abrir livro', pause: 'Pausar' }; body.innerHTML = `<div class="keymap">${Object.entries(names).map(([k, n]) => `<div><span>${n}</span><button type="button" data-key="${k}"><kbd>${this.key(s.keymap[k])}</kbd></button></div>`).join('')}</div><p class="note">A, D, W e as setas também funcionam. Com o mouse, clique para disparar onde aponta.</p>${toggle('touchControls', 'Botões de toque')}${toggle('leftHanded', 'Botões para canhotos')}${range('controlOpacity', 'Opacidade dos botões', .3, 1, .05, percent)}`; }
      $$('input[type=range]', body).forEach(i => { i.oninput = () => { store.setSettings({ [i.name]: Number(i.value) }); i.nextElementSibling.textContent = (i.name === 'gameSpeed' ? speed : percent)(i.value); window.LexiconAccessibility.apply(store.state.settings); }; i.onchange = () => { if (i.name === 'voice') audio.speak('The words are safe.'); else if (i.name === 'sfx') audio.correct(); else if (i.name === 'ui') audio.ui(); }; }); $$('input[type=checkbox]', body).forEach(i => { i.onchange = () => { store.setSettings({ [i.name]: i.checked }); window.LexiconAccessibility.apply(store.state.settings); if (i.name === 'reducedMotion' && this.sceneArgs && $('#game-screen').hidden) this.scene.show(...this.sceneArgs); }; });
      $$('[data-key]', body).forEach(b => { b.onclick = () => { if (this.remapping) return; this.remapping = true; b.innerHTML = '<kbd>…</kbd>'; const on = e => { e.preventDefault(); e.stopPropagation(); window.removeEventListener('keydown', on, true); setTimeout(() => { this.remapping = false; }); const map = store.state.settings.keymap, other = Object.keys(map).find(k => k !== b.dataset.key && map[k] === e.code), change = { [b.dataset.key]: e.code }; if (other) change[other] = map[b.dataset.key]; store.setSettings({ keymap: change }); this.settingsTab('controls'); $(`[data-key="${b.dataset.key}"]`)?.focus(); }; window.addEventListener('keydown', on, true); }; });
    }
    key(code) { return esc({ ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Espaço', ShiftLeft: 'Shift', ShiftRight: 'Shift dir.', Escape: 'Esc', ControlLeft: 'Ctrl', Enter: 'Enter' }[code] || String(code).replace(/^(Key|Digit)/, '')); }
    toast(text, kind = '') { const box = $('#toasts'), el = document.createElement('p'); el.className = kind; el.textContent = text; while (box.children.length) box.firstChild.remove(); box.appendChild(el); requestAnimationFrame(() => el.classList.add('show')); setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 3000); }
  }
  const app = window.LexiconApp = new App(); app.init();
})();
