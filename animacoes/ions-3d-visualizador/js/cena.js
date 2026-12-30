/* Cena 3D em WebGL2 puro. Unidade: 1 = 100 pm.
   Quem manda é o app: ele diz qual átomo e qual carga; aqui só se desenha e se anima. */
(function () {
  'use strict';
  const S = window.CenaShaders, Q = window.Quimica;
  const TAU = Math.PI * 2, FOV = Math.tan(Math.PI / 12);

  /* ---------- aparência ---------- */
  const PROTON = [0.86, 0.150, 0.075], NEUTRON = [0.74, 0.69, 0.60], ELETRON = [0.075, 0.30, 0.95], METAL = [0.95, 0.86, 0.68];
  const TOM = { mais: [1.0, 0.44, 0.31], zero: [0.86, 0.83, 0.74], menos: [0.36, 0.63, 1.0] };
  const FRACAO = [[], [1], [0.48, 1], [0.37, 0.68, 1], [0.29, 0.52, 0.76, 1]];
  const INCLINA = [1.02, 0.44, -0.40, 0.27], NODO = [0.4, 2.2, 1.0, 3.6], GIRO = [1.25, 0.80, 0.56, 0.42];

  /* ---------- contas ---------- */
  const menor = Math.min, maior = Math.max;
  const limita = (v, a, b) => maior(a, menor(b, v));
  const suave = t => { t = limita(t, 0, 1); return t * t * (3 - 2 * t); };
  const segue = (v, alvo, k, dt) => v + (alvo - v) * (1 - Math.exp(-k * dt));
  const norma = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const soma3 = (a, i, b, j, c, k) => [a[0] * i + b[0] * j + c[0] * k, a[1] * i + b[1] * j + c[1] * k, a[2] * i + b[2] * j + c[2] * k];
  const mola = v => ({ v, d: 0 });
  function puxa(m, alvo, rigidez, freio, dt) {
    for (let r = dt; r > 0; r -= 1 / 120) { const h = menor(r, 1 / 120); m.d += ((alvo - m.v) * rigidez - m.d * freio) * h; m.v += m.d * h; }
  }
  function mult(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
  function sorteio(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function icosfera(nivel) {
    const f = (1 + Math.sqrt(5)) / 2, p = [[-1, f, 0], [1, f, 0], [-1, -f, 0], [1, -f, 0], [0, -1, f], [0, 1, f], [0, -1, -f], [0, 1, -f], [f, 0, -1], [f, 0, 1], [-f, 0, -1], [-f, 0, 1]].map(norma);
    let t = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
    for (let n = 0; n < nivel; n++) {
      const meio = new Map(), novo = [];
      const m = (a, b) => { const k = a < b ? a * 65536 + b : b * 65536 + a; if (!meio.has(k)) { meio.set(k, p.length); p.push(norma([p[a][0] + p[b][0], p[a][1] + p[b][1], p[a][2] + p[b][2]])); } return meio.get(k); };
      for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [t[i], t[i + 1], t[i + 2]], x = m(a, b), y = m(b, c), z = m(c, a); novo.push(a, x, z, b, y, x, c, z, y, x, y, z); }
      t = novo;
    }
    return { p: new Float32Array(p.flat()), i: new Uint16Array(t) };
  }

  /* Núcleo: esferas que se empurram até encostar, com prótons espalhados entre nêutrons. */
  const NUCLEOS = {};
  function nucleo(Z) {
    if (NUCLEOS[Z]) return NUCLEOS[Z];
    const A = Q.el(Z).A, rnd = sorteio(Z * 977 + 5), p = [];
    for (let i = 0; i < A; i++) { const a = Math.acos(1 - 2 * (i + 0.5) / A), b = i * 2.39996, r = Math.cbrt(A) * (0.55 + 0.5 * rnd()); p.push([Math.sin(a) * Math.cos(b) * r, Math.cos(a) * r, Math.sin(a) * Math.sin(b) * r]); }
    for (let v = 0; v < 150; v++) {
      for (const a of p) { a[0] *= 0.965; a[1] *= 0.965; a[2] *= 0.965; }
      for (let i = 0; i < A; i++) for (let j = i + 1; j < A; j++) {
        const a = p[i], b = p[j], dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2], d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 3.6 && d2 > 1e-9) { const d = Math.sqrt(d2), f = (1.897 - d) / d * 0.5; a[0] += dx * f; a[1] += dy * f; a[2] += dz * f; b[0] -= dx * f; b[1] -= dy * f; b[2] -= dz * f; }
      }
    }
    let ext = 0; for (const a of p) ext = maior(ext, Math.hypot(...a) + 1);
    const falta = p.map(() => 1e9), proton = new Set(); let k = p.reduce((m, a, i) => Math.hypot(...a) > Math.hypot(...p[m]) ? i : m, 0);
    while (proton.size < Z) { proton.add(k); falta[k] = -1; p.forEach((a, i) => { if (falta[i] >= 0) falta[i] = menor(falta[i], Math.hypot(a[0] - p[k][0], a[1] - p[k][1], a[2] - p[k][2])); }); k = falta.indexOf(maior(...falta)); }
    return (NUCLEOS[Z] = { r: 1 / ext, itens: p.map((a, i) => { const l = Math.hypot(...a) || 1; return { p: a.map(x => x / ext), d: A === 1 ? [0, 0, 0] : a.map(x => x / l), fora: A < 5 ? 1 : limita(l / (ext - 1), 0, 1), z: proton.has(i), f: rnd() * TAU }; }) });
  }
  const raioNucleo = Z => {
    const E = Q.el(Z), ion = E.comuns.length ? maior(...E.comuns) : 0, R = ion > 0 && Z > ion ? Q.raio(Z, ion).pm : E.raio, n = Q.camadas(Z, ion > 0 && Z > ion ? ion : 0).length;
    return menor(0.145 * E.raio, 0.66 * FRACAO[n][0] * R) / 100;
  };
  const raioVisual = (Z, q) => { const pm = Q.raio(Z, q).pm; return pm ? maior(pm / 100, raioNucleo(Z) * 1.9) : 0; };

  /* ---------- átomo ---------- */
  let relogio = 0, tempo = 0, pausado = false;       // relogio: órbitas (para na pausa); tempo: transições
  class Atomo {
    constructor(Z, q, o) {
      Object.assign(this, { Z, q, x: 0, z: 0, piso: 0, atraso: 0, raioFixo: 0, solo: false, vidaAlvo: 1, pulso: 0, neutroA: 0, agenda: [], el: [], camadas: 0 }, o);
      this.vida = mola(0); this.R = mola(this.alvoR()); this.alvo = this.R.v; this.y = 0;
      this.aneis = [0, 1, 2, 3].map(k => ({ f: mola(1), a: 0, n: 0, r: 0, u: [1, 0, 0], v: [0, 0, 1], k }));
      this.nuc = { Z, esc: mola(1), alvo: 1 }; this.Rn = raioNucleo(Z); this.tom = this.alvoTom().slice(); this.fase = Z * 1.7;
      this.nasce = tempo + this.atraso;
      this.definir(Z, q, 'nasce');
      this.aneis.forEach((a, k) => { a.f.v = FRACAO[this.camadas][k] || 1; a.a = k < this.camadas ? 1 : 0; });
      this.el.forEach(e => { e.esc = 1; e.ang = e.alvo; });
    }
    alvoR() { return this.raioFixo && this.Z - this.q > 0 ? this.raioFixo : raioVisual(this.Z, this.q); }
    alvoTom() { return this.q > 0 ? TOM.mais : this.q < 0 ? TOM.menos : TOM.zero; }
    naCamada(k) { return this.el.filter(e => e.k === k && !e.fora); }
    definir(Z, q, como, escolhido) {
      const era = this.q;
      this.Z = Z; this.q = q; this.agenda = [];
      if (this.nuc.Z !== Z) this.nuc.alvo = 0;
      const c = Q.camadas(Z, q), conta = [0, 1, 2, 3].map(k => (c[k] || 0) - this.naCamada(k).length);
      const troca = (de, para) => { const e = escolhe(this.naCamada(de)); e.antes = e.k; e.k = para; e.mix = 0; conta[de]++; conta[para]--; };
      const escolhe = l => escolhido && l.includes(escolhido) ? escolhido : l.reduce((m, e) => frente(this, e) > frente(this, m) ? e : m, l[0]);
      for (let k = 3; k >= 0; k--) for (let j = 3; j >= 0; j--) while (conta[k] < 0 && conta[j] > 0) troca(k, j);
      for (let k = 3; k >= 0; k--) {
        while (conta[k] < 0) { const e = escolhe(this.naCamada(k)); e.fora = true; conta[k]++; if (como === 'voa') this.arrancar(e); else e.some = true; }
        while (conta[k] > 0) {
          const l = this.naCamada(k).map(e => ((e.ang % TAU) + TAU) % TAU).sort((a, b) => a - b); let ang = 0, vao = -1;
          l.forEach((a, i) => { const v = (i + 1 < l.length ? l[i + 1] : l[0] + TAU) - a; if (v > vao) { vao = v; ang = a + v / 2; } });
          const e = { k, antes: k, mix: 1, ang, alvo: ang, esc: 0, fora: false, some: false, voo: null };
          this.el.push(e); conta[k]--; if (como === 'voa') this.receber(e);
        }
      }
      for (let k = 0; k < 4; k++) this.repartir(k);
      const aplicar = () => { this.camadas = c.length; this.alvo = this.alvoR(); };
      if (como === 'voa') {
        const ganhou = q < era; this.agenda.push({ em: tempo + (ganhou ? 0.92 : 0.10), f: () => { aplicar(); this.pulso = 1; aoMudar(this, ganhou); } });
      } else aplicar();
    }
    repartir(k) {
      const l = this.naCamada(k); if (!l.length) return;
      l.forEach(e => { e.ang = ((e.ang % TAU) + TAU) % TAU; }); l.sort((a, b) => a.ang - b.ang);
      const base = l.reduce((s, e, i) => s + e.ang - i * TAU / l.length, 0) / l.length;
      l.forEach((e, i) => { e.alvo = base + i * TAU / l.length; });
    }
    arrancar(e) {
      const p = [0, 0, 0], p2 = [0, 0, 0]; onde(this, e, 0, p); onde(this, e, 0.01, p2);
      const v = [0, 1, 2].map(i => (p[i] - p2[i]) / 0.01), r = norma([p[0] - this.x, p[1] - this.y, p[2] - this.z]), L = cam.esc;
      const sai = norma(soma3(r, 0.9, cam.dir, r[0] * cam.dir[0] + r[2] * cam.dir[2] >= 0 ? 0.5 : -0.5, cam.sobe, 0.75));
      e.voo = { tipo: 'sai', t0: tempo, T0: relogio, p, v, a: sai.map(x => x * L * 3.4), dur: 1.7 };
      clarao(p, 1); faiscas(p, r);
    }
    receber(e) {
      const L = cam.esc, p = soma3(cam.dir, L * 2.5, cam.sobe, L * 0.9, cam.tras, L * 1.2); p[0] += this.x; p[1] += this.y; p[2] += this.z;
      e.esc = 1; e.voo = { tipo: 'entra', t0: tempo, T0: relogio, p, v: soma3(cam.dir, -L * 2.6, cam.sobe, L * 0.9, cam.tras, -L * 1.4), dur: 1.15 };
    }
    /* Elétron que chega, sente a repulsão e desvia: caminho em hipérbole. */
    recusar() {
      if (this.el.some(e => e.voo && e.voo.tipo === 'recusa' && tempo - e.voo.t0 < 0.7)) return;
      const n = norma(soma3(cam.dir, 0.86, cam.sobe, 0.36, cam.tras, 0.36)), t = norma(cruz(n, cam.tras)), R = maior(this.R.v, 0.25) * 1.16 + cam.esc * 0.08;
      this.el.push({ k: 0, antes: 0, mix: 1, ang: 0, alvo: 0, esc: 1, fora: true, some: false, voo: { tipo: 'recusa', t0: tempo, T0: relogio, n, t, R, meio: 0.95, dur: 2.3 } });
      this.agenda.push({ em: tempo + 0.95, f: () => { this.pulso = 1.5; clarao([this.x + n[0] * R, this.y + n[1] * R, this.z + n[2] * R], 0.6); } });
    }
    passo(dt) {
      for (const a of this.agenda) if (!a.ok && tempo >= a.em) { a.ok = true; a.f(); }
      this.agenda = this.agenda.filter(a => !a.ok);
      if (tempo >= this.nasce) puxa(this.vida, this.vidaAlvo, 90, this.vidaAlvo ? 14 : 24, dt);
      puxa(this.R, this.alvo, 62, 8.6, dt);
      this.Rn = segue(this.Rn, raioNucleo(this.Z), 7, dt);
      puxa(this.nuc.esc, this.nuc.alvo, 210, 21, dt);
      if (this.nuc.alvo === 0 && this.nuc.esc.v < 0.12) { this.nuc.Z = this.Z; this.nuc.alvo = 1; }
      const t = this.alvoTom(); for (let i = 0; i < 3; i++) this.tom[i] = segue(this.tom[i], t[i], 4, dt);
      this.pulso *= Math.exp(-3.2 * dt);
      this.neutroA = segue(this.neutroA, this.solo && this.q !== 0 && this.agenda.length === 0 ? 1 : 0, 4, dt);
      const vida = maior(0, this.vida.v), R = maior(0, this.R.v) * vida;
      this.raioAtual = R; this.nucAtual = this.Rn * vida;
      this.y = this.solo ? segue(this.y || this.alvoY(), this.alvoY(), 5, dt) : this.piso + maior(R, 0.05) + 0.02;
      for (const a of this.aneis) {
        const dentro = a.k < this.camadas;
        puxa(a.f, dentro ? FRACAO[this.camadas][a.k] : 1.12, 70, 13, dt); a.a = segue(a.a, dentro ? 1 : 0, dentro ? 6 : 8, dt);
        a.n = this.naCamada(a.k).length; a.r = a.k === 0 ? maior(R * a.f.v, menor(R, this.nucAtual * 1.7)) : R * a.f.v;
        const n = NODO[a.k] + this.fase + relogio * (a.k % 2 ? 0.045 : -0.035), i = INCLINA[a.k] * (1 - cam.plano.v), c = Math.cos(n), s = Math.sin(n), ci = Math.cos(i), si = Math.sin(i);
        a.u[0] = c; a.u[1] = 0; a.u[2] = -s; a.v[0] = s * ci; a.v[1] = si; a.v[2] = c * ci;
      }
      for (const e of this.el) {
        e.ang = segue(e.ang, e.alvo, 4.5, dt); e.mix = menor(1, e.mix + dt * 1.3);
        const fim = e.voo && tempo - e.voo.t0 > e.voo.dur;
        if (e.voo && e.voo.tipo === 'entra' && fim) e.voo = null;
        if (e.fora && fim) e.some = true;
        e.esc = segue(e.esc, e.some ? 0 : 1, e.some ? 10 : 6, dt);
      }
      this.el = this.el.filter(e => !(e.some && e.esc < 0.03));
    }
    alvoY() { const alto = maior(raioVisual(this.Z, 0), this.alvo) + 0.16 * cam.fit, baixo = 0.012 * cam.fit; return alto + (baixo - alto) * suave(cam.plano.v); }
  }

  /* Posição do elétron `antes` segundos atrás. Como o caminho é uma fórmula, o rastro sai de graça. */
  const _a = [0, 0, 0], _b = [0, 0, 0];
  function orbita(a, k, ang, o) { const r = a.aneis[k], c = Math.cos(ang) * r.r, s = Math.sin(ang) * r.r; o[0] = a.x + r.u[0] * c + r.v[0] * s; o[1] = a.y + r.u[1] * c + r.v[1] * s; o[2] = a.z + r.u[2] * c + r.v[2] * s; }
  function onde(a, e, antes, o) {
    const w = e.voo;
    if (w) {
      const s = tempo - w.t0 - antes;
      if (w.tipo === 'sai') {
        if (s < 0) return orbita(a, e.k, e.ang + GIRO[e.k] * (w.T0 + s), o);
        for (let i = 0; i < 3; i++) o[i] = w.p[i] + w.v[i] * s + 0.5 * w.a[i] * s * s; return;
      }
      if (w.tipo === 'recusa') {
        const t = s - w.meio, L = cam.esc, x = Math.sqrt(t * t + 0.030) - 0.173;
        for (let i = 0; i < 3; i++) o[i] = w.n[i] * (w.R + x * L * 2.7) + w.t[i] * t * L * 0.95; o[0] += a.x; o[1] += a.y; o[2] += a.z; return;
      }
      if (s < 0) { for (let i = 0; i < 3; i++) o[i] = w.p[i] + w.v[i] * s; return; }
      if (s < w.dur) {
        const T = w.T0 + (pausado ? 0 : w.dur), g = GIRO[e.k], h = s / w.dur, h2 = h * h, h3 = h2 * h;
        orbita(a, e.k, e.ang + g * T, _a); orbita(a, e.k, e.ang + g * (T + 0.01), _b);
        for (let i = 0; i < 3; i++) o[i] = (2 * h3 - 3 * h2 + 1) * w.p[i] + (h3 - 2 * h2 + h) * w.v[i] * w.dur + (3 * h2 - 2 * h3) * _a[i] + (h3 - h2) * (_b[i] - _a[i]) / 0.01 * w.dur; return;
      }
    }
    const T = relogio - antes; orbita(a, e.k, e.ang + GIRO[e.k] * T, o);
    if (e.mix < 1) { const m = suave(e.mix); orbita(a, e.antes, e.ang + GIRO[e.k] * T, _a); for (let i = 0; i < 3; i++) o[i] = _a[i] + (o[i] - _a[i]) * m; }
  }
  function frente(a, e) { const p = [0, 0, 0]; onde(a, e, 0, p); return (p[0] - a.x) * (cam.tras[0] + cam.dir[0] * 0.8) + (p[1] - a.y) * cam.sobe[1] * 0.4 + (p[2] - a.z) * (cam.tras[2] + cam.dir[2] * 0.8); }

  /* ---------- câmera e efeitos ---------- */
  const cam = { yaw: 0.5, pitch: 0.24, yawV: 0, pitchV: 0, zoom: 1, zoomAlvo: 1, dist: 8, alvo: [0, 1, 0], fit: 1, esc: 1, plano: mola(0), planoAlvo: 0, mx: 0, my: 0, dir: [1, 0, 0], sobe: [0, 1, 0], tras: [0, 0, 1], olho: [0, 1, 8], pxu: 1 };
  let atomos = [], modo = 'um', margem = { esq: 0, dir: 0, topo: 0, base: 0 }, calmo = false;
  let claroes = [], fagulhas = [], onda = { t0: -9, r: 1 }, clarear = 0, primeira = true;
  function aoMudar(a, ganhou) { onda = { t0: tempo, r: ganhou ? a.R.v : a.R.v * 0.9 }; clarear = 1; if (ganhou) { const e = a.el.find(x => x.voo && x.voo.tipo === 'entra'); if (e) { const p = [0, 0, 0]; onde(a, e, 0, p); clarao(p, 0.8); } } }
  function clarao(p, f) { claroes.push({ p: p.slice(), t0: tempo, f }); }
  function faiscas(p, r) { for (let i = 0; i < 16; i++) { const v = norma([r[0] + (Math.random() - 0.5) * 1.7, r[1] + (Math.random() - 0.5) * 1.7, r[2] + (Math.random() - 0.5) * 1.7]), k = (0.5 + Math.random() * 1.3) * cam.esc; fagulhas.push({ p: p.slice(), v: v.map(x => x * k), t0: tempo, d: 0.45 + Math.random() * 0.55 }); } }

  /* ---------- WebGL ---------- */
  function criarCena(canvas, opcoes) {
    calmo = !!(opcoes && opcoes.calmo);
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const escala = { um: 1, fila: 1 };                // nitidez automática, uma para cada modo
    let P = {}, M = {}, tex = null, larg = 1, alt = 1, VP = new Float32Array(16), espelhar = true;

    function compilar(nome) {
      const p = gl.createProgram();
      for (const [tipo, src] of [[gl.VERTEX_SHADER, S[nome].vs], [gl.FRAGMENT_SHADER, S[nome].fs]]) { const s = gl.createShader(tipo); gl.shaderSource(s, src.replace(/\/\/.*$/gm, '')); gl.compileShader(s); gl.attachShader(p, s); p['s' + tipo] = s; }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(nome + ': ' + gl.getShaderInfoLog(p['s' + gl.VERTEX_SHADER]) + gl.getShaderInfoLog(p['s' + gl.FRAGMENT_SHADER]) + gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    }
    /* partes: [[buffer, [[local, tamanho], ...], por instância?], ...] */
    function vao(partes, indice) {
      const v = gl.createVertexArray(); gl.bindVertexArray(v);
      for (const [b, at, inst] of partes) { gl.bindBuffer(gl.ARRAY_BUFFER, b); const passo = at.reduce((s, x) => s + x[1], 0) * 4; let o = 0; for (const [loc, n] of at) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, passo, o); if (inst) gl.vertexAttribDivisor(loc, 1); o += n * 4; } }
      if (indice) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indice);
      gl.bindVertexArray(null); return v;
    }
    const buf = (d, alvo) => { const b = gl.createBuffer(); alvo = alvo || gl.ARRAY_BUFFER; gl.bindBuffer(alvo, b); gl.bufferData(alvo, d, typeof d === 'number' ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; };
    const MAXE = 900, MAXA = 60, MAXB = 520, AMOSTRAS = 22, MAXR = 170, NPONTOS = 700;
    const dE = new Float32Array(MAXE * 12), dA = new Float32Array(MAXA * 16), dB = new Float32Array(MAXB * 8), dR = new Float32Array(MAXR * AMOSTRAS * 2 * 10);
    let nE = 0, nA = 0, nB = 0, nR = 0;

    function montar() {
      for (const k in S) P[k] = compilar(k);
      const ico = icosfera(2), icoG = icosfera(4), voltas = 160, tira = new Float32Array((voltas + 1) * 4);
      for (let i = 0; i <= voltas; i++) tira.set([i / voltas, -1, i / voltas, 1], i * 4);
      const quad = buf(new Float32Array([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1]));
      M = { ico: ico.i.length, icoG: icoG.i.length, tira: (voltas + 1) * 2, bE: buf(dE.byteLength), bA: buf(dA.byteLength), bB: buf(dB.byteLength), bR: buf(dR.byteLength) };
      M.vE = vao([[buf(ico.p), [[0, 3]]], [M.bE, [[1, 4], [2, 4], [3, 4]], true]], buf(ico.i, gl.ELEMENT_ARRAY_BUFFER));
      M.vV = vao([[buf(icoG.p), [[0, 3]]]], buf(icoG.i, gl.ELEMENT_ARRAY_BUFFER));
      M.vA = vao([[buf(tira), [[0, 2]]], [M.bA, [[1, 4], [2, 4], [3, 4], [4, 4]], true]]);
      M.vB = vao([[quad, [[0, 3]]], [M.bB, [[1, 4], [2, 4]], true]]);
      M.vQ = vao([[quad, [[0, 3]]]]);
      const ind = new Uint16Array(MAXR * (AMOSTRAS - 1) * 6); let k = 0;
      for (let e = 0; e < MAXR; e++) for (let i = 0; i < AMOSTRAS - 1; i++) { const b = (e * AMOSTRAS + i) * 2; ind.set([b, b + 1, b + 2, b + 2, b + 1, b + 3], k); k += 6; }
      M.vR = vao([[M.bR, [[0, 3], [1, 3], [2, 4]]]], buf(ind, gl.ELEMENT_ARRAY_BUFFER));
      const rnd = sorteio(77), pts = new Float32Array(NPONTOS * 8);
      for (let i = 0; i < NPONTOS; i++) { const c = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - c * c); pts.set([s * Math.cos(a), c, s * Math.sin(a), rnd(), rnd(), rnd(), rnd(), rnd()], i * 8); }
      M.vP = vao([[buf(pts), [[0, 4], [1, 4]]]]);
      M.vazio = gl.createVertexArray();
      gl.enable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0.05, 0.08, 0.1, 1);
      numeros();
    }
    /* Números gravados no piso. */
    const NUM = ['50', '100 pm', '150', '200 pm', '250', '300 pm'];
    function numeros() {
      const c = document.createElement('canvas'); c.width = 512; c.height = 6 * 96; const x = c.getContext('2d');
      x.font = '500 62px Manrope, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; NUM.forEach((t, i) => x.fillText(t, 256, i * 96 + 50));
      tex = tex || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }

    function medir() {
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, d = menor(window.devicePixelRatio || 1, 1.5) * escala[modo], W = Math.round(w * d), H = Math.round(h * d);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } larg = w; alt = h;
    }

    /* ---------- enquadramento ---------- */
    let fila = { larg: 1, alto: 1, linhas: 1, frente: 0.5, atomos: [] };
    function enquadrar(dt) {
      const uw = maior(120, larg - margem.esq - margem.dir), uh = maior(120, alt - margem.topo - margem.base), lado = menor(uw * 1.05, uh);
      let pxu, alvo, passo = primeira ? 1e3 : 3.2;
      const a = atomos.find(x => x.solo && x.vidaAlvo);
      if (modo === 'um' && a) {
        const n = raioVisual(a.Z, 0), r = maior(n, a.alvo);
        cam.fit = segue(cam.fit, Math.pow(n, 0.72) * Math.pow(r / n, 0.52), passo, dt);
        pxu = menor(0.30 * lado / cam.fit, 0.395 * uh / r) * cam.zoom * (1 - 0.13 * cam.plano.v); alvo = [0, a.y * (1 - 0.13 * (1 - cam.plano.v)), 0];
      } else {
        pxu = menor(uw * 0.94 / fila.larg, uh * (fila.linhas > 1 ? 0.95 : 0.80) / fila.alto) * cam.zoom; alvo = [0, fila.alto * (fila.linhas > 1 ? 0.47 : 0.36), 0]; cam.fit = segue(cam.fit, 0.315 * lado * cam.zoom / pxu, passo, dt);
      }
      const D = (alt / 2) / (FOV * pxu);
      cam.dist = Math.exp(segue(Math.log(cam.dist), Math.log(D), passo, dt)); for (let i = 0; i < 3; i++) cam.alvo[i] = segue(cam.alvo[i], alvo[i], passo, dt);
      cam.mx = segue(cam.mx, (margem.esq - margem.dir) / larg, passo, dt); cam.my = segue(cam.my, (margem.base - margem.topo) / alt, passo, dt);
      cam.pxu = (alt / 2) / (FOV * cam.dist); cam.esc = 0.315 * lado / cam.pxu;
    }
    function camera(dt) {
      cam.zoom = segue(cam.zoom, cam.zoomAlvo, 9, dt);
      puxa(cam.plano, cam.planoAlvo, 26, 9.6, dt);
      if (!arrasto) { cam.yaw += cam.yawV * dt; cam.pitch += cam.pitchV * dt; cam.yawV *= Math.exp(-3 * dt); cam.pitchV *= Math.exp(-4 * dt); if (!pausado && !calmo && modo === 'um' && cam.planoAlvo === 0) cam.yaw += 0.045 * dt; }
      if (modo === 'fila') { const v = Math.round(cam.yaw / TAU) * TAU; if (!arrasto) cam.yaw = segue(cam.yaw, v, 2.4, dt); cam.yaw = limita(cam.yaw, v - 0.55, v + 0.55); }
      const base = modo === 'fila' ? (fila.linhas > 1 ? 0.13 : 0.25) : null; if (base !== null && !arrasto) cam.pitch = segue(cam.pitch, base, 2.4, dt);
      cam.pitch = limita(cam.pitch, 0.06, 1.25);
      enquadrar(dt);
      const f = suave(cam.plano.v), pitch = cam.pitch + (1.545 - cam.pitch) * f, cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), D = cam.dist;
      cam.tras = [sy * cp, sp, cy * cp]; cam.dir = [cy, 0, -sy]; cam.sobe = cruz(cam.tras, cam.dir);
      cam.olho = [0, 1, 2].map(i => cam.alvo[i] + cam.tras[i] * D);
      const n = D * 0.08, L = D * 9, e = 1 / FOV, asp = larg / alt, o = cam.olho, r = cam.dir, u = cam.sobe, t = cam.tras, pt = (a) => -(a[0] * o[0] + a[1] * o[1] + a[2] * o[2]);
      const proj = new Float32Array([e / asp, 0, 0, 0, 0, e, 0, 0, -cam.mx, -cam.my, -(L + n) / (L - n), -1, 0, 0, -2 * L * n / (L - n), 0]);
      VP = mult(proj, new Float32Array([r[0], u[0], t[0], 0, r[1], u[1], t[1], 0, r[2], u[2], t[2], 0, pt(r), pt(u), pt(t), 1]));
      cam.vista = pitch;
    }
    function projetar(p) { const w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15]; return [((VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12]) / w * 0.5 + 0.5) * larg, (0.5 - (VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13]) / w * 0.5) * alt, w]; }

    /* ---------- montagem do quadro ---------- */
    const p0 = [0, 0, 0], pa = [0, 0, 0], pb = [0, 0, 0];
    function brilho(p, r, c, a) { if (nB >= MAXB || a < 0.004) return; dB.set([p[0], p[1], p[2], r, c[0], c[1], c[2], a], nB++ * 8); }
    function juntar() {
      nE = nA = nB = nR = 0;
      const amostras = AMOSTRAS;
      for (const a of atomos) {
        const vida = maior(0, a.vida.v); if (vida < 0.01) continue;
        // núcleo, girando devagar
        const N = nucleo(a.nuc.Z), esc = a.nucAtual * maior(0, a.nuc.esc.v), g = relogio * 0.22 + a.fase, c = Math.cos(g), s = Math.sin(g), ti = 0.35, ct = Math.cos(ti), st = Math.sin(ti);
        const vira = q => { const x = q[0] * c + q[2] * s, z = q[2] * c - q[0] * s; return [x, q[1] * ct - z * st, q[1] * st + z * ct]; };
        for (const n of N.itens) {
          if (nE >= MAXE) break; const p = vira(n.p), d = vira(n.d), t = 1 + 0.022 * Math.sin(relogio * 2.6 + n.f), cor = n.z ? PROTON : NEUTRON;
          dE.set([a.x + p[0] * esc * t, a.y + p[1] * esc * t, a.z + p[2] * esc * t, N.r * esc * 1.03, cor[0], cor[1], cor[2], 0, d[0], d[1], d[2], n.fora], nE++ * 12);
        }
        brilho([a.x, a.y, a.z], esc * 3.6, [1, 0.42, 0.24], 0.34 + a.pulso * 0.3);
        // órbitas
        for (const r of a.aneis) if (r.a > 0.02 && r.r > 0.001 && nA < MAXA) dA.set([a.x, a.y, a.z, r.r, r.u[0], r.u[1], r.u[2], cam.esc * 0.0095, r.v[0], r.v[1], r.v[2], r.a * 0.95 * menor(1, vida), METAL[0], METAL[1], METAL[2], 0], nA++ * 16);
        // elétrons, halos e rastros
        const conta = menor(0.036 * cam.esc, 0.085 * maior(a.raioAtual, 0.2)) * (cam.plano.v > 0 ? 1 + 0.25 * cam.plano.v : 1);
        for (const e of a.el) {
          if (nE >= MAXE || nR >= MAXR) break;
          onde(a, e, 0, p0); let k = maior(0, e.esc) * menor(1, vida); const s = e.voo ? tempo - e.voo.t0 : 0;
          if (e.fora && e.voo) k *= 1 - suave((s - e.voo.dur * 0.62) / (e.voo.dur * 0.38));
          if (e.voo && e.voo.tipo !== 'sai') k *= suave(s / 0.25);
          const re = conta * k * (e.voo ? 1.12 : 1);
          dE.set([p0[0], p0[1], p0[2], re, ELETRON[0], ELETRON[1], ELETRON[2], 1, 0, 0, 0, 1], nE++ * 12);
          brilho(p0, re * (e.voo ? 6.5 : 4.4), [0.30, 0.60, 1], (e.voo ? 0.85 : 0.50) * k);
          const n = maior(1, a.aneis[e.k].n), arco = menor(1.05, 0.74 * TAU / n) / GIRO[e.k]; let dur = arco;
          if (e.voo) dur = e.voo.tipo === 'sai' ? arco + (0.55 - arco) * suave(s / 0.5) : 0.55;
          const base = nR * amostras * 2; onde(a, e, -0.004, pa);
          for (let i = 0; i < amostras; i++) {
            const q = i / (amostras - 1), t = q * dur, o = (base + i * 2) * 10; onde(a, e, t, p0); onde(a, e, t + 0.01, pb);
            const tx = p0[0] - pb[0], ty = p0[1] - pb[1], tz = p0[2] - pb[2], l = Math.hypot(tx, ty, tz) || 1;
            for (let j = 0; j < 2; j++) dR.set([p0[0], p0[1], p0[2], tx / l, ty / l, tz / l, j * 2 - 1, q, k * (e.voo ? 1 : 0.85), conta * 1.5], o + j * 10);
          }
          nR++;
        }
      }
      // clarões, faíscas e poeira no ar
      claroes = claroes.filter(c => tempo - c.t0 < 0.7);
      for (const c of claroes) { const t = (tempo - c.t0) / 0.7; brilho(c.p, cam.esc * (0.16 + 0.42 * Math.sqrt(t)), [0.62, 0.82, 1], (1 - t) * (1 - t) * 1.1 * c.f); }
      fagulhas = fagulhas.filter(f => tempo - f.t0 < f.d);
      for (const f of fagulhas) { const t = tempo - f.t0, k = (1 - Math.exp(-3.5 * t)) / 3.5; brilho([0, 1, 2].map(i => f.p[i] + f.v[i] * k), cam.esc * 0.022, [0.7, 0.88, 1], (1 - t / f.d) * 0.9); }
      const L = cam.esc * 2.6;
      for (let i = 0; i < 46; i++) { const h = (n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }, t = tempo * 0.03 + h(4) * 10; brilho([(h(1) - 0.5 + 0.04 * Math.sin(t * 3 + i)) * 2 * L, ((h(2) + t * 0.09) % 1) * L * 1.25, (h(3) - 0.5 + 0.04 * Math.cos(t * 2.3 + i)) * 2 * L], cam.esc * (0.010 + 0.016 * h(5)), [0.86, 0.93, 1], 0.16 + 0.20 * h(6)); }
    }
    const envia = (b, d, n) => { if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, n); };

    const LUZ = new Float32Array(9);
    function usar(nome, esp) {
      const q = P[nome], u = q.u; gl.useProgram(q.p);
      if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, VP); if (u.uOlho) gl.uniform3fv(u.uOlho, cam.olho); if (u.uLuz) gl.uniformMatrix3fv(u.uLuz, false, LUZ); if (u.uContra) gl.uniform3fv(u.uContra, contra);
      if (u.uTela) gl.uniform2f(u.uTela, canvas.width, canvas.height); if (u.uPx) gl.uniform1f(u.uPx, canvas.height / 2 / FOV); if (u.uEsc) gl.uniform1f(u.uEsc, cam.esc); if (u.uEspelho) gl.uniform1f(u.uEspelho, esp || 1);
      if (u.uDir) gl.uniform3fv(u.uDir, cam.dir); if (u.uSobe) gl.uniform3fv(u.uSobe, cam.sobe);
      return u;
    }
    let contra = [0, 0, 1];
    function solidos(esp) {
      gl.disable(gl.BLEND); gl.depthMask(true);
      if (nE) { const u = usar('esfera', esp); gl.uniform1f(u.uBrasa, 0.85 + 1.4 * brasa); gl.bindVertexArray(M.vE); gl.drawElementsInstanced(gl.TRIANGLES, M.ico, gl.UNSIGNED_SHORT, 0, nE); }
    }
    function transparentes(esp) {
      gl.enable(gl.BLEND); gl.depthMask(false); gl.disable(gl.CULL_FACE);
      if (nA) { usar('anel', esp); gl.bindVertexArray(M.vA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, M.tira, nA); }
      if (nR) { usar('rastro', esp); gl.bindVertexArray(M.vR); gl.drawElements(gl.TRIANGLES, nR * (AMOSTRAS - 1) * 6, gl.UNSIGNED_SHORT, 0); }
      if (nB) { usar('brilho', esp); gl.bindVertexArray(M.vB); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nB); }
      gl.enable(gl.CULL_FACE);
    }
    let brasa = 0;
    const at = new Float32Array(48), atC = new Float32Array(48);
    function desenhar() {
      medir(); juntar();
      const principal = atomos.find(a => a.solo && a.vidaAlvo), f = suave(cam.plano.v);
      brasa = principal ? principal.pulso : 0; clarear *= 0.96;
      const LZ = norma(soma3(cam.dir, -0.66, cam.sobe, 0.62, cam.tras, 0.70)), LX = norma(cruz(cam.sobe, LZ)), LY = cruz(LZ, LX); LUZ.set([...LX, ...LY, ...LZ]); contra = norma(soma3(cam.dir, 0.80, cam.sobe, 0.22, cam.tras, -0.56));
      envia(M.bE, dE, nE * 12); envia(M.bA, dA, nA * 16); envia(M.bB, dB, nB * 8); envia(M.bR, dR, nR * AMOSTRAS * 20);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      const tom = principal ? principal.tom : TOM.zero;
      // fundo
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); let u = usar('fundo');
      const c0 = projetar(cam.alvo); gl.uniform2f(u.uCentro, c0[0] / larg * 2 - 1, 1 - c0[1] / alt * 2); gl.uniform1f(u.uAsp, larg / alt); gl.uniform3fv(u.uTom, tom); gl.uniform1f(u.uClarao, clarear * 0.5);
      gl.bindVertexArray(M.vazio); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
      // reflexo no piso polido
      if (espelhar && f < 0.85 && (modo === 'um' || fila.linhas === 1)) { gl.frontFace(gl.CW); solidos(-1); transparentes(-1); gl.frontFace(gl.CCW); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); }
      piso(principal, tom, f);
      // átomo
      solidos(1);
      gl.enable(gl.BLEND); gl.depthMask(false);
      for (const a of atomos) {
        const n = a.el.length, vida = limita(a.vida.v, 0, 1); if (!n || a.raioAtual < 0.02 || vida < 0.05) continue;
        u = usar('nuvem'); const k = a.aneis.map(r => r.n), t = k.reduce((s, x) => s + x, 0) || 1; gl.uniform4f(u.uR, a.aneis[0].r, a.aneis[1].r, a.aneis[2].r, a.aneis[3].r); gl.uniform4f(u.uCum, k[0] / t, (k[0] + k[1]) / t, (k[0] + k[1] + k[2]) / t, 1);
        gl.uniform3f(u.uC, a.x, a.y, a.z); gl.uniform1f(u.uT, relogio); gl.uniform1f(u.uTam, 0.030 * cam.esc * canvas.height / 2 / FOV); gl.uniform1f(u.uAlfa, 0.34 * vida * (1 - 0.85 * f));
        gl.bindVertexArray(M.vP); gl.drawArrays(gl.POINTS, 0, menor(NPONTOS, a.solo ? 180 + n * 15 : 60 + n * 7));
      }
      transparentes(1);
      gl.bindVertexArray(M.vV);
      for (const a of atomos) {
        const vida = limita(a.vida.v, 0, 1); if (vida < 0.02) continue;
        u = usar('vidro');
        if (a.neutroA > 0.02) { gl.uniform4f(u.uE, a.x, a.y, a.z, raioVisual(a.Z, 0) * vida); gl.uniform4f(u.uTom, 0.93, 0.90, 0.82, a.neutroA * 0.34 * vida * (1 - f)); gl.uniform2f(u.uModo, 1, 0); gl.drawElements(gl.TRIANGLES, M.icoG, gl.UNSIGNED_SHORT, 0); }
        if (a.raioAtual > 0.02) { gl.uniform4f(u.uE, a.x, a.y, a.z, a.raioAtual * 1.004); gl.uniform4f(u.uTom, a.tom[0], a.tom[1], a.tom[2], vida * (1 - 0.86 * f)); gl.uniform2f(u.uModo, 0, a.pulso); gl.drawElements(gl.TRIANGLES, M.icoG, gl.UNSIGNED_SHORT, 0); }
      }
      gl.depthMask(true); gl.bindVertexArray(null);
    }
    function piso(a, tom, f) {
      gl.enable(gl.BLEND); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
      const u = usar('piso'), um = modo === 'um', prato = um ? cam.fit * 1.85 : 0, ang = -0.10 * (1 - f), rd = norma(soma3(cam.dir, Math.cos(ang), [cam.tras[0], 0, cam.tras[2]], Math.sin(ang) / (Math.hypot(cam.tras[0], cam.tras[2]) || 1), [0, 0, 0], 0));
      let n = 0; for (const x of atomos) { if (n >= 12) break; at.set([x.x, x.z, x.piso ? 0 : x.raioAtual, limita(x.vida.v, 0, 1)], n * 4); atC.set([x.tom[0], x.tom[1], x.tom[2], 1], n * 4); n++; }
      gl.uniform1f(u.uLado, maior(cam.esc * 9, larg / cam.pxu * 3)); gl.uniform4fv(u.uAt, at); gl.uniform4fv(u.uAtC, atC); gl.uniform1i(u.uN, n); gl.uniform3fv(u.uTom, tom); gl.uniform1f(u.uPrato, prato); gl.uniform1f(u.uFosco, um ? 0.92 : 0.955); const fo = Math.hypot(LUZ[6], LUZ[8]) || 1; gl.uniform2f(u.uFoco, -LUZ[6] / fo, -LUZ[8] / fo);
      gl.uniform2f(u.uPoca, um ? cam.fit * 2.5 : maior(fila.larg * 0.62, cam.esc * 2), um ? cam.fit * 2.5 : cam.esc * 1.7); gl.uniform4f(u.uRegua, um ? 1 : 0, rd[0], rd[2], 0);
      gl.uniform2f(u.uNeutro, a ? raioVisual(a.Z, 0) : 0, a ? a.neutroA : 0);
      const t = (tempo - onda.t0) / 1.25; gl.uniform2f(u.uOnda, onda.r + 1.5 * cam.fit * (1 - Math.pow(1 - limita(t, 0, 1), 2.2)), um && t < 1 ? Math.pow(1 - t, 1.6) * 0.8 : 0);
      gl.bindVertexArray(M.vQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (um) {
        const r = usar('rotulo'), h = maior(0.115 * cam.esc, 17 / cam.pxu), longe = norma([-cam.tras[0], 0, -cam.tras[2]]), estica = limita(1 / maior(0.2, Math.sin(cam.vista)), 1, 2.1), lat = [rd[2], 0, -rd[0]], lado = lat[0] * longe[0] + lat[2] * longe[2] > 0 ? -1 : 1;
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(r.uTex, 0); gl.uniform3fv(r.uDir, cam.dir); gl.uniform3f(r.uSobe, longe[0], 0, longe[2]);
        const apertado = 0.5 * cam.pxu < h * cam.pxu * 2.9;
        for (let i = 0; i < 6; i++) {
          const v = (i + 1) * 0.5, al = suave((prato * 0.97 - v) / (cam.fit * 0.12)) * (apertado && i % 2 === 0 ? 0 : 1); if (al < 0.02) continue;
          const d = 0.085 * cam.esc + h * estica * 0.55; gl.uniform3f(r.uPos, rd[0] * v + lat[0] * lado * d, 0, rd[2] * v + lat[2] * lado * d); gl.uniform2f(r.uTam, h * 512 / 96, h * estica); gl.uniform4f(r.uRec, 0, i / 6, 1, 1 / 6); gl.uniform1f(r.uAlfa, al * 0.78);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
      gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST);
    }

    /* ---------- relógio ---------- */
    let ultimo = 0, vivo = true, manual = false, quadros = [], cb = () => {};
    function avancar(dt) {
      tempo += dt; if (!pausado) relogio += dt;
      camera(dt); for (const a of atomos) a.passo(dt); atomos = atomos.filter(a => a.vidaAlvo || a.vida.v > 0.02); primeira = false;
    }
    function quadro(t) {
      requestAnimationFrame(quadro); if (!vivo || manual) return;
      const bruto = (t - ultimo) / 1000; ultimo = t; const dt = limita(bruto, 0.001, 0.05);
      avancar(dt); desenhar(); cb();
      // se a placa não acompanha, desenha em menos pixels
      if (bruto < 0.12 && !document.hidden) { quadros.push(bruto); if (quadros.length >= 50) { quadros.sort((a, b) => a - b); if (quadros[25] > 0.0225 && escala[modo] > 0.62) escala[modo] *= 0.86; quadros = []; } }
    }

    /* ---------- mão da pessoa ---------- */
    let arrasto = null; const dedos = new Map(); let pinca = 0;
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); arrasto = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, andou: 0, t: e.timeStamp }; cam.yawV = cam.pitchV = 0; pinca = 0; });
    canvas.addEventListener('pointermove', e => {
      if (!dedos.has(e.pointerId)) { if (opcoes.aoPassar) opcoes.aoPassar(e.offsetX, e.offsetY); return; }
      dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (dedos.size === 2) { const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinca) zoom(d / pinca); pinca = d; if (arrasto) arrasto.andou = 99; return; }
      if (!arrasto) return;
      const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y, dt = maior(0.004, (e.timeStamp - arrasto.t) / 1000); arrasto.andou += Math.hypot(dx, dy); if (arrasto.andou < 5) return;
      cam.yaw -= dx * 0.0062; cam.pitch += dy * 0.0050; cam.yawV = limita(-dx * 0.0062 / dt, -5, 5) * 0.6; cam.pitchV = limita(dy * 0.0050 / dt, -3, 3) * 0.5; Object.assign(arrasto, { x: e.clientX, y: e.clientY, t: e.timeStamp });
    });
    const solta = e => { if (!dedos.has(e.pointerId)) return; dedos.delete(e.pointerId); if (arrasto && arrasto.andou < 5 && e.type === 'pointerup' && opcoes.aoTocar) opcoes.aoTocar(e.offsetX, e.offsetY); if (arrasto && e.timeStamp - arrasto.t > 90) cam.yawV = cam.pitchV = 0; if (!dedos.size) arrasto = null; pinca = 0; };
    canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta);
    const zoom = k => { cam.zoomAlvo = limita(cam.zoomAlvo * k, 0.6, 2.4); };
    canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0011)); }, { passive: false });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); vivo = false; });
    canvas.addEventListener('webglcontextrestored', () => { P = {}; tex = null; montar(); vivo = true; });

    montar(); medir();
    if (document.fonts && document.fonts.load) document.fonts.load('500 62px Manrope').then(() => { if (vivo) numeros(); }).catch(() => {});
    requestAnimationFrame(t => { ultimo = t; quadro(t); });

    /* ---------- o que o app usa ---------- */
    const sair = () => { for (const a of atomos) a.vidaAlvo = 0; };
    return {
      explorar(Z, q, como, escolhido) {
        let a = atomos.find(x => x.solo && x.vidaAlvo);
        if (modo !== 'um' || !a) { sair(); modo = 'um'; quadros = []; cam.zoomAlvo = 1; a = new Atomo(Z, q, { solo: true, atraso: atomos.length ? 0.16 : 0 }); atomos.push(a); }
        else a.definir(Z, q, como || 'troca', escolhido);
      },
      fileira(itens, o) {
        o = o || {}; sair(); modo = 'fila'; quadros = []; cam.zoomAlvo = 1; cam.planoAlvo = 0;
        if (!itens.length) { fila = { larg: 4, alto: 2, linhas: 1, frente: 0.5, atomos: [] }; return; }
        // em tela estreita, prateleiras: todos na mesma distância, para o tamanho poder ser comparado
        const uw = maior(120, larg - margem.esq - margem.dir), uh = maior(120, alt - margem.topo - margem.base), estreita = uw / uh < 1.05 && itens.length > 3, cols = estreita ? (o.pares ? 2 : Math.ceil(itens.length / 2)) : itens.length;
        let R = itens.map(i => maior(raioVisual(i.Z, i.q), 0.16)); const medio = R.reduce((s, x) => s + x, 0) / R.length; if (o.iguais) R = R.map(() => maior(...R));
        const vao = o.vao || (estreita ? 0.3 : 0.42), linhas = Math.ceil(itens.length / cols), novos = []; let folga = estreita ? 0.55 : 0.75, fileiras, L, H, pxu;
        const distribuir = () => { fileiras = []; for (let l = 0; l < linhas; l++) { const r = R.slice(l * cols, l * cols + cols); fileiras.push({ r, w: r.reduce((s, x) => s + maior(x * 2, folga), 0) + vao * (r.length - 1), h: maior(...r) * 2 }); }
          L = maior(...fileiras.map(f => f.w)); H = fileiras.reduce((s, f) => s + f.h, 0); pxu = linhas > 1 ? menor(uw * 0.94 / L, (uh - (linhas - 1) * 80) / H) : menor(uw * 0.94 / (L + 0.3), uh * 0.80 / (H + 0.25)); };
        distribuir(); for (let v = 0; v < 2; v++) { folga = maior(folga, (o.legenda || 86) / pxu - vao); distribuir(); }     // nenhuma legenda encosta na outra
        const legenda = linhas > 1 ? 80 / pxu : 0;
        let y = 0; for (let l = linhas - 1; l >= 0; l--) { fileiras[l].y = y; y += fileiras[l].h + legenda; }
        itens.forEach((it, i) => {
          const f = fileiras[Math.floor(i / cols)], k = i % cols, antes = f.r.slice(0, k).reduce((s, x) => s + maior(x * 2, folga) + vao, 0);
          novos.push(new Atomo(it.Z, it.q, { x: -f.w / 2 + antes + maior(f.r[k], folga / 2), piso: f.y, atraso: 0.12 + i * 0.07, raioFixo: o.iguais ? medio : 0 }));
        });
        atomos.push(...novos); fila = { larg: L + 0.3, alto: y - legenda + 0.25, linhas, frente: linhas > 1 ? 0 : maior(...R) * 0.74, atomos: novos };
      },
      revelar() { for (const a of atomos) if (a.vidaAlvo && a.raioFixo) { a.raioFixo = 0; a.alvo = a.alvoR(); a.pulso = 1; } },
      recusar() { const a = atomos.find(x => x.solo && x.vidaAlvo); if (a) a.recusar(); },
      plano(v) { cam.planoAlvo = v ? 1 : 0; if (v) cam.zoomAlvo = 1; },
      pausar(v) { pausado = v; },
      margens(m) { margem = m; },
      zoom, girar(x, y) { cam.yaw += x; cam.pitch += y; },
      /* pontos de apoio para as legendas em HTML */
      legendas() { return modo !== 'fila' ? [] : fila.atomos.map(a => [projetar([a.x, a.piso + maior(a.R.v, 0.16), 0])[0], projetar([a.x, a.piso, fila.frente])[1]]); },
      letras() {
        const a = atomos.find(x => x.solo && x.vidaAlvo), f = suave((cam.plano.v - 0.6) / 0.4); if (!a || f <= 0) return null;
        const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), an = 2.32, dx = Math.cos(an) * cy - Math.sin(an) * sy, dz = -Math.cos(an) * sy - Math.sin(an) * cy;
        return { f, itens: a.aneis.filter(r => r.k < a.camadas).map(r => ({ k: r.k, n: r.n, p: projetar([a.x + dx * r.r, a.y, a.z + dz * r.r]) })) };
      },
      eletronEm(x, y) {
        const a = atomos.find(q => q.solo && q.vidaAlvo); if (modo !== 'um' || !a) return null; let m = null, d = 20;
        for (const e of a.el) { if (e.fora || e.voo) continue; onde(a, e, 0, p0); const s = projetar(p0), k = Math.hypot(s[0] - x, s[1] - y); if (k < d) { d = k; m = e; } } return m;
      },
      atomoEm(x, y) { if (modo !== 'fila') return -1; let m = -1, z = 1e9; fila.atomos.forEach((a, i) => { const c = projetar([a.x, a.y, a.z]); if (Math.hypot(c[0] - x, c[1] - y) < maior(a.R.v * (alt / 2) / (FOV * c[2]), 24) && c[2] < z) { z = c[2]; m = i; } }); return m; },
      aoQuadro(f) { cb = f; },
      ajuste: { manual(v) { manual = v; }, passo(dt, n) { for (let i = 0; i < (n || 1); i++) avancar(dt); desenhar(); cb(); }, gl, cam, get escala() { return escala[modo]; }, set escala(v) { escala[modo] = v; }, espelho(v) { espelhar = v; }, get atomos() { return atomos; } }
    };
  }
  window.criarCena = criarCena;
})();
