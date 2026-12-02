// Montanhas cársticas em aguada de tinta. Cada camada vira um SVG (com filtros de borda
// irregular e textura de pincel) desenhado UMA vez como <img>: o paralaxe só move bitmaps.
import { rng, noise1D, svgURL } from './rng.js';
import { MOUNTAINS } from './presets.js';

// u: 0 = centro do pico, 1 = borda. s alto = laterais íngremes e topo arredondado.
function profile(u, s) {
  if (u >= 1) return 0;
  return Math.pow(1 - Math.pow(u, s), 0.55 + 1 / s);
}

function autoPeaks(rand, o) {
  const count = o.count ?? 8, sharp = o.sharp ?? [2.2, 4.5];
  const peaks = [];
  for (let i = 0; i < count; i++) {
    peaks.push({
      x: (i + 0.15 + rand() * 0.7) / count,
      h: o.hMin + rand() * (o.hMax - o.hMin),
      w: o.wMin + rand() * (o.wMax - o.wMin),
      s: sharp[0] + rand() * (sharp[1] - sharp[0]),
    });
  }
  return peaks;
}

export function mountainSVG(o) {
  const W = 2400, H = o.height ?? 800;
  const rand = rng(o.seed);
  const big = noise1D(rand), small = noise1D(rand);
  // extra: picos fixos à mão somados aos automáticos (ex.: o pico onde fica um templo)
  const peaks = [...(o.peaks ?? autoPeaks(rand, o)), ...(o.extra ?? [])];
  const base = o.base ?? 0.12;
  const STEP = 5;

  const ys = [];
  for (let x = 0; x <= W; x += STEP) {
    const fx = x / W;
    let h = base + (big(fx * 6) - 0.5) * 0.06;
    for (const p of peaks) h = Math.max(h, p.h * profile(Math.abs(fx - p.x) / p.w, p.s));
    h += (big(x / 70) - 0.5) * 0.025 + (small(x / 9) - 0.5) * 0.006;
    ys.push(H - h * H);
  }
  const ridge = `M0,${H} L` + ys.map((y, i) => `${i * STEP},${y.toFixed(1)}`).join(' L') + ` L${W},${H} Z`;
  const top = Math.min(...ys);
  const ridgeAt = (x) => ys[Math.max(0, Math.min(ys.length - 1, Math.round(x / STEP)))];

  // Fendas verticais (pinceladas secas descendo pelas faces)
  let lines = '';
  for (const p of peaks) {
    if (p.h < 0.25) continue;
    const k = 2 + Math.floor(rand() * 4);
    for (let i = 0; i < k; i++) {
      let x = (p.x + (rand() - 0.5) * p.w * 1.2) * W;
      let y = ridgeAt(x) + 10 + rand() * 40;
      const len = p.h * H * (0.25 + rand() * 0.45);
      let d = `M${x.toFixed(1)},${y.toFixed(1)}`;
      for (let j = 0; j < 6; j++) {
        x += (rand() - 0.5) * 26;
        y += len / 6;
        d += ` L${x.toFixed(1)},${y.toFixed(1)}`;
      }
      lines += `<path d="${d}" stroke-width="${(2 + rand() * 8).toFixed(1)}" opacity="${(0.3 + rand() * 0.45).toFixed(2)}"/>`;
    }
  }

  // Volume: lado esquerdo de cada pico mais escuro, lado direito com um reflexo claro
  let shade = '', light = '';
  for (const p of peaks) {
    if (p.h < 0.22) continue;
    shade += `<rect x="${((p.x - p.w) * W).toFixed(0)}" y="0" width="${(p.w * 0.75 * W).toFixed(0)}" height="${H}" opacity="${(0.3 + rand() * 0.25).toFixed(2)}"/>`;
    light += `<rect x="${((p.x + p.w * 0.12) * W).toFixed(0)}" y="0" width="${(p.w * 0.4 * W).toFixed(0)}" height="${H}" opacity="${(0.1 + rand() * 0.1).toFixed(2)}"/>`;
  }
  // Contorno de tinta só na crista (não fecha embaixo)
  const crest = 'M' + ys.map((y, i) => `${i * STEP},${y.toFixed(1)}`).join(' L');

  // Lavagens claras (aguada irregular dentro da silhueta)
  let wash = '';
  for (let i = 0; i < (o.washes ?? 14); i++) {
    const cy = top + rand() * (H - top) * 0.6;
    wash += `<ellipse cx="${(rand() * W).toFixed(0)}" cy="${cy.toFixed(0)}" rx="${(60 + rand() * 200).toFixed(0)}" ry="${(30 + rand() * 90).toFixed(0)}" opacity="${(0.15 + rand() * 0.25).toFixed(2)}"/>`;
  }

  // Tufos de pinheiro no alto dos picos
  let shrubs = '';
  if (o.shrubs) {
    for (const p of peaks) {
      if (p.h < 0.3) continue;
      const n = 3 + Math.floor(rand() * 6);
      for (let i = 0; i < n; i++) {
        const x = (p.x + (rand() - 0.5) * p.w * 0.9) * W;
        const y = ridgeAt(x);
        const rx = 6 + rand() * 14, ry = 3 + rand() * 5;
        shrubs += `<ellipse cx="${x.toFixed(0)}" cy="${(y - ry * 0.6).toFixed(0)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/>`;
        if (rand() < 0.5) shrubs += `<ellipse cx="${(x + rx * 0.6).toFixed(0)}" cy="${(y - ry * 1.8).toFixed(0)}" rx="${(rx * 0.7).toFixed(1)}" ry="${(ry * 0.8).toFixed(1)}"/>`;
      }
    }
  }

  const c = o.color, fade = o.fade ?? 0.6;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
  <linearGradient id="m" gradientUnits="userSpaceOnUse" x1="0" y1="${top.toFixed(0)}" x2="0" y2="${H}">
    <stop offset="0" stop-color="#fff"/><stop offset="${fade}" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <mask id="k" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#m)"/></mask>
  <clipPath id="c"><path d="${ridge}"/></clipPath>
  <filter id="b"><feGaussianBlur stdDeviation="22"/></filter>
  <filter id="s" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation="16 4"/></filter>
  <filter id="f" x="-2%" y="-6%" width="104%" height="112%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="4" seed="${o.seed}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="${o.displace ?? 28}" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.035 0.012" numOctaves="3" seed="${o.seed + 1}" result="t"/>
    <feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.5 0.15" result="ta"/>
    <feComposite in="d" in2="ta" operator="in"/>
  </filter>
</defs>
<g mask="url(#k)" opacity="${o.alpha}">
  <g filter="url(#f)">
    <path d="${ridge}" fill="${c}"/>
    <g clip-path="url(#c)">
      <g fill="#0e0c09" filter="url(#s)">${shade}</g>
      <g fill="#f4ead0" filter="url(#s)">${light}</g>
      <g fill="#efe4c6" filter="url(#b)">${wash}</g>
      <g fill="none" stroke="#0e0c09" stroke-linecap="round">${lines}</g>
    </g>
    <path d="${crest}" fill="none" stroke="#0e0c09" stroke-width="${o.outline ?? 7}" stroke-linejoin="round" opacity=".75"/>
    <g fill="${c}">${shrubs}</g>
  </g>
</g></svg>`;
  return { url: svgURL(svg), W, H };
}

export function mountLayers() {
  document.querySelectorAll('[data-mtn]').forEach((el) => {
    const o = MOUNTAINS[el.dataset.mtn];
    if (!o) return;
    const { url, W, H } = mountainSVG(o);
    el.style.aspectRatio = `${W} / ${H}`;
    // camadas do fundo são pintadas primeiro, as da frente logo depois
    const scene = el.closest('.scene');
    const idx = scene ? [...scene.querySelectorAll('[data-mtn]')].indexOf(el) : 0;
    el.style.setProperty('--pd', `${(idx * 0.45).toFixed(2)}s`);
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.className = 'mtn-img';
    img.onload = () => img.classList.add('ready');
    img.src = url;
    el.prepend(img);
  });
}
