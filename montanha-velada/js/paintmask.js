// Máscara de "pincelada que pinta": faixa opaca seguida de uma borda de cerdas (pincel seco).
// Deslizando a máscara (mask-position), as montanhas aparecem como se fossem pintadas na hora.
import { rng, svgURL } from './rng.js';

export function applyPaintMask() {
  const rand = rng(404);
  let bristles = '';
  const rows = 70;
  for (let i = 0; i < rows; i++) {
    const y = (i * 100) / rows + (rand() - 0.5) * 0.8;
    const len = Math.pow(rand(), 0.7) * 430;
    const h = 0.6 + rand() * 2.2;
    bristles += `<rect x="1000" y="${y.toFixed(2)}" width="${len.toFixed(0)}" height="${h.toFixed(2)}" opacity="${(0.5 + rand() * 0.5).toFixed(2)}"/>`;
  }
  for (let i = 0; i < 14; i++) {
    bristles += `<ellipse cx="${(1000 + rand() * 120).toFixed(0)}" cy="${(rand() * 100).toFixed(1)}" rx="${(40 + rand() * 80).toFixed(0)}" ry="${(3 + rand() * 6).toFixed(1)}"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 100" preserveAspectRatio="none"><rect width="1012" height="100"/>${bristles}</svg>`;
  document.documentElement.style.setProperty('--paint-mask', `url("${svgURL(svg)}")`);
}
