/* Química: elementos, as 13 formas, moléculas com ângulos medidos e os textos. Também roda no Node, para conferência. */
(function (raiz) {
  'use strict';
  const GRAU = Math.PI / 180;
  const norma = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const angulo = (a, b) => Math.acos(Math.max(-1, Math.min(1, ponto(a, b)))) / GRAU;

  /* v: elétrons de valência · pede: quantos faltam para completar a última camada · en: eletronegatividade (Pauling) · cov: raio covalente (pm) */
  const ELEMENTOS = {
    H: { nome: 'hidrogênio', v: 1, pede: 1, en: 2.20, cov: 31, cor: '#ece8df' }, Be: { nome: 'berílio', v: 2, en: 1.57, cov: 96, cor: '#a9b83f' },
    B: { nome: 'boro', v: 3, en: 2.04, cov: 84, cor: '#e79a8c' }, C: { nome: 'carbono', v: 4, en: 2.55, cov: 76, cor: '#2b2c30' },
    N: { nome: 'nitrogênio', v: 5, pede: 3, en: 3.04, cov: 71, cor: '#2f55c8' }, O: { nome: 'oxigênio', v: 6, pede: 2, en: 3.44, cov: 66, cor: '#cf2f2a' },
    F: { nome: 'flúor', v: 7, pede: 1, en: 3.98, cov: 57, cor: '#bfdc94' }, P: { nome: 'fósforo', v: 5, en: 2.19, cov: 107, cor: '#ec7a1c' },
    S: { nome: 'enxofre', v: 6, pede: 2, en: 2.58, cov: 105, cor: '#f0c02a' }, Cl: { nome: 'cloro', v: 7, pede: 1, en: 3.16, cov: 102, cor: '#3d9e4b' },
    Se: { nome: 'selênio', v: 6, en: 2.55, cov: 120, cor: '#d9862f' }, Br: { nome: 'bromo', v: 7, en: 2.96, cov: 120, cor: '#8f3a22' },
    Sn: { nome: 'estanho', v: 4, en: 1.96, cov: 139, cor: '#8d9aa6' }, I: { nome: 'iodo', v: 7, pede: 1, en: 2.66, cov: 139, cor: '#7d3fa6' },
    Xe: { nome: 'xenônio', v: 8, en: 2.60, cov: 140, cor: '#2f9aa6' }
  };

  /* chave: "ligantes,pares" */
  const ARRANJOS = { 2: { nome: 'linear', cor: 'ocre' }, 3: { nome: 'triângulo', cor: 'ameixa' }, 4: { nome: 'tetraedro', cor: 'petroleo' }, 5: { nome: 'bipirâmide trigonal', cor: 'anil' }, 6: { nome: 'octaedro', cor: 'vinho' } };
  const FORMAS = {
    '2,0': { nome: 'Linear', ideal: '180°' }, '3,0': { nome: 'Trigonal plana', ideal: '120°' }, '2,1': { nome: 'Angular', ideal: 'um pouco menos de 120°' },
    '4,0': { nome: 'Tetraédrica', ideal: '109,5°' }, '3,1': { nome: 'Piramidal trigonal', ideal: 'menos de 109,5°' }, '2,2': { nome: 'Angular', ideal: 'menos de 109,5°' },
    '5,0': { nome: 'Bipirâmide trigonal', ideal: '120° e 90°' }, '4,1': { nome: 'Gangorra', ideal: 'menos de 120° e de 90°' }, '3,2': { nome: 'Forma de T', ideal: 'menos de 90°' }, '2,3': { nome: 'Linear', ideal: '180°' },
    '6,0': { nome: 'Octaédrica', ideal: '90°' }, '5,1': { nome: 'Piramidal quadrada', ideal: 'menos de 90°' }, '4,2': { nome: 'Quadrada plana', ideal: '90°' }
  };

  /* Direções no referencial do modelo (y para cima). a, b: ângulos medidos. Os ligantes vêm antes dos pares livres. */
  const eixo = (inc, volta) => [Math.sin(inc * GRAU) * Math.cos(volta * GRAU), Math.cos(inc * GRAU), Math.sin(inc * GRAU) * Math.sin(volta * GRAU)];
  const abre = a => Math.asin(Math.min(1, Math.sin(a * GRAU / 2) / Math.sin(60 * GRAU))) / GRAU;       // pirâmide: da distância entre ligantes para a inclinação
  const DIRECOES = {
    '2,0': () => [[-1, 0, 0], [1, 0, 0]],
    '3,0': (a = 120) => { const m = 180 - a / 2; return [eixo(0, 0), [Math.sin(m * GRAU), Math.cos(m * GRAU), 0], [-Math.sin(m * GRAU), Math.cos(m * GRAU), 0]]; },
    '2,1': a => [[Math.sin(a / 2 * GRAU), -Math.cos(a / 2 * GRAU), 0], [-Math.sin(a / 2 * GRAU), -Math.cos(a / 2 * GRAU), 0], [0, 1, 0]],
    '4,0': (a = Math.acos(-1 / 3) / GRAU) => { const t = 180 - abre(a); return [[0, 1, 0], eixo(t, 90), eixo(t, 210), eixo(t, 330)]; },
    '3,1': a => { const t = 180 - abre(a); return [eixo(t, 90), eixo(t, 210), eixo(t, 330), [0, 1, 0]]; },
    '2,2': a => { const m = a / 2 * GRAU, p = 57 * GRAU; return [[Math.sin(m), -Math.cos(m), 0], [-Math.sin(m), -Math.cos(m), 0], [0, Math.cos(p), Math.sin(p)], [0, Math.cos(p), -Math.sin(p)]]; },
    '5,0': () => [[0, 1, 0], [0, -1, 0], eixo(90, 90), eixo(90, 210), eixo(90, 330)],
    '4,1': (a, b) => { const m = a / 2 * GRAU, t = (180 - b) / 2 * GRAU; return [[Math.sin(t), Math.cos(t), 0], [Math.sin(t), -Math.cos(t), 0], [Math.cos(m), 0, Math.sin(m)], [Math.cos(m), 0, -Math.sin(m)], [-1, 0, 0]]; },
    '3,2': a => { const t = a * GRAU; return [[Math.cos(t), Math.sin(t), 0], [Math.cos(t), -Math.sin(t), 0], [1, 0, 0], [-0.5, 0, Math.sqrt(3) / 2], [-0.5, 0, -Math.sqrt(3) / 2]]; },
    '2,3': () => [[0, 1, 0], [0, -1, 0], eixo(90, 90), eixo(90, 210), eixo(90, 330)],
    '6,0': () => [[0, 1, 0], [0, -1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]],
    '5,1': a => [[0, 1, 0], eixo(a, 0), eixo(a, 90), eixo(a, 180), eixo(a, 270), [0, -1, 0]],
    '4,2': () => [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, 1, 0], [0, -1, 0]]
  };
  /* pares de ligantes cujo ângulo aparece escrito; o terceiro item diz por que lado o arco passa quando o ângulo é quase reto */
  const ARCOS = { '2,0': [[0, 1]], '3,0': [[1, 2]], '2,1': [[0, 1]], '4,0': [[2, 3]], '3,1': [[1, 2]], '2,2': [[0, 1]], '5,0': [[2, 3], [0, 4]], '4,1': [[2, 3], [0, 1, [0, 0, -1]]], '3,2': [[0, 2]], '2,3': [[0, 1]], '6,0': [[0, 2]], '5,1': [[0, 1]], '4,2': [[0, 1]] };
  /* de onde olhar cada forma: [giro, inclinação] em graus */
  const VISTA = { '2,0': [-24, 10], '3,0': [-26, 12], '2,1': [-24, 8], '4,0': [192, 9], '3,1': [192, 8], '2,2': [-34, 12], '5,0': [16, 13], '4,1': [-116, 34], '3,2': [-30, 13], '2,3': [200, 13], '6,0': [-27, 17], '5,1': [-27, 16], '4,2': [-27, 20] };

  const l = (el, d, ord) => ({ el, d, ord: ord || 1 }), rep = (n, x) => Array.from({ length: n }, () => x);
  /* d em pm · ord 1,5 = ligação repartida por ressonância · dip em debye (0 = apolar, null = íon ou sem medida citada) */
  const MOLECULAS = [
    { id: 'co2', f: 'CO2', nome: 'gás carbônico', c: 'C', lig: rep(2, l('O', 116, 2)), dip: 0, txt: 'Duas ligações duplas e nenhum par livre no carbono. Cada dupla conta como um domínio só, e dois domínios ficam em lados opostos.' },
    { id: 'hcn', f: 'HCN', nome: 'cianeto de hidrogênio', c: 'C', lig: [l('H', 106.5), l('N', 115.3, 3)], dip: 2.98, txt: 'Uma simples e uma tripla: dois domínios, um de cada lado do carbono.' },
    { id: 'becl2', f: 'BeCl2', nome: 'cloreto de berílio (gás)', c: 'Be', lig: rep(2, l('Cl', 179)), dip: 0, txt: 'O berílio tem só dois elétrons de valência e gasta os dois nas ligações. Fica com quatro elétrons em volta, sem octeto.' },

    { id: 'bf3', f: 'BF3', nome: 'trifluoreto de boro', c: 'B', lig: rep(3, l('F', 131)), dip: 0, txt: 'Três ligações e nenhum par livre no boro. As três se afastam no mesmo plano.' },
    { id: 'so3', f: 'SO3', nome: 'trióxido de enxofre (gás)', c: 'S', lig: rep(3, l('O', 142, 2)), dip: 0, txt: 'Três ligações com oxigênio e nenhum par livre no enxofre. Compare com o SO₂, que tem um par livre.' },
    { id: 'ch2o', f: 'CH2O', nome: 'formaldeído', c: 'C', lig: [l('O', 121, 2), l('H', 111), l('H', 111)], a: 116.13, dip: 2.33, txt: 'A dupla tem mais elétrons e empurra mais. Por isso o ângulo entre os hidrogênios fecha para 116,1° e os outros dois abrem.' },
    { id: 'no3', f: 'NO3', q: -1, nome: 'íon nitrato', c: 'N', lig: rep(3, l('O', 125, 1.5)), dip: null, txt: 'Os três oxigênios são iguais: a dupla fica repartida entre as três ligações. O pontilhado mostra essa parte repartida.' },

    { id: 'so2', f: 'SO2', nome: 'dióxido de enxofre', c: 'S', lig: rep(2, l('O', 143, 2)), a: 119.3, dip: 1.63, txt: 'Duas ligações e um par livre no enxofre. O par livre ocupa um canto do triângulo, e os átomos formam um ângulo.' },
    { id: 'o3', f: 'O3', nome: 'ozônio', c: 'O', lig: rep(2, l('O', 127, 1.5)), a: 116.8, dip: 0.53, txt: 'O oxigênio do meio guarda um par livre, que fecha o ângulo de 120° para 116,8°.' },

    { id: 'ch4', f: 'CH4', nome: 'metano', c: 'C', lig: rep(4, l('H', 109)), dip: 0, txt: 'Quatro ligações iguais. No plano elas ficariam a 90°. No espaço conseguem se afastar até 109,5°.' },
    { id: 'chcl3', f: 'CHCl3', nome: 'clorofórmio', c: 'C', lig: [l('H', 109), l('Cl', 176), l('Cl', 176), l('Cl', 176)], a: 110.92, dip: 1.04, txt: 'Os cloros são volumosos e abrem um pouco o ângulo entre eles: 110,9°. A forma continua tetraédrica.' },
    { id: 'nh4', f: 'NH4', q: 1, nome: 'íon amônio', c: 'N', lig: rep(4, l('H', 103)), dip: null, txt: 'É a amônia depois de ganhar um H⁺. O par livre virou ligação, e o ângulo volta a 109,5°.' },
    { id: 'ccl4', f: 'CCl4', nome: 'tetracloreto de carbono', c: 'C', lig: rep(4, l('Cl', 177)), dip: 0, txt: 'Quatro cloros iguais nos cantos de um tetraedro. Mesma forma do metano, com ligações mais longas.' },

    { id: 'nh3', f: 'NH3', nome: 'amônia', c: 'N', lig: rep(3, l('H', 101)), a: 106.67, dip: 1.48, txt: 'O par livre empurra mais que uma ligação. Ele aperta os hidrogênios, e o ângulo cai de 109,5° para 106,7°.' },
    { id: 'ph3', f: 'PH3', nome: 'fosfina', c: 'P', lig: rep(3, l('H', 142)), a: 93.30, dip: 0.58, txt: 'Mesma contagem da amônia, mas o ângulo é bem menor: 93,3°. Com o fósforo, as ligações são longas e disputam menos espaço.' },
    { id: 'nf3', f: 'NF3', nome: 'trifluoreto de nitrogênio', c: 'N', lig: rep(3, l('F', 137)), a: 102.37, dip: 0.24, txt: 'O flúor puxa os elétrons da ligação para longe do nitrogênio. As ligações se repelem menos, e o ângulo fecha para 102,4°.' },
    { id: 'pcl3', f: 'PCl3', nome: 'tricloreto de fósforo', c: 'P', lig: rep(3, l('Cl', 204)), a: 100.10, dip: 0.56, txt: 'Três ligações e um par livre. O ângulo fica em 100,1°, abaixo do tetraedro.' },

    { id: 'h2o', f: 'H2O', nome: 'água', c: 'O', lig: rep(2, l('H', 96)), a: 104.48, dip: 1.86, txt: 'Dois pares livres empurram as ligações. O ângulo cai de 109,5° para 104,5°, e a água fica dobrada.' },
    { id: 'h2s', f: 'H2S', nome: 'sulfeto de hidrogênio', c: 'S', lig: rep(2, l('H', 134)), a: 92.11, dip: 0.98, txt: 'Mesma contagem da água, com o enxofre no centro. As ligações são mais longas, e o ângulo fecha para 92,1°.' },

    { id: 'pcl5', f: 'PCl5', nome: 'pentacloreto de fósforo (gás)', c: 'P', lig: [l('Cl', 214), l('Cl', 214), l('Cl', 202), l('Cl', 202), l('Cl', 202)], dip: 0, txt: 'Cinco domínios não cabem todos iguais. Três ficam na cintura, a 120°, e dois nos polos, a 90° da cintura e um pouco mais longe.' },
    { id: 'pf5', f: 'PF5', nome: 'pentafluoreto de fósforo', c: 'P', lig: [l('F', 158), l('F', 158), l('F', 153), l('F', 153), l('F', 153)], dip: 0, txt: 'Mesma forma do PCl₅. Os flúores dos polos têm três vizinhos a 90° e ficam um pouco mais afastados do fósforo.' },

    { id: 'sf4', f: 'SF4', nome: 'tetrafluoreto de enxofre', c: 'S', lig: [l('F', 165), l('F', 165), l('F', 155), l('F', 155)], a: 101.56, b: 173.07, dip: 0.63, txt: 'O par livre fica na cintura, onde só dois vizinhos estão a 90°. Ele empurra os quatro flúores: 101,6° na cintura e 173,1° entre os polos.' },
    { id: 'sef4', f: 'SeF4', nome: 'tetrafluoreto de selênio', c: 'Se', lig: [l('F', 177), l('F', 177), l('F', 168), l('F', 168)], a: 100.56, b: 169.20, dip: 1.78, txt: 'Mesma gangorra do SF₄, um pouco mais dobrada: 169,2° entre os flúores dos polos.' },

    { id: 'clf3', f: 'ClF3', nome: 'trifluoreto de cloro', c: 'Cl', lig: [l('F', 170), l('F', 170), l('F', 160)], a: 87.46, dip: 0.60, txt: 'Os dois pares livres ficam na cintura e empurram os braços do T. O ângulo fecha de 90° para 87,5°.' },
    { id: 'brf3', f: 'BrF3', nome: 'trifluoreto de bromo', c: 'Br', lig: [l('F', 181), l('F', 181), l('F', 172)], a: 86.2, dip: 1.19, txt: 'Mesmo T do ClF₃, com os braços mais dobrados: 86,2°.' },

    { id: 'xef2', f: 'XeF2', nome: 'difluoreto de xenônio', c: 'Xe', lig: rep(2, l('F', 198)), dip: 0, txt: 'Os três pares livres ocupam a cintura e se equilibram. Sobram os polos para os flúores, em linha reta.' },
    { id: 'i3', f: 'I3', q: -1, nome: 'íon triiodeto', c: 'I', lig: rep(2, l('I', 292)), dip: null, txt: 'O iodo do meio tem três pares livres na cintura. É o íon que deixa o amido azul-escuro no teste do iodo.' },

    { id: 'sf6', f: 'SF6', nome: 'hexafluoreto de enxofre', c: 'S', lig: rep(6, l('F', 156)), dip: 0, txt: 'Seis ligações iguais, cada uma a 90° das vizinhas. Todas as posições são equivalentes.' },
    { id: 'pf6', f: 'PF6', q: -1, nome: 'íon hexafluorofosfato', c: 'P', lig: rep(6, l('F', 160)), dip: null, txt: 'Mesma forma do SF₆. Este íon está no eletrólito de muitas baterias de lítio.' },

    { id: 'brf5', f: 'BrF5', nome: 'pentafluoreto de bromo', c: 'Br', lig: [l('F', 169), l('F', 177), l('F', 177), l('F', 177), l('F', 177)], a: 84.8, dip: 1.51, txt: 'O par livre fica embaixo e empurra os quatro flúores da base para cima: 84,8°, e não 90°.' },

    { id: 'xef4', f: 'XeF4', nome: 'tetrafluoreto de xenônio', c: 'Xe', lig: rep(4, l('F', 194)), dip: 0, txt: 'Os dois pares livres ficam em lados opostos, o mais longe possível um do outro. Os quatro flúores formam um quadrado.' },
    { id: 'icl4', f: 'ICl4', q: -1, nome: 'íon tetracloroiodato', c: 'I', lig: rep(4, l('Cl', 250)), dip: null, txt: 'Quatro ligações e dois pares livres no iodo. Os pares ficam acima e abaixo do quadrado.' }
  ];

  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  for (const m of MOLECULAS) {
    const c = ELEMENTOS[m.c]; m.q = m.q || 0; m.x = m.lig.length; m.gasta = m.lig.reduce((s, k) => s + ELEMENTOS[k.el].pede, 0); m.v = c.v - m.q; m.e = (m.v - m.gasta) / 2; m.n = m.x + m.e; m.chave = m.x + ',' + m.e; m.forma = FORMAS[m.chave];
    m.html = m.f.replace(/\d+/g, '<sub>$&</sub>') + (m.q ? '<sup>' + (m.q > 0 ? '+' : '−') + '</sup>' : ''); m.texto = m.f.replace(/\d/g, d => SUB[d]) + (m.q ? (m.q > 0 ? '⁺' : '⁻') : '');
  }
  /* o que a cena precisa: cada domínio com direção, comprimento e papel */
  function montagem(m) {
    const d = DIRECOES[m.chave](m.a, m.b).map(norma);
    return d.map((dir, i) => i < m.x ? { tipo: 'lig', dir, el: m.lig[i].el, d: m.lig[i].d, ord: m.lig[i].ord } : { tipo: 'par', dir });
  }
  const daForma = chave => MOLECULAS.filter(m => m.chave === chave);
  const acha = id => MOLECULAS.find(m => m.id === id);

  /* ---------- textos ---------- */
  const num = (v, casas = 1) => v.toFixed(casas).replace('.', ',').replace(/,0+$/, '');
  const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
  const EXT = ['nenhum', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis'], EXTF = ['nenhuma', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis'];
  const maiuscula = s => s[0].toUpperCase() + s.slice(1);
  function polaridade(m) {
    if (m.q) return 'As setas mostram para onde cada ligação puxa os elétrons. Como este é um íon, a carga total pesa mais, e não se classifica como polar ou apolar.';
    if (m.dip === 0) return 'Cada seta mostra para onde a ligação puxa os elétrons. Aqui elas se cancelam: molécula apolar.';
    const d = num(m.dip, 2) + ' D'; if (m.id === 'o3') return 'Os três átomos são iguais, então não há setas. Mesmo assim o oxigênio do meio fica com menos elétrons que os das pontas: molécula polar (' + d + ').';
    if (m.id === 'ph3') return 'Fósforo e hidrogênio puxam os elétrons quase igual. O que desequilibra a nuvem é o par livre: molécula polar (' + d + ').';
    if (m.id === 'nf3') return 'As setas apontam para os flúores, e o par livre pesa para o lado oposto. Os dois quase se compensam: polar, mas fraca (' + d + ').';
    return 'As setas não se cancelam. Sobra um lado com mais elétrons: molécula polar (' + d + ').';
  }
  function passos(m) {
    const c = ELEMENTOS[m.c], C = maiuscula(c.nome), carga = m.q < 0 ? ' A carga negativa soma mais um: ' + m.v + '.' : m.q > 0 ? ' A carga positiva tira um: ' + m.v + '.' : '', tipos = {}; m.lig.forEach(k => { tipos[k.el] = (tipos[k.el] || 0) + 1; });
    const pede = Object.keys(tipos).map(k => (tipos[k] > 1 ? 'cada ' : 'o ') + ELEMENTOS[k].nome + ' usa ' + ELEMENTOS[k].pede).join(' e '), sobra = m.v - m.gasta;
    const p3 = m.e ? plural(m.x, 'ligação', 'ligações') + ' e ' + plural(m.e, 'par livre', 'pares livres') + ' são ' + m.n + ' domínios.' : maiuscula(EXTF[m.x]) + ' ligações são ' + m.n + ' domínios.';
    return [
      { t: 'Conte os elétrons', p: C + ' é o átomo central e tem ' + c.v + ' elétrons na última camada.' + carga, fase: 'conta' },
      { t: 'Faça as ligações', p: maiuscula(pede) + (Object.keys(tipos).length > 1 || m.x > 1 ? ', no total ' + m.gasta : '') + '. ' + (sobra ? 'Sobram ' + sobra + ' elétrons: ' + plural(m.e, 'par livre', 'pares livres') + '.' : 'Não sobra nenhum elétron livre.'), fase: 'junta' },
      { t: 'Deixe a repulsão agir', p: p3 + ' Cada um se afasta o máximo dos outros, e o arranjo vira ' + (m.n === 2 ? 'uma linha' : m.n === 5 ? 'uma bipirâmide trigonal' : 'um ' + ARRANJOS[m.n].nome) + '.', fase: 'abre' },
      { t: 'Olhe só os átomos', p: (m.e ? 'O par livre conta na repulsão, mas não no nome. '.replace('O par livre conta', m.e > 1 ? 'Os pares livres contam' : 'O par livre conta') : 'Sem par livre, a forma é a do próprio arranjo. ') + 'O desenho dos átomos dá o nome: ' + m.forma.nome.toLowerCase() + '.', fase: 'nome' }
    ];
  }
  /* desafio: por que a resposta não serve, sem entregar a certa */
  function dica(m, chave) {
    const [x, e] = chave.split(',').map(Number), c = ELEMENTOS[m.c].nome;
    if (x !== m.x) return 'Essa forma tem ' + EXT[x] + ' átomos em volta do centro. Conte quantos há em ' + m.texto + '.';
    return e < m.e ? 'O número de átomos está certo. Veja se não sobram elétrons no ' + c + ' depois das ligações.' : 'O número de átomos está certo, mas há pares livres demais. O ' + c + ' tem ' + m.v + ' elétrons para usar.';
  }
  function explica(m) { return maiuscula(ELEMENTOS[m.c].nome) + ': ' + m.v + ' elétrons, ' + m.gasta + ' nas ligações, ' + (m.e ? plural(m.e, 'par livre', 'pares livres') : 'nenhum par livre') + '.'; }

  raiz.Quimica = { GRAU, ELEMENTOS, ARRANJOS, FORMAS, MOLECULAS, ARCOS, VISTA, DIRECOES, montagem, daForma, acha, angulo, norma, ponto, num, polaridade, passos, dica, explica, plural, EXTF };
  if (typeof module !== 'undefined') module.exports = raiz.Quimica;
})(typeof window !== 'undefined' ? window : globalThis);
