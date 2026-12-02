// Efeitos sonoros sintetizados (Web Audio) para o jogo: golpe de cajado, acerto, esquiva,
// gongo, sino dos provérbios, lanterna acendendo, rugido da névoa. Usa a saída de js/audio.js;
// se o som estiver desligado ou ainda não começou, não toca nada.
import { audioBus } from './audio.js';

let noiseBuf = null;
function noise(ctx) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  return s;
}

function env(ctx, g, t, a, peak, d) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}

function tone(ctx, out, type, f0, f1, t, a, peak, d) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + a + d);
  env(ctx, g, t, a, peak, d);
  o.connect(g).connect(out);
  o.start(t); o.stop(t + a + d + 0.05);
}

function hiss(ctx, out, type, f0, f1, q, t, a, peak, d) {
  const n = noise(ctx), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + a + d);
  env(ctx, g, t, a, peak, d);
  n.connect(f).connect(g).connect(out);
  n.start(t); n.stop(t + a + d + 0.05);
}

const SOUNDS = {
  swing: (c, o, t) => hiss(c, o, 'bandpass', 900, 2600, 1.4, t, 0.02, 0.35, 0.16),
  heavy: (c, o, t) => { hiss(c, o, 'bandpass', 500, 1800, 1.2, t, 0.03, 0.45, 0.24); tone(c, o, 'sine', 140, 70, t, 0.01, 0.25, 0.2); },
  hit: (c, o, t) => { tone(c, o, 'sine', 180, 55, t, 0.005, 0.6, 0.18); hiss(c, o, 'lowpass', 2400, 400, 0.7, t, 0.003, 0.4, 0.1); },
  kill: (c, o, t) => { hiss(c, o, 'lowpass', 1600, 120, 0.8, t, 0.01, 0.5, 0.5); tone(c, o, 'triangle', 330, 110, t, 0.01, 0.12, 0.4); },
  dash: (c, o, t) => hiss(c, o, 'highpass', 3000, 700, 0.8, t, 0.04, 0.22, 0.22),
  hurt: (c, o, t) => { tone(c, o, 'sine', 120, 50, t, 0.005, 0.7, 0.35); hiss(c, o, 'lowpass', 900, 200, 0.7, t, 0.005, 0.3, 0.2); },
  gong: (c, o, t) => {
    [[98, 0.5], [146.5, 0.25], [196.8, 0.18], [263, 0.1]].forEach(([f, p]) => tone(c, o, 'sine', f, f * 0.995, t, 0.02, p, 4.2));
    hiss(c, o, 'bandpass', 600, 300, 2, t, 0.01, 0.15, 0.8);
  },
  chime: (c, o, t) => [[880, 0.16], [1318.5, 0.1], [2217, 0.05]].forEach(([f, p], i) => tone(c, o, 'sine', f, f, t + i * 0.09, 0.005, p, 2.2)),
  lantern: (c, o, t) => { tone(c, o, 'sine', 587, 587, t, 0.01, 0.14, 1.2); tone(c, o, 'sine', 880, 880, t + 0.12, 0.01, 0.1, 1.4); },
  thread: (c, o, t) => [523, 659, 784, 1046].forEach((f, i) => tone(c, o, 'triangle', f, f, t + i * 0.06, 0.005, 0.12, 0.9)),
  roar: (c, o, t) => { tone(c, o, 'sawtooth', 70, 45, t, 0.15, 0.18, 1.2); hiss(c, o, 'lowpass', 500, 150, 1, t, 0.2, 0.3, 1.2); },
  step: (c, o, t) => hiss(c, o, 'lowpass', 400, 200, 0.7, t, 0.003, 0.05, 0.06),
};

export function sfx(name) {
  const bus = audioBus();
  if (!bus || !bus.on) return;
  const play = SOUNDS[name];
  if (play) play(bus.ctx, bus.out, bus.ctx.currentTime + 0.005);
}
