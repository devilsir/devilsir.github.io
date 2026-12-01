// =============================================================================
// engine/textures/walls.js — superfícies de parede: papel de parede, tijolo, azulejo, estantes de livros, pintura
// (extraído de textures.js)
// =============================================================================
import { clamp, drawBaseboard, finish, gray, pick, surfaceCanvases, tri, wrapX } from './util.js';

// ---------------------------------------------------------------------------
// 1) Papel de parede — patterns: diamond (Level 0) | damask | stripes | confetti
// ---------------------------------------------------------------------------
export function wallpaper(S, rng, o) {
  const W = S;
  const H = Math.round(S * (o.aspect || 2));
  const s = surfaceCanvases(W, H, o.base || '#cdbb6c', 128, 222);
  const px = S / 512;
  const ink = o.ink || 'rgba(150,128,50,0.16)';
  const cols = o.cols || 6;
  const colW = W / cols;

  if (o.pattern === 'stripes') {
    const pal = o.palette || ['#e86a92', '#f7d154', '#6ac4e8', '#8be86a'];
    for (let c = 0; c < cols * 2; c++) tri(s, (x) => x.fillRect((c * W) / (cols * 2), 0, W / (cols * 2) - 3 * px, H), pal[c % pal.length], null, null);
  } else if (o.pattern === 'confetti') {
    const pal = o.palette || ['#ff5f7e', '#ffd23f', '#3bceac', '#6a4cff', '#ff8c42'];
    for (let i = 0; i < 260; i++) {
      const x = rng() * W;
      const y = rng() * H * 0.92;
      const r = (4 + rng() * 10) * px;
      const col = pick(rng, pal);
      const circle = rng() < 0.5;
      wrapX(W, (ox) => {
        s.cc.fillStyle = col;
        s.cc.beginPath();
        if (circle) s.cc.arc(x + ox, y, r, 0, Math.PI * 2);
        else {
          s.cc.moveTo(x + ox, y - r);
          s.cc.lineTo(x + ox + r, y + r);
          s.cc.lineTo(x + ox - r, y + r);
        }
        s.cc.fill();
      });
    }
  }

  for (let c = 0; c < cols; c++) {
    const x0 = c * colW;
    const motifH = colW * 1.2;
    const offset = c % 2 === 0 ? 0 : motifH / 2;
    if (o.pattern === 'chevron') {
      // colunas de "setas" empilhadas (papel de parede clássico do Nível 0)
      tri(s, (x) => { x.fillRect(x0, 0, 1.2 * px, H); x.fillRect(x0 + 3.5 * px, 0, 0.8 * px, H); }, ink, 'rgba(160,160,160,0.6)', null);
      const step = colW * 0.55;
      const off = c % 2 ? step / 2 : 0;
      for (let y = -step + off; y < H + step; y += step) {
        const cx = x0 + colW / 2;
        for (const [k, lw] of [[0, 2.2], [0.32, 1.3]]) {
          const yy = y + step * k;
          tri(s, (x) => {
            x.lineWidth = lw * px;
            x.beginPath();
            x.moveTo(x0 + colW * 0.16, yy + step * 0.42);
            x.lineTo(cx, yy);
            x.lineTo(x0 + colW * 0.84, yy + step * 0.42);
            x.stroke();
          }, ink, 'rgba(150,150,150,0.55)', null);
        }
        tri(s, (x) => { x.beginPath(); x.arc(cx, y + step * 0.8, 1.6 * px, 0, Math.PI * 2); x.fill(); }, ink, null, null);
      }
    } else if (o.pattern === 'diamond' || !o.pattern) {
      tri(s, (x) => { x.fillRect(x0, 0, 1.5 * px, H); x.fillRect(x0 + 4 * px, 0, 1 * px, H); }, ink, 'rgba(160,160,160,0.6)', null);
      for (let y = -motifH + offset; y < H + motifH; y += motifH) {
        const cx = x0 + colW / 2;
        const cy = y + motifH / 2;
        const rx = colW * 0.26;
        const ry = motifH * 0.32;
        tri(s, (x) => {
          x.lineWidth = 1.6 * px;
          x.beginPath();
          x.moveTo(cx, cy - ry);
          x.lineTo(cx + rx, cy);
          x.lineTo(cx, cy + ry);
          x.lineTo(cx - rx, cy);
          x.closePath();
          x.stroke();
        }, ink, 'rgba(150,150,150,0.55)', null);
      }
    } else if (o.pattern === 'damask') {
      tri(s, (x) => x.fillRect(x0, 0, 2 * px, H), ink, 'rgba(150,150,150,0.5)', null);
      for (let y = -motifH + offset; y < H + motifH; y += motifH) {
        const cx = x0 + colW / 2;
        const cy = y + motifH / 2;
        const r = colW * 0.3;
        tri(s, (x) => {
          x.beginPath();
          for (let k = 0; k < 4; k++) {
            const a = (k * Math.PI) / 2;
            x.ellipse(cx + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.6, r * 0.22, r * 0.38, a, 0, Math.PI * 2);
          }
          x.fill();
          x.lineWidth = 2 * px;
          x.beginPath();
          x.moveTo(cx, cy - r * 1.4);
          x.bezierCurveTo(cx + r, cy - r, cx - r, cy + r, cx, cy + r * 1.4);
          x.moveTo(cx, cy - r * 1.4);
          x.bezierCurveTo(cx - r, cy - r, cx + r, cy + r, cx, cy + r * 1.4);
          x.stroke();
        }, ink, 'rgba(165,165,165,0.6)', 'rgba(170,170,170,0.5)');
      }
    }
  }

  for (let k = 0; k < 3; k++) {
    const sx = (k * W) / 3 + 1;
    tri(s, (x) => x.fillRect(sx - px, 0, 1.4 * px, H), 'rgba(60,50,20,0.18)', 'rgb(95,95,95)', null);
  }
  for (let i = 0; i < (o.scuffs ?? 24); i++) {
    const x = rng() * W;
    const y = H * (0.35 + rng() * 0.35);
    const rx = (6 + rng() * 26) * px;
    const ry = (2 + rng() * 10) * px;
    const dark = rng() < 0.6;
    const a = dark ? 0.04 + rng() * 0.07 : 0.04 + rng() * 0.06;
    const rot = rng() * Math.PI;
    wrapX(W, (ox) => {
      s.cc.fillStyle = dark ? `rgba(60,50,20,${a})` : `rgba(255,250,220,${a})`;
      s.cc.beginPath();
      s.cc.ellipse(x + ox, y, rx, ry, rot, 0, Math.PI * 2);
      s.cc.fill();
    });
  }
  for (let i = 0; i < (o.leaks ?? 3); i++) {
    const x = rng() * W;
    const len = H * (0.15 + rng() * 0.35);
    const w = (2 + rng() * 5) * px;
    wrapX(W, (ox) => {
      const g = s.cc.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, 'rgba(110,90,35,0.2)');
      g.addColorStop(1, 'rgba(110,90,35,0)');
      s.cc.fillStyle = g;
      s.cc.fillRect(x + ox, 0, w, len);
    });
  }
  drawBaseboard(s, o, px);
  return finish(s, rng, { wrapY: false, damp: o.damp ?? 1, grime: o.grime ?? 0.2, normal: 2.2 });
}

// ---------------------------------------------------------------------------
// 5) Tijolos
// ---------------------------------------------------------------------------
export function brick(S, rng, o) {
  const W = S;
  const H = Math.round(S * (o.aspect || 1));
  const s = surfaceCanvases(W, H, o.mortar || '#5d574d', 60, 240);
  const rows = o.rows || Math.round((H / W) * 10);
  const bh = H / rows;
  const perRow = o.perRow || 4;
  const bw = W / perRow;
  const m = Math.max(2, S / 160);
  const base = o.base || [112, 52, 38];
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? bw / 2 : 0;
    for (let i = -1; i <= perRow; i++) {
      const x = i * bw + off;
      const v = 0.75 + rng() * 0.45;
      const col = `rgb(${(base[0] * v) | 0},${(base[1] * v) | 0},${(base[2] * v) | 0})`;
      tri(s, (c) => c.fillRect(x + m / 2, r * bh + m / 2, bw - m, bh - m), col, gray(150 + rng() * 40), gray(200 + rng() * 40));
      if (rng() < 0.15) {
        const cx = x + rng() * bw;
        const cy = r * bh + rng() * bh;
        tri(s, (c) => { c.beginPath(); c.arc(cx, cy, bh * 0.25, 0, Math.PI * 2); c.fill(); }, 'rgba(60,40,30,0.6)', 'rgb(90,90,90)', null);
      }
    }
  }
  const g = s.cc.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(10,8,5,0.35)');
  g.addColorStop(0.3, 'rgba(10,8,5,0)');
  s.cc.fillStyle = g;
  s.cc.fillRect(0, 0, W, H);
  return finish(s, rng, { wrapY: o.wrapY ?? false, grime: 0.35, grain: 16, hNoise: 26, damp: o.damp ?? 0.6, normal: 3.2 });
}

// ---------------------------------------------------------------------------
// 7) Azulejos / cerâmica
// ---------------------------------------------------------------------------
export function tiles(S, rng, o) {
  const W = S;
  const H = Math.round(S * (o.aspect || 1));
  const s = surfaceCanvases(W, H, o.grout || '#b9c2c2', 70, 200);
  const n = o.count || 8;
  const t = W / n;
  const g = Math.max(1.5, (S / 512) * 3 * (o.groutW || 1));
  const rowsN = Math.round(H / t);
  const jit = o.jitter ?? 0.05;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < rowsN; j++) {
      let c = o.color || [228, 240, 240];
      if (o.checker && (i + j) % 2) c = o.checker;
      const v = 1 - jit + rng() * jit * 2;
      const col = `rgb(${clamp(c[0] * v, 0, 255) | 0},${clamp(c[1] * v, 0, 255) | 0},${clamp(c[2] * v, 0, 255) | 0})`;
      tri(s, (k) => k.fillRect(i * t + g / 2, j * t + g / 2, t - g, t - g), col, 'rgb(150,150,150)', gray((o.gloss ?? 40) + rng() * 20));
      tri(s, (k) => k.fillRect(i * t + g / 2, j * t + g / 2, t - g, g), 'rgba(255,255,255,0.25)', 'rgb(165,165,165)', null);
    }
  }
  drawBaseboard(s, o, S / 512);
  return finish(s, rng, { wrapY: o.wrapY ?? true, grime: o.grime ?? 0.12, grain: 6, hNoise: 6, rNoise: 14, damp: o.damp || 0, normal: 2.4, grimeScale: 3 });
}

// ---------------------------------------------------------------------------
// 9) Estantes de livros (paredes dos Arquivos)
// ---------------------------------------------------------------------------
export function books(S, rng, o) {
  const W = S;
  const H = Math.round(S * (o.aspect || 2));
  const s = surfaceCanvases(W, H, '#1a120b', 40, 200);
  const shelves = o.shelves || Math.round((H / W) * 3.2);
  const sh = H / shelves;
  const board = sh * 0.08;
  const pal = [[92, 26, 22], [28, 52, 34], [40, 36, 70], [96, 70, 40], [60, 20, 40], [120, 96, 60], [30, 30, 30], [140, 120, 90]];
  for (let r = 0; r < shelves; r++) {
    const y0 = r * sh;
    tri(s, (k) => k.fillRect(0, y0 + sh - board, W, board), '#5a3a20', 'rgb(220,220,220)', 'rgb(170,170,170)');
    let x = W * 0.025;
    while (x < W * 0.975) {
      const bw = W * (0.018 + rng() * 0.035);
      if (rng() < 0.05) {
        x += bw * 2;
        continue;
      }
      const bhgt = (sh - board) * (0.68 + rng() * 0.28);
      const c = pick(rng, pal);
      const v = 0.7 + rng() * 0.5;
      const lean = rng() < 0.06;
      const col = `rgb(${clamp(c[0] * v, 0, 255) | 0},${clamp(c[1] * v, 0, 255) | 0},${clamp(c[2] * v, 0, 255) | 0})`;
      const by = y0 + sh - board - bhgt;
      const bx = x;
      tri(s, (k) => {
        k.save();
        if (lean) {
          k.translate(bx, y0 + sh - board);
          k.rotate(-0.15);
          k.fillRect(0, -bhgt, bw, bhgt);
        } else k.fillRect(bx, by, bw - 1, bhgt);
        k.restore();
      }, col, gray(150 + rng() * 60), 'rgb(200,200,200)');
      if (!lean && rng() < 0.6) {
        tri(s, (k) => { k.fillRect(bx, by + bhgt * 0.12, bw - 1, 2); k.fillRect(bx, by + bhgt * 0.82, bw - 1, 2); }, 'rgba(210,170,80,0.7)', null, 'rgb(90,90,90)');
      }
      x += bw;
    }
    const g = s.cc.createLinearGradient(0, y0, 0, y0 + sh * 0.25);
    g.addColorStop(0, 'rgba(0,0,0,0.6)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    s.cc.fillStyle = g;
    s.cc.fillRect(0, y0, W, sh * 0.25);
  }
  tri(s, (k) => { k.fillRect(0, 0, W * 0.025, H); k.fillRect(W * 0.975, 0, W * 0.025, H); }, '#4a2f18', 'rgb(230,230,230)', 'rgb(170,170,170)');
  return finish(s, rng, { wrapY: false, grime: 0.25, grain: 8, hNoise: 8, normal: 3.0 });
}

// ---------------------------------------------------------------------------
// 11) Pintura lisa (escritório, hospital, casa) com faixa opcional
// ---------------------------------------------------------------------------
export function paint(S, rng, o) {
  const W = S;
  const H = Math.round(S * (o.aspect || 1));
  const s = surfaceCanvases(W, H, o.base || '#d9d4c4', 128, 200);
  const px = S / 512;
  for (let i = 0; i < (o.streaks ?? 120); i++) {
    const x = rng() * W;
    const w = (8 + rng() * 30) * px;
    const dark = rng() < 0.5;
    tri(s, (c) => c.fillRect(x, 0, w, H), dark ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.02)', dark ? 'rgba(100,100,100,0.08)' : 'rgba(160,160,160,0.08)', null);
  }
  if (o.stripe) {
    const y = H * (1 - o.stripe.y);
    const h = H * o.stripe.h;
    tri(s, (c) => c.fillRect(0, y - h / 2, W, h), o.stripe.color, 'rgb(170,170,170)', 'rgb(120,120,120)');
  }
  for (let i = 0; i < (o.scuffs ?? 20); i++) {
    const x = rng() * W;
    const y = H * (0.5 + rng() * 0.45);
    const a = 0.03 + rng() * 0.06;
    const rx = (10 + rng() * 30) * px;
    const ry = (2 + rng() * 6) * px;
    const rot = rng();
    wrapX(W, (ox) => {
      s.cc.fillStyle = `rgba(40,35,30,${a})`;
      s.cc.beginPath();
      s.cc.ellipse(x + ox, y, rx, ry, rot, 0, Math.PI * 2);
      s.cc.fill();
    });
  }
  drawBaseboard(s, o, px);
  return finish(s, rng, { wrapY: o.wrapY ?? false, grime: o.grime ?? 0.15, grain: 7, hNoise: 10, damp: o.damp ?? 0.4, normal: 1.6 });
}
