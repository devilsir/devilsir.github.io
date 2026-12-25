// =============================================================================
// engine/textures/extra.js — superfícies dos níveis novos:
//   rock      pedra de caverna (camadas, rachaduras, umidade)
//   soil      terra batida com pedrinhas e palha
//   cosmic    carpete de fliperama: planetas, rabiscos e confete neon no azul-escuro
//   terrazzo  piso de shopping polido com lascas coloridas
// Mesmo formato dos outros geradores: (S, rng, o) → { map, roughnessMap, normalMap }.
// =============================================================================
import { FBM, clamp, finish, surfaceCanvases, tri, wrapXY } from './util.js';

const rgb = (c, k = 1) => `rgb(${c.map((v) => clamp(v * k, 0, 255) | 0).join(',')})`;

export function rock(S, rng, { base = [112, 102, 90], wet = 0.3, layers = 9 } = {}) {
  const s = surfaceCanvases(S, S, rgb(base), 128, 215);
  const a = new FBM(rng, 3, 5);
  const b = new FBM(rng, 6, 5);
  const f = new FBM(rng, 22, 4);
  const ci = s.cc.getImageData(0, 0, S, S);
  const hi = s.hc.getImageData(0, 0, S, S);
  const ri = s.rc.getImageData(0, 0, S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    const u = x / S;
    const v = y / S;
    const n = a.sample(u, v);
    const m = b.sample(u, v);
    const g = f.sample(u, (v * 3) % 1) * 0.65 + f.sample((u * 3) % 1, (v * 5) % 1) * 0.35; // grão achatado, em camadas
    // camadas de sedimento tortas, de espessura irregular
    const st = 0.5 + 0.5 * Math.sin((v * layers + n * 3.4 + g * 0.5) * Math.PI * 2);
    // rachaduras finas e só em alguns trechos (contínuas demais viram mármore)
    const crack = (1 - Math.abs(m * 2 - 1)) ** 26 * clamp((n - 0.5) * 6, 0, 1);
    const k = 0.5 + st * 0.1 + n * 0.3 + g * 0.5 - crack * 0.4;
    const damp = clamp((n - 0.55) * 4, 0, 1) * wet;
    ci.data[i] = clamp(ci.data[i] * k * (1 - damp * 0.45), 0, 255);
    ci.data[i + 1] = clamp(ci.data[i + 1] * k * (1 - damp * 0.4), 0, 255);
    ci.data[i + 2] = clamp(ci.data[i + 2] * k * (1 - damp * 0.3), 0, 255);
    const h = clamp(30 + n * 80 + g * 110 + st * 18 - crack * 110, 0, 255);
    hi.data[i] = hi.data[i + 1] = hi.data[i + 2] = h;
    const r = clamp(225 - damp * 190, 0, 255);
    ri.data[i] = ri.data[i + 1] = ri.data[i + 2] = r;
  }
  s.cc.putImageData(ci, 0, 0);
  s.hc.putImageData(hi, 0, 0);
  s.rc.putImageData(ri, 0, 0);
  return finish(s, rng, { grime: 0.3, grain: 14, hNoise: 30, normal: 4.2, grimeScale: 5 });
}

export function soil(S, rng, { base = [104, 84, 58], straw = 1 } = {}) {
  const s = surfaceCanvases(S, S, rgb(base), 120, 238);
  const px = S / 512;
  for (let i = 0; i < 900; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = (0.8 + rng() * 3.4) * px;
    const k = 0.6 + rng() * 0.8;
    wrapXY(S, S, (ox, oy) => tri(s, (c) => { c.beginPath(); c.ellipse(x + ox, y + oy, r, r * (0.6 + rng() * 0.4), rng() * 3, 0, 7); c.fill(); }, rgb(base, k), `rgb(${150 + r * 14 | 0},0,0)`.replace(/,0,0\)/, `,${150 + r * 14 | 0},${150 + r * 14 | 0})`), null));
  }
  for (let i = 0; i < 260 * straw; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const a = rng() * 6.28;
    const l = (8 + rng() * 26) * px;
    tri(s, (c) => { c.lineWidth = (0.8 + rng()) * px; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }, `rgba(${200 + rng() * 40 | 0},${168 + rng() * 30 | 0},90,0.7)`, 'rgb(190,190,190)', null);
  }
  return finish(s, rng, { grime: 0.45, grain: 16, hNoise: 46, normal: 3, grimeScale: 3 });
}

const NEON = ['#ff3fa4', '#35e0ff', '#ffe14a', '#7dff5a', '#b06bff', '#ff8a2a'];

export function cosmic(S, rng, { base = '#0d1236' } = {}) {
  const s = surfaceCanvases(S, S, base, 110, 240);
  const px = S / 512;
  const at = (fn) => {
    const x = rng() * S;
    const y = rng() * S;
    const col = NEON[Math.floor(rng() * NEON.length)];
    wrapXY(S, S, (ox, oy) => fn(s.cc, x + ox, y + oy, col));
  };
  // rabiscos
  for (let i = 0; i < 12; i++) {
    const a = rng() * 6.28;
    const w = (3 + rng() * 5) * px;
    at((c, x, y, col) => {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.lineCap = 'round';
      c.beginPath();
      for (let t = 0; t <= 24; t++) {
        const q = t / 24;
        const X = x + Math.cos(a) * q * 92 * px + Math.cos(a + 1.57) * Math.sin(q * 15) * 9 * px;
        const Y = y + Math.sin(a) * q * 92 * px + Math.sin(a + 1.57) * Math.sin(q * 15) * 9 * px;
        if (t) c.lineTo(X, Y);
        else c.moveTo(X, Y);
      }
      c.stroke();
    });
  }
  // planetas com anel
  for (let i = 0; i < 7; i++) {
    const r = (13 + rng() * 20) * px;
    const tilt = rng() - 0.5;
    const ring = rng() < 0.6;
    const c2 = NEON[Math.floor(rng() * NEON.length)];
    at((c, x, y, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(10,8,40,0.4)';
      c.beginPath();
      c.arc(x + r * 0.35, y + r * 0.3, r * 0.82, 0, 7);
      c.fill();
      if (!ring) return;
      c.strokeStyle = c2;
      c.lineWidth = 3.4 * px;
      c.beginPath();
      c.ellipse(x, y, r * 1.75, r * 0.45, tilt, 0, 7);
      c.stroke();
    });
  }
  // triângulos, estrelas e confete
  for (let i = 0; i < 26; i++) {
    const r = (5 + rng() * 9) * px;
    const a = rng() * 6.28;
    const n = rng() < 0.5 ? 3 : 4;
    at((c, x, y, col) => {
      c.fillStyle = col;
      c.beginPath();
      for (let k = 0; k < n * 2; k++) {
        const q = a + (k / (n * 2)) * 6.283;
        const R = n === 3 ? (k % 2 ? r * 0.55 : r) : k % 2 ? r * 0.3 : r * 1.2;
        c.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R);
      }
      c.fill();
    });
  }
  for (let i = 0; i < 240; i++) at((c, x, y, col) => ((c.fillStyle = i % 3 ? 'rgba(220,225,255,0.7)' : col), c.fillRect(x, y, 2.2 * px, 2.2 * px)));
  return finish(s, rng, { grime: 0.3, grain: 26, hNoise: 90, normal: 1.6, rNoise: 14, grimeScale: 6 });
}

export function terrazzo(S, rng, { base = '#cfc8ba', chips = [[122, 108, 96], [88, 96, 96], [168, 120, 92], [225, 220, 208]], tile = 2, gloss = 46 } = {}) {
  const s = surfaceCanvases(S, S, base, 150, gloss);
  const px = S / 512;
  for (let i = 0; i < 1500; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = (1 + rng() * 5) * px;
    const c0 = chips[Math.floor(rng() * chips.length)];
    const pts = Array.from({ length: 5 }, (_, k) => [Math.cos((k / 5) * 6.28 + rng()) * r * (0.6 + rng() * 0.6), Math.sin((k / 5) * 6.28 + rng()) * r * (0.6 + rng() * 0.6)]);
    wrapXY(S, S, (ox, oy) => {
      s.cc.fillStyle = rgb(c0, 0.85 + rng() * 0.3);
      s.cc.beginPath();
      for (const [a, b] of pts) s.cc.lineTo(x + ox + a, y + oy + b);
      s.cc.fill();
    });
  }
  for (let k = 0; k < tile; k++) {
    const p = (k * S) / tile;
    tri(s, (c) => { c.fillRect(p, 0, 2.4 * px, S); c.fillRect(0, p, S, 2.4 * px); }, 'rgba(90,82,70,0.8)', 'rgb(110,110,110)', 'rgb(150,150,150)');
  }
  return finish(s, rng, { grime: 0.12, grain: 6, hNoise: 6, normal: 1.2, rNoise: 40, grimeScale: 3 });
}
