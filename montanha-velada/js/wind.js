// Rajadas de vento em sumi-e: traços finos e claros que cruzam a cena e terminam num
// caracol, como o vento desenhado do vídeo. Cada .wind recebe data-count traços.
// O "sopro" é um trecho do traço correndo ao longo do caminho (stroke-dash, css/ambient.css).
import { rng } from './rng.js';

const NS = 'http://www.w3.org/2000/svg';
const f = (v) => v.toFixed(1);

function gustPath(rand) {
  // corrente que atravessa da direita para a esquerda, ondulando, e fecha num caracol
  const y = 80 + rand() * 340, amp = 14 + rand() * 30;
  let d = `M${f(1100 + rand() * 80)},${f(y)}`;
  let x = 1100;
  const steps = 4 + Math.floor(rand() * 3);
  for (let i = 0; i < steps; i++) {
    const nx = x - (130 + rand() * 90);
    d += ` Q${f((x + nx) / 2)},${f(y + (i % 2 ? amp : -amp))} ${f(nx)},${f(y + (rand() - 0.5) * 12)}`;
    x = nx;
  }
  // caracol: meia-volta grande e outra menor por dentro
  const r = 26 + rand() * 18;
  d += ` A${f(r)},${f(r)} 0 0 1 ${f(x)},${f(y - r * 2)} A${f(r * 0.6)},${f(r * 0.6)} 0 0 1 ${f(x)},${f(y - r * 0.8)}`;
  return d;
}

export function buildWind() {
  document.querySelectorAll('.wind').forEach((box) => {
    const rand = rng(+box.dataset.seed || 5);
    const n = +box.dataset.count || 3;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1200 500');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet'); // sem corte: o traço fica dentro da área do .wind
    svg.setAttribute('aria-hidden', 'true');
    let html = '';
    for (let i = 0; i < n; i++) {
      const d = gustPath(rand);
      const dur = 9 + rand() * 8, delay = -rand() * dur;
      const st = `--dur:${f(dur)}s;--delay:${f(delay)}s`;
      // traço escuro bem fraco por baixo + traço claro por cima (lê sobre papel e sobre névoa)
      html += `<g class="gust" style="${st}"><path class="g-ink" pathLength="1" d="${d}"/><path class="g-air" pathLength="1" d="${d}"/></g>`;
    }
    svg.innerHTML = html;
    box.append(svg);
  });
}

// Força da rajada no instante t (0..1): sopros curtos de tempos em tempos, usados pelas pétalas.
export function gust(t) {
  const a = Math.max(0, Math.sin(t * 0.37)) ** 6, b = Math.max(0, Math.sin(t * 0.23 + 2)) ** 8;
  return Math.min(1, a + b);
}
