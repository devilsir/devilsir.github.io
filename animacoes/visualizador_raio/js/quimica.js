/* Regras de química: espécies, comparações e textos. Não mexe na tela, então dá para testar no Node.
   Raio sempre em picômetros. Átomo neutro usa raio covalente; íon usa raio iônico em cristal. */
(function (raiz) {
  'use strict';
  const DADOS = raiz.DadosRaio || require('./dados.js');

  /* ---------- de onde vem cada número ---------- */
  /* classe: 'cristal' e 'covalente' podem ir lado a lado; 'isolado' e 'orbital' medem outra coisa. */
  const F = (nome, url, metodo, classe, nota) => ({ nome, url, metodo, classe, nota: nota || '' });
  const FONTES = {
    cordero: F('Cordero e outros (2008)', 'https://doi.org/10.1039/B801115J', 'raio covalente', 'covalente'),
    pyykko: F('Pyykkö e Atsumi (2009)', 'https://doi.org/10.1002/chem.200800987', 'raio covalente', 'covalente', 'valor calculado'),
    s: F('Shannon (1976)', 'https://doi.org/10.1107/S0567739476001551', 'raio iônico efetivo', 'cristal'),
    h: F('Hawthorne e Gagné (2024)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11301896/', 'distâncias em cristais', 'cristal'),
    p: F('Pauling (1927)', 'https://doi.org/10.1021/ja01402a019', 'modelo de Pauling', 'cristal', 'valor calculado'),
    l: F('Lang e Smith (2010)', 'https://doi.org/10.1039/C0DT00401D', 'esferas deformáveis', 'cristal', 'valor calculado'),
    d: F('Dawes e outros (1989)', 'https://doi.org/10.1021/ic00310a023', 'contatos no cristal', 'cristal', 'raio mínimo'),
    m: F('Alsalman e outros (2023)', 'https://doi.org/10.1016/j.commatsci.2023.112350', 'previsão por aprendizado de máquina', 'cristal'),
    n: F('Alsalman e outros (2025)', 'https://doi.org/10.1016/j.commatsci.2024.113491', 'distâncias em cristais', 'cristal', 'valor calibrado'),
    v: F('David (1986)', 'https://doi.org/10.1016/0022-5088(86)90511-4', 'raio cristalográfico', 'cristal', 'valor estimado'),
    b: F('Bilewicz (2000)', 'https://doi.org/10.1524/ract.2000.88.12.833', 'cálculo relativístico', 'cristal', 'valor previsto'),
    i: F('Ionova (2002)', 'https://doi.org/10.1070/RC2002v071n05ABEH000712', 'estimativa cristalográfica', 'cristal', 'valor previsto'),
    e: F('Pershina (2014)', 'https://doi.org/10.1007/978-3-642-37466-1_3', 'estimativa cristalográfica', 'cristal', 'valor previsto'),
    f: F('Fricke (1975)', 'https://doi.org/10.1007/BFb0116498', 'previsão teórica', 'cristal', 'valor previsto'),
    c: F('Keller e outros (1974)', 'https://doi.org/10.1021/j100612a015', 'previsão teórica', 'cristal', 'valor previsto'),
    r: F('Rahm e outros (2016)', 'https://rahmlab.com/radii-of-the-elements/', 'íon sozinho, pela densidade eletrônica', 'isolado', 'valor calculado'),
    a: F('Al-Sharaa e outros (2026)', 'https://doi.org/10.62476/apr.8130', 'distância mais provável do orbital 2s', 'orbital', 'valor calculado'),
    k: F('Al-Kazrajy e Al-Khafaji (2023)', 'https://www.multiresearchjournal.com/admin/uploads/archives/archive-1686050129.pdf', 'distância média do orbital 2p', 'orbital', 'valor calculado'),
    z: F('Haug (2026)', 'https://doi.org/10.3390/atoms14070059', 'distância mais provável do orbital 1s', 'orbital', 'modelo de Dirac')
  };
  const ORDEM_FONTES = 'splvbiefcdhnm';
  const CODIGOS = { E: 'estimado por Shannon', C: 'calculado pela força da ligação', R: 'de curvas de raio e volume', M: 'de óxidos metálicos', A: 'valor de Ahrens (1952)', P: 'valor de Pauling (1960)' };
  const ROMANO = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12, XIV: 14 };

  /* ---------- tabela periódica ---------- */
  const GRADE = [
    'H - - - - - - - - - - - - - - - - He', 'Li Be - - - - - - - - - - B C N O F Ne', 'Na Mg - - - - - - - - - - Al Si P S Cl Ar',
    'K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr', 'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe',
    'Cs Ba - Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn', 'Fr Ra - Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og',
    '- - La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu -', '- - Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr -'
  ];
  const LUGAR = {};
  GRADE.forEach((l, i) => l.split(' ').forEach((s, c) => { if (s !== '-') LUGAR[s] = { linha: i + 1, coluna: c + 1 }; }));

  /* Cargas que aparecem como botão. A primeira é a que entra em "Íons comuns"; "~" avisa que o elemento quase não forma íon simples. */
  const CARGAS = {};
  ('H:1,-1 Li:1 Be:2 B:~3 C:~-4,4 N:-3,3,5 O:-2 F:-1 Na:1 Mg:2 Al:3 Si:~4,-4 P:-3,3,5 S:-2,4,6 Cl:-1,7 K:1 Ca:2 Sc:3 Ti:4,2,3 V:3,2,4,5 Cr:3,2,6 Mn:2,3,4,7 ' +
    'Fe:2,3 Co:2,3 Ni:2,3 Cu:2,1 Zn:2 Ga:3 Ge:~4,2,-4 As:-3,3,5 Se:-2,4,6 Br:-1,7 Rb:1 Sr:2 Y:3 Zr:4 Nb:5,3,4 Mo:6,3,4,5 Tc:7,4,5 Ru:3,4,5 Rh:3,4 Pd:2,4 Ag:1 Cd:2 In:3 ' +
    'Sn:2,4 Sb:3,5 Te:-2,4,6 I:-1,5,7 Cs:1 Ba:2 La:3 Ce:3,4 Pr:3,4 Nd:3 Pm:3 Sm:3,2 Eu:3,2 Gd:3 Tb:3,4 Dy:3 Ho:3 Er:3 Tm:3 Yb:3,2 Lu:3 Hf:4 Ta:5,3,4 W:6,4,5 Re:7,4,6 ' +
    'Os:4,6,8 Ir:3,4 Pt:2,4 Au:3,1 Hg:2,1 Tl:3,1 Pb:2,4 Bi:3,5 Po:4 Fr:1 Ra:2 Ac:3 Th:4 Pa:5,4 U:6,3,4 Np:5,3,4,6 Pu:4,3,6 Am:3,4 Cm:3,4 Bk:3,4 Cf:3,4 Es:3 Fm:3 Md:3 No:2 Lr:3 ' +
    'Rf:4 Db:5,4 Sg:6,4 Bh:7,4 Hs:8,4 Mt:4 Ds:4 Nh:~1 Fl:2 Mc:1,3').split(' ').forEach(t => { const [s, l] = t.split(':'); CARGAS[s] = { raro: l[0] === '~', lista: l.replace('~', '').split(',').map(Number) }; });

  const ANIONS = { H: 'hidreto', C: 'carbeto', N: 'nitreto', O: 'óxido', F: 'fluoreto', Si: 'siliceto', P: 'fosfeto', S: 'sulfeto', Cl: 'cloreto', Ge: 'germaneto', As: 'arseneto', Se: 'seleneto', Br: 'brometo', Te: 'telureto', I: 'iodeto' };
  const partir = t => t.split('.').map(Number);
  const BOHR = 52.9177210544, ALFA = 0.0072973525643;

  const ELEMENTOS = DADOS.map((d, i) => {
    const Z = i + 1, [s, nome, cov, cam, regs, camIons] = d, { linha, coluna } = LUGAR[s];
    const registros = regs.map(([q, nc, spin, pm, f, x = '']) => {
      const romano = typeof nc === 'string' ? nc : '';
      return {
        q, nc: romano ? ROMANO[romano.replace(/(SQ|PY)$/, '')] : nc, geo: romano.endsWith('SQ') ? 'quadrado-planar' : romano.endsWith('PY') ? 'piramidal' : '',
        spin: spin === 'A' ? 'alto' : spin === 'B' ? 'baixo' : '', pm, f,
        extra: f === 's' ? [...x].map(c => CODIGOS[c]).filter(Boolean).join(', ') : x[0] === '±' ? 'desvio de ' + x.slice(1) + ' pm' : x
      };
    });
    // com um elétron só, o tamanho do orbital 1s sai de uma conta
    if (Z > 1) registros.push({ q: Z - 1, nc: null, geo: '', spin: '', pm: BOHR / Z * Math.sqrt(1 - (Z * ALFA) ** 2), f: 'z', extra: '' });
    registros.forEach((r, k) => { r.i = k; });
    const camadas = { 0: partir(cam) }; for (const q in camIons) camadas[q] = partir(camIons[q]); camadas[Z - 1] = [1]; if (Z === 1) { camadas[1] = []; camadas[0] = [1]; }
    const c = CARGAS[s];
    return {
      Z, s, nome, cov, linha, coluna, registros, camadas, cargas: c ? c.lista.slice().sort((a, b) => a - b) : [], comum: c && !c.raro ? c.lista[0] : null, principal: c ? c.lista[0] : null,
      periodo: linha === 8 ? 6 : linha === 9 ? 7 : linha, bloco: linha === 8 ? 'lantanídios' : linha === 9 ? 'actinídios' : 'grupo ' + coluna, nobre: coluna === 18, previsto: Z > 108
    };
  });
  const PORSIMBOLO = new Map(ELEMENTOS.map(e => [e.s, e]));
  const el = Z => ELEMENTOS[Z - 1];

  /* O registro que representa a carga: cristal, Shannon primeiro, seis vizinhos, spin alto. */
  const peso = r => ORDEM_FONTES.indexOf(r.f) * 1000 + (r.nc === null ? 90 : Math.abs(r.nc - 6) * 4) + (r.geo ? 2 : 0) + (r.spin === 'baixo' ? 1 : 0);
  function padrao(Z, q) {
    const l = el(Z).registros.filter(r => r.q === q && FONTES[r.f].classe === 'cristal');
    return l.length ? l.reduce((m, r) => peso(r) < peso(m) ? r : m) : null;
  }

  function especie(Z, q, reg) {
    const E = el(Z), proton = Z === 1 && q === 1 && !reg;
    if (q && !proton && !reg) { reg = padrao(Z, q) || E.registros.find(r => r.q === q); if (!reg) return null; }
    const fonte = q ? FONTES[reg ? reg.f : 's'] : FONTES[Z <= 96 ? 'cordero' : 'pyykko'];
    return { Z, q, E, reg: reg || null, pm: proton ? 0 : q ? reg.pm : E.cov, proton, fonte, classe: proton ? 'nucleo' : fonte.classe, camadas: E.camadas[q] || null, eletrons: Z - q };
  }
  const igual = (a, b) => a.Z === b.Z && a.q === b.q && a.reg === b.reg;

  /* ---------- texto curto ---------- */
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const num = (v, casas) => (Math.round(v * 10 ** (casas || 0)) / 10 ** (casas || 0)).toFixed(casas || 0).replace(/\.0+$/, '').replace('.', ',').replace('-', '−');
  const pm = v => num(v, Math.abs(v) < 100 ? 1 : 0);
  const carga = q => !q ? '' : (Math.abs(q) > 1 ? String(Math.abs(q)).replace(/\d/g, d => SUP[d]) : '') + (q > 0 ? '⁺' : '⁻');
  const simbolo = e => (e.E || el(e.Z)).s + carga(e.q);
  const plural = (n, um, muitos) => n + ' ' + (n === 1 ? um : muitos);
  const maiuscula = t => t[0].toUpperCase() + t.slice(1);
  /* Sobrescritos Unicode viram <sup>, para a letra ficar igual à do resto. */
  const html = t => t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, m => '<sup>' + [...m].map(c => c === '⁺' ? '+' : c === '⁻' ? '−' : SUP.indexOf(c)).join('') + '</sup>');
  function nome(e) {
    if (!e.q) return e.E.nome;
    if (e.proton) return 'próton';
    if (e.q < 0) return ANIONS[e.E.s] && e.q === Math.min(...e.E.cargas, 0) ? ANIONS[e.E.s] : 'ânion de ' + e.E.nome;
    return 'cátion ' + e.E.nome;
  }
  const situacao = r => !r ? '' : [r.nc ? plural(r.nc, 'vizinho', 'vizinhos') : '', r.geo, r.spin && 'spin ' + r.spin].filter(Boolean).join(', ');

  /* Texto → espécie. "Na", "Mg2+", "Mg2+@4" (vizinhos), "Fe3+@6B" (spin baixo), "Mg2+.12" (registro). */
  function ler(t) {
    const m = /^([A-Z][a-z]?)(\d{0,3})([+-]?)(?:@(\d+)([AB]?)|\.(\d+))?$/.exec(String(t).trim()); if (!m) return null;
    const E = PORSIMBOLO.get(m[1]); if (!E || (m[2] && !m[3])) return null;
    const q = m[3] ? (m[3] === '+' ? 1 : -1) * (+m[2] || 1) : 0; let r = null;
    if (q && m[4]) r = E.registros.find(x => x.q === q && x.f === 's' && x.nc === +m[4] && !x.geo && (!m[5] || x.spin === (m[5] === 'A' ? 'alto' : 'baixo')));
    if (q && m[6]) { r = E.registros[+m[6]]; if (r && r.q !== q) r = null; }
    return especie(E.Z, q, r);
  }
  const escrever = e => e.E.s + (e.q ? (Math.abs(e.q) > 1 ? Math.abs(e.q) : '') + (e.q > 0 ? '+' : '-') + (e.reg && (e.reg !== padrao(e.Z, e.q) || (e.Z === 1 && e.q === 1)) ? '.' + e.reg.i : '') : '');

  const limpo = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  function buscar(t) {
    const q = limpo(t).replace(/\d*[+-]$/, ''); if (!q) return [];
    const exato = ELEMENTOS.filter(e => e.s.toLowerCase() === q || String(e.Z) === q || limpo(e.nome) === q);
    return exato.concat(ELEMENTOS.filter(e => !exato.includes(e) && limpo(e.nome).startsWith(q)));
  }

  /* ---------- camadas em corte ---------- */
  /* Fronteira de cada camada de dentro, em pm. No átomo neutro, a penúltima fronteira é o raio do íon que sobra quando a última camada
     sai: por isso o íon encaixa certinho dentro do átomo. Só a camada externa muda de tamanho. */
  function fronteiras(e) {
    const n = (e.camadas || []).length, R = Math.max(0, e.pm); if (n < 2 || !R) return [];
    const E = e.E, n0 = E.camadas[0].length, sai = E.cargas.filter(q => q > 0 && q < 4 && E.camadas[q] && E.camadas[q].length === n0 - 1).map(q => padrao(e.Z, q)).filter(Boolean);
    let miolo = sai.length ? sai[0].pm : E.cov * (0.42 + 0.05 * n0); miolo = Math.min(Math.max(miolo, E.cov * 0.3), E.cov * 0.86);
    const l = []; for (let k = 1; k < n; k++) l.push(miolo * Math.pow(k / Math.max(1, n0 - 1), 0.88));
    const teto = R * (n < 4 ? 0.74 : 0.82), f = Math.min(1, teto / l[l.length - 1]); return l.map(x => x * f);
  }

  /* Vizinhos de um íon no cristal, como direções a partir do centro. */
  function vizinhos(nc, geo) {
    const n = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, anel = (k, y, g) => Array.from({ length: k }, (_, i) => { const a = (i / k) * Math.PI * 2 + (g || 0); return n([Math.cos(a), y, Math.sin(a)]); });
    if (geo === 'quadrado-planar') return anel(4, 0);
    switch (nc) {
      case 1: return [[1, 0, 0]]; case 2: return [[1, 0, 0], [-1, 0, 0]]; case 3: return anel(3, 0);
      case 4: return geo ? anel(4, -0.3).slice(0, 4) : [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].map(n);
      case 5: return anel(3, 0).concat([[0, 1, 0], [0, -1, 0]]);
      case 6: return anel(4, 0).concat([[0, 1, 0], [0, -1, 0]]);
      case 7: return anel(5, 0).concat([[0, 1, 0], [0, -1, 0]]);
      case 8: return anel(4, 0.7).concat(anel(4, -0.7));
      case 9: return anel(3, 0.85).concat(anel(3, -0.85), anel(3, 0, Math.PI / 3));
      case 12: return anel(4, 0, 0.4).concat(anel(4, 1, 0.4 + Math.PI / 4), anel(4, -1, 0.4 + Math.PI / 4));
      default: return Array.from({ length: nc || 0 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / nc, a = i * 2.39996, r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a)]; });
    }
  }
  /* Quem fica encostado no íon: óxido para os cátions, um cátion pequeno para os ânions. */
  const parceiro = e => e.q > 0 ? especie(8, -2) : e.q === -1 ? especie(11, 1) : e.q === -2 ? especie(12, 2) : especie(13, 3);

  /* ---------- comparar ---------- */
  const ORD = ['', 'primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta', 'sétima'];
  const outraRegua = e => e.classe === 'isolado' || e.classe === 'orbital';
  function quanto(a, b, A, B) {
    const d = (b.pm - a.pm) / a.pm;
    if (Math.abs(d) < 0.015) return A + ' e ' + B + ' têm quase o mesmo raio';
    if (d >= 1) return B + ' tem ' + num(b.pm / a.pm, 1) + ' vezes o raio de ' + A;
    return B + ' é ' + num(Math.abs(d) * 100) + '% ' + (d < 0 ? 'menor' : 'maior') + ' que ' + A;
  }
  function comparar(a, b) {
    const A = simbolo(a), B = simbolo(b);
    if (igual(a, b)) return { titulo: 'Os dois lados são iguais', texto: 'Troque o elemento ou a carga de um deles para comparar.' };
    if (a.proton || b.proton) return { titulo: 'H⁺ é só um próton', texto: 'Sem elétron não existe nuvem. O que sobra é o núcleo, dezenas de milhares de vezes menor que um átomo.' };
    if (a.pm <= 0 || b.pm <= 0) return { titulo: 'Raio negativo não é tamanho', texto: 'O valor vem de uma conta com distâncias em cristais. Ele indica um íon enterrado na nuvem do vizinho, não uma esfera.' };
    if (outraRegua(a) !== outraRegua(b) || (outraRegua(a) && a.classe !== b.classe)) return { titulo: 'Estas medidas usam réguas diferentes', texto: 'Uma vem de distâncias entre átomos vizinhos. A outra foi calculada para um íon sozinho. Os números não mostram quem cresceu ou encolheu.' };
    const g = a.pm >= b.pm ? a : b, m = g === a ? b : a, G = simbolo(g), M = simbolo(m), perto = Math.abs(a.pm - b.pm) / g.pm < 0.015;
    const cg = (g.camadas || []).length, cm = (m.camadas || []).length;

    if (a.Z === b.Z && a.q === b.q) {
      const dif = num(Math.abs(b.pm - a.pm) / a.pm * 100), mais = b.pm >= a.pm ? 'maior' : 'menor', x = a.reg, y = b.reg;
      if (x.nc && y.nc && x.nc !== y.nc && x.spin === y.spin) return {
        titulo: 'Com ' + plural(y.nc, 'vizinho', 'vizinhos') + ', o raio é ' + dif + '% ' + mais,
        texto: (g.reg.nc > m.reg.nc ? 'É o mesmo ' + A + '. Quando há mais vizinhos em volta, eles se apertam entre si e não chegam tão perto do centro.' : 'É o mesmo ' + A + ' em cristais diferentes. Aqui o valor não segue o número de vizinhos, porque as medidas não vêm do mesmo conjunto.') };
      if (x.nc === y.nc && x.spin !== y.spin && x.spin && y.spin) return { titulo: 'No spin ' + y.spin + ', o raio é ' + dif + '% ' + mais, texto: 'É o mesmo ' + A + ', com os elétrons d arrumados de dois jeitos. No spin alto, parte deles ocupa a região que aponta para os vizinhos e os empurra para longe.' };
      return { titulo: 'O segundo valor é ' + dif + '% ' + mais, texto: 'É o mesmo ' + A + ' em dois registros. A fonte, o cristal ou o método muda o número.' };
    }
    const titulo = quanto(a, b, A, B);

    if (a.Z === b.Z) {
      const mais = a.eletrons > b.eletrons ? a : b, menos = mais === a ? b : a, dif = mais.eletrons - menos.eletrons, Mn = simbolo(menos), Ms = simbolo(mais);
      if (mais !== g || perto) return { titulo, texto: 'O raio covalente e o raio iônico são medidos de modos diferentes. Aqui essa diferença esconde o efeito dos elétrons.' };
      if (!mais.q) {
        const saiu = (mais.camadas || []).length - (menos.camadas || []).length;
        if (saiu > 0 && menos.camadas) return { titulo, texto: Mn + ' perdeu ' + plural(dif, 'elétron', 'elétrons') + ' e, com ' + (dif === 1 ? 'ele' : 'eles') + ', a ' + ORD[mais.camadas.length] + ' camada inteira. Os mesmos ' + a.Z + ' prótons agora puxam só ' + plural(menos.eletrons, 'elétron', 'elétrons') + '.' };
        return { titulo, texto: Mn + ' perdeu ' + plural(dif, 'elétron', 'elétrons') + '. Os mesmos ' + a.Z + ' prótons puxam com mais força os ' + menos.eletrons + ' que ficaram.' };
      }
      if (!menos.q) return { titulo, texto: Ms + ' ganhou ' + plural(dif, 'elétron', 'elétrons') + '. ' + (a.Z === 1 ? 'O mesmo próton segura' : 'Os mesmos ' + a.Z + ' prótons seguram') + ' uma nuvem com mais repulsão, e ela se espalha.' };
      return { titulo, texto: 'Os dois têm ' + a.Z + ' prótons. ' + Mn + ' tem ' + plural(dif, 'elétron', 'elétrons') + ' a menos, e cada um dos que ficaram é puxado com mais força.' };
    }
    const nm = [a, b].some(e => !e.q) && [a, b].some(e => e.q);
    if (perto) return { titulo, texto: 'Prótons, elétrons e camadas mudam ao mesmo tempo, e os efeitos quase se cancelam.' };
    if (a.eletrons === b.eletrons && m.Z > g.Z) return { titulo, texto: 'Os dois têm ' + a.eletrons + ' elétrons. ' + M + ' tem ' + m.Z + ' prótons contra ' + g.Z + ' de ' + G + ' e aperta mais a nuvem.' };
    if (cg > cm && cm) return { titulo, texto: (a.E.coluna === b.E.coluna && a.E.linha < 8 && b.E.linha < 8 ? 'Os dois são do grupo ' + a.E.coluna + '. ' : '') + G + ' tem ' + cg + ' camadas com elétrons, e ' + M + ' tem ' + cm + '. Cada camada a mais fica mais longe do núcleo.' };
    if (cg === cm && !a.q && !b.q && m.Z > g.Z) return { titulo, texto: 'Os dois têm ' + cg + ' camadas. ' + M + ' tem ' + m.Z + ' prótons contra ' + g.Z + ' de ' + G + ' e puxa a nuvem com mais força.' };
    if (cg === cm && m.Z / m.eletrons > g.Z / g.eletrons) return { titulo, texto: 'As duas nuvens têm ' + cg + ' camadas. Em ' + M + ' há mais prótons para cada elétron, e a nuvem fica mais apertada.' };
    return { titulo, texto: nm ? 'Um é átomo neutro e o outro é íon. Camadas, prótons e elétrons mudam ao mesmo tempo.' : 'Camadas, prótons e elétrons mudam ao mesmo tempo. Olhe os dois por dentro para comparar.' };
  }

  /* Como o raio de cada espécie foi obtido. */
  function medida(e) {
    if (e.proton) return { tipo: 'nada', texto: 'Um próton sozinho não tem nuvem para medir.' };
    if (!e.q) return { tipo: 'par', d: e.pm * 2, texto: 'Dois átomos de ' + e.E.nome + ' ligados. O raio covalente é metade da distância entre os núcleos.' };
    if (e.classe === 'isolado') return { tipo: 'so', texto: 'Calculado para um íon sozinho. O raio vai até onde a densidade de elétrons quase some.' };
    if (e.classe === 'orbital') return { tipo: 'so', texto: 'Distância de um orbital até o núcleo, calculada para um íon sozinho.' };
    const p = parceiro(e), nc = e.reg.nc;
    return { tipo: 'cristal', d: e.pm + p.pm, parceiro: p, dirs: nc ? vizinhos(nc, e.reg.geo) : [[1, 0, 0]], texto: nc ? 'No cristal, com ' + plural(nc, 'vizinho', 'vizinhos') + '. A distância entre os núcleos é a soma dos dois raios.' : 'No cristal, a distância entre núcleos vizinhos é a soma dos dois raios.' };
  }

  /* ---------- pares prontos e lições ---------- */
  const SUGESTOES = [
    ['Perder ou ganhar elétrons', ['Na Na+', 'Mg Mg2+', 'K K+', 'Cl Cl-', 'O O2-', 'F F-']],
    ['Posição na tabela', ['Na K', 'Na Cl', 'Cl- Br-', 'Ca2+ Sr2+']],
    ['Mesmo número de elétrons', ['F- Na+', 'Na+ Mg2+', 'Mg2+ Al3+', 'O2- F-', 'Cl- K+']],
    ['O mesmo íon, outra situação', ['Fe2+ Fe3+', 'Mg2+@4 Mg2+@6', 'Fe3+@6B Fe3+@6A']]
  ].map(([titulo, l]) => ({ titulo, pares: l.map(p => p.split(' ').map(ler)) }));

  const LICOES = [
    { par: 'Na K', tema: 'Descer na tabela', pergunta: 'Sódio e potássio estão no mesmo grupo. Qual é maior?', porque: 'O potássio tem uma camada a mais. Descendo um grupo, os átomos crescem.' },
    { par: 'Na Cl', tema: 'Andar no período', pergunta: 'Sódio e cloro têm três camadas. Qual é maior?', porque: 'O cloro tem 17 prótons para puxar as mesmas três camadas, e o sódio tem 11. Para a direita, os átomos encolhem.' },
    { par: 'Mg Mg2+', tema: 'Virar cátion', pergunta: 'O magnésio perde dois elétrons e vira Mg²⁺. Qual é maior?', porque: 'Os dois elétrons eram toda a terceira camada. Sem ela, sobra o miolo.' },
    { par: 'Cl- Cl', tema: 'Virar ânion', pergunta: 'O cloro ganha um elétron e vira Cl⁻. Qual é maior?', porque: 'Um elétron a mais aumenta a repulsão, e os prótons continuam 17. A nuvem se espalha.' },
    { par: 'F- Na+', tema: 'Mesmos elétrons', pergunta: 'F⁻ e Na⁺ têm dez elétrons cada um. Qual é maior?', porque: 'Com os mesmos dez elétrons, decide o núcleo. O flúor tem 9 prótons, e o sódio, 11: o sódio aperta mais.' },
    { par: 'Fe3+ Fe2+', tema: 'Duas cargas', pergunta: 'O ferro forma Fe²⁺ e Fe³⁺. Qual é maior?', porque: 'O Fe³⁺ tem um elétron a menos para os mesmos 26 prótons. Mais carga positiva, íon menor.' },
    { par: 'Mg2+@4 Mg2+@6', tema: 'Vizinhos no cristal', pergunta: 'O mesmo Mg²⁺ pode ter 4 ou 6 vizinhos no cristal. Em qual caso o raio medido é maior?', porque: 'Com seis vizinhos em volta, eles se apertam entre si e não chegam tão perto. O raio medido cresce.', vista: 'medida', nomes: ['4 vizinhos', '6 vizinhos'] }
  ].map(l => { const par = l.par.split(' ').map(ler); return Object.assign(l, { par, certo: par[0].pm > par[1].pm ? 0 : 1 }); });

  /* Quem fica do outro lado quando se escolhe um elemento na tabela. */
  function companheiro(E) {
    if (E.principal !== null) return especie(E.Z, E.principal);
    const abaixo = ELEMENTOS.find(x => x.coluna === E.coluna && x.linha === E.linha + 1 && x.linha < 8) || ELEMENTOS.find(x => x.coluna === E.coluna && x.linha === E.linha - 1);
    return especie(abaixo.Z, 0);
  }

  const Q = { ELEMENTOS, FONTES, SUGESTOES, LICOES, el, especie, padrao, igual, ler, escrever, buscar, fronteiras, vizinhos, parceiro, comparar, medida, companheiro, outraRegua, simbolo, nome, situacao, html, pm, num, plural, maiuscula, carga };
  raiz.Quimica = Q;
  if (typeof module !== 'undefined') module.exports = Q;
})(typeof window !== 'undefined' ? window : globalThis);
