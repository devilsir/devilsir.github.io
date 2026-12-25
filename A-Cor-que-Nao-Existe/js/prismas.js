/* A Sala dos Prismas: direção de cena e interação. O roteiro está em atos.js, a óptica em otica.js e o desenho da luz em palco.js. */
(function () {
  'use strict';
  const { Cor, Otica: O, Palco, Pintura, NaturezaMorta, Glossario, roteiroDosAtos } = globalThis;
  const $ = (id) => document.getElementById(id), corpo = document.body, RAD = Math.PI / 180, VOLTA = 2 * Math.PI;
  const num = (v, n = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: n, maximumFractionDigits: n }).replace('-', '−');
  const prender = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (t) => t * t * (3 - 2 * t), misturar = (a, b, u) => a + (b - a) * u;
  const FAIXAS = O.faixas(84), FINAS = O.faixas(168, undefined, true), REF = Cor.luzPorId('referencia');
  const pedido = new URLSearchParams(location.search);

  /* ---------- movimento ---------- */
  const CHAVE = 'a-cor-que-nao-existe.movimento';
  let salvo = null; try { salvo = localStorage.getItem(CHAVE); } catch (_) { /* sem armazenamento */ }
  $('reduzido').checked = salvo ? salvo === 'nao' : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parado = () => $('reduzido').checked;
  corpo.classList.toggle('reduzido', parado());
  const lembrar = () => { try { localStorage.setItem(CHAVE, parado() ? 'nao' : 'sim'); } catch (_) { /* idem */ } };
  $('reduzido').addEventListener('change', () => { lembrar(); corpo.classList.toggle('reduzido', parado()); if (parado()) { if (corpo.dataset.estado === 'abertura') fimAbertura(); est.frente = 1e6; } pedir(); });

  /* ---------- estado ---------- */
  const palco = new Palco($('luz'), $('vidro')); palco.aoVoltar = () => { tracarSeFeixe(); pedir(); };
  const est = {
    ato: 0, passo: 0, auto: false, frente: 0, t: 0, de: null, para: null, u: 1, sel: -1, sobre: -1, embalo: 0,
    qtd: 4, papel: 0, reflexo: 0, trem: 1, falta: 'nada', inclina: -30, larg: 22, brilho: 1, vidro: 'flint', frentes: false, corrida: false,
    corante: 'magenta', conc: 0, r: 255, g: 0, b: 0, lupa: false, tLupa: 0, alfa: 0, beta: 0, modo: 'fonte', nasce: false, tPassa: 0, ondas: null, visto: [550, 550], giroOnda: [0, 0],
    discos: [[700, 440], [980, 330], [980, 590]], discosAlvo: null, graos: [], entrou: 0, saiu: 0, cam: { x: 800, y: 450, z: 1 }
  };
  const VAZIO = { x: 800, y: -900, r: 0, ang: -90 * RAD };
  // prisma no desvio mínimo: a luz entra em (px,py) com ângulo `ent` e vira no sentido horário (s = 1) ou anti-horário (−1)
  function noFeixe(px, py, ent, r, s = 1) { const ang = ent - s * 60 * RAD, m = ang - s * 60 * RAD; return { x: px - r / 2 * Math.cos(m), y: py - r / 2 * Math.sin(m), r, ang }; }
  const feixePor = (x, y, ang, larg) => ({ x: x - Math.cos(ang) * 1500, y: y - Math.sin(ang) * 1500, ang, larg });
  const CENTRO = [880, 478], RODA = O.rosacea(...CENTRO), rosacea = () => ({ prismas: RODA.prismas.map((p) => ({ ...p })), feixe: RODA.feixe });
  /* Quatro prismas em simetria de espelho: separam as cores, deixam-nas paralelas e as reúnem exatamente. */
  function quarteto() {
    const r = 108, D = 300, M = 800, c = Math.cos(30 * RAD) * r, dir = (x, y, a, d) => [x + Math.cos(a * RAD) * d, y + Math.sin(a * RAD) * d];
    const p1 = noFeixe(350, 235, 0, r), x1 = dir(350, 235, 30, c), p2 = noFeixe(...dir(...x1, 60, D), 60 * RAD, r, -1), espelho = (p) => ({ ...p, x: 2 * M - p.x, ang: Math.PI - p.ang });
    return [p1, p2, espelho(p2), espelho(p1)];
  }
  const nomeOnda = (l) => l < 400 ? 'já ultravioleta' : l > 700 ? 'no limite do infravermelho' : [[450, 'violeta'], [485, 'azul'], [500, 'ciano'], [565, 'verde'], [590, 'amarelo'], [625, 'laranja'], [701, 'vermelho']].find(([x]) => l < x)[1];
  function nomeRgb([r, g, b]) {
    const m = Math.max(r, g, b), n = Math.min(r, g, b); if (m < 12) return 'Tudo apagado. O preto da tela é ausência de luz.';
    if (m - n < 14) return m > 235 ? 'As três no máximo: branco.' : 'As três iguais, com menos força: cinza.';
    const k = [r, g, b].map((v) => +(v / m > 0.72)).join('');
    return { 111: 'As três juntas, quase em equilíbrio: uma cor clara e suave.', 110: 'Vermelho e verde somados: amarelo.', '011': 'Verde e azul somados: ciano.', 101: 'Vermelho e azul somados: magenta.', 100: b / m > 0.35 ? (b >= g ? 'Vermelho com um pouco de azul: rosa.' : 'Vermelho, com um pouco das outras duas: salmão.') : g / m > 0.35 ? 'Vermelho com um pouco de verde: laranja.' : 'O vermelho domina.', '010': 'O verde domina.', '001': 'O azul domina.' }[k];
  }

  /* ---------- animação de valores: os passos movem os mesmos controles que a pessoa move ---------- */
  const tweens = new Map(); let agenda = [], campos = {};
  const depois = (ms, f) => agenda.push(setTimeout(f, ms));
  const limparAgenda = () => { agenda.forEach(clearTimeout); agenda = []; };
  function anima(k, para, dur) { if (parado()) { tweens.delete(k); est[k] = para; aplicar(k, true); return; } tweens.set(k, { de: est[k], para, dur, t: 0 }); pedir(); }
  function aplicar(k, fim) {
    campos[k]?.ajustar(est[k]);
    if (k === 'reflexo') tracarSeFeixe(); else if (['larg', 'inclina', 'conc', 'brilho', 'papel'].includes(k)) { if (ATOS[est.ato].cena().feixe) { est.para = completar(ATOS[est.ato].cena()); tracarJa(); } } else if (k === 'alfa') vestir();
    if (k === 'conc' && fim) zerarGraos();
    if (k !== 'larg' && k !== 'brilho') ler(); pedir();
  }
  function passarTweens(dt) { for (const [k, w] of [...tweens]) { w.t += dt * 1000; const u = Math.min(1, w.t / w.dur); est[k] = misturar(w.de, w.para, suave(u)); if (u >= 1) tweens.delete(k); aplicar(k, u >= 1); } }
  function definir(k, v) { est[k] = v; campos[k]?.marcar?.(v); if (k === 'corante') zerarGraos(); if (ATOS[est.ato].cena().feixe) muda(0); ler(); }
  const trem = (n) => { est.trem = n; est.falta = 'nada'; marcar('trem', n); marcar('falta', 'nada'); };
  const marcar = (k, v) => campos[k]?.marcar?.(v), atualizar = (k) => campos[k]?.ajustar(est[k]), atualizarCampos = () => { for (const k in campos) { campos[k].ajustar?.(est[k]); campos[k].marcar?.(String(est[k])); } muda(0); };
  const tomarControle = () => { limparAgenda(); pararAuto(); }; // a pessoa mexeu: o roteiro sai da frente

  /* ---------- controles ---------- */
  let serie = 0;
  const elm = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
  function deslizante(nome, min, max, passo, chave, escala, txt, f, trilho) {
    const id = `c${++serie}`, e = elm(`<div class="campo"><label for="${id}">${nome}</label><output for="${id}"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${passo}"></div>`), i = e.querySelector('input'), o = e.querySelector('output');
    if (trilho) i.style.setProperty('--trilho', `linear-gradient(90deg, #222, ${trilho})`);
    const mostra = (v) => { o.textContent = txt(v); i.setAttribute('aria-valuetext', txt(v)); };
    e.ajustar = (v) => { i.value = v * escala; mostra(v * escala); }; e.ajustar(est[chave] ?? 0);
    i.addEventListener('input', () => { tomarControle(); tweens.delete(chave); if (chave in est) est[chave] = i.value / escala; mostra(+i.value); f(+i.value); pedir(); });
    if (chave) campos[chave] = e; return e;
  }
  function escolha(nome, ops, atual, f, chave) {
    const id = `g${++serie}`, e = elm(`<fieldset class="escolha"><legend>${nome}</legend>${ops.map(([v, t]) => `<label><input type="radio" name="${id}" value="${v}" ${v === atual ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`);
    e.addEventListener('change', (ev) => { tomarControle(); f(ev.target.value); }); e.marcar = (v) => { for (const r of e.querySelectorAll('input')) r.checked = r.value === String(v); };
    if (chave) campos[chave] = e; return e;
  }
  function botoes(l) {
    const d = document.createElement('div'); d.className = 'linha-botoes';
    for (const [t, f, ligado] of l) { const b = document.createElement('button'); b.type = 'button'; b.className = 'botao'; b.textContent = t; const m = () => { if (ligado) b.setAttribute('aria-pressed', ligado()); }; m(); b.addEventListener('click', () => { tomarControle(); const r = f(); if (ligado) b.setAttribute('aria-pressed', r); }); if (ligado) campos.reflexo = { ajustar: m }; d.append(b); }
    return d;
  }
  function campoPrisma() { // caminho por teclado para o que o arraste faz
    const d = document.createElement('div'); d.className = 'controles'; d.style.margin = 0;
    const giro = deslizante('Giro do prisma', -30, 30, 0.25, 'giro', 1, (v) => `${num(v, 2)}°`, (v) => { if (est.sel < 0) escolherPrisma(0); const p = est.para.prismas[est.sel]; assentar(est.sel, p.x, p.y, p.base + v * RAD); tracarJa(); });
    d.append(escolha('Prisma', [1, 2, 3, 4].map((n) => [String(n - 1), String(n)]), String(est.sel), (v) => escolherPrisma(+v), 'sel'), giro); return d;
  }
  function escolherPrisma(i) {
    if (ATOS[est.ato].larga && !est.para.prismas[i].r) { limparAgenda(); est.qtd = 4; est.papel = 0; est.abertura = false; atualizar('papel'); muda(900); }
    est.sel = i; const p = est.para.prismas[i];
    if (ATOS[est.ato].larga) { campos.sel?.marcar(i); campos.giro?.ajustar(prender((p.ang - p.base) / RAD, -30, 30)); }
    ler(); pedir();
  }
  /* Dois vidros não ocupam o mesmo lugar: a peça encosta na vizinha e desliza em volta dela. */
  function assentar(i, x, y, ang) {
    const p = est.para.prismas[i], outros = est.para.prismas.filter((q, k) => k !== i && q.r > 8).map((q) => O.triangulo(q.x, q.y, q.r, q.ang)), cabe = (u, v) => O.acomodar(O.triangulo(u, v, p.r, ang), outros);
    const v = cabe(x, y); if (!v) return; const X = prender(x + v[0], 260, 1400), Y = prender(y + v[1], 60, 830), w = cabe(X, Y); if (!w || Math.hypot(...w) > 0.5) return; // sem lugar entre a vizinha e a borda: fica onde estava
    Object.assign(p, { x: X, y: Y, ang });
  }
  const ler = () => { $('ato-leitura').innerHTML = ATOS[est.ato].leitura(); };

  /* ---------- cena e transição ---------- */
  function completar(c) { const p = c.prismas.map((q) => ({ mat: 'flint', ...q, base: q.ang })); while (p.length < 5) p.push({ ...VAZIO, x: p.length ? p.at(-1).x : 800, mat: 'flint', base: VAZIO.ang }); return { ...c, prismas: p }; }
  const giro = (a, b, u) => { let d = (b - a) % VOLTA; if (d > Math.PI) d -= VOLTA; if (d < -Math.PI) d += VOLTA; return a + d * u; };
  function atual() { // posição de cada peça agora, no meio de uma transição ou não
    const { de, para } = est, u = suave(est.u); if (!de || u >= 1) return para;
    const f = !para.feixe || !de.feixe ? para.feixe : { x: misturar(de.feixe.x, para.feixe.x, u), y: misturar(de.feixe.y, para.feixe.y, u), ang: giro(de.feixe.ang, para.feixe.ang, u), larg: misturar(de.feixe.larg, para.feixe.larg, u) };
    return { ...para, feixe: f, prismas: para.prismas.map((p, i) => { const q = de.prismas[i]; return { ...p, x: misturar(q.x, p.x, u), y: misturar(q.y, p.y, u), r: misturar(q.r, p.r, u), ang: giro(q.ang, p.ang, u) }; }) };
  }
  const embala = () => ATOS[est.ato].larga && est.passo === 0 && !parado() && est.u >= 1 && corpo.dataset.estado !== 'abertura';
  const BANDAS = { azul: [400, 500], verde: [500, 600], vermelho: [600, 700] };
  function montar(c = atual()) {
    const danca = embala();
    const corpos = c.prismas.filter((p) => p.r > 8).map((p, i) => ({ pts: O.triangulo(p.x, p.y, p.r, p.ang + (danca ? Math.sin(est.t * 0.23 + i * 1.9) * 0.006 * est.embalo : 0)), material: p.mat, i }));
    if (c.cuveta && est.u > 0.6) corpos.push({ pts: O.placa(c.cuveta.x, c.cuveta.y, c.cuveta.l, c.cuveta.a, c.cuveta.ang), material: 'liquido', corante: est.corante, conc: est.conc, espessura: c.cuveta.l });
    if (c.placa && est.u >= 1) corpos.push({ pts: O.placa(800, 598, 12, 96, 0), material: 'vazio', bloqueia: BANDAS[c.placa] });
    if (c.papel && est.u >= 1) { // papel atravessado no leque do primeiro prisma
      const s = percurso(550, { corpos, feixe: c.feixe }).at(-1), a = Math.atan2(s[3] - s[1], s[2] - s[0]); corpos.push({ pts: O.placa(s[0] + Math.cos(a) * c.papel, s[1] + Math.sin(a) * c.papel, 7, 112, a), material: 'vazio', bloqueia: [0, 1e4], papel: { x: s[0] + Math.cos(a) * (c.papel - 3.5), y: s[1] + Math.sin(a) * (c.papel - 3.5), a } });
    }
    return { corpos, feixe: c.feixe };
  }
  /* O que chega ao papel: cada faixa pinta o trecho que ocupa, e a soma vira cor. `largura`: de 440 a 680 nm, em larguras do feixe. */
  function noPapel(c) {
    const p = c.corpos.find((q) => q.papel).papel, N = 200, M = 56, soma = Array.from({ length: N }, () => [0, 0, 0]), T = (x, y) => -(x - p.x) * Math.sin(p.a) + (y - p.y) * Math.cos(p.a), pos = {};
    for (const f of FINAS) O.tracar({ ...c, reflexo: 0, minimo: 0.01 }, f.l, (ax, ay, bx, by, cx, cy, dx, dy, sa, sb, o0, o1, d0) => {
      if (Math.abs((cx - p.x) * Math.cos(p.a) + (cy - p.y) * Math.sin(p.a)) > 0.5) return; const t = [T(cx, cy), T(dx, dy)].sort((a, b) => a - b), i0 = (t[0] + M) / (2 * M) * N, i1 = (t[1] + M) / (2 * M) * N;
      for (let i = Math.max(0, Math.floor(i0)); i < Math.min(N, i1); i++) { const w = Math.min(i + 1, i1) - Math.max(i, i0); f.cor.forEach((v, k) => { soma[i][k] += v * d0 * w; }); } pos[Math.round(f.l)] = (t[0] + t[1]) / 2;
    });
    const m = Math.max(...soma.flat()) || 1, em = (l) => { const k = Object.keys(pos).map(Number).sort((a, b) => Math.abs(a - l) - Math.abs(b - l))[0]; return pos[k]; };
    return { cores: soma.map((q) => `rgb(${q.map((v) => Math.round(255 * Cor.gama(Math.min(1, v / m * 1.25)))).join(' ')})`), p, M, N, largura: Math.abs(em(440) - em(680)) / c.feixe.larg };
  }
  function muda(dur = 1700) {
    const antes = est.para ? atual() : null; est.para = completar(ATOS[est.ato].cena());
    if (!antes || !dur || parado()) { est.u = 1; est.de = null; tracarJa(); } else { est.de = { ...antes, prismas: antes.prismas.map((p) => ({ ...p })) }; est.u = 0; est.dur = dur; est.inicio = null; }
    pedir();
  }
  function tracarJa() {
    const c = montar(); palco.limpar(); est.corpos = c.corpos; pedir(); if (!c.feixe) return;
    const livre = est.u < 1 || embala() || est.arrasto || tweens.size, { larga, limpo } = ATOS[est.ato], FX = larga ? FINAS : FAIXAS, reflexo = limpo ? 0 : est.reflexo, passo = (larga ? reflexo > 0.01 || est.arrasto || corpo.dataset.estado === 'abertura' : livre || c.feixe.larg > 60) ? 2 : 1, faces = c.feixe.larg < 40 && !ATOS[est.ato].graos ? O.brilhoNasFaces() : null; // passo 2: metade das faixas quando há muito a desenhar
    for (let i = 0; i < FX.length; i += passo) {
      const cor = passo === 2 ? FX[i].cor.map((v, k) => v + FX[i + 1].cor[k]) : FX[i].cor, l = passo === 2 ? (FX[i].l + FX[i + 1].l) / 2 : FX[i].l;
      O.tracar({ ...c, reflexo, minimo: livre ? 0.02 : 0.01 }, l, (ax, ay, bx, by, cx, cy, dx, dy, sa, sb, o0, o1, d0, d1) => {
        palco.fita(ax, ay, bx, by, cx, cy, dx, dy, sa, sb, o0 - 1500, o1 - 1500, d0, d1, cor); if (faces) faces.juntar((ax + bx) / 2, (ay + by) / 2, o0 - 1500, d0, cor);
      });
    }
    faces?.acender(palco, c.feixe.larg);
  }
  const tracarSeFeixe = () => { if (ATOS[est.ato].cena().feixe) tracarJa(); };
  function percurso(l, c = montar()) { // caminho do centro do feixe numa cor: [x0, y0, x1, y1, o0, o1]
    const segs = []; O.tracar({ corpos: c.corpos, feixe: { ...c.feixe, larg: 0.2 }, reflexo: 0, minimo: 0.01 }, l, (ax, ay, bx, by, cx, cy, dx, dy, sa, sb, o0, o1) => segs.push([ax, ay, cx, cy, o0 - 1500, o1 - 1500])); return segs;
  }
  const naTrilha = (segs, o) => { const s = segs.find((t) => o <= t[5]) || segs.at(-1), u = prender((o - s[4]) / (s[5] - s[4] || 1), 0, 1); return [s[0] + (s[2] - s[0]) * u, s[1] + (s[3] - s[1]) * u]; };

  /* ---------- luzes dos atos sem prisma ---------- */
  function discosEm(p) { if (parado()) { est.discos = p.map((q) => [...q]); est.discosAlvo = null; } else est.discosAlvo = p; pedir(); }
  function discos(dt) {
    if (est.discosAlvo) { const k = 1 - Math.exp(-dt / 0.35); let d = 0; est.discos.forEach((q, i) => q.forEach((v, j) => { const e = est.discosAlvo[i][j] - v; q[j] += e * k; d = Math.max(d, Math.abs(e)); })); if (d < 0.5) est.discosAlvo = null; }
    palco.limpar(); if (est.lupa) return; const N = 72, R = 215;
    est.discos.forEach(([x, y], k) => {
      const v = [est.r, est.g, est.b][k] / 255, i = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, c = [0, 0, 0].map((_, j) => (j === k ? i : 0));
      for (let n = 0; n < N; n++) { const a = n / N * VOLTA, b = (n + 1) / N * VOLTA; palco.vertice(x, y, 0, 0, ...c); palco.vertice(x + Math.cos(a) * R, y + Math.sin(a) * R, 1, 0, ...c); palco.vertice(x + Math.cos(b) * R, y + Math.sin(b) * R, 1, 0, ...c); }
    });
  }
  /* Doppler. A câmera e os olhos ficam parados na sala; quem anda é a fonte. Se os olhos andassem junto com ela, as ondas
   * chegariam no mesmo ritmo em que saem e ninguém veria cor nenhuma mudar.
   * Cada onda nasce onde a fonte está naquele instante e leva para sempre o lugar, a hora e a cor de quando nasceu. O olho
   * só muda de cor quando a onda nova chega até ele: a notícia viaja à velocidade da luz.
   * `fonte`: ela vai e vem entre dois olhos. `passa`: cruza a tela diante de um olho. */
  const FONTE = [800, 400], OLHOS = [[335, 400], [1265, 400]], OLHO = [800, 640], C = 150, PERIODO = 0.44, CURSO = 230, CP = 250, PP = 0.24, YP = 300, LADOS = 100;
  const gama = (b) => 1 / Math.sqrt(1 - b * b), corAngulo = (b, cos) => 550 * gama(b) * (1 - b * cos); // o relógio da fonte também anda mais devagar: daí o γ
  const CIRCULO = Array.from({ length: LADOS + 1 }, (_, n) => [Math.cos(n / LADOS * VOLTA), Math.sin(n / LADOS * VOLTA)]);
  const pintarOnda = (b) => CIRCULO.map(([c]) => O.corDe(corAngulo(b, c)));
  function anel(x, y, r, cores, forca) {
    const e = 4.5, v = (n, w) => palco.vertice(x + CIRCULO[n][0] * (r + w * e), y + CIRCULO[n][1] * (r + w * e), w, 0, cores[n][0] * forca, cores[n][1] * forca, cores[n][2] * forca);
    for (let n = 0; n < LADOS; n++) { v(n, -1); v(n, 1); v(n + 1, -1); v(n, 1); v(n + 1, 1); v(n + 1, -1); }
  }
  const forcaOnda = (r) => prender(r / 40, 0, 1) * Math.exp(-r / 420) * 0.75;
  const brilho = (x, y, r, c) => palco.clarao(x, y, r, 0, ...c, 24);
  const olhosX = () => { const perto = estreito() ? 75 : 0; return [OLHOS[0][0] + perto, OLHOS[1][0] - perto]; }; // em tela estreita os olhos chegam mais perto, para caberem inteiros
  // a fonte como se já viesse nesta velocidade há muito tempo
  function semearOndas(x, b) {
    const per = PERIODO * gama(b), cores = pintarOnda(b), o = { t: 0, x, b, falta: per * 0.5, veu: 1, sai: false, lista: [] };
    for (let k = 21; k >= 0; k--) { const id = per * (k + 0.5); o.lista.push({ t: -id, x: x - b * C * id, b, cores }); } return o;
  }
  function andarFonte(dt) {
    if (!est.ondas || parado()) { if (!est.ondas || est.ondas.b !== est.beta || est.ondas.x !== FONTE[0] || est.ondas.t) est.ondas = semearOndas(FONTE[0], est.beta); return; }
    const o = est.ondas, per = PERIODO * gama(est.beta); o.b = est.beta; o.t += dt; o.x += o.b * C * dt; o.falta -= dt;
    while (o.falta <= 0) { const id = -o.falta; o.lista.push({ t: o.t - id, x: o.x - o.b * C * id, b: o.b, cores: pintarOnda(o.b) }); o.falta += per; }
    while (o.lista.length > 1 && (o.t - o.lista[1].t) * C > 1500) o.lista.shift();
    // no fim do curso a cena se apaga por um instante e recomeça do outro lado, na mesma velocidade
    if (Math.abs(o.x - FONTE[0]) > CURSO && (o.x - FONTE[0]) * o.b > 0) o.sai = true;
    o.veu = prender(o.veu + (o.sai ? -dt : dt) / 0.5, 0, 1);
    if (o.sai && o.veu <= 0) { est.ondas = semearOndas(FONTE[0] - Math.sign(o.b) * CURSO * 0.96, o.b); est.ondas.veu = 0; }
  }
  // cor da onda que está passando por um olho agora, entre a última crista que chegou e a próxima
  function chegando(x) {
    const { lista, t } = est.ondas; let antes = null;
    for (const q of lista) { const l = O.doppler(550, x > q.x ? -q.b : q.b), h = q.t + Math.abs(x - q.x) / C; if (h > t) return antes ? misturar(antes.l, l, (t - antes.h) / (h - antes.h || 1)) : l; antes = { l, h }; }
    return antes.l;
  }
  const levaPassa = () => 1500 / (Math.max(0.05, Math.abs(est.beta)) * CP); // segundos para cruzar a tela
  const xPassa = (t) => { const b = est.beta; if (Math.abs(b) < 0.005) return 800; return 800 - Math.sign(b) * Math.min(740, Math.abs(b) * CP * levaPassa() / 2) + b * CP * t; }; // parada, fica diante do olho
  function ondas(dt) {
    palco.limpar(); const b = est.beta;
    if (est.modo !== 'fonte') est.ondas = null;
    if (est.modo === 'estrela') { const z = 1 - b * 2.2; brilho(800, 270, 62 * z, [2.6, 2.4, 2.1]); brilho(800, 270, 120 * z, [0.22, 0.2, 0.17]); return; }
    if (est.modo === 'passa') {
      const fim = levaPassa(); est.tPassa = parado() ? fim * 0.51 : est.tPassa + dt; if (est.tPassa > fim) est.tPassa = 0;
      const t = est.tPassa, per = PP * gama(b), k1 = Math.floor(t / per); if (est.coresDe !== b) { est.coresDe = b; est.cores = pintarOnda(b); }
      for (let k = Math.max(0, k1 - 24); k <= k1; k++) { const r = CP * (t - k * per), f = forcaOnda(r); if (f > 0.01) anel(xPassa(k * per), YP, r, est.cores, f); }
      brilho(xPassa(t), YP, 14, [3, 4, 2.4]);
      let te = t; for (let i = 0; i < 60; i++) te = t - Math.hypot(OLHO[0] - xPassa(te), OLHO[1] - YP) / CP; // instante em que saiu a luz que chega agora
      const X = OLHO[0] - xPassa(te); est.visto[0] = te < 0 && Math.abs(b) >= 0.005 ? null : corAngulo(b, X / Math.hypot(X, OLHO[1] - YP));
    } else {
      andarFonte(dt); const o = est.ondas; for (const q of o.lista) { const r = C * (o.t - q.t), f = forcaOnda(r) * o.veu; if (f > 0.01) anel(q.x, FONTE[1], r, q.cores, f); }
      brilho(o.x, FONTE[1], 13, [3 * o.veu, 4 * o.veu, 2.4 * o.veu]); est.visto = olhosX().map(chegando);
    }
    est.visto.forEach((l, i) => { if (l && !parado()) est.giroOnda[i] = (est.giroOnda[i] + dt * 1.6 * 550 / l) % 1; }); // toda luz chega à mesma velocidade: com cristas mais juntas, passam mais por segundo
  }

  /* ---------- pontos de luz no recipiente ---------- */
  const VEL = 205, INICIO = -380, FIM = 285; let relogioGrao = 0;
  function zerarGraos() { est.graos = []; est.entrou = est.saiu = 0; }
  function moverGraos(dt) {
    const L = est.para.cuveta.l, A = est.conc; relogioGrao += dt;
    while (relogioGrao > 0.12) { relogioGrao -= 0.12; const p = A > 0.01 ? -Math.log10(1 - Math.random()) / A : 9; est.graos.push({ d: INICIO, y: (Math.random() - 0.5) * 22, ate: p < 1 ? (p - 0.5) * L : Infinity, morto: 0 }); }
    for (const g of est.graos) { const a = g.d; if (g.morto) g.morto += dt; else g.d += VEL * dt / (Math.abs(a) < L / 2 ? O.indiceGrupo('liquido') : 1); if (a < -L / 2 && g.d >= -L / 2) est.entrou++; if (a < L / 2 && g.d >= L / 2) est.saiu++; if (!g.morto && g.d >= g.ate) g.morto = 0.001; }
    est.graos = est.graos.filter((g) => g.d < FIM && g.morto < 0.35);
  }

  /* ---------- vidro, medidas e rótulos ---------- */
  const g = palco.g2, P = (x, y) => palco.tela(x, y);
  const escreve = (t, x, y, alinha = 'center', corT = '#fff', f = '600 14px Manrope, sans-serif') => { g.font = f; g.textAlign = alinha; g.textBaseline = 'middle'; const w = g.measureText(t).width, antes = alinha === 'left' ? 0 : alinha === 'right' ? w : w / 2; x = Math.max(8, Math.min(palco.L - w - 8, x - antes)) + antes; g.shadowColor = '#000'; g.shadowBlur = 9; g.fillStyle = corT; g.fillText(t, x, y); g.shadowBlur = 0; };
  const corCss = (l, f = 1) => `rgb(${O.corDe(l).map((v) => Math.round(255 * Cor.gama(Math.min(1, v * f)))).join(' ')})`;
  function desenharVidro(dt) {
    const k = palco.dv, a = ATOS[est.ato], e = palco.cam.e, abre = corpo.dataset.estado === 'abertura';
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, palco.L, palco.A); g.lineJoin = 'round';
    if (a.cena().feixe) (est.corpos || []).forEach((c) => desenharCorpo(c, a, e, abre));
    if (abre) return;
    if (a.larga && est.u >= 1) { if (est.para.papel) desenharPapel(e); else if (est.abertura) desenharAbertura(e); }
    if (a.nome === 'Refração' && est.u >= 1) { if (est.frentes) desenharFrentes(e); else desenharAngulos(e); if (est.corrida) desenharCorrida(e); }
    if (a.graos && est.u >= 1) desenharGraos(dt, e);
    if (a.discos) { if (est.lupa) desenharLupa(dt, e); else if (!est.discosAlvo) rotularDiscos(); }
    if (a.ondas) desenharDoppler(e);
    if (a.nome === 'Branco' && est.para.placa && est.u >= 1) escreve(`placa: barra o ${est.para.placa}`, ...P(800, 672));
  }
  function desenharCorpo(c, a, e, abre) {
    const p = c.pts.map((q) => P(...q)), mx = p.reduce((s, q) => s + q[0], 0) / p.length, my = p.reduce((s, q) => s + q[1], 0) / p.length, cam = (q, f) => [mx + (q[0] - mx) * f, my + (q[1] - my) * f];
    const trilha = (f) => { g.beginPath(); p.forEach((q, j) => g[j ? 'lineTo' : 'moveTo'](...cam(q, f))); g.closePath(); };
    trilha(1); if (c.papel) return;
    if (c.bloqueia) { g.fillStyle = '#1c1c1a'; g.fill(); g.strokeStyle = corCss((c.bloqueia[0] + c.bloqueia[1]) / 2); g.lineWidth = 2; g.stroke(); return; }
    if (c.corante) { const t = [440, 540, 640].map((l) => O.transmitancia(O.absorbancia(c.corante, c.conc, l))); g.fillStyle = `rgb(${Math.round(255 * t[2])} ${Math.round(255 * t[1])} ${Math.round(255 * t[0])} / .16)`; } else { const dg = g.createLinearGradient(...p[0], ...p[1]); dg.addColorStop(0, 'rgb(255 255 255 / .10)'); dg.addColorStop(0.55, 'rgb(255 255 255 / .02)'); dg.addColorStop(1, 'rgb(255 255 255 / .07)'); g.fillStyle = dg; }
    g.fill();
    // chanfro: dá espessura ao vidro visto de cima
    g.lineWidth = 1; g.strokeStyle = 'rgb(255 255 255 / .20)'; trilha(0.84); g.stroke(); g.beginPath(); p.forEach((q) => { g.moveTo(...q); g.lineTo(...cam(q, 0.84)); }); g.stroke();
    p.forEach((q, j) => { const r = p[(j + 1) % p.length], l = g.createLinearGradient(...q, ...r); l.addColorStop(0, 'rgb(255 255 255 / .85)'); l.addColorStop(0.5, 'rgb(255 255 255 / .30)'); l.addColorStop(1, 'rgb(255 255 255 / .7)'); g.strokeStyle = l; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...q); g.lineTo(...r); g.stroke(); });
    if (a.larga && !abre && c.i != null) {
      const q = est.para.prismas[c.i]; // número do lado de dentro da roda, fora do caminho da luz
      const vx = CENTRO[0] - q.x, vy = CENTRO[1] - q.y, h = Math.hypot(vx, vy) || 1; escreve(String(c.i + 1), mx + vx / h * 26 * e, my + vy / h * 26 * e, 'center', 'rgb(255 255 255 / .9)', 'italic 500 24px "Cormorant Garamond", serif');
      if (c.i === est.sel || c.i === est.sobre) { const r = q.r * e * 1.32, w = q.ang; g.strokeStyle = `rgb(255 255 255 / ${c.i === est.sel ? 0.6 : 0.3})`; g.setLineDash([3, 6]); g.beginPath(); g.arc(mx, my, r, 0, VOLTA); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff'; g.beginPath(); g.arc(mx + Math.cos(w) * r, my + Math.sin(w) * r, 6, 0, VOLTA); g.fill(); }
    }
  }
  /* O papel visto de lado, no lugar dele, e o que aparece nele, ampliado. */
  const papel = { chave: '' };
  function desenharPapel(e) {
    const q0 = est.para.prismas[0], chave = [est.papel, q0.x, q0.y, q0.ang].join();
    if (papel.chave !== chave) { const c = montar(); if (!c.corpos.some((q) => q.papel)) return; Object.assign(papel, { chave }, noPapel(c)); }
    const { cores, p, M, N, largura } = papel, ux = -Math.sin(p.a), uy = Math.cos(p.a), em = (t, r) => P(p.x + ux * t + Math.cos(p.a) * r, p.y + uy * t + Math.sin(p.a) * r);
    g.lineWidth = Math.max(5, 7 * e); g.lineCap = 'butt'; g.strokeStyle = '#e9e6dd'; g.beginPath(); g.moveTo(...em(-M, 5)); g.lineTo(...em(M, 5)); g.stroke();
    const W = Math.max(250, 420 * e), h = Math.max(44, 76 * e), [cx, y0] = P(690, 470), x0 = Math.max(12, cx - W / 2);
    g.strokeStyle = 'rgb(255 255 255 / .35)'; g.lineWidth = 1; g.setLineDash([3, 6]); g.beginPath(); g.moveTo(...em(M, 5)); g.lineTo(x0 + W + 8, y0 + h / 2); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#0b0b0a'; g.fillRect(x0, y0, W, h); const z = 0.8; // o quadro corta as pontas do papel
    for (let i = 0; i < N; i++) { const u = (N - 1 - i) / N, v = (u - 0.5) / z + 0.5; if (v > -1 / N / z && v < 1) { const a = Math.max(0, v), b = Math.min(1, v + 1 / N / z); g.fillStyle = cores[i]; g.fillRect(x0 + a * W, y0, (b - a) * W + 0.7, h); } }
    g.strokeStyle = 'rgb(255 255 255 / .5)'; g.strokeRect(x0, y0, W, h); est.leque = largura;
    escreve('no papel, ampliado', x0 + W / 2, y0 - 20); escreve(largura < 1 ? 'cores empilhadas: quase branco' : `cores abertas em ${num(largura, 1)} larguras do feixe`, x0 + W / 2, y0 + h + 22);
  }
  function desenharAbertura(e) { // ângulo entre 440 e 680 nm depois do último prisma
    const c = montar(), [v, r, m] = [440, 680, 550].map((l) => percurso(l, c).at(-1)), A = (s) => Math.atan2(s[3] - s[1], s[2] - s[0]); let d = Math.abs(A(v) - A(r)); if (d > Math.PI) d = VOLTA - d;
    const a = A(m), q = est.qtd < 4 ? 210 : 240, fora = 95; est.angulo = d / RAD; escreve(`leque de ${num(d / RAD, 1)}°`, ...P(m[0] + Math.cos(a) * q + Math.sin(a) * fora, m[1] + Math.sin(a) * q - Math.cos(a) * fora), 'center', '#fff', '600 16px Manrope, sans-serif');
  }
  function desenharAngulos(e) {
    const f = O.primeiraFace(montar(), 550); if (!f || !f.dentro) return;
    const [x, y] = P(f.x, f.y), R = 92 * e, w = Math.atan2(f.ny, f.nx), ent = est.para.feixe.ang + Math.PI, den = Math.atan2(f.dentro[1], f.dentro[0]);
    g.strokeStyle = 'rgb(255 255 255 / .8)'; g.lineWidth = 1.3; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(x + f.nx * R * 1.8, y + f.ny * R * 1.8); g.lineTo(x - f.nx * R * 1.5, y - f.ny * R * 1.5); g.stroke(); g.setLineDash([]);
    const arco = (a0, a1, r, t) => { let d = (a1 - a0) % VOLTA; if (d > Math.PI) d -= VOLTA; if (d < -Math.PI) d += VOLTA; if (Math.abs(d) < 0.03) return; g.beginPath(); g.arc(x, y, r, a0, a0 + d, d < 0); g.stroke(); escreve(t, x + Math.cos(a0 + d / 2) * (r + 34), y + Math.sin(a0 + d / 2) * (r + 24)); };
    arco(w, ent, R * 0.9, `θ1 ${num(f.t1 / RAD)}°`); arco(w + Math.PI, den, R * 0.8, `θ2 ${num(f.t2 / RAD)}°`);
    const q = O.trajeto(montar(), 550).find((v) => v.saida); if (q && q.total) { const [X, Y] = P(q.x, q.y); g.strokeStyle = 'rgb(255 255 255 / .8)'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(X + q.nx * R * 0.9, Y + q.ny * R * 0.9); g.lineTo(X - q.nx * R * 0.9, Y - q.ny * R * 0.9); g.stroke(); g.setLineDash([]); escreve('reflexão total', X + q.nx * (R + 12) + 40 * e, Y + q.ny * (R + 12)); }
  }
  /* Frentes de onda: cada ponto da linha anda 1 no ar e 1/n no vidro. A linha se dobra sozinha ao cruzar a face. */
  function desenharFrentes(e) {
    const c = montar(), { feixe } = c, n = O.indice(est.vidro, 550), dx = Math.cos(feixe.ang), dy = Math.sin(feixe.ang), w = feixe.larg / 2 * 0.92, passo = 30, N = 18, raios = [];
    for (let i = 0; i <= N; i++) { const s = (i / N * 2 - 1) * w, f = O.primeiraFace({ corpos: c.corpos, feixe: { ...feixe, x: feixe.x - dy * s, y: feixe.y + dx * s } }, 550); if (!f || !f.dentro) { raios.push(null); continue; } const q = O.alcance(c.corpos[0].pts, f.x, f.y, f.dentro); raios.push({ f, ate: Math.hypot(f.x - feixe.x + dy * s, f.y - feixe.y - dx * s), q }); }
    const meio = raios[N / 2]; if (!meio) return; const t = (parado() ? 0.5 : est.t * 1.5) % 1;
    for (let k = -14; k < 16; k++) {
      const fase = meio.ate + (k + t) * passo; g.beginPath(); let caneta = false;
      for (const r of raios) { if (!r) { caneta = false; continue; } const d = fase - r.ate; let p; if (d < 0) p = [r.f.x + dx * d, r.f.y + dy * d]; else { const m = d / n; if (m > r.q) { caneta = false; continue; } p = [r.f.x + r.f.dentro[0] * m, r.f.y + r.f.dentro[1] * m]; } g[caneta ? 'lineTo' : 'moveTo'](...P(...p)); caneta = true; }
      g.strokeStyle = `rgb(255 255 255 / ${0.9 * prender((k + 14) / 5, 0, 1)})`; g.lineWidth = 2; g.stroke();
    }
    escreve('no ar: depressa', ...P(455, 405)); escreve('no vidro: devagar', ...P(762, 632));
  }
  /* Dois pulsos partem juntos; no vidro, o violeta fica para trás e sai por outro lado. */
  function desenharCorrida(e) {
    const c = montar(), o = parado() ? 520 : -260 + (est.t * 210) % 1150;
    [[420, 'violeta'], [660, 'vermelho']].forEach(([l, nome], i) => {
      const s = percurso(l, c); if (s.length < 3) return; const fim = s[2], u = 330, h = Math.hypot(fim[2] - fim[0], fim[3] - fim[1]), q = P(fim[0] + (fim[2] - fim[0]) / h * u, fim[1] + (fim[3] - fim[1]) / h * u);
      escreve(`${nome}: n = ${num(O.indice(est.vidro, l), 3)}`, q[0] + (i ? 44 : -30), q[1] + (i ? -34 : 40), i ? 'left' : 'right');
      const p = P(...naTrilha(s, o)); g.fillStyle = corCss(l); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(p[0], p[1], 8 * Math.max(0.8, e), 0, VOLTA); g.fill(); g.stroke();
    });
  }
  function desenharGraos(dt, e) {
    const c = est.para.cuveta, l = O.CORANTES[est.corante].pico, cs = Math.cos(c.ang), sn = Math.sin(c.ang), em = (d, y) => P(c.x + cs * d - sn * y, c.y + sn * d + cs * y);
    const ponto = (x, y, v = 1, f = 1) => { g.fillStyle = corCss(l); g.strokeStyle = `rgb(0 0 0 / ${0.85 * v})`; g.globalAlpha = v; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 5.6 * Math.max(0.75, e) * f, 0, VOLTA); g.fill(); g.stroke(); g.globalAlpha = 1; };
    if (parado()) { // sem movimento: dez pontos chegam, e saem os que a transmitância deixa
      const T = O.transmitancia(est.conc), n = Math.round(10 * T); for (let i = 0; i < 10; i++) { ponto(...em(-c.l / 2 - 30 - i * 22, 0)); if (i < n) ponto(...em(c.l / 2 + 30 + i * 22, 0)); }
      const [u, v] = em(0, c.a / 2 + 42); escreve(`de cada 100 pontos, saem ${num(T * 100, T < 0.01 ? 1 : 0)}`, u, v + 10);
    } else moverGraos(dt);
    for (const q of est.graos) ponto(...em(q.d, q.y), q.morto ? 1 - q.morto / 0.35 : 1, q.morto ? 1 + q.morto * 2 : 1);
    const [x, y] = em(0, -c.a / 2 - 46); escreve(est.conc < 0.02 ? 'só água' : `corante ${O.CORANTES[est.corante].nome.toLowerCase()}`, x, y);
    if (!parado()) { const [u, v] = em(0, c.a / 2 + 42); escreve(`entraram ${est.entrou}, saíram ${est.saiu}`, u, v + 10); }
  }
  function rotularDiscos() { ['R', 'G', 'B'].forEach((t, i) => { const v = Math.round([est.r, est.g, est.b][i]); if (v < 4) return; const cx = est.discos.reduce((s, q) => s + q[0], 0) / 3, cy = est.discos.reduce((s, q) => s + q[1], 0) / 3, [x, y] = est.discos[i], d = Math.hypot(x - cx, y - cy) || 1; escreve(`${t} ${v}`, ...P(x + (x - cx) / d * 120, y + (y - cy) / d * 120)); }); }
  /* Um pedaço de tela visto de perto e de longe. A soma das três luzinhas fica por conta do olho de quem olha. */
  function desenharLupa(dt, e) {
    if (!parado()) est.tLupa += dt; const ciclo = est.tLupa % 13, z = parado() ? 0.35 : ciclo < 1.6 ? 0 : ciclo < 8.6 ? suave((ciclo - 1.6) / 7) : ciclo < 12 ? 1 : 1 - suave(ciclo - 12);
    const lado = 560 * e, [x0, y0] = P(800, 440).map((v) => v - lado / 2), k = palco.dv, p = Math.max(3, Math.round(170 * (4.4 / 170) ** z * Math.max(0.7, e) * k)), t = document.createElement('canvas'); t.width = t.height = p;
    const c = t.getContext('2d'), f = p / 3, m = p > 14 ? p * 0.055 : 0; c.fillStyle = '#050505'; c.fillRect(0, 0, p, p);
    [[est.r, 0, 0], [0, est.g, 0], [0, 0, est.b]].forEach((q, i) => { c.fillStyle = `rgb(${q.map(Math.round).join(' ')})`; c.fillRect(i * f + m, m, f - m * 2, p - m * 2); });
    g.save(); g.beginPath(); g.rect(x0, y0, lado, lado); g.clip(); g.setTransform(1, 0, 0, 1, x0 * k, y0 * k); g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(0, 0, lado * k, lado * k); g.restore();
    g.strokeStyle = 'rgb(255 255 255 / .35)'; g.lineWidth = 1; g.strokeRect(x0, y0, lado, lado);
    escreve(z < 0.25 ? 'um pedaço de tela, muito de perto' : z < 0.85 ? (parado() ? 'um pedaço de tela, de perto' : 'afastando…') : 'de longe, o olho soma', x0 + lado / 2, y0 + lado + 24);
  }
  function olho(x, y, l, e, sinal, k) { // olho cuja íris mostra a cor recebida
    const [X, Y] = P(x, y), r = 27 * Math.max(0.8, e); g.beginPath(); g.moveTo(X - r * 1.55, Y); g.quadraticCurveTo(X, Y - r * 1.75, X + r * 1.55, Y); g.quadraticCurveTo(X, Y + r * 1.75, X - r * 1.55, Y); g.fillStyle = '#f4f2ea'; g.shadowColor = '#000'; g.shadowBlur = 16; g.fill(); g.shadowBlur = 0;
    g.beginPath(); g.arc(X, Y, r * 0.76, 0, VOLTA); g.fillStyle = corCss(l); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#111'; g.stroke(); g.beginPath(); g.arc(X, Y, r * 0.3, 0, VOLTA); g.fillStyle = '#0b0b0a'; g.fill();
    escreve(`vê ${num(l)} nm`, X, Y - r * 1.75);
    // a onda que chega: cristas mais juntas ou mais espaçadas
    const W = 150 * e, yy = Y + r * 1.9, esc = l / 550 * 34 * e; g.fillStyle = 'rgb(8 8 7 / .78)'; g.fillRect(X - W / 2 - 8, yy - 19, W + 16, 38); g.beginPath(); for (let i = 0; i <= W; i += 2) { const a = (i / esc - sinal * est.giroOnda[k]) * VOLTA; g[i ? 'lineTo' : 'moveTo'](X - W / 2 + i, yy + Math.sin(a) * 11); } g.strokeStyle = corCss(l); g.lineWidth = 3; g.stroke();
  }
  function desenharDoppler(e) {
    const b = est.beta;
    if (est.modo === 'estrela') { espectro(e, b); return; }
    const seta = (x, y) => { if (Math.abs(b) < 0.01) return; const s = Math.sign(b), L = (50 + Math.abs(b) * 260) * e; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + s * 20, y); g.lineTo(x + s * L, y); g.lineTo(x + s * (L - 9), y - 6); g.moveTo(x + s * L, y); g.lineTo(x + s * (L - 9), y + 6); g.stroke(); };
    if (est.modo === 'passa') { seta(...P(xPassa(est.tPassa), YP)); const l = est.visto[0]; if (l) olho(...OLHO, l, e, 1, 0); else escreve('a luz ainda não chegou ao olho', ...P(...OLHO)); return; }
    const o = est.ondas; if (!o) return; g.globalAlpha = o.veu;
    if (est.nasce) { // pontos fixos no espaço: cada onda continua centrada onde nasceu
      const u = o.lista.slice(-9).reverse(); if (Math.abs(u[0].x - u.at(-1).x) > 24) { u.forEach((q, k) => { const [x, y] = P(q.x, FONTE[1]); g.fillStyle = `rgb(255 255 255 / ${1 - k / 10})`; g.beginPath(); g.arc(x, y, 2.6, 0, VOLTA); g.fill(); }); escreve('onde cada onda nasceu', ...P(u[4].x, FONTE[1] + 40)); }
    }
    seta(...P(o.x, FONTE[1])); g.globalAlpha = 1;
    olhosX().forEach((x, i) => olho(x, OLHOS[i][1], est.visto[i], e, i ? 1 : -1, i));
  }  // série de Balmer, no ar: λ = 364,5 · n² / (n² − 4). As do ultravioleta entram na faixa visível quando a estrela se afasta
  const BALMER = [3, 4, 5, 6, 7, 8, 9, 10].map((n) => 364.507 * n * n / (n * n - 4));
  function espectro(e, b) {
    const W = estreito() ? Math.min(palco.L * 0.88, 520) : 760 * e, [cx, y0] = P(800, 490), x0 = cx - W / 2, h = 44 * Math.max(0.7, e), X = (l) => x0 + (l - 380) / 340 * W, y1 = y0 + h + 62 * Math.max(0.8, e);
    const faixa = (y, beta, nome, acima) => {
      const gr = g.createLinearGradient(x0, 0, x0 + W, 0); for (let i = 0; i <= 34; i++) { const l = 380 + i * 10, q = 0.62 * prender(Math.min((l - 375) / 45, (735 - l) / 60), 0.12, 1); gr.addColorStop(i / 34, corCss(l, q)); }
      g.fillStyle = gr; g.fillRect(x0, y, W, h); g.fillStyle = '#000'; BALMER.forEach((l, i) => { const p = X(O.doppler(l, beta)), w = Math.max(1, 4 - i * 0.5); if (p > x0 && p < x0 + W) g.fillRect(p - w / 2, y, w, h); }); escreve(nome, x0, acima ? y - 16 : y + h + 18, 'left');
    };
    faixa(y0, 0, 'Hidrogênio no laboratório', true); faixa(y1, b, 'Hidrogênio na luz da estrela', false);
    g.strokeStyle = 'rgb(255 255 255 / .7)'; g.lineWidth = 1.3; g.setLineDash([4, 4]); for (const l of BALMER.slice(0, 4)) { const p = X(O.doppler(l, b)); if (p < x0 || p > x0 + W) continue; g.beginPath(); g.moveTo(X(l), y0 + h + 3); g.lineTo(p, y1 - 3); g.stroke(); } g.setLineDash([]);
    if (Math.abs(b) > 0.01) escreve(b > 0 ? 'ela se afasta' : 'ela se aproxima', ...P(800, 135));
  }

  /* ---------- pintura no ato RGBA ---------- */
  let meia = null, pintando = false;
  function chamarPintura() {
    if (meia || pintando) return; pintando = true;
    const q = new Pintura.Quadro(NaturezaMorta.L, NaturezaMorta.A), ps = NaturezaMorta.roteiro(); let i = 0;
    const passo = () => { const t = performance.now(); while (i < ps.length && performance.now() - t < 14) { const p = ps[i++]; q.depositar(q[p.tipo](p.o), 0, 1); } if (i < ps.length) return setTimeout(passo, 0); meia = q.reduzir(); $('espera').hidden = true; meia.acender(REF, $('folha-alfa').getContext('2d')); vestir(); };
    setTimeout(passo, 60);
  }
  const VIDRO_T = (l) => 0.02 + 0.95 / (1 + Math.exp(-(l - 604) / 8)); // vidro vermelho didático
  function vestir() {
    const a = Math.round(est.alfa * 100) / 100; $('veu').style.background = `rgba(205, 32, 36, ${a})`; $('rotulo-alfa').textContent = `rgba(205, 32, 36, ${a})`; $('rotulo-vidro').textContent = a ? `passa ${num(VIDRO_T(450) ** (a * 1.5) * 100)}% do azul e ${num(VIDRO_T(660) ** (a * 1.5) * 100)}% do vermelho` : 'sem vidro';
    $('folhas').classList.toggle('miolo', !!est.lupaPreto); if (!meia) return;
    const z = Cor.preparar({ id: 'vidro', brilho: 0.97, s: REF.s.map((v, i) => v * VIDRO_T(Cor.INI + i) ** (a * 1.5)) }); z.k = REF.k; z.exposicao = REF.exposicao;
    meia.acender(z, $('folha-vidro').getContext('2d'));
  }

  /* ---------- câmera ---------- */
  const celular = matchMedia('(max-width: 900px) and (orientation: portrait), (max-width: 600px)'), estreito = () => celular.matches; // a mesma regra do prismas.css
  function enquadre() {
    const abre = corpo.dataset.estado === 'abertura', painel = estreito() || abre ? 0 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--painel'));
    palco.cam.w = painel / Math.max(1, palco.L); return Math.min((palco.L - painel) / (estreito() ? 1080 : 1150), palco.A / 900);
  }

  /* ---------- laço ---------- */
  let rodando = false, ultimo = 0, sujo = true;
  function pedir() { sujo = true; if (!rodando && !document.hidden) { rodando = true; ultimo = performance.now(); requestAnimationFrame(laco); } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pedir(); });
  function laco(agora) {
    if (agora - ultimo < 1500) palco.ritmo(agora - ultimo);
    const dt = Math.max(0, Math.min(60, agora - ultimo)) / 1000; ultimo = agora; sujo = false;
    if (document.hidden) { rodando = false; return; }
    const a = ATOS[est.ato], abre = corpo.dataset.estado === 'abertura'; if (!parado()) est.t += dt;
    passarTweens(dt);
    if (est.u < 1) { est.inicio ??= agora; est.u = Math.min(1, (agora - est.inicio) / est.dur); tracarJa(); }
    else if (embala()) { est.embalo = Math.min(1, est.embalo + dt / 3); tracarJa(); }
    if (a.discos) discos(dt); else if (a.ondas) ondas(dt);
    if (abre) abertura(dt); else {
      est.frente = Math.min(1e6, est.frente + dt * (est.frente > 3500 ? 1e6 : 1500));
      const k = parado() ? 1 : 1 - Math.exp(-dt / 0.75), alvo = { x: 800, y: estreito() ? 455 : 470, z: 1 + (parado() ? 0 : Math.sin(est.t * 0.11) * 0.014) };
      for (const i of ['x', 'y', 'z']) est.cam[i] += (alvo[i] - est.cam[i]) * k;
    }
    Object.assign(palco.cam, { x: est.cam.x, y: est.cam.y }); palco.cam.e = enquadre() * est.cam.z;
    Object.assign(palco.uni, { tempo: est.t, frente: a.cena().feixe ? est.frente : 1e6, pulso: parado() || est.frentes || a.graos ? 0 : 0.6, nevoa: a.discos ? 0.12 : a.ondas ? 0.3 : 0.85, perfil: a.discos ? 16 : a.ondas ? 2 : 3.2, ganho: (a.discos ? 1.15 : a.ondas ? 1 : a.larga ? 3.6 : 1.25) * (a.nome === 'Refração' ? est.brilho : 1), expo: 2.3 });
    palco.desenhar(); desenharVidro(dt);
    if (!parado() || sujo || est.u < 1 || abre && !est.espera) requestAnimationFrame(laco); else rodando = false;
  }
  /* A luz dá a volta na rosácea e a câmera vai com ela; depois recua. */
  let tAbre = 0, trilha = null;
  function abertura(dt) {
    if (est.espera) return;
    tAbre += dt; trilha ??= percurso(560);
    const v = tAbre < 0.7 ? 0 : Math.min(760, (tAbre - 0.7) * 700); est.frente = tAbre < 0.7 ? -1500 : Math.max(est.frente, 60) + v * dt;
    const longe = est.frente > 1900, [x, y] = naTrilha(trilha, Math.max(-260, est.frente - 40)), k = 1 - Math.exp(-dt / (longe ? 0.95 : 0.45));
    const alvo = longe ? { x: 760, y: 455, z: 0.98 } : { x: x + 30, y, z: 2.05 };
    for (const i of ['x', 'y', 'z']) est.cam[i] += (alvo[i] - est.cam[i]) * k;
    if (est.frente > 5200 || tAbre > 11) fimAbertura();
  }
  function fimAbertura() { if (corpo.dataset.estado !== 'abertura') return; est.espera = false; est.frente = 1e6; corpo.dataset.estado = 'sala'; medir(); irPasso(est.passo); }
  $('comecar').addEventListener('click', () => { est.espera = false; $('reduzido').checked = false; $('reduzido').dispatchEvent(new Event('change')); $('comecar').hidden = $('aviso').hidden = true; $('pular').textContent = 'Pular abertura'; $('pular').focus(); pedir(); });
  $('pular').addEventListener('click', () => { if (est.espera) lembrar(); est.cam = { x: 800, y: 460, z: 1 }; fimAbertura(); $('ato-titulo').focus({ preventScroll: true }); });

  /* ---------- passos e atos ---------- */
  function irPasso(i, focar = false) {
    const a = ATOS[est.ato], foco = document.activeElement, noMarco = $('marcos').contains(foco); est.passo = i; limparAgenda(); Glossario.fechar();
    $('passo').innerHTML = Glossario.marcar(a.passos[i].t);
    const ult = i === a.passos.length - 1, fim = est.ato === ATOS.length - 1;
    $('antes').disabled = i === 0 && est.ato === 0; $('seguinte').textContent = !ult ? 'Próximo' : fim ? 'Menu' : 'Próximo ato'; $('seguinte').classList.toggle('claro', true);
    $('marcos').replaceChildren(...a.passos.map((_, n) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Passo ${n + 1} de ${a.passos.length}`); if (n === i) b.setAttribute('aria-current', 'step'); b.addEventListener('click', () => { pararAuto(); irPasso(n); }); return b; }));
    if (noMarco) $('marcos').children[i].focus({ preventScroll: true }); else if (foco === $('antes') && $('antes').disabled) $('seguinte').focus({ preventScroll: true }); // o foco do teclado não se perde
    $('ato-conta').textContent = `Ato ${est.ato + 1} de ${ATOS.length}, passo ${i + 1} de ${a.passos.length}`;
    $('passo').classList.remove('novo'); void $('passo').offsetWidth; $('passo').classList.add('novo');
    if (corpo.dataset.estado !== 'abertura') { est.corrida = est.lupaPreto = est.abertura = false; a.passos[i].faz(); campos.beta?.ajustar(est.beta); }
    if (est.folhas) vestir(); ler(); pedir(); if (focar) $('passo').focus({ preventScroll: true }); agendarAuto();
  }
  const seguinte = () => { const a = ATOS[est.ato]; if (est.passo < a.passos.length - 1) irPasso(est.passo + 1); else if (est.ato < ATOS.length - 1) irPara(est.ato + 1); else { pararAuto(); sairPara('index.html'); } };
  $('seguinte').addEventListener('click', () => { pararAuto(); seguinte(); });
  $('antes').addEventListener('click', () => { pararAuto(); if (est.passo) irPasso(est.passo - 1); else if (est.ato) { irPara(est.ato - 1); irPasso(ATOS[est.ato].passos.length - 1); } });
  let relogioAuto = 0;
  function agendarAuto() { clearTimeout(relogioAuto); if (est.auto) relogioAuto = setTimeout(() => { if (est.auto) { if (est.ato === ATOS.length - 1 && est.passo === ATOS[est.ato].passos.length - 1) pararAuto(); else seguinte(); } }, Math.max(9500, 4500 + $('passo').textContent.length * 48)); }
  function pararAuto() { clearTimeout(relogioAuto); if (!est.auto) return; est.auto = false; $('assistir').setAttribute('aria-pressed', 'false'); $('assistir').textContent = 'Assistir'; }
  $('assistir').addEventListener('click', () => { if (est.auto) return pararAuto(); est.auto = true; $('assistir').setAttribute('aria-pressed', 'true'); $('assistir').textContent = 'Parar'; irPasso(est.passo); });
  document.addEventListener('ajuda', pararAuto);

  function irPara(i, focar = false) {
    const antes = ATOS[est.ato], novo = ATOS[i]; if (i !== est.ato) antes.sair?.(); limparAgenda(); tweens.clear(); campos = {};
    est.ato = i; est.passo = 0; est.sel = -1; est.sobre = -1; est.embalo = 0; zerarGraos();
    $('ato-titulo').textContent = novo.titulo; $('ato-nota').innerHTML = Glossario.marcar(novo.nota); $('ato-mais').open = false;
    $('folhas').hidden = !novo.folhas; if (novo.folhas) { chamarPintura(); vestir(); }
    const vinha = est.para && antes.cena().feixe && novo.cena().feixe; if (i === 1) trem(1); muda(vinha ? 1900 : 0); if (!vinha && novo.cena().feixe && corpo.dataset.estado !== 'abertura') est.frente = parado() ? 1e6 : 0;
    if (!novo.cena().feixe) palco.limpar();
    $('ato-controles').replaceChildren(...novo.controles());
    [...$('atos').querySelectorAll('button')].forEach((b, n) => { if (n === i) { b.setAttribute('aria-current', 'step'); if (estreito()) { const o = $('atos').parentElement; o.scrollTo({ left: b.offsetLeft - o.clientWidth / 2 + b.offsetWidth / 2 }); } } else b.removeAttribute('aria-current'); });
    corpo.classList.remove('trocando'); void corpo.offsetWidth; corpo.classList.add('trocando');
    $('texto').scrollTop = 0; if (focar && !estreito()) $('ato-titulo').focus({ preventScroll: true });
    try { history.replaceState(null, '', `${location.pathname}${location.search}#ato-${i + 1}`); } catch (_) { /* arquivo local */ }
    $('vidro').setAttribute('aria-label', novo.discos ? 'Três fachos de luz, vermelho, verde e azul, que se somam.' : novo.ondas ? 'Uma fonte de luz com ondas em círculos e olhos que mostram a cor recebida.' : `Mesa de luz do ato ${novo.nome}.`);
    irPasso(0);
  }

  /* ---------- arraste ---------- */
  const vidro = $('vidro'), onde = (e) => { const b = vidro.getBoundingClientRect(); return palco.mundo(e.clientX - b.left, e.clientY - b.top); };
  function achar([x, y]) {
    const a = ATOS[est.ato];
    if (a.discos && !est.lupa) { let m = -1, d = 190; est.discos.forEach((q, i) => { const h = Math.hypot(q[0] - x, q[1] - y); if (h < d) { d = h; m = i; } }); return m < 0 ? null : { i: m, disco: true }; }
    if (!a.larga) return null;
    const folga = 26 / palco.cam.e;
    if (est.sel >= 0) { const p = est.para.prismas[est.sel], h = Math.hypot(p.x - x, p.y - y); if (Math.abs(h - p.r * 1.32) < folga) return { i: est.sel, girar: true }; }
    let m = -1, d = 1e9; est.para.prismas.forEach((p, i) => { const h = Math.hypot(p.x - x, p.y - y); if (p.r && h < Math.max(p.r * 0.8, folga) && h < d) { d = h; m = i; } }); return m < 0 ? null : { i: m };
  }
  vidro.addEventListener('pointerdown', (e) => {
    const p = onde(e), q = achar(p); if (!q) { if (ATOS[est.ato].larga) { est.sel = -1; ler(); pedir(); } return; }
    e.preventDefault(); vidro.setPointerCapture(e.pointerId); tomarControle(); est.discosAlvo = null; if (!q.disco) escolherPrisma(q.i);
    const o = q.disco ? est.discos[q.i] : null, c = q.disco ? null : est.para.prismas[q.i];
    est.arrasto = { ...q, dx: (o ? o[0] : c.x) - p[0], dy: (o ? o[1] : c.y) - p[1], a0: c && c.ang - Math.atan2(p[1] - c.y, p[0] - c.x) };
  });
  vidro.addEventListener('pointermove', (e) => {
    const p = onde(e), q = est.arrasto;
    if (!q) { const a = achar(p), i = a && !a.disco ? a.i : -1; vidro.style.cursor = a ? (a.girar ? 'alias' : 'grab') : ''; if (i !== est.sobre) { est.sobre = i; pedir(); } return; }
    if (q.disco) est.discos[q.i] = [prender(p[0] + q.dx, 320, 1280), prender(p[1] + q.dy, 150, 760)];
    else { const c = est.para.prismas[q.i]; if (q.girar) { assentar(q.i, c.x, c.y, q.a0 + Math.atan2(p[1] - c.y, p[0] - c.x)); escolherPrisma(q.i); } else assentar(q.i, p[0] + q.dx, p[1] + q.dy, c.ang); tracarJa(); }
    pedir();
  });
  const soltar = () => { if (!est.arrasto) return; est.arrasto = null; tracarSeFeixe(); pedir(); };
  vidro.addEventListener('pointerup', soltar); vidro.addEventListener('pointercancel', soltar);
  vidro.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (achar(onde(t))) e.preventDefault(); }, { passive: false }); // arrastar uma peça não rola a página
  vidro.addEventListener('wheel', (e) => { const q = achar(onde(e)); if (!q || q.disco) return; e.preventDefault(); tomarControle(); const c = est.para.prismas[q.i]; assentar(q.i, c.x, c.y, c.ang + O.passoRoda(e) * (e.shiftKey ? 0.1 : 0.6) * RAD); escolherPrisma(q.i); tracarJa(); }, { passive: false });

  function sairPara(u) { const navegar = () => { if (globalThis.CentralPwaNav) globalThis.CentralPwaNav.navigate(u); else location.assign(u); }; if (parado()) { navegar(); return; } corpo.classList.add('saindo'); setTimeout(navegar, 750); }
  for (const l of document.querySelectorAll('.volta')) l.addEventListener('click', (e) => { if (e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return; e.preventDefault(); sairPara(l.href); });
  addEventListener('pageshow', (e) => { if (e.persisted) corpo.classList.remove('saindo'); });
  function medir() { palco.medir(); enquadre(); pedir(); }
  new ResizeObserver(medir).observe($('luz'));

  /* ---------- montagem ---------- */
  const sala = { est, num, anima, muda, depois, definir, marcar, atualizar, trem, atualizarCampos, deslizante, escolha, botoes, campoPrisma, escolherPrisma, noFeixe, feixePor, rosacea, quarteto, montar, trajetoVerde: () => O.trajeto(montar(), 550), discosEm, zerarGraos, vestir, ler, nomeOnda, nomeRgb };
  const ATOS = roteiroDosAtos(sala);
  ATOS.forEach((a, i) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = a.nome; b.addEventListener('click', () => { pararAuto(); irPara(i, true); }); li.append(b); $('atos').append(li); });
  globalThis.Sala = { ...sala, palco, irPara, irPasso, fimAbertura, percurso, tweens, get meia() { return meia; }, ATOS };
  addEventListener('hashchange', () => { const m = /^#ato-([1-7])$/.exec(location.hash); if (!m || m[1] - 1 === est.ato) return; pararAuto(); fimAbertura(); irPara(m[1] - 1, true); });
  palco.medir();
  const alvo = /^#ato-([1-7])$/.exec(location.hash), direto = !!alvo && alvo[1] !== '1';
  est.cam = { x: 420, y: 230, z: 2.05 }; irPara(direto ? alvo[1] - 1 : 0); est.frente = -1500;
  if (!salvo && parado() && !direto && !pedido.has('pular')) { // sem escolha anterior: pergunta, em vez de esconder a cena
    est.espera = true; $('comecar').hidden = $('aviso').hidden = false; $('pular').textContent = 'Entrar sem movimento';
  } else if (direto || parado() || pedido.has('pular')) { est.cam = { x: 800, y: 460, z: 1 }; fimAbertura(); }
  pedir();
})();
