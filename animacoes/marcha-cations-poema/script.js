(() => {
  'use strict';

  const sections = ['Ato I, cloretos', 'Ato II, sulfetos', 'Ato III, metais', 'Ato IV, chamas', 'Mapa da marcha'];
  const questions = [
    {
      question: 'O que acontece com o AgCl ao receber NH₃?',
      answers: ['Permanece sem alteração', 'Dissolve, formando o complexo de prata', 'Libera uma chama lilás', 'Fica amarelo'],
      correct: 1,
      explanation: 'O AgCl dissolve em amônia, formando o complexo [Ag(NH₃)₂]⁺.'
    },
    {
      question: 'Qual observação identifica o sulfeto de cádmio?',
      answers: ['Precipitado amarelo', 'Precipitado verde-maçã', 'Escurecimento instantâneo', 'Ausência de precipitado'],
      correct: 0,
      explanation: 'O CdS é amarelo e, ao contrário dos sulfetos de Sn e As, não se dissolve em sulfeto de amônio.'
    },
    {
      question: 'Qual cor o poema associa ao precipitado de cromo?',
      answers: ['Rosa', 'Branco', 'Verde-maçã', 'Preto'],
      correct: 2,
      explanation: 'O cromo é verde-maçã; Mn é róseo, Al e Zn são brancos, e Fe, Ni e Co são negros.'
    },
    {
      question: 'Qual é a cor característica da chama do potássio?',
      answers: ['Amarela', 'Lilás', 'Verde', 'Alaranjada'],
      correct: 1,
      explanation: 'O potássio dá chama lilás; a do sódio é amarela.'
    }
  ];

  const $ = s => document.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const storageKey = 'marcha-cations-progress-v2'; // também lido pelo fluxograma
  const frames = $$('.scene-frame'), navSteps = $$('.nav-step'), modeButtons = $$('.mode-button');
  const body = document.body;
  const state = {
    activeIndex: 0, mode: 'guided', speed: 1, sound: false, narr: false, narrPref: true, voz: 'antonio', playing: false, intro: true, completed: new Set(),
    scenes: frames.map(() => ({ ready: false, current: 0, total: 14 }))
  };
  let pendingPlay = null, actTimer = 0, idleTimer = 0;

  /* ---------- Progresso ---------- */
  let savedIndex = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (Number.isInteger(saved.activeIndex)) savedIndex = Math.max(0, Math.min(4, saved.activeIndex));
    if (Array.isArray(saved.completed)) state.completed = new Set(saved.completed.filter(i => Number.isInteger(i) && i >= 0 && i < 5));
    if (saved.narr === false) state.narrPref = false;
    if (window.FALAS?.[saved.voz]) state.voz = saved.voz;
    if ([0.75, 1, 1.25, 1.5].includes(Number(saved.speed))) state.speed = Number(saved.speed);
  } catch (error) { console.warn('Não foi possível ler o progresso salvo.', error); }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ activeIndex: state.activeIndex, completed: [...state.completed], mode: state.mode, speed: state.speed, narr: state.narrPref, voz: state.voz }));
    } catch (error) { console.warn('Não foi possível salvar o progresso.', error); }
  }

  /* ---------- Som: trilha e efeitos sintetizados ---------- */
  const acordes = [[50, 57, 62, 66, 69], [45, 52, 57, 60, 64], [53, 60, 65, 69, 72], [47, 54, 59, 62, 66], [50, 57, 62, 66, 69]];
  const som = { ctx: null, out: null, rev: null, pad: [] };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  function ensureAudio() {
    if (!som.ctx) {
      const c = new (window.AudioContext || window.webkitAudioContext)(), out = c.createGain(), rev = c.createConvolver(), wet = c.createGain();
      out.gain.value = 0; out.connect(c.destination);
      const len = Math.floor(c.sampleRate * 3.6), buf = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6; }
      rev.buffer = buf; wet.gain.value = .5; rev.connect(wet).connect(out);
      // a voz tem saída própria: funciona com a trilha desligada, e ganha corpo e um pouco de sala
      const voz = c.createGain(), corpo = c.createBiquadFilter(), sala = c.createConvolver(), eco = c.createGain();
      corpo.type = 'lowshelf'; corpo.frequency.value = 190; corpo.gain.value = 3.5;
      sala.buffer = buf; eco.gain.value = .2; voz.gain.value = 1.15;
      voz.connect(corpo); corpo.connect(c.destination); corpo.connect(sala); sala.connect(eco).connect(c.destination);
      Object.assign(som, { ctx: c, out, rev, voz }); // só vale quando tudo estiver pronto
    }
    som.ctx.resume();
  }
  // A trilha abaixa enquanto a voz fala.
  const mixMusic = () => { if (som.ctx) som.out.gain.setTargetAtTime(!state.sound ? 0 : fala.on ? .34 : .8, som.ctx.currentTime, .35); };
  function startAudio() { ensureAudio(); mixMusic(); playPad(); }
  function stopPad() {
    if (!som.ctx) return;
    const t = som.ctx.currentTime;
    som.pad.forEach(({ o, g }) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .9); o.stop(t + 6); });
    som.pad = [];
  }
  function playPad() {
    if (!state.sound || !som.ctx) return;
    stopPad();
    const c = som.ctx, t = c.currentTime, f = c.createBiquadFilter(), lfo = c.createOscillator(), amt = c.createGain();
    f.type = 'lowpass'; f.frequency.value = 620; lfo.frequency.value = .07; amt.gain.value = 260;
    lfo.connect(amt).connect(f.frequency); lfo.start(); f.connect(som.out); f.connect(som.rev);
    som.pad.push({ o: lfo, g: amt });
    acordes[state.activeIndex].forEach((m, i) => [-5, 5].forEach(cents => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = i ? 'triangle' : 'sawtooth'; o.frequency.value = hz(m - (i ? 0 : 12)); o.detune.value = cents;
      g.gain.value = 0; g.gain.setTargetAtTime(i ? .022 : .016, t + i * .5, 2.4);
      o.connect(g).connect(f); o.start(); som.pad.push({ o, g });
    }));
  }
  function bell(m, delay = 0, vol = .07, dur = 2.4) {
    const c = som.ctx, t = c.currentTime + delay;
    [[1, 1], [2.01, .35], [3.9, .12]].forEach(([k, a]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = hz(m) * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * a, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur / k);
      o.connect(g); g.connect(som.out); g.connect(som.rev); o.start(t); o.stop(t + dur);
    });
  }
  function playSound(kind, n = 0) {
    if (!state.sound || !som.ctx) return;
    const ch = acordes[state.activeIndex], c = som.ctx, t = c.currentTime;
    if (kind === 'verse') bell(ch[[2, 4, 3, 1][n % 4]] + 12, 0, .045);
    else if (kind === 'reaction') ch.slice(1).forEach((m, i) => bell(m + 12, i * .07, .05, 3.2));
    else if (kind === 'dissolve') ch.slice(1).reverse().forEach((m, i) => bell(m + 24, i * .1, .035, 2.6));
    else if (kind === 'success') ch.forEach((m, i) => bell(m + 12, i * .12, .06, 3));
    else if (kind === 'error') bell(ch[0], 0, .08, 1.2);
    else if (kind === 'glass') bell(96, 0, .03, .9);
    else if (kind === 'drop' || kind === 'bubble') {
      const o = c.createOscillator(), g = c.createGain(), f0 = (kind === 'drop' ? 900 : 260) + (n % 5) * 70;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 1.9, t + .09);
      g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.0001, t + .16);
      o.connect(g); g.connect(som.out); g.connect(som.rev); o.start(t); o.stop(t + .2);
    } else if (kind === 'flame') {
      const len = c.sampleRate * 1.8, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = buf; f.type = 'bandpass'; f.Q.value = .6; f.frequency.setValueAtTime(140, t); f.frequency.exponentialRampToValueAtTime(950, t + .3); f.frequency.exponentialRampToValueAtTime(180, t + 1.7);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .2); g.gain.exponentialRampToValueAtTime(.0001, t + 1.75);
      s.connect(f).connect(g); g.connect(som.out); g.connect(som.rev); s.start();
      bell(ch[3] + 12, .12, .06, 3.5); bell(ch[4] + 12, .24, .05, 3.5);
    }
  }
  function setSound(on) {
    state.sound = on;
    const b = $('#soundToggle');
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? 'Desativar trilha sonora' : 'Ativar trilha sonora');
    if (on) { try { startAudio(); } catch (error) { console.warn('Trilha sonora indisponível.', error); } }
    else { mixMusic(); stopPad(); }
  }

  /* ---------- Narração ---------- */
  const fala = { on: false, vez: 0, src: null, cache: new Map() };
  const vozAtiva = () => state.narr && !state.intro ? state.voz : '';
  const duracao = chave => window.FALAS?.[vozAtiva()]?.[chave]?.[0] || 0;
  const espera = s => new Promise(r => setTimeout(r, s * 1000));
  function carregarFala(chave, voz = state.voz) {
    const url = `narracao/${voz}/${chave}.mp3?v=${window.FALAS_V || 1}`; // a versão força baixar a narração nova
    if (!fala.cache.has(url)) {
      const p = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => som.ctx.decodeAudioData(b));
      p.catch(() => fala.cache.delete(url));
      fala.cache.set(url, p);
    }
    return fala.cache.get(url);
  }
  function calar() {
    fala.vez++; fala.on = false;
    if (fala.src) { const { s, g } = fala.src, t = som.ctx.currentTime; g.gain.setTargetAtTime(0, t, .05); s.stop(t + .3); fala.src = null; }
    mixMusic();
  }
  async function narrar(chaves, atraso = .25) {
    calar();
    if (!vozAtiva() || !som.ctx || !chaves.length) return;
    const vez = fala.vez;
    fala.on = true; mixMusic();
    try {
      const prontas = chaves.map(c => carregarFala(c));
      await espera(atraso);
      for (let i = 0; i < chaves.length; i++) {
        const buf = await prontas[i];
        if (vez !== fala.vez) return;
        const s = som.ctx.createBufferSource(), g = som.ctx.createGain();
        s.buffer = buf; s.connect(g).connect(som.voz); s.start(); fala.src = { s, g };
        await espera((duracao(chaves[i]) || buf.duration) + .4);
        if (vez !== fala.vez) return;
      }
    } catch (error) { console.warn('Narração indisponível.', error); }
    if (vez === fala.vez) { fala.on = false; fala.src = null; mixMusic(); }
  }
  function setNarration(on) {
    state.narr = on;
    if (on) { try { ensureAudio(); } catch (error) { state.narr = false; console.warn('Narração indisponível.', error); } } else calar();
    const b = $('#voiceToggle');
    b.setAttribute('aria-pressed', String(state.narr));
    b.setAttribute('aria-label', state.narr ? 'Desativar narração' : 'Ativar narração');
    postToScene('voz', { voz: vozAtiva() });
    prepararAto();
  }
  // Baixa antes as falas do ato, para cada verso começar sem atraso.
  function prepararAto() {
    if (!vozAtiva() || !som.ctx || state.activeIndex > 3) return;
    Object.keys(window.FALAS[state.voz]).filter(k => k.startsWith(`${state.activeIndex + 1}-`)).forEach(k => carregarFala(k).catch(() => {}));
  }
  function toggleNarration() {
    setNarration(!state.narr); state.narrPref = state.narr; save();
    toast(state.narr ? 'Narração ligada' : 'Narração desligada');
    const s = state.scenes[state.activeIndex];
    if (state.narr && s.text && state.activeIndex < 4) narrar([`${state.activeIndex + 1}-${s.current}`]);
  }

  /* ---------- Cenas ---------- */
  const postToScene = (command, payload = {}, index = state.activeIndex) =>
    frames[index].contentWindow?.postMessage({ source: 'marcha-shell', command, ...payload }, '*');
  const perfilLeve = () => matchMedia('(max-width: 900px) and (any-pointer: coarse), (max-height: 480px) and (any-pointer: coarse)').matches;
  // A versão no endereço impede o navegador de reaproveitar uma cena antiga guardada em cache.
  const VERSAO = Date.now().toString(36);
  const loadFrame = i => { const f = frames[i]; if (f?.dataset.src) { f.src = `${f.dataset.src}?v=${VERSAO}`; delete f.dataset.src; } };
  const syncScene = i => postToScene('init', { mode: state.mode, speed: state.speed, active: i === state.activeIndex, intro: state.intro, voz: vozAtiva(), completed: [...state.completed] }, i);
  const announce = text => { $('#screenReaderStatus').textContent = text; };

  function setPlaying(on) {
    state.playing = on;
    const b = $('#playPause');
    b.classList.toggle('is-playing', on);
    b.setAttribute('aria-label', on ? 'Pausar' : 'Reproduzir'); b.title = `${on ? 'Pausar' : 'Reproduzir'} (espaço)`;
    wake();
  }
  // As barras somem quando o filme roda e ninguém mexe no mouse.
  function wake() {
    body.classList.remove('ui-idle'); clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if ((state.playing || body.classList.contains('epilogo')) && !document.querySelector('dialog[open]') && !document.activeElement?.closest?.('.chrome:hover')) body.classList.add('ui-idle');
    }, 2800);
  }

  function updateUI() {
    const s = state.scenes[state.activeIndex], scrub = $('#stepScrubber');
    body.dataset.activeScene = String(state.activeIndex);
    scrub.max = String(s.total - 1); scrub.value = String(s.current);
    scrub.style.setProperty('--v', `${s.current / Math.max(1, s.total - 1) * 100}%`);
    $('#stepCounter').textContent = `${s.current + 1} de ${s.total}`;
    $('#globalProgressText').textContent = `${state.completed.size} de 5`;
    navSteps.forEach((step, i) => {
      const on = i === state.activeIndex;
      step.classList.toggle('is-active', on);
      step.setAttribute('aria-label', sections[i] + (state.completed.has(i) ? ' (concluído)' : ''));
      on ? step.setAttribute('aria-current', 'step') : step.removeAttribute('aria-current');
      step.style.setProperty('--p', on && i < 4 ? Math.max(.12, (s.current + 1) / s.total) : on || state.completed.has(i) ? 1 : 0);
    });
    modeButtons.forEach(b => { const on = b.dataset.mode === state.mode; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
  }

  // Corte com cortina: escurece, troca o ato, mostra a cartela e (se autoplay) começa.
  function switchScene(index, { play = false } = {}) {
    if (!(index >= 0 && index < frames.length)) return;
    clearTimeout(actTimer); pendingPlay = null; calar();
    loadFrame(index);
    const same = index === state.activeIndex;
    $('#cortina').classList.add('fechada');
    postToScene('pause');
    actTimer = setTimeout(() => {
      if (!same) {
        postToScene('visibility', { active: false });
        frames[state.activeIndex].classList.remove('is-active');
        state.activeIndex = index;
        frames[index].classList.add('is-active');
      }
      if (index < 4) postToScene('reset', {}, index);
      state.scenes[index].current = 0; state.scenes[index].text = '';
      syncScene(index);
      if (index === 4) postToScene('visibility', { active: true });
      updateUI(); save(); playPad(); announce(sections[index]);
      $('#cortina').classList.remove('fechada');
      if (play && index < 4) {
        pendingPlay = index; prepararAto();
        narrar([`${index + 1}-ato`], .7);
        if (state.scenes[index].ready) schedulePlay();
      }
      if (!perfilLeve()) loadFrame(index + 1);
    }, RM ? 30 : 620);
  }
  function schedulePlay() {
    clearTimeout(actTimer);
    actTimer = setTimeout(() => { if (pendingPlay === state.activeIndex) postToScene('play'); pendingPlay = null; }, Math.max(4200, (duracao(`${state.activeIndex + 1}-ato`) + 1.5) * 1000));
  }
  function togglePlay() {
    if (state.activeIndex === 4) return;
    clearTimeout(actTimer); pendingPlay = null; calar();
    postToScene(state.playing ? 'pause' : 'play');
  }
  function step(command, payload) { clearTimeout(actTimer); pendingPlay = null; calar(); postToScene(command, payload); }

  function completeScene(i) {
    if (state.completed.has(i)) return;
    state.completed.add(i); save(); updateUI();
  }

  function start(sound, index = 0) {
    state.intro = false;
    setSound(sound);
    setNarration(sound && state.narrPref);
    $('#intro').classList.add('is-hidden'); body.classList.remove('is-intro');
    setMode('guided', true);
    if (location.hash === '#epilogo') { // atalho para ver só o final
      switchScene(3);
      const ir = () => frames[3].contentWindow && state.scenes[3].ready ? setTimeout(() => postToScene('epilogo', {}, 3), 900) : setTimeout(ir, 200);
      return ir();
    }
    switchScene(index, { play: true });
    wake();
  }
  function openIntro() {
    clearTimeout(actTimer); pendingPlay = null; state.intro = true;
    switchScene(0);
    body.classList.add('is-intro'); $('#intro').classList.remove('is-hidden');
    $('#startSound').focus({ preventScroll: true });
  }
  function setMode(mode, silent) {
    state.mode = mode; updateUI(); save(); postToScene('mode', { mode });
    if (!silent && mode === 'explore') toast('Clique nos versos e nos nomes dos íons');
  }

  /* ---------- Diálogos ---------- */
  function toast(message) {
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = message;
    $('#toastRegion').append(el); setTimeout(() => el.remove(), 3400);
  }
  function openQuestion() {
    const item = questions[state.activeIndex]; if (!item) return;
    step('pause');
    const feedback = $('#knowledgeFeedback'), box = $('#knowledgeAnswers');
    $('#knowledgeQuestion').textContent = item.question;
    feedback.textContent = ''; $('#retryKnowledge').hidden = true;
    const buttons = item.answers.map((answer, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'answer-button'; b.textContent = answer;
      b.addEventListener('click', () => {
        const ok = i === item.correct;
        buttons.forEach(x => { x.disabled = true; });
        if (ok) buttons[item.correct].classList.add('is-correct'); else b.classList.add('is-wrong');
        feedback.textContent = ok ? `Isso mesmo. ${item.explanation}` : 'Ainda não. Reveja a cena ou tente outra resposta.';
        $('#retryKnowledge').hidden = ok;
        playSound(ok ? 'success' : 'error');
      });
      return b;
    });
    box.replaceChildren(...buttons);
    const dialog = $('#knowledgeDialog'); if (!dialog.open) dialog.showModal();
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => toast('A tela cheia não está disponível neste navegador'));
  }
  function handleKey(code, alt) {
    if (state.intro || document.querySelector('dialog[open]')) return;
    if (code === 'KeyF') return toggleFullscreen();
    if (code === 'KeyN') return toggleNarration();
    if (alt && code.startsWith('Arrow')) return switchScene(state.activeIndex + (code === 'ArrowRight' ? 1 : -1));
    if (state.activeIndex === 4) return;
    if (code === 'Space') togglePlay();
    if (code === 'ArrowRight') step('next');
    if (code === 'ArrowLeft') step('previous');
    if (code === 'KeyP') postToScene('poem');
  }

  /* ---------- Eventos ---------- */
  addEventListener('message', event => {
    const i = frames.findIndex(f => f.contentWindow === event.source), d = event.data;
    if (i < 0 || !d || d.source !== 'marcha-scene') return;
    const scene = state.scenes[i], here = i === state.activeIndex;
    if (d.type === 'activity') return here && wake();
    if (d.type === 'ready') {
      scene.ready = true; if (i < 4) scene.total = d.total || scene.total;
      if (i < 4) syncScene(i); // o mapa responde "ready" a cada init
      if (pendingPlay === i) schedulePlay(); if (here) updateUI();
    }
    if (d.type === 'step') {
      scene.current = d.current || 0; scene.total = d.total || scene.total; scene.text = d.text || '';
      if (here && d.text) narrar([`${i + 1}-${d.current}`]);
      if (here) { updateUI(); if (d.text) { clearTimeout(actTimer); pendingPlay = null; } }
      if (d.complete) completeScene(i);
    }
    if (d.type === 'playing' && here) setPlaying(!!d.playing);
    if (d.type === 'narrar' && here) narrar((d.versos || []).map(t => window.VERSOS?.[t]).filter(Boolean));
    if (d.type === 'fala' && here) narrar([d.chave], .9);
    if (d.type === 'epilogo' && here) { body.classList.toggle('epilogo', !!d.on); wake(); }
    if (d.type === 'ended' && here && i < 3 && state.mode === 'guided') switchScene(i + 1, { play: true });
    if (d.type === 'sound' && here) playSound(d.kind, d.n);
    if (d.type === 'toast') toast(d.message);
    if (d.type === 'key') handleKey(d.code, d.alt);
    if (d.type === 'navigate' && Number.isInteger(d.index)) switchScene(d.index, { play: !!d.play });
    if (d.type === 'flowComplete' || (d.type === 'complete' && i === 4)) completeScene(4);
  });

  frames.forEach((f, i) => f.addEventListener('load', () => { syncScene(i); if (i === 4 && i === state.activeIndex) postToScene('visibility', { active: true }, i); }));
  $('#startSound').addEventListener('click', () => start(true));
  $('#startSilent').addEventListener('click', () => start(false));
  $('#continueButton').addEventListener('click', () => start(false, savedIndex));
  $('#homeButton').addEventListener('click', openIntro);
  $('#aboutButton').addEventListener('click', () => { step('pause'); $('#aboutDialog').showModal(); });
  $('#fullscreenButton').addEventListener('click', toggleFullscreen);
  $('#voiceToggle').addEventListener('click', toggleNarration);
  $$('input[name=voz]').forEach(r => {
    r.checked = r.value === state.voz;
    r.addEventListener('change', () => { state.voz = r.value;
      try { ensureAudio(); carregarFala('1-0').catch(() => {}); } catch (error) { console.warn('Narração indisponível.', error); } // a amostra baixa antes do resto do ato
      setNarration(true); state.narrPref = state.narr; save(); narrar(['1-0'], .1); });
  });
  $('#soundToggle').addEventListener('click', () => setSound(!state.sound));
  $('#knowledgeButton').addEventListener('click', openQuestion);
  $('#retryKnowledge').addEventListener('click', openQuestion);
  $('#playPause').addEventListener('click', togglePlay);
  $('#previousStep').addEventListener('click', () => step('previous'));
  $('#nextStep').addEventListener('click', () => step('next'));
  $('#replayStep').addEventListener('click', () => step('replay'));
  $('#poemButton').addEventListener('click', () => postToScene('poem'));
  navSteps.forEach((s, i) => s.addEventListener('click', () => switchScene(i, { play: state.mode === 'guided' })));
  modeButtons.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

  const scrub = $('#stepScrubber');
  scrub.addEventListener('input', () => scrub.style.setProperty('--v', `${scrub.value / Math.max(1, scrub.max) * 100}%`));
  scrub.addEventListener('change', () => step('jump', { index: Number(scrub.value) }));
  $('#speedSelect').addEventListener('change', e => { state.speed = Number(e.target.value) || 1; postToScene('speed', { speed: state.speed }); save(); });

  // Dois cliques: o primeiro pede confirmação no próprio botão.
  $('#resetProgress').addEventListener('click', e => {
    const b = e.currentTarget;
    if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Clique de novo para apagar'; setTimeout(() => { delete b.dataset.ok; b.textContent = 'Reiniciar progresso'; }, 4000); return; }
    state.completed.clear();
    try { localStorage.removeItem(storageKey); localStorage.removeItem('marcha-flow-discovered'); } catch (_) { /* armazenamento bloqueado */ }
    frames.forEach((f, i) => { if (!f.dataset.src) postToScene('progressReset', {}, i); });
    delete b.dataset.ok; b.textContent = 'Reiniciar progresso'; updateUI();
  });

  ['pointermove', 'pointerdown', 'focusin'].forEach(t => addEventListener(t, wake, { passive: true }));
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || /^(input|select|textarea)$/i.test(e.target.tagName) || (e.code === 'Space' && e.target.closest?.('button'))) return;
    if (['Space', 'ArrowLeft', 'ArrowRight', 'KeyF', 'KeyP', 'KeyN'].includes(e.code)) { e.preventDefault(); handleKey(e.code, e.altKey); }
  });
  document.addEventListener('visibilitychange', () => {
    postToScene('visibility', { active: !document.hidden });
    if (som.ctx) document.hidden ? som.ctx.suspend() : som.ctx.resume();
  });

  loadFrame(0);
  $('#speedSelect').value = String(state.speed);
  if (savedIndex > 0) { const b = $('#continueButton'); b.hidden = false; b.textContent = `Continuar do ${sections[savedIndex].replace(',', ':').replace('Mapa', 'mapa')}`; }
  updateUI();
})();
