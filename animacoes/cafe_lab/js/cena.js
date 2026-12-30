/* Cena do Café Lab: uma bancada comprida com quatro lugares. A câmera desliza entre eles.
   Quando nada muda, os quadros se somam até a imagem ficar limpa; depois disso só o vapor é redesenhado. */
window.Cena = (function () {
  'use strict';
  const SH = window.Shaders, Q = window.Quimica, PASSO = 7, AREA = [2.9, 2.2, 0.75, PASSO], N = 256;
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t);
  const nor = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const SOL = nor([-0.62, 0.51, -0.60]), COR_SOL = [2.95, 2.42, 1.76];

  /* ---------- Perfis dos vidros (dm) ---------- */
  const canto = (y, r) => y < r ? r - Math.sqrt(Math.max(0, r * r - (r - y) * (r - y))) : 0;
  const deg = (a, b, x) => suave(limitar((x - a) / (b - a), 0, 1));
  const PERFIS = [
    { H: 1.32, fundo: 0.075, fora: y => 0.408 - 0.006 * y - canto(y, 0.07) + 0.014 * deg(1.20, 1.32, y), dentro: y => 0.381 - 0.006 * y - canto(y - 0.075, 0.08) + 0.014 * deg(1.20, 1.32, y) },
    { H: 1.42, fundo: 0.13, fora: y => 0.330 + 0.085 * y - canto(y, 0.04) + 0.006 * deg(1.08, 1.13, y), dentro: y => 0.300 + 0.085 * y - canto(y - 0.13, 0.07) + 0.012 * deg(1.08, 1.2, y) },
    { H: 1.18, fundo: 0.035, fora: y => mix(0.40 - 0.31 * y, 0.135, deg(0.60, 0.98, y)) - canto(y, 0.06) + 0.028 * deg(1.10, 1.18, y), dentro: y => mix(0.378 - 0.31 * y, 0.115, deg(0.60, 0.98, y)) - canto(y - 0.035, 0.06) + 0.028 * deg(1.10, 1.18, y) },
    { H: 1.62, fundo: 0.02, fora: y => 0.066 + 0.012 * deg(1.56, 1.62, y), dentro: y => 0.050 + 0.012 * deg(1.56, 1.62, y) }
  ];
  for (const p of PERFIS) {
    p.alcance = p.H; p.tab = new Float32Array(N * 4); const e = p.H / (N - 1), F = y => Math.max(0.001, p.fora(y)), D = y => Math.max(0.001, p.dentro(Math.max(y, p.fundo)));
    for (let i = 0; i < N; i++) {
      const y = i * e, a = Math.max(0, y - e), b = Math.min(p.H, y + e), k = 1.3;
      p.tab.set([F(y), limitar((F(b) - F(a)) / (b - a), -k, k), D(y), limitar((D(b) - D(a)) / (b - a), -k, k)], i * 4);
    }
    /* Volume acumulado (mL) por altura, para achar o nível de cada dose. */
    p.vol = new Float32Array(N); let s = 0; for (let i = 1; i < N; i++) { const y = i * e; if (y > p.fundo) { const r = D(y - e / 2); s += Math.PI * r * r * Math.min(e, y - p.fundo) * 1000; } p.vol[i] = s; }
  }
  function nivel(tipo, mL) {
    const p = PERFIS[tipo]; if (!(mL > 0)) return 0; let a = 0, b = N - 1; if (mL >= p.vol[b]) return p.H - 0.02;
    while (b - a > 1) { const m = (a + b) >> 1; if (p.vol[m] < mL) a = m; else b = m; }
    return (a + (mL - p.vol[a]) / Math.max(1e-6, p.vol[b] - p.vol[a])) * p.H / (N - 1);
  }
  const alturaBureta = resta => 0.05 + 1.45 * resta / Q.BURETA;
  /* Cone do filtro: altura para um volume em mL. */
  const R0 = 0.053, K = 0.60, alturaCone = mL => mL > 0 ? (Math.cbrt(R0 ** 3 + 3 * K * mL / 1000 / Math.PI) - R0) / K : 0;

  let gl, cv, prog = {}, tex = {}, fb = {}, L = 0, A = 0, escala = 1, pronto = false, vazio, malhas = {}, buf = {};
  /* red: fração da resolução em uso; redMov: a escolhida para quando a câmera anda; redSoma: a da imagem já pronta. */
  let red = 1, redMov = 1, redSoma = 1, mediaMov = 0, nMov = 0;
  let quadros = 0, sujo = true, assinatura = '', hora = 0, nLuz = 0, mov = true, lento = 0, medidas = 0;

  /* ---------- Estado que o aplicativo preenche ---------- */
  const novoP = () => ({ nivel: 0, cor: [0, 0, 0], acucar: 0, po: 43, moagem: 2, agua: 0, molhado: 0, marca: 0, filtro: 0, jato: 0, gotejo: 0, mexer: 0, calor: 0, calorJarra: 0, espuma: 0 });
  const novaCam = () => ({ x: 0, y: 1.2, yc: 2.2, tan: 0.24, tanc: 0.14, sx: 0, sy: 0 });
  const D = {
    lugar: 0, comparar: false, sombra: 0, p: [novoP(), novoP()],
    dil: { v1: 100, v2: 100, cor1: [0, 0, 0], cor2: [0, 0, 0], jato: 0 }, tit: { v: 25, cor: [0, 0, 0], resta: 25, fluxo: 0 }, quiz: { cor: Q.absorcaoCafe(13) }
  };
  const anim = { x: [0, 3.6], fora: [0, 0], chal: [0, 0, 0], colher: [0, 0], onda: [0, 0, 0, 0, 0], pingos: [], graos: [], rest: [0, 0, 0], amostra: [{ m: 2, k: 1 }, { m: 2, k: 1 }] };
  const cam = { de: null, para: null, t: 1, agora: novaCam() };
  /* Órbita que a pessoa controla: giro, inclinação, zoom e deslocamento. "alvo" é aonde ela vai; "orb" é onde está agora. */
  const INC = 0.26, DIST = 6.9, GIRO = 1.05, TETO = [1.46, 1.46, 0.95, 1.46], casa = () => ({ g: 0, i: INC, z: 1, px: 0, py: 0 });
  const orb = casa(), alvoOrb = casa(); let voo = null, girando = false, trocando = false;
  const cima = () => suave(limitar((orb.i - 0.6) / 0.7, 0, 1));
  let area = { x: 0, y: 0, w: 1, h: 1 };
  /* yc, wc e hc: o que enquadrar quando a câmera está em cima. */
  const VISTAS = [{ x: 0.08, y: 1.19, w: 2.0, h: 3.5, yc: 2.2, wc: 2.0, hc: 1.95 }, { x: PASSO, y: 0.62, w: 2.75, h: 2.35, yc: 0.95, wc: 2.6, hc: 1.5 }, { x: 2 * PASSO, y: 1.40, w: 1.9, h: 3.55, yc: 0.7, wc: 1.6, hc: 1.9 }, { x: 3 * PASSO + 0.1, y: 0.62, w: 1.9, h: 2.25, yc: 0.95, wc: 1.5, hc: 1.35 }];

  /* ---------- Utilidades de WebGL ---------- */
  function programa(nome, vs, fs) {
    const p = gl.createProgram(), a = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); return o; });
    gl.linkProgram(p); prog[nome] = { p, a, nome };
  }
  function fechar(o) {
    if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) throw new Error(o.nome + ': ' + o.a.map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(o.p));
    o.u = {}; const n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const f = gl.getActiveUniform(o.p, i); o.u[f.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(o.p, f.name); }
    o.a.forEach(s => gl.deleteShader(s));
  }
  function textura(w, h, o) {
    const t = gl.createTexture(), alvo = o.camadas ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D; gl.bindTexture(alvo, t);
    const nv = o.mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1;
    if (o.camadas) gl.texStorage3D(alvo, nv, o.fmt, w, h, o.camadas); else gl.texStorage2D(alvo, nv, o.fmt, w, h);
    gl.texParameteri(alvo, gl.TEXTURE_MIN_FILTER, o.mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(alvo, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const m = o.repete ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(alvo, gl.TEXTURE_WRAP_S, m); gl.texParameteri(alvo, gl.TEXTURE_WRAP_T, m); return t;
  }
  function alvo(t, camada, prof) {
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    if (camada === undefined || camada === null) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); else gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, camada);
    if (prof) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, prof); return f;
  }
  const usar = n => { gl.useProgram(prog[n].p); return prog[n].u; };
  const ligar = (loc, un, t, arr) => { if (!loc) return; gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(arr ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, t); gl.uniform1i(loc, un); };
  const cheia = () => { gl.bindVertexArray(vazio); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  /* ---------- Malhas: bico da chaleira, grão, torneira ---------- */
  function malha(pos, nor_, idx, inst) {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    [[0, pos], [1, nor_]].forEach(([l, d]) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0); });
    if (inst) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(inst), gl.STATIC_DRAW); [2, 3].forEach((l, i) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(l, 1); }); }
    const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); gl.bindVertexArray(null);
    return { v, n: idx.length, inst: inst ? inst.length / 8 : 0 };
  }
  function tubo(pts, passos, lados) {
    const P = [], No = [], I = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    const em = s => { const x = s * (pts.length - 1), i = Math.min(Math.floor(x), pts.length - 2), t = x - i, g = k => pts[limitar(k, 0, pts.length - 1)]; return [0, 1, 2, 3].map(c => cr(g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c], t)); };
    for (let i = 0; i <= passos; i++) {
      const s = i / passos, c = em(s), a = em(Math.max(0, s - 0.01)), b = em(Math.min(1, s + 0.01)), T = nor([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), U = nor(vet(T, [0, 0, 1])), V = vet(T, U);
      for (let j = 0; j <= lados; j++) { const f = j / lados * Math.PI * 2, n = [0, 1, 2].map(k => U[k] * Math.cos(f) + V[k] * Math.sin(f)); P.push(c[0] + n[0] * c[3], c[1] + n[1] * c[3], c[2] + n[2] * c[3]); No.push(...n); }
    }
    for (let i = 0; i < passos; i++) for (let j = 0; j < lados; j++) { const a = i * (lados + 1) + j, b = a + lados + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    return [P, No, I];
  }
  function esfera(nu, nv, f) {
    const P = [], No = [], I = [];
    for (let i = 0; i <= nv; i++) for (let j = 0; j <= nu; j++) { const a = i / nv * Math.PI, b = j / nu * Math.PI * 2, p = f([Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]); P.push(...p.p); No.push(...nor(p.n)); }
    for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = i * (nu + 1) + j, b = a + nu + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    return [P, No, I];
  }
  /* Grãos torrados soltos no linho: [x, z, tamanho, giro, virado]. Os da amostra ficam em volta do centro dela. */
  const GRAOS = {
    amostra: [[0, -0.04, 0.056, 0.4, 0], [-0.15, -0.18, 0.052, 2.1, 1], [0.16, 0.12, 0.054, 1.2, 1], [-0.28, 0.10, 0.055, 2.9, 0], [0.27, -0.12, 0.050, 0.1, 0], [-0.04, 0.27, 0.053, 1.9, 0]],
    desafios: [[-0.86, 0.52, 0.056, 0.7, 0], [-0.98, 0.70, 0.053, 2.4, 1], [-0.72, 0.74, 0.055, 1.5, 0], [-1.12, 0.46, 0.051, 0.2, 1], [0.98, 0.66, 0.054, 2.7, 0], [-0.88, 0.92, 0.052, 1.0, 1]].map(([x, ...o]) => [3 * PASSO + x, ...o])
  };
  /* Amostra moída por moagem: raio e altura do montinho, raio do pedaço, quantos em cima e quantos soltos. Os tamanhos seguem a mesma escala do pó no coador. */
  const MOIDO = [null, { R: 0.235, H: 0.080, r: 0.0175, em: 150, fora: 60 }, { R: 0.225, H: 0.092, r: 0.0092, em: 260, fora: 120 }, { R: 0.215, H: 0.104, r: 0.0050, em: 260, fora: 220 }];
  const sorteio = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const bordaMonte = a => 1 + 0.07 * Math.sin(3 * a + 1) + 0.05 * Math.sin(5 * a + 0.4), alturaMonte = (o, r, a) => { const q = r / (o.R * bordaMonte(a)); return q >= 1 ? 0 : o.H * Math.pow(1 - Math.pow(q, 1.5), 1.25) * (1 + 0.10 * Math.sin(a * 2 + q * 5)); };
  function monte(o) {
    const P = [], No = [], I = [], na = 40, nr = 14, h = (x, z) => alturaMonte(o, Math.hypot(x, z), Math.atan2(z, x));
    for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const a = j / na * Math.PI * 2, r = o.R * bordaMonte(a) * i / nr, x = Math.cos(a) * r, z = Math.sin(a) * r, e = 0.012; P.push(x, i === nr ? -0.002 : h(x, z), z); No.push(...nor([h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)])); }
    for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    return [P, No, I];
  }
  function pedacos(o, semente, em) {
    const s = sorteio(semente), inst = [];
    for (let i = 0; i < (em ? o.em : o.fora); i++) { const a = s() * Math.PI * 2, r = o.R * bordaMonte(a) * (em ? Math.sqrt(s()) * 1.02 : 0.97 + 0.85 * Math.pow(s(), 2.4)), t = o.r * (0.55 + 0.85 * s() * s() + 0.15), q = nor([s() - 0.5, s() - 0.5, s() - 0.5, s() - 0.5]); inst.push(Math.cos(a) * r, (em ? alturaMonte(o, r, a) + t * 0.25 : t * 0.55), Math.sin(a) * r, t, ...q); }
    return inst;
  }
  /* A amostra fica na frente, à esquerda da jarra; na comparação, cada jarra tem a sua. */
  function lugarAmostra(i) { const k = limitar(-anim.x[0] / 0.93, 0, 1); return i ? [anim.x[1] - 0.36, 1.0] : [mix(-0.94, -1.22, k), mix(0.90, 1.0, k)]; }
  /* Elipsoides que fazem sombra na mesa: x, y, z, raio. */
  function sombrasSoltas(l) {
    if (l === 3) return GRAOS.desafios.flatMap(([x, z, t]) => [x, t * 0.4, z, t * 0.9]); if (l !== 0) return [];
    return [0, 1].flatMap(i => { if (i && anim.x[1] > 3.4) return []; const a = anim.amostra[i], [x, z] = lugarAmostra(i), k = suave(a.k); if (k < 0.05) return []; return a.m === 0 ? GRAOS.amostra.flatMap(([gx, gz, t]) => [x + gx, t * 0.4 * k, z + gz, t * 0.9 * k]) : [x, 0, z, MOIDO[a.m].H * 1.55 * k]; });
  }

  function fazerMalhas() {
    malhas.bico = malha(...tubo([[0.012, -0.02, 0, 0.040], [0, 0.03, 0, 0.043], [-0.035, 0.17, 0, 0.047], [-0.15, 0.31, 0, 0.054], [-0.36, 0.36, 0, 0.064], [-0.68, 0.40, 0, 0.082], [-1.15, 0.62, 0, 0.115], [-1.9, 1.12, 0, 0.19], [-3.0, 1.9, 0, 0.32]], 72, 20));
    malhas.aro = malha(...tubo(Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [0.012 + Math.cos(a) * 0.041, -0.018 + Math.cos(a) * 0.010, Math.sin(a) * 0.041, 0.0085]; }), 48, 8));
    const graoF = s => { const y = s[1] < 0 ? s[1] * 0.75 : s[1] * 0.42, v = Math.exp(-(((s[0] + 0.10 * Math.sin(s[2] * 5)) / 0.13) ** 2)) * (s[1] > 0 ? 0.16 : 0) * (1 - s[2] * s[2] * 0.7); return { p: [s[0] * 0.74, y - v + 0.0, s[2]], n: [s[0] / 0.74 + (s[1] > 0 ? Math.sign(s[0]) * -v * 3.2 : 0), s[1] / (s[1] < 0 ? 0.75 : 0.42), s[2]] }; };
    for (const k in GRAOS) { const inst = []; for (const [x, z, t, g, vir] of GRAOS[k]) { const c = Math.cos(g / 2), s = Math.sin(g / 2); inst.push(x, t * (vir ? 0.40 : 0.72), z, t); if (vir) inst.push(c, 0, -s, 0); else inst.push(0, s, 0, c); } malhas['grao_' + k] = malha(...esfera(18, 12, graoF), inst); }
    const lasca = s => { const k = 1 + 0.26 * Math.sin(3.1 * s[0] + 2 * s[1] + 0.5) * Math.cos(3.7 * s[2] + s[1]); return { p: [s[0] * k, s[1] * k * 0.82, s[2] * k * 0.92], n: s }; };
    MOIDO.forEach((o, m) => { if (!o) return; malhas['monte' + m] = malha(...monte(o)); for (const em of [true, false]) malhas[(em ? 'cima' : 'solto') + m] = malha(...esfera(m === 1 ? 9 : 6, m === 1 ? 6 : 4, lasca), pedacos(o, 40 + m + (em ? 0 : 9), em)); });
    malhas.torneira = malha(...tubo([[-0.15, 0, 0, 0.001], [-0.15, 0, 0, 0.022], [-0.05, 0, 0, 0.022], [-0.05, 0, 0, 0.030], [0.05, 0, 0, 0.030], [0.05, 0, 0, 0.018], [0.11, 0, 0, 0.018], [0.11, 0, 0, 0.034], [0.135, 0, 0, 0.034], [0.135, 0, 0, 0.001]], 60, 16));
    malhas.ponta = malha(...tubo([[0, 0.10, 0, 0.060], [0, 0.04, 0, 0.040], [0, -0.05, 0, 0.022], [0, -0.20, 0, 0.012], [0, -0.23, 0, 0.011]], 24, 14));
    malhas.garra = malha(...tubo([[0.02, 0, 0.0, 0.030], [0.10, 0, 0, 0.022], [0.30, 0, 0, 0.022], [0.60, 0, 0, 0.026]], 20, 12));
    malhas.braco = malha(...tubo([[-0.055, 0, -0.026, 0.001], [-0.055, 0, -0.026, 0.030], [-0.02, 0, 0, 0.036], [0.05, 0, 0.024, 0.030], [0.10, 0, 0.05, 0.017], [0.25, 0, 0.13, 0.017], [0.42, 0, 0.215, 0.017]], 20, 12));
    buf.grade = 160;
    // fio (jato) e gotas: refeitos a cada quadro
    const vao = (tam, partes) => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, tam * 4, gl.DYNAMIC_DRAW); let o = 0; const t = partes.reduce((s, n) => s + n, 0) * 4; partes.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, t, o); o += n * 4; }); gl.bindVertexArray(null); return { v, b, d: new Float32Array(tam) }; };
    buf.fio = vao(7 * 2 * 26, [3, 4]); buf.gota = vao(8 * 420, [4, 4]);
  }

  /* ---------- Montagem ---------- */
  function iniciar(canvas, opc) {
    cv = canvas; gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!(opc && opc.foto) });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) { gl = null; return false; }
    gl.getExtension('KHR_parallel_shader_compile'); vazio = gl.createVertexArray(); tex = {}; fb = {}; malhas = {}; buf = {}; pronto = false; L = A = 0;
    const T = SH.TELA_VS; prog = {};
    [['cena', T, SH.CENA_FS], ['sombra', T, SH.SOMBRA_FS], ['raios', SH.RAIOS_VS, SH.RAIOS_FS], ['borra', T, SH.BORRA_FS], ['malha', SH.MALHA_VS, SH.MALHA_FS], ['fio', SH.FIO_VS, SH.FIO_FS], ['gota', SH.GOTA_VS, SH.GOTA_FS], ['vapor', SH.VAPOR_VS, SH.VAPOR_FS],
      ['claro', T, SH.CLARO_FS], ['final', T, SH.FINAL_FS], ['tRuido', T, SH.T_RUIDO_FS], ['tLinho', T, SH.T_LINHO_FS], ['tDobra', T, SH.T_DOBRA_FS], ['tPo', T, SH.T_PO_FS]].forEach(a => programa(...a));
    return true;
  }
  /* Os shaders compilam em segundo plano; só depois a cena é montada. */
  function compilou() { const ex = gl.getExtension('KHR_parallel_shader_compile'); return !ex || Object.values(prog).every(o => gl.getProgramParameter(o.p, ex.COMPLETION_STATUS_KHR)); }
  function montar() {
    Object.values(prog).forEach(fechar);
    const F = gl.RGBA16F, B = gl.RGBA8, an = gl.getExtension('EXT_texture_filter_anisotropic');
    const assar = (nome, n, p, o) => { const t = tex[p] = textura(n, n, { fmt: B, mips: true, repete: true, ...o }), c = (o && o.camadas) || 1; for (let i = 0; i < c; i++) { const f = alvo(t, o && o.camadas ? i : null); gl.viewport(0, 0, n, n); const u = usar(nome); if (u.uTipo) gl.uniform1f(u.uTipo, i); cheia(); gl.deleteFramebuffer(f); } const a = o && o.camadas ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D; gl.bindTexture(a, t); gl.generateMipmap(a); if (an) gl.texParameterf(a, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); };
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    assar('tRuido', 256, 'ruido'); assar('tLinho', 1024, 'linho'); assar('tDobra', 512, 'dobra'); assar('tPo', 512, 'po', { camadas: 5 });
    tex.perf = textura(N, 8, { fmt: F }); PERFIS.forEach((p, i) => gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, i, N, 1, gl.RGBA, gl.FLOAT, p.tab));
    tex.marcas = textura(256, 1024, { fmt: B, mips: true, camadas: 4 }); graduar(an);
    tex.luz = textura(1024, 768, { fmt: F, camadas: 4 }); fb.luz = [0, 1, 2, 3].map(i => alvo(tex.luz, i)); tex.l1 = textura(1024, 768, { fmt: F }); tex.l2 = textura(1024, 768, { fmt: F }); fb.l1 = alvo(tex.l1); fb.l2 = alvo(tex.l2);
    fb.luz.forEach(f => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); });
    fazerMalhas(); pronto = true; L = 0; medir();
  }
  /* Graduação impressa: desenhada uma vez num canvas e enrolada no vidro. */
  function graduar(an) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const g = c.getContext('2d', { willReadFrequently: true });
    PERFIS.forEach((p, tp) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, 256, 1024); g.fillStyle = g.strokeStyle = '#fff'; g.textBaseline = 'middle'; const Y = y => 1024 - y / p.H * 1024;
      const risco = (y, x, w, e) => g.fillRect(x, Y(y) - e / 2, w, e), num = (t, x, y, k, tam) => { g.save(); g.translate(x, Y(y)); g.scale(k, 1); g.font = '600 ' + tam + 'px Manrope, sans-serif'; g.fillText(t, 0, 2); g.restore(); };
      if (tp === 0) for (let v = 50; v <= 500; v += 50) { const y = nivel(0, v), m = v % 100 === 0; risco(y, 24, m ? 62 : 34, 5); if (m) num(v === 500 ? '500 mL' : v, 98, y, 0.94, 42); }
      if (tp === 1) for (let v = 100; v <= 500; v += 100) { const y = nivel(1, v); risco(y, 24, 50, 5); if (v === 500 || v === 300 || v === 100) num(v === 500 ? '500 mL' : v, 88, y, 0.82, 40); }
      if (tp === 2) for (let v = 25; v <= 100; v += 25) { const y = nivel(2, v), m = v % 50 === 0; risco(y, 60, m ? 50 : 28, 5); if (m) num(v === 100 ? '100 mL' : v, 122, y, 0.8, 38); }
      if (tp === 3) for (let v = 0; v <= Q.BURETA; v++) { const y = alturaBureta(Q.BURETA - v), m = v % 5 === 0; risco(y, 26, m ? 96 : 58, m ? 5 : 3); if (m) num(v, 134, y, 1.75, 40); }
      const d = g.getImageData(0, 0, 256, 1024).data, f = new Uint8Array(d.length); for (let i = 0; i < 1024; i++) f.set(d.subarray((1023 - i) * 1024, (1024 - i) * 1024), i * 1024);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex.marcas); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, tp, 256, 1024, 1, gl.RGBA, gl.UNSIGNED_BYTE, f);
    });
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }
  function medir() {
    if (!pronto) return; const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * escala, w = Math.max(2, Math.round(cv.clientWidth * dpr)), h = Math.max(2, Math.round(cv.clientHeight * dpr)); if (w === L && h === A) return;
    L = cv.width = w; A = cv.height = h; ['cena', 'soma', 'b1', 'b2'].forEach(k => { if (tex[k]) { gl.deleteTexture(tex[k]); gl.deleteFramebuffer(fb[k]); } }); if (fb.prof) gl.deleteRenderbuffer(fb.prof);
    fb.prof = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, fb.prof); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    tex.cena = textura(w, h, { fmt: gl.RGBA16F }); fb.cena = alvo(tex.cena, null, fb.prof); tex.soma = textura(w, h, { fmt: gl.RGBA16F }); fb.soma = alvo(tex.soma);
    const bw = Math.max(1, w >> 2), bh = Math.max(1, h >> 2); tex.b1 = textura(bw, bh, { fmt: gl.RGBA16F }); fb.b1 = alvo(tex.b1); tex.b2 = textura(bw, bh, { fmt: gl.RGBA16F }); fb.b2 = alvo(tex.b2); quadros = 0; sujo = true; assinatura = '';
  }

  /* ---------- Câmera: enquadra cada lugar na parte livre da tela ---------- */
  function vista() {
    const v = { ...VISTAS[D.lugar] }; if (D.lugar === 0 && D.comparar) { v.w = 3.6; v.wc = 3.5; }
    const cw = cv.clientWidth || 1, ch = cv.clientHeight || 1, tan = (w, h) => Math.max(h / 2 / DIST * ch / area.h, w / 2 / DIST * ch / area.w);
    return { x: v.x, y: v.y, yc: v.yc, tan: tan(v.w, v.h), tanc: tan(v.wc, v.hc), sx: (area.x + area.w / 2) / cw * 2 - 1, sy: 1 - (area.y + area.h / 2) / ch * 2 };
  }
  function enquadrar(jaz) { const v = vista(); if (cam.ultimo !== undefined && cam.ultimo !== D.lugar) olhar(false); if (jaz || !mov) { cam.agora = v; cam.t = 1; } else { cam.de = { ...cam.agora }; cam.para = v; cam.t = 0; cam.antes = cam.ultimo === undefined ? D.lugar : cam.ultimo; cam.dur = Math.abs(v.x - cam.agora.x) > 1 ? 1.5 : 0.8; } cam.ultimo = D.lugar; sujo = true; }
  function matriz() {
    const c = cam.agora, k = cima(), tan = mix(c.tan, c.tanc, k) * orb.z, asp = L / A, cg = Math.cos(orb.g), sg = Math.sin(orb.g), ci = Math.cos(orb.i), si = Math.sin(orb.i), f = [-sg * ci, -si, -cg * ci], r = [cg, 0, -sg];
    return { o: [c.x - f[0] * DIST, mix(c.y, c.yc, k) - f[1] * DIST, -f[2] * DIST], f, r, u: vet(r, f), tan, asp, sx: c.sx - orb.px / (tan * asp), sy: c.sy - orb.py / tan };
  }
  /* ---------- Gestos: girar, aproximar, deslocar e a vista de cima ---------- */
  const baseTan = () => mix(cam.agora.tan, cam.agora.tanc, cima()), prender = () => { const t = baseTan(), f = limitar(2.2 * (1 - alvoOrb.z), 0, 1); alvoOrb.px = limitar(alvoOrb.px, -t * L / A * f, t * L / A * f); alvoOrb.py = limitar(alvoOrb.py, -t * f, t * f); };
  function girar(dx, dy) { voo = null; alvoOrb.g = limitar(alvoOrb.g - dx * 0.006, -GIRO, GIRO); alvoOrb.i = limitar(alvoOrb.i + dy * 0.006, 0.17, TETO[D.lugar]); }
  /* Aproxima mantendo parado o ponto da cena que está sob o cursor. */
  function aproximar(fator, x, y) {
    voo = null; const c = cam.agora, t = baseTan(), asp = L / A, z0 = alvoOrb.z, z1 = limitar(z0 * fator, 0.3, 1.3), nx = (x === undefined ? c.sx : x / cv.clientWidth * 2 - 1) - c.sx, ny = (y === undefined ? c.sy : 1 - y / cv.clientHeight * 2) - c.sy;
    alvoOrb.z = z1; alvoOrb.px += nx * t * asp * (z0 - z1); alvoOrb.py += ny * t * (z0 - z1); prender();
  }
  function deslocar(dx, dy) { const t = baseTan() * alvoOrb.z; alvoOrb.px -= dx * 2 / cv.clientWidth * t * L / A; alvoOrb.py += dy * 2 / cv.clientHeight * t; prender(); }
  function olhar(deCima) { Object.assign(alvoOrb, casa()); if (deCima) alvoOrb.i = TETO[D.lugar]; voo = { de: { ...orb }, t: 0 }; }
  function andarCamera(dt) {
    girando = false; if (voo) { voo.t = mov ? Math.min(1, voo.t + dt / 1.25) : 1; const t = voo.t, s = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; for (const k in orb) { const v = mix(voo.de[k], alvoOrb[k], s); if (v !== orb[k]) { orb[k] = v; girando = true; } } if (t >= 1) voo = null; return; }
    for (const k in orb) { const d = alvoOrb[k] - orb[k]; if (!d) continue; girando = true; orb[k] = !mov || Math.abs(d) < 4e-4 ? alvoOrb[k] : orb[k] + d * (1 - Math.exp(-dt / 0.075)); }
  }
  function vp(m, jx, jy) {
    const { o, f, r, u, tan, asp } = m, sx = m.sx - jx * 2 / (L * red), sy = m.sy - jy * 2 / (A * red), n = 0.5, z = 40, a = 1 / (tan * asp), b = 1 / tan, d = v => -(v[0] * o[0] + v[1] * o[1] + v[2] * o[2]), k = (z + n) / (z - n), q = -2 * z * n / (z - n);
    const lin = i => { const R = [...r, d(r)], U = [...u, d(u)], F = [...f, d(f)]; return [R[i] * a + F[i] * sx, U[i] * b + F[i] * sy, F[i] * k + (i === 3 ? q : 0), F[i]]; };
    return new Float32Array([...lin(0), ...lin(1), ...lin(2), ...lin(3)]);
  }
  function projetar(x, y, z) { const m = matriz(), d = [x - m.o[0], y - m.o[1], z - m.o[2]], p = v => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], f = p(m.f); return { x: ((p(m.r) / f / (m.tan * (cv.clientWidth / cv.clientHeight)) + m.sx) + 1) / 2 * cv.clientWidth, y: (1 - (p(m.u) / f / m.tan + m.sy)) / 2 * cv.clientHeight }; }

  /* ---------- Do estado para os números que os shaders leem ---------- */
  const U = { vp: new Float32Array(16), vd: new Float32Array(16), vc: new Float32Array(16), ve: new Float32Array(16), hs: new Float32Array(12), cp: new Float32Array(8), cn: new Float32Array(8), ca: new Float32Array(8), nv: 0, nh: 0, nc: 0, colher: 0, ka: [0, 0, 0], kb: [0, 0, 0] };
  const TOPO_C = 1.55;
  function vidro(x, y, z, tp, nv, cor, acucar, caneluras, onda, giro) {
    const i = U.nv++ * 4, p = PERFIS[tp]; U.vp.set([x, y, z, tp], i); U.vd.set([p.H, p.fundo, p.alcance, nv], i); U.vc.set([cor[0], cor[1], cor[2], onda], i); U.ve.set([acucar, caneluras, giro, hora], i);
  }
  /* Sem pó, o coador sai de cena: para o alto na vista de frente, para o lado na de cima. */
  function saida(i) { const k = suave(anim.fora[i]), c = cima(), l = (i ? 3.4 : -3.4) * k * c; return anim.fora[i] >= 1 ? null : [l * Math.cos(orb.g), k * 2.6 * (1 - c), -l * Math.sin(orb.g)]; }
  function traduzir() {
    U.nv = U.nh = U.nc = U.colher = 0; const x = cam.agora.x, perto = l => l === D.lugar || (cam.t < 1 && l === cam.antes && Math.abs(x - l * PASSO) < PASSO * 0.98); anim.sai = [saida(0), saida(1)];
    if (perto(0)) D.p.forEach((p, i) => {
      const px = anim.x[i]; if (i && px > 3.4) return;
      vidro(px, 0, 0, 0, nivel(0, p.nivel), p.cor, nivel(0, p.acucar), 0, anim.onda[i], anim.colher[i] * (p.nivel > 0 ? 1 : 0)); U.hs.set([px - 0.62, -0.34, 2.02, 0.024], U.nh++ * 4);
      const hp = alturaCone(p.po), ha = p.agua > 0.4 ? alturaCone(p.po * 0.62 + p.agua) : 0; anim.marcaH = anim.marcaH || [0, 0]; const tw = Math.max(ha, 0); anim.marcaH[i] = p.molhado > 0.02 ? Math.max(anim.marcaH[i], tw, hp) : 0;
      const sai = anim.sai[i]; if (sai) { const j = U.nc++ * 4; U.cp.set([px + sai[0], TOPO_C + sai[1], sai[2], p.filtro], j); U.cn.set([hp, Math.max(ha, hp * (ha > 0 ? 1 : 0)) + (ha > hp ? 0 : 0), p.molhado, p.moagem], j); U.ca.set([p.espuma, hora + i / 2.3, anim.marcaH[i], 0.05 + 0.10 * p.jato], j); }
      if (anim.colher[i] > 0.01 && !U.colher) { const k = anim.colher[i], a = hora * 4.6, r = 0.10, s = suave(k), bx = px - 0.06 + Math.cos(a) * r, bz = 0.02 + Math.sin(a) * r, sobe = (1 - s) * 2.6; U.colher = 1; U.ka = [bx + sobe * 0.55, 0.16 + sobe, bz]; U.kb = [px + 0.90 + Math.cos(a) * 0.05 + sobe * 0.55, 2.02 + sobe, 0.34 + Math.sin(a) * 0.05]; }
    });
    if (perto(1)) { const d = D.dil, c = PASSO; vidro(c - 0.74, 0, -0.05, 1, nivel(1, d.v1), d.cor1, 0, 16, 0, 0); vidro(c + 0.52, 0, -0.05, 1, nivel(1, d.v2), d.cor2, 0, 16, anim.onda[2], 0); }
    if (perto(2)) { const t = D.tit, c = 2 * PASSO; vidro(c, 0, 0, 2, nivel(2, t.v), t.cor, 0, 0, anim.onda[3], 0.35 * (mov ? 1 : 0) * (t.fluxo > 0 ? 1 : 0)); vidro(c, 1.50, 0, 3, alturaBureta(t.resta), [1.9, 0.5, 0.35], 0, 0, 0, 0); U.hs.set([c - 0.62, -0.42, 2.96, 0.028], U.nh++ * 4); }
    if (perto(3) && U.nv < 4) vidro(3 * PASSO, 0, 0, 1, nivel(1, 300), D.quiz.cor, 0, 16, 0, 0);
  }
  function mandar(u) {
    const f = (n, v) => { if (u[n]) gl.uniform4fv(u[n], v); }; f('uVP', U.vp); f('uVD', U.vd); f('uVC', U.vc); f('uVE', U.ve); f('uHs', U.hs); f('uCP', U.cp); f('uCN', U.cn); f('uCA', U.ca);
    if (u.uNV) gl.uniform1i(u.uNV, U.nv); if (u.uNH) gl.uniform1i(u.uNH, U.nh); if (u.uNC) gl.uniform1i(u.uNC, U.nc); if (u.uArea) gl.uniform4f(u.uArea, ...AREA);
    if (u.uTemColher) { gl.uniform1i(u.uTemColher, U.colher); gl.uniform3fv(u.uKA, U.ka); gl.uniform3fv(u.uKB, U.kb); }
    ligar(u.uPerf, 0, tex.perf); ligar(u.uLinho, 1, tex.linho); ligar(u.uDobra, 2, tex.dobra); ligar(u.uRuido, 3, tex.ruido); ligar(u.uLuz, 4, tex.luz, true); ligar(u.uPo, 5, tex.po, true); ligar(u.uMarcas, 6, tex.marcas, true);
    if (u.uSol) gl.uniform3fv(u.uSol, COR_SOL); if (u.uViva) gl.uniform3f(u.uViva, D.lugar, cam.t < 1 ? cam.antes : D.lugar, cam.agora.x); if (u.uS) gl.uniform3fv(u.uS, SOL);
  }
  const uv = (u, e) => gl.uniform3f(u.uUV, e, e < 1 ? e - 0.6 / L : 1, e < 1 ? e - 0.6 / A : 1);
  const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

  /* Mancha de luz do lugar atual: primeiro as sombras, depois os raios que passaram pelo vidro. */
  function luz(parado, leve) {
    const l = D.lugar, k = nLuz++, a = parado ? 1 / Math.min(nLuz, 40) : (noLugar < 3 ? 1 : noLugar < 6 ? 0.5 : 0.11), j = k % 64 + 1, ang = hal(j, 2) * 6.283, rr = Math.sqrt(hal(j, 3)) * 0.020;
    const s = parado ? nor([SOL[0] + Math.cos(ang) * rr, SOL[1], SOL[2] + Math.sin(ang) * rr]) : SOL, grade = leve ? 100 : buf.grade, ponto = parado ? 6 : leve ? 18 : 13; gl.viewport(0, 0, 1024, 768); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.l1); let u = usar('sombra'); mandar(u); gl.uniform3fv(u.uS, s); gl.uniform1f(u.uBanca, l); const bs = sombrasSoltas(l); gl.uniform1i(u.uNB, bs.length / 4); if (bs.length) gl.uniform4fv(u.uBs, bs); cheia();
    u = usar('raios'); mandar(u); gl.uniform3fv(u.uS, s); gl.uniform1f(u.uBanca, l); gl.uniform1f(u.uGrade, grade); gl.uniform2f(u.uTremor, hal(j, 5), hal(j, 7)); gl.uniform1f(u.uPonto, ponto);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.colorMask(true, true, true, false); gl.bindVertexArray(vazio); const hz = Math.hypot(s[0], s[2]);
    for (let i = 0; i < U.nv; i++) { const tp = U.vp[i * 4 + 3], p = PERFIS[tp]; if (tp === 3 || Math.floor(U.vp[i * 4] / PASSO + 0.5) !== l) continue; const R = tp === 1 ? 0.46 : 0.48; gl.uniform1i(u.uK, i); const v0 = -R * s[1] - 0.02, v1 = p.H * hz + R * s[1] + 0.02; gl.uniform4f(u.uCaixa, R, v0, v1, 0);
      /* Cada ponto leva a energia da sua célula; o borrão (1-r²)² soma π·R²/3 pixels. */
      gl.uniform1f(u.uCelula, 2 * R * (v1 - v0) / (grade * grade) / s[1] / (2 * AREA[0] / 1024 * 2 * AREA[1] / 768) / (Math.PI * ponto * ponto / 12)); gl.drawArrays(gl.POINTS, 0, grade * grade); }
    gl.colorMask(true, true, true, true); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.l2); u = usar('borra'); uv(u, 1); const b = parado ? 0.8 : 1.5; ligar(u.uT, 0, tex.l1); gl.uniform2f(u.uPasso, b / 1024, 0); cheia();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.luz[l]); ligar(u.uT, 0, tex.l2); gl.uniform2f(u.uPasso, 0, b / 768); if (a < 1) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, a); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } cheia(); gl.disable(gl.BLEND);
  }

  /* Posição, escala, tombo (em volta de z) e rumo (em volta de y). */
  const M4 = (x, y, z, s = 1, g = 0, w = 0) => { const c = Math.cos(g) * s, n = Math.sin(g) * s, C = Math.cos(w), S = Math.sin(w); return new Float32Array([c * C, n, -c * S, 0, -n * C, c, n * S, 0, S * s, 0, C * s, 0, x, y, z, 1]); };
  function pontas() { // onde está cada bico de chaleira: 0 e 1 no preparo, 2 na diluição
    /* A chaleira vem sempre da esquerda de quem olha; comparando de cima, vem do fundo, para não tapar o outro coador. */
    const r = [], top = cima(); for (let i = 0; i < 3; i++) { const k = suave(anim.chal[i]); if (k < 0.004) { r.push(null); continue; } const base = i < 2 ? [anim.x[i], TOPO_C + 1.22 - suave(anim.fora[i]) * 0.85, 0.02] : [PASSO + 0.52, 1.74, 0]; const g = hora * 2.3 + i, w = orb.g - (i < 2 && D.comparar ? 1.35 * top : 0), c = Math.cos(w), s = Math.sin(w), l = -(1 - k) * 1.1 - (i < 2 ? 0 : 0.05 * k), v = i < 2 ? 0.13 * k : 0; r.push([base[0] + l * c + Math.cos(g) * v, base[1] + (1 - k) * 1.9, base[2] - l * s + Math.sin(g) * v, k, w]); } return r;
  }
  function desenharMalhas(m, jx, jy) {
    const u = usar('malha'); mandar(u); gl.uniformMatrix4fv(u.uVPm, false, vp(m, jx, jy)); gl.uniform3fv(u.uOlho, m.o); gl.uniform1f(u.uPx, 2 * m.tan / A); gl.uniform1f(u.uCresce, 1); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.colorMask(true, true, true, false); const parada = M4(0, 0, 0);
    const des = (q, mat, cor, M) => { gl.uniform1i(u.uMat, mat); gl.uniform3fv(u.uCor, cor); if (M) gl.uniformMatrix4fv(u.uM, false, M); gl.uniform1i(u.uInst, q.inst ? 1 : 0); gl.bindVertexArray(q.v); if (q.inst) gl.drawElementsInstanced(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0, q.inst); else gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0); };
    if (cam.agora.x > 2 * PASSO) des(malhas.grao_desafios, 0, [1, 1, 1], parada);
    if (Math.abs(cam.agora.x) < PASSO) D.p.forEach((_, i) => {
      if (i && anim.x[1] > 3.4) return; const f = anim.sai[i], a = anim.amostra[i], [x, z] = lugarAmostra(i); if (f) des(malhas.braco, 2, [0.085, 0.092, 0.09], M4(anim.x[i] - 0.62 + f[0], TOPO_C + 0.258 + f[1], -0.34 + f[2]));
      gl.uniform1f(u.uCresce, a.k); if (a.m === 0) des(malhas.grao_amostra, 0, [1, 1, 1], M4(x, 0, z)); else if (a.k > 0) { gl.uniform1f(u.uMoagem, a.m); des(malhas['monte' + a.m], 4, [1, 1, 1], M4(x, 0, z, Math.max(0.02, suave(a.k)))); des(malhas['cima' + a.m], 5, [1, 1, 1], M4(x, 0, z));
        /* Sombra dos pedaços soltos: a própria malha achatada na mesa, na direção do sol. */
        const sx = -SOL[0] / SOL[1], sz = -SOL[2] / SOL[1]; gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); des(malhas['solto' + a.m], 6, [1, 1, 1], new Float32Array([1, 0, 0, 0, sx, 0, sz, 0, 0, 0, 1, 0, x, 0.0015, z, 1])); gl.disable(gl.BLEND); des(malhas['solto' + a.m], 5, [1, 1, 1], M4(x, 0, z)); } gl.uniform1f(u.uCresce, 1);
    });
    if (Math.abs(cam.agora.x - 2 * PASSO) < PASSO) { const c = 2 * PASSO, a = anim.rest[0]; des(malhas.ponta, 2, [0.62, 0.70, 0.68], M4(c, 1.47, 0)); des(malhas.garra, 2, [0.10, 0.11, 0.11], M4(c - 0.60, 2.72, -0.05)); const g = M4(c, 1.42, 0.0, 1, 0); des(malhas.torneira, 1, [0.42, 0.024, 0.02], anim.torn > 0 ? M4(c, 1.42, 0, 1, mix(0, Math.PI / 2, a)) : g); }
    gl.disable(gl.DEPTH_TEST); gl.colorMask(true, true, true, true);
  }

  /* O bico se move o tempo todo: vai direto na tela, sem somar quadros, com a borda esfumada. */
  function chaleiras(m) {
    const ps = pontas().filter(Boolean); if (!ps.length) return; const u = usar('malha'); mandar(u); gl.uniformMatrix4fv(u.uVPm, false, m.vp); gl.uniform3fv(u.uOlho, m.o); gl.uniform1f(u.uPx, 2 * m.tan / A); gl.uniform1i(u.uInst, 0); gl.uniform1i(u.uMat, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT);
    for (const p of ps) { const M = M4(p[0], p[1], p[2], 1, (1 - p[3]) * 0.5, p[4]); gl.uniformMatrix4fv(u.uM, false, M); const partes = [[malhas.bico, [0.40, 0.017, 0.014]], [malhas.aro, [0.016, 0.014, 0.016]]]; if (cima() > 0.25) partes.reverse(); for (const [q, c] of partes) { gl.uniform3fv(u.uCor, c); gl.bindVertexArray(q.v); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0); } }
    gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
  }

  /* ---------- Fios de água e gotas ---------- */
  function fio(m, de, para, r0, r1, cor, alfa) {
    const u = usar('fio'), d = buf.fio.d, n = 25; let k = 0; gl.uniformMatrix4fv(u.uVPm, false, m.vp); gl.uniform3fv(u.uOlho, m.o); gl.uniform3fv(u.uCor, cor); gl.uniform1f(u.uHora, mov ? hora : 0); ligar(u.uFrente, 7, tex.cena); gl.uniform1f(u.uEsc, redSoma);
    for (let i = 0; i <= n; i++) { const t = i / n, q = Math.sqrt(t), x = mix(de[0], para[0], q), y = mix(de[1], para[1], t), z = mix(de[2], para[2], q), r = mix(r0, r1, q) * (1 + 0.10 * Math.sin(t * 34 - hora * 46) * t); for (const s of [-1, 1]) { d.set([x, y, z, s, r, 0, alfa], k); k += 7; } }
    gl.bindVertexArray(buf.fio.v); gl.bindBuffer(gl.ARRAY_BUFFER, buf.fio.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, k); gl.drawArrays(gl.TRIANGLE_STRIP, 0, k / 7);
  }
  function superficie(l, i) { if (l === 0) { const p = D.p[i]; return Math.max(nivel(0, p.nivel), nivel(0, p.acucar), PERFIS[0].fundo); } if (l === 1) return Math.max(nivel(1, D.dil.v2), PERFIS[1].fundo); return Math.max(nivel(2, D.tit.v), PERFIS[2].fundo); }
  /* Cor da bebida vista contra a luz, para gotas e fios. */
  const contraLuz = s => s.map((a, i) => [1, 0.92, 0.78][i] * Math.exp(-a * 0.10));
  function fios(m) {
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const bicos = pontas(), agua = [0.62, 0.70, 0.68], cai = (b, l, y, r) => fio(m, [b[0] + 0.012 * Math.cos(b[4]), b[1] - 0.03, b[2] - 0.012 * Math.sin(b[4])], [b[0] + l * Math.cos(b[4]), y, b[2] - l * Math.sin(b[4])], r[0], r[1], agua, 0.95);
    D.p.forEach((p, i) => { const b = bicos[i]; if (D.lugar === 0 && b && b[3] > 0.8 && p.jato > 0.02) { const topo = TOPO_C + Math.max(alturaCone(p.po), p.agua > 0.4 ? alturaCone(p.po * 0.62 + p.agua) : 0, p.po > 0 ? 0 : -9); const fundo = p.po > 0 ? topo : superficie(0, i); cai(b, 0.06, fundo, [0.026 * (0.6 + 0.4 * p.jato), 0.015]); }
      if (D.lugar === 0 && p.gotejo > 0.9 && p.po > 0) fio(m, [anim.x[i], TOPO_C - 0.01, 0], [anim.x[i], superficie(0, i), 0], 0.015, 0.0075, contraLuz(p.cor).map(v => v * 0.9), limitar((p.gotejo - 0.9) * 2.2, 0, 0.95)); });
    if (D.lugar === 1 && bicos[2] && bicos[2][3] > 0.8 && D.dil.jato > 0.02) { cai(bicos[2], 0.05, superficie(1), [0.026, 0.014]); }
    if (D.lugar === 2 && D.tit.fluxo > 1.5) fio(m, [2 * PASSO, 1.24, 0], [2 * PASSO, superficie(2), 0], 0.010, 0.006, agua, 0.9); gl.disable(gl.BLEND);
  }
  function porCima(m) {
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const d = buf.gota.d; let k = 0; const gota = (x, y, z, r, c, a) => { if (k + 8 <= d.length) { d.set([x, y, z, r, c[0], c[1], c[2], a], k); k += 8; } };
    for (const g of anim.pingos) gota(g.x, g.y, g.z, g.r, g.c, 0.95); for (const g of anim.graos) gota(g.x, g.y, g.z, g.r, g.c, 1);
    if (k) { const u = usar('gota'); gl.uniformMatrix4fv(u.uVPm, false, m.vp); gl.uniform1f(u.uAlt, A / m.tan); gl.uniform3fv(u.uOlho, m.o); ligar(u.uFrente, 7, tex.cena); gl.uniform1f(u.uEsc, redSoma); gl.bindVertexArray(buf.gota.v); gl.bindBuffer(gl.ARRAY_BUFFER, buf.gota.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, k); gl.drawArrays(gl.POINTS, 0, k / 8); }
    const vap = vapores(); if (vap.length) { const u = usar('vapor'); ligar(u.uRuido, 3, tex.ruido); gl.uniformMatrix4fv(u.uVPm, false, m.vp); gl.uniform3fv(u.uDi, m.r); gl.uniform1f(u.uHora, hora); gl.bindVertexArray(vazio);
      /* De cima, a fumaça vem na direção de quem olha: o véu deita, fica centrado na boca e mais ralo. */
      const top = cima(), sobe = nor([0, 1, 0].map((v, i) => mix(v, m.u[i], top))); gl.uniform3fv(u.uSobe, sobe); for (const v of vap) { const b = -0.42 * v[5] * top; gl.uniform4f(u.uBase, v[0] + sobe[0] * b, v[1] + sobe[1] * b, 0.05 + sobe[2] * b, v[3]); gl.uniform2f(u.uTam, v[4], v[5]); gl.uniform1f(u.uForca, v[2] * mix(1, 0.5, top)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
    gl.disable(gl.BLEND);
  }
  function vapores() {
    const r = []; if (D.lugar === 0) D.p.forEach((p, i) => { if (i && !D.comparar) return; if (p.calor > 0.02) r.push([anim.x[i], TOPO_C + 0.62, p.calor, 0.13 + i * 0.37, 1.35, 1.5]); if (p.calorJarra > 0.02 && (cima() < 0.98 || !anim.sai[i])) r.push([anim.x[i] + 0.1, 1.16, p.calorJarra * 0.55 * (anim.sai[i] ? 1 - cima() : 1), 0.61 + i * 0.21, 1.1, 0.9]); }); if (D.lugar === 3) r.push([3 * PASSO, 1.0, 0.85, 0.27, 1.2, 1.5]); return r;
  }

  /* ---------- Movimento ---------- */
  function mover(dt) {
    if (mov) hora += dt; andarCamera(dt); trocando = false;
    /* Trocou a moagem: a amostra encolhe e volta no tamanho novo. */
    anim.amostra.forEach((a, i) => { const m = D.p[i].moagem; if (!mov) { if (a.m !== m || a.k < 1) { a.m = m; a.k = 1; sujo = true; } return; } if (a.m !== m) { a.k -= dt / 0.16; if (a.k <= 0) { a.k = 0; a.m = m; } } else if (a.k < 1) a.k = Math.min(1, a.k + dt / 0.55); else return; trocando = true; sujo = true; });
    if (cam.t < 1) { cam.t = Math.min(1, cam.t + dt / cam.dur); const t = cam.t, s = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; for (const k in cam.para) cam.agora[k] = mix(cam.de[k], cam.para[k], s); sujo = true; }
    const ir = (o, k, v, t) => { const d = v - o[k]; if (Math.abs(d) < 1e-3) { o[k] = v; return; } o[k] = mov ? o[k] + d * (1 - Math.exp(-dt / t)) : v; };
    ir(anim.x, 0, D.comparar ? -0.93 : 0, 0.28); ir(anim.x, 1, D.comparar ? 0.93 : 3.6, 0.28);
    const linear = (o, k, v, vel) => { o[k] = mov ? o[k] + limitar(v - o[k], -vel * dt, vel * dt) : v; };
    [0, 1].forEach(i => { linear(anim.chal, i, D.p[i].jato > 0 ? 1 : 0, 2.4); linear(anim.colher, i, D.p[i].mexer, 2.6); linear(anim.fora, i, D.p[i].po > 0 ? 0 : 1, 1.7); }); linear(anim.chal, 2, D.dil.jato > 0 ? 1 : 0, 2.6); linear(anim.rest, 0, D.tit.fluxo > 0 ? 1 : 0, 5); anim.torn = 1;
    // ondulação da superfície
    const on = (i, v) => { anim.onda[i] = Math.max(mov ? v : 0, anim.onda[i] * Math.exp(-dt * 2.2)); if (anim.onda[i] < 0.0015) anim.onda[i] = 0; };
    D.p.forEach((p, i) => on(i, p.gotejo > 0 || (p.po <= 0 && p.jato > 0) ? limitar(p.gotejo * 0.05 + (p.po <= 0 ? p.jato * 0.12 : 0), 0.02, 0.12) : 0)); on(2, D.dil.jato > 0 ? 0.11 : 0); on(3, D.tit.fluxo > 1.5 ? 0.05 : 0);
    if (!mov) { anim.pingos.length = anim.graos.length = 0; return; }
    // gotas do coador
    D.p.forEach((p, i) => { if (D.lugar !== 0 || !(p.gotejo > 0.005) || p.po <= 0) return; p.prox = (p.prox || 0) - dt * limitar(p.gotejo * 6, 1.4, 11); if (p.prox <= 0) { p.prox = 1; anim.pingos.push({ x: anim.x[i], y: TOPO_C - 0.02, z: 0, vy: -0.2, r: 0.017, c: contraLuz(p.cor), l: 0, i }); } });
    if (D.lugar === 2 && D.tit.pingar > 0) { D.tit.pingar--; anim.pingos.push({ x: 2 * PASSO, y: 1.235, z: 0, vy: -0.1, r: 0.017, c: [0.75, 0.84, 0.82], l: 2, i: 0 }); }
    for (const g of anim.pingos) { g.vy -= 20 * dt; g.y += g.vy * dt; g.fim = g.y <= superficie(g.l, g.i); if (g.fim) { const o = g.l === 0 ? g.i : 3; anim.onda[o] = Math.min(0.10, anim.onda[o] + 0.035); if (Cena.aoPingar) Cena.aoPingar(g.l); } } anim.pingos = anim.pingos.filter(g => !g.fim);
    for (const g of anim.graos) { g.vy -= 20 * dt; g.y += g.vy * dt; g.x += g.vx * dt; g.z += g.vz * dt; } anim.graos = anim.graos.filter(g => g.y > g.piso);
  }
  /* Punhado de pó ou de açúcar caindo. */
  function salpicar(i, tipo) {
    if (!mov) return; const cafe = tipo === 'cafe', x = anim.x[i]; for (let n = 0; n < (cafe ? 120 : 150); n++) {
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (cafe ? 0.16 : 0.14); if (cafe) { const s = 0.5 + Math.random() * 0.7; anim.graos.push({ x: x + Math.cos(a) * r, y: TOPO_C + 1.25 + Math.random() * 0.9, z: Math.sin(a) * r, vx: 0, vz: 0, vy: -0.6, r: 0.009 + Math.random() * 0.011, c: [0.30 * s, 0.155 * s, 0.075 * s], piso: TOPO_C + alturaCone(D.p[i].po) }); }
      else anim.graos.push({ x: x + 0.62 + Math.random() * 0.16, y: 1.50 + Math.random() * 0.8, z: Math.sin(a) * r, vx: -2.1 - Math.random() * 0.5, vz: 0, vy: 0.7, r: 0.007 + Math.random() * 0.006, c: [1.3, 1.24, 1.12], piso: 0.1 + nivel(0, Math.max(D.p[i].acucar, D.p[i].nivel)) });
    }
  }

  /* ---------- Um quadro ---------- */
  function resumo() { let s = cam.agora.x.toFixed(4) + cam.agora.tan.toFixed(5) + cam.agora.sx.toFixed(4) + cam.agora.sy.toFixed(4) + D.lugar + [orb.g, orb.i, orb.z, orb.px, orb.py].map(v => v.toFixed(5)).join(); s += anim.fora.map(v => v.toFixed(3)).join(); for (const k of ['vp', 'vd', 'vc', 've', 'cn', 'ca', 'cp']) { const a = U[k], n = (k[0] === 'v' ? U.nv : U.nc) * 4; for (let i = 0; i < n; i++) { if ((k === 've' || k === 'ca') && i % 4 === (k === 've' ? 3 : 1)) continue; s += '|' + a[i].toFixed(4); } } s += U.colher ? U.ka.map(v => v.toFixed(3)).join() : ''; return s + '|' + anim.rest[0].toFixed(3) + anim.amostra.map(a => a.m + a.k.toFixed(2)).join(); }
  function recorte(m) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const pt = (x, y, z) => { const d = [x - m.o[0], y - m.o[1], z - m.o[2]], p = v => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], f = p(m.f), X = (p(m.r) / f / (m.tan * m.asp) + m.sx + 1) / 2 * L, Y = (p(m.u) / f / m.tan + m.sy + 1) / 2 * A; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); };
    const cx = (x, y, z, r, a, b) => { for (const i of [-1, 1]) for (const k of [-1, 1]) for (const h of [a, b]) pt(x + i * r, y + h, z + k * r); };
    for (let i = 0; i < U.nv; i++) { const k = i * 4, tp = U.vp[k + 3]; cx(U.vp[k], U.vp[k + 1], U.vp[k + 2], tp === 3 ? 0.09 : 0.47, 0, U.vd[k]); } for (let i = 0; i < U.nc; i++) cx(U.cp[i * 4], U.cp[i * 4 + 1], U.cp[i * 4 + 2], 0.62, 0, 0.96); if (U.colher) { pt(...U.kb); pt(...U.ka); }
    x0 = Math.max(0, Math.floor(x0 - 8)); y0 = Math.max(0, Math.floor(y0 - 8)); return [x0, y0, Math.max(1, Math.min(L, Math.ceil(x1 + 8)) - x0), Math.max(1, Math.min(A, Math.ceil(y1 + 8)) - y0)];
  }
  /* Usa cada shader uma vez antes de aparecer, para a placa não engasgar no primeiro jato ou na primeira viagem da câmera. */
  function aquecer() {
    const antes = { lugar: D.lugar, cam: { ...cam.agora }, chal: [...anim.chal], mov, comp: D.comparar, jato: D.p[0].jato, got: D.p[0].gotejo, calor: D.p[0].calor, fluxo: D.tit.fluxo, dil: D.dil.jato, h: hora }; mov = true;
    for (let l = 3; l >= 0; l--) { D.lugar = l; cam.agora = { ...cam.agora, x: VISTAS[l].x, y: VISTAS[l].y }; cam.t = 1; anim.chal = [1, 1, 1]; D.p[0].jato = D.p[0].gotejo = D.p[0].calor = 1; D.dil.jato = 1; D.tit.fluxo = 2; anim.pingos.push({ x: 0, y: 1, z: 0, vy: 0, r: 0.01, c: [1, 1, 1], l: 0, i: 0 }); nLuz = 0; sujo = true; desenhar(0.0001); desenhar(0.0001); terminar(); }
    /* Quanto custa um quadro com a câmera andando? Daí sai a resolução do movimento. */
    D.lugar = 1; cam.agora = { ...cam.agora, x: VISTAS[1].x, y: VISTAS[1].y }; Object.assign(D.dil, { jato: 0 }); anim.chal = [0, 0, 0]; const quadro = () => { cam.t = 0.5; cam.dur = 1e9; cam.antes = 1; cam.de = cam.para = { ...cam.agora }; sujo = true; desenhar(0.0001); }; redMov = 1; for (let i = 0; i < 7; i++) quadro(); terminar(); const t0 = performance.now(); for (let i = 0; i < 4; i++) quadro(); terminar(); custo = (performance.now() - t0) / 4; cam.t = 1; redMov = limitar(Math.sqrt(9 / custo), 0.6, 1); nMov = mediaMov = 0;
    D.lugar = antes.lugar; cam.agora = antes.cam; anim.chal = antes.chal; mov = antes.mov; D.comparar = antes.comp; Object.assign(D.p[0], { jato: antes.jato, gotejo: antes.got, calor: antes.calor }); D.tit.fluxo = antes.fluxo; D.dil.jato = antes.dil; hora = antes.h; anim.pingos.length = 0; anim.onda.fill(0); quadros = nLuz = noLugar = 0; lugarLuz = -1; sujo = true; assinatura = '';
  }
  let custo = 0;
  const terminar = () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); };
  let ultLuz = '', vez = false, parcial = 0, giros = 0, noLugar = 0, lugarLuz = -1;
  function desenhar(dt) {
    if (!pronto) return false; medir(); mover(dt); traduzir();
    const s = resumo(), vivo = U.nv && ((D.lugar === 0 ? anim.onda[0] + (D.comparar ? anim.onda[1] : 0) : anim.onda[D.lugar + 1]) > 0 || U.colher || (D.lugar === 0 && D.p.some((p, i) => p.agua > 0.5 && (i === 0 || D.comparar)))) && mov, andou = s !== assinatura, mudou = andou || vivo || sujo; assinatura = s;
    const sobre = vapores().length || anim.pingos.length || anim.graos.length || D.p.some(p => p.jato > 0 || p.gotejo > 0) || D.dil.jato > 0 || D.tit.fluxo > 0;
    /* Câmera andando: menos pontos por quadro nas placas lentas. Parou, volta a nitidez inteira. */
    const movendo = cam.t < 1 || girando; if (movendo && mov) { mediaMov = mix(mediaMov || dt, dt, 0.12); if (++nMov > 14 && mediaMov > 0.0195 && redMov > 0.56) { redMov = Math.max(0.55, redMov - 0.09); nMov = 0; mediaMov = 0; } } else { nMov = 0; mediaMov = 0; }
    red = movendo ? redMov : 1; if (mudou) { quadros = movendo ? 0 : Math.min(quadros, 2); } if (red !== redSoma) quadros = 0;
    if (!mudou && quadros > 40 && !(sobre && mov) && !desenhar.forca) return false; desenhar.forca = false; sujo = false;
    if (mudou || quadros <= 40) {
      const chave = s.slice(s.indexOf('|')) + D.lugar; if (chave !== ultLuz) { ultLuz = chave; nLuz = Math.min(nLuz, 3); }
      if (lugarLuz !== D.lugar) { lugarLuz = D.lugar; nLuz = noLugar = 0; }
      /* Com o líquido em movimento, a mancha e a cena se revezam: cada uma a 30 por segundo, e fios e vapor a 60. */
      const revezar = mudou && cam.t >= 1 && !girando && noLugar > 5; vez = !vez; if (!revezar || vez) { if ((vivo || nLuz < 40) && (cam.t >= 1 || noLugar < 5) && (!girando || noLugar < 5 || (vivo && ++giros % 5 === 0))) { noLugar++; luz(!vivo && !andou && nLuz > 3, girando); } }
      if (!revezar || !vez) {
      const parte = revezar && !trocando && red === redSoma && parcial++ % 3 !== 0, Lr = Math.max(2, Math.round(L * red)), Ar = Math.max(2, Math.round(A * red)); if (!revezar) parcial = 0;
      quadros++; const m = matriz(), j = quadros % 61 + 1, jx = hal(j, 2) - 0.5, jy = hal(j, 3) - 0.5;
      if (parte) { gl.enable(gl.SCISSOR_TEST); gl.scissor(...recorte(m)); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb.cena); gl.viewport(0, 0, Lr, Ar); const u = usar('cena'); mandar(u); gl.uniform3fv(u.uOlho, m.o); gl.uniform3fv(u.uFr, m.f); gl.uniform3fv(u.uDi, m.r.map(v => v * m.tan * m.asp)); gl.uniform3fv(u.uCi, m.u.map(v => v * m.tan)); gl.uniform4f(u.uTela, Lr, Ar, m.sx, m.sy); gl.uniform2f(u.uJit, jx, jy); gl.uniform1f(u.uPx, 2 * m.tan / Ar); gl.uniform1i(u.uNG, cam.t >= 1 && U.nv > 1 && Math.abs(orb.g) > 0.3 && (D.comparar || D.lugar === 1) ? 2 : 1); gl.uniform2f(u.uZ, 40.5 / 39.5, -40 / 39.5); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); cheia();
      desenharMalhas(m, jx, jy);
      const a = cam.t < 1 || girando ? 0.75 : quadros <= 1 ? 1 : andou ? 0.45 : mudou ? 0.26 : 1 / Math.min(quadros, 40);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb.soma); const c = usar('borra'); uv(c, red); redSoma = red; ligar(c.uT, 0, tex.cena); gl.uniform2f(c.uPasso, 0, 0); if (a < 1) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, a); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } cheia(); gl.disable(gl.BLEND);
      gl.disable(gl.SCISSOR_TEST);
      if (!parte) {
      // brilho das partes estouradas
      gl.viewport(0, 0, L >> 2, A >> 2); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.b1); let b = usar('claro'); uv(b, red); ligar(b.uT, 0, tex.soma); gl.uniform2f(b.uPasso, 1 / L, 1 / A); cheia(); b = usar('borra'); uv(b, 1);
      for (const e of [1, 2.2]) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb.b2); ligar(b.uT, 0, tex.b1); gl.uniform2f(b.uPasso, e * 4 / L, 0); cheia(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.b1); ligar(b.uT, 0, tex.b2); gl.uniform2f(b.uPasso, 0, e * 4 / A); cheia(); }
      }
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, L, A); const u = usar('final'); uv(u, redSoma); ligar(u.uT, 0, tex.soma); ligar(u.uB, 1, tex.b1); gl.uniform4f(u.uClima, 0.92, 0.55, D.sombra, hora); { const w = cv.clientWidth, h = cv.clientHeight; gl.uniform4f(u.uVao, (area.x + area.w / 2) / w, 1 - (area.y + area.h / 2) / h, area.x + area.w < w * 0.85 ? area.w / 2 / w : 9, area.h / 2 / h); gl.uniform1f(u.uFoco, suave(limitar(Math.max((orb.i - 0.36) / 0.36, (0.88 - orb.z) / 0.3, (Math.abs(orb.g) - 0.12) / 0.45), 0, 1))); } cheia();
    const m = matriz(); m.vp = vp(m, 0, 0); fios(m); chaleiras(m); porCima(m); return true;
  }

  const Cena = {
    iniciar, compilou, montar, desenhar, enquadrar, projetar, girar, aproximar, deslocar, olhar, cima, orb, alvoOrb, salpicar, nivel, PERFIS, PASSO, D, anim, cam,
    area(r) { area = r; }, movimento(v) { mov = v; sujo = true; }, qualidade(v) { escala = v; medir(); }, get escala() { return escala; }, get pronto() { return pronto; }, get parado() { return quadros > 40; },
    get custo() { return custo; }, get redMov() { return redMov; }, set redMov(v) { redMov = v; }, get movendo() { return girando || cam.t < 1; }, refazer() { sujo = true; quadros = 0; nLuz = noLugar = 0; }, terminar, aquecer, get gl() { return gl; }, _prog: () => new Map(Object.values(prog).map(o => [o.p, o.nome])), aoPingar: null
  };
  return Cena;
})();
