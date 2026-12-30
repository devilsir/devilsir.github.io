/* Laboratório: junta a química, a cena e a interface.
   vB = volume que já saiu da bureta; vF = volume que já caiu no frasco. */
(function () {
  'use strict';
  const Q = window.Quimica, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const CONCS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1];
  const FIO = 2.5, RITMO = 1 / 3;               // mL/s no fio; segundos entre gotas
  const CHAVE = 'lab-neutralizacao-v2';
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const movel = matchMedia('(max-width: 640px), (max-width: 900px) and (orientation: portrait)');
  const { fmt, fmtConc } = Q;

  /* ---------- memória ---------- */
  const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
  const salvo = ler(CHAVE) || {};
  const pessoais = [];
  function criarPessoal(d) { let n = 1; while (pessoais.some(p => p.dados.sufixo === String(n))) n++; const r = Q.personalizada(Object.assign({}, d, { sufixo: d.sufixo || String(n) })); pessoais.push(r); return r; }
  if (Array.isArray(salvo.pessoais)) salvo.pessoais.forEach(d => { try { criarPessoal(d); } catch (_) {} });
  else {                                        // traz as substâncias criadas na versão antiga
    const velho = ler('chemLabState');
    if (velho) for (const [k, papel, pk] of [['customAcids', 'acido', 'pKa'], ['customBases', 'base', 'pKb']])
      (velho[k] || []).forEach(r => { if (/_\d{10,}$/.test(r.id) && r.name && isFinite(r[pk])) criarPessoal({ nome: String(r.name).slice(0, 40), papel, forte: r.type === 'strong', pk: Math.max(0, Math.min(14, r[pk])) }); });
  }
  const acidos = () => Q.ACIDOS.concat(pessoais.filter(p => p.papel === 'acido'));
  const bases = () => Q.BASES.concat(pessoais.filter(p => p.papel === 'base'));
  const reagente = id => Q.achar(acidos().concat(bases()), id);
  const eAcido = r => Q.eAcido(r);
  const conc = (x, padrao) => CONCS.includes(x) ? x : padrao;

  /* ---------- estado ---------- */
  function montagemInicial() {
    let f = reagente(salvo.frasco) || Q.ACIDOS[0], b = reagente(salvo.bureta);
    if (!b || eAcido(b) === eAcido(f)) b = eAcido(f) ? Q.BASES[0] : Q.ACIDOS[0];
    return { frasco: f, bureta: b, cFrasco: conc(salvo.cFrasco, 0.1), cBureta: conc(salvo.cBureta, 0.1), cSal: Q.aceitaSal(f) ? conc(salvo.cSal, 0) : 0 };
  }
  const E = {
    modo: 'explorar', m: montagemInicial(), ind: Q.achar(Q.INDICADORES, salvo.ind) || Q.INDICADORES[0],
    vB: 0, vF: 0, torneira: 0, relogio: 0, fila: 0, prep: -1, caindo: [], auto: null,
    pH: 7, eq: null, curva: [], antigas: [], viradaEm: null, faseId: '', aviso: '', avisoAte: 0, tocou: false,
    desafio: { i: 0, cReal: 0, revelado: false, melhores: (salvo.melhores && typeof salvo.melhores === 'object') ? salvo.melhores : {} }
  };
  let guardada = null;                          // montagem do Explorar enquanto o Desafio está aberto
  function salvar() {
    const m = guardada ? guardada.m : E.m;
    try { localStorage.setItem(CHAVE, JSON.stringify({ frasco: m.frasco.id, bureta: m.bureta.id, cFrasco: m.cFrasco, cBureta: m.cBureta, cSal: m.cSal, ind: (guardada ? guardada.ind : E.ind).id, som: window.Som.ligado, pessoais: pessoais.map(p => p.dados), melhores: E.desafio.melhores })); } catch (_) {}
  }

  /* ---------- cena ---------- */
  const canvas = $('#cena'); let cena = null;
  function ligarCena() {
    try { cena = window.Cena.criar(canvas, { aoPingar: () => window.Som.gota() }); } catch (e) { console.error(e); cena = null; }
    canvas.hidden = !cena; $('#sem3d').hidden = !!cena;
  }
  const absAgora = pH => Q.absIndicador(E.ind, pH);
  const corDoTitulante = () => absAgora(eAcido(E.m.bureta) ? 1.2 : 12.8);
  function atualizarCores(ja) {
    const abs = absAgora(E.pH), css = Q.corTela(abs, 3.5);
    document.documentElement.style.setProperty('--cor', css);
    if (!cena) return;
    cena.cor(abs, ja);
    /* A mancha da gota demora mais para sumir quanto mais perto da viragem. */
    const dist = v => { const a = absAgora(Q.pH(E.m, E.vF + v)); return Math.min(1, a.reduce((s, x, k) => s + Math.abs(x - abs[k]), 0) * 1.6); };
    cena.corLocal(corDoTitulante(), 0.20 + 0.75 * dist(1.2) + 0.9 * dist(0.3));
  }

  /* ---------- química do momento ---------- */
  function mudouMontagem() {
    E.eq = Q.equivalencias(E.m); E.curva = Q.curva(E.m, E.eq); calcular(true); desenharLinhas(); salvar();
  }
  function calcular(ja) {
    const antes = E.pH; E.pH = Q.pH(E.m, E.vF); atualizarCores(ja);
    if (cena) { const g = Q.gasSolto(E.m, E.vF, E.pH); gasAntes = ja ? g : gasAntes; cena.volumes(Q.AMOSTRA_ML + E.vF, E.vB, ja); }
    if (!ja && !E.ind.variasCores && E.viradaEm === null) {
      const meio = (E.ind.faixa[0] + E.ind.faixa[1]) / 2;
      if ((antes - meio) * (E.pH - meio) <= 0 && antes !== E.pH) { E.viradaEm = E.vF; window.Som.virada(); }
    }
    sujo = true;
  }
  let gasAntes = 0, gasNivel = 0, sujo = true;

  function recomecar(o) {
    o = o || {};
    if (E.modo === 'explorar' && E.vF > 1 && !o.semGuardar) {
      E.antigas.unshift({ nome: `${Q.nomeCurto(E.m.frasco)} ${fmtConc(E.m.cFrasco)} com ${Q.nomeCurto(E.m.bureta)} ${fmtConc(E.m.cBureta)}`, pts: trecho(E.vF) });
      E.antigas = E.antigas.filter((a, k, l) => l.findIndex(b => b.nome === a.nome) === k).slice(0, 2);
    }
    E.vB = E.vF = 0; E.fila = 0; E.prep = -1; E.caindo.length = 0; E.viradaEm = null; E.relogio = 0; gasNivel = 0; pararAuto(); abrirTorneira(0);
    if (cena) { cena.limparFrasco(); cena.pendente(0); cena.gas(0); }
  }

  /* ---------- torneira ---------- */
  function abrirTorneira(t) {
    if (t && E.vB >= Q.BURETA_ML - 1e-6) { avisar('A bureta acabou. Recomece para enchê-la.'); t = 0; }
    if (E.torneira === 2 && t !== 2) {           // fecha num traço exato da escala
      const v = Math.min(Q.BURETA_ML, Math.ceil(E.vB / Q.GOTA_ML - 1e-6) * Q.GOTA_ML); E.vB = E.vF = +v.toFixed(2); calcular();
    }
    if (t) { E.tocou = true; window.Som.abrir(); }
    E.torneira = t; E.relogio = 0; if (cena) cena.torneira(t);
    window.Som.fio(t === 2 ? 1 : 0);
    $$('#torneira button').forEach(b => { const s = +b.dataset.t === t; b.setAttribute('aria-checked', s); b.tabIndex = s ? 0 : -1; });
    $('#torneira').style.setProperty('--t', t);
  }
  function umaGota() { E.tocou = true; window.Som.abrir(); pararAuto(); if (E.torneira === 2) return; if (E.vB >= Q.BURETA_ML - 1e-6) return avisar('A bureta acabou. Recomece para enchê-la.'); E.fila = Math.min(8, E.fila + 1); }
  function solta() {
    if (E.vB >= Q.BURETA_ML - 1e-6) { E.fila = 0; if (E.torneira) { abrirTorneira(0); avisar('A bureta acabou. Recomece para enchê-la.'); } return; }
    E.vB = +(E.vB + Q.GOTA_ML).toFixed(2); E.caindo.push(cena ? cena.QUEDA_S : 0.26); if (cena) { cena.soltarGota(); cena.volumes(Q.AMOSTRA_ML + E.vF, E.vB); } sujo = true;
  }

  /* ---------- titulação automática ---------- */
  function pararAuto() { if (!E.auto) return; E.auto = null; $('#b-auto').setAttribute('aria-pressed', 'false'); }
  function iniciarAuto() {
    fecharFolha(); const total = E.eq.principal.v;
    if (E.vF > 0.01) recomecar();
    calcular(true);
    const av = Q.avaliarIndicador(E.m, E.ind, E.eq), alvo = av.nivel === 'bom' || av.nivel === 'medio' ? av.v : total;
    E.auto = { alvo: Math.min(alvo, Q.BURETA_ML), folga: Math.max(0.8, total * 0.05), fim: 0 }; $('#b-auto').setAttribute('aria-pressed', 'true'); abrirTorneira(2);
  }
  function autoPasso(dt) {
    const a = E.auto; if (!a) return;
    if (E.torneira === 2 && E.vB >= a.alvo - a.folga) abrirTorneira(1);
    if (E.torneira === 1 && E.vF >= a.alvo - 1e-6) { abrirTorneira(0); }
    if (E.torneira === 0) { a.fim += dt; if (a.fim > 0.6) pararAuto(); }
  }

  /* ---------- um passo do tempo ---------- */
  function passo(dt) {
    if (E.torneira === 2) {
      const v = Math.min(Q.BURETA_ML, E.vB + FIO * dt); E.vB = E.vF = v; calcular();
      if (v >= Q.BURETA_ML - 1e-6) { abrirTorneira(0); avisar('A bureta acabou. Recomece para enchê-la.'); }
    } else {
      if (E.torneira === 1) { E.relogio += dt; if (E.relogio >= RITMO) { E.relogio -= RITMO; solta(); } }
      if (E.fila > 0 && E.prep < 0) E.prep = 0;
      if (E.prep >= 0) { E.prep += dt / 0.13; if (E.prep >= 1) { E.prep = -1; E.fila--; solta(); } }
      if (cena) cena.pendente(Math.max(E.torneira === 1 ? E.relogio / RITMO : 0, E.prep));
    }
    for (let k = 0; k < E.caindo.length; k++) E.caindo[k] -= dt;
    while (E.caindo.length && E.caindo[0] <= 0) { E.caindo.shift(); E.vF = +(E.vF + Q.GOTA_ML).toFixed(2); calcular(); }
    // gás: sobe com o que se solta agora e murcha depois
    const g = gasAgora(), novo = Math.max(0, g - gasAntes); gasAntes = g;
    gasNivel = Math.min(1.4, gasNivel * Math.exp(-dt / 1.5) + novo * 8);
    if (gasNivel < 0.004) gasNivel = 0;
    if (cena) cena.gas(gasNivel); window.Som.gas(gasNivel);
    autoPasso(dt);
  }
  let gasV = -1, gasM = null, gasC = 0;
  function gasAgora() { if (gasV !== E.vF || gasM !== E.m) { gasV = E.vF; gasM = E.m; gasC = Q.gasSolto(E.m, E.vF, E.pH); } return gasC; }

  /* ---------- leitura ---------- */
  function avisar(t) { E.aviso = t; E.avisoAte = performance.now() + 4500; sujo = true; }
  function textoLegenda() {
    if (E.aviso && performance.now() < E.avisoAte) return E.aviso;
    E.aviso = '';
    if (E.modo === 'desafio') {
      if (E.desafio.revelado) return '';
      if (!E.tocou || E.vB === 0) return 'Abra a torneira e pare quando a cor mudar de vez.';
      return E.viradaEm !== null && E.torneira === 0 ? `A cor mudou em ${fmt(E.viradaEm, 2)} mL.` : '';
    }
    if (E.eq.principal.v > Q.BURETA_ML) return `A equivalência seria em ${fmt(E.eq.principal.v, 1)} mL, mais do que cabe na bureta.`;
    if (E.vF === 0) return E.m.cSal ? `${eAcido(E.m.frasco) ? 'Ácido' : 'Base'} e sal juntos: a solução já começa tamponada.` : 'Abra a torneira para começar.';
    const f = Q.fase(E.m, E.vF, E.eq);
    if (E.torneira === 0 && E.viradaEm !== null && f.id !== 'equivalencia') return `${f.texto} O indicador virou em ${fmt(E.viradaEm, 2)} mL.`;
    return f.texto;
  }
  let ultimaLegenda = null, ultimoGrafico = 0;
  function mostrar(agora) {
    const t = textoLegenda(); if (t !== ultimaLegenda) { ultimaLegenda = t; $('#legenda').textContent = t; }
    if (!sujo) return; sujo = false;
    $('#ph').textContent = fmt(E.pH, 2); $('#vol').textContent = fmt(E.vB, 2) + ' mL';
    if (!cena) { const h = Math.min(120, 26 + (E.vF / 50) * 52); $('#nivel2d').setAttribute('y', 142 - h); $('#nivel2d').setAttribute('height', h + 8); }
    desenharLupa(); if (contasAbertas) { if (agora - ultimoGrafico > 180) { ultimoGrafico = agora; desenharContas(); } else sujo = true; } else desenharGrafico();
  }

  /* Lupa da bureta: a escala perto do menisco, como o aluno leria. */
  function desenharLupa() {
    const c = $('#lupa'), x = c.getContext('2d'), W = c.width, H = c.height, v = E.vB, mL = 66;
    x.clearRect(0, 0, W, H); x.save(); x.beginPath(); x.arc(W / 2, H / 2, W / 2, 0, 7); x.clip();
    x.fillStyle = '#fbfcfc'; x.fillRect(0, 0, W, H);
    const nivel = H * 0.54, y = u => nivel + (u - v) * mL, g = x.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, '#c3d3d6'); g.addColorStop(0.2, '#e7eff0'); g.addColorStop(0.75, '#eaf1f2'); g.addColorStop(1, '#bccdd0');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, nivel - 26); x.quadraticCurveTo(W / 2, nivel + 25, W, nivel - 26); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    x.strokeStyle = '#6f8b92'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, nivel - 26); x.quadraticCurveTo(W / 2, nivel + 25, W, nivel - 26); x.stroke();
    const f = W * 0.565; x.fillStyle = '#2a5c9a'; x.fillRect(f - 2, 0, 4, nivel - 8); x.fillRect(f - 5, nivel + 12, 10, H);
    x.beginPath(); x.moveTo(f, nivel); x.lineTo(f - 8, nivel + 14); x.lineTo(f + 8, nivel + 14); x.fill(); x.beginPath(); x.moveTo(f, nivel); x.lineTo(f - 8, nivel - 12); x.lineTo(f + 8, nivel - 12); x.fill();
    x.strokeStyle = x.fillStyle = '#12242b'; x.textBaseline = 'middle'; x.font = '600 34px "DM Sans", sans-serif';
    for (let k = Math.max(0, Math.floor((v - 2.2) * 10)); k <= Math.min(500, Math.ceil((v + 2) * 10)); k++) { const h = y(k / 10), i = k % 10 === 0, m = k % 5 === 0; x.lineWidth = i ? 3.4 : 2; x.beginPath(); x.moveTo(W * 0.16, h); x.lineTo(W * (i ? 0.46 : m ? 0.38 : 0.31), h); x.stroke(); if (i) x.fillText(k / 10, W * 0.68, h + 1); }
    x.restore();
  }

  /* ---------- curva ---------- */
  const trecho = v => { const p = E.curva.filter(q => q[0] < v); p.push([v, Q.pH(E.m, v)]); return p; };
  function desenharGrafico() {
    const svg = $('#grafico'), w = svg.clientWidth, h = svg.clientHeight; if (!w || !h) return;
    const e = 24, d = 6, t = 10, b = 38, X = v => e + v / 50 * (w - e - d), Y = p => t + (14 - Math.max(-0.4, Math.min(14.4, p))) / 14 * (h - t - b);
    const linha = pts => pts.map((q, k) => `${k ? 'L' : 'M'}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join('');
    let s = '';
    if (!E.ind.variasCores) {
      const [a, z] = E.ind.faixa;
      s += `<defs><linearGradient id="faixa" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${Q.corTela(absAgora(a - 1), 2.6)}"/><stop offset="1" stop-color="${Q.corTela(absAgora(z + 1), 2.6)}"/></linearGradient></defs>
        <rect x="${e}" y="${Y(z)}" width="${w - e - d}" height="${Y(a) - Y(z)}" fill="url(#faixa)" opacity=".62"/>
        <text x="${w - d - 5}" y="${Y((a + z) / 2) + 4}" text-anchor="end" class="faixa">viragem</text>`;
    } else for (let p = 0; p < 14; p += 0.5) s += `<rect x="${e}" y="${Y(p + 0.5)}" width="5" height="${Y(p) - Y(p + 0.5) + 0.5}" fill="${Q.corTela(absAgora(p + 0.25), 2.6)}"/>`;
    for (const p of [0, 7, 14]) s += `<line x1="${e}" x2="${w - d}" y1="${Y(p)}" y2="${Y(p)}" stroke="rgb(18 36 43 / ${p === 7 ? 0.28 : 0.16})"${p === 7 ? ' stroke-dasharray="2 4"' : ''}/><text x="${e - 7}" y="${Y(p) + 4}" text-anchor="end">${p}</text>`;
    for (const v of w < 270 ? [0, 10, 20, 30, 50] : [0, 10, 20, 30, 40, 50]) s += `<text x="${X(v)}" y="${h - b + 17}" text-anchor="${v === 50 ? 'end' : 'middle'}">${v}${v === 50 ? ' mL' : ''}</text>`;
    E.antigas.forEach((a, k) => { s += `<path d="${linha(a.pts)}" fill="none" stroke="#5b7078" stroke-width="1.6" stroke-dasharray="${k ? '1.5 4' : '6 4'}" stroke-linecap="round"/>`; });
    const mostraEq = E.modo === 'explorar' || E.desafio.revelado;
    if (mostraEq) { const l = E.eq.lista.filter(q => (q.visivel || q.principal) && E.vF >= q.v - 1e-6 && q.v <= 50); l.forEach((q, k) => {
      const dir = q.v < 34; s += `<line x1="${X(q.v)}" x2="${X(q.v)}" y1="${Y(q.pH)}" y2="${Y(0)}" stroke="#12242b" stroke-dasharray="1.5 3.5"/><text class="forte" x="${X(q.v) + (dir ? 7 : -7)}" y="${Y(0) - 8 - (l.length - 1 - k) * 17}" text-anchor="${dir ? 'start' : 'end'}">${fmt(q.v, 1)} mL · pH ${fmt(q.pH, 1)}</text>`;
    }); }
    s += `<path d="${linha(trecho(E.vF))}" fill="none" stroke="#12242b" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${X(E.vF)}" cy="${Y(E.pH)}" r="7.5" fill="${Q.corTela(absAgora(E.pH), 3.5)}" stroke="#12242b" stroke-width="2"/>`;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = s;
    svg.setAttribute('aria-label', `Curva de titulação. Volume ${fmt(E.vF, 2)} mL, pH ${fmt(E.pH, 2)}.`);
  }
  function desenharAntigas() {
    $('#anteriores').innerHTML = E.antigas.map((a, k) => `<li><svg viewBox="0 0 20 6" aria-hidden="true"><path d="M1 3h18" stroke="#5b7078" stroke-width="2" stroke-dasharray="${k ? '1.5 4' : '6 4'}" stroke-linecap="round"/></svg><span>${a.nome}</span></li>`).join('') + (E.antigas.length ? '<li><button type="button" id="b-limpar">Limpar</button></li>' : '');
  }

  /* ---------- contas ---------- */
  let contasAbertas = false;
  function desenharContas() {
    const c = Q.contas(E.m, E.vF);
    $('#p-contas').innerHTML = `<p class="equacao">${c.equacao}</p><dl>${c.passos.map(p => `<div><dt>${p.t}</dt><dd>${p.c}</dd></div>`).join('')}</dl>
      <div class="exato"><span>pH pelo balanço de cargas completo: <b>${fmt(c.pH, 2)}</b></span><span>[H<sup>+</sup>] ${Q.cientifica(c.h)} · [OH<sup>−</sup>] ${Q.cientifica(c.oh)} mol/L</span><span>Calor liberado: <b>${fmt(Math.max(0, c.Q), 0)} J</b>. Temperatura: <b>${fmt(25 + c.dT, 1)} °C</b></span></div>`;
  }
  function trocarAba(contas) {
    contasAbertas = contas; $('#aba-curva').setAttribute('aria-selected', !contas); $('#aba-contas').setAttribute('aria-selected', contas);
    $('#aba-curva').tabIndex = contas ? -1 : 0; $('#aba-contas').tabIndex = contas ? 0 : -1; $('#p-curva').hidden = contas; $('#p-contas').hidden = !contas; ultimoGrafico = 0; sujo = true;
  }

  /* ---------- montagem: linhas e folha ---------- */
  function desenharLinhas() {
    const m = E.m, l = (r, c) => `${r.pessoal ? texto(r.nome) : Q.nomeCurto(r)} <em>${fmtConc(c)} mol/L</em>`;
    $('#r-frasco').innerHTML = l(m.frasco, m.cFrasco); $('#r-bureta').innerHTML = l(m.bureta, m.cBureta);
    $('#r-indicador').innerHTML = texto(E.ind.nome); $('#r-amostra').innerHTML = texto(Q.DESAFIOS[E.desafio.i].titulo);
    $('[data-abre="bureta"]').disabled = E.modo === 'desafio';
  }
  const texto = s => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
  let folha = null, quemAbriu = null;
  function abrirFolha(qual) {
    if (folha === qual) return fecharFolha();
    folha = qual; document.body.classList.add('folha-aberta'); document.body.classList.remove('curva-aberta'); $('#b-curva').setAttribute('aria-expanded', 'false');
    $$('.linha').forEach(b => b.setAttribute('aria-expanded', b.dataset.abre === qual)); quemAbriu = $(`[data-abre="${qual}"]`);
    $('#folha').hidden = false; pintarFolha(); const c = $('#folha .corpo'), s = $('#folha .lista [aria-checked="true"]'); if (s && c) s.scrollIntoView({ block: 'nearest' });
    $('#folha .fechar').focus({ preventScroll: true });
  }
  function fecharFolha() { if (!folha) return; folha = null; document.body.classList.remove('folha-aberta'); $('#folha').hidden = true; $$('.linha').forEach(b => b.setAttribute('aria-expanded', 'false')); if (quemAbriu && document.activeElement === document.body) quemAbriu.focus({ preventScroll: true }); }

  const degrade = i => i.variasCores ? `linear-gradient(90deg,${i.paradas.map(p => `rgb(${p[1]})`).join(',')})` : `linear-gradient(90deg,rgb(${i.cores[0]}) 30%,rgb(${i.cores[1]}) 70%)`;
  function pintarFolha() {
    const f = $('#folha'), m = E.m, rolagem = $('#folha .corpo') ? $('#folha .corpo').scrollTop : 0;
    const topo = t => `<header><h2 id="folha-titulo">${t}</h2><button type="button" class="fechar" aria-label="Fechar">×</button></header><div class="corpo">`;
    if (folha === 'indicador') {
      const livre = E.modo === 'explorar', av = i => livre ? Q.avaliarIndicador(m, i, E.eq) : null;
      f.innerHTML = topo('Indicador') + `<ul class="lista" role="radiogroup" aria-label="Indicador">` + Q.INDICADORES.map(i => {
        const a = av(i), sel = i === E.ind;
        return `<li><button type="button" role="radio" aria-checked="${sel}" data-ind="${i.id}"><b>${i.nome}</b><span class="viragem" style="background:${degrade(i)}"></span>
          <p>${i.variasCores ? 'Vermelho, roxo, azul, verde e amarelo.' : `De ${i.nomes[0]} para ${i.nomes[1]}, pH ${fmt(i.faixa[0], 1)} a ${fmt(i.faixa[1], 1)}.`}${a ? ` <span class="${a.nivel === 'bom' ? 'serve' : a.nivel === 'ruim' ? 'nao-serve' : ''}">${a.texto}</span>` : ''}</p></button></li>`;
      }).join('') + '</ul></div>';
    } else if (folha === 'amostra') {
      f.innerHTML = topo('Amostras') + `<p class="nota" style="margin:0 0 10px">Cada amostra tem uma concentração sorteada. Sua melhor precisão fica guardada neste aparelho.</p><ul class="lista" role="radiogroup" aria-label="Amostra">` + Q.DESAFIOS.map((d, k) => `<li><button type="button" role="radio" aria-checked="${k === E.desafio.i}" data-amostra="${k}"><b>${d.titulo}</b><i>${E.desafio.melhores[d.id] ? fmt(E.desafio.melhores[d.id], 1) + '%' : ''}</i><p>${d.conta}</p></button></li>`).join('') + '</ul></div>';
    } else {
      const noF = folha === 'frasco', r = noF ? m.frasco : m.bureta, c = noF ? m.cFrasco : m.cBureta, ac = eAcido(r), lista = ac ? acidos() : bases();
      const cabe = E.eq.principal.v <= Q.BURETA_ML;
      f.innerHTML = topo(noF ? 'No frasco' : 'Na bureta') + (noF ? `<div class="dupla" role="radiogroup" aria-label="O que vai no frasco"><button type="button" role="radio" aria-checked="${ac}" data-papel="acido">Ácido</button><button type="button" role="radio" aria-checked="${!ac}" data-papel="base">Base</button></div>` : '') +
        `<div class="conc"><label for="faixa-conc">Concentração <output>${fmtConc(c)} mol/L</output></label><input type="range" id="faixa-conc" min="0" max="${CONCS.length - 1}" step="1" value="${CONCS.indexOf(c)}" aria-valuetext="${fmtConc(c)} mol/L">
          <p id="nota-conc" class="${cabe ? '' : 'alerta'}">${notaConc()}</p>` +
        (noF && Q.aceitaSal(r) ? `<label class="caixinha"><input type="checkbox" id="sal"${m.cSal ? ' checked' : ''}><span>Juntar o sal ${ac ? 'desse ácido' : 'dessa base'}, na mesma concentração, e formar um tampão</span></label>` : '') + '</div>' +
        `<ul class="lista" role="radiogroup" aria-label="Substância">` + lista.map(x => `<li><button type="button" role="radio" aria-checked="${x === r}" data-sub="${x.id}"><b>${texto(x.nome)}</b><i>${x.formula ? Q.sub(x.formula) : ''}</i>${x === r ? `<p>${x.nota}</p>` : ''}</button></li>`).join('') + '</ul>' +
        `<details class="novo"><summary>Outra substância</summary><form id="nova"><label>Nome<input type="text" name="nome" maxlength="40" required></label>
          <div class="dupla" style="margin:0"><button type="button" role="radio" aria-checked="false" data-forca="1">Forte</button><button type="button" role="radio" aria-checked="true" data-forca="0">${ac ? 'Fraco' : 'Fraca'}</button></div>
          <label class="so-fraco">${ac ? 'pKa' : 'pKb'} (0 a 14)<input type="text" name="pk" inputmode="decimal" placeholder="4,76"></label><p class="nota" id="nova-erro" role="alert"></p><button type="submit" class="cheio">Adicionar</button></form></details>` +
        '</div>';
      if (noF) f.dataset.qual = 'frasco';
    }
    const corpo = $('#folha .corpo'); if (corpo) corpo.scrollTop = rolagem;
  }
  const notaConc = () => E.eq.principal.v <= Q.BURETA_ML ? `Equivalência prevista em ${fmt(E.eq.principal.v, 1)} mL.` : `A equivalência seria em ${fmt(E.eq.principal.v, 1)} mL, mais do que cabe na bureta.`;

  /* Ao trocar de substância, reduz a amostra se a equivalência não couber bem na bureta. */
  function caberNaBureta() {
    let mudou = false;
    while (Q.equivalencias(E.m).principal.v > 45) {
      const k = CONCS.indexOf(E.m.cFrasco); if (k > 0) E.m.cFrasco = CONCS[k - 1]; else { const j = CONCS.indexOf(E.m.cBureta); if (j >= CONCS.length - 1) break; E.m.cBureta = CONCS[j + 1]; }
      if (E.m.cSal) E.m.cSal = E.m.cFrasco; mudou = true;
    }
    if (mudou) avisar('Concentração ajustada para a equivalência caber na bureta.');
  }
  function trocar(mud, ajusta) {
    recomecar(); E.m = Object.assign({}, E.m, mud); if (!Q.aceitaSal(E.m.frasco)) E.m.cSal = 0; if (ajusta) caberNaBureta();
    mudouMontagem(); desenharAntigas();
  }
  function trocarIndicador(id) {
    const novo = Q.achar(Q.INDICADORES, id); if (!novo || novo === E.ind) return;
    E.ind = novo; E.viradaEm = null; const abs = absAgora(E.pH);
    if (cena) cena.indicador(novo.nome, corEtiqueta(), abs, true);
    atualizarCores(false); if (cena) cena.corLocal(abs, 1.1); desenharLinhas(); salvar(); sujo = true;
  }
  const corEtiqueta = () => Q.corTela(absAgora(E.ind.variasCores ? 6.5 : E.ind.faixa[1] + 1), 3.5);
  function etiqueta() { if (cena) cena.indicador(E.ind.nome, corEtiqueta(), [0, 0, 0], false); }

  /* ---------- desafio ---------- */
  function novaAmostra(i) {
    const d = Q.DESAFIOS[i], c = d.faixa[0] + Math.random() * (d.faixa[1] - d.faixa[0]);
    recomecar({ semGuardar: true }); E.desafio.i = i; E.desafio.cReal = +c.toFixed(4); E.desafio.revelado = false; E.desafio.vResposta = null; document.body.classList.remove('revelado', 'curva-aberta');
    E.m = { frasco: reagente(d.frasco), bureta: reagente(d.bureta), cFrasco: E.desafio.cReal, cBureta: d.cB, cSal: 0 }; E.tocou = false; mudouMontagem();
    $('#enunciado').innerHTML = `Há ${fmt(Q.AMOSTRA_ML, 1)} mL de ${Q.nomeCurto(E.m.frasco)} no frasco. Titule com ${Q.nomeCurto(E.m.bureta)} ${fmtConc(d.cB)} mol/L e descubra a concentração.`;
    $('#resposta').value = ''; $('#correcao').innerHTML = ''; $('#dica').open = false; trocarAba(false);
    const eq = E.eq, k = eq.principal.k, prop = k === eq.nB ? '1 para 1' : `${eq.nB} de ${Q.nomeCurto(E.m.frasco)} para ${k} de ${Q.nomeCurto(E.m.bureta)}`;
    $('#dica-texto').innerHTML = `<p>${Q.equacao(E.m).html}</p><p>1. Mols que saíram da bureta: ${fmtConc(d.cB)} mol/L × volume gasto.</p><p>2. Proporção da equação: ${prop}.${k > eq.nB ? ` Divida os mols por ${k}.` : ''}</p><p>3. Divida pelo volume da amostra, ${fmt(Q.AMOSTRA_ML, 1)} mL.</p>`;
    leituraMovel();
  }
  function conferir(ev) {
    ev.preventDefault(); const t = $('#resposta').value.trim().replace(',', '.'), x = Number(t), s = $('#correcao'), d = E.desafio;
    if (d.revelado) return;
    if (!t || !isFinite(x) || x <= 0) { s.innerHTML = '<p class="alerta">Escreva a concentração em mol/L, por exemplo 0,085.</p>'; return; }
    if (E.vF < 0.5) { s.innerHTML = '<p class="alerta">Titule a amostra antes de responder.</p>'; return; }
    abrirTorneira(0);
    const erro = (x - d.cReal) / d.cReal * 100, a = Math.abs(erro), eq = E.eq, prop = eq.principal.k / eq.nB;
    if (a <= 5) {
      d.revelado = true; document.body.classList.add('revelado'); const prec = Math.max(0, 100 - a), id = Q.DESAFIOS[d.i].id; if (!(d.melhores[id] > prec)) d.melhores[id] = +prec.toFixed(1); salvar(); if (a <= 2) window.Som.acerto();
      s.innerHTML = `<h3>${a <= 1 ? 'Na mosca' : a <= 2.5 ? 'Muito bom' : 'Bom, dá para afinar'}</h3><p>Você: ${fmt(x, 4)} mol/L. Amostra: <b>${fmt(d.cReal, 4)} mol/L</b>.<br>Precisão de ${fmt(prec, 1)}%, com ${fmt(E.vF, 2)} mL gastos e equivalência em ${fmt(eq.principal.v, 2)} mL.</p><div class="acoes"><button type="button" class="cheio" id="b-proxima">Próxima amostra</button><button type="button" class="leve" id="b-repetir">Repetir esta</button></div>`;
      sujo = true; return;
    }
    const av = Q.avaliarIndicador(E.m, E.ind, eq), desvio = (E.vF - eq.principal.v) / eq.principal.v * 100, k = x / d.cReal; let dica;
    if (prop !== 1 && Math.abs(k / prop - 1) < 0.06) dica = `A titulação está boa. Falta usar a proporção da equação: cada ${Q.nomeCurto(E.m.frasco)} gasta ${prop} de ${Q.nomeCurto(E.m.bureta)}.`;
    else if (av.nivel === 'ruim') dica = `${E.ind.nome} não marca a equivalência desta titulação. Troque o indicador e recomece.`;
    else if (av.nivel === 'varias') dica = 'O repolho roxo muda aos poucos e não marca um ponto exato. Escolha outro indicador e recomece.';
    else if (desvio < -4) dica = 'O indicador ainda não virou de vez. Continue pingando.';
    else if (desvio > 4) dica = 'Caiu titulante demais, depois da viragem. Recomece e vá gota a gota no final.';
    else dica = 'O volume está bom. Reveja a conta: mols da bureta, proporção e volume da amostra em mL.';
    s.innerHTML = `<h3>Ainda não</h3><p>${dica}</p><div class="acoes"><button type="button" class="leve" id="b-ver">Ver a resposta</button></div>`;
  }
  function verResposta() {
    const d = E.desafio, eq = E.eq.principal, m = E.m; d.revelado = true; document.body.classList.add('revelado');
    $('#correcao').innerHTML = `<h3>${fmt(d.cReal, 4)} mol/L</h3><p>Na equivalência, em ${fmt(eq.v, 2)} mL: ${fmtConc(m.cBureta)} × ${fmt(eq.v, 2)}${eq.k > E.eq.nB ? ` ÷ ${eq.k}` : ''} ÷ ${fmt(Q.AMOSTRA_ML, 1)} = ${fmt(d.cReal, 4)}.</p><div class="acoes"><button type="button" class="cheio" id="b-proxima">Próxima amostra</button><button type="button" class="leve" id="b-repetir">Repetir esta</button></div>`; sujo = true;
  }
  function repetir() {
    const d = E.desafio; recomecar({ semGuardar: true }); d.revelado = false; document.body.classList.remove('revelado', 'curva-aberta'); novaAmostra(d.i);
  }
  function trocarModo(modo) {
    if (modo === E.modo) return; fecharFolha();
    if (modo === 'desafio') { recomecar(); guardada = { m: E.m, ind: E.ind }; E.modo = modo; document.body.dataset.modo = modo; novaAmostra(E.desafio.i); }
    else { recomecar({ semGuardar: true }); E.modo = modo; document.body.dataset.modo = modo; document.body.classList.remove('revelado', 'curva-aberta'); E.m = guardada.m; E.ind = guardada.ind; guardada = null; mudouMontagem(); etiqueta(); desenharAntigas(); }
    $$('header nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === modo)); leituraMovel(); enquadrar(); sujo = true;
  }

  /* ---------- enquadramento ---------- */
  function leituraMovel() { const b = $('#b-curva'), aberta = document.body.classList.contains('curva-aberta'); b.textContent = aberta ? 'Fechar' : E.modo === 'desafio' ? 'Responder' : 'Curva'; b.setAttribute('aria-expanded', aberta); }
  function enquadrar() {
    const W = innerWidth, H = innerHeight;
    if (movel.matches) {
      const topo = Math.min(H * 0.32, 236), r = { x: 0, y: topo, w: W, h: Math.max(160, H - topo - 150) }; document.documentElement.style.setProperty('--cx', '50%');
      if (cena) { cena.area(r); cena.redimensionar(); }
    } else {
      const baixo = H <= 520, col = baixo ? 252 : 376, esq = Math.min(232, W * 0.18), x = esq - 30, w = W - col - esq + 34, cx = Math.max(x + w / 2, baixo ? 285 : Math.min(362, W / 2)); document.documentElement.style.setProperty('--lw', Math.min(680, 2 * (W - col + 34 - cx)) + 'px'); document.documentElement.style.setProperty('--cx', cx + 'px');
      if (cena) { cena.area({ x, y: 4, w, h: H - (baixo ? 92 : 118) }); cena.redimensionar(); }
    }
    sujo = true;
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.abre) abrirFolha(d.abre);
    else if (d.modo) trocarModo(d.modo);
    else if (d.t !== undefined) { pararAuto(); abrirTorneira(+d.t); }
    else if (b.classList.contains('fechar')) { fecharFolha(); }
    else if (d.ind) { trocarIndicador(d.ind); pintarFolha(); focar(`[data-ind="${d.ind}"]`); }
    else if (d.amostra !== undefined) { novaAmostra(+d.amostra); fecharFolha(); }
    else if (d.papel) { if ((d.papel === 'acido') !== eAcido(E.m.frasco)) { trocar({ frasco: E.m.bureta, bureta: E.m.frasco, cFrasco: E.m.cBureta, cBureta: E.m.cFrasco, cSal: 0 }, true); pintarFolha(); focar(`[data-papel="${d.papel}"]`); } }
    else if (d.sub) { trocar(folha === 'frasco' ? { frasco: reagente(d.sub) } : { bureta: reagente(d.sub) }, true); pintarFolha(); focar(`[data-sub="${d.sub}"]`); }
    else if (d.forca !== undefined) { $$('[data-forca]').forEach(x => x.setAttribute('aria-checked', x === b)); $('.so-fraco').hidden = d.forca === '1'; }
    else switch (b.id) {
      case 'b-gota': umaGota(); break;
      case 'b-auto': if (E.auto) { pararAuto(); abrirTorneira(0); } else iniciarAuto(); break;
      case 'b-recomecar': if (E.modo === 'desafio' && E.desafio.revelado) repetir(); else { recomecar(); calcular(true); desenharAntigas(); } break;
      case 'b-limpar': E.antigas = []; desenharAntigas(); sujo = true; break;
      case 'b-vista': { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); if (cena) cena.vista(v ? 'conjunto' : 'perto'); break; }
      case 'b-som': window.Som.ligar(!window.Som.ligado); b.setAttribute('aria-pressed', window.Som.ligado); if (window.Som.ligado) { window.Som.abrir(); window.Som.gota(); } salvar(); break;
      case 'aba-curva': trocarAba(false); break;
      case 'aba-contas': trocarAba(true); break;
      case 'b-curva': fecharFolha(); document.body.classList.toggle('curva-aberta'); leituraMovel(); sujo = true; break;
      case 'b-proxima': novaAmostra((E.desafio.i + 1) % Q.DESAFIOS.length); break;
      case 'b-repetir': repetir(); break;
      case 'b-ver': verResposta(); break;
    }
  });
  const focar = s => { const x = $('#folha ' + s); if (x) x.focus({ preventScroll: true }); };
  $('#folha').addEventListener('input', ev => {
    if (ev.target.id !== 'faixa-conc') return; const c = CONCS[+ev.target.value], noF = folha === 'frasco';
    trocar(noF ? { cFrasco: c, cSal: E.m.cSal ? c : 0 } : { cBureta: c });
    ev.target.setAttribute('aria-valuetext', fmtConc(c) + ' mol/L'); $('#folha .conc output').textContent = fmtConc(c) + ' mol/L'; const n = $('#nota-conc'); n.innerHTML = notaConc(); n.className = E.eq.principal.v <= Q.BURETA_ML ? '' : 'alerta';
  });
  $('#folha').addEventListener('change', ev => { if (ev.target.id === 'sal') { trocar({ cSal: ev.target.checked ? E.m.cFrasco : 0 }, true); pintarFolha(); $('#sal').focus({ preventScroll: true }); } });
  $('#folha').addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target, nome = f.nome.value.trim(), forte = $('[data-forca="1"]').getAttribute('aria-checked') === 'true', pk = Number(f.pk.value.trim().replace(',', '.')), erro = $('#nova-erro');
    const base = !eAcido(folha === 'frasco' ? E.m.frasco : E.m.bureta);
    if (!nome) { erro.textContent = 'Dê um nome à substância.'; return f.nome.focus(); }
    if (!forte && (!f.pk.value.trim() || !(pk >= 0 && pk <= 14))) { erro.textContent = 'Informe um pK entre 0 e 14.'; return f.pk.focus(); }
    const r = criarPessoal({ nome, papel: base ? 'base' : 'acido', forte, pk: forte ? 0 : pk }); trocar(folha === 'frasco' ? { frasco: r } : { bureta: r }, true); pintarFolha(); focar(`[data-sub="${r.id}"]`);
  });
  $('#bloco-resposta').addEventListener('submit', conferir);

  document.addEventListener('keydown', ev => {
    const el = document.activeElement, campo = el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
    if (ev.key === 'Escape') { if (folha) { const q = quemAbriu; fecharFolha(); if (q) q.focus({ preventScroll: true }); } else if (document.body.classList.contains('curva-aberta')) { document.body.classList.remove('curva-aberta'); leituraMovel(); } return; }
    const grupo = el && el.closest && el.closest('[role="radiogroup"],[role="tablist"]');
    if (grupo && /^Arrow/.test(ev.key) && !campo) {
      const l = [...grupo.querySelectorAll('button')], k = l.indexOf(el); if (k >= 0) { ev.preventDefault(); const p = l[(k + (/Right|Down/.test(ev.key) ? 1 : l.length - 1)) % l.length]; p.focus({ preventScroll: false }); if (!p.dataset.sub && !p.dataset.papel && p.dataset.amostra === undefined) p.click(); } return;
    }
    if (ev.code === 'Space' && !campo && (!el || el === document.body || el === canvas)) { ev.preventDefault(); umaGota(); }
  });

  /* Tocar no objeto abre o que ele representa; arrastar gira. */
  const dedos = new Map(); let arrasto = null, afasta = 0;
  function objetoEm(x, y) {
    if (!cena) return null; const caixa = (a, b, f) => { const p = cena.projetar(a), q = cena.projetar(b); f = f || 0; return x > Math.min(p[0], q[0]) - f && x < Math.max(p[0], q[0]) + f && y > Math.min(p[1], q[1]) - f && y < Math.max(p[1], q[1]) + f; };
    if (caixa([-2, 11.9, 1.4], [2, 14.4, 1.4], 6)) return 'torneira';
    if (caixa([5.6, 0, -7.4], [9.8, 9, -7.4])) return 'indicador';
    if (caixa([-1, 14.6, 0], [1, 54, 0], 6)) return 'bureta';
    if (caixa([-2.9, 1.3, 0], [2.9, 11.2, 0])) return 'frasco';
    return null;
  }
  canvas.addEventListener('pointerdown', ev => { dedos.set(ev.pointerId, [ev.clientX, ev.clientY]); try { canvas.setPointerCapture(ev.pointerId); } catch (_) {} arrasto = { x: ev.clientX, y: ev.clientY, andou: 0 }; if (dedos.size === 2) { const p = [...dedos.values()]; afasta = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); } });
  canvas.addEventListener('pointermove', ev => {
    if (!dedos.has(ev.pointerId)) { if (ev.pointerType === 'mouse') canvas.classList.toggle('toca', !!objetoEm(ev.clientX, ev.clientY)); return; }
    const a = dedos.get(ev.pointerId), dx = ev.clientX - a[0], dy = ev.clientY - a[1]; dedos.set(ev.pointerId, [ev.clientX, ev.clientY]); if (!cena || !arrasto) return;
    if (dedos.size === 2) { const p = [...dedos.values()], n = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (afasta) cena.zoom(n / afasta); afasta = n; arrasto.andou = 99; return; }
    arrasto.andou += Math.abs(dx) + Math.abs(dy); if (arrasto.andou > 6) { canvas.classList.add('arrasta'); cena.girar(dx, dy); }
  });
  function soltar(ev) {
    if (!dedos.delete(ev.pointerId)) return; canvas.classList.remove('arrasta'); const a = arrasto; if (!dedos.size) arrasto = null;
    if (ev.type !== 'pointerup' || !a || a.andou > 6) return; const o = objetoEm(ev.clientX, ev.clientY);
    if (o === 'torneira') { pararAuto(); abrirTorneira((E.torneira + 1) % 3); }
    else if (o === 'indicador') abrirFolha('indicador');
    else if (o === 'bureta' && E.modo === 'explorar') abrirFolha('bureta');
    else if (o === 'frasco') abrirFolha(E.modo === 'explorar' ? 'frasco' : 'amostra');
    else { fecharFolha(); if (document.body.classList.contains('curva-aberta')) { document.body.classList.remove('curva-aberta'); leituraMovel(); } }
  }
  canvas.addEventListener('pointerup', soltar); canvas.addEventListener('pointercancel', soltar);
  canvas.addEventListener('wheel', ev => { ev.preventDefault(); if (cena) cena.zoom(Math.exp(-ev.deltaY * 0.0011)); }, { passive: false });
  canvas.addEventListener('dblclick', () => { if (cena) cena.vista($('#b-vista').getAttribute('aria-pressed') === 'true' ? 'conjunto' : 'perto'); });
  canvas.addEventListener('webglcontextlost', ev => { ev.preventDefault(); cena = null; });
  canvas.addEventListener('webglcontextrestored', () => { ligarCena(); etiqueta(); enquadrar(); calcular(true); });
  addEventListener('resize', enquadrar);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pararAuto(); abrirTorneira(0); E.fila = 0; } ultimo = 0; });

  /* ---------- relógio ---------- */
  let ultimo = 0, soma = 0, conta = 0;
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const bruto = ultimo ? (agora - ultimo) / 1000 : 1 / 60; ultimo = agora; const dt = Math.min(bruto, 0.05);
    passo(dt); if (cena) cena.quadro(dt); mostrar(agora);
    // placa lenta: baixa a resolução da cena aos poucos
    if (cena && bruto < 0.25) { soma += bruto; if (++conta === 90) { if (soma / 90 > 0.0235 && cena.qualidade() > 0.62) cena.qualidade(Math.max(0.6, cena.qualidade() * 0.8)); soma = conta = 0; } }
  }

  /* ---------- começo ---------- */
  window.Som.ligar(salvo.som !== false); $('#b-som').setAttribute('aria-pressed', window.Som.ligado);
  ligarCena(); mudouMontagem(); etiqueta(); calcular(true); enquadrar(); desenharAntigas(); trocarAba(false); leituraMovel();
  if (cena && !calmo) { cena.vista('conjunto'); cena.pular(); cena.vista('perto', true); }
  if (cena) { cena.quadro(0); requestAnimationFrame(() => canvas.classList.add('pronta')); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { sujo = true; });
  requestAnimationFrame(quadro);

  window.__lab = { E, passo, mostrar, abrirTorneira, umaGota, recomecar, trocar, trocarIndicador, trocarModo, iniciarAuto, novaAmostra, calcular, reagente, get cena() { return cena; } };
})();
