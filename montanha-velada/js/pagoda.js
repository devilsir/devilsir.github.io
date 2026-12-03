// Templo de sete andares sobre uma rocha. Ao entrar na tela ele é CONTORNADO a tinta
// (andar por andar, de baixo para cima), recebe uma base branca e depois a tinta escura
// sobe pintando; por fim as lanternas acendem. Animações em css/paint.css.
// As lanternas ficam fora dos grupos com filtro para não refazer o filtro a cada quadro.
import { rng } from './rng.js';
import { roofPath } from './roof.js';

const f = (n) => n.toFixed(1);
const rectD = (x, y, w, h) => `M${f(x)},${f(y)} h${f(w)} v${f(h)} h${f(-w)} Z`;
const circleD = (cx, cy, r) => `M${f(cx - r)},${f(cy)} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`;

function rockD(rand, cx, top, R) {
  let d = `M${cx - R},1100`;
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const bump = Math.sin(t * Math.PI);
    const y = top + 20 - bump * 40 + (rand() - 0.5) * 30 + (1 - bump) * 170;
    d += ` L${f(cx - R + 2 * R * t)},${f(y)}`;
  }
  return `${d} L${cx + R},1100 Z`;
}

// Andares + pináculo (sem a rocha). Usado pelo templo grande e pelas silhuetas distantes.
function tiers(rand, shapes) {
  const cx = 500;
  let y = 900, w = 330;
  let lights = '';

  for (let i = 0; i < 7; i++) {
    const bh = 78 - i * 5, bw = w * 0.66, top = y - bh;
    const delay = 0.25 + i * 0.16;
    shapes.push({ d: rectD(cx - bw / 2, top, bw, bh), delay });
    const nWin = Math.max(1, 3 - Math.floor(i / 3));
    for (let k = 0; k < nWin; k++) {
      const wx = cx - bw / 2 + (bw * (k + 1)) / (nWin + 1);
      lights += `<rect class="lantern" x="${f(wx - 7)}" y="${f(top + bh * 0.3)}" width="14" height="${f(bh * 0.42)}" rx="3" style="--d:${(-rand() * 3).toFixed(2)}s;--fd:${(1.9 + rand() * 1.8).toFixed(2)}s"/>`;
    }
    const rh = 40 - i * 2, ry = top + 6;
    shapes.push({ d: roofPath(cx, ry, w, rh), delay: delay + 0.08 });
    y = ry - rh * 0.55;
    w *= 0.86;
  }
  const sd = 0.25 + 7 * 0.16;
  shapes.push({ d: rectD(cx - 3, y - 90, 6, 100), delay: sd });
  [[20, 10], [42, 8], [62, 6]].forEach(([dy, r], k) => shapes.push({ d: circleD(cx, y - dy, r), delay: sd + 0.05 * k }));
  return lights;
}

// Silhuetas de templos distantes no alto dos picos (névoa por cima, lanternas minúsculas)
export function buildPagodaSilhouettes() {
  document.querySelectorAll('svg[data-pagoda-sil]').forEach((svg, i) => {
    const shapes = [];
    const lights = tiers(rng(60 + i), shapes);
    svg.setAttribute('viewBox', '280 270 440 650');
    svg.innerHTML = `<g fill="${svg.dataset.color || '#5d4e38'}" filter="url(#f-rough)">${shapes.map((s) => `<path d="${s.d}"/>`).join('')}` +
      `<path d="M300,920 Q400,880 500,890 Q600,880 700,920 Z"/></g><g class="lanterns" fill="#f2c318">${lights}</g>`;
  });
}

export function buildPagoda(svg) {
  const rand = rng(19);
  const cx = 500;
  const shapes = [{ d: rockD(rand, cx, 900, 420), delay: 0 }];
  const lights = tiers(rand, shapes);

  let cracks = '';
  for (let i = 0; i < 9; i++) {
    const x = 160 + rand() * 680, yy = 950 + rand() * 90;
    cracks += `<path d="M${x.toFixed(0)},${yy.toFixed(0)} q${(rand() * 60 - 30).toFixed(0)},${(20 + rand() * 30).toFixed(0)} ${(rand() * 80 - 40).toFixed(0)},${(50 + rand() * 40).toFixed(0)}"/>`;
  }

  const fills = shapes.map((s) => `<path d="${s.d}"/>`).join('');
  svg.innerHTML =
    `<g class="pg-white" filter="url(#f-rough)" fill="#f4efe4">${fills}</g>` +
    `<g class="pg-fill" filter="url(#f-rough)" fill="#1b1712">${fills}` +
      `<g fill="none" stroke="#efe4c6" stroke-width="5" opacity=".22" stroke-linecap="round">${cracks}</g></g>` +
    `<g class="pg-line" filter="url(#f-rough)" fill="none" stroke="#1b1712" stroke-width="4" stroke-linejoin="round">` +
      shapes.map((s) => `<path pathLength="1" d="${s.d}" style="--d:${s.delay.toFixed(2)}s"/>`).join('') + '</g>' +
    `<g class="lanterns" fill="#f2c318">${lights}</g>`;
  svg.classList.add('paint');
}

// Na página: as lanternas (que piscam o tempo todo) vão para um SVG irmão, exatamente por cima,
// com camada própria; assim o templo com filtros não é redesenhado a cada quadro. O jogo usa o SVG inteiro.
export function liftLanterns(svg) {
  const g = svg.querySelector('.lanterns');
  if (!g) return;
  const top = document.createElementNS(svg.namespaceURI, 'svg');
  top.setAttribute('viewBox', svg.getAttribute('viewBox'));
  top.setAttribute('aria-hidden', 'true');
  top.setAttribute('class', 'paint pg-lights');
  top.append(g);
  svg.after(top);
}
