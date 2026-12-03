// Roteiro da Parte I: "O Fio Dourado" — do mosteiro nas nuvens ao bambuzal ao luar.
// Tempos em segundos. Cada plano (SHOTS) roda o motor do jogo numa fase; os cartões de
// abertura e de fim são HTML (Video.tsx). Total: 300 s (5 min).
import { VW, VH } from './sim.js';

// câmera que põe o ponto do mundo (px, py) no ponto da tela (sx, sy) com zoom z
export const focus = (px, py, z, sx = VW / 2, sy = 470) => ({
  x: px - sx, zoom: z, fx: px, fy: z > 1 ? Math.max(0, Math.min(VH, (z * py - sy) / (z - 1))) : 380,
});

export const FPS = 30;
export const TOTAL = 300;

export const OPEN = { from: 0, to: 11 };
export const END = { from: 288, to: 300 };

export const SHOTS = [
  // ---------------- Prelúdio: o mosteiro na aurora, a partida e a primeira luta ----------------
  {
    id: 'mosteiro', from: 11, to: 122, stage: 0, seed: 11, x: 300,
    npcs: { mestre: { x: 1120, face: -1, pose: 'master' } },
    setup(S) { S.player.ribbonA = 0; S.player.cinePose = 'meditate'; Object.assign(S.cam, { x: 700, zoom: 1.8, fx: 700 + VW * 0.8, fy: 210 }); },
    script(s) {
      s.cam(0.3, { x: 0, zoom: 1, fx: VW * 0.5, fy: 380 }, 10.5, 'inOut');
      s.say(2.2, 'Há uma montanha que ninguém vê inteira.', null, 3.8);
      s.say(6.8, 'Seus picos dormem na névoa; seus vales guardam o que o mundo esqueceu.', null, 4.8);
      s.cam(11, focus(330, 545, 1.55), 3.5);
      s.say(12.4, 'No alto dela, um mosteiro. E nele, um monge que ainda não sabia que ia partir.', null, 5.4);
      // o sino da aurora
      s.cam(18.2, focus(800, 470, 1.25, VW / 2, 430), 2.2);
      s.shake(19.4, 4); s.ring(19.4, 980, 430, 150, 'rgba(242,195,24,.75)', 5);
      s.shake(20.6, 3); s.ring(20.6, 980, 430, 190, 'rgba(242,195,24,.55)', 4);
      s.shake(21.8, 2); s.ring(21.8, 980, 430, 230, 'rgba(242,195,24,.4)', 3);
      s.say(19.6, 'O sino da aurora tocou três vezes. Cedo demais para o sino.', null, 4.4);
      s.npcWalk(22.6, 'mestre', 470, 75);
      s.cam(22.8, focus(600, 545, 1.25), 3.4);
      s.say(24.8, 'O mestre subia os degraus devagar, como quem carrega uma notícia pesada.', null, 4.8);
      s.npc(31.4, 'mestre', (m) => { m.face = -1; m.pose = 'masterTalk'; });
      s.say(31.8, 'A névoa verde desceu dos vales. Já apagou as lanternas de três aldeias.', 'Mestre', 5);
      s.say(37.4, 'O que ela toca esquece a própria luz: os nomes, as canções, o caminho de casa.', 'Mestre', 5.4);
      s.npc(43, 'mestre', (m) => { m.pose = 'master'; });
      s.pose(43.2, 'idle');
      s.cam(43.2, focus(385, 548, 1.7), 2.4);
      s.say(43.8, 'E o que eu posso fazer, mestre? Sou só um aprendiz.', 'Monge', 4);
      s.npc(48.4, 'mestre', (m) => { m.pose = 'masterTalk'; });
      s.say(48.6, 'Leve o cajado. E siga o fio dourado: ele lembra o caminho quando nós esquecemos.', 'Mestre', 5.6);
      s.npc(54.4, 'mestre', (m) => { m.pose = 'master'; });
      // o fio dourado aparece na cintura do monge
      s.ribbon(54.6, 1, 2.2);
      s.ring(54.6, 300, 580, 160, 'rgba(242,195,24,.9)', 6);
      s.ring(54.8, 300, 580, 90, 'rgba(255,243,176,.9)', 3);
      s.say(55.2, 'Um fio de luz enrolou-se na cintura do monge, morno como uma lembrança.', null, 4.6);
      s.face(60, 1);
      s.pose(60, 'salute');
      s.say(60.4, 'Então eu vou. E trago a luz de volta.', 'Monge', 3.4);
      // um kata curto antes de partir
      s.pose(64.2, null);
      s.cam(64.2, focus(400, 530, 1.25), 1.4);
      s.perform(64.6, 's3'); s.perform(65.22, 'k2'); s.perform(65.72, 's4');
      s.pose(66.7, 'plant');
      s.cam(66.8, { zoom: 1, fx: VW * 0.5, fy: 380, x: 0 }, 2.5);
      s.title(67.2, 'A Jornada do Monge', 'Cada passo é uma pincelada.', 5);
      s.npc(72.8, 'mestre', (m) => { m.pose = 'masterTalk'; });
      s.say(73, 'Vá. A montanha espera.', 'Mestre', 3);
      s.npc(76.2, 'mestre', (m) => { m.pose = 'master'; });
      // a partida: a câmera passa a seguir o monge
      s.pose(76.6, null);
      s.fn(76.6, (S) => { S.player.ribbonA = 1; S.player.cur.rot = 0; });
      s.follow(77);
      s.bars(77, 0);
      s.walk(77.2, 1700, 0.42);
      s.say(80, 'Desceu pelos degraus sem olhar para trás: olhar para trás deixaria a partida mais pesada.', null, 5.2);
      s.pose(88.6, 'look');
      s.proverb(88.8, 'lenha');
      s.pose(95.6, null);
      s.walk(95.8, 2000, 0.45);
      // os primeiros borrões de tinta viva
      s.fight(97.4, { x: 2050, waves: [[['wisp', 2]], [['wisp', 3]]], after: 'mestre', max: 17 });
      s.fn(118, (S) => { S.walkTo = { x: 2700, speed: 0.42 }; });
    },
  },

  // ---------------- Capítulo I: A Cascata ----------------
  {
    id: 'cascata', from: 122, to: 188, stage: 1, seed: 22, x: 70,
    setup(S) { Object.assign(S.cam, { x: 900, zoom: 1.5, fx: 900 + VW * 0.62, fy: 200 }); },
    script(s) {
      s.cam(0, { x: 0, zoom: 1, fx: VW * 0.5, fy: 380 }, 6.5, 'inOut');
      s.card(0.5);
      s.walk(1.6, 250, 0.45);
      s.say(7, 'Antes de haver caminho, havia a água.', null, 3.6);
      s.follow(7.4);
      s.bars(7.6, 0);
      s.walk(7.4, 700, 0.42);
      s.pose(11.4, 'look');
      s.proverb(11.6, 'agua');
      s.pose(20, null);
      s.walk(20.2, 1180, 0.42);
      // diante da queda d'água
      s.bars(23.4, 1);
      s.follow(23.6, false);
      s.pose(24.4, 'meditate');
      s.fn(23.6, (S) => S.tweenCam({ zoom: 1.12, fx: S.player.x, fy: 595 }, 3.2, 'inOut'));
      s.say(24.6, 'Ela caía da montanha sem pressa e sem medo.', null, 4);
      s.say(29.2, 'E o monge aprendeu com ela a primeira lição:', null, 3.4);
      s.say(33.2, 'o que desce com humildade chega a todos os lugares.', null, 4.4);
      s.shake(38, 4);
      s.pose(38, 'stance');
      s.fn(38.2, (S) => S.tweenCam({ zoom: 1.4, fx: S.player.x, fy: 565 }, 0.8, 'inOut'));
      s.say(38.4, 'A água parou de cantar. Alguém mais estava ouvindo.', null, 3.2);
      s.follow(41.8);
      s.bars(41.8, 0);
      s.fight(42, { x: 1500, waves: [[['wisp', 3]], [['wisp', 2], ['shade', 1]]], after: 'pedra', max: 18 });
      s.fn(51.6, (S) => { S.walkTo = { x: 2500, speed: 0.42 }; });
      s.say(57.6, 'Seguiu o rio montanha abaixo, até onde a luz do dia já não alcança.', null, 5.2);
    },
  },

  // ---------------- Capítulo II: O Bambuzal ao Luar ----------------
  {
    id: 'bambuzal', from: 188, to: 256, stage: 2, seed: 33, x: 70,
    setup(S) { Object.assign(S.cam, { x: 700, zoom: 1.6, fx: 700 + VW * 0.72, fy: 150 }); },
    script(s) {
      s.cam(0, { x: 0, zoom: 1, fx: VW * 0.5, fy: 380 }, 6.5, 'inOut');
      s.card(0.5);
      s.walk(1.6, 250, 0.4);
      s.say(7, 'Na floresta de bambu, o vento fala baixo.', null, 3.4);
      s.say(10.8, 'Quem escuta ouve passos que não são seus.', null, 3.6);
      s.follow(11);
      s.bars(11.4, 0);
      s.walk(11.2, 750, 0.42);
      s.pose(15.4, 'look');
      s.proverb(15.6, 'bambu');
      s.pose(21.6, null);
      s.walk(21.8, 1200, 0.45);
      // corvos de tinta
      s.fight(24, { x: 1350, waves: [[['crow', 2]]], after: 'curvar', max: 13 });
      s.fn(29.4, (S) => { S.walkTo = { x: 2060, speed: 0.45 }; });
      // a lua no lago
      s.bars(36.2, 1);
      s.follow(36.4, false);
      s.pose(37, 'meditate');
      s.fn(36.4, (S) => S.tweenCam({ zoom: 1.5, fx: S.cam.x + VW * 0.72, fy: 250 }, 3.2, 'inOut'));
      s.say(37.6, 'Na água parada do lago, a lua inteira cabia numa poça.', null, 4.2);
      s.fn(42, (S) => S.tweenCam({ x: S.player.x - 560, zoom: 1.25, fx: S.player.x, fy: 595 }, 3, 'inOut'));
      s.say(42.4, 'O monge respirou fundo. O bambuzal respirou junto.', null, 3.8);
      s.fn(46.8, (S) => S.tweenCam({ zoom: 1.2, fx: S.player.x, fy: 560 }, 1, 'inOut'));
      s.shake(46.8, 3);
      s.pose(47, 'stance');
      s.say(47.2, 'Asas na escuridão.', 'Monge', 2.2);
      s.pose(49.6, null);
      s.follow(49.6);
      s.bars(49.6, 0);
      s.fight(49.8, { x: 2700, waves: [[['crow', 2], ['wisp', 1]], [['shade', 1], ['crow', 1]]], after: 'lua', threadAt: 9.5, max: 12 });
      s.fn(62, (S) => { S.walkTo = { x: 3400, speed: 0.42 }; });
    },
  },

  // ---------------- O templo ao longe: gancho para a Parte II ----------------
  {
    id: 'templo', from: 256, to: 288, stage: 3, seed: 44, x: 70,
    setup(S) { Object.assign(S.cam, { x: 1200, zoom: 1.35, fx: 1200 + VW * 0.5, fy: 260 }); },
    script(s) {
      s.cam(0, { x: 260, zoom: 1, fx: 260 + VW * 0.5, fy: 380 }, 8, 'inOut');
      s.walk(0.5, 560, 0.4);
      s.say(1.4, 'Quando a aurora voltou, o monge ergueu os olhos.', null, 3.6);
      s.say(5.6, 'Entalhado no penhasco, um Buda de pedra sorria de olhos fechados.', null, 4.2);
      s.follow(8.6);
      s.bars(8.8, 0);
      s.walk(9, 960, 0.38);
      s.say(10.2, 'Dizem que ele não guarda o templo. Só espera quem chega cansado.', null, 4.4);
      s.pose(14.8, 'bow');
      s.pose(17, 'look');
      // a câmera deixa o monge e sobe o caminho até o templo
      s.bars(17.2, 1);
      s.follow(17.4, false);
      s.cam(17.4, { x: 4700, zoom: 1, fx: 4700 + VW * 0.5, fy: 380 }, 6.5, 'inOut');
      s.say(18, 'Além dele, no alto do penhasco, o Templo das Mil Lanternas esperava.', null, 4.4);
      s.say(22.8, 'Mas algumas lanternas… já estavam apagadas.', null, 3.8);
      s.title(26.6, 'Fim da Parte I', 'O fio dourado continua.', 3.8);
    },
  },
];

export const PART = {
  OPEN, END, SHOTS,
  open: { eyebrow: 'Parte I', sub: 'O Fio Dourado', line: 'Uma fábula pintada em tinta e névoa' },
  end: { title: 'Parte II', sub: 'O Templo das Mil Lanternas' },
};
