/* Dados e regras de química. Não mexe na tela: dá para testar no Node.
   Raios em picômetros. Átomo neutro: raio covalente (Cordero, 2008).
   Íon: raio iônico efetivo, coordenação 6 (Shannon, 1976); C, Si, Ge e As negativos: Pauling.
   Energias de ionização em kJ/mol, da 1ª à 7ª. */
(function (raiz) {
  'use strict';

  /* símbolo, nome, massa do isótopo mais comum, coluna, raio neutro, íons medidos {carga: raio}, íons comuns, energias */
  const BRUTO = [
    ['H', 'hidrogênio', 1, 1, 31, { '-1': 140 }, [1, -1], [1312]],
    ['He', 'hélio', 4, 18, 28, {}, [], [2372, 5251]],
    ['Li', 'lítio', 7, 1, 128, { 1: 76 }, [1], [520, 7298, 11815]],
    ['Be', 'berílio', 9, 2, 96, { 2: 45 }, [2], [900, 1757, 14849, 21007]],
    ['B', 'boro', 11, 13, 84, { 3: 27 }, [], [801, 2427, 3660, 25026, 32827]],
    ['C', 'carbono', 12, 14, 76, { '-4': 260, 4: 16 }, [], [1087, 2353, 4621, 6223, 37831, 47277]],
    ['N', 'nitrogênio', 14, 15, 71, { '-3': 146, 3: 16, 5: 13 }, [-3], [1402, 2856, 4578, 7475, 9445, 53267, 64360]],
    ['O', 'oxigênio', 16, 16, 66, { '-2': 140 }, [-2], [1314, 3388, 5301, 7469, 10990, 13327, 71330]],
    ['F', 'flúor', 19, 17, 57, { '-1': 133 }, [-1], [1681, 3374, 6050, 8408, 11023, 15164, 17868]],
    ['Ne', 'neônio', 20, 18, 58, {}, [], [2081, 3952, 6122, 9371, 12177, 15239, 19999]],
    ['Na', 'sódio', 23, 1, 166, { 1: 102 }, [1], [496, 4562, 6910, 9543, 13354, 16613, 20117]],
    ['Mg', 'magnésio', 24, 2, 141, { 2: 72 }, [2], [738, 1451, 7733, 10543, 13630, 18020, 21711]],
    ['Al', 'alumínio', 27, 13, 121, { 3: 53.5 }, [3], [578, 1817, 2745, 11577, 14842, 18379, 23326]],
    ['Si', 'silício', 28, 14, 111, { '-4': 271, 4: 40 }, [], [787, 1577, 3232, 4356, 16091, 19805, 23780]],
    ['P', 'fósforo', 31, 15, 107, { '-3': 212, 3: 44, 5: 38 }, [-3], [1012, 1907, 2914, 4964, 6274, 21267, 25431]],
    ['S', 'enxofre', 32, 16, 105, { '-2': 184, 4: 37, 6: 29 }, [-2], [1000, 2252, 3357, 4556, 7004, 8496, 27107]],
    ['Cl', 'cloro', 35, 17, 102, { '-1': 181, 7: 27 }, [-1], [1251, 2298, 3822, 5159, 6542, 9362, 11018]],
    ['Ar', 'argônio', 40, 18, 106, {}, [], [1521, 2666, 3931, 5771, 7238, 8781, 11995]],
    ['K', 'potássio', 39, 1, 203, { 1: 138 }, [1], [419, 3052, 4420, 5877, 7975, 9590, 11343]],
    ['Ca', 'cálcio', 40, 2, 176, { 2: 100 }, [2], [590, 1145, 4912, 6491, 8153, 10496, 12270]],
    ['Sc', 'escândio', 45, 3, 170, { 3: 74.5 }, [3], [633, 1235, 2389, 7091, 8843, 10679, 13310]],
    ['Ti', 'titânio', 48, 4, 160, { 2: 86, 3: 67, 4: 60.5 }, [3, 4], [659, 1310, 2653, 4175, 9581, 11533, 13590]],
    ['V', 'vanádio', 51, 5, 153, { 2: 79, 3: 64, 4: 58, 5: 54 }, [2, 3], [651, 1414, 2830, 4507, 6299, 12363, 14530]],
    ['Cr', 'crômio', 52, 6, 139, { 2: 80, 3: 61.5, 4: 55, 5: 49, 6: 44 }, [2, 3], [653, 1591, 2987, 4743, 6702, 8745, 15455]],
    ['Mn', 'manganês', 55, 7, 139, { 2: 83, 3: 64.5, 4: 53, 7: 46 }, [2, 3], [717, 1509, 3248, 4940, 6990, 9220, 11500]],
    ['Fe', 'ferro', 56, 8, 132, { 2: 78, 3: 64.5, 4: 58.5 }, [2, 3], [763, 1562, 2957, 5290, 7240, 9560, 12060]],
    ['Co', 'cobalto', 59, 9, 126, { 2: 74.5, 3: 61, 4: 53 }, [2, 3], [760, 1648, 3232, 4950, 7670, 9840, 12440]],
    ['Ni', 'níquel', 58, 10, 124, { 2: 69, 3: 60, 4: 48 }, [2], [737, 1753, 3395, 5300, 7339, 10400, 12800]],
    ['Cu', 'cobre', 63, 11, 132, { 1: 77, 2: 73, 3: 54 }, [1, 2], [746, 1958, 3555, 5536, 7700, 9900, 13400]],
    ['Zn', 'zinco', 64, 12, 122, { 2: 74 }, [2], [906, 1733, 3833, 5731, 7970, 10400, 12900]],
    ['Ga', 'gálio', 69, 13, 122, { 3: 62 }, [3], [579, 1979, 2963, 6180]],
    ['Ge', 'germânio', 74, 14, 120, { '-4': 272, 2: 73, 4: 53 }, [], [762, 1538, 3302, 4411, 9020]],
    ['As', 'arsênio', 75, 15, 119, { '-3': 222, 3: 58, 5: 46 }, [-3], [947, 1798, 2735, 4837, 6043, 12310]],
    ['Se', 'selênio', 80, 16, 120, { '-2': 198, 4: 50, 6: 42 }, [-2], [941, 2045, 2974, 4144, 6590, 7880, 14990]],
    ['Br', 'bromo', 79, 17, 120, { '-1': 196, 7: 39 }, [-1], [1140, 2103, 3470, 4560, 5760, 8550, 9940]],
    ['Kr', 'criptônio', 84, 18, 116, {}, [], [1351, 2350, 3565, 5070, 6240, 7570, 10710]]
  ];
  const ANIONS = { H: 'hidreto', C: 'carbeto', N: 'nitreto', O: 'óxido', F: 'fluoreto', Si: 'siliceto', P: 'fosfeto', S: 'sulfeto', Cl: 'cloreto', Ge: 'germaneto', As: 'arseneto', Se: 'seleneto', Br: 'brometo' };
  const NOBRES = { 2: 'hélio', 10: 'neônio', 18: 'argônio', 36: 'criptônio' };
  const LETRAS = ['K', 'L', 'M', 'N'];
  const ROMANO = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

  const ELEMENTOS = BRUTO.map((b, i) => {
    const Z = i + 1, coluna = b[3];
    const periodo = Z <= 2 ? 1 : Z <= 10 ? 2 : Z <= 18 ? 3 : 4;
    const tipo = coluna === 18 ? 'nobre' : coluna >= 3 && coluna <= 12 ? 'transicao'
      : ['B', 'C', 'Si', 'Ge'].includes(b[0]) ? 'compartilha'
      : ANIONS[b[0]] ? 'ametal' : 'metal';
    const maxAnion = ANIONS[b[0]] ? (Z === 1 ? 1 : 18 - coluna) : 0;
    return { Z, s: b[0], nome: b[1], A: b[2], coluna, periodo, tipo, raio: b[4], ions: b[5], comuns: b[6], energia: b[7], maxAnion, maxCation: Math.min(7, Z) };
  });
  const el = Z => ELEMENTOS[Z - 1];

  /* ---------- distribuição eletrônica ---------- */
  const ORDEM = [[1, 's', 2], [2, 's', 2], [2, 'p', 6], [3, 's', 2], [3, 'p', 6], [4, 's', 2], [3, 'd', 10], [4, 'p', 6]];
  const PESO = { s: 0, p: 1, d: 2 };
  function preencher(n) {
    const c = [];
    for (const [k, l, cap] of ORDEM) { if (n <= 0) break; const e = Math.min(n, cap); c.push({ n: k, l, e }); n -= e; }
    return c;
  }
  function configuracao(Z, q) {
    const eletrons = Z - q;
    if (eletrons <= 0) return [];
    let c = preencher(q < 0 ? eletrons : Z);
    const acha = (n, l) => c.find(o => o.n === n && o.l === l);
    // Crômio e cobre: um elétron de 4s passa para 3d.
    if (q >= 0 && (Z === 24 || Z === 29)) { acha(4, 's').e--; acha(3, 'd').e++; }
    // Quem sai primeiro é a camada mais externa (4s antes de 3d).
    for (let falta = Math.max(0, q); falta > 0; falta--) {
      const fora = c.filter(o => o.e > 0).sort((a, b) => b.n - a.n || PESO[b.l] - PESO[a.l])[0];
      fora.e--;
    }
    // V+, Co+ e Ni+ isolados: o 4s que sobrou também passa para 3d.
    if (q === 1 && (Z === 23 || Z === 27 || Z === 28)) { acha(4, 's').e--; acha(3, 'd').e++; }
    return c.filter(o => o.e > 0).sort((a, b) => a.n - b.n || PESO[a.l] - PESO[b.l]);
  }
  function camadas(Z, q) {
    const r = [];
    for (const o of configuracao(Z, q)) r[o.n - 1] = (r[o.n - 1] || 0) + o.e;
    return r;
  }

  /* ---------- raio ---------- */
  const NEF = [0, 1, 2, 3, 3.7];
  /* Tamanho relativo pela regra de Slater; serve só para completar o que não foi medido. */
  function slater(Z, q) {
    const c = configuracao(Z, q); if (!c.length) return 0;
    const fora = c[c.length - 1].n, dentro = c.filter(o => o.n === fora);
    const grupo = o => o.n * 2 + (o.l === 'd' ? 1 : 0);
    const alvo = dentro[dentro.length - 1], g = grupo(alvo);
    let s = 0;
    for (const o of c) {
      if (grupo(o) === g) s += (o.e - (o === alvo ? 1 : 0)) * (alvo.n === 1 ? 0.30 : 0.35);
      else if (alvo.l === 'd') s += o.n < alvo.n || o.l !== 'd' ? o.e : 0;
      else s += o.e * (o.n === alvo.n - 1 ? 0.85 : 1);
    }
    return NEF[fora] * NEF[fora] / Math.max(0.6, Z - s);
  }
  function raio(Z, q) {
    const E = el(Z);
    if (q === 0) return { pm: E.raio, medido: true };
    if (Z - q <= 0) return { pm: 0, medido: true };
    if (E.ions[q] !== undefined) return { pm: E.ions[q], medido: true };
    const pontos = [[0, E.raio]].concat(Object.keys(E.ions).map(k => [+k, E.ions[k]])).sort((a, b) => a[0] - b[0]);
    let a = null, b = null;
    for (const p of pontos) { if (p[0] < q) a = p; else if (!b) b = p; }
    let pm;
    if (a && b) pm = a[1] * Math.pow(b[1] / a[1], (q - a[0]) / (b[0] - a[0]));   // entre dois medidos
    else { const p = a || b; pm = p[1] * slater(Z, q) / slater(Z, p[0]); }
    return { pm, medido: false };
  }

  /* ---------- textos ---------- */
  const plural = (n, um, muitos) => n + ' ' + (n === 1 ? um : muitos);
  const milhar = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u202f');
  const pm = v => (v < 1 ? '0' : v < 100 && v % 1 ? v.toFixed(1).replace('.', ',').replace(',0', '') : String(Math.round(v)));
  const carga = q => q === 0 ? '' : (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '\u2212');
  const maiuscula = s => s[0].toUpperCase() + s.slice(1);
  const comum = (Z, q) => q === 0 || el(Z).comuns.includes(q);
  function nome(Z, q) {
    const E = el(Z);
    if (q === 0) return 'átomo neutro';
    if (q < 0) return 'ânion ' + (q === -E.maxAnion ? ANIONS[E.s] : 'de ' + E.nome);
    if (Z === 1) return 'cátion hidrogênio';
    return 'cátion ' + E.nome + (E.tipo === 'transicao' && !(E.comuns.length === 1 && E.comuns[0] === q) ? '(' + ROMANO[q] + ')' : '');
  }
  const igualA = (Z, q) => { const e = Z - q; return q !== 0 && NOBRES[e] && camadas(Z, q).join() === camadas(e, 0).join() ? NOBRES[e] : null; };
  const ORDINAL = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo'];
  const VEZES = ['', '', 'o dobro', 'três vezes', 'quatro vezes', 'cinco vezes', 'seis vezes', 'sete vezes', 'oito vezes', 'nove vezes', 'dez vezes', 'onze vezes', 'doze vezes', 'treze vezes', 'catorze vezes'];

  function explicacao(Z, q) {
    const E = el(Z), n = Z - q, c = camadas(Z, q), c0 = camadas(Z, 0), fora = c0[c0.length - 1];
    if (q === 0) {
      const base = Z === 1 ? 'Um próton e um elétron: as cargas se anulam. ' : Z + ' prótons e ' + Z + ' elétrons: as cargas se anulam. ';
      if (E.tipo === 'nobre') return base + 'A camada externa está completa, por isso ele quase não forma íons.';
      if (Z === 1) return base + 'Pode perder o elétron ou ganhar mais um.';
      if (E.tipo === 'transicao') return base + (Z === 29 || Z === 24 ? 'O elétron da camada N sai primeiro.' : 'Os elétrons da camada N saem primeiro.');
      if (E.tipo === 'compartilha') return base + 'Prefere compartilhar elétrons a virar íon.';
      if (E.tipo === 'ametal') return base + (E.maxAnion === 1 ? 'Falta 1 elétron para completar a camada externa.' : 'Faltam ' + E.maxAnion + ' elétrons para completar a camada externa.');
      return base + (fora === 1 ? 'O elétron sozinho na camada externa sai com facilidade.' : 'Os ' + fora + ' elétrons da camada externa saem com facilidade.');
    }
    if (n === 0) return Z === 1 ? 'Sem o elétron, sobra só um próton: isso é o H⁺.' : 'Todos os elétrons saíram: sobra só o núcleo.';
    const razao = q > 1 && E.energia[q - 1] && E.energia[q - 2] ? E.energia[q - 1] / E.energia[q - 2] : 1;
    if (q > 0 && !comum(Z, q) && razao > 2.6 && comum(Z, q - 1)) {
      const v = Math.round(razao);
      return 'O ' + ORDINAL[q] + ' elétron custou ' + milhar(E.energia[q - 1]) + ' kJ/mol, ' + (VEZES[v] || v + ' vezes') + ' o preço do anterior. Por isso o ' + E.nome + ' costuma parar antes.';
    }
    const conta = plural(Z, 'próton segura ', 'prótons seguram ') + plural(n, 'elétron', 'elétrons');
    if (q > 0) {
      if (c.length < c0.length) return 'A camada ' + LETRAS[c0.length - 1] + ' ficou vazia. Agora ' + conta + ', cada um puxado com mais força, e a nuvem encolhe.';
      return 'Agora ' + conta + '. Cada um é puxado com mais força, e a nuvem encolhe.';
    }
    if (c.length > c0.length) return conta + '. Abriu uma camada nova, e a nuvem cresce.';
    return conta + '. Com mais elétrons se repelindo, a nuvem se espalha.';
  }

  /* O que os botões dizem antes de a pessoa clicar. */
  function podeTirar(Z, q) {
    const E = el(Z);
    if (Z - q <= 0) return { ok: false, nota: 'não sobrou nenhum' };
    if (q >= E.maxCation) return { ok: false, nota: 'o modelo para em 7+' };
    if (q < 0) return { ok: true, nota: 'volta para ' + (q === -1 ? 'o átomo neutro' : 'a carga ' + carga(q + 1)) };
    return { ok: true, nota: E.energia[q] ? 'custa ' + milhar(E.energia[q]) + ' kJ/mol' : 'custa mais que o anterior' };
  }
  function podeDar(Z, q) {
    const E = el(Z);
    if (q > 0) return { ok: true, nota: 'volta para ' + (q === 1 ? 'o átomo neutro' : 'a carga ' + carga(q - 1)) };
    const faltam = E.maxAnion + q;
    if (faltam > 0) return { ok: true, nota: faltam === 1 ? 'falta 1 na camada' : 'faltam ' + faltam + ' na camada' };
    return { ok: false, recusa: true, nota: E.maxAnion || E.tipo === 'nobre' ? 'camada completa' : 'não costuma ficar' };
  }
  function recusa(Z, q) {
    const E = el(Z);
    if (E.tipo === 'nobre') return 'A camada externa do ' + E.nome + ' já está completa. O elétron não fica preso.';
    if (E.maxAnion) return 'A camada está completa. Os elétrons que já estão ali empurram o novo para longe.';
    if (E.s === 'B') return 'O boro prefere compartilhar elétrons. Um a mais não costuma ficar.';
    return maiuscula(E.nome) + ' é metal: segura mal os próprios elétrons e quase nunca fica com um a mais.';
  }

  /* ---------- comparar ---------- */
  const ref = t => { const m = t.match(/^([A-Z][a-z]?)(\d?)([+-]?)$/), Z = ELEMENTOS.find(e => e.s === m[1]).Z; return { Z, q: m[3] ? (m[3] === '+' ? 1 : -1) * (+m[2] || 1) : 0 }; };
  const lista = t => t.split(' ').map(ref);
  const SERIES = [
    { id: 'dez', nome: '10 elétrons', itens: lista('N3- O2- F- Na+ Mg2+ Al3+'), texto: 'Todos têm 10 elétrons. Quanto mais prótons no núcleo, mais forte é a atração e menor é a nuvem.' },
    { id: 'dezoito', nome: '18 elétrons', itens: lista('P3- S2- Cl- K+ Ca2+ Sc3+'), texto: 'Todos têm 18 elétrons. O núcleo do escândio tem 6 prótons a mais que o do fósforo e aperta muito mais a nuvem.' },
    { id: 'periodo', nome: '3º período', itens: lista('Na Mg Al Si P S Cl'), texto: 'As camadas são as mesmas três. A cada passo entra um próton, a atração cresce e o átomo diminui.' },
    { id: 'metais', nome: 'Família 1', itens: lista('Li Li+ Na Na+ K K+'), texto: 'Descendo a família, cada átomo tem uma camada a mais. Ao perder um elétron, todos encolhem.' },
    { id: 'halogenios', nome: 'Família 17', itens: lista('F F- Cl Cl- Br Br-'), texto: 'Ao ganhar um elétron, os três crescem: há mais repulsão para a mesma quantidade de prótons.' }
  ];

  /* ---------- desafio ---------- */
  const NEUTRO_ION = { cation: lista('Li+ Na+ K+ Mg2+ Ca2+ Al3+ Zn2+'), anion: lista('F- Cl- Br- O2- S2- N3-') };
  const DEZ = lista('N3- O2- F- Na+ Mg2+ Al3+'), DEZOITO = lista('P3- S2- Cl- K+ Ca2+ Sc3+');
  const PERIODOS = [lista('Li Be B C N O F'), lista('Na Mg Al Si P S Cl')];
  const FAMILIAS = [lista('Li Na K'), lista('F Cl Br'), lista('Be Mg Ca'), lista('O S Se')];
  function sortear(tipo, rnd) {
    const um = l => l[Math.floor(rnd() * l.length)];
    if (tipo === 'cation' || tipo === 'anion') { const i = um(NEUTRO_ION[tipo]); return [i, { Z: i.Z, q: 0 }]; }
    if (tipo === 'ferro') return lista('Fe2+ Fe3+');
    const grupo = um(tipo === 'iso' ? [DEZ, DEZOITO] : tipo === 'periodo' ? PERIODOS : FAMILIAS);
    for (;;) {
      const a = um(grupo), b = um(grupo), x = raio(a.Z, a.q).pm, y = raio(b.Z, b.q).pm;
      if (a !== b && Math.max(x, y) / Math.min(x, y) > 1.12) return [a, b];
    }
  }
  function rodada(rnd) {
    rnd = rnd || Math.random;
    const vistos = new Set(), saida = [];
    for (const tipo of ['cation', 'anion', 'familia', 'periodo', 'iso', 'ferro', 'iso', 'periodo']) {
      let par, chave, volta = 0;
      do { par = sortear(tipo, rnd); chave = par.map(p => p.Z + '/' + p.q).sort().join(); } while (vistos.has(chave) && ++volta < 40);
      vistos.add(chave);
      if (rnd() < 0.5) par.reverse();
      saida.push({ tipo, par, certo: raio(par[0].Z, par[0].q).pm > raio(par[1].Z, par[1].q).pm ? 0 : 1 });
    }
    return saida;
  }
  function porque(p) {
    const g = p.par[p.certo], m = p.par[1 - p.certo], G = el(g.Z), M = el(m.Z);
    switch (p.tipo) {
      case 'cation': return 'O cátion tem os mesmos ' + g.Z + ' prótons para menos elétrons. Cada um é puxado com mais força.';
      case 'anion': return 'O ânion tem os mesmos ' + g.Z + ' prótons para mais elétrons. Eles se repelem e se espalham.';
      case 'familia': return maiuscula(G.nome) + ' tem ' + camadas(g.Z, 0).length + ' camadas, e ' + M.nome + ' tem ' + camadas(m.Z, 0).length + '. Mais camadas, átomo maior.';
      case 'periodo': return 'Os dois têm ' + camadas(g.Z, 0).length + ' camadas, mas ' + G.nome + ' tem menos prótons para puxar os elétrons.';
      case 'ferro': return 'O Fe³⁺ perdeu um elétron a mais. Os 26 prótons puxam com mais força os 23 que ficaram.';
      default: return 'Os dois têm ' + (g.Z - g.q) + ' elétrons. Com ' + g.Z + ' prótons contra ' + m.Z + ', o núcleo do ' + G.nome + ' puxa menos.';
    }
  }

  const Q = { ELEMENTOS, LETRAS, SERIES, el, configuracao, camadas, raio, carga, nome, comum, igualA, explicacao, podeTirar, podeDar, recusa, rodada, porque, pm, milhar, maiuscula };
  raiz.Quimica = Q;
  if (typeof module !== 'undefined') module.exports = Q;
})(typeof window !== 'undefined' ? window : globalThis);
