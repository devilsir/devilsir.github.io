// Paralaxe por rolagem e mouse. data-depth: 0 = muito longe (anda devagar), 1 = plano da página,
// >1 = mais perto que a página (anda mais rápido). data-fade: some ao rolar para baixo.
// watch(el, fn) recebe o progresso (0..1) da cena enquanto ela estiver visível.
import { clamp, reduceMotion } from './rng.js';

export function createParallax() {
  const still = reduceMotion();
  const scenes = [...document.querySelectorAll('.scene')].map((el) => ({
    el,
    items: [...el.querySelectorAll('[data-depth]')].map((n) => ({ n, d: +n.dataset.depth, fade: n.hasAttribute('data-fade') })),
    watchers: [],
    progress: 0,
  }));

  let mx = 0, my = 0, smx = 0, smy = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

  return {
    watch(el, fn) { scenes.find((s) => s.el === el)?.watchers.push(fn); },

    update() {
      smx += (mx - smx) * 0.05;
      smy += (my - smy) * 0.05;
      const vh = innerHeight;
      let active = null;
      // lê todas as posições ANTES de escrever qualquer transform (evita recálculo forçado de estilo/layout a cada cena)
      const rects = scenes.map((s) => s.el.getBoundingClientRect());
      const t = performance.now() / 1000;
      for (let si = 0; si < scenes.length; si++) {
        const s = scenes[si], r = rects[si];
        if (r.top <= vh / 2 && r.bottom >= vh / 2) active = s.el;
        if (r.bottom < -vh * 0.2 || r.top > vh * 1.2) continue;
        s.progress = clamp((vh - r.top) / (r.height + vh));
        s.watchers.forEach((fn) => fn(s.progress));
        if (still) continue;
        const c = r.top + r.height / 2 - vh / 2;
        for (const it of s.items) {
          const d1 = Math.min(it.d, 1);
          // câmera flutuando: deriva lenta e contínua, maior nos planos da frente
          const sway = Math.sin(t * 0.07 + it.d * 2) * d1 * 14;
          const ty = -c * (1 - it.d) * 0.45 - smy * d1 * 18 + Math.cos(t * 0.05 + it.d) * d1 * 5;
          const tx = -smx * d1 * 36 + sway;
          // dolly: a câmera avança devagar enquanto a cena passa (planos da frente crescem mais)
          const zoom = it.fade ? 1 : 1 + (s.progress - 0.35) * 0.11 * d1;
          it.n.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${zoom.toFixed(4)})`;
          if (it.fade) it.n.style.opacity = clamp(1 - Math.max(0, -r.top) / (vh * 0.6)).toFixed(3);
        }
      }
      return active;
    },
  };
}
