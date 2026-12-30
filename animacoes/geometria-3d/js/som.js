/* Sons feitos na hora: madeira que encaixa, balão que enche, bola que quica. */
(function () {
  'use strict';
  let ctx = null, saida = null, ruido = null, ligado = false, ultima = 0;
  function abrir() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    try {
      ctx = new A(); saida = ctx.createGain(); saida.gain.value = 0.55; const sala = ctx.createDelay(0.3), volta = ctx.createGain(), abafa = ctx.createBiquadFilter();
      sala.delayTime.value = 0.071; volta.gain.value = 0.20; abafa.type = 'lowpass'; abafa.frequency.value = 1900; saida.connect(ctx.destination); saida.connect(sala); sala.connect(abafa); abafa.connect(volta); volta.connect(sala); volta.connect(ctx.destination);
      ruido = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return true;
    } catch (e) { ctx = null; return false; }
  }
  function env(g, t, pico, ataque, dura) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, pico), t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dura); }
  /* batida em madeira oca: modos curtos e um estalo */
  function madeira(f, forca, em) {
    const t = ctx.currentTime + (em || 0);
    for (const [m, g, d] of [[1, 1, 0.16], [2.42, 0.45, 0.08], [4.1, 0.22, 0.045]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.setValueAtTime(f * m * 1.04, t); o.frequency.exponentialRampToValueAtTime(f * m, t + 0.03); env(a, t, forca * g, 0.002, d); o.connect(a).connect(saida); o.start(t); o.stop(t + d + 0.02); }
    const n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain(); n.buffer = ruido; b.type = 'bandpass'; b.frequency.value = f * 5; b.Q.value = 0.9; env(a, t, forca * 0.5, 0.001, 0.022); n.connect(b).connect(a).connect(saida); n.start(t); n.stop(t + 0.04);
  }
  function balao(de, para, dura, forca) {
    const t = ctx.currentTime, n = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain(); n.buffer = ruido; n.loop = true; b.type = 'bandpass'; b.Q.value = 5; b.frequency.setValueAtTime(de, t); b.frequency.exponentialRampToValueAtTime(para, t + dura); env(a, t, forca, dura * 0.5, dura); n.connect(b).connect(a).connect(saida); n.start(t); n.stop(t + dura + 0.02);
  }
  function sino(f, forca, em) { const t = ctx.currentTime + (em || 0); for (const [m, g, d] of [[1, 1, 0.9], [2.01, 0.3, 0.5], [3.98, 0.1, 0.2]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = f * m; env(a, t, forca * g, 0.004, d); o.connect(a).connect(saida); o.start(t); o.stop(t + d + 0.02); } }
  window.Som = {
    ligar(v) { ligado = v; if (v && abrir()) madeira(520, 0.25); },
    tocar(tipo, x) {
      if (!ligado || !abrir()) return; const agora = ctx.currentTime;
      if (tipo === 'encaixa') madeira(780 - 1.4 * Math.min(320, x), 0.30);
      else if (tipo === 'quica') { if (agora - ultima < 0.05) return; ultima = agora; madeira(290 + Math.random() * 60, Math.min(0.26, 0.05 * x)); }
      else if (tipo === 'sopra') balao(320, 900, 0.42, 0.22);
      else if (tipo === 'abre') balao(500, 180, 0.35, 0.20);
      else if (tipo === 'solta') madeira(980, 0.12);
      else if (tipo === 'pega') madeira(640, 0.07);
      else if (tipo === 'volta') balao(240, 620, 0.22, 0.16);
      else if (tipo === 'certo') { sino(659, 0.10); sino(988, 0.10, 0.12); }
      else if (tipo === 'errado') { madeira(210, 0.24); madeira(180, 0.20, 0.11); }
    }
  };
})();
