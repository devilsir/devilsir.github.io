// O monge: esqueleto articulado (quadril, tronco, cabeça, pernas em dois ossos, braços por IK)
// e o cajado preso às mãos. Uma "pose" é só um punhado de números; o jogador e as cinemáticas
// misturam poses (mix) e o desenho sai da pose resolvida (solve → drawMonk).
//
// Convenções (espaço do corpo, olhando para a direita, y para baixo, origem no quadril):
//   pernas: ângulo absoluto, 0 = para baixo, + = para a frente (f1/f2 frente, b1/b2 trás)
//   tilt: inclinação do tronco (+ = para a frente); head: inclinação da cabeça
//   cajado: a mão da frente segura no ponto (px, py); sa = ângulo do cajado (0 = para a frente,
//           + = girando para baixo); gp = onde a mão segura ao longo dele (-1..1);
//           g2 = onde segura a outra mão (null = mão livre em hb)
//   sfree: cajado solto (as duas mãos livres, a da frente em hf); sx/sy/ssa = cajado largado
//   rot: giro do corpo inteiro em volta do quadril (saltos mortais)
//   air: 0 = pés no chão (a altura do quadril sai das pernas), 1 = altura fixa hy
import { stroke, dab } from './brush.js';

export const TAU = Math.PI * 2;
const TH = 27, SH = 27, TORSO = 36, UP = 21, FO = 20, HALF = 64;

export const BASE = {
  rot: 0, air: 0, hy: 56, hx: 0, tilt: 0.03, head: 0,
  f1: 0.08, f2: 0.02, b1: -0.1, b2: -0.06,
  px: 22, py: -14, sa: -Math.PI / 2 + 0.04, gp: 0.1, g2: null, hb: [12, -24],
  sfree: 0, hf: [16, -10], sx: 30, sy: 0, ssa: 0, flipX: 0, sit: 0,
};

const P = (o) => ({ ...BASE, ...o });

export const POSE = {
  idle: BASE,
  stance: P({
    tilt: 0.12, head: -0.05, f1: 0.45, f2: -0.05, b1: -0.4, b2: -0.3,
    px: 20, py: -26, sa: -0.75, gp: -0.15, g2: -0.55,
  }),
  jump: P({ air: 1, tilt: 0.1, f1: 0.95, f2: 0, b1: -0.3, b2: -0.95, px: 14, py: -30, sa: -1.2, gp: -0.1, hb: [-16, -36] }),
  fall: P({ air: 1, tilt: 0.04, f1: 0.35, f2: 0.15, b1: -0.2, b2: -0.4, px: 16, py: -26, sa: -1.0, gp: -0.1, hb: [-20, -26] }),
  tuck: P({ air: 1, hy: 42, tilt: 0.55, head: 0.3, f1: 1.9, f2: -0.3, b1: 1.7, b2: -0.5, px: 16, py: -14, sa: 0.1, gp: 0, g2: -0.35 }),
  land: P({ tilt: 0.28, f1: 0.85, f2: -0.6, b1: 0.6, b2: -0.7, px: 26, py: -16, sa: -0.9, gp: -0.2, g2: -0.55 }),
  hurt: P({ tilt: -0.32, head: -0.3, f1: 0.3, f2: 0.4, b1: -0.5, b2: -0.2, hb: [-22, -46], px: 4, py: -34, sa: -1.9, gp: 0 }),
  // cinemáticas
  meditate: P({
    air: 1, hy: 15, tilt: 0.02, head: 0.12, f1: 1.45, f2: -1.55, b1: 1.3, b2: -1.45,
    sfree: 1, hf: [16, -6], hb: [12, -4], sx: 44, sy: 13, ssa: 0.02, sit: 1,
  }),
  kneel: P({ air: 1, hy: 34, tilt: 0.1, head: 0.2, f1: 1.4, f2: 0.05, b1: 0.2, b2: -1.45, px: 26, py: -20, sa: -1.45, gp: 0.15, hb: [14, -24] }),
  bow: P({ tilt: 0.62, head: 0.35, hb: [22, -40], px: 24, py: -12, sa: -Math.PI / 2 + 0.06, gp: 0.12 }),
  look: P({ head: -0.32, tilt: -0.04, hb: [8, -10] }),
  brace: P({ tilt: 0.25, head: 0.25, f1: 0.5, f2: 0.1, b1: -0.45, b2: -0.35, hb: [24, -48], px: 20, py: -16, sa: -1.3, gp: 0.1 }),
  plant: P({ tilt: 0.2, f1: 0.6, f2: -0.2, b1: -0.55, b2: -0.4, px: 30, py: -40, sa: -Math.PI / 2 + 0.02, gp: 0.45, hb: [-26, -40] }),
  salute: P({ tilt: 0.05, head: -0.05, f1: 0.35, f2: 0, b1: -0.3, b2: -0.2, px: 12, py: -30, sa: -1.45, gp: 0.05, hb: [22, -32] }),
  // o mestre, curvado, apoiado na bengala
  master: P({ tilt: 0.3, head: -0.12, f1: 0.15, f2: 0.05, b1: -0.15, b2: -0.08, px: 28, py: -18, sa: -Math.PI / 2 + 0.08, gp: 0.12, hb: [-6, -10] }),
  masterTalk: P({ tilt: 0.22, head: -0.2, f1: 0.15, f2: 0.05, b1: -0.15, b2: -0.08, px: 28, py: -18, sa: -Math.PI / 2 + 0.08, gp: 0.12, hb: [26, -30] }),
};

// caminhar (k = 0) a correr (k = 1); ph = fase do passo
export function runPose(ph, k) {
  const A = 0.42 + 0.36 * k, s = Math.sin(ph), c = Math.cos(ph);
  const bend = 0.45 + 0.95 * k;
  const o = { ...BASE };
  o.tilt = 0.05 + 0.24 * k;
  o.head = -0.06 * k;
  o.f1 = A * s + 0.04;
  o.f2 = o.f1 - (0.06 + bend * Math.max(0, c));
  o.b1 = -A * s + 0.04;
  o.b2 = o.b1 - (0.06 + bend * Math.max(0, -c));
  // cajado: bengala ao andar, levado baixo e para trás ao correr
  o.px = 22 - 16 * k + 3 * s * (1 - k);
  o.py = -15 - 7 * k;
  o.sa = (-Math.PI / 2 + 0.16 + 0.08 * s) * (1 - k) + (Math.PI - 0.28) * k;
  o.gp = 0.12 * (1 - k) - 0.6 * k;
  o.hb = [6 - 14 * s * (0.4 + k), -18 + 6 * k + 3 * Math.abs(s)];
  return o;
}

export function mix(a, b, k) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const o = {};
  for (const key in a) {
    const va = a[key], vb = b[key];
    if (vb === undefined) o[key] = va;
    else if (typeof va === 'number' && typeof vb === 'number') o[key] = va + (vb - va) * k;
    else if (Array.isArray(va) && Array.isArray(vb)) o[key] = [va[0] + (vb[0] - va[0]) * k, va[1] + (vb[1] - va[1]) * k];
    else o[key] = k < 0.5 ? va : vb;
  }
  return o;
}

// aproxima a pose atual da pose alvo (suaviza todas as trocas de estado)
export function approach(cur, target, a) {
  for (const key in target) {
    const t = target[key];
    if (key === 'rot' || key === 'flipX') { cur[key] = t; continue; }
    const c = cur[key];
    if (typeof t === 'number' && typeof c === 'number') cur[key] = c + (t - c) * a;
    else if (Array.isArray(t) && Array.isArray(c)) { c[0] += (t[0] - c[0]) * a; c[1] += (t[1] - c[1]) * a; }
    else cur[key] = Array.isArray(t) ? [...t] : t;
  }
  return cur;
}

// braço em dois ossos: cotovelo para baixo
export function ik(s, t, l1, l2) {
  let dx = t[0] - s[0], dy = t[1] - s[1];
  let d = Math.hypot(dx, dy) || 0.001;
  const max = l1 + l2 - 0.5;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; }
  const hand = [s[0] + dx, s[1] + dy];
  const a = Math.atan2(dy, dx);
  const c = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const off = Math.acos(c);
  const e1 = [s[0] + Math.cos(a + off) * l1, s[1] + Math.sin(a + off) * l1];
  const e2 = [s[0] + Math.cos(a - off) * l1, s[1] + Math.sin(a - off) * l1];
  return [e1[1] > e2[1] ? e1 : e2, hand];
}

export function solve(p) {
  const sin = Math.sin, cos = Math.cos;
  const kf = [sin(p.f1) * TH, cos(p.f1) * TH], ff = [kf[0] + sin(p.f2) * SH, kf[1] + cos(p.f2) * SH];
  const kb = [sin(p.b1) * TH, cos(p.b1) * TH], fb = [kb[0] + sin(p.b2) * SH, kb[1] + cos(p.b2) * SH];
  const gy = Math.max(ff[1], fb[1]);
  const hy = gy + (p.hy - gy) * p.air;
  const S = [sin(p.tilt) * TORSO, -cos(p.tilt) * TORSO];
  const ht = p.tilt + p.head;
  const Hd = [S[0] + sin(ht) * 12, S[1] - cos(ht) * 12];
  const sh = [S[0] * 0.9, S[1] * 0.9 + 2];
  let s0, s1, hf, hb, ef, eb, hfa, hba;
  if (p.sfree > 0.5) {
    const d = [cos(p.ssa), sin(p.ssa)];
    const c = [p.sx, p.sy];
    s0 = [c[0] - d[0] * HALF, c[1] - d[1] * HALF]; s1 = [c[0] + d[0] * HALF, c[1] + d[1] * HALF];
    [ef, hfa] = ik(sh, p.hf, UP, FO);
    [eb, hba] = ik(sh, p.hb, UP, FO);
  } else {
    const d = [cos(p.sa), sin(p.sa)];
    // a mão da frente vai até onde alcança; o cajado acompanha a mão (nunca fica solto no ar)
    [ef, hfa] = ik(sh, [p.px, p.py], UP, FO);
    const c = [hfa[0] - d[0] * p.gp * HALF, hfa[1] - d[1] * p.gp * HALF];
    s0 = [c[0] - d[0] * HALF, c[1] - d[1] * HALF]; s1 = [c[0] + d[0] * HALF, c[1] + d[1] * HALF];
    hb = p.g2 != null ? [c[0] + d[0] * p.g2 * HALF, c[1] + d[1] * p.g2 * HALF] : p.hb;
    [eb, hba] = ik(sh, hb, UP, FO);
    // se a outra mão não alcança o ponto do cajado, ela escorrega ao longo dele até alcançar
    if (p.g2 != null && Math.hypot(hba[0] - hb[0], hba[1] - hb[1]) > 1) {
      let best = hb, bd = 1e9;
      for (let g = -1; g <= 1; g += 0.1) {
        const q = [c[0] + d[0] * g * HALF, c[1] + d[1] * g * HALF];
        const dd = Math.abs(Math.hypot(q[0] - sh[0], q[1] - sh[1]) - (UP + FO) * 0.82) + Math.abs(g - p.g2) * 8;
        if (Math.abs(g) > 0.04 && dd < bd && Math.hypot(q[0] - hfa[0], q[1] - hfa[1]) > 6) { bd = dd; best = q; }
      }
      [eb, hba] = ik(sh, best, UP, FO);
    }
  }
  return { hip: [p.hx, -hy], rot: p.rot, flip: p.flipX ? -1 : 1, kf, ff, kb, fb, S, Hd, sh, ef, hf: hfa, eb, hb: hba, s0, s1, tilt: p.tilt, ht, sit: p.sit > 0.5 };
}

// ponto do corpo → mundo
export function toWorld(rig, q, x, y, face, scale = 1) {
  const c = Math.cos(rig.rot), s = Math.sin(rig.rot);
  const lx = rig.hip[0] + q[0] * c - q[1] * s, ly = rig.hip[1] + q[0] * s + q[1] * c;
  return [x + lx * face * rig.flip * scale, y + ly * scale];
}
// ponta do cajado (a da frente quando ele aponta para a frente)
export const staffTip = (rig) => { const dx = (rig.s1[0] - rig.s0[0]) / 128, dy = (rig.s1[1] - rig.s0[1]) / 128; return [rig.s1[0] + dx * 26, rig.s1[1] + dy * 26]; };
export const staffMid = (rig) => [rig.s0[0] * 0.35 + rig.s1[0] * 0.65, rig.s0[1] * 0.35 + rig.s1[1] * 0.65];

// mão fechada em volta do cajado (ou solta): um toque de pincel atravessado
function hand(ctx, el, h, color, staffA) {
  const a = staffA != null ? staffA + Math.PI / 2 : Math.atan2(h[1] - el[1], h[0] - el[0]);
  dab(ctx, h[0], h[1], 4.6, 3.4, a, color);
}

// perna: calça num traço que afina no tornozelo; pé num toque de pincel
function leg(ctx, k, f, color) {
  stroke(ctx, [[0, 0], k, f], 9.5, { taper: [0.05, 0.3], color });
  const a = Math.atan2(f[1] - k[1], f[0] - k[0]) - Math.PI / 2;
  dab(ctx, f[0] + Math.cos(a) * 4, f[1] + Math.sin(a) * 4, 7, 3, a, color);
}

// manga larga do manto: estreita no ombro, abre no punho
function sleeve(ctx, sh, el, h, color) {
  const wr = [el[0] + (h[0] - el[0]) * 0.82, el[1] + (h[1] - el[1]) * 0.82];
  stroke(ctx, [sh, el, wr], 9, { taper: [0.15, 0], width: (u) => 0.75 + 0.55 * u * u, color });
}

// o desenho: silhueta de tinta, faixa açafrão, faixa de pano na cintura, cabeça raspada
export function drawMonk(ctx, rig, o) {
  const ink = o.ink ?? '#16130f', back = o.back ?? '#2c261f', sash = o.sash ?? '#a8401f';
  const sc = o.scale ?? 1, master = o.look === 'master';
  ctx.save();
  ctx.translate(o.x, o.y);
  // sombra no chão: aguada que se espalha
  if (o.ground != null) {
    const lift = Math.max(0, o.ground - o.y);
    const k = Math.max(0.4, 1 - lift / 400);
    ctx.globalAlpha *= 0.3 * Math.max(0.15, 1 - lift / 260) * (o.shadowA ?? 1);
    stroke(ctx, [[-30 * sc * k, lift + 3], [0, lift + 4], [30 * sc * k, lift + 3]], 8 * sc, { taper: [0.9, 0.9], color: '#0a0805' });
    ctx.globalAlpha /= 0.3 * Math.max(0.15, 1 - lift / 260) * (o.shadowA ?? 1);
  }
  ctx.scale(o.face * rig.flip * sc, sc);
  ctx.translate(rig.hip[0], rig.hip[1]);
  ctx.rotate(rig.rot);
  const staffA = Math.atan2(rig.s1[1] - rig.s0[1], rig.s1[0] - rig.s0[0]);

  if (rig.sit) drawStaff(ctx, rig, o);
  // perna e braço de trás (um tom mais claro: dá profundidade)
  leg(ctx, rig.kb, rig.fb, back);
  sleeve(ctx, rig.sh, rig.eb, rig.hb, back);
  hand(ctx, rig.eb, rig.hb, back, rig.sit ? null : staffA);
  leg(ctx, rig.kf, rig.ff, ink);

  // manto: tronco + saia que segue os joelhos, bainha em ondas de pano
  const n = [Math.cos(rig.tilt), Math.sin(rig.tilt)];
  const S = rig.S;
  const shF = [S[0] + n[0] * 10, S[1] + n[1] * 10 + 4], shB = [S[0] - n[0] * 12, S[1] - n[1] * 12 + 4];
  const wF = [n[0] * 12, n[1] * 12 - 2], wB = [-n[0] * 12, -n[1] * 12 - 2];
  let hemF, hemB;
  if (master) { hemF = [rig.ff[0] + 6, rig.ff[1] - 5]; hemB = [rig.fb[0] - 8, rig.fb[1] - 5]; }
  else if (rig.sit) { hemF = [rig.kf[0] + 8, rig.kf[1] + 2]; hemB = [-16, rig.kf[1] + 4]; }
  else {
    hemF = [rig.kf[0] + 6, rig.kf[1] + 5]; hemB = [rig.kb[0] - 6, rig.kb[1] + 5];
    const gap = hemF[0] - hemB[0];
    if (gap < 28) { const m = (hemF[0] + hemB[0]) / 2; hemF[0] = m + 14; hemB[0] = m - 14; }
  }
  const fl = o.flutter ?? 0, wave = Math.sin((o.t ?? 0) * 7) * fl;
  const hemMid = [(hemF[0] + hemB[0]) / 2, Math.max(hemF[1], hemB[1]) + 4];
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(wB[0], wB[1]);
  ctx.quadraticCurveTo(shB[0] - 5, (shB[1] + wB[1]) / 2, shB[0], shB[1]);
  ctx.quadraticCurveTo(S[0], S[1] - 4, shF[0], shF[1]);
  ctx.quadraticCurveTo(shF[0] + 3, (shF[1] + wF[1]) / 2, wF[0], wF[1]);
  ctx.quadraticCurveTo(hemF[0] + 3, (wF[1] + hemF[1]) / 2, hemF[0], hemF[1]);
  // bainha: duas ondas suaves de pano em vez de uma reta
  ctx.quadraticCurveTo((hemF[0] + hemMid[0]) / 2, hemMid[1] + 3, hemMid[0], hemMid[1] - 1);
  ctx.quadraticCurveTo((hemMid[0] + hemB[0]) / 2 - fl * 6, hemMid[1] + 4 + wave * 3, hemB[0] - fl * 14, hemB[1] - fl * 6 + wave * 2);
  ctx.quadraticCurveTo(wB[0] - 6 - fl * 8, (wB[1] + hemB[1]) / 2, wB[0], wB[1]);
  ctx.fill();
  // dobras do pano: dois toques claros e secos
  ctx.globalAlpha *= 0.32;
  stroke(ctx, [[wF[0] - 3, wF[1] + 4], [(wF[0] + hemF[0]) / 2 - 2, (wF[1] + hemF[1]) / 2], [hemF[0] - 5, hemF[1] - 2]], 1.6, { taper: [0.8, 0.9], color: '#f7f2e6' });
  stroke(ctx, [[wB[0] + 4, wB[1] + 6], [(wB[0] + hemB[0]) / 2 + 2, (wB[1] + hemB[1]) / 2 + 2], [hemB[0] + 6, hemB[1] - 3]], 1.3, { taper: [0.8, 0.9], color: '#f7f2e6' });
  ctx.globalAlpha /= 0.32;
  // faixa açafrão (kasaya) do ombro da frente até o quadril de trás
  stroke(ctx, [[shF[0] - n[0] * 3, shF[1] - 1], [S[0] * 0.45 + n[0] * 2, S[1] * 0.5], [wB[0] + 3, wB[1] + 3]], 7, { taper: [0.35, 0.55], color: sash });
  // faixa de pano na cintura, com o nó e as pontas soltas balançando
  const acc = o.accent ?? '#d4a72c';
  stroke(ctx, [[wB[0], wB[1] - 2], [0, -3], [wF[0], wF[1] - 2]], 4.5, { taper: [0.3, 0.3], color: acc });
  if (!rig.sit) {
    const kx = wB[0] + 2, ky = wB[1] - 1;
    stroke(ctx, [[kx, ky], [kx - 5 - fl * 6, ky + 8], [kx - 6 - fl * 12 + wave * 2, ky + 15]], 3.4, { taper: [0.2, 0.9], color: acc });
    stroke(ctx, [[kx + 1, ky], [kx - 1 - fl * 4, ky + 9 + wave], [kx - 2 - fl * 8, ky + 18]], 2.6, { taper: [0.2, 0.9], color: acc });
  }
  // brilho branco do pincel na borda do manto
  ctx.globalAlpha *= 0.7;
  stroke(ctx, [[shF[0] - 2, shF[1] + 4], [wF[0] + 3, (shF[1] + wF[1]) / 2], [wF[0] + 1, wF[1] + 2]], 1.6, { taper: [0.7, 0.8], color: '#f7f2e6' });
  ctx.globalAlpha /= 0.7;

  // cabeça raspada (o mestre tem barba branca)
  const Hd = rig.Hd;
  ctx.fillStyle = ink;
  ctx.beginPath(); ctx.ellipse(Hd[0] + 0.5, Hd[1], 9.6, 9.2, rig.ht, 0, TAU); ctx.fill();
  dab(ctx, Hd[0] + Math.sin(rig.ht) * 8.5 + 1.5, Hd[1] + 3, 3, 2.2, rig.ht + 1.2, ink); // queixo
  ctx.globalAlpha *= 0.75;
  stroke(ctx, [[Hd[0] - 6, Hd[1] - 3], [Hd[0] - 2, Hd[1] - 7.5], [Hd[0] + 4, Hd[1] - 7]], 1.8, { taper: [0.8, 0.8], color: '#f7f2e6' });
  ctx.globalAlpha /= 0.75;
  if (master) {
    // barba branca que nasce no queixo e cai solta
    const cx = Hd[0] + Math.sin(rig.ht) * 6 + 4, cy = Hd[1] + 8;
    for (let i = 0; i < 3; i++) {
      const sway = Math.sin((o.t ?? 0) * 2 + i) * 1.5;
      stroke(ctx, [[cx - 2 + i * 2, cy], [cx + i * 1.5, cy + 12], [cx - 2 + i * 2 + sway, cy + 24 + i * 3]], 3.6 - i * 0.6, { taper: [0.2, 0.95], color: '#e8e0cc' });
    }
  }
  if (o.eyes) dab(ctx, Hd[0] + 5, Hd[1] + 0.5, 3.4, 1.4, 0, o.eyes);

  if (!rig.sit) drawStaff(ctx, rig, o);
  // braço da frente por cima do cajado: a mão fecha em volta dele
  sleeve(ctx, rig.sh, rig.ef, rig.hf, ink);
  hand(ctx, rig.ef, rig.hf, ink, rig.sit ? null : staffA);
  ctx.restore();
}

function drawStaff(ctx, rig, o) {
  if (o.noStaff) return;
  const [a, b] = [rig.s0, rig.s1];
  stroke(ctx, [a, b], 5, { taper: [0.15, 0.15], color: o.staffInk ?? '#2a1e12', steps: 2 });
  // veio da madeira: um fio claro e seco
  ctx.globalAlpha *= 0.4;
  stroke(ctx, [[a[0] * 0.88 + b[0] * 0.12, a[1] * 0.88 + b[1] * 0.12 - 1], [a[0] * 0.12 + b[0] * 0.88, a[1] * 0.12 + b[1] * 0.88 - 1]], 1.2, { taper: [0.9, 0.9], color: '#d6aa64', steps: 2 });
  ctx.globalAlpha /= 0.4;
  // ponteiras de latão envelhecido
  const dx = (b[0] - a[0]) / 128, dy = (b[1] - a[1]) / 128;
  const cap = o.capColor ?? '#9c7a32';
  stroke(ctx, [[a[0] + dx, a[1] + dy], [a[0] + dx * 9, a[1] + dy * 9]], 6, { taper: [0.2, 0.2], color: cap, steps: 2 });
  if (o.look === 'master') { stroke(ctx, [[b[0] - dx, b[1] - dy], [b[0] - dx * 9, b[1] - dy * 9]], 6, { taper: [0.2, 0.2], color: cap, steps: 2 }); return; }
  brushHead(ctx, b, [dx, dy], o, cap);
}

// a ponta do cajado é um pincel: virola de latão e um tufo de pelos que enverga com o golpe;
// a ponta leva a tinta do último golpe (o.paint), que seca aos poucos (o.paintA)
function brushHead(ctx, b, d, o, cap) {
  const n = [-d[1], d[0]], bend = Math.max(-1, Math.min(1, o.bend ?? 0)) * 9;
  const at = (u, side) => {
    const curve = bend * u * u;
    // barriga de pincel de caligrafia: cheio perto da virola, afina até a ponta
    const hw = (3.6 + 3.4 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.35)) * (1 - u ** 3 * 0.9);
    return [b[0] + d[0] * (3 + u * 26) + n[0] * (side * hw + curve), b[1] + d[1] * (3 + u * 26) + n[1] * (side * hw + curve)];
  };
  // corpo do tufo: pelos bege, um pouco mais escuros perto da virola
  const hair = o.bristle ?? '#d9c59e', hairDark = o.bristleDark ?? '#a88d62';
  const L = [], R = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8; L.push(at(u, 1)); R.push(at(u, -1)); }
  const tip = at(1, 0), root = at(0, 0);
  const gr = ctx.createLinearGradient(root[0], root[1], tip[0], tip[1]);
  gr.addColorStop(0, hairDark); gr.addColorStop(0.35, hair); gr.addColorStop(1, hair);
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.moveTo(L[0][0], L[0][1]);
  for (const q of L) ctx.lineTo(q[0], q[1]);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  ctx.closePath(); ctx.fill();
  // fios: riscos finos mais escuros e mais claros ao longo do tufo
  for (let i = 0; i < 6; i++) {
    const side = (i - 2.5) / 2.6;
    stroke(ctx, [at(0.08, side), at(0.55, side * 1.02), at(0.97, side * 0.3)], 1, { taper: [0.3, 1], color: i % 2 ? (o.hairLight ?? 'rgba(250,244,228,.75)') : (o.hairDark ?? 'rgba(120,96,60,.6)'), steps: 3 });
  }
  // a ponta manchada de tinta: borrões irregulares que sobem pelos pelos; a tinta fresca do
  // golpe (paintA) cobre mais e mais forte, e quando seca fica só uma mancha
  const pa = o.paintA ?? 0;
  if (o.paint) {
    const k = 0.35 + 0.65 * pa;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (const q of L) ctx.lineTo(q[0], q[1]);
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath();
    ctx.clip();
    const reach = 0.62 - pa * 0.3;
    const blots = [[1, 0, 7, 1], [0.9, 0.5, 5.5, 0.95], [0.86, -0.6, 5, 0.9], [reach + 0.12, 0.8, 4, 0.75], [reach + 0.05, -0.3, 3.6, 0.7], [reach, 0.2, 3, 0.55], [0.78, 0.1, 6, 1]];
    for (const [u, side, r, a] of blots) {
      const q = at(Math.min(1, u), side);
      ctx.globalAlpha = a * k;
      dab(ctx, q[0], q[1], r * (0.7 + 0.3 * k), r * 0.6, Math.atan2(d[1], d[0]) + side * 0.4, o.paint);
    }
    // escorridos finos seguindo os pelos
    ctx.globalAlpha = 0.7 * k;
    for (const side of [-0.7, 0.15, 0.8]) stroke(ctx, [at(reach - 0.08 + Math.abs(side) * 0.1, side), at(0.92, side * 0.6)], 1.4, { taper: [0.9, 0.2], color: o.paint, steps: 2 });
    ctx.restore();
  }
  // virola de latão que prende o tufo
  stroke(ctx, [[b[0] - d[0] * 7, b[1] - d[1] * 7], [b[0] + d[0] * 4, b[1] + d[1] * 4]], 7.5, { taper: [0.15, 0.15], color: cap, steps: 2 });
  stroke(ctx, [[b[0] - d[0] * 2 - n[0] * 3.2, b[1] - d[1] * 2 - n[1] * 3.2], [b[0] - d[0] * 2 + n[0] * 3.2, b[1] - d[1] * 2 + n[1] * 3.2]], 1.4, { taper: [0, 0], color: '#5a4418', steps: 2 });
}

// atalho para figuras sem física (sombras do cap. VII, o mestre, inimigos com forma de monge)
export function figure(ctx, pose, o) {
  drawMonk(ctx, solve(pose), o);
}
