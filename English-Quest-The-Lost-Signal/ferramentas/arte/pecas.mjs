// Peças reaproveitadas pelas maquetes: base giratória, árvores, móveis, postes, janelas.
import { Scene, X, box, cyl, cone, lathe, sphere, prism, quad, tube, ring, sag, smooth, hex, rnd } from './malha.mjs';

export const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export const vn = (x, y, z) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - a), v = f(y - b), w = f(z - c), L = (p, q, t) => p + (q - p) * t; return L(L(L(h3(a, b, c), h3(a + 1, b, c), u), L(h3(a, b + 1, c), h3(a + 1, b + 1, c), u), v), L(L(h3(a, b, c + 1), h3(a + 1, b, c + 1), u), L(h3(a, b + 1, c + 1), h3(a + 1, b + 1, c + 1), u), v), w); };
const sc3 = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
export const TEX = {
  mancha: (f = 3, k = 0.25) => (x, y, z, a, b, c, q) => sc3(q, 1 - k / 2 + k * (vn(x * f, y * f, z * f) * 0.65 + vn(x * f * 3.1, y * f * 3.1, z * f * 3.1) * 0.35)),
  tabua: (w = 0.22, dir = 'x', k = 0.3) => (x, y, z, a, b, c, q) => { const u = dir === 'x' ? z : dir === 'z' ? x : y, v = dir === 'x' ? x : dir === 'z' ? z : x + z, i = Math.floor(u / w), f = u / w - i, g = f < 0.04 || f > 0.96 ? 0.45 : 1; return sc3(q, g * (1 - k / 2 + k * (h3(i, 3, 7) * 0.6 + vn(v * 1.4 + i * 9, u * 14, i) * 0.4))); },
  tijolo: (w = 0.34, h = 0.13, m = [0.32, 0.27, 0.25]) => (x, y, z, a, b, c, q) => { const r = Math.floor(y / h), u = (Math.abs(a) > 0.5 ? z : x) / w + (r & 1) * 0.5, i = Math.floor(u), f = u - i, g = y / h - r; if (f < 0.05 || g < 0.11) return m; return sc3(q, 0.75 + 0.45 * h3(i, r, 2)); },
  telha: (h = 0.2, w = 0.22) => (x, y, z, a, b, c, q) => { const r = Math.floor(y / h), u = x / w + (r & 1) * 0.5, i = Math.floor(u), f = y / h - r, e = Math.abs(u - i - 0.5); return sc3(q, (f < 0.12 + e * e * 0.5 ? 0.42 : 0.8 + 0.2 * f) * (0.75 + 0.45 * h3(i, r, 5))); },
  grama: (x, y, z, a, b, c, q) => sc3(q, 0.62 + 0.75 * (vn(x * 1.1, 1, z * 1.1) * 0.5 + vn(x * 7, 2, z * 7) * 0.3 + h3(Math.floor(x * 42), 1, Math.floor(z * 42)) * 0.2)),
  papel: (c2, w = 0.16) => (x, y, z, a, b, c, q) => (Math.abs(((x + z) / w) % 1) < 0.5 ? q : c2),
  xadrez: (c2, w = 0.3) => (x, y, z, a, b, c, q) => ((Math.floor(x / w) + Math.floor(z / w)) & 1 ? q : c2),
  calcada: (w = 0.42) => (x, y, z, a, b, c, q) => { const r = Math.floor(z / w), u = x / w + (r & 1) * 0.5, i = Math.floor(u), f = u - i, g = z / w - r; return sc3(q, f < 0.05 || g < 0.05 ? 0.5 : 0.8 + 0.3 * h3(i, r, 9)); },
};

export class Kit {
  constructor(sc = new Scene()) { this.sc = sc; this.x = X(); this.memo = new Map(); this.r = rnd(11); }
  m(c, o = {}) { const k = c + JSON.stringify(o, (a, b) => (typeof b === 'function' ? b.toString() + (b.k || '') : b)); if (o.tex || !this.memo.has(k)) { const id = this.sc.mat({ c: Array.isArray(c) ? c : hex(c), ...o }); if (o.tex) return id; this.memo.set(k, id); } return this.memo.get(k); }
  luz(c, f, g = 0, o = {}) { return this.sc.mat({ c: [1, 1, 1], emit: hex(c, f), g, ...o }); }
  at(x, y, z, fn, ry = 0, s = 1, rx = 0, rz = 0) { const o = this.x; this.x = o.t(x, y, z).ry(ry).rx(rx).rz(rz).s(s); fn(this); this.x = o; return this; }
  add(mesh, mat, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = [1, 1, 1]) { this.sc.add(mesh, mat, this.x.t(x, y, z).ry(ry).rx(rx).rz(rz).s(...(Array.isArray(s) ? s : [s, s, s]))); return this; }
  box(w, h, d, x, y, z, mat, r = 0.02, ry = 0, rx = 0, rz = 0) { return this.add(box(w, h, d, r, r > 0.05 ? 3 : 1), mat, x, y + h / 2, z, ry, rx, rz); }
  cyl(r, h, x, y, z, mat, o = {}) { return this.add(cyl(r, h, o.seg || 20, o.r2 ?? r, o.b || 0), mat, x, y, z, o.ry || 0, o.rx || 0, o.rz || 0); }
  sph(r, x, y, z, mat, sx = 1, sy = 1, sz = 1, seg = 20) { return this.add(sphere(r, seg), mat, x, y, z, 0, 0, 0, [sx, sy, sz]); }
  fio(pts, r, mat, seg = 6) { return this.add(tube(pts, r, seg), mat); }
}

/** Base redonda da maquete: o aro é um mostrador de rádio. */
export function base(k, { topo, aro = '#2b2733', luz = '#ffb877', g = 4, R = 5.4, terra = null, freq = 0 }) {
  const metal = k.m(aro, { rough: 0.32, spec: 0.06 }), claro = k.m('#cfc6bb', { rough: 0.4 }), brilho = k.luz(luz, 2.6, g, { nee: false });
  k.add(lathe([[0, -1.05], [R - 0.12, -1.05], [R, -0.95], [R, -0.92], [R + 0.05, -0.9], [R + 0.05, -0.2], [R, -0.1], [R - 0.1, -0.02], [R - 0.22, -0.02], [R - 0.22, -0.12], [0, -0.12]], 120, 0.5), metal);
  k.add(ring(R - 0.03, 0.028, 120, 6), brilho, 0, -0.985, 0);
  for (let i = 0; i < 120; i++) { const a = i * 3, L = i % 10 === 0 ? 0.42 : i % 5 === 0 ? 0.28 : 0.16; k.at(0, 0, 0, (q) => q.box(0.022, L, 0.02, 0, -0.24 - L, R + 0.052, claro, 0), a); }
  k.at(0, 0, 0, (q) => q.box(0.07, 0.56, 0.05, 0, -0.84, R + 0.06, k.luz(luz, 7, g, { nee: false }), 0.01), freq);
  k.add(lathe([[0, 0], [R - 0.24, 0], [R - 0.24, -0.12], [0, -0.12]], 120, 0.4), topo);
}
export function arvore(k, x, z, s = 1, { copa = '#5b7a4a', tronco = '#5a4032', seed = 1, tipo = 'redonda' } = {}) {
  const r = rnd(seed), T = k.m(tronco, { tex: TEX.mancha(6, 0.5) });
  k.at(x, 0, z, (q) => {
    if (tipo === 'pinho') { const F = k.m(copa, { tex: TEX.mancha(5, 0.5), rough: 0.8 }); q.cyl(0.09, 0.5, 0, 0, 0, T, { r2: 0.07, seg: 10 }); for (let i = 0; i < 6; i++) { const u = i / 5, R = 0.72 * (1 - u * 0.78), pts = 11, m = lathe([[0, 0.05], [R * 0.6, 0.02], [R, -0.08], [R * 0.35, 0.3], [0, 0.55 - u * 0.1]], pts * 2, 0.9); m.p = m.p.map((p, j) => { const a = Math.atan2(p[2], p[0]), w = 1 + 0.13 * Math.cos(a * pts) + 0.07 * Math.sin(a * 3 + i); return [p[0] * w, p[1] - 0.05 * Math.cos(a * pts) * Math.hypot(p[0], p[2]), p[2] * w]; }); q.add(smooth(m), F, 0, 0.42 + i * 0.32, 0, i * 37); } return; }
    q.fio([[0, 0, 0], [0.03, 0.5, 0.02], [-0.03, 1, 0], [0.02, 1.5, 0.03]], (u) => 0.12 * (1 - u * 0.45) + (u < 0.05 ? 0.05 : 0), T, 10);
    q.fio([[0, 0.9, 0], [0.25, 1.25, 0.1], [0.42, 1.6, 0.12]], (u) => 0.055 * (1 - u * 0.5), T, 7); q.fio([[0, 0.8, 0], [-0.22, 1.15, -0.1], [-0.4, 1.55, -0.1]], (u) => 0.05 * (1 - u * 0.5), T, 7);
    const F = [k.m(copa, { tex: TEX.mancha(4, 0.55), rough: 0.85 }), k.m(copa, { tex: TEX.mancha(7, 0.7), rough: 0.85 })];
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, e = Math.acos(1 - 1.5 * r()), d = 0.62 * Math.cbrt(r() * 0.6 + 0.4), R = 0.2 + r() * 0.16, o = r() * 50; q.add(sphere(R, 14, (d) => 1 + 0.32 * (vn(d[0] * 3 + o, d[1] * 3, d[2] * 3) - 0.5) + 0.22 * (vn(d[0] * 8 + o, d[1] * 8, d[2] * 8) - 0.5)), F[i & 1], Math.sin(e) * Math.cos(a) * d * 1.15, 1.72 + Math.cos(e) * d * 0.8, Math.sin(e) * Math.sin(a) * d * 1.15); }
  }, r() * 360, s);
}
export function arbusto(k, x, z, s = 1, cor = '#5d7d4c', flor = null, seed = 3) { const r = rnd(seed), F = k.m(cor, { tex: TEX.mancha(6, 0.6), rough: 0.85 }); k.at(x, 0, z, (q) => { for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = 0.2 * r(), o = r() * 40; q.add(sphere(0.17 + r() * 0.09, 14, (d) => 1 + 0.4 * (vn(d[0] * 5 + o, d[1] * 5, d[2] * 5) - 0.5)), F, Math.cos(a) * d * 1.4, 0.13 + r() * 0.1, Math.sin(a) * d); } if (flor) for (let i = 0; i < 9; i++) { const a = r() * 6.28; q.sph(0.028, Math.cos(a) * 0.24 * r() * 1.5, 0.28 + r() * 0.12, Math.sin(a) * 0.22, k.m(flor), 1, 0.8, 1, 8); } }, 0, s); }
export function poste(k, x, z, luz, h = 2.1, cor = '#2a2730') { const M = k.m(cor, { rough: 0.35, spec: 0.05 }); k.at(x, 0, z, (q) => { q.add(lathe([[0, 0], [0.13, 0], [0.13, 0.05], [0.07, 0.1], [0.05, 0.3], [0.035, 0.36], [0.03, h], [0, h]], 14, 0.6), M); q.cyl(0.07, 0.03, 0, h, 0, M, { r2: 0.1 }); q.add(sphere(0.12, 18), luz, 0, h + 0.14, 0); q.add(lathe([[0, 0.12], [0.06, 0.08], [0.14, 0.02], [0.14, 0], [0, 0]], 18, 0.7), M, 0, h + 0.24, 0); }); }
export function cadeira(k, mat, s = 1) { for (const [a, b] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) k.box(0.035, 0.42 * s, 0.035, a, 0, b, mat, 0.008); k.box(0.38, 0.045, 0.38, 0, 0.42 * s, 0, mat, 0.015); for (const a of [-0.15, 0.15]) k.box(0.035, 0.45, 0.035, a, 0.46 * s, -0.16, mat, 0.008); for (const y of [0.62, 0.74, 0.84]) k.box(0.3, 0.045, 0.022, 0, y * s, -0.16, mat, 0.008); }
export function livros(k, w, x, y, z, seed = 1, h = 0.24) { const r = rnd(seed), C = ['#b4533f', '#d9a65a', '#4d6b7a', '#e6d7bd', '#7a4a5c', '#5f7f63', '#33415c']; let u = 0; while (u < w - 0.03) { const t = 0.028 + r() * 0.035, H = h * (0.72 + r() * 0.28); if (r() < 0.1) { u += 0.05; continue; } k.box(t * 0.94, H, 0.14, x - w / 2 + u + t / 2, y, z, k.m(C[(r() * 7) | 0], { rough: 0.7 }), 0.004, 0, 0, r() < 0.12 ? -9 : 0); u += t; } }
export function janela(k, w, h, { mold = '#efe6d8', vidro, d = 0.08, cruz = true }) { const M = k.m(mold, { rough: 0.5 }), t = 0.05; k.box(w + t * 2, t, d, 0, h / 2, 0, M, 0.01); k.box(w + t * 2.8, t, d + 0.08, 0, -h / 2 - t, 0.03, M, 0.01); for (const s of [-1, 1]) k.box(t, h, d, s * (w / 2 + t / 2), -h / 2, 0, M, 0.01); if (cruz) { k.box(0.028, h, 0.03, 0, -h / 2, 0.01, M, 0.004); k.box(w, 0.028, 0.03, 0, -0.014, 0.01, M, 0.004); } k.add(quad(w, h), vidro); }
export function abajur(k, luz, h = 0.42, cor = '#c9b28e') { const M = k.m('#6b4b34', { rough: 0.35 }); k.add(lathe([[0, 0], [0.09, 0], [0.09, 0.02], [0.03, 0.05], [0.045, h * 0.3], [0.018, h * 0.5], [0.014, h * 0.62], [0, h * 0.62]], 16, 0.8), M); k.add(lathe([[0.15, h * 0.55], [0.09, h]], 22), k.sc.mat({ ...k.sc.mats[luz], two: true })); k.add(cyl(0.152, 0.012, 22), k.m(cor), 0, h * 0.54, 0); k.add(cyl(0.092, 0.012, 22), k.m(cor), 0, h * 0.99, 0); }
export { Scene, X, box, cyl, cone, lathe, sphere, prism, quad, tube, ring, sag, smooth, hex, rnd };
