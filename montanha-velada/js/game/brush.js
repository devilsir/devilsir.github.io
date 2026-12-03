// Traço de pincel para o canvas: uma linha que engrossa e afina como a ponta de um pincel
// (largura variável ao longo do caminho), em vez de linhas de espessura fixa, círculos e retângulos.
//
//   stroke(ctx, pts, w, { taper: [início, fim], color, bulge })
//     pts: [[x, y], ...] (passa por todos, suavizado); w: largura máxima
//     taper: quanto afina em cada ponta (0 = cheia, 1 = ponta fina)
//     bulge: barriga no meio do traço (0..1)
//   dab(ctx, x, y, rx, ry, a, color)  — toque de pincel (gota ovalada levemente pontuda)

function smooth(pts, n = 6) {
  if (pts.length < 3) {
    const out = [];
    const [a, b] = pts.length === 1 ? [pts[0], pts[0]] : pts;
    for (let i = 0; i <= n; i++) out.push([a[0] + (b[0] - a[0]) * (i / n), a[1] + (b[1] - a[1]) * (i / n)]);
    return out;
  }
  // Catmull-Rom
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export function stroke(ctx, pts, w, o = {}) {
  const P = smooth(pts, o.steps ?? 6);
  const [t0, t1] = o.taper ?? [0.6, 0.85];
  const bulge = o.bulge ?? 0;
  const L = [], R = [];
  const n = P.length - 1;
  for (let i = 0; i <= n; i++) {
    const u = n ? i / n : 0;
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    // perfil: sobe rápido no começo, sustenta e afina no fim
    const head = Math.min(1, u / 0.18), tail = Math.min(1, (1 - u) / 0.3);
    let k = (1 - t0 * (1 - head)) * (1 - t1 * (1 - tail));
    k *= 1 + bulge * Math.sin(Math.PI * u);
    if (o.width) k *= o.width(u);
    const hw = (w * k) / 2;
    L.push([P[i][0] - dy * hw, P[i][1] + dx * hw]);
    R.push([P[i][0] + dy * hw, P[i][1] - dx * hw]);
  }
  ctx.fillStyle = o.color ?? ctx.fillStyle;
  ctx.beginPath();
  ctx.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
  // ponta arredondada no fim
  const e = P[n], er = Math.hypot(L[n][0] - R[n][0], L[n][1] - R[n][1]) / 2;
  if (er > 0.6) ctx.arc(e[0], e[1], er, Math.atan2(L[n][1] - e[1], L[n][0] - e[0]), Math.atan2(R[n][1] - e[1], R[n][0] - e[0]), true);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
  const s = P[0], sr = Math.hypot(L[0][0] - R[0][0], L[0][1] - R[0][1]) / 2;
  if (sr > 0.6) ctx.arc(s[0], s[1], sr, Math.atan2(R[0][1] - s[1], R[0][0] - s[0]), Math.atan2(L[0][1] - s[1], L[0][0] - s[0]), true);
  ctx.closePath();
  ctx.fill();
}

export function dab(ctx, x, y, rx, ry, a = 0, color) {
  if (color) ctx.fillStyle = color;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(a);
  ctx.beginPath();
  ctx.moveTo(-rx, 0);
  ctx.bezierCurveTo(-rx, -ry * 1.1, rx * 0.6, -ry, rx, 0);
  ctx.bezierCurveTo(rx * 0.6, ry, -rx, ry * 1.1, -rx, 0);
  ctx.fill();
  ctx.restore();
}

// asa de ave vista de lado. f = abertura (-0.7 abaixada … 1 erguida), len = envergadura,
// fill = cor da asa, tip = cor das penas da ponta, line = contorno do bordo de ataque
export function wing(ctx, x, y, f, o = {}) {
  const len = o.len ?? 60, fold = o.fold ?? 0;
  const sy = Math.abs(f) < 0.12 ? 0.12 * Math.sign(f || 1) : f; // nunca fica totalmente de perfil
  const L = len / 60, back = 1 - fold * 0.5;
  // asa apontando para cima, varrida para trás; achatada por sy (perspectiva da batida)
  const P = (px, py) => [x + px * L * back, y + py * L * sy * (1 - fold * 0.45)];
  const lead = [P(2, 0), P(7, -24), P(1, -46), P(-12, -60)];
  const trail = [P(-12, -60), P(-20, -50), P(-24, -30), P(-18, -6), P(-8, 2)];
  ctx.fillStyle = o.fill ?? '#f6f1e6';
  ctx.beginPath();
  ctx.moveTo(lead[0][0], lead[0][1]);
  ctx.bezierCurveTo(lead[1][0], lead[1][1], lead[2][0], lead[2][1], lead[3][0], lead[3][1]);
  ctx.bezierCurveTo(trail[1][0], trail[1][1], trail[2][0], trail[2][1], trail[3][0], trail[3][1]);
  ctx.quadraticCurveTo(trail[4][0], trail[4][1], lead[0][0], lead[0][1]);
  ctx.fill();
  // penas da ponta e da borda de fuga, em pinceladas que se abrem como dedos
  const n = o.feathers ?? 6;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const root = P(-4 - u * 16, -52 + u * 30);
    const tipP = P(-14 - u * 14 - (1 - u) * 4, -62 + u * 30 + (1 - u) * 2);
    const ext = 1 + (o.spread ?? 0.25) * (1 - u);
    const tip = [root[0] + (tipP[0] - root[0]) * ext * 1.5, root[1] + (tipP[1] - root[1]) * ext * 1.5];
    stroke(ctx, [root, tip], (o.fw ?? 5) * L * (1 - u * 0.3), { taper: [0.2, 0.95], color: o.tip ?? '#16130f' });
  }
  if (o.line) stroke(ctx, [lead[0], lead[1], lead[2], lead[3]], 2.2 * L, { taper: [0.3, 0.9], color: o.line, steps: 4 });
}
