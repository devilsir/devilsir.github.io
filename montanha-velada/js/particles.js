// Pétalas de cerejeira (js/petal.js), respingos de tinta e folhas douradas levados pelo vento.
import { rng } from './rng.js';
import { newPetal, stepPetal, drawPetal } from './petal.js';

const KINDS = [
  { kind: 'petal', p: 0.7 },
  { kind: 'fleck', p: 0.86, colors: ['#16130f'] },
  { kind: 'leaf', p: 1, colors: ['#f2c318', '#d9a514'] },
];

export function createParticles() {
  const rand = rng(303);
  const list = [];

  const spawn = (p, W, H, initial) => {
    const r = rand();
    const k = KINDS.find((k) => r <= k.p);
    let x, y;
    if (initial) { x = rand() * W; y = rand() * H; }
    else if (rand() < 0.6) { x = rand() * W * 1.2; y = -20; }
    else { x = W + 20; y = rand() * H * 0.7; }
    if (k.kind === 'petal') return Object.assign(p, newPetal(rand, x, y), { kind: 'petal' });
    p.kind = k.kind;
    p.color = k.colors[Math.floor(rand() * k.colors.length)];
    p.size = k.kind === 'fleck' ? 0.8 + rand() * 1.8 : 4 + rand() * 5;
    p.x = x; p.y = y;
    p.vx = -(0.3 + rand() * 0.8);
    p.vy = 0.3 + rand() * 0.7;
    p.rot = rand() * Math.PI * 2;
    p.vr = (rand() - 0.5) * 2;
    p.phase = rand() * 10;
    return p;
  };

  let ready = false, g = 0;
  return {
    update(dt, t, W, H, gust = 0) {
      const want = Math.round(Math.min(70, (W * H) / 26000));
      if (!ready) { for (let i = 0; i < want; i++) list.push(spawn({}, W, H, true)); ready = true; }
      while (list.length < want) list.push(spawn({}, W, H, false));
      if (list.length > want) list.length = want;
      const k = dt * 60;
      // vento de fundo + rajadas (gust 0..1): tudo acelera, sobe um pouco e gira
      g += (gust - g) * Math.min(1, dt * 2);
      const wind = 0.6 + 0.5 * Math.sin(t * 0.2) + g * 3.2;
      for (const p of list) {
        if (p.kind === 'petal') {
          stepPetal(p, dt, t, wind);
          p.y -= g * 0.9 * Math.sin(t * 2 + p.ph) * k;
        } else {
          p.x += (p.vx * wind + Math.sin(t + p.phase) * 0.35) * k;
          p.y += (p.vy - g * 0.9 * Math.sin(t * 2 + p.phase)) * k;
          p.rot += p.vr * dt * (1 + g * 4);
        }
        if (p.x < -30 || p.y > H + 30) spawn(p, W, H, false);
      }
    },

    draw(ctx, t) {
      for (const p of list) {
        if (p.kind === 'petal') { drawPetal(ctx, p, t); continue; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.kind === 'fleck') {
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.scale(1, 0.25 + Math.abs(Math.cos(t * 1.7 + p.phase)) * 0.75);
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.moveTo(-p.size, 0);
          ctx.quadraticCurveTo(0, -p.size * 0.7, p.size, 0);
          ctx.quadraticCurveTo(0, p.size * 0.7, -p.size, 0);
          ctx.fill();
        }
        ctx.restore();
      }
    },
  };
}
