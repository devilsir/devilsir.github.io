/* Cena 3D do laboratório, em WebGL2 puro. Unidade: centímetro.
   Quem manda é o app: ele informa volumes, cores e torneira; aqui só se desenha. */
(function () {
  'use strict';
  const { S, SOL, MAPA, CAUS } = window.CenaShaders;
  const TAU = Math.PI * 2;

  /* ---------- medidas ---------- */
  const PRATO = 1.3;                       // altura do tampo do agitador
  const FUNDO = PRATO + 0.18;              // onde o líquido começa
  const R0 = 2.85, K = 0.24, PESCOCO = 1.2, CANTO = 0.45;
  const BICO = 10.45, TORNEIRA = 13.05;
  const RB = 0.684, Y50 = 16, POR_ML = 0.68;       // bureta: 50 mL em 34 cm
  const yBureta = v => Y50 + (50 - v) * POR_ML;    // v = volume já gasto

  const suave = (a, b, s) => 0.5 * (a + b + Math.sqrt((a - b) * (a - b) + s));
  function raioInterno(y) {                         // y medido do fundo interno
    let r = suave(R0 - K * y, PESCOCO, 0.05);
    if (y < CANTO) r -= CANTO - Math.sqrt(Math.max(0, CANTO * CANTO - (CANTO - y) * (CANTO - y)));
    return r;
  }
  /* Tabela volume → altura, pelo volume real do frasco. */
  const TABELA = [0]; { let v = 0; for (let i = 1; i <= 800; i++) { const r = raioInterno((i - 0.5) * 0.01); v += Math.PI * r * r * 0.01; TABELA.push(v); } }
  function alturaPara(ml) { let a = 0, b = 800; while (b - a > 1) { const m = (a + b) >> 1; if (TABELA[m] < ml) a = m; else b = m; } return (a + (ml - TABELA[a]) / (TABELA[b] - TABELA[a])) * 0.01; }

  /* ---------- matemática ---------- */
  const V = {
    s: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], m: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], e: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    p: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    n: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  };
  function mult(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
  const modelo = (p, s, rz) => { const c = Math.cos(rz || 0), k = Math.sin(rz || 0); s = Array.isArray(s) ? s : [s, s, s]; return new Float32Array([c * s[0], k * s[0], 0, 0, -k * s[1], c * s[1], 0, 0, 0, 0, s[2], 0, p[0], p[1], p[2], 1]); };
  const IDENT = modelo([0, 0, 0], 1);

  /* ---------- malhas ---------- */
  class Malha {
    constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.u = []; this.i = []; this.cor = [1, 1, 1]; this.mat = [0.5, 0, 0]; }
    pinta(cor, ru, me, tipo) { this.cor = cor; this.mat = [ru, me || 0, tipo || 0]; return this; }
    v(p, n, u) { this.p.push(...p); this.n.push(...n); this.c.push(...this.cor); this.m.push(...this.mat); this.u.push(...(u || [0, 0])); return this.p.length / 3 - 1; }
    tri(a, b, c) {                                  // orienta pelo lado da normal
      const P = k => this.p.slice(k * 3, k * 3 + 3), g = V.x(V.s(P(b), P(a)), V.s(P(c), P(a)));
      const N = [0, 1, 2].map(j => this.n[a * 3 + j] + this.n[b * 3 + j] + this.n[c * 3 + j]);
      if (V.p(g, N) >= 0) this.i.push(a, b, c); else this.i.push(a, c, b);
    }
    quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
    /* Sólido de revolução. perfil: [r, y]; ponto repetido = quina viva. */
    torno(perfil, seg, o) {
      o = Object.assign({ x: 0, y: 0, z: 0, a0: 0, a1: TAU }, o || {});
      const N = perfil.map((q, k) => {
        let s = [0, 0];
        for (const [a, b] of [[k - 1, k], [k, k + 1]]) if (perfil[a] && perfil[b]) { const dr = perfil[b][0] - perfil[a][0], dy = perfil[b][1] - perfil[a][1], l = Math.hypot(dr, dy); if (l > 1e-6) { s[0] += dy / l; s[1] -= dr / l; } }
        const l = Math.hypot(...s) || 1; return [s[0] / l, s[1] / l];
      });
      let comp = [0]; for (let k = 1; k < perfil.length; k++) comp.push(comp[k - 1] + Math.hypot(perfil[k][0] - perfil[k - 1][0], perfil[k][1] - perfil[k - 1][1]));
      const base = this.p.length / 3, L = perfil.length;
      for (let s = 0; s <= seg; s++) {
        const a = o.a0 + (o.a1 - o.a0) * s / seg, c = Math.cos(a), k = Math.sin(a);
        perfil.forEach((q, j) => this.v([o.x + c * q[0], o.y + q[1], o.z + k * q[0]], [c * N[j][0], N[j][1], k * N[j][0]], [s / seg, comp[j] / comp[L - 1]]));
      }
      for (let s = 0; s < seg; s++) for (let j = 0; j < L - 1; j++) {
        if (Math.hypot(perfil[j + 1][0] - perfil[j][0], perfil[j + 1][1] - perfil[j][1]) < 1e-6) continue;
        const q = base + s * L + j; this.quad(q, q + 1, q + L + 1, q + L);
      }
      return this;
    }
    /* Cilindro entre dois pontos, com bordas levemente chanfradas. */
    haste(a, b, r, seg, ch) {
      ch = ch === undefined ? r * 0.18 : ch;
      const e = V.n(V.s(b, a)), h = Math.hypot(...V.s(b, a)), u = V.n(V.x(Math.abs(e[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], e)), w = V.x(u, e), t = new Malha();
      t.torno([[0, 0], [r - ch, 0], [r - ch, 0], [r, ch], [r, ch], [r, h - ch], [r, h - ch], [r - ch, h], [r - ch, h], [0, h]], seg || 20);
      const base = this.p.length / 3, gira = (q, o) => [0, 1, 2].map(j => o[j] + u[j] * q[0] + e[j] * q[1] + w[j] * q[2]);
      for (let k = 0; k < t.p.length / 3; k++) this.v(gira(t.p.slice(k * 3, k * 3 + 3), a), gira(t.n.slice(k * 3, k * 3 + 3), [0, 0, 0]));
      for (const k of t.i) this.i.push(base + k);
      return this;
    }
    /* Caixa de cantos arredondados. */
    caixa(c, t, r) {
      const h = t.map(x => x / 2), G = 4, eixo = k => { const o = []; for (let j = 0; j <= G; j++) o.push(-h[k] + r * j / G); for (let j = 0; j <= G; j++) o.push(h[k] - r + r * j / G); return o; };
      for (let f = 0; f < 3; f++) for (const s of [-1, 1]) {
        const A = (f + 1) % 3, B = (f + 2) % 3, la = eixo(A), lb = eixo(B), base = this.p.length / 3;
        for (const x of la) for (const y of lb) {
          const q = [0, 0, 0]; q[f] = s * h[f]; q[A] = x; q[B] = y;
          const nu = q.map((z, k) => Math.max(-(h[k] - r), Math.min(h[k] - r, z))), d = V.n(V.s(q, nu));
          this.v(V.m(c, V.m(nu, V.e(d, r))), d);
        }
        for (let x = 0; x < la.length - 1; x++) for (let y = 0; y < lb.length - 1; y++) { const k = base + x * lb.length + y; this.quad(k, k + 1, k + lb.length + 1, k + lb.length); }
      }
      return this;
    }
  }
  function esfera(seg) { const p = []; for (let k = 0; k <= seg; k++) { const a = -Math.PI / 2 + Math.PI * k / seg; p.push([Math.max(0, Math.cos(a)), Math.sin(a)]); } return new Malha().torno(p, seg * 2); }

  /* ---------- objetos ---------- */
  const CROMO = [0.80, 0.82, 0.84], ACO = [0.56, 0.58, 0.60], GRAFITE = [0.055, 0.068, 0.075], BORRACHA = [0.03, 0.03, 0.033], PTFE = [0.86, 0.87, 0.86], VERDE = [0.012, 0.16, 0.17];

  function objetosBaixos() {                       // fazem sombra só na bancada
    const m = new Malha();
    // agitador magnético
    m.pinta(BORRACHA, 0.8).torno([[0, 0], [4.7, 0], [4.7, 0.18], [4.7, 0.18], [0, 0.18]], 48);
    m.pinta([0.62, 0.64, 0.65], 0.34, 1).torno([[4.9, 0.16], [5.18, 0.22], [5.3, 0.4], [5.3, 0.4], [5.3, 1.05], [5.3, 1.05], [5.22, 1.2], [5.06, 1.29]], 96);
    m.pinta([0.86, 0.87, 0.86], 0.1, 0, 1).torno([[5.06, PRATO - 0.01], [5.0, PRATO], [5.0, PRATO], [0.01, PRATO]], 72);
    m.pinta([0.10, 0.85, 0.62], 0.5, 0, 2).caixa([1.35, 0.72, 5.13], [0.42, 0.10, 0.09], 0.04);
    // base do suporte
    m.pinta(BORRACHA, 0.8); for (const x of [-19, -8.4]) for (const z of [-11.8, 1.4]) m.haste([x, 0, z], [x, 0.3, z], 0.55, 16);
    m.pinta(GRAFITE, 0.36).caixa([-13.7, 0.82, -5.2], [13.0, 1.05, 15.6], 0.34);
    m.pinta(CROMO, 0.16, 1).torno([[1.15, 1.32], [1.15, 1.32], [1.15, 1.8], [1.02, 1.95], [1.02, 1.95], [0.5, 1.95]], 32, { x: -10.5, z: -9 });
    return m;
  }
  function objetosAltos() {
    const m = new Malha(), H = [-10.5, -9], alcance = Math.hypot(...H);
    m.pinta(CROMO, 0.13, 1).haste([H[0], 1.3, H[1]], [H[0], 58, H[1]], 0.52, 28, 0.15);
    // garras: mufa na haste, braço e anel com borracha
    for (const y of [25.5, 39]) {
      const d = V.n([-H[0], 0, -H[1]]), l = [d[2], 0, -d[0]], em = (t, s, h) => [H[0] + d[0] * t + l[0] * s, y + h, H[1] + d[2] * t + l[2] * s];
      m.pinta(ACO, 0.34, 1).torno([[0.51, -1], [1.05, -1], [1.05, -1], [1.15, -0.9], [1.15, 0.9], [1.05, 1], [1.05, 1], [0.51, 1]], 28, { x: H[0], y, z: H[1] });
      m.haste(em(-0.8, 0, 0), em(-2.7, 0, 0), 0.24, 14).haste(em(-2.6, -0.85, 0), em(-2.6, 0.85, 0), 0.21, 14);
      m.pinta(ACO, 0.30, 1).haste(em(0.9, 0, 0), em(alcance - 1.25, 0, 0), 0.36, 18);
      m.haste(em(9.6, 0, 0), em(9.6, 1.9, 0), 0.2, 14).haste(em(9.6, 1.8, -0.7), em(9.6, 1.8, 0.7), 0.18, 12);
      const a = Math.atan2(-d[2], -d[0]);
      m.pinta(ACO, 0.34, 1).torno([[1.12, -0.8], [1.12, -0.8], [1.38, -0.8], [1.38, -0.8], [1.42, 0], [1.38, 0.8], [1.38, 0.8], [1.12, 0.8]], 36, { y, a0: a - 2.35, a1: a + 2.35 });
      m.pinta(BORRACHA, 0.75).torno([[0.79, -0.62], [0.79, -0.62], [1.14, -0.62], [1.14, 0.62], [1.14, 0.62], [0.79, 0.62], [0.79, -0.62]], 30, { y, a0: a - 2.2, a1: a + 2.2 });
    }
    // corpo da torneira
    m.pinta(PTFE, 0.35).haste([0, TORNEIRA, -1.05], [0, TORNEIRA, 1.0], 0.36, 24, 0.04);
    m.pinta(VERDE, 0.35).haste([0, TORNEIRA, -1.5], [0, TORNEIRA, -0.95], 0.52, 24, 0.09);
    // frasco conta-gotas: tampa e bulbo
    const f = { x: 7.7, z: -7.4 };
    m.pinta(BORRACHA, 0.42).torno([[1.05, 5.5], [1.05, 5.5], [1.08, 6.6], [1.0, 6.72], [1.0, 6.72], [0.62, 6.74]], 36, f);
    m.pinta([0.045, 0.045, 0.05], 0.55).torno([[0.60, 6.7], [0.62, 6.9], [0.66, 7.1], [0.70, 7.35], [0.72, 7.65], [0.71, 7.95], [0.67, 8.22], [0.59, 8.48], [0.47, 8.70], [0.32, 8.85], [0.16, 8.93], [0, 8.95]], 40, f);
    return m;
  }
  function alca() {                                // gira com a torneira
    return new Malha().pinta(VERDE, 0.32).haste([0, 0, 0], [0, 0, 0.62], 0.60, 28, 0.1)
      .caixa([0, 0, 0.36], [3.3, 0.5, 0.40], 0.19).haste([-1.62, 0, 0.36], [-1.05, 0, 0.36], 0.34, 24, 0.12).haste([1.05, 0, 0.36], [1.62, 0, 0.36], 0.34, 24, 0.12);
  }
  function vidroFrasco() {
    const fora = y => suave(R0 + 0.13 - K * y, PESCOCO + 0.13, 0.05), p = [[0, 0]];
    p.push([2.45, 0]); for (let k = 0; k <= 7; k++) { const a = -Math.PI / 2 + Math.PI / 2 * k / 7; p.push([2.46 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)]); }
    for (let y = 0.8; y < 9.3; y += 0.32) p.push([fora(y - 0.18) - (y < 1 ? 0.0 : 0), y]);
    p.push([1.36, 9.42], [1.56, 9.62], [1.62, 9.78], [1.56, 9.92], [1.42, 9.96], [1.28, 9.86], [1.21, 9.6]);
    for (let y = 9.2; y > 0.5; y -= 0.32) p.push([raioInterno(y - 0.18), y]);
    for (let k = 6; k >= 0; k--) { const y = CANTO * (1 - Math.cos(Math.PI / 2 * k / 6)); p.push([raioInterno(y), y + 0.18]); }
    p.push([0, 0.18]);
    return new Malha().torno(p, 72, { y: PRATO });
  }
  function vidroBureta() {
    const y0 = BICO, T = TORNEIRA;
    const m = new Malha();
    m.torno([[0.075, y0], [0.15, y0], [0.17, y0 + 0.1], [0.30, y0 + 1.5], [0.36, y0 + 1.9], [0.62, T - 0.45], [0.66, T], [0.62, T + 0.45], [0.42, T + 0.72], [0.45, T + 1.0], [0.72, T + 1.6], [0.80, T + 1.95], [0.80, 20], [0.80, 28], [0.80, 36], [0.80, 44], [0.80, 52], [0.92, 53.0], [1.18, 54.0], [1.24, 54.15], [1.14, 54.2], [0.86, 53.0], [RB, 52], [RB, 40], [RB, 28], [RB, T + 1.95], [0.6, T + 1.6], [0.33, T + 1.05]], 44);
    return m;
  }
  const FRASCO_AMBAR = [[0, 0.02], [1.75, 0.02], [1.98, 0.12], [2.08, 0.4], [2.08, 3.7], [2.0, 4.2], [1.6, 4.75], [1.15, 5.05], [1.02, 5.25], [1.02, 5.6], [0, 5.6]];

  /* ---------- WebGL ---------- */
  function criarCena(canvas, opcoes) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) return null;
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const ATTR = { a: 0, aP: 0, aN: 1, aC: 2, aM: 3, aU: 4, aB: 5 };
    const prog = {};
    function compilar(nome) {
      const p = gl.createProgram();
      for (const [t, src] of [[gl.VERTEX_SHADER, S[nome].vs], [gl.FRAGMENT_SHADER, S[nome].fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); p['s' + t] = s; }
      for (const k in ATTR) gl.bindAttribLocation(p, ATTR[k], k);
      gl.linkProgram(p); prog[nome] = { p, u: null, nome };
    }
    function usar(nome) {
      const q = prog[nome];
      if (!q.u) {
        if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) throw new Error('shader ' + nome + ': ' + [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map(t => gl.getShaderInfoLog(q.p['s' + t])).join('\n') + gl.getProgramInfoLog(q.p));
        q.u = {}; for (let k = 0, nU = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); k < nU; k++) { const i = gl.getActiveUniform(q.p, k), nm = i.name.replace('[0]', ''); q.u[nm] = { l: gl.getUniformLocation(q.p, i.name), t: i.type, n: i.size }; }
      }
      gl.useProgram(q.p); return q;
    }
    function uni(q, o) {
      for (const k in o) {
        const u = q.u[k], x = o[k]; if (!u) continue;
        switch (u.t) {
          case gl.FLOAT: u.n > 1 ? gl.uniform1fv(u.l, x) : gl.uniform1f(u.l, x); break;
          case gl.FLOAT_VEC2: gl.uniform2fv(u.l, x); break;
          case gl.FLOAT_VEC3: gl.uniform3fv(u.l, x); break;
          case gl.FLOAT_VEC4: gl.uniform4fv(u.l, x); break;
          case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.l, false, x); break;
          case gl.SAMPLER_2D: gl.uniform1i(u.l, x); break;
        }
      }
    }
    function vao(malha, tipos) {
      const a = gl.createVertexArray(); gl.bindVertexArray(a);
      const liga = (loc, dados, n) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dados), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); return b; };
      liga(0, malha.p, 3); if (malha.n.length) liga(1, malha.n, 3);
      if (tipos === 'solido') { liga(2, malha.c, 3); liga(3, malha.m, 3); }
      if (tipos === 'uv') liga(4, malha.u, 2);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(malha.i), gl.STATIC_DRAW); gl.bindVertexArray(null);
      return { a, n: malha.i.length };
    }
    const desenha = m => { gl.bindVertexArray(m.a); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); };
    function textura(w, h, o) {
      o = o || {}; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, o.dados || null);
      const wr = o.repete ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      return t;
    }
    function alvo(w, h, o) { const t = textura(w, h, o), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }

    /* Compila tudo de uma vez; o navegador faz isso em paralelo quando pode. */
    for (const k in S) compilar(k);

    const tela = (() => { const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return a; })();
    const cheia = () => { gl.bindVertexArray(tela); gl.drawArrays(gl.TRIANGLES, 0, 3); };

    /* ---- assados uma vez: sala, pedra e sombras ---- */
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    const sala = alvo(1024, 512, { mips: true }); gl.viewport(0, 0, 1024, 512); usar('quarto'); cheia(); gl.bindTexture(gl.TEXTURE_2D, sala.t); gl.generateMipmap(gl.TEXTURE_2D);
    const pedra = alvo(1024, 1024, { mips: true, repete: true }); gl.viewport(0, 0, 1024, 1024); usar('pedra'); cheia(); gl.bindTexture(gl.TEXTURE_2D, pedra.t); gl.generateMipmap(gl.TEXTURE_2D);

    const baixos = vao(objetosBaixos(), 'solido'), altos = vao(objetosAltos(), 'solido'), mAlca = vao(alca(), 'solido');
    const frasco = vao(vidroFrasco()), bureta = vao(vidroBureta());
    const ambar = vao(new Malha().torno(FRASCO_AMBAR, 40, { x: 7.7, z: -7.4 }));
    const bola = vao(esfera(14)), fio = vao(new Malha().torno([[1, 0], [1, 0.25], [1, 0.5], [1, 0.75], [1, 1]], 12));

    const luz = alvo(1024, 768); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    (function sombras() {
      const tmp = alvo(1024, 768), N = 51, ouro = Math.PI * (3 - Math.sqrt(5));
      gl.viewport(0, 0, 1024, 768); gl.enable(gl.BLEND);
      for (let modo = 0; modo < 2; modo++) for (let k = 0; k < N; k++) {
        let d; const a = k * ouro, q = Math.sqrt((k + 0.5) / N);
        if (modo === 0) { const u = V.n(V.x([0, 1, 0], SOL)), w = V.x(SOL, u), r = 0.021 * q; d = V.n(V.m(SOL, V.m(V.e(u, r * Math.cos(a)), V.e(w, r * Math.sin(a))))); }
        else { const r = 0.955 * q; d = [r * Math.cos(a), Math.sqrt(1 - r * r), r * Math.sin(a)]; }
        gl.bindFramebuffer(gl.FRAMEBUFFER, tmp.f); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ZERO, gl.SRC_COLOR);
        const s = usar('sombra');
        uni(s, { uL: d, uModo: 0 }); desenha(baixos); uni(s, { uModo: 1 }); desenha(altos); desenha(ambar);
        uni(s, { uModo: 2 }); desenha(frasco); desenha(bureta);
        gl.bindFramebuffer(gl.FRAMEBUFFER, luz.f); gl.blendFunc(gl.ONE, gl.ONE); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tmp.t);
        uni(usar('soma'), { uT: 0, uModo: modo }); cheia();
      }
      gl.disable(gl.BLEND); gl.deleteFramebuffer(tmp.f); gl.deleteTexture(tmp.t);
    })();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    /* ---- líquido: malha paramétrica, movida no shader ---- */
    const corpo = (() => {
      const m = { p: [], n: [], i: [] }, SEG = 64, LADO = 14, TOPO = 16;
      const faixa = (tipo, passos, f) => { const b = m.p.length / 3; for (let s = 0; s <= SEG; s++) for (let k = 0; k <= passos; k++) m.p.push(s / SEG * TAU, f(k / passos), tipo); for (let s = 0; s < SEG; s++) for (let k = 0; k < passos; k++) { const q = b + s * (passos + 1) + k; tipo ? m.i.push(q, q + passos + 1, q + 1, q + 1, q + passos + 1, q + passos + 2) : m.i.push(q, q + 1, q + passos + 1, q + 1, q + passos + 2, q + passos + 1); } };
      faixa(0, LADO, t => t < 0.6 ? t * 0.55 : 0.33 + (t - 0.6) / 0.4 * 0.67); faixa(1, TOPO, t => t);
      return vao(m);
    })();

    /* ---- rótulos em canvas ---- */
    const FONTE = '"DM Sans", system-ui, sans-serif';
    function pintar(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; }
    function enviar(t, c) { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    const tMarcas = textura(0, 0, { mips: true }), tEscala = textura(0, 0, { mips: true }), tNome = textura(0, 0, { mips: true });
    const ARCO = 1.25, FR = Math.PI / 2;
    const yMarca0 = 0.75, yMarca1 = 7.6;
    // a gravação acompanha a parede externa do frasco
    const marcas = (() => { const p = []; for (let k = 0; k <= 22; k++) { const y = yMarca0 + (yMarca1 - yMarca0) * k / 22; p.push([suave(R0 + 0.13 - K * (y - 0.18), PESCOCO + 0.13, 0.05) + 0.012, y]); } return vao(new Malha().torno(p, 24, { y: PRATO, a0: FR + ARCO / 2, a1: FR - ARCO / 2 }), 'uv'); })();
    const escala = vao(new Malha().torno([[0.812, Y50 - 0.7], [0.812, 28], [0.812, 40], [0.812, 50.7]], 14, { a0: FR + 1.15, a1: FR - 1.15 }), 'uv');
    const nome = vao(new Malha().torno([[2.095, 0.75], [2.095, 3.65]], 24, { x: 7.7, z: -7.4, a0: FR + 1.2, a1: FR - 1.06 }), 'uv');
    function pintarMarcas() {
      enviar(tMarcas, pintar(512, 1024, x => {
        const y = ml => 1024 * (1 - (alturaPara(ml) + 0.18 - yMarca0) / (yMarca1 - yMarca0));
        x.strokeStyle = x.fillStyle = '#23414b'; x.lineWidth = 5; x.textBaseline = 'middle'; x.font = '600 46px ' + FONTE;
        const largo = (t, px, h, k) => { x.save(); x.translate(px, h); x.scale(k, 1); x.fillText(t, 0, 0); x.restore(); };
        for (const ml of [25, 50, 75]) { const h = y(ml); x.beginPath(); x.moveTo(236, h); x.lineTo(332, h); x.stroke(); largo(ml, 348, h + 2, ml > 60 ? 1.55 : 1.2); }
        for (const ml of [37.5, 62.5]) { const h = y(ml); x.lineWidth = 3; x.beginPath(); x.moveTo(236, h); x.lineTo(276, h); x.stroke(); }
        x.font = '600 54px ' + FONTE; x.textAlign = 'center'; largo('125 mL', 256, 190, 1.75);
      }));
    }
    function pintarEscala() {
      const H = 2048, W = 256, alto = 50.7 - (Y50 - 0.7);
      enviar(tEscala, pintar(W, H, x => {
        const y = v => H * (1 - (yBureta(v) - (Y50 - 0.7)) / alto);
        x.strokeStyle = x.fillStyle = '#12303c'; x.textBaseline = 'middle'; x.font = '600 27px ' + FONTE;
        for (let k = 0; k <= 500; k++) { const v = k / 10, h = y(v), g = k % 10 === 0, m = k % 5 === 0; x.lineWidth = g ? 2.4 : 1.5; x.globalAlpha = g ? 1 : 0.8; x.beginPath(); x.moveTo(g ? 56 : m ? 70 : 80, h); x.lineTo(108, h); x.stroke(); if (g) { x.textAlign = 'left'; x.fillText(k / 10, 158, h + 1); } }
      }));
    }
    let nomeAtual = ''; let corAtual = '#888';
    function pintarNome() {
      enviar(tNome, pintar(512, 336, x => {
        x.fillStyle = '#f4f2ec'; x.beginPath(); x.roundRect(4, 4, 504, 328, 14); x.fill();
        x.fillStyle = corAtual; x.fillRect(4, 268, 504, 40);
        x.fillStyle = '#16262d'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.font = '500 34px ' + FONTE; x.fillText('indicador', 256, 56);
        let t = 62; x.font = `700 ${t}px ${FONTE}`; const linhas = nomeAtual.replace(' de ', ' de\n').split('\n');
        while (Math.max(...linhas.map(l => x.measureText(l).width)) > 460 && t > 24) { t -= 2; x.font = `700 ${t}px ${FONTE}`; }
        linhas.forEach((l, k) => x.fillText(l, 256, 158 + (k - (linhas.length - 1) / 2) * (t + 6)));
      }));
    }
    pintarMarcas(); pintarEscala(); pintarNome();
    if (document.fonts && document.fonts.load) document.fonts.load('600 40px "DM Sans"').then(() => { pintarMarcas(); pintarEscala(); pintarNome(); }).catch(() => {});

    /* ---- bolhas ---- */
    const NB = 90, bDados = new Float32Array(NB * 4), bolhas = [];
    const vBolha = (() => { const a = gl.createVertexArray(); gl.bindVertexArray(a); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, bDados, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(5, 1); gl.bindVertexArray(null); return { a, b }; })();

    /* ---- cáusticas: raios de sol atravessando o líquido, somados na bancada ---- */
    const NC = 256, tCaus = textura(NC, NC, { dados: new Uint8Array(NC * NC * 4) });
    const cE = new Float32Array(NC * NC), cL = new Float32Array(NC * NC), cM = new Float32Array(NC * NC), cE2 = new Float32Array(NC * NC), cL2 = new Float32Array(NC * NC), cM2 = new Float32Array(NC * NC), cBytes = new Uint8Array(NC * NC * 4);
    let causPrimeira = true;
    const caus = { nivel: -1, linha: -1, y1: 0 };
    const PASSO = 0.052, CEL = CAUS[2] / NC;
    function espalha(A, x, z, w) { const u = (x - CAUS[0]) / CEL - 0.5, v = (z - CAUS[1]) / CEL - 0.5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= NC - 1 || j >= NC - 1) return; const f = u - i, g = v - j, k = j * NC + i; A[k] += w * (1 - f) * (1 - g); A[k + 1] += w * f * (1 - g); A[k + NC] += w * (1 - f) * g; A[k + NC + 1] += w * f * g; }
    const refrata = (d, n, e) => { const c = -V.p(d, n), k = 1 - e * e * (1 - c * c); return k < 0 ? null : V.m(V.e(d, e), V.e(n, e * c - Math.sqrt(k))); };
    function cone(p, d, y0, dentro) {                 // distância até a parede cônica
      const R = R0 - K * (p[1] - y0), A = d[0] * d[0] + d[2] * d[2] - K * K * d[1] * d[1], B = p[0] * d[0] + p[2] * d[2] + K * R * d[1], C = p[0] * p[0] + p[2] * p[2] - R * R, D = B * B - A * C;
      if (D < 0) return 1e9; const s = Math.sqrt(D), a = (-B - s) / A, b = (-B + s) / A, lo = Math.min(a, b), hi = Math.max(a, b);
      return dentro ? (lo > 1e-3 ? lo : hi > 1e-3 ? hi : 1e9) : lo;
    }
    function raioDeSol(gx, gz, y0, y1) {
      const D = [-SOL[0], -SOL[1], -SOL[2]], T = 40, o = [gx + SOL[0] * T, SOL[1] * T, gz + SOL[2] * T];
      const tTopo = (y1 - o[1]) / D[1], q = V.m(o, V.e(D, tTopo)), rT = R0 - K * (y1 - y0);
      let p, n; const ent = 1.0;
      if (q[0] * q[0] + q[2] * q[2] < rT * rT) { p = q; n = [0, 1, 0]; }
      else { const t = cone(o, D, y0, false); if (t > 1e8) return; p = V.m(o, V.e(D, t)); if (p[1] > y1 || p[1] < y0) return; n = V.n([p[0], K * Math.hypot(p[0], p[2]), p[2]]); if (V.p(n, D) > 0) return; }
      const w0 = PASSO * PASSO / (CEL * CEL); espalha(cM2, gx, gz, w0);
      let d = refrata(D, n, 0.7502), len = 0; if (!d) return; let w = w0 * ent;
      for (let k = 0; k < 4; k++) {
        const tc = cone(p, d, y0, true), tp = d[1] < 0 ? (y0 - p[1]) / d[1] : (y1 - p[1]) / d[1], t = Math.min(tc, tp);
        if (!(t < 50)) return; len += t; p = V.m(p, V.e(d, t));
        if (tp < tc && d[1] < 0) { const h = p[1]; pousa(p[0] - SOL[0] / SOL[1] * h, p[2] - SOL[2] / SOL[1] * h, w, len); return; }
        n = tp < tc ? [0, -1, 0] : V.e(V.n([p[0], K * Math.hypot(p[0], p[2]), p[2]]), -1);
        const r = refrata(d, n, 1.333);
        if (r) {
          if (r[1] > -0.02) return;
          let s = (PRATO - p[1]) / r[1], x = p[0] + r[0] * s, z = p[2] + r[2] * s;
          if (x * x + z * z < 25) { x -= SOL[0] / SOL[1] * PRATO; z -= SOL[2] / SOL[1] * PRATO; }
          else { s = -p[1] / r[1]; x = p[0] + r[0] * s; z = p[2] + r[2] * s; }
          pousa(x, z, w * 0.94, len); return;
        }
        d = V.m(d, V.e(n, -2 * V.p(d, n))); p = V.m(p, V.e(d, 1e-3));
      }
    }
    function pousa(x, z, w, len) { espalha(cE2, x, z, w); espalha(cL2, x, z, w * len); }
    const borraT = new Float32Array(NC * NC);
    function borra(A) { for (let j = 1; j < NC - 1; j++) for (let i = 1; i < NC - 1; i++) { const k = j * NC + i; borraT[k] = (A[k] * 4 + (A[k - 1] + A[k + 1] + A[k - NC] + A[k + NC]) * 2 + A[k - NC - 1] + A[k - NC + 1] + A[k + NC - 1] + A[k + NC + 1]) / 16; } A.set(borraT); }
    function causticas(orcamento) {                   // trabalha em fatias, para não travar o quadro
      const zona = [-4.2, 13.5, -4.6, 9.6], linhas = Math.ceil((zona[3] - zona[2]) / PASSO);
      if (caus.linha < 0) { if (Math.abs(caus.nivel - est.y1) < 0.012) return; caus.linha = 0; caus.y1 = est.y1; cE2.fill(0); cL2.fill(0); cM2.fill(0); }
      const ini = performance.now();
      while (caus.linha < linhas) {
        const z = zona[2] + (caus.linha + 0.5) * PASSO, vai = caus.linha % 2 ? 0.75 : 0.25;
        for (let x = zona[0] + vai * PASSO; x < zona[1]; x += PASSO) raioDeSol(x, z, FUNDO, caus.y1);
        caus.linha++; if (performance.now() - ini > orcamento) return;
      }
      borra(cE2); borra(cL2); borra(cM2);
      const f = causPrimeira ? 1 : 0.6; causPrimeira = false;
      for (let k = 0; k < NC * NC; k++) {
        cE[k] += (cE2[k] - cE[k]) * f; cL[k] += (cL2[k] - cL[k]) * f; cM[k] += (cM2[k] - cM[k]) * f;
        const e = cE[k]; cBytes[k * 4] = Math.min(255, Math.sqrt(e / 7) * 255); cBytes[k * 4 + 1] = e > 1e-3 ? Math.min(255, cL[k] / e / 12 * 255) : 60; cBytes[k * 4 + 2] = Math.min(255, cM[k] * 255); cBytes[k * 4 + 3] = 255;
      }
      gl.bindTexture(gl.TEXTURE_2D, tCaus); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NC, NC, gl.RGBA, gl.UNSIGNED_BYTE, cBytes);
      caus.nivel = f === 1 || Math.abs(caus.nivel - caus.y1) < 0.02 ? caus.y1 : caus.y1 + 0.015; caus.linha = -1;
    }

    /* ---------- estado ---------- */
    const est = {
      vF: 25, vB: 0, y1: FUNDO + alturaPara(25), yB: yBureta(0),
      sigma: [0, 0, 0], alvoSigma: [0, 0, 0], sigmaG: [0, 0, 0], persiste: 0.5,
      modo: 0, giro: 0, angulo: 0, girador: 1, fase: 0, pend: 0, fio: 0, espuma: 0, gas: 0,
      t: 0, agito: 0
    };
    const quedas = [], ondas = [], plumas = [];
    const QUEDA_S = 0.26;
    let acOnda = 0, acPluma = 0, acBolha = 0;

    function pluma(forca, k) { plumas.unshift({ a: Math.random() * TAU, r: 0.12, idade: 0, f: forca, k: k || 1 }); if (plumas.length > 6) plumas.length = 6; }
    function impacto(forca) { ondas.unshift({ x: (Math.random() - 0.5) * 0.12, z: (Math.random() - 0.5) * 0.12, t: 0, w: forca }); if (ondas.length > 4) ondas.length = 4; }

    /* ---------- câmera ---------- */
    const VISTAS = { perto: { alvo: [0.5, 7.4, 0], alt: 20.5, larg: 18.6 }, conjunto: { alvo: [-3.5, 27, -2], alt: 65, larg: 30 } };
    const GUINADA = 0.10, MERGULHO = 0.26;
    const cam = { vista: 'perto', guinada: GUINADA, mergulho: MERGULHO, zoom: 1, a: { g: GUINADA, m: MERGULHO, z: 1, v: 0 }, area: null, lento: 0 };
    const FOV = Math.tan(13 * Math.PI / 180);
    let W = 1, H = 1, dpr = 1, escalaQ = 1, mats = {};
    // sobra de placa vira nitidez: até 1,25x em telas comuns, 1x nas grandes
    const folgaDeTela = () => (window.devicePixelRatio || 1) >= 1.3 ? 1 : Math.max(1, Math.min(1.25, Math.sqrt(1.85e6 / (W * H))));
    function redimensionar() {
      const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(window.devicePixelRatio || 1, 2) * folgaDeTela() * escalaQ;
      const w = Math.round(W * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    }
    function camera() {
      const a = cam.a, A = VISTAS.perto, B = VISTAS.conjunto, mix = (x, y) => x + (y - x) * a.v;
      const alvoP = [0, 1, 2].map(k => mix(A.alvo[k], B.alvo[k])), ar = cam.area || { x: 0, y: 0, w: W, h: H };
      const alt = Math.max(mix(A.alt, B.alt), mix(A.larg, B.larg) * ar.h / ar.w) * H / ar.h;
      const dist = alt / (2 * FOV) / a.z;
      const cp = Math.cos(a.m), dir = [Math.sin(a.g) * cp, Math.sin(a.m), Math.cos(a.g) * cp];
      const olho = V.m(alvoP, V.e(dir, dist)), f = V.e(dir, -1), u = V.n(V.x(f, [0, 1, 0])), c = V.x(u, f);
      const px = 1 / (FOV * W / H), py = 1 / FOV, nx = 2 * (ar.x + ar.w / 2) / W - 1, ny = 1 - 2 * (ar.y + ar.h / 2) / H, N = Math.max(1, dist * 0.15), F = dist * 4 + 120;
      const P = new Float32Array([px, 0, 0, 0, 0, py, 0, 0, -nx, -ny, -(F + N) / (F - N), -1, 0, 0, -2 * F * N / (F - N), 0]);
      const Vw = new Float32Array([u[0], c[0], -f[0], 0, u[1], c[1], -f[1], 0, u[2], c[2], -f[2], 0, -V.p(u, olho), -V.p(c, olho), V.p(f, olho), 1]);
      mats = { VP: mult(P, Vw), olho, u, c, f, lente: [px, py, nx, ny] };
    }
    function projetar(p) { const m = mats.VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15], x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]; return [(x / w * 0.5 + 0.5) * W, (0.5 - y / w * 0.5) * H]; }

    /* ---------- um quadro ---------- */
    function avancar(dt) {
      est.t += dt; const lerp = (a, b, v) => a + (b - a) * (1 - Math.exp(-dt * v));
      for (let k = 0; k < 3; k++) est.sigma[k] = lerp(est.sigma[k], est.alvoSigma[k], 5);
      est.angulo = lerp(est.angulo, [0, 0.62, Math.PI / 2][est.modo], 9);
      est.giro = lerp(est.giro, est.girador, 1.4); est.fase += dt * (3 + 17 * est.giro) * est.giro;
      est.fio = lerp(est.fio, est.modo === 2 && est.vB < 49.99 ? 1 : 0, 14);
      est.agito = lerp(est.agito, est.modo ? 1 : 0.35 * est.giro, 3);
      est.y1 = lerp(est.y1, FUNDO + alturaPara(est.vF), 12); est.yB = lerp(est.yB, yBureta(est.vB), 14);
      est.espuma = lerp(est.espuma, Math.min(1, est.gas), est.gas > est.espuma ? 3 : 0.7);
      for (const q of quedas) q.t += dt;
      while (quedas.length && quedas[0].t >= QUEDA_S) { quedas.shift(); impacto(0.17); pluma(1); if (opcoes && opcoes.aoPingar) opcoes.aoPingar(); }
      if (est.fio > 0.5) {
        acOnda += dt; acPluma += dt; if (acOnda > 0.14) { acOnda = 0; impacto(0.10); } if (acPluma > 0.13) { acPluma = 0; pluma(0.8); }
      }
      for (const o of ondas) o.t += dt;
      for (const p of plumas) { p.idade += dt; p.a += dt * (2.2 + 1.6 * est.giro); p.r = Math.min(1.9, 0.12 + p.idade * 0.8); }
      // bolhas
      const alt = est.y1 - FUNDO;
      if (est.gas > 0.02) { acBolha += dt * Math.min(70, est.gas * 60); while (acBolha > 1 && bolhas.length < NB) { acBolha--; const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 0.86; bolhas.push({ a, r, y: Math.random() * 0.4 * alt, v: 2.4 + Math.random() * 3.2, s: 0.03 + Math.random() * 0.065, f: Math.random() * 6 }); } acBolha = Math.min(acBolha, 4); }
      for (let k = bolhas.length - 1; k >= 0; k--) { const b = bolhas[k]; b.y += b.v * dt; b.a += dt * est.giro * 1.4; b.s += dt * 0.02; if (b.y > alt - 0.03) { bolhas[k] = bolhas[bolhas.length - 1]; bolhas.pop(); } }
      // câmera
      const a = cam.a, v = cam.lento > 0 ? 1.5 : 7; cam.lento -= dt;
      a.g = lerp(a.g, cam.guinada, 8); a.m = lerp(a.m, cam.mergulho, 8); a.z = lerp(a.z, cam.zoom, 8); a.v = lerp(a.v, cam.vista === 'conjunto' ? 1 : 0, Math.min(v, 3.2));
    }

    function quadro(dt) {
      avancar(dt); camera(); causticas(4);
      const comum = { uVP: mats.VP, uOlho: mats.olho, uSigma: est.sigma, uTempo: est.t % 600, uAgito: est.agito, uAmb: 0, uLuz: 1, uCaus: 2, uPedra: 3, uT: 4, uM: IDENT };
      [sala.t, luz.t, tCaus, pedra.t].forEach((t, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
      gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.disable(gl.BLEND);

      let q = usar('solido'); uni(q, comum); desenha(baixos); desenha(altos);
      uni(q, { uM: modelo([0, TORNEIRA, 1.0], 1, est.angulo) }); desenha(mAlca);

      q = usar('liquido'); uni(q, comum);
      const G = new Float32Array(24), F = new Float32Array(6);
      plumas.forEach((p, k) => { const y = Math.max(FUNDO + 0.35, est.y1 - 0.12 - p.idade * 1.5); G.set([Math.cos(p.a) * p.r, y, Math.sin(p.a) * p.r, 0.34 + p.idade * 0.85], k * 4); F[k] = p.f * Math.exp(-p.idade / Math.max(0.12, est.persiste * p.k)); });
      for (let k = plumas.length; k < 6; k++) G[k * 4 + 3] = 1;
      const O = new Float32Array(16); ondas.forEach((o, k) => O.set([o.x, o.z, o.t, o.w], k * 4));
      uni(q, { uCorpo: [FUNDO, est.y1, R0, K], uForma: [CANTO, 0.10, 0.30], uSigmaG: est.sigmaG, uBarra: [Math.cos(est.fase), Math.sin(est.fase), FUNDO + 0.34, 0.31], uGota: G, uForca: F, uOnda: O, uGiro: est.giro, uEspuma: est.espuma, uFaixa: 0 });
      desenha(corpo);
      if (est.vB < 50) { uni(q, { uCorpo: [TORNEIRA + 1.75, est.yB, RB, 0], uForma: [0, 0.12, RB], uBarra: [1, 0, 0, 0], uEspuma: 0, uFaixa: 1, uGiro: 0 }); desenha(corpo); }

      q = usar('lente'); uni(q, comum); uni(q, { uOscila: 0, uTinta: [0.55, 2.3, 7.5] }); desenha(ambar);
      uni(q, { uTinta: [0.03, 0.01, 0.01] });
      const cai = BICO - est.y1;
      for (const g of quedas) { const f = g.t / QUEDA_S, e = 1 + 0.55 * f; uni(q, { uM: modelo([0, BICO - 0.3 - (cai - 0.3) * f * f, 0], [0.235 / Math.sqrt(e), 0.235 * e, 0.235 / Math.sqrt(e)]) }); desenha(bola); }
      if (est.pend > 0.02 && est.fio < 0.2) { const r = 0.225 * Math.cbrt(est.pend); uni(q, { uM: modelo([0, BICO - r * 0.75, 0], [r, r * (1 + 0.28 * est.pend), r]) }); desenha(bola); }
      if (est.fio > 0.03) { const r = 0.085 * est.fio; uni(q, { uOscila: 1, uM: modelo([0, est.y1 - 0.05, 0], [r, BICO + 0.05 - est.y1, r]) }); desenha(fio); uni(q, { uOscila: 0 }); }

      gl.disable(gl.CULL_FACE); q = usar('cenario'); uni(q, comum); uni(q, { uDir: mats.u, uCima: mats.c, uFrente: mats.f, uLente: mats.lente }); cheia(); gl.enable(gl.CULL_FACE);

      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      if (bolhas.length) {
        const larg = y => (raioInterno(y) - 0.12);
        bolhas.forEach((b, k) => { const r = b.r * larg(Math.max(0.1, b.y)), z = Math.sin(b.a) * r; bDados.set([Math.cos(b.a) * r + Math.sin(est.t * 9 + b.f) * 0.03, FUNDO + b.y, z, Math.min(0.13, b.s)], k * 4); });
        gl.bindBuffer(gl.ARRAY_BUFFER, vBolha.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, bDados, 0, bolhas.length * 4);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); q = usar('bolha'); uni(q, { uVP: mats.VP, uDir: mats.u, uCima: mats.c }); gl.bindVertexArray(vBolha.a); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, bolhas.length); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
      }
      q = usar('vidro'); uni(q, comum);
      gl.cullFace(gl.FRONT); uni(q, { uPeso: 0.7 }); desenha(frasco); desenha(bureta);
      gl.cullFace(gl.BACK); uni(q, { uPeso: 1 }); desenha(frasco); desenha(bureta);
      gl.disable(gl.CULL_FACE); q = usar('rotulo'); uni(q, comum); gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, tNome); desenha(nome); gl.bindTexture(gl.TEXTURE_2D, tMarcas); desenha(marcas); gl.bindTexture(gl.TEXTURE_2D, tEscala); desenha(escala);
      gl.bindVertexArray(null);
    }

    redimensionar(); camera();
    return {
      QUEDA_S, quadro, redimensionar, projetar, est, cam, gl,
      area(r) { cam.area = r; },
      volumes(frascoML, buretaML, ja) { est.vF = frascoML; est.vB = buretaML; if (ja) { est.y1 = FUNDO + alturaPara(frascoML); est.yB = yBureta(buretaML); } },
      cor(sigma, ja) { est.alvoSigma = sigma.slice(); if (ja) est.sigma = sigma.slice(); },
      corLocal(sigma, persiste) { est.sigmaG = sigma.slice(); est.persiste = persiste; },
      torneira(m) { est.modo = m; }, pendente(f) { est.pend = f; }, gas(g) { est.gas = g; }, agitador(x) { est.girador = x; },
      soltarGota() { quedas.push({ t: 0 }); },
      indicador(nomeInd, corCss, sigma, pingar) { nomeAtual = nomeInd; corAtual = corCss; pintarNome(); if (pingar) { est.sigmaG = sigma.slice(); est.persiste = 1.1; for (let k = 0; k < 3; k++) { pluma(1.2, 1); plumas[0].a = k * 2.1; plumas[0].idade = k * 0.12; } impacto(0.14); } },
      limparFrasco() { plumas.length = ondas.length = quedas.length = 0; bolhas.length = 0; est.espuma = 0; },
      vista(v, devagar) { cam.vista = v; cam.guinada = GUINADA; cam.mergulho = v === 'conjunto' ? 0.17 : MERGULHO; cam.zoom = 1; if (devagar) cam.lento = 4; },
      girar(dx, dy) { cam.guinada = Math.max(-0.75, Math.min(0.75, cam.guinada - dx * 0.0055)); cam.mergulho = Math.max(0.06, Math.min(0.95, cam.mergulho + dy * 0.0045)); },
      zoom(f) { cam.zoom = Math.max(0.55, Math.min(2.6, cam.zoom * f)); },
      pular() { const a = cam.a; a.g = cam.guinada; a.m = cam.mergulho; a.z = cam.zoom; a.v = cam.vista === 'conjunto' ? 1 : 0; },
      qualidade(q) { if (q) { escalaQ = q; redimensionar(); } return escalaQ; },
      pontos: { torneira: [0, TORNEIRA, 1.6], frasco: [-2.2, PRATO + 3.4, 0], bureta: [-0.85, 16.6, 0], indicador: [7.7, 4.2, -5.4] },
      nivelBureta: () => est.yB
    };
  }
  window.Cena = { criar: criarCena, alturaPara };
})();
