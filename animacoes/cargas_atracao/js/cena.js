/* Desenha a mesa. Não decide nada: recebe o estado e pinta. */
(function (raiz) {
  'use strict';
  const { L, A, K, prende } = raiz.Fisica;
  const MAT = { carga: 0, aluminio: 1, cobre: 2, vidro: 3, pele: 4, la: 5, seda: 6, madeira: 7, ambar: 8, isopor: 9, teflon: 10, q: 11 };
  const TAU = Math.PI * 2;
  const volta = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };

  class Cena {
    constructor(canvas) {
      this.cv = canvas;
      const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
      if (!gl) throw new Error('sem WebGL2');
      this.v = { a: 1, b: 0, ox: 0, oy: 0 }; this.escala = 1; this.nitidez = 1; this.t = 0; this.calmo = false;
      this.vis = new Map(); this.fantasmas = []; this.particulas = []; this.raios = []; this.ondas = []; this.rastros = new Map();
      this.pronto = false; this.cap = 0;
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.pronto = false; });
      canvas.addEventListener('webglcontextrestored', () => { this.tex = null; this._montar(); this._subirFios(); this._tentar(); });
      this._montar();
      this._semear(innerWidth < 760 || innerHeight < 480 ? 4300 : 6600);
      this._tentar();
    }

    /* ---------- preparo ---------- */
    _montar() {
      const gl = this.gl, sh = raiz.Shaders;
      this.par = gl.getExtension('KHR_parallel_shader_compile');
      this.pronto = false; this._laca = 0; this.pg = {}; const pend = this.pend = [];
      for (const n in sh) {
        const p = gl.createProgram(), s = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((t, i) => { const x = gl.createShader(t); gl.shaderSource(x, sh[n][i]); gl.compileShader(x); gl.attachShader(p, x); return x; });
        ['a', 'i_c', 'i_e', 'i_q', 'i_p', 'i_j', 'i_d', 'i_a', 'i_b'].forEach((a, i) => gl.bindAttribLocation(p, i, a));
        gl.linkProgram(p); pend.push([n, p, s]);
      }
      this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      this.so = this._vao();
      this.lotes = { corpo: this._lote([1, 2, 3], 64), sombra: this._lote([1, 2], 64), marca: this._lote([1, 2], 600), seta: this._lote([1, 2, 3], 96), luz: this._lote([1, 2], 700) };
      this.fitas = { vao: gl.createVertexArray(), buf: gl.createBuffer(), dados: new Float32Array(8 * 16000), n: 0 };
      gl.bindVertexArray(this.fitas.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.fitas.buf); gl.bufferData(gl.ARRAY_BUFFER, this.fitas.dados.byteLength, gl.DYNAMIC_DRAW);
      [7, 8].forEach((loc, i) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 32, i * 16); });
      gl.bindVertexArray(null);
    }
    /* Os shaders compilam em segundo plano; a mesa aparece quando todos terminam. */
    _tentar() {
      const gl = this.gl;
      if (gl.isContextLost()) return;
      if (this.par && this.pend.some(([, p]) => !gl.getProgramParameter(p, this.par.COMPLETION_STATUS_KHR))) { setTimeout(() => this._tentar(), 30); return; }
      for (const [n, p, s] of this.pend) {
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { this.erro = 'shader ' + n + ': ' + (gl.getProgramInfoLog(p) || '') + s.map(x => gl.getShaderInfoLog(x) || '').join(' '); console.error(this.erro); if (this.aoFalhar) this.aoFalhar(); return; }
        const u = {}, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < k; i++) { const nome = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[nome] = gl.getUniformLocation(p, nome); }
        this.pg[n] = { p, u };
      }
      this.pronto = true; if (this.aoPronto) this.aoPronto();
    }
    _vao() {
      const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null); return vao;
    }
    _lote(locs, max) {
      const gl = this.gl, vao = this._vao(), buf = gl.createBuffer(), passo = locs.length * 4;
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, max * passo * 4, gl.DYNAMIC_DRAW);
      locs.forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, passo * 4, i * 16); gl.vertexAttribDivisor(l, 1); });
      gl.bindVertexArray(null);
      return { vao, buf, passo, max, n: 0, d: new Float32Array(max * passo) };
    }

    /* Filamentos em grade embaralhada: parecem ao acaso, mas sem buracos. */
    _semear(alvo) {
      let s = 20261229; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
      const passo = Math.sqrt(L * A / alvo), nx = Math.round(L / passo), ny = Math.round(A / passo), P = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const x = (i + (j % 2 ? .75 : .25) + (r() - .5) * .8) * L / nx, y = (j + .5 + (r() - .5) * .8) * A / ny;
        const dx = Math.max(3.7 - Math.min(x, L - x), 0), dy = Math.max(3.7 - Math.min(y, A - y), 0);
        if (Math.hypot(dx, dy) > 1.7) continue;
        P.push(x, y);
      }
      const n = this.N = P.length / 2;
      this.fioH = Math.ceil(n / 128);
      this.fio = { fixo: new Float32Array(128 * this.fioH * 4), d: new Float32Array(128 * this.fioH * 4), x: new Float32Array(n), y: new Float32Array(n), c: new Float32Array(n), s: new Float32Array(n), rc: new Float32Array(n), rs: new Float32Array(n), w: new Float32Array(n), e: new Float32Array(n), v: new Float32Array(n), gx: new Float32Array(n), gy: new Float32Array(n), gv: new Float32Array(n) };
      const f = this.fio;
      for (let i = 0; i < n; i++) {
        f.x[i] = P[i * 2]; f.y[i] = P[i * 2 + 1];
        f.fixo.set([P[i * 2], P[i * 2 + 1], passo * (1.25 + r() * .75), passo * (.055 + r() * .035)], i * 4);
        const a = r() * TAU; f.c[i] = f.rc[i] = Math.cos(a); f.s[i] = f.rs[i] = Math.sin(a);
      }
      this._subirFios();
    }
    _subirFios() {
      const gl = this.gl, f = this.fio, n = this.N, idx = new Uint16Array(n * 6);
      for (let i = 0; i < n; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
      this.fioVao = gl.createVertexArray(); gl.bindVertexArray(this.fioVao);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
      const tex = d => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 128, this.fioH, 0, gl.RGBA, gl.FLOAT, d); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST); return t; };
      this.fioT = [tex(f.d), tex(f.fixo)];
    }

    /* `palco`: retângulo livre da tela, em px de CSS, onde a bandeja deve caber. */
    medir(w, h, palco, nitidez) {
      const k = this.nitidez = nitidez, m = 2.4;            // folga para a borda da bandeja
      // só gira a mesa quando compensa: a bandeja não pode virar no meio de um experimento
      const sD = Math.min(palco.w / (L + m * 2), palco.h / (A + m * 2)), sG = Math.min(palco.w / (A + m * 2), palco.h / (L + m * 2));
      const deitada = this.css ? (this.girada ? sG < sD * .74 : sD >= sG * .74) : sD >= sG, W = (deitada ? L : A) + m * 2, H = (deitada ? A : L) + m * 2;
      const s = Math.min(palco.w / W, palco.h / H), cx = palco.x + palco.w / 2, cy = palco.y + palco.h / 2;
      this.css = deitada ? { a: s, b: 0, ox: cx - s * L / 2, oy: cy - s * A / 2 } : { a: 0, b: s, ox: cx + s * A / 2, oy: cy - s * L / 2 };
      this.escala = s; this.girada = !deitada;
      const v = this.v; v.a = this.css.a * k; v.b = this.css.b * k; v.ox = this.css.ox * k; v.oy = this.css.oy * k;
      const cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
      if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; }
      this.w = cw; this.h = ch; this._laca = 0;
    }
    /* Foto de uma peça, para a doca. */
    retrato(tipo, mat, q, px = 108) {
      const gl = this.gl, R = raiz.Fisica.RAIO[tipo] || 3, v0 = this.v, w0 = this.w, h0 = this.h, t = gl.createTexture(), fb = gl.createFramebuffer(), s = px / (2.5 * R);
      gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, px, px, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      this.v = { a: s, b: 0, ox: px / 2, oy: px / 2 }; this.w = this.h = px; gl.viewport(0, 0, px, px); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const n = this.lotes.corpo.n; this.lotes.corpo.n = 0; this._mete('corpo', 0, 0, R, this._mat({ tipo, mat }), 1, 0, q >= 0 ? 1 : -1, 0, .18, .32, .1, .92); this._solta('corpo'); this.lotes.corpo.n = n;
      const b = new Uint8Array(px * px * 4); gl.readPixels(0, 0, px, px, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(t); this.v = v0; this.w = w0; this.h = h0;
      const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'), im = x.createImageData(px, px);
      for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { const o = ((px - 1 - j) * px + i) * 4, d = (j * px + i) * 4, a = b[o + 3]; if (!a) continue; for (let k = 0; k < 3; k++) im.data[d + k] = Math.min(255, b[o + k] * 255 / a); im.data[d + 3] = a; }
      x.putImageData(im, 0, 0); return c.toDataURL();
    }
    paraTela(x, y) { const c = this.css; return { x: c.a * x - c.b * y + c.ox, y: c.b * x + c.a * y + c.oy }; }
    paraMesa(sx, sy) { const c = this.css, dx = sx - c.ox, dy = sy - c.oy, e = c.a * c.a + c.b * c.b; return { x: (c.a * dx + c.b * dy) / e, y: (-c.b * dx + c.a * dy) / e }; }

    /* ---------- efeitos ---------- */
    onda(x, y, f = 1) { if (this.ondas.length > 5) this.ondas.shift(); this.ondas.push({ x, y, t: 0, f }); }
    luz(x, y, d) { if (this.particulas.length < 640) this.particulas.push({ x, y, vx: 0, vy: 0, r: 1, t: 0, vida: .6, cor: [1, .8, .5], freio: 2, ...d }); }
    estouro(x, y, n, cor, v = 26) { if (this.calmo) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * (.3 + Math.random()); this.luz(x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: .35 + Math.random() * .6, vida: .35 + Math.random() * .5, cor, freio: 3.5 }); } }
    raio(x1, y1, x2, y2, forca = 1) {
      const pts = [[x1, y1], [x2, y2]];
      for (let k = 0; k < 5; k++) for (let i = pts.length - 1; i > 0; i--) { const p = pts[i - 1], q = pts[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]) * .24 * (Math.random() - .5) * 2, a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2; pts.splice(i, 0, [(p[0] + q[0]) / 2 + Math.cos(a) * d, (p[1] + q[1]) / 2 + Math.sin(a) * d]); }
      this.raios.push({ pts, t: 0, vida: .26 + forca * .1, w: .5 + forca * .55 });
    }
    /* Elétrons que saltam de um corpo para outro. */
    eletrons(de, para, n) { for (let i = 0; i < n; i++) this.particulas.push({ de, para, t: -i * .035, vida: .34 + Math.random() * .16, r: .62, cor: [.36, .60, 1], cur: (Math.random() - .5) * 3.4, x: 0, y: 0 }); }
    limparEfeitos() { this.particulas.length = 0; this.raios.length = 0; this.ondas.length = 0; this.rastros.clear(); this.fantasmas.length = 0; }
    esquecer() { this.limparEfeitos(); this.vis.clear(); }

    /* ---------- quadro ---------- */
    _visuais(mesa, dt, e) {
      const vivos = new Set();
      for (const c of mesa.corpos) {
        vivos.add(c.id);
        let v = this.vis.get(c.id);
        if (!v) { v = { idade: 0, q0: 0, q: c.q, x: c.x, y: c.y, quat: [Math.random() - .5, Math.random() - .5, Math.random() - .5, 1], alt: 0, sel: 0, pop: 0, fx: 0, fy: 0, mais: [], menos: [], terra: 0, corpo: c }; const n = Math.hypot(...v.quat); v.quat = v.quat.map(a => a / n); this.vis.set(c.id, v); }
        v.corpo = c; v.idade += dt; v.pop = Math.min(1, v.pop + dt * 3.6);
        if (c.tipo !== 'metal' && c.tipo !== 'gaiola' && Math.sign(c.q) !== Math.sign(v.q) && Math.abs(c.q - v.q) > .4) { v.q0 = v.q; v.idade = 0; }
        v.q = c.q;
        const g = k => 1 - Math.exp(-k * dt);
        v.alt += ((e.arrastando === c ? 1 : 0) - v.alt) * g(16); v.sel += ((e.sel === c ? 1 : 0) - v.sel) * g(18); v.terra += ((c.terra ? 1 : 0) - v.terra) * g(10);
        v.fx += (c.fx - v.fx) * g(20); v.fy += (c.fy - v.fy) * g(20);
        const dx = c.x - v.x, dy = c.y - v.y, d = Math.hypot(dx, dy);
        v.vx = dt > 0 ? dx / dt : 0; v.vy = dt > 0 ? dy / dt : 0;
        if (d > 1e-4 && d < 30 && c.tipo !== 'gaiola') {     // rola: gira a textura na direção do passeio
          const sx = (this.css.a * dx - this.css.b * dy) / this.escala / d, sy = (this.css.b * dx + this.css.a * dy) / this.escala / d, th = -d / c.R / 2, sn = Math.sin(th), w2 = Math.cos(th), x2 = -sy * sn, y2 = sx * sn, [x1, y1, z1, w1] = v.quat;
          v.quat = [w1 * x2 + x1 * w2 - z1 * y2, w1 * y2 + y1 * w2 + z1 * x2, w1 * 0 + z1 * w2 + x1 * y2 - y1 * x2, w1 * w2 - x1 * x2 - y1 * y2];
          const n = Math.hypot(...v.quat); for (let i = 0; i < 4; i++) v.quat[i] /= n;
        }
        v.x = c.x; v.y = c.y;
      }
      for (const [id, v] of this.vis) if (!vivos.has(id)) { this.vis.delete(id); if (!v.so) this.fantasmas.push({ x: v.x, y: v.y, q: v.corpo.q, idade: 0, v }); }
      this.fantasmas = this.fantasmas.filter(f => (f.idade += dt) < .9);
    }

    _fios(mesa, dt) {
      const f = this.fio, n = this.N, X = [], Y = [], Q = [], NV = [], D = [], g = mesa.gaiola, FR = 150;
      const por = (x, y, q, idade, q0) => { X.push(x); Y.push(y); Q.push(q); NV.push(idade < .85 ? idade * FR : -1); D.push(q0 || 0); };
      for (const c of mesa.corpos) {
        if (c.dentro) continue;
        const v = this.vis.get(c.id), id = v ? v.idade : 9;
        if (c.tipo === 'metal' || c.tipo === 'gaiola') { const k = Math.min(1, id * 2.5); for (const p of c.pts) if (Math.abs(p.q) > .004) por(p.x, p.y, p.q * k, 9); }
        else { por(c.x, c.y, c.q, id, v ? v.q0 : 0); for (let i = 1; i < c.pts.length; i++) por(c.pts[i].x, c.pts[i].y, c.pts[i].q * Math.min(1, id * 2.5), 9); }
      }
      for (const h of this.fantasmas) por(h.x, h.y, 0, h.idade, h.q);
      const m = X.length, W = this.ondas, mov = [];
      for (const c of mesa.corpos) { const v = this.vis.get(c.id); if (v && Math.hypot(v.vx, v.vy) > 6 && c.tipo !== 'gaiola') mov.push(v, c.R + 3.2); }
      const dentro = mesa.dentro;
      const sub = dt > .02 ? 2 : 1, h = dt / sub, dd = f.d;
      for (const o of W) o.t += dt;
      this.ondas = W.filter(o => o.t < 1.15);
      const metade = m > 26, vez = this._vez = 1 - (this._vez || 0);     // muita fonte: cada filamento lê o campo quadro sim, quadro não
      for (let i = 0; i < n; i++) {
        const x = f.x[i], y = f.y[i]; let ex = 0, ey = 0, pv = 0;
        if (metade && (i & 1) === vez) { ex = f.gx[i]; ey = f.gy[i]; pv = f.gv[i]; } else {
        const la = g && (x - g.x) * (x - g.x) + (y - g.y) * (y - g.y) < g.R * g.R;
        if (la) { for (const p of dentro) { const dx = x - p.x, dy = y - p.y, r = 1 / Math.sqrt(Math.max(dx * dx + dy * dy, 2)), q = p.q * r; pv += q; ex += q * r * r * dx; ey += q * r * r * dy; } }
        else for (let j = 0; j < m; j++) {
          const dx = x - X[j], dy = y - Y[j], r2 = dx * dx + dy * dy, r = 1 / Math.sqrt(r2 < 2 ? 2 : r2);
          let q = Q[j];
          if (NV[j] >= 0) { const fr = (NV[j] - 1 / r) * .09 + 1; q = fr >= 1 ? q : fr <= 0 ? D[j] : D[j] + (q - D[j]) * fr; }
          q *= r; pv += q; q *= r * r; ex += q * dx; ey += q * dy;
        }
        f.gx[i] = ex; f.gy[i] = ey; f.gv[i] = pv; }
        const E = Math.sqrt(ex * ex + ey * ey) * K; let alvo = E / (E + .16); alvo = Math.sqrt(alvo) * alvo ** .25;
        let c = f.c[i], s = f.s[i], w = f.w[i], bri = 0;
        const nx = E > 1e-9 ? ex * K / E : f.rc[i], ny = E > 1e-9 ? ey * K / E : f.rs[i];
        for (let k = 0; k < mov.length; k += 2) { const v = mov[k], dx = x - v.x, dy = y - v.y, r2 = dx * dx + dy * dy, R = mov[k + 1]; if (r2 < R * R) w += (dx * v.vy - dy * v.vx) / (r2 + 4) * 5 * dt * (1 - r2 / (R * R)) * 3; }
        for (let k = 0; k < this.ondas.length; k++) { const o = this.ondas[k], d = Math.hypot(x - o.x, y - o.y) - o.t * 85; if (d < 2.5 && d > -9) { const z = d > 0 ? 1 - d / 2.5 : 1 + d / 9, a = z * o.f * (1.15 - o.t); bri += a * .8; w += (f.rc[i] > 0 ? 1 : -1) * a * 55 * dt; } }
        for (let k = 0; k < sub; k++) {
          const a = 2 * (c * ny - s * nx) * (c * nx + s * ny), b = 2 * (c * f.rs[i] - s * f.rc[i]) * (c * f.rc[i] + s * f.rs[i]);
          w += ((210 * alvo) * a + 5 * (1 - alvo) * b - 7.5 * w) * h;
          const g2 = w * h, c2 = c - s * g2, s2 = s + c * g2, z = 1.5 - .5 * (c2 * c2 + s2 * s2); c = c2 * z; s = s2 * z;
        }
        f.c[i] = c; f.s[i] = s; f.w[i] = w;
        f.e[i] += (alvo - f.e[i]) * Math.min(1, dt * 11); f.v[i] += (pv / (Math.abs(pv) + .13) - f.v[i]) * Math.min(1, dt * 11);
        const o = i * 4; dd[o] = c; dd[o + 1] = s; dd[o + 2] = Math.min(1.35, f.e[i] + bri); dd[o + 3] = f.v[i];
      }
      const gl = this.gl; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.fioT[0]); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 128, this.fioH, gl.RGBA, gl.FLOAT, dd);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.fioT[1]); gl.activeTexture(gl.TEXTURE0);
    }

    _usar(n, tp) {
      const gl = this.gl, { p, u } = this.pg[n]; gl.useProgram(p);
      if (u.u_v) gl.uniform4f(u.u_v, this.v.a, this.v.b, this.v.ox, this.v.oy);
      if (u.u_r) gl.uniform2f(u.u_r, this.w, this.h);
      if (u.u_ti) gl.uniform1f(u.u_ti, this.t);
      if (tp !== undefined && u.u_tp) gl.uniform1f(u.u_tp, tp);
      return u;
    }
    _zera(n) { this.lotes[n].n = 0; }
    _mete(n, ...v) { const l = this.lotes[n]; if (l.n < l.max) l.d.set(v, l.n++ * l.passo); }
    _solta(n) {
      const l = this.lotes[n], gl = this.gl; if (!l.n) return;
      this._usar(n); gl.bindBuffer(gl.ARRAY_BUFFER, l.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, l.d, 0, l.n * l.passo);
      gl.bindVertexArray(l.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, l.n); l.n = 0;
    }
    _peca(tp, x, y, mx, my, p = 1, q = 0) { const gl = this.gl, u = this._usar('peca', tp); gl.uniform4f(u.u_c, x, y, mx, my); gl.uniform4f(u.u_p, p, q, 0, 0); gl.bindVertexArray(this.so); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

    /* pts: [[x, y, alfa?], ...] */
    _fita(pts, larg, id, alfa, along0 = 0) {
      const f = this.fitas, d = f.dados; if (pts.length < 2 || f.n + pts.length * 2 + 2 > 16000) return;
      let s = along0;
      const poe = (i, lado) => {
        const p = pts[i], a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)], o = f.n++ * 8, al = prende(alfa * (p[2] === undefined ? 1 : p[2]), 0, 1) * .99;
        d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = b[0] - a[0]; d[o + 3] = b[1] - a[1]; d[o + 4] = lado; d[o + 5] = larg * (p[3] === undefined ? 1 : p[3]); d[o + 6] = s; d[o + 7] = id + al;
      };
      if (f.n) { d.copyWithin(f.n * 8, (f.n - 1) * 8, f.n * 8); f.n++; poe(0, -1); }
      for (let i = 0; i < pts.length; i++) { if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); poe(i, -1); poe(i, 1); }
    }
    _soltaFitas(tp) {
      const f = this.fitas, gl = this.gl; if (!f.n) return;
      this._usar('fita', tp); gl.bindBuffer(gl.ARRAY_BUFFER, f.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f.dados, 0, f.n * 8);
      gl.bindVertexArray(f.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, f.n); f.n = 0;
    }

    /* ---------- linhas de campo ----------
       Quantidade proporcional à carga; no metal, saem e chegam onde a superfície está carregada. */
    _linhas(mesa) {
      const chave = mesa.corpos.map(c => `${c.id}:${c.x.toFixed(2)},${c.y.toFixed(2)},${c.q.toFixed(2)},${c.terra ? 1 : 0}`).join('|');
      if (chave === this._chL) return this._ls;
      this._chL = chave;
      const POR = 7, saem = [], chegam = [], out = [];
      const quantis = (s, sinal, n) => { const N = s.length; let tot = 0; for (const x of s) if (x * sinal > 0) tot += x * sinal; const r = []; let ac = 0, k = 0; for (let i = 0; i < N && k < n; i++) { const v = Math.max(s[i] * sinal, 0); while (k < n && ac + v >= (k + .5) / n * tot && v > 0) { r.push((i + ((k + .5) / n * tot - ac) / v - .5) / N * TAU); k++; } ac += v; } return r; };
      for (const c of mesa.corpos) {
        if (c.dentro) continue;
        if (c.tipo === 'metal' || c.tipo === 'gaiola') {
          const s = mesa.superficie(c, 72); let mais = 0, menos = 0; for (const x of s) x > 0 ? mais += x / 72 : menos -= x / 72;
          const a = Math.round(mais * POR), b = Math.round(menos * POR);
          if (a) saem.push([c, quantis(s, 1, a)]); if (b) chegam.push([c, quantis(s, -1, b), []]);
        } else {
          const n = Math.min(26, Math.round(Math.abs(c.q) * POR)); if (!n) continue;
          let base = 0, md = 1e9; for (const o of mesa.corpos) if (o !== c && Math.abs(o.q) > .05) { const d = Math.hypot(o.x - c.x, o.y - c.y); if (d < md) { md = d; base = Math.atan2(o.y - c.y, o.x - c.x); } }
          const an = Array.from({ length: n }, (_, i) => base + (i + (c.q * 0 + .5)) / n * TAU);
          c.q > 0 ? saem.push([c, an]) : chegam.push([c, an, []]);
        }
      }
      const traca = (c, ang, dir) => {
        let x = c.x + Math.cos(ang) * c.R * 1.03, y = c.y + Math.sin(ang) * c.R * 1.03; const pts = [[x, y]];
        for (let i = 0; i < 260; i++) {
          let perto = 1e9, dono = null; for (const o of mesa.corpos) { if (o.dentro) continue; const d = Math.hypot(x - o.x, y - o.y) - o.R; if (d < perto) { perto = d; dono = o; } }
          const h = prende(.16 * (perto + 2), .42, 2.2); let e;
          if (dono.tipo === 'isolante' && perto < 0 && Math.abs(dono.q) < .05) e = { x: dono.ex, y: dono.ey, m: Math.hypot(dono.ex, dono.ey) }; else e = mesa.campo(x, y);
          if (e.m < 2e-4) break;
          const mx = x + e.x / e.m * h * .5 * dir, my = y + e.y / e.m * h * .5 * dir; let f = mesa.campo(mx, my); if (perto < .4 && dono.tipo === 'isolante') f = e; if (f.m < 2e-4) break;
          x += f.x / f.m * h * dir; y += f.y / f.m * h * dir;
          const u = pts[pts.length - 1], B = 1.5; let k = 1;
          if (x < B) k = Math.min(k, (B - u[0]) / (x - u[0])); if (x > L - B) k = Math.min(k, (L - B - u[0]) / (x - u[0])); if (y < B) k = Math.min(k, (B - u[1]) / (y - u[1])); if (y > A - B) k = Math.min(k, (A - B - u[1]) / (y - u[1]));
          if (k < 1) { pts.push([u[0] + (x - u[0]) * k, u[1] + (y - u[1]) * k]); return { pts, fim: null }; }
          pts.push([x, y]);
          for (const o of mesa.corpos) { if (o.dentro || o === c && i < 6) continue; if (Math.hypot(x - o.x, y - o.y) < o.R * .99 && !(o.tipo === 'isolante' && Math.abs(o.q) < .05)) return { pts, fim: o, ang: Math.atan2(y - o.y, x - o.x) }; }
        }
        return { pts, fim: null };
      };
      for (const [c, an] of saem) for (const a of an) { const r = traca(c, a, 1); if (r.pts.length > 2) out.push(r.pts); if (r.fim) { const z = chegam.find(k => k[0] === r.fim); if (z) z[2].push(r.ang); } }
      for (const [c, an, ja] of chegam) {                  // completa as que vêm de fora da mesa
        const falta = an.length - ja.length; if (falta <= 0) continue;
        const cand = an.map(a => [a, ja.length ? Math.min(...ja.map(b => Math.abs(volta(a - b)))) : 9]).sort((p, q) => q[1] - p[1]).slice(0, falta);
        for (const [a] of cand) { const r = traca(c, a, -1); if (r.pts.length > 2) out.push(r.pts.reverse()); }
      }
      return this._ls = out;
    }

    /* Sinais sobre os corpos, colocados onde a física diz que a carga está. */
    _sinais(mesa, dt, e) {
      const g = Math.min(1, dt * 12);
      const poe = (lista, alvos, c, tipo, R) => {
        while (lista.length < alvos.length) lista.push({ a: alvos[lista.length], o: 0 });
        lista.forEach((s, i) => { if (i < alvos.length) { s.a += volta(alvos[i] - s.a) * g; s.o += (1 - s.o) * g; } else s.o -= s.o * g + .01; });
        for (let i = lista.length - 1; i >= 0; i--) if (lista[i].o < .02 && i >= alvos.length) lista.splice(i, 1);
        for (const s of lista) this._mete('marca', c.x + Math.cos(s.a) * R, c.y + Math.sin(s.a) * R, c.tipo === 'gaiola' ? .72 : .66, tipo, 1, 0, s.o, 0);
      };
      const quant = (s, sinal, n) => { let tot = 0; const N = s.length; for (const x of s) if (x * sinal > 0) tot += x * sinal; const r = []; let ac = 0, k = 0; for (let i = 0; i < N && k < n; i++) { const v = Math.max(s[i] * sinal, 0); while (k < n && v > 0 && ac + v >= (k + .5) / n * tot) { r.push((i + ((k + .5) / n * tot - ac) / v - .5) / N * TAU); k++; } ac += v; } return r; };
      for (const c of mesa.corpos) {
        const v = this.vis.get(c.id); if (!v || e.oculto || e.semSinais) continue;
        if (c.tipo === 'metal' || c.tipo === 'gaiola') {
          const s = mesa.superficie(c, 60); let mais = 0, menos = 0; for (const x of s) x > 0 ? mais += x / 60 : menos -= x / 60;
          const nn = x => x < .03 ? 0 : Math.min(c.tipo === 'gaiola' ? 22 : 14, Math.round((c.tipo === 'gaiola' ? 11 : 7) * Math.sqrt(x)));
          poe(v.mais, quant(s, 1, nn(mais)), c, 0, c.tipo === 'gaiola' ? c.R + .1 : c.R * .74);
          poe(v.menos, quant(s, -1, nn(menos)), c, 1, c.tipo === 'gaiola' ? c.R + .1 : c.R * .74);
        } else if (c.tipo === 'isolante') {
          const n = Math.abs(c.q) < .03 ? 0 : Math.min(14, Math.round(7 * Math.sqrt(Math.abs(c.q)))), livre = n ? 0 : 1;
          v.dip = (v.dip || 0) + (livre * prende(Math.hypot(c.ex || 0, c.ey || 0) * c.polar * 1.6, 0, 1) - (v.dip || 0)) * g;
          if (v.dip > .04) { const E = Math.hypot(c.ex, c.ey) || 1, dx = c.ex / E, dy = c.ey / E; for (let i = 0; i < 7; i++) { const a = i / 6 * TAU, r = i < 6 ? c.R * .60 : 0; this._mete('marca', c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, .45 + .38 * v.dip, 2, dx, dy, Math.min(1, v.dip * 2.2), 0); } }
          v.qs = v.qs || []; while (v.qs.length < n) v.qs.push({ o: 0 }); v.qs.forEach((s, i) => { s.o += ((i < n ? 1 : 0) - s.o) * g; });
          v.qs.forEach((s, i) => { if (s.o > .03) { const a = i * 2.39996 + c.id, r = c.R * .80 * Math.sqrt((i + .6) / 14.5); this._mete('marca', c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, .64 * (.6 + .4 * s.o), c.q > 0 ? 0 : 1, 1, 0, s.o, 0); } });
        }
      }
    }

    desenhar(e, dt) {
      if (!this.pronto || !this.css) return;
      const gl = this.gl, mesa = e.mesa, campo = e.campoDe || mesa;
      dt = Math.min(dt, .05); this.t += dt;
      gl.viewport(0, 0, this.w, this.h); gl.disable(gl.BLEND);
      if (this._laca !== 1) {                              // pinta a laca numa textura
        if (!this.tex) { this.tex = gl.createTexture(); this.fbo = gl.createFramebuffer(); }
        gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.w, this.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex, 0);
        this._usar('laca'); gl.bindVertexArray(this.so); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this._laca = 1;
      }
      this._visuais(mesa, dt, e);
      if (e.campoDe) this._visuaisCampo(e.campoDe, dt);
      const g = k => 1 - Math.exp(-k * dt), cam = e.camadas || {};
      this._pot = (this._pot || 0) + ((cam.potencial ? 1 : 0) - (this._pot || 0)) * g(9);
      this._lin = (this._lin || 0) + ((cam.linhas ? 1 : 0) - (this._lin || 0)) * g(9);
      this._ar = (this._ar || 0) + ((e.area ? 1 : 0) - (this._ar || 0)) * g(8); if (e.area) this._area = e.area;

      // 1. laca com a cor do potencial
      const u = this._usar('tom'); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform1i(u.u_t, 0);
      const q = new Float32Array(28 * 4); let n = 0;
      const pote = (x, y, k, R2) => { if (n < 28 && Math.abs(k) > .01) q.set([x, y, k, R2], n++ * 4); };
      for (const c of campo.corpos) { if (c.dentro) continue; if (c.tipo === 'metal' || c.tipo === 'gaiola') { if (this._pot > .02) for (const p of c.pts) pote(p.x, p.y, p.q, c.R * c.R * .02); else pote(c.x, c.y, c.q, c.R * c.R); } else pote(c.x, c.y, c.q * Math.min(1, (this.vis.get(c.id) || { idade: 9 }).idade * 3), c.R * c.R); }
      for (const f of this.fantasmas) pote(f.x, f.y, f.q * Math.max(0, 1 - f.idade * 3), 6);
      gl.uniform4fv(u.u_q, q); gl.uniform1i(u.u_n, n); const ga = campo.gaiola;
      gl.uniform4f(u.u_g, ga ? ga.x : 0, ga ? ga.y : 0, ga ? ga.R : 0, 0); gl.uniform1f(u.u_gv, ga ? campo.potencial(ga.x + ga.R * 1.01, ga.y) / 900 : 0);
      gl.uniform1f(u.u_pot, this._pot); const ar = this._area || { x: 0, y: 0, w: 1, h: 1 }; gl.uniform4f(u.u_a, ar.x, ar.y, ar.w, ar.h); gl.uniform1f(u.u_aa, this._ar);
      gl.bindVertexArray(this.so); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      // 2. filamentos
      this._fios(campo, dt);
      const uf = this._usar('fio'); gl.uniform1f(uf.u_so, this.calmo ? 0 : Math.sin(this.t * .42) * .22 + Math.sin(this.t * .17) * .12); gl.uniform1f(uf.u_ap, 1 - .45 * this._lin - .30 * this._pot + .15 * this._lin * this._pot);
      gl.uniform1i(uf.u_d, 1); gl.uniform1i(uf.u_f, 2); gl.bindVertexArray(this.fioVao); gl.drawElements(gl.TRIANGLES, this.N * 6, gl.UNSIGNED_SHORT, 0);

      // 3. alvo e linhas
      if (e.alvo) { const a = e.alvo; this._peca(1, a.x, a.y, a.r * 3, a.r * 3, a.r, a.cap || 0); }
      if (this._lin > .02 && !e.oculto) { for (const l of this._linhas(campo)) this._fita(l, .15, 0, this._lin * .95); this._soltaFitas(0); }
      this._pintarRastros(mesa, e, dt);
      if (e.centelha && e.centelha.o > .01) this._peca(2, e.centelha.x, e.centelha.y, 5.2, 5.2, e.centelha.o);

      // 4. fio terra, sombras, gaiola e vidro
      for (const c of mesa.corpos) { const v = this.vis.get(c.id); if (v.terra > .02) this._fioTerra(c, v); }
      if (!e.oculto) for (const c of mesa.corpos) { if (c.tipo === 'gaiola') continue; const v = this.vis.get(c.id); this._mete('sombra', c.x, c.y, c.R, this._mat(c), this._cresce(v), v.alt, 0, 0); }
      this._solta('sombra');
      for (const c of mesa.corpos) if (c.tipo === 'gaiola') { const v = this.vis.get(c.id); this._peca(3, c.x, c.y, c.R + 3, c.R + 3, c.R * (.8 + .2 * this._cresce(v))); }
      for (const p of mesa.paredes) this._peca(0, p.x + p.w / 2, p.y + p.h / 2, p.w / 2 + 2, p.h / 2 + 2);

      // 5. corpos, com o arrastado por cima
      if (!e.oculto) {
        const ordem = mesa.corpos.filter(c => c.tipo !== 'gaiola'); if (e.arrastando) ordem.sort((a, b) => (a === e.arrastando) - (b === e.arrastando));
        for (const c of ordem) { const v = this.vis.get(c.id), k = this._cresce(v); this._mete('corpo', c.x, c.y, c.R * k, this._mat(c), Math.min(1, v.pop * 2), v.alt, c.q >= 0 ? 1 : -1, v.sel, ...v.quat); }
        for (const f of this.fantasmas) { const c = f.v.corpo, k = Math.max(0, 1 - f.idade * 5); if (c.tipo !== 'gaiola' && k > 0) this._mete('corpo', f.x, f.y, c.R * (.5 + .5 * k), this._mat(c), k, 0, c.q >= 0 ? 1 : -1, 0, ...f.v.quat); }
        this._solta('corpo');
      }
      this._sinais(mesa, dt, e);
      if (e.previa) e.previa.forEach((p, i) => this._mete('marca', p[0], p[1], .46 * (1 - i / e.previa.length * .55), 3, 1, 0, Math.min(1, 1.15 * (1 - i / e.previa.length)), 0));
      for (const p of e.marcas || []) this._mete('marca', p[0], p[1], 3.3, 5, 1, 0, 1, 0);
      // garras de ouro: a peça está fixa
      if (!e.oculto && !e.semSinais) for (const c of mesa.corpos) { if (c.tipo === 'gaiola' || c.tipo === 'q') continue; const v = this.vis.get(c.id); v.garra = (v.garra || 0) + ((c.preso && e.garras !== false ? 1 : 0) - (v.garra || 0)) * Math.min(1, dt * 12); if (v.garra > .03) for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, r = c.R * (1.5 - .42 * v.garra) * this._cresce(v); this._mete('marca', c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, .40, 3, 1, 0, v.garra, 0); } }
      if (e.sonda) this._mete('marca', e.sonda.x, e.sonda.y, 2.1, 4, this.girada ? 0 : 1, this.girada ? -1 : 0, 1, 0);
      this._solta('marca');

      // 6. setas
      this._setas(mesa, e, cam);
      if (e.setas) for (const s of e.setas) this._mete('seta', s.x, s.y, s.dx, s.dy, ...(s.cor || [1, .93, .80]), s.w || .34, s.o === undefined ? 1 : s.o, s.trac ? 1 : 0, 0, 0);
      this._solta('seta');

      // 7. raios e luz
      for (const r of this.raios) { r.t += dt; const k = 1 - r.t / r.vida; if (k > 0) this._fita(r.pts, r.w * (.5 + .5 * k), 0, k * (this.calmo ? .5 : .75 + .25 * Math.random())); }
      this.raios = this.raios.filter(r => r.t < r.vida); this._soltaFitas(2);
      this._luzes(dt);
    }

    _visuaisCampo(m, dt) { for (const c of m.corpos) { let v = this.vis.get(c.id); if (!v) this.vis.set(c.id, v = { idade: 0, q0: 0, corpo: c, x: c.x, y: c.y, vx: 0, vy: 0, so: true }); v.idade += dt; } }
    _mat(c) { return c.tipo === 'carga' ? 0 : c.tipo === 'q' ? 11 : MAT[c.mat] || 1; }
    _cresce(v) { const t = v.pop; return t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; }

    _setas(mesa, e, cam) {
      if (!cam.forcas || e.oculto) return;
      const poe = (c, fx, fy, w, cor, o, trac) => {
        const F = Math.hypot(fx, fy); if (F < .004) return; const nx = fx / F, ny = fy / F, l = 1.2 + Math.min(25, 13 * Math.sqrt(F));
        this._mete('seta', c.x + nx * c.R * .98, c.y + ny * c.R * .98, nx * l, ny * l, ...cor, w, o * Math.min(1, F / .02), trac ? 1 : 0, 0, 0);
      };
      for (const c of mesa.corpos) {
        if (c.tipo === 'gaiola' || (cam.forcas === 'q' && c.tipo !== 'q')) continue;
        const v = this.vis.get(c.id);
        if (mesa.corpos.some(o => o !== c && o.tipo === 'isolante' && c.tipo === 'isolante' && Math.hypot(o.x - c.x, o.y - c.y) < o.R + c.R - .3)) continue;   // esfregando
        if (e.sel === c) { const outros = mesa.corpos.filter(o => o !== c && mesa.forcaEntre(c, o).m > .004); if (outros.length > 1) for (const o of outros) { const f = mesa.forcaEntre(c, o); poe(c, f.x, f.y, .27, o.q > .02 ? [1, .60, .44] : o.q < -.02 ? [.56, .78, 1] : [.88, .84, .80], 1, true); } }
        poe(c, v.fx, v.fy, .36, [1, .94, .82], 1);
      }
    }

    _pintarRastros(mesa, e, dt) {
      const vistos = new Set();
      for (const c of mesa.corpos) {
        if (c.preso || c.fixo || c.tipo === 'gaiola') continue;
        vistos.add(c.id); let r = this.rastros.get(c.id); if (!r) this.rastros.set(c.id, r = { p: [], id: 0 });
        const u = r.p[r.p.length - 1]; if (e.solto && (!u || Math.hypot(u[0] - c.x, u[1] - c.y) > .8)) r.p.push([c.x, c.y, 1]);
        r.id = c.q > .02 ? 0 : c.q < -.02 ? 1 : 2; if (r.p.length > 130) r.p.shift();
      }
      for (const [id, r] of this.rastros) {
        for (const p of r.p) p[2] -= dt * (e.solto ? .30 : .9); while (r.p.length && r.p[0][2] <= 0) r.p.shift();
        if (!r.p.length && !vistos.has(id)) { this.rastros.delete(id); continue; }
        if (r.p.length > 1) this._fita(r.p.map((p, i) => [p[0], p[1], p[2] * p[2] * (i / r.p.length), .35 + .65 * i / r.p.length]), .85, r.id, .8);
      }
      if (e.fantasma && e.fantasma.length > 1) this._fita(e.fantasma, .30, 2, .42);
      this._soltaFitas(1);
    }

    _fioTerra(c, v) {
      const bx = prende(c.x, 8, L - 8), by = c.y > A / 2 ? A + .6 : -.6, k = v.terra, pts = [], n = 26, s = by > c.y ? 1 : -1;
      const x0 = c.x, y0 = c.y + s * c.R * .9, x1 = bx + 5.5 * (c.x > L / 2 ? -1 : 1), y1 = by;
      for (let i = 0; i <= n * k; i++) { const t = i / n, h = Math.abs(y1 - y0), w = Math.sin(t * Math.PI * 2 + this.t * .6) * Math.min(1.6, h * .07) * (1 - t) * t * 4; const m = t * t * (3 - 2 * t); pts.push([x0 + (x1 - x0) * m + w, y0 + (y1 - y0) * t]); }
      this._fita(pts, .34, 0, 1); this._soltaFitas(3);
      this._peca(4, x1, y1, 1.8, 1.8, k); v.borne = [x1, y1, pts];
    }

    _luzes(dt) {
      for (const p of this.particulas) {
        p.t += dt; if (p.t < 0) continue; const k = p.t / p.vida; if (k >= 1) continue;
        if (p.de) {
          const z = k * k * (3 - 2 * k), a = p.de, b = p.para, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
          p.x = a.x + dx * z - dy / d * Math.sin(k * Math.PI) * p.cur; p.y = a.y + dy * z + dx / d * Math.sin(k * Math.PI) * p.cur;
        } else if (p.via) { const i = k * (p.via.length - 1), j = Math.floor(i), f = i - j, A1 = p.via[j], B = p.via[Math.min(j + 1, p.via.length - 1)]; p.x = A1[0] + (B[0] - A1[0]) * f; p.y = A1[1] + (B[1] - A1[1]) * f; }
        else { const f = Math.exp(-p.freio * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; }
        this._mete('luz', p.x, p.y, p.r * 2.4 * (p.de || p.via ? 1 : 1 - k * .6), Math.min(1, (1 - k) * 2.2) * Math.min(1, k * 12), ...p.cor, 0);
      }
      this.particulas = this.particulas.filter(p => p.t < p.vida); this._solta('luz');
    }
  }

  raiz.Cena = Cena;
})(window);
