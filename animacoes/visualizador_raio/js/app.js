/* Liga a química, a cena e os botões. */
(function () {
  'use strict';
  const Q = window.Quimica, Som = window.Som, id = x => document.getElementById(x), corpo = document.body, H = Q.html;
  const troca = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h13l-3.5-3.5M19 15H6l3.5 3.5"/></svg>';
  const guarda = { ler(k) { try { return localStorage.getItem('raio.' + k); } catch (e) { return null; } }, pôr(k, v) { try { localStorage.setItem('raio.' + k, v); } catch (e) { /* segue sem guardar */ } } };
  const E = { modo: 'comparar', par: [Q.ler('Na'), Q.ler('Na+')], vista: 'dentro', ions: false, pegar: null, licao: 0, respostas: [], respondida: false };
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  let mover = guarda.ler('mover') === null ? !calmo.matches : guarda.ler('mover') === '1', som = false;

  const cena = window.criarCena(id('cena'), { aoSom: Som.tocar, aoTocar: tocarNaCena, aoPassar(x, y) { id('cena').style.cursor = E.modo === 'aprender' && !E.respondida && E.licao < Q.LICOES.length && cena.joiaEm(x, y) >= 0 ? 'pointer' : ''; } });
  if (!cena) { corpo.insertAdjacentHTML('beforeend', '<p class="aviso">Este navegador não consegue desenhar em 3D. Atualize o navegador ou ative a aceleração de vídeo.</p>'); return; }

  /* ---------- textos de cada lado ---------- */
  const numero = e => e.proton ? '≈ 0,001 pm' : Q.pm(e.pm) + ' pm';
  /* a situação do cristal só aparece quando foge do padrão ou quando é ela que está sendo comparada */
  const detalhe = e => { const o = E.par[E.par[0] === e ? 1 : 0]; return e.reg !== Q.padrao(e.Z, e.q) || (o.Z === e.Z && o.q === e.q && o.reg !== e.reg) ? Q.situacao(e.reg) : ''; };
  const tipoRaio = e => e.proton ? 'só o núcleo' : !e.q ? 'raio covalente' : e.classe === 'isolado' ? 'íon sozinho' : e.classe === 'orbital' ? 'um orbital só' : 'raio iônico' + (detalhe(e) ? ', ' + detalhe(e) : '');
  const conta = e => Q.plural(e.Z, 'próton', 'prótons') + ', ' + Q.plural(e.eletrons, 'elétron', 'elétrons');
  function pintarLado(i, segredo) {
    const e = E.par[i], alvo = id(i ? 'lado-b' : 'lado-a'), livre = E.modo === 'comparar', apelido = E.modo === 'aprender' && Q.LICOES[E.licao] && Q.LICOES[E.licao].nomes ? Q.LICOES[E.licao].nomes[i] : Q.maiuscula(Q.nome(e));
    const nomeBotao = Q.maiuscula(livre ? e.E.nome : apelido), cargas = [0, ...e.E.cargas].sort((a, b) => a - b), foco = document.activeElement && alvo.contains(document.activeElement) ? document.activeElement.dataset.f : null;
    alvo.classList.toggle('revelado', !segredo);
    alvo.innerHTML = (livre ? '<button type="button" class="nome" data-f="nome" title="Trocar o elemento"><span>' + nomeBotao + '</span>' + troca + '</button>' : '<p class="nome"><span>' + nomeBotao + '</span></p>') +
      '<p class="simbolo"><span class="oculto">' + Q.nome(e) + '</span><span aria-hidden="true">' + H(Q.simbolo(e)) + '</span></p>' +
      (segredo ? '<div class="raio"><b>?</b><small>raio</small></div>' : '<button type="button" class="raio" data-f="raio" title="Ver todas as medidas"><b>' + numero(e) + '</b><small>' + tipoRaio(e) + '</small></button>') +
      '<p class="conta">' + conta(e) + (e.camadas && e.camadas.length ? '<br>camadas: ' + e.camadas.join(' · ') : '') + '</p>' +
      (livre && cargas.length > 1 ? '<div class="cargas" role="group" aria-label="Carga">' + cargas.map(q => '<button type="button" data-q="' + q + '" data-f="q' + q + '" aria-pressed="' + (q === e.q) + '" aria-label="' + Q.nome(Q.especie(e.Z, q)) + (q ? ', carga ' + (q > 0 ? '+' : '−') + Math.abs(q) : ', neutro') + '">' + H(e.E.s + Q.carga(q)) + '</button>').join('') + '</div>' : '') +
      '<p class="como">' + H(Q.medida(e).texto) + '</p>';
    if (foco) { const b = alvo.querySelector('[data-f="' + foco + '"]'); if (b) b.focus({ preventScroll: true }); }
  }
  function pintarFala() {
    const c = Q.comparar(...E.par); id('f-titulo').innerHTML = H(c.titulo); id('f-texto').innerHTML = H(c.texto); corpo.dataset.vista = E.modo === 'comparar' ? E.vista : corpo.dataset.vista;
    for (const b of id('vistas').children) b.setAttribute('aria-pressed', b.dataset.vista === E.vista);
    id('cena').setAttribute('aria-label', 'Em 3D, na mesma escala: ' + E.par.map(e => Q.nome(e) + ' com ' + numero(e)).join(' e '));
  }
  function pintarPar() { pintarLado(0); pintarLado(1); pintarFala(); medirMargens(); const h = '#' + E.par.map(Q.escrever).join(',') + (E.vista === 'dentro' ? '' : ',' + E.vista); if (location.hash !== h) history.replaceState(null, '', h); }

  function comparar(a, b, o) { E.par = [a, b]; irPara('comparar', Object.assign({ fica: true }, o)); }
  function mudar(i, e) { if (!e) return; E.par[i] = e; pintarPar(); cena.par(E.par[0], E.par[1], E.vista); }

  /* ---------- modos ---------- */
  function irPara(modo, o) {
    o = o || {}; const vinha = E.modo; E.modo = modo; corpo.dataset.modo = modo; if (modo !== 'tabela') E.pegar = null;
    if (modo === 'aprender' && vinha !== 'aprender') { antes = E.par.slice(); if (E.licao >= Q.LICOES.length) { E.licao = 0; E.respostas = []; } }
    if (modo !== 'aprender' && vinha === 'aprender') { if (antes && !o.fica) E.par = antes; antes = null; }        // devolve o par que estava na bancada
    for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed', b.dataset.modo === modo);
    if (modo === 'comparar') { pintarPar(); cena.par(E.par[0], E.par[1], E.vista, { novo: vinha !== 'comparar', de: o.de }); }
    if (modo === 'tabela') { corpo.dataset.vista = ''; pintarPainel(); cena.tabela(E.ions); arrumarMesa(true); }
    if (modo === 'aprender') abrirLicao();
    medirMargens();
  }
  let antes = null;

  /* ---------- tabela ---------- */
  const grade = id('mesa-grade'), botoes = Q.ELEMENTOS.map(e => { const b = document.createElement('button'); b.type = 'button'; b.dataset.z = e.Z; b.tabIndex = e.Z === 1 ? 0 : -1; b.innerHTML = '<span>' + e.s + '</span>'; grade.append(b); return b; });
  let olhando = 0;
  const estreita = () => matchMedia('(max-width: 860px) and (min-height: 480px)').matches;      // mesma regra do estilo.css
  function arrumarMesa(pisca) {
    if (E.modo !== 'tabela') return; medirMargens(); const mesa = id('mesa'), rolavel = estreita(); let desvio = 0;
    if (rolavel) { const col = 52, larg = col * 18.3; grade.style.width = larg + 'px'; cena.rolar(col, 0); desvio = (larg - innerWidth) / 2; if (pisca && !arrumarMesa.feito) { mesa.scrollLeft = 0; arrumarMesa.feito = true; } rolou(); } else { grade.style.width = ''; mesa.scrollLeft = 0; cena.rolar(0, 0); }
    const topo = mesa.getBoundingClientRect().top; if (rolavel) cena.rolar(52, 0); const casas = cena.casas(); casas.forEach(([x, y, w, h], i) => { const s = botoes[i].style; s.transform = 'translate(' + (x + desvio).toFixed(1) + 'px,' + (y - topo).toFixed(1) + 'px)'; s.width = w.toFixed(1) + 'px'; s.height = h.toFixed(1) + 'px'; });
    if (rolavel) rolou(); else { const [x, y, w, h] = casas.vao, p = id('painel').style; p.left = x + 'px'; p.top = Math.max(60, y) + 'px'; p.width = w + 'px'; p.height = h + 'px'; }
    if (pisca) { grade.classList.remove('pronta'); setTimeout(() => grade.classList.add('pronta'), 520); }
  }
  function rolou() { if (E.modo === 'tabela' && estreita()) { const m = id('mesa'); cena.rolar(52, m.scrollLeft + innerWidth / 2 - 52 * 18.3 / 2); } }
  id('mesa').addEventListener('scroll', rolou, { passive: true });
  const daTabela = e => E.ions && e.comum !== null ? Q.especie(e.Z, e.comum) : Q.especie(e.Z, 0);
  function pintarPainel() {
    const e = olhando ? Q.el(olhando) : null; let t, x;
    if (e) {
      const n = Q.especie(e.Z, 0), i = e.comum !== null ? Q.especie(e.Z, e.comum) : null; t = Q.maiuscula(e.nome);
      x = Q.simbolo(n) + ' ' + numero(n) + (i ? ' → ' + Q.simbolo(i) + ' ' + numero(i) : e.nobre ? '. Quase não forma íons' : e.previsto ? '. Raio previsto por cálculo' : '. Prefere compartilhar elétrons');
      if (!i && !e.nobre && !e.previsto && !['B', 'C', 'Si', 'Ge'].includes(e.s)) x = Q.simbolo(n) + ' ' + numero(n) + '. Sem raio iônico medido';
    } else if (E.pegar !== null) { t = E.pegar ? 'Escolha a segunda espécie' : 'Escolha a primeira espécie'; x = E.ions ? 'Entra o íon mais comum do elemento.' : 'Entra o átomo neutro. A carga dá para mudar depois.'; }
    else if (E.ions) { t = 'Os mesmos elementos, como íons'; x = 'Quem perde elétrons encolhe (vermelho). Quem ganha cresce (azul).'; }
    else { t = 'Os 118 elementos, na mesma escala'; x = 'O raio cresce para baixo e para a esquerda.'; }
    id('p-titulo').innerHTML = H(t); id('p-texto').innerHTML = H(x); id('p-cancela').hidden = E.pegar === null;
    for (const b of id('p-estado').children) b.setAttribute('aria-pressed', (b.dataset.ions === '1') === E.ions);
    if (!e) botoes.forEach((b, i) => { const s = daTabela(Q.ELEMENTOS[i]); b.setAttribute('aria-label', Q.maiuscula(s.E.nome) + ', ' + Q.simbolo(s) + ', ' + numero(s)); });
  }
  function olhar(Z) { if (olhando === Z) return; olhando = Z; cena.destacar(Z); pintarPainel(); }
  function escolher(Z) {
    const e = Q.el(Z), de = cena.lugarDe(Z); olhando = 0; cena.destacar(0); id('p-busca').value = ''; achar('');
    if (E.pegar !== null) { const i = E.pegar, d = [null, null]; d[i] = de; E.par[i] = daTabela(e); E.pegar = null; irPara('comparar', { de: d }); return; }
    E.par = [Q.especie(Z, 0), Q.companheiro(e)]; irPara('comparar', { de: [de, E.par[1].Z === Z ? de : cena.lugarDe(E.par[1].Z)] });
  }
  grade.addEventListener('pointerover', ev => { const b = ev.target.closest('button'); if (b && ev.pointerType === 'mouse') olhar(+b.dataset.z); });
  grade.addEventListener('pointerleave', () => { if (!id('p-busca').value) olhar(0); });
  grade.addEventListener('focusin', ev => { const b = ev.target.closest('button'); if (b && b.matches(':focus-visible')) olhar(+b.dataset.z); });
  grade.addEventListener('focusout', () => olhar(0));
  grade.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) escolher(+b.dataset.z); });
  grade.addEventListener('keydown', ev => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key], b = ev.target.closest('button'); if (!d || !b) return; ev.preventDefault();
    const a = Q.el(+b.dataset.z); let c = a.coluna, l = a.linha, n = null; for (let i = 0; i < 18 && !n; i++) { c += d[0]; l += d[1]; if (c < 1 || c > 18 || l < 1 || l > 9) break; n = Q.ELEMENTOS.find(e => e.coluna === c && e.linha === l); } if (!n) return;
    b.tabIndex = -1; const x = botoes[n.Z - 1]; x.tabIndex = 0; x.focus();
  });
  let achados = [];
  function achar(t) { achados = Q.buscar(t); botoes.forEach(b => b.classList.remove('achado')); if (achados[0]) { const b = botoes[achados[0].Z - 1]; b.classList.add('achado'); if (estreita()) { const c = (achados[0].coluna - 0.5) * 52; id('mesa').scrollLeft = c - innerWidth / 2; } olhar(achados[0].Z); } else { olhar(0); if (t.trim()) id('p-texto').textContent = 'Nenhum elemento com esse nome, símbolo ou número.'; } }
  id('p-busca').addEventListener('input', ev => achar(ev.target.value));
  id('p-busca').addEventListener('keydown', ev => { if (ev.key === 'Enter' && achados[0]) escolher(achados[0].Z); });
  id('p-estado').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; E.ions = b.dataset.ions === '1'; olhando = 0; pintarPainel(); cena.tabela(E.ions); });
  id('p-cancela').addEventListener('click', () => irPara('comparar'));

  /* ---------- aprender ---------- */
  function abrirLicao() {
    const l = Q.LICOES[E.licao]; if (!l) return fecharLicoes(); E.respondida = false; E.par = l.par.slice(); corpo.dataset.vista = ''; pintarLado(0, true); pintarLado(1, true);
    id('l-conta').textContent = (E.licao + 1) + ' de ' + Q.LICOES.length + ' · ' + l.tema; id('l-titulo').innerHTML = H(l.pergunta); id('l-texto').textContent = '';
    const n = i => l.nomes ? l.nomes[i] : H(Q.simbolo(l.par[i])); id('l-botoes').innerHTML = '<button type="button" data-r="0">' + n(0) + '</button><button type="button" data-r="1">' + n(1) + '</button><button type="button" data-r="2">São iguais</button>';
    cena.par(l.par[0], l.par[1], 'fora', { igual: true, novo: true }); medirMargens();
  }
  function responder(r) {
    const l = Q.LICOES[E.licao]; if (!l || E.respondida || E.modo !== 'aprender') return; E.respondida = true; const certo = r === l.certo; E.respostas[E.licao] = certo; const maior = l.nomes ? l.nomes[l.certo] : Q.simbolo(l.par[l.certo]);
    corpo.dataset.vista = l.vista || 'dentro'; pintarLado(0); pintarLado(1); id('l-titulo').innerHTML = H((certo ? 'Isso! ' : 'Desta vez, não. ') + (l.nomes ? 'Com ' + maior + ', o raio é maior' : 'O maior é ' + maior)); id('l-texto').innerHTML = H(l.porque);
    id('l-botoes').innerHTML = '<button type="button" class="forte" data-segue>' + (E.licao + 1 < Q.LICOES.length ? 'Próxima' : 'Ver o resultado') + '</button>'; id('l-botoes').firstChild.focus({ preventScroll: true }); cena.revelar(l.vista || 'dentro'); Som.tocar(certo ? 'certo' : 'errado'); medirMargens();
  }
  function fecharLicoes() {
    const n = E.respostas.filter(Boolean).length; id('l-conta').textContent = 'Fim'; id('l-titulo').textContent = 'Você acertou ' + n + ' de ' + Q.LICOES.length;
    id('l-texto').textContent = 'Mais camadas, raio maior. Mais prótons para os mesmos elétrons, raio menor. Perder elétrons encolhe, ganhar elétrons faz crescer.';
    id('l-botoes').innerHTML = '<button type="button" class="forte" data-tabela>Ver isso na tabela inteira</button><button type="button" data-refaz>Refazer</button>'; id('l-botoes').firstChild.focus({ preventScroll: true });
    E.par = [Q.ler('Na'), Q.ler('Cl')]; corpo.dataset.vista = ''; pintarLado(0); pintarLado(1); cena.par(E.par[0], E.par[1], 'fora', { novo: true }); medirMargens();
  }
  function tocarNaCena(x, y) { if (E.modo === 'aprender' && !E.respondida && Q.LICOES[E.licao]) { const i = cena.joiaEm(x, y); if (i >= 0) responder(i); } }
  id('l-botoes').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; if (b.dataset.r !== undefined) responder(+b.dataset.r);
    else if (b.dataset.tabela !== undefined) { E.ions = false; irPara('tabela'); } else if (b.dataset.refaz !== undefined) { E.licao = 0; E.respostas = []; abrirLicao(); } else { E.licao++; abrirLicao(); }
  });

  /* ---------- botões da comparação ---------- */
  for (const i of [0, 1]) id(i ? 'lado-b' : 'lado-a').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.q !== undefined) mudar(i, Q.especie(E.par[i].Z, +b.dataset.q)); else if (b.classList.contains('nome')) { E.pegar = i; E.ions = false; irPara('tabela'); } else if (b.classList.contains('raio')) abrirMedidas(i);
  });
  id('vistas').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; E.vista = b.dataset.vista; pintarPar(); cena.vista(E.vista); });
  document.querySelector('nav').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b && b.dataset.modo !== E.modo) { if (b.dataset.modo === 'tabela') E.pegar = null; irPara(b.dataset.modo); } });

  /* ---------- janelas ---------- */
  const abrir = d => { d.showModal(); d.scrollTop = 0; };
  for (const d of document.querySelectorAll('dialog')) { d.addEventListener('click', ev => { if (ev.target === d || ev.target.closest('.fechar')) d.close(); }); }
  const bola = e => '<i class="bola' + (e.q > 0 ? ' mais' : e.q < 0 ? ' menos' : '') + '" style="--r:' + (e.pm * 0.115).toFixed(1) + '"></i>';
  const rotuloPar = (p, i) => { const a = p[0], b = p[1], igual = a.Z === b.Z && a.q === b.q; return H(Q.simbolo(p[i])) + (igual ? '<br><small>' + (a.reg.nc !== b.reg.nc ? p[i].reg.nc + ' vizinhos' : 'spin ' + p[i].reg.spin) + '</small>' : ''); };
  id('b-pares').addEventListener('click', () => {
    id('dp-lista').innerHTML = Q.SUGESTOES.map((g, k) => '<h3>' + g.titulo + '</h3><div>' + g.pares.map((p, n) => '<button type="button" class="par" data-k="' + k + '" data-n="' + n + '" aria-pressed="' + (Q.igual(p[0], E.par[0]) && Q.igual(p[1], E.par[1])) + '" aria-label="' + p.map(Q.nome).join(' e ') + '"><span>' + bola(p[0]) + '<em style="font-style:normal">' + rotuloPar(p, 0) + '</em></span><span>' + bola(p[1]) + '<em style="font-style:normal">' + rotuloPar(p, 1) + '</em></span></button>').join('') + '</div>').join(''); abrir(id('d-pares'));
  });
  id('dp-lista').addEventListener('click', ev => { const b = ev.target.closest('.par'); if (!b) return; const p = Q.SUGESTOES[b.dataset.k].pares[b.dataset.n]; id('d-pares').close(); if (p[0].Z === p[1].Z && p[0].q === p[1].q && p[0].reg.nc !== p[1].reg.nc) E.vista = 'medida'; E.par = p.slice(); pintarPar(); cena.par(p[0], p[1], E.vista); });

  let medindo = 0;
  const linhaReg = (e, atual) => { const f = e.fonte, r = e.reg, t = e.q ? [Q.situacao(r), r.f === 's' ? '' : f.metodo, r.extra, f.nota].filter(Boolean).join(', ') : f.metodo + (f.nota ? ', ' + f.nota : ''); return '<li><button type="button" data-r="' + (r ? r.i : '') + '" aria-pressed="' + Q.igual(e, atual) + '"><b>' + Q.pm(e.pm) + ' pm</b><span>' + H(t) + '</span></button><a href="' + f.url + '" target="_blank" rel="noopener noreferrer">' + f.nome + '</a></li>'; };
  function abrirMedidas(i) {
    medindo = i; const atual = E.par[i], el = atual.E, todas = el.registros.map(r => Q.especie(el.Z, r.q, r)).sort((a, b) => a.q - b.q || (a.reg.nc || 99) - (b.reg.nc || 99) || a.pm - b.pm);
    const grupos = l => [...new Set(l.map(e => e.q))].map(q => '<h3 class="' + (q > 0 ? 'mais' : 'menos') + '">' + H(el.s + Q.carga(q)) + '</h3><ul class="regs">' + l.filter(e => e.q === q).map(e => linhaReg(e, atual)).join('') + '</ul>').join('');
    const boas = todas.filter(e => !Q.outraRegua(e)), outras = todas.filter(Q.outraRegua);
    id('dm-titulo').textContent = 'Medidas: ' + el.nome; id('dm-lista').innerHTML = '<h3>' + el.s + ' neutro</h3><ul class="regs">' + linhaReg(Q.especie(el.Z, 0), atual) + '</ul>' + grupos(boas) + (outras.length ? '<details' + (Q.outraRegua(atual) ? ' open' : '') + '><summary>Íons sozinhos e orbitais (' + outras.length + ')</summary><p class="nota">Estes valores não vêm de distâncias entre vizinhos. Não servem para dizer se o átomo cresceu ou encolheu.</p>' + grupos(outras) + '</details>' : ''); abrir(id('d-medidas'));
  }
  id('dm-lista').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; const el = E.par[medindo].E, r = b.dataset.r === '' ? null : el.registros[+b.dataset.r]; id('d-medidas').close(); if (E.modo !== 'comparar') irPara('comparar', { fica: true }); mudar(medindo, Q.especie(el.Z, r ? r.q : 0, r)); });
  id('ds-fontes').innerHTML = Object.values(Q.FONTES).map(f => '<li><a href="' + f.url + '" target="_blank" rel="noopener noreferrer">' + f.nome + '</a>: ' + f.metodo + '</li>').join('');
  id('b-sobre').addEventListener('click', () => abrir(id('d-sobre')));

  /* ---------- som, movimento, teclado ---------- */
  id('b-som').addEventListener('click', () => { som = !som; Som.ligar(som); id('b-som').setAttribute('aria-pressed', som); id('b-som').title = som ? 'Desligar o som' : 'Ligar o som'; });
  function pintarMover() { cena.mover(mover); const b = id('b-mover'); b.setAttribute('aria-pressed', mover); b.title = mover ? 'Parar o movimento' : 'Ligar o movimento'; }
  id('b-mover').addEventListener('click', () => { mover = !mover; guarda.pôr('mover', mover ? '1' : '0'); pintarMover(); });
  calmo.addEventListener('change', () => { if (guarda.ler('mover') === null) { mover = !calmo.matches; pintarMover(); } });
  id('cena').addEventListener('keydown', ev => { const d = { ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[ev.key]; if (d) cena.girar(...d); else if (ev.key === '+' || ev.key === '=') cena.aproximar(1.15); else if (ev.key === '-') cena.aproximar(1 / 1.15); else return; ev.preventDefault(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && E.modo === 'tabela' && E.pegar !== null && !document.querySelector('dialog[open]')) irPara('comparar'); });

  /* ---------- medidas da tela ---------- */
  function medirMargens() {
    const topo = document.querySelector('header').getBoundingClientRect().bottom, alt = innerHeight, larg = innerWidth;
    if (E.modo === 'tabela') { cena.margens(estreita() ? { esq: 0, dir: 0, topo: id('mesa').getBoundingClientRect().top + 6, base: 10 } : { esq: 14, dir: 14, topo: topo + 2, base: 12 }); return; }
    const baixo = id(E.modo === 'aprender' ? 'licao' : 'fala').getBoundingClientRect(), a = id('lado-a').getBoundingClientRect(), b = id('lado-b').getBoundingClientRect();
    if (estreita()) cena.margens({ esq: 14, dir: 14, topo: topo + 4, base: alt - Math.min(a.top, b.top) + 8 }); else cena.margens({ esq: a.right + 14, dir: larg - b.left + 14, topo: topo + 4, base: alt - baixo.top + 18 });
  }
  addEventListener('resize', () => { medirMargens(); arrumarMesa(false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { medirMargens(); arrumarMesa(false); });
  const cotas = [...id('cotas').children];
  cena.aoQuadro(() => { const m = cena.medidas(); cotas.forEach((p, i) => { const q = m[i]; p.classList.toggle('visivel', !!q); if (!q) return; const e = E.par[i], d = Q.medida(e); const t = d.tipo === 'par' ? 'metade de ' + Q.pm(d.d) + ' pm = ' + Q.pm(e.pm) + ' pm' : Q.pm(d.d) + ' pm = ' + Q.pm(e.pm) + ' + ' + Q.pm(d.parceiro.pm); if (p.textContent !== t) p.textContent = t; const w = p.offsetWidth / 2; p.style.transform = 'translate(' + Math.max(6, Math.min(innerWidth - 2 * w - 6, q[0] - w)).toFixed(1) + 'px,' + (q[1] - 14).toFixed(1) + 'px)'; }); });

  /* ---------- começo ---------- */
  function doEndereco() { const p = decodeURIComponent(location.hash.slice(1)).split(','), a = Q.ler(p[0]), b = Q.ler(p[1] || ''); if (!a || !b) return false; E.par = [a, b]; E.vista = ['fora', 'encaixe', 'medida'].includes(p[2]) ? p[2] : 'dentro'; return true; }
  doEndereco(); pintarMover(); irPara('comparar'); addEventListener('hashchange', () => { if (doEndereco()) irPara('comparar', { fica: true }); });
  window.__raio = { cena, E, Q, irPara, comparar, responder };
})();
