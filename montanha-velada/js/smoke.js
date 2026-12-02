// Capítulo III: fumaça verde que sobe e se espalha a partir da névoa (.green-smoke).
// Baforadas suaves (gradientes, sem filtro) que nascem pequenas, sobem, crescem e somem.
// A força geral acompanha o crescimento da névoa: setSmoke(0..1) controla --amount.
import { rng } from './rng.js';

export function buildSmoke() {
  const box = document.querySelector('.green-smoke');
  if (!box) return () => {};
  const rand = rng(+box.dataset.seed || 13);
  const n = +box.dataset.count || 14;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i');
    const dur = 10 + rand() * 9;
    el.style.cssText =
      `left:${(48 + rand() * 46).toFixed(1)}%;bottom:${(6 + rand() * 30).toFixed(1)}%;` +
      `--sz:${(14 + rand() * 18).toFixed(1)}vmax;--dx:${((rand() - 0.35) * 22).toFixed(1)}vw;--dy:${(-10 - rand() * 22).toFixed(1)}vh;` +
      `--dur:${dur.toFixed(1)}s;--delay:${(-rand() * dur).toFixed(1)}s;--hue:${(rand() * 30 - 10).toFixed(0)}deg`;
    box.append(el);
  }
  return (k) => box.style.setProperty('--amount', k.toFixed(3));
}
