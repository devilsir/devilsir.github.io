// O fio dourado: uma fita que flutua pela tela, se torce (mostrando o avesso mais escuro)
// e é levemente atraída pelo mouse. Corrente de pontos com distância fixa entre eles.
// Desvia dos blocos de texto (avoid) e fica quase transparente quando passa por cima deles.

const N = 56, SEG = 8;

export function createRibbon() {
  const pts = Array.from({ length: N }, (_, i) => ({ x: innerWidth * 0.78 - i * SEG, y: innerHeight * 0.3 }));
  let mx = null, my = null;
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; });
  addEventListener('pointerleave', () => { mx = my = null; });

  return {
    update(dt, t, W, H, avoid = []) {
      const k = Math.min(3, dt * 60);
      this.avoid = avoid;
      const seg = SEG * Math.min(1, Math.max(0.6, W / 1200)); // fita mais curta em telas estreitas
      // fica na metade direita, abaixo da faixa do título
      let hx = W * (0.8 + 0.08 * Math.sin(t * 0.31) + 0.04 * Math.sin(t * 0.73));
      let hy = H * (0.62 + 0.14 * Math.sin(t * 0.23 + 1) + 0.05 * Math.cos(t * 0.91));
      if (mx !== null) { hx += (mx - hx) * 0.15; hy += (my - hy) * 0.15; }
      // se o alvo cair sobre um texto, vai para a margem livre mais próxima (direita, abaixo ou acima)
      for (const r of avoid) {
        if (hx > r.left - 50 && hx < r.right + 50 && hy > r.top - 50 && hy < r.bottom + 50) {
          if (W - r.right > 140) hx = r.right + (W - r.right) * 0.55;
          else if (H - r.bottom > 140) hy = r.bottom + (H - r.bottom) * 0.5;
          else if (r.top > 140) hy = r.top * 0.5;
        }
      }
      const h = pts[0];
      h.x += (hx - h.x) * 0.035 * k;
      h.y += (hy - h.y) * 0.035 * k;
      for (let i = 1; i < N; i++) {
        const p = pts[i], q = pts[i - 1];
        p.y += 0.35 * k;
        p.x -= (0.25 + 0.45 * Math.sin(t * 0.8 + i * 0.12)) * k;
        const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1;
        p.x = q.x + (dx / d) * seg;
        p.y = q.y + (dy / d) * seg;
      }
    },

    draw(ctx, t) {
      const avoid = this.avoid || [];
      const over = pts.map((p) => avoid.some((r) => p.x > r.left - 12 && p.x < r.right + 12 && p.y > r.top - 12 && p.y < r.bottom + 12));
      // a transparência sobre o texto entra e sai suave ao longo da fita
      const veil = over.map((_, i) => { let v = 0; for (let j = -3; j <= 3; j++) v = Math.max(v, over[i + j] ? 1 - Math.abs(j) / 4 : 0); return v; });
      const widths = pts.map((_, i) => 8 * Math.sin(t * 1.6 - i * 0.17) * (1 - (i / N) * 0.65));
      const normals = pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        return [-dy / d, dx / d];
      });
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 0.8;
      for (let i = 0; i < N - 1; i++) {
        const p = pts[i], q = pts[i + 1], w1 = widths[i], w2 = widths[i + 1];
        const [n1x, n1y] = normals[i], [n2x, n2y] = normals[i + 1];
        const front = w1 + w2 > 0;
        const col = front ? '#f2c318' : '#a87a0a';
        ctx.fillStyle = col;
        ctx.strokeStyle = col;
        ctx.globalAlpha = (0.95 - (i / N) * 0.35) * (1 - 0.8 * veil[i]);
        ctx.beginPath();
        ctx.moveTo(p.x + n1x * w1, p.y + n1y * w1);
        ctx.lineTo(q.x + n2x * w2, q.y + n2y * w2);
        ctx.lineTo(q.x - n2x * w2, q.y - n2y * w2);
        ctx.lineTo(p.x - n1x * w1, p.y - n1y * w1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // fio de brilho no centro da fita
      ctx.globalAlpha = 0.5 * (1 - 0.8 * Math.max(...veil.slice(0, 20)));
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      pts.slice(0, N * 0.7).forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();
    },
  };
}
