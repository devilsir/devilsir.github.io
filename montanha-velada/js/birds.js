// Garças brancas de pontas negras atravessando o céu (só CSS anima o voo e o bater de asas).
import { rng } from './rng.js';

const CRANE = `<svg viewBox="0 0 120 60" aria-hidden="true">
  <path class="wing far" d="M58,30 Q46,4 26,2 Q40,14 50,30 Z" fill="url(#g-wing)" opacity=".75"/>
  <path d="M38,33 L6,37" stroke="#16130f" stroke-width="1.6" stroke-linecap="round"/>
  <ellipse cx="60" cy="32" rx="22" ry="6.5" fill="#f6f1e4" stroke="#16130f" stroke-width="1.2"/>
  <path d="M80,30 Q95,23 107,25" stroke="#f6f1e4" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <path d="M80,30 Q95,23 107,25" stroke="#16130f" stroke-width=".8" fill="none" opacity=".5"/>
  <path d="M107,25 L119,27" stroke="#16130f" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="105" cy="24" r="2.2" fill="#b3271c"/>
  <path class="wing near" d="M62,30 Q48,-2 22,-4 Q40,12 52,31 Z" fill="url(#g-wing)" stroke="#16130f" stroke-width=".8"/>
</svg>`;

export function buildBirds(container, count = 5) {
  if (!container) return;
  const rand = rng(101);
  for (let i = 0; i < count; i++) {
    const b = document.createElement('div');
    const dur = 26 + rand() * 18;
    b.className = 'crane' + (rand() < 0.5 ? ' rtl' : '');
    b.style.setProperty('--dur', `${dur.toFixed(1)}s`);
    b.style.setProperty('--delay', `${(-rand() * dur).toFixed(1)}s`);
    b.style.setProperty('--y', `${(6 + rand() * 30).toFixed(1)}%`);
    b.style.setProperty('--scale', (0.45 + rand() * 0.6).toFixed(2));
    b.style.setProperty('--flap', `${(0.9 + rand() * 0.5).toFixed(2)}s`);
    b.innerHTML = CRANE;
    container.append(b);
  }
}
