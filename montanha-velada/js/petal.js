// Pétala de cerejeira (usada na página e no jogo).
// Forma: gota larga com o entalhe em "V" na ponta, base estreita onde se prendia à flor.
// Cor: rosa claro no centro, mais saturado nas bordas, base rosada escura e uma nervura sutil.
// Desenhada UMA vez em pequenos canvas (frente e verso); a queda vira a pétala em 3D
// (escala horizontal = cos do giro), balança de um lado para o outro e plana devagar.

const TONES = [
  ['#fff1f4', '#f9c4d2', '#ee9bb3'],
  ['#ffe9ef', '#f6b3c6', '#e5869f'],
  ['#fff6f8', '#fbd3de', '#f1aabd'],
];
const R = 32; // raio do sprite em px
let sprites = null;

function shape(g, s) {
  g.beginPath();
  g.moveTo(0, s);
  g.bezierCurveTo(-s * 0.98, s * 0.42, -s * 0.86, -s * 0.78, -s * 0.26, -s * 0.97);
  g.quadraticCurveTo(-s * 0.09, -s * 0.84, 0, -s * 0.66);
  g.quadraticCurveTo(s * 0.09, -s * 0.84, s * 0.26, -s * 0.97);
  g.bezierCurveTo(s * 0.86, -s * 0.78, s * 0.98, s * 0.42, 0, s);
  g.closePath();
}

function sprite([light, mid, dark], back) {
  const c = document.createElement('canvas');
  c.width = c.height = R * 2 + 4;
  const g = c.getContext('2d');
  g.translate(R + 2, R + 2);
  shape(g, R);
  const fill = g.createRadialGradient(0, -R * 0.15, R * 0.05, 0, 0, R * 1.05);
  fill.addColorStop(0, back ? mid : light);
  fill.addColorStop(0.6, mid);
  fill.addColorStop(1, dark);
  g.fillStyle = fill;
  g.fill();
  // base mais escura, onde a pétala se prendia
  const base = g.createRadialGradient(0, R * 0.95, 0, 0, R * 0.95, R * 0.75);
  base.addColorStop(0, 'rgba(205, 80, 118, 0.6)');
  base.addColorStop(1, 'rgba(205, 80, 118, 0)');
  shape(g, R);
  g.fillStyle = base;
  g.fill();
  // nervuras finas
  g.strokeStyle = back ? 'rgba(190, 80, 110, 0.32)' : 'rgba(210, 110, 140, 0.22)';
  g.lineWidth = 1.1;
  for (const a of [-0.35, 0, 0.35]) {
    g.beginPath();
    g.moveTo(0, R * 0.85);
    g.quadraticCurveTo(R * a * 0.6, 0, R * a, -R * 0.62);
    g.stroke();
  }
  // brilho no lado da luz
  if (!back) {
    const hi = g.createLinearGradient(-R, -R, R * 0.2, R * 0.2);
    hi.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    hi.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    shape(g, R);
    g.fillStyle = hi;
    g.fill();
  }
  return c;
}

function getSprites() {
  if (!sprites) sprites = TONES.map((t) => [sprite(t, false), sprite(t, true)]);
  return sprites;
}

export function newPetal(rand, x, y) {
  return {
    x, y,
    size: 4.5 + rand() * 5,
    vx: -(0.2 + rand() * 0.55), vy: 0.32 + rand() * 0.4,
    ph: rand() * 6.283, sway: 0.7 + rand() * 0.9, amp: 0.5 + rand() * 0.8,
    flip: 1.1 + rand() * 2.2, spin: (rand() - 0.5) * 0.9, rot0: rand() * 6.283,
    tone: Math.floor(rand() * TONES.length),
  };
}

// wind: multiplicador do vento horizontal (rajadas aumentam)
export function stepPetal(p, dt, t, wind = 1) {
  const k = dt * 60;
  const s = Math.sin(t * p.sway + p.ph);
  // balança como folha caindo: desliza para o lado e "plana" (desce menos) nos extremos
  p.x += (p.vx * wind + s * p.amp) * k;
  p.y += p.vy * (0.55 + 0.45 * Math.abs(Math.cos(t * p.sway + p.ph))) * k;
  p.rot = p.rot0 + s * 0.8 + t * p.spin * (1 + (wind - 1) * 0.6);
}

export function drawPetal(ctx, p, t, alpha = 0.95) {
  const turn = Math.cos(t * p.flip + p.ph);
  const [front, back] = getSprites()[p.tone];
  const sx = Math.max(0.12, Math.abs(turn));
  const sy = 0.78 + 0.22 * Math.sin(t * p.flip * 0.7 + p.ph);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.scale(sx, sy);
  ctx.globalAlpha = alpha * (0.75 + 0.25 * sx);
  const d = p.size;
  ctx.drawImage(turn >= 0 ? front : back, -d, -d, d * 2, d * 2);
  ctx.restore();
}
