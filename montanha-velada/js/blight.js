// Capítulo III: a névoa verde. Manchas de tinta verde que crescem e se fundem (filtro "gooey")
// conforme a rolagem avança, raios em pincelada branca e a silhueta negra de uma cidade
// com janelas acesas que tremulam e se apagam uma a uma quando a névoa chega.
import { rng, clamp } from './rng.js';
import { roofPath } from './roof.js';

const W = 1600, H = 900;

function skyline(rand, wins) {
  let out = '';
  let x = -20;
  const p = (d) => { out += `<path d="${d}"/>`; };
  while (x < W + 20) {
    const w = 36 + rand() * 80;
    const h = (x > 700 && x < 1400 ? 110 : 70) + rand() * 150;
    const top = H - h, cx = x + w / 2, t = rand();
    p(`M${x},${H} L${x},${top} L${x + w},${top} L${x + w},${H} Z`);
    // janelas acesas (cada prédio, 0–3), em pares de andares
    const nw = Math.floor(rand() * 4);
    for (let k = 0; k < nw; k++) {
      wins.push({ x: x + 8 + rand() * (w - 22), y: top + 16 + rand() * Math.min(110, h - 40), cx });
    }
    if (t < 0.5) {
      p(roofPath(cx, top + 4, w * 1.1, 30 + rand() * 20));
      if (rand() < 0.5) {
        const w2 = w * 0.6, top2 = top - 40;
        p(`M${cx - w2 / 2},${top} L${cx - w2 / 2},${top2} L${cx + w2 / 2},${top2} L${cx + w2 / 2},${top} Z`);
        p(roofPath(cx, top2 + 4, w2 * 1.15, 24));
      }
    } else if (t < 0.66) {
      p(`M${x + w * 0.1},${top} A${w * 0.4},${w * 0.4} 0 0 1 ${x + w * 0.9},${top} Z`);
      p(`M${cx - 2},${top - w * 0.38} L${cx},${top - w * 0.38 - 40} L${cx + 2},${top - w * 0.38} Z`);
    } else if (t < 0.85) {
      p(`M${x + w * 0.3},${top} L${cx},${top - 60 - rand() * 90} L${x + w * 0.7},${top} Z`);
    } else {
      // muralha com ameias
      for (let k = 0; k < 4; k++) p(`M${x + (k * w) / 4},${top} l0,-10 l${w / 8},0 l0,10 Z`);
    }
    x += w - 4 + rand() * 14;
  }
  return out;
}

export function buildBlight(svg, glow, onGrow) {
  const rand = rng(77);
  const g = () => (rand() + rand() + rand() - 1.5) / 1.5;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');

  const blobs = [];
  let light = '', deep = '';
  for (let i = 0; i < 38; i++) {
    const x = 1080 + g() * 440, y = 640 + g() * 260 - rand() * 120;
    blobs.push({ r: 50 + rand() * 120, s: rand() * 0.6 });
    light += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="0"/>`;
  }
  for (let i = 0; i < 16; i++) {
    const x = 1080 + g() * 300, y = 680 + g() * 200;
    blobs.push({ r: 30 + rand() * 70, s: 0.25 + rand() * 0.55 });
    deep += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="0"/>`;
  }

  // janelas: as mais perto do centro da névoa (x≈1080) se apagam primeiro, as de longe por último
  const wins = [];
  let bolts = '';
  for (let i = 0; i < 3; i++) {
    let x = 760 + rand() * 640, y = -20;
    let d = `M${x.toFixed(0)},${y}`;
    for (let j = 0; j < 6; j++) {
      x += (rand() - 0.5) * 190 - 30;
      y += 60 + rand() * 50;
      d += ` L${x.toFixed(0)},${y.toFixed(0)}`;
    }
    const sw = 8 + rand() * 10;
    // raio branco com borda preta, como no vídeo
    bolts += `<path pathLength="1" d="${d}" stroke="#0b0907" stroke-width="${(sw + 10).toFixed(0)}"/>` +
      `<path pathLength="1" d="${d}" stroke="#f4efe4" stroke-width="${sw.toFixed(0)}"/>`;
  }

  const city = skyline(rand, wins); // preenche wins (mesma ordem de sorteio de antes)
  const lightsMarkup = `<g class="city-lights" fill="#f2c318">${wins.map((w, i) =>
    `<rect x="${w.x.toFixed(0)}" y="${w.y.toFixed(0)}" width="9" height="13" rx="2" style="--d:${(-(i * 0.37) % 3).toFixed(2)}s;--fd:${(1.8 + (i % 5) * 0.45).toFixed(2)}s"/>`).join('')}</g>`;
  svg.innerHTML =
    `<g filter="url(#f-blight)" fill="#8ee03a">${light}</g>` +
    `<g filter="url(#f-blight)" fill="#2f7a0e" opacity=".85">${deep}</g>` +
    `<g class="bolts" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#f-rough)">${bolts}</g>` +
    `<g fill="#0b0907" filter="url(#f-rough)">${city}</g>`;
  // janelas (piscam o tempo todo) num SVG irmão, idêntico e por cima, com camada própria:
  // assim a névoa com filtros pesados não é redesenhada a cada quadro
  const top = document.createElementNS(svg.namespaceURI, 'svg');
  top.setAttribute('viewBox', `0 0 ${W} ${H}`);
  top.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  top.setAttribute('aria-hidden', 'true');
  top.setAttribute('class', 'blight blight-lights');
  top.innerHTML = lightsMarkup;
  svg.after(top);

  const circles = [...svg.querySelectorAll('circle')];
  const winEls = [...top.querySelectorAll('.city-lights rect')];
  const winOff = wins.map((w) => 0.35 + clamp(Math.abs(w.cx - 1080) / 700) * 0.62);
  const boltEls = [...svg.querySelectorAll('.bolts path')];
  let last = -1;

  return {
    update(p) {
      const local = clamp((p - 0.15) / 0.5);
      if (Math.abs(local - last) < 0.003) return;
      last = local;
      circles.forEach((c, i) => {
        const b = blobs[i];
        const k = clamp((local - b.s) / 0.4);
        c.setAttribute('r', (b.r * (1 - Math.pow(1 - k, 3))).toFixed(1));
      });
      boltEls.forEach((b, j) => {
        const i = j >> 1; // cada raio = par (borda preta + miolo branco)
        const k = clamp((local - (0.15 + i * 0.2)) / 0.18);
        b.style.strokeDasharray = '1 2';
        b.style.strokeDashoffset = String(1 - k);
        b.style.opacity = k > 0 ? 0.9 : 0;
      });
      winEls.forEach((el, i) => el.classList.toggle('out', local > winOff[i]));
      if (glow) glow.style.opacity = local.toFixed(3);
      onGrow?.(local);
    },
  };
}
