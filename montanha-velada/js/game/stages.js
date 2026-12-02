// As fases do jogo seguem a fábula da página: Prelúdio, A Cascata, O Templo, A Névoa Verde,
// A Árvore Nua e o Epílogo. Unidades do mundo: a tela tem 720 de altura; o chão fica em y = 600.
//
// layers: faixas que se repetem (espelhadas) com paralaxe d (0 = fundo parado, 1 = chão)
//   { img, d, bottom, h, a }  ou névoa { fog, d, bottom, h, a, speed }
// props: peças únicas { img, x, d, bottom, h, a, falls?, flip? }
// steles: pedras com inscrição; ao passar, o provérbio aparece  { x, q }
// arenas: a câmera trava e os inimigos chegam em ondas  { x, waves: [[tipo, qtd], ...][], hint?, after? }
// hints: dicas de controle { x, text }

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
};

const SKY_DAY = ['#f4ecd6', '#eadcb8', '#d9c69c'];

export const STAGES = [
  {
    id: 'prelude', num: '序', title: 'Prelúdio', name: 'A Visão do Andarilho',
    line: 'Há uma montanha que ninguém vê inteira. Dizem que quem segue o fio dourado encontra o que perdeu.',
    length: 3300, sky: SKY_DAY, sun: { x: 0.72, y: 0.2, r: 74 }, petals: 0.6,
    layers: [
      { img: 'hero-far', d: 0.06, bottom: 230, h: 330 },
      { fog: 'soft', d: 0.1, bottom: 190, h: 200, a: 0.75, speed: 6 },
      { img: 'hero-mid', d: 0.2, bottom: 110, h: 430 },
      { fog: 'dense', d: 0.28, bottom: 70, h: 230, a: 0.85, speed: 12 },
      { img: 'c2-mid', d: 0.42, bottom: 90, h: 260, a: 0.9 },
      { fog: 'soft', d: 0.5, bottom: 60, h: 170, a: 0.7, speed: 18 },
    ],
    props: [
      { img: 'pine', x: 420, d: 1, bottom: 112, h: 300, a: 0.95 },
      { img: 'sakura', x: 1500, d: 1, bottom: 116, h: 330 },
      { img: 'sakura2', x: 2900, d: 1, bottom: 116, h: 280 },
    ],
    hints: [
      { x: 60, text: '← →  ou  A D  para caminhar  ·  ↑  W  ou  Espaço  para saltar' },
    ],
    steles: [{ x: 820, q: 'lenha' }],
    arenas: [
      { x: 1250, hint: 'J,  Z  ou  clique  para golpear com o cajado  ·  golpeie de novo para encadear', waves: [[['wisp', 2]]], after: 'mestre' },
      { x: 2350, hint: 'K,  X  ou  Shift  para esquivar  ·  atravesse o golpe no momento certo', waves: [[['shade', 1]]], after: 'semLutar' },
    ],
  },
  {
    id: 'falls', num: '一', title: 'Capítulo I', name: 'A Cascata',
    line: 'Antes de haver caminho, havia a água. Ela caía da montanha sem pressa e sem medo.',
    length: 4300, sky: SKY_DAY, sun: { x: 0.25, y: 0.16, r: 60 }, petals: 0.5,
    layers: [
      { img: 'c1-far', d: 0.06, bottom: 220, h: 330 },
      { fog: 'soft', d: 0.1, bottom: 180, h: 220, a: 0.75, speed: 5 },
      { img: 'hero-far', d: 0.14, bottom: 150, h: 300, a: 0.8 },
      { fog: 'dense', d: 0.3, bottom: 60, h: 230, a: 0.8, speed: 14 },
    ],
    props: [
      { img: 'c1-cliffs', x: 1700, d: 0.34, bottom: 70, h: 640, falls: true },
      { img: 'c1-cliffs', x: 4300, d: 0.34, bottom: 60, h: 560, flip: true },
      { img: 'sakura2', x: 2500, d: 1, bottom: 116, h: 290 },
    ],
    steles: [{ x: 700, q: 'agua' }, { x: 3500, q: 'devagar' }],
    arenas: [
      { x: 1500, waves: [[['wisp', 3]]], after: 'pedra' },
      { x: 2900, waves: [[['wisp', 2]], [['shade', 1], ['wisp', 1]]], after: 'ousar' },
    ],
  },
  {
    id: 'temple', num: '二', title: 'Capítulo II', name: 'O Templo das Mil Lanternas',
    line: 'No alto do penhasco, um templo guardava lanternas que nunca se apagavam.',
    length: 4400, sky: ['#f3e4c4', '#ead0a0', '#d8b27c'], sun: { x: 0.78, y: 0.3, r: 66, warm: true }, petals: 0.35, skyLanterns: 10,
    layers: [
      { img: 'c2-far', d: 0.06, bottom: 220, h: 320 },
      { fog: 'soft', d: 0.1, bottom: 170, h: 220, a: 0.7, speed: 5 },
      { img: 'c2-mid', d: 0.22, bottom: 90, h: 330 },
      { fog: 'dense', d: 0.3, bottom: 50, h: 230, a: 0.8, speed: 12 },
    ],
    props: [
      { img: 'pagoda', x: 2100, d: 0.4, bottom: 70, h: 600 },
      { img: 'pagoda', x: 400, d: 0.12, bottom: 250, h: 220, a: 0.45 },
      { img: 'sakura', x: 3700, d: 1, bottom: 116, h: 320 },
    ],
    lanterns: [700, 1650, 2650, 3350, 4000],
    hints: [{ x: 500, text: 'Golpeie as lanternas apagadas para reacendê-las (recupera vida)' }],
    steles: [{ x: 1200, q: 'poco' }, { x: 3600, q: 'aprender' }],
    arenas: [
      { x: 1900, waves: [[['shade', 1], ['wisp', 2]]], after: 'vela' },
      { x: 3000, waves: [[['shade', 2]], [['wisp', 3]]], after: 'conhecer' },
    ],
  },
  {
    id: 'blight', num: '三', title: 'Capítulo III', name: 'A Névoa Verde',
    line: 'Uma névoa verde subia dos vales, devorando telhados e pontes, apagando as lanternas uma a uma.',
    length: 4300, dark: true, sky: ['#0e0c09', '#16130d', '#21261a'], petals: 0, blight: true,
    layers: [
      { fog: 'green', d: 0.06, bottom: 250, h: 300, a: 0.55, speed: 6 },
      { img: 'skyline', d: 0.2, bottom: 110, h: 260, a: 0.95 },
      { fog: 'green', d: 0.28, bottom: 80, h: 260, a: 0.6, speed: 14 },
      { img: 'skyline', d: 0.45, bottom: 90, h: 200, a: 1 },
      { fog: 'dark', d: 0.6, bottom: 40, h: 200, a: 0.85, speed: 20 },
    ],
    props: [],
    steles: [{ x: 600, q: 'caminho' }],
    arenas: [
      { x: 1300, waves: [[['crawler', 1], ['wisp', 2]]] },
      { x: 2400, waves: [[['crawler', 2]], [['shade', 1], ['wisp', 2]]], after: 'curvar' },
      { x: 3700, boss: true, waves: [[['boss', 1]]], after: 'forte' },
    ],
  },
  {
    id: 'tree', num: '四', title: 'Capítulo IV', name: 'A Árvore Nua',
    line: 'Sob a árvore sem folhas, deixou para trás tudo o que não podia carregar.',
    length: 2700, sky: ['#efe5cf', '#e2d4b2', '#cdb98f'], sun: { x: 0.3, y: 0.24, r: 50 }, petals: 0.15,
    layers: [
      { img: 'c4-far', d: 0.06, bottom: 200, h: 300 },
      { fog: 'soft', d: 0.12, bottom: 160, h: 220, a: 0.8, speed: 5 },
      { img: 'c1-far', d: 0.2, bottom: 110, h: 260, a: 0.6 },
      { fog: 'dense', d: 0.3, bottom: 60, h: 220, a: 0.75, speed: 10 },
    ],
    props: [{ img: 'deadTree', x: 1500, d: 1, bottom: 96, h: 560 }],
    steles: [{ x: 520, q: 'sabio' }],
    arenas: [
      { x: 1500, inner: true, waves: [[['pride', 1]], [['doubt', 1]], [['fear', 1]]], after: 'medo' },
    ],
  },
  {
    id: 'epilogue', num: '五', title: 'Epílogo', name: 'O Primeiro Passo',
    line: 'A montanha continua velada. Mas há um fio dourado atravessando a paisagem — e alguém disposto a segui-lo.',
    length: 2800, sky: ['#f7e7c4', '#f1d39c', '#e3b98a'], sun: { x: 0.5, y: 0.36, r: 96, warm: true, rise: true }, petals: 1.2, skyLanterns: 14, final: true,
    layers: [
      { img: 'epi-far', d: 0.06, bottom: 200, h: 330 },
      { fog: 'soft', d: 0.1, bottom: 170, h: 220, a: 0.75, speed: 5 },
      { img: 'epi-mid', d: 0.24, bottom: 80, h: 380 },
      { fog: 'dense', d: 0.32, bottom: 50, h: 220, a: 0.8, speed: 10 },
    ],
    props: [
      { img: 'sakura', x: 700, d: 1, bottom: 116, h: 340 },
      { img: 'sakura2', x: 1800, d: 1, bottom: 116, h: 300, flip: true },
    ],
    steles: [{ x: 1200, q: 'arvore' }, { x: 2200, q: 'ensinar' }],
    arenas: [],
  },
];
