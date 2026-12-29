// Personagens em SVG: Runner (com editor de aparência), moradores, robôs, animais, pets, Echo e o Guardião.
// Tudo olha para a direita. Os grupos com classe "a-..." são as partes que o CSS anima.
(() => {
  'use strict';
  const EB = window.EB;
  const { mistura, html } = EB;
  const { useMemo } = React;
  const TINTA = '#1b1433';
  let conta = 0;
  const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const t = (d, cor, l = 2, x = '') => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const o = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
  const g = (classe, ox, oy, corpo) => `<g class="${classe}" style="transform-origin:${ox}px ${oy}px">${corpo}</g>`;
  const svg = (vb, corpo, classe = '') => `<svg class="arte ${classe}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${corpo}</svg>`;
  const escuro = (c, k = 0.35) => mistura(c, TINTA, k), claro = (c, k = 0.3) => mistura(c, '#fff4df', k);
  EB.traco = { p, t, o, g, svg, escuro, claro, TINTA };

  /* ---------- editor de aparência (os valores antigos continuam valendo) ---------- */
  const op = (value, label, color) => ({ value, label, color });
  const CAMPOS = {
    hair: { label: 'Cabelo', choices: [op('longo', 'Longo'), op('bob', 'Chanel'), op('ondas', 'Ondas'), op('rabo', 'Rabo de cavalo'), op('braids', 'Tranças'), op('bun', 'Coque'), op('curls', 'Cachos'), op('afro', 'Black power'), op('swept', 'Franja lateral'), op('crest', 'Moicano'), op('buzz', 'Raspado')] },
    hairColor: { label: 'Cor do cabelo', choices: [op('ink', 'Ônix', '#231d33'), op('chestnut', 'Castanho', '#6e4136'), op('copper', 'Cobre', '#c05a35'), op('gold', 'Dourado', '#e2a850'), op('silver', 'Prata', '#d8d5e2'), op('plum', 'Ameixa', '#8e4d9a'), op('teal', 'Petróleo', '#1f8f8c')] },
    skin: { label: 'Pele', choices: [op('porcelain', 'Porcelana', '#f3c5ab'), op('peach', 'Pêssego', '#e3a584'), op('sand', 'Areia', '#c98f68'), op('honey', 'Mel', '#b0714d'), op('bronze', 'Bronze', '#8f5641'), op('cocoa', 'Cacau', '#744337'), op('umber', 'Âmbar escuro', '#5b372f'), op('espresso', 'Ébano', '#452b26')] },
    outfit: { label: 'Traje', choices: [op('scout', 'Jaqueta'), op('mechanic', 'Macacão'), op('archivist', 'Casaco longo'), op('drifter', 'Poncho')] },
    signal: { label: 'Cachecol', choices: [op('#62f6ff', 'Ciano', '#6fdfe0'), op('#ff77d7', 'Rosa', '#f08bbd'), op('#ffc45c', 'Âmbar', '#ffc45c'), op('#a8ff78', 'Verde', '#a9dc7c'), op('#aa99ff', 'Lilás', '#b3a2f2'), op('#73aaff', 'Azul', '#7eacf0'), op('#ff8078', 'Coral', '#f27d6c'), op('#ffe9b4', 'Champanhe', '#ffe9b4')] },
    trim: { label: 'Detalhes', choices: [op('chalk', 'Marfim', '#efe6d2'), op('ultramarine', 'Ultramar', '#4c70bc'), op('ochre', 'Ocre', '#d28a48'), op('moss', 'Musgo', '#679477'), op('rose', 'Rosa seco', '#c56a80'), op('violet', 'Violeta', '#8864b4')] },
    face: { label: 'Rosto', choices: [op('style', 'Nada'), op('comms', 'Comunicador'), op('band', 'Faixa de testa'), op('paint', 'Pintura'), op('respirator', 'Respirador'), op('earrings', 'Argolas')] },
    gear: { label: 'Equipamento', choices: [op('style', 'Nada'), op('strap', 'Correia'), op('pads', 'Ombreiras'), op('pouches', 'Bolsas'), op('beacon', 'Lanterna de ombro')] },
  };
  const SINAIS_ANTIGOS = { '#e9ff82': '#d9e27c', '#78ffd1': '#7cdcb8' };
  const corDe = (campo, valor) => CAMPOS[campo].choices.find(c => c.value === valor)?.color;
  const ESTILOS = [
    { nome: 'Nova', frase: 'Exploradora orbital', hair: 'longo', cab: '#2b2342', pele: '#eeb797', outfit: 'scout', roupa: '#44579a', calca: '#2c2f55', trim: '#f0dcb6' },
    { nome: 'Sol', frase: 'Guardião do amanhecer', hair: 'afro', cab: '#f1dcae', pele: '#7f4b39', outfit: 'archivist', roupa: '#c76a43', calca: '#4a3048', trim: '#ffd99b' },
    { nome: 'Rin', frase: 'Batedora de sinais', hair: 'bob', cab: '#23243a', pele: '#dda07b', outfit: 'drifter', roupa: '#3f827c', calca: '#2b3550', trim: '#f3c88b' },
    { nome: 'Kai', frase: 'Piloto das marés', hair: 'swept', cab: '#2f6ea0', pele: '#e3aa86', outfit: 'scout', roupa: '#dc8152', calca: '#33436b', trim: '#fbe9cf' },
    { nome: 'Luna', frase: 'Cartógrafa lunar', hair: 'ondas', cab: '#8a4f94', pele: '#ad6d52', outfit: 'archivist', roupa: '#57438a', calca: '#2d2647', trim: '#e7c4e0' },
    { nome: 'Zion', frase: 'Mecânico de ecos', hair: 'buzz', cab: '#1f1a24', pele: '#623d32', outfit: 'mechanic', roupa: '#a0673e', calca: '#a0673e', trim: '#efdcb8' },
    { nome: 'Ayla', frase: 'Mensageira prismática', hair: 'rabo', cab: '#df7a43', pele: '#ecb395', outfit: 'drifter', roupa: '#b5505f', calca: '#3b2c4c', trim: '#ffd99b' },
    { nome: 'Theo', frase: 'Guardião das trilhas', hair: 'curls', cab: '#43294a', pele: '#e0a788', outfit: 'mechanic', roupa: '#4d7090', calca: '#4d7090', trim: '#f0dcb6' },
    { nome: 'Jade', frase: 'Tecelã de frequências', hair: 'braids', cab: '#3c9a6b', pele: '#935d46', outfit: 'scout', roupa: '#70508e', calca: '#33284d', trim: '#bfe08c' },
  ];

  /* ---------- cabelos: [atrás da cabeça, na frente] ---------- */
  const bolas = (l, c) => l.map(([x, y, r]) => o(x, y, r, r, c)).join('');
  const CABELOS = {
    longo: (c, s, l) => [p('M70 58C64 18 92 8 110 10c28 2 40 24 34 50 0 20 6 38-2 56-18 6-56 8-74 2-10-18 4-38 2-60z', s), p('M75 66C68 30 90 13 112 14c22 1 34 20 28 44-6-10-14-16-22-22-8 10-22 15-34 14-5 4-6 10-6 18z', c) + t('M92 24c8-5 20-7 30-3', l, 3, 'opacity=".55"')],
    bob: (c, s, l) => [p('M69 58C64 16 94 8 110 10c30 2 38 24 34 52 0 16-2 26-10 32-10 4-46 6-58 0-10-10-7-22-7-36z', s), p('M75 74c-4-34 10-58 36-59 24 0 35 18 31 41l-8-5-7 5-8-6-8 6-8-5-9 6-7-4-5 8z', c) + t('M90 26c9-6 22-8 32-3', l, 3, 'opacity=".5"')],
    ondas: (c, s, l) => [p('M70 56C62 16 94 6 112 9c28 3 40 25 34 48-2 12 8 20 4 34-3 10 2 20-6 28-16 4-22-4-34 0-14 4-28 6-42-2-8-8 0-18-4-28-4-12 8-20 6-33z', s), p('M75 68C66 34 86 13 112 13c24 1 36 20 29 42-8-6-12-14-14-22-12 14-30 14-42 18-6 4-8 10-10 17z', c) + t('M88 27c8-7 20-9 30-6M82 40c3-4 6-7 10-8', l, 3, 'opacity=".5"')],
    rabo: (c, s, l) => [g('a-cabelo', 82, 34, p('M88 26C58 14 40 36 44 62c2 14-6 24-14 30 20 6 38-10 40-32 1-10 8-14 20-16z', s) + p('M84 30C62 24 50 40 52 60c1 12-4 20-10 26 14-2 24-14 25-30 1-10 6-13 17-15z', c)), p('M75 60c-4-28 12-46 36-46 23 0 34 18 30 40-8-14-20-20-34-20-14 1-24 10-32 26z', c) + o(84, 34, 5, 7, s) + t('M92 25c9-6 20-7 30-3', l, 3, 'opacity=".55"')],
    braids: (c, s, l) => [bolas([[72, 88, 9], [69, 102, 8.500], [70, 116, 8], [68, 129, 7]], s) + bolas([[138, 88, 8], [140, 101, 7.500], [138, 113, 7]], escuro(s, 0.2)) + o(68, 138, 4, 6, '#ffc45c') + p('M70 58C64 18 92 9 110 11c28 2 38 24 33 48v26H74z', s), p('M75 78C66 36 84 13 112 13c4 8 4 14 2 20-10 4-20 10-26 20-4 8-8 16-13 25zM141 72c6-30-6-56-29-59-2 6-2 13 2 20 12 5 21 18 27 39z', c) + t('M112 14c3 7 3 13 1 19', s, 2.600) + t('M100 20c-10 6-18 16-20 28M92 30c-5 5-9 12-10 20M124 22c7 6 11 14 13 24', l, 2.400, 'opacity=".5"')],
    bun: (c, s, l) => [o(92, 8, 18, 16, c) + t('M80 4c6-7 16-8 24-3', l, 2.600, 'opacity=".5"') + p('M72 56C68 20 92 12 110 13c26 1 36 22 31 44l-8 18H78z', s), p('M75 62c-4-30 12-47 36-46 22 1 34 18 30 40-8-15-20-22-36-22-14 2-24 12-30 28z', c) + t('M80 58c-2 10-1 18 2 24', c, 3.400) + t('M92 26c9-5 20-6 30-2', l, 3, 'opacity=".5"')],
    curls: (c, s, l) => [bolas([[76, 46, 12], [74, 62, 9], [140, 44, 11], [142, 58, 8]], s), bolas([[80, 40, 13], [92, 27, 14], [108, 20, 15], [125, 24, 14], [138, 36, 11], [86, 50, 8], [102, 34, 12], [120, 34, 11], [131, 42, 7]], c) + t('M88 24c3-4 8-6 12-5M106 14c5-2 10-1 13 2M128 20c4 0 7 3 9 6', l, 2.600, 'opacity=".55"')],
    afro: (c, s, l) => [o(106, 42, 50, 46, c) + bolas([[62, 52, 14], [70, 76, 12], [150, 50, 13], [146, 74, 11], [74, 16, 15], [106, 2, 16], [138, 14, 15]], c) + p('M62 40C56 70 62 88 72 88l10-20C76 40 84 10 106-14 82-14 62 10 62 40z', s, 'opacity=".4"'), p('M74 66C62 26 86 6 108 6c30 0 46 26 34 58-4-16-12-26-24-30-16 6-34 10-44 32z', c) + bolas([[80, 40, 10], [92, 28, 11], [108, 23, 11], [125, 28, 10], [137, 42, 9]], c) + t('M84 18c8-8 20-11 32-9', l, 3.400, 'opacity=".5"')],
    swept: (c, s, l) => [p('M72 60C66 26 90 14 110 14c26 0 36 20 32 46l-6 10H78z', s), p('M75 72C66 50 70 28 84 18l-6-10 16 4 2-14 12 11 8-13 7 13 13-8-1 13 14-1-6 12 8 9-9 5c3 8 2 14 0 20-3-9-8-15-15-18l-6 8-7-9-9 9-6-7-9 11-5-4c-6 6-9 14-10 24z', c) + t('M90 22l6 12M106 16l2 12M122 17l-3 10', l, 2.600, 'opacity=".5"')],
    crest: (c, s, l) => [p('M74 58C70 26 92 18 110 18c24 0 34 20 30 42l-6 10H80z', mistura(s, '#000000', 0.1)), p('M90 34C84 6 104-12 134-10c-6 4-6 8-2 10 10-2 16 2 18 8-6 0-8 4-6 8 6 2 8 8 6 14-6-2-9 0-10 6-8-8-34-14-50-2z', c) + t('M100 20c4-10 12-17 22-20M118 22c4-6 10-10 18-12', l, 3, 'opacity=".5"')],
    buzz: (c, s) => ['', p('M76 58c-3-26 12-38 33-38 22 0 32 14 30 38-3-9-9-15-17-17-14-3-28-2-37 3-5 3-8 8-9 14z', c, 'opacity=".92"') + t('M84 40c6-8 14-12 24-12', claro(s, 0.2), 2.400, 'opacity=".4"')],
  };

  /* ---------- roupas ---------- */
  function perna(classe, x, cor, bota, brilhoBota) {
    const s = escuro(cor, 0.28), y = 188;
    return g('a-perna ' + classe, x, y + 4, p(`M${x - 13} ${y - 4}h26l-3 66h-19z`, cor) + p(`M${x - 13} ${y - 4}h9l1 66h-6z`, s, 'opacity=".6"') +
      g('a-canela', x, y + 60, p(`M${x - 9.500} ${y + 56}h19l-2 50h-15z`, cor) + p(`M${x - 9.500} ${y + 56}h7l-1 50h-4z`, s, 'opacity=".6"') +
        p(`M${x - 11} ${y + 92}h20l1 19c10 2 16 6 16 13q0 9-6 9h-30q-3 0-3-4z`, bota) + p(`M${x - 11} ${y + 92}h20l.5 6h-20.500z`, claro(bota, 0.3)) + p(`M${x - 13} ${y + 127}h39q0 6-6 6h-30q-3 0-3-4z`, brilhoBota || escuro(bota, 0.45))));
  }
  function braco(classe, x, manga, pele, luva, corpo = '') {
    const s = escuro(manga, 0.26);
    return g('a-braco ' + classe, x, 122, p(`M${x - 11} 116q11-9 21 1l-2 46h-17z`, manga) + p(`M${x - 11} 116q5-4 9-4l-1 51h-7z`, s, 'opacity=".55"') +
      g('a-antebraco', x, 160, p(`M${x - 9} 157h17l-2 37h-13z`, manga) + p(`M${x - 9} 157h6l1 37h-5z`, s, 'opacity=".55"') + p(`M${x - 8.500} 186h15.500l-.5 9h-14.500z`, luva || claro(manga, 0.35)) + o(x - 1, 202, 8, 9, luva ? escuro(luva, 0.1) : pele) + corpo));
  }
  const TRAJES = {
    scout(k) {
      const s = escuro(k.roupa, 0.26);
      return { manga: k.roupa, saia: '', corpo: p('M76 116q24-13 50 0 8 5 7 24l-3 56q-28 9-56 0l-5-56q-1-19 7-24z', k.roupa) + p('M76 116q8-5 17-7l-3 90q-9-1-16-3l-5-56q-1-19 7-24z', s, 'opacity=".55"') + p('M96 108h18l-3 90h-13z', k.trim) + p('M96 108l7 14 11-14-4-5h-10z', claro(k.trim, 0.4)) + t('M97 112l-1 86M114 112l-2 86', escuro(k.roupa, 0.45), 1.600) + p('M114 150h14v15h-15z', escuro(k.roupa, 0.14)) + t('M114 153h14', claro(k.roupa, 0.35), 1.800) + p('M73 188q28 9 58 0l-.5 9q-28 9-57 0z', escuro(k.trim, 0.5)) + p('M98 191h14v10h-14z', '#e8b45e') };
    },
    mechanic(k) {
      const s = escuro(k.roupa, 0.26);
      return { manga: k.trim, saia: '', corpo: p('M76 116q24-13 50 0 8 5 7 24l-3 56q-28 9-56 0l-5-56q-1-19 7-24z', k.trim) + p('M76 116q8-5 15-7l-2 90q-8-1-15-3l-5-56q-1-19 7-24z', escuro(k.trim, 0.3), 'opacity=".5"') + p('M84 140h38l9 56q-28 9-56 0z', k.roupa) + p('M84 140h9l-4 58q-8-1-14-2z', s, 'opacity=".6"') + t('M88 142l-6-30M118 142l6-30', k.roupa, 7) + o(88, 143, 3.500, 3.500, '#e8b45e') + o(118, 143, 3.500, 3.500, '#e8b45e') + p('M94 152h20v17h-20z', escuro(k.roupa, 0.14)) + t('M94 156h20M100 150v7', claro(k.roupa, 0.35), 1.800) + p('M72 186q30 9 60 0v9q-30 9-60 0z', escuro(k.roupa, 0.5)) + p('M118 190h12v18h-12z', '#c98a4e') + t('M122 190v-12M127 190v-9', '#d8d5e2', 3) };
    },
    archivist(k) {
      const s = escuro(k.roupa, 0.26);
      return { manga: k.roupa, corpo: p('M76 116q24-13 50 0 8 5 7 24l-2 56q-28 9-58 0l-4-56q-1-19 7-24z', k.roupa) + p('M97 108h16l-2 92h-12z', escuro(k.roupa, 0.42)) + p('M76 116q8-5 16-7l4 91q-14 0-23-4l-4-56q-1-19 7-24z', s, 'opacity=".45"') + p('M92 106l12 30-22-14zM118 106l-12 30 20-14z', k.trim) + bolas([[92, 150, 2.600], [92, 166, 2.600], [92, 182, 2.600]], k.trim) + p('M72 184q30 9 60 0v7q-30 9-60 0z', escuro(k.roupa, 0.5)), saia: g('a-saia', 102, 190, p('M72 190q30 8 60 0l9 74q-18 6-32 2l-5-46-6 48q-20 4-36-4z', k.roupa) + p('M72 190q10 3 20 3l-8 75q-12-1-22-6z', s, 'opacity=".55"') + t('M63 262q18 8 35 5M109 265q16 4 31-2', k.trim, 3)) };
    },
    drifter(k) {
      const s = escuro(k.roupa, 0.26);
      return { manga: escuro(k.trim, 0.35), saia: '', corpo: p('M78 116h46l6 80q-28 9-54 0z', escuro(k.trim, 0.42)), capa: g('a-saia', 100, 112, p('M80 108q22-10 44 1 22 26 30 74-20 10-40 8-28 6-58-4-2-48 24-79z', k.roupa) + p('M80 108q6-3 12-4-14 34-12 87-14 0-24-4-2-48 24-79z', s, 'opacity=".55"') + t('M58 170q42 14 92-3', k.trim, 5) + t('M60 156q40 13 86-3', claro(k.trim, 0.3), 1.800) + p('M66 172l5 8 6-6 5 9 6-8 5 9 7-8 5 9 7-9 5 8 7-9 5 7 6-9 5 5', 'none', `stroke="${claro(k.trim, 0.2)}" stroke-width="2"`)) };
    },
  };
  const ROSTOS = {
    comms: k => t('M80 52q-6 4-5 14M78 72q6 14 26 14', '#e6e1ee', 3) + p('M73 58h10v16h-10z', '#e6e1ee', 'rx="4"') + o(78, 66, 6, 9, '#4b4668') + o(106, 86, 4, 3, k.sinal),
    band: k => p('M75 46q32-14 65 0l-1 10q-32-13-63 0z', k.sinal) + p('M76 48l-18 8 4 5 15-5zM75 53l-14 16 6 2 11-13z', escuro(k.sinal, 0.2)),
    paint: k => t('M98 74l12 3M99 80l10 2M124 76l9-3', k.sinal, 3) + p('M106 40l4-8 4 8-4 7z', k.sinal),
    respirator: k => p('M100 76q14-6 32 0l-3 16q-12 8-26 1z', '#4b4668') + o(107, 88, 6, 6, '#77718f') + o(126, 87, 5, 5, '#77718f') + t('M100 80l-22-8', '#4b4668', 3.500) + t('M112 82h10', k.sinal, 2.400),
    earrings: () => `<circle cx="80" cy="82" r="6" fill="none" stroke="#f0c063" stroke-width="2.600"/>` + o(80, 88, 2, 2, '#fff1c2'),
    oculos: () => '<circle cx="108" cy="65" r="9" fill="#ffffff" fill-opacity=".22" stroke="#3a2c40" stroke-width="2.400"/><circle cx="128" cy="65" r="7.500" fill="#ffffff" fill-opacity=".22" stroke="#3a2c40" stroke-width="2.400"/>' + t('M117 64h3.500M99 63l-18-2', '#3a2c40', 2.400),
    barba: k => p('M84 74q4 24 26 28 20-2 24-24-6 6-12 5-10-4-18 0-12 1-20-9z', k.cab),
  };
  const EQUIPAMENTOS = {
    strap: k => t('M80 114l46 72', '#6b4436', 7) + t('M80 114l46 72', '#a87454', 2) + p('M96 142l12-7 7 11-12 7z', '#e8b45e'),
    pads: k => p('M68 122q2-18 20-16 6 4 6 14-12-4-26 2z', k.trim) + p('M116 110q14-6 22 8l-1 6q-10-6-20-4z', escuro(k.trim, 0.2)),
    pouches: () => p('M74 192h18v20q-9 5-18 0zM114 192h18v20q-9 5-18 0z', '#8f5f49') + p('M74 192h18v8h-18zM114 192h18v8h-18z', '#a87454') + bolas([[83, 200, 2], [123, 200, 2]], '#f0c063'),
    beacon: k => p('M66 96h14v16h-14z', '#4b4668') + o(73, 92, 9, 9, k.sinal, 'opacity=".35"') + o(73, 94, 5.500, 7, claro(k.sinal, 0.5)),
  };
  const CHAPEUS = {
    quepe: k => p('M72 40q4-28 40-28 30 0 32 26l-4 6q-34-10-66 2z', k.chapeu) + p('M74 40q34-12 66 0l12 8q-40-10-78 2z', escuro(k.chapeu, 0.45)) + o(118, 27, 6, 6, '#f0c063'),
    capuz: k => p('M66 100C50 40 76-2 110 2c34 2 48 34 42 66l-6 26c4-26 0-46-12-58-14-8-32-6-42 2-14 14-14 40-6 66z', k.chapeu) + p('M66 100C50 40 76-2 110 2c-26 6-42 40-28 100z', escuro(k.chapeu, 0.3), 'opacity=".6"'),
    palha: k => o(108, 34, 56, 12, k.chapeu) + p('M80 32q2-28 28-28t28 28q-28 8-56 0z', claro(k.chapeu, 0.15)) + p('M80 32q28 8 56 0v-7q-28 8-56 0z', k.sinal),
    boina: k => p('M68 36q2-28 44-28 30 2 32 20-4 8-20 6-30-4-56 2z', k.chapeu) + o(112, 8, 4, 3, escuro(k.chapeu, 0.3)),
    visor: k => p('M74 44q32-14 68 0v10q-34-12-67 0z', escuro(k.chapeu, 0.3)) + o(108, 40, 11, 9, k.chapeu) + o(108, 40, 7, 6, '#bfeaf0') + o(130, 41, 9, 8, k.chapeu) + o(130, 41, 5.500, 5, '#bfeaf0'),
  };
  const OBJETOS = {
    lanterna: () => t('M84 204v14', '#5a3a35', 3) + o(84, 232, 26, 26, '#ffcf7d', 'opacity=".22"') + p('M74 218h20l3 26h-26z', '#ffdf9f') + p('M73 214h22v6h-22zM70 243h28v5h-28z', '#5a3a35') + o(84, 233, 5, 7, '#fff6d8'),
    livro: () => p('M64 180l36 6v34l-36-6z', '#7d4a86') + p('M68 184l28 5v27l-28-5z', '#f7ecd2') + t('M73 193l18 3M73 200l18 3M73 207l12 2', '#a08fb0', 1.800),
    prancheta: () => p('M66 178h34v42h-34z', '#8f5f49') + p('M70 184h26v33h-26z', '#fbf1da') + p('M76 175h14v7h-14z', '#d8d5e2') + t('M74 192h18M74 199h18M74 206h12', '#a08fb0', 1.800),
    ferramenta: () => t('M84 206l-6 34', '#c9c4d8', 6) + p('M70 238q-4 12 6 15l1-8 6 1-1 8q10-2 9-13-9-7-21-3z', '#c9c4d8'),
    cajado: () => t('M88 100l-8 216', '#8a5f4c', 6) + p('M90 78l12 14-12 22-12-22z', '#e7f59b') + o(90, 95, 26, 26, '#e7f59b', 'opacity=".22"'),
    remo: () => t('M86 90l-6 170', '#a87454', 6) + p('M72 256h16l3 56q-10 8-22 0z', '#c98a4e'),
    bolsa: () => p('M52 176h34v36q-17 6-34 0z', '#a0563f') + p('M52 176h34v14q-17 8-34 0z', '#c06f50') + o(69, 192, 3, 3, '#f0c063'),
  };

  function rosto(k, humor) {
    const s = mistura(k.pele, '#7a2740', 0.3);
    const olho = (x, y, r) => humor === 'feliz' ? t(`M${x - r} ${y + 1}q${r} ${-r * 1.500} ${r * 2} 0`, '#2b1c33', 2.800) : o(x, y, r * 0.86, r * 1.28, '#2b1c33') + o(x + r * 0.32, y - r * 0.5, r * 0.32, r * 0.36, '#ffffff');
    return p('M93 88h20v22q-10 8-20 0z', s) + p('M75 58C75 34 91 24 108 24c21 0 32 14 32 37 0 16-7 28-19 36-8 5-17 4-25-1C83 88 75 76 75 58z', k.pele) +
      p('M75 58C75 34 91 24 108 24c4 0 7 .5 10 1.500-20 4-30 16-30 36 0 14 4 26 10 34C84 88 75 76 75 58z', s, 'opacity=".34"') + o(79, 67, 6, 9, k.pele) + t('M77 63q5 2 3 8', s, 1.800) +
      o(102, 78, 7, 4, '#e2574f', 'opacity=".2"') + o(130, 77, 5, 3.500, '#e2574f', 'opacity=".2"') + g('a-olhos', 116, 65, olho(108, 65, 4.200) + olho(127, 65, 3.800)) +
      t('M101 54q6-4 12-1M122 53q5-2 9 1', escuro(k.cab, 0.2), 2.700) + t('M119 71q3 3 0 5', s, 2) + (humor === 'feliz' ? p('M108 82q8 9 16-1-8 2-16 1z', '#8c3242') : t('M110 83q6 4 12-1', '#8c3242', 2.300));
  }

  // k: ficha completa. Devolve o SVG de corpo inteiro.
  function humano(k, { humor, recorte } = {}) {
    const traje = TRAJES[k.outfit](k), cs = escuro(k.cab, 0.34), cl = claro(k.cab, 0.35);
    const [tras, frente] = CABELOS[k.hair](k.cab, cs, cl);
    const bota = k.bota || '#4a3341', luva = k.luva, s = k.sinal, cos = k.cosmeticos || [];
    const capa = cos.includes('runner-cape') ? g('a-capa', 98, 112, p('M80 112q18-6 36 0l-6 60q-14 70-74 92 20-40 18-84 2-44 26-68z', '#d9589a') + p('M80 112q8-3 14-3-8 90-58 155 20-40 18-84 2-44 26-68z', '#8f3a7c', 'opacity=".7"') + t('M36 264q56-20 74-92', '#ffc2de', 2.400)) : '';
    const corpo =
      (cos.includes('runner-halo') ? `<g class="a-halo"><ellipse cx="102" cy="150" rx="86" ry="24" fill="none" stroke="#c6a4ff" stroke-width="3" opacity=".75"/>${o(188, 150, 6, 6, '#efe2ff')}</g>` : '') + capa +
      (k.outfit === 'drifter' ? '' : braco('b-tras', 122, escuro(traje.manga, 0.14), escuro(k.pele, 0.12), luva && escuro(luva, 0.14))) +
      perna('l-tras', 113, escuro(k.calca, 0.2), escuro(bota, 0.16), cos.includes('runner-boots') && '#ffc45c') + perna('l-frente', 92, k.calca, bota, cos.includes('runner-boots') && '#ffd98a') +
      g('a-tronco', 102, 196, traje.saia + traje.corpo + (k.outfit === 'drifter' ? braco('b-frente', 82, traje.manga, k.pele, luva) + traje.capa : '') + (EQUIPAMENTOS[k.gear]?.({ ...k }) || '') +
        g('a-cabeca', 102, 100, tras + g('a-cachecol', 88, 110, p('M88 106q-26 6-48 26 10 0 14 6 10-6 14 4 12-12 28-22z', escuro(s, 0.16))) + rosto(k, humor) + (k.rosto || []).map(f => (f === 'barba' ? ROSTOS.barba(k) : '')).join('') + p('M80 100q22 12 44-1 6 6 3 15-24 13-49 2-3-9 2-16z', s) + p('M80 100q8 5 17 6l-4 16q-9-1-15-6-3-9 2-16z', escuro(s, 0.22), 'opacity=".6"') + t('M84 108q20 9 40-1', claro(s, 0.4), 1.800, 'opacity=".7"') +
          frente + (k.rosto || []).filter(f => f !== 'barba').map(f => ROSTOS[f]?.(k) || '').join('') + (k.chapeuTipo ? CHAPEUS[k.chapeuTipo](k) : '') +
          (cos.includes('runner-visor') ? p('M96 56h42q4 8 0 17h-42q-3-9 0-17z', '#a9f0b8', 'opacity=".82"') + t('M101 60h16', '#ffffff', 2.400) + t('M96 63l-18-1', '#3f6a5a', 3) : '') +
          (cos.includes('runner-antenna') ? t('M82 34q-10-20-6-36', '#d8d5e2', 3) + o(76, -4, 11, 11, '#6fdfe0', 'opacity=".35"') + o(76, -4, 5, 5, '#d5fbfb') : ''))) +
      (k.outfit === 'drifter' ? '' : braco('b-frente', 82, traje.manga, k.pele, luva, k.objeto ? OBJETOS[k.objeto]() : '')) + (k.outfit === 'drifter' && k.objeto ? OBJETOS[k.objeto]() : '');
    return svg(recorte || '0 -20 210 344', corpo, 'humano');
  }

  /* ---------- robôs ---------- */
  function robo({ cor, tipo }, recorte) {
    const s = escuro(cor, 0.3), l = claro(cor, 0.4), tela = '#1d2547', luz = '#8fe9e2';
    const base = tipo === 'esteira' ? p('M56 286h96q14 0 14 14t-14 14h-96q-14 0-14-14t14-14z', '#3a3350') + bolas([[60, 300, 8], [82, 300, 8], [104, 300, 8], [126, 300, 8], [148, 300, 8]], '#8a83a6') + p('M88 252h32v36h-32z', s) :
      t('M86 246v50M122 246v50', '#5a5478', 13) + p('M66 296h34q4 16 0 20h-34q-6-12 0-20zM108 296h34q6 10 2 20h-36z', s);
    const cabeca = tipo === 'cupula' ? p('M58 96q2-62 46-62t46 62z', cor) + p('M58 96q2-62 46-62-32 14-28 62z', s, 'opacity=".5"') + p('M70 66h72v24h-72z', tela) : p('M56 34h94q10 0 10 10v50q0 10-10 10h-94q-10 0-10-10v-50q0-10 10-10z', cor) + p('M56 34h20v70h-20q-10 0-10-10v-50q0-10 10-10z', s, 'opacity=".45"') + p('M66 46h82v46h-82z', tela);
    return svg(recorte || '0 -20 210 344', g('a-braco b-tras', 156, 136, t('M154 136q20 20 14 50', '#5a5478', 10) + o(168, 192, 10, 10, s)) + base + g('a-tronco', 104, 240, p('M58 118h92q12 0 12 14l-8 104q-1 16-16 16h-68q-15 0-16-16l-8-104q0-14 12-14z', cor) + p('M58 118h24l-2 134h-10q-15 0-16-16l-8-104q0-14 12-14z', s, 'opacity=".45"') + t('M66 124h74', l, 3) + p('M86 146h50v34h-50z', '#fbf1da') + t('M94 156h34M94 164h34M94 172h20', '#a08fb0', 2.600) + bolas([[92, 204, 6], [110, 204, 6], [128, 204, 6]], '#f0c063') + p('M92 104h24v16h-24z', '#5a5478') +
      g('a-cabeca', 104, 108, t('M104 34v-22', '#5a5478', 4) + o(104, 8, 12, 12, luz, 'opacity=".3"') + o(104, 8, 6, 6, luz) + cabeca + g('a-olhos', 110, 70, o(98, tipo === 'cupula' ? 78 : 66, 6, 8, luz) + o(128, tipo === 'cupula' ? 78 : 66, 6, 8, luz)) + (tipo === 'cupula' ? '' : t('M102 82q11 6 22 0', luz, 2.600)))) + g('a-braco b-frente', 52, 136, t('M54 136q-18 22-8 52', '#5a5478', 11) + o(47, 194, 11, 11, cor)), 'humano robo');
  }

  /* ---------- animais da floresta ---------- */
  const ANIMAIS = {
    raposa: () => svg('0 0 240 240', g('a-cauda', 74, 178, p('M80 184C40 200 14 170 24 132c4 12 10 16 18 16-8-20 0-42 18-52 2 30 22 46 34 62z', '#e07b45') + p('M24 132c4 12 10 16 18 16-4-10-4-20-1-29-10 6-22 4-17 13z', '#fff1dc')) + p('M84 226c-14-40-2-84 40-88 40 0 56 40 48 88z', '#e07b45') + p('M112 226c-4-30 6-56 26-60 18 10 24 34 20 60z', '#fff1dc') + p('M84 226c-14-40-2-84 40-88-22 16-24 56-16 88z', '#b8552f', 'opacity=".6"') + g('a-cabeca', 132, 140, p('M88 60l6-44 34 26zM170 58l4-44-34 28z', '#e07b45') + p('M95 52l4-22 16 16zM166 50l2-22-16 18z', '#4b2a3a') + p('M80 92c0-36 24-56 52-56s50 20 50 52c0 14-10 24-24 34-10 10-18 20-26 20s-16-10-26-20c-14-10-26-16-26-30z', '#e07b45') + p('M80 92c8 12 26 10 40 8 6 14 8 28 12 42-8 0-16-10-26-20-14-10-26-16-26-30zM182 88c-6 12-18 12-30 11-8 14-14 28-20 43 8 0 16-10 26-20 14-10 24-20 24-34z', '#fff1dc') + g('a-olhos', 134, 88, o(110, 88, 5.500, 7.500, '#2b1c33') + o(154, 88, 5.500, 7.500, '#2b1c33') + o(112, 85, 2, 2, '#ffffff') + o(156, 85, 2, 2, '#ffffff')) + o(133, 134, 8, 6, '#2b1c33')) + p('M96 214h24q6 12-2 12h-26zM136 214h24q8 12 2 12h-28z', '#4b2a3a')),
    cervo: (recorte) => svg(recorte || '0 0 260 330', t('M150 78C128 60 126 30 138 8M134 44C118 40 108 28 108 12M176 78c22-14 32-42 24-70M200 44c14-2 26-14 28-30M140 62c-14-2-24-8-28-18M192 62c12 0 22-6 26-14', '#f3e3bf', 7) + p('M74 326l6-100h22l-6 100zM124 326l4-100h20l-4 100zM156 326l2-100h20l2 100z', '#6a5a58') + p('M48 200c0-46 36-56 80-56l30-50h38c6 50 4 96-14 130-30 20-80 20-116 8-12-6-18-18-18-32z', '#8a7a70') + p('M48 200c0-46 36-56 80-56-34 16-48 48-34 92-10-1-20-2-28-4-12-6-18-18-18-32z', '#5f5058', 'opacity=".55"') + p('M152 122c12 14 30 14 42 4 2 30 0 62-10 86-22-8-34-46-32-90z', '#d9c9b0') + p('M126 86l-26-8c2 16 14 24 30 22zM196 86l26-8c-2 16-12 24-28 22z', '#8a7a70') + g('a-cabeca', 160, 120, p('M130 92c0-20 14-30 32-30s34 10 34 30c0 22-8 50-28 54-24-2-38-30-38-54z', '#9a897c') + p('M150 124q14-8 30 0-2 20-14 22-14-2-16-22z', '#d9c9b0') + o(166, 130, 9, 6, '#2b1c33') + g('a-olhos', 162, 100, o(146, 98, 4.500, 6.500, '#2b1c33') + o(182, 98, 4.500, 6.500, '#2b1c33') + o(148, 95, 1.600, 1.600, '#ffffff') + o(184, 95, 1.600, 1.600, '#ffffff'))) + p('M163 66l7 9-7 13-7-13z', '#eaf59b') + o(163, 77, 18, 18, '#eaf59b', 'opacity=".25"')),
    coruja: () => svg('0 0 240 240', p('M70 214C42 150 60 60 120 52c62 8 78 98 50 162-26 14-74 14-100 0z', '#7d6a92') + p('M70 214C42 150 60 60 120 52c-34 26-44 100-24 172-10-2-19-5-26-10z', '#4d3f68', 'opacity=".6"') + p('M62 74l-4-38 38 20zM178 74l4-38-38 20z', '#7d6a92') + p('M86 214c-8-50 6-86 34-90 30 4 42 40 34 90-22 8-46 8-68 0z', '#efe0c8') + t('M100 150q6 6 12 0M126 150q6 6 12 0M94 170q6 6 12 0M114 170q6 6 12 0M134 170q6 6 12 0M100 190q6 6 12 0M126 190q6 6 12 0', '#a08a8f', 3) + o(92, 98, 30, 30, '#efe0c8') + o(150, 98, 30, 30, '#efe0c8') + g('a-olhos', 121, 98, o(94, 98, 16, 17, '#f5bd66') + o(148, 98, 16, 17, '#f5bd66') + o(96, 98, 8, 10, '#2b1c33') + o(150, 98, 8, 10, '#2b1c33') + o(99, 93, 3, 3, '#ffffff') + o(153, 93, 3, 3, '#ffffff')) + p('M114 112h14l-7 16z', '#e08a4a') + p('M94 214h16l-4 12h-14zM132 214h16l4 12h-14z', '#e08a4a')),
    coelho: () => svg('0 0 240 240', p('M96 84C78 40 82 6 98 4c16 0 24 40 20 78zM138 84c-6-42 2-78 18-78 16 4 16 40-2 80z', '#d8c3b4') + p('M99 72c-8-26-8-50 0-56 8 6 12 30 10 54zM144 72c-2-26 4-50 12-54 6 8 4 30-4 54z', '#e79a98') + o(70, 200, 16, 16, '#fff6ea') + p('M78 226c-16-44 2-86 46-88 44 2 58 44 44 88z', '#d8c3b4') + p('M78 226c-16-44 2-86 46-88-24 18-28 58-18 88z', '#a88c86', 'opacity=".55"') + p('M106 160h40l8 66h-54z', '#6f9f62') + t('M106 162l-8-24M146 162l8-24', '#6f9f62', 7) + p('M116 178h20v18h-20z', '#557f4d') + g('a-cabeca', 126, 140, o(126, 106, 48, 42, '#d8c3b4') + o(100, 120, 14, 9, '#e79a98', 'opacity=".5"') + o(154, 120, 14, 9, '#e79a98', 'opacity=".5"') + g('a-olhos', 126, 102, o(110, 102, 6, 8.500, '#2b1c33') + o(144, 102, 6, 8.500, '#2b1c33') + o(112, 99, 2.200, 2.200, '#ffffff') + o(146, 99, 2.200, 2.200, '#ffffff')) + p('M121 114h12l-6 7z', '#c4566f') + t('M127 121v5M127 126q-7 6-12 1M127 126q7 6 12 1', '#8c5a5a', 2.400)) + o(100, 224, 18, 7, '#efe0d4') + o(150, 224, 18, 7, '#efe0d4')),
    corca: () => svg('0 0 240 240', p('M84 226c-14-46 4-84 42-88 40 4 54 44 40 88z', '#b8825c') + p('M84 226c-14-46 4-84 42-88-22 18-26 56-16 88z', '#7f5148', 'opacity=".5"') + p('M108 226c-4-32 4-58 20-62 16 6 22 32 18 62z', '#f6e6cf') + bolas([[96, 176, 4], [90, 192, 4], [100, 204, 3.500], [158, 178, 4], [160, 196, 4]], '#f6e6cf') + t('M104 56q-6-20-18-26M100 40q-8 0-14 6M150 56q6-20 18-26M154 40q8 0 14 6', '#8a5f4c', 6) + p('M84 82l-34-14c2 22 18 32 38 26zM170 82l34-14c-2 22-18 32-38 26z', '#b8825c') + p('M80 82l-20-8c4 12 12 16 22 14zM174 82l20-8c-4 12-12 16-22 14z', '#e79a98') + g('a-cabeca', 127, 140, p('M82 92c0-30 20-44 45-44s45 14 45 44c0 26-18 56-45 56s-45-30-45-56z', '#c48e66') + p('M106 118q21-12 42 0-2 28-21 30-19-2-21-30z', '#f6e6cf') + o(127, 122, 9, 6.500, '#2b1c33') + g('a-olhos', 127, 96, o(106, 96, 6.500, 9, '#2b1c33') + o(149, 96, 6.500, 9, '#2b1c33') + o(108, 92, 2.400, 2.400, '#ffffff') + o(151, 92, 2.400, 2.400, '#ffffff')) + bolas([[118, 64, 3], [130, 58, 3], [140, 66, 3]], '#f6e6cf')) + p('M98 134q30 14 58 0l-2 12q-28 10-54 0z', '#6f9f62')),
  };

  /* ---------- pets (olham para a direita) ---------- */
  const PETS = {
    dog: () => svg('0 0 130 110', g('a-cauda', 28, 62, t('M30 64Q10 54 14 34', '#c98a4e', 9)) + g('a-pata1', 42, 78, p('M36 74h13v32h-13z', '#a86f3c')) + g('a-pata2', 84, 78, p('M78 74h13v32h-13z', '#a86f3c')) + p('M26 62q4-18 34-16l34 4q8 20-2 34-34 8-62 0-6-10-4-22z', '#c98a4e') + g('a-pata2', 34, 78, p('M28 76h13v30h-13z', '#c98a4e')) + g('a-pata1', 78, 78, p('M70 76h13v30h-13z', '#c98a4e')) + g('a-cabeca', 88, 50, p('M74 34q2-22 26-22t26 20q2 8 0 14 4 10-8 12-10 4-24 2-22-4-20-26z', '#d99a5c') + p('M78 16q-14 6-12 34 12 0 18-14z', '#8a5a34') + o(102, 32, 4, 5, '#2b1c33') + o(103.500, 30, 1.500, 1.500, '#ffffff') + o(124, 38, 6, 5, '#2b1c33') + t('M104 50q10 4 18-2', '#7a3d2f', 2.400) + p('M108 52q4 12 10-1z', '#e2716a')) + p('M72 54l22 6-3 8-22-6z', '#6fdfe0') + o(88, 70, 5, 5, '#ffd98a')),
    cat: () => svg('0 0 130 110', g('a-cauda', 26, 66, t('M28 68Q4 56 14 26q4-8 10-4', '#6b5a86', 8)) + g('a-pata1', 42, 80, p('M37 76h10v30h-10z', '#4d4066')) + g('a-pata2', 82, 80, p('M78 76h10v30h-10z', '#4d4066')) + p('M24 66q2-18 32-16l32 2q8 18 0 32-32 6-58 0-6-8-6-18z', '#6b5a86') + g('a-pata2', 34, 80, p('M28 78h10v28h-10z', '#6b5a86')) + g('a-pata1', 76, 80, p('M70 78h10v28h-10z', '#6b5a86')) + t('M44 50l2 14M56 49l1 14M68 50v12', '#4d4066', 4) + g('a-cabeca', 88, 54, p('M72 26l-2-22 20 12zM116 24l6-20-20 10z', '#6b5a86') + p('M75 20l-1-9 9 6zM114 18l3-8-9 5z', '#f0a0b8') + p('M68 38q0-26 28-26t28 24q0 24-28 24t-28-22z', '#7c6a9a') + o(88, 36, 5, 6.500, '#f5d76e') + o(112, 36, 5, 6.500, '#f5d76e') + o(89, 36, 2, 5.500, '#2b1c33') + o(113, 36, 2, 5.500, '#2b1c33') + p('M98 44h7l-3.500 4z', '#f0a0b8') + t('M101 48q-4 5-8 2M102 48q4 5 8 2', '#2b1c33', 1.800)) + p('M72 56l24 4-2 7-23-4z', '#f08bbd') + o(90, 70, 4, 4, '#ffd98a')),
    parrot: () => svg('0 0 130 110', p('M42 74l-22 34 14 2 22-26z', '#3f8f7c') + p('M40 72q-4-52 34-60 30 4 30 34 0 40-38 44-20-2-26-18z', '#6fbf6a') + p('M44 70q6-28 26-30 14 14 2 40-16 10-28-10z', '#3f8f7c', 'class="a-asa" style="transform-origin:62px 44px"') + p('M50 72q8-14 20-16M52 78q8-8 18-10', 'none', 'stroke="#ffd98a" stroke-width="3" stroke-linecap="round"') + p('M80 12q4-12 14-10-2 8-8 12z', '#e2716a') + o(88, 30, 13, 13, '#fbf3dc') + o(90, 29, 5, 6, '#2b1c33') + o(92, 27, 1.800, 1.800, '#ffffff') + p('M100 26q20-2 16 20-6 0-8-6-8 0-10-6z', '#e8a14a') + t('M58 92v12M70 92v12', '#e8a14a', 4)),
  };

  /* ---------- Echo ---------- */
  const echo = (cor = '#6fdfe0', humor) => svg('0 0 120 120', o(60, 60, 54, 54, cor, 'opacity=".14"') + p('M20 46q-16-6-18 10 10 10 20 8zM100 46q16-6 18 10-10 10-20 8z', escuro(cor, 0.25)) + t('M60 22V8', '#cfc6da', 4) + o(60, 7, 5, 5, cor) + o(60, 60, 38, 38, '#f7ecd9') + p('M60 22a38 38 0 0 0-26 66 44 44 0 0 1 14-62 40 40 0 0 1 12-4z', '#cdb7bd', 'opacity=".75"') + o(64, 60, 27, 27, '#2c2449') + o(64, 60, 27, 27, 'none', `stroke="${mistura(cor, '#ffffff', 0.2)}" stroke-width="3"`) +
    g('a-olhos', 66, 60, humor === 'feliz' ? t('M54 66q12-18 24 0', cor, 6) : humor === 'triste' ? o(66, 66, 13, 12, cor) + o(66, 69, 6, 7, '#1b1433') + o(69, 66, 3, 3, '#ffffff') + p('M40 44h52v14q-26 1-52 12z', '#2c2449') + t('M50 63q14-7 31-6', cor, 4) : o(67, 60, 13, 14, cor) + o(68, 60, 6, 8, '#1b1433') + o(72, 54, 4, 4.500, '#ffffff')) + t('M34 82q10 10 22 12', '#ffffff', 3, 'opacity=".8"') + p('M50 100l-6 14M70 100l6 14', 'none', `stroke="${escuro(cor, 0.2)}" stroke-width="5" stroke-linecap="round"`), 'echo');

  /* ---------- Guardião de Estática ---------- */
  const guardiao = (fase = 0) => {
    const n = ['#e2716a', '#f5bd66', '#b3a2f2'][fase] || '#e2716a', placa = (x, y, l, a, r, txt, c) => `<g transform="rotate(${r} ${x + l / 2} ${y + a / 2})">${p(`M${x} ${y}h${l}v${a}h${-l}z`, c)}${t(`M${x + 4} ${y + 4}h${l - 8}`, claro(c, 0.4), 2)}<text x="${x + l / 2}" y="${y + a * 0.72}" font-size="${a * 0.62}" text-anchor="middle" fill="#1b1433" font-family="Cormorant, Georgia, serif">${txt}</text></g>`;
    let anel = ''; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; anel += t(`M${210 + Math.cos(a) * 128} ${150 + Math.sin(a) * 128}L${210 + Math.cos(a) * (i % 6 ? 118 : 106)} ${150 + Math.sin(a) * (i % 6 ? 118 : 106)}`, n, i % 6 ? 3 : 7); }
    return svg('0 0 420 460', `<g class="a-anel" style="transform-origin:210px 150px"><circle cx="210" cy="150" r="136" fill="none" stroke="${n}" stroke-width="4" opacity=".85"/><circle cx="210" cy="150" r="94" fill="none" stroke="${n}" stroke-width="2" opacity=".4"/>${anel}</g>` + p('M116 456C96 330 120 210 210 190c92 20 116 140 94 266-30-16-44 6-62-10-20 18-40 16-60 0-20 14-40-6-66 10z', '#231a45') + p('M116 456C96 330 120 210 210 190c-50 40-66 150-40 256-18 4-34-2-54 10z', '#120c2a', 'opacity=".7"') + p('M160 220q50 30 100 0l14 50q-64 34-130 0z', '#3a2c66') + placa(138, 270, 70, 34, -9, 'EXIT', '#d9a46a') + placa(214, 258, 82, 36, 7, 'HOME', '#7fb8b0') + placa(158, 326, 96, 36, 4, 'NAME', '#c98a8f') + placa(130, 380, 60, 32, -6, 'YOU', '#9a8ac0') + placa(222, 378, 70, 34, 10, 'WHY', '#d9a46a') +
      g('a-mao1', 70, 300, p('M64 262q-34 10-36 46 6 32 34 34 26-6 24-40 0-28-22-40z', '#3a2c66') + t('M40 336l-10 22M56 342l-4 26M72 338l6 24', '#3a2c66', 11) + o(58, 302, 9, 9, n)) + g('a-mao2', 350, 300, p('M356 262q34 10 36 46-6 32-34 34-26-6-24-40 0-28 22-40z', '#3a2c66') + t('M380 336l10 22M364 342l4 26M348 338l-6 24', '#3a2c66', 11) + o(362, 302, 9, 9, n)) +
      g('a-cabeca', 210, 200, p('M140 150C136 86 170 58 210 56c42 2 74 30 70 94-4 44-34 74-70 78-36-4-66-34-70-78z', '#231a45') + p('M158 140c0-44 22-62 52-62s54 18 54 62c0 38-24 66-54 70-30-4-52-32-52-70z', '#efe2cc') + p('M158 140c0-44 22-62 52-62-26 14-34 80-10 130-26-8-42-34-42-68z', '#bfa6a8', 'opacity=".7"') + p('M210 78l-8 34 12 20-10 30 8 48', 'none', 'stroke="#5a3a4c" stroke-width="3"') + g('a-olhos', 210, 142, p('M172 132l28 8q-4 20-18 18-12-6-10-26zM250 132l-28 8q4 20 18 18 12-6 10-26z', '#1b1433') + o(187, 146, 6, 6, n) + o(235, 146, 6, 6, n)) + t('M190 184l8-6 8 6 8-6 8 6 8-6', '#5a3a4c', 4)), 'guardiao');
  };

  /* ---------- moradores ---------- */
  const M = (hair, cab, pele, outfit, roupa, trim, sinal, x = {}) => ({ hair, cab, pele, outfit, roupa, trim, sinal, calca: x.calca || escuro(roupa, 0.5), ...x });
  const MORADORES = {
    'neon-suri': M('bun', '#2a2036', '#8f5641', 'archivist', '#2f5f8c', '#f0c063', '#f27d6c', { chapeuTipo: 'quepe', chapeu: '#2f5f8c', objeto: 'prancheta' }),
    'whisper-lumi': M('ondas', '#d8d5e2', '#6b4034', 'drifter', '#4f8a63', '#eaf59b', '#a9dc7c', { chapeuTipo: 'capuz', chapeu: '#4f8a63' }),
    'clock-vela': M('bob', '#d8d5e2', '#e8b092', 'archivist', '#7c4a5c', '#f0c063', '#f5bd66', { rosto: ['oculos'], objeto: 'livro' }),
    'festival-nia': M('afro', '#2b1f2c', '#744337', 'drifter', '#d9694f', '#ffd99b', '#ffc45c', { objeto: 'lanterna' }),
    'festival-bo': { robo: true, cor: '#7fb8b0', tipo: 'esteira' }, 'prism-r4': { robo: true, cor: '#d9a14e', tipo: 'cupula' }, 'mission:Unit K-8': { robo: true, cor: '#9a8ac8', tipo: 'quadrada' },
    'prism-mina': M('curls', '#c4566f', '#efbd9f', 'mechanic', '#5b6fae', '#fbe9cf', '#f08bbd', { calca: '#5b6fae' }),
    'lighthouse-sol': M('rabo', '#6e4136', '#b0714d', 'mechanic', '#d9694f', '#fbe9cf', '#7eacf0', { calca: '#d9694f', objeto: 'ferramenta' }),
    'lighthouse-dex': M('swept', '#c9b48a', '#eebb9d', 'scout', '#4d7fa0', '#f0dcb6', '#6fdfe0', { chapeuTipo: 'visor', chapeu: '#8a6a5c' }),
    'moonroot-fern': M('braids', '#6e4136', '#c98f68', 'scout', '#5d8a4c', '#f0dcb6', '#ffc45c', { objeto: 'bolsa' }),
    'moonroot-moss': M('buzz', '#5a5a52', '#a06a4c', 'mechanic', '#5a7d5c', '#e5e2c0', '#a9dc7c', { calca: '#5a7d5c', chapeuTipo: 'palha', chapeu: '#e0c07a', rosto: ['barba'] }),
    'echo-reed': M('swept', '#2b2342', '#8f5641', 'drifter', '#3f7f90', '#cfe8d8', '#7eacf0', { objeto: 'remo' }),
    'echo-aya': M('longo', '#1f2a3a', '#e6ad8a', 'archivist', '#5a9a92', '#f4eed2', '#a9dc7c', { objeto: 'lanterna' }),
    'stag-bramble': M('ondas', '#7a4a34', '#d99c78', 'scout', '#6b5a3c', '#bfe08c', '#a9dc7c', { rosto: ['barba'], objeto: 'cajado' }),
    'stag-eira': M('longo', '#e9e4ee', '#f2c6ae', 'archivist', '#5f6fa8', '#e7e4f4', '#b3a2f2'),
    'yesterday-ivo': M('buzz', '#2b2342', '#8f5641', 'mechanic', '#4f6a8a', '#f0dcb6', '#f27d6c', { calca: '#4f6a8a', chapeuTipo: 'boina', chapeu: '#6b4a5c', objeto: 'lanterna' }),
    'yesterday-mira': M('bun', '#a04a34', '#ecb395', 'scout', '#8a5a7c', '#fbe9cf', '#f27d6c', { rosto: ['oculos'], objeto: 'prancheta' }),
    'gearworks-pax': M('crest', '#d9694f', '#744337', 'mechanic', '#8a6a4c', '#f0dcb6', '#ffc45c', { calca: '#8a6a4c', objeto: 'ferramenta' }),
    'gearworks-tali': M('curls', '#2b1f2c', '#5b372f', 'scout', '#c9824e', '#fbe9cf', '#6fdfe0', { chapeuTipo: 'visor', chapeu: '#a87454' }),
    'tomorrow-asha': M('afro', '#a04a34', '#744337', 'drifter', '#4d6fa0', '#ffd99b', '#f08bbd', { objeto: 'cajado' }),
    'tomorrow-orin': M('buzz', '#e9e4ee', '#5b372f', 'archivist', '#5c4a8c', '#e7c4e0', '#b3a2f2', { rosto: ['oculos'], objeto: 'livro' }),
    'mission:Mara': M('ondas', '#3a2236', '#c98f68', 'archivist', '#a8506c', '#ffd99b', '#7fd8d2', { objeto: 'lanterna' }),
    'mission:Ivo': M('swept', '#8a8494', '#dca183', 'archivist', '#8f4550', '#f0c063', '#f5bd66', { chapeuTipo: 'quepe', chapeu: '#8f4550' }),
    'mission:Courier Asha': M('braids', '#2a2036', '#b0714d', 'scout', '#c4566f', '#ffe3b0', '#ffc45c', { objeto: 'bolsa' }),
  };

  function fichaRunner({ avatar = 0, suitColor = '#62f6ff', appearance = {}, equippedCosmetics = [] }) {
    const b = ESTILOS[avatar] || ESTILOS[0], a = appearance || {};
    return {
      hair: CABELOS[a.hair] ? a.hair : b.hair, cab: corDe('hairColor', a.hairColor) || b.cab, pele: corDe('skin', a.skin) || b.pele, outfit: TRAJES[a.outfit] ? a.outfit : b.outfit,
      roupa: b.roupa, calca: (a.outfit || b.outfit) === 'mechanic' ? b.roupa : b.calca === b.roupa ? escuro(b.roupa, 0.45) : b.calca, trim: corDe('trim', a.trim) || b.trim, sinal: corDe('signal', suitColor) || SINAIS_ANTIGOS[suitColor] || '#6fdfe0',
      rosto: ROSTOS[a.face] ? [a.face] : [], gear: a.gear, cosmeticos: equippedCosmetics || [],
    };
  }
  // Escolhas inválidas ou iguais ao estilo somem do salvamento.
  const normalizar = v => Object.fromEntries(Object.keys(CAMPOS).filter(k => k !== 'signal').flatMap(k => (v?.[k] && v[k] !== 'style' && CAMPOS[k].choices.some(c => c.value === v[k]) ? [[k, v[k]]] : [])));

  const BUSTO = '52 -8 112 128';
  const Arte = ({ codigo, class: c = '', ...resto }) => html`<div class="arte-caixa ${c}" dangerouslySetInnerHTML=${useMemo(() => ({ __html: codigo }), [codigo])} ...${resto} />`;
  EB.Arte = Arte;
  EB.Runner = ({ save, busto, humor, class: c = '' }) => {
    const chave = JSON.stringify([save.avatar, save.suitColor, save.appearance, save.equippedCosmetics, busto, humor]);
    const codigo = useMemo(() => humano(fichaRunner(save), { humor, recorte: busto && BUSTO }), [chave]);
    return html`<${Arte} codigo=${codigo} class=${c} />`;
  };
  EB.Morador = ({ id, busto, class: c = '' }) => {
    const codigo = useMemo(() => {
      if (id === 'mission:Pip the Fox') return ANIMAIS.raposa();
      if (id === 'mission:Ancient Stag') return ANIMAIS.cervo(busto && '80 0 170 170');
      const k = MORADORES[id] || MORADORES['mission:Mara'];
      return k.robo ? robo(k, busto && '32 -8 144 150') : humano(k, { recorte: busto && BUSTO });
    }, [id, busto]);
    return html`<${Arte} codigo=${codigo} class=${c} />`;
  };
  EB.Animal = ({ tipo, class: c = '' }) => html`<${Arte} codigo=${useMemo(() => ANIMAIS[tipo](), [tipo])} class=${c} />`;
  EB.Pet = ({ id, class: c = '' }) => html`<${Arte} codigo=${useMemo(() => PETS[id]?.() || '', [id])} class=${c} />`;
  const CORES_ECHO = { '#62f6ff': '#6fdfe0', '#ffc45c': '#ffc45c', '#a8ff78': '#9fdc88', '#c792ff': '#b99af0', '#ff77d7': '#f08bbd' };
  EB.Echo = ({ cor, humor, class: c = '' }) => html`<${Arte} codigo=${useMemo(() => echo(CORES_ECHO[cor] || cor, humor), [cor, humor])} class=${c} />`;
  EB.Guardiao = ({ fase, class: c = '' }) => html`<${Arte} codigo=${useMemo(() => guardiao(fase), [fase])} class=${c} />`;
  EB.aparencia = { CAMPOS, ESTILOS, normalizar, fichaRunner };
  EB.proximoId = () => 'g' + ++conta;
})();
