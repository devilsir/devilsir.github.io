/* Sons sintetizados na hora: gota, fio de líquido, gás e viragem. Sem arquivos. */
(function () {
  'use strict';
  let ctx = null, saida = null, ruido = null, ligado = true; const camas = {};
  function abrir() {
    if (ctx || !ligado) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ctx = new C(); saida = ctx.createGain(); saida.gain.value = 0.5; saida.connect(ctx.destination);
    ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tom(f0, f1, dur, vol, tipo, atraso) {
    if (!ctx || !ligado) return; const t = ctx.currentTime + (atraso || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(saida); o.start(t); o.stop(t + dur + 0.02);
  }
  /* Som contínuo de fundo; o volume acompanha o que acontece no frasco. */
  function cama(nome, freq, q, tipo) {
    if (!ctx) return null; if (camas[nome]) return camas[nome];
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido; s.loop = true; f.type = tipo; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(saida); s.start(); return camas[nome] = g;
  }
  const nivel = (g, v) => { if (g) g.gain.setTargetAtTime(ligado ? v : 0, ctx.currentTime, 0.12); };
  window.Som = {
    abrir,
    gota() { const k = 0.92 + Math.random() * 0.2; tom(620 * k, 1350 * k, 0.09, 0.16); tom(1500 * k, 900 * k, 0.05, 0.05, 'triangle', 0.02); },
    fio(v) { if (ctx) nivel(cama('fio', 1400, 0.8, 'bandpass'), v * 0.05); },
    gas(v) { if (ctx) nivel(cama('gas', 5200, 0.5, 'highpass'), Math.min(1, v) * 0.035); },
    virada() { tom(523, 523, 0.9, 0.07); tom(784, 784, 1.2, 0.06, 'sine', 0.11); },
    acerto() { [523, 659, 784, 1047].forEach((f, k) => tom(f, f, 0.8, 0.06, 'sine', k * 0.09)); },
    ligar(v) { ligado = v; if (v) abrir(); else if (ctx) for (const k in camas) nivel(camas[k], 0); },
    get ligado() { return ligado; }
  };
})();
