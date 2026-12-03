// Roteiros das cinemáticas (veja js/game/cinema.js para o que cada c.* faz).
// Cada um recebe (c, ctx) com ctx = { stage, player, scene, enemies, fx, cam, VW, arena }.
// Regra: tudo que muda o mundo é atribuído direto (não só animado), para que "Pular"
// deixe o mesmo estado final que assistir até o fim.

export const CINES = {
  // ---------- abertura: o mosteiro na aurora ----------
  async opening(c, { player, scene, fx, VW }) {
    const M = scene.npc({ x: 1120, face: -1, pose: 'master' });
    player.x = 300; player.face = 1; player.ribbonA = 0;
    c.pose('meditate');
    c.bars(1);
    // começa no céu, perto do sol, e desce como uma grua até o mosteiro
    c.cam({ x: 700, zoom: 1.8, fx: 700 + VW * 0.8, fy: 210 }, 0);
    const crane = c.cam({ x: 0, zoom: 1, fx: VW * 0.5, fy: 380 }, 10, 'inOut');
    await c.wait(1.4);
    await c.say('Há uma montanha que ninguém vê inteira.');
    await c.say('Seus picos dormem na névoa; seus vales guardam o que o mundo esqueceu.');
    await crane;
    c.cam({ zoom: 1.6, fx: 300, fy: 520 }, 3.5);
    await c.say('No alto dela, um mosteiro. E nele, um monge que ainda não sabia que ia partir.');
    // o sino da aurora
    c.sfx('bell'); c.shake(3);
    await c.wait(1.2);
    c.cam({ zoom: 1.3, fx: 520, fy: 500 }, 3.2);
    await c.npcWalk(M, 470, 75);
    M.face = -1; M.pose = 'masterTalk';
    await c.say('A névoa verde desceu dos vales. Já apagou as lanternas de três aldeias.', 'Mestre');
    await c.say('O que ela toca esquece a própria luz.', 'Mestre');
    c.cam({ zoom: 1.75, fx: 330, fy: 520 }, 2.5);
    await c.say('Leve o cajado. E siga o fio dourado: ele lembra o caminho quando nós esquecemos.', 'Mestre');
    M.pose = 'master';
    // o fio dourado aparece na cintura do monge
    c.sfx('thread');
    if (!c.skipping) c.ribbon(1, 2.2);
    else player.ribbonA = 1;
    if (!c.skipping) { fx.ring(player.x, player.y - 20, 160, 'rgba(242,195,24,.9)', 6); fx.ring(player.x, player.y - 20, 90, 'rgba(255,243,176,.9)', 3); }
    await c.wait(2);
    c.pose('idle');
    await c.wait(1.1);
    player.face = 1;
    c.pose('salute');
    await c.wait(1.2);
    c.pose(null);
    c.cam({ zoom: 1.25, fx: 380, fy: 470 }, 1.4);
    // um kata curto antes de partir
    c.perform('s3'); await c.wait(0.62);
    c.perform('k2'); await c.wait(0.5);
    c.perform('s4'); await c.wait(0.9);
    c.pose('plant');
    c.cam({ zoom: 1, fx: VW * 0.5, fy: 380, x: 0 }, 2.5);
    c.title('A Jornada do Monge', 'Cada passo é uma pincelada.');
    c.sfx('gong');
    await c.wait(4.2);
    c.title(null);
    await c.wait(0.8);
    M.pose = 'masterTalk';
    await c.say('Vá. A montanha espera.', 'Mestre');
    M.pose = 'master';
    c.pose(null);
    player.ribbonA = 1;
    player.cur.rot = 0;
  },

  // ---------- entrada genérica de cada fase ----------
  async intro(c, { stage, player, VW, cam }) {
    const I = stage.introCam ?? {};
    player.x = 70; player.face = 1;
    c.pose(null);
    c.bars(1);
    const x0 = I.x ?? 0;
    c.cam({ x: x0, zoom: I.zoom ?? 1.45, fx: x0 + VW * (I.fxk ?? 0.6), fy: I.fy ?? 240 }, 0);
    const move = c.cam({ x: 0, zoom: 1, fx: VW * 0.5, fy: 380 }, I.dur ?? 6, 'inOut');
    c.card(stage);
    await c.wait(1.6);
    await c.walk(250, 0.45);
    for (const [line, who] of stage.introLines ?? []) await c.say(line, who);
    await move;
    cam.zoom = 1;
  },

  // ---------- vista: o Buda de pedra (templo) ----------
  async buddha(c, { player, stage, VW }) {
    const p = stage.props.find((q) => q.id === 'buddha');
    c.bars(1);
    c.pose('look');
    const camX = Math.max(0, (p.x - VW * 0.5) / p.d);
    await c.cam({ x: camX, zoom: 1.15, fx: camX + VW * 0.5, fy: 330 }, 3.4);
    await c.say('Entalhado no penhasco, um Buda de pedra sorria de olhos fechados.');
    await c.say('Dizem que ele não guarda o templo. Só espera quem chega cansado.');
    c.pose('bow');
    await c.wait(1.4);
    c.pose(null);
    await c.home(1.8);
  },

  // ---------- vista: a lua no lago (bambuzal) ----------
  async moon(c, { player, VW, cam }) {
    c.bars(1);
    await c.walk(player.x + 90, 0.35);
    c.pose('meditate');
    await c.cam({ zoom: 1.5, fx: cam.x + VW * 0.72, fy: 250 }, 3.2);
    await c.say('Na água parada do lago, a lua inteira cabia numa poça.');
    await c.say('O monge respirou fundo. O bambuzal respirou junto.');
    c.sfx('caw');
    await c.wait(0.4);
    c.cam({ zoom: 1.2, fx: player.x, fy: 480 }, 1);
    c.pose('stance');
    await c.say('Asas na escuridão.', 'Monge', 2.2);
    c.pose(null);
    await c.home(0.9);
  },

  // ---------- vista: garças sobre o mar de nuvens ----------
  async cranes(c, { player, scene, VW, cam }) {
    c.bars(1);
    c.pose('look');
    await c.cam({ zoom: 1.15, fx: cam.x + VW * 0.5, fy: 300 }, 1.5);
    if (!c.skipping) scene.flyby(8);
    await c.say('Acima das nuvens, até o vento andava devagar.');
    await c.say('Um bando de garças cruzou o sol — e por um instante a ponte pareceu não balançar.');
    c.pose(null);
    await c.home(1.2);
  },

  // ---------- chefe: O Esquecimento ----------
  async boss(c, { enemies, player, VW, cam }) {
    const b = enemies.boss();
    if (b) b.hold = true;
    c.bars(1);
    c.pose('brace');
    if (b) await c.cam({ zoom: 1.45, fx: b.x, fy: 420 }, 1.4);
    c.foe('O Esquecimento', 'Não era fogo nem água: era o esquecimento, faminto.');
    c.shake(8);
    await c.wait(2.2);
    c.cam({ zoom: 1.6, fx: player.x, fy: 500 }, 0.8);
    c.pose('stance');
    await c.say('Então é você que apaga as lanternas.', 'Monge', 2.4);
    if (b) b.hold = false;
    c.pose(null);
    await c.cam({ zoom: 1, fx: cam.x + VW / 2, fy: 380 }, 0.7);
  },

  // ---------- chefe: O Guardião do Portão ----------
  async guardian(c, { enemies, player, fx, VW, cam }) {
    const g = enemies.boss();
    if (g) g.hold = true;
    c.bars(1);
    c.pose('stance');
    if (g) await c.cam({ zoom: 1.4, fx: g.x, fy: 380 }, 1.3);
    c.sfx('smash'); c.shake(12);
    if (g && !c.skipping) { fx.ring(g.x, 600, 260, 'rgba(16,13,10,.85)', 14); fx.dust(g.x, 600, 16); }
    c.foe('O Guardião do Portão', 'Ninguém passa pelo Portão do Céu carregando o que trouxe.');
    await c.wait(2.4);
    c.cam({ zoom: 1.5, fx: player.x, fy: 500 }, 0.8);
    await c.say('Não vim carregar nada. Vim atravessar.', 'Monge', 2.6);
    if (g) g.hold = false;
    c.pose(null);
    await c.cam({ zoom: 1, fx: cam.x + VW / 2, fy: 380 }, 0.7);
  },

  // ---------- a árvore nua: as sombras saem do monge ----------
  async inner(c, { player, arena, fx }) {
    c.bars(1);
    await c.walk(arena.x - 140, 0.38);
    c.pose('meditate');
    await c.cam({ zoom: 1.45, fx: player.x + 60, fy: 470 }, 2.4);
    await c.say('Sob a árvore sem folhas, o monge sentou-se para deixar para trás o que não podia carregar.');
    await c.say('Mas o que se deixa para trás nem sempre aceita ficar.');
    c.sfx('roar'); c.shake(6);
    if (!c.skipping) { fx.ring(player.x, player.y - 30, 200, 'rgba(10,8,6,.9)', 12); fx.splat(player.x, player.y - 40, 20, '#0a0806', 1); }
    await c.wait(0.8);
    c.pose('stance');
    await c.wait(0.6);
    c.pose(null);
    await c.home(0.8);
  },

  // ---------- final: o topo ao nascer do sol ----------
  async ending(c, { player, scene, stage, VW, cam }) {
    c.bars(1);
    c.pose(null);
    await c.walk(stage.length - 420, 0.4);
    c.pose('meditate');
    c.cam({ zoom: 1.35, fx: player.x, fy: 470 }, 4);
    const sun = stage.sun;
    const y0 = sun.y;
    c.tween((k) => { sun.y = y0 - 0.14 * k; sun.r = 96 + 30 * k; }, 12, 'out');
    await c.say('No topo, não havia nada além do céu.');
    await c.say('A montanha continuava velada. Mas agora ele sabia: ela nunca esteve escondida.');
    const M = scene.npc({ x: player.x + 260, face: -1, pose: 'master', alpha: 0 });
    c.tween((k) => { M.alpha = k; }, 1.5);
    await c.wait(1.2);
    M.pose = 'masterTalk';
    await c.say('Você demorou.', 'Mestre');
    c.pose('idle');
    await c.wait(0.8);
    c.pose('salute');
    await c.say('Cada passo era uma pincelada, mestre.', 'Monge');
    M.pose = 'master';
    c.cam({ zoom: 1, x: Math.max(0, stage.length - VW), fx: stage.length - VW / 2, fy: 360 }, 4);
    c.title('Fim', 'Cada passo é uma pincelada.');
    c.sfx('gong');
    await c.wait(5);
    c.title(null);
  },
};
