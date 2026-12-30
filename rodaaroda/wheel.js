// A roda. O disco é desenhado uma vez só; ao girar, quem trabalha é a placa de vídeo
// (rotação por CSS), então a animação fica lisa mesmo em computador simples.
import { isFull, sfx } from './fx.js?v=20261229-falas';

const TAU = Math.PI * 2;
const mod = (v, n) => ((v % n) + n) % n;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const BULBS = 36;

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const mix = amount < 0 ? 0 : 255;
  const t = Math.abs(amount);
  const ch = (s) => Math.round(((n >> s) & 255) * (1 - t) + mix * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

export function createWheel(root, { segments, onSpin }) {
  const step = TAU / segments.length;
  const q = (sel) => root.querySelector(sel);
  const face = q('.wheel-face');
  const blur = q('.wheel-blur');
  const rim = q('.wheel-rim');
  const lights = q('.wheel-lights');
  const win = q('.wheel-win');
  const pointer = q('.wheel-pointer');
  const hub = q('.wheel-hub');

  let angle = 0;
  let size = 0;
  let raf = 0;
  let spinning = false;
  let enabled = false;
  let bend = 0;
  let lightMode = 'idle';
  let glow = null;
  let lastLights = 0;

  const indexAt = (a) => Math.floor(mod(-a, TAU) / step);
  const turn = () => {
    face.style.transform = `rotate(${angle}rad)`;
    if (blur.dataset.on) blur.style.transform = `rotate(${angle}rad)`;
  };

  function drawFace(c, px) {
    const g = c.getContext('2d');
    c.width = px; c.height = px;
    const R = px * 0.43;
    g.translate(px / 2, px / 2);
    segments.forEach((seg, i) => {
      const a0 = -Math.PI / 2 + i * step;
      const a1 = a0 + step;
      const special = seg.type === 'bankrupt';
      const paint = g.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
      paint.addColorStop(0, shade(seg.color, -0.55));
      paint.addColorStop(0.5, shade(seg.color, special ? 0.02 : -0.08));
      paint.addColorStop(0.86, shade(seg.color, special ? 0.12 : 0.13));
      paint.addColorStop(1, shade(seg.color, -0.28));
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a0, a1); g.closePath();
      g.fillStyle = paint; g.fill();

      // Brilho do esmalte numa borda, sombra na outra: cada casa parece uma peça encaixada.
      g.save(); g.clip();
      const mid = a0 + step / 2;
      const nx = -Math.sin(mid), ny = Math.cos(mid), w = R * step / 2;
      const bevel = g.createLinearGradient(-nx * w, -ny * w, nx * w, ny * w);
      bevel.addColorStop(0, 'rgba(255,255,255,.2)'); bevel.addColorStop(0.22, 'rgba(255,255,255,0)');
      bevel.addColorStop(0.78, 'rgba(0,0,0,0)'); bevel.addColorStop(1, 'rgba(0,0,0,.3)');
      g.fillStyle = bevel; g.fillRect(-R, -R, R * 2, R * 2);
      if (special) {
        g.strokeStyle = 'rgba(214,56,78,.5)'; g.lineWidth = px * 0.004;
        g.beginPath(); g.arc(0, 0, R * 0.965, a0 + 0.03, a1 - 0.03); g.stroke();
      }
      g.restore();
    });

    // Filetes dourados entre as casas.
    for (let i = 0; i < segments.length; i += 1) {
      g.save(); g.rotate(i * step);
      const line = g.createLinearGradient(0, -R, 0, 0);
      line.addColorStop(0, '#fff0bd'); line.addColorStop(0.5, '#cf9a35'); line.addColorStop(1, '#6d4710');
      g.fillStyle = line; g.fillRect(-px * 0.0024, -R, px * 0.0048, R);
      g.restore();
    }

    segments.forEach((seg, i) => {
      g.save();
      g.rotate((i + 0.5) * step);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const light = seg.type === 'loseTurn' || seg.value === 1000;
      const ink = light ? '#2a1a4a' : seg.type === 'bankrupt' ? '#ffb9c2' : '#fffaf0';
      const stack = (text, x, font, gap, top) => {
        g.font = `800 ${px * font}px "DM Sans", system-ui, sans-serif`;
        [...text].forEach((ch, k) => {
          const y = -(R * top) + k * px * gap;
          if (!light) { g.fillStyle = 'rgba(0,0,0,.42)'; g.fillText(ch, x + px * 0.0028, y + px * 0.004); }
          g.fillStyle = ink; g.fillText(ch, x, y);
        });
      };
      const words = String(seg.label).split(' ');
      if (words.length > 1) words.forEach((word, k) => stack(word, (k - (words.length - 1) / 2) * px * 0.054, 0.046, 0.045, 0.9));
      else if (seg.label.length > 4) stack(seg.label, 0, 0.052, 0.047, 0.885);
      else if (seg.label.length > 3) stack(seg.label, 0, 0.068, 0.057, 0.87);
      else stack(seg.label, 0, 0.078, 0.066, 0.855);
      g.restore();
    });

    // Pinos: são eles que batem na palheta.
    for (let i = 0; i < segments.length; i += 1) {
      const a = -Math.PI / 2 + i * step;
      const x = Math.cos(a) * R * 0.985, y = Math.sin(a) * R * 0.985, r = px * 0.0115;
      g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(x + r * 0.3, y + r * 0.5, r, 0, TAU); g.fill();
      const pin = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      pin.addColorStop(0, '#fffbe6'); pin.addColorStop(0.45, '#f0bf4c'); pin.addColorStop(1, '#7d5212');
      g.fillStyle = pin; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
  }

  function drawBlur(px) {
    if (!isFull()) { delete blur.dataset.on; blur.style.opacity = 0; return; }
    const half = Math.round(px / 2);
    const g = blur.getContext('2d');
    blur.width = half; blur.height = half;
    g.translate(half / 2, half / 2);
    const copies = 14;
    for (let i = 0; i < copies; i += 1) {
      g.save(); g.rotate((i / copies - 0.5) * step * 1.5);
      g.globalAlpha = 1 / (i + 1);
      g.drawImage(face, -half / 2, -half / 2, half, half);
      g.restore();
    }
    blur.dataset.on = '1';
  }

  function drawRim(px) {
    const g = rim.getContext('2d');
    rim.width = px; rim.height = px;
    const c = px / 2, R = px * 0.43;
    const ring = (inner, outer, fill) => { g.beginPath(); g.arc(c, c, outer, 0, TAU); g.arc(c, c, inner, 0, TAU, true); g.fillStyle = fill; g.fill(); };
    const metal = g.createConicGradient ? g.createConicGradient(-2.2, c, c) : g.createLinearGradient(0, 0, px, px);
    [[0, '#fff3c4'], [0.08, '#e9b949'], [0.2, '#8f5f17'], [0.33, '#f6d27a'], [0.46, '#a87220'], [0.6, '#5f3d0c'], [0.72, '#d9a63d'], [0.85, '#9a6a1c'], [1, '#fff3c4']].forEach(([s, col]) => metal.addColorStop(s, col));
    const lacquer = g.createRadialGradient(c, c, R, c, c, px * 0.49);
    lacquer.addColorStop(0, '#0a1140'); lacquer.addColorStop(0.5, '#1b2c92'); lacquer.addColorStop(1, '#070c2e');
    ring(R * 1.0, px * 0.492, lacquer);
    ring(R * 1.0, R * 1.022, metal);
    ring(px * 0.479, px * 0.494, metal);
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = px * 0.006;
    g.beginPath(); g.arc(c, c, R * 0.994, 0, TAU); g.stroke();

    // Luz do palco parada sobre a roda em movimento: é o que dá sensação de volume.
    g.save(); g.beginPath(); g.arc(c, c, R, 0, TAU); g.clip();
    const gloss = g.createRadialGradient(c - R * 0.45, c - R * 0.75, 0, c - R * 0.3, c - R * 0.4, R * 1.25);
    gloss.addColorStop(0, 'rgba(255,255,255,.3)'); gloss.addColorStop(0.4, 'rgba(255,255,255,.05)'); gloss.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gloss; g.fillRect(0, 0, px, px);
    const low = g.createLinearGradient(0, c, 0, c + R);
    low.addColorStop(0, 'rgba(3,5,24,0)'); low.addColorStop(1, 'rgba(3,5,24,.42)');
    g.fillStyle = low; g.fillRect(0, c, px, R);
    g.restore();
  }

  function makeGlow(px) {
    const s = Math.ceil(px * 0.07);
    const make = (core, halo) => {
      const c = document.createElement('canvas'); c.width = s; c.height = s;
      const g = c.getContext('2d');
      const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      r.addColorStop(0, core); r.addColorStop(0.17, core); r.addColorStop(0.24, halo); r.addColorStop(1, 'rgba(255,190,60,0)');
      g.fillStyle = r; g.fillRect(0, 0, s, s);
      return c;
    };
    glow = { size: s, on: make('#fff8dc', 'rgba(255,205,92,.62)'), dim: make('#c99b48', 'rgba(255,180,60,.12)') };
  }

  function drawLights(now = 0) {
    if (!glow) return;
    const g = lights.getContext('2d');
    const px = lights.width;
    g.clearRect(0, 0, px, px);
    for (let i = 0; i < BULBS; i += 1) {
      const a = (i / BULBS) * TAU - Math.PI / 2 + TAU / BULBS / 2;
      let on = i % 2 === 0;
      if (isFull()) {
        if (lightMode === 'spin') on = mod(i - Math.floor(now / 55), 6) < 3;
        else if (lightMode === 'win') on = Math.floor(now / 160) % 2 === i % 2;
        else on = Math.floor(now / 900) % 2 === i % 2;
      } else if (lightMode !== 'idle') on = true;
      const x = px / 2 + Math.cos(a) * px * 0.4585, y = px / 2 + Math.sin(a) * px * 0.4585;
      g.drawImage(on ? glow.on : glow.dim, x - glow.size / 2, y - glow.size / 2);
    }
  }

  function resize(force = false) {
    const css = root.clientWidth;
    if (!css) return;
    const px = Math.round(css * clamp(window.devicePixelRatio || 1, 1.5, 2));
    if (px === size && !force) return;
    size = px;
    drawFace(face, px);
    drawBlur(px);
    drawRim(px);
    lights.width = px; lights.height = px;
    makeGlow(px);
    drawLights(performance.now());
    turn();
  }

  // Um relógio só para lâmpadas; parado quando a página está escondida ou os efeitos são suaves.
  setInterval(() => {
    if (document.hidden || !isFull() || !size || !root.offsetParent) return;
    const now = performance.now();
    const pace = lightMode === 'idle' ? 900 : lightMode === 'win' ? 160 : 55;
    if (now - lastLights < pace) return;
    lastLights = now;
    drawLights(now);
  }, 55);

  function setLights(mode) { lightMode = mode; drawLights(performance.now()); }

  function plan(selected, direction = 1) {
    // Para em qualquer ponto da casa sorteada, sem encostar no pino.
    const inside = (0.5 + (Math.random() - 0.5) * 0.66) * step;
    const rest = mod(-(selected * step + inside), TAU);
    const here = mod(angle, TAU);
    const turns = (4 + Math.floor(Math.random() * 3)) * TAU;
    const delta = direction < 0 ? -(turns + mod(here - rest, TAU)) : turns + mod(rest - here, TAU);
    return { startAngle: angle, targetAngle: angle + delta, duration: 4300 + Math.random() * 900 };
  }

  function spin({ startAngle, targetAngle, duration, elapsedMs = 0 }) {
    cancelAnimationFrame(raf);
    const from = Number.isFinite(startAngle) ? startAngle : angle;
    const to = Number.isFinite(targetAngle) ? targetAngle : from;
    const total = clamp(Number(duration) || 4600, 900, 7000);
    const t0 = performance.now() - clamp(elapsedMs, 0, total - 1);
    const dir = Math.sign(to - from) || 1;
    spinning = true;
    win.classList.remove('is-on');
    root.classList.add('is-spinning');
    setLights('spin');
    sfx.whoosh();
    let lastPeg = Math.floor(from / step);
    let lastTick = 0;
    let prev = performance.now();
    return new Promise((resolve) => {
      const run = (now) => {
        const t = clamp((now - t0) / total, 0, 1);
        const k = 1 - Math.pow(1 - t, 3.3);
        angle = from + (to - from) * k;
        const speed = (Math.abs(to - from) * 3.3 * Math.pow(1 - t, 2.3)) / (total / 1000);
        turn();
        if (blur.dataset.on) blur.style.opacity = clamp((speed - 5) / 10, 0, 0.85);
        const peg = Math.floor(angle / step);
        const dt = Math.min(0.05, (now - prev) / 1000);
        prev = now;
        bend *= Math.exp(-dt * 16);
        if (peg !== lastPeg) {
          lastPeg = peg;
          bend = -dir * clamp(12 + speed * 1.2, 12, 24);
          if (now - lastTick > 42) { lastTick = now; sfx.tick(clamp(speed / 14, 0.15, 1)); }
        }
        pointer.style.transform = `translateX(-50%) rotate(${bend}deg)`;
        if (t < 1) { raf = requestAnimationFrame(run); return; }
        stop(to);
        resolve();
      };
      raf = requestAnimationFrame(run);
    });
  }

  function stop(at = angle) {
    cancelAnimationFrame(raf);
    raf = 0;
    angle = mod(at, TAU);
    spinning = false;
    bend = 0;
    pointer.style.transform = 'translateX(-50%)';
    blur.style.opacity = 0;
    root.classList.remove('is-spinning');
    turn();
    setLights('idle');
  }

  function showWin() {
    const i = indexAt(angle);
    win.style.transform = `rotate(${angle + (i + 0.5) * step}rad)`;
    win.classList.add('is-on');
  }

  // Arrastar e soltar gira a roda para o lado do gesto; um toque simples também vale.
  let drag = null;
  const angleOf = (e) => { const r = root.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  root.addEventListener('pointerdown', (e) => {
    if (!enabled || spinning || e.button) return;
    drag = { id: e.pointerId, last: angleOf(e), moved: 0, speed: 0, at: performance.now(), home: angle };
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    const now = performance.now();
    const a = angleOf(e);
    const d = mod(a - drag.last + Math.PI, TAU) - Math.PI;
    drag.last = a;
    drag.moved += d;
    drag.speed = drag.speed * 0.6 + (d / Math.max(0.008, (now - drag.at) / 1000)) * 0.4;
    drag.at = now;
    angle += d;
    turn();
  });
  const release = (e) => {
    if (drag?.id !== e.pointerId) return;
    const { moved, speed, home } = drag;
    drag = null;
    const tapped = Math.abs(moved) < 0.04;
    if (e.type === 'pointerup' && enabled && !spinning && (tapped || Math.abs(speed) > 0.6)) onSpin(tapped ? 1 : Math.sign(speed) || 1);
    else { angle = home; turn(); }
  };
  root.addEventListener('pointerup', release);
  root.addEventListener('pointercancel', release);
  // Teclado e leitor de tela chegam como clique sem ponteiro (detail 0); o toque já foi tratado acima.
  hub.addEventListener('click', (e) => { if (!e.detail && enabled) onSpin(1); });

  new ResizeObserver(() => resize()).observe(root);
  document.fonts?.load?.('800 40px "DM Sans"').then(() => resize(true)).catch(() => {});

  return {
    plan, spin, stop, showWin, setLights, indexAt,
    refresh: () => resize(true),
    clearWin: () => win.classList.remove('is-on'),
    setEnabled(on) { enabled = Boolean(on); hub.disabled = !on; root.classList.toggle('can-spin', enabled); },
    setAngle(a) { if (!spinning) { angle = Number(a) || 0; turn(); } },
    get angle() { return angle; },
    get spinning() { return spinning; },
  };
}
