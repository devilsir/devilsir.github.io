// =============================================================================
// engine/textures/util.js — utilitários: RNG, canvas, ruído (TileNoise/FBM), normal map, montagem PBR
// (extraído de textures.js)
// =============================================================================
import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------
export function mulberry32(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export const ctx2d = (c) => c.getContext('2d', { willReadFrequently: true });

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

export const gray = (v) => {
  const g = clamp(v | 0, 0, 255);
  return `rgb(${g},${g},${g})`;
};

/** Ruído de valor periódico (tileável) com período p. */
export class TileNoise {
  constructor(rng, period) {
    this.p = period;
    this.v = new Float32Array(period * period);
    for (let i = 0; i < this.v.length; i++) this.v[i] = rng();
  }
  sample(x, y) {
    const p = this.p;
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const x0 = ((xi % p) + p) % p;
    const y0 = ((yi % p) + p) % p;
    const x1 = (x0 + 1) % p;
    const y1 = (y0 + 1) % p;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = this.v[y0 * p + x0];
    const b = this.v[y0 * p + x1];
    const c = this.v[y1 * p + x0];
    const d = this.v[y1 * p + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
}

/** fBm tileável (cada oitava dobra o período). */
export class FBM {
  constructor(rng, basePeriod, octaves = 4) {
    this.octaves = [];
    for (let o = 0; o < octaves; o++) this.octaves.push(new TileNoise(rng, basePeriod << o));
  }
  sample(u, v) {
    let sum = 0;
    let amp = 0.5;
    let norm = 0;
    for (const n of this.octaves) {
      sum += n.sample(u * n.p, v * n.p) * amp;
      norm += amp;
      amp *= 0.5;
    }
    return sum / norm;
  }
}

export function wrapX(width, fn) {
  fn(-width);
  fn(0);
  fn(width);
}

export function wrapXY(w, h, fn) {
  for (let ox = -w; ox <= w; ox += w) for (let oy = -h; oy <= h; oy += h) fn(ox, oy);
}

/** Campo de altura → normal map (convenção OpenGL do three.js). */
export function heightToNormalCanvas(height, w, h, strength, wrapY) {
  const c = makeCanvas(w, h);
  const ctx = ctx2d(c);
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const yu = wrapY ? (y - 1 + h) % h : Math.max(0, y - 1);
    const yd = wrapY ? (y + 1) % h : Math.min(h - 1, y + 1);
    for (let x = 0; x < w; x++) {
      const xl = (x - 1 + w) % w;
      const xr = (x + 1) % w;
      const dx = (height[y * w + xr] - height[y * w + xl]) * strength;
      const dy = (height[yd * w + x] - height[yu * w + x]) * strength;
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const i = (y * w + x) * 4;
      d[i] = (-dx * inv * 0.5 + 0.5) * 255;
      d[i + 1] = (dy * inv * 0.5 + 0.5) * 255;
      d[i + 2] = (inv * 0.5 + 0.5) * 255;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

export function toTexture(canvas, { srgb = false, wrapS = THREE.RepeatWrapping, wrapT = THREE.RepeatWrapping } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = wrapS;
  t.wrapT = wrapT;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

export const clampTex = (c) => toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });

/** Prepara os três canvases (cor, altura, rugosidade) com valores de base. */
export function surfaceCanvases(W, H, base, height = 128, rough = 220) {
  const color = makeCanvas(W, H);
  const hgt = makeCanvas(W, H);
  const rgh = makeCanvas(W, H);
  const cc = ctx2d(color);
  const hc = ctx2d(hgt);
  const rc = ctx2d(rgh);
  cc.fillStyle = base;
  cc.fillRect(0, 0, W, H);
  hc.fillStyle = gray(height);
  hc.fillRect(0, 0, W, H);
  rc.fillStyle = gray(rough);
  rc.fillRect(0, 0, W, H);
  return { W, H, color, hgt, rgh, cc, hc, rc };
}

/** Desenha a mesma forma nos três canvases com estilos diferentes (null = pula). */
export function tri(s, draw, colorStyle, heightStyle, roughStyle) {
  if (colorStyle) {
    s.cc.fillStyle = s.cc.strokeStyle = colorStyle;
    draw(s.cc);
  }
  if (heightStyle) {
    s.hc.fillStyle = s.hc.strokeStyle = heightStyle;
    draw(s.hc);
  }
  if (roughStyle) {
    s.rc.fillStyle = s.rc.strokeStyle = roughStyle;
    draw(s.rc);
  }
}

/**
 * Passo final por pixel comum a todas as superfícies: sujeira fBm, grão,
 * ruído de altura/rugosidade e (opcional) umidade subindo do rodapé.
 */
export function finish(s, rng, o = {}) {
  const { grime = 0.2, grain = 10, hNoise = 24, rNoise = 24, damp = 0, wrapY = true, normal = 2.2, bottomDark = 0.04, grimeScale = 4 } = o;
  const { W, H, cc, hc, rc } = s;
  const fbm = new FBM(rng, grimeScale, 5);
  const fine = new FBM(rng, 64, 2);
  let tideLine = null;
  if (damp > 0) {
    const tn = new FBM(rng, 6, 4);
    tideLine = new Float32Array(W);
    for (let x = 0; x < W; x++) tideLine[x] = 0.02 + Math.pow(smoothstep(0.3, 0.8, tn.sample(x / W, 0.37)), 1.3) * 0.11 * damp;
  }
  const cImg = cc.getImageData(0, 0, W, H);
  const hImg = hc.getImageData(0, 0, W, H);
  const rImg = rc.getImageData(0, 0, W, H);
  const cd = cImg.data;
  const hd = hImg.data;
  const rd = rImg.data;
  for (let y = 0; y < H; y++) {
    const v = y / W;
    const bottom = smoothstep(H * 0.55, H, y);
    const hFloor = 1 - y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const i = (y * W + x) * 4;
      const g = fbm.sample(u, v);
      const p = fine.sample(u, v);
      const gr = (rng() - 0.5) * grain;
      let stain = 0;
      let wet = 0;
      if (tideLine) {
        const tide = tideLine[x] + (g - 0.5) * 0.05;
        wet = smoothstep(tide + 0.008, tide - 0.03, hFloor);
        const ring = Math.exp(-(((hFloor - tide) / 0.0045) ** 2)) * 0.9 + Math.exp(-(((hFloor - tide * 0.55) / 0.004) ** 2)) * 0.5;
        stain = (wet * (0.1 + 0.12 * smoothstep(tide, 0, hFloor)) + ring * 0.16) * Math.min(1, damp * 1.5);
        hd[i] += ring * 16;
      }
      const k = (1 - grime * 0.7 + g * grime - (wrapY ? 0 : bottom * bottomDark)) * (1 - stain);
      cd[i] = clamp(cd[i] * k + gr, 0, 255);
      cd[i + 1] = clamp(cd[i + 1] * k * (1 - stain * 0.1) + gr, 0, 255);
      cd[i + 2] = clamp(cd[i + 2] * (k - 0.01) * (1 - stain * 0.5) + gr * 0.8, 0, 255);
      const hv = hd[i] + (p - 0.5) * hNoise + (rng() - 0.5) * 6;
      hd[i] = hd[i + 1] = hd[i + 2] = clamp(hv, 0, 255);
      const rv = rd[i] + (g - 0.5) * rNoise + (rng() - 0.5) * 8 - wet * 70;
      rd[i] = rd[i + 1] = rd[i + 2] = clamp(rv, 0, 255);
    }
  }
  cc.putImageData(cImg, 0, 0);
  hc.putImageData(hImg, 0, 0);
  rc.putImageData(rImg, 0, 0);
  const height = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) height[i] = hd[i * 4] / 255;
  const nrm = heightToNormalCanvas(height, W, H, normal, wrapY);
  const wrapT = wrapY ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  return {
    map: toTexture(s.color, { srgb: true, wrapT }),
    roughnessMap: toTexture(s.rgh, { wrapT }),
    normalMap: toTexture(nrm, { wrapT }),
  };
}

// ---------------------------------------------------------------------------
// Rodapé / lambri (paredes)
// ---------------------------------------------------------------------------
export function drawBaseboard(s, o, px) {
  if (o.wainscot) {
    const h = s.H * o.wainscot.frac;
    const y0 = s.H - h;
    tri(s, (c) => c.fillRect(0, y0, s.W, h), o.wainscot.color, 'rgb(150,150,150)', 'rgb(120,120,120)');
    const n = 2;
    for (let i = 0; i < n; i++) {
      const x = (i * s.W) / n + 14 * px;
      const w = s.W / n - 28 * px;
      tri(s, (c) => { c.lineWidth = 3 * px; c.strokeRect(x, y0 + 22 * px, w, h - 44 * px); }, 'rgba(0,0,0,0.35)', 'rgb(200,200,200)', null);
    }
    tri(s, (c) => c.fillRect(0, y0 - 6 * px, s.W, 8 * px), 'rgba(40,20,10,0.7)', 'rgb(230,230,230)', 'rgb(110,110,110)');
  }
  if (o.baseboard) {
    const h = s.H * o.baseboard.frac;
    tri(s, (c) => c.fillRect(0, s.H - h, s.W, h), o.baseboard.color, 'rgb(205,205,205)', 'rgb(150,150,150)');
    tri(s, (c) => c.fillRect(0, s.H - h, s.W, 2 * px), 'rgba(20,15,5,0.4)', 'rgb(150,150,150)', null);
  }
}
