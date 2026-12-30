/* Sons sintetizados na hora: água caindo, gota, colher e acerto. Sem arquivos. */
window.Som = (function () {
  'use strict';
  let ctx = null, saida = null, ruido = null, ligado = true, ultGota = 0, ultColher = 0; const camas = {};
  function abrir() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C || !ligado) return;
    ctx = new C(); saida = ctx.createGain(); saida.gain.value = 0.55; saida.connect(ctx.destination);
    ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = ruido.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * 0.86 + w * 0.14; d[i] = b * 2.4 + w * 0.12; }
  }
  function tom(f0, f1, dur, vol, tipo, atraso) {
    if (!ctx || !ligado) return; const t = ctx.currentTime + (atraso || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(saida); o.start(t); o.stop(t + dur + 0.02);
  }
  function cama(nome, freq, q) {
    if (camas[nome]) return camas[nome]; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(saida); s.start(); return camas[nome] = { g, f, v: 0 };
  }
  /* A água fica mais aguda conforme o vidro enche, como numa garrafa de verdade. */
  function agua(v, cheio) {
    if (!ctx) return; const c = cama('agua', 700, 0.9), alvo = ligado ? v * 0.17 : 0; if (alvo === 0 && c.v === 0) return; c.v = alvo;
    c.g.gain.setTargetAtTime(alvo, ctx.currentTime, 0.09); c.f.frequency.setTargetAtTime(520 + 1100 * (cheio || 0), ctx.currentTime, 0.2);
  }
  return {
    abrir, agua,
    gota() { if (!ctx || ctx.currentTime - ultGota < 0.07) return; ultGota = ctx.currentTime; const k = 0.85 + Math.random() * 0.35; tom(560 * k, 1250 * k, 0.09, 0.085); },
    colher() { if (!ctx || ctx.currentTime - ultColher < 0.42) return; ultColher = ctx.currentTime; const k = 0.94 + Math.random() * 0.12; tom(3300 * k, 3180 * k, 0.24, 0.018); tom(5150 * k, 5000 * k, 0.16, 0.010); },
    toque() { tom(420, 360, 0.06, 0.03, 'triangle'); },
    acerto() { [523, 659, 784].forEach((f, k) => tom(f, f, 0.8, 0.055, 'sine', k * 0.09)); }, erro() { tom(240, 190, 0.28, 0.05, 'triangle'); }, viragem() { tom(660, 660, 0.9, 0.05); tom(990, 990, 1.1, 0.035, 'sine', 0.1); },
    ligar(v) { ligado = v; if (v) { if (navigator.userActivation && navigator.userActivation.hasBeenActive) abrir(); } else if (ctx) for (const k in camas) { camas[k].g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); camas[k].v = 0; } }, get ligado() { return ligado; }
  };
})();
