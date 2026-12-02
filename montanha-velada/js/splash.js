// Clique em qualquer lugar: um respingo de tinta (preto no papel, claro na cena escura).
import { reduceMotion } from './rng.js';

const S = 260;
let count = 0;

function spawn(layer, x, y, color) {
  const r = Math.random;
  let shapes = `<circle cx="${S / 2}" cy="${S / 2}" r="${(14 + r() * 12).toFixed(1)}"/>`;
  const n = 9 + Math.floor(r() * 8);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, dist = 22 + r() * 95;
    const cx = S / 2 + Math.cos(a) * dist, cy = S / 2 + Math.sin(a) * dist;
    const rad = Math.max(1.4, (1 - dist / 125) * 9 * (0.5 + r()));
    if (r() < 0.35 && dist < 60) {
      shapes += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(rad * 2.6).toFixed(1)}" ry="${(rad * 0.8).toFixed(1)}" transform="rotate(${((a * 180) / Math.PI).toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`;
    } else {
      shapes += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}"/>`;
    }
  }
  const el = document.createElement('div');
  el.className = 'splash';
  el.style.left = `${x - S / 2}px`;
  el.style.top = `${y - S / 2}px`;
  el.innerHTML = `<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><g filter="url(#f-goo)" fill="${color}">${shapes}</g></svg>`;
  el.addEventListener('animationend', () => el.remove());
  layer.append(el);
}

export function initSplash(layer) {
  if (!layer || reduceMotion()) return;
  addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('a, button, nav, #intro')) return;
    const dark = e.target.closest('.dark');
    const gold = ++count % 6 === 0;
    spawn(layer, e.pageX, e.pageY, gold ? '#f2c318' : dark ? '#e9dcc0' : '#16130f');
  });
}
