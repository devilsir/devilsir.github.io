/* Interface: telas, desafios, arrastar e soltar, progresso. */
(function () {
  'use strict';
  const Q = window.Quimica, N = window.Niveis, Som = window.Som, $ = id => document.getElementById(id), corpo = document.body, M = N.maiuscula;
  const CHAVE = 'quebra-cabeca-ligacoes:v1', reduz = matchMedia('(prefers-reduced-motion: reduce)');
  const guardado = (() => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (_) { return {}; } })();
  const S = { feitos: { ionico: Object.assign({}, (guardado.feitos || {}).ionico), covalente: Object.assign({}, (guardado.feitos || {}).covalente) }, som: guardado.som !== false, mov: guardado.mov || 'auto', ultimo: Object.assign({ ionico: 0, covalente: 0 }, guardado.ultimo) };
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (_) { /* sem espaço ou navegação privada */ } };
  const calmo = () => S.mov === 'nao' || (S.mov === 'auto' && reduz.matches);
  const E = { tela: 'inicio', modo: 'ionico', livre: false, i: 0, dica: 0, usouDica: false, feito: false, espera: 0, hist: [], sinal: 1, busca: '', cartao: false, relogio: 0 };
  const nivel = () => N[E.modo][E.i], plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);

  /* ================= cena ================= */
  let cena = null;
  try { cena = window.criarCena($('cena'), { calmo, mudou: () => avaliar(), quadro: aCadaQuadro }); } catch (erro) { console.error(erro); }
  if (!cena) corpo.classList.add('sem3d');
  /* Sem WebGL2 o jogo continua: as mesas guardam as peças e os botões as mostram. */
  const mudo = { calmo: () => true, som() { }, mudou: () => avaliar() };
  const ion = cena ? cena.ion : window.criarMesaIonica(mudo), cov = cena ? cena.cov : window.criarMesaCovalente(mudo);
  if (!cena) setInterval(() => { (E.modo === 'ionico' ? ion : cov).passo(0.05); aCadaQuadro(0.05); if (E.tela === 'jogo') focos(); }, 50);
  const mesa = () => E.modo === 'ionico' ? ion : cov, acordar = () => { if (cena) cena.acordar(); };

  function areas() {
    const W = innerWidth, H = innerHeight, r = el => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, b: b.bottom }; };
    const ped = r($('pedido')), fx = r($('faixa')), ban = r($('bandeja')), lado = W < 761 ? 12 : 26, a = {};
    a.mesa = { x: lado, y: ped.b + 10, w: W - 2 * lado, h: Math.max(90, fx.y - ped.b - 16) }; a.sulco = { x: ban.x, y: ban.y, w: ban.w, h: ban.h };
    const [ai, ac] = [...document.querySelectorAll('#inicio .arte')].map(r), folga = (b, f) => ({ x: b.x + b.w * f, y: b.y + b.h * 0.06, w: b.w * (1 - 2 * f), h: b.h * 0.86 }); a.demoI = folga(ai, 0.11); a.demoC = folga(ac, 0.05);
    if (cena) cena.areas(a); else { ion.area(a.mesa); cov.area(a.mesa); }
    const f = $('lista').getBoundingClientRect(); if (cena) cena.clipe($('bandeja').classList.contains('corre') ? [f.left, f.right, 26] : null);
  }
  function areaAberta() { const topo = $('b-voltar').getBoundingClientRect().bottom + 12, c = $('cartao'), y = innerHeight - c.offsetHeight - (parseFloat(getComputedStyle(c).bottom) || 24); return { x: 14, y: topo, w: innerWidth - 28, h: Math.max(110, y - topo - 14) }; }

  /* ================= telas ================= */
  function mostrarTela(t) {
    E.tela = t; corpo.dataset.tela = t; if (cena) { cena.modoPara(t === 'inicio' ? 'inicio' : E.modo); cena.sulcoSim(t === 'jogo'); }
    $('inicio').inert = t !== 'inicio'; $('jogo').inert = t !== 'jogo'; if (t === 'inicio') { fecharCartao(true); atualizarInicio(); $('foco').textContent = ''; endereco(''); document.title = TITULO; }
  }
  const TITULO = document.title, quantos = m => N[m].filter(n => S.feitos[m][n.id]).length;
  function atualizarInicio() {
    document.querySelectorAll('[data-jogar]').forEach(b => { const m = b.dataset.jogar, n = quantos(m); b.innerHTML = (n === 0 ? 'Jogar' : n === 24 ? 'Jogar de novo' : 'Continuar') + (n ? '<small>' + n + ' de 24</small>' : ''); });
    $('b-mov').hidden = !(S.mov === 'auto' && reduz.matches);
  }
  const proximoAberto = (m, de) => { for (let k = 0; k < 24; k++) { const i = (de + k) % 24; if (!S.feitos[m][N[m][i].id]) return i; } return -1; };
  function endereco(h) { try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch (_) { /* arquivo local */ } }

  function entrar(modo, livre, i) {
    E.modo = modo; E.livre = !!livre; ion.limpar(); cov.limpar(); $('onde').textContent = modo === 'ionico' ? 'Iônico' : 'Covalente'; $('b-voltar').setAttribute('aria-label', 'Voltar ao início. Mesa ' + $('onde').textContent);
    mostrarTela('jogo'); if (livre) abrirLivre(); else { if (i == null) { const u = S.ultimo[modo]; i = proximoAberto(modo, u); if (i < 0) i = 0; } abrirNivel(i); }
  }
  function preparar() {
    E.feito = false; E.espera = 0; E.hist = []; E.dica = 0; E.usouDica = false; falar(''); fecharCartao(true);
    document.querySelectorAll('nav [data-livre]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.livre === 'sim') === E.livre)));
    $('b-dica').hidden = E.livre; $('b-dica').textContent = 'Dica'; $('b-painel').hidden = E.livre; $('b-ver').hidden = true; if (cena) cena.sulcoSim(true);
  }
  function abrirNivel(i) {
    E.livre = false; E.i = i; S.ultimo[E.modo] = i; salvar(); mesa().limpar(); preparar(); const n = nivel();
    cov.dativa(!!n.dativa); $('p-num').textContent = 'Desafio ' + (i + 1) + ' de 24'; $('p-alvo').className = '';
    $('p-alvo').innerHTML = 'Monte ' + (n.pede === 'nome' ? n.nome : Q.html(n.formula)); document.title = 'Desafio ' + (i + 1) + ' · ' + $('onde').textContent + ' · Quebra-Cabeça';
    montarBandeja(E.modo === 'ionico' ? n.pecas : n.atomos); endereco(E.modo + '-' + (i + 1)); avaliar();
  }
  function abrirLivre() {
    E.livre = true; mesa().limpar(); preparar(); cov.dativa(true); E.busca = ''; $('busca').value = ''; $('p-num').textContent = 'Mesa livre'; document.title = 'Mesa livre · ' + $('onde').textContent + ' · Quebra-Cabeça';
    bandejaLivre(); endereco(E.modo + '-livre'); avaliar();
  }

  /* ================= bandeja ================= */
  const semAcento = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function bandejaLivre() {
    if (E.modo === 'covalente') return montarBandeja(N.livreCovalente);
    const q = semAcento(E.busca.trim()), lista = (E.sinal > 0 ? N.livreIonico.cat : N.livreIonico.an).filter(id => { const i = Q.IONS[id]; return !q || semAcento(i.nome).includes(q) || i.f.toLowerCase().startsWith(q); }); montarBandeja(lista);
  }
  function montarBandeja(ids) {
    const livreIon = E.livre && E.modo === 'ionico', L = $('lista'), W = innerWidth, estreita = W < 761, itens = []; L.textContent = ''; L.scrollLeft = 0; $('filtro').hidden = !livreIon; $('bandeja').classList.toggle('corre', E.livre && (livreIon || estreita || innerHeight < 621));
    if (E.modo === 'ionico') {
      const T = 1.22, baixa = innerHeight < 621; let u = livreIon ? (estreita ? 46 : 52) : estreita ? Math.min(47, Math.floor((W - 64) / 7)) : 64; if (baixa) u = 38;
      if (!livreIon) { const larg = W - 2 * (estreita ? 14 : 26) - 44, un = ids.reduce((s, id) => s + Math.max(Q.IONS[id].q, 1.2), 0), sobra = larg - (ids.length - 1) * (estreita ? 14 : 20); if (!estreita) u = Math.min(u, sobra / un); }
      for (const id of ids) {
        const i = Q.IONS[id], b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.setAttribute('aria-label', M(i.nome) + ', carga ' + i.q + (i.sinal > 0 ? ' positiva' : ' negativa') + '. Pôr na mesa');
        const alt = u * (T + 0.24) + 4; b.style.width = Math.max(u * i.q, estreita ? 62 : 74) + 'px'; b.innerHTML = cena ? '<i style="height:' + alt + 'px"></i><span></span>' : '<strong>' + Q.htmlIon(id) + '</strong><span></span>'; b.lastChild.textContent = i.nome; L.appendChild(b); itens.push({ tipo: 'ion', id, el: b, u, T, alt, sinal: i.sinal });
      }
    } else {
      const m = E.livre ? (estreita ? 0.60 : 0.66) : estreita ? 0.66 : 0.80;
      for (const id of ids) {
        const A = Q.ATOMOS[id], r = Math.max(A.r * m, 22), alt = 2 * 57 * m * (E.livre ? 1 : 0.92) + 12, b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.setAttribute('aria-label', M(A.nome) + ', ' + plural(A.v, 'elétron', 'elétrons') + ' de valência. Pôr na mesa');
        b.style.width = Math.max(2 * r + 6, 74) + 'px'; b.innerHTML = cena ? '<i style="height:' + alt + 'px"></i><span></span>' : '<strong>' + id + '</strong><span></span>'; b.lastChild.textContent = A.nome; L.appendChild(b); itens.push({ tipo: 'atomo', id, el: b, r, alt });
      }
    }
    if (!ids.length) { const p = document.createElement('p'); p.textContent = 'Nenhum íon com esse nome.'; L.appendChild(p); }
    if (cena) cena.bandeja(itens); areas();
  }
  $('lista').addEventListener('scroll', () => { if (cena) cena.medirBandeja(); }, { passive: true });
  $('lista').addEventListener('wheel', e => { const L = $('lista'); if (L.scrollWidth > L.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { L.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  document.querySelectorAll('[data-sinal]').forEach(b => { b.onclick = () => { E.sinal = +b.dataset.sinal; document.querySelectorAll('[data-sinal]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); bandejaLivre(); }; });
  $('busca').oninput = () => { E.busca = $('busca').value; if (E.busca.trim()) { /* procura também no outro grupo quando este não tem */ const q = semAcento(E.busca.trim()), tem = l => l.some(id => semAcento(Q.IONS[id].nome).includes(q) || Q.IONS[id].f.toLowerCase().startsWith(q)); const aqui = E.sinal > 0 ? N.livreIonico.cat : N.livreIonico.an, la = E.sinal > 0 ? N.livreIonico.an : N.livreIonico.cat; if (!tem(aqui) && tem(la)) { E.sinal *= -1; document.querySelectorAll('[data-sinal]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.sinal === E.sinal))); } } bandejaLivre(); };

  /* ================= falas ================= */
  let base = '';
  function escrever(t) { const p = $('leitura'); if (p.innerHTML !== t) p.innerHTML = t; }
  function falar(t, s, dica) { clearTimeout(E.relogio); E.relogio = 0; E.daDica = !!dica; if (t) { escrever(t); E.relogio = setTimeout(() => { E.relogio = 0; escrever(base); }, (s || 4) * 1000); } else escrever(base); }
  function dizer(t) { base = t; if (!E.relogio) escrever(t); }
  function recado(t) { if (S.som) Som.aviso(); falar(t, 4.5); }

  /* ================= regras de cada mesa ================= */
  const foto = () => E.modo === 'ionico' ? ion.ids() : cov.foto();
  const guardar = f => { E.hist.push(f); if (E.hist.length > 60) E.hist.shift(); };
  const igual = (a, b) => a.length === b.length && a.slice().sort().join() === b.slice().sort().join();

  function avaliar() {
    if (E.tela !== 'jogo' || E.feito) return;
    if (E.relogio && !E.daDica) { clearTimeout(E.relogio); E.relogio = 0; escrever(base); }
    E.espera = 0; if (E.modo === 'ionico') avaliarIonico(); else avaliarCovalente();
    $('b-desfazer').disabled = !E.hist.length; $('b-limpar').disabled = !mesa().n; focos(); acordar();
  }
  function titulo(html, quieto) { const h = $('p-alvo'); h.className = quieto ? 'quieto' : ''; if (h.innerHTML !== html) h.innerHTML = html; }

  function avaliarIonico() {
    const ids = ion.ids(), r = Q.composto(ids), n = nivel(); $('b-ver').hidden = !(E.livre && r.neutro);
    if (E.livre) titulo(r.neutro ? Q.html(r.formula) + (r.nome ? ' <small>' + r.nome + '</small>' : '') : 'Junte cátions e ânions até zerar a carga', !r.neutro);
    if (!ids.length) return dizer(E.livre ? '' : n.aviso || '');
    if (!r.neutro) { const f = Math.abs(r.carga), neg = r.carga > 0; return dizer((r.pos ? '<span class="pos">+' + r.pos + '</span>' : '') + (r.neg ? '<span class="neg">\u2212' + r.neg + '</span>' : '') + (f === 1 ? 'Falta 1 carga ' + (neg ? 'negativa' : 'positiva') : 'Faltam ' + f + ' cargas ' + (neg ? 'negativas' : 'positivas')) + '.'); }
    const dobro = r.fator > 1 ? 'São ' + r.fator + ' vezes a fórmula, que usa sempre a menor proporção.' : '';
    if (E.livre) { $('b-ver').textContent = 'Ver o sólido'; return dizer(r.nota ? 'As cargas fecham. ' + r.nota : dobro || r.agua || (r.nome ? 'As cargas fecham.' : 'As cargas fecham, com mais de um ânion na mistura.')); }
    if (igual(ids, n.ids)) { dizer('Carga zero.'); E.espera = 0.0001; return; }
    const tipos = [...r.conta.keys()].sort().join(), alvo = [n.c, n.a].sort().join();
    if (tipos === alvo) return dizer('A carga zerou, mas dá para dividir tudo por ' + r.fator + '. A fórmula usa a menor proporção.');
    dizer(r.nome ? 'A carga zerou, mas isso é ' + r.nome + (n.pede === 'formula' ? ', ' + Q.html(r.formula) : '') + '.' : 'A carga zerou, mas há ânions diferentes misturados.');
  }

  function avaliarCovalente() {
    const { m } = cov.modelo(), n = nivel(), partes = Q.pecas(m), inteira = m.at.length && Q.completa(m) && partes.length === 1, x = inteira ? N.reconhecer(m) : null; $('b-ver').hidden = !(E.livre && inteira);
    if (E.livre) titulo(inteira ? Q.html(x ? x.f : Q.formulaMolecular(m)) + ' <small>' + (x ? x.nome : 'fora do meu catálogo') + '</small>' : 'Aproxime átomos para montar uma molécula', !inteira);
    if (!m.at.length) return dizer(E.livre ? '' : n.aviso || '');
    if (!m.li.length) return dizer(m.at.length > 1 ? 'Aproxime um átomo do outro para dividir um par.' : n && !E.livre ? n.aviso || '' : '');
    const sos = {}; let total = 0; m.at.forEach((s, i) => { const e = Q.eletrons(m, i).sos; if (e) { sos[s] = (sos[s] || 0) + e; total += e; } });
    if (total) { const p = Object.entries(sos).map(([s, k], i) => (i ? k : plural(k, 'elétron', 'elétrons')) + ' no ' + s); return dizer((total === 1 ? 'Ainda sozinho: ' : 'Ainda sozinhos: ') + (p.length > 1 ? p.slice(0, -1).join(', ') + ' e ' + p[p.length - 1] : p[0]) + '.'); }
    if (E.livre) { $('b-ver').textContent = 'Ver no espaço'; return dizer(partes.length > 1 ? plural(partes.length, 'molécula pronta', 'moléculas prontas') + ' na mesa.' : 'Todos os elétrons têm par.'); }
    if (x === n.alvo) { dizer('Todos os elétrons têm par.'); E.espera = 0.0001; return; }
    if (partes.length > 1) return dizer('São ' + partes.length + ' moléculas na mesa. O desafio pede uma só.');
    if (Q.formulaMolecular(m) === Q.formulaMolecular(n.alvo.m)) return dizer('Os átomos são esses, mas ligados de outro jeito' + (x ? ' formam ' + x.nome : '') + '.');
    dizer('Molécula completa, mas isso é ' + (x ? x.nome : Q.html(Q.formulaMolecular(m))) + '.');
  }

  /* Só comemora quando a última peça assenta. */
  function aCadaQuadro(dt) {
    if (E.espera) { E.espera += dt; const ok = E.modo === 'ionico' ? ion.parado() : cov.quieta(); if (ok && E.espera > (E.modo === 'ionico' ? 0.18 : 0.62)) { E.espera = 0; vencer(); } }
    const a = $('angulo'), r = E.tela === 'jogo' && cena ? cov.rotuloAngulo : null; if (r && r.a > 0.01) { if (a.textContent !== r.txt) a.textContent = r.txt; a.style.opacity = r.a; a.style.transform = 'translate(' + r.x.toFixed(1) + 'px,' + r.y.toFixed(1) + 'px) translate(-50%,-50%)'; } else if (a.style.opacity !== '0') a.style.opacity = '0';
  }
  function vencer() {
    if (E.feito) return; const n = nivel(); E.feito = true; const antes = S.feitos[E.modo][n.id]; S.feitos[E.modo][n.id] = E.usouDica && antes !== 2 ? 1 : 2; salvar(); falar(''); Som.certo(E.modo); if (navigator.vibrate) navigator.vibrate(30);
    abrirCartao({ formula: n.formula, nome: n.nome, fato: n.fato, dados: E.modo === 'ionico' ? dadosIonicos(Q.composto(n.ids)) : dadosMolecula(n.alvo), botao: quantos(E.modo) === 24 ? 'Ver o painel' : 'Próximo' }, E.modo === 'covalente' ? n.alvo.ang : '');
  }
  const dadosIonicos = r => { const l = [['Cargas', r.cats.concat(r.ans).map(i => { const k = r.conta.get(i.id) / r.fator; return (k > 1 ? k + ' × ' : '') + i.q + (i.sinal > 0 ? '+' : '\u2212'); }).join(' com ')]]; if (r.agua) l.push(['Na água', r.agua.replace(' em água', '').replace(' com a água', '').replace('.', '').toLowerCase()]); return l; };
  const dadosMolecula = x => { const l = [['Forma', x.forma]]; if (x.ang) l.push(['Ângulo', x.ang]); if (x.polar !== null) l.push(['Molécula', x.polar ? 'polar' : 'apolar']); return l; };

  /* ================= cartão e revelação ================= */
  let relogioCartao = 0;
  function abrirCartao(d, ang) {
    $('c-formula').innerHTML = Q.html(d.formula); $('c-formula').className = d.formula.length > 11 ? 'longa' : ''; $('c-nome').textContent = M(d.nome || ''); $('c-fato').innerHTML = d.fato || ''; $('c-fato').hidden = !d.fato; $('c-dados').innerHTML = d.dados.map(([a, b]) => '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>').join(''); $('b-seguir').textContent = d.botao;
    E.cartao = true; corpo.classList.add('aberto'); $('jogo').inert = true; $('foco').textContent = ''; const A = areaAberta(); if (cena) cena.sulcoSim(false);
    if (E.modo === 'ionico') ion.revelar(A, innerWidth, innerHeight); else cov.revelar(A, ang); acordar(); clearTimeout(relogioCartao);
    relogioCartao = setTimeout(() => { $('cartao').classList.add('sim'); if (E.teclado) setTimeout(() => $('b-seguir').focus({ preventScroll: true }), 70); }, calmo() ? 250 : 950);
  }
  function fecharCartao(seco) { clearTimeout(relogioCartao); E.cartao = false; $('cartao').classList.remove('sim'); corpo.classList.remove('aberto'); if (E.tela === 'jogo') $('jogo').inert = false; if (seco && cov.revelada) cov.voltar(); }
  $('b-seguir').onclick = () => {
    if (!E.cartao) return; Som.abrir();
    if (E.livre) { fecharCartao(); E.feito = false; if (cena) cena.sulcoSim(true); if (E.modo === 'ionico') ion.desfazerMural(true); else cov.voltar(); areas(); avaliar(); return; }
    const p = proximoAberto(E.modo, E.i + 1); if (E.modo === 'ionico') ion.desfazerMural();
    if (p < 0) { const m = E.modo; fecharCartao(); setTimeout(() => { if (E.modo === m) { abrirNivel(E.i); abrirPainel(); } }, calmo() ? 60 : 420); return; }
    fecharCartao(); corpo.classList.add('trocando'); setTimeout(() => { corpo.classList.remove('trocando'); if (E.tela === 'jogo' && !E.livre) abrirNivel(p); }, E.modo === 'ionico' && !calmo() ? 420 : 40);
  };
  $('b-ver').onclick = () => {
    if (E.modo === 'ionico') { const r = Q.composto(ion.ids()); if (!r.neutro) return; E.feito = true; Som.certo('ionico'); abrirCartao({ formula: r.formula, nome: r.nome || 'sal com mais de um ânion', fato: r.nota || 'No sólido esse conjunto se repete para todos os lados. A fórmula é a menor parte dele.', dados: dadosIonicos(r), botao: 'Voltar à mesa' }); return; }
    const { m } = cov.modelo(); if (!Q.completa(m) || Q.pecas(m).length !== 1) return; const x = N.reconhecer(m); E.feito = true; Som.certo('covalente');
    let forma = ''; if (!x) { let c = 0; m.at.forEach((_, i) => { if (Q.vizinhos(m, i).length > Q.vizinhos(m, c).length) c = i; }); forma = Q.forma(m, c); }
    abrirCartao({ formula: x ? x.f : Q.formulaMolecular(m), nome: x ? x.nome : 'fora do meu catálogo', fato: x ? x.fato : 'Os elétrons fecham, mas não sei dizer se essa molécula existe.', dados: x ? dadosMolecula(x) : forma ? [['Em volta do ' + m.at[m.at.length > 1 ? m.at.findIndex((_, i) => Q.forma(m, i) === forma) : 0], forma]] : [], botao: 'Voltar à mesa' }, x ? x.ang : '');
  };

  /* ================= ações ================= */
  function pontoDe(el, id) { const b = cena && cena.daBandeja(id); if (b) return b; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, u: 40 }; }
  function adicionar(id, el) {
    if (E.feito || E.cartao) return; Som.abrir(); const f = foto();
    if (E.modo === 'ionico') { if (!ion.cabe(id)) return recado('Não cabe mais nada nessa fileira.'); guardar(f); ion.por(id, pontoDe(el, id)); avaliar(); return; }
    if (cov.cheia()) return recado('A mesa comporta ' + cov.MAX + ' átomos.');
    let junto = cov.sel; if (junto) { const { m, n } = cov.modelo(), k = n.get(junto), t = { at: m.at.concat(id), li: m.li }; if (k == null || !Q.podeLigar(t, k, m.at.length, !E.livre ? !!nivel().dativa : true)) { junto = null; } }
    guardar(f); cov.por(id, pontoDe(el, id), junto); avaliar();
  }
  const cheio = a => { const A = Q.ATOMOS[a.s]; return a.s === 'H' ? 'O hidrogênio só divide um par.' : 'O ' + A.nome + ' já dividiu todos os elétrons sozinhos.'; };
  function porque(a, b) { const l = cov.li.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)); if (l && Q.ordem(l) >= 3) return 'Três pares é o máximo entre dois átomos.'; const c = a.e && a.e.sos === 0 ? a : b.e && b.e.sos === 0 ? b : null; return c ? cheio(c) : 'Esses dois não podem se ligar aqui.'; }
  function tocarMesa(x, y) {
    if (E.feito || E.cartao) return;
    if (E.modo === 'ionico') { const p = ion.achar(x, y); if (p) devolver(p); return; }
    const { a, l } = cov.tocado(x, y); if (a) return tocarAtomo(a); if (l) return tocarLigacao(l); if (cov.sel) { cov.escolher(null); acordar(); }
  }
  function devolver(p) { guardar(foto()); ion.tirar(p, cena ? cena.daBandeja(p.id) : null); Som.pousa(); avaliar(); }
  function tocarAtomo(a) {
    const s = cov.sel; if (s === a) { cov.escolher(null); falar(''); } else if (s) { const f = foto(), r = cov.ligar(s, a); if (r) { guardar(f); cov.escolher(null); avaliar(); if (r === 'dativa') falar('Ligação dativa: um só átomo doou o par.', 5); } else { recado(porque(s, a)); cov.escolher(null); } }
    else { cov.escolher(a); falar('Agora toque no átomo que vai dividir elétrons com ele.', 5); } acordar();
  }
  function tocarLigacao(l) {
    const f = foto(), r = cov.reforcar(l); if (!r) return recado(porque(l.a, l.b)); guardar(f); avaliar();
    if (r === 'dativa') falar('Ligação dativa: o par veio inteiro do ' + Q.ATOMOS[(l.d > 0 ? l.a : l.b).s].nome + '.', 5); else if (r !== 'par') falar('Voltou a ser simples: não havia mais elétron para dividir.', 4); else falar('Ligação ' + ['', 'simples', 'dupla', 'tripla'][Q.ordem(l)] + '.', 1.8); acordar();
  }
  function desfazer() { if (E.feito || !E.hist.length) return; const f = E.hist.pop(); if (E.modo === 'ionico') ion.repor(f); else cov.repor(f); falar(''); Som.pousa(); avaliar(); }
  $('b-desfazer').onclick = desfazer;
  $('b-limpar').onclick = () => { if (E.feito || !mesa().n) return; guardar(foto()); if (E.modo === 'ionico') ion.limpar(p => cena && cena.daBandeja(p.id)); else cov.limpar(); Som.solta(); falar(''); avaliar(); };
  $('b-dica').onclick = () => { if (E.feito) return; const n = nivel(), d = E.modo === 'ionico' ? N.dicasIonicas(n) : n.dicas; const k = Math.min(E.dica, 1); E.dica++; E.usouDica = true; $('b-dica').textContent = k === 0 ? 'Outra dica' : 'Rever dica'; falar(d[k], 14, true); };

  /* ================= arrastar ================= */
  const palco = $('palco'); let G = null, calarClique = 0; E.teclado = false;
  const cursor = c => { if (palco.className !== c) palco.className = c; };
  $('lista').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || e.button || E.feito) return; Som.abrir(); G = { tipo: 'bandeja', id: b.dataset.id, el: b, x: e.clientX, y: e.clientY, p: e.pointerId, toque: e.pointerType !== 'mouse' }; });
  $('lista').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || performance.now() - calarClique < 350) return; adicionar(b.dataset.id, b); });
  $('lista').addEventListener('dragstart', e => e.preventDefault());
  palco.addEventListener('pointerdown', e => {
    if (e.button || G || E.tela !== 'jogo') return; Som.abrir(); const x = e.clientX, y = e.clientY; G = { tipo: 'vazio', x, y, ux: x, uy: y, p: e.pointerId }; try { palco.setPointerCapture(e.pointerId); } catch (_) { /* toque já solto */ }
    if (E.cartao) { if (E.modo === 'covalente') G.tipo = 'giro'; return; } if (E.feito) return;
    const o = mesa().achar(x, y); if (o) { G.tipo = 'peca'; G.o = o; }
  });
  addEventListener('pointermove', e => {
    if (!G) { if (E.tela === 'jogo' && e.target === palco) { const c = E.cartao ? (E.modo === 'covalente' ? 'pega' : '') : E.feito ? '' : E.modo === 'covalente' && cov.tocado(e.clientX, e.clientY).l ? 'toca' : mesa().achar(e.clientX, e.clientY) ? 'pega' : ''; cursor(c); } return; }
    if (e.pointerId !== G.p) return; const x = e.clientX, y = e.clientY, dx = x - G.x, dy = y - G.y;
    if (G.tipo === 'giro') { cov.girarMao(x - G.ux, y - G.uy); G.ux = x; G.uy = y; acordar(); return; }
    if (!G.move) {
      if (Math.hypot(dx, dy) < (G.toque ? 9 : 6)) return;
      if (G.tipo === 'bandeja') {
        if (G.toque && $('bandeja').classList.contains('corre') && Math.abs(dx) > Math.abs(dy)) return;
        if (E.modo === 'ionico' ? !ion.cabe(G.id) : cov.cheia()) { recado(E.modo === 'ionico' ? 'Não cabe mais nada nessa fileira.' : 'A mesa comporta ' + cov.MAX + ' átomos.'); G = null; calarClique = performance.now(); return; }
        G.antes = foto(); G.o = mesa().naMao(G.id, pontoDe(G.el, G.id));
      } else if (G.tipo === 'peca') { G.antes = foto(); if (E.modo === 'covalente') { cov.escolher(null); } mesa().pegar(G.o, G.x, G.y); }
      G.move = true; cursor('leva'); corpo.style.cursor = 'grabbing';
    }
    if (G.o) { mesa().mover(x, y); acordar(); e.preventDefault(); }
  }, { passive: false });
  function fim(e, cancela) {
    if (!G || e.pointerId !== G.p) return; const g = G; G = null; corpo.style.cursor = ''; cursor('');
    if (!g.move) { if (!cancela && (g.tipo === 'peca' || g.tipo === 'vazio')) tocarMesa(g.x, g.y); return; }
    calarClique = performance.now(); if (!g.o) return;
    if (cancela) { mesa().cancelar(); avaliar(); return; }
    if (E.modo === 'ionico') { const ficou = ion.soltar(), agora = ion.ids(); if (!ficou) Som.pousa(); if (agora.join() !== g.antes.join()) guardar(g.antes); }
    else { const r = cov.soltar(), novo = g.tipo === 'bandeja'; if (novo ? r !== 'fora' : r !== 'nada') guardar(g.antes); }
    avaliar();
  }
  addEventListener('pointerup', e => fim(e, false)); addEventListener('pointercancel', e => fim(e, true)); addEventListener('blur', () => { if (G) fim({ pointerId: G.p }, true); });

  /* ================= teclado e leitor de tela ================= */
  function focos() {
    const F = $('foco'); if (E.tela !== 'jogo' || E.cartao) return; const itens = [];
    if (E.modo === 'ionico') for (const p of ion.pecas) { if (p.saindo || p === ion.mao) continue; const i = Q.IONS[p.id], v = ion.layout.vert, T = ion.layout.T; itens.push({ k: 'p' + p.k, x: p.ax, y: p.ay, w: (v ? T : p.n) * p.au, h: (v ? p.n : T) * p.au, txt: Q.htmlIon(p.id), diz: M(i.nome) + ', carga ' + i.q + (i.sinal > 0 ? ' positiva' : ' negativa') + '. Devolver à bandeja', faz: () => devolver(p), tira: () => devolver(p) }); }
    else {
      for (const a of cov.at) { if (a.saindo) continue; const p = cov.pos(a), e = a.e || { sos: 0 }; itens.push({ k: 'a' + a.k, x: p.x, y: p.y, w: p.r * 2, h: p.r * 2, txt: a.s, diz: M(Q.ATOMOS[a.s].nome) + (e.sos ? ', ' + plural(e.sos, 'elétron sozinho', 'elétrons sozinhos') : ', completo') + (a === cov.sel ? ', escolhido' : ''), faz: () => tocarAtomo(a), tira: () => { guardar(foto()); cov.tirar(a); Som.solta(); avaliar(); } }); }
      cov.li.forEach(l => { const a = cov.pos(l.a), b = cov.pos(l.b), o = Q.ordem(l); itens.push({ k: 'l' + l.a.k + '-' + l.b.k, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, w: 40, h: 40, txt: ['', '–', '=', '≡'][o], diz: 'Ligação ' + ['', 'simples', 'dupla', 'tripla'][o] + ' entre ' + Q.ATOMOS[l.a.s].nome + ' e ' + Q.ATOMOS[l.b.s].nome + '. Dividir mais um par', faz: () => tocarLigacao(l), tira: () => { guardar(foto()); cov.cortar(l); avaliar(); } }); });
    }
    const velho = new Map([...F.children].map(b => [b.dataset.k, b])); for (const i of itens) { let b = velho.get(i.k); if (b) velho.delete(i.k); else { b = document.createElement('button'); b.type = 'button'; b.dataset.k = i.k; F.appendChild(b); } b.style.cssText = 'left:' + i.x + 'px;top:' + i.y + 'px;width:' + i.w + 'px;height:' + i.h + 'px'; if (b.getAttribute('aria-label') !== i.diz) b.setAttribute('aria-label', i.diz); if (!cena && b.innerHTML !== i.txt) b.innerHTML = i.txt; b.onclick = i.faz; b.tira = i.tira; }
    velho.forEach(b => { const tinha = b === document.activeElement; b.remove(); if (tinha && E.teclado) { const o = F.querySelector('button') || $('lista').querySelector('button'); if (o) o.focus({ preventScroll: true }); } });
  }
  setInterval(() => { if (cena && E.teclado && E.modo === 'covalente' && $('foco').contains(document.activeElement)) focos(); }, 220);
  addEventListener('keydown', e => {
    if (['Tab', 'Enter', ' ', 'ArrowLeft', 'ArrowRight'].includes(e.key)) { E.teclado = true; Som.abrir(); }
    if (document.querySelector('dialog[open]')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && e.target !== $('busca')) { e.preventDefault(); desfazer(); return; }
    if ((e.key === 'Delete' || e.key === 'Backspace') && e.target !== $('busca')) { const f = document.activeElement; if (f && f.tira) { e.preventDefault(); f.tira(); } else if (cov.sel && E.modo === 'covalente' && !E.feito) { guardar(foto()); cov.tirar(cov.sel); Som.solta(); avaliar(); } return; }
    if (e.key === 'Escape') { if (G && G.move) { mesa().cancelar(); G = null; corpo.style.cursor = ''; avaliar(); } else if (cov.sel) { cov.escolher(null); falar(''); acordar(); } }
  });
  addEventListener('pointerdown', () => { E.teclado = false; }, true);

  /* ================= painel de desafios ================= */
  const minis = new Map(); let fila = [];
  function abrirPainel() {
    const m = E.modo, P = $('parede'); P.textContent = ''; fila = []; $('t-painel').textContent = m === 'ionico' ? 'Seu painel iônico' : 'Sua vitrine de moléculas'; const n = quantos(m), limpos = N[m].filter(x => S.feitos[m][x.id] === 2).length;
    $('t-conta').textContent = n === 0 ? 'Cada desafio resolvido vira uma peça daqui. Comece por qualquer um.' : n + ' de 24 prontos.' + (limpos ? ' ' + (limpos === 1 ? 'O de borda dourada foi' : 'Os de borda dourada foram') + ' sem dica.' : '');
    N.paineis[m].forEach((nome, k) => {
      const s = document.createElement('section'), h = document.createElement('h3'), f = document.createElement('div'); h.textContent = nome; f.className = 'fila';
      N[m].slice(k * 6, k * 6 + 6).forEach(x => { const b = document.createElement('button'), est = S.feitos[m][x.id]; b.type = 'button'; b.setAttribute('aria-current', String(!E.livre && x.i === E.i)); b.onclick = () => { $('d-painel').close(); entrarNivel(x.i); };
        if (est) { b.className = 'feito' + (est === 2 ? ' limpo' : '') + (x.formula.length > 9 ? ' longo' : ''); b.style.setProperty('--n', x.formula.replace(/\d/g, '.').length); b.innerHTML = '<span>' + Q.html(x.formula) + '</span>'; b.title = M(x.nome); b.setAttribute('aria-label', 'Desafio ' + (x.i + 1) + ', ' + x.nome + ', pronto' + (est === 2 ? ' sem dica' : '')); fila.push([b, m, x]); } else { b.textContent = x.i + 1; b.setAttribute('aria-label', 'Desafio ' + (x.i + 1) + ', por fazer'); } f.appendChild(b); });
      s.append(h, f); P.appendChild(s);
    });
    $('d-painel').showModal(); requestAnimationFrame(pintarMinis);
  }
  /* Uma miniatura por quadro, para a janela abrir na hora. */
  function pintarMinis() {
    if (!cena || !fila.length) return; const [b, m, x] = fila.shift(), k = m + x.id; let c = minis.get(k);
    if (!c) { try { c = m === 'ionico' ? cena.miniIonica(x.ids, 96, 96, 1.5) : cena.miniCovalente(x.alvo.m, 96, 96, 1.5); minis.set(k, c); } catch (_) { return; } }
    b.prepend(c); if (fila.length) requestAnimationFrame(pintarMinis); else acordar();
  }
  function entrarNivel(i) { if (E.modo === 'ionico' && ion.mural) ion.desfazerMural(); abrirNivel(i); }
  $('b-painel').onclick = abrirPainel;

  /* ================= botões gerais ================= */
  document.querySelectorAll('dialog').forEach(d => { d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }); d.querySelector('.fechar').onclick = () => d.close(); });
  document.querySelectorAll('[data-jogar]').forEach(b => { b.onclick = () => { Som.abrir(); entrar(b.dataset.jogar, false); }; });
  document.querySelectorAll('[data-solta]').forEach(b => { b.onclick = () => { Som.abrir(); entrar(b.dataset.solta, true); }; });
  document.querySelectorAll('nav [data-livre]').forEach(b => { b.onclick = () => { const l = b.dataset.livre === 'sim'; if (l !== E.livre) { if (l) abrirLivre(); else { const i = proximoAberto(E.modo, S.ultimo[E.modo]); abrirNivel(i < 0 ? 0 : i); } } }; });
  document.querySelectorAll('#inicio section').forEach(s => { s.addEventListener('pointerenter', () => cena && cena.foco(s.dataset.lado)); s.addEventListener('pointerleave', () => cena && cena.foco('')); s.querySelector('.arte').onclick = () => { Som.abrir(); entrar(s.dataset.lado, false); }; s.querySelector('.arte').style.cursor = 'pointer'; });
  $('b-voltar').onclick = () => { ion.limpar(); cov.limpar(); mostrarTela('inicio'); areas(); };
  const mostraSom = () => { $('b-som').setAttribute('aria-pressed', String(S.som)); Som.ligar(S.som); }; $('b-som').onclick = () => { S.som = !S.som; mostraSom(); salvar(); if (S.som) { Som.abrir(); Som.encaixe(1, 1); } };
  const mostraMov = () => { corpo.classList.toggle('calmo', calmo()); $('o-mov').checked = !calmo(); $('b-mov').hidden = !(S.mov === 'auto' && reduz.matches); acordar(); };
  $('o-mov').onchange = () => { S.mov = $('o-mov').checked ? 'sim' : 'nao'; salvar(); mostraMov(); }; $('b-mov').onclick = () => { S.mov = 'sim'; salvar(); mostraMov(); };
  $('b-ajuda').onclick = () => { $('b-zerar').textContent = 'Apagar meu progresso'; $('b-zerar').hidden = !(quantos('ionico') + quantos('covalente')); $('d-ajuda').showModal(); };
  $('b-zerar').onclick = () => { const b = $('b-zerar'); if (b.textContent !== 'Toque de novo para apagar') { b.textContent = 'Toque de novo para apagar'; return; } S.feitos = { ionico: {}, covalente: {} }; S.ultimo = { ionico: 0, covalente: 0 }; salvar(); b.hidden = true; atualizarInicio(); };
  if (reduz.addEventListener) reduz.addEventListener('change', mostraMov);

  let relogioTam = 0; addEventListener('resize', () => { clearTimeout(relogioTam); relogioTam = setTimeout(() => {
    if (E.tela === 'jogo' && !E.cartao) { if (E.livre) bandejaLivre(); else montarBandeja(E.modo === 'ionico' ? nivel().pecas : nivel().atomos); } areas();
    if (E.cartao) { const A = areaAberta(); if (E.modo === 'ionico' && ion.mural) { const t = ion.mural.t; ion.revelar(A, innerWidth, innerHeight).t = Math.max(t, 2); } else if (cov.revelada) cov.revelada.area = A; } acordar();
  }, 90); });

  /* ================= partida ================= */
  const h = /^#(ionico|covalente)-(livre|\d+)$/.exec(location.hash); /* antes de abrir o início, que limpa o endereço */
  mostraSom(); mostraMov(); atualizarInicio(); mostrarTela('inicio'); areas();
  if (h) { const i = parseInt(h[2], 10); if (h[2] === 'livre') entrar(h[1], true); else if (i >= 1 && i <= 24) entrar(h[1], false, i - 1); }
  if (document.fonts && document.fonts.load) document.fonts.load('700 40px "Plus Jakarta Sans"').then(() => { if (cena) cena.refazLetras(); areas(); }, () => { });
  window.__qc = { E, S, cena, ion, cov, avaliar, abrirNivel, entrar, areas };
})();
