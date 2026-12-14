// Canvas fixo sobre a página: fita dourada + partículas.
import { createRibbon } from './ribbon.js';
import { createParticles } from './particles.js';

export function createFx(canvas, gust = () => 0, maxDpr = 2) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0;
  const resize = () => {
    const dpr = Math.min(maxDpr, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener('resize', resize);

  const ribbon = createRibbon();
  // blocos de texto que a fita deve evitar (só os que estão na tela)
  const texts = [...document.querySelectorAll('.panel, .hero-title')];
  const textRects = () => {
    const out = [];
    for (const el of texts) {
      const first = el.querySelector('.chapter-num, .eyebrow') || el.firstElementChild;
      const last = el.lastElementChild;
      if (!first || !last) continue;
      const a = first.getBoundingClientRect(), b = last.getBoundingClientRect(), box = el.getBoundingClientRect();
      if (b.bottom < 0 || a.top > H) continue;
      out.push({ left: box.left, right: box.right, top: a.top, bottom: b.bottom });
    }
    return out;
  };
  const parts = createParticles();
  let last = performance.now(), rects = null;

  return {
    // mede os textos antes das escritas do quadro (main.js); step usa essa medida
    measure() { rects = textRects(); },
    step(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      parts.update(dt, t, W, H, gust(t));
      ribbon.update(dt, t, W, H, rects || textRects());
      rects = null;
      ribbon.draw(ctx, t);
      parts.draw(ctx, t);
    },
  };
}
