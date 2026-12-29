// Som, voz, confete e o nível de efeitos. Nada aqui conhece as regras do jogo.

const read = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, String(value)); } catch {} };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const VOLUME_KEY = 'rodaARoda.volume.v1';
const VOICE_KEY = 'rodaARoda.voz.v1';
const EFFECTS_KEY = 'rodaARoda.efeitos.v1';

export const systemAsksLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const storedVolume = Number(read(VOLUME_KEY, 0.8));

export const prefs = {
  volume: Number.isFinite(storedVolume) ? clamp(storedVolume, 0, 1) : 0.8,
  lastVolume: 0.8,
  voice: read(VOICE_KEY, '1') !== '0',
  effects: read(EFFECTS_KEY, '') || (systemAsksLessMotion ? 'soft' : 'full'),
  effectsChosen: Boolean(read(EFFECTS_KEY, '')),
};
if (prefs.volume > 0) prefs.lastVolume = prefs.volume;

const listeners = new Set();
export const onPrefs = (fn) => { listeners.add(fn); fn(prefs); };
const announce = () => {
  document.documentElement.dataset.fx = prefs.effects;
  if (master) master.gain.value = prefs.volume;
  if (voiceEl) voiceEl.volume = prefs.volume;
  if (finalEl) finalEl.volume = prefs.volume;
  listeners.forEach((fn) => fn(prefs));
};

export const isFull = () => prefs.effects === 'full';
export function setVolume(value) {
  prefs.volume = clamp(Number(value) || 0, 0, 1);
  if (prefs.volume > 0) prefs.lastVolume = prefs.volume;
  write(VOLUME_KEY, prefs.volume);
  announce();
}
export const toggleMute = () => setVolume(prefs.volume > 0 ? 0 : prefs.lastVolume || 0.8);
export function setVoice(on) { prefs.voice = Boolean(on); write(VOICE_KEY, on ? '1' : '0'); if (!on) stopVoice(); announce(); }
export function setEffects(level) { prefs.effects = level === 'full' ? 'full' : 'soft'; prefs.effectsChosen = true; write(EFFECTS_KEY, prefs.effects); announce(); }

// ---------------------------------------------------------------- sons sintetizados
let ctx = null;
let master = null;
let noise = null;

function audioContext() {
  if (ctx) return ctx;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  ctx = new Ctx();
  master = ctx.createGain();
  master.gain.value = prefs.volume;
  const limiter = ctx.createDynamicsCompressor();
  master.connect(limiter).connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  return ctx;
}

function tone({ freq, to = freq, type = 'sine', at = 0, dur = 0.3, gain = 0.2, attack = 0.005, cut = 0 }) {
  const c = audioContext();
  if (!c || c.state !== 'running' || prefs.volume <= 0) return;
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let out = osc;
  if (cut) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; osc.connect(f); out = f; }
  out.connect(amp).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function hiss({ at = 0, dur = 0.05, gain = 0.2, freq = 2000, to = freq, q = 1, type = 'bandpass' }) {
  const c = audioContext();
  if (!c || c.state !== 'running' || prefs.volume <= 0) return;
  const t = c.currentTime + at;
  const src = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const amp = c.createGain();
  src.buffer = noise;
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(freq, t);
  if (to !== freq) filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(amp).connect(master);
  src.start(t, Math.random() * 0.7, dur + 0.05);
}

const BELLS = [659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98, 1760, 1975.53];
export const sfx = {
  tick(strength = 1) {
    hiss({ dur: 0.022, gain: 0.16 + 0.16 * strength, freq: 2600, q: 2.2 });
    tone({ freq: 1500, to: 700, type: 'triangle', dur: 0.03, gain: 0.05 + 0.05 * strength });
  },
  click() { tone({ freq: 620, to: 480, type: 'triangle', dur: 0.06, gain: 0.07 }); },
  whoosh() { hiss({ dur: 0.7, gain: 0.16, freq: 300, to: 1800, q: 0.8 }); },
  bell(step = 0) {
    const f = BELLS[Math.min(step, BELLS.length - 1)];
    tone({ freq: f, dur: 0.9, gain: 0.17 });
    tone({ freq: f * 2.01, dur: 0.5, gain: 0.05 });
    tone({ freq: f * 3.9, dur: 0.18, gain: 0.02 });
  },
  value() { tone({ freq: 523.25, dur: 0.35, gain: 0.12 }); tone({ freq: 783.99, at: 0.09, dur: 0.55, gain: 0.12 }); },
  miss() {
    tone({ freq: 146, to: 138, type: 'sawtooth', dur: 0.55, gain: 0.15, cut: 900 });
    tone({ freq: 155, to: 146, type: 'sawtooth', dur: 0.55, gain: 0.12, cut: 900 });
  },
  pass() { tone({ freq: 440, to: 294, type: 'triangle', dur: 0.4, gain: 0.15 }); },
  bankrupt() {
    [392, 349.2, 311.1, 196].forEach((f, i) => tone({ freq: f, to: f * (i === 3 ? 0.55 : 0.97), type: 'sawtooth', at: i * 0.24, dur: i === 3 ? 1.1 : 0.26, gain: 0.15, cut: 1100 }));
    hiss({ at: 0.7, dur: 0.9, gain: 0.14, freq: 500, to: 90, type: 'lowpass' });
  },
  hint() { tone({ freq: 880, dur: 0.4, gain: 0.09 }); tone({ freq: 1108.7, at: 0.07, dur: 0.5, gain: 0.09 }); },
  warn() { tone({ freq: 990, type: 'square', dur: 0.05, gain: 0.04, cut: 2400 }); },
  fanfare() {
    [[523.25, 0], [659.25, 0.12], [783.99, 0.24], [1046.5, 0.38]].forEach(([f, at], i) => {
      tone({ freq: f, type: 'sawtooth', at, dur: i === 3 ? 1.2 : 0.3, gain: 0.1, cut: 2600, attack: 0.02 });
      tone({ freq: f / 2, type: 'triangle', at, dur: i === 3 ? 1.2 : 0.3, gain: 0.1 });
    });
    for (let i = 0; i < 90; i += 1) hiss({ at: 0.35 + Math.pow(Math.random(), 1.4) * 2.1, dur: 0.03, gain: 0.05 + Math.random() * 0.06, freq: 900 + Math.random() * 1500, q: 1.4 });
  },
};

// ---------------------------------------------------------------- voz do apresentador
let voiceEl = null;
let finalEl = null;
let voiceToken = 0;
let voiceEnd = null;
const lastFile = new Map();
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

function voiceElement() {
  if (!voiceEl) { voiceEl = new Audio(); voiceEl.preload = 'none'; voiceEl.setAttribute('playsinline', ''); }
  return voiceEl;
}

// O primeiro toque libera o áudio (exigência do iPhone e do Chrome).
function unlock() {
  audioContext()?.resume?.();
  const el = voiceElement();
  if (el.currentSrc) return done();
  el.src = SILENCE;
  el.volume = 0.001;
  el.play().then(() => { el.volume = prefs.volume; done(); }).catch(() => {});
}
function done() { ['pointerdown', 'keydown'].forEach((name) => document.removeEventListener(name, unlock, true)); }
['pointerdown', 'keydown'].forEach((name) => document.addEventListener(name, unlock, true));

export function pickVoice(voices, kind) {
  const entry = voices?.[kind];
  if (!entry?.files?.length || Math.random() > (entry.chance ?? 1)) return '';
  const fresh = entry.files.filter((file) => file !== lastFile.get(kind));
  const pool = fresh.length ? fresh : entry.files;
  const file = pool[Math.floor(Math.random() * pool.length)];
  lastFile.set(kind, file);
  return `./assets/audio/${file}`;
}

export function playVoice(src, { onStart, onEnd } = {}) {
  if (!src || !prefs.voice || prefs.volume <= 0) return;
  stopVoice();
  const token = ++voiceToken;
  const el = voiceElement();
  const finish = () => { if (token !== voiceToken) return; voiceEnd = null; onEnd?.(); };
  voiceEnd = onEnd;
  el.onended = finish;
  el.onerror = finish;
  el.src = new URL(src, location.href).href;
  el.volume = prefs.volume;
  el.play().then(() => { if (token === voiceToken) onStart?.(); }).catch(finish);
}

export function stopVoice() {
  voiceToken += 1;
  if (voiceEl && !voiceEl.paused) voiceEl.pause();
  const end = voiceEnd;
  voiceEnd = null;
  end?.();
}

export function playFinal(src, { onEnd } = {}) {
  stopFinal();
  if (!src || prefs.volume <= 0) return;
  finalEl = new Audio(src);
  finalEl.setAttribute('playsinline', '');
  finalEl.volume = prefs.volume;
  finalEl.onended = () => onEnd?.();
  finalEl.play().catch(() => {});
}
export function stopFinal() { if (finalEl) { finalEl.pause(); finalEl.removeAttribute('src'); finalEl = null; } }

// ---------------------------------------------------------------- confete
const PAPER = ['#f4c13d', '#ffe9a8', '#fffaf0', '#3d6bff', '#d3213f', '#17a673'];
let canvas = null;
let pieces = [];
let frame = 0;
let last = 0;

export function confetti({ x = 0.5, y = 0.35, count = 130, spread = 1 } = {}) {
  if (!isFull()) return;
  if (!canvas) { canvas = document.createElement('canvas'); canvas.className = 'confetti'; canvas.setAttribute('aria-hidden', 'true'); }
  if (!canvas.isConnected) document.body.append(canvas);
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  for (let i = 0; i < count && pieces.length < 320; i += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.95 * spread;
    const speed = 380 + Math.random() * 620;
    pieces.push({
      x: x * innerWidth, y: y * innerHeight, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      w: 5 + Math.random() * 6, h: 8 + Math.random() * 9, spin: Math.random() * 6, vs: (Math.random() - 0.5) * 9,
      tilt: Math.random() * 6, vt: 4 + Math.random() * 7, sway: Math.random() * 6, color: PAPER[i % PAPER.length], life: 3.4 + Math.random() * 1.6,
    });
  }
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(fall); }
}

function fall(now) {
  const dt = Math.min(0.04, (now - last) / 1000);
  last = now;
  const c = canvas.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvas.width, canvas.height);
  pieces = pieces.filter((p) => (p.life -= dt) > 0 && p.y < canvas.height + 30);
  for (const p of pieces) {
    p.vx *= 1 - 1.5 * dt;
    p.vy = Math.min(170, p.vy * (1 - 1.1 * dt) + 620 * dt);
    p.sway += dt * 3;
    p.x += (p.vx + Math.sin(p.sway) * 42) * dt;
    p.y += p.vy * dt;
    p.spin += p.vs * dt;
    p.tilt += p.vt * dt;
    const flat = Math.cos(p.tilt);
    c.setTransform(Math.cos(p.spin), Math.sin(p.spin), -Math.sin(p.spin) * flat, Math.cos(p.spin) * flat, p.x, p.y);
    c.globalAlpha = Math.min(1, p.life);
    c.fillStyle = p.color;
    c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    if (flat > 0.55) { c.globalAlpha *= 0.35; c.fillStyle = '#fff'; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h / 3); }
  }
  c.globalAlpha = 1;
  if (pieces.length) frame = requestAnimationFrame(fall);
  else { frame = 0; canvas.remove(); }
}
export function clearConfetti() { pieces = []; }

announce();
