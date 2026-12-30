/* Cena 3D em WebGL2 puro. Unidade do mundo: 1 = 100 pm. O app diz o que mostrar; aqui só se desenha e se anima. */
(function () {
  'use strict';
  const S = window.CenaShaders, Q = window.Quimica, TAU = Math.PI * 2;
  const menor = Math.min, maior = Math.max, limita = (v, a, b) => maior(a, menor(b, v));
  const suave = t => { t = limita(t, 0, 1); return t * t * (3 - 2 * t); };
  const segue = (v, alvo, k, dt) => v + (alvo - v) * (1 - Math.exp(-k * dt));
  const norma = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const junta = (a, i, b, j, c, k) => [a[0] * i + b[0] * j + c[0] * k, a[1] * i + b[1] * j + c[1] * k, a[2] * i + b[2] * j + c[2] * k];
  const mola = v => ({ v, d: 0 });
  function puxa(m, alvo, rigidez, freio, dt) { for (let r = dt; r > 0; r -= 1 / 120) { const h = menor(r, 1 / 120); m.d += ((alvo - m.v) * rigidez - m.d * freio) * h; m.v += m.d * h; } }
  const quat = (eixo, a) => { const s = Math.sin(a / 2); return [eixo[0] * s, eixo[1] * s, eixo[2] * s, Math.cos(a / 2)]; };
  const vezes = (a, b) => { const q = [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], l = Math.hypot(...q); return q.map(x => x / l); };
  const desvira = q => [-q[0], -q[1], -q[2], q[3]];
  function sorteio(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  const TOM = q => q > 0 ? 1 : q < 0 ? 2 : 0;                              // pérola, coral, lápis
  const ELETRON = [0.030, 0.075, 0.290], NUCLEO = [0.62, 0.045, 0.030], VIDRO = { 1: [0.96, 0.52, 0.40], 2: [0.44, 0.60, 0.95] };
  const SOL = norma([-0.40, 0.70, 0.88]), CONTRA = norma([0.86, 0.30, 0.02]), GIRO = [0.55, 0.36, 0.26, 0.20, 0.17, 0.15, 0.13];

  let tempo = 0, relogio = 0, movendo = true, aoSom = () => {};
  const cam = { yaw: 0, pitch: 0.17, fov: 0.21, pxu: 100, alvo: [0, 1, 0], mx: 0, my: 0, dir: [1, 0, 0], sobe: [0, 1, 0], tras: [0, 0, 1], olho: [0, 1, 9], dist: 9, esc: 1 };

  /* ---------- uma joia do palco ---------- */
  class Joia {
    constructor(e, lado) {
      Object.assign(this, { e, lado, x: mola(0), y: mola(0), z: mola(0), alvo: { x: 0, y: 0, z: 0, yaw: 0 }, vida: mola(1), vidaAlvo: 1, nasce: 0, corte: 0, corteAlvo: 0, yaw: mola(0), pulso: 0, agenda: [], el: [], extra: 0, extraAlvo: 0, degrau: 1, N: [0, 0, 1], U: [1, 0, 0], V: [0, 1, 0], D: 0, B: [], P: [], regua: 0, reguaAlvo: 0, esconde: 0 });
      const r = sorteio(e.Z * 131 + lado * 17 + 7); this.giro = vezes(quat([0, 1, 0], r() * TAU), quat([1, 0, 0], r() * 1.2 - 0.6));
      this.R = mola(this.raio(e)); this.alvoR = this.R.v; this.tom = [TOM(e.q), TOM(e.q), 1]; this.f = [0, 1, 2, 3, 4, 5].map(() => ({ m: mola(9), a: 9 })); this.nf = 0; this.fronteiras(e, true); this.nf = this.nfAlvo;
      this.medida = Q.medida(e); this.trocar(e, false); this.el.forEach(x => { x.esc = 1; });
    }
    raio(e) { return maior(0, e.pm) / 100; }
    fronteiras(e, ja) {
      const l = Q.fronteiras(e); this.nfAlvo = l.length;
      this.f.forEach((f, k) => { if (l[k] !== undefined) { f.a = l[k] / 100; if (ja) f.m = mola(f.a); else if (f.m.v > 8) f.m = mola(menor(f.a, this.R.v)); f.some = 0; } else if (ja) { f.m = mola(9); f.a = 9; } else if (f.a < 9 && !f.some) f.some = tempo + 1.4; });
    }
    naCamada(k) { return this.el.filter(x => x.k === k && !x.fora); }
    /* acerta quantos elétrons há em cada camada; voa: os que entram e saem fazem o caminho */
    trocar(e, voa) {
      const c = e.camadas || [], falta = [0, 1, 2, 3, 4, 5, 6].map(k => (c[k] || 0) - this.naCamada(k).length); let ordem = 0;
      const tira = k => this.naCamada(k).reduce((m, x) => frente(this, x) > frente(this, m) ? x : m);
      for (let k = 6; k >= 0; k--) for (let j = 6; j >= 0; j--) while (falta[k] < 0 && falta[j] > 0) { const x = tira(k); x.k = j; falta[k]++; falta[j]--; }
      for (let k = 6; k >= 0; k--) {
        while (falta[k] < 0) { const x = tira(k); x.fora = true; falta[k]++; if (voa) { const n = ordem++; this.agenda.push({ em: tempo + n * 0.13, f: () => this.sair(x) }); } else x.some = true; }
        while (falta[k] > 0) {
          const l = this.naCamada(k).map(x => ((x.ang % TAU) + TAU) % TAU).sort((a, b) => a - b); let ang = k * 0.9, vao = -1;
          l.forEach((a, i) => { const v = (i + 1 < l.length ? l[i + 1] : l[0] + TAU) - a; if (v > vao) { vao = v; ang = a + v / 2; } });
          const x = { k, ang, alvo: ang, r: 0, esc: 0, fora: false, some: false, voo: null }; this.el.push(x); falta[k]--; if (voa) this.entrar(x, ordem++);
        }
      }
      for (let k = 0; k < 7; k++) { const l = this.naCamada(k); if (!l.length) continue; l.forEach(x => { x.ang = ((x.ang % TAU) + TAU) % TAU; }); l.sort((a, b) => a.ang - b.ang); const base = l.reduce((s, x, i) => s + x.ang - i * TAU / l.length, 0) / l.length; l.forEach((x, i) => { x.alvo = base + i * TAU / l.length; }); }
      return ordem;
    }
    /* mesmo elemento, outra carga ou outro registro */
    definir(e) {
      const antes = this.e; if (Q.igual(antes, e)) return; this.e = e; this.agenda = []; const n = this.trocar(e, true), ganhou = e.q < antes.q, em = n ? (ganhou ? 0.80 + 0.13 * (n - 1) : 0.12) : 0;
      this.agenda.push({ em: tempo + em, f: () => {
        this.alvoR = this.raio(e); this.fronteiras(e, false); this.pulso = 1; if (TOM(e.q) !== this.tom[1]) this.tom = [this.tom[1], TOM(e.q), 0]; aoSom('muda', maior(4, e.pm));
      } });
      this.extra *= 0.2; this.medida = Q.medida(e);
    }
    sair(x) {
      const p = [0, 0, 0], p2 = [0, 0, 0]; onde(this, x, 0, p); onde(this, x, 0.02, p2); const c = this.centro(), L = cam.esc, r = norma([p[0] - c[0], Math.abs(p[1] - c[1]) + 0.15 * this.Rv, p[2] - c[2]]);
      const a = norma(junta(r, 0.55, cam.dir, this.lado ? 0.75 : -0.75, [0.25 * cam.tras[0], 1, 0.25 * cam.tras[2]], 0.62)); x.voo = { tipo: 'sai', t0: tempo, p, v: [0, 1, 2].map(i => (p[i] - p2[i]) / 0.02 + r[i] * L * 0.35), a: a.map(v => v * L * 3.0), dur: 1.7 }; faisca(p, r, L); aoSom('voa', this.e.pm);
    }
    entrar(x, n) { const L = cam.esc, s = this.lado ? 1 : -1, c = this.centro(), p = [c[0] + cam.dir[0] * s * L * 2.4, c[1] + L * 1.5 + n * 0.1 * L, c[2] + cam.dir[2] * s * L * 2.4 + L * 0.7]; x.esc = 1; x.voo = { tipo: 'entra', t0: tempo + n * 0.13, p, v: [-cam.dir[0] * s * L * 2.6, -L * 0.2, -cam.dir[2] * s * L * 2.6], dur: 1.05 }; }
    centro() { return [this.x.v, this.y.v, this.z.v]; }
    base() { const a = this.yaw.v, t = 0.13, N = norma([Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t)]), U = norma([Math.cos(a), 0, -Math.sin(a)]); this.N = N; this.U = U; this.V = cruz(N, U); this.D = this.Rv * 1.02 * (1 - suave(this.corte));
      // degraus: as camadas de dentro saltam para fora do corte
      const R = this.Rv, l = []; for (const f of this.f) { const r = f.m.v * this.vida.v; if (f.a < 9 && r > 0 && r < R * 0.985) l.push(r); } l.sort((a, b) => a - b); l.push(R); this.B = l; this.P = l.map(r => { const h = this.degrau * menor(0.34 * (R - r), 0.46 * r); return h + (R * 1.02 - h) * (R > 0 ? this.D / (R * 1.02) : 0); }); }
    passo(dt) {
      for (const a of this.agenda) if (!a.ok && tempo >= a.em) { a.ok = true; a.f(); } this.agenda = this.agenda.filter(a => !a.ok);
      if (tempo < this.nasce) { this.Rv = 0; this.base(); return; }
      const x0 = this.x.v, z0 = this.z.v; puxa(this.x, this.alvo.x, 34, 9.6, dt); puxa(this.z, this.alvo.z, 34, 11, dt); puxa(this.y, this.alvo.y, 44, 12.5, dt);
      puxa(this.vida, this.vidaAlvo, this.vidaAlvo ? 60 : 90, this.vidaAlvo ? 13 : 19, dt); puxa(this.R, this.alvoR, 52, 8.2, dt);
      this.Rv = maior(0, this.R.v * maior(0, this.vida.v)); const dx = this.x.v - x0, dz = this.z.v - z0, anda = Math.hypot(dx, dz);
      if (anda > 1e-5 && this.Rv > 0.03 && this.corte < 0.02) this.giro = vezes(quat([dz / anda, 0, -dx / anda], anda / this.Rv), this.giro);
      if (movendo && this.corte < 0.02 && this.corteAlvo === 0) this.giro = vezes(quat([0, 1, 0], 0.10 * dt), this.giro);
      puxa(this.yaw, this.alvo.yaw + (movendo ? 0.045 * Math.sin(relogio * 0.55 + this.lado * 2) : 0), 20, 8, dt);
      if (!this.livre && tempo > this.nasce + 0.4 && Math.abs(this.x.v - this.alvo.x) < 0.05 && Math.abs(this.x.d) < 0.25) this.livre = true;      // só abre depois de parar de rolar
      const ca = this.livre ? this.corteAlvo : 0, v = ca > this.corte ? 0.95 : 1.7; this.corte = limita(this.corte + Math.sign(ca - this.corte) * menor(v * dt, Math.abs(ca - this.corte)), 0, 1);
      this.tom[2] = menor(1, this.tom[2] + dt * 0.95); this.pulso *= Math.exp(-3 * dt); this.extra = segue(this.extra, this.extraAlvo, 4.2, dt); this.regua = segue(this.regua, this.reguaAlvo, 5, dt); this.nf = segue(this.nf, this.nfAlvo, 4, dt); this.degrau = segue(this.degrau, this.dentroDe ? 0 : 1, 5, dt);
      for (const f of this.f) { if (f.some && (tempo > f.some || this.R.v < f.m.v * 1.01)) { f.m = mola(9); f.a = 9; f.some = 0; } if (f.a < 9) puxa(f.m, f.a, 60, 12, dt); }
      this.base(); const ult = this.B.length - 1;
      for (const x of this.el) {
        const i = menor(x.k, ult), P = this.P[i], fora = Math.sqrt(maior(0, this.B[i] ** 2 - P * P)), dentro = i ? Math.sqrt(maior(0, this.B[i - 1] ** 2 - P * P)) : 0, alvo = i ? dentro + (fora * 0.965 - dentro) * 0.52 : fora * 0.62; x.vale = fora > 0;
        x.r = x.r ? segue(x.r, alvo, 22, dt) : alvo; x.h = x.h === undefined ? P : segue(x.h, P, 22, dt); x.ang = segue(x.ang, x.alvo, 4.5, dt); const s = x.voo ? tempo - x.voo.t0 : 0; if (x.voo && s > x.voo.dur) { if (x.voo.tipo === 'entra') x.voo = null; else x.some = true; }
        x.esc = segue(x.esc, x.some ? 0 : 1, x.some ? 12 : 6, dt);
      }
      this.el = this.el.filter(x => !(x.some && x.esc < 0.03));
    }
  }
  const _a = [0, 0, 0], _b = [0, 0, 0];
  function orbita(j, x, quando, o) { const a = x.ang + (x.k % 2 ? -1 : 1) * GIRO[x.k] * quando, c = Math.cos(a) * x.r, s = Math.sin(a) * x.r, C = [j.x.v, j.y.v, j.z.v], h = x.h || 0; for (let i = 0; i < 3; i++) o[i] = C[i] + j.N[i] * h + j.U[i] * c + j.V[i] * s; return x.vale !== false; }
  function onde(j, x, antes, o) {
    const w = x.voo; if (!w) return orbita(j, x, relogio - antes, o); const s = tempo - w.t0 - antes;
    if (w.tipo === 'sai') { const t = maior(s, -0.2); for (let i = 0; i < 3; i++) o[i] = w.p[i] + w.v[i] * t + 0.5 * w.a[i] * t * t; o[1] = maior(o[1], 0.06); return s > 0; }
    if (s <= 0) { for (let i = 0; i < 3; i++) o[i] = w.p[i] + w.v[i] * s; return s > -0.3; }
    orbita(j, x, relogio, _a); if (s >= w.dur) { o[0] = _a[0]; o[1] = _a[1]; o[2] = _a[2]; return true; }
    orbita(j, x, relogio + 0.02, _b); const h = s / w.dur, h2 = h * h, h3 = h2 * h; for (let i = 0; i < 3; i++) o[i] = (2 * h3 - 3 * h2 + 1) * w.p[i] + (h3 - 2 * h2 + h) * w.v[i] * w.dur + (3 * h2 - 2 * h3) * _a[i] + (h3 - h2) * (_b[i] - _a[i]) / 0.02 * w.dur * 0.6; return true;
  }
  function frente(j, x) { const p = [0, 0, 0]; if (!j.N) return x.ang; onde(j, x, 0, p); return (p[0] - j.x.v) * (j.lado ? 1 : -1) + (p[1] - j.y.v) * 0.7; }
  let fagulhas = [];
  function faisca(p, r, L) { for (let i = 0; i < 12; i++) { const v = norma([r[0] + (Math.random() - 0.5) * 1.6, r[1] + (Math.random() - 0.5) * 1.6, r[2] + (Math.random() - 0.5) * 1.6]), k = (0.4 + Math.random()) * L; fagulhas.push({ p: p.slice(), v: v.map(x => x * k), t0: tempo, d: 0.4 + Math.random() * 0.5 }); } }

  /* ---------- a bandeja com os 118 elementos ---------- */
  const mesa = { ativa: false, ions: false, luz: 0, CW: 5.8, CZ: 5.4, pitch: 1.12, fov: 0.045, col: 0, rol: 0, destaque: 0, itens: Q.ELEMENTOS.map(E => { const r = sorteio(E.Z * 977 + 3); return { E, R: mola(E.cov / 100), alvoR: E.cov / 100, tom: [0, 0, 1], esc: mola(0), alvo: 0, em: 0, muda: null, luz: 0, giro: vezes(quat([0, 1, 0], r() * TAU), quat([1, 0, 0], r() * TAU)) }; }) };
  const lugar = it => [(it.E.coluna - 9.5) * mesa.CW + 0.75, (it.E.linha + (it.E.linha > 7 ? 0.45 : 0) - 5.22) * mesa.CZ];

  function criarCena(canvas, op) {
    op = op || {}; aoSom = op.aoSom || aoSom;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
    let P = {}, M = {}, larg = 1, alt = 1, VP = new Float32Array(16), escala = 1, margem = { esq: 0, dir: 0, topo: 0, base: 0 }, vista = 'dentro', oculto = false;
    const palco = [null, null]; let joias = [], quadroW = 6, quadroH = 3.4, primeira = true, acordado = 6;

    function compilar(nome) {
      const p = gl.createProgram(), s = []; for (const [t, src] of [[gl.VERTEX_SHADER, S[nome].vs], [gl.FRAGMENT_SHADER, S[nome].fs]]) { const h = gl.createShader(t); gl.shaderSource(h, src.replace(/\/\/.*$/gm, '')); gl.compileShader(h); gl.attachShader(p, h); s.push(h); } gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(nome + ': ' + s.map(h => gl.getShaderInfoLog(h)).join(' ') + gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); } return { p, u };
    }
    const MAX = 420, buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, typeof d === 'number' ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; };
    const lote = n => ({ d: new Float32Array(MAX * n * 4), n: 0, t: n });
    const L = { pouso: lote(3), fileira: lote(3), conta: lote(2), bolha: lote(2), fio: lote(3), brilho: lote(2) };
    const poe = (l, ...v) => { if (l.n < MAX) l.d.set(v, l.n++ * l.t * 4); };
    function montar() {
      for (const k in S) P[k] = compilar(k); const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); M = { vazio: gl.createVertexArray() };
      for (const k in L) { const l = L[k], v = gl.createVertexArray(), b = buf(MAX * l.t * 16); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 0; i < l.t; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, l.t * 16, i * 16); gl.vertexAttribDivisor(i + 1, 1); } M[k] = { v, b }; }
      const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); M.joia = { v }; gl.bindVertexArray(null);
      const r = sorteio(4321), px = new Uint8Array(65536 * 4), R = new Uint8Array(65536); for (let i = 0; i < 65536; i++) { R[i] = r() * 256; px[i * 4 + 2] = r() * 256; px[i * 4 + 3] = r() * 256; } for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = y * 256 + x; px[i * 4] = R[i]; px[(((y + 17) & 255) * 256 + ((x + 37) & 255)) * 4 + 1] = R[i]; }
      M.ruido = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, M.ruido); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); M.num = gl.createTexture(); numeros();
      gl.disable(gl.CULL_FACE); gl.clearColor(0.7, 0.75, 0.67, 1); gl.depthFunc(gl.LEQUAL);
    }
    function numeros() {
      const c = document.createElement('canvas'); c.width = 282; c.height = 256; const x = c.getContext('2d'); x.font = '500 100px "DM Sans", system-ui, sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('100', 6, 68); x.fillText('200', 6, 196);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, M.num); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0);
    }
    function medir() { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, d = menor(window.devicePixelRatio || 1, 1.5) * escala, W = Math.round(w * d), H = Math.round(h * d); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } larg = w; alt = h; }

    /* ---------- onde cada joia fica em cada vista ---------- */
    const inclinado = ([x, y, z]) => { const c = Math.cos(0.30), s = Math.sin(0.30), Y = y * c - z * s, Z = y * s + z * c; return [x, Y, Z]; };
    function tamanho(j, R) {      // meia largura e altura do conjunto na vista "Como se mede"
      const m = j.medida; if (m.tipo === 'par') return { hx: 2 * R, y: R, h: 2 * R };
      if (m.tipo !== 'cristal') return { hx: maior(R, 0.1) * 1.2, y: maior(R, 0.1), h: maior(R, 0.1) * 2 };
      const d = m.d / 100, p = m.parceiro.pm / 100, v = m.dirs.map(inclinado); let hx = R, lo = -R, hi = R; for (const q of v) { hx = maior(hx, Math.hypot(q[0], q[2]) * d + p); lo = menor(lo, q[1] * d - p); hi = maior(hi, q[1] * d + p); } return { hx, y: -lo, h: hi - lo };
    }
    function compor() {
      const [a, b] = palco; if (!a || !b) return; const Ra = oculto || a.alvoR, Rb = oculto || b.alvoR, maxR = maior(Ra, Rb, 0.12);
      let W, H = maxR * 2; const cort = !oculto && vista !== 'fora';
      if (vista === 'encaixe' && !oculto) { a.alvo = { x: 0, y: maxR, z: 0, yaw: -0.42 }; b.alvo = { x: 0, y: maxR, z: 0, yaw: -0.42 }; W = maxR * 2; }
      else if (vista === 'medida' && !oculto) { const ta = tamanho(a, Ra), tb = tamanho(b, Rb), g = 0.12 * (ta.hx + tb.hx) + 0.25; W = 2 * ta.hx + 2 * tb.hx + g; H = maior(ta.h, tb.h); const xa = -W / 2 + ta.hx, xb = W / 2 - tb.hx; a.alvo = { x: xa + (a.medida.tipo === 'par' ? Ra : 0), y: ta.y, z: 0, yaw: 0 }; b.alvo = { x: xb - (b.medida.tipo === 'par' ? Rb : 0), y: tb.y, z: 0, yaw: 0 }; }
      else { const g = maior(0.34, 0.24 * (Ra + Rb)); W = 2 * Ra + 2 * Rb + g; a.alvo = { x: -W / 2 + Ra, y: Ra, z: 0, yaw: cort ? 0.66 : 0 }; b.alvo = { x: W / 2 - Rb, y: Rb, z: 0, yaw: cort ? -0.70 : 0 }; }
      const fora = Rb > Ra ? b : a;
      for (const j of palco) { const m = vista === 'medida' && !oculto; j.corteAlvo = !cort ? 0 : vista === 'encaixe' ? (j === fora && Ra !== Rb ? 1 : 0) : m ? (j.medida.tipo === 'par' ? 1 : 0) : 1; j.extraAlvo = m ? 1 : 0; j.reguaAlvo = j.corteAlvo; j.dentroDe = vista === 'encaixe' && j === fora ? (j === a ? b : a) : null; }
      quadroW = maior(W, 0.9); quadroH = maior(H, 0.7);
    }

    /* ---------- câmera ---------- */
    const C = { yaw: mola(0), pitch: mola(0.17), fov: mola(0.21), l: mola(Math.log(90)), x: mola(0), y: mola(1.4), z: mola(0), mx: mola(0), my: mola(0) }, orb = { x: 0, y: 0, vx: 0, vy: 0 };
    const zoom = { v: 1, a: 1 };
    function alvoCamera() {
      const uw = maior(120, larg - margem.esq - margem.dir), uh = maior(120, alt - margem.topo - margem.base), mx = (margem.esq - margem.dir) / larg, my = (margem.base - margem.topo) / alt;
      if (mesa.ativa) { const sp = Math.sin(mesa.pitch), col = mesa.col || uw / 18.15, pxu = col / mesa.CW; mesa.CZ = limita(uh / 9.62 / (pxu * sp), 4.5, 7.2); return { yaw: 0, pitch: mesa.pitch, fov: mesa.fov, l: Math.log(pxu), x: mesa.rol / pxu, y: 0, z: 0, mx, my }; }
      const pxu = menor(uw * 0.93 / quadroW, uh * 0.90 / quadroH, 420); return { yaw: 0, pitch: vista === 'medida' ? 0.15 : 0.175, fov: 0.21, l: Math.log(pxu * zoom.v), x: 0, y: quadroH * 0.49, z: 0, mx, my };
    }
    function vpDe(c) {
      const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), pxu = Math.exp(c.l), D = (alt / 2) / (c.fov * pxu), t = [sy * cp, sp, cy * cp], r = [cy, 0, -sy], u = cruz(t, r), o = [c.x + t[0] * D, c.y + t[1] * D, c.z + t[2] * D];
      const n = maior(0.05, D * 0.1), f = D * 6 + 60, e = 1 / c.fov, asp = larg / alt, pt = a => -(a[0] * o[0] + a[1] * o[1] + a[2] * o[2]), A = [e / asp, 0, 0, 0, 0, e, 0, 0, -c.mx, -c.my, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0], B = [r[0], u[0], t[0], 0, r[1], u[1], t[1], 0, r[2], u[2], t[2], 0, pt(r), pt(u), pt(t), 1], m = new Float32Array(16);
      for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) m[i * 4 + k] = A[k] * B[i * 4] + A[4 + k] * B[i * 4 + 1] + A[8 + k] * B[i * 4 + 2] + A[12 + k] * B[i * 4 + 3]; return { m, o, t, r, u, D, pxu };
    }
    const proj = (m, p) => { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5) * larg, (0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5) * alt, w]; };
    function camera(dt) {
      const a = alvoCamera(); zoom.v = segue(zoom.v, zoom.a, 9, dt);
      if (!arrasto) { orb.x += orb.vx * dt; orb.y += orb.vy * dt; orb.vx *= Math.exp(-3 * dt); orb.vy *= Math.exp(-4 * dt); if (orb.volta || mesa.ativa) { orb.x = segue(orb.x, 0, 4, dt); orb.y = segue(orb.y, 0, 4, dt); } } orb.y = limita(orb.y, -0.13, 1.0);
      const rol = mesa.ativa && C.fov.v < 0.06; for (const k in C) { if (primeira || (rol && k === 'x')) C[k] = mola(a[k]); else puxa(C[k], a[k], 30, 10.4, dt); }
      const c = {}; for (const k in C) c[k] = C[k].v; c.yaw += orb.x; c.pitch = limita(c.pitch + orb.y, 0.03, 1.45); c.fov = maior(0.02, c.fov); const q = vpDe(c); VP = q.m; Object.assign(cam, { yaw: c.yaw, pitch: c.pitch, fov: c.fov, pxu: q.pxu, dir: q.r, sobe: q.u, tras: q.t, olho: q.o, dist: q.D, mx: c.mx, my: c.my, alvo: [c.x, c.y, c.z] });
      cam.esc = menor(larg, alt) * 0.42 / q.pxu;
    }

    /* ---------- um quadro ---------- */
    const p0 = [0, 0, 0], p1 = [0, 0, 0], LUZ = new Float32Array(9); { const x = norma(cruz([0, 1, 0], SOL)), y = cruz(SOL, x); LUZ.set([...x, ...y, ...SOL]); }
    function juntar() {
      for (const k in L) L[k].n = 0;
      if (mesa.luz > 0.003) for (const it of mesa.itens) {
        const [x, z] = lugar(it), esc = maior(0, it.esc.v), R = maior(0.10, it.R.v) * esc; poe(L.pouso, x, z, R, R, it.tom[0], it.tom[1], it.tom[2], 1, menor(2.45, mesa.CZ * 0.47), mesa.luz * 0.9, 0, 0);
        if (R > 0.01) poe(L.fileira, x, R, z, R, it.tom[0], it.tom[1], it.tom[2], 1 + it.luz, ...desvira(it.giro));
      }
      const conta = (3.0 + 0.022 * cam.pxu) / cam.pxu;
      for (const j of joias) {
        if (tempo < j.nasce) continue; const vida = limita(j.vida.v, 0, 1), c = j.centro(), R = j.Rv;
        if (R > 0.004) poe(L.pouso, c[0], c[2], maior(c[1], R), R, j.tom[0], j.tom[1], j.tom[2], vida * suave(1.25 - (c[1] - R) / maior(R, 0.3) * 0.8), 0, 0, 0, 0);
        const gem = j.extra > 0.02 && j.medida.tipo === 'par' ? (j.lado ? 1 : -1) * (2 * R + (1 - suave(j.extra)) * 1.6) : 0; if (gem) poe(L.pouso, c[0] + gem, c[2], R, R, j.tom[0], j.tom[1], j.tom[2], vida * suave(j.extra), 0, 0, 0, 0);
        const h0 = j.P[0] || 0, nu = menor(maior(0.055, conta * 1.55), j.e.proton ? 0.09 : maior(0.02, (j.nf > 0.5 ? menor(j.f[0].m.v, R) : R) * 0.42)); if (j.corte > 0.6 || j.e.proton) { const h = (j.e.proton ? 1 : suave((j.corte - 0.6) / 0.4)) * vida; poe(L.conta, c[0] + j.N[0] * h0, maior(c[1] + j.N[1] * h0, j.e.proton ? nu : 0), c[2] + j.N[2] * h0, nu * h, ...NUCLEO, j.e.proton ? 0 : 1); if (j.e.proton) poe(L.pouso, c[0], c[2], nu, nu * h, 1, 1, 1, 1, 0, 0, 0, 0); }
        for (const x of j.el) {
          const v = onde(j, x, 0, p0), s = x.voo ? tempo - x.voo.t0 : 0; if (!v || (j.corte < 0.03 && !x.voo)) continue; const n = maior(1, j.naCamada(x.k).length); let k = maior(0, x.esc) * vida; if (x.voo && x.voo.tipo === 'sai') k *= 1 - suave((s - 1.0) / 0.7); if (x.voo && x.voo.tipo === 'entra') k *= suave((s + 0.2) / 0.3);
          const re = (x.voo ? conta * 1.12 : menor(conta, 0.40 * TAU * x.r / n, 0.16 * maior(j.R.v, 0.15))) * k; if (re < 0.0008) continue; poe(L.conta, p0[0], p0[1], p0[2], re, ...ELETRON, x.voo ? 0 : 1); if (gem && !x.voo) poe(L.conta, p0[0] + gem, p0[1], p0[2], re * suave(j.extra), ...ELETRON, 1);
          if (x.voo) for (let i = 0; i < 9; i++) { onde(j, x, i * 0.032, p0); onde(j, x, (i + 1) * 0.032, p1); const f = Math.pow(1 - i / 9, 1.6); poe(L.fio, p0[0], p0[1], p0[2], (1 - i / 11) * conta * cam.pxu * 1.25 * pontos, p1[0], p1[1], p1[2], 0.8, 0.10, 0.20, 0.55, 0.50 * f * k); }
        }
        // como se mede: vizinhos do cristal
        if (j.extra > 0.01 && j.medida.tipo === 'cristal' && j.vidaAlvo) {
          const m = j.medida, ex = suave(j.extra), d = m.d / 100 + (1 - ex) * 1.6, p = m.parceiro.pm / 100, cor = VIDRO[TOM(m.parceiro.q)], g = 0.42 * (j.lado ? -1 : 1) + (movendo ? Math.sin(relogio * 0.22 + j.lado) * 0.5 : 0), cg = Math.cos(g), sg = Math.sin(g);
          const l = m.dirs.map((q, i) => { const [x, y, z] = inclinado(q); return { i, q: [x * cg + z * sg, y, z * cg - x * sg] }; }).sort((a, b) => a.q[2] - b.q[2]); let melhor = -9;
          for (const { i, q } of l) { const o = [c[0] + q[0] * d, c[1] + q[1] * d, c[2] + q[2] * d]; if (q[0] * (j.lado ? 1 : -1) - Math.abs(q[1]) * 0.2 > melhor) { melhor = q[0] * (j.lado ? 1 : -1) - Math.abs(q[1]) * 0.2; j.ponta = o; } poe(L.bolha, ...o, p * (0.4 + 0.6 * ex), ...cor, ex * 0.62); poe(L.conta, ...o, 0.115 * ex, ...cor.map(x => x * x * 0.8), 0); poe(L.fio, c[0], c[1], c[2], 2.2 * pontos, ...o, 1, 0.09, 0.14, 0.12, 0.62 * ex); poe(L.pouso, o[0], o[2], maior(o[1], p), p, TOM(m.parceiro.q), TOM(m.parceiro.q), 1, 0.34 * ex * suave(1.25 - (o[1] - p) / p), 0, 0, 0, 0); }
        }
        if (j.extra > 0.01 && j.medida.tipo === 'so' && R > 0.02) for (let i = 1; i < 4; i++) poe(L.bolha, c[0], c[1], c[2], R * (1 + 0.065 * i * suave(j.extra)), ...(VIDRO[j.tom[1]] || [1, 0.95, 0.85]), (0.34 - 0.08 * i) * j.extra);
      }
      fagulhas = fagulhas.filter(f => tempo - f.t0 < f.d); for (const f of fagulhas) { const t = tempo - f.t0, k = (1 - Math.exp(-3.5 * t)) / 3.5; poe(L.brilho, f.p[0] + f.v[0] * k, f.p[1] + f.v[1] * k, f.p[2] + f.v[2] * k, cam.esc * 0.024, 1, 0.96, 0.86, 0.3 * (1 - t / f.d)); }
    }
    let pontos = 1;
    function usar(nome) {
      const q = P[nome], u = q.u; gl.useProgram(q.p); if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, VP); if (u.uOlho) gl.uniform3fv(u.uOlho, cam.olho); if (u.uLuz) gl.uniformMatrix3fv(u.uLuz, false, LUZ); if (u.uContra) gl.uniform3fv(u.uContra, CONTRA); if (u.uPx) gl.uniform1f(u.uPx, 2 * cam.fov / canvas.height);
      if (u.uTela) gl.uniform2f(u.uTela, canvas.width, canvas.height); if (u.uDir) gl.uniform3fv(u.uDir, cam.dir); if (u.uSobe) gl.uniform3fv(u.uSobe, cam.sobe); if (u.uPz) gl.uniform4f(u.uPz, VP[2], VP[6], VP[10], VP[14]); if (u.uPw) gl.uniform4f(u.uPw, VP[3], VP[7], VP[11], VP[15]); if (u.uRuido) gl.uniform1i(u.uRuido, 0); if (u.uNumeros) gl.uniform1i(u.uNumeros, 1); return u;
    }
    function soltar(nome, sombra) { const l = L[nome]; if (!l.n) return; const u = usar(nome); if (u.uSombra) gl.uniform1f(u.uSombra, sombra ? 1 : 0); gl.bindVertexArray(M[nome].v); gl.bindBuffer(gl.ARRAY_BUFFER, M[nome].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, l.d, 0, l.n * l.t * 4); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, l.n); }
    const uB = new Float32Array(7), uP = new Float32Array(7);
    function pintaJoia(j, x, gemea) {
      const c = j.centro(), R = j.Rv, u = P.joia.u, so = j.corte < 0.004; if (R < 0.004) return; let n = 0; if (so) { uB[0] = R; uP[0] = R * 1.02; n = 1; } else for (; n < j.B.length; n++) { uB[n] = j.B[n]; uP[n] = j.P[n]; } const e = menor(1, gemea ? suave(j.extra) : 1);
      gl.uniform4f(u.uE, c[0] + x, c[1], c[2], R); gl.uniform4f(u.uT, j.tom[0], j.tom[1], j.tom[2], e); gl.uniform4fv(u.uG, desvira(gemea ? vezes(quat([0, 1, 0], 2), j.giro) : j.giro)); gl.uniform4f(u.uN, ...j.N, j.D); gl.uniform3fv(u.uU, j.U); gl.uniform3fv(u.uV, j.V); gl.uniform1fv(u.uB, uB); gl.uniform1fv(u.uP, uP); gl.uniform1i(u.uNb, n); gl.uniform1f(u.uNf, j.nf);
      const o = j.dentroDe, casa = palco.find(x => x && x.dentroDe === j && x.corte > 0.98 && Math.hypot(x.x.v - j.x.v, x.y.v - j.y.v) < 0.02); gl.uniform4f(u.uEncaixe, ...(casa ? casa.N : [0, 0, 1]), casa && so ? 1 : 0); gl.uniform1f(u.uDentro, o && o.Rv > 0.02 && Math.hypot(o.x.v - j.x.v, o.y.v - j.y.v) < R * 0.4 ? o.Rv : 0); const par = j.medida.tipo === 'par' ? suave(j.extra) : 0, s = j.lado ? 1 : -1, dx = (gemea ? -s : s) * par; gl.uniform4f(u.uRegua, par > 0.5 ? Math.sign(dx) : 0, par > 0.5 ? 0 : 1, j.regua * (j.corte > 0.5 ? suave((j.corte - 0.5) * 2) : 0) * Math.abs(par * 2 - 1), limita(105 / cam.pxu, 0.25, 2.4)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    function desenhar() {
      medir(); pontos = canvas.height / alt; juntar(); gl.viewport(0, 0, canvas.width, canvas.height); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, M.num); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, M.ruido);
      const u = usar('fundo'); gl.uniform3fv(u.uTras, cam.tras); gl.uniform4f(u.uLente, cam.fov * larg / alt, cam.fov, cam.mx, cam.my); gl.uniform3fv(u.uPalco, cam.alvo); gl.uniform1f(u.uEsc, cam.esc); gl.uniform1f(u.uClaro, 1); gl.bindVertexArray(M.vazio); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.DST_COLOR, gl.ZERO); soltar('pouso'); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); soltar('fileira');
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); usar('joia'); gl.bindVertexArray(M.joia.v); const longe = (j, x) => (j.x.v + x) * cam.tras[0] + j.y.v * cam.tras[1] + j.z.v * cam.tras[2], l = [];
      for (const j of joias) { if (tempo < j.nasce) continue; l.push({ j, x: 0, g: false }); if (j.extra > 0.02 && j.medida.tipo === 'par') l.push({ j, x: (j.lado ? 1 : -1) * (2 * j.Rv + (1 - suave(j.extra)) * 1.6), g: true }); }
      l.sort((a, b) => Math.hypot(a.j.x.v + a.x - b.j.x.v - b.x, a.j.y.v - b.j.y.v) < 0.3 * maior(a.j.Rv, b.j.Rv) ? b.j.Rv - a.j.Rv : longe(a.j, a.x) - longe(b.j, b.x)); for (const o of l) pintaJoia(o.j, o.x, o.g);
      for (const o of l) if (o.g && o.j.corte > 0.6) { const j = o.j, h = suave(j.extra), h0 = j.P[0]; poe(L.conta, j.x.v + o.x + j.N[0] * h0, j.y.v + j.N[1] * h0, j.z.v + j.N[2] * h0, menor(maior(0.055, (3 + 0.022 * cam.pxu) / cam.pxu * 1.55), maior(0.02, (j.nf > 0.5 ? menor(j.f[0].m.v, j.Rv) : j.Rv) * 0.42)) * h, ...NUCLEO, 1); }
      gl.depthMask(false); soltar('conta', true); gl.depthMask(true); soltar('conta'); gl.depthMask(false); soltar('fio'); soltar('bolha'); soltar('brilho'); gl.depthMask(true); gl.bindVertexArray(null);
    }

    /* ---------- tempo ---------- */
    let ultimo = 0, vivo = true, manual = false, quadros = [], cb = () => {};
    function avancar(dt) {
      tempo += dt; if (movendo) relogio += dt; compor(); camera(dt); for (const j of joias) j.passo(dt); joias = joias.filter(j => j.vidaAlvo || j.vida.v > 0.02);
      mesa.luz = segue(mesa.luz, mesa.ativa ? 1 : 0, mesa.ativa ? 5 : 4, dt); if (mesa.luz > 0.003) for (const it of mesa.itens) { if (tempo >= it.em) puxa(it.esc, it.alvo, 110, it.alvo ? 14 : 26, dt); if (it.muda && tempo >= it.muda.em) { it.alvoR = it.muda.R; if (it.muda.t !== it.tom[1]) it.tom = [it.tom[1], it.muda.t, 0]; if (it.muda.som) aoSom('mesa', it.muda.R * 100); it.muda = null; } puxa(it.R, it.alvoR, 70, 10, dt); it.tom[2] = menor(1, it.tom[2] + dt * 1.25); it.luz = segue(it.luz, mesa.destaque === it.E.Z ? 1 : 0, 10, dt); }
      primeira = false;
    }
    function quadro(t) {
      requestAnimationFrame(quadro); if (!vivo || manual) return; const bruto = (t - ultimo) / 1000; ultimo = t; if (!movendo && tempo > acordado && !arrasto) { return; } const dt = limita(bruto, 0.001, 0.05); avancar(dt); desenhar(); cb();
      if (bruto < 0.12 && !document.hidden) { quadros.push(bruto); if (quadros.length >= 45) { quadros.sort((a, b) => a - b); if (quadros[22] > 0.0225 && escala > 0.6) escala *= 0.87; quadros = []; } }
    }
    const acorda = s => { acordado = maior(acordado, tempo + (s || 3)); };

    /* ---------- mão da pessoa ---------- */
    let arrasto = null, pinca = 0; const dedos = new Map();
    canvas.addEventListener('pointerdown', e => { if (mesa.ativa) return; canvas.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); arrasto = { x: e.clientX, y: e.clientY, andou: 0, t: e.timeStamp }; orb.vx = orb.vy = 0; orb.volta = false; pinca = 0; });
    canvas.addEventListener('pointermove', e => {
      if (!dedos.has(e.pointerId)) { if (op.aoPassar) op.aoPassar(e.offsetX, e.offsetY); return; } dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinca) aproximar(d / pinca); pinca = d; if (arrasto) arrasto.andou = 99; return; } if (!arrasto) return;
      const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y, dt = maior(0.004, (e.timeStamp - arrasto.t) / 1000); arrasto.andou += Math.hypot(dx, dy); if (arrasto.andou < 5) return; orb.x -= dx * 0.0062; orb.y += dy * 0.0046; orb.vx = limita(-dx * 0.0062 / dt, -5, 5) * 0.6; orb.vy = limita(dy * 0.0046 / dt, -3, 3) * 0.4; Object.assign(arrasto, { x: e.clientX, y: e.clientY, t: e.timeStamp }); acorda();
    });
    const solta = e => { if (!dedos.has(e.pointerId)) return; dedos.delete(e.pointerId); if (arrasto && arrasto.andou < 5 && e.type === 'pointerup' && op.aoTocar) op.aoTocar(e.offsetX, e.offsetY); if (arrasto && e.timeStamp - arrasto.t > 90) orb.vx = orb.vy = 0; if (!dedos.size) arrasto = null; pinca = 0; acorda(); };
    canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta); canvas.addEventListener('dblclick', () => { if (!mesa.ativa) { orb.volta = true; zoom.a = 1; acorda(); } });
    const aproximar = k => { zoom.a = limita(zoom.a * k, 0.6, 3); acorda(); };
    canvas.addEventListener('wheel', e => { if (mesa.ativa || e.ctrlKey) return; e.preventDefault(); aproximar(Math.exp(-e.deltaY * 0.0011)); }, { passive: false });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); vivo = false; }); canvas.addEventListener('webglcontextrestored', () => { P = {}; montar(); vivo = true; acorda(); }); window.addEventListener('resize', () => acorda(1.5));

    montar(); medir(); if (document.fonts && document.fonts.load) document.fonts.load('500 100px "DM Sans"').then(() => { if (vivo) { numeros(); acorda(1); } }).catch(() => {}); requestAnimationFrame(t => { ultimo = t; quadro(t); });

    /* ---------- o que o app usa ---------- */
    function ocupar(lado, e, de) {
      const j = palco[lado]; if (j && j.vidaAlvo && j.e.Z === e.Z && !de) { j.definir(e); return; }
      if (j) { j.vidaAlvo = 0; j.alvo = { x: j.x.v + (lado ? 1.6 : -1.6), y: j.alvo.y, z: j.z.v, yaw: j.alvo.yaw }; }
      const n = new Joia(e, lado); palco[lado] = n; joias.push(n); compor(); const R = maior(n.R.v, 0.1), s = lado ? 1 : -1;
      if (de) { n.x.v = de[0]; n.z.v = de[1]; n.y.v = R; } else { n.x.v = n.alvo.x + s * (maior(quadroW * 0.5, 2) + 2 * R); n.y.v = n.alvo.y; n.x.d = -s * 2; n.z.v = 0; n.nasce = tempo + (primeira ? 0.15 + lado * 0.16 : 0.10); }
      n.yaw.v = n.alvo.yaw;
    }
    const cena = {
      par(a, b, v, o) {
        o = o || {}; vista = v; oculto = o.igual ? (maior(a.pm, 5) + maior(b.pm, 5)) / 200 : false; mesa.ativa = false; orb.volta = true; zoom.a = 1; acorda(7);
        for (const it of mesa.itens) if (it.alvo) { it.alvo = 0; it.em = tempo + (it.E.Z % 7) * 0.012; }
        if (o.novo) for (const l of [0, 1]) if (palco[l]) { palco[l].vidaAlvo = 0; palco[l].alvo.x += l ? 1.6 : -1.6; palco[l] = null; }
        ocupar(0, a, o.de && o.de[0]); ocupar(1, b, o.de && o.de[1]); compor();
        if (oculto) for (const j of palco) { j.real = j.raio(j.e); j.R.v = j.alvoR = oculto; }
      },
      vista(v) { vista = v; orb.volta = true; zoom.a = 1; compor(); acorda(5); },
      revelar(v) { oculto = false; for (const j of palco) { j.alvoR = j.real; j.pulso = 1; aoSom('muda', j.e.pm); } if (v) vista = v; compor(); acorda(6); },
      tabela(ions, o) {
        const antes = mesa.ativa; mesa.ativa = true; orb.volta = true; acorda(7); if (!antes) { for (const j of joias) { j.vidaAlvo = 0; } palco[0] = palco[1] = null; }
        for (const it of mesa.itens) { const e = ions && it.E.comum !== null ? Q.especie(it.E.Z, it.E.comum) : null, R = (e ? maior(e.pm, 0) : it.E.cov) / 100, t = e ? TOM(e.q) : 0; if (!antes) { it.alvo = 1; it.esc = mola(0); it.em = tempo + 0.10 + (it.E.coluna + it.E.linha * 1.4) * 0.022; it.R = mola(R); it.alvoR = R; it.tom = [t, t, 1]; it.muda = null; } else if (it.alvoR !== R || it.tom[1] !== t) it.muda = { R, t, em: tempo + (it.E.coluna + it.E.linha * 0.35) * 0.052, som: (it.E.Z * 7) % 5 === 0 }; }
        mesa.ions = ions;
      },
      get naTabela() { return mesa.ativa; },
      destacar(Z) { if (mesa.destaque !== Z) { mesa.destaque = Z; acorda(1); } },
      rolar(col, x) { mesa.col = col; mesa.rol = x; acorda(1); },
      casas() { medir(); const m = vpDe(alvoCamera()).m, w = mesa.CW / 2, h = mesa.CZ / 2, r = mesa.itens.map(it => { const [x, z] = lugar(it), a = proj(m, [x - 0.75 - w, 0, z - h]), b = proj(m, [x - 0.75 + w, 0, z + h]); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; }); const a = proj(m, [-6.5 * mesa.CW, 0, -4.72 * mesa.CZ]), b = proj(m, [2.5 * mesa.CW, 0, -1.72 * mesa.CZ]); r.vao = [a[0], a[1], b[0] - a[0], b[1] - a[1]]; return r; },
      lugarDe(Z) { return lugar(mesa.itens[Z - 1]); },
      margens(m) { margem = m; acorda(1.5); },
      mover(v) { movendo = v; acorda(2); }, aproximar, girar(x, y) { orb.volta = false; orb.x += x; orb.y += y; acorda(); }, aoQuadro(f) { cb = f; }, acorda,
      joiaEm(x, y) { let m = -1; palco.forEach((j, i) => { if (!j) return; const p = proj(VP, j.centro()); if (Math.hypot(p[0] - x, p[1] - y) < maior(j.Rv * cam.pxu, 22)) m = i; }); return m; },
      /* onde pôr as legendas da distância, na vista "Como se mede" */
      medidas() { return palco.map(j => { if (!j || vista !== 'medida' || oculto || j.extra < 0.9 || !j.vidaAlvo) return null; const c = j.centro(), m = j.medida, s = j.lado ? 1 : -1; if (m.tipo === 'par') { return proj(VP, [c[0] + s * j.Rv, c[1] + j.Rv * 0.90, c[2]]); } if (m.tipo === 'cristal' && j.ponta) { const t = (j.Rv + (m.d / 100 - j.Rv) * 0.5) / (m.d / 100), p = proj(VP, [0, 1, 2].map(i => c[i] + (j.ponta[i] - c[i]) * t)); p[1] -= 20; return p; } return null; }); },
      centros() { return palco.map(j => j && proj(VP, j.centro())); },
      teste: { manual(v) { manual = v; }, passo(dt, n) { for (let i = 0; i < (n || 1); i++) avancar(dt); desenhar(); cb(); }, gl, cam, mesa, palco, desenhar, get escala() { return escala; }, set escala(v) { escala = v; }, orb }
    };
    return cena;
  }
  window.criarCena = criarCena;
})();
