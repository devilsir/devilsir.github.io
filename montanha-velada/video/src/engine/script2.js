// Roteiro da Parte II: "O Templo das Mil Lanternas" — o templo, o mar de nuvens e a Névoa
// Verde, até O Esquecimento. Mesmo formato da Parte I (script.js). Total: 300 s.
import { VW } from './sim.js';
import { focus } from './script.js';

const OPEN = { from: 0, to: 11 };
const END = { from: 288, to: 300 };

// acende a lanterna em x: para um passo antes, vira para ela e dá uma estocada
const light = (s, t, x, dur = 1.6) => {
  s.walk(t, x - 85, 0.4);
  s.face(t + dur, 1);
  s.perform(t + dur + 0.1, 's1');
};

const SHOTS = [
  // ---------------- Capítulo III: O Templo das Mil Lanternas ----------------
  {
    id: 'p2-templo', from: 11, to: 106, stage: 3, seed: 51, x: 70,
    npcs: { anciao: { x: 2010, face: -1, pose: 'master', ink: '#3a2a1c' } },
    setup(S) { Object.assign(S.cam, { x: 1200, zoom: 1.35, fx: 1200 + VW * 0.5, fy: 260 }); },
    script(s) {
      s.cam(0, { x: 0, zoom: 1, fx: VW * 0.5, fy: 380 }, 6.5, 'inOut');
      s.card(0.5);
      s.walk(1.6, 250, 0.42);
      s.say(7, 'Subiu os degraus de pedra até o templo que nunca dormia.', null, 4);
      s.follow(11.2);
      s.bars(11.4, 0);
      s.walk(11.2, 560, 0.42);
      s.pose(13.6, 'look');
      s.say(13.8, 'Mas a primeira lanterna do caminho estava fria.', null, 3.6);
      s.pose(17.4, null);
      light(s, 17.4, 700);
      s.say(20, 'Bastou um toque do cajado — e a chama lembrou como queimar.', null, 4.4);
      s.walk(24.6, 1150, 0.42);
      s.pose(28.2, 'bow');
      s.say(28.4, 'Passou outra vez diante do Buda de pedra, e se curvou como todo viajante.', null, 4.6);
      s.pose(31.4, null);
      s.walk(31.6, 1790, 0.42);
      // o monge mais velho, junto ao portal
      s.bars(35.6, 1);
      s.follow(35.8, false);
      s.cam(35.8, focus(1900, 548, 1.45), 2.4);
      s.npc(36.4, 'anciao', (m) => { m.pose = 'masterTalk'; });
      s.say(36.6, 'Faz três noites que as lanternas do vale se apagam. Esta noite, começaram as nossas.', 'Ancião', 5.6);
      s.say(42.8, 'O mestre me mandou seguir o fio dourado.', 'Monge', 3.4);
      s.ring(43, 1790, 545, 120, 'rgba(242,195,24,.85)', 5);
      s.say(46.8, 'O fio é feito da mesma luz destas chamas. Quem o carrega, carrega também o peso de lembrar.', 'Ancião', 6.2);
      s.say(53.6, 'Desça até a Névoa Verde. E cuidado com os guardas: o esquecimento já chegou até eles.', 'Ancião', 5.6);
      s.npc(59.4, 'anciao', (m) => { m.pose = 'master'; });
      s.follow(59.6);
      s.bars(59.6, 0);
      // um guarda de lança e escudo, já tomado pela névoa
      s.fight(60, { x: 2250, waves: [[['lancer', 1]]], after: 'vela', max: 14 });
      s.walk(67, 3100, 0.45);
      s.fight(72.5, { x: 3250, waves: [[['shade', 2]], [['lancer', 1], ['wisp', 2]]], after: 'conhecer', max: 16 });
      light(s, 84.5, 4150, 7.4);
      s.bars(93.4, 1);
      s.pose(93.8, 'meditate');
      s.say(93.8, 'Uma a uma, as lanternas do templo voltaram a acender.', null, 4);
      s.follow(95.6, false);
      s.fn(95.8, (S) => S.tweenCam({ x: 4300, zoom: 1, fx: 4300 + VW * 0.5, fy: 380 }, 6, 'inOut'));
      s.say(98.2, 'Do alto do penhasco, ele viu o caminho seguir: uma ponte de corda sobre um mar de nuvens.', null, 5.8);
    },
  },

  // ---------------- Capítulo IV: O Mar de Nuvens ----------------
  {
    id: 'p2-nuvens', from: 106, to: 178, stage: 4, seed: 62, x: 70,
    setup(S) { Object.assign(S.cam, { x: 0, zoom: 1.7, fx: VW * 0.22, fy: 360 }); },
    script(s) {
      s.cam(0, { x: 0, zoom: 1, fx: VW * 0.5, fy: 380 }, 7, 'inOut');
      s.card(0.5);
      s.walk(1.6, 250, 0.4);
      s.say(7.4, 'Acima das nuvens, uma ponte de corda ligava os picos.', null, 4);
      s.say(11.6, 'Lá embaixo, só o mar branco e o sol se pondo.', null, 3.6);
      s.follow(11.8);
      s.bars(12, 0);
      s.walk(12, 1250, 0.45);
      s.fight(19.5, { x: 1400, waves: [[['lancer', 1], ['crow', 1]]], after: 'nuvem', max: 14 });
      s.walk(34, 2150, 0.45);
      // a vista: garças cruzando o sol
      s.bars(38.6, 1);
      s.pose(39, 'look');
      s.fn(39, (S) => { S.scene.flyby(8); S.follow = false; S.tweenCam({ zoom: 1.15, fx: S.cam.x + VW * 0.5, fy: 300 }, 1.5, 'inOut'); });
      s.say(39.4, 'Acima das nuvens, até o vento andava devagar.', null, 3.8);
      s.say(43.6, 'Um bando de garças cruzou o sol — e por um instante a ponte parou de balançar.', null, 5);
      s.pose(49, null);
      s.follow(49);
      s.bars(49, 0);
      s.walk(49.2, 2950, 0.45);
      s.fight(53, { x: 3100, waves: [[['wisp', 3]], [['crow', 2], ['shade', 1]]], after: 'caminho', max: 11 });
      s.walk(63, 3800, 0.42);
      s.say(64, 'Do outro lado da ponte, o céu começava a ficar verde.', null, 4.4);
    },
  },

  // ---------------- Capítulo V: A Névoa Verde ----------------
  {
    id: 'p2-nevoa', from: 178, to: 288, stage: 5, seed: 73, x: 70,
    setup(S) { Object.assign(S.cam, { x: 600, zoom: 1.4, fx: 600 + VW * 0.5, fy: 330 }); },
    script(s) {
      s.cam(0, { x: 0, zoom: 1, fx: VW * 0.5, fy: 380 }, 6.5, 'inOut');
      s.card(0.5);
      s.walk(1.6, 250, 0.4);
      s.say(7, 'Não era fogo nem água. Era o esquecimento, faminto.', null, 3.8);
      s.say(11.2, 'As janelas da cidade se apagavam uma a uma, como olhos que se fecham.', null, 4.6);
      s.follow(11.4);
      s.bars(11.6, 0);
      s.walk(11.4, 520, 0.4);
      s.pose(15, 'look');
      s.proverb(15.2, 'caminho');
      s.pose(22.4, null);
      s.walk(22.6, 1200, 0.45);
      s.fight(26, { x: 1300, waves: [[['crawler', 1], ['wisp', 2]], [['crow', 2]]], max: 15 });
      s.walk(37, 2300, 0.45);
      s.say(38.4, 'Quanto mais descia, menos se lembrava do próprio nome.', null, 4);
      s.fight(44.5, { x: 2400, waves: [[['crawler', 2]], [['shade', 1], ['lancer', 1]]], after: 'curvar', max: 10.5 });
      s.walk(59.5, 3480, 0.48);
      s.say(60.6, 'Mas o fio dourado continuava morno na cintura. Lembrava por ele.', null, 4.8);
      // O Esquecimento
      const B = 68;
      s.fight(B, { x: 3700, waves: [[['boss', 1]]], after: 'forte', finishAt: 26, max: 40 });
      s.bars(B + 0.2, 1);
      s.pose(B + 0.2, 'brace');
      s.fn(B + 0.6, (S) => { const b = S.enemies.boss(); if (b) b.hold = true; });
      s.fn(B + 0.6, (S) => S.tweenCam({ zoom: 1.45, fx: 3930, fy: 420 }, 1.4, 'inOut'));
      s.foe(B + 2.2, 'O Esquecimento', 'Não era fogo nem água: era o esquecimento, faminto.', 3.6);
      s.shake(B + 2.2, 8);
      s.fn(B + 5.4, (S) => S.tweenCam({ zoom: 1.6, fx: S.player.x, fy: 565 }, 0.8, 'inOut'));
      s.pose(B + 5.4, 'stance');
      s.say(B + 5.6, 'Então é você que apaga as lanternas.', 'Monge', 2.4);
      s.fn(B + 8.4, (S) => { const b = S.enemies.boss(); if (b) b.hold = false; });
      s.pose(B + 8.4, null);
      s.fn(B + 8.4, (S) => S.tweenCam({ zoom: 1, fx: S.cam.x + VW / 2, fy: 380 }, 0.7, 'inOut'));
      s.bars(B + 8.4, 0);
      // depois da luta
      s.bars(87, 1);
      s.pose(87.4, 'meditate');
      s.follow(87.2, false);
      s.fn(87.4, (S) => S.tweenCam({ x: S.player.x - 560, zoom: 1.3, fx: S.player.x, fy: 595 }, 3.5, 'inOut'));
      s.say(87.6, 'O Esquecimento se desfez em tinta e pétalas.', null, 3.6);
      s.say(91.6, 'Por um instante a névoa recuou — e o vale lembrou que tinha cor.', null, 4.2);
      s.say(96.2, 'Siga o fio dourado: ele lembra o caminho quando nós esquecemos.', 'A voz do mestre', 4.6);
      s.say(101.2, 'Mas a névoa não morre. Ela só espera.', null, 3.2);
      s.title(104.4, 'Fim da Parte II', 'O caminho ainda sobe.', 3.4);
    },
  },
];

export const PART = {
  OPEN, END, SHOTS,
  open: { eyebrow: 'Parte II', sub: 'O Templo das Mil Lanternas', line: 'Uma fábula pintada em tinta e névoa' },
  end: { title: 'Parte III', sub: 'Os Degraus do Céu' },
};
