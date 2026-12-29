// Traçador de caminhos em JavaScript: BVH, luz direta amostrada, grupos de luz separados.
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

function buildBVH(P) {
  const n = P.length / 9, idx = new Int32Array(n), cx = new Float32Array(n * 3), lo = new Float32Array(n * 3), hi = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { idx[i] = i; for (let k = 0; k < 3; k++) { const a = P[i * 9 + k], b = P[i * 9 + 3 + k], c = P[i * 9 + 6 + k]; lo[i * 3 + k] = Math.min(a, b, c); hi[i * 3 + k] = Math.max(a, b, c); cx[i * 3 + k] = (lo[i * 3 + k] + hi[i * 3 + k]) / 2; } }
  const node = new Float32Array(n * 2 * 8 + 16); let used = 1; const BINS = 12, stack = [[0, 0, n]];
  while (stack.length) {
    const [id, s, e] = stack.pop(), o = id * 8, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], cb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let i = s; i < e; i++) { const q = idx[i] * 3; for (let k = 0; k < 3; k++) { if (lo[q + k] < b[k]) b[k] = lo[q + k]; if (hi[q + k] > b[3 + k]) b[3 + k] = hi[q + k]; if (cx[q + k] < cb[k]) cb[k] = cx[q + k]; if (cx[q + k] > cb[3 + k]) cb[3 + k] = cx[q + k]; } }
    for (let k = 0; k < 3; k++) { node[o + k] = b[k] - 1e-5; node[o + 3 + k] = b[3 + k] + 1e-5; }
    const m = e - s; let best = 1e30, ax = -1, sp = 0;
    if (m > 3) for (let k = 0; k < 3; k++) {
      const w = cb[3 + k] - cb[k]; if (w < 1e-7) continue;
      const cnt = new Int32Array(BINS), bb = []; for (let i = 0; i < BINS; i++) bb.push([1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
      for (let i = s; i < e; i++) { const q = idx[i] * 3, z = Math.min(BINS - 1, ((cx[q + k] - cb[k]) / w * BINS) | 0), B = bb[z]; cnt[z]++; for (let j = 0; j < 3; j++) { if (lo[q + j] < B[j]) B[j] = lo[q + j]; if (hi[q + j] > B[3 + j]) B[3 + j] = hi[q + j]; } }
      const area = (B) => { const x = B[3] - B[0], y = B[4] - B[1], z = B[5] - B[2]; return x < 0 ? 0 : x * y + y * z + z * x; };
      const R = new Float64Array(BINS), Rc = new Int32Array(BINS); let acc = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], c = 0;
      const grow = (A, B) => { for (let j = 0; j < 3; j++) { A[j] = Math.min(A[j], B[j]); A[3 + j] = Math.max(A[3 + j], B[3 + j]); } };
      for (let i = BINS - 1; i > 0; i--) { grow(acc, bb[i]); c += cnt[i]; R[i] = area(acc); Rc[i] = c; }
      acc = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; c = 0;
      for (let i = 0; i < BINS - 1; i++) { grow(acc, bb[i]); c += cnt[i]; const cost = area(acc) * c + R[i + 1] * Rc[i + 1]; if (c && Rc[i + 1] && cost < best) { best = cost; ax = k; sp = cb[k] + (w * (i + 1)) / BINS; } }
    }
    let mid = s;
    if (ax >= 0) { for (let i = s; i < e; i++) if (cx[idx[i] * 3 + ax] < sp) { const q = idx[i]; idx[i] = idx[mid]; idx[mid++] = q; } if (mid === s || mid === e) mid = (s + e) >> 1; }
    if (ax < 0 && m > 8) { mid = (s + e) >> 1; ax = 0; }
    if (ax < 0) { node[o + 6] = s; node[o + 7] = m; } else { const l = used; used += 2; node[o + 6] = l; node[o + 7] = 0; stack.push([l, s, mid], [l + 1, mid, e]); }
  }
  return { node: node.slice(0, used * 8), idx };
}

export function tracer(sc) {
  const src = Float32Array.from(sc.P), { node, idx } = buildBVH(src), n = idx.length, T = new Float32Array(n * 9), NN = new Float32Array(n * 9), Mt = new Int32Array(n);
  for (let i = 0; i < n; i++) { const q = idx[i] * 9; for (let k = 0; k < 3; k++) { T[i * 9 + k] = src[q + k]; T[i * 9 + 3 + k] = src[q + 3 + k] - src[q + k]; T[i * 9 + 6 + k] = src[q + 6 + k] - src[q + k]; } for (let k = 0; k < 9; k++) NN[i * 9 + k] = sc.N[q + k]; Mt[i] = sc.Mt[idx[i]]; }
  const stack = new Int32Array(96), vidro = Uint8Array.from(sc.mats, (m) => (m.glass ? 1 : 0)); let hu = 0, hv = 0, ht = 0;
  function hit(ox, oy, oz, dx, dy, dz, tmax, any) {
    const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); let sp = 0, best = -1, tm = tmax, o = 0;
    for (;;) {
      const cnt = node[o + 7];
      if (cnt > 0) {
        const f = node[o + 6];
        for (let i = f, z = f + cnt; i < z; i++) {
          const q = i * 9, e1x = T[q + 3], e1y = T[q + 4], e1z = T[q + 5], e2x = T[q + 6], e2y = T[q + 7], e2z = T[q + 8];
          const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
          if (det > -1e-12 && det < 1e-12) continue;
          const inv = 1 / det, tx = ox - T[q], ty = oy - T[q + 1], tz = oz - T[q + 2], u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
          const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue;
          const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 1e-4 && t < tm) { if (any) { if (vidro[Mt[i]]) continue; return i; } tm = t; best = i; hu = u; hv = v; }
        }
        if (!sp) break; o = stack[--sp]; continue;
      }
      const l = node[o + 6] * 8, r = l + 8;
      let a = (node[l] - ox) * ix, b = (node[l + 3] - ox) * ix, lo = a < b ? a : b, hi = a < b ? b : a;
      a = (node[l + 1] - oy) * iy; b = (node[l + 4] - oy) * iy; if (a > b) { const c = a; a = b; b = c; } if (a > lo) lo = a; if (b < hi) hi = b;
      a = (node[l + 2] - oz) * iz; b = (node[l + 5] - oz) * iz; if (a > b) { const c = a; a = b; b = c; } if (a > lo) lo = a; if (b < hi) hi = b;
      let a2 = (node[r] - ox) * ix, b2 = (node[r + 3] - ox) * ix, lo2 = a2 < b2 ? a2 : b2, hi2 = a2 < b2 ? b2 : a2;
      a2 = (node[r + 1] - oy) * iy; b2 = (node[r + 4] - oy) * iy; if (a2 > b2) { const c = a2; a2 = b2; b2 = c; } if (a2 > lo2) lo2 = a2; if (b2 < hi2) hi2 = b2;
      a2 = (node[r + 2] - oz) * iz; b2 = (node[r + 5] - oz) * iz; if (a2 > b2) { const c = a2; a2 = b2; b2 = c; } if (a2 > lo2) lo2 = a2; if (b2 < hi2) hi2 = b2;
      const h1 = hi >= lo && hi > 0 && lo < tm, h2 = hi2 >= lo2 && hi2 > 0 && lo2 < tm;
      if (h1 && h2) { if (lo < lo2) { stack[sp++] = r; o = l; } else { stack[sp++] = l; o = r; } } else if (h1) o = l; else if (h2) o = r; else { if (!sp) break; o = stack[--sp]; }
    }
    ht = tm; return best;
  }
  const { mats, lights, env, moon } = sc, nl = lights.length, w = new Float64Array(nl);
  // out: grupos*3 por amostra; aux: albedo, normal, profundidade, alfa
  function path(ox, oy, oz, dx, dy, dz, R, out, aux, maxD) {
    let tr = 1, tg = 1, tb = 1, spec = true, first = true, alive = true;
    for (let d = 0; d < maxD && alive; d++) {
      const i = hit(ox, oy, oz, dx, dy, dz, 1e9, false);
      if (i < 0) { if (d > 0 && !first) { const e = env(dx, dy, dz); out[0] += Math.min(6, tr * e[0]); out[1] += Math.min(6, tg * e[1]); out[2] += Math.min(6, tb * e[2]); } return; }
      const t = ht, q = i * 9, a = 1 - hu - hv, m = mats[Mt[i]];
      let nx = NN[q] * a + NN[q + 3] * hu + NN[q + 6] * hv, ny = NN[q + 1] * a + NN[q + 4] * hu + NN[q + 7] * hv, nz = NN[q + 2] * a + NN[q + 5] * hu + NN[q + 8] * hv, l = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz + 1e-20); nx *= l; ny *= l; nz *= l;
      let gx = T[q + 4] * T[q + 8] - T[q + 5] * T[q + 7], gy = T[q + 5] * T[q + 6] - T[q + 3] * T[q + 8], gz = T[q + 3] * T[q + 7] - T[q + 4] * T[q + 6]; l = 1 / Math.sqrt(gx * gx + gy * gy + gz * gz + 1e-30); gx *= l; gy *= l; gz *= l;
      if (gx * dx + gy * dy + gz * dz > 0) { gx = -gx; gy = -gy; gz = -gz; } const inside = nx * gx + ny * gy + nz * gz < 0; if (inside) { nx = -nx; ny = -ny; nz = -nz; }
      const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t;
      if (m.emit) {
        if (spec) { const k = m.g * 3, s = m.shade ? m.shade(x, y, z, nx, ny, nz) : 1, cap = first ? 1e9 : 8; out[k] += Math.min(cap, tr * m.emit[0] * s); out[k + 1] += Math.min(cap, tg * m.emit[1] * s); out[k + 2] += Math.min(cap, tb * m.emit[2] * s); }
        if (first) { aux[0] += 1; aux[1] += 1; aux[2] += 1; aux[3] += nx; aux[4] += ny; aux[5] += nz; aux[6] += t; aux[7] += 1; } if (!m.off) return;
      }
      if (m.glass) { // vidro fino: reflete um pouco, o resto atravessa
        const c = -(dx * nx + dy * ny + dz * nz), F = 0.04 + 0.96 * (1 - c) ** 5;
        if (R() < F * (m.shine || 1)) { if (first) { aux[7] += 1; aux[0] += 0.6; aux[1] += 0.6; aux[2] += 0.6; aux[3] += nx; aux[4] += ny; aux[5] += nz; aux[6] += t; first = false; } dx += 2 * c * nx; dy += 2 * c * ny; dz += 2 * c * nz; } else { tr *= m.c[0]; tg *= m.c[1]; tb *= m.c[2]; } ox = x + dx * 1e-3; oy = y + dy * 1e-3; oz = z + dz * 1e-3; spec = true; continue;
      }
      let cr = m.c[0], cg = m.c[1], cb = m.c[2]; if (m.tex) { const c = m.tex(x, y, z, nx, ny, nz, m.c); cr = c[0]; cg = c[1]; cb = c[2]; }
      if (first) { aux[0] += cr; aux[1] += cg; aux[2] += cb; aux[3] += nx; aux[4] += ny; aux[5] += nz; aux[6] += t; aux[7] += 1; first = false; }
      const px = x + gx * 1e-3, py = y + gy * 1e-3, pz = z + gz * 1e-3, cosI = Math.max(0, -(dx * nx + dy * ny + dz * nz));
      const f0 = m.metal ? 1 : m.spec, F = m.metal ? 1 : f0 + (1 - f0) * (1 - cosI) ** 5 * (1 - m.rough * 0.8);
      if (R() < F) {
        const r2 = m.rough * m.rough, u = R(), ph = 6.2831853 * R(), ct = Math.sqrt((1 - u) / (1 + (r2 * r2 - 1) * u)), st = Math.sqrt(Math.max(0, 1 - ct * ct));
        let ux = Math.abs(nx) > 0.9 ? 0 : 1, uy = 1 - ux; let ax = uy * nz, ay = -ux * nz, az = ux * ny - uy * nx; l = 1 / Math.hypot(ax, ay, az); ax *= l; ay *= l; az *= l; const bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax, c = Math.cos(ph) * st, s = Math.sin(ph) * st;
        const hx = ax * c + bx * s + nx * ct, hy = ay * c + by * s + ny * ct, hz = az * c + bz * s + nz * ct, k = -2 * (dx * hx + dy * hy + dz * hz); dx += k * hx; dy += k * hy; dz += k * hz; if (dx * gx + dy * gy + dz * gz <= 0) return;
        if (m.metal) { tr *= cr; tg *= cg; tb *= cb; }
        spec = m.rough < 0.45; ox = px; oy = py; oz = pz; if (spec) continue;
        // brilho largo: some a luz direta como se fosse difusa, mais fraca
      } else { spec = false; tr *= cr; tg *= cg; tb *= cb; }
      if (moon) { const s = moon.size, mx = moon.d[0] + (R() - 0.5) * s, my = moon.d[1] + (R() - 0.5) * s, mz = moon.d[2] + (R() - 0.5) * s, li = 1 / Math.hypot(mx, my, mz), c = (mx * nx + my * ny + mz * nz) * li; if (c > 0 && (mx * gx + my * gy + mz * gz) > 0 && hit(px, py, pz, mx * li, my * li, mz * li, 1e9, true) < 0) { out[0] += tr * moon.c[0] * c; out[1] += tg * moon.c[1] * c; out[2] += tb * moon.c[2] * c; } }
      if (nl) {
        let sum = 0; for (let j = 0; j < nl; j++) { const L = lights[j], ex = L.c[0] - x, ey = L.c[1] - y, ez = L.c[2] - z, d2 = ex * ex + ey * ey + ez * ez, c = (ex * nx + ey * ny + ez * nz) / Math.sqrt(d2 + 1e-9); sum += (L.pow / (d2 + L.r2)) * (c > 0 ? c + 0.08 : c > -0.5 ? 0.08 : 0.004); w[j] = sum; }
        let r = R() * sum, j = 0; while (j < nl - 1 && w[j] < r) j++; const pj = (w[j] - (j ? w[j - 1] : 0)) / sum, L = lights[j]; r = R() * L.area; let k = 0; while (k < L.tri.length - 1 && L.tri[k].cum < r) k++;
        const tri = L.tri[k]; let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const ex = tri.a[0] + tri.u[0] * u + tri.v[0] * v - x, ey = tri.a[1] + tri.u[1] * u + tri.v[1] * v - y, ez = tri.a[2] + tri.u[2] * u + tri.v[2] * v - z, d2 = ex * ex + ey * ey + ez * ez, di = Math.sqrt(d2), ix = ex / di, iy = ey / di, iz = ez / di, c = ix * nx + iy * ny + iz * nz; let cl = -(ix * tri.n[0] + iy * tri.n[1] + iz * tri.n[2]); if (L.two) cl = Math.abs(cl);
        if (c > 0 && cl > 0 && ix * gx + iy * gy + iz * gz > 0 && hit(px, py, pz, ix, iy, iz, di * 0.998 - 2e-3, true) < 0) { const f = Math.min((c * cl * L.area) / (3.14159265 * d2 * pj), d ? 6 : 40), o = L.g * 3; out[o] += tr * L.e[0] * f; out[o + 1] += tg * L.e[1] * f; out[o + 2] += tb * L.e[2] * f; }
      }
      if (d > 1) { const p = Math.max(tr, tg, tb); if (R() > p) return; tr /= p; tg /= p; tb /= p; }
      if (spec === false && F < 1) { // próximo salto difuso
        const u = R(), ph = 6.2831853 * R(), r = Math.sqrt(u), s = Math.sqrt(1 - u), sg = nz >= 0 ? 1 : -1, aa = -1 / (sg + nz), bb = nx * ny * aa, c = Math.cos(ph) * r, k = Math.sin(ph) * r;
        dx = (1 + sg * nx * nx * aa) * c + bb * k + nx * s; dy = sg * bb * c + (sg + ny * ny * aa) * k + ny * s; dz = -sg * nx * c - ny * k + nz * s; if (dx * gx + dy * gy + dz * gz <= 0) return; ox = px; oy = py; oz = pz;
      }
    }
  }
  return { path, tris: n };
}

if (!isMainThread && workerData?.eqWorker) {
  const { mod, name, W, H, spp, sab, ctr, G, seed, maxD } = workerData, sc = (await import(mod))[name](), tr = tracer(sc), F = new Float32Array(sab), C = new Int32Array(ctr), S = G * 3 + 8, cam = sc.cam;
  const f = norm3([cam.to[0] - cam.at[0], cam.to[1] - cam.at[1], cam.to[2] - cam.at[2]]), r = norm3(cr3(f, [0, 1, 0])), u = cr3(r, f), th = Math.tan((cam.fov * Math.PI) / 360), foc = cam.focus || Math.hypot(cam.to[0] - cam.at[0], cam.to[1] - cam.at[1], cam.to[2] - cam.at[2]), ap = cam.lens || 0;
  const out = new Float64Array(G * 3), aux = new Float64Array(8);
  for (;;) {
    const y = Atomics.add(C, 0, 1); if (y >= H) break;
    let s = (seed * 7919 + y * 104729) | 0; const R = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * S; let acc = new Float64Array(S);
      for (let k = 0; k < spp; k++) {
        out.fill(0); aux.fill(0);
        // filtro tenda de 1,2 px
        let a = R() * 2, b = R() * 2; a = a < 1 ? Math.sqrt(a) - 1 : 1 - Math.sqrt(2 - a); b = b < 1 ? Math.sqrt(b) - 1 : 1 - Math.sqrt(2 - b);
        const sx = (((x + 0.5 + a * 0.6) / W) * 2 - 1) * th * (W / H), sy = (1 - ((y + 0.5 + b * 0.6) / H) * 2) * th; let dx = f[0] + r[0] * sx + u[0] * sy, dy = f[1] + r[1] * sx + u[1] * sy, dz = f[2] + r[2] * sx + u[2] * sy, ox = cam.at[0], oy = cam.at[1], oz = cam.at[2];
        if (ap) { const q = Math.sqrt(R()) * ap, w = 6.2831853 * R(), lx = q * Math.cos(w), ly = q * Math.sin(w), px = ox + dx * foc, py = oy + dy * foc, pz = oz + dz * foc; ox += r[0] * lx + u[0] * ly; oy += r[1] * lx + u[1] * ly; oz += r[2] * lx + u[2] * ly; dx = px - ox; dy = py - oy; dz = pz - oz; }
        const l = 1 / Math.hypot(dx, dy, dz); tr.path(ox, oy, oz, dx * l, dy * l, dz * l, R, out, aux, maxD);
        for (let j = 0; j < G * 3; j++) acc[j] += out[j] === out[j] ? out[j] : 0; for (let j = 0; j < 8; j++) acc[G * 3 + j] += aux[j];
      }
      for (let j = 0; j < S; j++) F[o + j] = acc[j] / spp;
    }
  }
  parentPort.postMessage(tr.tris);
}
function norm3(a) { const l = Math.hypot(...a); return a.map((x) => x / l); }
function cr3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

export async function render({ mod, name, W, H, spp, G, threads = 3, seed = 1, maxD = 5 }) {
  const S = G * 3 + 8, sab = new SharedArrayBuffer(W * H * S * 4), ctr = new SharedArrayBuffer(4); let tris = 0;
  const C0 = new Int32Array(ctr), pg = setInterval(() => console.log(name, Math.min(H, C0[0]) + '/' + H), 20000);
  await Promise.all(Array.from({ length: threads }, (_, i) => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { eqWorker: 1, mod, name, W, H, spp, sab, ctr, G, seed, maxD } }); w.on('message', (t) => { tris = t; ok(); }); w.on('error', no); })));
  clearInterval(pg); return { data: new Float32Array(sab), W, H, G, S, tris };
}
