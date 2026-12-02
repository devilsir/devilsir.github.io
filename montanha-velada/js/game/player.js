// O andarilho jogável: caminhar, saltar, combo de cajado (3 golpes), esquiva com rastro de
// tinta e o golpe do Fio Dourado (quando a barra enche). drawFigure() desenha a silhueta de
// tinta (chapéu de palha, manto, lenço dourado, cajado) e é reaproveitada pelas sombras do cap. IV.
import { sfx } from '../sfx.js';

export const GROUND = 600;
const SPEED = 330, JUMP = 860, GRAV = 2300;
// golpes: duração, janela ativa, alcance, dano, empurrão, arco do pincel (relativo, olhando à direita)
const ATTACKS = [
  { dur: 0.3, on: [0.07, 0.17], range: 150, dmg: 1, knock: 260, arc: [-2.1, 2.5], r: 86, w: 26, lunge: 160 },
  { dur: 0.3, on: [0.07, 0.17], range: 150, dmg: 1, knock: 260, arc: [0.7, -2.5], r: 92, w: 24, lunge: 170 },
  { dur: 0.46, on: [0.12, 0.26], range: 190, dmg: 2, knock: 620, arc: [-2.7, 4.1], r: 112, w: 34, lunge: 260 },
];

export function createPlayer(fx) {
  const p = {
    x: 200, y: GROUND, vx: 0, vy: 0, face: 1, ground: true,
    hp: 5, maxHp: 5, meter: 0,
    state: 'idle', st: 0, combo: 0, queued: false, hitDone: false,
    inv: 0, dashCd: 0, walk: 0, ghosts: [], scarf: [], control: true,
  };
  for (let i = 0; i < 11; i++) p.scarf.push({ x: p.x - i * 9, y: GROUND - 84 });

  function set(s) { p.state = s; p.st = 0; p.hitDone = false; }

  p.reset = (x) => {
    Object.assign(p, { x, y: GROUND, vx: 0, vy: 0, hp: p.maxHp, inv: 1, state: 'idle', st: 0, ghosts: [] });
    p.scarf.forEach((s, i) => { s.x = x - i * 9; s.y = GROUND - 84; });
  };

  p.hurt = (dmg, fromX) => {
    if (p.inv > 0 || p.state === 'dead' || p.state === 'thread') return false;
    p.hp -= dmg;
    p.vx = Math.sign(p.x - fromX || 1) * 420;
    p.vy = -380; p.ground = false;
    p.inv = 1.1;
    fx.splat(p.x, p.y - 70, 10, '#100d0a', 0.7);
    fx.addShake(9);
    fx.hitStop(0.08);
    sfx('hurt');
    set(p.hp <= 0 ? 'dead' : 'hurt');
    return true;
  };

  p.update = (dt, input, world) => {
    p.st += dt;
    p.inv = Math.max(0, p.inv - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    const dir = p.control ? (input.held.has('right') ? 1 : 0) - (input.held.has('left') ? 1 : 0) : (p.auto ?? 0);
    const free = p.state === 'idle' || p.state === 'run' || p.state === 'jump';

    if (p.state !== 'dead' && p.control) {
      if (input.take('thread') && p.meter >= 1 && p.state !== 'hurt') {
        set('thread'); p.meter = 0; p.inv = 1.2; p.vx = 0;
        sfx('thread');
        world.slowmo(0.35, 0.7);
      } else if (input.take('dash') && p.dashCd <= 0 && p.state !== 'hurt') {
        if (dir) p.face = dir;
        set('dash'); p.inv = Math.max(p.inv, 0.32); p.dashCd = 0.5;
        p.vx = p.face * 980; p.vy = Math.min(p.vy, 0);
        sfx('dash');
      } else if (input.take('attack') && p.state !== 'hurt') {
        if (free) { p.combo = 0; startAttack(); }
        else if (p.state === 'atk' && p.st > ATTACKS[p.combo].dur * 0.35) p.queued = true;
      }
      if (free && input.take('jump') && p.ground) { p.vy = -JUMP; p.ground = false; }
    }

    // movimento por estado (o estado pode ter mudado acima: golpe, esquiva, fio)
    if (p.state === 'idle' || p.state === 'run' || p.state === 'jump') {
      if (dir) p.face = dir;
      const target = dir * SPEED, acc = p.ground ? 4200 : 2600;
      p.vx += Math.sign(target - p.vx) * Math.min(Math.abs(target - p.vx), acc * dt);
      p.state = !p.ground ? 'jump' : Math.abs(p.vx) > 20 ? 'run' : 'idle';
    } else if (p.state === 'atk') {
      const A = ATTACKS[p.combo];
      p.vx *= Math.pow(0.0008, dt);
      if (!p.hitDone && p.st >= A.on[0]) {
        p.hitDone = true;
        const n = world.hit({ x1: Math.min(p.x, p.x + p.face * A.range), x2: Math.max(p.x, p.x + p.face * A.range), y1: p.y - 170, y2: p.y + 10 }, A.dmg, A.knock * p.face, p.combo === 2);
        if (n) { p.meter = Math.min(1, p.meter + 0.1 * n); fx.hitStop(p.combo === 2 ? 0.09 : 0.05); fx.addShake(p.combo === 2 ? 8 : 4); }
        if (world.lantern) world.lantern(p.x + p.face * 80);
      }
      if (p.st >= A.dur) {
        if (p.queued && p.combo < 2) { p.combo++; startAttack(); }
        else { p.combo = 0; set(p.ground ? 'idle' : 'jump'); }
      }
    } else if (p.state === 'dash') {
      if (p.st % 0.04 < dt) p.ghosts.push({ x: p.x, y: p.y, face: p.face, a: 0.5 });
      if (p.st > 0.2) { p.vx *= 0.3; set('idle'); }
    } else if (p.state === 'hurt') {
      p.vx *= Math.pow(0.02, dt);
      if (p.st > 0.38 && p.ground) set('idle');
    } else if (p.state === 'thread') {
      if (!p.hitDone && p.st > 0.18) { p.hitDone = true; world.threadBurst(p.x, p.y); fx.thread(p.x, p.y, 460); fx.addShake(14); }
      if (p.st > 0.95) set('idle');
    } else if (p.state === 'dead') {
      p.vx *= Math.pow(0.05, dt);
    }

    p.vy += GRAV * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.y >= GROUND) { p.y = GROUND; p.vy = 0; p.ground = true; } else p.ground = false;
    p.x = Math.max(world.minX + 30, Math.min(world.maxX - 30, p.x));

    if (p.ground && Math.abs(p.vx) > 30) p.walk += dt * Math.abs(p.vx) / 38;
    p.ghosts.forEach((g) => (g.a -= dt * 1.8));
    p.ghosts = p.ghosts.filter((g) => g.a > 0);
    stepScarf(p.scarf, p.x - p.face * 4, p.y - 86, p.face, p.vx, dt, world.time);
  };

  function startAttack() {
    const A = ATTACKS[p.combo];
    set('atk');
    p.queued = false;
    p.vx = p.face * A.lunge;
    const [a0, sw] = A.arc;
    const [b0, bs] = p.face > 0 ? [a0, sw] : [Math.PI - a0, -sw];
    fx.slash(p.x + p.face * 16, p.y - 72, A.r, b0, bs, A.w, { dur: p.combo === 2 ? 0.34 : 0.26 });
    sfx(p.combo === 2 ? 'heavy' : 'swing');
  }

  p.draw = (ctx, t) => {
    for (const g of p.ghosts) {
      ctx.globalAlpha = g.a * 0.6;
      drawFigure(ctx, { x: g.x, y: g.y, face: g.face, walk: 0, lean: 0.3, ink: '#3a3128', noScarf: true });
    }
    ctx.globalAlpha = p.inv > 0 && p.state !== 'thread' && p.state !== 'dash' ? (Math.sin(t * 40) > 0 ? 0.45 : 1) : 1;
    drawFigure(ctx, pose(p));
    ctx.globalAlpha = 1;
  };
  return p;
}

function pose(p) {
  let staff = null, lean = 0;
  if (p.state === 'atk') {
    const A = ATTACKS[p.combo], k = Math.min(1, p.st / (A.on[1] + 0.04));
    const a = A.arc[0] + A.arc[1] * (1 - (1 - k) ** 2);
    staff = p.face > 0 ? a : Math.PI - a;
    lean = 0.15;
  } else if (p.state === 'thread') staff = p.st * 22;
  else if (p.state === 'dash') lean = 0.35;
  else if (p.state === 'run') lean = 0.1;
  else if (p.state === 'hurt') lean = -0.25;
  return {
    x: p.x, y: p.y, face: p.face, walk: p.state === 'run' ? p.walk : 0, lean, staff, scarf: p.scarf,
    air: !p.ground, dead: p.state === 'dead', deadT: p.st,
  };
}

function stepScarf(pts, ax, ay, face, vx, dt, t) {
  pts[0].x = ax; pts[0].y = ay;
  for (let i = 1; i < pts.length; i++) {
    const q = pts[i], a = pts[i - 1];
    q.x += (-face * 40 - vx * 0.5) * dt + Math.sin(t * 7 + i * 0.6) * 0.7;
    q.y += (35 + Math.sin(t * 5 + i) * 30) * dt;
    const dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy) || 1;
    q.x = a.x + (dx / d) * 9; q.y = a.y + (dy / d) * 9;
  }
}

// Silhueta de tinta. Origem nos pés; ~120 de altura.
export function drawFigure(ctx, o) {
  const ink = o.ink ?? '#16130f', accent = o.accent ?? '#f2c318';
  ctx.save();
  ctx.translate(o.x, o.y);
  if (o.scale) ctx.scale(o.scale, o.scale);
  if (o.dead) {
    const k = Math.min(1, o.deadT / 0.6);
    ctx.rotate(-o.face * k * 1.35);
    ctx.globalAlpha *= 1 - Math.max(0, (o.deadT - 1) / 1.2);
  }
  ctx.scale(o.face, 1);
  ctx.rotate(o.lean ?? 0);

  // lenço dourado (desenhado no mundo, sem o espelhamento)
  if (o.scarf && !o.noScarf) {
    ctx.save();
    ctx.rotate(-(o.lean ?? 0));
    ctx.scale(o.face, 1);
    ctx.translate(-o.x, -o.y);
    ctx.strokeStyle = accent;
    ctx.lineCap = 'round';
    for (let i = 1; i < o.scarf.length; i++) {
      ctx.lineWidth = 8 * (1 - i / o.scarf.length) + 2;
      ctx.beginPath();
      ctx.moveTo(o.scarf[i - 1].x, o.scarf[i - 1].y);
      ctx.lineTo(o.scarf[i].x, o.scarf[i].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  const w = Math.sin(o.walk ?? 0);
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  ctx.lineCap = 'round';
  // pernas
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-5, -30); ctx.lineTo(-6 + w * 16, o.air ? -8 : 0);
  ctx.moveTo(5, -30); ctx.lineTo(6 - w * 16, o.air ? -12 : 0);
  ctx.stroke();
  // manto
  const sway = w * 4;
  ctx.beginPath();
  ctx.moveTo(-13, -86);
  ctx.quadraticCurveTo(-20, -50, -27 + sway, -18);
  ctx.lineTo(-8 + sway, -24);
  ctx.lineTo(25 + sway, -16);
  ctx.quadraticCurveTo(18, -50, 13, -86);
  ctx.closePath();
  ctx.fill();
  // faixa da cintura
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-15, -55); ctx.lineTo(15, -57); ctx.stroke();
  // cabeça e chapéu de palha
  ctx.fillStyle = ink;
  ctx.beginPath(); ctx.arc(0, -93, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-33, -97); ctx.lineTo(0, -116); ctx.lineTo(33, -97);
  ctx.quadraticCurveTo(0, -91, -33, -97);
  ctx.fill();
  // detalhe branco do pincel na aba do chapéu e na borda do manto (como no vídeo)
  ctx.strokeStyle = 'rgba(247, 242, 230, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-24, -99); ctx.quadraticCurveTo(-4, -105, 18, -100); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -80); ctx.quadraticCurveTo(15, -50, 20, -22); ctx.stroke();
  if (o.eyes) {
    ctx.fillStyle = o.eyes;
    ctx.beginPath(); ctx.ellipse(4, -92, 3.4, 1.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // cajado
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  if (o.staff == null) { ctx.moveTo(19, -126); ctx.lineTo(23, 2); }
  else {
    const a = o.face > 0 ? o.staff : Math.PI - o.staff; // de volta ao espaço local espelhado
    const hx = 14, hy = -70, L = 78;
    ctx.moveTo(hx - Math.cos(a) * L * 0.55, hy - Math.sin(a) * L * 0.55);
    ctx.lineTo(hx + Math.cos(a) * L, hy + Math.sin(a) * L);
  }
  ctx.stroke();
  // braço
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(8, -78); ctx.lineTo(16, -64); ctx.stroke();
  ctx.restore();
}
