/* Núcleo: laço do tempo, ponteiro, rótulos, doca e memória. Cada modo se registra em App.modos. */
(function (raiz) {
  'use strict';
  const { Mesa, L, A, KV, QMAX, RAIO, prende } = raiz.Fisica, { materiais } = raiz.Dados, Som = raiz.Som;
  const $ = s => document.querySelector(s), corpo = document.body;
  const DT = 1 / 240, CHAVE = 'cargas-v4';

  const App = raiz.App = {
    mesa: new Mesa(), cena: null, modos: {}, modo: null, nomeModo: '',
    e: { camadas: {} }, sel: null, pega: null, rodando: false, ritmo: 1, historia: [], tweens: [], rot: [],
    dados: { som: true, suave: null, exp: {}, fases: {}, melhor: {}, dia: {}, cam: { forcas: true, linhas: false, potencial: false, valores: true }, livre: null, ult: 0 }
  };
  App.mesa.materiais = materiais;

  /* ---------- memória ---------- */
  try { const v = JSON.parse(localStorage.getItem(CHAVE) || 'null'); if (v && typeof v === 'object') for (const k in App.dados) if (k in v && (v[k] === null || App.dados[k] === null || typeof v[k] === typeof App.dados[k])) App.dados[k] = v[k]; } catch { }
  for (const k of ['exp', 'fases', 'melhor', 'dia']) if (!App.dados[k] || typeof App.dados[k] !== 'object') App.dados[k] = {};
  if (!App.dados.cam || typeof App.dados.cam !== 'object') App.dados.cam = { forcas: true, linhas: false, potencial: false, valores: true };
  if (App.dados.suave === null) App.dados.suave = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gravando = 0;
  App.gravar = () => { clearTimeout(gravando); gravando = setTimeout(App.gravarJa, 250); };
  App.gravarJa = () => { try { localStorage.setItem(CHAVE, JSON.stringify(App.dados)); } catch { } };

  /* ---------- números ---------- */
  const br = (v, c) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }).replace('-', '−');
  App.br = br;
  App.fN = F => `${F < .0995 ? br(F, 3) : F < 9.95 ? br(F, 2) : br(F, 1)} N`;
  App.fQ = (q, casas) => { const c = casas ?? (Math.abs(q * 2 - Math.round(q * 2)) < .02 ? (Math.abs(q - Math.round(q)) < .02 ? 0 : 1) : 2), v = br(Math.abs(q), c); return Number(v.replace(',', '.')) === 0 ? '0 µC' : `${q > 0 ? '+' : '−'}${v} µC`; };
  App.cientifica = (v, c = 1) => { if (v === 0) return '0'; const n = Math.floor(Math.log10(Math.abs(v)) + 1e-9); let m = v / 10 ** n, k = n; if (Math.abs(Number(m.toFixed(c))) >= 10) { m /= 10; k++; } return `${br(m, c)} × 10<sup>${String(k).replace('-', '−')}</sup>`; };
  App.nome = c => c.tipo === 'carga' ? (c.q >= 0 ? 'Carga positiva' : 'Carga negativa') : c.tipo === 'metal' ? (c.mat === 'cobre' ? 'Esfera de cobre' : 'Esfera de alumínio') : c.tipo === 'gaiola' ? 'Gaiola de metal' : c.tipo === 'q' ? 'Partícula q' : materiais[c.mat].nome;

  /* ---------- tela ---------- */
  const palco = $('#palco'), rotulos = $('#rotulos'), painel = $('#painel'), doca = $('#doca'), tela = $('#tela'), aviso = $('#aviso'), cv = $('#cena');
  App.el = { palco, painel, doca, tela };
  App.html = (alvo, h) => { alvo.innerHTML = h; for (const i of alvo.querySelectorAll('img[data-ret]')) retratar(i); return alvo; };
  App.esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  App.ret = (tipo, mat = '', q = 1) => `<img alt="" data-ret="${tipo},${mat},${q}" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" draggable="false">`;
  const retratos = {};
  function retratar(img) { const k = img.dataset.ret; if (!App.cena || !App.cena.pronto) return; const [t, m, q] = k.split(','); img.src = retratos[k] || (retratos[k] = App.cena.retrato(t, m, Number(q))); }

  let tAviso = 0;
  App.avisar = (t, ms = 2600) => { aviso.textContent = t; aviso.classList.add('vis'); clearTimeout(tAviso); tAviso = setTimeout(() => aviso.classList.remove('vis'), ms); };

  let nit = 1, nitMax = 1;
  App.medir = () => {
    if (!App.cena) return;
    const r = palco.getBoundingClientRect(); if (r.width < 40 || r.height < 40) return;
    nitMax = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (innerWidth * innerHeight)));
    App.cena.medir(innerWidth, innerHeight, { x: r.left, y: r.top, w: r.width, h: r.height }, nitMax * nit);
    const a = App.cena.paraTela(0, 0), b = App.cena.paraTela(L, A), estreita = innerWidth < innerHeight;
    const [x, y, w, h] = estreita ? [r.left, r.top, r.width, r.height] : [Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(a.x - b.x), Math.abs(a.y - b.y)];
    Object.assign(tela.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  };
  let agendado = false;
  App.remedir = () => { if (agendado) return; agendado = true; requestAnimationFrame(() => { agendado = false; if (App.pega) { App.devendo = true; return; } App.medir(); }); };   // a bandeja não muda de tamanho com uma peça na mão
  new ResizeObserver(App.remedir).observe(palco); addEventListener('resize', App.remedir);

  /* ---------- modos ---------- */
  App.ir = (nome, ...arg) => {
    if (App.modo && App.modo.sair) App.modo.sair();
    App.soltarPeca(); App.sel = null; App.rodando = false; App.ritmo = 1; App.tweens.length = 0; App.historia.length = 0; App.antes = null; fecharBandeja();
    App.mesa.limpar(); App.mesa.arrasto = .22; if (App.cena) App.cena.esquecer();
    App.e = { camadas: {} }; tela.hidden = true; delete corpo.dataset.largo;
    App.nomeModo = nome; App.modo = App.modos[nome]; corpo.dataset.modo = nome;
    for (const b of document.querySelectorAll('nav button')) b.dataset.modo === nome ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    painel.scrollTop = 0; if (App.cena) App.cena.css = null; App.medir(); App.modo.entrar(...arg); App.remedir();
  };
  for (const b of document.querySelectorAll('nav button')) b.onclick = () => { Som.toca('botao'); App.ir(b.dataset.modo); };

  /* ---------- história ---------- */
  App.lembrar = () => { const s = JSON.stringify(App.mesa.guardar()); if (App.historia[App.historia.length - 1] !== s) { App.historia.push(s); if (App.historia.length > 60) App.historia.shift(); } };
  App.repor = s => { const id = App.sel && App.sel.id; App.mesa.repor(s); App.sel = App.mesa.corpos.find(c => c.id === id) || null; App.mudou(); };
  App.desfazer = () => { if (App.rodando || App.pega) return; const s = App.historia.pop(); if (!s) return; App.repor(JSON.parse(s)); Som.toca('tirar'); };
  App.mudou = () => { App.mesa.calcular().forcas(); if (App.modo && App.modo.aoMudar) App.modo.aoMudar(); App.doca(); };

  /* Soltar, pausar e voltar */
  App.soltar = () => {
    if (App.rodando) { App.rodando = false; App.doca(); return; }
    if (!App.antes) App.antes = App.mesa.guardar();
    if (!App.mesa.corpos.some(c => !c.preso && !c.fixo)) { App.avisar('Tudo está fixo. Toque em uma peça e desligue Fixar.'); App.antes = null; return; }
    App.rodando = true; Som.toca('lancar'); App.doca();
  };
  App.voltar = () => { if (!App.antes) return; App.rodando = false; App.soltarPeca(); const s = App.antes; App.antes = null; if (App.cena) App.cena.limparEfeitos(); App.repor(s); Som.toca('tirar'); };

  App.escolher = c => { if (App.sel === c) return; App.sel = c; fecharBandeja(); App.doca(); if (App.modo.aoEscolher) App.modo.aoEscolher(c); };
  App.tirar = c => { App.lembrar(); App.mesa.tirar(c); if (App.sel === c) App.sel = null; Som.toca('tirar'); App.mudou(); };

  /* ---------- ponteiro ---------- */
  const ponto = ev => App.cena.paraMesa(ev.clientX, ev.clientY);
  function achar(p, folga) {
    let m = null, md = 1e9;
    for (const c of App.mesa.corpos) {
      if (App.modo.podePegar && !App.modo.podePegar(c)) continue;
      const d = c.tipo === 'gaiola' ? Math.abs(Math.hypot(c.x - p.x, c.y - p.y) - c.R) + 1.5 : Math.hypot(c.x - p.x, c.y - p.y) - c.R;
      if (d < folga && d < md) { m = c; md = d; }
    }
    return m;
  }
  App.pegarEm = (c, p, ev, nova) => {
    App.pega = { c, dx: nova ? 0 : c.x - p.x, dy: nova ? 0 : c.y - p.y, id: ev.pointerId, preso: c.preso, nova, x0: ev.clientX, y0: ev.clientY, andou: !!nova };
    c.vx = c.vy = 0; if (App.rodando) c.preso = true;
    try { cv.setPointerCapture(ev.pointerId); } catch { }
  };
  cv.addEventListener('pointerdown', ev => {
    if (ev.button > 0 || App.pega || !App.cena) return;
    ev.preventDefault(); cv.focus({ preventScroll: true }); fecharBandeja(); const p = ponto(ev), dedo = ev.pointerType !== 'mouse', folga = (dedo ? 20 : 7) / App.cena.escala;
    if (App.modo.aoApertar && App.modo.aoApertar(p, ev)) return;
    const s = App.e.sonda, c = achar(p, folga);
    if (s && Math.hypot(s.x - p.x, s.y - p.y) < 2.4 + folga && (!c || Math.hypot(s.x - p.x, s.y - p.y) < c.R)) { App.pega = { sonda: true, dx: s.x - p.x, dy: s.y - p.y, id: ev.pointerId }; try { cv.setPointerCapture(ev.pointerId); } catch { } Som.toca('pegar'); return; }
    if (c) { App.escolher(c); if (!App.modo.podeMover || App.modo.podeMover(c)) { App.pegarEm(c, p, ev); Som.toca('pegar'); } }
    else App.escolher(null);
  });
  addEventListener('pointermove', ev => {
    const g = App.pega;
    if (!App.cena) return;
    if (!g) { if (App.modo.aoPairar) App.modo.aoPairar(ponto(ev), ev); else if (ev.target === cv && ev.pointerType === 'mouse') cv.style.cursor = achar(ponto(ev), 7 / App.cena.escala) || App.e.sonda && Math.hypot(App.e.sonda.x - ponto(ev).x, App.e.sonda.y - ponto(ev).y) < 3 ? 'grab' : ''; return; }
    if (g.id !== ev.pointerId) return;
    const p = ponto(ev);
    if (g.sonda) { App.e.sonda.x = prende(p.x + g.dx, 1, L - 1); App.e.sonda.y = prende(p.y + g.dy, 1, A - 1); return; }
    if (!g.andou) { if (Math.hypot(ev.clientX - g.x0, ev.clientY - g.y0) < 4) return; g.andou = true; App.lembrar(); cv.style.cursor = 'grabbing'; }
    g.fora = App.modo.podeTirar && App.modo.podeTirar(g.c) && (p.x < -5 || p.y < -5 || p.x > L + 5 || p.y > A + 5);
    g.alvo = [p.x + g.dx, p.y + g.dy];
  });
  const larga = ev => { if (App.pega && App.pega.id === ev.pointerId) App.soltarPeca(); else if (!App.pega && App.modo.aoLargar && ev.type === 'pointerup') App.modo.aoLargar(ponto(ev), ev); };
  addEventListener('pointerup', larga); addEventListener('pointercancel', ev => { if (App.pega && App.pega.id === ev.pointerId) App.soltarPeca(); });
  cv.addEventListener('lostpointercapture', larga); addEventListener('blur', () => App.soltarPeca());

  App.soltarPeca = () => {
    const g = App.pega; if (!g) return; App.pega = null; cv.style.cursor = ''; Som.forca(0); if (App.devendo) { App.devendo = false; App.remedir(); }
    const c = g.c; if (!c) { return; }
    c.preso = g.preso;
    if (g.fora) { App.mesa.tirar(c); App.sel = null; Som.toca('tirar'); App.mudou(); return; }
    if (g.andou) {
      const v = App.mesa.vaga(c.x, c.y, c.R, App.modo.area && App.modo.area(c), c);
      if (v && Math.hypot(v.x - c.x, v.y - c.y) > .05) App.levar(c, v.x, v.y, .2);
      Som.toca('por', 1); App.mudou();
    }
  };
  App.levar = (c, x, y, t, fim) => { App.tweens = App.tweens.filter(w => w.c !== c); App.tweens.push({ c, x0: c.x, y0: c.y, x, y, k: 0, t, fim }); };

  /* Leva a peça até o ponteiro sem atravessar as outras. Isolantes podem se sobrepor: é o atrito. */
  function mover(c, x, y) {
    const m = App.mesa, ox = c.x, oy = c.y, ar = App.modo.area && App.modo.area(c);
    if (ar) { x = prende(x, ar.x, ar.x + ar.w); y = prende(y, ar.y, ar.y + ar.h); }
    // anda em passos curtos: um puxão rápido não pula por cima do atrito nem do contato
    const n = Math.min(10, Math.ceil(Math.hypot(x - ox, y - oy) / 1.5)) || 1;
    for (let i = 1; i <= n; i++) {
      const ax = c.x, ay = c.y; c.x = ox + (x - ox) * i / n; c.y = oy + (y - oy) * i / n;
      for (let k = 0; k < 3; k++) {
        for (const o of m.corpos) {
          if (o === c) continue; const dx = c.x - o.x, dy = c.y - o.y, d = Math.hypot(dx, dy) || 1e-4;
          if (o.tipo === 'gaiola' || c.tipo === 'gaiola') continue;
          const atr = c.tipo === 'isolante' && o.tipo === 'isolante', min = (c.R + o.R) * (atr ? .42 : 1) + (atr ? 0 : c.tipo === 'metal' && o.tipo === 'metal' ? .02 : .12);
          if (d < min) { c.x = o.x + dx / d * min; c.y = o.y + dy / d * min; }
        }
        const lim = App.modo.proibido && App.modo.proibido(c); if (lim) { const dx = c.x - lim.x, dy = c.y - lim.y, d = Math.hypot(dx, dy) || 1e-4; if (d < lim.r) { c.x = lim.x + dx / d * lim.r; c.y = lim.y + dy / d * lim.r; } }
        c.vx = c.vy = 0; const ev = m.eventos.length; m.conter(c, .12); m.eventos.length = ev;
      }
      const ds = Math.hypot(c.x - ax, c.y - ay);
      if (c.tipo === 'isolante' && ds > .01) for (const o of m.corpos) if (o !== c && o.tipo === 'isolante' && Math.hypot(c.x - o.x, c.y - o.y) < c.R + o.R + .2) { m.esfregar(c, o, ds); if (App.pega) App.pega.atrito = 1; }
      if (c.tipo === 'metal') { m.calcular(); m.contatos(); }
    }
    c.vx = c.vy = 0;
  }
  App.mover = mover;

  /* Tirar uma peça da doca: arrastar leva para a bandeja, tocar põe num lugar livre. */
  App.tirarDaDoca = (bt, criar) => {
    bt.addEventListener('pointerdown', ev => {
      if (ev.button > 0 || App.pega || !App.cena) return; const x0 = ev.clientX, y0 = ev.clientY, id = ev.pointerId;
      const anda = e2 => { if (e2.pointerId !== id || Math.hypot(e2.clientX - x0, e2.clientY - y0) < 9) return; para(); bt._arrastou = true; setTimeout(() => bt._arrastou = false, 400); const p = ponto(e2); App.lembrar(); const c = criar(p.x, p.y, true); if (!c) return; fecharBandeja(); App.mudou(); App.sel = c; App.pegarEm(c, p, e2, true); App.pega.preso = c.preso; App.pega.alvo = [p.x, p.y]; Som.toca('pegar'); App.doca(); };
      const para = () => { removeEventListener('pointermove', anda); removeEventListener('pointerup', para); removeEventListener('pointercancel', para); };
      addEventListener('pointermove', anda); addEventListener('pointerup', para); addEventListener('pointercancel', para);
      try { bt.releasePointerCapture(id); } catch { }
    });
    bt.addEventListener('click', () => { if (bt._arrastou) return; App.lembrar(); const c = criar(); if (!c) { App.historia.pop(); App.avisar('Não há mais espaço livre.'); return; } fecharBandeja(); Som.toca('por'); App.sel = c; App.mudou(); });
  };
  App.naVaga = (tipo, d, x, y, solto, area) => {
    const R = RAIO[tipo]; if (solto) return App.mesa.por(tipo, { ...d, x, y });
    const n = App.mesa.corpos.length, a = n * 2.4, v = App.mesa.vaga(area ? area.x + area.w / 2 : 50 + Math.cos(a) * Math.min(26, n * 7), area ? area.y + area.h / 2 : 30 + Math.sin(a) * Math.min(16, n * 5), R, area);
    return v ? App.mesa.por(tipo, { ...d, ...v }) : null;
  };

  /* ---------- doca ---------- */
  let assina = '', aberta = null;
  function fecharBandeja() { if (aberta) { aberta.remove(); aberta = null; doca.querySelector('[aria-expanded=true]')?.setAttribute('aria-expanded', 'false'); } }
  App.bandeja = (bt, html, liga) => {
    if (aberta) { fecharBandeja(); return; }
    aberta = document.createElement('div'); aberta.className = 'bandeja surge'; App.html(aberta, html); $('main').append(aberta); bt.setAttribute('aria-expanded', 'true');
    const r = bt.getBoundingClientRect(), m = $('main').getBoundingClientRect(), w = aberta.offsetWidth, h = aberta.offsetHeight;
    aberta.style.left = prende(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) - m.left + 'px'; aberta.style.top = r.top - h - 8 - m.top + 'px'; liga(aberta);
  };
  const ICO = { desfaz: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5 4 9.500l4.500 4.500M4.500 9.500H14a5.500 5.500 0 0 1 0 11H9"/></svg>'.replace(/(\.\d)00/g, '$1'), lixo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7"/></svg>'.replace(/(\.\d)00/g, '$1'), x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>' };
  App.ICO = ICO;

  App.controles = () => `<button type="button" class="bt ouro" data-a="soltar">${App.rodando ? 'Pausar' : 'Soltar'}</button><button type="button" class="bt linha" data-a="voltar" ${App.antes ? '' : 'disabled'}>Voltar</button>`;
  App.inspetor = (c, op = {}) => {
    const ajusta = c.tipo === 'carga' || c.tipo === 'metal' || c.tipo === 'gaiola';
    return `<p class="quem">${App.nome(c)}${c.tipo === 'isolante' ? `<small data-v="q">${App.fQ(c.q)}</small>` : ''}</p>` +
      (ajusta && !op.fixaCarga ? `<div class="valor"><button type="button" data-a="menos" aria-label="Diminuir carga">−</button><output data-v="q">${App.fQ(c.q)}</output><button type="button" data-a="mais" aria-label="Aumentar carga">+</button></div>` : '') +
      (c.tipo === 'carga' && !op.fixaCarga ? '<button type="button" class="bt linha" data-a="sinal">Trocar sinal</button>' : '') +
      (c.tipo === 'metal' || c.tipo === 'gaiola' ? `<button type="button" class="bt linha" data-a="terra" aria-pressed="${c.terra}">Fio terra</button>` : '') +
      (c.tipo === 'isolante' && !op.fixaCarga ? `<button type="button" class="bt linha" data-a="zerar">Descarregar</button>` : '') +
      (c.tipo !== 'gaiola' && !op.semFixar ? `<button type="button" class="bt linha" data-a="fixar" aria-pressed="${c.preso}">Fixar</button>` : '') +
      (op.semTirar ? '' : `<button type="button" class="icone" data-a="tirar" title="Tirar da mesa" aria-label="Tirar da mesa">${ICO.lixo}</button>`);
  };
  App.doca = () => {
    if (!App.modo) return; const c = App.sel;
    const s = [App.nomeModo, App.modo.chaveDoca ? App.modo.chaveDoca() : '', c ? `${c.id}${c.terra}${c.pega ? 0 : (App.pega && App.pega.c === c ? App.pega.preso : c.preso)}${c.tipo === 'carga' && c.q > 0}` : '', App.rodando, !!App.antes, App.historia.length > 0].join('|');
    if (s !== assina) {
      assina = s; const foco = doca.contains(document.activeElement) ? document.activeElement.dataset.a : null;
      fecharBandeja(); App.html(doca, App.modo.doca ? App.modo.doca() : ''); if (App.modo.ligarDoca) App.modo.ligarDoca(doca);
      if (foco) doca.querySelector(`[data-a="${foco}"]:not(:disabled)`)?.focus();
    }
  };
  App.redoca = () => { assina = ''; App.doca(); };
  const acoes = {
    soltar: App.soltar, voltar: App.voltar, desfazer: App.desfazer,
    mais: c => carga(c, .5), menos: c => carga(c, -.5),
    sinal: c => { App.lembrar(); c.q = -c.q; Som.toca('sinal'); App.cena.onda(c.x, c.y, .7); App.mudou(); },
    zerar: c => { App.lembrar(); c.q = 0; Som.toca('terra'); App.mudou(); },
    fixar: c => { App.lembrar(); c.preso = !c.preso; Som.toca('botao'); App.mudou(); },
    terra: c => { App.lembrar(); c.terra = !c.terra; c._qt = c.q; Som.toca('terra'); App.mudou(); },
    tirar: c => App.tirar(c), largar: () => App.escolher(null)
  };
  App.acoes = acoes;
  function carga(c, d) { App.lembrar(); let q = Math.round((c.q + d) * 2) / 2; if (c.tipo === 'carga' && q === 0) q = d > 0 ? .5 : -.5; c.q = prende(q, -QMAX, QMAX); Som.toca('sinal'); App.mudou(); }
  doca.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b) return; const f = (App.modo.acoes && App.modo.acoes[b.dataset.a]) || acoes[b.dataset.a]; if (f) f(App.sel, b); });

  /* ---------- painel ---------- */
  App.mostrar = () => { const c = App.dados.cam; return `<div class="mostrar" role="group" aria-label="Mostrar">${[['forcas', 'Forças'], ['linhas', 'Linhas'], ['potencial', 'Potencial'], ['valores', 'Valores']].map(([k, t]) => `<label class="chave"><input type="checkbox" data-cam="${k}" ${c[k] ? 'checked' : ''}><span></span><em>${t}</em></label>`).join('')}</div>`; };
  painel.addEventListener('change', ev => { const k = ev.target.dataset.cam; if (k) { App.dados.cam[k] = ev.target.checked; Som.toca('botao'); App.gravar(); } });

  /* A conta de Coulomb com os números da mesa. */
  App.conta = c => {
    if (!c || c.tipo === 'gaiola') return '';
    const m = App.mesa, outros = m.corpos.filter(o => o !== c && m.forcaEntre(c, o).m > .0008);
    if (!outros.length) return '';
    const F = Math.hypot(c.fx, c.fy), ponto = x => x.tipo === 'carga' || x.tipo === 'q' || (x.tipo === 'isolante' && Math.abs(x.q) > .04);
    if (outros.some(o => Math.hypot(c.x - o.x, c.y - o.y) < c.R + o.R - .3)) return '';
    if (outros.length === 1) {
      const o = outros[0], d = Math.hypot(c.x - o.x, c.y - o.y);
      if (c.tipo !== 'isolante' && o.tipo !== 'isolante' && ponto(c) && ponto(o)) return `<h3>Força pela Lei de Coulomb</h3><div class="eq">F = <span class="frac"><span>k · |q₁| · |q₂|</span><span>d²</span></span></div><div class="eq">= <span class="frac"><span>9×10<sup>9</sup> · ${br(Math.abs(c.q), 1)}×10<sup>−6</sup> · ${br(Math.abs(o.q), 1)}×10<sup>−6</sup></span><span>(${br(d / 100, 2)} m)²</span></span></div><div class="eq">= <strong>${App.fN(F)}</strong></div>`;
      if (Math.abs(c.q) < .04 || Math.abs(o.q) < .04) return `<h3>Força entre um corpo carregado e um neutro</h3><p class="menor">A carga total de um deles é zero. A força vem das cargas separadas dentro dele.</p><div class="eq"><strong>${App.fN(F)}</strong></div>`;
      return `<h3>Força sobre o corpo escolhido</h3><div class="eq"><strong>${App.fN(F)}</strong></div>`;
    }
    return `<h3>Soma de ${outros.length} forças</h3><ul class="parcelas">${outros.slice(0, 5).map(o => `<li>${App.nome(o)}<b>${App.fN(m.forcaEntre(c, o).m)}</b></li>`).join('')}</ul><div class="eq">Resultante <strong>${App.fN(F)}</strong></div>`;
  };

  /* ---------- rótulos ---------- */
  const poco = [];
  App.rotulo = (x, y, html, cls, dx = 0, dy = 0) => { if (tela.hidden) App.rot.push([x, y, html, cls, dx, dy]); };
  function pintarRotulos() {
    const R = App.rot, postos = [];
    for (let i = 0; i < R.length; i++) {
      let d = poco[i]; if (!d) { d = document.createElement('div'); d._h = d._c = ''; rotulos.append(d); poco.push(d); }
      const [x, y, h, c, dx, dy] = R[i], p = App.cena.paraTela(x, y);
      if (d._h !== h) { d.innerHTML = d._h = h; d._w = h.replace(/<[^>]+>/g, '').length * 7.6 + 14; } if (d._c !== c) { d.className = d._c = c; } if (d._v !== 1) { d.style.display = ''; d._v = 1; }
      const X = p.x + dx, w = d._w || (d._w = 0); let Y = p.y + dy;            // desvia de quem já está no lugar
      for (const k of [0, -23, 23, -46, 46]) { if (!postos.some(o => Math.abs(o[0] - X) < (o[2] + w) / 2 && Math.abs(o[1] - Y - k) < 21)) { Y += k; break; } }
      if (c !== 's') postos.push([X, Y, w]);
      d.style.transform = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) translate(-50%, -50%)`;
    }
    for (let i = R.length; i < poco.length; i++) if (poco[i]._v !== 0) { poco[i].style.display = 'none'; poco[i]._v = 0; }
    R.length = 0;
  }
  App.valores = (so) => {
    const m = App.mesa, s = App.cena.escala, car = [], rot = App.cena.girada;
    for (const c of m.corpos) {
      if (so && !so(c)) continue;
      const F = Math.hypot(c.fx, c.fy), nx = F ? c.fx / F : 0, ny = F ? c.fy / F : 0, tx = rot ? -ny : nx, ty = rot ? nx : ny;
      const sobre = c.tipo === 'isolante' && m.corpos.some(o => o !== c && o.tipo === 'isolante' && Math.hypot(o.x - c.x, o.y - c.y) < o.R + c.R - .3);
      if (App.e.camadas.forcas && F >= .0095 && c.tipo !== 'gaiola' && !sobre) {
        const cheio = 1.2 + Math.min(25, 13 * Math.sqrt(F)), livre = k => !m.corpos.some(o => o !== c && o.tipo !== 'gaiola' && Math.hypot(c.x + nx * (c.R + cheio * k) - o.x, c.y + ny * (c.R + cheio * k) - o.y) < o.R + 2.6), l = c.R + cheio * ([.55, .9, 1.2, .25].find(livre) || .55); let px = ty, py = -tx; if (py > 0 || (Math.abs(py) < .15 && px < 0)) { px = -px; py = -py; } App.rotulo(c.x + nx * l, c.y + ny * l, App.fN(F), 'f', px * 38, py * 18); }
      if (Math.abs(c.q) > .04) { car.push(c); if (c.tipo !== 'q') App.rotulo(c.x, c.y, App.fQ(c.q), 'q', 0, (ty > .35 ? -1 : 1) * (c.R * s + 14)); }
    }
    let a, b; if (App.e.sonda) return; if (car.length === 2 && m.corpos.length === 2) [a, b] = car; else if (App.sel && Math.abs(App.sel.q) > .04) { a = App.sel; b = car.filter(c => c !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; }
    if (a && b) { const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > a.R + b.R + 5) { let px = -(b.y - a.y) / d, py = (b.x - a.x) / d; let [qx, qy] = rot ? [-py, px] : [px, py]; if (qy < 0 || (Math.abs(qy) < .15 && qx > 0)) { qx = -qx; qy = -qy; } App.rotulo((a.x + b.x) / 2, (a.y + b.y) / 2, `${br(d, 0)} cm`, 'd', qx * 34, qy * 18); } }
  };
  App.lerSonda = () => {
    const s = App.e.sonda, f = App.mesa.campo(s.x, s.y), v = App.mesa.potencial(s.x, s.y);
    const E = f.m * 1e6, zero = f.m < .035;
    App.rotulo(s.x, s.y, `Campo: <b>${f.m < 2e-4 ? 'zero' : zero ? 'quase zero' : App.cientifica(E) + ' N/C'}</b><br>Potencial: ${br(v, 0) === '−0' ? '0' : br(v, 0)} kV`, 's', 0, (App.cena.paraTela(s.x, s.y).y > innerHeight * .62 ? -1 : 1) * (2.1 * App.cena.escala + 34));
    if (f.m > .004) { const l = 2 + Math.min(20, 11 * Math.sqrt(f.m)); return [{ x: s.x + f.x / f.m * 2, y: s.y + f.y / f.m * 2, dx: f.x / f.m * l, dy: f.y / f.m * l, cor: [.55, .95, .80], w: .30 }]; }
    return null;
  };

  /* ---------- o que a física contou ---------- */
  const acum = new Map();
  function eventos() {
    const C = App.cena;
    for (const v of App.mesa.eventos) {
      if (v.tipo === 'atrito') { const k = v.de.id + '>' + v.para.id; let s = (acum.get(k) || 0) + v.dq; while (s > .045) { s -= .045; C.eletrons(v.de, v.para, 1); Som.toca('eletron'); } acum.set(k, s); }
      else if (v.tipo === 'contato') {
        const { a, b, t } = v, d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, f = Math.min(1, Math.abs(t));
        const mx = a.x + nx * a.R, my = a.y + ny * a.R; C.raio(mx - nx * 1.6 - ny * 1.4, my - ny * 1.6 + nx * 1.4, mx + nx * 1.6 + ny * 1.4, my + ny * 1.6 - nx * 1.4, f); C.raio(mx - nx * 1.4, my - ny * 1.4, mx + nx * 1.4, my + ny * 1.4, f);
        C.estouro(mx, my, 10 + f * 16, [.62, .74, 1], 34); C.onda(mx, my, .5 + f); t > 0 ? C.eletrons(b, a, Math.ceil(Math.abs(t) * 7)) : C.eletrons(a, b, Math.ceil(Math.abs(t) * 7)); Som.toca('faisca', .4 + f * .6);
      }
      else if (v.tipo === 'batida') { Som.toca('batida', Math.min(1, v.v / 70)); if (v.v > 25) C.onda(v.x, v.y, Math.min(.7, v.v / 120)); }
      else if (v.tipo === 'borda') Som.toca('vidro', Math.min(1, v.v / 60));
      if (App.modo.aoEvento) App.modo.aoEvento(v);
    }
    App.mesa.eventos.length = 0;
    for (const c of App.mesa.corpos) {                       // elétrons pelo fio terra
      if (!c.terra) continue; if (c._qt === undefined) c._qt = c.q; const d = c.q - c._qt; if (Math.abs(d) < .11) continue; c._qt += Math.sign(d) * .11;
      const v = C.vis.get(c.id), via = v && v.borne && v.borne[2]; if (!via || via.length < 3) continue;
      C.particulas.push({ via: d < 0 ? via.slice().reverse() : via.slice(), t: 0, vida: .5, r: .6, cor: [.36, .60, 1], x: 0, y: 0 }); Som.toca('eletron');
    }
  }

  /* ---------- laço ---------- */
  let ant = 0, sobra = 0, lento = 0, quadros = 0, espera = 90, toque = 0;
  App.passo = dt => {                                        // também usado pelos testes
    const m = App.mesa, g = App.pega;
    if (g && g.alvo && g.c) mover(g.c, g.alvo[0], g.alvo[1]);
    for (const w of App.tweens) { w.k = Math.min(1, w.k + dt / w.t); const z = 1 - (1 - w.k) ** 3; w.c.x = w.x0 + (w.x - w.x0) * z; w.c.y = w.y0 + (w.y - w.y0) * z; if (w.k >= 1 && w.fim) w.fim(); }
    App.tweens = App.tweens.filter(w => w.k < 1);
    if (App.rodando) { sobra += dt * App.ritmo; let n = 0; while (sobra >= DT && n++ < 24) { m.passo(DT); sobra -= DT; } if (n >= 24) sobra = 0; }
    m.calcular(); m.contatos(); m.forcas();
    if (App.modo.quadro) App.modo.quadro(dt);
    const e = App.e; e.mesa = m; e.sel = App.sel; e.arrastando = g && g.c || null; e.solto = App.rodando;
    if (g && g.c && g.andou) Som.forca(Math.hypot(g.c.fx, g.c.fy));
    const q = doca.querySelector('[data-v=q]'); if (q && App.sel) { const t = App.fQ(App.sel.q); if (q.textContent !== t) q.textContent = t; }
  };
  App.pintar = dt => { eventos(); if (App.modo.rotular) App.modo.rotular(); App.cena.desenhar(App.e, dt); pintarRotulos(); };
  function laco(t) {
    requestAnimationFrame(laco);
    const dt = Math.min((t - ant) / 1000, .05); if (dt <= 0) return;
    if (!App.cena.pronto) { ant = t; return; }
    // parado há um tempo: metade dos quadros basta
    if (!App.rodando && !App.pega && t - toque > 20000 && dt < .026) return;
    ant = t; App.passo(dt); App.pintar(dt);
    if (espera > 0) { espera--; return; }                    // baixa a nitidez se a placa não acompanha
    lento += dt; if (++quadros >= 90) { const m = lento / quadros; lento = quadros = 0; if (m > .027 && nit > .62 && document.hasFocus()) { nit = Math.max(.6, nit * .84); App.medir(); espera = 60; } }
  }
  addEventListener('keydown', () => App.teclado = true, true); addEventListener('pointerdown', () => App.teclado = false, true);
  for (const n of ['pointermove', 'pointerdown', 'keydown']) addEventListener(n, () => toque = performance.now(), { passive: true, capture: true });

  /* ---------- teclado ---------- */
  addEventListener('keydown', ev => {
    if (document.querySelector('dialog[open]')) return;
    const a = document.activeElement, emBotao = a && /^(BUTTON|INPUT|A)$/.test(a.tagName), k = ev.key;
    if (App.modo.aoTecla && App.modo.aoTecla(ev, emBotao)) { ev.preventDefault(); return; }
    if ((ev.ctrlKey || ev.metaKey) && k.toLowerCase() === 'z') { ev.preventDefault(); App.desfazer(); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (k === ' ' && !emBotao) { ev.preventDefault(); (App.modo.acoes && App.modo.acoes.soltar || App.soltar)(); }
    else if (k.toLowerCase() === 'r' && !emBotao) (App.modo.acoes && App.modo.acoes.voltar || App.voltar)();
    else if (k === 'Escape') { if (aberta) fecharBandeja(); else App.escolher(null); }
    else if ((k === 'Delete' || k === 'Backspace') && App.sel && !App.pega && App.modo.podeTirar && App.modo.podeTirar(App.sel)) { ev.preventDefault(); (App.modo.acoes && App.modo.acoes.tirar || acoes.tirar)(App.sel); }
    else if (a === cv && (k === 'PageDown' || k === 'PageUp')) { ev.preventDefault(); const l = App.mesa.corpos.filter(c => !App.modo.podePegar || App.modo.podePegar(c)); if (l.length) { const i = l.indexOf(App.sel); App.escolher(l[(i + (k === 'PageDown' ? 1 : l.length - 1) + l.length) % l.length]); } }
    else if (a === cv && k.startsWith('Arrow')) {
      const c = App.sel, s = App.e.sonda; if (!c && !s) return; ev.preventDefault(); if (c && App.modo.podeMover && !App.modo.podeMover(c)) return; if (App.rodando && c) return;
      const p = ev.shiftKey ? .2 : 1, d = { ArrowLeft: [-p, 0], ArrowRight: [p, 0], ArrowUp: [0, -p], ArrowDown: [0, p] }[k], z = App.cena.paraTela(0, 0), w = App.cena.paraMesa(z.x + d[0] * App.cena.escala, z.y + d[1] * App.cena.escala);
      if (c) { if (!ev.repeat) App.lembrar(); mover(c, c.x + w.x, c.y + w.y); App.mudou(); } else { s.x = prende(s.x + w.x, 1, L - 1); s.y = prende(s.y + w.y, 1, A - 1); }
    }
  });

  /* ---------- topo ---------- */
  const bSom = $('#b-som'); const mostraSom = () => bSom.setAttribute('aria-pressed', App.dados.som);
  bSom.onclick = () => { App.dados.som = !App.dados.som; Som.ligar(App.dados.som); mostraSom(); if (App.dados.som) setTimeout(() => Som.toca('certo'), 60); App.gravar(); };
  $('#b-tela').onclick = () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else d.documentElement.requestFullscreen?.().catch(() => App.avisar('O navegador não liberou a tela cheia.')); };
  if (!document.fullscreenEnabled) $('#b-tela').hidden = true;
  const sobre = $('#sobre'), oS = $('#o-suave');
  $('#b-sobre').onclick = () => { oS.checked = App.dados.suave; sobre.showModal(); };
  sobre.querySelector('.fechar').onclick = () => sobre.close();
  sobre.addEventListener('pointerdown', ev => { if (ev.target !== sobre) return; const r = sobre.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) sobre.close(); });
  const suave = v => { corpo.classList.toggle('suave', v); if (App.cena) App.cena.calmo = v; };
  oS.onchange = () => { App.dados.suave = oS.checked; suave(oS.checked); App.gravar(); };
  for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { if (App.dados.som) Som.abrir(); }, { capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { App.soltarPeca(); Som.forca(0); Som.pausa(); App.gravarJa(); } else { Som.volta(); ant = performance.now(); espera = 60; } });
  addEventListener('pagehide', App.gravarJa);

  /* ---------- começo ---------- */
  addEventListener('DOMContentLoaded', () => {
    Som.ligar(App.dados.som); mostraSom();
    const falhou = () => { const d = document.createElement('div'); d.className = 'sem3d'; d.innerHTML = '<h2>Não deu para desenhar a bandeja</h2><p>Este simulador usa WebGL 2, que está desligado ou não existe neste navegador. Atualize o navegador ou ligue a aceleração por hardware.</p>'; document.querySelector('main').remove(); corpo.append(d); };
    try { App.cena = new raiz.Cena(cv); } catch { falhou(); return; }
    App.cena.aoFalhar = falhou; suave(App.dados.suave);
    App.cena.aoPronto = () => { for (const i of document.querySelectorAll('img[data-ret]')) retratar(i); corpo.classList.add('pronta'); };
    const h = location.hash; App.medir();
    if (h.startsWith('#mesa=') && App.modos.livre.abrirLink(h.slice(6))) App.ir('livre'); else App.ir('experimentos');
    if (App.cena.pronto) App.cena.aoPronto();
    ant = performance.now(); requestAnimationFrame(laco);
  });
})(window);
