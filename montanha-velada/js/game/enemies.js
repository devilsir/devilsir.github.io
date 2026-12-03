// Inimigos. Todos são "tinta viva":
//  wisp     — borrão de tinta que pula até o andarilho (verde na Névoa)
//  shade    — sombra mascarada; avisa o golpe com um brilho na lâmina, depois avança
//  crawler  — rastejante verde que cospe névoa em arco, de longe
//  boss     — O Esquecimento: massa de névoa verde que esmaga, cospe e chama borrões
//  pride / doubt / fear — as sombras do próprio andarilho (cap. IV): Orgulho investe e não
//  sente golpes enquanto corre; Dúvida some e reaparece pelas costas (às vezes finge);
//  Medo cresce quando você recua e encolhe quando você avança.
//  crow     — corvo de tinta que plana alto e mergulha (pede golpes no ar)
//  lancer   — guarda de lança e escudo: bloqueia o cajado pela frente; chute, golpe pesado,
//             ataque pelas costas ou de cima quebram a guarda
//  guardian — O Guardião do Portão (cap. VI): lanceiro gigante com estocada longa, salto com
//             onda de choque e giro da lança
// Golpes do monge chegam por hit(rect, opts): dano, empurrão (kx, ky), atordoamento (stun),
// rasteira (down), lançamento ao ar, radial (empurra para longe do monge).
import { GROUND } from './player.js';
import { POSE, figure, runPose, mix, ik } from './monk.js';
import { stroke, dab, wing } from './brush.js';
import { sfx } from '../sfx.js';

const NAMES = { pride: 'Orgulho', doubt: 'Dúvida', fear: 'Medo', boss: 'O Esquecimento', guardian: 'O Guardião do Portão' };
const BASE = {
  wisp: { hp: 2, w: 56, h: 60 },
  shade: { hp: 4, w: 60, h: 150 },
  crawler: { hp: 3, w: 90, h: 64 },
  boss: { hp: 34, w: 230, h: 240 },
  pride: { hp: 6, w: 56, h: 125 },
  doubt: { hp: 6, w: 56, h: 125 },
  fear: { hp: 6, w: 56, h: 125 },
  crow: { hp: 2, w: 66, h: 44 },
  lancer: { hp: 5, w: 60, h: 140 },
  guardian: { hp: 26, w: 70, h: 160 },
};
const HEAVY = new Set(['boss', 'guardian']);
const rnd = Math.random;

export function createEnemies(fx) {
  const list = [], orbs = [], waves = [];
  // onda de choque no chão (o Guardião): duas frentes que correm para os lados
  const wave = (x, r, dur) => { waves.push({ x, r, dur, t: 0, hit: false }); };

  function spawn(type, x, opts = {}) {
    const b = BASE[type];
    const e = {
      type, x, y: GROUND, vx: 0, vy: 0, face: -1, hp: b.hp, maxHp: b.hp, w: b.w, h: b.h,
      state: type === 'boss' ? 'rise' : 'enter', st: 0, flash: 0, ph: rnd() * 6, touchCd: 0,
      green: opts.green, name: NAMES[type], scale: 1, alpha: 1, fakes: [], stun: 0, down: 0, marks: [],
    };
    if (type === 'boss') { e.y = GROUND - 40; e.baseY = GROUND - 40; e.alpha = 0; }
    if (type === 'crow') { e.y = GROUND - 230 - rnd() * 60; e.state = 'fly'; e.alpha = 1; e.home = e.y; }
    if (type === 'guardian') { e.state = 'intro'; e.scale = 1.75; }
    list.push(e);
    return e;
  }

  const box = (e) => {
    const s = e.type === 'fear' || e.type === 'guardian' ? e.scale : 1;
    return { x1: e.x - (e.w * s) / 2, x2: e.x + (e.w * s) / 2, y1: e.y - e.h * s, y2: e.y };
  };
  const overlap = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;

  // mancha de tinta onde o golpe acertou: fica presa no corpo e desbota aos poucos
  function mark(e, o, rect) {
    const s = e.type === 'fear' || e.type === 'guardian' ? e.scale : 1;
    const cx = rect ? (rect.x1 + rect.x2) / 2 : e.x, cy = rect ? (rect.y1 + rect.y2) / 2 : e.y - e.h * s / 2;
    const hw = e.w * s * 0.3, top = -e.h * s * 0.85, bot = -e.h * s * 0.15;
    const lx = Math.max(-hw, Math.min(hw, cx - e.x + (rnd() - 0.5) * hw)) * e.face;
    const ly = Math.max(top, Math.min(bot, cy - e.y + (rnd() - 0.5) * e.h * s * 0.3));
    e.marks.push({ lx, ly, r: (o.heavy ? 11 : 7) * (HEAVY.has(e.type) ? 1.8 : 1) * (0.8 + rnd() * 0.5), color: o.paint, life: 5, a: rnd() * 6, seed: rnd() * 100 });
    if (e.marks.length > 9) e.marks.shift();
  }

  function damage(e, o, world, rect) {
    if (e.state === 'dying' || e.state === 'gone') return false;
    // Orgulho correndo e Dúvida sumida não sentem o golpe
    if ((e.type === 'pride' && e.state === 'charge') || (e.type === 'doubt' && e.state === 'vanish') || e.state === 'rise' || e.state === 'intro') {
      fx.ring(e.x, e.y - 70, 50, 'rgba(247,242,230,.9)', 4);
      return false;
    }
    // guarda do lanceiro: o cajado pela frente bate no escudo
    const fromFront = Math.sign(o.from - e.x) === e.face;
    if (e.type === 'lancer' && (e.state === 'idle' || e.state === 'guard') && fromFront && e.y >= GROUND - 2) {
      if (o.kind === 'kick' || o.heavy) {
        e.state = 'broken'; e.st = 0; e.stun = 0.9; e.vx = o.kx * 0.8;
        fx.seal(e.x, e.y - e.h - 30, '崩');
        fx.ring(e.x + e.face * 30, e.y - 80, 70, 'rgba(242,195,24,.95)', 6);
        sfx('break');
        return true;
      }
      fx.ring(e.x + e.face * 34, e.y - 80, 46, 'rgba(247,242,230,.95)', 5);
      fx.spark(e.x + e.face * 34, e.y - 80);
      sfx('block');
      if (world) world.player.vx = -Math.sign(o.kx || 1) * 260;
      e.vx = o.kx * 0.2;
      return false;
    }
    e.hp -= o.dmg;
    e.flash = 0.14;
    if (o.paint) mark(e, o, rect);
    if (!HEAVY.has(e.type)) {
      const kx = o.radial ? Math.sign(e.x - o.from || 1) * Math.abs(o.kx) : o.kx;
      e.vx = kx * (e.type === 'fear' ? 0.6 : 1);
      if (o.ky < 0 && e.type !== 'fear') e.vy = Math.min(e.vy, o.ky * (e.type === 'lancer' ? 0.75 : 1));
      else if (o.ky > 0) e.vy = Math.max(e.vy, o.ky);
      e.stun = Math.max(e.stun, o.stun ?? 0.3);
      if (o.down) e.down = 1;
      if (e.stun > 0.25 && e.type !== 'pride' && e.type !== 'doubt' && e.type !== 'fear') { e.state = e.type === 'crow' ? 'fall' : 'idle'; e.st = 0; }
    } else if (e.type === 'guardian') {
      e.vx += o.kx * 0.05;
      e.hits = (e.hits ?? 0) + 1;
      if (e.hits % 7 === 0 && e.state !== 'slam') { e.state = 'stagger'; e.st = 0; fx.seal(e.x, e.y - 300, '崩'); }
    }
    const ink = e.green ? '#3f8f17' : '#100d0a';
    const cy = e.y - e.h * 0.5 * (e.type === 'fear' || e.type === 'guardian' ? e.scale : 1);
    // respingos: metade da tinta do inimigo, metade da cor do golpe
    if (o.paint) { fx.splat(e.x, cy, o.heavy ? 6 : 3, ink, 0.7); fx.splat(e.x, cy, o.heavy ? 9 : 5, o.paint, o.heavy ? 1 : 0.7); }
    else fx.splat(e.x, cy, o.heavy ? 14 : 8, ink, o.heavy ? 1 : 0.7);
    fx.impact(e.x - Math.sign(o.kx || 1) * 6, cy, o.heavy);
    sfx(o.kind === 'kick' ? 'thud' : 'hit');
    if (e.hp <= 0) {
      e.state = 'dying'; e.st = 0;
      const big = HEAVY.has(e.type);
      fx.splat(e.x, cy, big ? 60 : 22, ink, big ? 1.6 : 1.1);
      fx.seal(e.x, e.y - e.h * (e.type === 'guardian' ? e.scale : 1) - 30, e.name && !big ? '放' : big ? '明' : '破');
      fx.petalBurst(e.x, cy, big ? 30 : 8);
      fx.addShake(big ? 18 : 6);
      fx.hitStop(big ? 0.35 : 0.1);
      sfx('kill');
    }
    return true;
  }

  function shoot(e, tx, ty, flight = 0.9) {
    const sx = e.x + e.face * 30, sy = e.y - (e.type === 'boss' ? 160 : 50);
    orbs.push({ x: sx, y: sy, vx: (tx - sx) / flight, vy: (ty - sy) / flight - 0.5 * 1400 * flight, r: e.type === 'boss' ? 22 : 15, life: 3 });
  }

  function update(dt, world) {
    const P = world.player;
    const pb = { x1: P.x - 18, x2: P.x + 18, y1: P.y - 110, y2: P.y };
    const hurt = (dmg, x) => P.hurt(dmg, x, world);
    for (const e of list) {
      e.st += dt;
      e.flash = Math.max(0, e.flash - dt);
      for (const m of e.marks) m.life -= dt;
      if (e.marks.length && e.marks[0].life <= 0) e.marks = e.marks.filter((m) => m.life > 0);
      e.touchCd = Math.max(0, e.touchCd - dt);
      const dx = P.x - e.x, dist = Math.abs(dx);
      if (e.state === 'dying') { e.alpha = Math.max(0, 1 - e.st / 0.7); if (e.st > 0.7) e.state = 'gone'; }
      if (e.state === 'gone') continue;
      if (e.state === 'enter') { e.alpha = Math.min(1, e.st / 0.4); if (e.st > 0.4) { e.state = 'idle'; e.st = 0; } }
      const flying = e.type === 'crow' && e.stun <= 0 && e.state !== 'dying';
      if (e.stun > 0) {
        e.stun -= dt;
        if (e.y >= GROUND && e.down <= 0) e.stun -= dt; // no chão, levanta mais rápido
        if (e.stun <= 0) { e.down = 0; if (e.type === 'crow' && e.state !== 'dying') { e.state = 'climb'; e.st = 0; } }
      } else if (e.state !== 'dying') {
        if (e.state !== 'lunge' && e.state !== 'charge' && e.state !== 'thrust' && e.state !== 'swoop') e.face = Math.sign(dx) || e.face;
        // nas cinemáticas o chefe espera (só termina de surgir)
        if (!e.hold || e.state === 'rise' || e.state === 'intro') AI[e.type](e, dt, { P, dx, dist, pb, world, shoot, box, overlap, spawn, hurt });
      }

      // física comum (o chefe flutua por conta própria; o corvo voa)
      if (e.type !== 'boss' && !flying) {
        const airborne = e.y < GROUND;
        e.vy += (e.stun > 0 && airborne ? 1500 : 2000) * dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.y >= GROUND) {
          if (e.vy > 500 && e.stun > 0) { fx.dust(e.x, GROUND, 8); fx.addShake(3); if (e.vy > 800) { e.vy *= -0.25; e.y = GROUND - 1; } else e.vy = 0; }
          else e.vy = 0;
          if (e.y >= GROUND) e.y = GROUND;
        }
        if (e.type !== 'pride' || e.state !== 'charge') if (e.y >= GROUND) e.vx *= Math.pow(e.stun > 0 ? 0.02 : 0.004, dt); else e.vx *= Math.pow(0.4, dt);
      } else if (flying) {
        e.x += e.vx * dt; e.y += e.vy * dt;
      }
      e.x = Math.max(world.minX + 30, Math.min(world.maxX - 30, e.x));
      // encostar dói (borrões, rastejantes, corvo mergulhando)
      if ((e.type === 'wisp' || e.type === 'crawler' || (e.type === 'crow' && e.state === 'swoop')) && e.stun <= 0 && e.touchCd <= 0 && e.state !== 'dying' && overlap(box(e), pb)) {
        if (hurt(1, e.x)) e.touchCd = 1;
        else e.touchCd = 0.4;
      }
    }
    for (let i = list.length - 1; i >= 0; i--) if (list[i].state === 'gone') list.splice(i, 1);

    for (const o of orbs) {
      o.vy += 1400 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.life -= dt;
      if (Math.hypot(o.x - P.x, o.y - (P.y - 60)) < o.r + 26) { if (hurt(1, o.x) || P.inv <= 0) { o.life = 0; fx.splat(o.x, o.y, 10, '#4caf1e', 0.6); } }
      else if (o.y > GROUND) { o.life = 0; fx.splat(o.x, GROUND - 4, 12, '#4caf1e', 0.8); fx.ring(o.x, GROUND, 70, 'rgba(110,200,40,.8)', 6); }
    }
    for (let i = orbs.length - 1; i >= 0; i--) if (orbs[i].life <= 0) orbs.splice(i, 1);
    for (const w of waves) {
      w.t += dt;
      const r = w.r * Math.min(1, w.t / w.dur);
      for (const side of [-1, 1]) {
        const x = w.x + side * r;
        if (!w.hit && Math.abs(P.x - x) < 30 && P.y > GROUND - 40) { if (hurt(1, w.x)) w.hit = true; }
      }
    }
    for (let i = waves.length - 1; i >= 0; i--) if (waves[i].t > waves[i].dur) waves.splice(i, 1);
  }

  return {
    list, orbs, spawn, update, wave,
    alive: () => list.filter((e) => e.state !== 'dying' && e.state !== 'gone').length,
    hit(rect, o, world) {
      let n = 0;
      for (const e of list) if (overlap(box(e), rect) && damage(e, o, world, rect)) n++;
      return n;
    },
    burst(x, y, r) {
      let n = 0;
      for (const e of list) if (Math.abs(e.x - x) < r && damage(e, { dmg: 3, kx: Math.sign(e.x - x) * 700, ky: -500, stun: 1, heavy: true, from: x, kind: 'thread', paint: '#f2c318' })) n++;
      orbs.length = 0;
      return n;
    },
    boss: () => list.find((e) => HEAVY.has(e.type) && e.state !== 'gone'),
    clear() { list.length = 0; orbs.length = 0; waves.length = 0; },
    draw(ctx, t) {
      for (const w of waves) drawWave(ctx, w, t);
      for (const e of list) { DRAW[e.type](ctx, e, t); drawMarks(ctx, e); }
      for (const o of orbs) drawOrb(ctx, o, t);
    },
  };
}

// ---------- comportamento ----------
const AI = {
  wisp(e, dt, { dx, dist }) {
    if (e.state !== 'idle') return;
    if (dist > 30) e.vx += Math.sign(dx) * 900 * dt;
    e.vx = Math.max(-170, Math.min(170, e.vx));
    if (e.y >= GROUND && rnd() < dt * 1.6) e.vy = -380 - rnd() * 200;
  },

  shade(e, dt, { P, dx, dist, pb, box, overlap, world }) {
    if (e.state === 'idle') {
      if (dist > 170) e.vx += Math.sign(dx) * 700 * dt, e.vx = Math.max(-160, Math.min(160, e.vx));
      else if (e.st > 0.5) { e.state = 'windup'; e.st = 0; }
    } else if (e.state === 'windup') {
      if (e.st > 0.6) { e.state = 'lunge'; e.st = 0; e.vx = e.face * 720; e.hitDone = false; sfx('swing'); }
    } else if (e.state === 'lunge') {
      const b = box(e);
      const reach = { x1: Math.min(b.x1, b.x1 + e.face * 90), x2: Math.max(b.x2, b.x2 + e.face * 90), y1: b.y1, y2: b.y2 };
      if (!e.hitDone && overlap(reach, pb)) { e.hitDone = P.hurt(1, e.x, world); }
      if (e.st > 0.24) { e.state = 'recover'; e.st = 0; e.vx *= 0.2; }
    } else if (e.state === 'recover') {
      if (e.st > 0.75) { e.state = 'idle'; e.st = 0; }
    } else if (e.state === 'stagger') {
      if (e.st > 0.3) { e.state = 'idle'; e.st = 0.2; }
    }
  },

  crawler(e, dt, { P, dx, dist, shoot }) {
    if (e.state === 'idle') {
      const want = 360;
      if (dist < want - 60) e.vx -= Math.sign(dx) * 500 * dt;
      else if (dist > want + 80) e.vx += Math.sign(dx) * 500 * dt;
      e.vx = Math.max(-120, Math.min(120, e.vx));
      if (e.st > 2.4) { e.state = 'windup'; e.st = 0; }
    } else if (e.state === 'windup') {
      if (e.st > 0.5) { shoot(e, P.x + P.vx * 0.4, P.y - 40); e.state = 'idle'; e.st = 0; }
    } else if (e.state === 'stagger') { if (e.st > 0.3) { e.state = 'idle'; e.st = 0; } }
  },

  boss(e, dt, { P, dist, world, shoot, spawn }) {
    const rage = e.hp < e.maxHp / 2;
    if (e.state === 'rise') { e.alpha = Math.min(1, e.st / 1.6); if (e.st > 1.8 && !e.hold) { e.state = 'float'; e.st = 0; sfx('roar'); world.fx.addShake(10); } return; }
    if (e.state === 'float') {
      e.y = e.baseY + Math.sin(e.st * 2) * 12;
      e.x += Math.sign((world.arenaX + 230) - e.x) * Math.min(60 * dt, Math.abs(world.arenaX + 230 - e.x));
      if (e.st > (rage ? 0.8 : 1.3)) {
        const r = rnd(), minions = world.enemies.list.filter((m) => m.type === 'wisp' && m.state !== 'gone').length;
        e.state = r < 0.45 ? 'lift' : r < 0.8 || minions >= 2 ? 'volley' : 'summon';
        e.st = 0; e.shots = 0;
      }
    } else if (e.state === 'lift') {
      // sobe e persegue a posição do andarilho; a sombra no chão avisa onde vai cair
      e.y += (GROUND - 330 - e.y) * Math.min(1, dt * 5);
      e.x += (P.x - e.x) * Math.min(1, dt * (rage ? 4 : 2.6));
      if (e.st > (rage ? 0.7 : 0.95)) { e.state = 'fall'; e.st = 0; }
    } else if (e.state === 'fall') {
      e.y += 1900 * dt;
      if (e.y >= GROUND - 20) {
        e.y = GROUND - 20; e.state = 'tired'; e.st = 0;
        world.fx.ring(e.x, GROUND, 260, 'rgba(110,200,40,.9)', 14);
        world.fx.splat(e.x, GROUND - 10, 24, '#4caf1e', 1.2);
        world.fx.addShake(16);
        sfx('heavy');
        if (dist < 200 && P.y > GROUND - 40) P.hurt(1, e.x, world);
      }
    } else if (e.state === 'tired') {
      if (e.st > (rage ? 1 : 1.5)) { e.state = 'float'; e.st = 0; }
      e.y += (e.baseY - e.y) * Math.min(1, dt * (e.st > 0.8 ? 3 : 0));
    } else if (e.state === 'volley') {
      e.y = e.baseY + Math.sin(e.st * 2) * 12;
      const n = rage ? 5 : 3;
      if (e.st > 0.35 * (e.shots + 1) && e.shots < n) {
        e.shots++;
        shoot(e, P.x + (rnd() - 0.5) * 220, P.y - 30, 1);
        sfx('dash');
      }
      if (e.st > 0.35 * n + 0.6) { e.state = 'float'; e.st = 0; }
    } else if (e.state === 'summon') {
      if (e.st > 0.6 && !e.summoned) {
        e.summoned = true;
        spawn('wisp', world.minX + 60, { green: true });
        spawn('wisp', world.maxX - 60, { green: true });
        sfx('roar');
      }
      if (e.st > 1.2) { e.summoned = false; e.state = 'float'; e.st = 0; }
    }
  },

  pride(e, dt, { P, dx, dist, pb, box, overlap, world }) {
    if (e.state === 'idle') {
      if (e.st > 1) { e.state = 'charge'; e.st = 0; e.vx = Math.sign(dx) * 780; e.face = Math.sign(dx); e.hitDone = false; sfx('dash'); }
    } else if (e.state === 'charge') {
      if (e.st % 0.05 < dt) e.fakes.push({ x: e.x, a: 0.5 });
      if (!e.hitDone && overlap(box(e), pb)) e.hitDone = P.hurt(1, e.x, world);
      if (e.st > 0.75) { e.state = 'tired'; e.st = 0; e.vx = 0; }
    } else if (e.state === 'tired') {
      if (e.st > 1.4) { e.state = 'idle'; e.st = 0; }
    }
    e.fakes.forEach((f) => (f.a -= dt * 1.6));
    e.fakes = e.fakes.filter((f) => f.a > 0);
  },

  doubt(e, dt, { P, dist, pb, box, overlap, world }) {
    if (e.state === 'idle') {
      if (e.st > 0.9) { e.state = 'vanish'; e.st = 0; }
    } else if (e.state === 'vanish') {
      e.alpha = Math.max(0.05, 1 - e.st / 0.35);
      if (e.st > 0.45) {
        const side = rnd() < 0.7 ? -P.face : P.face;
        e.x = Math.max(world.minX + 40, Math.min(world.maxX - 40, P.x + side * 150));
        e.state = 'windup'; e.st = 0; e.alpha = 1; e.feint = rnd() < 0.35;
        // ecos falsos ao redor
        e.fakes = [{ x: P.x - side * 190, a: 0.7 }, { x: P.x + side * 330, a: 0.5 }];
      }
    } else if (e.state === 'windup') {
      if (e.st > 0.5) {
        if (e.feint) { e.state = 'vanish'; e.st = 0; e.feint = false; }
        else { e.state = 'strike'; e.st = 0; e.hitDone = false; sfx('swing'); world.fx.slash(e.x + e.face * 16, e.y - 72, 86, e.face > 0 ? -2.1 : Math.PI + 2.1, e.face > 0 ? 2.5 : -2.5, 24, { ink: '#2b2520' }); }
      }
    } else if (e.state === 'strike') {
      const b = box(e);
      const reach = { x1: Math.min(b.x1, b.x1 + e.face * 110), x2: Math.max(b.x2, b.x2 + e.face * 110), y1: b.y1, y2: b.y2 };
      if (!e.hitDone && e.st > 0.08 && overlap(reach, pb)) e.hitDone = P.hurt(1, e.x, world);
      if (e.st > 0.7) { e.state = 'idle'; e.st = 0; }
    }
    e.fakes.forEach((f) => (f.a -= dt * 0.9));
    e.fakes = e.fakes.filter((f) => f.a > 0);
  },

  fear(e, dt, { P, dx, dist, pb, world }) {
    // cresce com a distância: quem recua alimenta o medo
    const target = Math.max(0.55, Math.min(2.4, 0.4 + dist / 300));
    e.scale += (target - e.scale) * Math.min(1, dt * 2.2);
    if (e.state === 'idle') {
      if (e.scale < 1.05) e.vx -= Math.sign(dx) * 600 * dt; // pequeno, foge
      e.vx = Math.max(-190, Math.min(190, e.vx));
      if (e.scale > 1.35 && e.st > 1.8) { e.state = 'windup'; e.st = 0; }
    } else if (e.state === 'windup') {
      if (e.st > 0.55) {
        e.state = 'claw'; e.st = 0;
        const r = 110 * e.scale;
        world.fx.slash(e.x + e.face * 20, e.y - 60 * e.scale, r, e.face > 0 ? -1.9 : Math.PI + 1.9, e.face > 0 ? 2.2 : -2.2, 30 * e.scale, { ink: '#0a0806', dur: 0.32 });
        sfx('heavy');
        if (dist < r * 1.5 + 40) P.hurt(1, e.x, world);
      }
    } else if (e.state === 'claw') {
      if (e.st > 0.6) { e.state = 'idle'; e.st = 0; }
    }
  },

  crow(e, dt, { P, dx, dist, world }) {
    const hover = P.y - 230 + Math.sin(e.st * 2 + e.ph) * 18;
    if (e.state === 'fly' || e.state === 'climb') {
      const tx = P.x - Math.sign(dx || 1) * (170 + Math.sin(e.ph) * 40);
      e.vx += Math.sign(tx - e.x) * 700 * dt;
      e.vx = Math.max(-240, Math.min(240, e.vx)) * Math.pow(0.5, dt);
      e.vy = (Math.min(GROUND - 160, hover) - e.y) * 3;
      if (e.state === 'climb' && e.st > 0.6) { e.state = 'fly'; e.st = 0; }
      if (e.state === 'fly' && e.st > 1.6 + (e.ph % 1)) { e.state = 'tell'; e.st = 0; sfx('caw'); }
    } else if (e.state === 'tell') {
      e.vx *= Math.pow(0.02, dt); e.vy = -40;
      if (e.st > 0.45) {
        e.state = 'swoop'; e.st = 0;
        const tx = P.x + P.vx * 0.2, ty = P.y - 40;
        const d = Math.hypot(tx - e.x, ty - e.y) || 1;
        e.vx = ((tx - e.x) / d) * 640; e.vy = ((ty - e.y) / d) * 640;
        e.face = Math.sign(e.vx) || e.face;
      }
    } else if (e.state === 'swoop') {
      if (e.y > GROUND - 24) { e.vy = -200; }
      if (e.st > 0.75) { e.state = 'climb'; e.st = 0; }
    } else if (e.state === 'fall') {
      e.state = 'climb'; e.st = 0;
    }
  },

  lancer(e, dt, { P, dx, dist, pb, box, overlap, world }) {
    if (e.state === 'idle' || e.state === 'guard') {
      e.state = 'guard';
      const want = 190;
      if (dist > want + 40) e.vx += Math.sign(dx) * 600 * dt;
      else if (dist < want - 60) e.vx -= Math.sign(dx) * 400 * dt;
      e.vx = Math.max(-130, Math.min(130, e.vx));
      if (e.st > 1.3 + (e.ph % 1) * 0.8 && dist < 300) { e.state = 'windup'; e.st = 0; }
    } else if (e.state === 'windup') {
      if (e.st > 0.55) { e.state = 'thrust'; e.st = 0; e.vx = e.face * 640; e.hitDone = false; sfx('swing'); }
    } else if (e.state === 'thrust') {
      const b = box(e);
      const reach = { x1: Math.min(b.x1, b.x1 + e.face * 150), x2: Math.max(b.x2, b.x2 + e.face * 150), y1: b.y1 + 40, y2: b.y2 - 30 };
      if (!e.hitDone && overlap(reach, pb)) e.hitDone = P.hurt(1, e.x, world);
      if (e.st > 0.26) { e.state = 'recover'; e.st = 0; e.vx *= 0.15; }
    } else if (e.state === 'recover') {
      if (e.st > 0.85) { e.state = 'guard'; e.st = 0; }
    } else if (e.state === 'broken') {
      if (e.st > 0.4) { e.state = 'recover'; e.st = 0.2; }
    }
  },

  guardian(e, dt, { P, dx, dist, pb, box, overlap, world }) {
    const rage = e.hp < e.maxHp / 2;
    const s = e.scale;
    if (e.state === 'intro') { if (e.st > 1.2 && !e.hold) { e.state = 'idle'; e.st = 0; } return; }
    if (e.state === 'idle') {
      if (dist > 240) e.vx += Math.sign(dx) * 500 * dt;
      e.vx = Math.max(-110, Math.min(110, e.vx));
      if (e.st > (rage ? 0.7 : 1.1)) {
        const r = rnd();
        e.state = dist > 330 ? (r < 0.5 ? 'slamUp' : 'windup') : r < 0.4 ? 'windup' : r < 0.7 ? 'spinUp' : 'slamUp';
        e.st = 0; e.hitDone = false;
        if (e.state === 'slamUp') { e.vy = -1000; e.vx = Math.sign(dx) * Math.min(520, dist * 1.4); sfx('roar'); }
      }
    } else if (e.state === 'windup') {
      if (e.st > (rage ? 0.45 : 0.6)) { e.state = 'thrust'; e.st = 0; e.vx = e.face * 820; sfx('heavy'); }
    } else if (e.state === 'thrust') {
      const b = box(e);
      const reach = { x1: Math.min(b.x1, b.x1 + e.face * 140 * s), x2: Math.max(b.x2, b.x2 + e.face * 140 * s), y1: e.y - 150 * s, y2: e.y - 60 * s };
      if (!e.hitDone && overlap(reach, pb)) e.hitDone = P.hurt(1, e.x, world);
      if (e.st > 0.32) { e.state = 'recover'; e.st = 0; e.vx *= 0.1; }
    } else if (e.state === 'slamUp') {
      if (e.vy > 0) { e.state = 'slam'; e.st = 0; }
    } else if (e.state === 'slam') {
      if (e.y >= GROUND) {
        e.state = 'recover'; e.st = -0.2; e.vx = 0;
        world.fx.ring(e.x, GROUND, 300, 'rgba(16,13,10,.85)', 16);
        world.fx.dust(e.x, GROUND, 20);
        world.fx.addShake(16);
        sfx('smash');
        world.enemies.wave(e.x, 520, 0.7);
        if (Math.abs(P.x - e.x) < 120 && P.y > GROUND - 60) P.hurt(1, e.x, world);
      }
    } else if (e.state === 'spinUp') {
      e.vx *= Math.pow(0.05, dt);
      if (e.st > 0.5) { e.state = 'spin'; e.st = 0; sfx('whirl'); }
    } else if (e.state === 'spin') {
      e.vx = Math.sign(dx) * 160;
      if (e.st % 0.25 < dt) sfx('swing');
      if (Math.abs(dx) < 175 * s * 0.75 && P.y > GROUND - 150 && e.st % 0.25 < dt) P.hurt(1, e.x, world);
      if (e.st > 1.2) { e.state = 'recover'; e.st = 0; }
    } else if (e.state === 'recover') {
      if (e.st > (rage ? 0.7 : 1.0)) { e.state = 'idle'; e.st = 0; }
    } else if (e.state === 'stagger') {
      e.vx *= Math.pow(0.05, dt);
      if (e.st > 1.1) { e.state = 'idle'; e.st = 0; }
    }
  },
};

// ---------- desenho ----------
function flashInk(e, base) { return e.flash > 0 ? '#f7f2e6' : base; }

function blob(ctx, x, y, r, t, ph, n = 7) {
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const k = 1 + 0.12 * Math.sin(a * 3 + t * 4 + ph) + 0.08 * Math.sin(a * n - t * 3);
    const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k * 0.95;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}

function eyes(ctx, x, y, face, color = '#f7f2e6', s = 1) {
  ctx.fillStyle = color;
  for (const o of [-7, 7]) {
    ctx.beginPath();
    ctx.ellipse(x + o * s + face * 4, y, 4 * s, 2 * s, face * -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

const DRAW = {
  wisp(ctx, e, t) {
    ctx.globalAlpha = e.alpha;
    const ink = flashInk(e, e.green ? '#2f6e12' : '#120f0b');
    const sq = 1 + Math.min(0.25, Math.abs(e.vy) / 1600);
    ctx.save();
    ctx.translate(e.x, e.y - 28);
    ctx.scale(1 / sq, sq);
    ctx.fillStyle = ink;
    blob(ctx, 0, 0, 27, t, e.ph);
    ctx.fill();
    // gotas satélite
    for (let i = 0; i < 4; i++) {
      const a = t * 2 + i * 1.6 + e.ph;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 36, Math.sin(a) * 16 - 6, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    eyes(ctx, e.x, e.y - 34, e.face, e.green ? '#c8ff7a' : '#f7f2e6');
    ctx.globalAlpha = 1;
  },

  shade(ctx, e, t) {
    ctx.globalAlpha = e.alpha;
    const ink = flashInk(e, '#14110d');
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(e.face, 1);
    const lean = e.state === 'windup' ? -0.18 : e.state === 'lunge' ? 0.3 : e.state === 'stagger' ? -0.3 : 0;
    ctx.rotate(lean);
    ctx.fillStyle = ink;
    // manto rasgado com capuz
    ctx.beginPath();
    ctx.moveTo(0, -150);
    ctx.quadraticCurveTo(-26, -120, -30, -60);
    for (let i = 0; i < 5; i++) ctx.lineTo(-30 + i * 14 + 4, -6 + (i % 2) * 14 + Math.sin(t * 6 + i) * 3);
    ctx.lineTo(32, -4);
    ctx.quadraticCurveTo(26, -110, 0, -150);
    ctx.fill();
    // máscara pálida
    ctx.fillStyle = '#efe6d2';
    ctx.beginPath(); ctx.ellipse(8, -118, 10, 13, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14110d';
    ctx.fillRect(4, -121, 9, 2.5);
    // lâmina curva
    const a = e.state === 'windup' ? -2.3 : e.state === 'lunge' ? 0.2 : -0.6;
    ctx.save();
    ctx.translate(18, -80);
    ctx.rotate(a);
    ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -10, 78, 6); ctx.stroke();
    ctx.strokeStyle = '#f7f2e6'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(12, -2); ctx.quadraticCurveTo(42, -10, 74, 4); ctx.stroke();
    if (e.state === 'windup') {
      // brilho de aviso na ponta da lâmina
      const g = Math.min(1, e.st / 0.5);
      ctx.fillStyle = `rgba(255, 250, 230, ${g})`;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 4 : 16 * g, ang = (i / 8) * Math.PI * 2;
        ctx.lineTo(76 + Math.cos(ang) * r, 4 + Math.sin(ang) * r);
      }
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    ctx.globalAlpha = 1;
  },

  crawler(ctx, e, t) {
    ctx.globalAlpha = e.alpha;
    const swell = e.state === 'windup' ? 1 + e.st * 0.5 : 1;
    ctx.save();
    ctx.translate(e.x, e.y);
    // perninhas de névoa
    ctx.strokeStyle = '#1d3d0c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const x0 = -36 + i * 14, k = Math.sin(t * 10 + i * 1.3) * 6;
      ctx.beginPath(); ctx.moveTo(x0, -20); ctx.quadraticCurveTo(x0 - 6 + k, -6, x0 + k, 0); ctx.stroke();
    }
    ctx.fillStyle = flashInk(e, '#4caf1e');
    blob(ctx, 0, -34, 40 * swell, t, e.ph, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(12, 30, 6, 0.75)';
    blob(ctx, 0, -30, 22 * swell, t * 1.3, e.ph + 2, 4);
    ctx.fill();
    ctx.restore();
    eyes(ctx, e.x, e.y - 40, e.face, '#eaffc9', 1.1);
    ctx.globalAlpha = 1;
  },

  boss(ctx, e, t) {
    ctx.save();
    ctx.globalAlpha = e.alpha;
    // sombra no chão (avisa onde vai cair)
    const lift = Math.max(0, (GROUND - 40 - e.y) / 300);
    ctx.fillStyle = `rgba(20, 40, 10, ${0.25 + lift * 0.35})`;
    ctx.beginPath(); ctx.ellipse(e.x, GROUND + 4, 120 + lift * 40, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(e.x, e.y - 120);
    const pulse = 1 + Math.sin(t * 3) * 0.04;
    const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 240);
    glow.addColorStop(0, 'rgba(142, 224, 58, 0.45)');
    glow.addColorStop(1, 'rgba(142, 224, 58, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, 240, 0, Math.PI * 2); ctx.fill();
    const lobes = [[-70, 20, 80], [60, 30, 90], [0, -50, 95], [-30, 70, 70], [80, -40, 60], [-90, -40, 55]];
    for (const [x, y, r] of lobes) {
      ctx.fillStyle = flashInk(e, '#8ee03a');
      blob(ctx, x * pulse, y * pulse, r, t * 0.8, x * 0.1, 5);
      ctx.fill();
    }
    ctx.fillStyle = '#2f7a0e';
    for (const [x, y, r] of lobes.slice(0, 4)) { blob(ctx, x * 0.8, y * 0.8 + 10, r * 0.55, t, y, 4); ctx.fill(); }
    // núcleo escuro com olhos e boca que engole lanternas
    ctx.fillStyle = '#0b0907';
    blob(ctx, 0, 10, 62, t * 1.2, 1, 6);
    ctx.fill();
    // olhos oblíquos e uma bocarra de dentes tortos que abre e fecha
    ctx.fillStyle = '#eaffc9';
    for (const o of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(o * 8 + e.face * 6, -2);
      ctx.lineTo(o * 34 + e.face * 6, -18);
      ctx.lineTo(o * 30 + e.face * 6, -4);
      ctx.closePath(); ctx.fill();
    }
    const open = 10 + Math.abs(Math.sin(t * 2.4)) * 10;
    ctx.fillStyle = '#8ee03a';
    ctx.beginPath();
    ctx.moveTo(-30, 26);
    for (let i = 0; i <= 6; i++) ctx.lineTo(-30 + i * 10, 26 + (i % 2 ? 8 : 0));
    for (let i = 6; i >= 0; i--) ctx.lineTo(-30 + i * 10, 26 + open + (i % 2 ? 0 : -7));
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  },

  pride: shadowSelf,
  doubt: shadowSelf,
  fear: shadowSelf,
  crow: drawCrow,
  lancer: (ctx, e, t) => drawLancer(ctx, e, t, 1),
  guardian: (ctx, e, t) => {
    if (e.state === 'intro') e.alpha = Math.min(1, e.st / 0.8);
    drawLancer(ctx, e, t, e.scale);
  },
};

function shadowPose(e, t) {
  if (e.state === 'charge') return runPose(t * 16, 1);
  if (e.state === 'tired') return { ...POSE.bow, tilt: 0.5 + Math.sin(t * 3) * 0.05 };
  if (e.state === 'windup') return { ...POSE.stance, tilt: -0.15, px: 2, py: -48, sa: -2.4, gp: -0.75, g2: -0.95 };
  if (e.state === 'strike' || e.state === 'claw') return { ...POSE.stance, tilt: 0.42, px: 30, py: -26, sa: 0.5, gp: -0.7, g2: -0.9, f1: 0.95, f2: 0.2, b1: -0.85, b2: -0.6 };
  if (Math.abs(e.vx) > 40) return runPose(t * 9, 0.6);
  return POSE.stance;
}

function shadowSelf(ctx, e, t) {
  const pose = shadowPose(e, t);
  for (const f of e.fakes) {
    ctx.globalAlpha = f.a * 0.5;
    figure(ctx, pose, { x: f.x, y: e.y, face: e.face, ink: '#2b2520', back: '#3a3128', sash: '#3a2a22', accent: '#3a3128', eyes: '#b8322a' });
  }
  ctx.globalAlpha = e.alpha;
  figure(ctx, pose, {
    x: e.x, y: e.y, face: e.face, ink: flashInk(e, '#0a0806'), back: '#221c16', sash: '#4a1a12', accent: '#5b4a3a',
    eyes: '#d23a2e', scale: e.type === 'fear' ? e.scale : 1, ground: GROUND, beads: '#5b4a3a', staffInk: '#0a0806', capColor: '#5b4a3a', bristle: '#2e2721', bristleDark: '#16120e', hairLight: 'rgba(110,100,90,.4)', hairDark: 'rgba(10,8,6,.6)',
  });
  if (e.type === 'pride' && e.state === 'tired') {
    ctx.fillStyle = '#f7f2e6';
    ctx.font = '600 22px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.fillText('…', e.x, e.y - 150);
  }
  ctx.globalAlpha = 1;
}

// corvo de tinta: corpo num traço grosso, asas de penas abertas em dedos, cauda em leque
function drawCrow(ctx, e, t) {
  ctx.save();
  ctx.globalAlpha = e.alpha;
  ctx.translate(e.x, e.y - 22);
  ctx.scale(e.face * 1.05, 1.05);
  const swoop = e.state === 'swoop', stunned = e.stun > 0;
  const ph = t * (e.state === 'tell' ? 16 : 9) + e.ph;
  const f = swoop ? -0.15 : stunned ? Math.sin(t * 30) * 0.7 : Math.sin(ph) > 0 ? Math.sin(ph) : Math.sin(ph) * 0.7;
  ctx.rotate(swoop ? Math.atan2(e.vy, Math.abs(e.vx)) * 0.8 : stunned ? 0.7 : Math.sin(ph) * 0.05);
  const ink = flashInk(e, '#100d0a');
  wing(ctx, 0, -4, f * 0.9, { fill: e.flash > 0 ? '#f7f2e6' : '#3a332a', tip: '#2a241d', len: swoop ? 40 : 52, fold: swoop ? 0.6 : 0, fw: 6, spread: 0.5 });
  // cauda
  for (const a of [-0.25, 0, 0.25]) stroke(ctx, [[-12, 0], [-24, a * 10], [-36, a * 22 + 1]], 8, { taper: [0.4, 0.35], color: ink });
  // corpo e cabeça
  stroke(ctx, [[-18, 1], [-2, 0], [12, -3]], 19, { taper: [0.6, 0.35], bulge: 0.2, color: ink });
  dab(ctx, 17, -6, 8.5, 7, -0.15, ink);
  stroke(ctx, [[22, -6], [29, -4], [36, -1]], 5.5, { taper: [0.1, 1], color: ink });
  ctx.fillStyle = e.state === 'tell' ? '#f2c318' : 'rgba(247,242,230,.9)';
  dab(ctx, 19, -8, e.state === 'tell' ? 2.6 : 1.8, 1.3, 0);
  // brilho do pincel no dorso
  stroke(ctx, [[-10, -6], [2, -8], [10, -8]], 1.4, { taper: [0.8, 0.8], color: 'rgba(247,242,230,.4)' });
  wing(ctx, -2, -5, f, { fill: ink, tip: ink, len: swoop ? 44 : 58, fold: swoop ? 0.6 : 0, fw: 6.5, spread: 0.55, line: 'rgba(247,242,230,.25)' });
  ctx.restore();
  ctx.globalAlpha = 1;
}

// guarda: chapéu cônico de palha, túnica de placas, lança com borla vermelha e escudo de vime.
// A mão de trás segura a lança; a da frente segura o escudo (o Guardião usa as duas na lança).
function spearGrip(e, t) {
  const st = e.state;
  if (e.stun > 0 || st === 'broken' || st === 'stagger') return { g: [-6, -84], a: -0.9, front: 'free' };
  if (st === 'windup') return { g: [-28, -94], a: -0.08, front: 'spear' };
  if (st === 'thrust') return { g: [30, -90], a: 0, front: 'spear' };
  if (st === 'recover') return { g: [2, -80], a: 0.42, front: 'shield-low' };
  if (st === 'slamUp') return { g: [-4, -126], a: -1.75, front: 'spear' };
  if (st === 'slam') return { g: [16, -104], a: 1.05, front: 'spear' };
  if (st === 'spinUp') return { g: [4, -98], a: -0.9, front: 'spear' };
  if (st === 'spin') return { g: [8, -94], a: t * 22, front: 'spear' };
  if (st === 'intro') return { g: [10, -110], a: -1.45, front: 'spear' };
  return { g: [4, -92], a: 0.06, front: 'shield' };
}

function drawLancer(ctx, e, t, s = 1) {
  ctx.save();
  ctx.globalAlpha = e.alpha;
  ctx.translate(e.x, e.y);
  // sombra
  ctx.globalAlpha *= 0.25;
  stroke(ctx, [[-34 * s, 3], [0, 4], [34 * s, 3]], 8 * s, { taper: [0.9, 0.9], color: '#0a0805' });
  ctx.globalAlpha = e.alpha;
  ctx.scale(e.face * s, s);
  const ink = flashInk(e, '#15120e'), back = flashInk(e, '#2a241c');
  const st = e.state, isG = e.type === 'guardian';
  const lean = st === 'windup' ? -0.12 : st === 'thrust' ? 0.28 : st === 'broken' || e.stun > 0 ? -0.26 : st === 'slam' ? 0.2 : 0.04;
  const walk = Math.abs(e.vx) > 30 && e.y >= GROUND ? Math.sin(t * 10 + e.ph) : 0;
  if (e.down > 0 && e.stun > 0 && e.y >= GROUND - 2) ctx.rotate(-1.2);
  // pernas
  stroke(ctx, [[-5, -58], [-8 - walk * 8, -30], [-10 - walk * 14, 0]], 10, { taper: [0.05, 0.35], color: back });
  stroke(ctx, [[5, -58], [8 + walk * 8, -30], [10 + walk * 14, 0]], 10.5, { taper: [0.05, 0.35], color: ink });
  dab(ctx, -6 - walk * 14, -2, 8, 3, 0, back); dab(ctx, 14 + walk * 14, -2, 8, 3, 0, ink);
  ctx.rotate(lean);
  const G = spearGrip(e, t), d = [Math.cos(G.a), Math.sin(G.a)];
  const shB = [-4, -110], shF = [6, -110];
  const rear = G.g, fore = [G.g[0] + d[0] * 44, G.g[1] + d[1] * 44];
  // braço de trás (segura a lança)
  const [eb, hb] = ik(shB, rear, 24, 24);
  stroke(ctx, [shB, eb, hb], 10, { taper: [0.1, 0.25], width: (u) => 1 - 0.25 * u, color: back });
  // túnica de placas com barra rasgada
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(-18, -118);
  ctx.quadraticCurveTo(2, -124, 20, -118);
  ctx.quadraticCurveTo(26, -84, 30, -40);
  for (let i = 0; i <= 5; i++) ctx.quadraticCurveTo(28 - i * 11 + 4, -30 + (i % 2) * 6 + Math.sin(t * 5 + i) * 2, 28 - i * 11 - 2, -38 + (i % 2 ? 0 : 4));
  ctx.quadraticCurveTo(-26, -84, -18, -118);
  ctx.fill();
  ctx.globalAlpha *= 0.3;
  for (let i = 0; i < 3; i++) stroke(ctx, [[-16, -100 + i * 16], [3, -96 + i * 16], [22, -100 + i * 16]], 1.6, { taper: [0.8, 0.8], color: '#f7f2e6' });
  ctx.globalAlpha = e.alpha;
  // cinto
  stroke(ctx, [[-22, -62], [2, -60], [26, -62]], 5, { taper: [0.3, 0.3], color: isG ? '#7a2418' : '#3b2f22' });
  // cabeça e chapéu cônico em duas pinceladas
  ctx.fillStyle = ink;
  ctx.beginPath(); ctx.ellipse(3, -128, 9, 9.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-36, -127);
  ctx.quadraticCurveTo(-12, -142, 2, -160);
  ctx.quadraticCurveTo(16, -142, 40, -126);
  ctx.quadraticCurveTo(2, -121, -36, -127);
  ctx.fill();
  ctx.globalAlpha *= 0.45;
  stroke(ctx, [[-28, -128], [2, -126], [32, -127]], 1.6, { taper: [0.8, 0.8], color: '#d8c79f' });
  stroke(ctx, [[0, -156], [-10, -142], [-22, -132]], 1.4, { taper: [0.6, 0.9], color: '#d8c79f' });
  ctx.globalAlpha = e.alpha;
  dab(ctx, 10, -127, 3.4, 1.4, 0, st === 'windup' || st === 'spinUp' ? '#f2c318' : '#d23a2e');
  if (isG) dab(ctx, 3, -136, 9, 2.4, 0, '#b8322a');
  // lança: haste de madeira, lâmina de aço em aguada, borla vermelha
  const butt = [rear[0] - d[0] * 60, rear[1] - d[1] * 60], tip = [rear[0] + d[0] * 160, rear[1] + d[1] * 160];
  stroke(ctx, [butt, tip], 5, { taper: [0.2, 0.1], color: '#2a1e12', steps: 2 });
  const bl = [tip[0] + d[0] * 30, tip[1] + d[1] * 30];
  ctx.fillStyle = '#cfc6b2';
  ctx.beginPath();
  ctx.moveTo(tip[0] - d[1] * 6, tip[1] + d[0] * 6);
  ctx.quadraticCurveTo(tip[0] + d[0] * 16 - d[1] * 5, tip[1] + d[1] * 16 + d[0] * 5, bl[0], bl[1]);
  ctx.quadraticCurveTo(tip[0] + d[0] * 16 + d[1] * 5, tip[1] + d[1] * 16 - d[0] * 5, tip[0] + d[1] * 6, tip[1] - d[0] * 6);
  ctx.closePath(); ctx.fill();
  stroke(ctx, [tip, bl], 1.6, { taper: [0.3, 1], color: '#16130f', steps: 2 });
  const tq = [tip[0] - d[0] * 4, tip[1] - d[1] * 4];
  for (let i = 0; i < 3; i++) stroke(ctx, [tq, [tq[0] - d[0] * 6 + i * 2, tq[1] + 10 + Math.sin(t * 8 + i) * 3], [tq[0] - d[0] * 12 + i * 3 + Math.sin(t * 6 + i) * 3, tq[1] + 20 + i * 2]], 3, { taper: [0.3, 0.9], color: '#b8322a' });
  if (st === 'windup' || st === 'spinUp') {
    const g = Math.min(1, e.st / 0.45);
    ctx.fillStyle = `rgba(255,250,230,${g})`;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? 4 : 18 * g, a = (i / 8) * Math.PI * 2; ctx.lineTo(bl[0] + Math.cos(a) * r, bl[1] + Math.sin(a) * r); }
    ctx.fill();
  }
  dab(ctx, rear[0], rear[1], 5, 3.6, G.a + Math.PI / 2, back);
  // braço da frente: na lança ou no escudo
  let hand;
  if (isG || G.front === 'spear') hand = fore;
  else if (G.front === 'shield') hand = [28, -88];
  else if (G.front === 'shield-low') hand = [14, -70];
  else hand = [-2, -66];
  const [ef, hf] = ik(shF, hand, 24, 24);
  stroke(ctx, [shF, ef, hf], 10.5, { taper: [0.1, 0.25], width: (u) => 1 - 0.25 * u, color: ink });
  dab(ctx, hf[0], hf[1], 5, 3.8, isG || G.front === 'spear' ? G.a + Math.PI / 2 : 0, ink);
  if (!isG && G.front !== 'spear') {
    // escudo de vime preso no antebraço: aguada marrom com espiral de fibras
    const up = G.front === 'shield';
    const cx = hf[0] + (up ? 6 : 2), cy = hf[1] - 2;
    ctx.fillStyle = flashInk(e, '#4a3a28');
    ctx.beginPath(); ctx.ellipse(cx, cy, up ? 11 : 8, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha *= 0.55;
    for (let i = 1; i < 4; i++) { ctx.strokeStyle = up ? '#c79a3a' : '#7a6448'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(cx, cy, (up ? 11 : 8) * i / 4, 30 * i / 4, 0, 0.3, Math.PI * 2 - 0.3); ctx.stroke(); }
    ctx.globalAlpha = e.alpha;
  }
  if (isG && st === 'spin') {
    ctx.globalAlpha *= 0.3;
    stroke(ctx, Array.from({ length: 13 }, (_, i) => [rear[0] + Math.cos(G.a - i * 0.35) * 150, rear[1] + Math.sin(G.a - i * 0.35) * 150]), 16, { taper: [0.95, 0.1], color: '#16130f' });
    ctx.globalAlpha = e.alpha;
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// manchas de tinta presas ao corpo: borrão, gotas em volta e um escorrido que desce
function drawMarks(ctx, e) {
  if (!e.marks.length) return;
  const sy = e.type === 'crow' ? 1 : 1;
  for (const m of e.marks) {
    const k = Math.min(1, m.life / 2.2);
    ctx.globalAlpha = e.alpha * 0.88 * k;
    const x = e.x + m.lx * e.face, y = e.y + m.ly * sy;
    const r = m.r * (0.85 + 0.15 * k);
    dab(ctx, x, y, r, r * 0.7, m.a, m.color);
    dab(ctx, x + Math.cos(m.a + 1.7) * r * 0.6, y + Math.sin(m.a + 1.7) * r * 0.5, r * 0.55, r * 0.42, m.a + 1, m.color);
    for (let i = 0; i < 3; i++) {
      const a = m.seed + i * 2.1, d = r * (1.3 + (i % 2) * 0.5);
      dab(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, r * 0.2, r * 0.16, a, m.color);
    }
    const drip = r * (1 + (1 - k) * 1.6);
    stroke(ctx, [[x, y], [x + 1, y + drip * 0.6], [x, y + drip]], r * 0.35, { taper: [0.2, 0.6], color: m.color, steps: 3 });
  }
  ctx.globalAlpha = 1;
}

function drawWave(ctx, w, t) {
  const k = Math.min(1, w.t / w.dur), r = w.r * k;
  ctx.save();
  ctx.globalAlpha = 1 - k * 0.7;
  ctx.fillStyle = '#100d0a';
  for (const side of [-1, 1]) {
    const x = w.x + side * r;
    ctx.beginPath();
    ctx.moveTo(x - 26, GROUND + 4);
    ctx.quadraticCurveTo(x - side * 6, GROUND - 46 * (1 - k * 0.5), x + side * 18, GROUND + 4);
    ctx.fill();
  }
  ctx.restore();
}

function drawOrb(ctx, o, t) {
  const g = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, o.r * 2);
  g.addColorStop(0, 'rgba(234, 255, 201, 0.95)');
  g.addColorStop(0.35, 'rgba(142, 224, 58, 0.85)');
  g.addColorStop(1, 'rgba(76, 175, 30, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 2, 0, Math.PI * 2); ctx.fill();
}
