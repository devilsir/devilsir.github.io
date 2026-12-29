(function () {
  'use strict';
  /* Cenários pintados por código. Cada camada é desenhada uma vez em um canvas guardado e depois só copiada:
     é isso que deixa o visual detalhado sem pesar em placa de vídeo fraca. */
  const W = 1280, H = 720, TAU = Math.PI * 2;
  const { random, hash } = window.LexiconLevels;

  const THEMES = {
    6: {
      sky: ['#0d1838', '#25365f', '#6b6186', '#d8997c', '#f3c591'], sun: '#ffd9a0', haze: '#b98d86',
      far: ['#4d5480', '#7a6b8b'], mid: ['#2c3863', '#4b4c74'], near: ['#141d3d', '#232b52'],
      grass: ['#a7c99a', '#4f7a6c'], stone: ['#46507c', '#242c52', '#121735'], trim: '#dfe6c0', light: '#ffd48a',
      primary: '#8fdcea', secondary: '#ffcf7a', ink: ['#2a1640', '#0e0719'], aegis: '#ffe2ae'
    },
    7: {
      sky: ['#171036', '#3a2465', '#7c4a8c', '#d9809a', '#ffc3a1'], sun: '#ffd3c0', haze: '#b9769c',
      far: ['#5a3f7d', '#8c5a8f'], mid: ['#3a2860', '#5b3d77'], near: ['#1a1238', '#2d1f50'],
      grass: ['#c79fd0', '#6f4f8a'], stone: ['#5d4886', '#30234f', '#171030'], trim: '#f3d3e4', light: '#ffc6a5',
      primary: '#c3adff', secondary: '#ff9fc0', ink: ['#2d0f3a', '#100515'], aegis: '#ffd9e6'
    },
    8: {
      sky: ['#071328', '#103256', '#1f6480', '#6fb7ae', '#cdeccb'], sun: '#dffbe0', haze: '#5f9ea5',
      far: ['#2c5e7c', '#4f8a94'], mid: ['#17405f', '#2b6073'], near: ['#0a1e38', '#123350'],
      grass: ['#a4dcc0', '#3c7f82'], stone: ['#3b6485', '#1b3656', '#0b1a31'], trim: '#dcf5de', light: '#d8ffd9',
      primary: '#9cc4ff', secondary: '#b4f0c0', ink: ['#17204a', '#070a1c'], aegis: '#dff7ff'
    },
    9: {
      sky: ['#24102f', '#5b1f48', '#a83f4c', '#ec8857', '#ffd291'], sun: '#ffe3ae', haze: '#c8665a',
      far: ['#7a3a5c', '#b25a5c'], mid: ['#4d2247', '#7a3550'], near: ['#231029', '#3b183a'],
      grass: ['#f0b48a', '#9a4f63'], stone: ['#7d4263', '#40203f', '#1f0f26'], trim: '#ffe0b8', light: '#ffc58a',
      primary: '#ffb27a', secondary: '#e3a5ff', ink: ['#2b0d38', '#0f0516'], aegis: '#ffe6bd'
    }
  };

  /* ---------- utilidades ---------- */
  const parse = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const toHex = rgb => '#' + rgb.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const p = parse(a), q = parse(b); return toHex(p.map((v, i) => v + (q[i] - v) * t)); };
  const alpha = (hex, a) => { const [r, g, b] = parse(hex); return `rgba(${r},${g},${b},${a})`; };
  // Folhas são pintadas uma vez pelo processador (willReadFrequently) e depois só copiadas pela placa de vídeo:
  // assim nenhum degradê do cenário precisa ser compilado por ela na primeira visita.
  function sheet(w, h, s = 1) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * s); cv.height = Math.ceil(h * s); const c = cv.getContext('2d', { willReadFrequently: true }); c.scale(s, s); cv.w = w; cv.h = h; return [cv, c]; }
  function vertical(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(Array.isArray(s) ? s[0] : i / (stops.length - 1), Array.isArray(s) ? s[1] : s)); return g; }
  function horizontal(c, x0, x1, stops) { const g = c.createLinearGradient(x0, 0, x1, 0); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; }
  function shape(c, points, fill) { c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } }
  const glowCache = new Map();
  function glow(color, size = 64) {
    const key = color + size; let cv = glowCache.get(key);
    if (!cv) { let c; [cv, c] = sheet(size * 2, size * 2); const g = c.createRadialGradient(size, size, 0, size, size, size); g.addColorStop(0, alpha(color, 1)); g.addColorStop(.18, alpha(color, .62)); g.addColorStop(.45, alpha(color, .2)); g.addColorStop(1, alpha(color, 0)); c.fillStyle = g; c.fillRect(0, 0, size * 2, size * 2); glowCache.set(key, cv); }
    return cv;
  }
  function shine(c, color, x, y, r, a = 1) { const old = c.globalAlpha; c.globalAlpha = old * a; c.drawImage(glow(color), x - r, y - r, r * 2, r * 2); c.globalAlpha = old; }
  // Grão fino por cima dos degradês: tira a aparência de plástico.
  let grainTile = null;
  function grain(c, w, h, amount = .05) {
    if (!grainTile) { let g; [grainTile, g] = sheet(160, 160); const d = g.createImageData(160, 160), R = random(7); for (let i = 0; i < d.data.length; i += 4) { const v = R() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }
    c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = amount; c.fillStyle = c.createPattern(grainTile, 'repeat'); c.fillRect(0, 0, w, h); c.restore();
  }
  // Desenha algo em x e repete do outro lado quando encosta na borda, para a camada emendar sem costura.
  function wrapped(c, width, x, reach, fn) { for (const shift of [0, -width, width]) if (x + shift + reach > 0 && x + shift - reach < width) { c.save(); c.translate(x + shift, 0); fn(); c.restore(); } }
  const wave = (x, width, list) => list.reduce((sum, [k, amp, phase, sharp]) => { const t = x / width * k + phase; const v = sharp ? 1 - Math.abs((t % 1 + 1) % 1 * 2 - 1) * 2 : Math.sin(t * TAU); return sum + v * amp; }, 0);
  function ridge(c, width, base, list, fill, rim) {
    c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= width; x += 4) c.lineTo(x, base - wave(x, width, list)); c.lineTo(width, H); c.closePath(); c.fillStyle = fill; c.fill();
    if (rim) { c.beginPath(); for (let x = 0; x <= width; x += 4) c[x ? 'lineTo' : 'moveTo'](x, base - wave(x, width, list)); c.strokeStyle = rim; c.lineWidth = 1.6; c.stroke(); }
  }
  function mist(c, width, T, from, strength) { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = vertical(c, from, H, [alpha(T.haze, 0), alpha(T.haze, strength)]); c.fillRect(0, from, width, H - from); c.restore(); }

  /* ---------- céu ---------- */
  function paintSky(T, s) {
    const [cv, c] = sheet(W, H, s), R = random(hash(T.sky[0]));
    c.fillStyle = vertical(c, 0, H * .9, [[0, T.sky[0]], [.32, T.sky[1]], [.58, T.sky[2]], [.8, T.sky[3]], [1, T.sky[4]]]); c.fillRect(0, 0, W, H);
    for (let i = 0; i < 190; i++) { const y = Math.pow(R(), 1.7) * H * .55, r = R() < .08 ? 1.5 : .4 + R() * .6; c.globalAlpha = (1 - y / (H * .6)) * (.25 + R() * .7); c.fillStyle = R() < .3 ? T.aegis : '#ffffff'; c.beginPath(); c.arc(R() * W, y, r, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    // Nuvens em faixas, com a barriga iluminada pelo horizonte.
    for (let i = 0; i < 20; i++) {
      const y = H * (.3 + R() * .42), x = R() * W, w = 170 + R() * 380, h = 5 + R() * 15, tone = mix(T.sky[2], T.sky[4], (y / H - .3) * 1.6);
      for (let k = 0; k < 6; k++) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, alpha(tone, .17)); g.addColorStop(1, alpha(tone, 0)); c.save(); c.translate(x + (R() - .5) * w, y + (R() - .5) * h); c.scale(w * (.2 + R() * .3), h * (.8 + R())); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }
    }
    grain(c, W, H, .022);
    return cv;
  }

  /* ---------- o Aegis: o escudo-lua que guarda o progresso ---------- */
  // Quatro anéis (6º a 9º ano); cada segmento é uma missão e acende quando ela é concluída.
  function paintAegis(completed = [], size = 460, s = 1) {
    const done = new Set(completed), R0 = size / 2, rings = [];
    const [base, b] = sheet(size, size, s); b.translate(R0, R0);
    let g = b.createRadialGradient(-R0 * .25, -R0 * .3, R0 * .05, 0, 0, R0 * .96);
    g.addColorStop(0, 'rgba(255,248,226,.34)'); g.addColorStop(.6, 'rgba(255,240,214,.13)'); g.addColorStop(1, 'rgba(255,240,214,.05)');
    b.fillStyle = g; b.beginPath(); b.arc(0, 0, R0 * .95, 0, TAU); b.fill();
    b.strokeStyle = 'rgba(255,240,210,.6)'; b.lineWidth = 1.4; b.beginPath(); b.arc(0, 0, R0 * .95, 0, TAU); b.stroke(); b.lineWidth = .7; b.beginPath(); b.arc(0, 0, R0 * .915, 0, TAU); b.stroke();
    [6, 7, 8, 9].forEach((id, k) => {
      const year = window.LexiconCurriculum.years[id], n = year.missions.length, T = THEMES[id];
      const [cv, c] = sheet(size, size, s), inner = R0 * (.31 + k * .152), outer = inner + R0 * .125, mid = (inner + outer) / 2, gap = .035;
      c.translate(R0, R0);
      year.missions.forEach((m, i) => {
        const a0 = i / n * TAU + gap, a1 = (i + 1) / n * TAU - gap, lit = done.has(m.id);
        c.beginPath(); c.arc(0, 0, outer, a0, a1); c.arc(0, 0, inner, a1, a0, true); c.closePath();
        c.fillStyle = lit ? alpha(mix(T.secondary, '#fff4d8', .35), .82) : 'rgba(255,244,220,.07)'; if (lit) { c.shadowColor = T.secondary; c.shadowBlur = 16 * s; } c.fill(); c.shadowBlur = 0;
        c.strokeStyle = lit ? 'rgba(255,255,255,.75)' : 'rgba(255,240,210,.3)'; c.lineWidth = .9; c.stroke();
        const topic = year.topics.find(t => t.id === m.topic), words = topic.words.map(w => w.toUpperCase()), px = R0 * .056;
        c.font = `600 ${px}px Cinzel, Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = lit ? 'rgba(45,25,30,.85)' : 'rgba(255,243,218,.42)';
        // Só palavras inteiras, centralizadas no segmento.
        const span = s => [...s].reduce((sum, ch) => sum + c.measureText(ch).width + px * .16, 0) / mid; let fit = ''; for (const word of words) { const next = fit ? fit + ' · ' + word : word; if (span(next) > a1 - a0 - .08) break; fit = next; }
        let a = (a0 + a1 - span(fit)) / 2; for (const ch of fit) { const w = c.measureText(ch).width + px * .16; a += w / 2 / mid; c.save(); c.rotate(a + Math.PI / 2); c.fillText(ch, 0, -mid); c.restore(); a += w / 2 / mid; }
      });
      rings.push(cv);
    });
    // Centro: Λ dentro do escudo.
    const r = R0 * .27; g = b.createRadialGradient(-r * .3, -r * .4, 0, 0, 0, r); g.addColorStop(0, 'rgba(255,252,240,.95)'); g.addColorStop(1, 'rgba(255,214,150,.62)');
    b.fillStyle = g; b.beginPath(); b.arc(0, 0, r, 0, TAU); b.fill(); b.strokeStyle = 'rgba(255,255,255,.8)'; b.lineWidth = 1.2; b.stroke();
    b.strokeStyle = 'rgba(74,40,42,.82)'; b.lineWidth = r * .13; b.lineCap = 'round'; b.lineJoin = 'round'; b.beginPath(); b.moveTo(-r * .42, r * .42); b.lineTo(0, -r * .52); b.lineTo(r * .42, r * .42); b.stroke(); b.lineWidth = r * .07; b.beginPath(); b.moveTo(0, -r * .12); b.lineTo(0, r * .42); b.stroke();
    return { base, rings, size };
  }
  function drawAegis(c, aegis, x, y, scale, t, a = 1) {
    const d = aegis.size * scale; c.save(); c.globalAlpha *= a; c.translate(x, y); c.drawImage(aegis.base, -d / 2, -d / 2, d, d);
    aegis.rings.forEach((ring, i) => { c.save(); c.rotate(t * (i % 2 ? -1 : 1) * (.022 - i * .003) + i * 1.3); c.drawImage(ring, -d / 2, -d / 2, d, d); c.restore(); }); c.restore();
  }

  /* ---------- elementos do cenário ---------- */
  function litWindow(c, x, y, w, h, T, on, arch) {
    c.beginPath(); if (arch) { c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); } else c.rect(x, y, w, h);
    if (on) { c.save(); c.shadowColor = T.light; c.shadowBlur = 14; c.fillStyle = vertical(c, y, y + h, [mix(T.light, '#ffffff', .45), T.light, mix(T.light, '#d0703a', .3)]); c.fill(); c.restore(); } else { c.fillStyle = 'rgba(10,12,34,.45)'; c.fill(); }
    c.strokeStyle = 'rgba(15,12,34,.55)'; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * .52); c.lineTo(x + w, y + h * .52); c.stroke();
  }
  function house(c, y, w, h, tone, T, R) {
    const roof = w * (.42 + R() * .24), over = w * .09, side = R() < .5, dark = mix(tone, '#05060f', .45), lite = mix(tone, T.light, .2);
    if (R() < .75) { const cx = -w * .28 + R() * w * .1, cw = w * .11; c.fillStyle = dark; c.fillRect(cx, y - h - roof * .9, cw, roof * .7); c.fillStyle = lite; c.fillRect(cx - 2, y - h - roof * .9, cw + 4, 4);
      for (let i = 0; i < 5; i++) { c.fillStyle = alpha(T.sky[4], .09); c.beginPath(); c.arc(cx + cw / 2 + i * i * 2.2, y - h - roof * .95 - i * 13, 5 + i * 3.4, 0, TAU); c.fill(); } }
    c.fillStyle = horizontal(c, -w / 2, w / 2, side ? [lite, tone, dark] : [dark, tone, lite]); c.fillRect(-w / 2, y - h, w, h);
    c.strokeStyle = 'rgba(8,8,26,.18)'; c.lineWidth = 1; for (let k = 1; k < h / 9; k++) { c.beginPath(); c.moveTo(-w / 2, y - k * 9); c.lineTo(w / 2, y - k * 9); c.stroke(); }
    shape(c, [[-w / 2 - over, y - h + 3], [0, y - h - roof], [w / 2 + over, y - h + 3]], horizontal(c, -w / 2, w / 2, side ? [mix(dark, T.light, .22), dark, mix(dark, '#000000', .3)] : [mix(dark, '#000000', .3), dark, mix(dark, T.light, .22)]));
    c.strokeStyle = alpha(T.light, .4); c.lineWidth = 1.5; c.beginPath(); if (side) { c.moveTo(-w / 2 - over, y - h + 3); c.lineTo(0, y - h - roof); } else { c.moveTo(0, y - h - roof); c.lineTo(w / 2 + over, y - h + 3); } c.stroke();
    const cols = Math.max(2, Math.round(w / 38)), rows = Math.max(1, Math.round(h / 52)), ww = Math.min(17, w / cols * .46), wh = ww * 1.45;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const wx = -w / 2 + (i + .5) * w / cols - ww / 2, wy = y - h + 15 + j * 50; if (j === rows - 1 && i === cols - 1 && h > 52) { c.fillStyle = mix(dark, '#7a3d2d', .35); c.fillRect(wx - 1, y - wh * 1.55, ww + 3, wh * 1.55); c.fillStyle = T.light; c.beginPath(); c.arc(wx + ww - 2, y - wh * .75, 1.4, 0, TAU); c.fill(); } else litWindow(c, wx, wy, ww, wh, T, R() < .66, R() < .3); }
    if (roof > 34) { c.save(); c.shadowColor = T.light; c.shadowBlur = 10; c.fillStyle = R() < .6 ? T.light : dark; c.beginPath(); c.arc(0, y - h - roof * .36, 6, 0, TAU); c.fill(); c.restore(); }
  }
  function roundTree(c, y, h, tone, T, R) {
    c.strokeStyle = mix(tone, '#05040c', .4); c.lineCap = 'round'; c.lineWidth = h * .07; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(h * .03, y - h * .3, 0, y - h * .55); c.stroke();
    for (let i = 0; i < 16; i++) { const a = R() * TAU, d = Math.sqrt(R()) * h * .24, x = Math.cos(a) * d, cy = y - h * .72 + Math.sin(a) * d * .85, r = h * (.1 + R() * .09); c.fillStyle = mix(mix(tone, '#05040c', .25), T.light, Math.max(0, .2 - (cy - (y - h)) / h * .3)); c.beginPath(); c.arc(x, cy, r, 0, TAU); c.fill(); }
  }
  function cypress(c, y, h, tone, T) { c.fillStyle = horizontal(c, -h * .12, h * .12, [mix(tone, T.light, .16), tone, mix(tone, '#000000', .35)]); c.beginPath(); c.moveTo(0, y - h); c.bezierCurveTo(h * .17, y - h * .62, h * .14, y - h * .1, 0, y); c.bezierCurveTo(-h * .14, y - h * .1, -h * .17, y - h * .62, 0, y - h); c.fill(); }
  function bareTree(c, y, h, tone, R) {
    c.strokeStyle = tone; c.lineCap = 'round';
    const branch = (x, by, a, len, w) => { const nx = x + Math.cos(a) * len, ny = by + Math.sin(a) * len; c.lineWidth = w; c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x + Math.cos(a + .3) * len * .5, by + Math.sin(a + .3) * len * .5, nx, ny); c.stroke(); if (w > 1.2) { branch(nx, ny, a - .3 - R() * .4, len * .74, w * .62); branch(nx, ny, a + .25 + R() * .45, len * .68, w * .58); } };
    branch(0, y, -Math.PI / 2 + (R() - .5) * .25, h * .34, h * .055);
  }
  function lamp(c, y, h, T, tone) {
    c.strokeStyle = tone; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, y); c.lineTo(0, y - h); c.quadraticCurveTo(1, y - h - 16, 16, y - h - 15); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(0, y); c.lineTo(0, y - 12); c.stroke();
    shine(c, T.light, 17, y - h - 2, 62, .55); c.fillStyle = mix(T.light, '#ffffff', .6); c.beginPath(); c.ellipse(17, y - h - 5, 6, 8, 0, 0, TAU); c.fill(); shape(c, [[8, y - h - 11], [26, y - h - 11], [17, y - h - 20]], tone);
  }
  function column(c, y, h, w, tone, T, broken, R) {
    const lite = mix(tone, T.light, .24), dark = mix(tone, '#06040f', .45); c.fillStyle = horizontal(c, -w / 2, w / 2, [lite, tone, dark]);
    if (broken) shape(c, [[-w / 2, y], [-w / 2, y - h * .8], [-w * .15, y - h * (.86 + R() * .1)], [w * .12, y - h * .78], [w / 2, y - h], [w / 2, y]], c.fillStyle); else c.fillRect(-w / 2, y - h, w, h);
    c.strokeStyle = alpha('#06040f', .22); c.lineWidth = 1.2; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-w / 2 + i * w / 5, y); c.lineTo(-w / 2 + i * w / 5, y - h * .8); c.stroke(); }
    c.fillStyle = lite; c.fillRect(-w * .68, y - 9, w * 1.36, 9); if (!broken) { c.fillRect(-w * .66, y - h - 5, w * 1.32, 8); c.fillRect(-w * .56, y - h - 10, w * 1.12, 6); }
  }
  // Letra monumental meio enterrada: ruína do antigo Léxico, presente nos quatro setores.
  function letter(c, y, size, ch, tone, T, tilt) {
    c.save(); c.translate(0, y); c.rotate(tilt); c.font = `800 ${size}px Cinzel, Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const dy = size * .13;
    c.fillStyle = mix(tone, '#05040c', .55); for (let i = 7; i > 0; i--) c.fillText(ch, i * size * .008, dy + i * size * .002);
    c.fillStyle = mix(tone, T.light, .62); c.fillText(ch, -1.3, dy - 1.3); c.fillStyle = vertical(c, -size * .75, dy, [mix(tone, T.light, .36), tone, mix(tone, '#05040c', .3)]); c.fillText(ch, 0, dy);
    c.restore();
  }
  function towerRadio(c, y, h, tone, T) {
    c.strokeStyle = tone; c.lineWidth = 2.6; const w = h * .16; c.beginPath(); c.moveTo(-w, y); c.lineTo(0, y - h); c.lineTo(w, y); c.stroke(); c.lineWidth = 1.3;
    for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1) / 9; c.beginPath(); c.moveTo(-w * (1 - a), y - h * a); c.lineTo(w * (1 - b), y - h * b); c.moveTo(w * (1 - a), y - h * a); c.lineTo(-w * (1 - b), y - h * b); c.stroke(); }
    c.lineWidth = 2; c.beginPath(); c.moveTo(0, y - h); c.lineTo(0, y - h * 1.14); c.stroke(); shine(c, T.secondary, 0, y - h * 1.14, 26, .95);
    c.strokeStyle = alpha(T.secondary, .38); for (let i = 1; i < 4; i++) { c.globalAlpha = 1 - i * .22; c.beginPath(); c.arc(0, y - h * 1.14, i * h * .1, -.75, .75); c.stroke(); c.beginPath(); c.arc(0, y - h * 1.14, i * h * .1, Math.PI - .75, Math.PI + .75); c.stroke(); } c.globalAlpha = 1;
  }
  function arcade(c, y, n, w, h, tone, T) {
    const total = n * w, lite = mix(tone, T.light, .18); c.fillStyle = vertical(c, y - h, y, [lite, tone]); c.beginPath(); c.rect(-total / 2, y - h, total, h);
    for (let i = 0; i < n; i++) { const x = -total / 2 + (i + .5) * w, r = w * .33; c.moveTo(x + r, y); c.lineTo(x + r, y - h * .5); c.arc(x, y - h * .5, r, 0, Math.PI, true); c.lineTo(x - r, y); c.closePath(); } c.fill('evenodd');
    c.fillStyle = mix(tone, T.light, .34); c.fillRect(-total / 2 - 6, y - h - 6, total + 12, 6); c.fillRect(-total / 2, y - h * .5 - w * .42, total, 2);
  }
  function lantern(c, x, y, r, color) { shine(c, color, x, y, r * 3.6, .5); c.fillStyle = alpha(mix(color, '#ffffff', .4), .95); c.beginPath(); c.ellipse(x, y, r, r * 1.2, 0, 0, TAU); c.fill(); c.strokeStyle = alpha('#33142c', .5); c.lineWidth = .9; for (const k of [-.5, 0, .5]) { c.beginPath(); c.ellipse(x, y, r * Math.abs(k || .02), r * 1.2, 0, 0, TAU); c.stroke(); } c.fillStyle = alpha('#33142c', .8); c.fillRect(x - r * .4, y - r * 1.35, r * .8, r * .22); c.fillRect(x - r * .4, y + r * 1.13, r * .8, r * .22); }
  function garland(c, x0, x1, y, sag, colors, R) { c.strokeStyle = 'rgba(16,10,34,.65)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); c.stroke(); const n = Math.round((x1 - x0) / 74); for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, ly = y + sag * 4 * t * (1 - t); lantern(c, x, ly + 15, 7 + R() * 4, colors[i % colors.length]); } }
  function horn(c, y, h, tone, T, dir) { c.save(); c.scale(dir, 1); c.strokeStyle = tone; c.lineWidth = 5; c.beginPath(); c.moveTo(0, y); c.lineTo(0, y - h * .62); c.stroke(); c.translate(0, y - h * .7); c.rotate(-.22); shape(c, [[-h * .16, -h * .05], [h * .2, -h * .2], [h * .2, h * .2], [-h * .16, h * .05]], horizontal(c, -h * .16, h * .2, [mix(tone, '#000000', .3), mix(tone, T.light, .28)])); c.fillStyle = mix(tone, '#05030c', .5); c.beginPath(); c.ellipse(h * .2, 0, h * .055, h * .2, 0, 0, TAU); c.fill(); c.strokeStyle = alpha(T.light, .55); c.lineWidth = 1.6; c.stroke(); c.restore(); }
  function dome(c, y, r, tone, T) {
    c.fillStyle = horizontal(c, -r, r, [mix(tone, T.light, .26), tone, mix(tone, '#03060f', .4)]); c.fillRect(-r, y - r * .8, r * 2, r * .8); c.beginPath(); c.arc(0, y - r * .8, r, Math.PI, 0); c.fill();
    c.strokeStyle = alpha(T.light, .24); c.lineWidth = 1.2; for (const k of [.35, .72]) { c.beginPath(); c.ellipse(0, y - r * .8, r * k, r, 0, Math.PI, 0); c.stroke(); }
    c.save(); c.shadowColor = T.light; c.shadowBlur = 16; c.fillStyle = mix(T.light, '#ffffff', .3); shape(c, [[r * .1, y - r * .85], [r * .42, y - r * 1.68], [r * .56, y - r * 1.6], [r * .28, y - r * .85]], c.fillStyle); c.restore();
    c.strokeStyle = mix(tone, T.light, .5); c.lineWidth = r * .1; c.lineCap = 'round'; c.beginPath(); c.moveTo(r * .3, y - r * 1.35); c.lineTo(r * .78, y - r * 2.1); c.stroke(); c.fillStyle = mix(tone, T.light, .35); c.fillRect(-r * 1.08, y - r * .84, r * 2.16, r * .09);
    for (let i = -1; i < 2; i++) litWindow(c, i * r * .56 - 4, y - r * .52, 8, 15, T, i !== 0, true);
  }
  function gear(c, x, y, r, tone, T, teeth = 14) {
    c.save(); c.translate(x, y); c.beginPath(); for (let i = 0; i < teeth * 4; i++) { const a = i / (teeth * 4) * TAU, k = i % 4 < 2 ? r : r * .86; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); c.moveTo(r * .62, 0); c.arc(0, 0, r * .62, 0, TAU, true); c.fillStyle = horizontal(c, -r, r, [mix(tone, T.light, .36), tone, mix(tone, '#02040c', .35)]); c.fill('evenodd');
    c.lineWidth = r * .08; c.strokeStyle = tone; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * r * .16, Math.sin(a) * r * .16); c.lineTo(Math.cos(a) * r * .66, Math.sin(a) * r * .66); c.stroke(); } c.fillStyle = mix(tone, T.light, .3); c.beginPath(); c.arc(0, 0, r * .19, 0, TAU); c.fill(); c.restore();
  }
  function spire(c, y, w, h, tone, T, R) {
    shape(c, [[-w / 2, y], [-w * .4, y - h * .82], [0, y - h], [w * .4, y - h * .82], [w / 2, y]], horizontal(c, -w / 2, w / 2, [mix(tone, T.light, .32), tone, mix(tone, '#03060f', .4)]));
    c.strokeStyle = alpha(T.light, .2); c.lineWidth = 1; for (const k of [-.2, .06, .26]) { c.beginPath(); c.moveTo(w * k, y); c.lineTo(w * k * .8, y - h * .84); c.stroke(); }
    for (let i = 0; i < h / 25; i++) for (const k of [-.3, -.07, .16]) if (R() < .46) { c.fillStyle = alpha(T.light, .4 + R() * .55); c.fillRect(w * k, y - 18 - i * 22, w * .1, 9); } c.strokeStyle = alpha(T.light, .7); c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, y - h); c.lineTo(0, y - h - 26); c.stroke(); shine(c, T.light, 0, y - h - 26, 15, .9);
  }
  function island(c, y, w, h, tone, T, R) {
    const top = [], bottom = []; for (let i = 0; i <= 12; i++) { const t = i / 12; top.push([(t - .5) * w, y - Math.sin(t * Math.PI) * h * .09 - R() * 3]); bottom.unshift([(t - .5) * w * .96, y + Math.pow(Math.sin(t * Math.PI), 1.5) * h * (.68 + R() * .34)]); }
    shape(c, top.concat(bottom), vertical(c, y - h * .1, y + h, [mix(tone, T.light, .24), tone, alpha(mix(tone, T.haze, .3), .85)])); c.strokeStyle = alpha(T.light, .55); c.lineWidth = 2; c.beginPath(); top.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.stroke();
    c.strokeStyle = alpha('#12060f', .17); c.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const x = (R() - .5) * w * .8; c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x * .72, y + h * .5); c.stroke(); }
  }
  function crystal(c, y, h, color, R, n = 5) { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .3 + (R() - .5) * .12, k = h * (1 - Math.abs(i - (n - 1) / 2) * .22), w = k * .15; c.save(); c.translate((i - (n - 1) / 2) * h * .1, y); c.rotate(a); shape(c, [[-w, 0], [-w * .9, -k * .74], [0, -k], [0, 0]], mix(color, '#ffffff', .42)); shape(c, [[0, 0], [0, -k], [w * .9, -k * .74], [w, 0]], mix(color, '#2a1030', .32)); c.restore(); } }
  function arch(c, y, w, h, tone, T, broken) { const r = w / 2, t = w * .17; c.fillStyle = horizontal(c, -r, r, [mix(tone, T.light, .3), tone, mix(tone, '#08040f', .4)]); c.beginPath(); c.moveTo(-r, y); c.lineTo(-r, y - h + r); c.arc(0, y - h + r, r, Math.PI, broken ? -.62 : 0); if (broken) { c.arc(0, y - h + r, r - t, -.74, Math.PI, true); } else { c.lineTo(r, y); c.lineTo(r - t, y); c.lineTo(r - t, y - h + r); c.arc(0, y - h + r, r - t, 0, Math.PI, true); } c.lineTo(-r + t, y); c.closePath(); c.fill(); c.strokeStyle = alpha(T.light, .35); c.lineWidth = 1.4; c.stroke(); if (broken) { c.fillRect(r - t, y - h * .36, t, h * .36); } }

  /* ---------- camadas por setor ---------- */
  const FAR = 1700, MID = 2100, NEAR = 2500;
  const LAYERS = {
    6: {
      far(c, T, R) {
        ridge(c, FAR, 450, [[2, 34, .1], [5, 12, .4]], mix(T.far[1], T.haze, .35), alpha(T.sun, .25)); ridge(c, FAR, 510, [[3, 30, .6], [7, 8, .2]], vertical(c, 470, 640, [T.far[0], T.far[1]]), alpha(T.sun, .3));
        for (let i = 0; i < 34; i++) { const x = R() * FAR, y = 512 - wave(x, FAR, [[3, 30, .6], [7, 8, .2]]), w = 13 + R() * 20, h = 12 + R() * 17; wrapped(c, FAR, x, 40, () => { c.fillStyle = mix(T.far[0], '#1b2048', .32); c.fillRect(-w / 2, y - h + 8, w, h); shape(c, [[-w * .62, y - h + 9], [0, y - h - w * .42], [w * .62, y - h + 9]], mix(T.far[0], '#1b2048', .55)); if (R() < .8) { c.fillStyle = T.light; c.fillRect(-2, y - h + 14, 4, 5); } }); }
        wrapped(c, FAR, 1180, 60, () => { const y = 490, t = mix(T.far[0], '#1b2048', .45); c.fillStyle = t; c.fillRect(-13, y - 96, 26, 110); shape(c, [[-17, y - 94], [0, y - 168], [17, y - 94]], mix(t, '#0c1030', .4)); litWindow(c, -5, y - 78, 10, 18, T, true, true); });
        mist(c, FAR, T, 440, .72);
      },
      mid(c, T, R) {
        ridge(c, MID, 575, [[3, 15, .2], [8, 5, .5]], vertical(c, 540, 700, [T.mid[1], T.mid[0]]));
        let x = 40; while (x < MID - 70) { const w = 76 + R() * 62, h = 62 + R() * 82, y = 588 - wave(x, MID, [[3, 15, .2], [8, 5, .5]]); wrapped(c, MID, x + w / 2, w, () => house(c, y, w, h, mix(T.mid[0], ['#5a4a80', '#3c4f86', '#6a4a72'][Math.floor(R() * 3)], .45), T, R)); x += w * (1.12 + R() * .3); if (R() < .55) { wrapped(c, MID, x + 6, 60, () => roundTree(c, y + 5, 78 + R() * 50, mix(T.mid[0], '#2f5a62', .4), T, R)); x += 52; } if (R() < .24) { wrapped(c, MID, x + 38, 90, () => letter(c, y + 8, 128, 'LEXICON'[Math.floor(R() * 7)], mix(T.mid[1], '#a58ea0', .3), T, (R() - .5) * .3)); x += 112; } }
        mist(c, MID, T, 470, .4);
      },
      near(c, T, R) {
        ridge(c, NEAR, 652, [[4, 13, .3], [9, 5, .7]], vertical(c, 625, 720, [T.near[1], T.near[0]]), alpha(T.light, .16));
        for (let i = 0; i < 9; i++) { const x = (i + .5) * NEAR / 9 + (R() - .5) * 90, y = 660; if (i % 3 === 1) wrapped(c, NEAR, x, 140, () => lamp(c, y, 148, T, T.near[0])); else wrapped(c, NEAR, x, 160, () => roundTree(c, y, 150 + R() * 80, mix(T.near[1], '#1d4450', .32), T, R)); }
        for (let x = 0; x < NEAR; x += 17) if ((x / 340 | 0) % 2) { c.fillStyle = mix(T.near[1], T.light, .1); shape(c, [[x, 672], [x, 634], [x + 4.5, 628], [x + 9, 634], [x + 9, 672]], c.fillStyle); c.fillRect(x - 4, 644, 17, 4); }
        for (let i = 0; i < 3; i++) { const x0 = i * NEAR / 3 + 60; c.strokeStyle = 'rgba(10,12,32,.7)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x0, 330); c.quadraticCurveTo(x0 + 300, 400, x0 + 620, 330); c.stroke(); for (const px of [x0, x0 + 620]) { c.fillStyle = T.near[0]; c.fillRect(px - 3, 316, 6, 350); c.fillRect(px - 22, 328, 44, 4); } }
      }
    },
    7: {
      far(c, T, R) {
        ridge(c, FAR, 470, [[2, 26, .2], [3, 40, .55, 1], [6, 13, .1]], mix(T.far[1], T.haze, .4), alpha(T.sun, .3)); ridge(c, FAR, 530, [[3, 24, .1], [5, 14, .8]], vertical(c, 490, 660, [T.far[0], T.far[1]]), alpha(T.sun, .22));
        [[190, 215], [610, 160], [980, 250], [1420, 185]].forEach(([x, h]) => wrapped(c, FAR, x, 150, () => towerRadio(c, 520, h, mix(T.far[0], '#1d1140', .4), T))); mist(c, FAR, T, 430, .66);
      },
      mid(c, T, R) {
        ridge(c, MID, 585, [[3, 14, .4], [7, 5, .1]], vertical(c, 550, 700, [T.mid[1], T.mid[0]]));
        wrapped(c, MID, 330, 420, () => arcade(c, 594, 6, 92, 190, mix(T.mid[0], '#7d5a94', .42), T)); wrapped(c, MID, 330, 420, () => arcade(c, 408, 4, 92, 88, mix(T.mid[0], '#8c659c', .48), T));
        wrapped(c, MID, 1030, 260, () => { for (let i = 0; i < 6; i++) { c.fillStyle = mix(T.mid[0], T.light, .05 + i * .035); c.beginPath(); c.ellipse(0, 594 - i * 18, 235 - i * 27, 26, 0, Math.PI, 0); c.fill(); c.fillRect(-235 + i * 27, 594 - i * 18, 470 - i * 54, 18); } for (const k of [-1, 1]) { c.save(); c.translate(k * 62, 0); column(c, 488, 112, 20, mix(T.mid[1], '#9a74a8', .4), T, k > 0, R); c.restore(); } });
        [[700, .1, 'E'], [1370, -.14, 'C'], [1960, .08, 'O']].forEach(([x, tilt, ch]) => wrapped(c, MID, x, 100, () => letter(c, 600, 148, ch, mix(T.mid[1], '#b58ab4', .32), T, tilt)));
        [[1560, 164, 1], [1690, 128, 0], [1800, 172, 0]].forEach(([x, h, b]) => wrapped(c, MID, x, 60, () => column(c, 594, h, 30, mix(T.mid[0], '#8c659c', .45), T, b, R))); [90, 640, 1240, 1480, 1890, 2040].forEach(x => wrapped(c, MID, x, 40, () => cypress(c, 600, 122 + R() * 66, mix(T.mid[0], '#2b2358', .5), T)));
        mist(c, MID, T, 460, .36);
      },
      near(c, T, R) {
        ridge(c, NEAR, 656, [[4, 11, .1], [9, 4, .5]], vertical(c, 630, 720, [T.near[1], T.near[0]]), alpha(T.light, .15));
        const posts = [80, 640, 1230, 1840, 2420]; posts.forEach(x => wrapped(c, NEAR, x, 20, () => { c.fillStyle = T.near[0]; c.fillRect(-4, 300, 8, 370); shape(c, [[-12, 300], [12, 300], [0, 284]], T.near[0]); }));
        for (let i = 0; i < posts.length - 1; i++) garland(c, posts[i], posts[i + 1], 304, 44, [T.secondary, T.light, T.primary], R);
        [[360, 1], [950, -1], [1530, 1], [2120, -1]].forEach(([x, d]) => wrapped(c, NEAR, x, 120, () => horn(c, 664, 172, mix(T.near[1], '#5b3d77', .3), T, d))); [200, 480, 1100, 1680, 2280].forEach(x => wrapped(c, NEAR, x, 60, () => cypress(c, 668, 150 + R() * 70, T.near[1], T)));
      }
    },
    8: {
      far(c, T, R) {
        ridge(c, FAR, 430, [[4, 74, .1, 1], [9, 25, .4, 1], [23, 7, .3, 1]], vertical(c, 330, 560, [mix(T.far[1], '#ffffff', .22), mix(T.far[1], T.haze, .5)]), alpha('#ffffff', .4)); ridge(c, FAR, 510, [[5, 50, .6, 1], [11, 16, .2, 1]], vertical(c, 450, 650, [T.far[0], T.far[1]]), alpha(T.light, .3));
        [[420, 34], [1240, 44]].forEach(([x, r]) => wrapped(c, FAR, x, 100, () => dome(c, 500, r, mix(T.far[0], '#0d2c4b', .4), T))); mist(c, FAR, T, 420, .66);
      },
      mid(c, T, R) {
        wrapped(c, MID, 1120, 300, () => { c.strokeStyle = alpha(mix(T.mid[1], T.light, .4), .9); c.lineWidth = 11; c.beginPath(); c.arc(0, 420, 210, 0, TAU); c.stroke(); c.lineWidth = 2; c.strokeStyle = alpha(T.light, .5); c.beginPath(); c.arc(0, 420, 192, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.save(); c.translate(Math.sin(a) * 171, 420 - Math.cos(a) * 171); c.font = '700 24px Cinzel, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = alpha(T.light, .62); c.fillText(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i], 0, 0); c.restore(); } c.lineCap = 'round'; c.strokeStyle = alpha(T.light, .78); c.lineWidth = 6; c.beginPath(); c.moveTo(0, 420); c.lineTo(-64, 356); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(0, 420); c.lineTo(48, 290); c.stroke(); c.fillStyle = T.light; c.beginPath(); c.arc(0, 420, 9, 0, TAU); c.fill(); });
        ridge(c, MID, 585, [[3, 14, .2], [8, 5, .6]], vertical(c, 550, 700, [T.mid[1], T.mid[0]]));
        let x = 50; while (x < MID - 60) { if (Math.abs(x - 1120) < 240) { x = 1370; continue; } const w = 34 + R() * 32, h = 120 + R() * 168; wrapped(c, MID, x, 70, () => spire(c, 598, w, h, mix(T.mid[0], '#2f6c8c', .4), T, R)); x += w * 1.18 + R() * 60; if (R() < .28) { wrapped(c, MID, x + 60, 110, () => dome(c, 598, 50 + R() * 16, mix(T.mid[0], '#2f7488', .42), T)); x += 160; } else if (R() < .25) { wrapped(c, MID, x + 40, 90, () => letter(c, 602, 138, 'TIME'[Math.floor(R() * 4)], mix(T.mid[1], '#82b8b6', .3), T, (R() - .5) * .26)); x += 118; } }
        mist(c, MID, T, 460, .4);
      },
      near(c, T, R) {
        ridge(c, NEAR, 656, [[4, 10, .3], [9, 4, .1]], vertical(c, 630, 720, [T.near[1], T.near[0]]), alpha(T.light, .18));
        [[230, 92], [930, 118], [1660, 84], [2270, 104]].forEach(([x, r]) => wrapped(c, NEAR, x, 160, () => { gear(c, 0, 650, r, mix(T.near[1], '#3b7c8a', .3), T, 18); gear(c, r * 1.32, 676, r * .52, mix(T.near[1], '#3b7c8a', .18), T, 12); })); [560, 1290, 1980].forEach(x => wrapped(c, NEAR, x, 140, () => lamp(c, 664, 166, T, mix(T.near[0], '#2a5a6d', .3)))); [90, 420, 760, 1120, 1480, 1830, 2130, 2420].forEach(x => wrapped(c, NEAR, x, 70, () => { for (let i = 0; i < 3; i++) shape(c, [[-34 + i * 8, 668 - i * 40], [0, 668 - i * 40 - 72], [34 - i * 8, 668 - i * 40]], horizontal(c, -34, 34, [mix(T.near[1], T.light, .15), T.near[0]])); }));
      }
    },
    9: {
      far(c, T, R) {
        c.save(); c.translate(0, 210); c.scale(1, -1); c.beginPath(); c.moveTo(0, 220); for (let x = 0; x <= FAR; x += 4) c.lineTo(x, 100 + wave(x, FAR, [[5, 56, .2, 1], [11, 20, .5, 1]]) * -1); c.lineTo(FAR, 220); c.closePath(); c.fillStyle = alpha(mix(T.far[0], T.sky[1], .55), .5); c.fill(); c.restore();
        ridge(c, FAR, 520, [[4, 50, .3, 1], [9, 18, .7, 1]], vertical(c, 440, 640, [T.far[0], T.far[1]]), alpha(T.sun, .35)); [[260, 400, 190, 66], [820, 336, 250, 88], [1370, 420, 170, 60]].forEach(([x, y, w, h]) => wrapped(c, FAR, x, w, () => { island(c, y, w, h, mix(T.far[0], T.haze, .2), T, R); c.save(); c.translate(-w * .16, 0); arch(c, y - 4, w * .24, w * .28, mix(T.far[0], '#4a1c44', .3), T, true); c.restore(); })); mist(c, FAR, T, 440, .6);
      },
      mid(c, T, R) {
        [[260, 470, 290, 120], [900, 420, 340, 138], [1520, 478, 300, 118], [1950, 372, 210, 92]].forEach(([x, y, w, h], i) => wrapped(c, MID, x, w, () => { const tone = mix(T.mid[0], '#8a4560', .42); if (i !== 1) { c.save(); c.translate(-w * .2, 0); arch(c, y, 84, 116, mix(tone, '#c0797a', .2), T, i === 0); c.restore(); } else for (let k = 0; k < 7; k++) { c.fillStyle = mix(tone, T.light, .12 + k * .03); c.fillRect(-96 + k * 26, y - 14 - k * 16, 34, 16 + k * 16); } island(c, y, w, h, tone, T, R); c.save(); c.translate(w * .22, 0); if (i % 2) letter(c, y + 6, 116, i === 1 ? 'I' : 'F', mix(T.mid[1], '#d59a88', .3), T, .1); else bareTree(c, y, 150, mix(T.mid[0], '#16081c', .4), R); c.restore(); c.save(); c.translate(w * .02, 0); crystal(c, y + 2, 42, T.secondary, R, 4); c.restore(); }));
        ridge(c, MID, 610, [[5, 24, .1, 1], [9, 9, .4, 1]], vertical(c, 560, 700, [T.mid[1], T.mid[0]]), alpha(T.light, .2)); [[560, 'I'], [1240, 'F'], [1760, 'X']].forEach(([x, ch], i) => wrapped(c, MID, x, 100, () => letter(c, 616, 140, ch, mix(T.mid[1], '#cf8f86', .3), T, i % 2 ? -.2 : .15))); mist(c, MID, T, 480, .34);
      },
      near(c, T, R) {
        ridge(c, NEAR, 658, [[7, 17, .2, 1], [13, 7, .6, 1]], vertical(c, 625, 720, [T.near[1], T.near[0]]), alpha(T.light, .2)); [170, 760, 1420, 2060].forEach(x => wrapped(c, NEAR, x, 190, () => bareTree(c, 672, 292 + R() * 60, mix(T.near[0], '#3b183a', .4), R)));
        [430, 1080, 1700, 2330].forEach((x, i) => wrapped(c, NEAR, x, 100, () => { shine(c, i % 2 ? T.primary : T.secondary, 0, 630, 120, .3); crystal(c, 672, 92 + R() * 34, i % 2 ? T.primary : T.secondary, R, 6); }));
        for (let i = 0; i < 12; i++) { const x = R() * NEAR, y = 330 + R() * 220, w = 14 + R() * 26; wrapped(c, NEAR, x, 60, () => shape(c, [[-w, y], [-w * .3, y - w * .42], [w * .8, y - w * .2], [w, y + w * .15], [w * .1, y + w * .7]], mix(T.near[1], T.light, .08))); }
      }
    }
  };

  // Primeira linha com tinta: o jogo só copia dali para baixo, sem gastar a placa com transparência vazia.
  function trim(cv) { const [probe, c] = sheet(48, 90); c.drawImage(cv, 0, 0, 48, 90); const d = c.getImageData(0, 0, 48, 90).data; let i = 3; while (i < d.length && d[i] < 2) i += 4; cv.top = Math.max(0, Math.floor(i / 4 / 48) * 8 - 8); return cv; }
  function blit(c, cv, x) { const k = cv.height / cv.h; c.drawImage(cv, 0, cv.top * k, cv.width, cv.height - cv.top * k, x, cv.top, cv.w, cv.h - cv.top); }

  const cache = new Map();
  function backdrop(year, s = 1) {
    const key = `${year}@${s}`; if (cache.has(key)) return cache.get(key);
    const T = THEMES[year], L = LAYERS[year], make = (w, fn, seed) => { const [cv, c] = sheet(w, H, s); fn(c, T, random(hash(seed + year))); grain(c, w, H, .03); return trim(cv); };
    const set = { T, sky: paintSky(T, s), far: make(FAR, L.far, 'far'), mid: make(MID, L.mid, 'mid'), near: make(NEAR, L.near, 'near') };
    // Guarda só os dois setores mais recentes: cada um ocupa algumas dezenas de MB.
    for (const old of [...cache.keys()].slice(0, -1)) cache.delete(old);
    cache.set(key, set); return set;
  }
  function tile(c, cv, offset) { let x = -((offset % cv.w) + cv.w) % cv.w; for (; x < W; x += cv.w) blit(c, cv, x); }
  function drawBackdrop(c, set, camera, t, aegis, options = {}) {
    c.drawImage(set.sky, 0, 0, W, H);
    if (aegis && options.a !== 0) { const { x = 900, y = 235, scale = .62, a = .8 } = options; shine(c, set.T.sun, x - camera * .02, y, 330 * scale + 60, .5); drawAegis(c, aegis, x - camera * .02, y, scale, t, a); }
    tile(c, set.far, camera * .1); tile(c, set.mid, camera * .28); tile(c, set.near, camera * .55);
  }

  /* ---------- chão jogável ---------- */
  function paintGround(c, g, T, words, R, k) {
    const { x, y, w } = g, h = H - y + 6; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = vertical(c, y, y + 190, [T.stone[0], T.stone[1], T.stone[2]]); c.fillRect(x, y, w, h);
    // Blocos irregulares
    c.lineWidth = 1.4; for (let row = 0, by = y + 46; by < H; row++, by += 34) { let bx = x - (row % 2) * 34; while (bx < x + w) { const bw = 58 + R() * 52; c.fillStyle = R() < .5 ? alpha('#ffffff', .016 + R() * .02) : alpha('#05040c', .05 + R() * .08); c.fillRect(bx + 1, by + 1, bw - 2, 32); c.strokeStyle = alpha('#05040c', .24); c.strokeRect(bx, by, bw, 34); c.strokeStyle = alpha(T.trim, .07); c.beginPath(); c.moveTo(bx + 2, by + 2); c.lineTo(bx + bw - 3, by + 2); c.stroke(); bx += bw; } }
    // Friso com o vocabulário da missão gravado na pedra
    c.fillStyle = vertical(c, y + 12, y + 46, [alpha('#05040c', .3), alpha('#05040c', .1)]); c.fillRect(x, y + 14, w, 31); c.fillStyle = alpha(T.trim, .2); c.fillRect(x, y + 14, w, 1.2); c.fillRect(x, y + 44, w, 1.2);
    c.font = '600 17px Cinzel, Georgia, serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; if ('letterSpacing' in c) c.letterSpacing = '3px';
    let tx = x + 26, n = k; while (tx < x + w - 40) { const word = words[n++ % words.length].toUpperCase(), tw = c.measureText(word).width; if (tx + tw > x + w - 18) break; c.fillStyle = alpha('#05040c', .55); c.fillText(word, tx, y + 29); c.fillStyle = alpha(T.trim, .52); c.fillText(word, tx, y + 30.4); c.fillStyle = alpha(T.trim, .34); shape(c, [[tx + tw + 14, y + 26], [tx + tw + 18, y + 30], [tx + tw + 14, y + 34], [tx + tw + 10, y + 30]], c.fillStyle); tx += tw + 31; } if ('letterSpacing' in c) c.letterSpacing = '0px';
    // Laterais: luz de um lado, sombra do outro
    c.fillStyle = horizontal(c, x, x + 13, [alpha(T.trim, .28), alpha(T.trim, 0)]); c.fillRect(x, y, 13, h); c.fillStyle = horizontal(c, x + w - 22, x + w, [alpha('#05040c', 0), alpha('#05040c', .5)]); c.fillRect(x + w - 22, y, 22, h); c.restore();
    turf(c, x, y, w, T, R);
  }
  function turf(c, x, y, w, T, R) {
    c.fillStyle = vertical(c, y - 3, y + 15, [T.grass[0], T.grass[1], mix(T.grass[1], '#05040c', .4)]); c.beginPath(); c.moveTo(x, y - 1); c.lineTo(x + w, y - 1); let px = x + w; c.lineTo(px, y + 7); while (px > x) { const step = Math.min(px - x, 9 + R() * 15), drop = 6 + R() * 9; c.quadraticCurveTo(px - step / 2, y + 5 + drop, px - step, y + 6); px -= step; } c.closePath(); c.fill();
    c.fillStyle = alpha('#ffffff', .4); c.fillRect(x, y - 1, w, 1.5); c.strokeStyle = T.grass[0]; c.lineWidth = 1.3; c.lineCap = 'round'; for (let gx = x + 5; gx < x + w - 5; gx += 6 + R() * 21) { const n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { c.globalAlpha = .45 + R() * .5; c.beginPath(); c.moveTo(gx + i * 2, y); c.quadraticCurveTo(gx + i * 2 + (R() - .5) * 3, y - 4, gx + i * 2 + (R() - .5) * 8, y - 5 - R() * 7); c.stroke(); } } c.globalAlpha = 1;
  }
  function paintLedge(c, l, T, R) {
    const { x, y, w, h } = l; c.fillStyle = alpha('#05040c', .16); c.beginPath(); c.ellipse(x + w / 2, y + h + 22, w * .42, 8, 0, 0, TAU); c.fill();
    c.fillStyle = vertical(c, y, y + h + 14, [T.stone[0], T.stone[1], mix(T.stone[1], T.stone[2], .5)]); c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w - 5, y + h * .65); c.quadraticCurveTo(x + w * .76, y + h * .8, x + w * .64, y + h + 11); c.lineTo(x + w * .36, y + h + 11); c.quadraticCurveTo(x + w * .24, y + h * .8, x + 5, y + h * .65); c.closePath(); c.fill(); c.strokeStyle = alpha(T.trim, .24); c.lineWidth = 1.2; c.stroke();
    c.strokeStyle = alpha('#05040c', .28); for (let bx = x + 34; bx < x + w - 16; bx += 32 + R() * 16) { c.beginPath(); c.moveTo(bx, y + 9); c.lineTo(bx - 2, y + h * .7); c.stroke(); } c.fillStyle = alpha(T.trim, .15); c.fillRect(x + 6, y + 13, w - 12, 1);
    turf(c, x, y, w, T, R); // Hera e lanterna pendentes
    c.strokeStyle = alpha(T.grass[1], .8); c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const vx = x + 9 + R() * (w - 18), len = 15 + R() * 25; c.beginPath(); c.moveTo(vx, y + 10); c.quadraticCurveTo(vx + 5, y + 10 + len * .5, vx - 1, y + 10 + len); c.stroke(); c.fillStyle = T.grass[1]; for (let k = 1; k < 4; k++) { c.beginPath(); c.ellipse(vx + (k % 2 ? 4 : -2), y + 10 + len * k / 4, 2.7, 1.6, .5, 0, TAU); c.fill(); } }
    if (w > 105) { const lx = x + w / 2; c.strokeStyle = alpha('#0a0714', .8); c.lineWidth = 1.3; c.beginPath(); c.moveTo(lx, y + h + 10); c.lineTo(lx, y + h + 21); c.stroke(); lantern(c, lx, y + h + 31, 6, T.light); }
  }
  function paintThorns(c, t, T, R) {
    for (let x = t.x; x < t.x + t.w - 5; x += 8 + R() * 5) { const h = 18 + R() * 15, lean = (R() - .5) * 13; c.fillStyle = horizontal(c, x - 5, x + 8, [mix(T.ink[0], '#ff6d86', .32), T.ink[0], T.ink[1]]); c.beginPath(); c.moveTo(x - 4, t.y + t.h + 2); c.quadraticCurveTo(x + 1, t.y + t.h - h * .5, x + lean + 3, t.y + t.h - h); c.quadraticCurveTo(x + 6, t.y + t.h - h * .4, x + 11, t.y + t.h + 2); c.fill(); c.fillStyle = '#ff8ea0'; c.globalAlpha = .85; c.beginPath(); c.arc(x + lean + 3, t.y + t.h - h + 1, 1.3, 0, TAU); c.fill(); c.globalAlpha = 1; }
    c.fillStyle = T.ink[1]; c.beginPath(); c.ellipse(t.x + t.w / 2, t.y + t.h + 1, t.w / 2 + 5, 4, 0, 0, TAU); c.fill();
  }
  const PROPS = {
    books(c, y, T, R) { const tones = ['#a65a5a', '#c2a062', '#5c7f8f', '#7d6a9c']; let by = y; for (let i = 0; i < 3 + R() * 2; i++) { const w = 34 + R() * 12, dx = (R() - .5) * 9; by -= 9; c.fillStyle = tones[Math.floor(R() * 4)]; c.fillRect(-w / 2 + dx, by, w, 9); c.fillStyle = alpha('#fff6dc', .85); c.fillRect(w / 2 + dx - 5, by + 1.6, 5, 5.8); c.fillStyle = alpha('#05040c', .24); c.fillRect(-w / 2 + dx, by + 7, w, 2); c.fillStyle = alpha('#fff0c4', .5); c.fillRect(-w / 2 + dx + 5, by + 2, 2, 5); } },
    letter(c, y, T, R, words) { const word = words[Math.floor(R() * words.length)].replace(/[^a-z]/gi, '') || 'A'; letter(c, y + 6, 84 + R() * 42, word[Math.floor(R() * word.length)].toUpperCase(), mix(T.stone[0], T.trim, .24), T, (R() - .5) * .42); },
    flowers(c, y, T, R) { for (let i = 0; i < 9; i++) { const x = (R() - .5) * 64, h = 10 + R() * 18; c.strokeStyle = T.grass[1]; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - h * .6, x + (R() - .5) * 6, y - h); c.stroke(); c.fillStyle = [T.secondary, T.primary, '#fff5e2'][i % 3]; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * 2.7, y - h + Math.sin(a) * 2.7, 1.9, 0, TAU); c.fill(); } c.fillStyle = T.light; c.beginPath(); c.arc(x, y - h, 1.5, 0, TAU); c.fill(); } },
    lamp(c, y, T) { lamp(c, y, 112, T, mix(T.stone[2], T.stone[1], .3)); },
    column(c, y, T, R) { column(c, y, 74 + R() * 52, 26, mix(T.stone[0], T.trim, .16), T, true, R); },
    bush(c, y, T, R) { for (let i = 0; i < 13; i++) { const x = (R() - .5) * 74, r = 9 + R() * 12; c.fillStyle = mix(mix(T.grass[1], '#05040c', .32), T.grass[0], R() * .32); c.beginPath(); c.arc(x, y - r * .55, r, Math.PI, 0); c.fill(); } },
    crystal(c, y, T, R) { shine(c, T.secondary, 0, y - 20, 62, .34); crystal(c, y + 2, 48 + R() * 20, T.secondary, R, 5); },
    gear(c, y, T, R) { gear(c, 0, y - 8, 36 + R() * 12, mix(T.stone[0], T.trim, .2), T, 14); },
    horn(c, y, T, R) { horn(c, y, 104, mix(T.stone[0], T.trim, .16), T, R() < .5 ? 1 : -1); },
    fence(c, y, T) { c.fillStyle = mix(T.stone[0], T.trim, .3); for (let i = -4; i < 4; i++) shape(c, [[i * 13, y], [i * 13, y - 26], [i * 13 + 4, y - 31], [i * 13 + 8, y - 26], [i * 13 + 8, y]], c.fillStyle); c.fillRect(-56, y - 21, 108, 3.4); c.fillRect(-56, y - 9, 108, 3.4); }
  };
  const PROP_SET = { 6: ['fence', 'lamp', 'flowers', 'books', 'letter', 'bush'], 7: ['horn', 'column', 'flowers', 'books', 'letter', 'lamp'], 8: ['gear', 'lamp', 'column', 'books', 'letter', 'flowers'], 9: ['crystal', 'column', 'letter', 'crystal', 'books', 'flowers'] };

  // Pinta a fase inteira em fatias de 900 px; o jogo só copia as fatias visíveis.
  function paintLevel(level, year, words, s = 1) {
    const T = THEMES[year], SLICE = 900, slices = [], count = Math.ceil(level.width / SLICE), busy = [...level.terminals, ...level.gates.map(g => ({ x: g.x + g.w / 2 })), ...level.checkpoints, { x: level.arena.boss }, { x: level.arena.door }];
    const props = []; let R = random(level.seed + 5), last = '';
    level.grounds.forEach(g => { if (g.w < 120) return; for (let x = g.x + 46 + R() * 50; x < g.x + g.w - 44; x += 118 + R() * 130) { if (busy.some(b => Math.abs(b.x - x) < 95) || level.thorns.some(t => x > t.x - 45 && x < t.x + t.w + 45)) continue; let kind; do kind = PROP_SET[year][Math.floor(R() * 6)]; while (kind === last); last = kind; props.push({ x, y: g.y, kind, seed: Math.floor(R() * 1e9) }); } });
    for (let i = 0; i < count; i++) {
      const [cv, c] = sheet(SLICE, H, s), x0 = i * SLICE, seen = (x, w) => x < x0 + SLICE + 90 && x + w > x0 - 90; c.translate(-x0, 0);
      props.forEach(p => { if (!seen(p.x - 80, 160)) return; c.save(); c.translate(p.x, 0); PROPS[p.kind](c, p.y, T, random(p.seed), words); c.restore(); });
      level.ledges.forEach((l, k) => { if (seen(l.x, l.w)) paintLedge(c, l, T, random(level.seed + k * 31)); }); level.thorns.forEach((t, k) => { if (seen(t.x, t.w)) paintThorns(c, t, T, random(level.seed + k * 77)); }); level.grounds.forEach((g, k) => { if (seen(g.x, g.w)) paintGround(c, g, T, words, random(level.seed + k * 13), k * 3); });
      slices.push(trim(cv));
    }
    return { slices, SLICE };
  }

  window.LexiconScenery = { W, H, THEMES, mix, alpha, sheet, vertical, horizontal, shape, glow, shine, letter, blit, backdrop, drawBackdrop, paintAegis, drawAegis, paintLevel, paintGround, turf, PROPS };
})();
