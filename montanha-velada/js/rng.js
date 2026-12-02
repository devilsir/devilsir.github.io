// Aleatório com semente (o desenho sai igual a cada visita), ruído 1D suave e utilitários.

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function noise1D(rand, size = 512) {
  const v = Array.from({ length: size }, rand);
  return (x) => {
    const i = Math.floor(x);
    const f = x - i;
    const a = v[((i % size) + size) % size];
    const b = v[(((i + 1) % size) + size) % size];
    const s = f * f * (3 - 2 * f);
    return a + (b - a) * s;
  };
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const svgURL = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
