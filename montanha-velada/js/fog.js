// Névoa volumétrica. Texturas de neblina geradas por ruído fractal (SVG feTurbulence),
// desenhadas uma vez como imagem. A textura é a faixa de ruído + a mesma faixa espelhada,
// assim as bordas sempre se encontram e a repetição horizontal não tem emenda visível.
// Cada <div class="fog"> ganha uma faixa 4x mais larga que desliza devagar (só transform).
import { svgURL } from './rng.js';

function fogTexture(seed, { freq = '0.0032 0.013', color = [0.96, 0.93, 0.85], gain = 3.1, bias = -1.25 } = {}) {
  const w = 1600, h = 420;
  return svgURL(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h}" viewBox="0 0 ${w * 2} ${h}">
<defs>
  <filter id="f" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="${seed}" stitchTiles="stitch"/>
    <feColorMatrix type="matrix" values="0 0 0 0 ${color[0]}  0 0 0 0 ${color[1]}  0 0 0 0 ${color[2]}  ${gain} 0 0 0 ${bias}"/>
  </filter>
  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff"/>
    <stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <mask id="m"><rect width="${w}" height="${h}" fill="url(#g)"/></mask>
</defs>
<g id="t" mask="url(#m)"><rect width="${w}" height="${h}" filter="url(#f)"/></g>
<use href="#t" transform="translate(${w * 2} 0) scale(-1 1)"/></svg>`);
}

const TEX = {};
function tex(kind) {
  if (!TEX[kind]) {
    TEX[kind] =
      kind === 'dense' ? fogTexture(31, { freq: '0.0024 0.010', gain: 3.4, bias: -1.1 }) :
      kind === 'dark' ? fogTexture(47, { color: [0.2, 0.2, 0.16], gain: 3, bias: -1.2 }) :
      kind === 'green' ? fogTexture(53, { color: [0.55, 0.86, 0.22], gain: 3.2, bias: -1.45 }) :
      fogTexture(17);
  }
  return TEX[kind];
}

// usado também pelo jogo (js/game/art.js)
export const fogURL = (kind) => tex(kind);

export function buildFog() {
  document.querySelectorAll('.fog').forEach((el) => {
    const i = document.createElement('i');
    i.style.backgroundImage = `url("${tex(el.dataset.kind || 'soft')}")`;
    el.append(i);
  });
}
