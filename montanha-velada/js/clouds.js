// Nuvens auspiciosas (estilo xiangyun): lóbulos redondos dourados com contorno sépia,
// espirais desenhadas dentro de cada lóbulo e uma cauda fina. Flutuam devagar.
import { rng } from './rng.js';

const f = (n) => n.toFixed(1);

function spiral(cx, cy, r, dir, turns = 1.35) {
  let d = '';
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = dir * (t * turns * Math.PI * 2) + Math.PI;
    const rr = r * (1 - t * 0.78);
    d += `${i ? ' L' : 'M'}${f(cx + Math.cos(a) * rr)},${f(cy + Math.sin(a) * rr)}`;
  }
  return d;
}

function cloud(rand) {
  const n = 4 + Math.floor(rand() * 4);
  const base = 170;
  const lobes = [];
  let x = 70;
  for (let i = 0; i < n; i++) {
    const r = 22 + Math.sin(((i + 0.5) / n) * Math.PI) * (34 + rand() * 30);
    lobes.push([x, base - r * 0.6, r]);
    x += r * 1.15 + rand() * 8;
  }
  const W = x + 40;
  const foot = `<ellipse cx="${f(W / 2)}" cy="${base + 6}" rx="${f(W / 2 - 40)}" ry="20"/>`;
  const shapes = lobes.map(([cx, cy, r]) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"/>`).join('') + foot;
  const curls = lobes.filter((l) => l[2] > 30)
    .map(([cx, cy, r], i) => `<path d="${spiral(cx + r * 0.1, cy + r * 0.1, r * 0.62, i % 2 ? 1 : -1)}"/>`).join('');
  const dir = rand() < 0.5;
  const tx = dir ? W - 30 : 30, tail = dir ? 1 : -1;
  const tailD = `M${f(tx)},${base + 10} C${f(tx + tail * 90)},${base + 20} ${f(tx + tail * 120)},${base - 30} ${f(tx + tail * 200)},${base - 6}`;
  return {
    W: W + 220, H: 250,
    markup: `<g transform="translate(110,20)">
      <path d="${tailD}" fill="none" stroke="#9a7a3e" stroke-width="5" stroke-linecap="round"/>
      <g fill="#9a7a3e" stroke="#9a7a3e" stroke-width="10">${shapes}</g>
      <g fill="#e8d6a3">${shapes}</g>
      <g fill="none" stroke="#a8874a" stroke-width="3.5" stroke-linecap="round" opacity=".85">${curls}</g>
    </g>`,
  };
}

export function buildClouds() {
  document.querySelectorAll('.xiangyun').forEach((box) => {
    const rand = rng(+box.dataset.seed || 1);
    const count = +box.dataset.count || 3;
    for (let i = 0; i < count; i++) {
      const c = cloud(rand);
      const el = document.createElement('div');
      el.className = 'cloud';
      el.style.left = `${(i / count) * 100 + (rand() - 0.5) * 14 - 6}%`;
      el.style.bottom = `${(rand() * 55).toFixed(0)}%`;
      el.style.width = `${(14 + rand() * 16).toFixed(1)}vw`;
      el.style.setProperty('--dur', `${(34 + rand() * 30).toFixed(0)}s`);
      el.style.setProperty('--delay', `${(-rand() * 30).toFixed(0)}s`);
      el.style.setProperty('--sway', `${(3 + rand() * 5).toFixed(1)}vw`);
      el.innerHTML = `<svg viewBox="0 0 ${f(c.W)} ${c.H}" aria-hidden="true">${c.markup}</svg>`;
      box.append(el);
    }
  });
}
