// "A Jornada do Andarilho": o jogo que segue a fábula da página.
// Abre com uma cinemática, depois seis fases (Prelúdio → Epílogo) de caminhada por paisagens,
// combates curtos em arenas, pedras com provérbios e, no fim, a tela de encerramento.
import { loadArt } from './art.js';
import { STAGES, Q } from './stages.js';
import { createInput } from './input.js';
import { createHud } from './hud.js';
import { createEffects } from './effects.js';
import { createEnemies } from './enemies.js';
import { createPlayer, GROUND } from './player.js';
import { createScene } from './scene.js';
import { sfx } from '../sfx.js';
import { gust } from '../wind.js';

const VH = 720;
const INNER = {
  pride: 'Quem se curva ao vento não se parte. Deixe-o passar e golpeie quando ele cansar.',
  doubt: 'A dúvida ataca pelas costas — e às vezes só finge.',
  fear: 'O medo cresce quando recuamos. Avance.',
};
const CINE = [
  [0.6, 'Há uma montanha que ninguém vê inteira.'],
  [5.2, 'Seus picos dormem na névoa; seus vales guardam o que o mundo esqueceu.'],
  [10, 'Certa noite, um andarilho sonhou com uma névoa verde apagando as lanternas da terra.'],
  [15, 'Ao acordar, havia um fio dourado entre os seus dedos.'],
  [20, 'A Jornada do Andarilho<small>Cada passo é uma pincelada.</small>', true],
];
const CINE_END = 25;

let running = null;

export async function startGame({ onExit } = {}) {
  if (running) return;
  const root = document.getElementById('game');
  root.hidden = false;
  document.body.classList.add('game-on');
  const input = createInput(root);
  const hud = createHud(root, input);
  hud.loading(true);
  const art = await loadArt();
  hud.loading(false);

  const canvas = hud.canvas, ctx = canvas.getContext('2d');
  const fx = createEffects();
  const enemies = createEnemies(fx);
  const player = createPlayer(fx);
  const scene = createScene(ctx, art);

  let W = 0, H = 0, k = 1, VW = 1280, offY = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(1.5, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    k = Math.min(H / VH, W / 900);
    VW = W / k;
    offY = (H - VH * k) / 2;
  };
  resize();
  addEventListener('resize', resize);

  // ---------- estado ----------
  const G = {
    mode: 'cine', t: 0, cineT: 0, cineStep: 0, stageI: 0, stage: null,
    cam: -200, arena: null, arenaI: 0, waveI: 0, waveT: 0, slow: 1, slowT: 0,
    paused: false, busy: false, deadT: 0, hintTimer: 0, petalAcc: 0, metFull: false,
  };
  const world = {
    player, fx, enemies,
    get time() { return G.t; },
    minX: 0, maxX: 99999, arenaX: 0,
    slowmo(f, d) { G.slow = f; G.slowT = d; },
    hit: (rect, dmg, knock, heavy) => enemies.hit(rect, dmg, knock, heavy),
    threadBurst: (x, y) => enemies.burst(x, y, 480),
    lantern(x) {
      const l = scene.lanterns.find((l) => !l.lit && Math.abs(l.x - x) < 95);
      if (!l) return;
      l.lit = true;
      player.hp = Math.min(player.maxHp, player.hp + 1);
      fx.ring(l.x, GROUND - 70, 110, 'rgba(242,195,24,.9)', 6);
      sfx('lantern');
    },
  };

  function loadStage(i) {
    G.stageI = i;
    G.stage = STAGES[i];
    scene.set(G.stage);
    enemies.clear();
    fx.clear();
    G.stage.arenas.forEach((a) => { a.done = false; });
    G.arena = null;
    player.reset(160);
    player.control = true;
    G.cam = 0;
    root.classList.toggle('g-dark', !!G.stage.dark);
    hud.boss(null);
    hud.hint(null);
  }

  async function beginStage(i, withWipe = true) {
    G.busy = true;
    if (withWipe) await hud.wipe(true);
    loadStage(i);
    G.mode = 'play';
    if (withWipe) await hud.wipe(false);
    sfx('gong');
    G.busy = false;
    hud.card(G.stage).then(() => {
      const h = G.stage.hints?.[0];
      if (h) { hud.hint(h.text); G.hintTimer = 7; }
    });
  }

  // ---------- cinemática ----------
  function startCine() {
    loadStage(0);
    G.mode = 'cine';
    G.cineT = 0; G.cineStep = 0; G.cam = -260;
    player.control = false;
    player.x = -150; player.auto = 0;
    root.classList.add('cine');
    hud.bars(1);
    hud.skip(true);
  }
  function endCine() {
    if (G.mode !== 'cine') return;
    G.mode = 'intro';
    hud.cine(null);
    hud.skip(false);
    hud.bars(0);
    root.classList.remove('cine');
    player.auto = 0;
    beginStage(0, G.cineT < CINE_END - 1);
  }
  function stepCine(dt) {
    G.cineT += dt;
    const c = CINE[G.cineStep];
    if (c && G.cineT >= c[0]) { hud.cine(c[1], c[2]); G.cineStep++; if (c[2]) sfx('gong'); }
    // câmera desliza pela paisagem; o andarilho entra caminhando
    G.cam += dt * 34;
    if (G.cineT > 9 && player.x < G.cam + VW * 0.42) player.auto = 0.55; else player.auto = 0;
    if (G.cineT > 9 && player.x < G.cam - 100) player.x = G.cam - 100;
    if (G.cineT > CINE_END) endCine();
  }

  // ---------- arenas ----------
  function updateArena(dt) {
    const S = G.stage;
    if (!G.arena) {
      const a = S.arenas.find((a) => !a.done && player.x > a.x - VW * 0.12);
      if (a) {
        G.arena = a; G.waveI = 0; G.waveT = 0.7;
        world.arenaX = a.x;
        if (a.hint) { hud.hint(a.hint); G.hintTimer = 9; }
      }
      return;
    }
    const a = G.arena;
    if (G.waveT > 0) {
      G.waveT -= dt;
      if (G.waveT <= 0) spawnWave(a, a.waves[G.waveI]);
      return;
    }
    const b = enemies.boss();
    if (b) hud.boss(b.name, b.hp / b.maxHp);
    if (enemies.alive() === 0) {
      G.waveI++;
      if (G.waveI < a.waves.length) { G.waveT = 1; return; }
      a.done = true;
      G.arena = null;
      hud.boss(null);
      player.hp = Math.min(player.maxHp, player.hp + 2);
      if (a.after) { hud.proverb(...Q[a.after]); sfx('chime'); }
    }
  }
  function spawnWave(a, wave) {
    let side = 0;
    const left = G.cam + 70, right = G.cam + VW - 70;
    for (const [type, n] of wave) {
      for (let i = 0; i < n; i++) {
        if (type === 'boss') { enemies.spawn('boss', a.x + 230); hud.foe('O Esquecimento', 'Não era fogo nem água: era o esquecimento, faminto.'); continue; }
        if (a.inner) { enemies.spawn(type, Math.min(right, a.x + 300)); hud.foe(INNER_NAME[type], INNER[type]); sfx('gong'); continue; }
        const x = (side++ % 2 === 0 ? right : left) + (Math.random() - 0.5) * 60;
        enemies.spawn(type, x, { green: !!G.stage.blight });
      }
    }
  }
  const INNER_NAME = { pride: 'Orgulho', doubt: 'Dúvida', fear: 'Medo' };

  // ---------- morte e volta ----------
  async function respawn() {
    G.busy = true;
    await hud.wipe(true);
    enemies.clear();
    if (G.arena) { G.arena = null; }
    const back = G.stage.arenas.find((a) => !a.done && Math.abs(player.x - a.x) < VW);
    player.reset(back ? Math.max(100, back.x - VW * 0.5) : player.x);
    hud.boss(null);
    await hud.wipe(false);
    hud.proverb(...Q.cair);
    G.busy = false;
  }

  // ---------- fim ----------
  async function finish() {
    G.mode = 'end';
    player.control = false; player.auto = 0.45;
    hud.bars(1);
    root.classList.add('cine');
    hud.cine('Cada passo é uma pincelada.', false);
    sfx('gong');
    hud.hush();
    setTimeout(() => { hud.cine(null); hud.menu('end', true, Q.passo); }, 5200);
  }

  function exit() {
    cancelAnimationFrame(raf);
    running = null;
    input.destroy();
    removeEventListener('resize', resize);
    root.hidden = true;
    root.innerHTML = '';
    root.className = 'game';
    document.body.classList.remove('game-on');
    onExit?.();
  }
  hud.on('.g-pause-btn', () => togglePause());
  hud.on('.g-menu button', (act) => {
    if (act === 'resume') togglePause(false);
    if (act === 'exit') exit();
    if (act === 'again') { hud.menu('end', false); hud.bars(0); root.classList.remove('cine'); beginStage(0); }
  });
  hud.on('.g-skip', () => endCine());
  function togglePause(v = !G.paused) {
    if (G.mode === 'end') return;
    G.paused = v;
    hud.menu('pause', v);
    input.clear();
  }

  // ---------- laço ----------
  let last = performance.now(), raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    let dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (input.take('pause')) togglePause();
    if (G.mode === 'cine' && (input.take('confirm'))) endCine();
    if (G.paused) { input.endFrame(); return; }

    if (G.slowT > 0) { G.slowT -= dt; if (G.slowT <= 0) G.slow = 1; }
    if (fx.consumeStop(dt)) dt = 0;
    dt *= G.slow;
    G.t += dt;
    update(dt);
    render();
    input.endFrame();
  }

  function update(dt) {
    const S = G.stage;
    if (G.mode === 'cine') stepCine(dt);

    // limites e câmera
    if (G.arena && G.waveT <= 0.6) {
      const lock = Math.max(0, Math.min(S.length - VW, G.arena.x - VW / 2));
      G.cam += (lock - G.cam) * Math.min(1, dt * 4);
      world.minX = lock; world.maxX = lock + VW;
    } else if (G.mode !== 'cine') {
      const target = Math.max(0, Math.min(S.length - VW, player.x - VW * 0.42));
      G.cam += (target - G.cam) * Math.min(1, dt * 5);
      world.minX = G.mode === 'end' ? -9999 : 0; world.maxX = G.mode === 'end' ? 99999 : S.length;
    } else { world.minX = -9999; world.maxX = 99999; }

    if (G.mode === 'play' && !G.busy) {
      updateArena(dt);
      for (const s of scene.steles) {
        if (!s.read && Math.abs(player.x - s.x) < 90) { s.read = true; hud.proverb(...Q[s.q]); sfx('chime'); }
      }
      if (player.meter >= 1 && !G.metFull) { G.metFull = true; hud.hint('O Fio Dourado está pronto: L, C ou botão direito'); G.hintTimer = 6; }
      if (!G.arena && player.x > S.length - (S.final ? 260 : 120) && S.arenas.every((a) => a.done)) {
        if (S.final) finish();
        else beginStage(G.stageI + 1);
      }
      if (player.state === 'dead') { G.deadT += dt; if (G.deadT > 1.3) { G.deadT = 0; respawn(); } }
    }
    if (G.hintTimer > 0) { G.hintTimer -= dt; if (G.hintTimer <= 0) hud.hint(null); }

    player.update(dt, input, world);
    enemies.update(dt, world);
    scene.update(dt);
    const g = gust(G.t);
    fx.update(dt, G.t, 1 + g * 2);
    // pétalas do céu
    G.petalAcc += dt * (S.petals ?? 0) * 7;
    while (G.petalAcc > 1) { G.petalAcc--; fx.ambientPetal(G.cam + Math.random() * VW * 1.4, -30 - Math.random() * 40); }

    hud.setLife(Math.max(0, player.hp), player.maxHp);
    hud.setMeter(player.meter);
  }

  function render() {
    const S = G.stage;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = S.dark ? '#050403' : '#0c0a07';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const sh = fx.shake;
    const sx = (Math.random() - 0.5) * sh, sy = (Math.random() - 0.5) * sh;
    ctx.setTransform(k * dpr, 0, 0, k * dpr, sx * k * dpr, (offY + sy * k) * dpr);
    const cam = G.cam;
    // telas mais altas que 16:9: céu continua acima e chão abaixo da faixa de 720
    if (offY > 0) {
      const ex = offY / k + 20;
      ctx.fillStyle = S.sky[0]; ctx.fillRect(-20, -ex, VW + 40, ex + 2);
      ctx.fillStyle = S.dark ? '#040302' : '#2a241b'; ctx.fillRect(-20, VH - 2, VW + 40, ex + 2);
    }
    scene.drawBack(ctx, cam, G.t, VW);
    ctx.save();
    ctx.translate(-cam, 0);
    scene.drawWorld(ctx, cam, G.t, VW, fx);
    enemies.draw(ctx, G.t);
    player.draw(ctx, G.t);
    fx.draw(ctx, G.t);
    ctx.restore();
    scene.drawFront(ctx, cam, G.t, VW);
    if (scene.flash > 0) { ctx.fillStyle = `rgba(240, 255, 220, ${scene.flash * 0.28})`; ctx.fillRect(0, 0, VW, VH); }
    // vinheta
    const v = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.45, VW / 2, VH / 2, VW * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, S.dark ? 'rgba(0,0,0,.6)' : 'rgba(40,28,12,.35)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, VW, VH);
  }

  running = { exit };
  // gancho de teste: ?gdebug na URL expõe o estado para scripts
  if (location.search.includes('gdebug')) window.__mv = { G, player, enemies, scene, input, hud, beginStage, endCine };
  startCine();
  raf = requestAnimationFrame(frame);
}
