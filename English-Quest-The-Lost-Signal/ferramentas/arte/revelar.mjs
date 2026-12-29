// "Revelação": reduz o ruído, aplica brilho, tom de filme e grava PNG com transparência.
import zlib from 'node:zlib';
import fs from 'node:fs';

/** À-trous guiado por normal, profundidade e cor. Devolve um buffer RGB por grupo de luz. */
export function limpar(r, iters = 5) {
  const { data, W, H, G, S } = r, n = W * H, A = G * 3, groups = [];
  const al = new Float32Array(n * 3), nr = new Float32Array(n * 3), dp = new Float32Array(n), cov = new Float32Array(n);
  for (let i = 0; i < n; i++) { const o = i * S + A, c = data[o + 7]; cov[i] = c; const k = c > 1e-4 ? 1 / c : 0; for (let j = 0; j < 3; j++) { al[i * 3 + j] = data[o + j] * k; nr[i * 3 + j] = data[o + 3 + j] * k; } dp[i] = data[o + 6] * k; }
  const K = [1 / 16, 1 / 4, 3 / 8, 1 / 4, 1 / 16];
  for (let g = 0; g < G; g++) {
    let a = new Float32Array(n * 3), b = new Float32Array(n * 3), any = false;
    for (let i = 0; i < n; i++) { const c = cov[i]; if (c < 1e-4) continue; for (let j = 0; j < 3; j++) { const v = data[i * S + g * 3 + j] / c / (al[i * 3 + j] + 0.02); a[i * 3 + j] = v; if (v > 0) any = true; } }
    if (!any) { groups.push(null); continue; }
    // vaga-lumes: limita o pixel ao segundo maior vizinho
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let m1 = 0, m2 = 0, m3 = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { if (!u && !v) continue; const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = (Y * W + X) * 3, l = a[q] + a[q + 1] + a[q + 2]; if (l > m1) { m3 = m2; m2 = m1; m1 = l; } else if (l > m2) { m3 = m2; m2 = l; } else if (l > m3) m3 = l; } const l = a[i * 3] + a[i * 3 + 1] + a[i * 3 + 2], cap = m3 * 1.15 + 1e-3, k = l > cap ? cap / l : 1; for (let j = 0; j < 3; j++) b[i * 3 + j] = a[i * 3 + j] * k; }
    [a, b] = [b, a];
    for (let it = 0; it < iters; it++) {
      const st = 1 << it, sl = 1.1 / (it + 1);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, i3 = i * 3; if (cov[i] < 1e-4) continue;
        const nx = nr[i3], ny = nr[i3 + 1], nz = nr[i3 + 2], d0 = dp[i], r0 = a[i3], g0 = a[i3 + 1], b0 = a[i3 + 2], l0 = r0 + g0 + b0, a0 = al[i3], a1 = al[i3 + 1], a2 = al[i3 + 2]; let w = 0, R = 0, Gr = 0, B = 0;
        for (let v = -2; v <= 2; v++) { const Y = y + v * st; if (Y < 0 || Y >= H) continue; for (let u = -2; u <= 2; u++) { const X = x + u * st; if (X < 0 || X >= W) continue; const q = Y * W + X, q3 = q * 3; if (cov[q] < 1e-4) continue;
          const dn = nx * nr[q3] + ny * nr[q3 + 1] + nz * nr[q3 + 2]; if (dn < 0.5) continue; const dd = Math.abs(dp[q] - d0) / (0.02 * st + 0.01), da = Math.abs(al[q3] - a0) + Math.abs(al[q3 + 1] - a1) + Math.abs(al[q3 + 2] - a2), l = a[q3] + a[q3 + 1] + a[q3 + 2], dl = Math.abs(l - l0) / (sl * (l0 + l) * 0.5 + 0.004); const e = dd * 0.35 + da * 14 + dl; if (e > 7) continue;
          const dn2 = dn * dn, dn8 = dn2 * dn2 * dn2 * dn2, k = K[u + 2] * K[v + 2] * dn8 * dn8 * Math.exp(-e); w += k; R += a[q3] * k; Gr += a[q3 + 1] * k; B += a[q3 + 2] * k; } }
        if (w > 1e-9) { b[i3] = R / w; b[i3 + 1] = Gr / w; b[i3 + 2] = B / w; } else { b[i3] = r0; b[i3 + 1] = g0; b[i3 + 2] = b0; }
      }
      [a, b] = [b, a];
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) a[i * 3 + j] *= al[i * 3 + j] + 0.02; // volta a cor do objeto
    groups.push(a);
  }
  return { groups, cov, dp, W, H };
}

function blur(src, W, H, r) { // três médias móveis = gaussiana
  let a = src, b = new Float32Array(src.length); const w = 2 * r + 1;
  for (let p = 0; p < 3; p++) {
    for (let y = 0; y < H; y++) for (let c = 0; c < 3; c++) { let s = 0; for (let x = -r; x <= r; x++) s += x >= 0 && x < W ? a[(y * W + x) * 3 + c] : 0; for (let x = 0; x < W; x++) { b[(y * W + x) * 3 + c] = s / w; const p1 = x + r + 1, p0 = x - r; if (p1 < W) s += a[(y * W + p1) * 3 + c]; if (p0 >= 0) s -= a[(y * W + p0) * 3 + c]; } }
    const d = new Float32Array(src.length);
    for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) { let s = 0; for (let y = -r; y <= r; y++) s += y >= 0 && y < H ? b[(y * W + x) * 3 + c] : 0; for (let y = 0; y < H; y++) { d[(y * W + x) * 3 + c] = s / w; const p1 = y + r + 1, p0 = y - r; if (p1 < H) s += b[(p1 * W + x) * 3 + c]; if (p0 >= 0) s -= b[(p0 * W + x) * 3 + c]; } }
    a = d;
  }
  return a;
}
const film = (x) => { x = Math.max(0, x); return Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)); };
const enc = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055), dec = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

/** Junta os grupos com pesos e devolve RGBA 8 bits. bg = cor da página por trás (hex). */
export function compor(l, pesos, { exp = 1, glow = 0.35, bg = '#15131f', sat = 1.08, grain = 0.012, opaco = false, lift = [0, 0, 0] } = {}) {
  const { W, H, cov } = l, n = W * H, c = new Float32Array(n * 3);
  l.groups.forEach((g, i) => { const w = pesos[i] ?? 0; if (g && w) for (let k = 0; k < n * 3; k++) c[k] += g[k] * w * exp; });
  const hot = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = cov[i], m = Math.max(c[i * 3], c[i * 3 + 1], c[i * 3 + 2]), k = m > 0.8 ? (Math.min(m, 9) - 0.8) / m : 0; for (let j = 0; j < 3; j++) hot[i * 3 + j] = c[i * 3 + j] * k * a; }
  const s = W / 1200, b1 = blur(hot, W, H, Math.max(1, Math.round(5 * s))), b2 = blur(hot, W, H, Math.round(20 * s) || 1), b3 = blur(hot, W, H, Math.round(64 * s) || 1);
  const B = [1, 3, 5].map((k) => parseInt(bg.slice(k, k + 2), 16) / 255), out = new Uint8Array(n * 4); let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  for (let i = 0; i < n; i++) {
    const a = Math.min(1, cov[i]), v = [0, 0, 0], h = [0, 0, 0]; for (let j = 0; j < 3; j++) h[j] = (b1[i * 3 + j] * 0.45 + b2[i * 3 + j] * 0.6 + b3[i * 3 + j] * 0.8) * glow;
    for (let j = 0; j < 3; j++) v[j] = film(c[i * 3 + j] + h[j] * a);
    const y = v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722; for (let j = 0; j < 3; j++) v[j] = Math.min(1, Math.max(0, y + (v[j] - y) * sat));
    const hl = Math.max(h[0], h[1], h[2]), ga = opaco ? 1 : Math.max(a, Math.min(1, 1 - Math.exp(-hl * 1.6))), g = R() * grain;
    for (let j = 0; j < 3; j++) { const back = dec(B[j]), over = back + film(h[j]) * (1 - back) * 0.9, I = enc(Math.min(1, v[j] * a + over * (1 - a))) + lift[j] + g * a; out[i * 4 + j] = Math.max(0, Math.min(255, Math.round((ga > 0.003 ? (I - (1 - ga) * B[j]) / ga : 0) * 255))); }
    out[i * 4 + 3] = Math.round(ga * 255);
  }
  return out;
}

const crcT = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
export function png(file, rgba, W, H, bg) {
  const raw = Buffer.alloc((W * 4 + 1) * H); const src = Buffer.from(rgba.buffer, rgba.byteOffset, rgba.length);
  if (bg) { const B = [1, 3, 5].map((k) => parseInt(bg.slice(k, k + 2), 16)); for (let i = 0; i < W * H; i++) { const a = src[i * 4 + 3] / 255; for (let j = 0; j < 3; j++) src[i * 4 + j] = src[i * 4 + j] * a + B[j] * (1 - a); src[i * 4 + 3] = 255; } }
  for (let y = 0; y < H; y++) src.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4); d.copy(b, 8); let c = 0xffffffff; for (let i = 4; i < 8 + d.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); b.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + d.length); return b; };
  const h = Buffer.alloc(13); h.writeUInt32BE(W, 0); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 6;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw, { level: 3 })), chunk('IEND', Buffer.alloc(0))]));
}
