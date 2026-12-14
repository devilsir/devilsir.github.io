// "A Jornada do Monge": o jogo que segue a fábula da página.
// Abre com a cinemática do mosteiro na aurora; depois nove fases (Prelúdio → Epílogo) de
// caminhada por paisagens, cada uma com sua cinemática de entrada, vistas no meio do caminho,
// combates em arenas (com cinemática dos chefes), pedras com provérbios e o final no topo.
import { loadArt } from './art.js?v=20261214-mobile';
import { STAGES, Q } from './stages.js';
import { createInput } from './input.js';
import { createHud } from './hud.js';
import { createEffects } from './effects.js';
import { createEnemies } from './enemies.js';
import { createPlayer, GROUND } from './player.js';
import { createScene } from './scene.js';
import { createCinema } from './cinema.js';
import { CINES } from './cines.js';
import { sfx } from '../sfx.js';
import { gust } from '../wind.js';

const VH = 720;
const INNER = {
  pride: 'Quem se curva ao vento não se parte. Deixe-o passar e golpeie quando ele cansar.',
  doubt: 'A dúvida ataca pelas costas — e às vezes só finge.',
  fear: 'O medo cresce quando recuamos. Avance.',
};
const INNER_NAME = { pride: 'Orgulho', doubt: 'Dúvida', fear: 'Medo' };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

let running = null;

export async function startGame({ onExit } = {}) {
  if (running) return;
  const root = document.getElementById('game');
  root.hidden = false;
  document.body.classList.add('game-on');
  const input = createInput(root);
  const hud = createHud(root, input);
  hud.loading(true);
  const mobileProfile = () => hud.isTouch() || matchMedia('(max-width: 640px)').matches;
  let art;
  try { art = await loadArt({ mobile: mobileProfile() }); }
  catch (error) {
    input.destroy(); hud.destroy();
    root.hidden = true;
    root.replaceChildren();
    document.body.classList.remove('game-on');
    throw error;
  }
  hud.loading(false);

  const canvas = hud.canvas, ctx = canvas.getContext('2d');
  const fx = createEffects();
  const enemies = createEnemies(fx);
  const player = createPlayer(fx);
  const scene = createScene(ctx, art);

  let W = 0, H = 0, k = 1, VW = 1280, offY = 0, dpr = 1, orientTimer = 0;
  const resize = () => {
    const mobile = mobileProfile();
    dpr = Math.min(mobile ? 1 : 1.5, devicePixelRatio || 1);
    const vv = window.visualViewport;
    W = Math.max(1, Math.round(root.clientWidth || vv?.width || innerWidth));
    H = Math.max(1, Math.round(root.clientHeight || vv?.height || innerHeight));
    const pixelW = Math.round(W * dpr), pixelH = Math.round(H * dpr);
    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW; canvas.height = pixelH;
    }
    // Portrait shows a narrower view of the same world instead of shrinking the monk to a distant strip.
    k = Math.min(H / VH, W / (mobile && H > W ? 560 : 900));
    VW = W / k;
    offY = (H - VH * k) / 2;
  };
  const onOrientation = () => {
    resize();
    clearTimeout(orientTimer);
    orientTimer = setTimeout(resize, 160);
  };
  resize();
  addEventListener('resize', resize);
  addEventListener('orientationchange', onOrientation);
  window.visualViewport?.addEventListener('resize', resize);

  // ---------- estado ----------
  // câmera: x = borda esquerda do quadro; zoom (>= 1) em volta do ponto do mundo (fx, fy)
  const cam = { x: 0, zoom: 1, fx: 640, fy: 380, punch: 0 };
  const G = {
    mode: 'play', t: 0, stageI: 0, stage: null,
    arena: null, waveI: 0, waveT: 0, slow: 1, slowT: 0,
    paused: false, busy: true, deadT: 0, hintTimer: 0, petalAcc: 0, metFull: false,
    combo: 0, comboT: 0, cineOn: false, lastHp: 0,
  };
  const world = {
    player, fx, enemies,
    get time() { return G.t; },
    minX: 0, maxX: 99999, arenaX: 0,
    slowmo(f, d) { G.slow = f; G.slowT = d; },
    focus() { cam.punch = 1; },
    hit: (rect, o) => enemies.hit(rect, o, world),
    // golpe em área em volta do monge (queda com o cajado)
    hitArea(p, h) {
      const [x1, y1, x2, y2] = h.box;
      const n = enemies.hit({ x1: p.x + x1, x2: p.x + x2, y1: p.y + y1, y2: p.y + y2 }, { ...h, from: p.x, paint: p.paint }, world);
      if (n) world.combo(n, true);
      return n;
    },
    threadBurst: (x, y) => { const n = enemies.burst(x, y, 480); if (n) world.combo(n, true); },
    combo(n, heavy) {
      G.combo += n; G.comboT = 2.2;
      hud.combo(G.combo);
      if (heavy) cam.punch = Math.max(cam.punch, 0.5);
    },
    lantern(x) {
      const l = scene.lanterns.find((l) => !l.lit && Math.abs(l.x - x) < 95);
      if (!l) return;
      l.lit = true;
      player.hp = Math.min(player.maxHp, player.hp + 1);
      fx.ring(l.x, GROUND - 70, 110, 'rgba(242,195,24,.9)', 6);
      sfx('lantern');
    },
  };

  // clique na tela → x do mundo (desfaz a escala da tela e o zoom da câmera)
  input.toWorld = (clientX) => {
    const r = canvas.getBoundingClientRect();
    const vx = ((clientX - r.left) / r.width) * W / k;
    const z = Math.max(1, cam.zoom), zx = clamp(cam.fx - cam.x, 0, VW);
    return cam.x + zx + (vx - zx) / z;
  };
  const cinema = createCinema({ cam, player, hud, fx, sfx, world, getVW: () => VW, getLength: () => G.stage.length });

  async function playCine(name, arena) {
    const script = CINES[name];
    if (!script) return;
    G.cineOn = true;
    player.control = false; player.auto = 0;
    input.clear();
    hud.clearTouch();
    root.classList.add('cine');
    hud.skip(true); hud.hint(null);
    const ctx = { stage: G.stage, player, scene, enemies, fx, cam, arena, get VW() { return VW; } };
    await cinema.run(script, ctx);
    hud.skip(false); hud.bars(0); hud.say(null); hud.title(null);
    root.classList.remove('cine');
    player.control = true; player.auto = 0; player.cinePose = null;
    G.cineOn = false;
  }

  function loadStage(i) {
    G.stageI = i;
    G.stage = JSON.parse(JSON.stringify(STAGES[i])); // cópia: a fase volta nova a cada visita
    scene.set(G.stage);
    enemies.clear();
    fx.clear();
    G.arena = null;
    G.shownHints = new Set();
    player.reset(160);
    player.control = true;
    G.lastHp = player.hp;
    Object.assign(cam, { x: 0, zoom: 1, fx: VW / 2, fy: 380, punch: 0 });
    root.classList.toggle('g-dark', !!G.stage.dark);
    hud.boss(null);
    hud.hint(null);
    hud.combo(0); G.combo = 0;
  }

  async function beginStage(i, withWipe = true) {
    G.busy = true;
    if (withWipe) await hud.wipe(true);
    loadStage(i);
    G.mode = 'play';
    const cine = playCine(G.stage.intro ?? 'intro');
    if (withWipe) hud.wipe(false);
    sfx('gong');
    await cine;
    G.busy = false;
  }

  // ---------- arenas ----------
  function updateArena(dt) {
    const S = G.stage;
    if (!G.arena) {
      const a = S.arenas.find((a) => !a.done && player.x > a.x - VW * 0.12);
      if (a) {
        G.arena = a; G.waveI = 0; G.waveT = 0.7;
        world.arenaX = a.x;
        if (a.cineBefore && !a.cineDone) {
          a.cineDone = true; G.waveT = 99;
          playCine(a.cineBefore, a).then(() => { G.waveT = 0.5; });
        } else if (a.hint) { hud.hint(a.hint); G.hintTimer = 10; }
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
    const left = cam.x + 70, right = cam.x + VW - 70;
    for (const [type, n] of wave) {
      for (let i = 0; i < n; i++) {
        if (type === 'boss') { enemies.spawn('boss', a.x + 230); continue; }
        if (type === 'guardian') { enemies.spawn('guardian', a.x + 260); continue; }
        if (a.inner) { enemies.spawn(type, Math.min(right, a.x + 300)); hud.foe(INNER_NAME[type], INNER[type]); sfx('gong'); continue; }
        const x = (side++ % 2 === 0 ? right : left) + (Math.random() - 0.5) * 60;
        enemies.spawn(type, x, { green: !!G.stage.blight });
      }
    }
    if (a.cine && !a.cineDone) { a.cineDone = true; playCine(a.cine, a); }
  }

  // ---------- morte e volta ----------
  async function respawn() {
    G.busy = true;
    await hud.wipe(true);
    enemies.clear();
    G.arena = null;
    const back = G.stage.arenas.find((a) => !a.done && Math.abs(player.x - a.x) < VW);
    if (back) back.cineDone = back.cineBefore ? true : back.cineDone;
    player.reset(back ? Math.max(100, back.x - VW * 0.5) : player.x);
    cam.x = clamp(player.x - VW * 0.42, 0, G.stage.length - VW);
    hud.boss(null);
    await hud.wipe(false);
    hud.proverb(...Q.cair);
    G.busy = false;
  }

  // ---------- fim ----------
  async function finish() {
    G.mode = 'end';
    hud.hush();
    await playCine('ending');
    player.control = false;
    hud.bars(1);
    root.classList.add('cine');
    hud.menu('end', true, Q.passo);
  }

  function exit() {
    cancelAnimationFrame(raf);
    running = null;
    input.destroy();
    hud.destroy();
    removeEventListener('resize', resize);
    removeEventListener('orientationchange', onOrientation);
    window.visualViewport?.removeEventListener('resize', resize);
    clearTimeout(orientTimer);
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
  hud.on('.g-skip', () => cinema.skip());
  function togglePause(v = !G.paused) {
    if (G.mode === 'end' && !G.cineOn) return;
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
    if (G.cineOn && input.take('confirm')) cinema.skip();
    if (G.paused || document.hidden) { input.endFrame(); return; }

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
    cinema.update(dt);

    // limites do mundo
    const arenaLock = G.arena && (G.waveT <= 0.6 || G.cineOn) ? clamp(G.arena.x - VW / 2, 0, S.length - VW) : null;
    if (arenaLock != null) { world.minX = arenaLock; world.maxX = arenaLock + VW; }
    else { world.minX = 0; world.maxX = S.length; }

    // câmera que segue o monge (nas cinemáticas quem manda é o roteiro)
    if (!G.cineOn) {
      const target = arenaLock ?? clamp(player.x - VW * 0.42 + player.face * 40, 0, S.length - VW);
      cam.x += (target - cam.x) * Math.min(1, dt * (arenaLock != null ? 4 : 4.5));
      cam.zoom += (1 + cam.punch * 0.05 - cam.zoom) * Math.min(1, dt * 7);
      cam.fx = player.x; cam.fy = player.y - 80;
    }
    cam.punch = Math.max(0, cam.punch - dt * 2.5);

    if (G.mode === 'play' && !G.busy && !G.cineOn) {
      updateArena(dt);
      // vistas: pequenas cinemáticas no caminho
      const v = !G.arena && S.vistas?.find((v) => !v.done && player.x > v.x);
      if (v) { v.done = true; playCine(v.cine); }
      for (const s of scene.steles) {
        if (!s.read && !G.cineOn && Math.abs(player.x - s.x) < 90) { s.read = true; hud.proverb(...Q[s.q]); sfx('chime'); }
      }
      for (const h of S.hints ?? []) {
        if (!G.shownHints.has(h) && player.x >= h.x && !G.arena && !G.cineOn) { G.shownHints.add(h); hud.hint(h.text); G.hintTimer = 9; }
      }
      if (player.meter >= 1 && !G.metFull) {
        G.metFull = true;
        hud.hint(hud.isTouch()
          ? 'O Fio Dourado está pronto: toque em 線 (Fio)'
          : 'O Fio Dourado está pronto:  C,  Q  ou  botão direito');
        G.hintTimer = 6;
      }
      if (!G.arena && S.arenas.every((a) => a.done)) {
        if (S.final && player.x > S.length - 760) finish();
        else if (!S.final && player.x > S.length - 120) beginStage(G.stageI + 1);
      }
      if (player.state === 'dead') { G.deadT += dt; if (G.deadT > 1.3) { G.deadT = 0; respawn(); } }
    }
    if (G.hintTimer > 0) { G.hintTimer -= dt; if (G.hintTimer <= 0) hud.hint(null); }
    if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) { G.combo = 0; hud.combo(0); } }
    if (player.hp < G.lastHp) { G.combo = 0; G.comboT = 0; hud.combo(0); }
    G.lastHp = player.hp;

    player.update(dt, input, world);
    enemies.update(dt, world);
    scene.update(dt);
    const g = gust(G.t);
    fx.update(dt, G.t, 1 + g * 2);
    // pétalas do céu
    G.petalAcc += dt * (S.petals ?? 0) * 7;
    while (G.petalAcc > 1) { G.petalAcc--; fx.ambientPetal(cam.x + Math.random() * VW * 1.4, -30 - Math.random() * 40); }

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
    // telas mais altas que 16:9: céu continua acima e chão abaixo da faixa de 720
    if (offY > 0) {
      const ex = offY / k + 20;
      ctx.fillStyle = S.sky[0]; ctx.fillRect(-20, -ex, VW + 40, ex + 2);
      ctx.fillStyle = S.ground === 'bridge' ? '#e8b48c' : S.ground === 'snow' ? '#c9ced3' : S.dark ? '#040302' : '#2a241b';
      ctx.fillRect(-20, VH - 2, VW + 40, ex + 2);
    }
    // zoom da câmera em volta do ponto de foco (nunca abaixo de 1: o quadro fica sempre coberto)
    const z = Math.max(1, cam.zoom);
    if (z > 1.0001) {
      const zx = clamp(cam.fx - cam.x, 0, VW), zy = clamp(cam.fy, 0, VH);
      ctx.translate(zx, zy); ctx.scale(z, z); ctx.translate(-zx, -zy);
    }
    const cx = cam.x;
    scene.drawBack(ctx, cx, G.t, VW);
    ctx.save();
    ctx.translate(-cx, 0);
    scene.drawWorld(ctx, cx, G.t, VW, fx);
    enemies.draw(ctx, G.t);
    player.draw(ctx, G.t);
    fx.draw(ctx, G.t);
    ctx.restore();
    scene.drawFront(ctx, cx, G.t, VW);
    if (scene.flash > 0) { ctx.fillStyle = `rgba(240, 255, 220, ${scene.flash * 0.28})`; ctx.fillRect(0, 0, VW, VH); }
    // vinheta (fora do zoom)
    ctx.setTransform(k * dpr, 0, 0, k * dpr, 0, offY * dpr);
    const v = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.45, VW / 2, VH / 2, VW * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, S.dark ? 'rgba(0,0,0,.6)' : 'rgba(40,28,12,.35)');
    ctx.fillStyle = v;
    ctx.fillRect(0, -offY / k, VW, VH + (2 * offY) / k);
    // câmera lenta do "olhar do monge": bordas douradas
    if (G.slow < 1) {
      ctx.strokeStyle = `rgba(242, 195, 24, ${0.35 * (1 - G.slow)})`;
      ctx.lineWidth = 18;
      ctx.strokeRect(9, 9 - offY / k, VW - 18, VH - 18 + (2 * offY) / k);
    }
  }

  running = { exit };
  // gancho de teste: ?gdebug na URL expõe o estado para scripts
  if (location.search.includes('gdebug')) window.__mv = {
    G, cam, player, enemies, scene, input, hud, cinema, beginStage, playCine, world,
    // avança n quadros de dt segundos (para testar sem depender do requestAnimationFrame)
    async step(n = 1, dt = 1 / 60) {
      for (let i = 0; i < n; i++) { if (G.paused) break; G.t += dt; update(dt); input.endFrame(); await new Promise((r) => setTimeout(r, 0)); }
      render();
    },
  };
  const startAt = location.search.match(/gstage=(\d+)/);
  beginStage(startAt ? +startAt[1] : 0, false);
  raf = requestAnimationFrame(frame);
}
