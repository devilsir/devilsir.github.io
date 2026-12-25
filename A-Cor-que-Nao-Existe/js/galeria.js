/* A Galeria Apagada: cena e interação. As encomendas e a conferência estão em fases.js; as pinturas, em quadros.js. */
(function () {
  'use strict';
  const { Cor, Otica: O, Palco, Fases: F, Quadros, Glossario } = globalThis, $ = (id) => document.getElementById(id), corpo = document.body, RAD = Math.PI / 180, VOLTA = 2 * Math.PI;
  const num = (v, n = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: n, maximumFractionDigits: n }).replace('-', '−'), prender = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (t) => t * t * (3 - 2 * t);
  const volta180 = (a) => ((a + 180) % 360 + 360) % 360 - 180;

  /* ---------- preferências e progresso ---------- */
  const MOV = 'a-cor-que-nao-existe.movimento', PROG = 'a-cor-que-nao-existe.galeria';
  const ler = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } }, gravar = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* sem armazenamento: vale só nesta visita */ } };
  const salvo = ler(MOV); $('reduzido').checked = salvo ? salvo === 'nao' : matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parado = () => $('reduzido').checked; corpo.classList.toggle('reduzido', parado());
  $('reduzido').addEventListener('change', () => { gravar(MOV, parado() ? 'nao' : 'sim'); corpo.classList.toggle('reduzido', parado()); if (parado()) frente = 1e6; pedir(); });
  let feito = {}; try { feito = JSON.parse(ler(PROG)) || {}; } catch (_) { /* registro ilegível: começa de novo */ }
  const guardar = () => gravar(PROG, JSON.stringify(feito));

  /* ---------- estado ---------- */
  const palco = new Palco($('luz'), $('vidro')); palco.aoVoltar = () => { sujoLuz = true; pedir(); };
  let i = -1, f = null, est = null, enc = [], med = null, notas = [], quadro = null, sel = 0, sobre = -1, arrasto = null, dicas = 0, mostrou = false, entregue = false, tween = null, t = 0, frente = 1e6, sujoLuz = false, sujoQuadro = false, caixas = null, pediu = 0, crista = 0.5;
  const nota = () => notas.length ? Math.min(...notas) : 0;

  /* ---------- controles ---------- */
  let serie = 0, campos = {};
  const elm = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
  function deslizante(nome, min, max, passo, txt, le, escreve, fino) {
    const id = `c${++serie}`, barra = `<input type="range" id="${id}" min="${min}" max="${max}" step="${passo}">`, e = elm(`<div class="campo"><label for="${id}">${nome}</label><output for="${id}"></output>${fino ? `<div class="fino"><button type="button" aria-label="${nome}: menos ${num(fino, 1)}">−</button>${barra}<button type="button" aria-label="${nome}: mais ${num(fino, 1)}">+</button></div>` : barra}</div>`), r = e.querySelector('input'), o = e.querySelector('output');
    e.ajustar = () => { const v = le(); if (document.activeElement !== r || Math.abs(r.value - v) > passo) r.value = v; o.textContent = txt(v); r.setAttribute('aria-valuetext', txt(v)); };
    r.addEventListener('input', () => { tween = null; escreve(+r.value); mexeu(); });
    e.querySelectorAll('.fino button').forEach((b, n) => { // toque simples: passo fino; segurar repete
      let rel = 0; const anda = () => { tween = null; escreve(le() + (n ? fino : -fino)); mexeu(); }, para = () => clearTimeout(rel);
      b.addEventListener('pointerdown', (ev) => { if (ev.button) return; anda(); const rep = () => { anda(); rel = setTimeout(rep, 45); }; rel = setTimeout(rep, 380); });
      for (const x of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(x, para); b.addEventListener('click', (ev) => { if (!ev.detail) anda(); }); // teclado
    });
    e.ajustar(); return e;
  }
  function escolha(nome, ops, le, escreve) {
    const id = `g${++serie}`, e = elm(`<fieldset class="escolha"><legend>${nome}</legend>${ops.map(([v, s]) => `<label><input type="radio" name="${id}" value="${v}"><span>${s}</span></label>`).join('')}</fieldset>`);
    e.ajustar = () => { for (const r of e.querySelectorAll('input')) r.checked = r.value === String(le()); }; e.addEventListener('change', (ev) => { tween = null; escreve(ev.target.value); }); e.ajustar(); return e;
  }
  const par = (...l) => { const d = document.createElement('div'); d.className = 'par'; d.append(...l); return d; };
  const NOMES = { prisma: 'Prisma', espelho: 'Espelho', cuveta: 'Recipiente' };
  function montarControles() {
    const c = $('comandos'), p = () => est.pecas[sel], l = []; campos = {};
    if (f.movel) l.push(campos.beta = deslizante('Velocidade da lanterna', -30, 30, 1, (v) => v > 0 ? `${num(v)}% da luz, se afastando` : v < 0 ? `${num(-v)}% da luz, se aproximando` : 'parada', () => Math.round(est.beta * 100), (v) => { est.beta = v / 100; }));
    if (f.pecas[0].tipo === 'cuveta') f.pecas.forEach((_, n) => {
      const q = () => est.pecas[n]; l.push(par(campos[`cor${n}`] = escolha(`Corante ${n + 1}`, [['amarelo', 'Amarelo'], ['magenta', 'Magenta'], ['ciano', 'Ciano']], () => q().corante, (v) => { q().corante = v; mexeu(); }), campos[`conc${n}`] = deslizante('Dose', 0, 2.5, 0.05, (v) => `A = ${num(v, 2)}`, () => q().conc, (v) => { q().conc = v; })));
    }); else {
      if (f.pecas.length > 1) l.push(campos.sel = escolha('Peça', f.pecas.map((q, n) => [n, `${NOMES[q.tipo]} ${f.pecas.filter((x) => x.tipo === q.tipo).length > 1 ? n + 1 : ''}`.trim()]), () => sel, (v) => escolher(+v)));
      l.push(campos.giro = deslizante('Giro', -180, 180, 0.1, (v) => `${num(v, 1)}°`, () => volta180(p().ang), (v) => { p().ang = v; }, 0.1));
      if (f.pecas.some((q) => q.livre)) l.push(par(campos.x = deslizante('Esquerda e direita', 60, 930, 1, (v) => num(v), () => p().x, (v) => { p().x = v; }), campos.y = deslizante('Cima e baixo', 45, 635, 1, (v) => num(v), () => p().y, (v) => { p().y = v; })));
    }
    c.replaceChildren(...l);
  }
  const ajustar = () => { for (const k in campos) campos[k].ajustar(); };
  function escolher(n) { sel = n; ajustar(); pedir(); }
  let boa = null; // última posição sem peças encavaladas
  function mexeu() {
    if (entregue) return; const p = est.pecas[sel];
    if (p.livre) { if (!F.acomodar(f, est, sel) && boa && boa.n === sel) Object.assign(p, boa.p); boa = { n: sel, p: { x: p.x, y: p.y, ang: p.ang } }; }
    ajustar(); sujoLuz = true; pedir(); }

  /* ---------- luz ---------- */
  function tracar() {
    palco.limpar(); sujoLuz = false; sujoQuadro = true; const faces = O.brilhoNasFaces();
    med = F.medir(f, est, (q, b, s) => { const r = F.recuo(q); palco.fita(...s.slice(0, 10), s[10] - r, s[11] - r, s[12], s[13], b.cor); if (s[10] > 0 && f.feixes[0].larg < 9) faces.juntar((s[0] + s[2]) / 2, (s[1] + s[3]) / 2, s[10] - r, s[12], b.cor); });
    faces.acender(palco, f.feixes[0].larg);
    notas = F.conferir(f, med, enc); medirCaixas(); facho(); mostrarNota();
  }
  /* Da fenda ao quadro: um facho com a soma das cores que entraram. */
  function facho() {
    if (!caixas || suposto) return; const tot = f.fendas.length, m = caixas.moldura;
    med.entra.forEach((x, k) => {
      if (!(x.energia > enc[k].energia * 0.004)) return; const z = f.fendas[k], forca = Math.min(1, x.energia / enc[k].energia) * 0.10 / Math.max(...enc[k].cor), c = x.cor.map((v) => v * forca), y = (u) => m.y + (m.b - m.y) * u;
      const [a, b] = caixas.embaixo ? [palco.mundo(m.x + (m.r - m.x) * k / tot, m.b), palco.mundo(m.x + (m.r - m.x) * (k + 1) / tot, m.b)] : [palco.mundo(m.x, y(k / tot)), palco.mundo(m.x, y((k + 1) / tot))];
      palco.fita(F.PAREDE, z.y - z.h / 2, F.PAREDE, z.y + z.h / 2, ...a, ...b, -1, 1, 1200, 1700, 1, 0.55, c);
    });
  }
  function medirCaixas() { const r = $('moldura').getBoundingClientRect(), o = $('luz').getBoundingClientRect(), m = $('mesa').getBoundingClientRect(); caixas = { moldura: { x: r.left - o.left, y: r.top - o.top, r: r.right - o.left, b: r.bottom - o.top }, embaixo: r.bottom - 4 < m.top }; }
  function pintarQuadro(luzes) { if (quadro) quadro.acender(luzes || med.entra.map((x, k) => F.acender(x, enc[k].energia)), $('quadro').getContext('2d')); }
  const PARTES = ['Vermelho, em cima', 'Verde, no meio', 'Azul, embaixo'];
  function montarMedidores() { $('jogo').classList.toggle('tres', f.fendas.length > 1); $('medidores').innerHTML = f.fendas.map((_, k) => `<div class="medidor"><span>${f.fendas.length > 1 ? PARTES[k] : f.contraste ? 'Figura visível' : 'Semelhança'}</span><output></output><div class="trilho"><i></i></div></div>`).join(''); }
  let passou = false, suposto = false; // suposto: a resposta mostra outra luz no quadro, então a mesa escurece
  function mostrarNota() {
    $('medidores').querySelectorAll('.medidor').forEach((e, k) => { const v = Math.round(notas[k] * 100); e.querySelector('output').textContent = `${v}%`; e.querySelector('i').style.transform = `scaleX(${v / 100})`; e.classList.toggle('fino95', v >= F.CAPRICHO * 100); });
    const ok = nota() >= F.APROVA; $('entregar').disabled = !ok; $('entregar').textContent = ok ? 'Entregar o quadro' : 'Meta: 80%';
    if (ok !== passou) { passou = ok; if (ok) $('aviso').textContent = 'A luz já serve. Você pode entregar o quadro ou melhorar o ajuste.'; }
    desenharEspectro();
  }
  const FUNDO = []; for (let l = 400; l <= 700; l += 4) FUNDO.push([l, `rgb(${O.corDe(l).map((v) => Math.round(255 * Cor.gama(Math.min(1, v)))).join(' ')})`]);
  function desenharEspectro() {
    const c = $('espectro'), W = c.clientWidth, H = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!W) return; c.width = W * d; c.height = H * d; const g = c.getContext('2d'); g.scale(d, d);
    const X = (l) => (l - 400) / 300 * W, uma = (s, topo) => (l) => H - 1 - Math.min(1, s[l - Cor.INI] / topo) * (H - 6), topos = enc.map((q) => Math.max(...q.s)), curva = (y) => { for (let l = 400; l <= 700; l += 2) g[l > 400 ? 'lineTo' : 'moveTo'](X(l), y(l)); };
    g.fillStyle = (() => { const q = g.createLinearGradient(0, 0, W, 0); for (const [l, s] of FUNDO) q.addColorStop((l - 400) / 300, s); return q; })();
    med.entra.forEach((x, k) => { g.beginPath(); curva(uma(x.s, topos[k])); g.lineTo(W, H); g.lineTo(0, H); g.fill(); });
    g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.setLineDash([4, 3]); if (!f.contraste) enc.forEach((q, k) => { g.beginPath(); curva(uma(q.s, topos[k])); g.stroke(); });
    const b = Cor.FAIXAS.map((z) => [z.nome, med.entra.reduce((s, x) => s + Cor.mediaFaixa(x.s, z), 0)]), m = Math.max(...b.map((q) => q[1])); $('espectro').setAttribute('aria-label', m ? `Entra na fenda: ${b.map(([n, v]) => `${n} ${Math.round(v / m * 100)}`).join(', ')}, em relação à faixa mais forte.` : 'Nenhuma luz entra na fenda.');
  }

  /* ---------- desenho das peças ---------- */
  const g = palco.g2, P = (x, y) => palco.tela(x, y), raio = (p) => p.tipo === 'prisma' ? p.r * 1.36 : p.l / 2 + 20;
  const escreve = (s, x, y, al = 'center', fonte = '600 13.5px Manrope, sans-serif') => { g.font = fonte; g.textAlign = al; g.textBaseline = 'middle'; g.shadowColor = '#000'; g.shadowBlur = 8; g.fillStyle = '#fff'; g.fillText(s, x, y); g.shadowBlur = 0; };
  function caminho(pts) { g.beginPath(); pts.forEach((q, n) => g[n ? 'lineTo' : 'moveTo'](...q)); g.closePath(); }
  function desenharPecas() {
    const k = palco.dv, e = palco.cam.e; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, palco.L, palco.A); if (!med) return; g.lineJoin = 'round';
    // parede com as fendas
    const x0 = P(F.PAREDE, 0)[0], esp = Math.max(6, 12 * e); let y = P(0, -20)[1]; const fimY = P(0, F.A + 10)[1];
    for (const z of [...f.fendas, null]) { const a = z ? P(0, z.y - z.h / 2)[1] : fimY; g.fillStyle = '#2b2b28'; g.fillRect(x0, y, esp, a - y); g.strokeStyle = '#6d6c64'; g.lineWidth = 1; g.strokeRect(x0 + 0.5, y, esp - 1, a - y); if (z) { const b = P(0, z.y + z.h / 2)[1]; g.fillStyle = '#fff'; g.fillRect(x0 - 5, a - 2, esp + 5, 2); g.fillRect(x0 - 5, b, esp + 5, 2); y = b; } }
    if (f.fendas.length > 1) { const ys = f.fendas.map((z) => P(0, z.y)[1]), vao = 15; ys[0] = Math.min(ys[0], ys[1] - vao); ys[2] = Math.max(ys[2], ys[1] + vao); ['vermelho', 'verde', 'azul'].forEach((s, n) => escreve(s, x0 - 12, ys[n], 'right')); } else escreve('fenda', x0 - 12, P(0, f.fendas[0].y - f.fendas[0].h / 2 - 16)[1], 'right');
    for (const c of med.corpos) {
      if (c.parede) continue; const p = c.pts.map((q) => P(...q));
      if (c.bloco) { caminho(p); g.fillStyle = '#1d1d1b'; g.fill(); g.strokeStyle = '#6d6c64'; g.lineWidth = 1; g.stroke(); continue; }
      const q = est.pecas[c.i], [mx, my] = P(q.x, q.y), ativa = !entregue && !q.fixa;
      if (ativa) { // anel de giro
        const r = raio(q) * e, a = q.ang * RAD, forte = c.i === sel || c.i === sobre; g.strokeStyle = `rgb(255 255 255 / ${forte ? 0.6 : 0.22})`; g.lineWidth = 1.2; g.setLineDash([3, 6]); g.beginPath(); g.arc(mx, my, r, 0, VOLTA); g.stroke(); g.setLineDash([]);
        g.fillStyle = forte ? '#fff' : '#9a988f'; g.beginPath(); g.arc(mx + Math.cos(a) * r, my + Math.sin(a) * r, forte ? 7 : 5, 0, VOLTA); g.fill();
      }
      caminho(p);
      if (c.espelho) { const d = g.createLinearGradient(...p[0], ...p[2]); d.addColorStop(0, '#f4f4f0'); d.addColorStop(0.5, '#86867f'); d.addColorStop(1, '#f4f4f0'); g.fillStyle = d; g.fill(); }
      else {
        if (c.corante) { const s = [640, 540, 440].map((l) => Math.round(255 * O.transmitancia(O.absorbancia(c.corante, c.conc, l)))); g.fillStyle = `rgb(${s.join(' ')} / .24)`; } else { const d = g.createLinearGradient(...p[0], ...p[1]); d.addColorStop(0, 'rgb(255 255 255 / .12)'); d.addColorStop(0.55, 'rgb(255 255 255 / .03)'); d.addColorStop(1, 'rgb(255 255 255 / .09)'); g.fillStyle = d; }
        g.fill(); g.strokeStyle = 'rgb(255 255 255 / .75)'; g.lineWidth = 1.5; g.stroke();
        if (!c.corante) { g.strokeStyle = 'rgb(255 255 255 / .2)'; g.lineWidth = 1; caminho(p.map((v) => [mx + (v[0] - mx) * 0.84, my + (v[1] - my) * 0.84])); g.stroke(); }
      }
      if (c.corante) escreve(O.CORANTES[c.corante].nome.toLowerCase() + (e > 0.55 ? `, A = ${num(c.conc, 2)}` : ''), mx, my - q.a / 2 * e - 16);
      else if (f.pecas.length > 1 && f.pecas.filter((v) => v.tipo === q.tipo).length > 1) { const a = q.tipo === 'prisma' ? [mx, my] : [mx - Math.sin(q.ang * RAD) * 24 * Math.max(0.8, e), my + Math.cos(q.ang * RAD) * 24 * Math.max(0.8, e)]; escreve(String(c.i + 1), ...a, 'center', `italic 500 ${Math.max(17, 24 * e)}px "Cormorant Garamond", serif`); }
    }
    if (f.movel) { // lanterna, com a seta do movimento e as cristas que ela solta
      const q = f.feixes[0], a = q.ang * RAD, [x, yy] = P(q.x, q.y), b = est.beta, dir = -Math.sign(b), cs = Math.cos(a), sn = Math.sin(a), passo = 26 * O.doppler(1, b) * e, fase = parado() ? 0.5 : crista;
      g.strokeStyle = 'rgb(255 255 255 / .75)'; g.lineWidth = 1.6; for (let n = 0; n < 5; n++) { const d = (n + fase) * passo + 16 * e; g.globalAlpha = 1 - (n + fase) / 5; g.beginPath(); g.moveTo(x + cs * d - sn * 13 * e, yy + sn * d + cs * 13 * e); g.lineTo(x + cs * d + sn * 13 * e, yy + sn * d - cs * 13 * e); g.stroke(); } g.globalAlpha = 1;
      g.fillStyle = '#e9e6dd'; g.beginPath(); g.arc(x, yy, 12 * Math.max(0.7, e), 0, VOLTA); g.fill(); g.fillStyle = '#1f7a3c'; g.beginPath(); g.arc(x, yy, 7 * Math.max(0.7, e), 0, VOLTA); g.fill();
      if (b) { const L = (34 + Math.abs(b) * 200) * e, u = [x - sn * -26 * e, yy + cs * -26 * e], v = [u[0] + cs * dir * L, u[1] + sn * dir * L]; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(...u); g.lineTo(...v); for (const s of [-1, 1]) { g.moveTo(...v); g.lineTo(v[0] - (cs * dir * 9 - s * sn * 6), v[1] - (sn * dir * 9 + s * cs * 6)); } g.stroke(); }
      escreve(`chega com ${num(O.doppler(q.onda, b))} nm`, x + 24 * Math.max(0.7, e), yy + 6, 'left');
    }
  }

  /* ---------- laço ---------- */
  let rodando = false, ultimo = 0, sujo = true;
  function pedir() { sujo = true; if (!rodando && !document.hidden && f) { rodando = true; ultimo = performance.now(); requestAnimationFrame(laco); } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pedir(); });
  function laco(agora) {
    if (document.hidden || !f) { rodando = false; return; }
    if (agora - ultimo < 1500) palco.ritmo(agora - ultimo); const dt = Math.max(0, Math.min(60, agora - ultimo)) / 1000; ultimo = agora; sujo = false; if (!parado()) { t += dt; if (f.movel) crista = (crista + dt * 1.6 / O.doppler(1, est.beta)) % 1; }
    if (tween) { tween.t += dt; const u = parado() ? 1 : Math.min(1, tween.t / 1.8), s = suave(u); est.beta = tween.de.beta + (tween.para.beta - tween.de.beta) * s; est.pecas.forEach((p, n) => { const a = tween.de.pecas[n], b = tween.para.pecas[n]; for (const k of ['x', 'y', 'conc']) if (k in a) p[k] = a[k] + (b[k] - a[k]) * s; p.ang = a.ang + volta180(b.ang - a.ang) * s; if (p.corante) p.corante = u > 0.5 ? b.corante : a.corante; }); if (u >= 1) tween = null; ajustar(); sujoLuz = true; }
    frente = parado() ? 1e6 : Math.min(1e6, frente + dt * (frente > 3600 ? 1e6 : 1300)); enquadrar();
    if (sujoLuz) tracar(); if (sujoQuadro && !entregue && frente > 1250) { sujoQuadro = false; pintarQuadro(); }
    Object.assign(palco.uni, { tempo: t, frente, pulso: parado() ? 0 : 0.6, nevoa: 0.85, perfil: 3.2, ganho: (f.feixes[0].larg > 8 ? 2.2 : 3.6) * (suposto ? 0.25 : 1), expo: 2.3 }); palco.desenhar(); desenharPecas();
    if (!parado() || sujo || sujoLuz || tween) requestAnimationFrame(laco); else rodando = false;
  }
  function enquadrar() { const r = $('mesa').getBoundingClientRect(), o = $('luz').getBoundingClientRect(), e = Math.min(r.width / F.L, r.height / F.A), cx = r.right - o.left - F.L * e / 2, cy = r.top - o.top + r.height / 2; palco.cam = { x: F.L / 2 + (palco.L / 2 - cx) / e, y: F.A / 2 + (palco.A / 2 - cy) / e, e, w: 0 }; }
  function medir() { if (!f) return; const r = $('mesa').getBoundingClientRect(); corpo.style.setProperty('--palco', `${Math.round(r.bottom + scrollY + 10)}px`); palco.medir(); enquadrar(); sujoLuz = true; pedir(); }
  const vigia = new ResizeObserver(medir); vigia.observe($('mesa')); vigia.observe($('luz')); vigia.observe($('moldura'));

  /* ---------- arraste ---------- */
  const vidro = $('vidro'), onde = (e) => { const b = vidro.getBoundingClientRect(); return palco.mundo(e.clientX - b.left, e.clientY - b.top); };
  function achar([x, y]) {
    if (!f || entregue) return null; const folga = 26 / palco.cam.e, ordem = est.pecas.map((_, n) => n).sort((a, b) => (b === sel) - (a === sel));
    for (const n of ordem) { const p = est.pecas[n], r = raio(p), a = p.ang * RAD; if (!p.fixa && Math.hypot(p.x + Math.cos(a) * r - x, p.y + Math.sin(a) * r - y) < folga) return { n, girar: true }; }
    for (const n of ordem) { const p = est.pecas[n], h = Math.hypot(p.x - x, p.y - y); if (!p.fixa && h < raio(p)) return { n, girar: !p.livre || h > raio(p) * 0.86 }; } return null;
  }
  vidro.addEventListener('pointerdown', (e) => { const p = onde(e), q = achar(p); if (!q) return; e.preventDefault(); vidro.setPointerCapture(e.pointerId); tween = null; escolher(q.n); const c = est.pecas[q.n]; arrasto = { ...q, dx: c.x - p[0], dy: c.y - p[1], a: Math.atan2(p[1] - c.y, p[0] - c.x) }; });
  vidro.addEventListener('pointermove', (e) => {
    const p = onde(e); if (!arrasto) { const q = achar(p), n = q ? q.n : -1; vidro.style.cursor = q ? (q.girar ? 'alias' : 'grab') : ''; if (n !== sobre) { sobre = n; pedir(); } return; }
    const c = est.pecas[arrasto.n]; if (arrasto.girar) { if (Math.hypot(p[0] - c.x, p[1] - c.y) > 10) { const a = Math.atan2(p[1] - c.y, p[0] - c.x); c.ang += volta180((a - arrasto.a) / RAD); arrasto.a = a; } } else { c.x = prender(p[0] + arrasto.dx, 60, 930); c.y = prender(p[1] + arrasto.dy, 45, 635); } mexeu();
  });
  const soltar = () => { arrasto = null; }; vidro.addEventListener('pointerup', soltar); vidro.addEventListener('pointercancel', soltar);
  vidro.addEventListener('touchstart', (e) => { if (achar(onde(e.touches[0]))) e.preventDefault(); }, { passive: false });
  vidro.addEventListener('wheel', (e) => { const q = achar(onde(e)); if (!q) return; e.preventDefault(); tween = null; escolher(q.n); est.pecas[q.n].ang += O.passoRoda(e) * (e.shiftKey ? 0.1 : 0.5); mexeu(); }, { passive: false });

  /* ---------- fases ---------- */
  async function abrir(n, focar = true) {
    i = n; f = F.FASES[n]; est = F.inicio(f); boa = null; enc = F.encomenda(f); sel = 0; sobre = -1; arrasto = tween = null; dicas = 0; mostrou = entregue = passou = false; quadro = null; frente = parado() ? 1e6 : 0; Glossario.fechar();
    corpo.dataset.tela = 'jogo'; $('galeria').hidden = true; $('jogo').hidden = false; $('jogo').classList.remove('entregue'); $('final').hidden = true; $('seguir').hidden = true; document.querySelector('.lado').append($('seguir')); suposto = false; $('espera').hidden = false;
    $('conta').textContent = `Quadro ${n + 1} de ${F.FASES.length}`; $('nome').textContent = f.nome; $('pedido').innerHTML = Glossario.marcar(f.pedido); $('dica').hidden = true; $('pedir-dica').textContent = 'Dica'; $('pedir-dica').disabled = false;
    $('legenda-espectro').textContent = f.contraste ? 'a luz que entra na fenda' : 'cheio: luz que entra; linha: encomenda'; vidro.setAttribute('aria-label', `Mesa de luz com ${f.pecas.map((p) => NOMES[p.tipo].toLowerCase()).join(' e ')}. Use os controles abaixo para mover pelo teclado.`);
    montarControles(); montarMedidores(); for (const id of ['quadro', 'encomenda']) { const c = $(id); c.width = c.width; }
    try { history.replaceState(null, '', `${location.pathname}#quadro-${n + 1}`); } catch (_) { /* arquivo local */ } scrollTo(0, 0); medir(); if (focar) $('nome').focus({ preventScroll: true });
    const vez = ++pediu, q = await Quadros.pintar(f.quadro); if (vez !== pediu) return; quadro = q; $('espera').hidden = true;
    for (const id of ['quadro', 'encomenda']) { const c = $(id); c.width = q.L; c.height = q.A; }
    $('quadro').setAttribute('aria-label', `Pintura: ${DESCRICAO[f.quadro]} Iluminada pela luz que entra na fenda.`); q.acender(enc.map(() => null), $('quadro').getContext('2d'));
    const e = $('encomenda').getContext('2d'); if (f.contraste) { e.fillStyle = '#131312'; e.fillRect(0, 0, q.L, q.A); e.fillStyle = '#c2c0b8'; e.font = `italic 500 ${q.L * 0.6}px "Cormorant Garamond", serif`; e.textAlign = 'center'; e.textBaseline = 'middle'; e.fillText('?', q.L / 2, q.A / 2); } else q.acender(enc.map((x) => x.luz), e);
    sujoQuadro = true; pedir(); if (F.FASES[n + 1]) setTimeout(() => { if (pediu === vez) Quadros.pintar(F.FASES[n + 1].quadro); }, 1500); // o próximo já vai sendo pintado
  }
  const DESCRICAO = { mar: 'um barco de velas vermelhas no mar azul.', papoula: 'uma papoula vermelha, folhas verdes, pano azul e jarro branco.', colinas: 'uma casa de telhado vermelho entre colinas, num campo ocre.', peixes: 'um peixe vermelho e um azul entre plantas verdes.', vazio: 'uma tela que parece vazia.', lua: 'uma lua vermelha sobre montanhas e água escuras.', triptico: 'três partes: cerejas, um ramo de folhas e uma tigela azul.' };
  $('pedir-dica').addEventListener('click', () => {
    if (dicas < f.dicas.length) { $('dica').textContent = f.dicas[dicas++]; $('dica').hidden = false; if (dicas === f.dicas.length) $('pedir-dica').textContent = 'Ver uma solução'; return; }
    mostrou = true; const de = { beta: est.beta, pecas: est.pecas.map((p) => ({ ...p })) }; tween = { t: 0, de, para: F.resolver(f) }; $('dica').textContent = 'Esta é uma solução possível. Mexa a partir dela e veja o que muda.'; pedir();
  });
  $('refazer').addEventListener('click', () => { tween = null; est = F.inicio(f); boa = null; mexeu(); });
  $('entregar').addEventListener('click', entregar);

  /* ---------- entrega ---------- */
  function trocarLuz(luzes) { // o quadro anterior some por cima do novo
    const c = $('quadro'); if (!parado()) { const a = document.createElement('canvas'); a.width = c.width; a.height = c.height; a.className = 'antes'; a.getContext('2d').drawImage(c, 0, 0); $('moldura').append(a); a.addEventListener('animationend', () => a.remove()); } pintarQuadro(luzes); suposto = sujoLuz = true; pedir();
  }
  function entregar() {
    if (nota() < F.APROVA || !quadro) return; entregue = true; arrasto = tween = null; pintarQuadro(); Glossario.fechar();
    const v = Math.round(nota() * 100), m = document.createElement('canvas'); m.width = 200; m.height = 250; m.getContext('2d').drawImage($('quadro'), 0, 0, 200, 250);
    const velho = feito[f.id] || {}, r = feito[f.id] = { v: Math.max(v, velho.v || 0), capricho: velho.capricho || (v >= F.CAPRICHO * 100 && !mostrou), previsao: !!velho.previsao, img: v >= (velho.v || 0) ? m.toDataURL('image/jpeg', 0.8) : velho.img }; guardar();
    $('jogo').classList.add('entregue'); const fim = $('final'), p = f.pergunta; fim.hidden = false;
    fim.innerHTML = `<p>${Glossario.marcar(f.fim)}</p><p class="pergunta" id="pergunta" tabindex="-1">${p.t}</p><div class="linha-botoes" id="ops">${p.ops.map((o, k) => `<button type="button" class="botao" data-k="${k}">${o}</button>`).join('')}</div><p class="resposta" role="status" hidden></p>`;
    const q = $('seguir'); q.hidden = false; q.classList.remove('claro'); q.textContent = i + 1 < F.FASES.length ? 'Pular a pergunta' : 'Ver a galeria'; if (caixas.embaixo) fim.append(q); else document.querySelector('.lado').append(q); // em pé, o botão fica depois da pergunta
    let ul = document.querySelector('.marcas'); if (!ul) { ul = document.createElement('ul'); ul.className = 'marcas'; document.querySelector('.texto').append(ul); } ul.hidden = false;
    const marcas = () => { ul.innerHTML = [[true, `Quadro aceso, ${v}%`], [r.capricho, r.capricho ? 'Ajuste fino' : mostrou ? 'Ajuste fino: sem ver a solução' : 'Ajuste fino: 95% ou mais'], [r.previsao, 'Pergunta respondida']].map(([s, x]) => `<li class="${s ? 'sim' : ''}">${x}</li>`).join(''); }; marcas();
    fim.querySelector('#ops').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; const certo = +b.dataset.k === p.certa, s = fim.querySelector('.resposta');
      fim.querySelectorAll('#ops button').forEach((x, k) => { x.disabled = true; if (k === p.certa) x.dataset.foi = 'sim'; else if (x === b) x.dataset.foi = 'nao'; });
      if (certo) { r.previsao = true; guardar(); marcas(); } s.hidden = false; s.textContent = `${certo ? 'Isso.' : 'Não desta vez.'} ${p.por}`;
      const tot = enc.length, luz = p.luz ? Cor.luzPorId(p.luz) : p.onda ? Cor.feixe(p.onda) : null; if (luz) trocarLuz(Array(tot).fill(luz)); else if (p.solucao) { const z = F.medir(f, F.resolver(f, p.solucao)); trocarLuz(z.entra.map((x, k) => F.acender(x, enc[k].energia))); }
      q.textContent = i + 1 < F.FASES.length ? 'Próximo quadro' : 'Ver a galeria'; q.classList.add('claro'); q.focus({ preventScroll: true });
    });
    $('pergunta').focus({ preventScroll: matchMedia('(min-width: 901px)').matches }); $('aviso').textContent = `Quadro entregue com ${v}%.`; pedir();
  }
  $('seguir').addEventListener('click', () => { if (i + 1 < F.FASES.length) irPara(i + 1); else irGaleria(); });
  function irPara(n) { const ul = document.querySelector('.marcas'); if (ul) ul.hidden = true; abrir(n); }

  /* ---------- parede ---------- */
  function irGaleria(focar = true) {
    ++pediu; f = null; corpo.dataset.tela = 'galeria'; $('jogo').hidden = true; $('galeria').hidden = false; const ul = document.querySelector('.marcas'); if (ul) ul.hidden = true; Glossario.fechar();
    const n = F.FASES.filter((x) => feito[x.id]).length, luzes = F.FASES.reduce((s, x) => { const r = feito[x.id]; return s + (r ? 1 + !!r.capricho + !!r.previsao : 0); }, 0), falta = F.FASES.findIndex((x) => !feito[x.id]);
    $('resumo').textContent = !n ? 'Sete quadros no escuro. Com espelhos, prismas e corantes, leve a cada um a luz que ele pede.' : n < 7 ? `${n} de 7 quadros acesos, ${luzes} de 21 marcas. Faltam ${7 - n === 1 ? 'um só' : 7 - n}.`.replace('Faltam um só', 'Falta um só') : `A galeria está acesa, com ${luzes} de 21 marcas. Nenhuma tinta mudou: só a luz que você escolheu.`;
    $('parede').replaceChildren(...F.FASES.map((x, k) => { const r = feito[x.id], li = elm(`<li style="--i:${k}"><button type="button"><div class="tela${r ? ' aceso' : ''}">${r && r.img ? '<img alt="">' : `<span>${k + 1}</span>`}</div><b>${x.nome}</b><small>${r ? `${r.v}% · ${1 + !!r.capricho + !!r.previsao} de 3 marcas` : 'no escuro'}</small></button></li>`); if (r && r.img) li.querySelector('img').src = r.img; li.firstElementChild.addEventListener('click', () => irPara(k)); return li; }));
    $('comecar').textContent = !n ? 'Acender o primeiro' : falta < 0 ? 'Rever o primeiro' : `Acender o quadro ${falta + 1}`; $('comecar').onclick = () => irPara(Math.max(0, falta)); $('zerar').hidden = !n; $('zerar').textContent = 'Apagar tudo e recomeçar';
    try { history.replaceState(null, '', location.pathname); } catch (_) { /* arquivo local */ } scrollTo(0, 0); if (focar) $('comecar').focus({ preventScroll: true });
  }
  $('ver-galeria').addEventListener('click', () => irGaleria());
  $('zerar').addEventListener('click', () => { const b = $('zerar'); if (b.dataset.certeza) { delete b.dataset.certeza; feito = {}; guardar(); irGaleria(); } else { b.dataset.certeza = 1; b.textContent = 'Apagar mesmo? Clique de novo'; setTimeout(() => { delete b.dataset.certeza; b.textContent = 'Apagar tudo e recomeçar'; }, 5000); } });
  document.querySelector('a.volta').addEventListener('click', (e) => { if (parado() || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return; const u = e.currentTarget.href; e.preventDefault(); corpo.classList.add('saindo'); setTimeout(() => { if (globalThis.CentralPwaNav) globalThis.CentralPwaNav.navigate(u); else location.assign(u); }, 650); });
  addEventListener('pageshow', (e) => { if (e.persisted) corpo.classList.remove('saindo'); });
  const doEndereco = () => { const m = /^#quadro-([1-7])$/.exec(location.hash); return m ? m[1] - 1 : -1; };
  addEventListener('hashchange', () => { const n = doEndereco(); if (n >= 0 && (n !== i || !f)) irPara(n); });

  globalThis.Galeria = { palco, abrir: irPara, irGaleria, entregar, escolher, mexeu, get est() { return est; }, get notas() { return notas; }, get quadro() { return quadro; }, get frente() { return frente; }, get fase() { return f; } };
  if (doEndereco() >= 0) irPara(doEndereco()); else irGaleria(false);
})();
