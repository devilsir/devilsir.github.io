/* Hotel Alchy — construtor de formas.
   Cada modelo do jogo é desenhado aqui por código: caixas de quina macia, tornos,
   tubos e cápsulas, juntos numa malha só. Não há arquivo de modelo para baixar. */
(function () {
  'use strict';
  const HA = window.HA = window.HA || {};
  const PI = Math.PI;

  /* ---------- matrizes 4×4 (coluna a coluna, como o WebGL espera) ---------- */
  const M = {
    um: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    mul(a, b, o) {
      o = o || new Array(16);
      for (let c = 0; c < 4; c++) {
        const x = b[c * 4], y = b[c * 4 + 1], z = b[c * 4 + 2], w = b[c * 4 + 3];
        for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * x + a[4 + r] * y + a[8 + r] * z + a[12 + r] * w;
      }
      return o;
    },
    /* posição, giro (x, depois y, depois z) e escala */
    trs(x, y, z, rx, ry, rz, sx, sy, sz) {
      if (sx === undefined) sx = 1; if (sy === undefined) sy = sx; if (sz === undefined) sz = sx;
      const cx = Math.cos(rx || 0), nx = Math.sin(rx || 0), cy = Math.cos(ry || 0), ny = Math.sin(ry || 0), cz = Math.cos(rz || 0), nz = Math.sin(rz || 0);
      return [
        (cy * cz) * sx, (cy * nz) * sx, -ny * sx, 0,
        (nx * ny * cz - cx * nz) * sy, (nx * ny * nz + cx * cz) * sy, nx * cy * sy, 0,
        (cx * ny * cz + nx * nz) * sz, (cx * ny * nz - nx * cz) * sz, cx * cy * sz, 0,
        x || 0, y || 0, z || 0, 1];
    },
    persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; },
    orto(l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; },
    olhar(e, c, u) {
      let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = 1 / Math.hypot(zx, zy, zz); zx *= l; zy *= l; zz *= l;
      let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = 1 / Math.hypot(xx, xy, xz); xx *= l; xy *= l; xz *= l;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
    },
    inv(m) {
      const o = new Array(16), a = m;
      const b0 = a[0] * a[5] - a[1] * a[4], b1 = a[0] * a[6] - a[2] * a[4], b2 = a[0] * a[7] - a[3] * a[4], b3 = a[1] * a[6] - a[2] * a[5], b4 = a[1] * a[7] - a[3] * a[5], b5 = a[2] * a[7] - a[3] * a[6];
      const b6 = a[8] * a[13] - a[9] * a[12], b7 = a[8] * a[14] - a[10] * a[12], b8 = a[8] * a[15] - a[11] * a[12], b9 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
      const d = 1 / (b0 * b11 - b1 * b10 + b2 * b9 + b3 * b8 - b4 * b7 + b5 * b6);
      o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b9) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b9) * d; o[2] = (a[13] * b5 - a[14] * b4 + a[15] * b3) * d; o[3] = (a[10] * b4 - a[9] * b5 - a[11] * b3) * d;
      o[4] = (a[6] * b8 - a[4] * b11 - a[7] * b7) * d; o[5] = (a[0] * b11 - a[2] * b8 + a[3] * b7) * d; o[6] = (a[14] * b2 - a[12] * b5 - a[15] * b1) * d; o[7] = (a[8] * b5 - a[10] * b2 + a[11] * b1) * d;
      o[8] = (a[4] * b10 - a[5] * b8 + a[7] * b6) * d; o[9] = (a[1] * b8 - a[0] * b10 - a[3] * b6) * d; o[10] = (a[12] * b4 - a[13] * b2 + a[15] * b0) * d; o[11] = (a[9] * b2 - a[8] * b4 - a[11] * b0) * d;
      o[12] = (a[5] * b7 - a[4] * b9 - a[6] * b6) * d; o[13] = (a[0] * b9 - a[1] * b7 + a[2] * b6) * d; o[14] = (a[13] * b1 - a[12] * b3 - a[14] * b0) * d; o[15] = (a[8] * b3 - a[9] * b1 + a[10] * b0) * d;
      return o;
    },
    ponto(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; }
  };
  HA.M = M;

  /* ---------- paleta da casa ---------- */
  const COR = {
    latao: '#c79a4b', latao2: '#e0b968', cobre: '#c0744a', aco: '#b4bdc4', acoEsc: '#77828b', grafite: '#2c2f36', preto: '#1a1b20',
    nogueira: '#5c3a28', nogueira2: '#74492f', mel: '#a8703e', carvalho: '#c49a68', creme: '#f1e6d2', marfim: '#faf5ea', papel: '#efe5cf',
    garrafa: '#1d4a42', petroleo: '#22526a', salvia: '#8dab97', rosa: '#d8a39c', terracota: '#bf6346', vinho: '#7a2935', mostarda: '#d9a441',
    noite: '#1b2740', ceu: '#8fc4d8', porcelana: '#f6f4ee', borracha: '#34363c', vidro: '#cfe6e8', folha: '#4d7f4a', folha2: '#6e9b52', terra: '#5b4030', couro: '#8a4b2e'
  };
  HA.COR = COR;
  const cache = new Map();
  /* cor em raiz quadrada do linear: o shader eleva ao quadrado e sobra precisão nos escuros */
  function rgb(h) {
    if (Array.isArray(h)) return h;
    let r = cache.get(h); if (r) return r;
    let s = COR[h] || h; s = s.replace('#', ''); if (s.length === 3) s = s.replace(/./g, '$&$&');
    const f = i => { const c = parseInt(s.substr(i, 2), 16) / 255; return Math.sqrt(c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)); };
    r = [f(0), f(2), f(4)]; cache.set(h, r); return r;
  }
  HA.rgb = rgb;
  HA.misturar = (a, b, t) => { a = rgb(a); b = rgb(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };

  /* ---------- a forma ---------- */
  /* materiais prontos: cor, aspereza, metal */
  const MAT = {
    latao: ['latao', .30, 1], latao2: ['latao2', .22, 1], cobre: ['cobre', .26, 1], aco: ['aco', .34, 1], acoEsc: ['acoEsc', .4, 1], grafite: ['grafite', .5, .3], preto: ['preto', .35, 0],
    nogueira: ['nogueira', .46, 0], nogueira2: ['nogueira2', .5, 0], mel: ['mel', .5, 0], carvalho: ['carvalho', .55, 0], creme: ['creme', .6, 0], marfim: ['marfim', .5, 0], porcelana: ['porcelana', .14, 0],
    garrafa: ['garrafa', .55, 0], petroleo: ['petroleo', .55, 0], borracha: ['borracha', .85, 0], papel: ['papel', .9, 0]
  };
  class Forma {
    constructor() { this.P = []; this.N = []; this.C = []; this.Q = []; this.U = []; this.I = []; this.m = M.um(); this.pilha = []; this.c = [1, 1, 1]; this.asp = .6; this.met = 0; this.luz = 0; this.tinta = 0; this.vento = 0; this.tex = 0; this.v = null; }
    /* escolhe o material: nome pronto ou cor + opções */
    mat(cor, asp, met, op) {
      const p = typeof cor === 'string' && MAT[cor];
      if (p) { this.c = rgb(p[0]); this.asp = asp === undefined ? p[1] : asp; this.met = met === undefined ? p[2] : met; }
      else { this.c = rgb(cor); this.asp = asp === undefined ? .6 : asp; this.met = met || 0; }
      this.luz = op && op.luz || 0; this.tinta = op && op.tinta || 0; this.vento = op && op.vento || 0; this.tex = op && op.tex || 0;
      return this;
    }
    em(x, y, z, rx, ry, rz, s, fn) {
      if (typeof s === 'function') { fn = s; s = 1; }
      this.pilha.push(this.m); this.m = M.mul(this.m, Array.isArray(s) ? M.trs(x, y, z, rx, ry, rz, s[0], s[1], s[2]) : M.trs(x, y, z, rx, ry, rz, s, s, s));
      fn(this); this.m = this.pilha.pop(); return this;
    }
    /* repete em volta do eixo y */
    volta(n, fn) { for (let i = 0; i < n; i++) this.em(0, 0, 0, 0, i / n * 2 * PI, 0, () => fn(this, i)); return this; }
    lados(fn) { fn(-1); fn(1); return this; }
    vert(x, y, z, nx, ny, nz, u, v) {
      const m = this.m, n = this.P.length / 3;
      this.P.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
      /* normal com escala desigual: divide pelo quadrado da escala de cada eixo */
      const a = m[0] * m[0] + m[1] * m[1] + m[2] * m[2], b = m[4] * m[4] + m[5] * m[5] + m[6] * m[6], c = m[8] * m[8] + m[9] * m[9] + m[10] * m[10];
      const X = nx / a, Y = ny / b, Z = nz / c;
      let i = m[0] * X + m[4] * Y + m[8] * Z, j = m[1] * X + m[5] * Y + m[9] * Z, k = m[2] * X + m[6] * Y + m[10] * Z;
      const l = 1 / (Math.hypot(i, j, k) || 1); this.N.push(i * l, j * l, k * l, this.vento);
      this.C.push(this.c[0], this.c[1], this.c[2], this.luz); this.Q.push(this.asp, this.met, this.tinta, this.tex); this.U.push(u || 0, v || 0);
      return n;
    }
    tri(a, b, c) { this.I.push(a, b, c); }
    quad(a, b, c, d) { this.I.push(a, b, c, a, c, d); }

    /* caixa de quina macia; y é a base */
    caixa(w, h, d, x, y, z, r) {
      x = x || 0; y = y || 0; z = z || 0; if (r === undefined) r = .018; r = Math.min(r, w * .45, h * .45, d * .45);
      const a = w / 2, b = h / 2, c = d / 2, cy = y + b; const id = {};
      const F = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
      for (const [e, s] of F) for (const p of [-1, 1]) for (const q of [-1, 1]) {
        const v = [0, 0, 0], n = [0, 0, 0]; n[e] = s; const o1 = (e + 1) % 3, o2 = (e + 2) % 3; const T = [a, b, c];
        v[e] = s * T[e]; v[o1] = p * (T[o1] - r); v[o2] = q * (T[o2] - r);
        id[e + ',' + s + ',' + p + ',' + q] = this.vert(v[0] + x, v[1] + cy, v[2] + z, n[0], n[1], n[2], .5 + p * .5, .5 + q * .5);
      }
      const g = (e, s, p, q) => id[e + ',' + s + ',' + p + ',' + q];
      for (const [e, s] of F) { const A = g(e, s, -1, -1), B = g(e, s, 1, -1), C = g(e, s, 1, 1), D = g(e, s, -1, 1); s > 0 ? this.quad(A, B, C, D) : this.quad(A, D, C, B); }
      if (r > 0) {
        /* arestas: face (e,s1) com face (o1,s2), ao longo de o2 */
        for (let e = 0; e < 3; e++) for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) {
          const A = g(e, s1, s2, -1), B = g(e, s1, s2, 1), o1 = (e + 1) % 3; const C = g(o1, s2, 1, s1), D = g(o1, s2, -1, s1);
          s1 * s2 > 0 ? this.quad(A, D, C, B) : this.quad(A, B, C, D);
        }
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const A = g(0, sx, sy, sz), B = g(1, sy, sz, sx), C = g(2, sz, sx, sy); sx * sy * sz > 0 ? this.tri(A, B, C) : this.tri(A, C, B); }
      }
      return this;
    }
    /* perfil [raio, altura] girado em volta do y; quinas acima de ~45° ficam vivas */
    torno(perfil, seg, x, y, z, op) {
      seg = seg || 18; x = x || 0; y = y || 0; z = z || 0; const arco = op && op.arco || 2 * PI, ini = op && op.ini || 0, onda = op && op.onda || 0, nOnda = op && op.nOnda || 8;
      const n = perfil.length, S = [];
      for (let i = 0; i < n - 1; i++) { const dr = perfil[i + 1][0] - perfil[i][0], dy = perfil[i + 1][1] - perfil[i][1], l = Math.hypot(dr, dy) || 1; S.push([dy / l, -dr / l]); }
      const an = []; /* anéis: [r, y, nr, ny] */ const liga = [];
      for (let i = 0; i < n; i++) {
        const a = S[Math.max(0, i - 1)], b = S[Math.min(n - 2, i)];
        if (i > 0 && i < n - 1 && a[0] * b[0] + a[1] * b[1] < .7) { an.push([perfil[i][0], perfil[i][1], a[0], a[1]]); liga.push(0); an.push([perfil[i][0], perfil[i][1], b[0], b[1]]); liga.push(1); }
        else { let r = a[0] + b[0], h = a[1] + b[1]; const l = Math.hypot(r, h) || 1; an.push([perfil[i][0], perfil[i][1], r / l, h / l]); liga.push(1); }
      }
      const base = [];
      for (const [r, h, nr, ny] of an) { const f = this.P.length / 3; base.push(f); for (let j = 0; j <= seg; j++) { const t = ini + j / seg * arco, c = Math.sin(t), s = Math.cos(t), k = r * (1 + (onda ? onda * Math.cos(t * nOnda) : 0)); this.vert(x + c * k, y + h, z + s * k, c * nr, ny, s * nr, j / seg, h); } }
      for (let i = 0; i < an.length - 1; i++) { if (!liga[i]) continue; const A = base[i], B = base[i + 1]; for (let j = 0; j < seg; j++) { if (an[i][0] > 1e-5) this.tri(A + j, A + j + 1, B + j + 1); if (an[i + 1][0] > 1e-5) this.tri(A + j, B + j + 1, B + j); } }
      return this;
    }
    cil(r1, r2, h, x, y, z, seg, q) {
      if (q === undefined) q = Math.min(.012, r1 * .3, h * .3); if (r2 === undefined || r2 === null) r2 = r1;
      return this.torno(q > 0 ? [[0, 0], [Math.max(0, r1 - q), 0], [r1, q], [r2, h - q], [Math.max(0, r2 - q), h], [0, h]] : [[0, 0], [r1, 0], [r2, h], [0, h]], seg || 16, x, y, z);
    }
    esfera(r, x, y, z, sx, sy, sz, seg) {
      seg = seg || 14; const an = Math.max(5, seg * .6 | 0); if (sx === undefined) sx = 1; if (sy === undefined) sy = sx; if (sz === undefined) sz = sx;
      return this.em(x || 0, y || 0, z || 0, 0, 0, 0, [sx, sy, sz], () => { const p = []; for (let i = 0; i <= an; i++) { const t = -PI / 2 + i / an * PI; p.push([i === 0 || i === an ? 0 : Math.cos(t) * r, Math.sin(t) * r]); } this.torno(p, seg); });
    }
    /* cúpula: metade de cima da esfera */
    cupula(r, x, y, z, sy, seg) { const p = [], n = 7; for (let i = 0; i <= n; i++) { const t = i / n * PI / 2; p.push([i === n ? 0 : Math.cos(t) * r, Math.sin(t) * r * (sy || 1)]); } return this.torno(p, seg || 18, x, y, z); }
    toro(R, r, x, y, z, rx, rz, arco, seg, ini) {
      const k = seg || 22, q = 8; return this.em(x || 0, y || 0, z || 0, rx || 0, 0, rz || 0, () => {
        const b = this.P.length / 3, A = arco || 2 * PI, i0 = ini || 0;
        for (let i = 0; i <= k; i++) { const t = i0 + i / k * A, c = Math.cos(t), s = Math.sin(t); for (let j = 0; j <= q; j++) { const f = j / q * 2 * PI, u = Math.cos(f), v = Math.sin(f); this.vert((R + r * u) * c, r * v, (R + r * u) * s, u * c, v, u * s); } }
        for (let i = 0; i < k; i++) for (let j = 0; j < q; j++) { const a = b + i * (q + 1) + j; this.quad(a, a + 1, a + q + 2, a + q + 1); }
      });
    }
    /* tubo que segue pontos (curva suave); raio fixo ou função 0..1 */
    tubo(pts, r, seg, div, reto) {
      const q = seg || 8, F = typeof r === 'function' ? r : () => r; const C = [];
      if (reto || pts.length < 3) C.push(...pts); else { const d = div || 5; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)]; for (let k = 0; k < d; k++) { const t = k / d, t2 = t * t, t3 = t2 * t; C.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t3))); } } C.push(pts[pts.length - 1]); }
      const n = C.length, b0 = this.P.length / 3; let ux = 0, uy = 0, uz = 0;
      for (let i = 0; i < n; i++) {
        const A = C[Math.max(0, i - 1)], B = C[Math.min(n - 1, i + 1)]; let tx = B[0] - A[0], ty = B[1] - A[1], tz = B[2] - A[2]; const l = 1 / (Math.hypot(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l;
        if (i === 0) { if (Math.abs(ty) < .9) { ux = 0; uy = 1; uz = 0; } else { ux = 1; uy = 0; uz = 0; } }
        let d = ux * tx + uy * ty + uz * tz; ux -= d * tx; uy -= d * ty; uz -= d * tz; d = 1 / (Math.hypot(ux, uy, uz) || 1); ux *= d; uy *= d; uz *= d;
        const wx = ty * uz - tz * uy, wy = tz * ux - tx * uz, wz = tx * uy - ty * ux, R = F(i / (n - 1));
        for (let j = 0; j <= q; j++) { const t = j / q * 2 * PI, c = Math.cos(t), s = Math.sin(t), nx = ux * c + wx * s, ny = uy * c + wy * s, nz = uz * c + wz * s; this.vert(C[i][0] + nx * R, C[i][1] + ny * R, C[i][2] + nz * R, nx, ny, nz); }
      }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < q; j++) { const a = b0 + i * (q + 1) + j; this.quad(a, a + 1, a + q + 2, a + q + 1); }
      const tampa = (i, s) => { const p = C[i], o = C[i === 0 ? 1 : n - 2], l = Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) || 1, N = [(p[0] - o[0]) / l, (p[1] - o[1]) / l, (p[2] - o[2]) / l], c = this.vert(p[0] + N[0] * F(i ? 1 : 0) * .5, p[1] + N[1] * F(i ? 1 : 0) * .5, p[2] + N[2] * F(i ? 1 : 0) * .5, N[0], N[1], N[2]); for (let j = 0; j < q; j++) { const a = b0 + i * (q + 1) + j; s ? this.tri(a, c, a + 1) : this.tri(a, a + 1, c); } };
      tampa(0, true); tampa(n - 1, false); return this;
    }
    /* membro: cápsula entre dois pontos, com dois raios */
    membro(a, b, r1, r2, seg) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz), p = []; if (r2 === undefined) r2 = r1;
      for (let i = 0; i <= 4; i++) { const t = -PI / 2 + i / 4 * PI / 2; p.push([i ? Math.cos(t) * r1 : 0, Math.sin(t) * r1]); }
      for (let i = 0; i <= 4; i++) { const t = i / 4 * PI / 2; p.push([i < 4 ? Math.cos(t) * r2 : 0, L + Math.sin(t) * r2]); }
      const ry = Math.atan2(dx, dz), rx = Math.atan2(Math.hypot(dx, dz), dy);
      return this.em(a[0], a[1], a[2], 0, ry, 0, () => this.em(0, 0, 0, rx, 0, 0, () => this.torno(p, seg || 12)));
    }
    /* placa com imagem do atlas; olha para +z */
    placa(nome, w, h, x, y, z, op) {
      const r = HA.atlas(nome), t = this.tex; this.tex = 1; if (op && op.luz !== undefined) this.luz = op.luz; if (!op || !op.cor) this.c = [1, 1, 1];
      this.em(x || 0, y || 0, z || 0, op && op.rx || 0, op && op.ry || 0, op && op.rz || 0, () => {
        const a = this.vert(-w / 2, -h / 2, 0, 0, 0, 1, r[0], r[3]), b = this.vert(w / 2, -h / 2, 0, 0, 0, 1, r[2], r[3]), c = this.vert(w / 2, h / 2, 0, 0, 0, 1, r[2], r[1]), d = this.vert(-w / 2, h / 2, 0, 0, 0, 1, r[0], r[1]); this.quad(a, b, c, d);
      }); this.tex = t; this.luz = 0; return this;
    }
    /* polígono convexo no plano xy, extrudado em z */
    recorte(pts, d, x, y, z) {
      return this.em(x || 0, y || 0, z || 0, 0, 0, 0, () => {
        for (const s of [1, -1]) { const b = pts.map(p => this.vert(p[0], p[1], s * d / 2, 0, 0, s)); for (let i = 1; i < b.length - 1; i++) s > 0 ? this.tri(b[0], b[i], b[i + 1]) : this.tri(b[0], b[i + 1], b[i]); }
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = (q[1] - p[1]) / l, ny = -(q[0] - p[0]) / l; const a = this.vert(p[0], p[1], d / 2, nx, ny, 0), b = this.vert(p[0], p[1], -d / 2, nx, ny, 0), c = this.vert(q[0], q[1], -d / 2, nx, ny, 0), e = this.vert(q[0], q[1], d / 2, nx, ny, 0); this.quad(a, b, c, e); }
      });
    }
    /* folha: lâmina curva de dois lados, balança com o vento */
    folha(L, w, x, y, z, ry, queda, op) {
      return this.em(x, y, z, 0, ry, 0, () => {
        const n = 4, v0 = this.vento, b = this.P.length / 3;
        for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const t = i / n, larg = w * Math.sin(PI * Math.min(1, t * .92 + .08)) * .5, px = Math.sin(t * queda) / Math.max(.2, queda) * L, py = (op && op.sobe || 0) * L * t + (Math.cos(t * queda) - 1) / Math.max(.2, queda) * L * .9; const nx = Math.sin(t * queda) * s, ny = Math.cos(t * queda) * s; this.vento = v0 * t; this.vert(0 - larg, py + .02 * w, px, -.35 * s, ny, nx); this.vert(0, py, px, 0, ny, nx); this.vert(larg, py + .02 * w, px, .35 * s, ny, nx); }
        for (let f = 0; f < 2; f++) for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const a = b + f * (n + 1) * 3 + i * 3 + k; f ? this.quad(a, a + 1, a + 4, a + 3) : this.quad(a, a + 3, a + 4, a + 1); }
        this.vento = v0;
      });
    }
    /* esfera amassada por ruído: copa de árvore, arbusto, nuvem, pelo */
    tufo(r, x, y, z, sx, sy, sz, sem, amp, seg) {
      seg = seg || 12; const an = Math.max(5, seg * .62 | 0), b = this.P.length / 3; amp = amp === undefined ? .16 : amp; sem = sem || 0;
      return this.em(x, y, z, 0, 0, 0, [sx || 1, sy || sx || 1, sz || sx || 1], () => {
        const R = (a, e) => r * (1 + amp * (Math.sin(a * 3 + sem) * Math.cos(e * 4 + sem * 1.7) + .6 * Math.sin(a * 5 + e * 7 + sem * 2.3)));
        for (let i = 0; i <= an; i++) for (let j = 0; j <= seg; j++) { const e = -PI / 2 + i / an * PI, a = (j % seg) / seg * 2 * PI, ce = Math.cos(e), k = R(a, e), h = .05, ka = R(a + h, e) - k, ke = R(a, e + h) - k; const nx0 = Math.sin(a) * ce, ny0 = Math.sin(e), nz0 = Math.cos(a) * ce; this.vert(nx0 * k, ny0 * k, nz0 * k, nx0 - ka / (r * h) * Math.cos(a) + ke / (r * h) * Math.sin(a) * Math.sin(e), ny0 - ke / (r * h) * ce, nz0 + ka / (r * h) * Math.sin(a) + ke / (r * h) * Math.cos(a) * Math.sin(e)); }
        for (let i = 0; i < an; i++) for (let j = 0; j < seg; j++) { const a = b + i * (seg + 1) + j; this.quad(a, a + 1, a + seg + 2, a + seg + 1); }
      });
    }
    /* junta outra malha crua {pos,col,idx} — usada pelos penteados */
    crua(buf, sombra) {
      const b = this.P.length / 3, n = buf.pos.length / 3, nor = new Float32Array(n * 3), p = buf.pos;
      for (let i = 0; i < buf.idx.length; i += 3) { const a = buf.idx[i] * 3, c = buf.idx[i + 1] * 3, d = buf.idx[i + 2] * 3; const ux = p[c] - p[a], uy = p[c + 1] - p[a + 1], uz = p[c + 2] - p[a + 2], vx = p[d] - p[a], vy = p[d + 1] - p[a + 1], vz = p[d + 2] - p[a + 2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, c, d]) { nor[k] += x; nor[k + 1] += y; nor[k + 2] += z; } }
      const c0 = this.c; for (let i = 0; i < n; i++) { const s = sombra ? Math.min(1.15, buf.col[i * 3]) : 1; this.c = [c0[0] * s, c0[1] * s, c0[2] * s]; this.vert(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); }
      this.c = c0; for (const i of buf.idx) this.I.push(b + i); return this;
    }
    limites() { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], P = this.P; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { if (P[i + k] < a[k]) a[k] = P[i + k]; if (P[i + k] > b[k]) b[k] = P[i + k]; } return P.length ? [a, b] : [[0, 0, 0], [0, 0, 0]]; }
    /* empacota em 28 bytes por vértice; escurece de leve o pé e o avesso de cada peça */
    empacotar(assentar) {
      const n = this.P.length / 3, buf = new ArrayBuffer(n * 28), f = new Float32Array(buf), i8 = new Int8Array(buf), u8 = new Uint8Array(buf), u16 = new Uint16Array(buf);
      for (let i = 0; i < n; i++) {
        const y = this.P[i * 3 + 1], ny = this.N[i * 4 + 1]; let s = 1;
        if (assentar) { s = .74 + .26 * Math.min(1, Math.max(0, y / .3)); if (ny < -.3) s *= .82; if (this.C[i * 4 + 3] > 0) s = 1; }
        f[i * 7] = this.P[i * 3]; f[i * 7 + 1] = y; f[i * 7 + 2] = this.P[i * 3 + 2]; const o = i * 28;
        for (let k = 0; k < 4; k++) { i8[o + 12 + k] = Math.round(Math.max(-1, Math.min(1, this.N[i * 4 + k])) * 127); const c = this.C[i * 4 + k]; u8[o + 16 + k] = Math.round(Math.max(0, Math.min(1, k < 3 ? c * Math.sqrt(s) : c)) * 255); }
        const Q = this.Q; u8[o + 20] = Q[i * 4] * 255; u8[o + 21] = Q[i * 4 + 1] * 255; u8[o + 22] = Q[i * 4 + 2] * 255; u8[o + 23] = Q[i * 4 + 3];
        u16[i * 14 + 12] = Math.round(this.U[i * 2] * 65535); u16[i * 14 + 13] = Math.round(this.U[i * 2 + 1] * 65535);
      }
      return { dados: buf, indices: n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), n: this.I.length, limites: this.limites() };
    }
  }
  HA.Forma = Forma;
  HA.sorte = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
})();
