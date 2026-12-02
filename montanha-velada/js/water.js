// Água ao pé da cascata (.pool): linhas de onda em pincel deslizando de lado e anéis que se
// abrem onde a água cai. Tudo desenhado uma vez; o movimento é CSS (css/ambient.css).
import { rng } from './rng.js';

const f = (v) => v.toFixed(1);

function waveRow(y, amp, len, rand) {
  // fileira de "escamas" de onda (arcos iguais), sobrando uma onda de cada lado: o CSS
  // desliza a fileira exatamente uma onda (--len) e recomeça, sem emenda
  let d = '';
  const x0 = -len * (1 + Math.floor(rand() * 2));
  for (let x = x0; x < 400 + len; x += len) d += `M${f(x)},${f(y)} q${f(len / 2)},${f(-amp)} ${f(len)},0 `;
  return d;
}

export function buildWater() {
  document.querySelectorAll('.pool').forEach((pool) => {
    const rand = rng(+pool.dataset.seed || 8);
    const cx = +pool.dataset.fall || 50; // % onde a água cai
    let rows = '';
    for (let i = 0; i < 5; i++) {
      const y = 22 + i * 12, len = 34 + i * 10;
      rows += `<path class="wave-row" style="--len:${len};--dur:${f(3 + i * 1.2)}s;--dir:${i % 2 ? 1 : -1}" d="${waveRow(y, 4 + i, len, rand)}"/>`;
    }
    let rings = '';
    for (let i = 0; i < 4; i++) {
      rings += `<ellipse class="ripple" cx="${f(cx * 4)}" cy="30" rx="60" ry="9" style="--delay:${f(-i * 0.9)}s"/>`;
    }
    pool.innerHTML =
      `<svg viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">` +
      `<g class="waves">${rows}</g><g class="ripples">${rings}</g></svg>`;
  });
}
