// Modelagem: malhas simples (caixas chanfradas, tornos, extrusões, superfícies implícitas).
export const rnd = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const hex = (h, k = 1) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return k * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }); };

const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Malha: p = vértices, n = normais, t = triângulos (índices). */
export function box(w, h, d, r = 0.03, seg = 2) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  const p = [], n = [], t = [], hx = [w / 2 - r, h / 2 - r, d / 2 - r];
  const axes = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]];
  const ts = []; for (let i = 0; i <= seg; i++) ts.push([-1, -1 + i / seg]); for (let i = 0; i <= seg; i++) ts.push([1, i / seg]);
  const st = r > 0 ? ts : [[-1, 0], [1, 0]];
  for (const [a, b, c, s] of axes) {
    const o = p.length, m = st.length;
    for (const [su, u] of st) for (const [sv, v] of st) {
      const e = [0, 0, 0]; e[c] = s; e[a] = Math.tan(u * Math.PI / 4); e[b] = Math.tan(v * Math.PI / 4);
      const q = norm(e), pos = [0, 0, 0]; pos[a] = su * hx[a] + q[a] * r; pos[b] = sv * hx[b] + q[b] * r; pos[c] = s * hx[c] + q[c] * r;
      p.push(pos); n.push(q);
    }
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < m - 1; j++) { const k = o + i * m + j, A = k, B = k + 1, C = k + m, D = k + m + 1; s > 0 ? t.push([A, C, D], [A, D, B]) : t.push([A, D, C], [A, B, D]); }
  }
  return { p, n, t };
}
/** Torno em volta de Y: perfil [[raio, y], ...]; ângulo > crease vira quina. */
export function lathe(prof, seg = 40, crease = 0.6, arc = Math.PI * 2, start = 0) {
  const p = [], n = [], t = [], closed = arc >= Math.PI * 2 - 1e-6, m = closed ? seg : seg + 1;
  const dn = []; for (let i = 0; i < prof.length - 1; i++) { const dr = prof[i + 1][0] - prof[i][0], dy = prof[i + 1][1] - prof[i][1], l = Math.hypot(dr, dy) || 1; dn.push([dy / l, -dr / l]); }
  for (let i = 0; i < prof.length - 1; i++) {
    const mix = (a, b) => (a && b && a[0] * b[0] + a[1] * b[1] > Math.cos(crease) ? norm([a[0] + b[0], a[1] + b[1], 0]) : null);
    const n0 = mix(dn[i - 1], dn[i]) || dn[i], n1 = mix(dn[i], dn[i + 1]) || dn[i], o = p.length;
    for (let j = 0; j < m; j++) { const a = start + (j / seg) * arc, c = Math.cos(a), s = Math.sin(a); p.push([prof[i][0] * c, prof[i][1], prof[i][0] * s], [prof[i + 1][0] * c, prof[i + 1][1], prof[i + 1][0] * s]); n.push([n0[0] * c, n0[1], n0[0] * s], [n1[0] * c, n1[1], n1[0] * s]); }
    for (let j = 0; j < (closed ? seg : seg); j++) { const k = (j + 1) % m, A = o + j * 2, B = A + 1, C = o + k * 2, D = C + 1; if (prof[i][0] > 1e-6) t.push([A, B, C]); if (prof[i + 1][0] > 1e-6) t.push([B, D, C]); }
  }
  return { p, n, t };
}
export const cyl = (r, h, seg = 24, r2 = r, b = 0) => b ? lathe([[0, 0], [r - b, 0], [r, b], [r2, h - b], [r2 - b, h], [0, h]], seg, 0.9) : lathe([[0, 0], [r, 0], [r2, h], [0, h]], seg);
export const cone = (r, h, seg = 24) => lathe([[0, 0], [r, 0], [0, h]], seg);
export function sphere(r = 1, seg = 24, fn = null) {
  const p = [], n = [], t = [], v = Math.max(6, seg >> 1);
  for (let i = 0; i <= v; i++) for (let j = 0; j < seg; j++) { const a = (i / v) * Math.PI, b = (j / seg) * 2 * Math.PI, d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)], k = fn ? r * fn(d) : r; p.push([d[0] * k, d[1] * k, d[2] * k]); n.push(d); }
  for (let i = 0; i < v; i++) for (let j = 0; j < seg; j++) { const k = (j + 1) % seg, A = i * seg + j, B = i * seg + k, C = A + seg, D = B + seg; if (i) t.push([A, B, C]); if (i < v - 1) t.push([B, D, C]); }
  const m = { p, n, t }; return fn ? smooth(m) : m;
}
export function smooth(m) { const n = m.p.map(() => [0, 0, 0]); for (const [a, b, c] of m.t) { const f = cross(sub(m.p[b], m.p[a]), sub(m.p[c], m.p[a])); for (const i of [a, b, c]) for (let k = 0; k < 3; k++) n[i][k] += f[k]; } const s = m.p.map((q, i) => { const u = norm(n[i]); return m.n && m.n[i][0] * u[0] + m.n[i][1] * u[1] + m.n[i][2] * u[2] < 0 ? u.map((x) => -x) : u; }); return { ...m, n: s }; }
/** Extrusão de um polígono convexo no plano XY ao longo de Z (centrada). */
export function prism(poly, d) {
  const p = [], n = [], t = [], z = d / 2;
  for (const s of [1, -1]) { const o = p.length; for (const [x, y] of poly) { p.push([x, y, s * z]); n.push([0, 0, s]); } for (let i = 1; i < poly.length - 1; i++) t.push(s > 0 ? [o, o + i, o + i + 1] : [o, o + i + 1, o + i]); }
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], u = norm([b[1] - a[1], a[0] - b[0], 0]), o = p.length; p.push([a[0], a[1], z], [b[0], b[1], z], [a[0], a[1], -z], [b[0], b[1], -z]); n.push(u, u, u, u); t.push([o, o + 2, o + 1], [o + 1, o + 2, o + 3]); }
  return { p, n, t };
}
export function quad(w, h) { return { p: [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]], n: [[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]], t: [[0, 1, 2], [0, 2, 3]] }; }
/** Tubo ao longo de uma lista de pontos. */
export function tube(pts, r, seg = 8) {
  const p = [], n = [], t = []; let up = [0, 1, 0];
  pts.forEach((q, i) => { const d = norm(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])); if (Math.abs(d[1]) > 0.95 && !i) up = [1, 0, 0]; const s = norm(cross(d, up)), u = cross(s, d); up = u; const R = typeof r === 'function' ? r(i / (pts.length - 1)) : r; for (let j = 0; j < seg; j++) { const a = (j / seg) * 2 * Math.PI, c = Math.cos(a), k = Math.sin(a), m = [0, 1, 2].map((x) => s[x] * c + u[x] * k); n.push(m); p.push([0, 1, 2].map((x) => q[x] + m[x] * R)); } });
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < seg; j++) { const k = (j + 1) % seg, A = i * seg + j, B = i * seg + k, C = A + seg, D = B + seg; t.push([A, C, B], [B, C, D]); }
  return { p, n, t };
}
export const ring = (R, r, seg = 48, s2 = 10, arc = Math.PI * 2, start = 0) => { const pts = []; for (let i = 0; i <= seg; i++) { const a = start + (i / seg) * arc; pts.push([R * Math.cos(a), 0, R * Math.sin(a)]); } return tube(pts, r, s2); };
export const sag = (a, b, drop, k = 14) => Array.from({ length: k + 1 }, (_, i) => { const u = i / k; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - drop * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u]; });

/** Superfície implícita -> malha (surface nets) com normais do gradiente. f(x,y,z) < 0 dentro. */
export function implicit(f, lo, hi, res = 64) {
  const s = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / res, N = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / s) + 2), [nx, ny, nz] = N;
  const g = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), P = (i, j, k) => [lo[0] + (i - 0.5) * s, lo[1] + (j - 0.5) * s, lo[2] + (k - 0.5) * s];
  const B = 4; // blocos longe da superfície são pulados
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = P(i + B / 2, j + B / 2, k + B / 2), d = f(c[0], c[1], c[2]), far = Math.abs(d) > s * B * 1.6;
    for (let z = k; z < Math.min(nz, k + B); z++) for (let y = j; y < Math.min(ny, j + B); y++) for (let x = i; x < Math.min(nx, i + B); x++) { if (far) g[at(x, y, z)] = d; else { const q = P(x, y, z); g[at(x, y, z)] = f(q[0], q[1], q[2]); } }
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), p = [], n = [], t = [], e = s * 0.5;
  const cor = []; for (let c = 0; c < 8; c++) cor.push([c & 1, (c >> 1) & 1, (c >> 2) & 1]);
  const edges = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if (cor[a].reduce((q, v, i) => q + Math.abs(v - cor[b][i]), 0) === 1) edges.push([a, b]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0; const v = []; for (let c = 0; c < 8; c++) { v[c] = g[at(i + cor[c][0], j + cor[c][1], k + cor[c][2])]; if (v[c] < 0) mask |= 1 << c; }
    if (!mask || mask === 255) continue;
    let q = [0, 0, 0], m = 0; for (const [a, b] of edges) if (v[a] < 0 !== v[b] < 0) { const u = v[a] / (v[a] - v[b]); for (let x = 0; x < 3; x++) q[x] += cor[a][x] + (cor[b][x] - cor[a][x]) * u; m++; }
    q = [lo[0] + (i - 0.5 + q[0] / m) * s, lo[1] + (j - 0.5 + q[1] / m) * s, lo[2] + (k - 0.5 + q[2] / m) * s];
    id[at(i, j, k)] = p.length; p.push(q); n.push(norm([f(q[0] + e, q[1], q[2]) - f(q[0] - e, q[1], q[2]), f(q[0], q[1] + e, q[2]) - f(q[0], q[1] - e, q[2]), f(q[0], q[1], q[2] + e) - f(q[0], q[1], q[2] - e)]));
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = g[at(i, j, k)] < 0;
    const face = (b, w) => { if (a === b || w.some((x) => x < 0)) return; const [A, C, D, E] = w; a ? t.push([A, C, D], [A, D, E]) : t.push([A, D, C], [A, E, D]); };
    face(g[at(i + 1, j, k)] < 0, [id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)]]);
    face(g[at(i, j + 1, k)] < 0, [id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)]]);
    face(g[at(i, j, k + 1)] < 0, [id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)]]);
  }
  return { p, n, t };
}
// Distâncias para as formas implícitas
export const D = {
  ell: (x, y, z, a, b, c) => { const k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c)); return k1 < 1e-9 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1; },
  sph: (x, y, z, r) => Math.hypot(x, y, z) - r,
  cap: (x, y, z, a, b, r) => { const pa = [x - a[0], y - a[1], z - a[2]], ba = sub(b, a), h = Math.max(0, Math.min(1, (pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2))); return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - r; },
  rbox: (x, y, z, a, b, c, r) => { const q = [Math.abs(x) - a + r, Math.abs(y) - b + r, Math.abs(z) - c + r]; return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0) - r; },
  tor: (x, y, z, R, r) => Math.hypot(Math.hypot(x, z) - R, y) - r,
  su: (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; },
  ss: (a, b, k) => { const h = Math.max(k - Math.abs(-a - b), 0) / k; return Math.max(-a, b) + h * h * k * 0.25; },
};

/** Transformações: M() encadeia; a última chamada é aplicada primeiro ao objeto. */
export class M {
  constructor(m) { this.m = m || [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; }
  mul(b) { const a = this.m, o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o.push(a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0)); return new M(o); }
  t(x, y, z) { return this.mul([1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); }
  s(x, y = x, z = x) { return this.mul([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); }
  rx(a) { a *= Math.PI / 180; const c = Math.cos(a), s = Math.sin(a); return this.mul([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); }
  ry(a) { a *= Math.PI / 180; const c = Math.cos(a), s = Math.sin(a); return this.mul([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); }
  rz(a) { a *= Math.PI / 180; const c = Math.cos(a), s = Math.sin(a); return this.mul([c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); }
  pt([x, y, z]) { const m = this.m; return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]]; }
  nm(v) { const m = this.m, c0 = [m[0], m[4], m[8]], c1 = [m[1], m[5], m[9]], c2 = [m[2], m[6], m[10]], a = cross(c1, c2), b = cross(c2, c0), c = cross(c0, c1), s = Math.sign(c0[0] * a[0] + c0[1] * a[1] + c0[2] * a[2]) || 1; return norm([0, 1, 2].map((i) => s * (a[i] * v[0] + b[i] * v[1] + c[i] * v[2]))); }
}
export const X = () => new M();

export class Scene {
  constructor() { this.mats = []; this.lights = []; this.P = []; this.N = []; this.Mt = []; this.env = null; this.moon = null; this.cam = null; this.groups = 1; }
  mat(o) { this.mats.push({ c: [0.5, 0.5, 0.5], rough: 0.6, spec: 0.04, metal: 0, emit: null, g: 0, tex: null, ...o }); return this.mats.length - 1; }
  add(mesh, mat, x = X()) {
    const p = mesh.p.map((q) => x.pt(q)), n = mesh.n.map((q) => x.nm(q));
    for (const [a, b, c] of mesh.t) { this.P.push(...p[a], ...p[b], ...p[c]); this.N.push(...n[a], ...n[b], ...n[c]); this.Mt.push(mat); }
    const m = this.mats[mat];
    if (m.emit && m.nee !== false) { // luminária: amostrada diretamente
      const L = { tri: [], area: 0, g: m.g, e: m.emit, c: [0, 0, 0] };
      for (const [a, b, c] of mesh.t) { const u = sub(p[b], p[a]), v = sub(p[c], p[a]), f = cross(u, v), l = Math.hypot(...f); if (l < 1e-9) continue; L.area += l / 2; L.tri.push({ a: p[a], u, v, n: n[a].map((_, i) => (n[a][i] + n[b][i] + n[c][i]) / 3), cum: L.area }); for (let k = 0; k < 3; k++) L.c[k] += ((p[a][k] + p[b][k] + p[c][k]) / 3) * (l / 2); }
      L.c = L.c.map((q) => q / L.area); L.pow = L.area * (m.emit[0] + m.emit[1] + m.emit[2]); L.r2 = L.area; L.two = !!m.two; this.lights.push(L);
    }
    return this;
  }
}
