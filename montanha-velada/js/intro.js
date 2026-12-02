// Abertura: tela de tinta com moldura dourada e o título; depois um borrão de tinta
// "abre um buraco" no preto e revela a paisagem. Clique ou tecla pula.
import { svgURL, reduceMotion } from './rng.js';

function blot() {
  let drops = '';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + Math.random() * 0.4, d = 70 + Math.random() * 22;
    drops += `<circle cx="${(100 + Math.cos(a) * d).toFixed(1)}" cy="${(100 + Math.sin(a) * d).toFixed(1)}" r="${(3 + Math.random() * 7).toFixed(1)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><filter id="r" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G"/></filter><g filter="url(#r)"><circle cx="100" cy="100" r="60"/>${drops}</g></svg>`;
}

export function playIntro() {
  return new Promise((resolve) => {
    const el = document.getElementById('intro');
    const unlock = () => document.documentElement.classList.remove('intro-lock');
    if (!el || reduceMotion()) { el?.remove(); unlock(); resolve(); return; }

    el.style.setProperty('--blot', `url("${svgURL(blot())}")`);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      el.classList.add('open');
      setTimeout(resolve, 350);
      setTimeout(() => { el.remove(); unlock(); }, 1500);
    };
    const timer = setTimeout(finish, 3000);
    const skip = () => { clearTimeout(timer); finish(); };
    el.addEventListener('click', skip);
    addEventListener('keydown', skip, { once: true });
  });
}
