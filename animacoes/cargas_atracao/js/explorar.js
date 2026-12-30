/* Experimentos guiados e mesa livre. */
(function (raiz) {
  'use strict';
  const App = raiz.App, { experimentos, materiais } = raiz.Dados, { RAIO, prende } = raiz.Fisica, Som = raiz.Som, { painel, tela } = App.el;
  const seta = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M14.5 5.5 8 12l6.5 6.5' : 'M9.5 5.5 16 12l-6.5 6.5'}"/></svg>`, visto = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.500 4.500L19 7.500"/></svg>'.replace(/(\.\d)00/g, '$1');

  /* Comum aos dois: valores, sonda e a conta no painel. */
  let ultConta = '', tConta = 0;
  const comum = dt => {
    App.e.camadas = App.dados.cam;
    if ((tConta -= dt) < 0) { tConta = .1; const d = painel.querySelector('.conta'); if (d) { const h = App.dados.cam.valores ? App.conta(App.sel) : ''; if (h !== ultConta) { ultConta = h; d.innerHTML = h; d.hidden = !h; } } }
  };
  const rotular = () => { if (App.dados.cam.valores) App.valores(); App.e.setas = App.e.sonda ? App.lerSonda() : null; };
  const conta = () => { ultConta = null; tConta = 0; return '<div class="conta" hidden aria-live="off"></div>'; };

  /* ---------- experimentos ---------- */
  const X = App.modos.experimentos = {
    i: 0, passo: 0, fim: false, ids: {},
    entrar() { X.abrir(prende(App.dados.ult | 0, 0, experimentos.length - 1)); },
    abrir(i) {
      const x = experimentos[i]; X.i = App.dados.ult = i; X.passo = 0; X.fim = false; X.espera = 0; App.gravar();
      App.soltarPeca(); App.sel = null; App.rodando = false; App.ritmo = .85; App.antes = null; App.historia.length = 0; App.tweens.length = 0; tela.hidden = true;
      App.mesa.limpar(); App.cena.esquecer(); App.e = { camadas: App.dados.cam };
      const c = x.cena(App.mesa, App.e); X.ids = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.id]));
      App.mesa.calcular().forcas(); X.pintar(); App.redoca();
    },
    pintar() {
      const x = experimentos[X.i], n = x.passos.length, ult = X.i === experimentos.length - 1;
      App.html(painel, `<div class="conta-exp"><button type="button" data-p="-1" aria-label="Experimento anterior" ${X.i ? '' : 'disabled'}>${seta(-1)}</button><button type="button" class="lista" data-p="lista">${X.i + 1} de ${experimentos.length}</button><button type="button" data-p="1" aria-label="Próximo experimento" ${ult ? 'disabled' : ''}>${seta(1)}</button></div>
        <h2 class="surge">${x.t}</h2>
        ${n > 1 ? `<div class="passos" role="img" aria-label="Passo ${Math.min(X.passo + 1, n)} de ${n}">${x.passos.map((_, k) => `<i class="${X.fim || k < X.passo ? 'feito' : k === X.passo ? 'agora' : ''}"></i>`).join('')}</div>` : ''}
        ${X.fim ? `<p class="surge">${x.depois}</p><button type="button" class="bt ${ult ? 'linha' : 'ouro'} surge" data-p="${ult ? 'livre' : '1'}">${ult ? 'Abrir a mesa livre' : 'Próximo'}</button>` : `<p class="surge">${x.passos[X.passo].faca}</p>`}
        ${conta()}${App.mostrar()}`);
    },
    quadro(dt) {
      comum(dt); if (X.fim) return;
      const x = experimentos[X.i], c = {}; for (const k in X.ids) c[k] = App.mesa.corpos.find(b => b.id === X.ids[k]);
      if (X.espera > 0) { X.espera -= dt; return; }
      if (!x.passos[X.passo].ok(c, App.e.sonda, App, App.mesa)) return;
      X.passo++; X.espera = .45;
      if (X.passo >= x.passos.length) { X.fim = true; App.dados.exp[x.id] = 1; App.gravar(); Som.toca('certo'); } else Som.toca('centelha');
      X.pintar();
    },
    rotular,
    podeTirar: () => false,
    chaveDoca: () => X.i,
    doca() { const c = App.sel, k = App.mesa.corpos.some(b => !b.preso) || App.rodando || App.antes; return (c ? App.inspetor(c, { semTirar: true }) : '') + (c && k ? '<span class="risco"></span>' : '') + (k ? App.controles() : '') + (c ? '' : `<button type="button" class="bt texto" data-a="refazer">Recomeçar</button>`); },
    acoes: { refazer: () => { Som.toca('tirar'); X.abrir(X.i); } },
    lista() {
      tela.hidden = false; App.rodando = false; App.escolher(null);
      App.html(tela, `<ol class="lista-exp">${experimentos.map((x, i) => `<li><button type="button" data-i="${i}" ${i === X.i ? 'aria-current="true"' : ''}><i>${i + 1}</i>${x.t}${App.dados.exp[x.id] ? visto : ''}</button></li>`).join('')}</ol>`);
      tela.onclick = ev => { const b = ev.target.closest('[data-i]'); if (b) { Som.toca('botao'); X.abrir(+b.dataset.i); } }; tela.querySelector('[aria-current]').focus({ preventScroll: true });
    }
  };
  painel.addEventListener('click', ev => {
    const b = ev.target.closest('[data-p]'); if (!b || App.modo !== X) return; const v = b.dataset.p; Som.toca('botao');
    if (v === 'lista') tela.hidden ? X.lista() : (tela.hidden = true); else if (v === 'livre') App.ir('livre'); else X.abrir(prende(X.i + Number(v), 0, experimentos.length - 1));
  });

  /* ---------- mesa livre ---------- */
  const CURTO = { carga: 'c', metal: 'm', isolante: 'i', gaiola: 'g' }, LONGO = { c: 'carga', m: 'metal', i: 'isolante', g: 'gaiola' }, MAX = 14;
  const Y = App.modos.livre = {
    entrar() {
      const s = App.dados.livre;
      if (Array.isArray(s)) Y.ler(s); if (!App.mesa.corpos.length) { App.mesa.por('carga', { x: 34, y: 30, q: 2 }); App.mesa.por('metal', { x: 66, y: 30 }); }
      App.ritmo = .85; App.mesa.calcular().forcas();
      App.html(painel, `<h2 class="surge">Mesa livre</h2><p>Arraste as peças para a bandeja. Toque em uma para mudar a carga. Para tirar, arraste para fora.</p><div class="fila"><button type="button" class="bt linha" data-l="link">Copiar link</button><button type="button" class="bt texto" style="margin-left:0" data-l="limpar">Limpar</button></div>${conta()}${App.mostrar()}`);
      App.redoca();
    },
    sair() { if (App.antes) App.repor(App.antes); Y.guardar(); },
    guardar() { if (App.modo !== Y) return; App.dados.livre = Y.escrever(); App.gravar(); },
    escrever() { const s = App.e.sonda; return App.mesa.corpos.slice(0, MAX).map(c => [CURTO[c.tipo], +c.x.toFixed(1), +c.y.toFixed(1), +c.q.toFixed(2), (c.preso ? 1 : 0) + (c.terra ? 2 : 0), c.mat]).filter(a => a[0]).concat(s ? [['s', +s.x.toFixed(1), +s.y.toFixed(1)]] : []); },
    ler(l) {
      App.mesa.limpar();
      for (const a of l.slice(0, MAX + 1)) {
        if (!Array.isArray(a)) continue; const [t, x, y, q, f, mat] = a;
        if (t === 's') { App.e.sonda = { x: prende(Number(x) || 50, 1, 99), y: prende(Number(y) || 30, 1, 59) }; continue; }
        const tipo = LONGO[t]; if (!tipo || (tipo === 'gaiola' && App.mesa.gaiola)) continue;
        const m = tipo === 'isolante' ? (materiais[mat] ? mat : 'la') : tipo === 'metal' ? (mat === 'cobre' ? 'cobre' : 'aluminio') : undefined;
        App.mesa.por(tipo, { x: Number(x), y: Number(y), q: tipo === 'carga' ? (Number(q) || 1) : Number(q) || 0, preso: !!(f & 1), terra: !!(f & 2) && (tipo === 'metal' || tipo === 'gaiola'), mat: m });
      }
    },
    abrirLink(t) { try { const l = decodeURIComponent(t).split(';').map(p => { const a = p.split(','); return [a[0], +a[1], +a[2], +a[3] || 0, +a[4] || 0, a[5]]; }).filter(a => (LONGO[a[0]] || a[0] === 's') && Number.isFinite(a[1]) && Number.isFinite(a[2])); if (!l.length) return false; App.dados.livre = l; history.replaceState(null, '', location.pathname + location.search); return true; } catch { return false; } },
    quadro: comum, rotular,
    podeTirar: () => true,
    aoMudar() { if (!App.rodando && !App.pega) Y.guardar(); },
    chaveDoca: () => `${App.mesa.corpos.length >= MAX}${!!App.e.sonda}${!!App.mesa.gaiola}`,
    doca() {
      const c = App.sel, d = `<span class="risco"></span>${App.controles()}<button type="button" class="icone" data-a="desfazer" title="Desfazer" aria-label="Desfazer" ${App.historia.length && !App.rodando ? '' : 'disabled'}>${App.ICO.desfaz}</button>`;
      if (c) return App.inspetor(c) + d;
      const p = (k, img, t, ex = '') => `<button type="button" class="peca" data-k="${k}" ${ex}>${img}${t}</button>`;
      return p('mais', App.ret('carga', '', 1), 'Positiva') + p('menos', App.ret('carga', '', -1), 'Negativa') + p('metal', App.ret('metal', 'aluminio', 0), 'Metal') + p('iso', App.ret('isolante', 'la', 0), 'Isolante', 'aria-haspopup="true" aria-expanded="false"') + p('gaiola', `<span class="mira"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.500"/><path d="M4.500 6.500 17.500 19.500M8 3.500 20.500 16M3 12l9 9.300M12 2.700l9.300 9.300M19.500 6.500 6.500 19.500M16 3.500 3.500 16M21 12l-9 9.300M12 2.700 2.700 12" stroke-width=".7"/></svg></span>`.replace(/(\.\d)00/g, '$1'), 'Gaiola', App.mesa.gaiola ? 'disabled style="opacity:.35"' : '') + p('sonda', '<span class="mira"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 5v3M12 16v3M5 12h3M16 12h3"/></svg></span>', 'Sonda', `aria-pressed="${!!App.e.sonda}"`) + d;
    },
    ligarDoca(d) {
      const cheia = () => { if (App.mesa.corpos.length < MAX) return false; App.avisar('A bandeja está cheia. Tire uma peça primeiro.'); return true; };
      const liga = (b, tipo, dados) => App.tirarDaDoca(b, (x, y, solto) => { if (cheia()) return null; return App.naVaga(tipo, dados, x, y, solto); });
      for (const b of d.querySelectorAll('.peca')) {
        const k = b.dataset.k;
        if (k === 'mais') liga(b, 'carga', { q: 1 }); else if (k === 'menos') liga(b, 'carga', { q: -1 }); else if (k === 'metal') liga(b, 'metal', {}); else if (k === 'gaiola') { if (!App.mesa.gaiola) liga(b, 'gaiola', {}); }
        else if (k === 'iso') b.onclick = () => App.bandeja(b, Object.entries(materiais).map(([m, v]) => `<button type="button" class="peca" data-m="${m}">${App.ret('isolante', m, 0)}${v.curto}</button>`).join(''), el => { for (const q of el.querySelectorAll('[data-m]')) liga(q, 'isolante', { mat: q.dataset.m }); });
        else if (k === 'sonda') b.onclick = () => { App.e.sonda = App.e.sonda ? null : { x: 50, y: 46 }; Som.toca(App.e.sonda ? 'por' : 'tirar'); Y.guardar(); App.doca(); };
      }
    }
  };
  painel.addEventListener('click', ev => {
    const b = ev.target.closest('[data-l]'); if (!b || App.modo !== Y) return;
    if (b.dataset.l === 'limpar') { if (!App.mesa.corpos.length) return; App.lembrar(); App.rodando = false; App.antes = null; App.mesa.limpar(); App.sel = null; App.e.sonda = null; Som.toca('tirar'); App.mudou(); App.avisar('Mesa limpa. Dá para desfazer.'); }
    else { const u = `${location.origin === 'null' ? location.href.split('#')[0] : location.origin + location.pathname}#mesa=${Y.escrever().map(a => a.join(',')).join(';')}`; const ok = () => App.avisar('Link copiado. Quem abrir verá esta mesa.'); navigator.clipboard?.writeText(u).then(ok, () => prompt('Copie o link:', u)) ?? prompt('Copie o link:', u); }
  });
})(window);
