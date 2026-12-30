/* Interface: mapa das formas, exemplos, passo a passo e desafio. */
(function () {
  'use strict';
  const Q = window.Quimica, Som = window.Som, id = x => document.getElementById(x), corpo = document.body;
  const guarda = { ler(k) { try { return localStorage.getItem('geometria.' + k); } catch (e) { return null; } }, pôr(k, v) { try { localStorage.setItem('geometria.' + k, v); } catch (e) { /* segue sem guardar */ } } };
  const cria = (tag, classe, html) => { const e = document.createElement(tag); if (classe) e.className = classe; if (html !== undefined) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; };
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  let mover = guarda.ler('mover') === null ? !calmo.matches : guarda.ler('mover') === '1', som = false, puxou = guarda.ler('puxou') === '1';

  let cena = null;
  try { cena = window.criarCena(id('cena'), { aoSom: (t, x) => Som.tocar(t, x), aoPuxar() { if (!puxou) { puxou = true; guarda.pôr('puxou', '1'); convidar(); } } }); } catch (e) { console.error(e); }
  if (!cena) { corpo.dataset.tela = 'sem3d'; corpo.append(cria('p', 'aviso', 'Este navegador não abriu a cena em 3D. Atualize o navegador ou ative a aceleração de hardware nas configurações.')); return; }

  let tela = 'explorar', mol = Q.acha('nh3'), vista = 'angulos', passo = 0, jogo = null, marcada = null;
  const F = { conta: id('f-conta'), titulo: id('f-titulo'), texto: id('f-texto'), exemplos: id('f-exemplos'), botoes: id('f-botoes') };

  /* ---------- mapa: linhas são domínios, colunas são pares livres ---------- */
  function icone(chave) {
    const m = Q.daForma(chave)[0], g = Q.VISTA[chave][0] * 1.15 * Q.GRAU, i = 0.30, cg = Math.cos(g), sg = Math.sin(g), ci = Math.cos(i), si = Math.sin(i);
    const l = Q.montagem(m).map(d => { const [x, y, z] = d.dir, X = x * cg + z * sg, Z = z * cg - x * sg; return { par: d.tipo === 'par', x: X, y: y * ci - Z * si, z: y * si + Z * ci }; }).sort((a, b) => a.z - b.z);
    const desenha = d => { const k = 14.5, px = 24 + d.x * k, py = 24 - d.y * k; if (d.par) { const a = Math.atan2(-d.y, d.x) * 180 / Math.PI, t = Math.max(0.35, Math.hypot(d.x, d.y)); return `<path class="par" transform="translate(24 24) rotate(${a.toFixed(1)}) scale(${t.toFixed(2)} 1)" d="M3 0C7 -5.5 14 -5.5 14 0S7 5.5 3 0z"/>`; } return `<path class="haste" d="M24 24L${px.toFixed(1)} ${py.toFixed(1)}"/><circle class="atomo" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(4.1 + d.z * 0.9).toFixed(2)}"/>`; };
    return `<svg viewBox="0 0 48 48" aria-hidden="true">${l.filter(d => d.z < 0).map(desenha).join('')}<circle class="centro" cx="24" cy="24" r="5.4"/>${l.filter(d => d.z >= 0).map(desenha).join('')}</svg>`;
  }
  const celulas = {};
  (function fazerMapa() {
    const g = id('m-grade'); g.append(cria('span', 'quina'), ...[0, 1, 2, 3].map(e => cria('span', 'col', e)));
    for (let n = 2; n <= 6; n++) { const r = cria('span', 'lin', n); r.title = n + ' domínios de elétrons'; r.style.gridArea = n + ' / 1'; g.append(r); for (let e = 0; e < 4; e++) { const chave = (n - e) + ',' + e, f = Q.FORMAS[chave]; if (!f) { g.append(cria('span', 'vazia')); continue; } const b = cria('button', 'cel ' + Q.ARRANJOS[n].cor, icone(chave)); b.dataset.chave = chave; b.title = f.nome; b.setAttribute('aria-label', f.nome + ', ' + n + ' domínios, ' + (e ? Q.plural(e, 'par livre', 'pares livres') : 'nenhum par livre')); b.style.gridArea = (n) + ' / ' + (e + 2); celulas[chave] = b; g.append(b); } }
    g.addEventListener('click', ev => { const b = ev.target.closest('.cel'); if (b) tocarCelula(b.dataset.chave); });
    const nome = ev => { const b = ev.target.closest && ev.target.closest('.cel'); if (b) legenda(b.dataset.chave, true); }; g.addEventListener('pointerover', nome); g.addEventListener('focusin', nome); g.addEventListener('pointerleave', () => legenda()); g.addEventListener('focusout', () => legenda());
    g.addEventListener('keydown', ev => {
      const b = ev.target.closest('.cel'), p = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[ev.key]; if (!b || !p) return; ev.preventDefault(); const [x, e] = b.dataset.chave.split(',').map(Number); let n = x + e + p[0], q = e + p[1]; while (q > 0 && !celulas[(n - q) + ',' + q] && p[0]) q--; const a = celulas[(n - q) + ',' + q]; if (a) { a.focus(); if (tela === 'explorar') tocarCelula(a.dataset.chave); }
    });
  })();
  let atual = null;
  function legenda(chave, comNome) { const k = chave || atual, m = id('m-nome'); if (!k) { m.textContent = ''; return; } const [x, e] = k.split(',').map(Number); m.textContent = comNome ? Q.FORMAS[k].nome : (x + e) + ' domínios, ' + (e ? Q.plural(e, 'par livre', 'pares livres') : 'nenhum par livre'); }
  function marcar(chave, classe) {
    atual = chave; legenda(); const [x, e] = (chave || '-9,-9').split(',').map(Number); document.querySelectorAll('#m-grade .lin, #m-grade .col').forEach(s => s.classList.toggle('acesa', +s.textContent === (s.classList.contains('lin') ? x + e : e)));
    for (const k in celulas) { const b = celulas[k], s = k === chave; b.classList.toggle('certa', s && classe === 'certa'); if (classe !== 'certa') b.classList.remove('errada'); b.setAttribute('aria-pressed', s); b.tabIndex = s || (!chave && k === '2,0') ? 0 : -1; }
    const b = celulas[chave], g = id('m-grade'); if (b && g.scrollWidth > g.clientWidth + 4) g.scrollTo({ left: b.offsetLeft - g.clientWidth / 2 + b.offsetWidth / 2, behavior: calmo.matches && !mover ? 'auto' : 'smooth' });
  }
  function tocarCelula(chave) { if (tela === 'explorar') { const l = Q.daForma(chave); if (chave !== mol.chave) escolher(l[0]); } else if (tela === 'desafio' && jogo && jogo.espera) { marcada = chave; marcar(chave); pintarPergunta(); } }

  /* ---------- explorar ---------- */
  function papel(n) { const k = Q.ARRANJOS[n].cor; corpo.dataset.papel = k; }
  function botao(txt, f, cheio) { const b = cria('button', cheio ? 'cheio' : 'leve', txt); b.addEventListener('click', f); return b; }
  function trocaTexto(el, html) { if (el.innerHTML === html) return; el.innerHTML = html; el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); }
  function escolher(m, semCena) {
    mol = m; if (!semCena) { cena.mostrar(m); cena.vista(vista); } pintarExplorar(); endereco(m.id);
  }
  function pintarExplorar() {
    papel(mol.n); marcar(mol.chave); trocaTexto(F.titulo, mol.forma.nome); trocaTexto(F.conta, ''); const l = Q.daForma(mol.chave);
    F.exemplos.replaceChildren(...l.map(m => { const b = cria('button', '', m.html); b.setAttribute('aria-pressed', m === mol); b.setAttribute('aria-label', m.nome); b.addEventListener('click', () => { if (m !== mol) { escolher(m); F.exemplos.querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); } }); return b; }));
    trocaTexto(F.texto, '<strong>' + mol.nome[0].toUpperCase() + mol.nome.slice(1) + '.</strong> ' + (vista === 'polar' ? Q.polaridade(mol) : vista === 'poliedro' ? textoPoliedro(mol) : mol.txt)); F.botoes.replaceChildren(botao('Por que essa forma?', () => irPasso(0)));
    id('cena').setAttribute('aria-label', 'Modelo em 3D: ' + mol.nome + ', forma ' + mol.forma.nome.toLowerCase()); for (const b of id('vistas').children) b.setAttribute('aria-pressed', b.dataset.vista === vista); convidar(); medir();
  }
  function textoPoliedro(m) { const a = Q.ARRANJOS[m.n].nome; return m.n === 2 ? 'Com dois domínios o arranjo é só uma linha.' : m.e ? (m.e > 1 ? 'Contando os pares livres' : 'Contando o par livre') + ', os domínios formam ' + (m.n === 5 ? 'uma ' : 'um ') + a + '. O traço cheio liga só os átomos, e é ele que dá nome à forma.' : 'Sem par livre, os átomos ocupam todos os cantos do arranjo: ' + a + '.'; }
  id('vistas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || tela !== 'explorar') return; vista = b.dataset.vista; cena.vista(vista); pintarExplorar(); });
  function convidar() { corpo.classList.toggle('convida', !puxou && tela === 'explorar'); }

  /* ---------- por que essa forma ---------- */
  function irPasso(i) {
    const l = Q.passos(mol), antes = tela; if (i < 0 || i >= l.length) { mudarTela('explorar'); cena.vista(vista); if (i < 0) cena.mostrar(mol); cena.vista(vista); pintarExplorar(); F.botoes.firstChild.focus({ preventScroll: true }); return; }
    passo = i; if (antes !== 'passos') mudarTela('passos'); cena.fase(mol, l[i].fase); trocaTexto(F.conta, mol.html + ' <span>passo ' + (i + 1) + ' de 4</span>'); trocaTexto(F.titulo, l[i].t); trocaTexto(F.texto, l[i].p); F.exemplos.replaceChildren();
    const ir = botao(i === 3 ? 'Voltar ao modelo' : 'Próximo', () => irPasso(i + 1), true); F.botoes.replaceChildren(ir, botao(i ? 'Anterior' : 'Sair', () => irPasso(i - 1))); ir.focus({ preventScroll: true }); medir();
  }

  /* ---------- desafio ---------- */
  function sortear() { const formas = Object.keys(Q.FORMAS).map(k => { const l = Q.daForma(k); return l[Math.floor(Math.random() * l.length)]; }); for (let i = formas.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [formas[i], formas[j]] = [formas[j], formas[i]]; } return formas.slice(0, 10); }
  function comecar() { jogo = { l: sortear(), i: 0, certos: 0, erros: [], tentou: 0, espera: true }; mudarTela('desafio'); endereco('desafio'); perguntar(); }
  function perguntar() { const m = jogo.l[jogo.i]; jogo.espera = true; jogo.tentou = 0; jogo.aviso = ''; marcada = null; for (const k in celulas) celulas[k].classList.remove('errada'); marcar(null); corpo.dataset.papel = 'neutro'; id('mapa').inert = false; id('fala').classList.remove('fim'); cena.enigma(m); id('cena').setAttribute('aria-label', 'Modelo em 3D: só o átomo central de ' + m.nome + ', com ' + m.v + ' elétrons'); pintarPergunta(); }
  function pintarPergunta() {
    const m = jogo.l[jogo.i]; trocaTexto(F.conta, 'Pergunta ' + (jogo.i + 1) + ' de ' + jogo.l.length); trocaTexto(F.titulo, 'Que forma tem ' + m.html + '?'); F.exemplos.replaceChildren();
    trocaTexto(F.texto, marcada ? 'Sua escolha: <strong>' + Q.FORMAS[marcada].nome.toLowerCase() + ', ' + (marcada.split(',')[1] === '0' ? 'sem par livre' : Q.plural(+marcada.split(',')[1], 'par livre', 'pares livres')) + '</strong>.' : jogo.aviso || 'O átomo central já mostra seus elétrons de valência. Escolha a forma no mapa.'); const b = botao('Responder', responder, true); b.disabled = !marcada; F.botoes.replaceChildren(b); medir();
  }
  function responder() {
    const m = jogo.l[jogo.i]; if (!marcada || !jogo.espera) return; const certo = marcada === m.chave; jogo.tentou++;
    if (!certo && jogo.tentou < 2) { celulas[marcada].classList.add('errada'); jogo.aviso = Q.dica(m, marcada); marcada = null; Som.tocar('errado'); cena.negar(); const ruim = [...document.querySelectorAll('.cel.errada')]; marcar(null); ruim.forEach(b => b.classList.add('errada')); pintarPergunta(); return; }
    jogo.espera = false; if (certo && jogo.tentou === 1) jogo.certos++; else jogo.erros.push(m); Som.tocar(certo ? 'certo' : 'errado'); papel(m.n); cena.revelar(m); id('cena').setAttribute('aria-label', 'Modelo em 3D: ' + m.nome + ', forma ' + m.forma.nome.toLowerCase()); marcar(m.chave, 'certa'); trocaTexto(F.conta, certo ? (jogo.tentou === 1 ? 'Certo' : 'Certo, na segunda') : 'A resposta era outra'); trocaTexto(F.titulo, m.forma.nome); trocaTexto(F.texto, Q.explica(m) + ' ' + m.txt);
    const b = botao(jogo.i + 1 < jogo.l.length ? 'Próxima' : 'Ver o resultado', () => { jogo.i++; if (jogo.i < jogo.l.length) perguntar(); else resultado(); }, true); F.botoes.replaceChildren(b); b.focus({ preventScroll: true }); medir();
  }
  function resultado() {
    const n = jogo.certos, melhor = Math.max(n, +(guarda.ler('melhor') || 0)); guarda.pôr('melhor', melhor); marcar(null); id('mapa').inert = true; id('fala').classList.add('fim'); trocaTexto(F.conta, 'Seu melhor: ' + melhor + ' de 10'); trocaTexto(F.titulo, n + ' de 10'); trocaTexto(F.texto, n === 10 ? 'Todas de primeira.' : jogo.erros.length === 1 ? 'Vale rever esta:' : 'Vale rever estas:');
    F.exemplos.replaceChildren(...jogo.erros.map(m => { const b = cria('button', '', m.html); b.setAttribute('aria-label', 'Rever ' + m.nome); b.addEventListener('click', () => { mudarTela('explorar'); vista = 'angulos'; escolher(m); }); return b; })); const b = botao('Jogar de novo', comecar, true); F.botoes.replaceChildren(b); b.focus({ preventScroll: true }); jogo.espera = false; medir();
  }

  /* ---------- telas, medidas e atalhos ---------- */
  function mudarTela(t) { tela = t; corpo.dataset.tela = t; id('b-explorar').setAttribute('aria-pressed', t !== 'desafio'); id('b-desafio').setAttribute('aria-pressed', t === 'desafio'); id('mapa').inert = t === 'passos'; id('vistas').inert = t !== 'explorar'; if (t !== 'desafio') { jogo = null; id('fala').classList.remove('fim'); } convidar(); }
  id('b-explorar').addEventListener('click', () => { if (tela === 'explorar') return; mudarTela('explorar'); escolher(mol); }); id('b-desafio').addEventListener('click', () => { if (tela !== 'desafio') comecar(); });
  function endereco(h) { try { history.replaceState(null, '', '#' + h); } catch (e) { /* aberto direto do arquivo */ } }
  const cheio = matchMedia('(min-width: 900px)'), deitado = matchMedia('(orientation: landscape) and (max-height: 560px)');
  function medir() { requestAnimationFrame(() => { const f = id('fala').getBoundingClientRect(), m = id('mapa').getBoundingClientRect(), t = document.querySelector('header').getBoundingClientRect(), v = id('vistas').getBoundingClientRect(); cena.margens(deitado.matches ? { esq: f.right, dir: 0, topo: 8, base: innerHeight - v.top || 74 } : cheio.matches ? { esq: f.right, dir: innerWidth - m.left, topo: t.bottom * 0.4, base: Math.max(0, innerHeight - v.top) * 0.8 } : { esq: 0, dir: 0, topo: t.bottom, base: innerHeight - (tela === 'explorar' ? v.top : f.top) + 4 }); }); }
  addEventListener('resize', medir); if (window.ResizeObserver) { const o = new ResizeObserver(medir); o.observe(id('fala')); o.observe(id('mapa')); } if (document.fonts) document.fonts.ready.then(medir);
  const etiquetas = [...id('rotulos').children];
  cena.aoQuadro(l => { etiquetas.forEach((e, i) => { const r = l[i]; if (!r || r.a < 0.02) { if (e.style.opacity !== '0') e.style.opacity = 0; return; } e.style.opacity = r.a; e.style.transform = `translate(${r.x.toFixed(1)}px, ${r.y.toFixed(1)}px) translate(-50%, -50%)`; if (e.textContent !== r.t) e.textContent = r.t; }); });

  id('cena').addEventListener('keydown', e => { const p = { ArrowLeft: [-0.22, 0], ArrowRight: [0.22, 0], ArrowUp: [0, -0.22], ArrowDown: [0, 0.22] }[e.key]; if (p) { e.preventDefault(); cena.girar(...p); } else if (e.key === '+' || e.key === '=') cena.aproximar(1.15); else if (e.key === '-') cena.aproximar(1 / 1.15); else if (e.key === '0') cena.voltar(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && tela === 'passos' && !document.querySelector('dialog[open]')) irPasso(-1); });
  function pintarMover() { cena.mover(mover); corpo.classList.toggle('parado', !mover); const b = id('b-mover'); b.setAttribute('aria-pressed', mover); b.title = mover ? 'Parar o movimento' : 'Ligar o movimento'; }
  id('b-mover').addEventListener('click', () => { mover = !mover; guarda.pôr('mover', mover ? '1' : '0'); pintarMover(); }); calmo.addEventListener('change', () => { if (guarda.ler('mover') === null) { mover = !calmo.matches; pintarMover(); } });
  id('b-som').addEventListener('click', () => { som = !som; Som.ligar(som); id('b-som').setAttribute('aria-pressed', som); id('b-som').title = som ? 'Desligar o som' : 'Ligar o som'; });
  id('b-foto').addEventListener('click', () => {
    const c = cena.foto(1600, 1200), x = c.getContext('2d'); if (tela !== 'desafio' || !jogo || !jogo.espera) { x.textAlign = 'left'; x.fillStyle = '#fff8ec'; const m = tela === 'desafio' && jogo ? jogo.l[Math.min(jogo.i, jogo.l.length - 1)] : mol; x.font = '600 58px "DM Sans", sans-serif'; x.fillText(m.forma.nome, 64, 1090); x.font = '400 32px "DM Sans", sans-serif'; x.fillText(m.nome[0].toUpperCase() + m.nome.slice(1), 64, 1140); }
    c.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'geometria-' + (tela === 'desafio' ? 'desafio' : mol.id) + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
  });
  const sobre = id('d-sobre'); id('b-sobre').addEventListener('click', () => sobre.showModal()); sobre.addEventListener('click', e => { if (e.target === sobre || e.target.closest('.fechar')) sobre.close(); });
  function daUrl() { const h = decodeURIComponent(location.hash.slice(1)).toLowerCase(); if (h === 'desafio') { comecar(); return true; } const m = Q.acha(h); if (m) { mudarTela('explorar'); escolher(m); return true; } return false; }
  addEventListener('hashchange', daUrl);

  pintarMover(); mudarTela('explorar'); if (!daUrl()) escolher(mol); window.__geo = { cena, Q, irPasso, escolher, comecar, tocarCelula, get jogo() { return jogo; }, get tela() { return tela; } };
})();
