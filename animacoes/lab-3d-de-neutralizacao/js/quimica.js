/* Química do laboratório: reagentes, indicadores, pH e contas.
   Não depende da tela. Também roda no Node, para os testes.

   Todo pH sai do balanço de cargas completo (todas as etapas de ionização),
   resolvido por bisseção. As contas simplificadas mostradas ao aluno são
   comparadas com esse valor. */
(function (raiz, criar) {
  if (typeof module === 'object' && module.exports) module.exports = criar();
  else raiz.Quimica = criar();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const KW = 1e-14;
  const AMOSTRA_ML = 25;      // volume no frasco
  const BURETA_ML = 50;       // capacidade da bureta
  const GOTA_ML = 0.05;
  const CO2_MAX = 0.034;      // mol/L de CO2 que a água segura a 25 °C e 1 atm

  /* pK: pKa de cada etapa, da forma mais protonada para a menos protonada.
     z0: carga da forma mais protonada.
     cat: íons de carga +1 que acompanham cada fórmula (Na+, K+...).
     dH: entalpia de cada ionização, em kJ/mol. */
  const ACIDOS = [
    { id: 'hcl', nome: 'Ácido clorídrico', formula: 'HCl', pK: [-7], dH: [0], anion: 'Cl', forte: true, nota: 'Forte: em água, praticamente todo ele se ioniza.' },
    { id: 'hno3', nome: 'Ácido nítrico', formula: 'HNO3', pK: [-1.4], dH: [0], anion: 'NO3', forte: true, nota: 'Forte e oxidante.' },
    { id: 'h2so4', nome: 'Ácido sulfúrico', formula: 'H2SO4', pK: [-3, 1.99], dH: [0, -22], anion: 'SO4', forte: true, nota: 'Libera dois H⁺ por molécula: gasta o dobro de base.' },
    { id: 'ch3cooh', nome: 'Ácido acético', formula: 'CH3COOH', pK: [4.76], dH: [-0.4], anion: 'CH3COO', anionAntes: true, nota: 'Fraco: é o ácido do vinagre.' },
    { id: 'formic', nome: 'Ácido fórmico', formula: 'HCOOH', pK: [3.75], dH: [-0.3], anion: 'HCOO', anionAntes: true, nota: 'Fraco: está no veneno de formigas.' },
    { id: 'hf', nome: 'Ácido fluorídrico', formula: 'HF', pK: [3.17], dH: [-13.3], anion: 'F', nota: 'Fraco na ionização, mas muito perigoso: corrói o vidro.' },
    { id: 'h3po4', nome: 'Ácido fosfórico', formula: 'H3PO4', pK: [2.15, 7.2, 12.35], dH: [-8, 3.6, 16], anion: 'PO4', nota: 'Três H⁺, um de cada vez. A curva mostra dois degraus.' },
    { id: 'citric', nome: 'Ácido cítrico', formula: 'C6H8O7', pK: [3.13, 4.76, 6.4], dH: [4.1, 2.2, -3.4], anion: 'C6H5O7', nota: 'O ácido do limão. Três H⁺ que saem quase juntos.' }
  ];

  const BASES = [
    { id: 'naoh', nome: 'Hidróxido de sódio', formula: 'NaOH', hidroxido: true, cation: 'Na', forte: true, nota: 'Forte: a soda cáustica.' },
    { id: 'koh', nome: 'Hidróxido de potássio', formula: 'KOH', hidroxido: true, cation: 'K', forte: true, nota: 'Forte e muito solúvel.' },
    { id: 'lioh', nome: 'Hidróxido de lítio', formula: 'LiOH', hidroxido: true, cation: 'Li', forte: true, nota: 'Forte: absorve CO₂ em naves espaciais.' },
    { id: 'nh3', nome: 'Amônia', formula: 'NH3', pK: [9.25], z0: 1, dH: [52], cation: 'NH4', nota: 'Fraca: está em produtos de limpeza.' },
    { id: 'methylamine', nome: 'Metilamina', formula: 'CH3NH2', pK: [10.64], z0: 1, dH: [55.2], cation: 'CH3NH3', nota: 'Fraca, com cheiro de peixe.' },
    { id: 'pyridine', nome: 'Piridina', formula: 'C5H5N', pK: [5.23], z0: 1, dH: [20.1], cation: 'C5H5NH', nota: 'Tão fraca que o salto quase some.' },
    { id: 'nahco3', nome: 'Bicarbonato de sódio', formula: 'NaHCO3', pK: [6.35, 10.33], z0: 0, cat: 1, dH: [9.2, 14.7], cation: 'Na', carbonato: 1, nota: 'O antiácido. Com ácido, solta gás carbônico.' },
    { id: 'na2co3', nome: 'Carbonato de sódio', formula: 'Na2CO3', pK: [6.35, 10.33], z0: 0, cat: 2, dH: [9.2, 14.7], cation: 'Na', carbonato: 2, nota: 'A barrilha das piscinas. Reage em duas etapas e solta CO₂.' }
  ];

  /* Cores vistas através de 3,5 cm de solução. */
  const INCOLOR = [250, 253, 255];
  const INDICADORES = [
    { id: 'phenolphthalein', nome: 'Fenolftaleína', faixa: [8.2, 10], pK: 9.3, cores: [INCOLOR, [240, 62, 152]], nomes: ['incolor', 'rosa'] },
    { id: 'bromothymol_blue', nome: 'Azul de bromotimol', faixa: [6, 7.6], pK: 7.1, cores: [[250, 206, 40], [34, 98, 214]], nomes: ['amarelo', 'azul'] },
    { id: 'methyl_red', nome: 'Vermelho de metila', faixa: [4.4, 6.2], pK: 5.1, cores: [[232, 40, 62], [250, 208, 52]], nomes: ['vermelho', 'amarelo'] },
    { id: 'methyl_orange', nome: 'Alaranjado de metila', faixa: [3.1, 4.4], pK: 3.6, cores: [[236, 52, 40], [252, 196, 40]], nomes: ['vermelho', 'amarelo'] },
    { id: 'bromocresol_green', nome: 'Verde de bromocresol', faixa: [3.8, 5.4], pK: 4.7, cores: [[250, 214, 48], [30, 110, 200]], nomes: ['amarelo', 'azul'] },
    { id: 'cresol_purple', nome: 'Púrpura de cresol', faixa: [7.4, 9], pK: 8.3, cores: [[250, 210, 60], [136, 44, 178]], nomes: ['amarelo', 'púrpura'] },
    { id: 'alizarin_yellow_r', nome: 'Amarelo de alizarina', faixa: [10, 12], pK: 11.1, cores: [[250, 212, 66], [220, 72, 44]], nomes: ['amarelo', 'vermelho'] },
    { id: 'litmus', nome: 'Tornassol', faixa: [5, 8], pK: 6.5, cores: [[226, 60, 84], [58, 88, 206]], nomes: ['vermelho', 'azul'] },
    { id: 'repolho', nome: 'Repolho roxo', faixa: [2, 13], nomes: ['vermelho', 'amarelo'], variasCores: true,
      paradas: [[1.5, [232, 38, 70]], [4, [222, 92, 150]], [6, [158, 92, 192]], [7.5, [98, 104, 208]], [9, [40, 150, 176]], [11, [72, 178, 92]], [12.5, [186, 200, 60]], [13.5, [244, 208, 48]]] }
  ];

  /* ---------- cor ---------- */
  const linear = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const srgb = c => Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055));
  const absorcao = rgb => rgb.map(c => -Math.log(Math.max(linear(c), 0.004)) / 3.5);
  for (const i of INDICADORES) {
    if (i.cores) i.abs = i.cores.map(absorcao);
    else i.absParadas = i.paradas.map(p => [p[0], absorcao(p[1])]);
  }
  const mistura = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

  /* Absorção por cm, em RGB linear (lei de Beer). A cor do meio da viragem
     nasce da mistura das duas formas, como no frasco de verdade. */
  function absIndicador(ind, pH) {
    if (ind.abs) return mistura(ind.abs[0], ind.abs[1], 1 / (1 + Math.pow(10, ind.pK - pH)));
    const p = ind.absParadas;
    if (pH <= p[0][0]) return p[0][1].slice();
    for (let k = 1; k < p.length; k++) if (pH <= p[k][0]) return mistura(p[k - 1][1], p[k][1], (pH - p[k - 1][0]) / (p[k][0] - p[k - 1][0]));
    return p[p.length - 1][1].slice();
  }
  const corTela = (abs, cm) => 'rgb(' + abs.map(a => srgb(Math.exp(-a * (cm || 3.5)))).join(',') + ')';

  /* ---------- pH ---------- */
  /* Fração de cada etapa (0 = nenhum H⁺ perdido). */
  function fracoes(pK, pH) {
    let termo = 1, soma = 1; const t = [1];
    for (const k of pK) { termo *= Math.pow(10, pH - k); t.push(termo); soma += termo; }
    return t.map(x => x / soma);
  }
  function resolver(comps, cations) {
    let a = -2, b = 16;
    const f = pH => {
      const h = Math.pow(10, -pH);
      let q = h - KW / h + cations;
      for (const c of comps) {
        if (!c.pK || !c.C) continue;
        const fr = fracoes(c.pK, pH);
        let C = c.C, z = 0;
        if (c.gas && fr[0] * C > CO2_MAX) C = CO2_MAX / fr[0];   // o excesso sai como gás
        for (let j = 0; j < fr.length; j++) z += fr[j] * ((c.z0 || 0) - j);
        q += C * z;
      }
      return q;
    };
    for (let i = 0; i < 48; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; }
    return (a + b) / 2;
  }

  /* Uma montagem: o que está no frasco, o que está na bureta e as concentrações. */
  function componentes(m, v) {
    const V = AMOSTRA_ML + v, lista = [];
    let cations = 0;
    const junta = (r, C, sal) => {
      const total = C + (sal || 0);
      if (r.hidroxido) { cations += C; return; }
      lista.push({ pK: r.pK, z0: r.z0 || 0, C: total, gas: !!r.carbonato, dH: r.dH });
      cations += (r.cat || 0) * C;
      if (sal) cations += r.z0 ? -sal : sal;     // NaA para ácido fraco, BHCl para base fraca
    };
    junta(m.frasco, m.cFrasco * AMOSTRA_ML / V, (m.cSal || 0) * AMOSTRA_ML / V);
    if (v > 0) junta(m.bureta, m.cBureta * v / V);
    return { lista, cations, V };
  }
  function pH(m, v) { const c = componentes(m, v); return resolver(c.lista, c.cations); }

  /* Quanto CO2 (mmol) já saiu como gás. */
  function gasSolto(m, v, valor) {
    const c = componentes(m, v), g = c.lista.find(x => x.gas);
    if (!g) return 0;
    const a0 = fracoes(g.pK, valor === undefined ? resolver(c.lista, c.cations) : valor)[0];
    return a0 * g.C > CO2_MAX ? (g.C - CO2_MAX / a0) * c.V : 0;
  }

  /* Calor (J) desde o início: diferença de entalpia entre os estados. */
  function entalpia(lista, cations, V) {
    const p = resolver(lista, cations);
    let H = 55.8 * KW / Math.pow(10, -p) * V;
    for (const c of lista) {
      const fr = fracoes(c.pK, p); let acum = 0;
      for (let j = 1; j < fr.length; j++) { acum += (c.dH && c.dH[j - 1]) || 0; H += fr[j] * acum * c.C * V; }
    }
    return H;
  }
  function calor(m, v) {
    if (!v) return { Q: 0, dT: 0 };
    const ini = componentes(m, 0), fim = componentes(m, v);
    const t = m.bureta, tit = t.hidroxido ? { l: [], c: m.cBureta } : { l: [{ pK: t.pK, z0: t.z0 || 0, C: m.cBureta, dH: t.dH }], c: (t.cat || 0) * m.cBureta };
    const Q = entalpia(ini.lista, ini.cations, AMOSTRA_ML) + entalpia(tit.l, tit.c, v) - entalpia(fim.lista, fim.cations, fim.V);
    return { Q, dT: Q / (4.18 * fim.V) };
  }

  /* ---------- pontos de equivalência ---------- */
  const eAcido = r => ACIDOS.indexOf(r) >= 0 || r.papel === 'acido';
  /* pKa de cada H⁺ trocado, na ordem em que acontece. */
  const etapas = r => r.hidroxido ? [14.5] : eAcido(r) ? r.pK : r.carbonato === 1 ? [6.35] : r.pK.slice().reverse();

  function equivalencias(m) {
    const acidoNoFrasco = eAcido(m.frasco);
    const eF = etapas(m.frasco), eB = etapas(m.bureta);
    // com carbonato basta menos força: o CO2 escapa e puxa a reação
    const folga = m.frasco.carbonato || m.bureta.carbonato ? 1.2 : 2.5;
    const reage = (pf, pb) => (acidoNoFrasco ? pb - pf : pf - pb) > folga;
    // quantos H⁺ cada fórmula do titulante entrega ou recebe
    let nB = eB.filter(p => reage(eF[0], p)).length || 1;
    const lista = []; let mmol = 0;
    for (let k = 0; k < eF.length; k++) {
      mmol += (m.cFrasco + (k > 0 ? (m.cSal || 0) : 0)) * AMOSTRA_ML;
      if (k > 0 && !reage(eF[k], eB[0])) break;
      const v = mmol / (m.cBureta * nB);
      const salto = Math.abs(pH(m, v * 1.01) - pH(m, v * 0.99));
      lista.push({ k: k + 1, v, pH: pH(m, v), salto, visivel: salto > 0.25 });
    }
    const fim = lista[lista.length - 1]; fim.principal = true;
    return { lista, principal: fim, nB, nF: lista.length };
  }

  /* Volume em que o indicador muda de cor (meio da faixa). */
  function volumeNoPH(m, alvo, vMax) {
    const sobe = eAcido(m.frasco); let a = 0, b = vMax || 400;
    const pa = pH(m, a), pb = pH(m, b);
    if (sobe ? (pa >= alvo || pb < alvo) : (pa <= alvo || pb > alvo)) return null;
    for (let i = 0; i < 34; i++) { const x = (a + b) / 2; if ((pH(m, x) < alvo) === sobe) a = x; else b = x; }
    return (a + b) / 2;
  }
  function viragem(m, ind) { return ind.variasCores ? null : volumeNoPH(m, (ind.faixa[0] + ind.faixa[1]) / 2); }

  /* O indicador serve para esta titulação? Compara a viragem com a equivalência. */
  function avaliarIndicador(m, ind, eq) {
    eq = eq || equivalencias(m);
    if (ind.variasCores) return { nivel: 'varias', texto: 'Mostra a escala inteira, mas não marca um ponto exato.' };
    const v = viragem(m, ind);
    if (v === null) return { nivel: 'ruim', erro: null, texto: 'Não muda de cor nesta titulação.' };
    let perto = eq.principal;
    for (const e of eq.lista) if (e.visivel && Math.abs(v - e.v) < Math.abs(v - perto.v)) perto = e;
    const erro = (v - perto.v) / perto.v * 100, a = Math.abs(erro);
    const nivel = a <= 1 ? 'bom' : a <= 4 ? 'medio' : 'ruim';
    const quando = erro < 0 ? 'antes' : 'depois';
    return { nivel, erro, v, eq: perto, texto: nivel === 'bom' ? 'Vira junto com a equivalência.' : `Vira ${fmt(a, a < 10 ? 1 : 0)}% ${quando} da equivalência.` };
  }

  /* ---------- textos ---------- */
  const fmt = (x, casas) => Number(x).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
  const fmtConc = c => fmt(c, c >= 1 ? 1 : c >= 0.1 || c === 0.05 || c === 0.02 || c === 0.01 ? 2 : 3);
  function cientifica(x) {
    const e = Math.floor(Math.log10(x)), n = x / Math.pow(10, e);
    return e >= -2 && e <= 0 ? fmt(x, 3 - e > 4 ? 4 : 3) : `${fmt(n, 1)} × 10<sup>${String(e).replace('-', '−')}</sup>`;
  }
  const sub = f => f.replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>');
  const carga = (f, z) => sub(f) + (z ? `<sup>${Math.abs(z) > 1 ? Math.abs(z) : ''}${z > 0 ? '+' : '−'}</sup>` : '');
  const mdc = (a, b) => b ? mdc(b, a % b) : a;
  const coef = n => n > 1 ? n + ' ' : '';

  /* Fórmula do ácido depois de perder j H⁺, com carga. */
  function formaAcido(a, j) {
    if (!a.anion) return j ? `A<sup>${j > 1 ? j : ''}−</sup>` : 'HA';
    const n = a.pK.length;
    if (j === 0) return sub(a.formula);
    if (a.id === 'citric') return carga('C6H' + (8 - j) + 'O7', -j);
    const h = n - j;
    return carga((h ? 'H' + (h > 1 ? h : '') : '') + a.anion, -j);
  }
  function salDe(a, b, j) {
    const cat = b.cation || 'B', poli = cat.length > 2;
    if (!a.anion || !b.cation) return 'sal';
    const c = (poli && j > 1 ? `(${cat})` : cat) + (j > 1 ? j : '');
    if (a.id === 'citric') return sub(c + 'C6H' + (8 - j) + 'O7');
    const h = a.pK.length - j;
    return a.anionAntes ? sub(a.anion + c) : sub(c + (h ? 'H' + (h > 1 ? h : '') : '') + a.anion);
  }
  function equacao(m) {
    const eq = equivalencias(m), noF = eAcido(m.frasco);
    const a = noF ? m.frasco : m.bureta, b = noF ? m.bureta : m.frasco;
    const na = noF ? eq.nF : eq.nB, nb = noF ? eq.nB : eq.nF;
    const mm = na * nb / mdc(na, nb), ca = mm / na, cb = mm / nb;
    const esq = `${coef(ca)}${a.anion ? sub(a.formula) : 'HA'} + ${coef(cb)}${b.cation ? sub(b.formula) : 'B'}`;
    const partes = [`${coef(ca)}${salDe(a, b, na)}`];
    if (b.hidroxido) partes.push(`${coef(mm)}H<sub>2</sub>O`);
    else if (b.carbonato) {
      if (nb === b.carbonato) partes.push(`${coef(cb)}H<sub>2</sub>O`, `${coef(cb)}CO<sub>2</sub>`);
      else partes.push(`${coef(cb)}NaHCO<sub>3</sub>`);
    }
    return { html: `${esq} → ${partes.join(' + ')}`, ca, cb, na, nb };
  }

  const nomeCurto = r => r.formula ? sub(r.formula) : r.nome;
  const pares = m => `${nomeCurto(m.frasco)} com ${nomeCurto(m.bureta)}`;

  /* Em que momento da titulação estamos. */
  function fase(m, v, eq) {
    eq = eq || equivalencias(m);
    const acido = eAcido(m.frasco), sobra = acido ? 'ácido' : 'base', cai = acido ? 'base' : 'ácido';
    const perto = eq.lista.find(e => Math.abs(v - e.v) <= 0.03 && (e.visivel || e.principal));
    const ePrimeira = eq.lista[0];
    if (v <= 0) return { id: 'inicio', texto: `Só ${acido ? 'o ácido' : 'a base'} no frasco.` };
    if (perto) {
      if (!perto.visivel) return { id: 'equivalencia', eq: perto, texto: 'Equivalência, mas sem salto: os dois são fracos demais.' };
      const g = perto.pH > 7.4 ? 'acima de 7' : perto.pH < 6.6 ? 'abaixo de 7' : 'perto de 7';
      const fim = acido ? 'todo o ácido reagiu' : 'toda a base reagiu', etapa = ['primeira', 'segunda', 'terceira'][perto.k - 1];
      return { id: 'equivalencia', eq: perto, texto: perto.principal ? `Equivalência: ${fim}. O pH fica ${g}.` : `Primeiro degrau: a ${etapa} etapa terminou.` };
    }
    if (v > eq.principal.v) return { id: 'depois', texto: `Passou da equivalência: agora sobra ${cai}.` };
    let ant = 0, prox = ePrimeira;
    for (const e of eq.lista) { if (v < e.v) { prox = e; break; } ant = e.v; }
    const falta = eq.lista.find(e => e.v > v && (e.visivel || e.principal)) || eq.principal;
    if (falta.v - v < Math.max(0.6, falta.v * 0.03)) return { id: 'perto', eq: falta, texto: 'Quase lá: agora cada gota faz diferença.' };
    const fr = (v - ant) / (prox.v - ant), pk = etapas(m.frasco)[prox.k - 1];
    const tampona = !m.frasco.hidroxido && (acido ? pk > 2.5 : pk < 11.5);
    if (tampona && Math.abs(fr - 0.5) < 0.02 && !m.cSal && Math.abs(pH(m, v) - pk) < 0.06) return { id: 'meia', pk, texto: `Metade do caminho: aqui o pH é igual ao pKa, ${fmt(pk, 2)}.` };
    if (tampona && fr > 0.1 && fr < 0.9) return { id: 'tampao', pk, k: prox.k, texto: 'Zona de tampão: cai titulante e o pH quase não muda.' };
    return { id: 'antes', k: prox.k, texto: `Ainda sobra ${sobra} no frasco.` };
  }

  /* As contas do momento, em passos curtos (HTML). */
  function contas(m, v) {
    const eq = equivalencias(m), f = fase(m, v, eq), p = pH(m, v), e = equacao(m), V = AMOSTRA_ML + v;
    const acido = eAcido(m.frasco), nF = m.cFrasco * AMOSTRA_ML, nB = m.cBureta * v;
    const F = nomeCurto(m.frasco), B = nomeCurto(m.bureta);
    const passos = [];
    passos.push({ t: 'No frasco', c: `${fmtConc(m.cFrasco)} mol/L × ${fmt(AMOSTRA_ML, 1)} mL = <b>${fmt(nF, 2)} mmol</b> de ${F}` });
    if (m.cSal) passos.push({ t: 'Sal que forma o tampão', c: `${fmtConc(m.cSal)} mol/L × ${fmt(AMOSTRA_ML, 1)} mL = <b>${fmt(m.cSal * AMOSTRA_ML, 2)} mmol</b>` });
    passos.push({ t: 'Da bureta', c: `${fmtConc(m.cBureta)} mol/L × ${fmt(v, 2)} mL = <b>${fmt(nB, 2)} mmol</b> de ${B}` });

    const simples = m.frasco.forte && m.bureta.forte && (m.frasco.pK || [0]).length === 1 && (m.bureta.pK || [0]).length === 1;
    const titForte = m.bureta.forte && (m.bureta.pK || [0]).length === 1;
    const log = x => cientifica(x);
    if (f.id === 'equivalencia') {
      passos.push({ t: 'Equivalência', c: `${fmt(nF, 2)} mmol de ${F} pedem ${fmt(nF * eq.principal.k / eq.nB + (eq.principal.k > 1 ? (m.cSal || 0) * AMOSTRA_ML / eq.nB : 0), 2)} mmol de ${B}` });
      passos.push({ t: 'O que resta', c: simples ? 'Água e um sal neutro: pH 7.' : 'Água e o sal formado. Os íons do sal também reagem um pouco com a água, por isso o pH não é 7.' });
    } else if (simples || (f.id === 'depois' && titForte)) {
      const exc = f.id === 'depois' ? (v - eq.principal.v) * m.cBureta * eq.nB : nF - nB, h = (f.id === 'depois') !== acido;
      const conc = exc / V;
      passos.push({ t: `Sobra de ${h ? 'H<sup>+</sup>' : 'OH<sup>−</sup>'}`, c: `${fmt(exc, 2)} mmol em ${fmt(V, 1)} mL = <b>${log(conc)} mol/L</b>` });
      const curta = h ? -Math.log10(conc) : 14 + Math.log10(conc);
      if (Math.abs(curta - p) > 0.1) passos.push({ t: 'pH', c: `Só com essa sobra daria ${fmt(curta, 2)}. O sal formado também reage com ela, então vale o balanço completo.` });
      else if (h) passos.push({ t: 'pH', c: `−log(${log(conc)}) = <b>${fmt(-Math.log10(conc), 2)}</b>` });
      else passos.push({ t: 'pH', c: `14 + log(${log(conc)}) = <b>${fmt(14 + Math.log10(conc), 2)}</b>` });
    } else if ((f.id === 'tampao' || f.id === 'meia') && (m.frasco.pK || []).length >= 1) {
      const k = f.k || (eq.lista.find(x => v < x.v) || eq.principal).k, ant = k > 1 ? eq.lista[k - 2].v : 0, fim = eq.lista[k - 1].v;
      const feito = (v - ant) * m.cBureta * eq.nB + (k === 1 ? (m.cSal || 0) * AMOSTRA_ML : 0), resta = (fim - v) * m.cBureta * eq.nB;
      const razao = acido ? feito / resta : resta / feito, pk = f.pk;
      passos.push({ t: 'Tampão', c: `${fmt(resta, 2)} mmol ainda por reagir e ${fmt(feito, 2)} mmol já ${acido ? 'sem o H<sup>+</sup>' : 'com o H<sup>+</sup>'}` });
      const curta = pk + Math.log10(razao);
      if (Math.abs(curta - p) > 0.1) passos.push({ t: 'pH', c: `A conta curta do tampão daria ${fmt(curta, 2)}. Aqui ela erra, porque o ${acido ? 'H<sup>+</sup>' : 'OH<sup>−</sup>'} livre e as outras etapas também pesam. Vale o balanço completo.` });
      else passos.push({ t: 'pH', c: `pKa + log(${acido ? `${fmt(feito, 2)} ÷ ${fmt(resta, 2)}` : `${fmt(resta, 2)} ÷ ${fmt(feito, 2)}`}) = ${fmt(pk, 2)} ${Math.log10(razao) < 0 ? '−' : '+'} ${fmt(Math.abs(Math.log10(razao)), 2)} = <b>${fmt(pk + Math.log10(razao), 2)}</b>` });
    }
    else if (v > 0) {
      const falta = (eq.principal.v - v) * m.cBureta * eq.nB;
      if (falta > 0) passos.push({ t: 'Por reagir', c: `faltam <b>${fmt(falta / eq.nB, 2)} mmol</b> de ${B} para a equivalência, em ${fmt(eq.principal.v, 2)} mL` });
      else passos.push({ t: 'Sobra da bureta', c: `<b>${fmt(-falta / eq.nB, 2)} mmol</b> de ${B}` });
    }
    const q = calor(m, v);
    return { equacao: e.html, passos, pH: p, h: Math.pow(10, -p), oh: Math.pow(10, p - 14), volume: V, Q: q.Q, dT: q.dT, eq, fase: f };
  }

  /* Curva pronta para desenhar: mais pontos perto de cada equivalência. */
  function curva(m, eq) {
    eq = eq || equivalencias(m);
    const xs = new Set();
    for (let i = 0; i <= 200; i++) xs.add(i * 0.25);
    for (const e of eq.lista) for (let d = -1.5; d <= 1.5001; d += Math.abs(d) < 0.25 ? 0.0125 : 0.05) { const x = e.v + d; if (x >= 0 && x <= BURETA_ML) xs.add(+x.toFixed(4)); }
    return [...xs].sort((a, b) => a - b).map(v => [v, pH(m, v)]);
  }

  /* Substância criada pelo usuário. */
  function personalizada(d) {
    const base = d.papel === 'base', id = 'meu-' + d.nome.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + (d.sufixo || '1');
    const r = { id, nome: d.nome, papel: d.papel, forte: !!d.forte, pessoal: true, nota: d.forte ? 'Sua substância. Forte.' : `Sua substância. pK${base ? 'b' : 'a'} ${fmt(d.pk, 2)}.`, dados: d };
    if (base) { if (d.forte) r.hidroxido = true; else { r.pK = [14 - d.pk]; r.z0 = 1; r.dH = [40]; } }
    else { r.pK = [d.forte ? -7 : d.pk]; r.dH = [0]; }
    return r;
  }

  const aceitaSal = r => !r.forte && !r.hidroxido && !r.carbonato;

  /* ---------- desafio ---------- */
  const DESAFIOS = [
    { id: 'piscina', titulo: 'Redutor de pH de piscina', frasco: 'hcl', bureta: 'naoh', cB: 0.1, faixa: [0.062, 0.148], conta: 'Ácido clorídrico, diluído para a análise.' },
    { id: 'vinagre', titulo: 'Vinagre de cozinha', frasco: 'ch3cooh', bureta: 'naoh', cB: 0.1, faixa: [0.068, 0.142], conta: 'Ácido acético. A amostra já foi diluída dez vezes.' },
    { id: 'limpador', titulo: 'Limpador com amônia', frasco: 'nh3', bureta: 'hcl', cB: 0.1, faixa: [0.06, 0.15], conta: 'Aqui a base está no frasco e o ácido na bureta.' },
    { id: 'bateria', titulo: 'Água de bateria', frasco: 'h2so4', bureta: 'naoh', cB: 0.2, faixa: [0.06, 0.15], conta: 'Ácido sulfúrico diluído. Cuidado: ele tem dois H⁺.' },
    { id: 'barrilha', titulo: 'Barrilha', frasco: 'na2co3', bureta: 'hcl', cB: 0.2, faixa: [0.05, 0.14], conta: 'Carbonato de sódio: cada um pede dois H⁺ e solta gás.' }
  ];

  const achar = (lista, id) => lista.find(x => x.id === id);
  return { AMOSTRA_ML, BURETA_ML, GOTA_ML, ACIDOS, BASES, INDICADORES, DESAFIOS, achar, eAcido, etapas, pH, gasSolto, calor, equivalencias, volumeNoPH, viragem, avaliarIndicador, absIndicador, absorcao, corTela, fase, contas, curva, equacao, personalizada, aceitaSal, nomeCurto, pares, sub, fmt, fmtConc, cientifica, resolver };
});
