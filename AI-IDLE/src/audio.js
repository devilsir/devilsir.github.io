// Sons originais sintetizados com Web Audio (nenhum arquivo externo).
// Ambiente: zumbido de servidores e ventoinhas proporcional à potência e à refrigeração.
let ctx = null, master, sfxG, ambG, musG, hum, humF, fanN, fanF, chuvaN, ventoN, vol = { master: .6, sfx: .7, amb: .45, mus: .25 }, muted = false, pad = null;
export function initAudio(v) { if (v) Object.assign(vol, v); }
function ensure() {
  if (ctx) return ctx; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC();
  master = ctx.createGain(); sfxG = ctx.createGain(); ambG = ctx.createGain(); musG = ctx.createGain(); sfxG.connect(master); ambG.connect(master); musG.connect(master); master.connect(ctx.destination); apply();
  // zumbido elétrico
  hum = ctx.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 60; humF = ctx.createBiquadFilter(); humF.type = 'lowpass'; humF.frequency.value = 180; const hg = ctx.createGain(); hg.gain.value = 0; hum.connect(humF).connect(hg).connect(ambG); hum.start(); hum.g = hg;
  // ruído das ventoinhas
  const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; }
  fanN = ctx.createBufferSource(); fanN.buffer = b; fanN.loop = true; fanF = ctx.createBiquadFilter(); fanF.type = 'bandpass'; fanF.frequency.value = 500; fanF.Q.value = .6; const fg = ctx.createGain(); fg.gain.value = 0; fanN.connect(fanF).connect(fg).connect(ambG); fanN.start(); fanN.g = fg;
  // chuva e vento: o mesmo ruído com filtros diferentes
  const faixa = (tipo, f, q) => { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = b; s.loop = true; fl.type = tipo; fl.frequency.value = f; fl.Q.value = q; a.gain.value = 0; s.connect(fl).connect(a).connect(ambG); s.start(0, Math.random()); return { a, fl }; }; chuvaN = faixa('highpass', 1900, .4); ventoN = faixa('bandpass', 260, 1.4);
  return ctx;
}
function apply() { if (!ctx) return; const t = ctx.currentTime; master.gain.setTargetAtTime(muted ? 0 : vol.master, t, .05); sfxG.gain.setTargetAtTime(vol.sfx, t, .05); ambG.gain.setTargetAtTime(vol.amb, t, .05); musG.gain.setTargetAtTime(vol.mus, t, .05); }
export function setVolume(k, v) { vol[k] = v; apply(); }
export function setMuted(m) { muted = m; apply(); }
export const getVol = () => ({ ...vol, muted });
export function unlock() { const c = ensure(); if (c?.state === 'suspended') c.resume(); startMusic(); }
/** Ambiente: kw = potência de TI do local; cool = 0-1 uso da refrigeração; dc = datacenter */
export function ambience(kw, cool, dc) {
  if (!ctx) return; const t = ctx.currentTime, k = Math.min(1, Math.log10(1 + kw) / 3);
  hum.g.gain.setTargetAtTime(.02 + k * (dc ? .12 : .05), t, .4); humF.frequency.setTargetAtTime(140 + k * 220, t, .4);
  fanN.g.gain.setTargetAtTime(.03 + (cool * .5 + k * .5) * (dc ? .28 : .1), t, .4); fanF.frequency.setTargetAtTime(380 + cool * 500, t, .4);
}
/** Tempo lá fora: 0 a 1 de chuva e de vento */
export function clima(chuva, vento) { if (!ctx) return; const t = ctx.currentTime; chuvaN.a.gain.setTargetAtTime(chuva * 1.5, t, .6); ventoN.a.gain.setTargetAtTime(vento * (.5 + Math.random() * .35), t, .9); ventoN.fl.frequency.setTargetAtTime(210 + Math.random() * 190, t, 1.1); }
function tone(f, d, type = 'sine', g = .2, at = 0, slide) { const c = ensure(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(a).connect(sfxG); o.start(t); o.stop(t + d + .05); }
function noise(d, f = 1200, g = .2, at = 0) { const c = ensure(); if (!c) return; const t = c.currentTime + at, b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length); const s = c.createBufferSource(), fl = c.createBiquadFilter(), a = c.createGain(); s.buffer = b; fl.type = 'bandpass'; fl.frequency.value = f; a.gain.value = g; s.connect(fl).connect(a).connect(sfxG); s.start(t); }
const SFX = {
  click: () => tone(1200, .05, 'triangle', .07), hover: () => tone(1800, .03, 'sine', .025), open: () => { tone(520, .09, 'sine', .07); tone(780, .12, 'sine', .05, .04); }, close: () => tone(420, .08, 'sine', .06),
  place: () => { noise(.12, 600, .25); tone(160, .18, 'triangle', .18, 0, 90); }, build: () => { for (let i = 0; i < 3; i++) noise(.05, 2400, .18, i * .07); tone(880, .1, 'square', .04, .22); },
  power: () => { tone(110, .6, 'sawtooth', .07, 0, 220); tone(1400, .15, 'sine', .05, .45); }, deliver: () => { tone(660, .1, 'triangle', .1); tone(990, .16, 'triangle', .08, .09); },
  hire: () => { tone(523, .12, 'sine', .1); tone(659, .12, 'sine', .1, .1); tone(784, .2, 'sine', .1, .2); }, pay: () => { tone(1568, .08, 'square', .05); tone(2093, .14, 'square', .05, .06); },
  success: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, 'triangle', .09, i * .08)), launch: () => { tone(220, .8, 'sawtooth', .06, 0, 880); [784, 988, 1175].forEach((f, i) => tone(f, .3, 'sine', .08, .5 + i * .1)); },
  train: () => { tone(98, 1.2, 'sawtooth', .05, 0, 196); noise(1, 300, .12); }, viral: () => [880, 1108, 1318, 1760].forEach((f, i) => tone(f, .18, 'square', .04, i * .06)),
  alarm: () => { for (let i = 0; i < 3; i++) { tone(880, .14, 'square', .07, i * .3); tone(660, .14, 'square', .07, i * .3 + .15); } }, fail: () => { tone(300, .35, 'sawtooth', .1, 0, 80); noise(.25, 900, .2); },
  trovao: () => { noise(.25, 700, .12); noise(2.6, 90, .9, .05); noise(1.8, 60, .8, .5); },
  crowd: () => { for (let i = 0; i < 6; i++) noise(.4, 500 + Math.random() * 600, .06, i * .12); }, error: () => tone(200, .2, 'square', .06), news: () => { tone(988, .07, 'sine', .05); tone(1319, .1, 'sine', .05, .08); },
};
export function sfx(k) { if (!ctx || muted) return; SFX[k]?.(); }
// trilha ambiente generativa e discreta
function startMusic() { if (pad || !ctx) return; const notes = [196, 233.1, 293.7, 349.2, 392, 466.2]; pad = setInterval(() => { if (muted || vol.mus <= 0 || document.hidden) return; const t = ctx.currentTime, f = notes[Math.floor(Math.random() * notes.length)] * (Math.random() < .3 ? .5 : 1), o = ctx.createOscillator(), o2 = ctx.createOscillator(), a = ctx.createGain(), fl = ctx.createBiquadFilter(); o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 1.5; o2.detune.value = 6; fl.type = 'lowpass'; fl.frequency.value = 900; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.05, t + 2.5); a.gain.linearRampToValueAtTime(0, t + 7); o.connect(fl); o2.connect(fl); fl.connect(a).connect(musG); o.start(t); o2.start(t); o.stop(t + 7.2); o2.stop(t + 7.2); }, 2800); }
