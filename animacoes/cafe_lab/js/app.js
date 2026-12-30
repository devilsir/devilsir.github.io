/* Café Lab: liga o modelo (quimica.js) à cena (cena.js) e aos controles. */
(function () {
  'use strict';
  const Q = window.Quimica, C = window.Cena, De = window.Desafios, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const LUGARES = ['preparo', 'diluir', 'titular', 'desafios'], RITMO = 20, CHAVE = 'cafe-lab:v1', D = C.D;
  const guardado = (() => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (_) { return {}; } })(), menos = matchMedia('(prefers-reduced-motion: reduce)');
  const G = { som: guardado.som !== false, mov: guardado.mov === undefined ? !menos.matches : !!guardado.mov, leve: !!guardado.leve, recorde: guardado.recorde || 0, escolheu: guardado.mov !== undefined, girou: !!guardado.girou };
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ som: G.som, leve: G.leve, recorde: G.recorde, girou: G.girou, ...(G.escolheu ? { mov: G.mov } : {}) })); } catch (_) { /* navegação privada */ } };

  /* ---------- Números em português ---------- */
  const f = (v, c = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: c }), fx = (v, c) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  const cien = (v, c = 2) => { if (!(v > 0)) return '0'; let e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e); if (m >= 10 - 0.5 * Math.pow(10, -c)) { m = 1; e++; } return e >= -1 && e < 3 ? f(v, c + 1) : fx(m, c) + '\u00a0×\u00a010<sup>' + String(e).replace('-', '−') + '</sup>'; };
  const tempo = s => { s = Math.round(s); const m = Math.floor(s / 60); return m ? m + ' min' + (s % 60 ? ' ' + s % 60 + ' s' : '') : s + ' s'; };
  const por = (el, t) => { if (el._t !== t) { el._t = t; el.innerHTML = t; } };

  /* ---------- Estado ---------- */
  const receita = o => ({ cafe: 15, moagem: 2, coador: 'papel', agua: 250, temp: 94, acucar: 0, ...o });
  const S = {
    lugar: 'preparo', soluto: 'cafeina', quem: 0, comparar: false, rec: [receita(), receita({ temp: 20 })], p: [Q.novoPreparo(), Q.novoPreparo()], dose: { cafe: 5, acucar: 10 },
    dil: { C1: 40, V1: 100, V2: 100, visto: 100, un: 'g' }, tit: null, quiz: null, tarefa: null, ajuste: null, visitou: {}
  };
  const lados = () => S.comparar ? [0, 1] : [0], R = () => S.rec[S.quem], P = () => S.p[S.quem];
  const amostra = () => ({ Va: 25, Mb: 0.002, ind: S.tit ? S.tit.ind : 'fenol', Vb: 0, Ca: Q.novaAmostra(), aberta: false, fim: null, pontos: [], virou: false });
  S.tit = amostra();

  /* ---------- Ajustes: cada ficha da barra abre um só controle ---------- */
  const comecou = () => P().comecou, travada = 'Já caiu água no pó. Recomece para trocar.';
  const pusAcucar = v => v === 0 ? 'Sem açúcar.' : `São ${f(v / Q.MOLAR.sacarose, 3)} mol de sacarose.`;
  const AJUSTES = {
    cafe: { nome: 'Café', min: 0, max: 40, un: 'g', le: () => comecou() ? S.dose.cafe : R().cafe, por: v => { if (comecou()) S.dose.cafe = v; else R().cafe = v; }, fala: v => v === 0 ? 'Sem pó, o coador sai e a água cai direto na jarra.' : `${f(v)} g de pó trazem ${f(v * Q.CAFEINA_NO_PO)} mg de cafeína.`, acao: v => comecou() && v > 0 ? [`Pôr mais ${f(v)} g de pó`, () => acrescentar('cafe', v)] : null },
    moagem: { nome: 'Moagem', opcoes: () => Q.MOAGENS.map((m, i) => [i, m.nome]), le: () => R().moagem, por: v => { R().moagem = v; }, fala: v => comecou() ? travada : Q.MOAGENS[v].fala, trava: comecou },
    coador: { nome: 'Coador', opcoes: () => Object.entries(Q.COADORES).map(([k, c]) => [k, c.nome]), le: () => R().coador, por: v => { R().coador = v; }, fala: v => comecou() ? travada : Q.COADORES[v].fala, trava: comecou },
    agua: { nome: 'Água', min: 50, max: 400, passo: 10, un: 'mL', le: () => R().agua, por: v => { R().agua = v; }, fala: v => R().cafe > 0 ? `O pó vai segurar perto de ${f(R().cafe * Q.MOAGENS[R().moagem].segura)} mL.` : 'Toda a água vai para a jarra.' },
    temp: { nome: 'Temperatura da água', min: 5, max: 100, un: '°C', le: () => R().temp, por: v => { R().temp = v; }, fala: v => v < 30 ? 'Água fria extrai devagar. O café gelado leva horas por isso.' : v < 80 ? 'Morna: extrai menos e passa um pouco mais devagar.' : 'Quente: extrai depressa e corre fácil pelo pó.' },
    acucar: { nome: 'Açúcar', min: 0, max: 120, un: 'g', le: () => comecou() ? S.dose.acucar : R().acucar, por: v => { if (comecou()) S.dose.acucar = v; else R().acucar = v; }, fala: pusAcucar, acao: v => comecou() && v > 0 ? [`Pôr ${f(v)} g de açúcar`, () => acrescentar('acucar', v)] : null },
    c1: { nome: 'Concentração inicial', min: 5, max: 60, le: () => S.dil.C1, por: v => { S.dil.C1 = v; }, mostra: v => conc(v), fala: () => 'É o café concentrado do copo 1.' },
    v1: { nome: 'Volume inicial', min: 25, max: 250, passo: 5, un: 'mL', le: () => S.dil.V1, por: v => { S.dil.V1 = v; if (S.dil.V2 < v) S.dil.V2 = v; }, fala: () => 'Quanto concentrado vai para o copo 2 antes da água.' },
    c2: { nome: 'Concentração desejada', min: () => S.dil.C1 * S.dil.V1 / Q.CAPACIDADE, max: () => S.dil.C1, passo: 0.1, le: () => Q.diluir(S.dil).C2, por: v => { S.dil.V2 = Q.limitar(S.dil.C1 * S.dil.V1 / v, S.dil.V1, Q.CAPACIDADE); }, mostra: v => conc(v), fala: () => `Para isso, o volume final é ${f(S.dil.V2)} mL.` },
    v2: { nome: 'Volume final', min: () => S.dil.V1, max: Q.CAPACIDADE, passo: 5, un: 'mL', le: () => S.dil.V2, por: v => { S.dil.V2 = v; }, fala: () => S.dil.V2 > S.dil.V1 ? `São ${f(S.dil.V2 - S.dil.V1)} mL de água por cima dos ${f(S.dil.V1)} mL de café.` : 'Arraste para juntar água.' },
    va: { nome: 'Volume da amostra', min: 10, max: 25, un: 'mL', le: () => S.tit.Va, por: v => { S.tit.Va = v; }, fala: () => S.tit.Vb > 0 ? 'A titulação já começou. Pegue outra amostra para mudar.' : 'Quanto ácido vai para o frasco.', trava: () => S.tit.Vb > 0 },
    mb: { nome: 'Concentração do NaOH', min: 0.0015, max: 0.005, passo: 0.0005, le: () => S.tit.Mb, por: v => { S.tit.Mb = v; }, mostra: v => fx(v, 4) + ' mol/L', fala: () => S.tit.Vb > 0 ? 'A titulação já começou. Pegue outra amostra para mudar.' : 'Base mais diluída gasta mais volume e dá uma leitura mais fina.', trava: () => S.tit.Vb > 0 },
    ind: { nome: 'Indicador', opcoes: () => Object.entries(Q.INDICADORES).map(([k, i]) => [k, i.nome]), le: () => S.tit.ind, por: v => { S.tit.ind = v; S.tit.virou = Q.viragem(v, pHAgora()) > 0.3; }, fala: v => Q.INDICADORES[v].fala }
  };
  const conc = v => S.dil.un === 'g' ? f(v, v < 10 ? 1 : v % 1 > 0.05 ? 1 : 0) + ' g/L' : cien(Q.molar(v)) + ' mol/L', num = (a, v) => typeof a === 'function' ? a() : a;
  const texto = (a, v) => a.opcoes ? a.opcoes().find(o => o[0] === v)[1] : a.mostra ? a.mostra(v) : f(v) + ' ' + a.un;

  const caixa = $('#ajuste'), faixa = $('#aj-faixa');
  function abrir(nome, foco) {
    const b = $(`[data-ajuste=${nome}]`), a = AJUSTES[nome]; if (S.ajuste === nome) return fechar(true); fechar(); S.ajuste = nome; b.setAttribute('aria-expanded', 'true'); $('#aj-nome').textContent = a.nome;
    faixa.hidden = $('#aj-valor').hidden = !!a.opcoes; const op = $('#aj-opcoes'); op.replaceChildren(); caixa.hidden = false; caixa.style.animation = 'none'; void caixa.offsetWidth; caixa.style.animation = '';
    if (a.opcoes) a.opcoes().forEach(([v, t]) => { const o = document.createElement('button'); o.type = 'button'; o.setAttribute('role', 'radio'); o.textContent = t; o._v = v; o.onclick = () => { if (a.trava && a.trava()) return; a.por(v); Som.toque(); pintarAjuste(); mudou(); o.focus(); }; op.append(o); });
    pintarAjuste(); posicionar(b); if (foco !== false) (a.opcoes ? op.querySelector('[aria-checked=true]') : faixa).focus({ preventScroll: true });
  }
  function pintarAjuste() {
    if (!S.ajuste) return; const a = AJUSTES[S.ajuste], v = a.le(), travado = !!(a.trava && a.trava());
    if (a.opcoes) $$('#aj-opcoes button').forEach(o => { const s = o._v === v; o.setAttribute('aria-checked', s); o.tabIndex = s ? 0 : -1; o.disabled = travado && !s; });
    else { const mi = num(a.min), ma = num(a.max); faixa.min = mi; faixa.max = ma; faixa.step = a.passo && S.ajuste !== 'c2' ? a.passo : S.ajuste === 'c2' ? 'any' : 1; if (document.activeElement !== faixa || Math.abs(Number(faixa.value) - v) > 1e-9) faixa.value = v; faixa.disabled = travado; faixa.style.setProperty('--p', (ma > mi ? (v - mi) / (ma - mi) * 100 : 0) + '%'); const t = texto(a, v); por($('#aj-valor'), t); faixa.setAttribute('aria-valuetext', t.replace(/<[^>]+>/g, '')); }
    por($('#aj-fala'), a.fala(v)); let ac = a.acao && a.acao(v); if (travado && S.lugar === 'preparo') ac = ['Recomeçar', recomecar]; if (travado && S.lugar === 'titular') ac = ['Pegar outra amostra', outraAmostra]; const b = $('#aj-acao'); b.hidden = !ac; if (ac) { b.textContent = ac[0]; b.onclick = () => { ac[1](); pintarAjuste(); mudou(); }; }
  }
  function posicionar(b) { const r = b.getBoundingClientRect(), g = $('#barra').getBoundingClientRect(), w = caixa.offsetWidth; caixa.style.left = Q.limitar(r.left + r.width / 2 - w / 2, 12, Math.max(12, document.documentElement.clientWidth - w - 12)) + 'px'; caixa.style.bottom = Math.max(12, innerHeight - g.top + 10) + 'px'; caixa.style.maxHeight = Math.max(160, g.top - 20) + 'px'; caixa.style.overflowY = 'auto'; }
  function fechar(foco) { if (!S.ajuste) return; const b = $(`[data-ajuste=${S.ajuste}]`); b.setAttribute('aria-expanded', 'false'); S.ajuste = null; caixa.hidden = true; if (foco) b.focus({ preventScroll: true }); }
  $$('[data-ajuste]').forEach(b => { b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false'); b.onclick = () => abrir(b.dataset.ajuste); });
  faixa.addEventListener('input', () => { const a = AJUSTES[S.ajuste]; if (!a) return; a.por(Number(faixa.value)); pintarAjuste(); mudou(); });
  $('#aj-opcoes').addEventListener('keydown', e => { const l = $$('#aj-opcoes button:not(:disabled)'), i = l.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d && i >= 0) { e.preventDefault(); l[(i + d + l.length) % l.length].click(); } });
  addEventListener('pointerdown', e => { Som.abrir(); if (S.ajuste && !caixa.contains(e.target) && !e.target.closest('[data-ajuste]')) fechar(); }, true);
  addEventListener('keydown', e => { Som.abrir(); if (e.key === 'Escape' && S.ajuste) { e.preventDefault(); fechar(true); } });

  /* ---------- Preparo ---------- */
  function passar() {
    lados().forEach(i => { const p = S.p[i], r = S.rec[i]; if (!p.comecou) { p.coador = r.coador; Q.porCafe(p, r.moagem, r.cafe); Q.porAcucar(p, r.acucar); } Q.despejar(p, r.agua, r.temp); });
    if (S.ajuste) fechar(); mudou();
  }
  function acrescentar(tipo, g) { const i = S.quem, p = S.p[i]; if (tipo === 'cafe') Q.porCafe(p, S.rec[i].moagem, Math.min(g, Math.max(0, 60 - Q.leitura(p).po))); else Q.porAcucar(p, g); C.salpicar(i, tipo); }
  function recomecar() { const i = S.p.map(p => p.mexer); S.p = [Q.novoPreparo(), Q.novoPreparo()]; S.p.forEach((p, k) => { p.mexer = i[k] && S.rec[k].acucar > 0; }); C.anim.marcaH = [0, 0]; Som.toque(); if (S.tarefa && S.tarefa.lugar === 'preparo') S.tarefa.nota = null; mudou(); }
  $('#b-passar').onclick = passar; $('#b-recomecar').onclick = recomecar;
  $('#b-mexer').onclick = () => { const v = !lados().some(i => S.p[i].mexer); (S.comparar ? [S.quem] : [0]).forEach(i => { S.p[i].mexer = S.comparar ? !S.p[i].mexer : v; }); mudou(); };
  $('#b-comparar').onclick = () => { S.comparar = !S.comparar; if (!S.comparar) S.quem = 0; fechar(); mudou(); medirVao(false); };
  const escolher = i => { if (S.quem === i) return; S.quem = i; Som.toque(); if (S.ajuste) { pintarAjuste(); } mudou(); };
  $$('[data-quem]').forEach(b => { b.onclick = () => escolher(Number(b.dataset.quem)); });
  $$('[data-soluto]').forEach(b => { b.onclick = () => { S.soluto = b.dataset.soluto; mudou(); }; });

  const dado = l => S.soluto === 'cafeina' ? { n: f(l.cafeina.C * 1000), un: 'mg/L', m: fx(l.cafeina.g * 1000, l.cafeina.g < 0.01 ? 1 : 0) + ' mg', de: 'de cafeína', mol: l.cafeina.M } : { n: f(l.sacarose.C, l.sacarose.C < 100 ? 1 : 0), un: 'g/L', m: f(l.sacarose.g, 1) + ' g', de: 'de açúcar dissolvido', mol: l.sacarose.M };
  const fracao = (d, l) => `<div class="fracao"><div><p>${d.m} <small>${d.de}</small></p><p>${fx(l.L, 3)} L <small>de bebida</small></p></div></div>`;
  const resumo = r => r.cafe > 0 ? `${Q.MOAGENS[r.moagem].nome}, ${Q.COADORES[r.coador].nome.toLowerCase()}, ${r.temp} °C` : `Sem pó, ${r.temp} °C`;
  function pintarPreparo() {
    const l = S.p.map(Q.leitura), cx = $('#contas-preparo');
    if (S.comparar) {
      if (cx._modo !== 2) { cx._modo = 2; cx.className = 'dupla'; cx._t = ''; cx.innerHTML = [0, 1].map(i => `<section data-i="${i}"><h3></h3><p class="numero"></p><div></div></section>`).join(''); cx.querySelectorAll('section').forEach((s, i) => { s.onclick = () => escolher(i); }); }
      cx.querySelectorAll('section').forEach((s, i) => { const d = dado(l[i]); s.toggleAttribute('data-ativo', S.quem === i); por(s.children[0], `<b>${'AB'[i]}</b> <span>${resumo(S.rec[i])}</span>`); por(s.children[1], l[i].L > 0 ? `${d.n}<span>${d.un}</span>` : `0<span>${d.un}</span>`); por(s.children[2], l[i].L > 0 ? fracao(d, l[i]) : ''); });
    } else {
      if (cx._modo !== 1) { cx._modo = 1; cx.className = ''; cx.innerHTML = '<div class="conta-grande"><p class="numero"></p><div></div></div>'; }
      const d = dado(l[0]), g = cx.firstChild; if (l[0].L > 0) { por(g.children[0], `${d.n}<span>${d.un}</span>`); por(g.children[1], fracao(d, l[0])); } else { por(g.children[0], S.soluto === 'cafeina' ? `${f(S.rec[0].cafe * Q.CAFEINA_NO_PO)}<span>mg de cafeína no pó</span>` : `${f(S.rec[0].acucar)}<span>g de açúcar na jarra</span>`); por(g.children[1], ''); }
    }
    por($('#fala-preparo'), S.comparar ? falaDupla(l) : falaPreparo(S.p[0], l[0], S.rec[0]));
  }
  const passando = (p, l) => p.fila.length > 0 || (l.livre > 0.05 && l.po > 0);
  function falaPreparo(p, l, r) {
    if (!p.comecou) { if (S.soluto === 'sacarose' && !r.acucar) return 'Ponha açúcar na barra para ver a concentração dele.'; if (r.cafe > 0) return 'Passe a água para ver quanto ela leva e a que concentração chega.'; return r.acucar ? 'Sem pó, a água cai direto na jarra e dissolve o açúcar.' : 'Sem pó e sem açúcar, sai só água.'; }
    if (passando(p, l)) return l.po > 0 ? `A água leva o que se dissolve. O ${Q.COADORES[p.coador].nome.toLowerCase().replace(' duplo', '')} segura o pó.` : 'A água cai direto na jarra.';
    if (l.saturada) return `A água a ${f(l.T)} °C já está saturada. Sobram <b>${f(l.solido, 1)} g</b> de açúcar no fundo.`;
    if (l.solido > 0.02) { const t = Q.tempoParaDissolver(p); return p.mexer ? 'Mexer traz água nova até os cristais. O açúcar some depressa.' : `Parado, o açúcar demora: faltam uns <b>${tempo(Math.max(5, Math.round(t / 5) * 5))}</b>. Mexendo, um quarto disso.`; }
    if (S.soluto === 'sacarose') return l.acucar > 0 ? `Todo o açúcar dissolveu. São <b>${cien(l.sacarose.M)} mol/L</b> de sacarose.` : 'Não há açúcar nesta bebida.';
    if (l.po > 0) return `A água levou <b>${f(l.fracao * 100)}%</b> da cafeína em ${tempo(p.tempoCoagem)}. O pó ficou com ${f(l.presa)} mL dela.${p.cheia ? ' A jarra encheu e a água parou.' : ''}`;
    return p.cheia ? 'A jarra encheu e a água parou.' : `A bebida está a ${f(l.T)} °C.`;
  }
  function falaDupla(l) {
    if (S.p.some((p, i) => passando(p, l[i]))) return 'Mesma mesa, mesmo tempo. Compare a cor das duas manchas de luz.'; if (!S.p.every(p => p.comecou)) return 'Mude só uma coisa entre A e B. Assim a diferença no resultado vem dela.';
    const v = l.map(x => S.soluto === 'cafeina' ? x.cafeina.C : x.sacarose.C), [a, b] = v; if (!(a > 0) || !(b > 0)) return S.soluto === 'cafeina' ? 'Só dá para comparar a cafeína quando os dois têm pó.' : 'Só dá para comparar o açúcar quando os dois têm açúcar.'; const k = Math.max(a, b) / Math.min(a, b), m = a > b ? 'A' : 'B'; return k < 1.04 ? 'Os dois têm praticamente a mesma concentração.' : `${m} tem <b>${f(k, k < 10 ? 1 : 0)} vezes</b> a concentração de ${m === 'A' ? 'B' : 'A'}.`;
  }

  /* ---------- Diluição ---------- */
  $$('[data-unidade]').forEach(b => { b.onclick = () => { S.dil.un = b.dataset.unidade; pintarAjuste(); mudou(); }; });
  const escondeC2 = () => S.tarefa && S.tarefa.lugar === 'diluir' && !S.tarefa.nota;
  function pintarDiluir() {
    const d = Q.diluir(S.dil), oc = escondeC2(), mol = S.dil.un === 'mol'; por($('#dil-c2'), oc ? '?' : mol ? cien(Q.molar(d.C2)) : f(d.C2, 1)); por($('#dil-un'), mol ? 'mol/L' : 'g/L'); $('.folha[data-de=diluir] .numero').style.fontSize = mol ? 'clamp(2.1rem, 3.7vw, 3.1rem)' : '';
    const X = v => 40 + v / 500 * 372, Y = c => 188 - c / 60 * 172, cor = c => { const a = Q.absorcaoCafe(c), g = k => Math.round(255 * Math.pow(Math.exp(-a[k] * 0.55) * [1, 0.95, 0.85][k], 1 / 2.2)); return `rgb(${g(0)} ${g(1)} ${g(2)})`; };
    por($('#areas'), `<title id="areas-t">Dois retângulos de mesma área: concentração na altura, volume na largura</title>
      ${oc ? '' : `<rect x="40" y="${Y(d.C2)}" width="${X(d.V2) - 40}" height="${188 - Y(d.C2)}" rx="3" fill="${cor(d.C2)}" stroke="none"/>`}
      <rect x="40" y="${Y(d.C1)}" width="${X(d.V1) - 40}" height="${188 - Y(d.C1)}" rx="3" fill="${cor(d.C1)}" fill-opacity="${d.V2 > d.V1 ? 0.42 : 1}" stroke="#f4ecd9" stroke-opacity=".75" stroke-width="1.4" ${d.V2 > d.V1 ? 'stroke-dasharray="4 4"' : ''}/>
      <path d="M40 8V188H414" stroke="#cbc2a8" stroke-width="1.4"/><text x="40" y="207">0</text><text x="${X(d.V2)}" y="207" text-anchor="middle" class="forte-t">${f(d.V2)} mL</text>${d.V2 - d.V1 > 90 ? `<text x="${X(d.V1)}" y="207" text-anchor="middle">${f(d.V1)}</text>` : ''}
      <text x="32" y="${Y(d.C1) + 4}" text-anchor="end">${f(d.C1)}</text>${oc || Y(d.C2) - Y(d.C1) < 15 ? '' : `<text x="32" y="${Y(d.C2) + 4}" text-anchor="end" class="forte-t">${f(d.C2, 1)}</text>`}`);
    const dif = d.V2 > d.V1; por($('#fala-diluir'), oc ? 'Junte água até achar que chegou. A resposta só aparece quando você conferir.' : dif ? `A área dos dois retângulos é a mesma: <b>${mol ? cien(d.mol) + ' mol de cafeína' : f(d.g, 1) + ' g de café'}</b>. Só mudou o espaço.` : 'Os dois copos estão iguais. Aumente V₂ para juntar água no segundo.');
    $$('[data-unidade]').forEach(b => b.setAttribute('aria-pressed', b.dataset.unidade === S.dil.un));
  }

  /* ---------- Titulação ---------- */
  const pHAgora = () => Q.pH(S.tit.Va, S.tit.Vb, S.tit.Mb, S.tit.Ca);
  function pingar(mL) {
    const t = S.tit, antes = t.Vb; if (t.fim) return; t.Vb = Math.min(Q.BURETA, t.Vb + mL); if (t.Vb >= Q.BURETA) t.aberta = false; const ph = pHAgora(), u = t.pontos[t.pontos.length - 1];
    if (!u) t.pontos.push([0, Q.pH(t.Va, 0, t.Mb, t.Ca)]); if (!u || t.Vb - u[0] > 0.12 || Math.abs(ph - u[1]) > 0.12) t.pontos.push([t.Vb, ph]); const v = Q.viragem(t.ind, ph) > 0.3; if (v && !t.virou && antes > 0) Som.viragem(); t.virou = v;
  }
  function gota() { if (S.tit.fim || S.tit.Vb >= Q.BURETA) return; pingar(Q.GOTA); D.tit.pingar = (D.tit.pingar || 0) + 1; if (!G.mov) Som.gota(); mudou(); }
  function final() { const t = S.tit; if (t.fim) return outraAmostra(); t.aberta = false; t.fim = { Vb: t.Vb, Ca: t.Mb * t.Vb / t.Va }; t.fim.erro = t.fim.Ca / t.Ca - 1; if (Math.abs(t.fim.erro) < 0.04) Som.acerto(); else Som.erro(); fechar(); mudou(); }
  function outraAmostra() { const { Va, Mb } = S.tit; S.tit = { ...amostra(), Va, Mb }; if (S.tarefa && S.tarefa.lugar === 'titular') S.tarefa.nota = null; mudou(); }
  $('#b-gota').onclick = gota; $('#b-torneira').onclick = () => { if (S.tit.fim) return; S.tit.aberta = !S.tit.aberta; mudou(); }; $('#b-final').onclick = final; $('#b-amostra').onclick = outraAmostra;
  function pintarTitular() {
    const t = S.tit, ph = pHAgora(), X = v => 34 + v / Q.BURETA * 378, Y = p => 206 - p / 14 * 196, i = Q.INDICADORES[t.ind], rgb = a => `rgb(${a.map((s, k) => Math.round(214 * Math.pow(Math.exp(-s * 0.62) * [1, 0.98, 0.94][k], 1 / 2.2))).join(' ')})`;
    por($('#tit-ph'), fx(ph, 2)); const pts = t.pontos.length ? [...t.pontos, [t.Vb, ph]] : [[0, ph]];
    por($('#curva'), `<title id="curva-t">pH medido conforme a base entra</title>
      ${[0, 1, 2, 3, 4, 5].map(k => { const p = (k + 0.5) / 6, h = (Y(i.de) - Y(i.ate)) / 6; return `<rect x="34" y="${(Y(i.de) - (k + 1) * h).toFixed(2)}" width="378" height="${(h + 0.4).toFixed(2)}" fill="${rgb(i.acido.map((a, c) => a + (i.base[c] - a) * p))}" stroke="none"/>`; }).join('')}<text x="406" y="${(Y(i.de) + Y(i.ate)) / 2 + 4}" text-anchor="end" style="fill:#23130b">viragem</text>
      <path d="M34 8V206H414" stroke="#cbc2a8" stroke-width="1.4"/><text x="27" y="${Y(7) + 4}" text-anchor="end">7</text><text x="27" y="${Y(14) + 8}" text-anchor="end">14</text><text x="27" y="210" text-anchor="end">0</text>${[5, 10, 15, 20, 25].map(v => `<text x="${X(v)}" y="225" text-anchor="middle">${v}${v === 25 ? ' mL' : ''}</text>`).join('')}
      <path d="M${pts.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L')}" stroke="#f4ecd9" stroke-width="2.6"/>${t.fim ? `<path d="M${X(t.fim.Vb)} 8V206" stroke="#f4ecd9" stroke-dasharray="3 5"/>` : ''}<circle cx="${X(t.Vb)}" cy="${Y(ph)}" r="5.5" fill="#f4ecd9" stroke="none"/>`);
    const v = Q.viragem(t.ind, ph), nome = i.nome; let s;
    if (t.fim) { const e = t.fim.erro * 100; s = t.Vb < 0.01 ? 'Ainda não saiu base da bureta, então a conta dá zero. Pegue outra amostra e tente de novo.' : `Sua conta deu <b>${cien(t.fim.Ca)} mol/L</b>. O valor real é ${cien(t.Ca)}: erro de <b>${f(Math.abs(e), 1)}%</b>${Math.abs(e) < 4 ? '. Muito bom.' : e > 0 ? ', porque passou base demais.' : t.ind === 'metila' ? ', porque este indicador vira antes da equivalência.' : ', porque parou cedo.'}`; }
    else if (t.Vb >= Q.BURETA) s = 'A bureta esvaziou. Pegue outra amostra.';
    else if (t.Vb === 0) s = t.ind === 'metila' ? 'Nesta amostra, o alaranjado de metila já começa no meio da faixa. Será que ele serve?' : `Esta amostra tem um ácido em concentração desconhecida. Abra a torneira e feche quando a ${t.ind === 'fenol' ? 'cor rosa ficar' : 'cor mudar'}.`;
    else s = v < 0.02 ? 'A base neutraliza o ácido. O indicador ainda não mudou.' : v < 0.6 ? `${nome} está virando. Vá gota a gota.` : 'A cor já virou. Se passar daqui, sobra base e a conta erra para cima.';
    por($('#fala-titular'), s);
  }

  /* ---------- A conta, passo a passo ---------- */
  const sec = (t, eq, tx) => `<section><h3>${t}</h3><p class="eq">${eq}</p>${tx ? `<p>${tx}</p>` : ''}</section>`;
  function conta() {
    let h = '';
    if (S.lugar === 'preparo') {
      const i = S.quem, l = Q.leitura(S.p[i]), nome = S.comparar ? ` no preparo ${'AB'[i]}` : ''; if (!(l.L > 0)) h = '<p>Passe a água primeiro. A conta usa a bebida que está na jarra.</p>';
      else { const bloco = (s, M, n, un) => sec(`Concentração de ${n}${nome}`, `C = m ÷ V = ${un === 'mg' ? f(s.g * 1000, 1) + ' mg' : f(s.g, 2) + ' g'} ÷ ${fx(l.L, 3)} L = ${un === 'mg' ? f(s.C * 1000) + ' mg/L' : f(s.C, 1) + ' g/L'}`, 'Quanto soluto existe em cada litro da bebida.') + sec('Em mols', `n = m ÷ M = ${f(s.g, 4)} g ÷ ${f(M, 2)} g/mol = ${cien(s.n)} mol`, 'A massa molar transforma grama em mol.') + sec('Concentração molar', `n ÷ V = ${cien(s.n)} ÷ ${fx(l.L, 3)} = ${cien(s.M)} mol/L`);
        if (l.cafeina.g > 0) h += bloco(l.cafeina, Q.MOLAR.cafeina, 'cafeína', 'mg'); if (l.sacarose.g > 0) h += bloco(l.sacarose, Q.MOLAR.sacarose, 'açúcar', 'g'); if (l.cafeina.n > 0 && l.sacarose.n > 0) h += sec('Comparando os dois', `${f(l.sacarose.n / l.cafeina.n)} moléculas de sacarose para cada uma de cafeína`); if (!h) h = '<p>A jarra só tem água. Ponha café ou açúcar para ter o que calcular.</p>'; }
    } else if (S.lugar === 'diluir') {
      const d = Q.diluir(S.dil); h = escondeC2() ? '<p>Confira o desafio primeiro. Depois a conta aparece aqui.</p>' : sec('O soluto não muda', `m = C₁ × V₁ = ${f(d.C1)} g/L × ${fx(d.V1 / 1000, 3)} L = ${f(d.g, 2)} g`, 'É a massa de café que saiu do concentrado.') + sec('O volume aumenta', `V₂ = ${f(d.V1)} mL + ${f(d.agua)} mL de água = ${f(d.V2)} mL`) + sec('Concentração final', `C₂ = C₁ × V₁ ÷ V₂ = ${f(d.g, 2)} g ÷ ${fx(d.V2 / 1000, 3)} L = ${f(d.C2, 1)} g/L`, `O volume ficou ${f(d.V2 / d.V1, 2)} vezes maior, então a concentração ficou ${f(d.V2 / d.V1, 2)} vezes menor.`) + sec('Em mol/L de cafeína', `${f(d.C2, 1)} g/L × 0,0314 ÷ ${f(Q.MOLAR.cafeina, 2)} g/mol = ${cien(Q.molar(d.C2))} mol/L`, 'O café solúvel tem 3,14% de cafeína.');
    } else if (S.lugar === 'titular') {
      const t = S.tit, V = t.Va + t.Vb, Vb = t.fim ? t.fim.Vb : t.Vb, nb = t.Mb * Vb / 1000; h = sec('A reação', 'HA + OH<sup>−</sup> → A<sup>−</sup> + H<sub>2</sub>O', 'Cada mol de NaOH neutraliza um mol do ácido. HA é o ácido clorogênico.') + sec('Mols de base que saíram', `n = C<sub>b</sub> × V<sub>b</sub> = ${fx(t.Mb, 4)} mol/L × ${fx(Vb / 1000, 5)} L = ${cien(nb)} mol`);
      h += t.fim ? sec('Concentração do ácido', `C<sub>a</sub> = n ÷ V<sub>a</sub> = ${cien(nb)} ÷ ${fx(t.Va / 1000, 3)} L = ${cien(t.fim.Ca)} mol/L`, 'No ponto final, os mols de base são iguais aos de ácido que havia na amostra.') : sec('Concentração do ácido', `C<sub>a</sub> = n ÷ V<sub>a</sub> = ?`, 'Só vale no ponto final, quando os mols de base igualam os de ácido. Marque o ponto final para ver o resultado.');
      h += sec('De onde vem o pH', `pH = −log [H<sub>3</sub>O<sup>+</sup>] = ${fx(pHAgora(), 2)}`, `O frasco tem ${f(V, 2)} mL. O programa acha o pH em que as cargas se equilibram: [H<sub>3</sub>O<sup>+</sup>] + [Na<sup>+</sup>] = [A<sup>−</sup>] + [OH<sup>−</sup>], com pK<sub>a</sub> 3,59.`);
    }
    $('#conta-corpo').innerHTML = `<div class="passos">${h}</div>`; janela($('#d-conta'));
  }
  $$('.ver-conta').forEach(b => { b.onclick = conta; });
  const janela = d => { fechar(); d.showModal(); d.querySelector('.fechar').focus(); };
  $$('dialog').forEach(d => { d.querySelector('.fechar').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }); });

  /* ---------- Desafios ---------- */
  function novaRodada() { S.quiz = { lista: De.rodada(), i: 0, certas: 0, resp: false }; S.tarefa = null; pintarQuiz(true); }
  function pintarQuiz(foco) {
    const z = S.quiz, q = z.lista[z.i], cx = $('#q-opcoes'), bt = $('#q-seguir'); cx.replaceChildren(); por($('#q-volta'), ''); z.resp = false;
    if (!q) { const n = z.lista.length, novo = z.certas > G.recorde; if (novo) { G.recorde = z.certas; salvar(); } por($('#q-passo'), novo && z.certas ? 'Seu melhor resultado até agora' : `Seu melhor resultado: ${G.recorde} de ${n}`); por($('#q-texto'), `Você acertou ${z.certas} de ${n}.`); por($('#q-volta'), z.certas === n ? 'Tudo certo. Outra rodada traz perguntas e números novos.' : 'Outra rodada traz perguntas e números novos.'); bt.textContent = 'Jogar outra rodada'; bt.disabled = false; return; }
    por($('#q-passo'), `${z.i + 1} de ${z.lista.length}${z.i ? ` · ${z.certas} ${z.certas === 1 ? 'certa' : 'certas'}` : ''}`); por($('#q-texto'), q.texto); bt.textContent = q.tipo === 'bancada' ? 'Ir para a bancada' : 'Conferir'; bt.disabled = false;
    if (q.tipo === 'escolha') q.opcoes.forEach(o => { const l = document.createElement('label'), r = document.createElement('input'); r.type = 'radio'; r.name = 'q'; r.value = o; l.append(r, o); cx.append(l); });
    if (q.tipo === 'conta') { const l = document.createElement('div'); l.className = 'campo'; l.innerHTML = `<input type="text" id="q-num" inputmode="decimal" autocomplete="off" aria-label="Sua resposta em ${q.un}"><span>${q.un}</span>`; cx.append(l); }
    if (foco) { const a = cx.querySelector('input[type=text]'); if (a && matchMedia('(pointer: fine)').matches) a.focus({ preventScroll: true }); else $('#q-texto').focus({ preventScroll: true }); }
  }
  $('#q-form').addEventListener('submit', e => {
    e.preventDefault(); const z = S.quiz, q = z.lista[z.i]; if (!q) return novaRodada(); if (z.resp) { z.i++; return pintarQuiz(true); } let ok;
    if (q.tipo === 'bancada') return irTarefa(q);
    if (q.tipo === 'escolha') { const m = $('#q-opcoes input:checked'); if (!m) return por($('#q-volta'), 'Escolha uma opção para conferir.'); ok = m.value === q.certa; $$('#q-opcoes input').forEach(i => { i.disabled = true; if (i.value === q.certa) i.parentElement.dataset.certa = ''; else if (i === m) i.parentElement.dataset.errada = ''; }); por($('#q-volta'), `<b>${ok ? 'Certo.' : 'Não é essa.'}</b> ${q.ideia}`); }
    else { const c = $('#q-num'), v = De.numero(c.value); if (!Number.isFinite(v)) return por($('#q-volta'), 'Escreva um número, por exemplo 12,5.'); ok = Math.abs(v - q.valor) <= Math.abs(q.valor) * 0.02 + 1e-9; c.disabled = true; por($('#q-volta'), `<b>${ok ? 'Certo.' : `A resposta é ${De.br(q.valor, 4)} ${q.un}.`}</b> ${q.dica}.`.replace(/\.\.$/, '.')); }
    responder(ok); $('#q-seguir').textContent = z.i + 1 < z.lista.length ? 'Próximo' : 'Ver resultado'; $('#q-seguir').focus({ preventScroll: true });
  });
  function responder(ok) { const z = S.quiz; z.resp = true; if (ok) z.certas++; if (ok) Som.acerto(); else Som.erro(); }
  function irTarefa(q) {
    S.tarefa = q; q.nota = null;
    if (q.lugar === 'diluir') Object.assign(S.dil, { C1: q.C1, V1: q.V1, V2: q.V1, visto: q.V1, un: 'g' }); if (q.lugar === 'titular') { S.tit = null; S.tit = amostra(); } if (q.lugar === 'preparo') { S.comparar = false; S.quem = 0; S.soluto = 'cafeina'; Object.assign(S.rec[0], receita()); recomecar(); }
    ir(q.lugar);
  }
  function entregar() {
    const q = S.tarefa; if (!q) return; if (q.nota) { S.tarefa = null; S.quiz.i++; ir('desafios'); return; } let ok, t;
    if (q.lugar === 'diluir') { const d = Q.diluir(S.dil); ok = Math.abs(d.C2 / q.alvo - 1) < 0.03; t = `Você chegou a ${f(d.C2, 1)} g/L. V₂ = ${f(q.C1)} × ${f(q.V1)} ÷ ${f(q.alvo)} = ${f(q.C1 * q.V1 / q.alvo)} mL.`; }
    if (q.lugar === 'titular') { if (!S.tit.fim) { if (S.tit.Vb < 0.01) { q.aviso = 'Abra a torneira primeiro.'; return mudou(); } final(); } ok = Math.abs(S.tit.fim.erro) < 0.04; t = `Erro de ${f(Math.abs(S.tit.fim.erro) * 100, 1)}%. ${ok ? 'Dentro do que uma boa bureta permite.' : 'Para acertar, precisa ficar abaixo de 4%.'}`; }
    if (q.lugar === 'preparo') { const p = S.p[0], l = Q.leitura(p); if (!p.comecou || passando(p, l)) { q.aviso = p.comecou ? 'Espere a água terminar de passar.' : 'Passe o café primeiro.'; return mudou(); } const c = l.cafeina.C * 1000; ok = c >= q.de && c <= q.ate; t = `Seu café ficou com ${f(c)} mg/L. A faixa era de ${q.de} a ${q.ate}.`; }
    q.nota = { ok, t }; if (q.lugar === 'titular') { S.quiz.resp = true; if (ok) S.quiz.certas++; } else responder(ok); mudou();
  }
  $('#b-entregar').onclick = entregar; $('#b-desistir').onclick = () => { S.tarefa = null; S.quiz.i++; ir('desafios'); };
  function pintarTarefa() { const q = S.tarefa, v = !!q && q.lugar === S.lugar; $('#tarefa').hidden = !v; if (!v) return; por($('#tarefa-texto'), q.nota ? `${q.nota.ok ? 'Conseguiu.' : 'Ainda não foi desta vez.'} ${q.nota.t}` : q.aviso ? `${q.texto} <br>${q.aviso}` : q.texto); $('#b-entregar').textContent = q.nota ? 'Voltar aos desafios' : 'Conferir'; $('#b-desistir').hidden = !!q.nota; }

  /* ---------- Navegação ---------- */
  function ir(l) {
    if (l === S.lugar && S.visitou[l]) return; const antes = S.lugar, nova = !S.visitou[l]; S.lugar = l; S.visitou[l] = true; fechar(); if (antes === 'titular') S.tit.aberta = false; document.body.dataset.lugar = l; $$('[data-de]').forEach(e => { e.hidden = e.dataset.de !== l; });
    $$('[data-ir]').forEach(b => { if (b.dataset.ir === l) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); D.lugar = LUGARES.indexOf(l); C.olhar(false); pintarCamera();
    if (l === 'desafios') { if (!S.quiz) novaRodada(); else if (!S.quiz.resp || !S.tarefa) pintarQuiz(false); } mudou(); medirVao(false);
    /* Na primeira visita, o controle que faz a mágica já aparece aberto. */
    if (l === 'diluir' && nova && !S.tarefa) setTimeout(() => { if (S.lugar === 'diluir' && !S.ajuste) abrir('v2', false); }, G.mov ? 1500 : 60);
  }
  $$('[data-ir]').forEach(b => { b.onclick = () => { ir(b.dataset.ir); Som.toque(); }; });

  /* ---------- Câmera: arrastar gira, roda ou pinça aproxima, setas fazem o mesmo pelo teclado ---------- */
  const tela = $('#cena'), dedos = new Map(); let andado = 0;
  const usou = () => { if (!G.girou) { G.girou = true; salvar(); } pintarCamera(); }, deCima = () => C.alvoOrb.i > 0.8;
  function pintarCamera() { const c = deCima(); $('#b-cima').setAttribute('aria-pressed', c); por($('#b-cima span'), c ? 'Ver de frente' : 'Ver de cima'); $('#dica-camera').hidden = G.girou || c; }
  tela.addEventListener('pointerdown', e => { if (e.button > 0) return; if (!dedos.size) andado = 0; dedos.set(e.pointerId, [e.clientX, e.clientY]); tela.setPointerCapture(e.pointerId); });
  tela.addEventListener('pointermove', e => {
    const a = dedos.get(e.pointerId); if (!a || !C.pronto) return; const dx = e.clientX - a[0], dy = e.clientY - a[1];
    if (dedos.size === 1) { andado += Math.hypot(dx, dy); if (andado < 6) { return; } a[0] = e.clientX; a[1] = e.clientY; tela.classList.add('girando'); C.girar(dx, dy); }
    else { const o = [...dedos].find(d => d[0] !== e.pointerId)[1], antes = Math.hypot(a[0] - o[0], a[1] - o[1]); a[0] = e.clientX; a[1] = e.clientY; andado = 99; C.aproximar(antes / Math.max(20, Math.hypot(a[0] - o[0], a[1] - o[1])), (a[0] + o[0]) / 2, (a[1] + o[1]) / 2); C.deslocar(dx / 2, dy / 2); }
    usou(); pintarCamera();
  });
  const soltar = e => { if (!dedos.delete(e.pointerId)) return; if (!dedos.size) tela.classList.remove('girando'); if (e.type === 'pointerup' && andado < 6 && S.lugar === 'preparo' && S.comparar) escolher(e.clientX > C.projetar(0, 1, 0).x ? 1 : 0); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => tela.addEventListener(t, soltar));
  tela.addEventListener('wheel', e => { if (e.ctrlKey || !C.pronto) return; e.preventDefault(); C.aproximar(Math.exp(Q.limitar(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160) * 0.0016), e.clientX, e.clientY); usou(); }, { passive: false });
  tela.addEventListener('dblclick', () => { C.olhar(false); pintarCamera(); });
  tela.addEventListener('keydown', e => { const g = { ArrowLeft: [24, 0], ArrowRight: [-24, 0], ArrowUp: [0, 24], ArrowDown: [0, -24] }[e.key]; if (e.ctrlKey || e.altKey || e.metaKey) return; if (g) C.girar(...g); else if (e.key === '+' || e.key === '=') C.aproximar(0.88); else if (e.key === '-') C.aproximar(1 / 0.88); else if (e.key === 'Home') C.olhar(false); else return; e.preventDefault(); usou(); pintarCamera(); });
  $('#b-cima').onclick = () => { C.olhar(!deCima()); Som.toque(); pintarCamera(); };

  /* ---------- Barra e painel ---------- */
  function mudou() {
    document.body.toggleAttribute('data-comparar', S.comparar && S.lugar === 'preparo'); D.comparar = S.comparar; const q = S.tarefa && !S.tarefa.nota ? S.tarefa : null;
    if (S.lugar === 'preparo') {
      const p = P(), r = R(), ls = lados(), com = ls.some(i => S.p[i].comecou); $('#quem').hidden = !S.comparar; $$('[data-quem]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.quem) === S.quem)); $$('[data-soluto]').forEach(b => b.setAttribute('aria-pressed', b.dataset.soluto === S.soluto));
      const v = p.comecou ? { ...r, cafe: Q.leitura(p).po, acucar: p.acucar } : r; for (const k of ['cafe', 'moagem', 'coador', 'agua', 'temp', 'acucar']) por($(`[data-ajuste=${k}] b`), texto(AJUSTES[k], v[k])); $('[data-ajuste=cafe]').disabled = $('[data-ajuste=agua]').disabled = !!(q && q.lugar === 'preparo'); $('#b-comparar').hidden = !!(S.tarefa && S.tarefa.lugar === 'preparo');
      $('#b-comparar').setAttribute('aria-pressed', S.comparar); $('#b-recomecar').disabled = !com; const b = $('#b-passar'); b.textContent = com ? 'Mais água' : ls.some(i => S.rec[i].cafe > 0) ? 'Passar o café' : 'Despejar a água'; b.disabled = ls.some(i => S.p[i].fila.length) || ls.every(i => S.p[i].comecou && Q.cabe(S.p[i]) < 5);
      const mx = ls.some(i => (S.p[i].comecou ? S.p[i].acucar : 0) > 0); $('#b-mexer').hidden = !mx; $('#b-mexer').setAttribute('aria-pressed', S.comparar ? S.p[S.quem].mexer : S.p[0].mexer);
    }
    if (S.lugar === 'diluir') { const d = Q.diluir(S.dil), tr = q && q.lugar === 'diluir'; por($('[data-ajuste=c1] b'), conc(d.C1)); por($('[data-ajuste=v1] b'), f(d.V1) + ' mL'); por($('[data-ajuste=c2] b'), tr ? '?' : conc(d.C2)); por($('[data-ajuste=v2] b'), f(d.V2) + ' mL'); for (const k of ['c1', 'v1', 'c2']) $(`[data-ajuste=${k}]`).disabled = !!tr; }
    if (S.lugar === 'titular') { const t = S.tit; por($('#t-ca b'), t.fim ? cien(t.fim.Ca, 1) + ' mol/L' : '?'); por($('[data-ajuste=va] b'), f(t.Va) + ' mL'); por($('[data-ajuste=mb] b'), fx(t.Mb, 4) + ' mol/L'); por($('[data-ajuste=ind] b'), Q.INDICADORES[t.ind].nome); const fim = !!t.fim, seco = t.Vb >= Q.BURETA; $('#b-gota').disabled = fim || seco; const b = $('#b-torneira'); b.disabled = fim || seco; b.setAttribute('aria-pressed', t.aberta); b.textContent = t.aberta ? 'Fechar torneira' : 'Abrir torneira'; $('#b-final').textContent = fim ? 'Outra amostra' : 'É o ponto final'; $('#b-final').disabled = !fim && t.Vb < 0.01; $('#b-final').hidden = !!(S.tarefa && S.tarefa.lugar === 'titular'); }
    pintarTarefa(); pintar();
  }
  function pintar() { if (S.lugar === 'preparo') pintarPreparo(); else if (S.lugar === 'diluir') pintarDiluir(); else if (S.lugar === 'titular') { por($('#t-vb b'), fx(S.tit.Vb, 2) + ' mL'); pintarTitular(); } }

  /* ---------- Do modelo para a cena ---------- */
  function vestir(dt) {
    let jato = 0, cheio = 0, mexe = false; const filtros = ['papel', 'pano', 'duplo'];
    S.p.forEach((p, i) => {
      if (i && !S.comparar) { D.p[1].jato = D.p[1].gotejo = 0; return; }
      if (p.comecou) { const pronto = C.anim.chal[i] > 0.86 || !G.mov || !C.pronto || p.chaleira > 0; if (!(p.fila.length && !pronto)) { let s = dt * RITMO; while (s > 1e-6) { const q = Math.min(0.34, s); Q.avancar(p, q); s -= q; } } }
      const l = Q.leitura(p), r = S.rec[i], e = D.p[i]; e.nivel = l.nivel; e.cor = Q.absorcaoCafe(l.solidos); e.acucar = p.comecou ? l.volSolto : r.acucar / 0.845; e.po = p.comecou ? l.volPo : r.cafe / Q.MOAGENS[r.moagem].granel; e.moagem = p.comecou && p.camadas.length ? p.camadas[p.camadas.length - 1].moagem : r.moagem; e.filtro = filtros.indexOf(p.comecou ? p.coador : r.coador);
      e.agua += (l.livre - e.agua) * Math.min(1, dt * 14); if (l.livre === 0 && e.agua < 0.5) e.agua = 0; e.molhado = l.molhado > 0 ? Math.max(e.molhado, l.molhado) : 0; e.jato = p.fila.length ? Math.max(0.35, p.chaleira) : 0; e.gotejo = l.po > 0 ? p.gotejo : 0; if (p.fila.length && l.po > 0 && p.chaleira < 0.05) e.jato = 0.35;
      e.mexer = p.mexer && l.L > 0 && p.acucar > 0 ? 1 : 0; if (e.mexer && l.solido <= 0.011 && !passando(p, l)) { e.parar = (e.parar || 0) + dt; if (e.parar > 1.6) { p.mexer = false; e.parar = 0; mudou(); } } else e.parar = 0;
      const q = T => Q.limitar((T - 42) / 50, 0, 1); e.calor = p.comecou && l.po > 0 ? q(l.tFiltro) * (l.livre > 0 || p.fila.length ? 1 : 0.55) : 0; e.calorJarra = l.bebida > 15 ? q(l.T) : 0; /* A espuma vem do gás preso no pó: quase nada no grão inteiro, pouca em água fria. */
      const gas = [0, 0.62, 0.85, 0.95][e.moagem] * Q.limitar((r.temp + 12) / 100, 0.35, 1); e.espuma += ((p.fila.length ? gas : 0) - e.espuma) * Math.min(1, dt * (p.fila.length ? 2.5 : 0.9)); if (!p.fila.length && e.espuma < 0.03) e.espuma = 0;
      if (e.jato && C.anim.chal[i] > 0.8) { jato = Math.max(jato, e.jato); cheio = Math.max(cheio, l.bebida / 500); } if (e.mexer) mexe = true;
    });
    const d = S.dil; if (S.lugar === 'diluir') { const falta = d.V2 - d.visto; if (falta > 0.5) { D.dil.jato = 1; if (C.anim.chal[2] > 0.86 || !G.mov || !C.pronto) d.visto = Math.min(d.V2, d.visto + Math.max(75, falta * 0.55) * dt * (G.mov ? 1 : 9)); if (C.anim.chal[2] > 0.8) { jato = 0.8; cheio = d.visto / 500; } } else { D.dil.jato = 0; if (falta < 0) d.visto = Math.max(d.V2, d.visto + Math.min(-60, falta * 5) * dt); else d.visto = d.V2; } } else D.dil.jato = 0;
    Object.assign(D.dil, { v1: d.V1, v2: d.visto, cor1: Q.absorcaoCafe(d.C1), cor2: Q.absorcaoCafe(d.C1 * d.V1 / Math.max(d.visto, d.V1)) });
    const t = S.tit; if (S.lugar === 'titular' && t.aberta) { pingar(0.75 * dt); if (!t.aberta) mudou(); } Object.assign(D.tit, { v: t.Va + t.Vb, cor: Q.corIndicador(t.ind, pHAgora()), resta: Q.BURETA - t.Vb, fluxo: t.aberta ? 2 : 0 }); if (t.aberta && S.lugar === 'titular') jato = Math.max(jato, 0.22);
    Som.agua(jato, cheio); if (mexe && S.lugar === 'preparo') Som.colher();
  }
  C.aoPingar = () => Som.gota();

  const rot = $('#rotulos'); let rotulos = [];
  function rotular() {
    /* Cada rótulo fica à esquerda e à frente do seu copo, do ponto de vista da câmera. Vistos de cima, A e B sobem para a altura da boca do coador. */
    const k = C.cima(), cg = Math.cos(C.orb.g), sg = Math.sin(C.orb.g), perto = (t, x, lado, frente, y) => [t, x + lado * cg + frente * sg, frente * cg - lado * sg, y];
    const l = S.lugar === 'preparo' && S.comparar ? [0, 1].map(i => perto('AB'[i], C.anim.x[i], -0.62 - 0.02 * k, 0.06 + 0.52 * k, 2.4 * k)) : S.lugar === 'diluir' ? [perto('1', C.PASSO - 0.74, -0.30, 0.72, 0), perto('2', C.PASSO + 0.52, -0.30, 0.72, 0)] : []; while (rotulos.length < l.length) { const b = document.createElement('b'); rot.append(b); rotulos.push(b); }
    rotulos.forEach((b, i) => { b.hidden = !l[i] || !C.pronto; if (!l[i]) return; por(b, l[i][0]); const p = C.projetar(l[i][1], l[i][3], l[i][2]); b.style.left = p.x.toFixed(1) + 'px'; b.style.top = p.y.toFixed(1) + 'px'; });
  }

  /* ---------- Enquadramento e relógio ---------- */
  let vao = null;
  function medirVao(jaz) { const r = $('#vao').getBoundingClientRect(), n = { x: r.left, y: r.top + 4, w: Math.max(80, r.width), h: Math.max(80, r.height - 4) }, k = [n.x, n.y, n.w, n.h, innerWidth, innerHeight, D.lugar, S.comparar].map(Math.round).join(); if (k === vao) return; vao = k; if (C.pronto) { C.area(n); C.enquadrar(jaz || !G.mov); } if (S.ajuste) posicionar($(`[data-ajuste=${S.ajuste}]`)); }
  new ResizeObserver(() => { const lk = vao && vao.split(',').slice(4, 6).join(), ak = innerWidth + ',' + innerHeight; medirVao(lk !== ak); }).observe($('#vao')); addEventListener('resize', () => medirVao(true));

  let ult = 0, uPinta = 0, lentos = 0, contados = 0;
  function quadro(agora) {
    requestAnimationFrame(quadro); const bruto = (agora - ult) / 1000; ult = agora; const dt = Math.min(0.05, Math.max(0, bruto)); passo(dt, agora);
    /* Computador lento: baixa a resolução da cena aos poucos, só enquanto ela está em movimento. */
    if (C.pronto && !C.parado && bruto < 0.5) { contados++; if (bruto > 0.034) lentos++; if (contados >= 70) { if (lentos > 40 && C.escala > 0.62) C.qualidade(Math.max(0.6, C.escala - 0.13)); contados = lentos = 0; } }
  }
  function passo(dt, agora) { vestir(dt); if (C.pronto) { C.desenhar(dt); rotular(); } if (agora - uPinta > 90) { uPinta = agora; const viva = S.p.some((p, i) => p.comecou && (i === 0 || S.comparar)) && S.lugar === 'preparo' || (S.lugar === 'titular' && S.tit.aberta); if (viva) { if (S.lugar === 'titular') mudou(); else pintar(); const b = $('#b-passar'), oc = lados().some(i => S.p[i].fila.length); if (S.lugar === 'preparo' && b.disabled !== oc) mudou(); } } }

  /* ---------- Opções ---------- */
  function opcoes() { Som.ligar(G.som); $('#b-som').setAttribute('aria-pressed', G.som); $('#o-mov').checked = G.mov; $('#o-leve').checked = G.leve; document.body.classList.toggle('anima', G.mov); $('#b-mov').hidden = G.mov || G.escolheu; C.movimento(G.mov); if (C.pronto) C.qualidade(G.leve ? 0.62 : 1); }
  $('#b-som').onclick = () => { G.som = !G.som; opcoes(); salvar(); }; $('#o-mov').onchange = e => { G.mov = e.target.checked; G.escolheu = true; opcoes(); salvar(); }; $('#b-mov').onclick = () => { G.mov = true; G.escolheu = true; opcoes(); salvar(); }; $('#o-leve').onchange = e => { G.leve = e.target.checked; opcoes(); salvar(); };
  $('#b-ajuda').onclick = () => janela($('#d-ajuda'));

  /* ---------- Partida ---------- */
  function semCena() { document.body.classList.add('sem-cena'); }
  function ligarCena() {
    let ok = false; try { ok = C.iniciar($('#cena')); } catch (e) { console.error(e); } if (!ok) return semCena();
    const espera = () => { if (!C.compilou()) return setTimeout(espera, 60); try { C.montar(); C.movimento(G.mov); if (G.leve) C.qualidade(0.62); C.aquecer(); vao = null; medirVao(true); vestir(0); for (let i = 0; i < 3; i++) C.desenhar(0.016); document.body.classList.add('pronta'); fimEnsaio(); } catch (e) { console.error(e); semCena(); } }; espera();
  }
  $('#cena').addEventListener('webglcontextlost', e => { e.preventDefault(); document.body.classList.remove('pronta'); }); $('#cena').addEventListener('webglcontextrestored', () => ligarCena());
  addEventListener('load', () => document.body.classList.toggle('central', !!document.getElementById('central-pwa-nav')));
  /* Os gráficos são pintados quase invisíveis enquanto a bancada carrega: assim o navegador não engasga na primeira troca de aba. */
  function ensaio() { pintarDiluir(); pintarTitular(); const e = document.createElement('div'); e.id = 'ensaio'; e.setAttribute('aria-hidden', 'true'); ['#areas', '#curva', '#fala-titular', '#d-conta .topo', '#ajuste'].forEach(s => { const c = $(s).cloneNode(true); c.hidden = false; c.removeAttribute('id'); e.append(c); }); document.body.append(e); return () => e.remove(); }
  pintarCamera(); S.visitou.preparo = true; opcoes(); mudou(); const fimEnsaio = ensaio(); (document.fonts && document.fonts.load ? Promise.race([document.fonts.load('600 40px Manrope'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).catch(() => {}).then(ligarCena); requestAnimationFrame(t => { ult = t; quadro(t); });
  window.CafeLab = { S, G, passo, ir, passar, mudou, gota, final, entregar, recomecar };
})();
