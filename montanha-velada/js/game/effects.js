// Efeitos do combate, em coordenadas do mundo: cortes em pincelada (preto com núcleo branco,
// como os traços do vídeo), respingos de tinta que mancham o chão, anéis de choque, selos
// vermelhos com um ideograma, pétalas e o fio dourado. Mais tremor de tela e "hit-stop".
import { newPetal, stepPetal, drawPetal } from '../petal.js';

const GROUND = 600;
let rand = Math.random;

export function createEffects() {
  const slashes = [], drops = [], stains = [], rings = [], seals = [], petals = [], threads = [], puffs = [], stars = [], sparks = [];
  let shake = 0, stop = 0;

  return {
    get shake() { return shake; },
    // pausa curtíssima no impacto: dá peso ao golpe
    hitStop(t) { stop = Math.max(stop, t); },
    consumeStop(dt) { if (stop > 0) { stop -= dt; return true; } return false; },
    addShake(v) { shake = Math.min(18, shake + v); },

    // arco de pincel: centro, raio, ângulo inicial, varredura (rad), espessura, cor do núcleo
    slash(x, y, r, a0, sweep, w = 26, opts = {}) {
      slashes.push({ x, y, r, a0, sweep, w, t: 0, dur: opts.dur ?? 0.26, gold: opts.gold, ink: opts.ink ?? '#100d0a' });
    },
    splat(x, y, n = 14, color = '#100d0a', power = 1) {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (rand() - 0.5) * Math.PI * 1.6;
        const v = (200 + rand() * 520) * power;
        drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.5 + rand() * 3.8, color, life: 1.4 });
      }
    },
    ring(x, y, r = 120, color = 'rgba(16,13,10,.8)', w = 10) { rings.push({ x, y, r, color, w, t: 0 }); },
    seal(x, y, ch = '破') { seals.push({ x, y, ch, t: 0 }); },
    petalBurst(x, y, n = 10) {
      for (let i = 0; i < n; i++) {
        const p = newPetal(rand, x + (rand() - 0.5) * 60, y - rand() * 80);
        p.vx = (rand() - 0.5) * 3; p.vy = 0.3 + rand() * 0.6; p.size *= 1.4;
        petals.push(p);
      }
    },
    // petalas que caem do céu (ambiente da fase)
    ambientPetal(x, y) { const p = newPetal(rand, x, y); p.size *= 1.5; petals.push(p); },
    thread(x, y, r) { threads.push({ x, y, r, t: 0 }); },
    // poeira de tinta clara levantada do chão (pouso, golpe no chão)
    dust(x, y, n = 8) {
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1;
        puffs.push({ x: x + side * rand() * 20, y: y - 4, vx: side * (60 + rand() * 220), vy: -30 - rand() * 90, r: 8 + rand() * 12, t: 0, life: 0.5 + rand() * 0.4 });
      }
    },
    // estrela de impacto: pinceladas que explodem do ponto atingido
    impact(x, y, heavy) { stars.push({ x, y, t: 0, r: heavy ? 70 : 46, rot: rand() * Math.PI, n: heavy ? 9 : 6 }); },
    spark(x, y) {
      for (let i = 0; i < 8; i++) { const a = rand() * Math.PI * 2, v = 200 + rand() * 300; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0 }); }
    },

    update(dt, t, wind = 1) {
      shake = Math.max(0, shake - dt * 40);
      for (const s of slashes) s.t += dt;
      for (const d of drops) {
        d.vy += 1800 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt;
        if (d.y > GROUND + 8 && d.vy > 0) { stains.push({ x: d.x, r: d.r * 1.8, color: d.color, life: 4 }); d.life = 0; }
      }
      for (const s of stains) s.life -= dt;
      for (const r of rings) r.t += dt;
      for (const s of seals) s.t += dt;
      for (const p of petals) { stepPetal(p, dt, t, wind); p.life = (p.life ?? 9) - dt; }
      for (const th of threads) th.t += dt;
      for (const q of puffs) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.pow(0.05, dt); q.vy *= Math.pow(0.2, dt); }
      for (const q of stars) q.t += dt;
      for (const q of sparks) { q.t += dt; q.vy += 1400 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
      prune(puffs, (q) => q.t < q.life);
      prune(stars, (q) => q.t < 0.22);
      prune(sparks, (q) => q.t < 0.4);
      prune(slashes, (s) => s.t < s.dur + 0.2);
      prune(drops, (d) => d.life > 0);
      prune(stains, (s) => s.life > 0);
      prune(rings, (r) => r.t < 0.5);
      prune(seals, (s) => s.t < 1.4);
      prune(petals, (p) => p.life > 0 && p.y < GROUND + 140);
      prune(threads, (th) => th.t < 0.9);
      if (stains.length > 120) stains.splice(0, stains.length - 120);
    },

    drawGround(ctx) {
      for (const s of stains) {
        ctx.globalAlpha = Math.min(1, s.life) * 0.55;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.ellipse(s.x, GROUND + 4, s.r * 1.6, s.r * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },

    draw(ctx, t) {
      for (const q of puffs) {
        const k = q.t / q.life;
        ctx.globalAlpha = (1 - k) * 0.5;
        ctx.fillStyle = '#d9ceb4';
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.6 + k), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const th of threads) drawThread(ctx, th);
      for (const s of slashes) drawSlash(ctx, s);
      for (const d of drops) {
        ctx.fillStyle = d.color;
        ctx.globalAlpha = Math.min(1, d.life * 2);
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, d.r, d.r * (1 + Math.min(1.5, Math.abs(d.vy) / 900)), Math.atan2(d.vy, d.vx) + Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const r of rings) {
        const k = r.t / 0.5;
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.w * (1 - k) + 1;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.r * (0.3 + k), r.r * (0.3 + k) * 0.32, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (const q of stars) {
        const k = q.t / 0.22;
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(q.rot);
        ctx.globalAlpha = 1 - k;
        for (let i = 0; i < q.n; i++) {
          const a = (i / q.n) * Math.PI * 2, r0 = q.r * (0.15 + k * 0.5), r1 = q.r * (0.5 + k * 0.7) * (i % 2 ? 0.7 : 1);
          ctx.fillStyle = i % 2 ? '#f7f2e6' : '#100d0a';
          ctx.beginPath();
          ctx.moveTo(Math.cos(a - 0.12) * r0, Math.sin(a - 0.12) * r0);
          ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a + 0.12) * r0, Math.sin(a + 0.12) * r0);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.fillStyle = '#fff3b0';
      for (const q of sparks) { ctx.globalAlpha = 1 - q.t / 0.4; ctx.fillRect(q.x - 2, q.y - 2, 4, 4); }
      ctx.globalAlpha = 1;
      for (const p of petals) drawPetal(ctx, p, t, Math.min(1, p.life));
      for (const s of seals) {
        const k = s.t / 1.4;
        ctx.save();
        ctx.translate(s.x, s.y - k * 60);
        ctx.rotate(-0.12);
        ctx.globalAlpha = k < 0.15 ? k / 0.15 : 1 - Math.max(0, (k - 0.6) / 0.4);
        const sz = 46 * (k < 0.12 ? 1.6 - k * 5 : 1);
        ctx.fillStyle = '#b8322a';
        ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
        ctx.fillStyle = '#f7eedb';
        ctx.font = `700 ${sz * 0.72}px "Noto Serif SC", "Songti SC", serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(s.ch, 0, 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
    clear() { [slashes, drops, stains, rings, seals, petals, threads, puffs, stars, sparks].forEach((a) => (a.length = 0)); shake = 0; stop = 0; },
  };
}

function prune(arr, keep) {
  let j = 0;
  for (let i = 0; i < arr.length; i++) if (keep(arr[i])) arr[j++] = arr[i];
  arr.length = j;
}

// o corte: faixa de tinta ao longo de um arco, grossa no meio e fina nas pontas,
// com núcleo claro deslocado para dentro (o "reflexo" branco do pincel)
function drawSlash(ctx, s) {
  const grow = Math.min(1, s.t / (s.dur * 0.45));
  const fade = Math.max(0, 1 - Math.max(0, s.t - s.dur * 0.5) / (s.dur * 0.7));
  if (fade <= 0) return;
  const N = 22, end = s.sweep * grow;
  const outer = [], inner = [], cO = [], cI = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = s.a0 + end * u;
    const th = s.w * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.7 * (0.85 + 0.15 * Math.sin(u * 17));
    const cx = Math.cos(a), cy = Math.sin(a);
    outer.push([s.x + cx * (s.r + th / 2), s.y + cy * (s.r + th / 2)]);
    inner.push([s.x + cx * (s.r - th / 2), s.y + cy * (s.r - th / 2)]);
    const core = th * 0.28 * (0.4 + 0.6 * Math.sin(Math.PI * u));
    cO.push([s.x + cx * (s.r + core / 2 - th * 0.1), s.y + cy * (s.r + core / 2 - th * 0.1)]);
    cI.push([s.x + cx * (s.r - core / 2 - th * 0.1), s.y + cy * (s.r - core / 2 - th * 0.1)]);
  }
  ctx.globalAlpha = fade;
  poly(ctx, outer, inner, s.gold ? '#c99a12' : s.ink);
  ctx.globalAlpha = fade * 0.95;
  poly(ctx, cO, cI, s.gold ? '#fff3b0' : '#f7f2e6');
  ctx.globalAlpha = 1;
}

function poly(ctx, a, b, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(a[0][0], a[0][1]);
  for (let i = 1; i < a.length; i++) ctx.lineTo(a[i][0], a[i][1]);
  for (let i = b.length - 1; i >= 0; i--) ctx.lineTo(b[i][0], b[i][1]);
  ctx.closePath();
  ctx.fill();
}

// o Fio Dourado: uma fita que gira em espiral em volta do andarilho e se abre
function drawThread(ctx, th) {
  const k = th.t / 0.9;
  const R = th.r * (0.25 + k * 0.9);
  ctx.save();
  ctx.globalAlpha = 1 - k ** 2;
  for (let band = 0; band < 2; band++) {
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, a = u * Math.PI * 3.2 + k * 8 + band * Math.PI;
      const rr = R * (0.4 + 0.6 * u);
      const x = th.x + Math.cos(a) * rr, y = th.y - 60 + Math.sin(a) * rr * 0.45;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = band ? '#fff3b0' : '#f2c318';
    ctx.lineWidth = band ? 3 : 12 * (1 - k) + 2;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(242, 195, 24, 0.9)';
    ctx.shadowBlur = 18;
    ctx.stroke();
  }
  ctx.restore();
}
