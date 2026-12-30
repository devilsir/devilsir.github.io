/* Interface: liga os botões à química e à cena. */
(function () {
  'use strict';
  const Q = window.Quimica, $ = id => document.getElementById(id), corpo = document.body;
  const toque = matchMedia('(pointer: coarse)').matches;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const estado = { modo: 'explorar', Z: 11, q: 0, serie: 0, plano: false, pausado: false, rodada: null };

  /* ---------- texto ---------- */
  const sinal = q => q > 0 ? 'pos' : q < 0 ? 'neg' : '';
  const formula = (Z, q) => Q.el(Z).s + (q ? '<sup class="' + sinal(q) + '">' + Q.carga(q) + '</sup>' : '');
  const falada = (Z, q) => Q.el(Z).nome + (q ? ', carga ' + Math.abs(q) + (q > 0 ? ' positiva' : ' negativa') : ', neutro');
  const comSup = t => t.replace(/([²³⁴]?)([⁺⁻])/g, (_, n, s) => '<sup>' + ({ '²': 2, '³': 3, '⁴': 4 }[n] || '') + (s === '⁺' ? '+' : '\u2212') + '</sup>');
  const medida = r => r.pm ? (r.medido ? '' : 'cerca de ') + (r.medido ? Q.pm(r.pm) : Math.round(r.pm)) + ' pm' : 'só o núcleo';

  /* ---------- cena ---------- */
  const tela = $('cena');
  let cena = null;
  try {
    cena = window.criarCena(tela, {
      calmo,
      aoPassar: (x, y) => tela.classList.toggle('alvo', !!cena && (!!cena.eletronEm(x, y) || cena.atomoEm(x, y) >= 0)),
      aoTocar: (x, y) => {
        const e = cena.eletronEm(x, y); if (e) return tirar(e);
        const i = cena.atomoEm(x, y); if (i < 0) return;
        if (estado.modo === 'comparar') abrirDaSerie(i); else if (estado.modo === 'desafio') responder(i);
      }
    });
  } catch (erro) { console.error(erro); }
  if (!cena) { corpo.classList.add('sem3d'); tela.hidden = true; $('sem3d').hidden = false; $('b-plano').hidden = $('b-pausa').hidden = true; }

  /* Sem WebGL2: o mesmo esquema de camadas, em desenho plano. */
  function desenho2d() {
    if (cena) return;
    const c = Q.camadas(estado.Z, estado.q); let s = '<circle r="9" fill="#ff8a6b" stroke="none"/>';
    c.forEach((n, k) => { const r = 26 + k * 21; s += '<circle r="' + r + '" stroke="#dcd5c3" stroke-width=".7" opacity=".6"/>'; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 - 1.57; s += '<circle cx="' + r * Math.cos(a) + '" cy="' + r * Math.sin(a) + '" r="3.2" fill="#82b6ff" stroke="none"/>'; } });
    $('sem3d').innerHTML = estado.modo === 'explorar' ? '<svg viewBox="-100 -100 200 200" aria-hidden="true">' + s + '</svg><p>Este navegador não mostra o modelo 3D.</p>' : '';
  }

  /* Diz à cena quanto da tela a interface ocupa. */
  function margens() {
    if (!cena) return;
    const W = innerWidth, H = innerHeight, m = { esq: 0, dir: 0, topo: 60, base: 0 }, r = id => $(id).getBoundingClientRect();
    if (estado.modo === 'explorar') {
      const f = r('ficha'), a = r('acoes');
      if (f.left < 5 && f.width > W * 0.9) { m.topo = 112; m.base = H - f.top + 6; } else { m.esq = f.right; m.base = (H - a.top) * 0.62; m.topo = 52; }
    } else if (estado.modo === 'comparar') { m.base = H - r('comparar').top + (W < 821 ? 62 : 78); m.esq = m.dir = W < 821 ? 8 : 40; m.topo = W < 821 ? 92 : 64; }
    else { m.topo = r('desafio').bottom + 4; m.base = H < 480 ? 84 : 128; m.esq = m.dir = W < 821 ? 10 : W * 0.13; }
    cena.margens(m);
  }

  /* ---------- explorar ---------- */
  let relogioAviso = 0, dica = true;
  function avisar(t, s) { const a = $('aviso'); clearTimeout(relogioAviso); a.innerHTML = t ? comSup(t) : a.innerHTML; a.classList.toggle('sim', !!t); if (t && s) relogioAviso = setTimeout(() => a.classList.remove('sim'), s * 1000); }
  function mostrar(como, eletron) {
    const { Z, q } = estado, E = Q.el(Z), n = Z - q, r = Q.raio(Z, q), c = Q.camadas(Z, q), igual = Q.igualA(Z, q);
    $('simbolo').innerHTML = formula(Z, q); $('simbolo').setAttribute('aria-label', falada(Z, q));
    $('nome').innerHTML = q === 0 ? Q.maiuscula(E.nome) + ' <span>neutro</span>' : Q.maiuscula(Q.nome(Z, q)) + (Q.comum(Z, q) ? '' : ' <span>incomum</span>');
    $('frase').innerHTML = comSup(Q.explicacao(Z, q));
    // balança de cargas: o que sobra sem par é a carga
    const maior = Math.max(Z, n), passo = Math.max(6.35, Math.min(12, 228 / maior)), linha = (k, classe) => { let s = ''; for (let i = 0; i < k; i++) s += '<circle class="' + classe + (i < Math.min(Z, n) ? ' par' : ' so') + '" cx="' + (i * passo + 5) + '" cy="7" r="' + (passo * (i < Math.min(Z, n) ? .36 : .42)).toFixed(2) + '"/>'; return '<svg viewBox="0 0 236 14" preserveAspectRatio="xMinYMid meet" aria-hidden="true">' + s + '</svg>'; };
    $('balanca').innerHTML = '<div><span>' + Z + (Z === 1 ? ' próton' : ' prótons') + '</span>' + linha(Z, 'p') + '</div><div><span>' + n + (n === 1 ? ' elétron' : ' elétrons') + '</span>' + linha(n, 'e') + '</div>';
    $('balanca').setAttribute('aria-label', Z + ' prótons e ' + n + ' elétrons. Carga ' + (q || 'zero') + '.');
    const d = [['Raio', medida(r) + (q && r.pm ? ' <i>antes ' + Q.pm(E.raio) + '</i>' : '')]];
    if (n > 0) { d.push(['Camadas', c.map((x, k) => '<span class="cam"><b>' + Q.LETRAS[k] + '</b>' + x + '</span>').join('')]); d.push(['Subníveis', Q.configuracao(Z, q).map(o => '<span class="sub">' + o.n + o.l + '<sup>' + o.e + '</sup></span>').join('') + (igual ? '<br><i>igual ao ' + igual + '</i>' : '')]); }
    $('dados').innerHTML = d.map(x => '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>').join('');
    const t = Q.podeTirar(Z, q), g = Q.podeDar(Z, q);
    $('b-tirar').disabled = !t.ok; $('b-tirar').querySelector('small').textContent = t.nota;
    $('b-dar').querySelector('small').textContent = g.nota; $('b-neutro').classList.toggle('sim', q !== 0);
    $('b-antes').disabled = Z === 1; $('b-depois').disabled = Z === 36;
    tela.setAttribute('aria-label', 'Modelo 3D: ' + falada(Z, q) + ', raio ' + medida(r));
    try { history.replaceState(null, '', '#' + E.s + (q ? (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-') : '')); } catch (_) { /* arquivo local */ }
    margens(); if (cena) cena.explorar(Z, q, como, eletron); desenho2d();
  }
  function tirar(eletron) {
    if (estado.modo !== 'explorar' || !Q.podeTirar(estado.Z, estado.q).ok) return;
    dica = false; avisar(''); estado.q++; mostrar('voa', eletron);
  }
  function dar() {
    if (estado.modo !== 'explorar') return; dica = false;
    const g = Q.podeDar(estado.Z, estado.q);
    if (!g.ok) { avisar(Q.recusa(estado.Z, estado.q), 6); if (cena) cena.recusar(); return; }
    avisar(''); estado.q--; mostrar('voa');
  }
  function escolher(Z) { if (Z < 1 || Z > 36) return; estado.Z = Z; estado.q = 0; if (!dica) avisar(''); mostrar('troca'); }

  $('b-tirar').onclick = () => tirar(); $('b-dar').onclick = dar;
  $('b-neutro').onclick = () => { estado.q = 0; avisar(''); mostrar('voa'); };
  $('b-antes').onclick = () => escolher(estado.Z - 1); $('b-depois').onclick = () => escolher(estado.Z + 1);
  $('b-mais').onclick = () => { const a = $('ficha').classList.toggle('aberta'); $('b-mais').setAttribute('aria-expanded', a); $('b-mais').textContent = a ? 'Menos' : 'Detalhes'; margens(); };

  /* ---------- tabela ---------- */
  $('t-grade').innerHTML = Q.ELEMENTOS.map(E => {
    const c = E.coluna, d = c >= 3 && c <= 12, tipo = !E.comuns.length ? 'nada' : E.comuns[0] > 0 ? 'mais' : 'menos';
    const cm = d ? (c - 3) % 5 + 2 : c > 12 ? c - 10 : c, lm = d ? 6 + (c > 7 ? 1 : 0) : E.periodo;
    return '<button type="button" class="' + tipo + '" data-z="' + E.Z + '" style="--c:' + c + ';--l:' + E.periodo + ';--cm:' + cm + ';--lm:' + lm + ';--r:' + (E.raio / 203 * 100).toFixed(1) + '" aria-label="' + E.nome + ', ' + E.Z + '" title="' + Q.maiuscula(E.nome) + ', ' + E.raio + ' pm"><i></i><span>' + E.s + '</span></button>';
  }).join('');
  $('b-tabela').onclick = () => {
    for (const b of $('t-grade').children) b.setAttribute('aria-current', +b.dataset.z === estado.Z);
    $('tabela').showModal(); $('t-grade').querySelector('[aria-current=true]').focus();
  };
  $('t-grade').onclick = e => { const b = e.target.closest('button'); if (b) { $('tabela').close(); escolher(+b.dataset.z); } };
  $('t-grade').onkeydown = e => {
    const p = { ArrowLeft: -1, ArrowRight: 1 }[e.key], v = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!p && !v) return; e.preventDefault();
    const Z = +document.activeElement.dataset.z, E = Q.el(Z); if (!E) return;
    const alvo = p ? Q.el(Z + p) : Q.ELEMENTOS.find(o => o.coluna === E.coluna && o.periodo === E.periodo + v);
    if (alvo) $('t-grade').querySelector('[data-z="' + alvo.Z + '"]').focus();
  };
  for (const d of document.querySelectorAll('dialog')) { d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }); d.querySelector('.fechar').onclick = () => d.close(); }
  $('b-sobre').onclick = () => $('sobre').showModal();

  /* ---------- legendas embaixo dos átomos ---------- */
  function legendar(itens, clique, linhas) {
    $('legendas').innerHTML = itens.map(i => '<button type="button" aria-label="' + falada(i.Z, i.q) + '"><b>' + formula(i.Z, i.q) + '</b>' + linhas(i) + '</button>').join('');
    [...$('legendas').children].forEach((b, i) => { b.onclick = () => clique(i); });
  }
  if (cena) cena.aoQuadro(() => {
    const p = cena.legendas(), b = $('legendas').children;
    for (let i = 0; i < b.length; i++) if (p[i]) b[i].style.transform = 'translate(' + p[i][0].toFixed(1) + 'px,' + (p[i][1] + 8).toFixed(1) + 'px)';
    const l = estado.modo === 'explorar' ? cena.letras() : null, cx = $('letras');
    if (!l) { if (cx.childElementCount) cx.textContent = ''; return; }
    while (cx.childElementCount < l.itens.length) cx.append(document.createElement('span')); while (cx.childElementCount > l.itens.length) cx.lastChild.remove();
    l.itens.forEach((x, i) => { const s = cx.children[i], t = Q.LETRAS[x.k] + ' ' + x.n; if (s.textContent !== t) s.textContent = t; s.style.opacity = l.f; s.style.transform = 'translate(' + x.p[0].toFixed(1) + 'px,' + x.p[1].toFixed(1) + 'px)'; });
  });

  /* ---------- comparar ---------- */
  $('c-series').innerHTML = Q.SERIES.map((s, i) => '<button type="button" role="tab" data-i="' + i + '">' + s.nome + '</button>').join('');
  function comparar(i) {
    estado.serie = i; const s = Q.SERIES[i];
    [...$('c-series').children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    $('c-texto').textContent = s.texto;
    legendar(s.itens, abrirDaSerie, x => '<small>' + x.Z + ' prótons</small><small>' + Q.pm(Q.raio(x.Z, x.q).pm) + ' pm</small>');
    margens(); if (cena) cena.fileira(s.itens, { pares: s.itens.some(x => x.q === 0) && s.itens.some(x => x.q !== 0) });
  }
  function abrirDaSerie(i) { const x = Q.SERIES[estado.serie].itens[i]; estado.Z = x.Z; estado.q = x.q; irPara('explorar'); }
  $('c-series').onclick = e => { const b = e.target.closest('button'); if (b) comparar(+b.dataset.i); };
  $('c-series').onkeydown = e => { const p = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!p) return; e.preventDefault(); const n = Q.SERIES.length, i = (estado.serie + p + n) % n; comparar(i); $('c-series').children[i].focus(); };

  /* ---------- desafio ---------- */
  function comecar() { estado.rodada = { lista: Q.rodada(), i: 0, acertos: 0, erros: [], respondida: false }; perguntar(); }
  function perguntar() {
    const R = estado.rodada, p = R.lista[R.i]; R.respondida = false;
    $('d-conta').textContent = (R.i + 1) + ' de ' + R.lista.length; $('d-pergunta').textContent = 'Qual é o maior?'; $('d-porque').textContent = 'Eles só mostram o tamanho de verdade depois da resposta.'; $('d-segue').classList.remove('sim');
    legendar(p.par, responder, x => '<small>' + x.Z + ' prótons<br>' + (x.Z - x.q) + ' elétrons</small>'); margens(); if (cena) cena.fileira(p.par, { iguais: true, vao: 0.8, legenda: innerHeight < 480 ? 150 : innerWidth < 821 ? 156 : 206 });
  }
  function responder(i) {
    const R = estado.rodada; if (!R || R.respondida || R.i >= R.lista.length) return; R.respondida = true;
    const p = R.lista[R.i], ok = i === p.certo; if (ok) R.acertos++; else R.erros.push(p);
    $('d-pergunta').textContent = ok ? 'Certo' : 'Não é esse'; $('d-porque').innerHTML = comSup(Q.porque(p));
    [...$('legendas').children].forEach((b, k) => { const x = p.par[k]; b.disabled = true; b.classList.add(k === p.certo ? 'certa' : 'errada'); b.querySelector('small').textContent = Q.pm(Q.raio(x.Z, x.q).pm) + ' pm' + (k === p.certo ? ', o maior' : ', o menor'); });
    $('d-segue').textContent = R.i + 1 < R.lista.length ? 'Próxima' : 'Ver resultado'; $('d-segue').classList.add('sim'); $('d-segue').focus({ preventScroll: true });
    margens(); if (cena) cena.revelar();
  }
  function resultado() {
    const R = estado.rodada, n = R.lista.length; R.i = n;
    $('d-conta').textContent = 'Resultado'; $('d-pergunta').textContent = R.acertos + ' de ' + n;
    $('d-porque').innerHTML = R.acertos === n ? 'Você acertou todas.' : 'Para rever: ' + R.erros.map(p => p.par.map(x => formula(x.Z, x.q)).join(' e ')).join('; ') + '.';
    $('d-segue').textContent = 'Jogar de novo'; $('d-segue').classList.add('sim'); $('legendas').textContent = ''; margens(); if (cena) cena.fileira([]);
  }
  $('d-segue').onclick = () => { const R = estado.rodada; if (R.i >= R.lista.length) return comecar(); if (R.i + 1 >= R.lista.length) return resultado(); R.i++; perguntar(); };

  /* ---------- modos ---------- */
  function vista(v) { estado.plano = v; $('b-plano').setAttribute('aria-pressed', v); if (cena) cena.plano(v); }
  function irPara(m) {
    estado.modo = m; corpo.dataset.modo = m; $('legendas').textContent = ''; vista(false);
    for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed', b.dataset.modo === m);
    if (m === 'explorar') { mostrar('troca'); if (dica) avisar((toque ? 'Toque' : 'Clique') + ' num elétron para arrancá-lo.'); } else if (m === 'comparar') comparar(estado.serie); else comecar();
    desenho2d();
  }
  document.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.modo !== estado.modo) irPara(b.dataset.modo); };
  $('b-plano').onclick = () => vista(!estado.plano);
  $('b-pausa').onclick = () => { estado.pausado = !estado.pausado; const b = $('b-pausa'), t = estado.pausado ? 'Soltar os elétrons' : 'Pausar os elétrons'; b.setAttribute('aria-pressed', estado.pausado); b.title = t; b.setAttribute('aria-label', t); if (cena) cena.pausar(estado.pausado); };

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || e.target.closest('[role=tablist]')) return;
    const k = e.key, seta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[k];
    if (seta && e.shiftKey && cena) { e.preventDefault(); cena.girar(seta[0] * 0.16, seta[1] * 0.10); return; }
    if (cena && (k === '+' || k === '=')) return cena.zoom(1.15); if (cena && k === '-') return cena.zoom(1 / 1.15);
    if (!seta) return;
    if (estado.modo === 'explorar') { e.preventDefault(); if (seta[0]) escolher(estado.Z + seta[0]); else if (e.repeat) return; else if (seta[1] > 0) dar(); else tirar(); }
    else if (estado.modo === 'desafio' && seta[0]) { const b = $('legendas').children[seta[0] < 0 ? 0 : 1]; if (b && !b.disabled) { e.preventDefault(); b.focus(); } }
  });
  let espera = 0; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(() => { margens(); if (cena && estado.modo === 'comparar') comparar(estado.serie); }, 120); });
  if (document.fonts) document.fonts.ready.then(margens);

  /* ---------- início: o endereço pode trazer o íon, como #Fe3+ ---------- */
  function doEndereco() {
    let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (_) { return false; }
    const m = h.match(/^([A-Z][a-z]?)(\d?)([+-]?)$/), E = m && Q.ELEMENTOS.find(x => x.s === m[1]); if (!E) return false;
    const q = m[3] ? (m[3] === '+' ? 1 : -1) * (+m[2] || 1) : 0; estado.Z = E.Z; estado.q = Math.max(-E.maxAnion, Math.min(E.maxCation, q)); return true;
  }
  addEventListener('hashchange', () => { if (doEndereco()) irPara('explorar'); });
  doEndereco(); irPara('explorar');
  window.__ions = { estado, cena, irPara, escolher, tirar, dar, vista };
})();
