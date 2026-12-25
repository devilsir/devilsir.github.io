// =============================================================================
// core/rewind.js — A fita rebobina: enquanto você joga, guarda os últimos ~9 s em
// quadrinhos pequenos; na tela "sinal perdido" eles correm para trás e depois
// tocam de novo, em laço, no cantinho de fita.
//   recordFrame(canvas, dt)  logo após o render (o buffer ainda vale), só jogando
//   startRewind() / stopRewind()  tela de morte
// Desliga junto com "Clarões e distorções fortes" (Opções): fica o último quadro.
// =============================================================================
import { rt, $ } from './runtime.js';
import { isTouch } from './renderer.js';
import { settings } from '../game/settings.js';

const W = 256;
const H = 144;
const FPS = isTouch() ? 4 : 7;
const KEEP = Math.round(FPS * 9);

const ring = []; // quadros reaproveitados
let n = 0; // quantos já foram gravados
let acc = 0;
let raf = 0;

function cover(k, src) {
  const ar = W / H;
  const sw = src.width / src.height > ar ? src.height * ar : src.width;
  const sh = sw / ar;
  k.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, W, H);
}

export function clearFrames() {
  n = 0;
  acc = 0;
}

export function recordFrame(src, dt) {
  if (rt.state !== 'playing' && rt.state !== 'struggle' && rt.state !== 'dying') return;
  acc -= dt;
  if (acc > 0) return;
  acc = 1 / FPS;
  const i = n % KEEP;
  if (!ring[i]) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    ring[i] = c;
  }
  try {
    cover(ring[i].getContext('2d'), src);
    ring[i].at = rt.gameTime;
    n++;
  } catch (e) {
    /* canvas indisponível */
  }
}

/** Quadros na ordem em que aconteceram. */
function frames() {
  const m = Math.min(n, KEEP);
  return Array.from({ length: m }, (_, k) => ring[(n - m + k) % KEEP]);
}

const clock = (s) => `SP ${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function startRewind() {
  stopRewind();
  const box = $('rewind');
  const list = frames();
  if (!box || list.length < FPS) return void box?.classList.remove('show');
  const cv = box.querySelector('canvas');
  cv.width = W;
  cv.height = H;
  const k = cv.getContext('2d');
  const lbl = box.querySelector('b');
  const tim = box.querySelector('span');
  box.classList.add('show');
  const back = list.length / (FPS * 3.2); // s rebobinando
  const fwd = list.length / FPS;
  const still = !settings.flashes;
  let t0 = 0;
  const draw = (now) => {
    t0 ||= now;
    const t = ((now - t0) / 1000) % (back + fwd + 1.4);
    const rew = t < back;
    let i = rew ? list.length - 1 - Math.floor((t / back) * list.length) : Math.floor((t - back) * FPS);
    if (still) i = list.length - 1;
    i = Math.max(0, Math.min(list.length - 1, i));
    k.drawImage(list[i], 0, 0);
    if (rew && !still) {
      // faixas de rebobinar
      for (let y = 0; y < 4; y++) {
        const yy = ((y * 41 + now * 0.35) % (H + 20)) - 10;
        k.drawImage(cv, 0, yy, W, 7, Math.sin(now * 0.05 + y) * 16, yy, W, 7);
        k.fillStyle = 'rgba(255,255,255,0.16)';
        k.fillRect(0, yy, W, 1.5);
      }
    } else if (t > back + fwd && !still) {
      // depois do último quadro: chuvisco
      for (let q = 0; q < 700; q++) {
        const g = Math.random() * 200;
        k.fillStyle = `rgba(${g},${g},${g},0.75)`;
        k.fillRect(Math.random() * W, Math.random() * H, 3, 2);
      }
    }
    const l = still ? '❚❚' : rew ? '◀◀ REBOBINANDO' : '▶ PLAY';
    if (lbl.textContent !== l) lbl.textContent = l;
    tim.textContent = clock(list[i].at || 0);
    if (!still) raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
}

export function stopRewind() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  $('rewind')?.classList.remove('show');
}
