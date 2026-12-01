// =============================================================================
// engine/textures/floors.js — superfícies de piso: carpete, concreto, metal/grade, madeira, asfalto
// (extraído de textures.js)
// =============================================================================
import { FBM, clamp, drawBaseboard, finish, heightToNormalCanvas, pick, smoothstep, surfaceCanvases, toTexture, tri, wrapX, wrapXY } from './util.js';

// ---------------------------------------------------------------------------
// 2) Carpete — patterns: none | hotel | office | confetti
// ---------------------------------------------------------------------------
export function carpet(S, rng, o) {
  const W = S;
  const H = S;
  const s = surfaceCanvases(W, H, o.base || '#8c7744', 128, 242);
  const px = S / 512;
  const dark = o.dark || [70, 58, 28];
  const light = o.light || [175, 155, 95];

  if (o.pattern === 'hotel') {
    const n = 4;
    const step = W / n;
    for (let i = -1; i <= n; i++) {
      for (let j = -1; j <= n; j++) {
        const cx = (i + 0.5) * step;
        const cy = (j + 0.5) * step;
        tri(s, (x) => {
          x.lineWidth = 3 * px;
          x.beginPath();
          x.moveTo(cx, cy - step / 2);
          x.lineTo(cx + step / 2, cy);
          x.lineTo(cx, cy + step / 2);
          x.lineTo(cx - step / 2, cy);
          x.closePath();
          x.stroke();
          x.beginPath();
          x.arc(cx, cy, step * 0.12, 0, Math.PI * 2);
          x.fill();
        }, o.ink || 'rgba(200,150,60,0.55)', 'rgba(170,170,170,0.5)', null);
        tri(s, (x) => { x.beginPath(); x.arc(cx, cy, step * 0.05, 0, Math.PI * 2); x.fill(); }, 'rgba(30,5,5,0.6)', null, null);
      }
    }
  } else if (o.pattern === 'office') {
    const n = o.tiles || 3;
    const t = W / n;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const horiz = (i + j) % 2 === 0;
        for (let k = 0; k < 22; k++) {
          const p = (k / 22) * t;
          tri(s, (x) => {
            if (horiz) x.fillRect(i * t, j * t + p, t, 1.2 * px);
            else x.fillRect(i * t + p, j * t, 1.2 * px, t);
          }, 'rgba(0,0,0,0.06)', 'rgba(90,90,90,0.4)', null);
        }
        tri(s, (x) => { x.lineWidth = 2 * px; x.strokeRect(i * t, j * t, t, t); }, 'rgba(0,0,0,0.2)', 'rgb(80,80,80)', null);
      }
    }
  } else if (o.pattern === 'confetti') {
    const pal = ['#ff5f7e', '#ffd23f', '#3bceac', '#6a4cff', '#ff8c42', '#ffffff'];
    for (let i = 0; i < 700; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const c = pick(rng, pal);
      const rot = rng() * Math.PI;
      wrapXY(W, H, (ox, oy) => {
        tri(s, (k) => {
          k.save();
          k.translate(x + ox, y + oy);
          k.rotate(rot);
          k.fillRect(-3 * px, -1.5 * px, 6 * px, 3 * px);
          k.restore();
        }, c, 'rgb(170,170,170)', 'rgb(150,150,150)');
      });
    }
  }

  // soft: carpete comercial de pelo curto (Nível 0) — fibras finas e densas, pouco ruído
  const soft = !!o.soft;
  const tufted = !!o.tufted;
  const fibers = tufted ? 0 : Math.floor((W * H) / ((soft ? 7 : 14) * px * px));
  for (let i = 0; i < fibers; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const a = rng() * Math.PI * 2;
    const l = (soft ? 0.8 + rng() * 1.8 : 1.5 + rng() * 3.5) * px;
    const isDark = rng() < 0.5;
    const c = isDark ? dark : light;
    s.cc.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${soft ? 0.06 + rng() * 0.14 : 0.1 + rng() * 0.22})`;
    s.cc.lineWidth = s.hc.lineWidth = (soft ? 0.5 + rng() * 0.5 : 0.6 + rng() * 0.8) * px;
    s.hc.strokeStyle = isDark ? 'rgba(60,60,60,0.35)' : 'rgba(210,210,210,0.35)';
    for (const k of [s.cc, s.hc]) {
      k.beginPath();
      k.moveTo(x, y);
      k.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      k.stroke();
    }
  }
  // loopPile: carpete comercial em "laçadas" — fileiras finas e regulares + pontinhos mesclados
  if (o.loopPile && !tufted) {
    const rowH = 3 * px;
    for (let y = 0, r = 0; y < H; y += rowH, r++) {
      tri(s, (k) => k.fillRect(0, y, W, rowH * 0.45), r % 2 ? 'rgba(40,30,10,0.05)' : 'rgba(255,250,230,0.035)', r % 2 ? 'rgba(80,80,80,0.25)' : 'rgba(170,170,170,0.2)', null);
    }
    const fl = Math.floor(((W * H) / (90 * px * px)) * (o.flecks ?? 0.5));
    const tones = o.fleckTones || ['rgba(120,96,52,0.35)', 'rgba(222,208,170,0.3)', 'rgba(150,128,80,0.3)'];
    for (let i = 0; i < fl; i++) {
      const x = rng() * W;
      const y = rng() * H;
      s.cc.fillStyle = pick(rng, tones);
      s.cc.fillRect(x, y, (1 + rng()) * px, (0.8 + rng() * 0.6) * px);
    }
  }
  const wetAmt = o.wet ?? 1;
  for (let i = 0; i < 7; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const r = (20 + rng() * 70) * px;
    const blobs = Array.from({ length: 5 }, () => [(rng() - 0.5) * r, (rng() - 0.5) * r, r * (0.3 + rng() * 0.6)]);
    wrapXY(W, H, (ox, oy) => {
      for (const [dx, dy, br] of blobs) {
        const bx = x + ox + dx;
        const by = y + oy + dy;
        const g = s.cc.createRadialGradient(bx, by, 0, bx, by, br);
        g.addColorStop(0, `rgba(20,15,5,${0.12 * wetAmt})`);
        g.addColorStop(1, 'rgba(20,15,5,0)');
        s.cc.fillStyle = g;
        s.cc.fillRect(bx - br, by - br, br * 2, br * 2);
        const gr = s.rc.createRadialGradient(bx, by, 0, bx, by, br);
        gr.addColorStop(0, `rgba(110,110,110,${0.5 * wetAmt})`);
        gr.addColorStop(1, 'rgba(110,110,110,0)');
        s.rc.fillStyle = gr;
        s.rc.fillRect(bx - br, by - br, br * 2, br * 2);
      }
    });
  }
  const big = new FBM(rng, 3, 5);
  const mid = new FBM(rng, 24, 3);
  const loopFreq = Math.round(S / 4);
  const tuft = tufted ? tuftField(W, H, rng, px, o) : null;
  const cImg = s.cc.getImageData(0, 0, W, H);
  const hImg = s.hc.getImageData(0, 0, W, H);
  const rImg = s.rc.getImageData(0, 0, W, H);
  const cd = cImg.data;
  const hd = hImg.data;
  const rd = rImg.data;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const i = (y * W + x) * 4;
      const wet = smoothstep(0.6, 0.76, big.sample(u, v)) * wetAmt;
      const n = mid.sample(u, v);
      if (tuft) {
        // pelo cortado: ponta do tufo clara, vão entre tufos escuro (sombra), fibras mescladas
        const h = tuft.h[y * W + x];
        const tt = tuft.tone[y * W + x];
        const mot = 0.88 + n * 0.24; // manchas de pisoteio / direção do pelo
        const kk = (0.8 + 0.28 * h) * mot * (1 - wet * 0.24);
        const fg = (rng() - 0.5) * 10;
        cd[i] = clamp(cd[i] * kk * tt[0] + fg, 0, 255);
        cd[i + 1] = clamp(cd[i + 1] * kk * tt[1] + fg * 0.9, 0, 255);
        cd[i + 2] = clamp(cd[i + 2] * kk * tt[2] + fg * 0.7, 0, 255);
        hd[i] = hd[i + 1] = hd[i + 2] = clamp(80 + h * 100 + (rng() - 0.5) * 22 + (n - 0.5) * 30 - wet * 20, 0, 255);
        rd[i] = rd[i + 1] = rd[i + 2] = clamp(rd[i] + (1 - h) * 10 - wet * 95 + (rng() - 0.5) * 12, 0, 255);
        continue;
      }
      const loops = Math.sin(u * loopFreq * Math.PI * 2) * Math.sin(v * loopFreq * Math.PI * 2 + (Math.floor(u * loopFreq) % 2) * 1.5);
      const gr = (rng() - 0.5) * (soft ? 12 : 30);
      const k = (soft ? 0.9 + n * 0.16 : 0.84 + n * 0.28) * (1 - wet * 0.24);
      cd[i] = clamp(cd[i] * k + gr, 0, 255);
      cd[i + 1] = clamp(cd[i + 1] * k + gr * 0.9, 0, 255);
      cd[i + 2] = clamp(cd[i + 2] * k + gr * 0.6, 0, 255);
      hd[i] = hd[i + 1] = hd[i + 2] = clamp(hd[i] + loops * (soft ? 14 : 22) + (rng() - 0.5) * (soft ? 34 : 60) + (n - 0.5) * 40 - wet * 20, 0, 255);
      rd[i] = rd[i + 1] = rd[i + 2] = clamp(rd[i] - wet * 95 + (rng() - 0.5) * 16, 0, 255);
    }
  }
  s.cc.putImageData(cImg, 0, 0);
  s.hc.putImageData(hImg, 0, 0);
  s.rc.putImageData(rImg, 0, 0);
  const height = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) height[i] = hd[i * 4] / 255;
  return {
    map: toTexture(s.color, { srgb: true }),
    roughnessMap: toTexture(s.rgh),
    normalMap: toTexture(heightToNormalCanvas(height, W, H, tufted ? 1.35 : soft ? 2.4 : 3.2, true)),
  };
}

/**
 * Campo de tufos de carpete de pelo cortado (Worley com repetição perfeita).
 * Cada tufo é uma cúpula (altura 1 no centro → 0 na borda) com um tom próprio:
 * a maioria na cor-base, alguns mais escuros/claros/avermelhados (fio mesclado).
 * @returns {{h: Float32Array, tone: Array<number[]>}}
 */
function tuftField(W, H, rng, px, o) {
  const n = Math.max(8, Math.round(W / ((o.tuft || 3.4) * px)));
  const cs = W / n;
  const m = Math.max(8, Math.round(H / cs));
  const csY = H / m;
  const cx = new Float32Array(n * m);
  const cy = new Float32Array(n * m);
  const ctone = [];
  const heather = o.heather || [[0.87, 0.85, 0.81], [1.08, 1.07, 1.04], [1.04, 0.97, 0.89], [0.94, 0.95, 0.92]];
  for (let j = 0; j < m; j++) {
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      cx[k] = (i + 0.2 + rng() * 0.6) * cs;
      cy[k] = (j + 0.2 + rng() * 0.6) * csY;
      const r = rng();
      const v = 0.96 + rng() * 0.08;
      const sp = o.speckle ?? 1; // carpete mesclado (berber de escritório): mais fios de outra cor
      const hz = r < 0.07 * sp ? heather[0] : r < 0.12 * sp ? heather[1] : r < 0.16 * sp ? heather[2] : r < 0.22 * sp ? heather[3] : null;
      ctone.push(hz ? hz.map((c) => c * v) : [v, v, v]);
    }
  }
  const h = new Float32Array(W * H);
  const tone = new Array(W * H);
  const R = cs * 0.78;
  for (let y = 0; y < H; y++) {
    const gj = Math.floor(y / csY);
    for (let x = 0; x < W; x++) {
      const gi = Math.floor(x / cs);
      let best = 1e9;
      let bk = 0;
      for (let dj = -1; dj <= 1; dj++) {
        const jj = (gj + dj + m) % m;
        const oy = gj + dj < 0 ? -H : gj + dj >= m ? H : 0;
        for (let di = -1; di <= 1; di++) {
          const ii = (gi + di + n) % n;
          const ox = gi + di < 0 ? -W : gi + di >= n ? W : 0;
          const k = jj * n + ii;
          const ddx = cx[k] + ox - x;
          const ddy = cy[k] + oy - y;
          const d = ddx * ddx + ddy * ddy;
          if (d < best) {
            best = d;
            bk = k;
          }
        }
      }
      const q = Math.sqrt(best) / R;
      h[y * W + x] = q >= 1 ? 0 : 1 - q * q;
      tone[y * W + x] = ctone[bk];
    }
  }
  return { h, tone };
}

// ---------------------------------------------------------------------------
// 4) Concreto
// ---------------------------------------------------------------------------
export function concrete(S, rng, o) {
  const W = S;
  const H = Math.round(S * (o.aspect || 1));
  const s = surfaceCanvases(W, H, o.base || '#8a877e', 128, 225);
  const px = S / 512;
  if (o.forms !== false) {
    for (let k = 0; k < 2; k++) tri(s, (c) => c.fillRect(0, (k * H) / 2, W, 1.5 * px), 'rgba(0,0,0,0.18)', 'rgb(90,90,90)', null);
    tri(s, (c) => c.fillRect(W / 2, 0, 1.5 * px, H), 'rgba(0,0,0,0.15)', 'rgb(90,90,90)', null);
  }
  if (o.ties !== false) {
    const rows = Math.max(2, Math.round(H / (W / 2)));
    for (let i = 0; i < 2; i++) for (let j = 0; j < rows; j++) {
      const x = (i + 0.5) * (W / 2);
      const y = (j + 0.5) * (H / rows);
      tri(s, (c) => { c.beginPath(); c.arc(x, y, 5 * px, 0, Math.PI * 2); c.fill(); }, 'rgba(30,30,28,0.55)', 'rgb(40,40,40)', 'rgb(250,250,250)');
    }
  }
  for (let i = 0; i < (o.cracks ?? 6); i++) {
    let x = rng() * W;
    let y = rng() * H;
    let a = rng() * Math.PI * 2;
    s.cc.lineWidth = s.hc.lineWidth = (0.8 + rng()) * px;
    s.cc.strokeStyle = 'rgba(25,22,18,0.55)';
    s.hc.strokeStyle = 'rgb(40,40,40)';
    const pts = [[x, y]];
    const steps = 20 + rng() * 40;
    for (let st = 0; st < steps; st++) {
      a += (rng() - 0.5) * 0.9;
      x += Math.cos(a) * 4 * px;
      y += Math.sin(a) * 4 * px;
      pts.push([x, y]);
    }
    for (const k of [s.cc, s.hc]) {
      k.beginPath();
      pts.forEach(([px2, py], i) => (i ? k.lineTo(px2, py) : k.moveTo(px2, py)));
      k.stroke();
    }
  }
  for (let i = 0; i < (o.streaks ?? 5); i++) {
    const x = rng() * W;
    const len = H * (0.2 + rng() * 0.6);
    const w = (3 + rng() * 10) * px;
    wrapX(W, (ox) => {
      const g = s.cc.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, 'rgba(40,35,25,0.25)');
      g.addColorStop(1, 'rgba(40,35,25,0)');
      s.cc.fillStyle = g;
      s.cc.fillRect(x + ox, 0, w, len);
    });
  }
  for (let i = 0; i < (o.spots ?? 8); i++) {
    const x = rng() * W;
    const y = rng() * H;
    const r = (10 + rng() * 50) * px;
    wrapXY(W, H, (ox, oy) => {
      const g = s.cc.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      g.addColorStop(0, o.spotColor || 'rgba(30,28,20,0.3)');
      g.addColorStop(1, 'rgba(30,28,20,0)');
      s.cc.fillStyle = g;
      s.cc.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      const gr = s.rc.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      gr.addColorStop(0, 'rgba(120,120,120,0.6)');
      gr.addColorStop(1, 'rgba(120,120,120,0)');
      s.rc.fillStyle = gr;
      s.rc.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
    });
  }
  const dots = Math.floor(W * H * 0.004);
  for (let i = 0; i < dots; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const r = (0.5 + rng() * 1.5) * px;
    const l = rng() < 0.5;
    tri(s, (c) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }, l ? 'rgba(220,215,200,0.25)' : 'rgba(20,20,15,0.3)', l ? 'rgb(170,170,170)' : 'rgb(80,80,80)', null);
  }
  drawBaseboard(s, o, px);
  return finish(s, rng, { wrapY: o.wrapY ?? true, grime: 0.32, grain: 14, hNoise: 40, rNoise: 30, damp: o.damp || 0, normal: 2.6, grimeScale: 3 });
}

// ---------------------------------------------------------------------------
// 6) Metal (painéis com rebites e ferrugem; ou grelha de piso)
// ---------------------------------------------------------------------------
export function metal(S, rng, o) {
  const W = S;
  const H = Math.round(S * (o.aspect || 1));
  const s = surfaceCanvases(W, H, o.base || '#5b5f5c', 128, 120);
  const px = S / 512;
  if (o.grate) {
    const n = 16;
    const t = W / n;
    const rows = Math.round(H / t);
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
      tri(s, (c) => c.fillRect(i * t + t * 0.18, j * t + t * 0.18, t * 0.64, t * 0.64), '#0d0e0d', 'rgb(10,10,10)', 'rgb(250,250,250)');
    }
  } else {
    const panelsX = o.panels || 2;
    const panelsY = Math.max(1, Math.round((H / W) * panelsX));
    const pw = W / panelsX;
    const ph = H / panelsY;
    for (let i = 0; i < panelsX; i++) for (let j = 0; j < panelsY; j++) {
      const x = i * pw;
      const y = j * ph;
      const v = 0.85 + rng() * 0.3;
      tri(s, (c) => c.fillRect(x + 2, y + 2, pw - 4, ph - 4), `rgba(${(90 * v) | 0},${(95 * v) | 0},${(92 * v) | 0},0.35)`, null, null);
      tri(s, (c) => { c.lineWidth = 3 * px; c.strokeRect(x, y, pw, ph); }, 'rgba(10,10,10,0.6)', 'rgb(70,70,70)', null);
      const nr = 6;
      for (let k = 0; k <= nr; k++) {
        for (const [rx, ry] of [[x + (k * pw) / nr, y + 8 * px], [x + (k * pw) / nr, y + ph - 8 * px], [x + 8 * px, y + (k * ph) / nr], [x + pw - 8 * px, y + (k * ph) / nr]]) {
          tri(s, (c) => { c.beginPath(); c.arc(rx, ry, 3 * px, 0, Math.PI * 2); c.fill(); }, 'rgba(150,150,145,0.6)', 'rgb(230,230,230)', null);
        }
      }
    }
  }
  const rustAmt = o.rust ?? 0.5;
  const rust = new FBM(rng, 4, 5);
  const cImg = s.cc.getImageData(0, 0, W, H);
  const rImg = s.rc.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const r = smoothstep(0.55 - rustAmt * 0.2, 0.75, rust.sample(x / W, y / W)) * rustAmt * 1.6;
    cImg.data[i] = clamp(cImg.data[i] * (1 - r) + 120 * r, 0, 255);
    cImg.data[i + 1] = clamp(cImg.data[i + 1] * (1 - r) + 58 * r, 0, 255);
    cImg.data[i + 2] = clamp(cImg.data[i + 2] * (1 - r) + 28 * r, 0, 255);
    rImg.data[i] = rImg.data[i + 1] = rImg.data[i + 2] = clamp(rImg.data[i] + r * 120, 0, 255);
  }
  s.cc.putImageData(cImg, 0, 0);
  s.rc.putImageData(rImg, 0, 0);
  return finish(s, rng, { wrapY: o.wrapY ?? true, grime: 0.3, grain: 12, hNoise: 12, rNoise: 40, normal: 2.6 });
}

// ---------------------------------------------------------------------------
// 8) Madeira (tábuas)
// ---------------------------------------------------------------------------
export function wood(S, rng, o) {
  const W = S;
  const H = Math.round(S * (o.aspect || 1));
  const s = surfaceCanvases(W, H, '#000', 128, 170);
  const base = o.base || [120, 82, 48];
  const planks = o.planks || 6;
  const pw = W / planks;
  for (let p = 0; p < planks; p++) {
    const v = 0.8 + rng() * 0.35;
    tri(s, (k) => k.fillRect(p * pw, 0, pw, H), `rgb(${(base[0] * v) | 0},${(base[1] * v) | 0},${(base[2] * v) | 0})`, null, null);
    const y0 = rng() * H;
    tri(s, (k) => k.fillRect(p * pw, y0, pw, 2), 'rgba(0,0,0,0.6)', 'rgb(60,60,60)', null);
    for (let l = 0; l < 14; l++) {
      const x0 = p * pw + rng() * pw;
      const amp = 2 + rng() * 6;
      const fr = 0.01 + rng() * 0.03;
      s.cc.strokeStyle = `rgba(40,22,10,${0.1 + rng() * 0.2})`;
      s.hc.strokeStyle = 'rgba(90,90,90,0.5)';
      s.cc.lineWidth = s.hc.lineWidth = 1 + rng() * 1.5;
      for (const k of [s.cc, s.hc]) {
        k.beginPath();
        for (let y = 0; y <= H; y += 6) {
          const x = x0 + Math.sin(y * fr + l) * amp;
          if (y === 0) k.moveTo(x, y);
          else k.lineTo(x, y);
        }
        k.stroke();
      }
    }
    if (rng() < 0.5) {
      const kx = p * pw + pw * (0.3 + rng() * 0.4);
      const ky = rng() * H;
      tri(s, (k) => { k.beginPath(); k.ellipse(kx, ky, pw * 0.08, pw * 0.14, 0, 0, Math.PI * 2); k.fill(); }, 'rgba(50,25,10,0.6)', 'rgb(100,100,100)', null);
    }
    tri(s, (k) => k.fillRect(p * pw, 0, 2, H), 'rgba(0,0,0,0.7)', 'rgb(40,40,40)', null);
  }
  return finish(s, rng, { grime: 0.2, grain: 8, hNoise: 10, normal: 2.0 });
}

// ---------------------------------------------------------------------------
// 10) Asfalto molhado
// ---------------------------------------------------------------------------
export function asphalt(S, rng, o) {
  const W = S;
  const H = S;
  const s = surfaceCanvases(W, H, o.base || '#2a2a2b', 128, 200);
  const px = S / 512;
  const n = Math.floor(W * H * 0.02);
  for (let i = 0; i < n; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const l = rng() < 0.5;
    const sz = (1 + rng() * 2) * px;
    tri(s, (c) => c.fillRect(x, y, sz, sz), l ? `rgba(10,10,10,${0.3 + rng() * 0.4})` : `rgba(120,118,110,${0.3 + rng() * 0.4})`, l ? 'rgb(90,90,90)' : 'rgb(180,180,180)', null);
  }
  const fbm = new FBM(rng, 3, 4);
  const cImg = s.cc.getImageData(0, 0, W, H);
  const rImg = s.rc.getImageData(0, 0, W, H);
  const hImg = s.hc.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const p = smoothstep(0.52, 0.6, fbm.sample(x / W, y / H)) * (o.wet ?? 1);
    cImg.data[i] *= 1 - p * 0.35;
    cImg.data[i + 1] *= 1 - p * 0.35;
    cImg.data[i + 2] *= 1 - p * 0.3;
    rImg.data[i] = rImg.data[i + 1] = rImg.data[i + 2] = rImg.data[i] * (1 - p * 0.92);
    hImg.data[i] = hImg.data[i + 1] = hImg.data[i + 2] = hImg.data[i] * (1 - p) + 128 * p;
  }
  s.cc.putImageData(cImg, 0, 0);
  s.rc.putImageData(rImg, 0, 0);
  s.hc.putImageData(hImg, 0, 0);
  return finish(s, rng, { grime: 0.25, grain: 10, hNoise: 40, rNoise: 20, normal: 3.0, grimeScale: 3 });
}
