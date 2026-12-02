// Parâmetros de cada camada de montanha (data-mtn) e de cada árvore (data-tree).
// Montanhas: x/w em fração da largura; h em fração da altura. color/alpha = tom da tinta; fade = onde a névoa começa.

const FAR = { color: '#8c7b5d', alpha: 0.5, fade: 0.35, displace: 22, washes: 10, outline: 4 };

export const MOUNTAINS = {
  'hero-far': { ...FAR, seed: 11, height: 600, count: 12, hMin: 0.35, hMax: 0.75, wMin: 0.02, wMax: 0.05 },
  'hero-mid': {
    seed: 23, height: 700, count: 8, hMin: 0.3, hMax: 0.72, wMin: 0.03, wMax: 0.065,
    color: '#5d4e38', alpha: 0.78, fade: 0.45, shrubs: true,
    extra: [{ x: 0.585, h: 0.84, w: 0.032, s: 6 }], // pico do templo distante
  },
  'hero-near': {
    seed: 5, height: 900, base: 0.07, color: '#1d1913', alpha: 0.96, fade: 0.72, shrubs: true, displace: 34,
    peaks: [
      { x: 0.16, h: 0.86, w: 0.1, s: 4 }, { x: 0.27, h: 0.42, w: 0.06, s: 2.6 }, { x: 0.07, h: 0.6, w: 0.06, s: 3 },
      { x: 0.74, h: 0.4, w: 0.05, s: 2.4 }, { x: 0.86, h: 0.78, w: 0.09, s: 4.2 }, { x: 0.95, h: 0.55, w: 0.06, s: 3 },
    ],
  },

  'c1-far': { ...FAR, seed: 31, height: 650, count: 10, hMin: 0.3, hMax: 0.7, wMin: 0.025, wMax: 0.055, alpha: 0.45 },
  'c1-cliffs': {
    seed: 37, height: 1000, base: 0.05, color: '#241f18', alpha: 0.93, fade: 0.62, shrubs: true, displace: 30,
    peaks: [
      { x: 0.62, h: 0.94, w: 0.085, s: 5 }, { x: 0.74, h: 0.78, w: 0.065, s: 3.6 }, { x: 0.86, h: 0.58, w: 0.06, s: 3 },
      { x: 0.5, h: 0.32, w: 0.05, s: 2.5 }, { x: 0.96, h: 0.4, w: 0.05, s: 2.5 },
    ],
  },

  'c2-far': { ...FAR, seed: 41, height: 600, count: 9, hMin: 0.3, hMax: 0.65, wMin: 0.03, wMax: 0.06, alpha: 0.4 },
  'c2-mid': {
    seed: 43, height: 600, count: 7, hMin: 0.2, hMax: 0.55, wMin: 0.04, wMax: 0.08,
    color: '#4f4231', alpha: 0.8, fade: 0.45, shrubs: true, sharp: [1.8, 3],
  },

  'c4-far': { ...FAR, seed: 53, height: 500, count: 6, hMin: 0.2, hMax: 0.5, wMin: 0.05, wMax: 0.1, sharp: [1.6, 2.4], color: '#9a8866', alpha: 0.42 },

  'epi-far': {
    ...FAR, seed: 61, height: 600, count: 10, hMin: 0.3, hMax: 0.66, wMin: 0.025, wMax: 0.06,
    extra: [{ x: 0.78, h: 0.86, w: 0.03, s: 6 }], // templo no horizonte
  },
  'epi-mid': {
    seed: 67, height: 700, base: 0.15, color: '#2a241c', alpha: 0.9, fade: 0.7, shrubs: true,
    peaks: [
      { x: 0.3, h: 0.55, w: 0.09, s: 2.6 }, { x: 0.62, h: 0.5, w: 0.1, s: 1.8 },
      { x: 0.82, h: 0.7, w: 0.08, s: 3.4 }, { x: 0.15, h: 0.4, w: 0.07, s: 2.2 },
    ],
  },
};

export const TREES = {
  'hero-pine': {
    seed: 4, viewBox: '0 0 700 600', x: 200, y: 590, len: 110, angle: -70, width: 16, depth: 5,
    spread: 40, shrink: 0.78, taper: 0.64, wind: 7, foliage: true, step: 0.2,
  },
  'c4-dead': {
    seed: 9, viewBox: '0 0 1000 1000', x: 560, y: 955, len: 200, angle: -92, width: 36, depth: 7,
    spread: 32, shrink: 0.76, taper: 0.66, triple: 0.35, ground: true, highlight: true, wanderer: [395, 952, 1.7], step: 0.22,
  },
};
