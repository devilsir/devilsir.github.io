// =============================================================================
// engine/textures/ceiling.js — forro de placas do teto (e posição dos painéis de luz)
// (extraído de textures.js)
// =============================================================================
import { finish, surfaceCanvases, tri } from './util.js';

// ---------------------------------------------------------------------------
// 3) Forro de placas acústicas — grade 5x5 por célula; a moldura da luminária
//    fica na coluna 2, linhas 2..3 (ver PANEL_OFFSET).
// ---------------------------------------------------------------------------
export const CEILING_TILES = 5;

/** Centro da luminária dentro da célula, como fração do tamanho da célula. */
export const PANEL_OFFSET = { x: 0.5, z: 0.4 };

export function ceiling(S, rng, o) {
  const W = S;
  const H = S;
  const s = surfaceCanvases(W, H, o.base || '#d6cfb3', 110, 235);
  const px = S / 512;
  const n = CEILING_TILES;
  const t = W / n;
  for (let ty = 0; ty < n; ty++) {
    for (let tx = 0; tx < n; tx++) {
      const x0 = tx * t;
      const y0 = ty * t;
      const tint = rng();
      s.cc.fillStyle = `rgba(${150 + tint * 40},${135 + tint * 35},${90 + tint * 30},${0.05 + rng() * 0.1})`;
      s.cc.fillRect(x0, y0, t, t);
      const specks = Math.floor((t * t) / (45 * px * px));
      for (let i = 0; i < specks; i++) {
        const sx = x0 + rng() * t;
        const sy = y0 + rng() * t;
        const a = rng() * Math.PI * 2;
        const l = (0.8 + rng() * 3.5) * px;
        s.cc.strokeStyle = `rgba(110,100,75,${0.18 + rng() * 0.3})`;
        s.cc.lineWidth = s.hc.lineWidth = (0.6 + rng() * 0.7) * px;
        s.hc.strokeStyle = 'rgba(40,40,40,0.7)';
        for (const k of [s.cc, s.hc]) {
          k.beginPath();
          k.moveTo(sx, sy);
          k.lineTo(sx + Math.cos(a) * l * 1.6, sy + Math.sin(a) * l * 1.6);
          k.stroke();
        }
      }
      if (rng() < (o.stains ?? 0.22)) {
        const sx = x0 + t * (0.25 + rng() * 0.5);
        const sy = y0 + t * (0.25 + rng() * 0.5);
        const r = t * (0.15 + rng() * 0.3);
        s.cc.save();
        s.cc.beginPath();
        s.cc.rect(x0, y0, t, t);
        s.cc.clip();
        for (let ring = 0; ring < 3; ring++) {
          const rr = r * (1 - ring * 0.25);
          const g = s.cc.createRadialGradient(sx, sy, rr * 0.75, sx, sy, rr);
          g.addColorStop(0, 'rgba(150,120,60,0.1)');
          g.addColorStop(0.9, 'rgba(120,90,40,0.32)');
          g.addColorStop(1, 'rgba(120,90,40,0)');
          s.cc.fillStyle = g;
          s.cc.beginPath();
          s.cc.arc(sx, sy, rr, 0, Math.PI * 2);
          s.cc.fill();
        }
        s.cc.restore();
      }
      if (o.missing && rng() < o.missing && !(tx === 2 && (ty === 2 || ty === 3))) {
        tri(s, (k) => k.fillRect(x0 + 2 * px, y0 + 2 * px, t - 4 * px, t - 4 * px), '#0c0b08', 'rgb(20,20,20)', 'rgb(255,255,255)');
      }
    }
  }
  if (o.panelFrame !== false) tri(s, (k) => k.fillRect(2 * t, 2 * t, t, 2 * t), '#8f8b80', 'rgb(170,170,170)', 'rgb(90,90,90)');
  const gw = 5 * px;
  for (let k = 0; k <= n; k++) {
    const p = k * t;
    tri(s, (c) => { c.fillRect(p - gw / 2, 0, gw, H); c.fillRect(0, p - gw / 2, W, gw); }, o.grid || '#b8b4a6', 'rgb(225,225,225)', 'rgb(95,95,95)');
    s.cc.fillStyle = 'rgba(60,55,40,0.3)';
    s.cc.fillRect(p + gw / 2, 0, 1.2 * px, H);
    s.cc.fillRect(0, p + gw / 2, W, 1.2 * px);
  }
  return finish(s, rng, { grime: 0.14, grain: 12, hNoise: 30, rNoise: 10, normal: 2.0, grimeScale: 3 });
}
