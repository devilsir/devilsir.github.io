// Textura de papel envelhecido gerada em Canvas (ladrilho 512px sem emenda).
// --paper-tex: fundo sépia do papel. --grain-tex: grão quase branco aplicado por cima de tudo (multiply).
import { rng } from './rng.js';

const N = 512;

function wrap(x, y, margin, fn) {
  const near = x < margin || y < margin || x > N - margin || y > N - margin;
  if (!near) return fn(0, 0);
  for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) fn(dx, dy);
}

function texture({ base, seed, noise, fibers, blotches }) {
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  const rand = rng(seed);

  g.fillStyle = base;
  g.fillRect(0, 0, N, N);

  // Manchas grandes (umidade, desgaste)
  for (let i = 0; i < blotches; i++) {
    const x = rand() * N, y = rand() * N, r = 40 + rand() * 150;
    const dark = rand() < 0.55, a = 0.04 + rand() * 0.07;
    wrap(x, y, N, (dx, dy) => {
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      gr.addColorStop(0, dark ? `rgba(110,85,50,${a})` : `rgba(255,248,225,${a})`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
    });
  }

  // Fibras do papel
  for (let i = 0; i < fibers; i++) {
    const x = rand() * N, y = rand() * N, len = 6 + rand() * 34, a = rand() * Math.PI;
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    const cx = (x + x2) / 2 + (rand() - 0.5) * 8, cy = (y + y2) / 2 + (rand() - 0.5) * 8;
    const dark = rand() < 0.6;
    g.strokeStyle = dark ? `rgba(80,60,35,${0.05 + rand() * 0.09})` : `rgba(255,252,240,${0.08 + rand() * 0.12})`;
    g.lineWidth = 0.4 + rand() * 0.9;
    wrap(x, y, 45, (dx, dy) => {
      g.beginPath();
      g.moveTo(x + dx, y + dy);
      g.quadraticCurveTo(cx + dx, cy + dy, x2 + dx, y2 + dy);
      g.stroke();
    });
  }

  // Grão fino
  const img = g.getImageData(0, 0, N, N);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * noise;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

export function applyPaper() {
  const root = document.documentElement.style;
  root.setProperty('--paper-tex', `url(${texture({ base: '#d4c098', seed: 7, noise: 16, fibers: 1400, blotches: 40 })})`);
  root.setProperty('--grain-tex', `url(${texture({ base: '#ffffff', seed: 9, noise: 26, fibers: 900, blotches: 24 })})`);
}
