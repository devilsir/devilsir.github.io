// Roteiro da Parte III: "Os Degraus do Céu" — a neve e O Guardião do Portão, a árvore nua
// (Orgulho, Dúvida e Medo) e o epílogo no topo, com o reencontro com o mestre. Total: 300 s.
import { VW } from './sim.js';
import { focus } from './script.js';

const OPEN = { from: 0, to: 11 };
const END = { from: 288, to: 300 };

const SHOTS = [
  // ---------------- Capítulo VI: Os Degraus do Céu ----------------
  {
    id: 'p3-degraus', from: 11, to: 118, stage: 6, seed: 81, x: 70,
    setup(S) { Object.assign(S.cam, { x: 1500, zoom: 1.4, fx: 1500 + VW * 0.5, fy: 220 }); },
    script(s) {
      s.cam(0, { x: 0, zoom: 1, fx: VW * 0.5, fy: 380 }, 7, 'inOut');
      s.card(0.5);
      s.walk(1.6, 250, 0.4);
      s.say(7.4, 'Depois da névoa, a neve.', null, 3);
      s.say(10.8, 'Mil degraus de pedra subiam até um portão que ninguém lembrava de ter construído.', null, 5.2);
      s.follow(12);
      s.bars(12.2, 0);
      s.walk(12, 910, 0.42);
      s.pose(18, 'look');
      s.proverb(18.2, 'topo');
      s.pose(24.6, null);
      s.walk(24.8, 1250, 0.45);
      s.fight(27, { x: 1350, waves: [[['lancer', 1], ['wisp', 2]]], after: 'pedra', max: 12 });
      s.walk(39, 2650, 0.45);
      s.say(40.4, 'O frio cortava como lâmina. O fio dourado era o único calor que restava.', null, 4.8);
      s.fight(49, { x: 2800, waves: [[['crow', 3]], [['shade', 1], ['lancer', 1]]], after: 'ousar', max: 17, waveMax: 9 });
      s.walk(66, 4250, 0.48);
      s.say(68, 'No alto, o último portão. E diante dele, alguém que não era feito de neve.', null, 5);
      // O Guardião do Portão
      const G = 77;
      s.fight(G, { x: 4450, waves: [[['guardian', 1]]], after: 'semLutar', finishAt: 22, max: 40 });
      s.bars(G + 0.2, 1);
      s.pose(G + 0.2, 'stance');
      s.fn(G + 0.6, (S) => { const g = S.enemies.boss(); if (g) g.hold = true; });
      s.fn(G + 0.6, (S) => S.tweenCam({ zoom: 1.4, fx: 4710, fy: 380 }, 1.3, 'inOut'));
      s.fn(G + 1.9, (S) => { S.fx.addShake(12); S.fx.ring(4710, 600, 260, 'rgba(16,13,10,.85)', 14); S.fx.dust(4710, 600, 16); });
      s.foe(G + 1.9, 'O Guardião do Portão', 'Ninguém passa pelo Portão do Céu carregando o que trouxe.', 4);
      s.fn(G + 4.8, (S) => S.tweenCam({ zoom: 1.5, fx: S.player.x, fy: 565 }, 0.8, 'inOut'));
      s.say(G + 5, 'Não vim carregar nada. Vim atravessar.', 'Monge', 2.6);
      s.fn(G + 7.8, (S) => { const g = S.enemies.boss(); if (g) g.hold = false; });
      s.pose(G + 7.8, null);
      s.fn(G + 7.8, (S) => S.tweenCam({ zoom: 1, fx: S.cam.x + VW / 2, fy: 380 }, 0.7, 'inOut'));
      s.bars(G + 7.8, 0);
      // depois do portão
      s.pose(92, 'bow');
      s.say(92.4, 'O guardião não caiu: curvou-se, e se desfez como neve ao sol.', null, 4.4);
      s.pose(97.6, null);
      s.walk(97.8, 4800, 0.4);
      s.bars(105.4, 1);
      s.say(105.8, 'Do outro lado do portão, o vento parou.', null, 3.4);
      s.say(109.6, 'Só havia uma árvore sem folhas, esperando.', null, 3.8);
    },
  },

  // ---------------- Capítulo VII: A Árvore Nua ----------------
  {
    id: 'p3-arvore', from: 118, to: 198, stage: 7, seed: 92, x: 70,
    setup(S) { Object.assign(S.cam, { x: 0, zoom: 1.45, fx: VW * 0.6, fy: 240 }); },
    script(s) {
      s.cam(0, { x: 0, zoom: 1, fx: VW * 0.5, fy: 380 }, 6, 'inOut');
      s.card(0.5);
      s.walk(1.6, 250, 0.4);
      s.say(7, 'O caminho terminava numa colina nua.', null, 3.2);
      s.follow(7.4);
      s.bars(7.6, 0);
      s.walk(7.4, 440, 0.42);
      s.pose(10.6, 'look');
      s.proverb(10.8, 'sabio');
      s.pose(18.6, null);
      s.walk(18.8, 1360, 0.42);
      // as sombras saem do monge
      s.bars(26, 1);
      s.follow(26.2, false);
      s.pose(26.4, 'meditate');
      s.cam(26.2, focus(1430, 548, 1.45), 2.4);
      s.say(26.8, 'Sob a árvore sem folhas, o monge sentou-se para deixar para trás o que não podia carregar.', null, 5.4);
      s.say(32.8, 'Mas o que se deixa para trás nem sempre aceita ficar.', null, 3.8);
      s.fn(37, (S) => { S.fx.addShake(6); S.fx.ring(S.player.x, S.player.y - 30, 200, 'rgba(10,8,6,.9)', 12); S.fx.splat(S.player.x, S.player.y - 40, 20, '#0a0806', 1); });
      s.pose(37.8, 'stance');
      s.pose(38.4, null);
      s.cam(38.4, { x: 860, zoom: 1, fx: 1500, fy: 380 }, 0.9);
      s.follow(39.4);
      s.bars(38.4, 0);
      s.fight(38.6, { x: 1500, inner: true, waves: [[['pride', 1]], [['doubt', 1]], [['fear', 1]]], after: 'medo', waveMax: 9, max: 40 });
      // o fardo: de volta para debaixo da árvore
      s.walk(53, 1420, 0.38);
      s.bars(57, 1);
      s.follow(57.2, false);
      s.face(57.2, 1);
      s.pose(57.4, 'meditate');
      s.cam(57.2, focus(1480, 548, 1.4), 3);
      s.say(57.8, 'Um fardo não fica mais leve quando o ignoramos.', null, 3.6);
      s.say(61.8, 'Fica mais leve quando sabemos por que o carregamos.', null, 4);
      s.say(66.4, 'O Orgulho, a Dúvida e o Medo não sumiram. Só ficaram mais leves.', null, 4.4);
      s.say(71.4, 'E o monge, enfim, também.', null, 3.4);
    },
  },

  // ---------------- Epílogo: O Primeiro Passo ----------------
  {
    id: 'p3-epilogo', from: 198, to: 288, stage: 8, seed: 103, x: 70,
    npcs: { mestre: { x: 2740, face: -1, pose: 'master', alpha: 0 } },
    setup(S) { Object.assign(S.cam, { x: 0, zoom: 1.45, fx: VW * 0.6, fy: 240 }); },
    script(s) {
      s.cam(0, { x: 0, zoom: 1, fx: VW * 0.5, fy: 380 }, 6, 'inOut');
      s.card(0.5);
      s.walk(1.6, 250, 0.4);
      s.say(7, 'Quando abriu os olhos, já não havia degraus.', null, 3.4);
      s.say(10.8, 'Só o topo, o céu e a manhã chegando.', null, 3.4);
      s.follow(11);
      s.bars(11.2, 0);
      s.walk(11, 1110, 0.42);
      s.pose(17.6, 'look');
      s.proverb(17.8, 'arvore');
      s.pose(26.4, null);
      s.walk(26.6, 2110, 0.42);
      s.pose(33.6, 'look');
      s.proverb(33.8, 'ensinar');
      s.pose(40.6, null);
      s.walk(40.8, 2480, 0.4);
      // o topo ao nascer do sol
      const E = 44.4;
      s.bars(E, 1);
      s.follow(E, false);
      s.pose(E + 0.4, 'meditate');
      s.fn(E, (S) => S.tweenCam(focus(S.player.x + 120, 540, 1.3), 4, 'inOut'));
      s.fn(E, (S) => { const sun = S.stage.sun, y0 = sun.y; S.tween((k) => { sun.y = y0 - 0.14 * k; sun.r = 96 + 30 * k; }, 14, 'out'); });
      s.say(E + 0.8, 'No topo, não havia nada além do céu.', null, 3.6);
      s.say(E + 4.8, 'A montanha continuava velada. Mas agora ele sabia: ela nunca esteve escondida.', null, 5);
      s.fn(E + 10, (S) => { const m = S.npcs.mestre; S.tween((k) => { m.alpha = k; }, 1.6, 'inOut'); });
      s.npc(E + 11.4, 'mestre', (m) => { m.pose = 'masterTalk'; });
      s.say(E + 11.6, 'Você demorou.', 'Mestre', 2.6);
      s.pose(E + 14.4, 'idle');
      s.face(E + 14.4, 1);
      s.pose(E + 15.2, 'salute');
      s.say(E + 15, 'Cada passo era uma pincelada, mestre.', 'Monge', 3.4);
      s.say(E + 19, 'A névoa ainda espera nos vales.', 'Mestre', 3.2);
      s.say(E + 22.6, 'Então eu desço de novo. Agora conheço o caminho.', 'Monge', 3.6);
      s.say(E + 26.6, 'Não. Agora o caminho conhece você.', 'Mestre', 3.4);
      s.npc(E + 30.2, 'mestre', (m) => { m.pose = 'master'; });
      s.cam(E + 30.4, { x: 2900 - VW, zoom: 1, fx: 2900 - VW / 2, fy: 360 }, 4.5);
      s.title(E + 31, 'Fim', 'Cada passo é uma pincelada.', 6);
      s.say(E + 38.2, 'A montanha continua velada. Mas há um fio dourado atravessando a paisagem — e alguém disposto a segui-lo.', null, 6.2);
    },
  },
];

export const PART = {
  OPEN, END, SHOTS,
  open: { eyebrow: 'Parte III', sub: 'Os Degraus do Céu', line: 'Uma fábula pintada em tinta e névoa' },
  end: { eyebrow: 'Fim da jornada', title: 'A Montanha Velada', sub: 'Obrigado por seguir o fio dourado.' },
};
