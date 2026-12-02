// Inimigos. Todos são "tinta viva":
//  wisp     — borrão de tinta que pula até o andarilho (verde na Névoa)
//  shade    — sombra mascarada; avisa o golpe com um brilho na lâmina, depois avança
//  crawler  — rastejante verde que cospe névoa em arco, de longe
//  boss     — O Esquecimento: massa de névoa verde que esmaga, cospe e chama borrões
//  pride / doubt / fear — as sombras do próprio andarilho (cap. IV): Orgulho investe e não
//  sente golpes enquanto corre; Dúvida some e reaparece pelas costas (às vezes finge);
//  Medo cresce quando você recua e encolhe quando você avança.
import { GROUND, drawFigure } from './player.js';
import { sfx } from '../sfx.js';

const NAMES = { pride: 'Orgulho', doubt: 'Dúvida', fear: 'Medo', boss: 'O Esquecimento' };
const BASE = {
  wisp: { hp: 2, w: 56, h: 60 },
  shade: { hp: 4, w: 60, h: 150 },
  crawler: { hp: 3, w: 90, h: 64 },
  boss: { hp: 34, w: 230, h: 240 },
  pride: { hp: 6, w: 56, h: 125 },
  doubt: { hp: 6, w: 56, h: 125 },
  fear: { hp: 6, w: 56, h: 125 },
};
const rnd = Math.random;

export function createEnemies(fx) {
  const list = [], orbs = [];

  function spawn(type, x, opts = {}) {
    const b = BASE[type];
    const e = {
      type, x, y: GROUND, vx: 0, vy: 0, face: -1, hp: b.hp, maxHp: b.hp, w: b.w, h: b.h,
      state: type === 'boss' ? 'rise' : 'enter', st: 0, flash: 0, ph: rnd() * 6, touchCd: 0,
      green: opts.green, name: NAMES[type], scale: 1, alpha: 1, fakes: [],
    };
    if (type === 'boss') { e.y = GROUND - 40; e.baseY = GROUND - 40; e.alpha = 0; }
    list.push(e);
    return e;
  }

  const box = (e) => {
    const s = e.type === 'fear' ? e.scale : 1;
    return { x1: e.x - (e.w * s) / 2, x2: e.x + (e.w * s) / 2, y1: e.y - e.h * s, y2: e.y };
  };
  const overlap = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;

  function damage(e, dmg, knock, heavy) {
    if (e.state === 'dying' || e.state === 'gone') return false;
    // Orgulho correndo e Dúvida sumida não sentem o golpe
    if ((e.type === 'pride' && e.state === 'charge') || (e.type === 'doubt' && e.state === 'vanish') || e.state === 'rise') {
      fx.ring(e.x, e.y - 70, 50, 'rgba(247,242,230,.9)', 4);
      return false;
    }
    e.hp -= dmg;
    e.flash = 0.14;
    if (e.type !== 'boss') {
      e.vx = knock * (e.type === 'fear' ? 0.6 : 1);
      if (heavy) { e.vy = -340; }
      if (e.type === 'shade' && e.state === 'windup' && heavy) { e.state = 'stagger'; e.st = 0; }
      if (e.type === 'shade' && e.state !== 'lunge' && !heavy && e.state !== 'windup') { e.state = 'stagger'; e.st = 0; }
    }
    const ink = e.green ? '#3f8f17' : '#100d0a';
    fx.splat(e.x, e.y - e.h * 0.5 * (e.type === 'fear' ? e.scale : 1), heavy ? 14 : 8, ink, heavy ? 1 : 0.7);
    sfx('hit');
    if (e.hp <= 0) {
      e.state = 'dying'; e.st = 0;
      fx.splat(e.x, e.y - e.h * 0.5, e.type === 'boss' ? 60 : 22, ink, e.type === 'boss' ? 1.6 : 1.1);
      fx.seal(e.x, e.y - e.h - 30, e.name && e.type !== 'boss' ? '放' : e.type === 'boss' ? '明' : '破');
      fx.petalBurst(e.x, e.y - e.h * 0.5, e.type === 'boss' ? 30 : 8);
      fx.addShake(e.type === 'boss' ? 18 : 6);
      fx.hitStop(e.type === 'boss' ? 0.35 : 0.1);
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
    for (const e of list) {
      e.st += dt;
      e.flash = Math.max(0, e.flash - dt);
      e.touchCd = Math.max(0, e.touchCd - dt);
      const dx = P.x - e.x, dist = Math.abs(dx);
      if (e.state === 'dying') { e.alpha = Math.max(0, 1 - e.st / 0.7); if (e.st > 0.7) e.state = 'gone'; continue; }
      if (e.state === 'enter') { e.alpha = Math.min(1, e.st / 0.4); if (e.st > 0.4) { e.state = 'idle'; e.st = 0; } }
      if (e.state !== 'lunge' && e.state !== 'charge') e.face = Math.sign(dx) || e.face;

      AI[e.type](e, dt, { P, dx, dist, pb, world, shoot, box, overlap, spawn });

      // física comum (o chefe flutua por conta própria)
      if (e.type !== 'boss') {
        e.vy += 2000 * dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        if (e.y >= GROUND) { e.y = GROUND; e.vy = 0; }
        if (e.type !== 'pride' || e.state !== 'charge') e.vx *= Math.pow(0.004, dt);
        e.x = Math.max(world.minX + 30, Math.min(world.maxX - 30, e.x));
      }
      // encostar dói (borrões e rastejantes)
      if ((e.type === 'wisp' || e.type === 'crawler') && e.touchCd <= 0 && overlap(box(e), pb)) {
        if (P.hurt(1, e.x)) e.touchCd = 1;
      }
    }
    for (let i = list.length - 1; i >= 0; i--) if (list[i].state === 'gone') list.splice(i, 1);

    for (const o of orbs) {
      o.vy += 1400 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.life -= dt;
      if (Math.hypot(o.x - P.x, o.y - (P.y - 60)) < o.r + 26) { P.hurt(1, o.x); o.life = 0; fx.splat(o.x, o.y, 10, '#4caf1e', 0.6); }
      else if (o.y > GROUND) { o.life = 0; fx.splat(o.x, GROUND - 4, 12, '#4caf1e', 0.8); fx.ring(o.x, GROUND, 70, 'rgba(110,200,40,.8)', 6); }
    }
    for (let i = orbs.length - 1; i >= 0; i--) if (orbs[i].life <= 0) orbs.splice(i, 1);
  }

  return {
    list, orbs, spawn, update,
    alive: () => list.filter((e) => e.state !== 'dying' && e.state !== 'gone').length,
    hit(rect, dmg, knock, heavy) {
      let n = 0;
      for (const e of list) if (overlap(box(e), rect) && damage(e, dmg, knock, heavy)) n++;
      return n;
    },
    burst(x, y, r) {
      let n = 0;
      for (const e of list) if (Math.abs(e.x - x) < r && damage(e, 3, Math.sign(e.x - x) * 700, true)) n++;
      orbs.length = 0;
      return n;
    },
    boss: () => list.find((e) => e.type === 'boss' && e.state !== 'gone'),
    clear() { list.length = 0; orbs.length = 0; },
    draw(ctx, t) {
      for (const e of list) DRAW[e.type](ctx, e, t);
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

  shade(e, dt, { P, dx, dist, pb, box, overlap }) {
    if (e.state === 'idle') {
      if (dist > 170) e.vx += Math.sign(dx) * 700 * dt, e.vx = Math.max(-160, Math.min(160, e.vx));
      else if (e.st > 0.5) { e.state = 'windup'; e.st = 0; }
    } else if (e.state === 'windup') {
      if (e.st > 0.6) { e.state = 'lunge'; e.st = 0; e.vx = e.face * 720; e.hitDone = false; sfx('swing'); }
    } else if (e.state === 'lunge') {
      const b = box(e);
      const reach = { x1: Math.min(b.x1, b.x1 + e.face * 90), x2: Math.max(b.x2, b.x2 + e.face * 90), y1: b.y1, y2: b.y2 };
      if (!e.hitDone && overlap(reach, pb)) { e.hitDone = P.hurt(1, e.x); }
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
    if (e.state === 'rise') { e.alpha = Math.min(1, e.st / 1.6); if (e.st > 1.8) { e.state = 'float'; e.st = 0; sfx('roar'); world.fx.addShake(10); } return; }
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
        if (dist < 200 && P.y > GROUND - 40) P.hurt(1, e.x);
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

  pride(e, dt, { P, dx, dist, pb, box, overlap }) {
    if (e.state === 'idle') {
      if (e.st > 1) { e.state = 'charge'; e.st = 0; e.vx = Math.sign(dx) * 780; e.face = Math.sign(dx); e.hitDone = false; sfx('dash'); }
    } else if (e.state === 'charge') {
      if (e.st % 0.05 < dt) e.fakes.push({ x: e.x, a: 0.5 });
      if (!e.hitDone && overlap(box(e), pb)) e.hitDone = P.hurt(1, e.x);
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
      if (!e.hitDone && e.st > 0.08 && overlap(reach, pb)) e.hitDone = P.hurt(1, e.x);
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
        if (dist < r * 1.5 + 40) P.hurt(1, e.x);
      }
    } else if (e.state === 'claw') {
      if (e.st > 0.6) { e.state = 'idle'; e.st = 0; }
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
};

function shadowSelf(ctx, e, t) {
  for (const f of e.fakes) {
    ctx.globalAlpha = f.a * 0.5;
    drawFigure(ctx, { x: f.x, y: e.y, face: e.face, ink: '#2b2520', accent: '#3a3128', eyes: '#b8322a' });
  }
  ctx.globalAlpha = e.alpha;
  const lean = e.state === 'charge' ? 0.4 : e.state === 'tired' ? -0.2 + Math.sin(t * 3) * 0.05 : e.state === 'windup' ? -0.15 : 0;
  const staff = e.state === 'charge' ? 0 : e.state === 'windup' ? -2 : null;
  drawFigure(ctx, {
    x: e.x, y: e.y, face: e.face, walk: Math.abs(e.vx) > 30 ? t * 9 : 0, lean, staff,
    ink: flashInk(e, '#0a0806'), accent: '#5b4a3a', eyes: '#d23a2e', scale: e.type === 'fear' ? e.scale : 1,
  });
  if (e.type === 'pride' && e.state === 'tired') {
    ctx.fillStyle = '#f7f2e6';
    ctx.font = '600 22px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.fillText('…', e.x, e.y - 150);
  }
  ctx.globalAlpha = 1;
}

function drawOrb(ctx, o, t) {
  const g = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, o.r * 2);
  g.addColorStop(0, 'rgba(234, 255, 201, 0.95)');
  g.addColorStop(0.35, 'rgba(142, 224, 58, 0.85)');
  g.addColorStop(1, 'rgba(76, 175, 30, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 2, 0, Math.PI * 2); ctx.fill();
}
