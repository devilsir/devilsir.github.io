/* Regras de química do jogo. Não toca na tela: dá para testar no Node. */
(function (raiz) {
  'use strict';

  const mdc = (a, b) => b ? mdc(b, a % b) : Math.abs(a);
  const mmc = (a, b) => Math.abs(a * b) / mdc(a, b);
  const ROMANO = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };

  /* ================= ÍONS ================= */

  /* id: [escrita, carga, nome, cor, motivo, varia] — "varia" marca metal com mais de uma carga comum. */
  const CATIONS = {
    'Na+': ['Na', 1, 'sódio', 'laranja', 0], 'K+': ['K', 1, 'potássio', 'rosa', 3], 'Li+': ['Li', 1, 'lítio', 'coral', 5],
    'NH4+': ['NH4', 1, 'amônio', 'vinho', 1], 'Ag+': ['Ag', 1, 'prata', 'argila', 4], 'Cu+': ['Cu', 1, 'cobre', 'tijolo', 6, 1],
    'Rb+': ['Rb', 1, 'rubídio', 'vinho', 0], 'Cs+': ['Cs', 1, 'césio', 'ocre', 5], 'Au+': ['Au', 1, 'ouro', 'ocre', 7, 1],
    'Mg2+': ['Mg', 2, 'magnésio', 'coral', 1], 'Ca2+': ['Ca', 2, 'cálcio', 'ocre', 0], 'Ba2+': ['Ba', 2, 'bário', 'rosa', 4],
    'Sr2+': ['Sr', 2, 'estrôncio', 'coral', 6], 'Zn2+': ['Zn', 2, 'zinco', 'argila', 3], 'Fe2+': ['Fe', 2, 'ferro', 'laranja', 2, 1],
    'Cu2+': ['Cu', 2, 'cobre', 'tijolo', 0, 1], 'Mn2+': ['Mn', 2, 'manganês', 'rosa', 7, 1], 'Co2+': ['Co', 2, 'cobalto', 'vinho', 3, 1],
    'Ni2+': ['Ni', 2, 'níquel', 'argila', 5, 1], 'Sn2+': ['Sn', 2, 'estanho', 'argila', 1, 1], 'Pb2+': ['Pb', 2, 'chumbo', 'vinho', 2, 1],
    'Cr2+': ['Cr', 2, 'cromo', 'laranja', 4, 1], 'Hg2+': ['Hg', 2, 'mercúrio', 'rosa', 2, 1], 'Hg22+': ['Hg2', 2, 'mercúrio', 'rosa', 0, 1],
    'Pt2+': ['Pt', 2, 'platina', 'argila', 7, 1],
    'Al3+': ['Al', 3, 'alumínio', 'coral', 3], 'Fe3+': ['Fe', 3, 'ferro', 'tijolo', 2, 1], 'Cr3+': ['Cr', 3, 'cromo', 'laranja', 6, 1],
    'Co3+': ['Co', 3, 'cobalto', 'vinho', 4, 1], 'Ni3+': ['Ni', 3, 'níquel', 'argila', 2, 1], 'Au3+': ['Au', 3, 'ouro', 'ocre', 3, 1],
    'Sn4+': ['Sn', 4, 'estanho', 'argila', 0, 1], 'Pb4+': ['Pb', 4, 'chumbo', 'vinho', 5, 1], 'Pt4+': ['Pt', 4, 'platina', 'argila', 4, 1]
  };
  const ANIONS = {
    'Cl-': ['Cl', 1, 'cloreto', 'verde', 0], 'F-': ['F', 1, 'fluoreto', 'agua', 3], 'Br-': ['Br', 1, 'brometo', 'petroleo', 5], 'I-': ['I', 1, 'iodeto', 'indigo', 4],
    'OH-': ['OH', 1, 'hidróxido', 'celeste', 1], 'NO3-': ['NO3', 1, 'nitrato', 'cobalto', 3], 'NO2-': ['NO2', 1, 'nitrito', 'indigo', 1],
    'HCO3-': ['HCO3', 1, 'bicarbonato', 'agua', 6], 'CH3COO-': ['CH3COO', 1, 'acetato', 'petroleo', 2], 'CN-': ['CN', 1, 'cianeto', 'indigo', 7],
    'ClO-': ['ClO', 1, 'hipoclorito', 'verde', 4], 'ClO2-': ['ClO2', 1, 'clorito', 'verde', 6], 'ClO3-': ['ClO3', 1, 'clorato', 'verde', 2], 'ClO4-': ['ClO4', 1, 'perclorato', 'verde', 5],
    'MnO4-': ['MnO4', 1, 'permanganato', 'indigo', 0], 'HSO4-': ['HSO4', 1, 'bissulfato', 'celeste', 7], 'HSO3-': ['HSO3', 1, 'bissulfito', 'celeste', 4],
    'H2PO4-': ['H2PO4', 1, 'di-hidrogenofosfato', 'petroleo', 6], 'SCN-': ['SCN', 1, 'tiocianato', 'indigo', 5], 'OCN-': ['OCN', 1, 'cianato', 'indigo', 6],
    'H-': ['H', 1, 'hidreto', 'agua', 7], 'N3-1': ['N3', 1, 'azida', 'cobalto', 6], 'HCOO-': ['HCOO', 1, 'formiato', 'petroleo', 4], 'H2PO2-': ['H2PO2', 1, 'hipofosfito', 'petroleo', 0],
    'PO3-': ['PO3', 1, 'metafosfato', 'petroleo', 7], 'BrO-': ['BrO', 1, 'hipobromito', 'petroleo', 1], 'BrO3-': ['BrO3', 1, 'bromato', 'petroleo', 3],
    'IO-': ['IO', 1, 'hipoiodito', 'indigo', 2], 'IO3-': ['IO3', 1, 'iodato', 'indigo', 3], 'IO4-': ['IO4', 1, 'periodato', 'cobalto', 5],
    'O2-': ['O', 2, 'óxido', 'cobalto', 0], 'S2-': ['S', 2, 'sulfeto', 'verde', 7], 'SO42-': ['SO4', 2, 'sulfato', 'celeste', 2], 'CO32-': ['CO3', 2, 'carbonato', 'agua', 1],
    'SO32-': ['SO3', 2, 'sulfito', 'celeste', 5], 'CrO42-': ['CrO4', 2, 'cromato', 'verde', 1], 'Cr2O72-': ['Cr2O7', 2, 'dicromato', 'verde', 3], 'S2O32-': ['S2O3', 2, 'tiossulfato', 'celeste', 6],
    'C2O42-': ['C2O4', 2, 'oxalato', 'agua', 4], 'HPO42-': ['HPO4', 2, 'hidrogenofosfato', 'petroleo', 5], 'SiO32-': ['SiO3', 2, 'metassilicato', 'agua', 2],
    'O22-': ['O2', 2, 'peróxido', 'cobalto', 7], 'HPO32-': ['HPO3', 2, 'fosfito', 'petroleo', 0], 'MnO42-': ['MnO4', 2, 'manganato', 'indigo', 1], 'S2O82-': ['S2O8', 2, 'persulfato', 'celeste', 0],
    'S4O62-': ['S4O6', 2, 'tetrationato', 'celeste', 3], 'C22-': ['C2', 2, 'acetileto', 'petroleo', 4], 'B4O72-': ['B4O7', 2, 'tetraborato', 'agua', 5],
    'SnO22-': ['SnO2', 2, 'estanito', 'cobalto', 1], 'SnO32-': ['SnO3', 2, 'estanato', 'cobalto', 4], 'PbO22-': ['PbO2', 2, 'plumbito', 'indigo', 6],
    'PO43-': ['PO4', 3, 'fosfato', 'petroleo', 3], 'N3-': ['N', 3, 'nitreto', 'cobalto', 2], 'P3-': ['P', 3, 'fosfeto', 'petroleo', 7], 'FeCN63-': ['Fe(CN)6', 3, 'ferricianeto', 'indigo', 0],
    'SiO44-': ['SiO4', 4, 'ortossilicato', 'agua', 0], 'FeCN64-': ['Fe(CN)6', 4, 'ferrocianeto', 'cobalto', 3], 'P2O74-': ['P2O7', 4, 'pirofosfato', 'petroleo', 1],
    'P2O64-': ['P2O6', 4, 'hipofosfato', 'petroleo', 6], 'C4-': ['C', 4, 'carbeto', 'verde', 0]
  };
  const IONS = {};
  const registrar = (tabela, sinal) => {
    for (const id in tabela) {
      const [f, q, nome, cor, motivo, varia] = tabela[id];
      IONS[id] = { id, f, q, sinal, carga: q * sinal, base: nome, nome: varia ? nome + '(' + ROMANO[id === 'Hg22+' ? 1 : q] + ')' : nome, varia: !!varia, cor, motivo, grupo: /\d|[A-Z].*[A-Z]/.test(f) };
    }
  };
  registrar(CATIONS, 1); registrar(ANIONS, -1);

  const textoCarga = q => (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '\u2212');
  const html = f => f.replace(/\d+/g, '<sub>$&</sub>');
  const htmlIon = id => { const i = IONS[id]; return html(i.f) + '<sup>' + textoCarga(i.carga) + '</sup>'; };

  function contar(lista) { const m = new Map(); for (const x of lista) m.set(x, (m.get(x) || 0) + 1); return m; }

  /* Junta uma lista de íons e diz carga, fórmula mínima, nome e o que se sabe do sólido. */
  function composto(ids) {
    const n = contar(ids), cats = [], ans = []; let pos = 0, neg = 0;
    for (const [id, k] of n) { const i = IONS[id]; if (i.sinal > 0) { cats.push(i); pos += i.q * k; } else { ans.push(i); neg += i.q * k; } }
    const r = { pos, neg, carga: pos - neg, neutro: pos === neg && pos > 0, cats, ans, conta: n, fator: 1, formula: '', nome: '' };
    if (!r.neutro) return r;
    r.fator = [...n.values()].reduce(mdc, 0);
    const alfabeto = (a, b) => a.f.localeCompare(b.f, 'pt-BR'); cats.sort(alfabeto); ans.sort(alfabeto);
    const parte = i => { const k = n.get(i.id) / r.fator; if (k === 1) return i.grupo && i.sinal < 0 && ans.length > 1 ? '(' + i.f + ')' : i.f; return (i.grupo ? (i.f.includes('(') ? '[' + i.f + ']' : '(' + i.f + ')') : i.f) + k; };
    const organico = ans.length === 1 && /COO$/.test(ans[0].f);
    r.formula = organico ? ans.concat(cats).map(parte).join('') : cats.concat(ans).map(parte).join('');
    if (ans.length === 1) r.nome = ans[0].nome + ' de ' + cats.map(c => c.nome).join(' e ');
    if (cats.length === 1 && ans.length === 1) Object.assign(r, comportamento(cats[0].id, ans[0].id));
    return r;
  }
  /* Menor proporção que zera a carga. */
  function proporcao(cat, an) { const a = IONS[cat].q, b = IONS[an].q, m = mmc(a, b); return [m / a, m / b]; }

  /* ---------- o que acontece com o sólido na água ----------
     Só responde quando a regra é conhecida; sem regra, não inventa. */
  const conj = s => new Set(s.split(' '));
  const ALCALINO = conj('Li+ Na+ K+ Rb+ Cs+'), TERROSO = conj('Ca2+ Sr2+ Ba2+');
  const NAO_FORMA = {
    'Fe3+|I-': 'O Fe<sup>3+</sup> oxida o iodeto: esse sal não se mantém.', 'Cu2+|I-': 'O Cu<sup>2+</sup> oxida o iodeto e sobra CuI.',
    'Pb4+|I-': 'O Pb<sup>4+</sup> oxida o iodeto: esse sal não se mantém.', 'Pb4+|Br-': 'O Pb<sup>4+</sup> oxida o brometo: esse sal não se mantém.',
    'Ag+|OH-': 'Na prática perde água e vira Ag<sub>2</sub>O.', 'Hg2+|OH-': 'Na prática perde água e vira HgO.', 'Cu+|OH-': 'Na prática perde água e vira Cu<sub>2</sub>O.',
    'NH4+|OH-': 'Na prática é amônia dissolvida em água.', 'NH4+|O2-': 'As cargas fecham, mas esse sólido não existe.', 'NH4+|H-': 'As cargas fecham, mas esse sólido não existe.',
    'Al3+|CO32-': 'Em água se desfaz em Al(OH)<sub>3</sub> e CO<sub>2</sub>.', 'Fe3+|CO32-': 'Em água se desfaz em Fe(OH)<sub>3</sub> e CO<sub>2</sub>.', 'Cr3+|CO32-': 'Em água se desfaz em Cr(OH)<sub>3</sub> e CO<sub>2</sub>.',
    'Ca2+|HCO3-': 'Só existe dissolvido em água.', 'Mg2+|HCO3-': 'Só existe dissolvido em água.', 'Ba2+|HCO3-': 'Só existe dissolvido em água.', 'Sr2+|HCO3-': 'Só existe dissolvido em água.'
  };
  function comportamento(c, a) {
    const nota = NAO_FORMA[c + '|' + a]; if (nota) return { nota };
    const alc = ALCALINO.has(c), am = c === 'NH4+', solto = alc || am, sol = agua => ({ agua }), S = sol('Dissolve bem em água.'), P = sol('Quase não dissolve em água.'), R = sol('Reage com a água.');
    if (a === 'O2-') return alc || TERROSO.has(c) ? R : P;
    if (conj('H- N3- P3- C4- C22- O22-').has(a)) return alc || TERROSO.has(c) || c === 'Mg2+' || c === 'Al3+' ? R : {};
    if (a === 'S2-') return solto ? S : TERROSO.has(c) || c === 'Mg2+' || c === 'Al3+' ? R : P;
    if (a === 'OH-') return alc || c === 'Ba2+' || c === 'Sr2+' ? S : c === 'Ca2+' ? sol('Dissolve pouco em água.') : P;
    if (c === 'Li+' && conj('F- CO32- PO43-').has(a)) return sol('Dissolve pouco em água.');
    if (a === 'ClO4-' && conj('K+ Rb+ Cs+').has(c)) return sol('Dissolve pouco em água.');
    if (solto) return conj('Cl- F- Br- I- OH- NO3- NO2- HCO3- CH3COO- CN- ClO3- ClO4- MnO4- SO42- CO32- SO32- CrO42- Cr2O72- S2O32- C2O42- HPO42- H2PO4- HSO4- HSO3- PO43- SiO32- SCN- FeCN63- FeCN64-').has(a) ? S : {};
    if (a === 'NO3-' || a === 'ClO3-' || a === 'ClO4-') return S;
    if (a === 'CH3COO-') return c === 'Ag+' || c === 'Hg22+' ? sol('Dissolve pouco em água.') : conj('Mg2+ Ca2+ Ba2+ Sr2+ Zn2+ Cu2+ Pb2+ Mn2+ Co2+ Ni2+').has(c) ? S : {};
    if (a === 'Cl-' || a === 'Br-' || a === 'I-') {
      if (conj('Ag+ Cu+ Hg22+').has(c) || (a === 'I-' && c === 'Hg2+')) return P;
      if (c === 'Pb2+') return sol('Dissolve pouco em água.');
      return conj('Mg2+ Ca2+ Ba2+ Sr2+ Zn2+ Fe2+ Cu2+ Mn2+ Co2+ Ni2+ Al3+ Fe3+').has(c) ? S : {};
    }
    if (a === 'F-') return conj('Mg2+ Ca2+ Sr2+ Ba2+ Pb2+ Al3+ Fe3+').has(c) ? P : c === 'Ag+' || c === 'Sn2+' ? S : {};
    if (a === 'SO42-') return conj('Ba2+ Sr2+ Pb2+').has(c) ? P : conj('Ca2+ Ag+ Hg22+').has(c) ? sol('Dissolve pouco em água.') : conj('Mg2+ Zn2+ Fe2+ Cu2+ Mn2+ Co2+ Ni2+ Al3+ Fe3+ Cr3+ Sn2+').has(c) ? S : {};
    if (conj('CO32- PO43- SO32- C2O42- SiO32- SiO44- P2O74-').has(a)) return P;
    if (a === 'FeCN64-' && c === 'Fe3+') return P;
    if (a === 'CrO42-') return conj('Ag+ Ba2+ Pb2+').has(c) ? P : {};
    return {};
  }

  /* ================= ÁTOMOS E MOLÉCULAS ================= */

  /* v: elétrons de valência; lig: quantos pares pode dividir (S e P abrem pares e dividem mais). */
  const ATOMOS = {
    H: { nome: 'hidrogênio', v: 1, lig: [1], r: 31, en: 2.2 }, C: { nome: 'carbono', v: 4, lig: [4], r: 45, en: 2.55 },
    N: { nome: 'nitrogênio', v: 5, lig: [3], r: 43, en: 3.04 }, O: { nome: 'oxigênio', v: 6, lig: [2], r: 42, en: 3.44 },
    F: { nome: 'flúor', v: 7, lig: [1], r: 39, en: 3.98 }, Cl: { nome: 'cloro', v: 7, lig: [1], r: 49, en: 3.16 },
    Br: { nome: 'bromo', v: 7, lig: [1], r: 53, en: 2.96 }, I: { nome: 'iodo', v: 7, lig: [1], r: 57, en: 2.66 },
    S: { nome: 'enxofre', v: 6, lig: [2, 4, 6], r: 50, en: 2.58 }, P: { nome: 'fósforo', v: 5, lig: [3, 5], r: 51, en: 2.19 },
    B: { nome: 'boro', v: 3, lig: [3], r: 45, en: 2.04 }, Si: { nome: 'silício', v: 4, lig: [4], r: 53, en: 1.9 }
  };
  Object.keys(ATOMOS).forEach(s => { ATOMOS[s].s = s; });
  const EXPANDE_COM = conj('O F Cl Br');

  /* Molécula = { at: ['O','H',...], li: [{a, b, n, d}] }
     n = pares comuns (um elétron de cada); d = par dativo: 1 se "a" doa, −1 se "b" doa. */
  const ordem = l => l.n + Math.abs(l.d);
  const entre = (m, a, b) => m.li.find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a));
  function eletrons(m, i) {
    const A = ATOMOS[m.at[i]]; let c = 0, doa = 0, recebe = 0;
    for (const l of m.li) if (l.a === i || l.b === i) { c += l.n; if (l.d) (l.d > 0) === (l.a === i) ? doa++ : recebe++; }
    const estado = A.lig.find(x => x >= c) || A.lig[A.lig.length - 1];
    let sos = Math.max(0, estado - c - (A.s === 'B' ? 0 : 2 * recebe));
    const pares = Math.max(0, (A.v - c - 2 * doa - sos) / 2);
    return { c, doa, recebe, sos, pares, volta: 2 * c + 2 * doa + 2 * recebe + 2 * pares + sos };
  }
  /* Diz se dá para juntar mais um par entre a e b, e de que tipo. */
  function podeLigar(m, a, b, dativa) {
    if (a === b) return null;
    const l = entre(m, a, b); if (l && ordem(l) >= 3) return null;
    const ea = eletrons(m, a), eb = eletrons(m, b), A = ATOMOS[m.at[a]], B = ATOMOS[m.at[b]];
    const folga = (e, X, Y) => e.sos > 0 || (e.doa === 0 && X.lig.length > 1 && EXPANDE_COM.has(Y.s) && X.lig[X.lig.length - 1] > e.c);
    if (folga(ea, A, B) && folga(eb, B, A)) return { n: 1, d: 0 };
    if (!dativa) return null;
    const doa = (ed, D, er, R, ld) => ed.sos === 0 && ed.pares > 0 && ed.doa === 0 && D.s !== 'F' && (
      (R.s === 'O' && er.c === 0 && er.recebe === 0 && !ld) ||
      (R.s === 'C' && er.c === 2 && er.sos === 2 && ld && ld.n === 2 && !ld.d) ||
      (R.s === 'B' && er.c === 3 && er.recebe === 0 && !ld));
    if (doa(ea, A, eb, B, l)) return { n: 0, d: 1 };
    if (doa(eb, B, ea, A, l)) return { n: 0, d: -1 };
    return null;
  }
  function pecas(m) {
    const visto = new Set(), out = [];
    m.at.forEach((_, i) => {
      if (visto.has(i)) return; const g = [], p = [i]; visto.add(i);
      while (p.length) { const k = p.pop(); g.push(k); for (const l of m.li) { const o = l.a === k ? l.b : l.b === k ? l.a : -1; if (o >= 0 && !visto.has(o)) { visto.add(o); p.push(o); } } }
      out.push(g.sort((x, y) => x - y));
    });
    return out;
  }
  function recorte(m, g) { const n = new Map(g.map((k, i) => [k, i])); return { at: g.map(k => m.at[k]), li: m.li.filter(l => n.has(l.a) && n.has(l.b)).map(l => ({ a: n.get(l.a), b: n.get(l.b), n: l.n, d: l.d })) }; }
  const completa = m => m.at.length > 1 && m.at.every((_, i) => eletrons(m, i).sos === 0);

  /* Impressão digital do grafo: mesma molécula, mesma assinatura, em qualquer ordem de montagem. */
  function assinatura(m) {
    const h = s => { let x = 5381; for (let i = 0; i < s.length; i++) x = (x * 33 ^ s.charCodeAt(i)) >>> 0; return x.toString(36); };
    let r = m.at.slice();
    for (let k = 0; k < 6; k++) r = r.map((x, i) => h(x + '(' + m.li.filter(l => l.a === i || l.b === i).map(l => ordem(l) + r[l.a === i ? l.b : l.a]).sort().join(',') + ')'));
    return m.at.length + ':' + m.at.map((s, i) => s + r[i]).sort().join('.');
  }
  const conta = m => { const c = {}; m.at.forEach(s => { c[s] = (c[s] || 0) + 1; }); return c; };
  function formulaMolecular(m) {
    const c = conta(m), s = Object.keys(c); let seq;
    if (c.C) seq = ['C', 'H'].concat(s.filter(x => x !== 'C' && x !== 'H').sort()).filter(x => c[x]);
    else { const L = 'B Si P N H S I Br Cl O F'.split(' '); if (c.H && c.O && s.length > 2) { L.splice(L.indexOf('H'), 1); L.unshift('H'); } seq = L.filter(x => c[x]); }
    return seq.map(x => x + (c[x] > 1 ? c[x] : '')).join('');
  }

  /* Escrita curta das moléculas: SMILES, com H completado sozinho.
     [X] = sem H automático; ">" = par dativo doado pelo átomo da esquerda; "&" = dupla mais dativa vinda da direita. */
  function ler(txt) {
    const m = { at: [], li: [] }, livre = [], pilha = []; let ant = -1, liga = { n: 1, d: 0 }, i = 0;
    const L = { '-': [1, 0], '=': [2, 0], '#': [3, 0], '>': [0, 1], '&': [2, -1] };
    while (i < txt.length) {
      const c = txt[i];
      if (c === '(') { pilha.push(ant); i++; continue; } if (c === ')') { ant = pilha.pop(); i++; continue; }
      if (L[c]) { liga = { n: L[c][0], d: L[c][1] }; i++; continue; }
      const t = /^(\[)?(Cl|Br|Si|[HCNOFISPB])(\])?/.exec(txt.slice(i)); if (!t) throw new Error('Não entendi ' + txt + ' em ' + i);
      m.at.push(t[2]); livre.push(!t[1]); const k = m.at.length - 1;
      if (ant >= 0) m.li.push({ a: ant, b: k, n: liga.n, d: liga.d });
      ant = k; liga = { n: 1, d: 0 }; i += t[0].length;
    }
    livre.forEach((sim, k) => { if (!sim) return; for (let f = eletrons(m, k).sos; f > 0; f--) { m.at.push('H'); m.li.push({ a: k, b: m.at.length - 1, n: 1, d: 0 }); } });
    return m;
  }

  /* ---------- forma no espaço ---------- */
  const FORMAS = { '2,0': 'linear', '2,1': 'angular', '2,2': 'angular', '2,3': 'linear', '3,0': 'trigonal plana', '3,1': 'piramidal', '3,2': 'em T', '4,0': 'tetraédrica', '4,1': 'gangorra', '4,2': 'quadrada plana', '5,0': 'bipirâmide trigonal', '5,1': 'pirâmide quadrada', '6,0': 'octaédrica' };
  const vizinhos = (m, i) => m.li.filter(l => l.a === i || l.b === i).map(l => l.a === i ? l.b : l.a);
  function forma(m, i) { const v = vizinhos(m, i).length, p = eletrons(m, i).pares; return FORMAS[v + ',' + p] || ''; }
  function angulo(m, c, a, b) {
    const s = m.at[c], v = vizinhos(m, c).length, p = eletrons(m, c).pares, hh = m.at[a] === 'H' && m.at[b] === 'H';
    if (v + p === 2) return 180;
    if (v + p === 3) return p ? (s === 'S' ? 119 : s === 'O' ? 117 : 116) : 120;
    if (v + p === 4) {
      if (p === 0) return 109.47;
      if (p === 1) return s === 'N' ? 107 : s === 'P' ? (hh ? 93.5 : 100) : 104;
      return s === 'O' ? (hh ? 104.5 : 107) : hh ? 92.1 : 101;
    }
    return 0; // 5 e 6 domínios usam direções fixas
  }
  const comp = (a, b, o) => (ATOMOS[a].r + ATOMOS[b].r) * (o >= 3 ? 0.9 : o === 2 ? 0.95 : 1.0);
  const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len: a => Math.hypot(a[0], a[1], a[2]), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };

  /* Resolve as posições em 3D a partir de distâncias: ligação, ângulo e plano da dupla. */
  function geometria(m) {
    const N = m.at.length, d = new Map(), chave = (a, b) => a < b ? a * 64 + b : b * 64 + a, por = (a, b, x, w) => { if (a !== b && !d.has(chave(a, b))) d.set(chave(a, b), [a, b, x, w]); };
    const L = (a, b) => { const l = entre(m, a, b); return comp(m.at[a], m.at[b], ordem(l)); };
    for (const l of m.li) por(l.a, l.b, L(l.a, l.b), 1);
    for (let c = 0; c < N; c++) {
      const v = vizinhos(m, c), p = eletrons(m, c).pares, dom = v.length + p;
      let dir = null;
      if (dom === 5) { const E = k => [Math.cos(k * 2.0944), Math.sin(k * 2.0944), 0]; const pos = [[0, 0, 1], [0, 0, -1], E(0), E(1), E(2)]; const ord = v.slice().sort((x, y) => ATOMOS[m.at[y]].en - ATOMOS[m.at[x]].en); dir = new Map(ord.map((k, i) => [k, pos[i]])); if (p === 3) dir = new Map(v.map((k, i) => [k, pos[i]])); }
      if (dom === 6) { const pos = p === 2 ? [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]] : [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; dir = new Map(v.map((k, i) => [k, pos[i]])); }
      for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
        const a = v[i], b = v[j], x = L(c, a), y = L(c, b), cos = dir ? V.dot(dir.get(a), dir.get(b)) : Math.cos(angulo(m, c, a, b) * Math.PI / 180);
        por(a, b, Math.sqrt(x * x + y * y - 2 * x * y * cos), 0.8);
      }
    }
    /* C=C (ou C=N) com os dois lados planos: prende os quatro grupos no mesmo plano. */
    for (const l of m.li) {
      const va = vizinhos(m, l.a).filter(k => k !== l.b), vb = vizinhos(m, l.b).filter(k => k !== l.a);
      if (ordem(l) === 2 && va.length && vb.length && va.length <= 2 && vb.length <= 2) {
        const ponto = (c, k, lado) => { const r = L(c, k), t = angulo(m, c, k, c === l.a ? l.b : l.a) * Math.PI / 180; return [Math.cos(t) * r, lado * Math.sin(t) * r]; };
        const D = L(l.a, l.b), pa = va.map((k, i) => ponto(l.a, k, i ? -1 : 1)), pb = vb.map((k, i) => { const q = ponto(l.b, k, i ? -1 : 1); return [D - q[0], q[1]]; });
        va.forEach((a, i) => vb.forEach((b, j) => por(a, b, Math.hypot(pa[i][0] - pb[j][0], pa[i][1] - pb[j][1]), 0.8)));
      }
      if (ordem(l) === 1 && m.at[l.a] === 'O' && m.at[l.b] === 'O' && va.length === 1 && vb.length === 1) { // água oxigenada: torcida
        const D = L(l.a, l.b), x = L(l.a, va[0]), y = L(l.b, vb[0]), t1 = angulo(m, l.a, va[0], l.b) * Math.PI / 180, t2 = angulo(m, l.b, vb[0], l.a) * Math.PI / 180, f = 1.95;
        const p = [Math.cos(t1) * x, Math.sin(t1) * x, 0], q = [D - Math.cos(t2) * y, Math.sin(t2) * y * Math.cos(f), Math.sin(t2) * y * Math.sin(f)]; por(va[0], vb[0], V.len(V.sub(p, q)), 0.8);
      }
    }
    const R = [...d.values()]; let melhor = null, menor = Infinity;
    for (let tent = 0; tent < 8 && menor > 0.004; tent++) {
      let s = 7 + tent * 131; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5;
      const P = m.at.map(() => [rnd() * 260, rnd() * 260, rnd() * 260]);
      for (let it = 0, folga = 1; it < 6000 && (it < 700 || folga > 0.0004); it++) {
        folga = 0;
        const solto = it < 520;
        for (const [a, b, x, w] of R) { const u = V.sub(P[b], P[a]), D = V.len(u) || 1e-6, k = (D - x) / D * 0.5 * w; folga = Math.max(folga, Math.abs(D - x) / x); for (let e = 0; e < 3; e++) { P[a][e] += u[e] * k; P[b][e] -= u[e] * k; } }
        if (solto) for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) if (!d.has(chave(a, b))) { const u = V.sub(P[b], P[a]), D = V.len(u) || 1e-6, k = Math.min(9, 60000 / (D * D)) / D * (1 - it / 520); for (let e = 0; e < 3; e++) { P[a][e] -= u[e] * k; P[b][e] += u[e] * k; } }
      }
      const erro = Math.sqrt(R.reduce((q, [a, b, x]) => q + ((V.len(V.sub(P[a], P[b])) - x) / x) ** 2, 0) / Math.max(1, R.length));
      if (erro < menor) { menor = erro; melhor = P; }
    }
    const P = melhor || m.at.map(() => [0, 0, 0]), c = [0, 0, 0]; P.forEach(p => p.forEach((x, e) => { c[e] += x / N; })); P.forEach(p => p.forEach((x, e) => { p[e] = x - c[e]; }));
    return { pos: P, erro: menor, pares: P.map((_, i) => direcoes(m, P, i)) };
  }
  /* Direções dos pares livres: fogem das ligações e uns dos outros. */
  function direcoes(m, P, i) {
    const n = eletrons(m, i).pares; if (!n) return [];
    const fixos = vizinhos(m, i).map(k => { const u = V.sub(P[k], P[i]), D = V.len(u) || 1; return u.map(x => x / D); });
    const plano = fixos.length === 1 && n === 2 ? (() => { const k = vizinhos(m, i)[0], o = vizinhos(m, k).find(x => x !== i); if (o == null) return null; const w = V.cross(fixos[0], V.sub(P[o], P[k])), D = V.len(w); return D < 1 ? null : w.map(x => x / D); })() : null;
    let s = 41; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5;
    const q = Array.from({ length: n }, () => { const u = [rnd(), rnd(), rnd()], D = V.len(u); return u.map(x => x / D); });
    for (let it = 0; it < 220; it++) q.forEach((u, a) => {
      const f = [0, 0, 0], foge = (w, k) => { const e = V.sub(u, w), D = V.len(e) || 0.01; for (let j = 0; j < 3; j++) f[j] += k * e[j] / (D * D * D); };
      fixos.forEach(w => foge(w, 1)); q.forEach((w, b) => { if (b !== a) foge(w, 1.15); });
      for (let j = 0; j < 3; j++) u[j] += f[j] * 0.08; if (plano) { const k = V.dot(u, plano); for (let j = 0; j < 3; j++) u[j] -= plano[j] * k * 0.5; }
      const D = V.len(u) || 1; for (let j = 0; j < 3; j++) u[j] /= D;
    });
    return q;
  }
  /* Soma dos dipolos das ligações; serve para conferir o catálogo. */
  function dipolo(m, P) {
    const s = [0, 0, 0]; for (const l of m.li) { const u = V.sub(P[l.b], P[l.a]), D = V.len(u), k = (ATOMOS[m.at[l.b]].en - ATOMOS[m.at[l.a]].en) / D; for (let e = 0; e < 3; e++) s[e] += u[e] * k; }
    return V.len(s);
  }

  raiz.Quimica = { mdc, mmc, IONS, composto, proporcao, textoCarga, html, htmlIon, ROMANO, ATOMOS, ordem, entre, eletrons, podeLigar, pecas, recorte, completa, assinatura, conta, formulaMolecular, ler, vizinhos, forma, angulo, comp, geometria, dipolo, V };
})(typeof window !== 'undefined' ? window : globalThis);
