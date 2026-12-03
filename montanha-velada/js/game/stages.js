// As fases do jogo: do mosteiro nas nuvens ao primeiro passo. Unidades do mundo: a tela tem
// 720 de altura; o chão fica em y = 600.
//
// layers: faixas que se repetem (espelhadas) com paralaxe d (0 = fundo parado, 1 = chão)
//   { img, d, bottom, h, a }  ·  névoa { fog, d, bottom, h, a, speed }  ·  nuvens que andam
//   { img, drift: true, speed }  ·  lago com reflexo { lake: true, d, bottom, h }
// props: peças únicas { img, x, d, bottom, h, a, falls?, flip? } (d >= 1 = no plano do monge)
// ground: 'earth' | 'stone' | 'moss' | 'snow' | 'bridge' (ponte de corda sobre as nuvens)
// céu: sky, sun { x, y, r, warm }, moon, stars, rays { a, n, spread, alpha }, cranes, fireflies,
//   snow, petals, skyLanterns, frontBamboo
// intro: cinemática de entrada (js/game/cines.js) · introCam: de onde a câmera parte
// vistas: cinemáticas no meio do caminho { x, cine }
// steles: pedras com inscrição; ao passar, o provérbio aparece  { x, q }
// arenas: a câmera trava e os inimigos chegam em ondas
//   { x, waves: [[tipo, qtd], ...][], hint?, after?, cine? (depois de surgir), cineBefore? }
// hints: dicas de controle que aparecem ao passar por x { x, text }

export const Q = {
  passo: ['Uma jornada de mil léguas começa com um único passo.', 'Lao-Tsé, Tao Te Ching'],
  lenha: ['Antes da iluminação, cortar lenha e carregar água. Depois da iluminação, cortar lenha e carregar água.', 'provérbio zen'],
  agua: ['Nada no mundo é mais macio que a água; ainda assim, nada a supera para vencer o que é duro.', 'Lao-Tsé, Tao Te Ching'],
  pedra: ['Água mole em pedra dura, tanto bate até que fura.', 'provérbio popular'],
  devagar: ['Não importa quão devagar você vá, desde que não pare.', 'atribuído a Confúcio'],
  poco: ['Quem bebe a água, lembra-se de quem cavou o poço.', 'provérbio chinês'],
  vela: ['É melhor acender uma lanterna do que amaldiçoar a escuridão.', 'provérbio chinês'],
  aprender: ['Aprender sem pensar é inútil; pensar sem aprender é perigoso.', 'Confúcio, Analectos'],
  conhecer: ['Conhece o outro e conhece a ti mesmo: em cem batalhas, nenhum perigo.', 'Sun Tzu, A Arte da Guerra'],
  semLutar: ['A suprema arte da guerra é subjugar o inimigo sem lutar.', 'Sun Tzu, A Arte da Guerra'],
  ousar: ['Não é porque as coisas são difíceis que não ousamos; é porque não ousamos que elas são difíceis.', 'Sêneca, Cartas a Lucílio'],
  caminho: ['O que impede a ação faz a ação avançar. O que está no caminho torna-se o caminho.', 'Marco Aurélio, Meditações'],
  sabio: ['Quem conhece os outros é sábio; quem conhece a si mesmo é iluminado.', 'Lao-Tsé, Tao Te Ching'],
  forte: ['Quem vence os outros é forte; quem vence a si mesmo é poderoso.', 'Lao-Tsé, Tao Te Ching'],
  curvar: ['O que é duro e rígido se quebra; o que é macio e flexível permanece.', 'Lao-Tsé, Tao Te Ching'],
  medo: ['O medo bateu à porta. A coragem foi abrir. Não havia ninguém.', 'provérbio'],
  cair: ['Cai sete vezes, levanta-te oito.', 'provérbio japonês'],
  pincel: ['Cada passo é uma pincelada.', 'A Montanha Velada'],
  mestre: ['Quando o aluno está pronto, o mestre aparece.', 'provérbio zen'],
  arvore: ['O melhor momento para plantar uma árvore foi há vinte anos. O segundo melhor é agora.', 'provérbio chinês'],
  ensinar: ['Ouvi e esqueci; vi e lembrei; fiz e compreendi.', 'atribuído a Confúcio'],
  bambu: ['O bambu que se curva é mais forte que o carvalho que resiste.', 'provérbio japonês'],
  lua: ['O dedo que aponta para a lua não é a lua.', 'ensinamento zen'],
  pedrinhas: ['Quem remove a montanha começa carregando pequenas pedras.', 'provérbio chinês'],
  topo: ['Ao chegar ao topo da montanha, continue subindo.', 'provérbio zen'],
  nuvem: ['As nuvens passam; o céu permanece.', 'ensinamento zen'],
};

const SKY_DAY = ['#f4ecd6', '#eadcb8', '#d9c69c'];
const HINT_MOVE = '← →  ou  A D  caminhar   ·   ↑  W  Espaço  saltar  (de novo no ar: salto mortal)';
const HINT_AIR = '↓ + J  cajado ascendente (lança o inimigo)   ·   no ar:  J  gira o cajado,  K  chute em mergulho,  ↓ + J  queda';

export const STAGES = [
  {
    id: 'prelude', num: '序', title: 'Prelúdio', name: 'O Mosteiro nas Nuvens',
    line: 'Há uma montanha que ninguém vê inteira. No alto dela, um mosteiro desperta com o sino da aurora.',
    length: 3900, sky: ['#f7e9cc', '#f0d3a6', '#e4b98a'], sun: { x: 0.8, y: 0.3, r: 84, warm: true },
    rays: { a: 2.45, n: 7, spread: 0.13, alpha: 0.1 }, petals: 0.5, cranes: 5, ground: 'earth', intro: 'opening',
    layers: [
      { img: 'hero-far', d: 0.04, bottom: 250, h: 330 },
      { img: 'cloud-day', d: 0.07, bottom: 230, h: 170, a: 0.7, drift: true, speed: 4 },
      { img: 'hero-mid', d: 0.14, bottom: 120, h: 420 },
      { fog: 'soft', d: 0.2, bottom: 110, h: 200, a: 0.8, speed: 8 },
      { img: 'cloud-day', d: 0.26, bottom: 60, h: 220, a: 0.9, drift: true, speed: 9 },
      { img: 'c2-mid', d: 0.4, bottom: 80, h: 260, a: 0.85 },
      { fog: 'dense', d: 0.5, bottom: 40, h: 170, a: 0.7, speed: 16 },
      { img: 'hills-warm', d: 0.62, bottom: 96, h: 200 },
    ],
    props: [
      { img: 'pagoda', x: 1300, d: 0.18, bottom: 190, h: 230, a: 0.55 },
      { img: 'hall', x: 560, d: 1, bottom: 116, h: 330 },
      { img: 'bell', x: 980, d: 1, bottom: 116, h: 280 },
      { img: 'pine', x: 1350, d: 1, bottom: 112, h: 300, a: 0.95 },
      { img: 'sakura', x: 2350, d: 1, bottom: 116, h: 330 },
      { img: 'sakura2', x: 3450, d: 1, bottom: 116, h: 280 },
    ],
    hints: [
      { x: 0, text: HINT_MOVE },
      { x: 2550, text: HINT_AIR },
    ],
    steles: [{ x: 1700, q: 'lenha' }],
    arenas: [
      { x: 2050, hint: 'J · Z · clique: cajado (4 golpes)    K · X: chute (3 golpes)    — misture os dois', waves: [[['wisp', 2]], [['wisp', 3]]], after: 'mestre' },
      { x: 3150, hint: 'L ou Shift: rolar (atravessa golpes)  ·  para trás + L: mortal  ·  esquive no instante exato e o tempo para', waves: [[['shade', 1]], [['shade', 1], ['wisp', 1]]], after: 'semLutar' },
    ],
  },
  {
    id: 'falls', num: '一', title: 'Capítulo I', name: 'A Cascata',
    line: 'Antes de haver caminho, havia a água. Ela caía da montanha sem pressa e sem medo.',
    length: 4300, sky: SKY_DAY, sun: { x: 0.25, y: 0.16, r: 60 }, rays: { a: 1.15, n: 6, spread: 0.14, alpha: 0.1 },
    petals: 0.5, cranes: 3, ground: 'earth', introCam: { x: 900, zoom: 1.5, fxk: 0.62, fy: 200, dur: 6 },
    layers: [
      { img: 'c1-far', d: 0.06, bottom: 220, h: 330 },
      { fog: 'soft', d: 0.1, bottom: 180, h: 220, a: 0.75, speed: 5 },
      { img: 'hero-far', d: 0.14, bottom: 150, h: 300, a: 0.8 },
      { fog: 'dense', d: 0.3, bottom: 60, h: 230, a: 0.8, speed: 14 },
      { img: 'hills-day', d: 0.62, bottom: 96, h: 200 },
    ],
    props: [
      { img: 'c1-cliffs', x: 900, d: 0.16, bottom: 160, h: 460, falls: true, a: 0.7 },
      { img: 'c1-cliffs', x: 1700, d: 0.34, bottom: 70, h: 640, falls: true },
      { img: 'c1-cliffs', x: 4300, d: 0.34, bottom: 60, h: 560, flip: true },
      { img: 'sakura2', x: 2500, d: 1, bottom: 116, h: 290 },
      { img: 'pine', x: 3900, d: 1, bottom: 112, h: 280 },
    ],
    steles: [{ x: 700, q: 'agua' }, { x: 3500, q: 'devagar' }],
    arenas: [
      { x: 1500, waves: [[['wisp', 3]], [['wisp', 2], ['shade', 1]]], after: 'pedra' },
      { x: 2900, waves: [[['wisp', 2], ['shade', 1]], [['shade', 2]]], after: 'ousar' },
    ],
  },
  {
    id: 'bamboo', num: '二', title: 'Capítulo II', name: 'O Bambuzal ao Luar',
    line: 'Na floresta de bambu, o vento fala baixo. Quem escuta ouve passos que não são seus.',
    length: 4100, dark: true, sky: ['#0f1420', '#1d2433', '#2f3546'], moon: { x: 0.72, y: 0.2, r: 62 }, stars: true,
    rays: { a: 2.0, n: 5, spread: 0.16, alpha: 0.045 }, fireflies: 40, petals: 0, ground: 'moss', frontBamboo: true,
    introCam: { x: 700, zoom: 1.6, fxk: 0.72, fy: 150, dur: 6 },
    layers: [
      { img: 'hero-far', d: 0.04, bottom: 260, h: 300, a: 0.3 },
      { img: 'cloud-night', d: 0.06, bottom: 330, h: 150, a: 0.6, drift: true, speed: 5 },
      { lake: true, d: 0.1, bottom: 120, h: 140 },
      { img: 'bamboo-far', d: 0.14, bottom: 110, h: 540 },
      { fog: 'soft', d: 0.2, bottom: 90, h: 180, a: 0.3, speed: 8 },
      { img: 'bamboo-mid', d: 0.32, bottom: 90, h: 660 },
      { fog: 'soft', d: 0.45, bottom: 40, h: 160, a: 0.22, speed: 14 },
      { img: 'hills-night', d: 0.62, bottom: 96, h: 190 },
    ],
    props: [],
    vistas: [{ x: 2050, cine: 'moon' }],
    steles: [{ x: 750, q: 'bambu' }, { x: 3400, q: 'lua' }],
    arenas: [
      { x: 1350, hint: 'Corvos voam alto: salte e golpeie no ar  ·  ↓ + J lança, K no ar mergulha', waves: [[['crow', 2]]], after: 'curvar' },
      { x: 2700, waves: [[['crow', 2], ['wisp', 1]], [['shade', 1], ['crow', 1]]] },
      { x: 3700, waves: [[['shade', 1], ['crow', 2]]], after: 'aprender' },
    ],
  },
  {
    id: 'temple', num: '三', title: 'Capítulo III', name: 'O Templo das Mil Lanternas',
    line: 'No alto do penhasco, um templo guardava lanternas que nunca se apagavam.',
    length: 4600, sky: ['#f3e4c4', '#ead0a0', '#d8b27c'], sun: { x: 0.78, y: 0.3, r: 66, warm: true }, rays: { a: 2.3, n: 6, alpha: 0.09 },
    petals: 0.35, skyLanterns: 14, ground: 'stone', introCam: { x: 1200, zoom: 1.35, fxk: 0.5, fy: 260, dur: 6 },
    layers: [
      { img: 'c2-far', d: 0.06, bottom: 220, h: 320 },
      { fog: 'soft', d: 0.1, bottom: 170, h: 220, a: 0.7, speed: 5 },
      { img: 'c2-mid', d: 0.22, bottom: 90, h: 330 },
      { fog: 'dense', d: 0.3, bottom: 50, h: 230, a: 0.8, speed: 12 },
      { img: 'hills-warm', d: 0.62, bottom: 96, h: 190 },
    ],
    props: [
      { img: 'buddha', x: 1050, d: 0.25, bottom: 40, h: 620, a: 0.95, id: 'buddha' },
      { img: 'pagoda', x: 2900, d: 0.4, bottom: 70, h: 600 },
      { img: 'pagoda', x: 400, d: 0.12, bottom: 150, h: 220, a: 0.45 },
      { img: 'gate', x: 1900, d: 1, bottom: 116, h: 400 },
      { img: 'sakura', x: 3900, d: 1, bottom: 116, h: 320 },
    ],
    lanterns: [700, 1650, 2650, 3350, 4150],
    hints: [{ x: 450, text: 'Golpeie as lanternas apagadas com o cajado para reacendê-las (recupera vida)' }],
    vistas: [{ x: 1150, cine: 'buddha' }],
    steles: [{ x: 1300, q: 'poco' }, { x: 3800, q: 'pedrinhas' }],
    arenas: [
      { x: 2250, hint: 'O guarda bloqueia o cajado pela frente: chute (K) ou golpe pesado quebram a guarda — ou role para as costas dele', waves: [[['lancer', 1]]], after: 'vela' },
      { x: 3250, waves: [[['shade', 2]], [['lancer', 1], ['wisp', 2]]], after: 'conhecer' },
    ],
  },
  {
    id: 'clouds', num: '四', title: 'Capítulo IV', name: 'O Mar de Nuvens',
    line: 'Acima das nuvens, uma ponte de corda ligava os picos. Lá embaixo, só o mar branco e o sol se pondo.',
    length: 4500, sky: ['#f6dcb4', '#eeb88a', '#dc8f66'], sun: { x: 0.22, y: 0.4, r: 110, warm: true },
    rays: { a: -0.25, n: 9, spread: 0.2, alpha: 0.08 }, cranes: 9, petals: 0.15, ground: 'bridge',
    introCam: { x: 0, zoom: 1.7, fxk: 0.22, fy: 360, dur: 7 },
    layers: [
      { img: 'hero-far', d: 0.03, bottom: 270, h: 300, a: 0.55 },
      { img: 'cloud-far', d: 0.05, bottom: 240, h: 200, drift: true, speed: 3 },
      { img: 'c2-mid', d: 0.12, bottom: 210, h: 300, a: 0.8 },
      { img: 'cloud-sun', d: 0.18, bottom: 160, h: 240, drift: true, speed: 6 },
      { img: 'hero-mid', d: 0.26, bottom: 110, h: 380, a: 0.85 },
      { img: 'cloud-sun', d: 0.34, bottom: 40, h: 260, drift: true, speed: 10 },
    ],
    props: [{ img: 'pagoda', x: 2400, d: 0.12, bottom: 260, h: 150, a: 0.55 }],
    vistas: [{ x: 2150, cine: 'cranes' }],
    steles: [],
    arenas: [
      { x: 1400, waves: [[['lancer', 1], ['crow', 1]]], after: 'nuvem' },
      { x: 3100, waves: [[['wisp', 3]], [['lancer', 2]], [['crow', 2], ['shade', 1]]], after: 'caminho' },
    ],
  },
  {
    id: 'blight', num: '五', title: 'Capítulo V', name: 'A Névoa Verde',
    line: 'Uma névoa verde subia dos vales, devorando telhados e pontes, apagando as lanternas uma a uma.',
    length: 4300, dark: true, sky: ['#0e0c09', '#16130d', '#21261a'], petals: 0, blight: true, ground: 'earth',
    introCam: { x: 600, zoom: 1.4, fxk: 0.5, fy: 330, dur: 6 }, introLines: [['Não era fogo nem água. Era o esquecimento, faminto.']],
    layers: [
      { fog: 'green', d: 0.06, bottom: 250, h: 300, a: 0.55, speed: 6 },
      { img: 'skyline', d: 0.2, bottom: 110, h: 260, a: 0.95 },
      { fog: 'green', d: 0.28, bottom: 80, h: 260, a: 0.6, speed: 14 },
      { img: 'skyline', d: 0.45, bottom: 90, h: 200, a: 1 },
      { fog: 'dark', d: 0.6, bottom: 40, h: 200, a: 0.85, speed: 20 },
      { img: 'hills-blight', d: 0.72, bottom: 96, h: 190 },
    ],
    props: [],
    steles: [{ x: 600, q: 'caminho' }],
    arenas: [
      { x: 1300, waves: [[['crawler', 1], ['wisp', 2]], [['crow', 2]]] },
      { x: 2400, waves: [[['crawler', 2]], [['shade', 1], ['lancer', 1]]], after: 'curvar' },
      { x: 3700, boss: true, cine: 'boss', waves: [[['boss', 1]]], after: 'forte' },
    ],
  },
  {
    id: 'stairs', num: '六', title: 'Capítulo VI', name: 'Os Degraus do Céu',
    line: 'Depois da névoa, a neve. Mil degraus de pedra subiam até um portão que ninguém lembrava de ter construído.',
    length: 4900, sky: ['#eef1f3', '#dde3e7', '#c6d0d8'], sun: { x: 0.7, y: 0.16, r: 46 }, rays: { a: 2.2, n: 5, alpha: 0.07 },
    snow: 1, petals: 0, ground: 'snow', introCam: { x: 1500, zoom: 1.4, fxk: 0.5, fy: 220, dur: 7 },
    layers: [
      { img: 'snow-far', d: 0.04, bottom: 200, h: 420 },
      { fog: 'soft', d: 0.08, bottom: 180, h: 200, a: 0.8, speed: 4 },
      { img: 'snow-mid', d: 0.14, bottom: 120, h: 400 },
      { fog: 'dense', d: 0.22, bottom: 80, h: 220, a: 0.75, speed: 8 },
      { img: 'snow-near', d: 0.36, bottom: 40, h: 300 },
      { fog: 'soft', d: 0.5, bottom: 20, h: 160, a: 0.6, speed: 14 },
      { img: 'hills-snow', d: 0.62, bottom: 96, h: 200 },
    ],
    props: [
      { img: 'gateSnow', x: 700, d: 1, bottom: 116, h: 420 },
      { img: 'pineDark', x: 1550, d: 1, bottom: 112, h: 320 },
      { img: 'gateSnow', x: 2450, d: 1, bottom: 116, h: 440 },
      { img: 'pineDark', x: 3200, d: 1, bottom: 112, h: 280, flip: true },
      { img: 'gateSnow', x: 4000, d: 1, bottom: 116, h: 540 },
    ],
    steles: [{ x: 1000, q: 'topo' }],
    arenas: [
      { x: 1350, waves: [[['lancer', 1], ['wisp', 2]]], after: 'pedra' },
      { x: 2800, waves: [[['crow', 3]], [['shade', 1], ['lancer', 1]]], after: 'ousar' },
      { x: 4450, boss: true, cine: 'guardian', waves: [[['guardian', 1]]], after: 'semLutar' },
    ],
  },
  {
    id: 'tree', num: '七', title: 'Capítulo VII', name: 'A Árvore Nua',
    line: 'Sob a árvore sem folhas, deixou para trás tudo o que não podia carregar.',
    length: 2700, sky: ['#efe5cf', '#e2d4b2', '#cdb98f'], sun: { x: 0.3, y: 0.24, r: 50 }, petals: 0.15, ground: 'earth',
    layers: [
      { img: 'c4-far', d: 0.06, bottom: 200, h: 300 },
      { fog: 'soft', d: 0.12, bottom: 160, h: 220, a: 0.8, speed: 5 },
      { img: 'c1-far', d: 0.2, bottom: 110, h: 260, a: 0.6 },
      { fog: 'dense', d: 0.3, bottom: 60, h: 220, a: 0.75, speed: 10 },
      { img: 'hills-day', d: 0.62, bottom: 96, h: 180 },
    ],
    props: [{ img: 'deadTree', x: 1500, d: 1, bottom: 96, h: 560 }],
    steles: [{ x: 520, q: 'sabio' }],
    arenas: [
      { x: 1500, inner: true, cineBefore: 'inner', waves: [[['pride', 1]], [['doubt', 1]], [['fear', 1]]], after: 'medo' },
    ],
  },
  {
    id: 'epilogue', num: '終', title: 'Epílogo', name: 'O Primeiro Passo',
    line: 'A montanha continua velada. Mas há um fio dourado atravessando a paisagem — e alguém disposto a segui-lo.',
    length: 2900, sky: ['#f7e7c4', '#f1d39c', '#e3b98a'], sun: { x: 0.5, y: 0.36, r: 96, warm: true, rise: true },
    rays: { a: 1.57, n: 11, spread: 0.24, alpha: 0.09 }, petals: 1.2, skyLanterns: 14, cranes: 6, final: true, ground: 'earth',
    layers: [
      { img: 'epi-far', d: 0.06, bottom: 200, h: 330 },
      { img: 'cloud-day', d: 0.08, bottom: 190, h: 170, a: 0.6, drift: true, speed: 4 },
      { fog: 'soft', d: 0.1, bottom: 170, h: 220, a: 0.75, speed: 5 },
      { img: 'epi-mid', d: 0.24, bottom: 80, h: 380 },
      { fog: 'dense', d: 0.32, bottom: 50, h: 220, a: 0.8, speed: 10 },
      { img: 'hills-warm', d: 0.62, bottom: 96, h: 190 },
    ],
    props: [
      { img: 'sakura', x: 700, d: 1, bottom: 116, h: 340 },
      { img: 'sakura2', x: 1800, d: 1, bottom: 116, h: 300, flip: true },
    ],
    steles: [{ x: 1200, q: 'arvore' }, { x: 2200, q: 'ensinar' }],
    arenas: [],
  },
];
