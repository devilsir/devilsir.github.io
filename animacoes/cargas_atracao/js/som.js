/* Sons sintetizados na hora: nada para baixar. */
(function (raiz) {
  'use strict';
  let ctx = null, saida = null, ruido = null, zum = null, ligado = true, ultEl = 0;

  function abrir() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = raiz.AudioContext || raiz.webkitAudioContext; if (!AC || !ligado) return;
    try {
      ctx = new AC(); saida = ctx.createGain(); saida.gain.value = .5;
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; saida.connect(lim); lim.connect(ctx.destination);
      ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = 98; o2.type = 'sine'; o2.frequency.value = 147.4; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0;
      o.connect(f); o2.connect(f); f.connect(g); g.connect(saida); o.start(); o2.start(); zum = { g, f, o };
    } catch { ctx = null; }
  }
  function nota(f, dur, vol, tipo = 'sine', atraso = 0, f2 = 0) {
    const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(saida); o.start(t); o.stop(t + dur + .02);
  }
  function sopro(f, q, dur, vol, atraso = 0, f2 = 0, tipo = 'bandpass') {
    const t = ctx.currentTime + atraso, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.02, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(saida); s.start(t, Math.random() * .6, dur + .05);
  }
  const sino = (f, v, a = 0) => { nota(f, .9, v, 'sine', a); nota(f * 2.76, .32, v * .28, 'sine', a); nota(f * 5.4, .12, v * .12, 'sine', a); };

  const sons = {
    por: () => { nota(340, .11, .20, 'sine', 0, 230); sopro(2600, 1.2, .035, .09); },
    pegar: () => nota(620, .05, .06, 'sine', 0, 760),
    tirar: () => nota(420, .12, .10, 'sine', 0, 170),
    sinal: () => { nota(392, .10, .10); nota(587, .16, .10, 'sine', .06); },
    botao: () => nota(520, .05, .05),
    vidro: f => { nota(2150 + Math.random() * 200, .10, .07 * f); nota(3480, .06, .04 * f); sopro(5200, 2, .02, .05 * f); },
    batida: f => { nota(760 + Math.random() * 80, .07, .12 * f); nota(1430, .05, .06 * f); },
    faisca: f => { sopro(3800, .8, .10, .34 * f, 0, 1200); sopro(6500, 1.5, .04, .22 * f, .03); nota(90, .16, .16 * f, 'triangle', 0, 50); },
    eletron: () => { const t = ctx.currentTime; if (t - ultEl < .045) return; ultEl = t; nota(1500 + Math.random() * 900, .035, .035); },
    lancar: () => { sopro(300, .9, .42, .16, 0, 1700); nota(196, .30, .08, 'triangle', 0, 392); },
    centelha: () => { sino(1318, .10); sino(1976, .08, .07); },
    certo: () => { sino(523, .13); sino(659, .11, .09); sino(784, .11, .18); },
    vitoria: () => { sino(392, .13); sino(523, .13, .10); sino(659, .12, .20); sino(1046, .14, .32); },
    estrela: i => sino([659, 784, 1046][i] || 784, .12),
    erro: () => { nota(233, .16, .11, 'triangle'); nota(185, .26, .10, 'triangle', .11); },
    terra: () => { sopro(1800, 1.4, .12, .10); nota(140, .22, .12, 'triangle', 0, 70); }
  };

  raiz.Som = {
    abrir,
    toca(n, f = 1) { if (!ligado || !ctx || ctx.state !== 'running' || !sons[n]) return; try { sons[n](f); } catch { } },
    /* Zumbido que cresce com a força enquanto se arrasta. */
    forca(F) { if (!zum) return; const v = ligado && F > 0 ? Math.min(.055, .012 + F * .02) : 0; zum.g.gain.setTargetAtTime(v, ctx.currentTime, .06); zum.f.frequency.setTargetAtTime(260 + Math.min(F, 6) * 240, ctx.currentTime, .08); zum.o.frequency.setTargetAtTime(98 + Math.min(F, 6) * 9, ctx.currentTime, .08); },
    ligar(v) { ligado = v; if (v) abrir(); else if (zum) zum.g.gain.setTargetAtTime(0, ctx.currentTime, .02); },
    pausa() { if (ctx && ctx.state === 'running') ctx.suspend(); },
    volta() { if (ctx && ctx.state === 'suspended' && ligado) ctx.resume(); }
  };
})(window);
