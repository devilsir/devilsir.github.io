/* Cena 3D em WebGL2 puro. Os domínios (ligações e pares livres) são molas numa esfera: a forma nasce da repulsão entre eles. */
(function () {
  'use strict';
  const S = window.CenaShaders, Q = window.Quimica, TAU = Math.PI * 2;
  const menor = Math.min, maior = Math.max, limita = (v, a, b) => maior(a, menor(b, v));
  const suave = t => { t = limita(t, 0, 1); return t * t * (3 - 2 * t); };
  const segue = (v, alvo, k, dt) => v + (alvo - v) * (1 - Math.exp(-k * dt));
  const norma = Q.norma, ponto = Q.ponto, soma = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], vez = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mistura = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const entre = (a, b) => Math.acos(limita(ponto(a, b), -1, 1));
  const mola = v => ({ v, d: 0 });
  function puxa(m, alvo, rig, freio, dt) { for (let r = dt; r > 1e-6; r -= 1 / 120) { const h = menor(r, 1 / 120); m.d += ((alvo - m.v) * rig - m.d * freio) * h; m.v += m.d * h; } }
  const quat = (e, a) => { const s = Math.sin(a / 2); return [e[0] * s, e[1] * s, e[2] * s, Math.cos(a / 2)]; };
  const vezes = (a, b) => { const q = [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], l = Math.hypot(...q); return q.map(x => x / l); };
  const roda = (q, v) => { const t = vez(cruz(q, v), 2), u = cruz(q, t); return [v[0] + q[3] * t[0] + u[0], v[1] + q[3] * t[1] + u[1], v[2] + q[3] * t[2] + u[2]]; }, volta = q => [-q[0], -q[1], -q[2], q[3]];
  const rumo = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = d < 0 ? -1 : 1, q = a.map((x, i) => x + (b[i] * s - x) * t), l = Math.hypot(...q); return q.map(x => x / l); };
  const linear = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
  const PAPEL = { ocre: '#7c4a14', ameixa: '#74406a', petroleo: '#1c6272', anil: '#404d92', vinho: '#87333f', neutro: '#5b5450' };
  const LATAO = [0.96, 0.66, 0.30], CREME = [1, 0.95, 0.86], OURO = [1.0, 0.62, 0.10];
  const LETRAS = Object.keys(Q.ELEMENTOS), cores = {}; for (const k of LETRAS) cores[k] = linear(Q.ELEMENTOS[k].cor);
  const raio = el => 0.235 + 0.27 * Q.ELEMENTOS[el].cov / 100, comprido = pm => pm / 100 * 1.28, ESTREIA = 0.55;
  function combina(n, custo) {                                       // melhor troca de lugares entre até seis domínios
    let melhor = 1e9, fica = null; const p = [], usado = []; (function tenta(i, c) { if (c >= melhor) return; if (i === n) { melhor = c; fica = p.slice(); return; } for (let j = 0; j < n; j++) if (!usado[j]) { usado[j] = true; p[i] = j; tenta(i + 1, c + custo(i, j)); usado[j] = false; } })(0, 0); return { ordem: fica, custo: melhor };
  }

  function criarCena(canvas, op) {
    op = op || {}; const som = op.aoSom || (() => {});
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
    let P = {}, M = {}, larg = 1, alt = 1, VP = new Float32Array(16), escala = 1, fixo = null, margem = { esq: 0, dir: 0, topo: 0, base: 0 };
    let tempo = 0, relogio = 0, movendo = true, acordado = 6, primeira = true;
    const cam = { fov: 0.20, dir: [1, 0, 0], sobe: [0, 1, 0], tras: [0, 0, 1], olho: [0, 3, 15], pxu: 100, mx: 0, my: 0 };

    /* ---------- estado do modelo ---------- */
    const ALTURA = 2.55; let C = [0, ALTURA, 0], dom = [], soltos = [], conta = [], mol = null, fase = 'livre', arcos = [], agenda = [], casas = [];
    const eu = { el0: 'C', el1: 'C', t: 1, R: mola(0.4), pulso: 0, est: mola(0) }, papel = [mola(0), mola(0), mola(0)], esc = mola(1), inteiro = { base: [0, 0, 0, 1], alvo: [0, 0, 0, 1], mao: [0, 0, 0, 1], q: [0, 0, 0, 1], vx: 0, vy: 0, volta: false };
    const mostra = { angulos: 0, poliedro: 0, polar: 0, fantasma: 0, contorno: 0 }, quer = { angulos: 1, poliedro: 0, polar: 0, fantasma: 0, contorno: 0 }; let inicioPolar = 0; const resul = [mola(0), mola(0), mola(0)], C_pap = [0, 0, 0];
    const em = (s, f) => agenda.push({ em: tempo + s, f });

    function novo(casa, u) { const lig = casa.tipo === 'lig'; return { tipo: casa.tipo, casa, u: u.slice(), v: [0, 0, 0], el0: casa.el, el1: casa.el, t: 1, L: mola(lig ? casa.L : 0), R: mola(lig ? raio(casa.el) : 0), haste: mola(0), S: mola(0), Salvo: 1, voo: null, nasce: 0, est: mola(0), pulso: 0, ordem: 0, eletrons: 0 }; }
    const ladoDe = (u, k) => soma(C, roda(inteiro.q, u), k * esc.v);
    function lugar(d) { return ladoDe(d.u, d.L.v); }
    function chegar(d, s) {
      d.nasce = tempo + s; const w = roda(inteiro.q, d.u), de = [w[0] * 5 + (w[0] < 0 ? -2.2 : 2.2), w[1] * 2.5 + 2.6, w[2] * 3 + 2.5]; d.voo = { t0: tempo + s, de: soma(C, de, 1), dur: 0.62 }; d.haste = mola(0);
      em(s + 0.62, () => { if (!dom.includes(d)) return; d.voo = null; d.est.d = -5.5; d.pulso = 0.8; eu.est.d += 1.6; som('encaixa', d.casa.d || 120); for (const o of dom) if (o !== d) { const t = afasta(o.u, d.u); o.v = soma(o.v, t, 0.9); } });
    }
    function inflar(d, s) { d.nasce = tempo + s; d.S = mola(0); d.Salvo = 1; em(s, () => som('sopra')); em(s + 0.34, () => { for (const o of dom) if (o !== d) o.v = soma(o.v, afasta(o.u, d.u), 0.8); }); }
    function partir(d) {
      if (d.tipo === 'par') { d.Salvo = 0; d.saindo = tempo; soltos.push({ par: d }); return; } if (d.voo && tempo < d.voo.t0) return;
      const p = d.voo ? noAr(d) : lugar(d), w = roda(inteiro.q, d.u); soltos.push({ p, v: [w[0] * 2.6 + (w[0] < 0 ? -1.2 : 1.2), 1.6 + w[1] * 1.5, w[2] * 1.5 - 0.6], r: d.R.v * esc.v, el: d.el1, t0: tempo, k: 1 }); som('solta');
    }
    const afasta = (a, b) => { const c = ponto(a, b), t = soma(vez(a, c), b, -1), l = Math.hypot(...t); return l < 1e-4 ? [0, 0, 0] : vez(t, 1 / l); };

    /* ---------- trocar de molécula ---------- */
    function preparar(m) {
      const s = Q.montagem(m); return s.map((c, i) => ({ ...c, i, L: c.tipo === 'lig' ? maior(comprido(c.d), raio(m.c) + raio(c.el) + 0.18) : 0 }));
    }
    function alvoEscala() { const r = maior(...casas.map(c => c.tipo === 'lig' ? c.L + raio(c.el) : raio(mol.c) + 1.0), 1.5); return Math.pow(1.92 / r, 0.9); }
    function montar(m, o) {
      o = o || {}; const antes = mol; mol = m; agenda = agenda.filter(a => a.fica); casas = preparar(m); arcos = (m.id === 'chcl3' ? [[1, 3]] : Q.ARCOS[m.chave]).map(([a, b, r]) => [casas[a], casas[b], r]);
      const [g, inc] = Q.VISTA[m.chave]; inteiro.alvo = vezes(quat([1, 0, 0], inc * Q.GRAU * 0.6), quat([0, 1, 0], g * Q.GRAU)); if (!antes) inteiro.base = inteiro.alvo; inteiro.volta = true; inteiro.vx = inteiro.vy = 0;
      if (eu.el1 !== m.c) { eu.el0 = eu.t < 0.5 ? eu.el0 : eu.el1; eu.el1 = m.c; eu.t = antes ? 0 : 1; eu.pulso = 0.6; } if (!antes) eu.R = mola(raio(m.c));
      const cor = linear(PAPEL[Q.ARRANJOS[m.n].cor]); cor.forEach((c, i) => { C_pap[i] = c; if (!antes) papel[i] = mola(c); }); inicioPolar = tempo + 0.7;
      for (const d of dom) if (d.voo) { d.voo = null; d.haste.v = maior(d.haste.v, 0.6); }
      if (o.so) { dom.forEach(partir); dom = []; return; }
      const n = maior(dom.length, casas.length), pares = combina(n, (i, j) => { const d = dom[i], c = casas[j]; if (!d || !c) return 3; const a = entre(d.u, c.dir); return a * a + (d.tipo !== c.tipo ? 4 : c.el !== d.el1 ? 0.6 : 0); }).ordem, fica = []; let ordem = 0;
      pares.forEach((j, i) => {
        const d = dom[i], c = casas[j]; if (d && c && d.tipo === c.tipo) { d.casa = c; if (c.el && c.el !== d.el1) { d.el0 = d.el1; d.el1 = c.el; d.t = 0; d.pulso = 0.5; } fica.push(d); return; }
        if (d) partir(d); if (!c) return; const x = novo(c, d ? d.u : c.dir), atraso = (antes || o.espera ? 0.06 : 0.35) + (o.espera || 0) + 0.13 * ordem++; x.ordem = ordem; if (c.tipo === 'lig') chegar(x, atraso); else inflar(x, atraso + (d ? 0.12 : 0)); fica.push(x);
      });
      dom = fica; if (!antes) esc.v = alvoEscala();
    }
    /* na fase "junta" os domínios ficam apertados de um lado só */
    const FRENTE = norma([0.25, 0.75, 0.62]);
    function destino(c) { if (fase !== 'junta' || casas.length < 2) return c.dir; const f = roda(volta(inteiro.alvo), FRENTE), a = entre(c.dir, f), t = afasta(c.dir, f), e = Math.hypot(...t) < 0.5 ? norma(cruz(f, [0.3, 0.2, 0.9])) : norma(soma(t, f, -ponto(t, f))); return soma(vez(f, Math.cos(a * 0.52)), e, Math.sin(a * 0.52)); }

    /* ---------- repulsão ---------- */
    let puxado = null, trocou = 0, mexeu = 0;
    function forcas(dt) {
      const n = dom.length; if (!n) return; if (puxado) mexeu = tempo; const w = fase === 'livre' ? suave((tempo - mexeu - 0.55) / 1.1) : 0, alvo = dom.map(d => destino(d.casa)), vale = dom.map(d => tempo >= d.nasce);
      for (let r = dt; r > 1e-6; r -= 1 / 120) {
        const h = menor(r, 1 / 120), f = dom.map(() => [0, 0, 0]), K = puxado ? 70 : 42 * (1 - 0.9 * w), casaK = puxado ? 5 : 24 + 60 * w;
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (!vale[i] || !vale[j]) continue; const q = entre(alvo[i], alvo[j]), a = entre(dom[i].u, dom[j].u); let k = (q - a) * K; if (a < 0.9) k += (0.9 - a) * 160 * (1 - 0.8 * w); f[i] = soma(f[i], afasta(dom[i].u, dom[j].u), k); f[j] = soma(f[j], afasta(dom[j].u, dom[i].u), k); }
        for (let i = 0; i < n; i++) {
          const d = dom[i]; if (!vale[i]) { continue; } let F = f[i]; F = soma(F, afasta(d.u, alvo[i]), -casaK * entre(d.u, alvo[i])); let c = 7.2;
          if (d === puxado && d.alvo) { const a = entre(d.u, d.alvo); F = soma(vez(F, 0.12), afasta(d.u, d.alvo), -420 * a); c = 34; }
          d.v = soma(d.v, F, h); d.v = vez(d.v, Math.exp(-c * h)); d.v = soma(d.v, d.u, -ponto(d.v, d.u)); d.u = norma(soma(d.u, d.v, h));
        }
      }
      /* iguais podem trocar de posto: é o que acontece quando alguém puxa um átomo até o lugar do outro */
      if (puxado && tempo > trocou + 0.12) { trocou = tempo; arrumar(dom.filter(d => d.tipo === puxado.tipo && d.el1 === puxado.el1), 0.35); }
    }
    function arrumar(g, folga) {
      if (g.length < 2) return; const cs = g.map(d => d.casa), custo = (i, j) => { const a = entre(g[i].u, cs[j].dir); return a * a; }, atual = g.reduce((s, _, i) => s + custo(i, i), 0), m = combina(g.length, custo); if (m.custo < atual - folga) g.forEach((d, i) => { d.casa = cs[m.ordem[i]]; });
    }
    const donoDe = c => dom.find(d => d.casa === c);
    function noAr(d) { const w = d.voo, t = limita((tempo - w.t0) / w.dur, 0, 1), k = t * t * (1.9 - 0.9 * t), f = lugar(d), p = mistura(w.de, f, k); p[1] += Math.sin(Math.PI * k) * 0.35; return p; }

    /* ---------- placa de vídeo ---------- */
    function compilar(nome) {
      const p = gl.createProgram(), s = []; for (const [t, src] of [[gl.VERTEX_SHADER, S[nome].vs], [gl.FRAGMENT_SHADER, S[nome].fs]]) { const h = gl.createShader(t); gl.shaderSource(h, src.replace(/\/\/.*$/gm, '')); gl.compileShader(h); gl.attachShader(p, h); s.push(h); } gl.linkProgram(p); return { p, s, nome };
    }
    function conferir(q) { if (!gl.getProgramParameter(q.p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(q.nome + ': ' + q.s.map(h => gl.getShaderInfoLog(h)).join(' ') + gl.getProgramInfoLog(q.p)); const u = {}, n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(q.p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(q.p, a.name); } return { p: q.p, u }; }
    function malha(verts, comp, idx) { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, comp, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); gl.bindVertexArray(null); return { v, n: idx.length }; }
    function esfera(a, b) { const v = [], x = []; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) { const p = Math.PI * i / a, q = TAU * j / b; v.push(Math.sin(p) * Math.cos(q), Math.cos(p), Math.sin(p) * Math.sin(q)); if (i < a && j < b) { const k = i * (b + 1) + j; x.push(k, k + 1, k + b + 1, k + 1, k + b + 2, k + b + 1); } } return malha(v, 3, x); }
    function tubo(a, b) { const v = [], x = [], anel = (t, r, c) => { const k = v.length / 4; for (let j = 0; j <= b; j++) v.push(t, TAU * j / b, r, c); return k; }, liga = (p, q) => { for (let j = 0; j < b; j++) x.push(p + j, p + j + 1, q + j, p + j + 1, q + j + 1, q + j); }; let ant = anel(0, 1, 0); for (let i = 1; i <= a; i++) { const n = anel(i / a, 1, 0); liga(ant, n); ant = n; } liga(anel(0, 0, -1), anel(0, 1, -1)); liga(anel(1, 1, 1), anel(1, 0, 1)); return malha(v, 4, x); }
    const MAXF = 24000; let fita = new Float32Array(MAXF * 7), nf = 0, alvoTela = null;
    function preparo() {
      const l = Object.keys(S).map(compilar); P = {}; for (const q of l) P[q.nome] = conferir(q);
      M = { bola: esfera(48, 64), conta: esfera(12, 16), tubo: tubo(18, 14), reto: tubo(1, 20), par: esfera(56, 48), vazio: gl.createVertexArray(), fita: { v: gl.createVertexArray(), b: gl.createBuffer() } };
      gl.bindVertexArray(M.fita.v); gl.bindBuffer(gl.ARRAY_BUFFER, M.fita.b); gl.bufferData(gl.ARRAY_BUFFER, fita.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); gl.bindVertexArray(null);
      M.letras = gl.createTexture(); letras(); alvoTela = null; gl.disable(gl.CULL_FACE); gl.depthFunc(gl.LEQUAL);
    }
    function letras() {
      const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 256); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = '600 92px "DM Sans", system-ui, sans-serif';
      LETRAS.forEach((l, i) => { const m = x.measureText(l), a = m.actualBoundingBoxAscent; x.fillText(l, (i % 8) * 128 + 64, (i >> 3) * 128 + 64 + a / 2 - (/[^A-Zbdhkl]/.test(l.slice(1)) ? 0 : 0)); });
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, M.letras); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0);
    }
    let amostras = 4;
    function telas(w, h) {
      if (alvoTela && alvoTela.w === w && alvoTela.h === h && alvoTela.a === amostras) return; if (alvoTela) { gl.deleteFramebuffer(alvoTela.ms); gl.deleteFramebuffer(alvoTela.fb); gl.deleteRenderbuffer(alvoTela.c); gl.deleteRenderbuffer(alvoTela.d); gl.deleteTexture(alvoTela.t); for (const k of ['papel', 'media', 'borrao']) { gl.deleteTexture(alvoTela[k].t); gl.deleteFramebuffer(alvoTela[k].fb); } }
      const n = menor(amostras, gl.getParameter(gl.MAX_SAMPLES)), T = { w, h, a: amostras, ms: gl.createFramebuffer(), fb: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer(), t: gl.createTexture() };
      gl.bindRenderbuffer(gl.RENDERBUFFER, T.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, T.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, T.c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.d);
      gl.bindTexture(gl.TEXTURE_2D, T.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.t, 0);
      for (const [nome, d, f] of [['papel', 4, gl.RGB10_A2], ['media', 4, gl.RGBA8], ['borrao', 16, gl.RGBA8]]) {
        const q = { w: Math.ceil(w / d), h: Math.ceil(h / d), t: gl.createTexture(), fb: gl.createFramebuffer() }; gl.bindTexture(gl.TEXTURE_2D, q.t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, q.w, q.h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.bindFramebuffer(gl.FRAMEBUFFER, q.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.t, 0); T[nome] = q;
      }
      alvoTela = T;
    }
    function medir() { const w = fixo ? fixo.w : canvas.clientWidth || 1, h = fixo ? fixo.h : canvas.clientHeight || 1, d = fixo ? fixo.d : menor(window.devicePixelRatio || 1, 1.5) * escala, W = Math.round(w * d), H = Math.round(h * d); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } larg = w; alt = h; }

    /* ---------- câmera ---------- */
    const zoom = { v: 1, a: 1 }, K = { l: mola(5), mx: mola(0), my: mola(0) };
    function camera(dt) {
      const uw = maior(140, larg - margem.esq - margem.dir), uh = maior(140, alt - margem.topo - margem.base), l = Math.log(menor(uw / 4.5, uh / 4.7)), mx = (margem.esq - margem.dir) / larg, my = (margem.base - margem.topo) / alt; zoom.v = segue(zoom.v, zoom.a, 9, dt);
      for (const [m, a] of [[K.l, l], [K.mx, mx], [K.my, my]]) if (primeira || fixo) { m.v = a; m.d = 0; } else puxa(m, a, 40, 12, dt);
      const pitch = 0.17, pxu = Math.exp(K.l.v) * zoom.v, D = (alt / 2) / (cam.fov * pxu), t = [0, Math.sin(pitch), Math.cos(pitch)], r = [1, 0, 0], u = cruz(t, r), o = soma([0, ALTURA, 0], t, D), n = maior(0.1, D * 0.2), f = D * 4 + 40, e = 1 / cam.fov, asp = larg / alt, pt = a => -ponto(a, o);
      const A = [e / asp, 0, 0, 0, 0, e, 0, 0, -K.mx.v, -K.my.v, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0], B = [r[0], u[0], t[0], 0, r[1], u[1], t[1], 0, r[2], u[2], t[2], 0, pt(r), pt(u), pt(t), 1];
      for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) VP[i * 4 + k] = A[k] * B[i * 4] + A[4 + k] * B[i * 4 + 1] + A[8 + k] * B[i * 4 + 2] + A[12 + k] * B[i * 4 + 3]; Object.assign(cam, { olho: o, dir: r, sobe: u, tras: t, pxu, mx: K.mx.v, my: K.my.v });
    }
    const proj = p => { const m = VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * 0.5 + 0.5) * larg, (0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * 0.5) * alt, w]; };
    const raioDaTela = (x, y) => norma(soma(soma(vez(cam.dir, (x / larg * 2 - 1 - cam.mx) * cam.fov * larg / alt), cam.sobe, (1 - y / alt * 2 - cam.my) * cam.fov), cam.tras, -1));

    /* ---------- passo ---------- */
    function avancar(dt) {
      tempo += dt; if (movendo) relogio += dt; medir(); camera(dt);
      const pronta = agenda.filter(a => tempo >= a.em); agenda = agenda.filter(a => tempo < a.em); pronta.forEach(a => a.f());
      if (!arrasto || arrasto.d) { const f = Math.exp(-2.6 * dt); if (Math.abs(inteiro.vx) + Math.abs(inteiro.vy) > 0.002) girar(inteiro.vx * dt, inteiro.vy * dt); inteiro.vx *= f; inteiro.vy *= f; if (inteiro.volta) inteiro.mao = rumo(inteiro.mao, [0, 0, 0, 1], 1 - Math.exp(-5 * dt)); }
      inteiro.base = rumo(inteiro.base, inteiro.alvo, 1 - Math.exp(-5 * dt)); inteiro.q = vezes(vezes(inteiro.mao, quat([0, 1, 0], 0.34 * Math.sin(relogio * 0.42))), inteiro.base);
      C = [0, ALTURA + 0.045 * Math.sin(relogio * 0.9), 0]; if (mol) puxa(esc, alvoEscala(), 40, 11, dt); for (const d of dom) if (d.voo || tempo < d.nasce + 0.1) mexeu = tempo; papel.forEach((m, i) => puxa(m, C_pap[i], 14, 7.5, dt)); forcas(dt);
      eu.t = menor(1, eu.t + dt * 2.2); eu.pulso *= Math.exp(-3.5 * dt); puxa(eu.R, mol ? raio(mol.c) : 0.4, 110, 11, dt); puxa(eu.est, 0, 190, 11, dt);
      for (const d of dom) {
        if (tempo < d.nasce) continue; d.t = menor(1, d.t + dt * 2.2); d.pulso *= Math.exp(-3.5 * dt); puxa(d.est, 0, 210, 11, dt); puxa(d.haste, 1, 90, 15, dt);
        if (d.tipo === 'lig') { puxa(d.L, d.casa.L, 80, 12, dt); puxa(d.R, raio(d.el1), 110, 12, dt); } else puxa(d.S, d.Salvo, 85, 9, dt);
      }
      for (const s of soltos) if (s.par) { puxa(s.par.S, 0, 120, 24, dt); s.fim = s.par.S.v < 0.02; } else {
        s.v[1] -= 9.5 * dt; s.p = soma(s.p, s.v, dt); if (s.p[1] < s.r) { s.p[1] = s.r; if (s.v[1] < -1.2) som('quica', -s.v[1]); s.v[1] = Math.abs(s.v[1]) < 0.7 ? 0 : -s.v[1] * 0.46; s.v[0] *= 0.93; s.v[2] *= 0.93; } const i = tempo - s.t0; s.k = 1 - suave((i - 1.5) / 0.5); s.fim = i > 2.05;
      }
      soltos = soltos.filter(s => !s.fim);
      for (const c of conta) { if (c.vai) { c.t = menor(1, c.t + dt / 0.75); if (c.t >= 1) { c.fim = true; if (c.vai.tipo === 'par') c.vai.eletrons = menor(2, c.vai.eletrons + 1); } } c.k = segue(c.k, 1, 7, dt); } conta = conta.filter(c => !c.fim);
      for (const k in mostra) mostra[k] = segue(mostra[k], quer[k], quer[k] ? 5 : 9, dt); const r = somaSetas(); r.forEach((v, i) => puxa(resul[i], v, 46, 9, dt)); primeira = false;
    }
    /* setas: do átomo que puxa menos para o que puxa mais */
    const puxao = d => Q.ELEMENTOS[d.el1].en - Q.ELEMENTOS[mol.c].en, acesa = d => mostra.polar > 0.02 ? suave((tempo - inicioPolar - d.casa.i * 0.32) / 0.4) : 0;
    function somaSetas() { let s = [0, 0, 0]; if (mol && quer.polar) for (const d of dom) if (d.tipo === 'lig' && !d.voo) { const p = puxao(d); if (Math.abs(p) > 0.1) s = soma(s, d.u, p * acesa(d)); } return s; }

    /* ---------- desenho ---------- */
    const uB = new Float32Array(64), uBc = new Float32Array(64), uH = new Float32Array(24); let nb = 0, nh = 0;
    const poeB = (p, r, c, a) => { if (nb > 15) return -1; uB.set([...p, r], nb * 4); uBc.set([...c, a], nb * 4); return nb++; };
    function usar(nome) {
      const q = P[nome], u = q.u; gl.useProgram(q.p); if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, VP); if (u.uOlho) gl.uniform3fv(u.uOlho, cam.olho); if (u.uPapel) gl.uniform3f(u.uPapel, papel[0].v, papel[1].v, papel[2].v); if (u.uB) gl.uniform4fv(u.uB, uB); if (u.uBc) gl.uniform4fv(u.uBc, uBc); if (u.uNb) gl.uniform1i(u.uNb, nb);
      if (u.uDir) gl.uniform3fv(u.uDir, cam.dir); if (u.uSobe) gl.uniform3fv(u.uSobe, cam.sobe); if (u.uTras) gl.uniform3fv(u.uTras, cam.tras); if (u.uLetras) gl.uniform1i(u.uLetras, 1); if (u.uCena) gl.uniform1i(u.uCena, 0); if (u.uMedia) gl.uniform1i(u.uMedia, 2); if (u.uBorrao) gl.uniform1i(u.uBorrao, 3); if (u.uTela) gl.uniform2f(u.uTela, canvas.width, canvas.height); return u;
    }
    const V0 = [0, 1, 0];
    function vertice(p, c, a) { if (nf < MAXF) { fita.set([p[0], p[1], p[2], c[0], c[1], c[2], a], nf * 7); nf++; } }
    function traco(pts, px, c, a) { const w = px / cam.pxu / 2; let e0, e1; for (let i = 0; i < pts.length; i++) { const d = norma(soma(pts[menor(i + 1, pts.length - 1)], pts[maior(i - 1, 0)], -1)), l = vez(norma(cruz(d, soma(cam.olho, pts[i], -1))), w), a1 = soma(pts[i], l, 1), a0 = soma(pts[i], l, -1); if (i) { vertice(e0, c, a); vertice(e1, c, a); vertice(a0, c, a); vertice(e1, c, a); vertice(a1, c, a); vertice(a0, c, a); } e0 = a0; e1 = a1; } }
    let rot = [];
    function juntarArcos() {
      rot = []; if (mostra.angulos < 0.01 || !mol) return; const Rc = eu.R.v;
      arcos.forEach(([a, b, lado], k) => {
        const x = donoDe(a), y = donoDe(b); if (!x || !y || x.voo || y.voo || tempo < x.nasce || tempo < y.nasce) return; const s = suave((tempo - maior(x.nasce, y.nasce) - ESTREIA) / 0.6) * mostra.angulos; if (s < 0.01) return; const ang = entre(x.u, y.u), w = suave((ang - 2.5) / 0.6);
        let ref = norma(cruz(cruz(x.u, [0.31, 0.90, 0.31]), x.u)); if (Math.abs(x.u[1]) > 0.8) ref = norma(cruz(cruz(x.u, [0.75, 0.0, 0.66]), x.u)); if (lado) ref = lado; const meio = norma(soma(soma(x.u, y.u, 1), ref, w * 0.6)), rr = maior(Rc + 0.20, menor(x.L.v, y.L.v) * (0.50 + 0.17 * k)), pts = [], N = 40, curva = (p, q, t) => { const o = entre(p, q); return o < 1e-3 ? p : soma(vez(p, Math.sin((1 - t) * o) / Math.sin(o)), q, Math.sin(t * o) / Math.sin(o)); };
        for (let i = 0; i <= N; i++) { const t = 0.5 + (i / N - 0.5) * s; pts.push(ladoDe(t < 0.5 ? curva(x.u, meio, t * 2) : curva(meio, y.u, t * 2 - 1), rr)); }
        for (let i = 0; i < N; i++) { vertice(C, CREME, 0.05 * s); vertice(pts[i], CREME, 0.24 * s); vertice(pts[i + 1], CREME, 0.24 * s); } traco(pts, 2.6, CREME, 0.95 * s); const p = proj(ladoDe(meio, rr)), c = proj(C), dx = p[0] - c[0], dy = p[1] - c[1], l = Math.hypot(dx, dy) || 1; const g = fixo ? alt / 900 : 1; rot.push({ x: p[0] + dx / l * (27 + 15 * k) * g, y: p[1] + dy / l * (19 + 9 * k) * g, t: Q.num(ang / Q.GRAU) + '°', a: suave(s * 1.4 - 0.4) });
      });
    }
    function juntarPoliedro() {
      const f = maior(mostra.poliedro, mostra.contorno); if (f < 0.01 || !mol) return; const v = dom.filter(d => tempo >= d.nasce && !d.voo), n = v.length, ini = casas.length, p = v.map(d => ladoDe(d.u, d.tipo === 'lig' ? d.L.v : (eu.R.v + 0.86) * limita(d.S.v, 0, 1.2))), perto = (i, j) => n === 2 || entre(v[i].casa.dir, v[j].casa.dir) < 2.6, so = mostra.contorno * (1 - mostra.poliedro);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const lig = v[i].tipo === 'lig' && v[j].tipo === 'lig'; if (!perto(i, j) && !(so > 0.5 && lig && n - casas.filter(c => c.tipo === 'par').length <= 3)) continue; const a = lig ? 0.95 * f : 0.34 * f * (1 - so); if (a < 0.01) continue; if (lig) traco([p[i], p[j]], 2.4, CREME, a); else { const N = 13; for (let k = 0; k < N; k++) traco([mistura(p[i], p[j], (k + 0.22) / N), mistura(p[i], p[j], (k + 0.72) / N)], 1.8, CREME, a * 1.6); } }
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
        if (n < 3 || !perto(i, j) || !perto(j, k) || !perto(i, k)) continue; const a = v[i].casa.dir, b = v[j].casa.dir, c = v[k].casa.dir; if (ini > 3 && Math.abs(ponto(a, cruz(b, c))) < 0.25) continue; const lig = v[i].tipo === 'lig' && v[j].tipo === 'lig' && v[k].tipo === 'lig'; if (so > 0.5 && !lig) continue;
        const N = norma(cruz(soma(p[j], p[i], -1), soma(p[k], p[i], -1))), l = Math.abs(ponto(N, norma([-0.5, 0.7, 0.5]))), al = (0.05 + 0.20 * l) * f; vertice(p[i], CREME, al); vertice(p[j], CREME, al); vertice(p[k], CREME, al);
      }
    }
    function pintaBola(malhaB, p, r, c0, c1, t, i0, i1, selo, pulso, idx, est, emite) { const u = P.bola.u; gl.uniform4f(u.uE, p[0], p[1], p[2], r); gl.uniform4f(u.uEst, ...(est ? est : [0, 1, 0, 0])); gl.uniform3fv(u.uCor0, c0); gl.uniform3fv(u.uCor1, c1); gl.uniform4f(u.uMix, t, i0, i1, pulso); gl.uniform1i(u.uEu, idx); gl.uniform1f(u.uSelo, selo); gl.uniform1f(u.uEmite, emite || 0); gl.bindVertexArray(malhaB.v); gl.drawElements(gl.TRIANGLES, malhaB.n, gl.UNSIGNED_SHORT, 0); }
    function pintaHaste(m, a, d, curva, r0, r1, cor, metal) { const u = P.haste.u; gl.uniform3fv(u.uA, a); gl.uniform3fv(u.uD, d); gl.uniform3fv(u.uCurva, curva); gl.uniform2f(u.uRaio, r0, r1); gl.uniform3fv(u.uCor, cor); gl.uniform1f(u.uMetal, metal); gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }
    function seta(a, b, r, cor) { const d = soma(b, a, -1), l = Math.hypot(...d); if (l < 0.02) return; const pt = menor(l * 0.55, r * 5.2), e = vez(d, 1 / l), q = soma(a, e, l - pt); if (l - pt > 0.005) pintaHaste(M.reto, a, vez(e, l - pt), [0, 0, 0], r, r, cor, 0); pintaHaste(M.reto, q, vez(e, pt), [0, 0, 0], r * 2.5, 0.0005, cor, 0); }
    function resolver() { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, alvoTela.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, alvoTela.fb); gl.blitFramebuffer(0, 0, alvoTela.w, alvoTela.h, 0, 0, alvoTela.w, alvoTela.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); }

    function desenhar() {
      medir(); const W = canvas.width, H = canvas.height; telas(W, H); const E = esc.v, Rc = eu.R.v * E, corC = mistura(cores[eu.el0], cores[eu.el1], suave(eu.t)); nb = nh = 0; nf = 0; const iC = poeB(C, Rc, corC, 1), ligs = [], pares = [];
      for (const d of dom) { if (tempo < d.nasce) continue; if (d.tipo === 'lig') { const p = d.voo ? noAr(d) : lugar(d), r = d.R.v * E * (d.voo ? suave((tempo - d.voo.t0) / 0.18) : 1), c = mistura(cores[d.el0], cores[d.el1], suave(d.t)); ligs.push({ d, p, r, i: poeB(p, r, c, 1) }); } else pares.push(d); }
      const bs = soltos.filter(s => !s.par).map(s => ({ s, r: s.r * s.k, i: poeB(s.p, maior(0.001, s.r * s.k), cores[s.el], 1) })); for (const s of soltos) if (s.par) pares.push(s.par); const vis = pares.filter(d => d.S.v > 0.02).map(d => { const w = roda(inteiro.q, d.u), L = 1.18 * E * d.S.v; poeB(soma(C, w, Rc * 0.75 + L * 0.60), 0.33 * E * menor(1, d.S.v), [0.8, 0.85, 0.9], 0.34 * (1 - mostra.fantasma * 0.7)); return { d, w, L }; });
      for (const l of ligs) if (!l.d.voo || l.d.haste.v > 0.3) { uH.set([...soma(C, soma(l.p, C, -1), limita(l.d.haste.v, 0, 1)), 0.055 * E], nh * 4); nh++; }

      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, M.letras); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, alvoTela.papel.fb); gl.viewport(0, 0, alvoTela.papel.w, alvoTela.papel.h);
      let u = usar('fundo'); gl.uniform4f(u.uLente, cam.fov * larg / alt, cam.fov, cam.mx, cam.my); gl.uniform4fv(u.uH, uH); gl.uniform1i(u.uNh, nh); gl.uniform3fv(u.uCentro, C); gl.bindVertexArray(M.vazio); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, alvoTela.ms); gl.viewport(0, 0, W, H); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, alvoTela.papel.t); usar('papel'); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, null);
      gl.enable(gl.DEPTH_TEST); usar('bola'); const I = e => LETRAS.indexOf(e);
      pintaBola(M.bola, C, Rc, cores[eu.el0], cores[eu.el1], suave(eu.t), I(eu.el0), I(eu.el1), 1, eu.pulso, iC, [0, 1, 0, limita(eu.est.v, -0.2, 0.2)]);
      for (const l of ligs) { const w = norma(soma(l.p, C, -1)); pintaBola(M.bola, l.p, l.r, cores[l.d.el0], cores[l.d.el1], suave(l.d.t), I(l.d.el0), I(l.d.el1), 1, l.d.pulso + (l.d === puxado || l.d === sobre ? 0.22 : 0), l.i, [...w, limita(l.d.est.v, -0.3, 0.3)]); }
      for (const b of bs) if (b.r > 0.004) pintaBola(M.bola, b.s.p, b.r, cores[b.s.el], cores[b.s.el], 1, 0, I(b.s.el), 1, 0, b.i);
      const er = 0.046 * E, ec = [1.0, 0.56, 0.13]; conta.forEach(c => { let p = soma(C, soma(soma(vez(cam.dir, Math.cos(c.a + relogio * 0.5)), cam.sobe, Math.sin(c.a + relogio * 0.5)), cam.tras, 0.35), Rc + 0.30 * E); if (c.vai) p = mistura(p, c.vai.tipo === 'par' ? ladoDe(c.vai.u, eu.R.v + 0.7) : lugar(c.vai), suave(c.t)); pintaBola(M.conta, p, er * 1.25 * c.k, ec, ec, 1, 0, 0, 0, 0, -1, null, 1.1); });
      for (const { d, w, L } of vis) { const n = conta.length || d.eletrons ? d.eletrons : 2; for (let k = 0; k < n; k++) { pintaBola(M.conta, noPar(d, w, L, k, 0), er * menor(1, d.S.v), ec, ec, 1, 0, 0, 0, 0, -1, null, 1.1 * (1 - 0.5 * mostra.fantasma)); } }
      // ligações repartidas: a segunda haste vira um colar de contas
      for (const l of ligs) if (l.d.casa.ord === 1.5 && l.d.haste.v > 0.3) { const D = soma(l.p, C, -1), g = roda(inteiro.q, lateral(l.d.u)); for (let k = 0; k < 9; k++) { const t = (k + 0.5) / 9; pintaBola(M.conta, soma(soma(C, D, t), g, (0.055 + 0.13 * Math.sin(Math.PI * t)) * E * limita(l.d.haste.v, 0, 1)), 0.028 * E, LATAO, LATAO, 1, 0, 0, 0, 0, -1); } }
      usar('haste');
      for (const l of ligs) {
        const h = limita(l.d.haste.v, 0, 1.05), D = soma(l.p, C, -1), k = l.d.casa.ord; if (h < 0.02) continue; const Dh = l.d.voo ? vez(roda(inteiro.q, l.d.u), l.d.L.v * E * h) : vez(D, h), g = roda(inteiro.q, lateral(l.d.u)), g2 = cruz(norma(Dh), g);
        if (k === 1) pintaHaste(M.tubo, C, Dh, [0, 0, 0], 0.062 * E, 0.062 * E, LATAO, 1); else if (k === 1.5) pintaHaste(M.tubo, soma(C, g, -0.045 * E), Dh, vez(g, -0.10 * E), 0.048 * E, 0.048 * E, LATAO, 1);
        else { const n = k; for (let i = 0; i < n; i++) { const a = n === 2 ? i * Math.PI : i * TAU / 3 + 0.5, o = soma(vez(g, Math.cos(a)), g2, Math.sin(a)); pintaHaste(M.tubo, soma(C, o, 0.055 * E), Dh, vez(o, (n === 2 ? 0.13 : 0.12) * E), 0.046 * E, 0.046 * E, LATAO, 1); } }
      }
      if (mostra.polar > 0.02 && mol) {
        for (const l of ligs) { const p = puxao(l.d), k = acesa(l.d) * mostra.polar; if (Math.abs(p) < 0.1 || k < 0.02 || l.d.voo) continue; const w = roda(inteiro.q, l.d.u), x = cruz(w, cam.tras), lx = Math.hypot(...x), o = vez(x, (l.r * 0.72 + 0.13 * E) / maior(lx, 0.25)), m = soma(C, w, l.d.L.v * E * 0.62), t = (0.26 + 0.26 * menor(1, Math.abs(p) / 1.6)) * E * k * Math.sign(p) * 1.25; seta(soma(soma(m, o, 1), w, -t), soma(soma(m, o, 1), w, t), 0.036 * E, CREME); }
        const v = roda(inteiro.q, resul.map(m => m.v)), n = Math.hypot(...v); if (n > 0.06) { const e = vez(v, 1 / n), k = mostra.polar; seta(soma(C, e, Rc * 0.9), soma(C, e, Rc + (0.35 + menor(1.35, n * 0.62)) * E * k * menor(1, n * 4)), 0.075 * E, OURO); }
      }
      resolver(); gl.disable(gl.DEPTH_TEST); u = usar('reduz'); gl.bindVertexArray(M.vazio); let de = alvoTela; for (const q of [alvoTela.media, alvoTela.borrao]) { gl.bindFramebuffer(gl.FRAMEBUFFER, q.fb); gl.viewport(0, 0, q.w, q.h); gl.bindTexture(gl.TEXTURE_2D, de.t); gl.uniform2f(u.uPasso, 1 / de.w, 1 / de.h); gl.drawArrays(gl.TRIANGLES, 0, 3); de = q; }
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, alvoTela.media.t); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, alvoTela.borrao.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, alvoTela.t); gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, alvoTela.ms); gl.viewport(0, 0, W, H);
      if (vis.length) { u = usar('par'); gl.uniform1f(u.uPx, cam.pxu * W / larg * E); gl.depthMask(false); gl.enable(gl.CULL_FACE); gl.frontFace(gl.CW); gl.bindVertexArray(M.par.v); vis.sort((a, b) => ponto(a.w, cam.tras) - ponto(b.w, cam.tras)); for (const { d, w, L } of vis) { gl.uniform3fv(u.uA, soma(C, w, Rc * 0.75)); gl.uniform3fv(u.uD, vez(w, L)); const v = menor(0.10, Math.hypot(...d.v) * 0.020 + Math.abs(d.S.d) * 0.012); gl.uniform4f(u.uForma, 0.50 * E * maior(0, d.S.v) * (d.S.v < 1 ? Math.sqrt(maior(0, d.S.v)) : 1), v + 0.006, relogio * 2.2 + tempo * 5 * menor(1, v * 14), d === puxado || d === sobre ? 0.35 : 0); gl.uniform1f(u.uAlfa, (1 - 0.72 * mostra.fantasma)); gl.drawElements(gl.TRIANGLES, M.par.n, gl.UNSIGNED_SHORT, 0); } gl.disable(gl.CULL_FACE); gl.frontFace(gl.CCW); gl.depthMask(true); }
      for (const { d, w, L } of vis) if (!conta.length && d.S.v > 0.6) for (let k = 0; k < 2; k++) { let a = noPar(d, w, L, k, 0); for (let i = 1; i <= 16; i++) { const b = noPar(d, w, L, k, i * 0.055); traco([a, b], (0.085 * E * cam.pxu) * (1 - i / 17) + 0.6, [1, 0.80, 0.42], 0.60 * Math.pow(1 - i / 17, 1.3) * (1 - 0.6 * mostra.fantasma)); a = b; } } juntarPoliedro(); juntarArcos(); if (nf) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); usar('fita'); gl.bindVertexArray(M.fita.v); gl.bindBuffer(gl.ARRAY_BUFFER, M.fita.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, fita, 0, nf * 7); gl.drawArrays(gl.TRIANGLES, 0, nf); gl.depthMask(true); gl.disable(gl.BLEND); }
      resolver(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); u = usar('revela'); gl.uniform4f(u.uSem, movendo ? (tempo * 61) % 97 : 0, movendo ? (tempo * 37) % 89 : 0, 0, 0); gl.bindVertexArray(M.vazio); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
    }
    /* os dois elétrons do par livre dão voltas dentro do balão */
    function noPar(d, w, L, k, antes) { const E = esc.v, g = norma(cruz(w, Math.abs(w[1]) < 0.9 ? V0 : [1, 0, 0])), h = cruz(w, g), t = relogio - antes, q = t * 2.3 + d.ordem * 1.3 + k * Math.PI, a = t * 0.45 + d.ordem * 1.7, r = 0.17 * E * d.S.v, e = soma(vez(g, Math.cos(a)), h, Math.sin(a)); return soma(soma(C, w, eu.R.v * E * 0.75 + L * (0.62 + 0.17 * Math.cos(q))), e, Math.sin(q) * r); }
    function lateral(u) { return norma(cruz(u, Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0])); }

    /* ---------- tempo ---------- */
    let ultimo = 0, vivo = true, manual = false, quadros = [], cb = () => {};
    function quadro(t) {
      requestAnimationFrame(quadro); if (!vivo || manual || fixo) return; const bruto = (t - ultimo) / 1000; ultimo = t; if (!movendo && tempo > acordado && !arrasto) return; avancar(limita(bruto, 0.001, 0.05)); desenhar(); cb(rot);
      if (bruto < 0.14 && !document.hidden) { quadros.push(bruto); if (quadros.length >= 40) { quadros.sort((a, b) => a - b); const m = quadros[20]; if (m > 0.024) { if (escala > 0.62) escala *= 0.86; else if (amostras > 2) amostras = 2; } quadros = []; } }
    }
    const acorda = s => { acordado = maior(acordado, tempo + (s || 3)); };

    /* ---------- mão da pessoa ---------- */
    let arrasto = null, pinca = 0, sobre = null, travado = false; const dedos = new Map();
    function girar(dx, dy) { inteiro.mao = vezes(vezes(quat([0, 1, 0], dx), quat([1, 0, 0], dy)), inteiro.mao); }
    function achar(x, y, folga) {
      let m = null, z = 1e9; const c = proj(C); for (const d of dom) { if (d.voo || tempo < d.nasce) continue; const p = d.tipo === 'lig' ? lugar(d) : ladoDe(d.u, eu.R.v + 0.62), q = proj(p), r = (d.tipo === 'lig' ? d.R.v : 0.36) * esc.v * cam.pxu * folga; if (Math.hypot(q[0] - x, q[1] - y) < maior(r, 16) && q[2] < z) { m = d; z = q[2]; } }
      return m && Math.hypot(c[0] - x, c[1] - y) < eu.R.v * esc.v * cam.pxu && c[2] < z ? null : m;
    }
    function mirar(d, x, y) {                                        // onde o ponteiro toca a esfera por onde o domínio anda
      const r = raioDaTela(x, y), o = soma(cam.olho, C, -1), R = (d.tipo === 'lig' ? d.L.v : eu.R.v + 0.62) * esc.v, b = ponto(o, r), h = b * b - (ponto(o, o) - R * R), atual = roda(inteiro.q, d.u); let p; if (h <= 0) p = soma(o, r, -b); else { const p1 = soma(o, r, -b - Math.sqrt(h)), p2 = soma(o, r, -b + Math.sqrt(h)); p = Math.hypot(...soma(p1, vez(atual, R), -1)) < Math.hypot(...soma(p2, vez(atual, R), -1)) ? p1 : p2; }
      d.alvo = roda(volta(inteiro.q), norma(p));
    }
    const ponta = c => { canvas.style.cursor = c; };
    canvas.addEventListener('pointerdown', e => { if (e.button > 0) return; canvas.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.offsetX, e.offsetY]); const d = dedos.size === 1 && !travado ? achar(e.offsetX, e.offsetY, 1.12) : null; arrasto = { x: e.offsetX, y: e.offsetY, t: e.timeStamp, andou: 0, d }; inteiro.vx = inteiro.vy = 0; pinca = 0; if (d) { puxado = d; d.alvo = d.u.slice(); som('pega'); if (op.aoPuxar) op.aoPuxar(d.tipo); } else { puxado = null; inteiro.volta = false; } ponta('grabbing'); acorda(); });
    canvas.addEventListener('pointermove', e => {
      const x = e.offsetX, y = e.offsetY; if (!dedos.has(e.pointerId)) { const s = travado ? null : achar(x, y, 1.05); if (s !== sobre) { sobre = s; ponta(s ? 'grab' : ''); acorda(0.4); } return; } dedos.set(e.pointerId, [x, y]);
      if (dedos.size === 2) { const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinca) aproximar(d / pinca); pinca = d; puxado = null; if (arrasto) arrasto.d = null; return; } if (!arrasto) return; const dx = x - arrasto.x, dy = y - arrasto.y, dt = maior(0.004, (e.timeStamp - arrasto.t) / 1000); arrasto.andou += Math.hypot(dx, dy);
      if (arrasto.d) { if (dom.includes(arrasto.d)) mirar(arrasto.d, x, y); } else { girar(dx * 0.0085, dy * 0.0085); inteiro.vx = limita(dx * 0.0085 / dt, -7, 7); inteiro.vy = limita(dy * 0.0085 / dt, -7, 7); } Object.assign(arrasto, { x, y, t: e.timeStamp }); acorda();
    });
    const solta = e => { if (!dedos.has(e.pointerId)) return; dedos.delete(e.pointerId); if (arrasto && !arrasto.d && e.timeStamp - arrasto.t > 80) inteiro.vx = inteiro.vy = 0; if (puxado && arrasto && arrasto.andou > 14) { som('volta'); if (op.aoSoltar) op.aoSoltar(); } puxado = null; if (!dedos.size) arrasto = null; pinca = 0; ponta(sobre ? 'grab' : ''); acorda(4); };
    canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta); canvas.addEventListener('pointerleave', () => { if (!arrasto) sobre = null; });
    const voltar = () => { inteiro.volta = true; inteiro.vx = inteiro.vy = 0; zoom.a = 1; acorda(); }; canvas.addEventListener('dblclick', voltar);
    const aproximar = k => { zoom.a = limita(zoom.a * k, 0.65, 2.4); acorda(); };
    canvas.addEventListener('wheel', e => { if (e.ctrlKey) return; e.preventDefault(); aproximar(Math.exp(-e.deltaY * 0.0011)); }, { passive: false });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); vivo = false; }); canvas.addEventListener('webglcontextrestored', () => { preparo(); vivo = true; acorda(); }); window.addEventListener('resize', () => acorda(1.5));

    preparo(); medir(); if (document.fonts && document.fonts.load) document.fonts.load('600 92px "DM Sans"').then(() => { if (vivo) { letras(); acorda(1); } }).catch(() => {}); requestAnimationFrame(t => { ultimo = t; quadro(t); });

    /* ---------- o que o app usa ---------- */
    function encher(n) { conta = Array.from({ length: n }, (_, i) => ({ a: TAU * i / n + 0.4, k: 0, t: 0, vai: null })); }
    const cena = {
      mostrar(m) { fase = 'livre'; conta = []; travado = false; quer.fantasma = quer.contorno = 0; montar(m); acorda(8); },
      /* passo a passo: conta, junta, abre, nome */
      fase(m, f) {
        acorda(8); travado = f === 'conta'; quer.angulos = f === 'nome' ? 1 : 0; quer.polar = 0; quer.poliedro = f === 'abre' ? 1 : 0; quer.contorno = f === 'nome' ? 1 : 0; quer.fantasma = f === 'nome' && m.e ? 1 : 0;
        if (f === 'conta') { fase = 'livre'; montar(m, { so: true }); encher(m.v); return; } const vinha = dom.length; fase = f === 'junta' ? 'junta' : 'livre';
        if (f === 'junta') { if (vinha) { dom.forEach(partir); dom = []; } const c = Q.montagem(m); void c; montarJunto(m); } else { if (!vinha || mol !== m) montar(m); conta = []; for (const d of dom) d.eletrons = 0; if (f === 'abre') { mexeu = tempo; for (const t of ['par', ...LETRAS]) arrumar(dom.filter(d => (d.tipo === 'par' ? 'par' : d.el1) === t), 0); for (const d of dom) d.pulso = 0.6; em(0.05, () => som('abre')); } }
      },
      vista(v) { for (const k of ['angulos', 'poliedro', 'polar']) quer[k] = v === k ? 1 : 0; quer.contorno = 0; quer.fantasma = v === 'polar' ? 1 : 0; if (v === 'polar') { inicioPolar = tempo + 0.15; resul.forEach(m => { m.v = m.d = 0; }); } acorda(5); },
      enigma(m) { fase = 'livre'; travado = true; for (const k in quer) quer[k] = 0; montar(m, { so: true }); linear(PAPEL.neutro).forEach((c, i) => { C_pap[i] = c; }); encher(m.v); acorda(6); },
      revelar(m) { fase = 'livre'; travado = false; conta = []; quer.poliedro = 0; quer.angulos = 1; montar(m); acorda(8); },
      negar() { eu.est.d = 4; eu.pulso = 0.5; acorda(2); },
      margens(m) { margem = m; acorda(1.5); }, mover(v) { movendo = v; acorda(2); }, girar(x, y) { inteiro.volta = false; girar(x, y); acorda(); }, voltar, aproximar, aoQuadro(f) { cb = f; }, acorda,
      cor: k => PAPEL[k],
      /* fotografia em tamanho fixo, com os ângulos escritos por cima */
      foto(w, h, m) {
        const antes = { ...margem }, z = zoom.v, a = amostras; fixo = { w, h, d: 1 }; margem = m || { esq: 0, dir: 0, topo: h * 0.05, base: h * 0.12 }; medir(); camera(0.001); desenhar(); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(canvas, 0, 0); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff8ec'; x.font = `600 ${Math.round(h / 40)}px "DM Sans", sans-serif`; for (const r of rot) { const p = [r.x, r.y]; x.globalAlpha = r.a; x.fillText(r.t, p[0], p[1]); } x.globalAlpha = 1;
        fixo = null; margem = antes; zoom.v = z; amostras = a; medir(); primeira = true; camera(0.001); primeira = false; desenhar(); acorda(1); return c;
      },
      teste: { manual(v) { manual = v; }, passo(dt, n) { for (let i = 0; i < (n || 1); i++) avancar(dt); desenhar(); cb(rot); }, passoSeco(dt, n) { for (let i = 0; i < n; i++) avancar(dt); }, puxar(d, alvo) { puxado = d; if (d) d.alvo = alvo; }, gl, cam, desenhar, eu, mostra, quer, inteiro, get dom() { return dom; }, get casas() { return casas; }, get soltos() { return soltos; }, get rot() { return rot; }, get escala() { return escala; }, set escala(v) { escala = v; }, get amostras() { return amostras; }, set amostras(v) { amostras = v; }, proj, lugar, get C() { return C; }, papel }
    };
    function montarJunto(m) {
      dom = []; montar(m); dom.forEach((d, i) => { const c = destino(d.casa); d.u = c.slice(); d.v = [0, 0, 0]; if (d.tipo === 'lig' && d.voo) { const w = roda(inteiro.q, d.u); d.voo.de = soma(C, [w[0] * 5, w[1] * 2.5 + 2.6, w[2] * 3 + 2.5], 1); } void i; });
      if (!conta.length) encher(m.v); const fila = []; for (const d of dom) { const n = d.tipo === 'par' ? 2 : Q.ELEMENTOS[d.casa.el].pede; for (let k = 0; k < n; k++) fila.push(d); } conta.forEach((c, i) => { const d = fila[i]; if (d) em(maior(0, d.nasce - tempo - (d.tipo === 'par' ? 0.1 : 0.25)) + 0.02 * (i % 4), () => { c.vai = d; c.t = 0; }); });
    }
    return cena;
  }
  window.criarCena = criarCena;
})();
