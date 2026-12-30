/* Praticar: quatro atividades curtas e a rodada do dia. */
(function (raiz) {
  'use strict';
  const App = raiz.App, { materiais, perguntas } = raiz.Dados, { Mesa, prende } = raiz.Fisica, Som = raiz.Som, { painel, tela } = App.el;
  const nomes = Object.keys(materiais), dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, ontem = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dia(d); };
  const semente = t => { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = (h + 0x6D2B79F5) | 0; let t2 = Math.imul(h ^ h >>> 15, h | 1); t2 ^= t2 + Math.imul(t2 ^ t2 >>> 7, t2 | 61); return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296; }; };
  const mistura = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

  const ATIV = {
    dia: { t: 'Rodada do dia', d: 'Sete desafios sorteados. Todo mundo joga os mesmos hoje.' },
    vetor: { t: 'Para onde vai?', d: 'Aponte a direção da força antes de soltar q.' },
    atrito: { t: 'Quem fica negativo?', d: 'Dois materiais se esfregam. Um deles ganha elétrons.' },
    escondidas: { t: 'Cargas escondidas', d: 'Leia os filamentos e descubra onde estão as cargas.' },
    perguntas: { t: 'Perguntas', d: 'Dez questões, da mais fácil à mais difícil.' }
  };

  /* ---------- sorteio das rodadas ---------- */
  const faz = {
    vetor(r, i) {
      for (let t = 0; t < 200; t++) {
        const n = i < 2 ? 2 : i < 5 ? 3 : 4, m = new Mesa(), g = r() * 6.28, cs = [];
        for (let k = 0; k < n; k++) { const a = g + (k + (r() - .5) * .55) / n * 6.283, d = 13 + r() * 11; cs.push({ x: 50 + Math.cos(a) * d, y: 30 + Math.sin(a) * d, q: (r() < .5 ? -1 : 1) * (1 + Math.floor(r() * 5) / 2) }); }
        for (const c of cs) m.por('carga', { ...c, preso: true }); const q = m.por('q', { x: 50, y: 30, q: 1 }); m.calcular().forcas(); const F = Math.hypot(q.fx, q.fy), soma = cs.reduce((s, c) => s + 90 * Math.abs(c.q) / ((c.x - 50) ** 2 + (c.y - 30) ** 2), 0);
        if (F > .22 && F > soma * .28 && (n < 3 || F < soma * .9)) return { tipo: 'vetor', cs };
      }
      return { tipo: 'vetor', cs: [{ x: 32, y: 30, q: 2 }, { x: 50, y: 12, q: -2 }] };
    },
    atrito(r, i, ja = []) { let a, b, k = 0; do { a = Math.floor(r() * 8); b = Math.floor(r() * 8); } while ((a === b || Math.abs(a - b) < (i < 3 ? 3 : 1) || ja.includes(Math.min(a, b) * 8 + Math.max(a, b))) && k++ < 80); if (a === b) b = (a + 1) % 8; ja.push(Math.min(a, b) * 8 + Math.max(a, b)); return { tipo: 'atrito', a: nomes[a], b: nomes[b] }; },
    escondidas(r, i) { const n = i < 2 ? 2 : 3; for (let t = 0; t < 400; t++) { const cs = Array.from({ length: n }, () => ({ x: Math.round(14 + r() * 72), y: Math.round(11 + r() * 38), q: r() < .5 ? -2 : 2 })); if (cs.every((c, k) => cs.every((o, j) => j <= k || Math.hypot(c.x - o.x, c.y - o.y) > 25))) return { tipo: 'escondidas', cs }; } return { tipo: 'escondidas', cs: [{ x: 28, y: 22, q: 2 }, { x: 72, y: 38, q: -2 }] }; },
    pergunta(r, p) { return { tipo: 'pergunta', p, ordem: mistura([0, 1, 2, 3], r) }; }
  };
  const perg = (r, a, b, c) => [0, 1, 2].flatMap(n => mistura(perguntas.filter(p => p.n === n), r).slice(0, [a, b, c][n])).map(p => faz.pergunta(r, p));
  const lista = (id, r) => { const ja = []; if (id === 'vetor') return Array.from({ length: 6 }, (_, i) => faz.vetor(r, i)); if (id === 'atrito') return Array.from({ length: 8 }, (_, i) => faz.atrito(r, i, ja)); if (id === 'escondidas') return Array.from({ length: 4 }, (_, i) => faz.escondidas(r, i)); if (id === 'perguntas') return perg(r, 4, 3, 3); const p = perg(r, 1, 1, 1); return [p[0], faz.vetor(r, 1), faz.atrito(r, 0, ja), p[1], faz.escondidas(r, 0), faz.vetor(r, 3), p[2]]; };

  const P = App.modos.praticar = {
    id: null, r: null,
    entrar() { P.menu(); },
    sair() { P.id = null; P.r = null; },
    limpaMesa() { App.soltarPeca(); App.sel = null; App.rodando = false; App.antes = null; App.historia.length = 0; App.tweens.length = 0; App.mesa.limpar(); App.cena.esquecer(); App.e = { camadas: {} }; },

    menu() {
      P.id = null; P.r = null; P.limpaMesa(); delete document.body.dataset.largo; App.mesa.por('carga', { x: 3, y: 3, q: 3 }); App.mesa.por('carga', { x: 97, y: 57, q: -3 }); App.mesa.calcular().forcas();
      const d = App.dados.dia, hoje = d.ultimo === dia(), seq = hoje || d.ultimo === ontem() ? d.seq | 0 : 0; tela.hidden = false; tela.scrollTop = 0;
      App.html(tela, `<div>${Object.entries(ATIV).map(([k, a]) => { const m = App.dados.melhor[k], e = k === 'dia' ? (hoje ? 'Feita hoje' : seq ? plural(seq, 'dia seguido', 'dias seguidos') : '') : m ? `Melhor: ${m}%` : ''; return `<button type="button" class="ativ" data-at="${k}"><b>${a.t}</b><span>${a.d}</span><em>${e}</em></button>`; }).join('')}</div>`);
      tela.onclick = ev => { const b = ev.target.closest('[data-at]'); if (b) { Som.toca('botao'); P.comecar(b.dataset.at); } };
      App.html(painel, '<h2 class="surge">Praticar</h2><p>Rodadas curtas, sem relógio. Errar faz parte: a bandeja mostra o que aconteceu.</p>'); App.redoca(); App.remedir();
    },

    comecar(id) { P.id = id; P.l = lista(id, id === 'dia' ? semente('dia ' + dia()) : semente(Date.now() + ':' + Math.random())); P.i = 0; P.pontos = 0; tela.hidden = true; P.abrir(); },
    abrir() {
      const r = P.r = { ...P.l[P.i], feita: false, t: 0 }; P.limpaMesa(); const m = App.mesa; r.tipo === 'pergunta' ? document.body.dataset.largo = '1' : delete document.body.dataset.largo;
      if (r.tipo === 'vetor') { for (const c of r.cs) m.por('carga', { ...c, preso: true }); r.q = m.por('q', { x: 50, y: 30, q: 1, preso: true }); r.ang = null; }
      else if (r.tipo === 'atrito') { r.ca = m.por('isolante', { x: 34, y: 30, mat: r.a, preso: true }); r.cb = m.por('isolante', { x: 66, y: 30, mat: r.b, preso: true }); }
      else if (r.tipo === 'escondidas') { r.m = new Mesa(); r.m.materiais = materiais; for (const c of r.cs) r.m.por('carga', { ...c, preso: true }); r.m.calcular(); App.e.campoDe = r.m; }
      else { const p = r.p; r.c = (p.cena || []).map(([t, x, y, d]) => m.por(t, { x, y, ...d, preso: true })); App.e.semSinais = true; if (!p.cena) { m.por('carga', { x: 26, y: 40, q: 1, preso: true }); m.por('carga', { x: 74, y: 20, q: -1, preso: true }); } }
      m.calcular().forcas(); P.pintar(); App.redoca(); App.remedir();
    },
    topo() { return `<div class="conta-exp"><button type="button" class="lista" data-r="menu"><svg viewBox="0 0 24 24" aria-hidden="true" style="margin-right:4px"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>${ATIV[P.id].t} (${P.i + 1} de ${P.l.length})</button></div><div class="barra"><i style="width:${(P.i + (P.r.feita ? 1 : 0)) / P.l.length * 100}%"></i></div>`; },
    segue() { return `<button type="button" class="bt ouro surge" data-r="segue">${P.i < P.l.length - 1 ? 'Continuar' : 'Ver resultado'}</button>`; },
    pintar() {
      const r = P.r; let h = P.topo();
      if (r.tipo === 'vetor') h += `<h2 class="surge">Para onde q vai?</h2>${r.feita ? `<p class="feito-t surge">${r.txt}</p><p>A seta clara é a soma das forças. As finas são a parte de cada carga.</p>${P.segue()}` : '<p>q é positiva. Aponte na bandeja a direção da força resultante e toque para responder.</p>'}`;
      else if (r.tipo === 'atrito') h += `<h2 class="surge">${materiais[r.a].nome} e ${materiais[r.b].nome.toLowerCase()}</h2>${r.feita ? `<p class="feito-t surge">${r.txt}</p><ol class="serie" aria-label="Série de materiais, de quem perde para quem ganha elétrons">${nomes.map(n => `<li class="${n === r.perde ? 'perde' : n === r.ganha ? 'ganha' : ''}">${materiais[n].nome}<span>${n === r.perde ? '<em>perde, fica </em>+' : n === r.ganha ? '<em>ganha, fica </em>−' : ''}</span></li>`).join('')}</ol>${r.fim ? P.segue() : ''}` : `<p>Eles vão ser esfregados. Qual dos dois fica negativo?</p><div class="opcoes"><button type="button" data-m="a">${materiais[r.a].nome}</button><button type="button" data-m="b">${materiais[r.b].nome}</button></div>`}`;
      else if (r.tipo === 'escondidas') h += `<h2 class="surge">${r.cs.length} cargas escondidas</h2>${r.feita ? `<p class="feito-t surge">${r.txt}</p><p>Os círculos marcam os seus palpites.</p>${P.segue()}` : '<p>Os filamentos saem das cargas positivas e chegam às negativas. A cor ajuda a achar o sinal. Ponha uma carga em cima de cada lugar onde você acha que há uma.</p>'}`;
      else h += `<h2 class="surge">${App.esc(r.p.p)}</h2><div class="opcoes">${r.ordem.map(k => `<button type="button" data-o="${k}" ${r.feita ? 'disabled' : ''} class="${r.feita ? (k === 0 ? 'certa' : k === r.esc ? 'errada' : '') : ''}">${App.esc(r.p.r[k])}</button>`).join('')}</div>${r.feita ? `<p class="surge">${App.esc(r.p.e)}</p>${P.segue()}` : ''}`;
      App.html(painel, h); if (r.feita) { const b = painel.querySelector('[data-r=segue]'); if (b) { if (App.teclado) b.focus({ preventScroll: true }); requestAnimationFrame(() => painel.scrollTop = painel.scrollHeight); } } else painel.scrollTop = 0;
    },
    fechar(ganho, txt) { const r = P.r; r.feita = true; r.txt = txt; P.pontos += ganho; Som.toca(ganho >= .99 ? 'certo' : ganho > 0 ? 'centelha' : 'erro'); P.pintar(); App.redoca(); App.remedir(); },
    seguir() { if (!P.r || !P.r.feita) return; if (++P.i < P.l.length) P.abrir(); else P.resultado(); },
    resultado() {
      const pct = Math.round(P.pontos / P.l.length * 100), id = P.id; let extra = '';
      if (id === 'dia') { const d = App.dados.dia, h = dia(); if (d.ultimo !== h) { d.seq = d.ultimo === ontem() ? (d.seq | 0) + 1 : 1; d.recorde = Math.max(d.recorde | 0, d.seq); d.ultimo = h; } extra = `<p>${plural(d.seq, 'dia seguido', 'dias seguidos')}. Seu recorde é ${plural(d.recorde, 'dia', 'dias')}.</p>`; }
      const ant = App.dados.melhor[id] | 0; if (pct > ant) App.dados.melhor[id] = pct; App.gravar(); P.r = null; P.limpaMesa(); delete document.body.dataset.largo;
      const m = App.mesa; m.por('carga', { x: 36, y: 30, q: 2 }); m.por('carga', { x: 64, y: 30, q: -2 }); m.calcular().forcas(); App.cena.onda(50, 30, 1.2); if (pct >= 70) { App.cena.estouro(50, 30, 50, [1, .76, .4], 46); Som.toca('vitoria'); } else Som.toca('certo');
      const p = Math.round(P.pontos * 10) / 10;
      App.html(painel, `<h2 class="surge">${ATIV[id].t}</h2><p class="nota surge">${App.br(p, p % 1 ? 1 : 0)} <small>de ${P.l.length}</small></p><p>${pct === 100 ? 'Tudo certo.' : pct >= 70 ? 'Muito bom.' : pct >= 40 ? 'Você está quase lá. Repita: as rodadas mudam.' : 'Vale rever os experimentos e tentar de novo.'}${ant && pct > ant ? ' É o seu melhor resultado.' : ''}</p>${extra}<div class="fila">${id === 'dia' ? '' : '<button type="button" class="bt ouro" data-r="denovo">Jogar de novo</button>'}<button type="button" class="bt linha" data-r="menu">Outras atividades</button></div>`); App.redoca(); App.remedir();
    },

    /* ---------- vetor ---------- */
    aoPairar(p) { const r = P.r; if (r && r.tipo === 'vetor' && !r.feita && Math.hypot(p.x - 50, p.y - 30) > 2) r.ang = Math.atan2(p.y - 30, p.x - 50); },
    aoApertar(p) {
      const r = P.r; if (!r) return true;
      if (r.tipo === 'vetor') { if (!r.feita) { P.aoPairar(p); r.aperto = true; } return true; }
      if (r.tipo === 'atrito') { if (!r.feita) for (const k of ['a', 'b']) if (Math.hypot(p.x - r['c' + k].x, p.y - r['c' + k].y) < 7) { P.material(k); break; } return true; }
      return r.tipo !== 'escondidas' || r.feita;
    },
    aoLargar(p) { const r = P.r; if (r && r.tipo === 'vetor' && r.aperto && !r.feita) { r.aperto = false; P.aoPairar(p); P.apontar(); } },
    apontar() {
      const r = P.r; if (r.ang === null) return; const q = r.q, real = Math.atan2(q.fy, q.fx), e = Math.abs(Math.atan2(Math.sin(r.ang - real), Math.cos(r.ang - real))) * 180 / Math.PI, g = Math.round(e);
      App.sel = q; App.e.camadas = { forcas: 'q' }; r.solta = 1.5; P.fechar(e <= 15 ? 1 : e <= 35 ? .5 : 0, e <= 4 ? 'Na mosca.' : e <= 15 ? `Certo. Errou por só ${g}°.` : e <= 35 ? `Quase. Faltaram ${g}°.` : e > 150 ? 'Era para o lado oposto. Confira os sinais.' : `Errou por ${g}°. Some as duas direções.`);
    },
    /* ---------- atrito ---------- */
    material(k) { const r = P.r; if (r.feita) return; const a = materiais[r.a].ordem < materiais[r.b].ordem; r.perde = a ? r.a : r.b; r.ganha = a ? r.b : r.a; const ok = r[k] === r.ganha; r.anima = 0; P.fechar(ok ? 1 : 0, ok ? `Isso. ${materiais[r.ganha].nome} ganha elétrons.` : `Não. Quem ganha elétrons é ${materiais[r.ganha].nome.toLowerCase()}.`); },
    /* ---------- escondidas ---------- */
    area: () => ({ x: 3, y: 3, w: 94, h: 54 }), podePegar: () => !!P.r && P.r.tipo === 'escondidas' && !P.r.feita, podeTirar: () => !!P.r && P.r.tipo === 'escondidas' && !P.r.feita,
    conferir() {
      const r = P.r, meus = App.mesa.corpos.slice(); if (meus.length < r.cs.length) return; const pares = []; for (const c of r.cs) for (const g of meus) if (Math.sign(c.q) === Math.sign(g.q)) pares.push([Math.hypot(c.x - g.x, c.y - g.y), c, g]);
      pares.sort((a, b) => a[0] - b[0]); const uc = new Set(), ug = new Set(); let s = 0, boas = 0; for (const [d, c, g] of pares) { if (uc.has(c) || ug.has(g)) continue; uc.add(c); ug.add(g); if (d <= 7) { s++; boas++; } else if (d <= 14) s += .5; }
      App.e.marcas = meus.map(g => [g.x, g.y]); App.escolher(null); App.mesa.limpar(); for (const c of r.cs) App.mesa.por('carga', { ...c, preso: true }); App.mesa.calcular().forcas(); App.e.campoDe = null; App.e.camadas = { linhas: true, potencial: true }; for (const c of r.cs) App.cena.onda(c.x, c.y, .6);
      P.fechar(s / r.cs.length, boas === r.cs.length ? 'Você achou todas.' : boas ? `Você achou ${boas} de ${r.cs.length}.` : s ? 'Chegou perto.' : 'Desta vez não. Veja onde elas estavam.');
    },
    chaveDoca: () => P.r ? `${P.i}${P.r.tipo}${P.r.feita}${App.mesa.corpos.length}` : 'menu',
    doca() {
      const r = P.r; if (!r || r.tipo !== 'escondidas' || r.feita) return ''; const falta = r.cs.length - App.mesa.corpos.length, c = App.sel;
      const ok = `<button type="button" class="bt ouro" data-a="conferir" ${falta > 0 ? 'disabled' : ''}>Conferir</button>`;
      if (c) return `<p class="quem">${App.nome(c)}</p><button type="button" class="bt linha" data-a="sinal">Trocar sinal</button><button type="button" class="icone" data-a="tirar" aria-label="Tirar da mesa" title="Tirar da mesa">${App.ICO.lixo}</button><span class="risco"></span>${ok}`;
      return (falta > 0 ? `<button type="button" class="peca" data-s="2">${App.ret('carga', '', 1)}Positiva</button><button type="button" class="peca" data-s="-2">${App.ret('carga', '', -1)}Negativa</button><span class="risco"></span>` : '') + ok;
    },
    ligarDoca(d) { for (const b of d.querySelectorAll('[data-s]')) App.tirarDaDoca(b, (x, y, s) => App.naVaga('carga', { q: +b.dataset.s, preso: true }, x, y, s)); },
    acoes: { conferir: () => P.conferir(), soltar() { }, voltar() { } },
    /* ---------- pergunta ---------- */
    responder(k) {
      const r = P.r; if (r.feita) return; r.esc = k; const p = r.p; App.e.semSinais = false; App.e.camadas = { forcas: !!p.cena, linhas: !!p.linhas, potencial: !!p.potencial }; if (p.sel !== undefined) App.sel = r.c[p.sel]; if (p.sonda) App.e.sonda = { x: p.sonda[0], y: p.sonda[1] };
      if (p.solta) { r.c.forEach((c, i) => c.preso = p.solta === 2 && i === 0); r.solta = 3; }
      P.fechar(k === 0 ? 1 : 0, '');
    },

    quadro(dt) {
      const r = P.r; if (!r) return; r.t += dt;
      if (r.tipo === 'vetor') { const s = []; if (r.ang !== null) { const c = Math.cos(r.ang), n = Math.sin(r.ang); s.push({ x: 50 + c * 2.4, y: 30 + n * 2.4, dx: c * 12, dy: n * 12, cor: [.95, .72, .40], w: r.feita ? .22 : .36, o: r.feita ? .7 : 1, trac: r.feita }); } App.e.setas = r.solta !== undefined && r.solta < .4 ? null : s; }
      if (r.solta > 0) { r.solta -= dt; if (r.tipo === 'vetor' ? r.solta < .7 : r.solta < 2.6) { if (!App.rodando) { App.ritmo = r.tipo === 'vetor' ? .45 : .7; if (r.q) { r.q.preso = false; App.sel = null; } App.rodando = true; } } if (r.solta <= 0) { App.rodando = false; if (r.tipo === 'vetor') r.solta = 0; } }
      if (r.tipo === 'atrito' && r.anima !== undefined && !r.fim) {
        const a = r.ca, b = r.cb, k = r.anima += dt, T = 2.5; let x = 34;
        if (k < .5) { const z = k / .5; x = 34 + (61.5 - 34) * z * z * (3 - 2 * z); } else if (k < T - .5) x = 61.5 + Math.sin((k - .5) * 15) * 2.2; else { const z = prende((k - T + .5) / .5, 0, 1); x = 61.5 + (34 - 61.5) * z * z * (3 - 2 * z); }
        const ox = a.x; a.x = x; if (Math.hypot(a.x - b.x, a.y - b.y) < a.R + b.R) App.mesa.esfregar(a, b, Math.abs(x - ox) * 2.6);
        if (k >= T) { r.fim = true; a.x = 34; App.e.camadas = { forcas: true }; P.pintar(); }
      }
    },
    rotular() {
      const r = P.r; if (!r) return;
      if (r.tipo === 'atrito') for (const c of [r.ca, r.cb]) App.rotulo(c.x, c.y, materiais[c.mat].curto + (r.fim ? ` <b class="${c.q > 0 ? 'mais' : 'menos'}">${App.fQ(c.q, 1)}</b>` : ''), 'f', 0, c.R * App.cena.escala + 18);
      else if (r.tipo === 'vetor' && !App.rodando) { for (const c of App.mesa.corpos) if (c.tipo === 'carga') App.rotulo(c.x, c.y, App.fQ(c.q), 'q', 0, c.R * App.cena.escala + 14); }
      else if (r.tipo === 'pergunta' && r.feita && r.p.cena && !App.rodando) { App.valores(); if (App.e.sonda) App.e.setas = App.lerSonda(); }
    },
    aoTecla(ev, emBotao) {
      const r = P.r; if (ev.key === 'Escape' && P.id && !App.sel) { P.menu(); return true; } if (!r) return false;
      if (r.tipo === 'pergunta' && !r.feita && /^[1-4]$/.test(ev.key)) { P.responder(r.ordem[+ev.key - 1]); return true; }
      if (r.feita && ev.key === 'Enter' && !emBotao) { P.seguir(); return true; }
      if (r.tipo === 'vetor' && !r.feita) { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key]; if (d) { r.ang = (r.ang ?? 0) + d * Math.PI / 24; return true; } if (ev.key === 'Enter' && !emBotao) { P.apontar(); return true; } }
      return false;
    }
  };
  painel.addEventListener('click', ev => {
    if (App.modo !== P) return; const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.r === 'menu') { Som.toca('botao'); P.menu(); } else if (d.r === 'segue') P.seguir(); else if (d.r === 'denovo') { Som.toca('botao'); P.comecar(P.id); } else if (d.m) P.material(d.m); else if (d.o !== undefined) P.responder(+d.o);
  });
})(window);
