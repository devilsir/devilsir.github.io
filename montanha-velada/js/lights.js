// Luzes que dão escala e calma às cenas:
// - lanternas de papel subindo ao céu bem devagar (.sky-lanterns, data-count / data-seed)
// - poeira dourada flutuando dentro dos raios de sol (.motes, data-count / data-seed)
// Só cria os elementos; o movimento é todo em CSS (css/cinema.css), só transform/opacity.
import { rng } from './rng.js';

const pct = (v) => `${(v * 100).toFixed(1)}%`;

export function buildSkyLanterns() {
  document.querySelectorAll('.sky-lanterns').forEach((box) => {
    const rand = rng(+box.dataset.seed || 4);
    const n = +box.dataset.count || 8;
    for (let i = 0; i < n; i++) {
      const far = rand(); // 0 = perto, 1 = bem longe (menor, mais apagada, mais lenta)
      const el = document.createElement('i');
      el.className = 'sky-lantern';
      const dur = 34 + far * 30 + rand() * 10;
      el.style.cssText =
        `left:${pct(0.04 + rand() * 0.92)};` +
        `--sz:${(22 - far * 14).toFixed(1)}px;--o:${(0.95 - far * 0.45).toFixed(2)};` +
        `--dur:${dur.toFixed(1)}s;--delay:${(-rand() * dur).toFixed(1)}s;` +
        `--sway:${(10 + rand() * 26).toFixed(0)}px;--sdur:${(5 + rand() * 5).toFixed(1)}s`;
      box.append(el);
    }
  });
}

export function buildMotes() {
  document.querySelectorAll('.motes').forEach((box) => {
    const rand = rng(+box.dataset.seed || 9);
    const n = +box.dataset.count || 24;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('i');
      const dur = 9 + rand() * 12;
      el.style.cssText =
        `left:${pct(rand())};top:${pct(rand())};` +
        `--s:${(2 + rand() * 4).toFixed(1)}px;--dx:${((rand() - 0.5) * 80).toFixed(0)}px;--dy:${(-30 - rand() * 70).toFixed(0)}px;` +
        `--dur:${dur.toFixed(1)}s;--delay:${(-rand() * dur).toFixed(1)}s`;
      box.append(el);
    }
  });
}
