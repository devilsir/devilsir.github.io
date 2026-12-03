// O monge jogável. Movimento com salto duplo (salto mortal), rolamento, mortal para trás e
// arranque no ar; cajado em 4 tempos (estocada, varrida ascendente, molinete, golpe da montanha),
// chutes em 3 tempos (frontal, chute alto, mortal com chute de machado), rasteira, cajado
// ascendente que lança o inimigo, giro no ar, chute em mergulho que quica e queda com o cajado.
// Esquivar no instante do golpe inimigo dispara o "olhar do monge" (câmera lenta).
// Os golpes podem ser encadeados uns nos outros, cajado e chute misturados.
import { sfx } from '../sfx.js';
import { BASE, POSE, TAU, runPose, mix, approach, solve, toWorld, drawMonk, staffTip, staffMid } from './monk.js';

export const GROUND = 600;
const SPEED = 340, JUMP = 900, JUMP2 = 800, GRAV = 2400;
// tintas do pincel: cada golpe molha o pincel na próxima (vermelhão, índigo, jade, ocre, ameixa, azurita, pêssego)
export const PALETTE = ['#d23a2e', '#2f4f9a', '#23906a', '#d4a017', '#8a3b86', '#1f86a8', '#e46f8c'];
const GOLD = '#f2c318';
const ease = (k) => 1 - (1 - k) ** 2;
const air = (o) => ({ ...POSE.jump, ...o });
const st = (o) => ({ ...POSE.stance, ...o });

// ---------- golpes ----------
// keys: [tempo, pose]; hits: { t, box: [x1, y1, x2, y2] relativos aos pés (x para a frente), dmg,
// kx, ky, stun, heavy, down, radial, kind, contact }; trail: 'staff' | 'foot' e a janela dele
const STAFF_BACK = { px: -12, py: -26, sa: -1.78, gp: 0.1, g2: null };
const MOVES = {
  s1: {
    type: 's', dur: 0.3, vx: 210, cancel: 0.12, sfx: 'swing', trail: 'staff', trailOn: [0.03, 0.16],
    keys: [
      [0, st({ tilt: 0.05, f1: 0.4, f2: 0, b1: -0.45, b2: -0.3, px: 2, py: -24, sa: 0.04, gp: -0.45, g2: -0.78 })],
      [0.07, st({ tilt: 0.32, f1: 0.95, f2: 0.25, b1: -0.8, b2: -0.65, px: 34, py: -30, sa: 0.02, gp: -0.5, g2: -0.82 })],
      [0.17, st({ tilt: 0.3, f1: 0.95, f2: 0.25, b1: -0.8, b2: -0.65, px: 32, py: -30, sa: 0.04, gp: -0.5, g2: -0.82 })],
      [0.3, POSE.stance],
    ],
    hits: [{ t: 0.07, box: [0, -105, 150, -15], kx: 230, ky: -40, stun: 0.35 }],
  },
  s2: {
    type: 's', dur: 0.34, vx: 170, cancel: 0.14, sfx: 'swing', trail: 'staff', trailOn: [0.02, 0.18],
    keys: [
      [0, st({ tilt: 0, px: -8, py: -14, sa: 2.5, gp: -0.6, g2: -0.85, f1: 0.3, f2: 0, b1: -0.5, b2: -0.4 })],
      [0.08, st({ tilt: 0.15, px: 16, py: -30, sa: 0.2, gp: -0.6, g2: -0.85 })],
      [0.16, st({ tilt: 0.02, px: 18, py: -42, sa: -1.25, gp: -0.6, g2: -0.85, f1: 0.6, f2: 0.2, b1: -0.5, b2: -0.5 })],
      [0.34, POSE.stance],
    ],
    hits: [{ t: 0.07, box: [-10, -160, 155, 10], kx: 260, ky: -170, stun: 0.4 }],
  },
  s3: {
    type: 's', dur: 0.52, vx: 90, cancel: 0.36, sfx: 'whirl', trail: 'staff', trailOn: [0.02, 0.44],
    pose: (t) => st({ tilt: 0.18, f1: 0.6, f2: 0, b1: -0.55, b2: -0.4, px: 26, py: -34, gp: 0, g2: -0.22, sa: -1 + t * 28 }),
    hits: [
      { t: 0.08, box: [-10, -160, 140, 10], kx: 70, ky: -60, stun: 0.45 },
      { t: 0.2, box: [-10, -160, 140, 10], kx: 70, ky: -60, stun: 0.45 },
      { t: 0.32, box: [-10, -160, 140, 10], kx: 70, ky: -60, stun: 0.45 },
      { t: 0.43, box: [-10, -160, 150, 10], kx: 320, ky: -120, stun: 0.5 },
    ],
  },
  s4: {
    type: 's', dur: 0.58, vx: 170, vy: -400, cancel: 0.4, sfx: 'heavy', trail: 'staff', trailOn: [0.22, 0.31], gravity: 1,
    keys: [
      [0, st({ air: 0.6, hy: 60, tilt: -0.15, px: 2, py: -48, sa: -2.3, gp: -0.75, g2: -0.95, f1: 0.6, f2: -0.3, b1: -0.3, b2: -0.8 })],
      [0.2, st({ air: 0.6, hy: 60, tilt: -0.22, px: -2, py: -52, sa: -2.65, gp: -0.75, g2: -0.95, f1: 0.7, f2: -0.3, b1: -0.3, b2: -0.8 })],
      [0.3, st({ tilt: 0.48, px: 30, py: -24, sa: 0.55, gp: -0.75, g2: -0.95, f1: 0.95, f2: 0.2, b1: -0.85, b2: -0.6 })],
      [0.42, st({ tilt: 0.45, px: 30, py: -24, sa: 0.58, gp: -0.75, g2: -0.95, f1: 0.95, f2: 0.2, b1: -0.85, b2: -0.6 })],
      [0.58, POSE.stance],
    ],
    hits: [{ t: 0.29, box: [10, -130, 205, 15], dmg: 2, kx: 540, ky: -340, stun: 0.7, heavy: true, impact: 'smash' }],
  },
  rise: {
    type: 's', dur: 0.5, vx: 60, vy: -720, cancel: 0.3, sfx: 'rise', trail: 'staff', trailOn: [0.0, 0.16],
    keys: [
      [0, st({ tilt: 0.22, px: 20, py: -10, sa: 1.1, gp: -0.6, g2: -0.85, f1: 0.7, f2: 0.1, b1: -0.5, b2: -0.4 })],
      [0.12, air({ tilt: -0.12, px: 12, py: -52, sa: -1.75, gp: -0.6, g2: -0.85, f1: 0.9, f2: 0.1, b1: -0.2, b2: -0.7 })],
      [0.5, POSE.jump],
    ],
    hits: [{ t: 0.05, box: [-10, -210, 140, 10], kx: 50, ky: -1000, stun: 1.1, launch: true }],
    after: (p) => { p.jumps = 0; },
  },
  airspin: {
    type: 's', dur: 0.42, cancel: 0.3, sfx: 'whirl', trail: 'staff', trailOn: [0.02, 0.38], gravity: 0.25, airOnly: true,
    start: (p) => { if (p.hover < 2) { p.vy = Math.min(p.vy, -200); p.hover++; } },
    pose: (t) => air({ tilt: 0.2, f1: 1.1, f2: -0.2, b1: 0.3, b2: -0.7, px: 12, py: -30, gp: 0, sa: t * 30, rot: ease(Math.min(1, t / 0.42)) * TAU }),
    hits: [
      { t: 0.06, box: [-95, -175, 115, 35], kx: 120, ky: -300, stun: 0.6 },
      { t: 0.18, box: [-95, -175, 115, 35], kx: 120, ky: -300, stun: 0.6 },
      { t: 0.3, box: [-95, -175, 115, 35], kx: 260, ky: -260, stun: 0.6 },
    ],
  },
  plunge: {
    type: 's', dur: 9, untilGround: true, vx: 120, vy: 1450, sfx: 'dash', trail: 'staff', trailOn: [0, 9], next: 'plungeLand',
    keys: [[0, air({ tilt: 0.3, px: 16, py: -30, sa: 1.45, gp: -0.55, g2: -0.85, f1: 0.95, f2: -0.1, b1: -0.2, b2: -0.95 })]],
    hits: [{ t: 0, contact: true, box: [-30, -40, 60, 70], kx: 80, ky: 200, stun: 0.5 }],
  },
  plungeLand: {
    type: 's', dur: 0.36, cancel: 0.2,
    start: (p, fx, world) => {
      world.hitArea(p, { box: [-185, -150, 185, 15], dmg: 2, kx: 560, ky: -420, stun: 0.8, heavy: true, radial: true, kind: 'staff' });
      fx.ring(p.x, GROUND, 250, 'rgba(16,13,10,.85)', 16);
      fx.ring(p.x, GROUND, 160, 'rgba(242,195,24,.8)', 6);
      fx.dust(p.x, GROUND, 18);
      fx.addShake(14); sfx('smash');
    },
    keys: [[0, POSE.land], [0.2, POSE.land], [0.36, POSE.stance]],
  },
  k1: {
    type: 'k', dur: 0.3, vx: 140, cancel: 0.12, sfx: 'kick', trail: 'foot', trailOn: [0.03, 0.15],
    keys: [
      [0, st({ ...STAFF_BACK, tilt: 0, f1: 0.95, f2: -0.45, b1: -0.15, b2: -0.08, hb: [-14, -28] })],
      [0.07, st({ ...STAFF_BACK, tilt: -0.22, f1: 1.5, f2: 1.56, b1: -0.1, b2: -0.04, hb: [18, -22] })],
      [0.16, st({ ...STAFF_BACK, tilt: -0.2, f1: 1.48, f2: 1.54, b1: -0.1, b2: -0.04, hb: [18, -22] })],
      [0.3, POSE.stance],
    ],
    hits: [{ t: 0.07, box: [10, -95, 118, -25], kx: 340, ky: -80, stun: 0.35, kind: 'kick' }],
  },
  k2: {
    type: 'k', dur: 0.38, vx: 170, cancel: 0.16, sfx: 'kick', trail: 'foot', trailOn: [0.05, 0.2],
    keys: [
      [0, st({ ...STAFF_BACK, tilt: 0.1, f1: 0.6, f2: -0.6, b1: -0.3, b2: -0.2 })],
      [0.06, st({ ...STAFF_BACK, tilt: -0.25, f1: 1.25, f2: 0.4, b1: -0.15, b2: -0.1 })],
      [0.13, st({ ...STAFF_BACK, tilt: -0.52, f1: 2.15, f2: 2.25, b1: 0, b2: 0.05, hb: [10, -36] })],
      [0.21, st({ ...STAFF_BACK, tilt: -0.5, f1: 2.1, f2: 2.2, b1: 0, b2: 0.05, hb: [10, -36] })],
      [0.38, POSE.stance],
    ],
    hits: [{ t: 0.12, box: [0, -160, 128, -45], kx: 380, ky: -220, stun: 0.45, kind: 'kick' }],
  },
  k3: {
    type: 'k', dur: 0.62, vx: 230, vy: -660, cancel: 0.5, sfx: 'kick', trail: 'foot', trailOn: [0.3, 0.5], gravity: 1,
    keys: [
      [0, mix(POSE.land, POSE.jump, 0.5)],
      [0.1, { ...POSE.tuck, ...STAFF_BACK, rot: 0 }],
      [0.32, { ...POSE.tuck, ...STAFF_BACK, rot: TAU }],
      [0.37, air({ ...STAFF_BACK, rot: TAU, tilt: -0.35, f1: 2.45, f2: 2.5, b1: -0.2, b2: -0.5, hb: [12, -40] })],
      [0.47, air({ ...STAFF_BACK, rot: TAU, tilt: 0.18, f1: 0.95, f2: 1.0, b1: -0.3, b2: -0.6, hb: [-14, -40] })],
      [0.62, { ...POSE.jump, rot: TAU }],
    ],
    hits: [{ t: 0.39, box: [0, -175, 145, 10], dmg: 2, kx: 580, ky: -320, stun: 0.7, heavy: true, kind: 'kick' }],
    after: (p) => { p.jumps = Math.max(p.jumps, 1); },
  },
  sweep: {
    type: 'k', dur: 0.5, cancel: 0.34, sfx: 'whirl', trail: 'foot', trailOn: [0.06, 0.32],
    pose: (t) => {
      const spin = t > 0.15 && t < 0.3;
      return st({ ...STAFF_BACK, tilt: 0.6, head: -0.3, b1: 1.5, b2: -0.1, f1: 1.1 + Math.sin(t * 9) * 0.1, f2: 1.35, hb: [24, 12], flipX: spin ? 1 : 0, py: -30, px: -6 });
    },
    hits: [
      { t: 0.1, box: [-30, -55, 145, 12], kx: 160, ky: -280, stun: 1.1, down: true, kind: 'kick' },
      { t: 0.24, box: [-145, -55, 30, 12], kx: -160, ky: -280, stun: 1.1, down: true, kind: 'kick' },
    ],
  },
  dive: {
    type: 'k', dur: 9, untilGround: true, sfx: 'dash', trail: 'foot', trailOn: [0, 9], next: 'diveLand',
    start: (p) => { p.vx = p.face * 720; p.vy = Math.max(p.vy, 800); },
    keys: [[0, air({ ...STAFF_BACK, tilt: -0.18, f1: 0.8, f2: 0.85, b1: -0.4, b2: -1.35, hb: [10, -50] })]],
    hits: [{ t: 0, contact: true, box: [8, -40, 75, 25], kx: 320, ky: -140, stun: 0.5, kind: 'kick', bounce: true }],
  },
  diveLand: { type: 'k', dur: 0.2, cancel: 0.05, keys: [[0, POSE.land], [0.2, POSE.stance]], start: (p, fx) => fx.dust(p.x, GROUND, 10) },
  flykick: {
    type: 'k', dur: 0.42, vx: 880, vy: -260, cancel: 0.3, sfx: 'kick', trail: 'foot', trailOn: [0.02, 0.32], gravity: 0.6, keepVx: 0.25,
    keys: [
      [0, air({ ...STAFF_BACK, tilt: -0.1, f1: 1.0, f2: -0.3, b1: -0.3, b2: -1.2 })],
      [0.06, air({ ...STAFF_BACK, tilt: -0.38, f1: 1.55, f2: 1.6, b1: -0.3, b2: -1.45, hb: [-16, -40] })],
      [0.3, air({ ...STAFF_BACK, tilt: -0.36, f1: 1.52, f2: 1.58, b1: -0.3, b2: -1.45, hb: [-16, -40] })],
      [0.42, POSE.fall],
    ],
    hits: [{ t: 0.04, contact: true, until: 0.32, box: [10, -95, 95, -20], dmg: 2, kx: 620, ky: -260, stun: 0.7, heavy: true, kind: 'kick' }],
  },
};
const COMBO = { s: ['s1', 's2', 's3', 's4'], k: ['k1', 'k2', 'k3'] };

// pré-calcula cada quadro-chave sobre a pose base
for (const M of Object.values(MOVES)) if (M.keys) M.keys = M.keys.map(([t, p]) => [t, { ...BASE, ...p }]);

function keyPose(M, t) {
  if (M.pose) return { ...BASE, ...M.pose(t) };
  const K = M.keys;
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) {
    if (t <= K[i][0]) {
      const [t0, a] = K[i - 1], [t1, b] = K[i];
      return mix(a, b, ease((t - t0) / (t1 - t0)));
    }
  }
  return K[K.length - 1][1];
}

export function createPlayer(fx) {
  const p = {
    x: 200, y: GROUND, vx: 0, vy: 0, face: 1, ground: true,
    hp: 6, maxHp: 6, meter: 0,
    state: 'idle', st: 0, move: null, moveId: null, hitsDone: 0, contactHit: false, queued: null,
    chain: { s: 0, k: 0 }, chainT: 0, inv: 0, jumps: 0, airDash: 0, hover: 0, flip: 0, flipDir: 1, flipDur: 0.45,
    coyote: 0, jumpBuf: 0, walk: 0, combatT: 0, focusCd: 0,
    cur: { ...BASE, hb: [...BASE.hb], hf: [...BASE.hf] }, rig: null, ribbon: [], ribbonA: 1, trail: [], ghosts: [],
    control: true, auto: 0, cinePose: null, dodgeT: 0,
    paint: PALETTE[0], paintA: 0, paintI: -1, bend: 0, lastStaffA: null,
  };
  p.rig = solve(p.cur);
  for (let i = 0; i < 12; i++) p.ribbon.push({ x: p.x - i * 8, y: GROUND - 56 });

  function set(s) { p.state = s; p.st = 0; }

  p.reset = (x) => {
    Object.assign(p, { x, y: GROUND, vx: 0, vy: 0, hp: p.maxHp, inv: 1, state: 'idle', st: 0, ghosts: [], trail: [], move: null, queued: null, flip: 0, jumps: 0, auto: 0, cinePose: null });
    p.cur.rot = 0;
    p.ribbon.forEach((s, i) => { s.x = x - i * 8; s.y = GROUND - 56; });
  };

  // perfeito: esquivar exatamente quando o golpe chega
  function focus(world) {
    p.focusCd = 1.2;
    p.meter = Math.min(1, p.meter + 0.25);
    world.slowmo(0.3, 0.8);
    world.focus?.();
    fx.ring(p.x, p.y - 60, 140, 'rgba(242,195,24,.95)', 5);
    fx.seal(p.x, p.y - 150, '見');
    sfx('focus');
  }

  p.hurt = (dmg, fromX, world) => {
    if (p.state === 'dead' || p.state === 'thread' || !p.control && !p.cineHurt) return false;
    const dodging = p.state === 'roll' || p.state === 'backflip' || p.state === 'airdash';
    if (dodging && p.dodgeT < 0.26 && p.focusCd <= 0 && world) { focus(world); return false; }
    if (p.inv > 0) return false;
    p.hp -= dmg;
    p.vx = Math.sign(p.x - fromX || 1) * 440;
    p.vy = -400; p.ground = false;
    p.inv = 1.1; p.move = null; p.flip = 0; p.cur.rot = 0;
    fx.splat(p.x, p.y - 70, 12, '#100d0a', 0.7);
    fx.addShake(10);
    fx.hitStop(0.09);
    sfx('hurt');
    set(p.hp <= 0 ? 'dead' : 'hurt');
    return true;
  };

  // escolhe o golpe conforme o contexto (no ar, ↓, saindo de uma esquiva, sequência)
  function pick(type, input) {
    const down = input.held.has('down');
    if (!p.ground) {
      if (type === 's') return down ? 'plunge' : p.hover < 3 ? 'airspin' : null;
      return 'dive';
    }
    if (type === 's') {
      if (down) return 'rise';
      return COMBO.s[p.chain.s % 4];
    }
    if (down) return 'sweep';
    if ((p.state === 'roll' && p.st > 0.12) || Math.abs(p.vx) > SPEED * 0.92 && p.state === 'run' && p.runT > 0.5) return 'flykick';
    return COMBO.k[p.chain.k % 3];
  }

  function startMove(id, world) {
    const M = MOVES[id];
    const prevType = p.move?.type;
    p.move = M; p.moveId = id; set('move');
    p.hitsDone = 0; p.contactHit = false; p.queued = null;
    if (M.vx != null) p.vx = p.face * M.vx;
    if (M.vy != null) { p.vy = M.vy; if (M.vy < 0) p.ground = false; }
    // molha o pincel numa cor nova (o fim de uma queda ou mergulho mantém a mesma)
    if (id !== 'plungeLand' && id !== 'diveLand') {
      p.paintI = (p.paintI + 1) % PALETTE.length;
      p.paint = p.meter >= 1 ? GOLD : PALETTE[p.paintI];
    }
    p.paintA = 1;
    M.start?.(p, fx, world);
    if (M.sfx) sfx(M.sfx);
    p.combatT = 2.5;
    // avança a sequência de cada tipo
    const ci = COMBO[M.type]?.indexOf(id);
    if (ci >= 0) p.chain[M.type] = ci + 1;
    if (prevType && prevType !== M.type) p.chain[prevType] = p.chain[prevType] % COMBO[prevType].length;
  }
  p.perform = (id, world) => startMove(id, world);

  function endMove(world, input) {
    const M = p.move;
    M.after?.(p);
    if (M.next) { startMove(M.next, world); return; }
    p.move = null;
    if (p.cur.rot) p.cur.rot = 0;
    if (p.queued && input) {
      const id = pick(p.queued, input);
      p.queued = null;
      // na sequência, virar para o novo clique (ou para a direção apertada)
      const turn = p.queuedFace || (input.held.has('right') ? 1 : 0) - (input.held.has('left') ? 1 : 0);
      if (turn) p.face = turn;
      p.queuedFace = 0;
      if (id) { startMove(id, world); return; }
    }
    p.chainT = 0.45;
    set(p.ground ? 'idle' : 'jump');
  }

  function doHit(h, world) {
    const f = p.face, [x1, y1, x2, y2] = h.box;
    const rect = { x1: p.x + Math.min(f * x1, f * x2), x2: p.x + Math.max(f * x1, f * x2), y1: p.y + y1, y2: p.y + y2 };
    const n = world.hit(rect, {
      dmg: h.dmg ?? 1, kx: (h.kx ?? 250) * f, ky: h.ky ?? 0, stun: h.stun ?? 0.35, heavy: !!h.heavy,
      down: h.down, radial: h.radial, launch: h.launch, from: p.x, kind: h.kind ?? (p.move.type === 'k' ? 'kick' : 'staff'),
      paint: p.paint,
    });
    // respingos da cor do golpe: caem e mancham o chão
    if (n) fx.splat((rect.x1 + rect.x2) / 2 + f * 30, (rect.y1 + rect.y2) / 2, h.heavy ? 18 : 10, p.paint, h.heavy ? 1 : 0.75);
    if (h.impact === 'smash') {
      const tip = toWorld(p.rig, staffTip(p.rig), p.x, p.y, p.face);
      fx.ring(tip[0], GROUND, 200, 'rgba(16,13,10,.85)', 14);
      fx.dust(tip[0], GROUND, 14);
      fx.addShake(10);
      sfx('smash');
    }
    if (p.move.type === 's' && world.lantern) world.lantern(p.x + f * 90);
    if (n) {
      p.meter = Math.min(1, p.meter + 0.055 * n);
      fx.hitStop(h.heavy ? 0.1 : 0.045);
      fx.addShake(h.heavy ? 9 : 4);
      world.combo?.(n, h.heavy);
      if (h.bounce) {
        p.vy = -760; p.vx = -f * 80; p.jumps = 1; p.hover = 0; p.airDash = 0;
        p.move = null; set('jump'); p.flip = 0.42; p.flipDur = 0.42; p.flipDir = -1;
        sfx('flip');
      }
    }
    return n;
  }

  p.update = (dt, input, world) => {
    p.st += dt;
    p.inv = Math.max(0, p.inv - dt);
    p.focusCd = Math.max(0, p.focusCd - dt);
    p.chainT = Math.max(0, p.chainT - dt);
    p.combatT = Math.max(0, p.combatT - dt);
    p.coyote = p.ground ? 0.09 : Math.max(0, p.coyote - dt);
    p.jumpBuf = Math.max(0, p.jumpBuf - dt);
    if (p.chainT <= 0 && p.state !== 'move') { p.chain.s = 0; p.chain.k = 0; }
    const ctrl = p.control && p.state !== 'dead' && !p.cinePose;
    const dir = ctrl ? (input.held.has('right') ? 1 : 0) - (input.held.has('left') ? 1 : 0) : (p.auto ?? 0);
    const free = p.state === 'idle' || p.state === 'run' || p.state === 'jump' || p.state === 'land';
    const dodging = p.state === 'roll' || p.state === 'backflip' || p.state === 'airdash';

    if (ctrl) {
      if (input.take('jump')) p.jumpBuf = 0.13;
      const atk = input.take('attack') ? 's' : input.take('kick') ? 'k' : null;
      const thr = input.take('thread');
      // clique do mouse: o golpe sai para o lado do clique
      const aimX = atk || thr ? input.takeAim?.() : null;
      const aimFace = aimX != null && Math.abs(aimX - p.x) > 4 ? Math.sign(aimX - p.x) : 0;
      if (thr && p.meter >= 1 && p.state !== 'hurt') {
        if (aimFace) p.face = aimFace;
        p.move = null; set('thread'); p.meter = 0; p.inv = 1.3; p.vx = 0; p.vy = -260; p.ground = false;
        sfx('thread');
        world.slowmo(0.35, 0.8);
        world.focus?.();
      } else if (input.take('dash') && p.state !== 'hurt' && (p.state !== 'move' || p.st > 0.05)) {
        p.move = null;
        if (!p.ground) {
          if (p.airDash < 1) { p.airDash++; set('airdash'); p.vx = (dir || p.face) * 920; p.face = dir || p.face; p.vy = 0; p.inv = Math.max(p.inv, 0.22); sfx('dash'); }
        } else if (dir === -p.face) {
          set('backflip'); p.vx = -p.face * 400; p.vy = -620; p.ground = false; p.inv = Math.max(p.inv, 0.36); sfx('flip');
        } else {
          set('roll'); p.vx = p.face * 660; p.inv = Math.max(p.inv, 0.32); sfx('dash');
        }
        p.dodgeT = 0;
      } else if (atk && p.state !== 'hurt') {
        if (free || dodging && (p.st > 0.1 || p.state === 'roll')) {
          if (aimFace) p.face = aimFace;
          else if (dir) p.face = dir;
          if (p.chainT <= 0) p.chain[atk] = 0;
          const id = pick(atk, input);
          if (id) startMove(id, world);
        } else if (p.state === 'move' && p.st > (p.move.cancel ?? p.move.dur * 0.4) * 0.5) {
          p.queued = atk;
          p.queuedFace = aimFace;
        }
      }
      // saltar: no chão (ou logo depois de sair dele) e mais um salto mortal no ar
      if (p.jumpBuf > 0 && (free || dodging && p.st > 0.12 || p.state === 'move' && p.move.cancel && p.st > p.move.cancel)) {
        if (p.ground || p.coyote > 0) {
          if (p.state === 'move') p.move = null;
          p.vy = -JUMP; p.ground = false; p.coyote = 0; p.jumpBuf = 0; p.jumps = 0; set('jump');
          fx.dust(p.x, GROUND, 6); sfx('jump');
        } else if (p.jumps < 1) {
          if (p.state === 'move') p.move = null;
          p.jumps++; p.vy = -JUMP2; p.jumpBuf = 0; set('jump');
          p.flip = 0.46; p.flipDur = 0.46; p.flipDir = 1;
          fx.ring(p.x, p.y - 10, 60, 'rgba(247,242,230,.8)', 4);
          sfx('flip');
        }
      }
      // pulo mais curto se soltar o botão
      if (p.state === 'jump' && p.vy < -300 && !input.held.has('jump') && p.flip <= 0) p.vy += 3600 * dt;
    }
    if (p.state === 'move' && ctrl && p.move.cancel && p.st > p.move.cancel && p.queued) endMove(world, input);

    // ---------- movimento por estado ----------
    let grav = GRAV;
    p.dodgeT += dt;
    if (p.state === 'idle' || p.state === 'run' || p.state === 'jump' || p.state === 'land') {
      if (dir) p.face = Math.sign(dir);
      const target = dir * SPEED, acc = p.ground ? 4200 : 2800;
      p.vx += Math.sign(target - p.vx) * Math.min(Math.abs(target - p.vx), acc * dt);
      if (p.state === 'land' && p.st < 0.1 && !dir) { /* agachado um instante */ }
      else p.state = !p.ground ? 'jump' : Math.abs(p.vx) > 18 ? 'run' : 'idle';
      p.runT = p.state === 'run' ? (p.runT ?? 0) + dt : 0;
    } else if (p.state === 'move') {
      const M = p.move;
      if (M.gravity != null) grav *= M.gravity;
      if (!M.untilGround) p.vx *= Math.pow(M.keepVx ?? 0.004, dt);
      for (let i = p.hitsDone; i < (M.hits?.length ?? 0); i++) {
        const h = M.hits[i];
        if (h.contact) {
          if (p.st >= h.t && (!h.until || p.st <= h.until) && !p.contactHit) { if (doHit(h, world)) { p.contactHit = true; if (p.state !== 'move') break; } }
          continue;
        }
        if (p.st >= h.t) { doHit(h, world); p.hitsDone = i + 1; if (p.state !== 'move') break; }
        else break;
      }
      if (p.state === 'move') {
        if (M.untilGround ? p.ground && p.st > 0.02 : p.st >= M.dur) endMove(world, input);
      }
    } else if (p.state === 'roll') {
      p.vx = p.face * (660 - 420 * Math.min(1, p.st / 0.38));
      if (p.st > 0.38) set(p.ground ? 'idle' : 'jump');
    } else if (p.state === 'backflip') {
      if (p.st > 0.2 && p.ground) set('land');
      else if (p.st > 0.5) set('jump');
    } else if (p.state === 'airdash') {
      grav = 0; p.vy = 0;
      if (p.st % 0.035 < dt) p.ghosts.push({ x: p.x, y: p.y, face: p.face, rig: p.rig, a: 0.5 });
      if (p.st > 0.24) { p.vx *= 0.35; set('jump'); }
    } else if (p.state === 'hurt') {
      p.vx *= Math.pow(0.02, dt);
      if (p.st > 0.4 && p.ground) set('idle');
    } else if (p.state === 'thread') {
      grav *= 0.12;
      p.vx *= Math.pow(0.01, dt);
      if (p.st > 0.22 && !p.threadDone) { p.threadDone = true; world.threadBurst(p.x, p.y); fx.thread(p.x, p.y, 480); fx.addShake(16); }
      if (p.st > 1) { p.threadDone = false; set(p.ground ? 'idle' : 'jump'); }
    } else if (p.state === 'dead') {
      p.vx *= Math.pow(0.05, dt);
    }

    // ---------- física ----------
    const wasGround = p.ground, vyBefore = p.vy;
    p.vy += grav * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.y >= GROUND) {
      p.y = GROUND; p.vy = 0; p.ground = true;
      if (!wasGround) {
        p.jumps = 0; p.airDash = 0; p.hover = 0; p.flip = 0;
        if (p.state === 'jump' || p.state === 'airdash') {
          set('land'); fx.dust(p.x, GROUND, vyBefore > 900 ? 10 : 5); sfx('step');
          if (p.cur.rot) p.cur.rot = 0;
        }
      }
    } else p.ground = false;
    p.x = Math.max(world.minX + 30, Math.min(world.maxX - 30, p.x));
    if (p.flip > 0) p.flip -= dt;

    // passos
    if (p.ground && Math.abs(p.vx) > 30) {
      const before = Math.floor(p.walk / Math.PI);
      p.walk += dt * Math.abs(p.vx) / 30;
      if (Math.floor(p.walk / Math.PI) !== before && Math.abs(p.vx) > 200) sfx('step');
    }

    // ---------- pose ----------
    let target, rate = 18;
    if (p.cinePose) { target = POSE[p.cinePose] ?? POSE.idle; rate = 7; if (Math.abs(p.vx) > 18 && p.ground) target = runPose(p.walk, Math.min(1, Math.abs(p.vx) / SPEED)); }
    else if (p.state === 'move') { target = keyPose(p.move, p.st); rate = 34; }
    else if (p.state === 'run') target = runPose(p.walk, Math.min(1, Math.abs(p.vx) / SPEED) ** 1.3);
    else if (p.state === 'jump') {
      if (p.flip > 0) {
        const k = 1 - p.flip / p.flipDur;
        target = { ...POSE.tuck, rot: p.flipDir * ease(Math.min(1, k)) * TAU };
        rate = 30;
      } else target = mix(POSE.jump, POSE.fall, Math.max(0, Math.min(1, (p.vy + 200) / 700)));
    } else if (p.state === 'land') target = POSE.land;
    else if (p.state === 'roll') { target = { ...POSE.tuck, hy: 30, rot: ease(Math.min(1, p.st / 0.38)) * TAU }; rate = 40; }
    else if (p.state === 'backflip') { target = { ...POSE.tuck, rot: -ease(Math.min(1, p.st / 0.48)) * TAU }; rate = 40; }
    else if (p.state === 'airdash') { target = { ...POSE.tuck, hy: 48, rot: (p.st / 0.24) * TAU }; rate = 40; }
    else if (p.state === 'thread') { target = air({ tilt: 0.1, rot: p.st * 18, px: 20, py: -30, sa: p.st * 18, gp: 0, f1: 0.9, f2: -0.2, b1: 0.4, b2: -0.6 }); rate = 40; }
    else if (p.state === 'hurt') target = POSE.hurt;
    else if (p.state === 'dead') target = POSE.hurt;
    else target = p.combatT > 0 ? POSE.stance : breathe(world.time);
    approach(p.cur, target, 1 - Math.exp(-dt * rate));
    if (p.state === 'dead') p.cur.rot = -Math.min(1, p.st / 0.5) * 1.45;
    p.rig = solve(p.cur);
    // a tinta do pincel seca devagar fora dos golpes
    if (p.state !== 'move') p.paintA = Math.max(0, p.paintA - dt * 0.28);
    // os pelos envergam contra o giro do cajado
    const sa = Math.atan2(p.rig.s1[1] - p.rig.s0[1], p.rig.s1[0] - p.rig.s0[0]) + p.rig.rot;
    if (p.lastStaffA != null && dt > 0) {
      let da = sa - p.lastStaffA; da = Math.atan2(Math.sin(da), Math.cos(da));
      p.bend += (Math.max(-1, Math.min(1, -da / dt * 0.05)) - p.bend) * Math.min(1, dt * 14);
    }
    p.lastStaffA = sa;

    // ---------- rastro do cajado / do pé ----------
    const M = p.state === 'move' ? p.move : null;
    if (M?.trail && p.st >= M.trailOn[0] && p.st <= M.trailOn[1]) {
      const r = p.rig;
      const a = M.trail === 'staff' ? toWorld(r, staffTip(r), p.x, p.y, p.face) : toWorld(r, r.ff, p.x, p.y, p.face);
      const b = M.trail === 'staff' ? toWorld(r, staffMid(r), p.x, p.y, p.face) : toWorld(r, r.kf, p.x, p.y, p.face);
      p.trail.push({ a, b, life: 1, color: p.paint });
    } else if (p.trail.length && p.trail[p.trail.length - 1].life === 1) p.trail.push({ cut: true, life: 1 });
    for (const s of p.trail) s.life -= dt * 2;
    while (p.trail.length && p.trail[0].life <= 0) p.trail.shift();

    p.ghosts.forEach((g) => (g.a -= dt * 2));
    p.ghosts = p.ghosts.filter((g) => g.a > 0);
    if (p.state === 'roll' || p.state === 'backflip' || (p.state === 'move' && (p.moveId === 'flykick' || p.moveId === 'dive'))) {
      if (p.st % 0.05 < dt) p.ghosts.push({ x: p.x, y: p.y, face: p.face, rig: p.rig, a: 0.35 });
    }
    const anchor = toWorld(p.rig, [-11, -2], p.x, p.y, p.face);
    stepRibbon(p.ribbon, anchor[0], anchor[1], p.face, p.vx, dt, world.time);
  };

  function breathe(t) {
    const b = Math.sin(t * 1.8);
    return { ...POSE.idle, tilt: 0.03 + b * 0.012, head: b * 0.02, hb: [12, -24 + b * 0.8] };
  }

  p.draw = (ctx, t) => {
    drawTrail(ctx, p.trail);
    for (const g of p.ghosts) {
      ctx.globalAlpha = g.a * 0.55;
      drawMonk(ctx, g.rig, { x: g.x, y: g.y, face: g.face, ink: '#4a4036', back: '#5a4f43', sash: '#7a5040' });
    }
    ctx.globalAlpha = 1;
    drawRibbon(ctx, p.ribbon, p.ribbonA);
    const blink = p.inv > 0 && p.state === 'hurt' || (p.inv > 0 && p.state !== 'thread' && p.state !== 'roll' && p.state !== 'backflip' && p.state !== 'airdash' && p.state !== 'move');
    ctx.globalAlpha = blink ? (Math.sin(t * 40) > 0 ? 0.45 : 1) : 1;
    if (p.state === 'dead') ctx.globalAlpha = Math.max(0, 1 - Math.max(0, p.st - 0.9) / 1.2);
    drawMonk(ctx, p.rig, { x: p.x, y: p.y, face: p.face, ground: GROUND, flutter: Math.min(1, Math.abs(p.vx) / SPEED), t, paint: p.paint, paintA: p.paintA, bend: p.bend });
    ctx.globalAlpha = 1;
  };
  return p;
}

function stepRibbon(pts, ax, ay, face, vx, dt, t) {
  pts[0].x = ax; pts[0].y = ay;
  for (let i = 1; i < pts.length; i++) {
    const q = pts[i], a = pts[i - 1];
    q.x += (-face * 34 - vx * 0.55) * dt + Math.sin(t * 6 + i * 0.6) * 0.8;
    q.y += (28 + Math.sin(t * 4.6 + i) * 34) * dt;
    const dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy) || 1;
    q.x = a.x + (dx / d) * 8; q.y = a.y + (dy / d) * 8;
  }
}

function drawRibbon(ctx, pts, alpha = 1) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(242, 195, 24, 0.6)';
  ctx.shadowBlur = 8 * alpha;
  for (let i = 1; i < pts.length; i++) {
    ctx.strokeStyle = i % 3 === 0 ? '#fff0a8' : '#f2c318';
    ctx.lineWidth = 6 * (1 - i / pts.length) + 1.5;
    ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
  }
  ctx.restore();
}

// rastro do golpe: uma faixa só entre a ponta e o meio do cajado (ou entre pé e joelho), em
// degradê — apagado e fino na cauda, forte e largo junto da arma. Cada ponto vive o mesmo tempo,
// então a cauda vai sumindo primeiro e o rastro encolhe até o último lugar por onde a arma passou.
// cor do pincel misturada com o papel (m = 0: tinta pura, 1: papel)
function rgba(hex, a, m = 0) {
  const v = parseInt(hex.slice(1), 16);
  const mix = (c, p) => Math.round(c + (p - c) * m);
  return `rgba(${mix((v >> 16) & 255, 243)}, ${mix((v >> 8) & 255, 230)}, ${mix(v & 255, 200)}, ${Math.max(0, Math.min(1, a))})`;
}
function drawTrail(ctx, tr) {
  let run = [];
  const flush = () => {
    const pts = run.filter((s) => s.life > 0);
    run = [];
    if (pts.length < 2) return;
    const n = pts.length, head = pts[n - 1], tail = pts[0];
    const fade = Math.min(1, head.life * 1.6);
    // borda de fora (ponta da arma) e de dentro, que se aproxima da de fora na cauda
    const outer = pts.map((s) => s.a);
    const inner = pts.map((s, i) => {
      const k = 0.12 + 0.88 * (i / (n - 1)) ** 0.8;
      return [s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k];
    });
    const col = head.color ?? '#100d0a';
    const g = ctx.createLinearGradient(tail.a[0], tail.a[1], head.a[0], head.a[1]);
    // degradê: da cauda clara (tinta diluída no papel) até a cor cheia junto da arma
    g.addColorStop(0, rgba(col, 0, 0.75));
    g.addColorStop(0.3, rgba(col, 0.3 * fade, 0.55));
    g.addColorStop(0.7, rgba(col, 0.75 * fade, 0.2));
    g.addColorStop(1, rgba(col, 0.95 * fade, 0));
    ctx.save();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(outer[0][0], outer[0][1]);
    for (let i = 1; i < n; i++) {
      const m = [(outer[i - 1][0] + outer[i][0]) / 2, (outer[i - 1][1] + outer[i][1]) / 2];
      ctx.quadraticCurveTo(outer[i - 1][0], outer[i - 1][1], m[0], m[1]);
    }
    ctx.lineTo(outer[n - 1][0], outer[n - 1][1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(inner[i][0], inner[i][1]);
    ctx.closePath();
    ctx.fill();
    // brilho do pincel: um fio claro junto da borda de fora, também em degradê
    const hg = ctx.createLinearGradient(tail.a[0], tail.a[1], head.a[0], head.a[1]);
    hg.addColorStop(0, 'rgba(255, 250, 238, 0)');
    hg.addColorStop(0.6, `rgba(255, 250, 238, ${0.35 * fade})`);
    hg.addColorStop(1, `rgba(255, 250, 238, ${0.9 * fade})`);
    ctx.strokeStyle = hg;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    pts.forEach((s, i) => {
      const k = 0.18;
      const q = [s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k];
      i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
    });
    ctx.stroke();
    ctx.restore();
  };
  for (const s of tr) { if (s.cut) flush(); else run.push(s); }
  flush();
}
