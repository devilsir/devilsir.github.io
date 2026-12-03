// Simulação determinística de um "plano" do filme com o motor do jogo (js/game/*).
// Cada plano parte de um estado conhecido (fase, posição do monge, semente) e avança em
// passos fixos de 1/60 s; um quadro do vídeo é só "avance até o tempo t e desenhe".
// Voltar no tempo refaz o plano do começo (é barato: só a lógica, sem desenho).
import { run, mulberry } from './seed.js';
import { loadArt } from '../../../js/game/art.js';
import { STAGES, Q } from '../../../js/game/stages.js';
import { createEffects } from '../../../js/game/effects.js';
import { createEnemies } from '../../../js/game/enemies.js';
import { createPlayer, GROUND } from '../../../js/game/player.js';
import { createScene } from '../../../js/game/scene.js';
import { gust } from '../../../js/wind.js';
import { DEFS } from './defs.js';

export const VH = 720;
export const W = 1920, H = 1080, K = H / VH, VW = W / K;
const DT = 1 / 60;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const EASE = {
  linear: (k) => k,
  inOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2),
  out: (k) => 1 - (1 - k) ** 3,
  in: (k) => k * k * k,
};

let artP = null;
export function prepareArt() {
  if (!artP) {
    if (!document.getElementById('f-rough')) document.body.insertAdjacentHTML('afterbegin', DEFS);
    artP = loadArt().then(rasterize);
  }
  return artP;
}

// A arte do jogo é SVG com filtros de tinta (feTurbulence/feDisplacementMap). No render sem
// placa de vídeo o Chrome refaz esses filtros a cada drawImage — sobretudo com zoom, quando o
// tamanho muda a cada quadro. Aqui cada imagem vira um bitmap UMA vez (mesmos pixels), em
// resolução da tela (~800 px de altura): bitmaps grandes demais custam caro ao reduzir a cada quadro.
function rasterize(art) {
  for (const [key, img] of Object.entries(art)) {
    if (!(img instanceof HTMLImageElement)) continue;
    const w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
    if (!w0 || !h0) continue;
    // sem passar de ~12 Mpx por imagem (as faixas de névoa são largas e macias)
    const s = Math.min(2, 800 / h0, 6000 / w0);
    const c = document.createElement('canvas');
    c.width = Math.round(w0 * s); c.height = Math.round(h0 * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    art[key] = c;
  }
  return art;
}

// ---------- roteiro: cada plano descreve eventos em segundos do próprio plano ----------
function builder() {
  const ev = [];
  const at = (t, fn) => { ev.push({ t, fn, i: ev.length }); };
  const s = {
    ev, at,
    cam: (t, to, dur = 0, ease = 'inOut') => at(t, (S) => S.tweenCam(to, dur, ease)),
    follow: (t, on = true) => at(t, (S) => { S.follow = on; }),
    bars: (t, v) => at(t, (S) => S.tween((k, f) => { S.hud.bars = f + (v - f) * k; }, 1.8, 'inOut', S.hud.bars)),
    pose: (t, name) => at(t, (S) => { S.player.cinePose = name; }),
    face: (t, f) => at(t, (S) => { S.player.face = f; }),
    perform: (t, id) => at(t, (S) => S.player.perform(id, S.world)),
    walk: (t, x, speed = 0.42) => at(t, (S) => { S.walkTo = { x, speed }; }),
    npcWalk: (t, name, x, speed = 70) => at(t, (S) => { S.npcWalks.push({ who: S.npcs[name], x, speed }); }),
    npc: (t, name, fn) => at(t, (S) => fn(S.npcs[name], S)),
    say: (t, text, who = null, hold) => {
      const d = hold ?? Math.max(2.6, 1.4 + text.length * 0.052);
      at(t, (S) => { S.hud.say = { text, who, t0: S.t, t1: S.t + d }; });
    },
    title: (t, big, small, dur = 4.6) => at(t, (S) => { S.hud.title = { big, small, t0: S.t, t1: S.t + dur }; }),
    card: (t) => at(t, (S) => { const st = S.stage; S.hud.card = { num: st.num, chap: st.title, name: st.name, line: st.line, t0: S.t, t1: S.t + 5.6, dark: !!st.dark }; }),
    proverb: (t, key) => at(t, (S) => S.proverb(key)),
    foe: (t, name, line, dur = 3.8) => at(t, (S) => { S.hud.foe = { name, line, t0: S.t, t1: S.t + dur }; }),
    ribbon: (t, a, dur = 1) => at(t, (S) => S.tween((k, f) => { S.player.ribbonA = f + (a - f) * k; }, dur, 'out', S.player.ribbonA)),
    shake: (t, v) => at(t, (S) => S.fx.addShake(v)),
    ring: (t, x, y, r, color, w) => at(t, (S) => S.fx.ring(x, y, r, color, w)),
    fight: (t, o) => at(t, (S) => S.startFight(o)),
    fn: at,
  };
  return s;
}

export function createShot(def, art) {
  const ctx0 = document.createElement('canvas').getContext('2d');
  const S = {
    def, t: 0, gen: null,
    stage: null, player: null, fx: null, enemies: null, scene: null, world: null,
    cam: null, hud: null, follow: false, walkTo: null, npcs: {}, npcWalks: [], tweens: [],
    G: null, fight: null, events: [], evI: 0, input: null,
  };

  // entrada "de mentira" para o monge nas lutas (quem aperta é o lutador automático)
  function fakeInput() {
    const held = new Set();
    let pressed = new Set();
    return {
      held,
      take: (a) => { const v = pressed.has(a); pressed.delete(a); return v; },
      takeAim: () => null,
      press: (a) => pressed.add(a),
      endFrame: () => { pressed = new Set(); },
      clear: () => { held.clear(); pressed.clear(); },
    };
  }

  S.reset = () => {
    S.gen = mulberry(def.seed ?? 7);
    run(S.gen, () => {
      S.t = 0;
      const stage = JSON.parse(JSON.stringify(STAGES[def.stage]));
      Object.assign(stage, def.stageOverride ?? {});
      S.stage = stage;
      S.fx = createEffects();
      S.enemies = createEnemies(S.fx);
      S.player = createPlayer(S.fx);
      S.scene = S.scene ?? createScene(ctx0, art);
      S.scene.set(stage);
      S.player.reset(def.x ?? 70);
      S.player.control = false;
      S.player.inv = 0;
      S.player.hurt = () => false; // no filme o monge não leva dano
      S.input = fakeInput();
      S.cam = { x: 0, zoom: 1, fx: VW / 2, fy: 380, punch: 0 };
      S.hud = { bars: def.bars ?? 1, say: null, title: null, card: null, proverbs: [], foe: null, boss: null };
      S.G = { t: 0, slow: 1, slowT: 0, petalAcc: 0 };
      S.follow = false; S.walkTo = null; S.npcWalks = []; S.tweens = []; S.fight = null;
      S.npcs = {};
      for (const [name, o] of Object.entries(def.npcs ?? {})) S.npcs[name] = S.scene.npc({ ...o });
      S.world = {
        player: S.player, fx: S.fx, enemies: S.enemies,
        get time() { return S.G.t; },
        minX: 0, maxX: 99999, arenaX: 0,
        slowmo(f, d) { S.G.slow = f; S.G.slowT = d; },
        focus() { S.cam.punch = 1; },
        hit: (rect, o) => S.enemies.hit(rect, o, S.world),
        hitArea(p, h) {
          const [x1, y1, x2, y2] = h.box;
          return S.enemies.hit({ x1: p.x + x1, x2: p.x + x2, y1: p.y + y1, y2: p.y + y2 }, { ...h, from: p.x, paint: p.paint }, S.world);
        },
        threadBurst: (x, y) => S.enemies.burst(x, y, 480),
        combo(n, heavy) { if (heavy) S.cam.punch = Math.max(S.cam.punch, 0.5); },
        // lanternas de pedra: o cajado reacende a apagada mais perto (como no jogo)
        lantern(x) {
          const l = S.scene.lanterns.find((q) => !q.lit && Math.abs(q.x - x) < 95);
          if (!l) return;
          l.lit = true;
          S.fx.ring(l.x, GROUND - 70, 110, 'rgba(242,195,24,.9)', 6);
          console.log(`[mv] ${def.id}: lanterna ${l.x} acesa em ${(def.from + S.t).toFixed(1)}s`);
        },
      };
      const b = builder();
      def.script(b, S);
      S.events = b.ev.sort((a, c) => a.t - c.t || a.i - c.i);
      S.evI = 0;
      def.setup?.(S);
    });
  };

  S.tween = (apply, dur, ease = 'inOut', from) => {
    if (dur <= 0) { apply(1, from); return null; }
    const tw = { apply, from, t0: S.t, dur, ease: EASE[ease] ?? EASE.inOut };
    S.tweens.push(tw);
    return tw;
  };
  S.tweenCam = (to, dur, ease) => {
    const from = { ...S.cam };
    const tw = S.tween((k) => { for (const key of Object.keys(to)) S.cam[key] = from[key] + (to[key] - from[key]) * k; }, dur, ease);
    if (tw) tw.cam = true;
    if (dur <= 0) for (const key of Object.keys(to)) S.cam[key] = to[key];
  };
  S.proverb = (key) => {
    const [q, by] = Q[key];
    S.hud.proverbs.push({ q, by, t0: S.t, t1: S.t + 4.2 + q.length * 0.045 });
  };

  // ---------- lutas: ondas de inimigos e um lutador automático no lugar do jogador ----------
  S.startFight = (o) => {
    S.fight = { ...o, waveI: 0, waveT: 0.5, t: 0, k: 0, cd: 0, jumpHold: 0, done: false };
    S.player.control = true;
    S.player.cinePose = null;
    S.walkTo = null;
    S.world.arenaX = o.x;
  };
  // as sombras do próprio monge (a árvore nua): nome e conselho, como no jogo
  const INNER = {
    pride: ['Orgulho', 'Quem se curva ao vento não se parte. Deixe-o passar e golpeie quando ele cansar.'],
    doubt: ['Dúvida', 'A dúvida ataca pelas costas — e às vezes só finge.'],
    fear: ['Medo', 'O medo cresce quando recuamos. Avance.'],
  };
  function spawnWave(F) {
    const wave = F.waves[F.waveI];
    const lock = clamp(F.x - VW / 2, 0, S.stage.length - VW);
    F.waveStart = F.t; F.waveThread = false;
    let side = 0;
    for (const [type, n] of wave) {
      for (let i = 0; i < n; i++) {
        if (F.inner) {
          S.enemies.spawn(type, Math.min(lock + VW - 70, F.x + 300));
          S.hud.foe = { name: INNER[type][0], line: INNER[type][1], t0: S.t, t1: S.t + 3.8 };
          continue;
        }
        if (type === 'boss' || type === 'guardian') { S.enemies.spawn(type, F.x + (type === 'boss' ? 230 : 260)); continue; }
        const x = (side++ % 2 === 0 ? lock + VW - 70 : lock + 70) + (Math.random() - 0.5) * 60;
        S.enemies.spawn(type, x, { green: !!S.stage.blight });
      }
    }
  }
  const GROUND_PATTERN = ['attack', 'attack', 'kick', 'attack', 'attack', 'kick', 'kick', 'attack', 'attack', 'attack', 'attack'];
  function fighter(dt) {
    const F = S.fight, P = S.player, inp = S.input;
    F.t += dt;
    inp.held.clear();
    if (F.waveT > 0) {
      F.waveT -= dt;
      if (F.waveT <= 0) spawnWave(F);
    } else if (S.enemies.alive() === 0) {
      F.waveI++;
      if (F.waveI < F.waves.length && !F.final) F.waveT = 0.9;
      else { endFight(); return; }
    }
    const foes = S.enemies.list.filter((e) => e.state !== 'dying' && e.state !== 'gone');
    // o Fio Dourado: golpe pedido pelo roteiro (threadAt) ou para a luta não passar da hora (max)
    // chefe: o roteiro decide quando ele cai (vida no fim e o Fio Dourado)
    if (F.finishAt != null && !F.finished && F.t >= F.finishAt) {
      const b = S.enemies.boss();
      if (b && b.state !== 'rise' && b.state !== 'intro') { F.finished = true; b.hp = Math.min(b.hp, 2); F.threadAt = F.t; F.threadDone = false; }
    }
    const byScript = F.threadAt != null && !F.threadDone && F.t >= F.threadAt;
    const byClock = F.max && !F.final && F.t > F.max;
    // cada onda tem seu limite (waveMax): o Fio Dourado encerra a onda e a luta segue
    const byWave = F.waveMax && F.waveStart != null && !F.waveThread && F.t - F.waveStart > F.waveMax;
    if ((byScript || byClock || byWave) && foes.length && P.state !== 'thread' && P.state !== 'hurt') {
      if (byScript) F.threadDone = true;
      if (byClock) F.final = true;
      if (byWave) F.waveThread = true;
      if (byClock || byWave) for (const f of foes) f.hp = Math.min(f.hp, 3);
      P.meter = 1;
      P.face = Math.sign(foes[0].x - P.x) || P.face;
      inp.press('thread');
      return;
    }
    if (!foes.length) return;
    let e = foes[0];
    for (const f of foes) if (Math.abs(f.x - P.x) < Math.abs(e.x - P.x)) e = f;
    const dx = e.x - P.x, dist = Math.abs(dx), dir = Math.sign(dx) || 1;
    const high = e.type === 'crow' && e.y < GROUND - 110;
    F.cd -= dt;
    // esquiva estilosa quando a sombra prepara a estocada
    const threat = foes.find((f) => f.type === 'shade' && f.state === 'windup' && Math.abs(f.x - P.x) < 230);
    if (threat && P.ground && F.cd <= 0 && (F.k % 3 === 0)) {
      inp.held.add(Math.sign(threat.x - P.x) > 0 ? 'right' : 'left');
      inp.press('dash');
      F.cd = 0.5; F.k++;
      return;
    }
    if (high) {
      if (dist > 70) inp.held.add(dir > 0 ? 'right' : 'left');
      if (P.ground && dist < 170 && F.cd <= 0) { inp.press('jump'); F.jumpHold = 0.28; F.cd = 0.25; }
      if (F.jumpHold > 0) { F.jumpHold -= dt; inp.held.add('jump'); }
      if (!P.ground && P.vy > -260 && F.cd <= 0) { inp.press(F.k++ % 3 === 2 ? 'kick' : 'attack'); F.cd = 0.22; }
      return;
    }
    const ew = e.w * (e.type === 'fear' || e.type === 'guardian' ? e.scale : 1);
    const reach = Math.max(e.type === 'shade' ? 120 : 105, ew / 2 + 55);
    if (dist > reach) { inp.held.add(dir > 0 ? 'right' : 'left'); return; }
    if (F.cd <= 0) {
      if (P.face !== dir) inp.held.add(dir > 0 ? 'right' : 'left');
      inp.press(GROUND_PATTERN[F.k++ % GROUND_PATTERN.length]);
      F.cd = 0.17;
    }
  }
  function endFight() {
    const F = S.fight;
    S.fight = null;
    S.input.clear();
    S.player.control = false;
    S.player.auto = 0;
    S.world.minX = 0; S.world.maxX = S.stage.length;
    F.done = true;
    S.fightEnded = S.t;
    console.log(`[mv] ${def.id}: luta em ${F.x} terminou em ${(def.from + S.t).toFixed(1)}s (plano ${S.t.toFixed(1)}s)`);
    if (F.after) S.proverb(F.after);
    F.then?.(S);
  }

  function step(dt) {
    S.t += dt;
    // eventos do roteiro
    while (S.evI < S.events.length && S.events[S.evI].t <= S.t + 1e-6) S.events[S.evI++].fn(S);
    // interpolações (câmera, tarjas, fio) no tempo do filme
    for (let i = S.tweens.length - 1; i >= 0; i--) {
      const tw = S.tweens[i], k = Math.min(1, (S.t - tw.t0) / tw.dur);
      tw.apply(tw.ease(k), tw.from);
      if (k >= 1) S.tweens.splice(i, 1);
    }
    // caminhadas do monge e dos outros
    const P = S.player;
    if (S.walkTo && !S.fight) {
      const dx = S.walkTo.x - P.x;
      if (Math.abs(dx) < 8) { P.auto = 0; S.walkTo = null; }
      else P.auto = Math.sign(dx) * S.walkTo.speed * Math.min(1, 0.35 + Math.abs(dx) / 120);
    } else if (!S.fight) P.auto = 0;
    for (let i = S.npcWalks.length - 1; i >= 0; i--) {
      const w = S.npcWalks[i], dx = w.x - w.who.x, st = w.speed * dt;
      if (Math.abs(dx) <= st) { w.who.x = w.x; w.who.vx = 0; S.npcWalks.splice(i, 1); }
      else { w.who.vx = Math.sign(dx) * w.speed; w.who.face = Math.sign(dx); }
    }

    // tempo do jogo: câmera lenta e pausa de impacto valem
    let gdt = dt;
    if (S.G.slowT > 0) { S.G.slowT -= dt; if (S.G.slowT <= 0) S.G.slow = 1; }
    if (S.fx.consumeStop(gdt)) gdt = 0;
    gdt *= S.G.slow;
    S.G.t += gdt;

    if (S.fight) {
      const lock = clamp(S.fight.x - VW / 2, 0, S.stage.length - VW);
      S.world.minX = lock; S.world.maxX = lock + VW;
      fighter(gdt);
    }
    const arenaLock = S.fight ? clamp(S.fight.x - VW / 2, 0, S.stage.length - VW) : null;
    if (S.follow && !S.tweens.some((t) => t.cam)) {
      const target = arenaLock ?? clamp(P.x - VW * 0.42 + P.face * 40, 0, S.stage.length - VW);
      S.cam.x += (target - S.cam.x) * Math.min(1, gdt * 4.2);
      S.cam.zoom += (1 + S.cam.punch * 0.05 - S.cam.zoom) * Math.min(1, gdt * 7);
      S.cam.fx = P.x; S.cam.fy = P.y - 80;
    }
    S.cam.punch = Math.max(0, S.cam.punch - gdt * 2.5);
    const boss = S.fight && S.enemies.boss();
    S.hud.boss = boss && boss.state !== 'dying' && boss.state !== 'gone' ? { name: boss.name, k: Math.max(0, boss.hp / boss.maxHp) } : null;

    P.update(gdt, S.input, S.world);
    S.input.endFrame();
    S.enemies.update(gdt, S.world);
    S.scene.update(gdt);
    S.fx.update(gdt, S.G.t, 1 + gust(S.G.t) * 2);
    S.G.petalAcc += gdt * (S.stage.petals ?? 0) * 7;
    while (S.G.petalAcc > 1) { S.G.petalAcc--; S.fx.ambientPetal(S.cam.x + Math.random() * VW * 1.4, -30 - Math.random() * 40); }
  }

  S.seek = (t) => {
    if (!S.events.length || t < S.t - 1e-6) S.reset();
    run(S.gen, () => {
      while (S.t + DT / 2 <= t) step(DT);
    });
    return S.hud;
  };

  // desenho igual ao do jogo (js/game/game.js → render), numa tela de 1920×1080
  S.render = (ctx, frameSeed) => {
    run(mulberry(frameSeed), () => {
      const St = S.stage, cam = S.cam;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = St.dark ? '#050403' : '#0c0a07';
      ctx.fillRect(0, 0, W, H);
      const sh = S.fx.shake;
      const sx = (Math.random() - 0.5) * sh, sy = (Math.random() - 0.5) * sh;
      ctx.setTransform(K, 0, 0, K, sx * K, sy * K);
      const z = Math.max(1, cam.zoom);
      if (z > 1.0001) {
        const zx = clamp(cam.fx - cam.x, 0, VW), zy = clamp(cam.fy, 0, VH);
        ctx.translate(zx, zy); ctx.scale(z, z); ctx.translate(-zx, -zy);
      }
      const cx = cam.x, t = S.G.t;
      S.scene.drawBack(ctx, cx, t, VW);
      ctx.save();
      ctx.translate(-cx, 0);
      S.scene.drawWorld(ctx, cx, t, VW, S.fx);
      S.enemies.draw(ctx, t);
      S.player.draw(ctx, t);
      S.fx.draw(ctx, t);
      ctx.restore();
      S.scene.drawFront(ctx, cx, t, VW);
      if (S.scene.flash > 0) { ctx.fillStyle = `rgba(240, 255, 220, ${S.scene.flash * 0.28})`; ctx.fillRect(0, 0, VW, VH); }
      ctx.setTransform(K, 0, 0, K, 0, 0);
      const v = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.45, VW / 2, VH / 2, VW * 0.75);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, St.dark ? 'rgba(0,0,0,.6)' : 'rgba(40,28,12,.35)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, VW, VH);
      if (S.G.slow < 1) {
        ctx.strokeStyle = `rgba(242, 195, 24, ${0.35 * (1 - S.G.slow)})`;
        ctx.lineWidth = 18;
        ctx.strokeRect(9, 9, VW - 18, VH - 18);
      }
    });
  };

  return S;
}
