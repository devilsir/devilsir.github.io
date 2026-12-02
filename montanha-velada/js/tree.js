// Árvores de tinta geradas por galhos recursivos. Cada galho é desenhado com o traço
// "escrevendo" (stroke-dashoffset), do tronco até as pontas, quando a árvore entra na tela.
import { rng } from './rng.js';
import { TREES } from './presets.js';
import { wandererMarkup } from './wanderer.js';

export function buildTree(svg, o) {
  const rand = rng(o.seed);
  const segs = [], tips = [];
  const f = (n) => n.toFixed(1);

  const grow = (x, y, len, ang, w, d) => {
    const a = (ang * Math.PI) / 180;
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    const bend = (rand() - 0.5) * len * 0.45;
    const mx = (x + x2) / 2 - Math.sin(a) * bend, my = (y + y2) / 2 + Math.cos(a) * bend;
    segs.push({ d: `M${f(x)},${f(y)} Q${f(mx)},${f(my)} ${f(x2)},${f(y2)}`, w, depth: d });
    if (d === 0) { tips.push([x2, y2]); return; }
    const kids = rand() < (o.triple ?? 0.3) ? 3 : 2;
    for (let k = 0; k < kids; k++) {
      const off = (k - (kids - 1) / 2) * o.spread * (0.7 + rand() * 0.7);
      const na = ang + off + (rand() - 0.5) * 20 + (o.wind ?? 0);
      grow(x2, y2, len * (o.shrink + (rand() - 0.5) * 0.14), na, Math.max(0.8, w * o.taper), d - 1);
    }
  };
  grow(o.x, o.y, o.len, o.angle, o.width, o.depth);

  const step = o.step ?? 0.22;
  let html = '';

  if (o.ground) {
    html += `<path filter="url(#f-rough)" fill="#16130f" d="M80,1000 Q300,925 ${o.x},942 Q800,950 990,1000 Z"/>`;
    html += `<g filter="url(#f-rough)" fill="none" stroke="#16130f" stroke-linecap="round">` +
      `<path d="M${o.x - 10},${o.y} q-60,20 -140,30" stroke-width="12"/><path d="M${o.x + 10},${o.y} q70,15 150,26" stroke-width="10"/></g>`;
  }

  html += `<g class="tree-ink" filter="url(#f-rough)" fill="none" stroke="${o.color ?? '#16130f'}" stroke-linecap="round">`;
  for (const s of segs) {
    const delay = ((o.depth - s.depth) * step + rand() * 0.08).toFixed(2);
    html += `<path pathLength="1" d="${s.d}" stroke-width="${s.w.toFixed(1)}" style="--delay:${delay}s;--dur:${(0.35 + s.w / 60).toFixed(2)}s"/>`;
  }
  html += '</g>';

  // Realce branco no meio dos galhos grossos (o "núcleo branco" do pincel), pintado logo depois
  if (o.highlight) {
    html += `<g class="tree-ink tree-white" filter="url(#f-rough)" fill="none" stroke="#f4efe4" stroke-linecap="round" opacity=".85">`;
    for (const s of segs) {
      if (s.depth < o.depth - 2) continue;
      const delay = ((o.depth - s.depth) * step + 0.45).toFixed(2);
      html += `<path pathLength="1" d="${s.d}" stroke-width="${Math.max(1.5, s.w * 0.16).toFixed(1)}" style="--delay:${delay}s;--dur:${(0.4 + s.w / 60).toFixed(2)}s"/>`;
    }
    html += '</g>';
  }

  if (o.foliage) {
    const delay = ((o.depth + 1) * step).toFixed(2);
    html += `<g class="foliage" fill="#26301f" filter="url(#f-rough)" style="--delay:${delay}s">`;
    for (const [x, y] of tips) {
      const n = 2 + Math.floor(rand() * 2);
      for (let i = 0; i < n; i++) {
        html += `<ellipse cx="${f(x + (rand() - 0.5) * 24)}" cy="${f(y + (rand() - 0.5) * 10)}" rx="${f(18 + rand() * 16)}" ry="${f(5 + rand() * 5)}" transform="rotate(${f((rand() - 0.5) * 16)} ${f(x)} ${f(y)})"/>`;
      }
    }
    html += '</g>';
  }

  if (o.wanderer) {
    const [wx, wy, ws] = o.wanderer;
    html += `<g transform="translate(${wx},${wy}) scale(${ws})">${wandererMarkup()}</g>`;
  }

  svg.setAttribute('viewBox', o.viewBox);
  svg.innerHTML = html;
  svg.classList.add('tree');
}

export function buildTrees() {
  document.querySelectorAll('svg[data-tree]').forEach((svg) => {
    const o = TREES[svg.dataset.tree];
    if (o) buildTree(svg, o);
  });
}
