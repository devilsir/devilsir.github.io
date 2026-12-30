/* Sons feitos na hora. Cada raio tem uma nota: átomo pequeno soa agudo, átomo grande soa grave. */
(function () {
  'use strict';
  let ctx = null, saida = null, ligado = false, ultima = 0;
  function abrir() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    try {
      ctx = new A(); saida = ctx.createGain(); saida.gain.value = 0.5; const eco = ctx.createDelay(0.5), volta = ctx.createGain(), abafa = ctx.createBiquadFilter();
      eco.delayTime.value = 0.115; volta.gain.value = 0.26; abafa.type = 'lowpass'; abafa.frequency.value = 2600; saida.connect(ctx.destination); saida.connect(eco); eco.connect(abafa); abafa.connect(volta); volta.connect(eco); volta.connect(ctx.destination); return true;
    } catch (e) { ctx = null; return false; }
  }
  const nota = pm => 2100 * Math.pow(30 / Math.max(12, pm), 0.62);
  function pedra(f, forca, em) {
    const t = ctx.currentTime + (em || 0); for (const [m, g, d] of [[1, 1, 0.75], [2.76, 0.34, 0.30], [5.40, 0.15, 0.12]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = Math.min(12000, f * m); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(forca * g, t + 0.004); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a).connect(saida); o.start(t); o.stop(t + d + 0.02); }
  }
  function sopro() {
    const t = ctx.currentTime, o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(1500, t + 0.32); a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(0.035, t + 0.06); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.34); o.connect(a).connect(saida); o.start(t); o.stop(t + 0.36);
  }
  window.Som = {
    ligar(v) { ligado = v; if (v && abrir()) pedra(nota(100), 0.10); },
    tocar(tipo, pm) {
      if (!ligado || !abrir()) return; const agora = ctx.currentTime;
      if (tipo === 'mesa') { if (agora - ultima < 0.045) return; ultima = agora; pedra(nota(pm), 0.032); }
      else if (tipo === 'muda') pedra(nota(pm), 0.13);
      else if (tipo === 'voa') sopro();
      else if (tipo === 'certo') { pedra(784, 0.09); pedra(1175, 0.09, 0.11); }
      else if (tipo === 'errado') pedra(330, 0.10);
    }
  };
})();
