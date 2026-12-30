/* Sons sintetizados na hora: cerâmica, vidro e o fecho de cada desafio. Sem arquivos. */
(function () {
  'use strict';
  let ctx = null, saida = null, ruido = null, ligado = true, ultimo = 0;
  function abrir() {
    if (!ligado) return; if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ctx = new C(); const comp = ctx.createDynamicsCompressor(); saida = ctx.createGain(); saida.gain.value = 0.55; saida.connect(comp); comp.connect(ctx.destination);
    ruido = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  }
  /* Corpo que ressoa: parciais desafinados, cada um com sua queda. */
  function corpo(f, partes, dur, vol, atraso) {
    if (!ctx || !ligado) return; const t = ctx.currentTime + (atraso || 0);
    partes.forEach(([k, v, q]) => { const o = ctx.createOscillator(), g = ctx.createGain(), D = dur * q; o.frequency.value = f * k; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + D); o.connect(g); g.connect(saida); o.start(t); o.stop(t + D + 0.02); });
  }
  function batida(f, vol, dur, atraso) {
    if (!ctx || !ligado) return; const t = ctx.currentTime + (atraso || 0), s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.1; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(g); g.connect(saida); s.start(t); s.stop(t + dur + 0.02);
  }
  const CERAMICA = [[1, 1, 1], [2.32, 0.5, 0.6], [4.25, 0.26, 0.36], [6.6, 0.12, 0.22]], CRISTAL = [[1, 1, 1], [2.76, 0.42, 0.75], [5.4, 0.2, 0.5], [8.9, 0.08, 0.3]];
  const ESCALA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  window.Som = {
    abrir,
    encaixe(n, sinal) { const f = (sinal > 0 ? 610 : 505) / (1 + (n - 1) * 0.13) * (0.97 + Math.random() * 0.06); corpo(f, CERAMICA, 0.24, 0.20); batida(2300, 0.22, 0.045); batida(420, 0.20, 0.06); },
    azulejo() { const a = performance.now(); if (a - ultimo < 45) return; ultimo = a; corpo(ESCALA[Math.random() * ESCALA.length | 0] * 1.5, CERAMICA, 0.16, 0.035); },
    vidro(ordem) { corpo([0, 880, 1108.7, 1318.5][ordem] || 880, CRISTAL, 0.85, 0.13); batida(5200, 0.05, 0.03); },
    pousa() { corpo(1480, CRISTAL, 0.16, 0.035); batida(900, 0.06, 0.05); },
    solta() { corpo(620, CRISTAL, 0.28, 0.07); corpo(466, CRISTAL, 0.3, 0.05, 0.05); },
    certo(tipo) { const p = tipo === 'covalente' ? CRISTAL : CERAMICA, d = tipo === 'covalente' ? 1.5 : 0.8;[523.25, 659.25, 783.99, 1046.5].forEach((f, k) => corpo(f, p, d, 0.10, k * 0.085)); },
    aviso() { corpo(330, CERAMICA, 0.22, 0.09); corpo(294, CERAMICA, 0.26, 0.09, 0.1); },
    ligar(v) { ligado = v; if (v) abrir(); },
    get ligado() { return ligado; }
  };
})();
