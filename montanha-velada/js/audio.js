// Trilha sonora. Ligada por padrão: começa no primeiro clique/tecla da pessoa (os navegadores
// não deixam tocar som antes disso); o botão "Som" liga/desliga com fade e a escolha fica salva.
// audioBus() entrega o contexto e a saída para os efeitos sonoros (js/sfx.js).
// 1) Se existir audio/tema.mp3 (faixa de licença aberta, ver README), toca ela em laço,
//    com o vento sintetizado bem baixo por baixo, e mostra o crédito no rodapé.
// 2) Se não existir, toca a trilha sintetizada (Web Audio, sem arquivos): guzheng dedilhado
//    em pentatônica com a "dobra" de afinação, flauta de bambu com vibrato e sopro,
//    bordão grave, tambor distante, vento e reverb.

const TRACK = 'audio/tema.mp3';
const SCALE = [146.83, 164.81, 185.0, 220.0, 246.94]; // Ré pentatônica maior (D E F# A B)
const note = (i) => SCALE[((i % 5) + 5) % 5] * Math.pow(2, Math.floor(i / 5));

function impulse(ctx, seconds = 4.5) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
  }
  return buf;
}

function noiseBuffer(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
  return buf;
}

function trackExists() {
  return fetch(TRACK, { method: 'HEAD' }).then((r) => r.ok).catch(() => false);
}

let shared = null;
export const audioBus = () => shared;

export function initAudio(btn) {
  if (!btn) return;
  let ctx, master, wet, noise, on = false, timer = null, mode = null, audioEl = null;
  let hasTrack = null, windStarted = false, retryBound = false;

  // verifica existência da faixa em segundo plano (HEAD não baixa o MP3) sem bloquear o gesto do usuário
  trackExists().then((ok) => { hasTrack = ok; });

  function ensureBase() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    // saída dos efeitos sonoros: liga/desliga junto com a trilha
    const sfx = ctx.createGain();
    sfx.gain.value = 0;
    sfx.connect(ctx.destination);
    shared = { ctx, out: sfx, get on() { return on; } };
    const verb = ctx.createConvolver();
    verb.buffer = impulse(ctx);
    wet = ctx.createGain();
    wet.gain.value = 0.55;
    wet.connect(verb).connect(master);
    noise = noiseBuffer(ctx);
  }

  function unlockContextSync() {
    if (!ctx) return;
    if (ctx.state !== 'running') {
      try {
        const b = ctx.createBuffer(1, 1, ctx.sampleRate);
        const s = ctx.createBufferSource();
        s.buffer = b;
        s.connect(ctx.destination);
        s.start(0);
      } catch {}
    }
    ctx.resume?.().catch(() => {});
  }

  function switchToSynth() {
    if (mode === 'synth') return;
    mode = 'synth';
    if (audioEl) {
      try { audioEl.pause(); } catch {}
    }
    document.querySelector('.music-credit')?.setAttribute('hidden', '');
    synthBed();
    clearTimeout(timer);
    if (on) timer = setTimeout(phrase, 400);
  }

  function ensureModeSync() {
    if (mode !== null) return;
    if (hasTrack === false) {
      mode = 'synth';
      synthBed();
      return;
    }
    mode = 'track';
    audioEl = new Audio();
    audioEl.src = TRACK;
    audioEl.loop = true;
    audioEl.preload = 'none';
    audioEl.playsInline = true;
    audioEl.setAttribute('playsinline', '');
    audioEl.addEventListener('error', () => {
      hasTrack = false;
      switchToSynth();
    }, { once: true });
    audioEl.addEventListener('playing', () => {
      document.querySelector('.music-credit')?.removeAttribute('hidden');
    }, { once: true });
    const src = ctx.createMediaElementSource(audioEl);
    const g = ctx.createGain(); g.gain.value = 0.85;
    src.connect(g).connect(master);
    if (!windStarted) { wind(0.025); windStarted = true; }
  }

  function bindRetryUnlock() {
    if (retryBound) return;
    retryBound = true;
    const retry = (e) => {
      if (e?.target?.closest?.('.sound-btn')) return;
      if (!on) {
        unbindRetry();
        return;
      }
      unlockContextSync();
      if (mode === 'track' && audioEl && audioEl.paused) {
        audioEl.play().then(() => {
          if (ctx?.state === 'running') unbindRetry();
        }).catch(() => {});
      } else if (ctx?.state === 'running') {
        unbindRetry();
      }
    };
    const unbindRetry = () => {
      if (!retryBound) return;
      retryBound = false;
      ['pointerdown', 'touchend', 'click', 'keydown'].forEach((t) => removeEventListener(t, retry, true));
    };
    ['pointerdown', 'touchend', 'click', 'keydown'].forEach((t) => addEventListener(t, retry, true));
  }

  // vento: ruído marrom num passa-banda que varia (rajadas)
  function wind(level) {
    const n = ctx.createBufferSource();
    n.buffer = noise; n.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.7;
    const wl = ctx.createOscillator(), wlg = ctx.createGain();
    wl.frequency.value = 0.07; wlg.gain.value = 320;
    wl.connect(wlg).connect(bp.frequency);
    const ng = ctx.createGain(); ng.gain.value = level;
    n.connect(bp).connect(ng); ng.connect(master); ng.connect(wet);
    n.start(); wl.start();
  }

  function synthBed() {
    // bordão: Ré e Lá graves respirando devagar
    [73.42, 110.0].forEach((fq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sine'; o.frequency.value = fq;
      g.gain.value = 0.05 - i * 0.015;
      lfo.frequency.value = 0.05 + i * 0.03; lg.gain.value = 0.025;
      lfo.connect(lg).connect(g.gain);
      o.connect(g); g.connect(master); g.connect(wet);
      o.start(); lfo.start();
    });
    wind(0.06);
  }

  function pluck(freq, when, vel = 1) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'triangle'; o2.type = 'sine';
    o.frequency.setValueAtTime(freq * 1.03, when);
    o.frequency.exponentialRampToValueAtTime(freq, when + 0.12);
    o2.frequency.setValueAtTime(freq * 2.001, when);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4200, when);
    lp.frequency.exponentialRampToValueAtTime(700, when + 1.4);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.16 * vel, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 2.6);
    const g2 = ctx.createGain(); g2.gain.value = 0.35;
    o.connect(lp); o2.connect(g2).connect(lp);
    lp.connect(g); g.connect(master); g.connect(wet);
    o.start(when); o2.start(when); o.stop(when + 2.8); o2.stop(when + 2.8);
  }

  // flauta de bambu: seno com vibrato que entra devagar + sopro (ruído filtrado)
  function flute(freq, when, dur) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    const vib = ctx.createOscillator(), vg = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq * 0.985, when);
    o.frequency.exponentialRampToValueAtTime(freq, when + 0.09);
    vib.frequency.value = 5.2;
    vg.gain.setValueAtTime(0, when);
    vg.gain.linearRampToValueAtTime(freq * 0.012, when + dur * 0.6);
    vib.connect(vg).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.07, when + 0.12);
    g.gain.setValueAtTime(0.07, when + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.25);
    const breath = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain();
    breath.buffer = noise;
    bf.type = 'bandpass'; bf.frequency.value = freq * 2; bf.Q.value = 3;
    bg.gain.setValueAtTime(0.0001, when);
    bg.gain.exponentialRampToValueAtTime(0.05, when + 0.05);
    bg.gain.exponentialRampToValueAtTime(0.008, when + 0.3);
    bg.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g); breath.connect(bf).connect(bg).connect(g);
    g.connect(master); g.connect(wet);
    o.start(when); vib.start(when); breath.start(when);
    o.stop(when + dur + 0.3); vib.stop(when + dur + 0.3); breath.stop(when + dur + 0.3);
  }

  // tambor distante (grave, curto, quase todo no reverb)
  function drum(when, vel = 1) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(90, when);
    o.frequency.exponentialRampToValueAtTime(42, when + 0.35);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.22 * vel, when + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.9);
    o.connect(g); g.connect(wet); g.connect(master);
    o.start(when); o.stop(when + 1);
  }

  let bar = 0;
  function phrase() {
    if (!on || mode !== 'synth') return;
    let t = ctx.currentTime + 0.1;
    const start = t;
    // guzheng: arpejo descendo e subindo
    let idx = 5 + Math.floor(Math.random() * 5);
    const notes = 4 + Math.floor(Math.random() * 4);
    for (let i = 0; i < notes; i++) {
      idx = Math.max(0, Math.min(12, idx + Math.floor(Math.random() * 5) - 2));
      pluck(note(idx), t, 0.55 + Math.random() * 0.4);
      if (Math.random() < 0.2) pluck(note(idx) * 1.5, t + 0.02, 0.3);
      t += 0.26 + Math.random() * 0.5;
    }
    // a cada duas frases a flauta responde com uma linha longa
    if (bar % 2 === 1) {
      let ft = t + 0.4, fi = 5 + Math.floor(Math.random() * 4);
      for (let i = 0; i < 3 + Math.floor(Math.random() * 2); i++) {
        const d = 0.9 + Math.random() * 1.4;
        flute(note(fi), ft, d);
        ft += d * 0.92;
        fi = Math.max(3, Math.min(11, fi + [-2, -1, 1, 2][Math.floor(Math.random() * 4)]));
      }
      t = ft;
    }
    if (bar % 4 === 0) { drum(start, 1); drum(start + 1.6, 0.6); }
    bar++;
    timer = setTimeout(phrase, (t - ctx.currentTime) * 1000 + 1800 + Math.random() * 2600);
  }

  function setOn(v) {
    // cria AudioContext, retoma e inicia <audio> SINCRONAMENTE dentro do gesto do usuário (iOS Safari)
    ensureBase();
    if (v) unlockContextSync();
    ensureModeSync();
    on = v;
    localStorage.setItem('mv-sound', on ? 'on' : 'off');
    const now = ctx.currentTime;
    for (const g of [master.gain, shared.out.gain]) {
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
    }
    master.gain.setTargetAtTime(on ? 0.9 : 0, now, on ? 1.4 : 0.5);
    shared.out.gain.setTargetAtTime(on ? 0.8 : 0, now, 0.2);
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', String(on));
    clearTimeout(timer);
    if (mode === 'track') {
      if (on) {
        const p = audioEl.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (ctx.state !== 'running') bindRetryUnlock();
          }).catch((err) => {
            if (err && (err.name === 'NotSupportedError' || err.name === 'AbortError')) {
              hasTrack = false;
              switchToSynth();
            } else if (on) {
              bindRetryUnlock();
            }
          });
        }
      } else {
        timer = setTimeout(() => { if (!on) audioEl.pause(); }, 2500);
      }
    } else if (on) {
      if (ctx.state !== 'running') bindRetryUnlock();
      timer = setTimeout(phrase, 900);
    }
  }

  // antes de começar, o botão mostra a preferência salva: clicar inverte o que está aceso
  btn.addEventListener('click', (e) => { e.stopPropagation(); setOn(ctx ? !on : !btn.classList.contains('on')); });

  // ligado por padrão: mostra o botão aceso e começa no primeiro gesto da pessoa
  const wanted = localStorage.getItem('mv-sound') !== 'off';
  btn.classList.toggle('on', wanted);
  btn.setAttribute('aria-pressed', String(wanted));
  if (wanted) {
    const first = (e) => {
      if (e.target.closest?.('.sound-btn')) return; // o próprio botão já decide
      if (!ctx) setOn(true);
      else if (on) {
        unlockContextSync();
        if (mode === 'track' && audioEl?.paused) audioEl.play().catch(() => {});
      }
      // só remove o listener inicial se o áudio realmente desbloqueou (ou usuário desligou)
      if (!on || (ctx && ctx.state === 'running' && (mode !== 'track' || !audioEl?.paused))) {
        ['pointerdown', 'touchend', 'click', 'keydown'].forEach((t) => removeEventListener(t, first, true));
      }
    };
    ['pointerdown', 'touchend', 'click', 'keydown'].forEach((t) => addEventListener(t, first, true));
  }
}
