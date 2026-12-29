// Cenários pintados em canvas. Cada camada é pintada uma vez e depois só desliza (paralaxe barata).
// Medidas em unidades "virtuais": a tela tem sempre 720 de altura e o chão fica em y = 612.
(() => {
  'use strict';
  const EB = window.EB;
  const { mistura, alfa, sorteador } = EB;
  const H = 720, CHAO = 612, PI2 = Math.PI * 2;

  // Três horários por região: cada ilha tem a sua luz.
  const PALETAS = {
    neon: [
      { ceu: ['#1d1f55', '#4a3885', '#a5528c', '#f28c74', '#ffd99b'], astro: '#fff0c4', ax: 0.68, ay: 398, ar: 58, nuvem: '#f7a98d', longe: '#81518d', meio: '#4d3676', perto: '#2c2354', chao: '#4a3450', luz: '#ffcf7d', agua: '#5a4a86', nevoa: '#ffb48c', estrelas: 0.5 },
      { ceu: ['#10183f', '#1f3a70', '#37688f', '#7fa9a8', '#ecd3a8'], astro: '#fff6dc', ax: 0.3, ay: 190, ar: 40, nuvem: '#a9c4c4', longe: '#3f6a8c', meio: '#25456e', perto: '#17294f', chao: '#2f3b57', luz: '#ffc873', agua: '#2c5277', nevoa: '#a9d2cb', estrelas: 1 },
      { ceu: ['#171536', '#3a2a5e', '#6c4a80', '#b8718b', '#f0b08f'], astro: '#ffdcb0', ax: 0.5, ay: 430, ar: 46, nuvem: '#8d6a93', longe: '#5b4679', meio: '#382b5c', perto: '#201a42', chao: '#3b2e4c', luz: '#ffd98a', agua: '#40386d', nevoa: '#cf8d95', estrelas: 0.7 },
    ],
    whisper: [
      { ceu: ['#0d2733', '#17494d', '#3c7d68', '#9cc68c', '#eef0b8'], astro: '#fbfbe0', ax: 0.62, ay: 210, ar: 74, nuvem: '#a8d3a4', longe: '#4f8f78', meio: '#255a52', perto: '#143a3a', chao: '#24483c', luz: '#eaf59b', agua: '#2f6d68', nevoa: '#bfe0ac', estrelas: 0.6 },
      { ceu: ['#1c3352', '#2f6077', '#6ba39a', '#c9d7a3', '#fbeab8'], astro: '#fff3c9', ax: 0.42, ay: 340, ar: 52, nuvem: '#dfe6bd', longe: '#6fa396', meio: '#336b68', perto: '#1a4347', chao: '#2d5346', luz: '#fff0a6', agua: '#57a0a0', nevoa: '#e9efc2', estrelas: 0.15 },
      { ceu: ['#141a3e', '#2a3a6b', '#4c6d8f', '#86a89b', '#dcd9ae'], astro: '#f7f7e6', ax: 0.5, ay: 232, ar: 96, nuvem: '#93b3b8', longe: '#46718a', meio: '#26475f', perto: '#152c44', chao: '#254248', luz: '#d8f5a6', agua: '#365f7c', nevoa: '#b2cdc0', estrelas: 1 },
    ],
    clockwork: [
      { ceu: ['#332047', '#743a58', '#c9644e', '#f3a35a', '#ffe2a0'], astro: '#fff1c2', ax: 0.36, ay: 402, ar: 66, nuvem: '#f9b57a', longe: '#a55a56', meio: '#643645', perto: '#3a2236', chao: '#573a3f', luz: '#ffd27a', agua: '#8a4c50', nevoa: '#ffc27c', estrelas: 0.25 },
      { ceu: ['#2a1c3a', '#553049', '#94504a', '#d28a58', '#f4cf90'], astro: '#ffe7b0', ax: 0.7, ay: 300, ar: 44, nuvem: '#b87a63', longe: '#7e4c50', meio: '#4d2f3f', perto: '#2c1c2e', chao: '#493238', luz: '#ffc566', agua: '#6d4049', nevoa: '#e0a06c', estrelas: 0.2 },
      { ceu: ['#141534', '#2c2a5c', '#5c4177', '#b0647a', '#ffb989'], astro: '#fff0d0', ax: 0.55, ay: 180, ar: 48, nuvem: '#a56a88', longe: '#5b4274', meio: '#392c57', perto: '#1f1a3a', chao: '#3c2f4a', luz: '#ffd98f', agua: '#4a3868', nevoa: '#ef9a8a', estrelas: 1 },
    ],
  };
  const ORDEM = ['festival-pier', 'prism-docks', 'signal-lighthouse', 'moonroot-grove', 'echo-river', 'stag-sanctuary', 'yesterday-station', 'gearworks', 'tomorrow-spire'];
  const regiaoDe = ilha => ['neon', 'whisper', 'clockwork'][Math.floor(ORDEM.indexOf(ilha) / 3)];
  const paletaDe = ilha => PALETAS[regiaoDe(ilha)][ORDEM.indexOf(ilha) % 3];

  /* ---------- pincéis ---------- */
  const degrade = (c, x0, y0, x1, y1, ...cores) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    cores.forEach((k, i) => (Array.isArray(k) ? g.addColorStop(k[0], k[1]) : g.addColorStop(i / (cores.length - 1), k)));
    return g;
  };
  function brilho(c, x, y, r, cor, a = 0.6) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, alfa(cor, a)); g.addColorStop(0.25, alfa(cor, a * 0.45)); g.addColorStop(1, alfa(cor, 0));
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  }
  function forma(c, pontos, cor, fechar = true) {
    c.beginPath(); pontos.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    if (fechar) c.closePath();
    c.fillStyle = cor; c.fill();
  }
  function traco(c, d, cor, l = 2) { c.strokeStyle = cor; c.lineWidth = l; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); }
  function cheio(c, d, cor) { c.fillStyle = cor; c.fill(new Path2D(d)); }
  function elipse(c, x, y, rx, ry, cor) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, PI2); c.fillStyle = cor; c.fill(); }

  function nuvem(c, x, y, l, cor, a, r) {
    for (let i = 0; i < 16; i++) {
      const t = i / 15, px = x + (t - 0.5) * l + (r() - 0.5) * l * 0.08;
      const rx = l * (0.08 + 0.12 * Math.sin(t * Math.PI) * r()), py = y - Math.sin(t * Math.PI) * l * 0.045 * r();
      c.save(); c.translate(px, py); c.scale(1, 0.26);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, alfa(cor, a)); g.addColorStop(1, alfa(cor, 0));
      c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
    }
  }
  function morro(c, W, base, alt, r, cor, fundo) {
    const f1 = 1 + r() * 2, f2 = 4 + r() * 4, a1 = r() * 6, a2 = r() * 6;
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) { const t = (x / 1280) * PI2 * 0.5; c.lineTo(x, base - alt * (0.5 + 0.35 * Math.sin(t * f1 + a1) + 0.15 * Math.sin(t * f2 + a2))); }
    c.lineTo(W, H); c.closePath();
    c.fillStyle = degrade(c, 0, base - alt, 0, base + 90, cor, fundo || cor); c.fill();
  }
  const altMorro = (x, base, alt) => base - alt * 0.5;

  // Copa de folhas: dezenas de manchas, escuras embaixo e claras do lado da luz.
  function copa(c, x, y, r0, sombra, luz, r, n = 46) {
    const m = [];
    for (let i = 0; i < n; i++) { const a = r() * PI2, d = Math.sqrt(r()) * r0; m.push([x + Math.cos(a) * d * 1.18, y + Math.sin(a) * d * 0.8, r0 * (0.2 + r() * 0.2)]); }
    m.sort((p, q) => q[1] - p[1]);
    m.forEach(([px, py, pr], i) => {
      const t = Math.max(0, Math.min(1, 0.55 - (py - y) / (r0 * 1.8) + (px - x) / (r0 * 5)));
      elipse(c, px, py, pr, pr * 0.86, mistura(sombra, luz, t * 0.8 * (0.7 + (i % 5) * 0.075)));
    });
  }
  function pinheiro(c, x, y, h, cor, luz) {
    const w = h * 0.34;
    forma(c, [[x - h * 0.02, y], [x + h * 0.02, y], [x + h * 0.012, y - h * 0.3], [x - h * 0.012, y - h * 0.3]], cor);
    for (let i = 0; i < 6; i++) {
      const t = i / 6, yb = y - h * (0.12 + t * 0.72), lw = w * (1 - t * 0.86) * 0.5, alt = h * 0.24;
      forma(c, [[x, yb - alt], [x + lw * 0.45, yb - alt * 0.45], [x + lw, yb + h * 0.015], [x + lw * 0.4, yb - h * 0.01], [x, yb + h * 0.02], [x - lw * 0.4, yb - h * 0.01], [x - lw, yb + h * 0.015], [x - lw * 0.45, yb - alt * 0.45]], cor);
      if (luz) forma(c, [[x, yb - alt], [x + lw * 0.45, yb - alt * 0.45], [x + lw, yb + h * 0.015], [x + lw * 0.3, yb - alt * 0.3]], alfa(luz, 0.28));
    }
  }
  // Tronco afinando, com luz de um lado.
  function tronco(c, x, y, h, l, cor, luz, curva = 0) {
    const d = `M${x - l} ${y} C${x - l * 0.45} ${y - h * 0.3} ${x - l * 0.5 + curva} ${y - h * 0.7} ${x - l * 0.34 + curva} ${y - h} L${x + l * 0.34 + curva} ${y - h} C${x + l * 0.5 + curva} ${y - h * 0.7} ${x + l * 0.45} ${y - h * 0.3} ${x + l} ${y}Z`;
    cheio(c, d, degrade(c, x - l, 0, x + l, 0, cor, mistura(cor, luz, 0.12), mistura(cor, luz, 0.4)));
    for (let i = 0; i < 4; i++) { const o = (i - 1.5) * l * 0.28; traco(c, `M${x + o * 1.4} ${y - 6} C${x + o} ${y - h * 0.35} ${x + o * 0.8 + curva} ${y - h * 0.7} ${x + o * 0.6 + curva} ${y - h + 4}`, alfa(mistura(cor, '#000000', 0.4), 0.35), 1.6); }
  }
  function capim(c, x, y, h, cor, r, n = 7) {
    for (let i = 0; i < n; i++) { const o = (i - n / 2) * 3.4, i2 = (r() - 0.5) * 18; traco(c, `M${x + o} ${y} Q${x + o + i2 * 0.3} ${y - h * 0.6} ${x + o + i2} ${y - h * (0.6 + r() * 0.5)}`, cor, 2.2); }
  }
  function lanterna(c, x, y, r0, cor, letra) {
    brilho(c, x, y, r0 * 5, cor, 0.42);
    const g = c.createRadialGradient(x, y + r0 * 0.2, r0 * 0.1, x, y, r0 * 1.25);
    g.addColorStop(0, mistura(cor, '#ffffff', 0.72)); g.addColorStop(0.55, cor); g.addColorStop(1, mistura(cor, '#7a2b3a', 0.55));
    elipse(c, x, y, r0, r0 * 1.12, g);
    c.strokeStyle = alfa('#7a3040', 0.3); c.lineWidth = 1;
    [-0.6, 0, 0.6].forEach(k => { c.beginPath(); c.ellipse(x, y, r0 * Math.abs(k) + 0.01, r0 * 1.12, 0, 0, PI2); c.stroke(); });
    c.fillStyle = '#3a2440'; c.fillRect(x - r0 * 0.4, y - r0 * 1.26, r0 * 0.8, r0 * 0.2); c.fillRect(x - r0 * 0.4, y + r0 * 1.05, r0 * 0.8, r0 * 0.18);
    if (letra) { c.fillStyle = alfa('#5a2136', 0.85); c.font = `${r0 * 1.25}px Cormorant, Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(letra, x, y + r0 * 0.05); }
  }
  // Fio de luzes entre dois pontos.
  function varal(c, x0, y0, x1, y1, cai, n, cores, r) {
    const mx = (x0 + x1) / 2, my = Math.max(y0, y1) + cai;
    traco(c, `M${x0} ${y0} Q${mx} ${my} ${x1} ${y1}`, alfa('#1b1530', 0.75), 1.6);
    for (let i = 1; i < n; i++) {
      const t = i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1, k = cores[Math.floor(r() * cores.length)];
      brilho(c, x, y + 5, 20, k, 0.6); elipse(c, x, y + 5, 3.2, 4, mistura(k, '#ffffff', 0.5));
    }
  }
  function predio(c, x, y, l, h, cor, p, r, { janelas = true, telhado = r() } = {}) {
    c.fillStyle = degrade(c, x, 0, x + l, 0, mistura(cor, '#0c0a20', 0.18), mistura(cor, p.nevoa, 0.16));
    c.fillRect(x, y - h, l, h);
    if (telhado < 0.3) forma(c, [[x - 3, y - h], [x + l / 2, y - h - l * 0.42], [x + l + 3, y - h]], mistura(cor, '#0c0a20', 0.25));
    else if (telhado < 0.55) { c.fillStyle = mistura(cor, '#0c0a20', 0.2); c.fillRect(x + l * 0.18, y - h - 12, l * 0.3, 12); c.fillRect(x + l * 0.65, y - h - 26, 2.5, 26); }
    else if (telhado < 0.75) { c.beginPath(); c.arc(x + l / 2, y - h, l * 0.36, Math.PI, 0); c.fillStyle = mistura(cor, '#0c0a20', 0.12); c.fill(); }
    if (!janelas) return;
    const cols = Math.max(2, Math.floor(l / 13)), lin = Math.floor(h / 19);
    for (let i = 0; i < cols; i++) for (let j = 0; j < lin; j++) {
      const s = r(); if (s < 0.45) continue;
      c.fillStyle = s > 0.78 ? alfa(p.luz, 0.85) : alfa('#0c0a20', 0.22);
      c.fillRect(x + 5 + (i * (l - 8)) / cols, y - h + 9 + j * 19, 5, 8);
    }
  }
  function engrenagem(c, x, y, r0, n, cor, luz, giro = 0) {
    c.save(); c.translate(x, y); c.rotate(giro);
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI2, q = PI2 / n;
      c.lineTo(Math.cos(a) * r0 * 0.86, Math.sin(a) * r0 * 0.86); c.lineTo(Math.cos(a + q * 0.16) * r0, Math.sin(a + q * 0.16) * r0);
      c.lineTo(Math.cos(a + q * 0.44) * r0, Math.sin(a + q * 0.44) * r0); c.lineTo(Math.cos(a + q * 0.6) * r0 * 0.86, Math.sin(a + q * 0.6) * r0 * 0.86);
    }
    c.closePath(); c.moveTo(r0 * 0.66, 0); c.arc(0, 0, r0 * 0.66, 0, PI2, true);
    c.fillStyle = degrade(c, -r0, -r0, r0, r0, mistura(cor, luz, 0.55), cor, mistura(cor, '#120a1c', 0.4)); c.fill('evenodd');
    c.fillStyle = degrade(c, -r0, -r0, r0, r0, mistura(cor, luz, 0.4), mistura(cor, '#120a1c', 0.3));
    for (let i = 0; i < 6; i++) { c.save(); c.rotate((i / 6) * PI2); c.beginPath(); c.moveTo(-r0 * 0.07, 0); c.lineTo(-r0 * 0.045, -r0 * 0.7); c.lineTo(r0 * 0.045, -r0 * 0.7); c.lineTo(r0 * 0.07, 0); c.fill(); c.restore(); }
    elipse(c, 0, 0, r0 * 0.2, r0 * 0.2, mistura(cor, luz, 0.35)); elipse(c, 0, 0, r0 * 0.09, r0 * 0.09, mistura(cor, '#120a1c', 0.6));
    c.strokeStyle = alfa(luz, 0.35); c.lineWidth = Math.max(1, r0 * 0.018); c.beginPath(); c.arc(0, 0, r0 * 0.76, -2.6, -0.6); c.stroke();
    c.restore();
  }
  function fumaca(c, x, y, cor, r) { for (let i = 0; i < 12; i++) { const t = i / 12; c.save(); c.translate(x + t * 74 + (r() - 0.5) * 18, y - t * 120); const q = 10 + t * 34; const g = c.createRadialGradient(0, 0, 0, 0, 0, q); g.addColorStop(0, alfa(cor, 0.3 * (1 - t))); g.addColorStop(1, alfa(cor, 0)); c.fillStyle = g; c.fillRect(-q, -q, q * 2, q * 2); c.restore(); } }
  function pedra(c, x, y, l, h, cor, luz, r) {
    const p = [[x - l, y], [x - l * (0.86 + r() * 0.1), y - h * 0.55], [x - l * 0.4, y - h * (0.85 + r() * 0.15)], [x + l * 0.25, y - h], [x + l * 0.8, y - h * 0.62], [x + l, y]];
    forma(c, p, cor); forma(c, [p[3], p[4], p[5], [x + l * 0.3, y]], mistura(cor, luz, 0.22)); forma(c, [p[2], p[3], [x + l * 0.3, y], [x - l * 0.2, y - h * 0.4]], mistura(cor, luz, 0.1));
  }

  /* ---------- marcos: um por ilha. (x, y) é o pé do marco e e é a escala ---------- */
  const MARCOS = {
    'festival-pier'(c, x, y, e, p, r) {
      const R = 150 * e, cy = y - R * 1.3, cor = mistura(p.perto, p.nevoa, 0.18);
      [-1, 1].forEach(s => traco(c, `M${x} ${cy} L${x + s * R * 0.62} ${y}`, cor, 9 * e));
      traco(c, `M${x - R * 0.36} ${y - R * 0.55} L${x + R * 0.36} ${y - R * 0.55}`, cor, 5 * e);
      brilho(c, x, cy, R * 1.7, p.luz, 0.22);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * PI2; traco(c, `M${x} ${cy} L${x + Math.cos(a) * R} ${cy + Math.sin(a) * R}`, alfa(mistura(cor, p.luz, 0.35), 0.75), 1.8 * e); }
      [1, 0.9].forEach(k => { c.beginPath(); c.arc(x, cy, R * k, 0, PI2); c.strokeStyle = mistura(cor, p.luz, 0.4); c.lineWidth = 4 * e; c.stroke(); });
      const cab = ['#f28c74', '#ffd99b', '#7fd8d2', '#c98ad0'];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * PI2 + 0.1, px = x + Math.cos(a) * R, py = cy + Math.sin(a) * R, k = cab[i % 4], w = 11 * e;
        cheio(c, `M${px - w} ${py + 2 * e} h${w * 2} l${-w * 0.25} ${w * 1.35} h${-w * 1.5}z`, k); cheio(c, `M${px - w * 1.1} ${py + 2 * e} q${w * 1.1} ${-w * 1.3} ${w * 2.2} 0z`, mistura(k, '#ffffff', 0.35));
        brilho(c, px, py + 5 * e, 24 * e, p.luz, 0.4);
      }
      elipse(c, x, cy, 13 * e, 13 * e, p.luz); brilho(c, x, cy, 60 * e, p.luz, 0.6);
      [[-1.55, '#f28c74'], [1.5, '#7fd8d2']].forEach(([k, cor2]) => tenda(c, x + R * k, y, 74 * e, cor2, p));
    },
    'prism-docks'(c, x, y, e, p, r) {
      const cores = ['#d9694f', '#4aa3a0', '#e3a84a', '#8a6bb8', '#c4566f', '#4d7fb3'];
      for (let l = 0; l < 4; l++) for (let k = 0; k < 7 - l * 1.6; k++) conteiner(c, x - 250 * e + k * 74 * e + l * 26 * e, y - l * 33 * e, 71 * e, 32 * e, mistura(cores[(k * 2 + l) % 6], p.meio, 0.34), p);
      const g = x + 150 * e, cor = mistura('#e08a4a', p.meio, 0.4), h = 300 * e;
      [0, 96].forEach(o => traco(c, `M${g + o * e} ${y} L${g + o * e + (o ? -14 : 14) * e} ${y - h}`, cor, 9 * e));
      for (let i = 0; i < 5; i++) traco(c, `M${g + 4 * e} ${y - i * 58 * e - 20 * e} L${g + 92 * e} ${y - i * 58 * e - 72 * e}`, alfa(cor, 0.8), 3 * e);
      c.fillStyle = cor; c.fillRect(g - 240 * e, y - h - 14 * e, 400 * e, 15 * e);
      traco(c, `M${g + 46 * e} ${y - h - 74 * e} L${g - 230 * e} ${y - h - 12 * e} M${g + 46 * e} ${y - h - 74 * e} L${g + 156 * e} ${y - h - 12 * e} M${g + 46 * e} ${y - h - 74 * e} V${y - h}`, cor, 3.4 * e);
      traco(c, `M${g - 170 * e} ${y - h} V${y - h + 92 * e} M${g - 130 * e} ${y - h} V${y - h + 92 * e}`, alfa(p.perto, 0.9), 2 * e);
      conteiner(c, g - 186 * e, y - h + 124 * e, 72 * e, 33 * e, mistura('#e3a84a', p.meio, 0.15), p);
      [[46, -78], [-236, -12], [156, -12]].forEach(([a, b]) => { brilho(c, g + a * e, y - h + b * e, 46 * e, '#ff9a7a', 0.7); elipse(c, g + a * e, y - h + b * e, 3 * e, 3 * e, '#ffd9c0'); });
    },
    'signal-lighthouse'(c, x, y, e, p, r) {
      for (let i = 0; i < 7; i++) pedra(c, x + (i - 3) * 52 * e, y + 6 * e, (46 + r() * 30) * e, (40 + r() * 50) * e, mistura(p.perto, p.meio, 0.35), p.nevoa, r);
      const b = y - 50 * e, h = 330 * e, w = 42 * e, t = b - h;
      c.save(); c.globalCompositeOperation = 'lighter';
      [[-1, 760, -120], [1, 900, -150]].forEach(([s, l, dy]) => { const g = degrade(c, x, 0, x + s * l * e, 0, alfa(p.luz, 0.5), alfa(p.luz, 0)); forma(c, [[x, t - 22 * e], [x + s * l * e, t + dy * e], [x + s * l * e, t + (dy + 150) * e], [x, t - 14 * e]], g); });
      c.restore();
      cheio(c, `M${x - w} ${b} L${x - w * 0.56} ${t} H${x + w * 0.56} L${x + w} ${b}Z`, degrade(c, x - w, 0, x + w, 0, '#8f7f9a', '#efe3d8', '#fff6e6'));
      c.save(); c.clip(new Path2D(`M${x - w} ${b} L${x - w * 0.56} ${t} H${x + w * 0.56} L${x + w} ${b}Z`));
      [0.12, 0.42, 0.72].forEach(k => { c.fillStyle = degrade(c, x - w, 0, x + w, 0, '#6d2f4c', '#d3594f', '#f08a6b'); c.fillRect(x - w, t + h * k, w * 2, h * 0.15); });
      c.restore();
      c.fillStyle = '#33264a'; c.fillRect(x - w * 0.86, t - 5 * e, w * 1.72, 8 * e);
      c.fillStyle = degrade(c, 0, t - 38 * e, 0, t, '#fffbe6', p.luz); c.fillRect(x - w * 0.44, t - 38 * e, w * 0.88, 34 * e);
      traco(c, `M${x - w * 0.44} ${t - 38 * e} v34 M${x} ${t - 38 * e} v${34 * e} M${x + w * 0.44} ${t - 38 * e} v${34 * e}`, '#33264a', 2.6 * e);
      cheio(c, `M${x - w * 0.6} ${t - 38 * e} Q${x} ${t - 82 * e} ${x + w * 0.6} ${t - 38 * e}Z`, '#d3594f'); traco(c, `M${x} ${t - 60 * e} v${-22 * e}`, '#33264a', 3 * e);
      brilho(c, x, t - 20 * e, 210 * e, p.luz, 0.85);
      [0.3, 0.62].forEach(k => { c.fillStyle = p.luz; c.fillRect(x - 5 * e, t + h * k - 8 * e, 10 * e, 16 * e); });
      c.fillStyle = '#4a3352'; c.beginPath(); c.arc(x, b - 16 * e, 11 * e, Math.PI, 0); c.fill(); c.fillRect(x - 11 * e, b - 16 * e, 22 * e, 16 * e);
    },
    'moonroot-grove'(c, x, y, e, p, r) {
      const cor = mistura(p.perto, '#3d2f3a', 0.35), h = 330 * e;
      brilho(c, x, y - h, 420 * e, p.astro, 0.32);
      for (let i = 0; i < 9; i++) { const s = (i - 4) / 4; traco(c, `M${x + s * 26 * e} ${y - 90 * e} C${x + s * 90 * e} ${y - 40 * e} ${x + s * 150 * e} ${y - 20 * e} ${x + s * (210 + r() * 70) * e} ${y + 8 * e}`, mistura(cor, p.astro, 0.05 + (i % 3) * 0.05), (22 - Math.abs(s) * 9) * e); }
      tronco(c, x, y, h, 66 * e, cor, p.astro, 16 * e);
      [[-150, -400, 14], [160, -430, 14], [-70, -470, 16], [80, -350, 10]].forEach(([dx, dy, l]) => traco(c, `M${x + 12 * e} ${y - h * 0.82} Q${x + dx * 0.4 * e} ${y + dy * 0.86 * e} ${x + dx * e} ${y + dy * e}`, cor, l * e));
      [[-165, -400, 92], [170, -430, 100], [-60, -490, 118], [70, -470, 108], [10, -400, 96]].forEach(([dx, dy, q]) => copa(c, x + dx * e, y + dy * e, q * e, mistura(p.perto, '#0a1f24', 0.2), mistura(p.nevoa, p.astro, 0.4), r, 60));
      traco(c, `M${x - 6 * e} ${y - 30 * e} C${x - 20 * e} ${y - 120 * e} ${x + 16 * e} ${y - 180 * e} ${x + 8 * e} ${y - 270 * e}`, alfa(p.luz, 0.55), 5 * e);
      for (let i = 0; i < 11; i++) { const px = x + (i - 5) * 46 * e, py = y - (300 + r() * 90) * e; traco(c, `M${px} ${py - 60 * e} V${py}`, alfa(p.luz, 0.35), 1.2 * e); brilho(c, px, py, 34 * e, p.luz, 0.7); elipse(c, px, py + 2 * e, 5 * e, 7 * e, mistura(p.luz, '#ffffff', 0.45)); }
    },
    'echo-river'(c, x, y, e, p, r) {
      pedra(c, x - 230 * e, y, 150 * e, 300 * e, mistura(p.meio, p.perto, 0.4), p.nevoa, r); pedra(c, x + 250 * e, y, 170 * e, 250 * e, mistura(p.meio, p.perto, 0.4), p.nevoa, r);
      copa(c, x - 240 * e, y - 300 * e, 74 * e, p.perto, p.nevoa, r); copa(c, x + 260 * e, y - 250 * e, 82 * e, p.perto, p.nevoa, r);
      const q = x - 150 * e; cheio(c, `M${q - 26 * e} ${y - 250 * e} q26 -10 52 0 L${q + 44 * e} ${y} H${q - 40 * e}Z`, degrade(c, 0, y - 250 * e, 0, y, mistura(p.agua, '#ffffff', 0.55), mistura(p.agua, '#ffffff', 0.85)));
      for (let i = 0; i < 9; i++) traco(c, `M${q + (i - 4) * 6 * e} ${y - 246 * e} C${q + (i - 4) * 7 * e} ${y - 150 * e} ${q + (i - 4) * 9 * e} ${y - 60 * e} ${q + (i - 4) * 9 * e} ${y - 4 * e}`, alfa('#ffffff', 0.4 + r() * 0.35), 1.6 * e);
      for (let i = 0; i < 9; i++) brilho(c, q + (r() - 0.5) * 130 * e, y - r() * 24 * e, 44 * e, '#e8fbf4', 0.16);
      const w = 190 * e, cor = mistura(p.perto, '#8a8a78', 0.42);
      cheio(c, `M${x - w * 0.62} ${y} V${y - 70 * e} Q${x + 60 * e} ${y - 168 * e} ${x + w + 90 * e} ${y - 70 * e} V${y} H${x + w * 0.86} C${x + w * 0.8} ${y - 104 * e} ${x - w * 0.2} ${y - 104 * e} ${x - w * 0.26} ${y}Z`, degrade(c, 0, y - 150 * e, 0, y, mistura(cor, p.astro, 0.4), cor));
      for (let i = 0; i < 12; i++) { const t = i / 11, bx = x - w * 0.5 + t * (w * 1.5 + 60 * e), by = y - 74 * e - Math.sin(t * Math.PI) * 52 * e; traco(c, `M${bx} ${by - 26 * e} V${by}`, cor, 5 * e); }
      traco(c, `M${x - w * 0.6} ${y - 96 * e} Q${x + 60 * e} ${y - 196 * e} ${x + w + 86 * e} ${y - 96 * e}`, mistura(cor, p.astro, 0.3), 7 * e);
      [0.2, 0.78].forEach(t => lanterna(c, x - w * 0.5 + t * (w * 1.5 + 60 * e), y - 128 * e - Math.sin(t * Math.PI) * 52 * e, 9 * e, p.luz));
    },
    'stag-sanctuary'(c, x, y, e, p, r) {
      brilho(c, x, y - 250 * e, 380 * e, p.astro, 0.34);
      const cor = mistura(p.perto, '#7b8a92', 0.4), h = 300 * e;
      [-1, 1].forEach(s => {
        const g = degrade(c, x, y - h * 1.35, x, y, mistura(cor, '#fff6dc', 0.7), mistura(cor, '#fff6dc', 0.25), cor);
        traco(c, `M${x + s * 128 * e} ${y} C${x + s * 190 * e} ${y - h * 0.5} ${x + s * 170 * e} ${y - h * 1.02} ${x + s * 54 * e} ${y - h * 1.32}`, g, 17 * e);
        [[0.4, 84, 74], [0.68, 96, 96], [0.92, 74, 106]].forEach(([t, dx, dy]) => { const px = x + s * (128 + 50 * Math.sin(t * 2.4)) * e, py = y - h * t; traco(c, `M${px} ${py} Q${px + s * dx * 0.7 * e} ${py - dy * 0.25 * e} ${px + s * dx * e} ${py - dy * e}`, g, 9 * e); });
        [0, 1].forEach(k => { const mx = x + s * (232 + k * 92) * e, mh = (150 - k * 44) * e; cheio(c, `M${mx - 26 * e} ${y + 4} L${mx - 20 * e} ${y - mh} Q${mx} ${y - mh - 22 * e} ${mx + 22 * e} ${y - mh + 8 * e} L${mx + 28 * e} ${y + 4}Z`, degrade(c, mx - 26 * e, 0, mx + 26 * e, 0, cor, mistura(cor, p.astro, 0.35))); traco(c, `M${mx} ${y - mh * 0.76} v${mh * 0.3} m${-8 * e} ${-mh * 0.2} l${8 * e} ${-8 * e} l${8 * e} ${8 * e}`, alfa(p.luz, 0.9), 3 * e); brilho(c, mx, y - mh * 0.6, 46 * e, p.luz, 0.35); });
      });
      [0, 1, 2].forEach(k => { c.fillStyle = mistura(cor, p.astro, 0.12 + k * 0.08); c.beginPath(); c.ellipse(x, y - k * 9 * e, (118 - k * 24) * e, (15 - k * 2) * e, 0, 0, PI2); c.fill(); });
      cheio(c, `M${x} ${y - 78 * e} l${17 * e} ${22 * e} l${-17 * e} ${34 * e} l${-17 * e} ${-34 * e}z`, mistura(p.luz, '#ffffff', 0.4)); brilho(c, x, y - 52 * e, 120 * e, p.luz, 0.75);
    },
    'yesterday-station'(c, x, y, e, p, r) {
      const w = 300 * e, h = 190 * e, cor = mistura(p.meio, p.perto, 0.45);
      c.fillStyle = degrade(c, x - w, 0, x + w, 0, mistura(cor, '#120a1c', 0.15), mistura(cor, p.nevoa, 0.22)); c.fillRect(x - w, y - h, w * 2, h);
      cheio(c, `M${x - 150 * e} ${y - h} A${150 * e} ${150 * e} 0 0 1 ${x + 150 * e} ${y - h}Z`, degrade(c, 0, y - h - 150 * e, 0, y - h, mistura(p.luz, p.meio, 0.35), mistura(p.luz, '#ffffff', 0.15)));
      brilho(c, x, y - h - 30 * e, 220 * e, p.luz, 0.4);
      for (let i = 0; i <= 10; i++) { const a = Math.PI + (i / 10) * Math.PI; traco(c, `M${x} ${y - h} L${x + Math.cos(a) * 150 * e} ${y - h + Math.sin(a) * 150 * e}`, cor, 3.6 * e); }
      [150, 104].forEach(k => { c.beginPath(); c.arc(x, y - h, k * e, Math.PI, 0); c.strokeStyle = cor; c.lineWidth = (k > 120 ? 11 : 4) * e; c.stroke(); });
      for (let i = 0; i < 8; i++) { if (i === 3 || i === 4) continue; const ax = x - w + (i + 0.5) * w * 0.25; c.fillStyle = alfa(p.luz, 0.86); c.beginPath(); c.arc(ax, y - h * 0.52, 19 * e, Math.PI, 0); c.fill(); c.fillRect(ax - 19 * e, y - h * 0.52, 38 * e, 58 * e); traco(c, `M${ax} ${y - h * 0.62} v${72 * e} M${ax - 19 * e} ${y - h * 0.3} h${38 * e}`, cor, 3 * e); }
      relogioGrande(c, x, y - h + 6 * e, 58 * e, p, 5.72);
      c.fillStyle = mistura(cor, p.nevoa, 0.35); c.fillRect(x - w - 12 * e, y - h - 9 * e, 160 * e, 13 * e); c.fillRect(x + w - 148 * e, y - h - 9 * e, 160 * e, 13 * e);
      trem(c, x + 60 * e, y + 6 * e, e, p);
    },
    'gearworks'(c, x, y, e, p, r) {
      const cor = mistura(p.meio, p.perto, 0.4);
      [[-300, 120, 250], [-190, 150, 330], [80, 170, 280], [240, 110, 370]].forEach(([dx, l, h]) => predio(c, x + dx * e, y, l * e, h * e, cor, p, r, { telhado: 0.9 }));
      [[-262, -250], [-150, -330], [-104, -330], [286, -370]].forEach(([dx, dy]) => { c.fillStyle = mistura(cor, '#120a1c', 0.2); c.fillRect(x + dx * e, y + (dy - 86) * e, 26 * e, 88 * e); c.fillStyle = mistura(cor, p.luz, 0.4); c.fillRect(x + (dx - 3) * e, y + (dy - 90) * e, 32 * e, 9 * e); fumaca(c, x + (dx + 13) * e, y + (dy - 92) * e, p.nevoa, r); });
      const lat = mistura('#c98a3e', p.meio, 0.25);
      engrenagem(c, x - 20 * e, y - 190 * e, 150 * e, 22, lat, p.luz, 0.1); engrenagem(c, x + 178 * e, y - 292 * e, 88 * e, 14, mistura(lat, '#a5503c', 0.4), p.luz, 0.3); engrenagem(c, x + 158 * e, y - 96 * e, 74 * e, 12, mistura(lat, '#6d5a7a', 0.4), p.luz, 0.05); engrenagem(c, x - 212 * e, y - 104 * e, 82 * e, 13, mistura(lat, '#a5503c', 0.3), p.luz, 0.2);
      brilho(c, x - 20 * e, y - 190 * e, 150 * e, p.luz, 0.3);
    },
    'tomorrow-spire'(c, x, y, e, p, r) {
      const cor = mistura(p.meio, '#8a7aa8', 0.28), h = 520 * e;
      [[-150, 64, 170], [-96, 58, 260], [52, 60, 280], [108, 66, 190]].forEach(([dx, l, a]) => predio(c, x + dx * e, y, l * e, a * e, cor, p, r));
      cheio(c, `M${x - 58 * e} ${y} C${x - 30 * e} ${y - h * 0.4} ${x - 20 * e} ${y - h * 0.7} ${x} ${y - h} C${x + 20 * e} ${y - h * 0.7} ${x + 30 * e} ${y - h * 0.4} ${x + 58 * e} ${y}Z`, degrade(c, x - 50 * e, 0, x + 50 * e, 0, mistura(cor, '#120a1c', 0.3), cor, mistura(cor, p.nevoa, 0.65)));
      for (let i = 0; i < 13; i++) { const t = 0.08 + i * 0.062; c.fillStyle = alfa(p.luz, 0.85); c.fillRect(x - 3 * e, y - h * t - 9 * e, 6 * e, 16 * e); }
      [[0.46, 120, 0.5], [0.63, 92, 0.42], [0.79, 62, 0.34]].forEach(([t, R, k]) => { c.save(); c.translate(x, y - h * t); c.rotate(-0.12); c.beginPath(); c.ellipse(0, 0, R * e, R * e * 0.24, 0, -0.35, Math.PI + 0.35); c.strokeStyle = mistura('#d79a4c', p.luz, k); c.lineWidth = 8 * e; c.stroke(); c.beginPath(); c.ellipse(0, 0, R * e, R * e * 0.24, 0, Math.PI + 0.35, PI2 - 0.35); c.strokeStyle = alfa(p.luz, 0.4); c.lineWidth = 3 * e; c.stroke(); c.restore(); brilho(c, x + R * e * 0.96, y - h * t - 10 * e, 34 * e, p.luz, 0.6); });
      relogioGrande(c, x, y - h * 0.3, 30 * e, p, 11.6);
      brilho(c, x, y - h, 170 * e, p.luz, 0.95); elipse(c, x, y - h, 6 * e, 10 * e, '#fffbe8');
    },
  };
  function tenda(c, x, y, l, cor, p) {
    const h = l * 1.15;
    for (let i = 0; i < 6; i++) { const a = -1 + i / 3, b = a + 1 / 3; forma(c, [[x, y - h * 1.35], [x + a * l * 0.92, y - h * 0.62], [x + b * l * 0.92, y - h * 0.62]], i % 2 ? '#fbe9cf' : cor); forma(c, [[x + a * l * 0.92, y - h * 0.62], [x + b * l * 0.92, y - h * 0.62], [x + b * l * 0.8, y], [x + a * l * 0.8, y]], mistura(i % 2 ? '#fbe9cf' : cor, p.perto, 0.42)); }
    forma(c, [[x - l * 0.2, y], [x, y - h * 0.5], [x + l * 0.2, y]], alfa(p.luz, 0.9)); brilho(c, x, y - h * 0.2, l, p.luz, 0.4);
    traco(c, `M${x} ${y - h * 1.35} v${-l * 0.26}`, p.perto, 2.4); forma(c, [[x, y - h * 1.35 - l * 0.26], [x + l * 0.24, y - h * 1.35 - l * 0.19], [x, y - h * 1.35 - l * 0.1]], '#ffd99b');
  }
  function conteiner(c, x, y, l, h, cor, p) {
    c.fillStyle = degrade(c, x, 0, x + l, 0, mistura(cor, '#120a1c', 0.16), mistura(cor, p.nevoa, 0.18)); c.fillRect(x, y - h, l, h);
    for (let i = 1; i < 10; i++) { c.fillStyle = alfa('#120a1c', 0.16); c.fillRect(x + (i * l) / 10, y - h + 3, l * 0.035, h - 6); }
    c.fillStyle = alfa('#ffffff', 0.2); c.fillRect(x, y - h, l, 2);
  }
  function relogioGrande(c, x, y, R, p, hora) {
    brilho(c, x, y, R * 2.4, p.luz, 0.5);
    elipse(c, x, y, R * 1.16, R * 1.16, '#5a3a35'); elipse(c, x, y, R * 1.08, R * 1.08, '#d79a4c'); elipse(c, x, y, R, R, degrade(c, x, y - R, x, y + R, '#fffaf0', '#f7dfae'));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * PI2, k = i % 3 ? 0.86 : 0.78; traco(c, `M${x + Math.cos(a) * R * k} ${y + Math.sin(a) * R * k} L${x + Math.cos(a) * R * 0.93} ${y + Math.sin(a) * R * 0.93}`, '#4a2f35', R * (i % 3 ? 0.03 : 0.06)); }
    const m = (hora % 1) * PI2 - Math.PI / 2, hh = ((hora % 12) / 12) * PI2 - Math.PI / 2;
    traco(c, `M${x} ${y} L${x + Math.cos(hh) * R * 0.5} ${y + Math.sin(hh) * R * 0.5}`, '#4a2f35', R * 0.09); traco(c, `M${x} ${y} L${x + Math.cos(m) * R * 0.76} ${y + Math.sin(m) * R * 0.76}`, '#4a2f35', R * 0.055); elipse(c, x, y, R * 0.08, R * 0.08, '#c4566f');
  }
  function trem(c, x, y, e, p) {
    const cor = '#8f3d45';
    [0, 1].forEach(k => {
      const tx = x + k * 196 * e, l = 188 * e, h = 74 * e;
      c.beginPath(); c.roundRect(tx, y - h - 14 * e, l, h, k ? 10 * e : [44 * e, 10 * e, 6 * e, 14 * e]); c.fillStyle = degrade(c, 0, y - h - 14 * e, 0, y, mistura(cor, '#ffd99b', 0.32), cor, mistura(cor, '#120a1c', 0.4)); c.fill();
      c.fillStyle = '#e8b45e'; c.fillRect(tx + (k ? 0 : 6 * e), y - 38 * e, l - (k ? 0 : 6 * e), 5 * e);
      for (let i = 0; i < 5; i++) { c.beginPath(); c.roundRect(tx + (18 + i * 33) * e, y - h - 1 * e, 24 * e, 25 * e, 4 * e); c.fillStyle = mistura(p.luz, '#ffffff', 0.25); c.fill(); }
      for (let i = 0; i < 4; i++) { elipse(c, tx + (32 + i * 42) * e, y - 9 * e, 11 * e, 11 * e, '#2a1a2c'); elipse(c, tx + (32 + i * 42) * e, y - 9 * e, 5 * e, 5 * e, '#a08078'); }
    });
    brilho(c, x + 4 * e, y - 40 * e, 90 * e, p.luz, 0.8); elipse(c, x + 6 * e, y - 40 * e, 5 * e, 6 * e, '#fffbe8');
  }

  /* ---------- camadas ---------- */
  function ceu(c, W, p, s) {
    const r = sorteador(s + 'ceu');
    c.fillStyle = degrade(c, 0, 0, 0, 500, [0, p.ceu[0]], [0.3, p.ceu[1]], [0.58, p.ceu[2]], [0.82, p.ceu[3]], [1, p.ceu[4]]); c.fillRect(0, 0, W, H);
    for (let i = 0; i < 190 * p.estrelas; i++) { const y = Math.pow(r(), 1.6) * 330, k = r(); elipse(c, r() * W, y, 0.5 + k * 1.1, 0.5 + k * 1.1, alfa('#ffffff', (0.25 + k * 0.6) * (1 - y / 380))); }
    const ax = W * p.ax;
    brilho(c, ax, p.ay, p.ar * 9, p.astro, 0.4); brilho(c, ax, p.ay, p.ar * 3, p.astro, 0.55);
    elipse(c, ax, p.ay, p.ar, p.ar, degrade(c, 0, p.ay - p.ar, 0, p.ay + p.ar, mistura(p.astro, '#ffffff', 0.6), p.astro));
    if (p.ay < 280) { [[-0.3, -0.2, 0.2], [0.25, 0.3, 0.26], [0.1, -0.45, 0.13], [-0.4, 0.4, 0.12]].forEach(([dx, dy, q]) => elipse(c, ax + dx * p.ar, p.ay + dy * p.ar, q * p.ar, q * p.ar, alfa(mistura(p.astro, p.longe, 0.35), 0.35))); }
    for (let i = 0; i < 13; i++) { const y = 90 + r() * 330; nuvem(c, r() * W, y, 240 + r() * 460, mistura(p.nuvem, p.ceu[1], 1 - Math.min(1, y / 340)), 0.2 + r() * 0.16, r); }
  }
  function mar(c, W, y0, p, r) {
    c.fillStyle = degrade(c, 0, y0, 0, H, mistura(p.agua, p.ceu[4], 0.5), p.agua, mistura(p.agua, '#0c0a20', 0.35)); c.fillRect(0, y0, W, H - y0);
    const ax = W * p.ax;
    for (let i = 0; i < 230; i++) { const t = Math.pow(r(), 1.5), y = y0 + 3 + t * (H - y0), l = 12 + t * 74, perto = r() < 0.45, x = perto ? ax + (r() - 0.5) * (70 + t * 330) : r() * W; c.fillStyle = perto ? alfa(p.astro, 0.5 - t * 0.28) : alfa(mistura(p.agua, p.nevoa, 0.5), 0.3); c.beginPath(); c.ellipse(x, y, l / 2, 0.8 + t * 1.7, 0, 0, PI2); c.fill(); }
  }
  const FUNDO = {
    neon(c, W, p, r) {
      mar(c, W, 456, p, r);
      for (let x = -20; x < W; x += 14 + r() * 26) { const d = Math.sin((x / W) * 9) * 0.5 + 0.5, h = 26 + r() * 90 * d + d * 30; c.fillStyle = degrade(c, 0, 456 - h, 0, 458, mistura(p.longe, p.ceu[3], 0.16), mistura(p.longe, p.nevoa, 0.55)); c.fillRect(x, 458 - h, 12 + r() * 24, h); if (r() < 0.6) { c.fillStyle = alfa(p.luz, 0.8); c.fillRect(x + 4 + r() * 8, 458 - h * (0.3 + r() * 0.6), 2, 2.6); } }
      brilho(c, W * p.ax, 456, 480, p.nevoa, 0.3);
    },
    whisper(c, W, p, r) {
      for (let k = 0; k < 3; k++) {
        const base = 430 + k * 34, cor = mistura(mistura(p.longe, p.nevoa, 0.55), p.longe, k / 2);
        morro(c, W, base + 30, 80, r, cor, mistura(cor, p.nevoa, 0.5));
        for (let x = 0; x < W; x += 9 + r() * 13) pinheiro(c, x, base + 26 + Math.sin(x * 0.01 + k) * 12, 44 + r() * 54 + k * 14, mistura(cor, p.meio, 0.1 + r() * 0.12));
        c.fillStyle = degrade(c, 0, base - 10, 0, base + 60, alfa(p.nevoa, 0), alfa(p.nevoa, 0.55)); c.fillRect(0, base - 10, W, H - base);
      }
    },
    clockwork(c, W, p, r) {
      c.globalAlpha = 0.34; engrenagem(c, W * 0.2, 470, 190, 26, p.longe, p.nevoa); engrenagem(c, W * 0.82, 490, 240, 30, p.longe, p.nevoa, 0.1); c.globalAlpha = 1;
      for (let k = 0; k < 2; k++) for (let x = -20; x < W; x += 22 + r() * 30) { const h = 60 + r() * 130 - k * 26, l = 20 + r() * 30, cor = mistura(mistura(p.longe, p.nevoa, 0.42), p.longe, k); c.fillStyle = degrade(c, 0, 500 - h, 0, 520, cor, mistura(cor, p.nevoa, 0.6)); c.fillRect(x, 512 - h, l, h); if (r() < 0.35) forma(c, [[x - 2, 512 - h], [x + l / 2, 512 - h - 34], [x + l + 2, 512 - h]], cor); else if (r() < 0.3) { c.fillRect(x + l * 0.3, 490 - h, 7, 24); if (r() < 0.4) fumaca(c, x + l * 0.4, 488 - h, p.nevoa, r); } if (r() < 0.55) { c.fillStyle = alfa(p.luz, 0.75); c.fillRect(x + 5 + r() * 8, 512 - h * (0.3 + r() * 0.5), 2.6, 4); } }
      c.fillStyle = degrade(c, 0, 440, 0, 560, alfa(p.nevoa, 0), alfa(p.nevoa, 0.8)); c.fillRect(0, 440, W, H - 440);
    },
  };
  const MEIO = {
    neon(c, W, p, r) {
      const cor = mistura(p.meio, p.nevoa, 0.1);
      for (let x = 0; x < W; ) { const l = 46 + r() * 74, vao = r() < 0.32; if (!vao) predio(c, x, 604, l, 80 + r() * 150, cor, p, r); x += l + (vao ? 120 : 4); }
      c.fillStyle = degrade(c, 0, 470, 0, 612, alfa(p.nevoa, 0), alfa(p.nevoa, 0.34)); c.fillRect(0, 470, W, 142);
      c.fillStyle = degrade(c, 0, 598, 0, H, mistura(p.agua, p.nevoa, 0.35), p.perto); c.fillRect(0, 598, W, H);
    },
    whisper(c, W, p, r) {
      morro(c, W, 604, 60, r, mistura(p.meio, p.nevoa, 0.1), p.meio);
      for (let x = 30; x < W; x += 70 + r() * 110) { if (r() < 0.55) pinheiro(c, x, 606, 190 + r() * 150, mistura(p.meio, p.perto, r() * 0.4), p.nevoa); else { const h = 130 + r() * 90; tronco(c, x, 610, h, 15, mistura(p.meio, p.perto, 0.5), p.nevoa, (r() - 0.5) * 24); copa(c, x, 610 - h - 26, 56 + r() * 34, mistura(p.meio, p.perto, 0.4), mistura(p.meio, p.nevoa, 0.62), r, 34); } }
      c.fillStyle = degrade(c, 0, 470, 0, 620, alfa(p.nevoa, 0), alfa(p.nevoa, 0.32)); c.fillRect(0, 470, W, 250);
    },
    clockwork(c, W, p, r) {
      const cor = mistura(p.meio, p.nevoa, 0.08);
      for (let x = 0; x < W; ) { const l = 60 + r() * 80, h = 120 + r() * 160; predio(c, x, 610, l, h, cor, p, r); if (r() < 0.3) relogioGrande(c, x + l / 2, 610 - h + 34, 15, p, r() * 12); if (r() < 0.3) { c.fillStyle = cor; c.fillRect(x + 12, 610 - h - 50, 13, 52); fumaca(c, x + 18, 560 - h, p.nevoa, r); } x += l + (r() < 0.3 ? 80 : 3); }
      c.fillStyle = degrade(c, 0, 480, 0, 620, alfa(p.nevoa, 0), alfa(p.nevoa, 0.42)); c.fillRect(0, 480, W, 240);
    },
  };
  function poste(c, x, y, h, p, letra) {
    traco(c, `M${x} ${y} V${y - h} q0 -22 24 -22 h6`, p.perto, 6.5); traco(c, `M${x + 1.6} ${y} V${y - h}`, alfa(p.nevoa, 0.4), 1.6);
    c.fillStyle = p.perto; c.fillRect(x - 8, y - 12, 16, 12); lanterna(c, x + 32, y - h + 6, 17, p.luz, letra);
  }
  function caixote(c, x, y, l, cor, p) {
    c.fillStyle = degrade(c, x, y - l, x + l, y, mistura(cor, p.nevoa, 0.35), cor, mistura(cor, '#120a1c', 0.35)); c.fillRect(x, y - l, l, l);
    c.strokeStyle = alfa('#1b1020', 0.4); c.lineWidth = 3; c.strokeRect(x + 3, y - l + 3, l - 6, l - 6); traco(c, `M${x + 6} ${y - 6} L${x + l - 6} ${y - l + 6}`, alfa('#1b1020', 0.3), 5);
  }
  function banca(c, x, y, cor, p, r) {
    c.fillStyle = mistura('#6b4a4a', p.perto, 0.45); c.fillRect(x, y - 62, 190, 62); c.fillStyle = mistura('#a87454', p.perto, 0.2); c.fillRect(x - 6, y - 70, 202, 11);
    traco(c, `M${x + 6} ${y - 66} V${y - 178} M${x + 184} ${y - 66} V${y - 178}`, p.perto, 6);
    for (let i = 0; i < 8; i++) { const k = i % 2 ? '#fbe9cf' : cor, a = x - 14 + i * 27.3; cheio(c, `M${a + 9} ${y - 206} h${27.3 - 2 * (i - 3.5) * 0.6} L${a + 27.3} ${y - 164} q-13.600 13 -27.300 0z`, k); }
    for (let i = 0; i < 9; i++) { const k = ['#f28c74', '#ffd99b', '#7fd8d2', '#c98ad0'][Math.floor(r() * 4)]; elipse(c, x + 18 + i * 20, y - 78, 8, 8, k); elipse(c, x + 20 + i * 20, y - 81, 2.6, 2.6, alfa('#ffffff', 0.5)); }
    lanterna(c, x + 42, y - 132, 11, p.luz); lanterna(c, x + 146, y - 132, 11, p.luz); brilho(c, x + 95, y - 110, 150, p.luz, 0.35);
  }
  const PISO = {
    neon(c, W, p, r) {
      c.fillStyle = degrade(c, 0, CHAO, 0, H, mistura(p.agua, '#0c0a20', 0.2), mistura(p.agua, '#0c0a20', 0.55)); c.fillRect(0, CHAO + 30, W, H);
      for (let x = 60; x < W; x += 210) { c.fillStyle = degrade(c, x, 0, x + 26, 0, mistura(p.chao, '#120a1c', 0.55), mistura(p.chao, p.nevoa, 0.1)); c.fillRect(x, CHAO + 40, 26, H); }
      c.fillStyle = degrade(c, 0, CHAO - 14, 0, CHAO + 44, mistura(p.chao, p.nevoa, 0.62), mistura(p.chao, p.nevoa, 0.28)); c.fillRect(0, CHAO - 14, W, 58);
      for (let x = -40; x < W + 40; x += 34) { traco(c, `M${x + 16} ${CHAO - 13} L${x} ${CHAO + 44}`, alfa('#1b1020', 0.3), 1.6); if (r() < 0.5) { c.fillStyle = alfa('#1b1020', 0.07 + r() * 0.07); forma(c, [[x + 16, CHAO - 14], [x + 50, CHAO - 14], [x + 34, CHAO + 44], [x, CHAO + 44]], c.fillStyle); } }
      c.fillStyle = mistura(p.chao, '#120a1c', 0.45); c.fillRect(0, CHAO + 44, W, 14); c.fillStyle = alfa(p.nevoa, 0.5); c.fillRect(0, CHAO + 43, W, 2);
      const letras = 'ECHOWORDS'; let k = 0;
      for (let x = 120; x < W; x += 460) { varal(c, x + 8, CHAO - 258, x + 460, CHAO - 258, 46, 15, [p.luz, '#ff9f86', '#8fe0da'], r); poste(c, x, CHAO, 236, p, r() < 0.7 ? letras[k++ % 9] : ''); }
      if (!p.limpo) for (let x = 340; x < W; x += 780 + r() * 120) { banca(c, x, CHAO - 4, ['#d9694f', '#4aa3a0', '#8a6bb8'][Math.floor(r() * 3)], p, r); caixote(c, x + 214, CHAO - 2, 44, '#8a5f4c', p); caixote(c, x + 226, CHAO - 46, 32, '#7a5a64', p); }
    },
    whisper(c, W, p, r) {
      c.fillStyle = degrade(c, 0, CHAO - 10, 0, H, mistura(p.chao, p.nevoa, 0.42), p.chao, mistura(p.chao, '#07141a', 0.6));
      c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, CHAO - 6 + Math.sin(x * 0.012) * 5 + Math.sin(x * 0.05) * 2); c.lineTo(W, H); c.fill();
      c.fillStyle = degrade(c, 0, CHAO + 4, 0, CHAO + 44, alfa(p.nevoa, 0.3), alfa(p.nevoa, 0)); c.fillRect(0, CHAO + 4, W, 40);
      for (let x = p.limpo ? -40 : 60; x < W; x += p.limpo ? W + 40 : 420 + r() * 260) { const h = 420 + r() * 200; for (let i = 0; i < 5; i++) { const s = (i - 2) / 2; traco(c, `M${x + s * 18} ${CHAO - 44} Q${x + s * 50} ${CHAO - 6} ${x + s * 92} ${CHAO + 8}`, mistura(p.perto, p.nevoa, 0.06), 13 - Math.abs(s) * 4); } tronco(c, x, CHAO + 2, h, 34 + r() * 12, mistura(p.perto, '#2a1f28', 0.25), p.nevoa, (r() - 0.5) * 60); for (let i = 0; i < 4; i++) copa(c, x + (i - 1.5) * 96, CHAO - h + 20 + r() * 40, 92, mistura(p.perto, '#07141a', 0.25), mistura(p.meio, p.nevoa, 0.42), r, 44); }
      for (let x = 10; x < W; x += 12 + r() * 20) capim(c, x, CHAO + r() * 6, 14 + r() * 20, mistura(p.chao, p.nevoa, 0.25 + r() * 0.35), r, 5);
      for (let x = 90; x < W; x += 150 + r() * 230) { const n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const mx = x + i * 19, h = 16 + r() * 22; traco(c, `M${mx} ${CHAO + 4} q3 ${-h * 0.5} 0 ${-h}`, '#e9ead0', 5); cheio(c, `M${mx - 13} ${CHAO + 5 - h} q13 -21 26 0 q-13 6 -26 0z`, mistura(p.luz, '#6fc3a8', r() * 0.7)); brilho(c, mx, CHAO - h, 42, p.luz, 0.4); } }
      for (let x = 260; x < W; x += 380 + r() * 300) pedra(c, x, CHAO + 8, 34 + r() * 26, 26 + r() * 28, mistura(p.chao, '#6e7f7a', 0.35), p.nevoa, r);
    },
    clockwork(c, W, p, r) {
      c.fillStyle = degrade(c, 0, CHAO - 12, 0, H, mistura(p.chao, p.nevoa, 0.5), p.chao, mistura(p.chao, '#120a1c', 0.6)); c.fillRect(0, CHAO - 12, W, H);
      for (let l = 0; l < 6; l++) { const y = CHAO + 4 + l * l * 3.6 + l * 5; traco(c, `M0 ${y} H${W}`, alfa('#1b1020', 0.2), 1.4); for (let x = (l % 2) * 26; x < W; x += 52 + l * 6) { traco(c, `M${x} ${y} l-3 ${5 + l * 7}`, alfa('#1b1020', 0.2), 1.3); if (r() < 0.2) { c.fillStyle = alfa(p.nevoa, 0.1); c.fillRect(x, y, 50, 4 + l * 6); } } }
      [CHAO + 30, CHAO + 46].forEach(y => { c.fillStyle = mistura('#8a6a5c', p.perto, 0.35); c.fillRect(0, y, W, 5); c.fillStyle = alfa(p.nevoa, 0.7); c.fillRect(0, y, W, 1.5); });
      for (let x = 0; x < W; x += 210) { traco(c, `M${x} ${CHAO - 8} V${CHAO - 62} M${x + 105} ${CHAO - 8} V${CHAO - 62}`, p.perto, 5); }
      traco(c, `M0 ${CHAO - 58} H${W} M0 ${CHAO - 32} H${W}`, p.perto, 4); traco(c, `M0 ${CHAO - 59.5} H${W}`, alfa(p.nevoa, 0.45), 1.2);
      for (let x = 150; x < W; x += 440) { poste(c, x, CHAO, 236, p); if (r() < 0.65) { const gx = x + 190; engrenagem(c, gx, CHAO - 30, 40 + r() * 16, 12, mistura('#b87b3e', p.perto, 0.25), p.luz, r()); } }
      for (let x = 340; x < W; x += 880) { const y = CHAO - 206; traco(c, `M${x} ${CHAO} V${y}`, mistura(p.perto, '#8a6a5c', 0.2), 10); relogioGrande(c, x, y, 32, p, r() * 12); caixote(c, x + 66, CHAO - 2, 46, '#7d5148', p); }
      if (!p.limpo) for (let x = 620; x < W; x += 900) { traco(c, `M${x} ${CHAO - 4} V${CHAO - 150} q0 -26 26 -26 h70 q26 0 26 26 V${CHAO - 4}`, mistura('#a0663e', p.perto, 0.4), 15); traco(c, `M${x + 4} ${CHAO - 4} V${CHAO - 150} q0 -21 22 -21 h70`, alfa(p.luz, 0.35), 2.4); [CHAO - 60, CHAO - 130].forEach(y => { c.fillStyle = mistura('#c98a4e', p.perto, 0.3); c.fillRect(x - 11, y, 22, 9); c.fillRect(x + 111, y, 22, 9); }); }
    },
  };
  const FRENTE = {
    neon(c, W, p, r) { const cor = mistura(p.perto, '#07061a', 0.5); for (let x = 180; x < W; x += 720 + r() * 300) { traco(c, `M${x} ${H} V${H - 92}`, cor, 26); elipse(c, x, H - 94, 18, 8, mistura(cor, p.nevoa, 0.2)); traco(c, `M${x} ${H - 66} q170 74 360 -4`, cor, 9); traco(c, `M${x - 14} ${H - 60} h28 M${x - 14} ${H - 52} h28`, mistura(cor, p.nevoa, 0.3), 5); } },
    whisper(c, W, p, r) { const cor = mistura(p.perto, '#04100f', 0.55); for (let x = 0; x < W; x += 52 + r() * 170) { const n = 5 + Math.floor(r() * 4); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - n / 2) * 0.3, l = 60 + r() * 60; const ex = x + Math.cos(a) * l, ey = H + 10 + Math.sin(a) * l; traco(c, `M${x} ${H + 10} Q${x + Math.cos(a) * l * 0.4} ${H - l * 0.6} ${ex} ${ey}`, cor, 4); for (let k = 1; k < 6; k++) { const t = k / 6, px = x + (ex - x) * t, py = H + 10 + (ey - H - 10) * t; elipse(c, px, py, 11 * (1 - t * 0.6), 4.5, cor); } } } },
    clockwork(c, W, p, r) { const cor = mistura(p.perto, '#0c0614', 0.55); for (let x = 80; x < W; x += 620 + r() * 340) { engrenagem(c, x, H + 34, 92 + r() * 50, 16, cor, mistura(cor, p.nevoa, 0.25), r()); traco(c, `M${x + 170} ${H} V${H - 66} q0 -14 14 -14 h90 q14 0 14 14 V${H}`, cor, 16); } },
  };

  function comEscala(tela, largura, altura, pintar) {
    const c = tela.getContext('2d');
    const e = altura / H;
    tela.width = Math.max(1, Math.round(largura * e)); tela.height = Math.max(1, Math.round(altura));
    c.scale(e, e); pintar(c); return tela;
  }

  EB.cenarios = {
    H, CHAO, paletaDe, regiaoDe, ORDEM,
    // camada: ceu | longe | meio | chao | frente
    pintar(tela, ilha, camada, largura, altura) {
      const p = paletaDe(ilha), reg = regiaoDe(ilha), r = sorteador(ilha + camada);
      return comEscala(tela, largura, altura, c => {
        if (camada === 'ceu') { ceu(c, largura, p, ilha); FUNDO[reg](c, largura, p, r); }
        else if (camada === 'meio') { MEIO[reg](c, largura, p, r); MARCOS[ilha](c, largura * 0.56, 606, 1, p, r); }
        else if (camada === 'chao') PISO[reg](c, largura, p, r);
        else FRENTE[reg](c, largura, p, r);
      });
    },
    // Uma cena única, para fundos de missão, batalha e abertura.
    cena(tela, ilha, largura, altura, { marco = 0.5, escala = 1, piso = true, foco = 0, limpo = false } = {}) {
      const p = { ...paletaDe(ilha), limpo }, reg = regiaoDe(ilha), r = sorteador(ilha + 'cena');
      return comEscala(tela, largura, altura, c => {
        ceu(c, largura, p, ilha); FUNDO[reg](c, largura, p, r); MEIO[reg](c, largura, p, r);
        if (marco !== null) MARCOS[ilha](c, largura * marco, 606, escala, p, r);
        if (piso) PISO[reg](c, largura, p, r);
        if (foco) { c.fillStyle = alfa(mistura(p.perto, '#0c0a20', 0.5), foco); c.fillRect(0, 0, largura, H); }
      });
    },
    // Abertura: mar ao entardecer, com as três regiões no horizonte.
    abertura(tela, largura, altura) {
      const p = { ...PALETAS.neon[0], ax: 0.7, ay: 372, ar: 84 }, r = sorteador('abertura');
      return comEscala(tela, largura, altura, c => {
        ceu(c, largura, p, 'abertura'); mar(c, largura, 470, p, r);
        [[0.44, 0.36, 'moonroot-grove'], [0.86, 0.5, 'tomorrow-spire'], [0.58, 0.3, 'festival-pier']].forEach(([x, e, ilha]) => {
          const q = { ...paletaDe(ilha), meio: mistura(p.longe, p.meio, 0.35), perto: mistura(p.longe, p.meio, 0.6), nevoa: p.nevoa, luz: p.luz, astro: p.astro };
          const px = largura * x, l = 330 * e;
          cheio(c, `M${px - l} 474 Q${px - l * 0.7} 446 ${px - l * 0.2} 446 H${px + l * 0.3} Q${px + l * 0.8} 448 ${px + l} 474Z`, degrade(c, 0, 440, 0, 476, q.perto, mistura(q.perto, p.nevoa, 0.35)));
          MARCOS[ilha](c, px, 450, e, q, r);
        });
        // reflexo: a própria tela virada, achatada e apagada aos poucos
        const eco = document.createElement('canvas'); eco.width = tela.width; eco.height = tela.height;
        const k = eco.getContext('2d'); k.scale(altura / H, altura / H); k.save(); k.translate(0, 474 * 1.6); k.scale(1, -0.6); k.drawImage(tela, 0, 0, largura, H); k.restore();
        k.globalCompositeOperation = 'destination-in'; k.fillStyle = degrade(k, 0, 476, 0, 640, 'rgba(0,0,0,.62)', 'rgba(0,0,0,0)'); k.fillRect(0, 0, largura, H);
        c.save(); c.beginPath(); c.rect(0, 476, largura, 170); c.clip(); c.drawImage(eco, 0, 0, largura, H); c.restore();
        for (let i = 0; i < 70; i++) { const t = r(), y = 482 + t * 130; c.fillStyle = alfa(p.astro, 0.4 - t * 0.2); c.beginPath(); c.ellipse(largura * p.ax + (r() - 0.5) * (90 + t * 240), y, 8 + t * 26, 0.9 + t * 1.2, 0, 0, PI2); c.fill(); }
        c.fillStyle = degrade(c, 0, 420, 0, 520, alfa(p.nevoa, 0), alfa(p.nevoa, 0.3), alfa(p.nevoa, 0)); c.fillRect(0, 420, largura, 100);
        // trapiche em primeiro plano
        const y = 622; c.fillStyle = degrade(c, 0, y, 0, H, mistura(p.chao, p.nevoa, 0.5), mistura(p.chao, '#120a1c', 0.5)); forma(c, [[largura * 0.38, y], [largura, y - 12], [largura, H], [largura * 0.3, H]], c.fillStyle);
        for (let x = largura * 0.38; x < largura; x += 46) traco(c, `M${x} ${y - 1} L${x - 40} ${H}`, alfa('#1b1020', 0.3), 2);
        traco(c, `M${largura * 0.38} ${y} L${largura} ${y - 12}`, alfa(p.astro, 0.75), 2.4);
        poste(c, largura * 0.95, y - 6, 270, p, 'E');
        varal(c, largura * 0.95, y - 290, largura + 260, y - 270, 40, 8, [p.luz, '#ff9f86', '#8fe0da'], r);
      });
    },
    // Mapa: mar visto do alto, com um lavado de cor para cada região.
    mapa(tela, largura, altura) {
      const r = sorteador('mapa');
      return comEscala(tela, largura, altura, c => {
        c.fillStyle = degrade(c, 0, 0, 0, H, '#f0a98e', [0.09, '#d68f95'], [0.2, '#8a6f9c'], [0.42, '#4a5f94'], [0.72, '#2f4a80'], [1, '#1f2c5c']); c.fillRect(0, 0, largura, H);
        [[0.16, '#6fd0cf'], [0.5, '#a9d68a'], [0.86, '#ffb26b']].forEach(([x, k]) => brilho(c, largura * x, H * 0.5, 460, k, 0.17));
        // ondulação: traços finos no alto (longe) e largos embaixo (perto)
        for (let i = 0; i < 900; i++) {
          const y = Math.pow(r(), 0.8) * H, k = y / H, claro = r() < 0.62;
          c.fillStyle = claro ? alfa(y < 200 ? '#ffe3c0' : '#cfe4f4', 0.06 + r() * 0.13) : alfa('#141d44', 0.05 + r() * 0.1);
          c.beginPath(); c.ellipse(r() * largura, y, 5 + k * 40 * r() + 4, 0.6 + k * 1.5, 0, 0, PI2); c.fill();
        }
        // caminho de luz do sol
        for (let i = 0; i < 190; i++) { const y = r() * 330, k = y / 330; c.fillStyle = alfa('#ffe9c4', 0.42 * (1 - k)); c.beginPath(); c.ellipse(largura * 0.5 + (r() - 0.5) * (120 + k * 420), y, 8 + k * 24, 0.8 + k, 0, 0, PI2); c.fill(); }
        for (let i = 0; i < 12; i++) nuvem(c, r() * largura, 30 + r() * 600, 260 + r() * 380, '#ffeede', 0.12, r);
        c.fillStyle = degrade(c, 0, H - 210, 0, H, alfa('#171436', 0), alfa('#171436', 0.66)); c.fillRect(0, H - 210, largura, 210);
      });
    },
    // Miniatura de uma ilha para o mapa.
    ilhota(tela, ilha, tamanho, restaurada) {
      const c = tela.getContext('2d'), e = tamanho / 300, r = sorteador(ilha + 'mini'), reg = regiaoDe(ilha), base = paletaDe(ilha);
      tela.width = tela.height = Math.round(tamanho); c.scale(e, e);
      const p = { ...base, perto: mistura(base.perto, base.meio, 0.4) };
      const topo = { neon: '#c99a7a', whisper: '#86b56c', clockwork: '#c98d6a' }[reg], y = 208;
      for (let i = 3; i > 0; i--) { c.strokeStyle = alfa('#ffffff', 0.14 + (3 - i) * 0.08); c.lineWidth = 2; c.beginPath(); c.ellipse(150, y + 24, 116 + i * 9, 30 + i * 5, 0, 0, PI2); c.stroke(); }
      elipse(c, 150, y + 34, 118, 30, alfa('#101233', 0.35));
      cheio(c, `M34 ${y} C40 ${y + 40} 86 ${y + 58} 150 ${y + 58} C214 ${y + 58} 260 ${y + 40} 266 ${y}Z`, degrade(c, 34, 0, 266, 0, mistura(p.perto, '#120a1c', 0.1), mistura(p.meio, p.nevoa, 0.35)));
      for (let i = 0; i < 9; i++) { const x = 52 + i * 24; forma(c, [[x, y + 6], [x + 16, y + 6], [x + 9, y + 34 + r() * 16]], alfa('#120a1c', 0.12)); }
      elipse(c, 150, y, 116, 27, degrade(c, 34, 0, 266, 0, mistura(topo, p.perto, 0.4), topo, mistura(topo, '#fff1cc', 0.4)));
      if (reg === 'whisper') for (let i = 0; i < 9; i++) pinheiro(c, 60 + i * 23, y - 6 + r() * 12, 34 + r() * 26, mistura(p.meio, p.perto, r() * 0.5), p.nevoa);
      else for (let i = 0; i < 8; i++) { const x = 58 + i * 24; if (Math.abs(x - 150) > 30) predio(c, x, y + 2 + r() * 8, 15 + r() * 7, 18 + r() * 26, mistura(p.meio, p.nevoa, 0.25), p, r); }
      MARCOS[ilha](c, 150, y + 6, { 'tomorrow-spire': 0.36, 'moonroot-grove': 0.32, 'signal-lighthouse': 0.42, 'stag-sanctuary': 0.36, 'festival-pier': 0.44, 'echo-river': 0.29, 'yesterday-station': 0.36, gearworks: 0.36 }[ilha] || 0.38, p, r);
      // some aos poucos nas bordas, para feixes de luz não terminarem em corte seco
      c.globalCompositeOperation = 'destination-in'; c.fillStyle = degrade(c, 0, 0, 300, 0, [0, 'rgba(0,0,0,0)'], [0.1, '#000000'], [0.9, '#000000'], [1, 'rgba(0,0,0,0)']); c.fillRect(0, 0, 300, 300);
      // ilhas bloqueadas ficam encobertas pela névoa da tempestade
      if (!restaurada) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = degrade(c, 0, 40, 0, 270, alfa('#8fa3cb', 0.62), alfa('#7488b8', 0.86)); c.fillRect(0, 0, 300, 300); c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 5; i++) nuvem(c, 60 + r() * 180, 150 + r() * 80, 190, '#dfe6f5', 0.2, r); }
    },
  };
})();
