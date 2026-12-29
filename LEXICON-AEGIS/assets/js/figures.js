(function () {
  'use strict';
  // Personagens, criaturas de tinta, chefes e objetos animados. Tudo vetorial, sem sombra desfocada em tempo real.
  const S = window.LexiconScenery, { mix, alpha, sheet, vertical, horizontal, shape, shine } = S;
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Guardião ---------- */
  const CAPES = {
    nova: { name: 'Aurora', tones: ['#ffc27a', '#d4553d'] }, orbit: { name: 'Maré', tones: ['#8fdcff', '#2c62b8'] }, pixel: { name: 'Violeta', tones: ['#c9b0ff', '#6438ad'] },
    signal: { name: 'Bosque', tones: ['#a5f0bd', '#1f7d63'] }, comet: { name: 'Rubi', tones: ['#ff9db5', '#a82852'] }, echo: { name: 'Marfim', tones: ['#fff3d6', '#b58d50'] }
  };
  function makeCape(x, y) { return { points: Array.from({ length: 7 }, (_, i) => ({ x: x - i * 5, y: y + i * 6, px: x - i * 5, py: y + i * 6 })), rest: 0 }; }
  function moveCape(cape, x, y, dt, wind = 0) {
    const P = cape.points; if (Math.hypot(P[0].x - x, P[0].y - y) > 160) { P.forEach((p, i) => { p.x = p.px = x - i * 3; p.y = p.py = y + i * 7; }); }
    cape.rest += Math.min(.05, dt);
    while (cape.rest >= 1 / 60) {
      cape.rest -= 1 / 60; P[0].x = x; P[0].y = y;
      for (let i = 1; i < P.length; i++) { const p = P[i], vx = (p.x - p.px) * .9, vy = (p.y - p.py) * .9; p.px = p.x; p.py = p.y; p.x += vx + wind * (.5 + i * .11); p.y += vy + .32; }
      for (let k = 0; k < 4; k++) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - 7.6) / d; if (i === 1) { b.x -= dx * f; b.y -= dy * f; } else { a.x += dx * f * .5; a.y += dy * f * .5; b.x -= dx * f * .5; b.y -= dy * f * .5; } }
    }
  }
  function drawCape(c, cape, tones, facing) {
    const P = cape.points, left = [], right = [];
    P.forEach((p, i) => { const q = P[Math.min(P.length - 1, i + 1)], o = P[Math.max(0, i - 1)], dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1, w = 4 + i * 1.9; left.push([p.x - dy / d * w, p.y + dx / d * w]); right.unshift([p.x + dy / d * w, p.y - dx / d * w]); });
    const end = P[P.length - 1], prev = P[P.length - 2], path = left.concat([[end.x - (end.x - prev.x) * 1.1, end.y - (end.y - prev.y) * 1.1]], right); c.beginPath(); path.forEach((p, i) => { const n = path[(i + 1) % path.length], mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2; if (!i) c.moveTo(mx, my); else c.quadraticCurveTo(p[0], p[1], mx, my); }); c.closePath();
    const a = P[0], b = P[P.length - 1], g = c.createLinearGradient(a.x, a.y, b.x + .01, b.y + .01); g.addColorStop(0, tones[1]); g.addColorStop(.55, mix(tones[0], tones[1], .45)); g.addColorStop(1, tones[0]); c.fillStyle = g; c.fill();
    c.strokeStyle = alpha('#fff6df', .45); c.lineWidth = 1; c.beginPath(); (facing > 0 ? right : left).forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke();
    c.strokeStyle = alpha('#1a0712', .22); c.beginPath(); P.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p.x, p.y)); c.stroke();
  }
  function aegisDisc(c, x, y, r, t) {
    const g = c.createRadialGradient(x - r * .4, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff7da'); g.addColorStop(.5, '#edbb63'); g.addColorStop(1, '#8a5226'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.strokeStyle = '#fff1c4'; c.lineWidth = 1.1; c.stroke(); c.strokeStyle = 'rgba(84,42,18,.6)'; c.lineWidth = .9; c.beginPath(); c.arc(x, y, r * .7, 0, TAU); c.stroke();
    c.lineWidth = r * .13; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r * .32, y + r * .32); c.lineTo(x, y - r * .4); c.lineTo(x + r * .32, y + r * .32); c.stroke();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * .4; c.fillStyle = 'rgba(84,42,18,.6)'; c.beginPath(); c.arc(x + Math.cos(a) * r * .85, y + Math.sin(a) * r * .85, .9, 0, TAU); c.fill(); }
  }
  // h: { x, y (pés), facing, run, speed, vy, ground, dash, charge, aim, cape, avatar, t, shield, flash }
  function drawHero(c, h, T) {
    const tones = (CAPES[h.avatar] || CAPES.nova).tones, f = h.facing, speed = clamp(h.speed, 0, 1), air = !h.ground, run = h.run, t = h.t;
    const bob = h.ground ? (speed > .1 ? Math.abs(Math.sin(run)) * 2.4 : Math.sin(t * 2.2) * .8) : 0, lean = h.dash ? .42 : speed * .15 * (air ? .5 : 1);
    if (h.ground) { c.fillStyle = 'rgba(5,4,14,.3)'; c.beginPath(); c.ellipse(h.x, h.y + 1, 17, 3.6, 0, 0, TAU); c.fill(); }
    shine(c, T.light, h.x, h.y - 32, 58, .16);
    drawCape(c, h.cape, tones, f);
    c.save(); c.translate(h.x, h.y - bob); c.scale(f, 1); c.lineCap = 'round'; c.lineJoin = 'round';
    const leg = (side, front) => {
      const p = run + (side ? Math.PI : 0); let hip, knee;
      if (h.dash) { hip = side ? -.9 : .5; knee = side ? .3 : 1.1; } else if (air) { hip = h.vy < 0 ? (side ? -.35 : .85) : (side ? -.5 : .4); knee = h.vy < 0 ? (side ? .55 : 1.25) : (side ? .75 : .35); }
      else if (speed > .1) { hip = Math.sin(p) * .82 * (.5 + speed * .5); knee = Math.max(.08, Math.cos(p) * 1.15 * speed + .22); } else { hip = side ? -.13 : .11; knee = .06; }
      const hx = side ? -2 : 2, hy = -22 + bob * .4, kx = hx + Math.sin(hip) * 11, ky = hy + Math.cos(hip) * 11, a = hip - knee, fx = kx + Math.sin(a) * 11.5, fy = Math.min(bob, ky + Math.cos(a) * 11.5);
      c.strokeStyle = front ? '#3f4a7a' : '#262c50'; c.lineWidth = 6.4; c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.stroke(); c.strokeStyle = front ? '#76503c' : '#4c3230'; c.lineWidth = 6; c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy - 2); c.stroke();
      c.fillStyle = front ? '#8d6247' : '#573936'; c.beginPath(); c.ellipse(fx + 2.4, fy - 1.8, 5.6, 2.9, a * .3, 0, TAU); c.fill(); c.strokeStyle = '#e8c27c'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(kx - 3, ky + 1); c.lineTo(kx + 3, ky); c.stroke();
    };
    leg(1, false); c.save(); c.translate(0, -20); c.rotate(lean); c.translate(0, 20);
    aegisDisc(c, -8, -32, 13.5, t); leg(0, true);
    // Túnica
    const sway = Math.sin(run) * 2.2 * speed; c.fillStyle = horizontal(c, -11, 11, ['#28305c', '#43508a', '#6373b4']); c.beginPath(); c.moveTo(-6.5, -44); c.quadraticCurveTo(-9, -31, -10.5 + sway, -15); c.quadraticCurveTo(0, -11.5, 10.5 + sway, -15); c.quadraticCurveTo(9.5, -31, 7, -44); c.closePath(); c.fill();
    c.strokeStyle = '#ecc67c'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(-10.3 + sway, -16.4); c.quadraticCurveTo(0, -12.9, 10.3 + sway, -16.4); c.stroke(); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-8.4, -27); c.quadraticCurveTo(0, -24.8, 8.8, -27); c.stroke(); c.fillStyle = '#fff0c0'; c.beginPath(); c.arc(3.5, -25.6, 2, 0, TAU); c.fill(); c.strokeStyle = 'rgba(236,198,124,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(3.4, -23); c.lineTo(3.6 + sway, -14.6); c.stroke();
    // Capuz
    c.fillStyle = vertical(c, -66, -42, ['#f4ead2', '#d9c4a2', '#a4835f']); c.beginPath(); c.moveTo(8, -43); c.bezierCurveTo(12, -49, 11.5, -58, 5, -63); c.bezierCurveTo(-1, -67, -10, -64, -14 - speed * 3, -59); c.bezierCurveTo(-9, -57, -11, -49, -9, -43); c.quadraticCurveTo(0, -39.5, 8, -43); c.fill();
    c.fillStyle = '#141230'; c.beginPath(); c.ellipse(5.4, -52, 5.7, 6.9, .08, 0, TAU); c.fill(); c.strokeStyle = '#e8c27c'; c.lineWidth = 1.2; c.stroke();
    const blink = (t % 4.1) < .12 ? .2 : 1; c.fillStyle = '#fff6d2'; for (const ex of [4.1, 8.2]) { shine(c, T.light, ex, -52.4, 6, .7); c.beginPath(); c.ellipse(ex, -52.4, 1.25, 2.1 * blink, 0, 0, TAU); c.fill(); }
    c.fillStyle = tones[1]; c.beginPath(); c.ellipse(-.5, -43.4, 9.3, 3.8, .04, 0, TAU); c.fill(); c.fillStyle = tones[0]; c.beginPath(); c.ellipse(.5, -44.4, 8.2, 2.3, .04, 0, TAU); c.fill();
    // Braço com a pena
    const ang = Math.atan2(h.aim.y, h.aim.x * f) - lean, sx = 2.5, sy = -39, hx = sx + Math.cos(ang) * 13, hy = sy + Math.sin(ang) * 13 + 2; c.strokeStyle = '#4d5a98'; c.lineWidth = 6; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + 3, sy + 7, hx, hy); c.stroke(); c.fillStyle = '#e9c9a2'; c.beginPath(); c.arc(hx, hy, 3, 0, TAU); c.fill();
    c.translate(hx, hy); c.rotate(ang); c.fillStyle = '#e6b35c'; shape(c, [[0, -1.6], [10, -1.3], [16, 0], [10, 1.3], [0, 1.6]], c.fillStyle);
    c.fillStyle = horizontal(c, -3, 11, ['#ffffff', '#dfd3ee']); c.beginPath(); c.moveTo(2, 0); c.bezierCurveTo(-3, -9, -3, -20, 7, -29); c.bezierCurveTo(12, -19, 10, -7, 2, 0); c.fill(); c.strokeStyle = 'rgba(80,60,110,.5)'; c.lineWidth = .9; c.beginPath(); c.moveTo(2, 0); c.quadraticCurveTo(2, -14, 6.4, -26); c.stroke();
    if (h.charge > .05) { const k = h.charge / 1.5; shine(c, T.secondary, 18, 0, 16 + k * 30, .9); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(18, 0, 2 + k * 5, 0, TAU); c.fill(); c.strokeStyle = alpha(T.secondary, .8); c.lineWidth = 1.2; c.beginPath(); c.arc(18, 0, 8 + k * 9, t * 6, t * 6 + 4.2); c.stroke(); }
    c.restore(); c.restore();
    if (h.shield > 0) { c.save(); c.globalAlpha *= .3 + h.shield / 90; c.strokeStyle = '#ffe9b4'; c.lineWidth = 1.8; c.beginPath(); c.arc(h.x, h.y - 32, 43, t, t + 4.6); c.stroke(); c.lineWidth = .8; c.beginPath(); c.arc(h.x, h.y - 32, 47, -t * 1.3, -t * 1.3 + 3.6); c.stroke(); c.restore(); }
  }

  /* ---------- criaturas de tinta: pontuação corrompida ---------- */
  function inkFill(c, T, r, heat) { const g = c.createRadialGradient(-r * .35, -r * .5, r * .1, 0, 0, r * 1.25); g.addColorStop(0, mix(mix(T.ink[0], '#b59be0', .4), '#ff7d8d', heat)); g.addColorStop(.55, mix(T.ink[0], '#ff5470', heat * .5)); g.addColorStop(1, T.ink[1]); return g; }
  function eye(c, x, y, r, look, heat = 0) { shine(c, '#ff5f74', x, y, r * 3.6, .75); c.fillStyle = '#fff3dc'; c.beginPath(); c.ellipse(x, y, r, r * .82, 0, 0, TAU); c.fill(); c.fillStyle = mix('#e8364f', '#ffb347', heat); c.beginPath(); c.arc(x + look.x * r * .36, y + look.y * r * .3, r * .56, 0, TAU); c.fill(); c.fillStyle = '#1b0712'; c.beginPath(); c.arc(x + look.x * r * .42, y + look.y * r * .34, r * .27, 0, TAU); c.fill(); }
  function drawEnemy(c, e, T, t, target) {
    const cx = e.x + e.w / 2, cy = e.y + e.h / 2, dx = target.x - cx, dy = target.y - cy, d = Math.hypot(dx, dy) || 1, look = { x: dx / d, y: dy / d }, heat = clamp(1 - e.attack / .45, 0, 1) * (d < 620 ? 1 : 0), k = t * 5 + e.seed;
    c.save(); c.lineCap = 'round'; const rim = alpha(mix(T.haze, '#ffffff', .35), .55);
    if (e.type === 0) { // Vírgula: rasteja pelo chão
      const dir = e.vx >= 0 ? 1 : -1, sq = Math.sin(k * 1.6) * .07; c.fillStyle = 'rgba(5,3,12,.32)'; c.beginPath(); c.ellipse(cx, e.y + e.h, 23, 4, 0, 0, TAU); c.fill(); c.translate(cx, e.y + e.h - 24); c.scale(dir * (1 + sq), 1 - sq);
      c.strokeStyle = T.ink[1]; c.lineWidth = 4; for (let i = 0; i < 4; i++) { const lx = -11 + i * 8, s = Math.sin(k * 2 + i * 1.7) * 5; c.beginPath(); c.moveTo(lx, 12); c.quadraticCurveTo(lx + s + 2, 17, lx + s, 24); c.stroke(); }
      c.fillStyle = inkFill(c, T, 24, heat); c.beginPath(); c.moveTo(21, -4); c.bezierCurveTo(21, -24, -13, -26, -18, -7); c.bezierCurveTo(-19, 1, -30, 0, -40, -14 + Math.sin(k) * 5); c.bezierCurveTo(-36, 10, -22, 19, -4, 18); c.bezierCurveTo(12, 18, 21, 10, 21, -4); c.fill(); c.strokeStyle = rim; c.lineWidth = 1.5; c.beginPath(); c.moveTo(19, -10); c.bezierCurveTo(12, -24, -11, -22, -17, -8); c.stroke(); eye(c, 8, -4, 6.6, { x: look.x * dir, y: look.y }, heat);
    } else if (e.type === 1) { // Exclamação: sentinela que atira
      const b = Math.sin(k * .5) * 3, shake = heat * Math.sin(t * 70) * 1.6; c.fillStyle = 'rgba(5,3,12,.32)'; c.beginPath(); c.ellipse(cx, e.y + e.h, 15, 3.4, 0, 0, TAU); c.fill(); c.translate(cx + shake, e.y + e.h);
      c.fillStyle = inkFill(c, T, 10, heat); c.beginPath(); c.ellipse(0, -8, 9.4, 8.2, 0, 0, TAU); c.fill(); c.strokeStyle = rim; c.lineWidth = 1.3; c.beginPath(); c.arc(0, -8, 8.4, Math.PI * 1.05, Math.PI * 1.7); c.stroke();
      c.translate(0, -44 + b); c.fillStyle = inkFill(c, T, 30, heat); c.beginPath(); c.moveTo(0, 25); c.bezierCurveTo(-8, 8, -21, -8, -17, -23); c.bezierCurveTo(-13, -37, 13, -37, 17, -23); c.bezierCurveTo(21, -8, 8, 8, 0, 25); c.fill(); c.strokeStyle = rim; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-13, -9); c.bezierCurveTo(-20, -24, -10, -34, 1, -33); c.stroke(); eye(c, look.x * 3, -16, 8, look, heat);
    } else { // Aspas: mariposa
      const flap = Math.sin(k * 2.6); c.translate(cx, cy); for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(-.25 - flap * .42); c.fillStyle = inkFill(c, T, 24, heat); for (const q of [0, 1]) { c.save(); c.translate(11 + q * 12, -5 + q * 4); c.scale(1 - q * .18, 1 - q * .18); c.beginPath(); c.moveTo(-9, 1); c.bezierCurveTo(-9, -13, 9, -13, 9, 1); c.bezierCurveTo(9, 13, 2, 20, -8, 23); c.bezierCurveTo(-3, 16, -2, 11, -3, 8); c.bezierCurveTo(-7, 7, -9, 5, -9, 1); c.fill(); c.strokeStyle = rim; c.lineWidth = 1.1; c.beginPath(); c.arc(0, 0, 8, Math.PI * 1.1, Math.PI * 1.8); c.stroke(); c.restore(); } c.restore(); }
      c.fillStyle = inkFill(c, T, 13, heat); c.beginPath(); c.ellipse(0, 1, 10, 13, 0, 0, TAU); c.fill(); eye(c, 0, -2, 6.4, look, heat);
    }
    c.restore();
    if (e.hp < e.maxHp) { const w = 32; c.fillStyle = 'rgba(8,4,16,.6)'; c.fillRect(cx - w / 2, e.y - 14, w, 3); c.fillStyle = '#ff8b9b'; c.fillRect(cx - w / 2, e.y - 14, w * Math.max(0, e.hp / e.maxHp), 3); }
  }

  /* ---------- chefes ---------- */
  const BOSS = {
    glitch(c, b, T, t, heat, look) { // Livro devorador
      const open = .3 + Math.sin(t * 2.1) * .07 + heat * .26; c.strokeStyle = T.ink[1]; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const s = (i - 3) / 3, w = Math.sin(t * 1.8 + i) * 12; c.lineWidth = 13 - Math.abs(s) * 4; c.beginPath(); c.moveTo(s * 46, 28); c.bezierCurveTo(s * 78, 52, s * 70 + w, 76, s * 108 + w, 92 + Math.sin(t * 2 + i) * 5); c.stroke(); }
      for (const s of [1, -1]) { c.save(); c.translate(-62, 6); c.rotate(-s * open); c.scale(1, s); c.fillStyle = vertical(c, -52, 0, [mix(T.ink[0], '#8a3550', .5), T.ink[0]]); c.beginPath(); c.moveTo(-8, -4); c.lineTo(-8, -40); c.quadraticCurveTo(64, -60, 142, -40); c.lineTo(142, -4); c.closePath(); c.fill(); c.strokeStyle = alpha('#ffcf8f', .6); c.lineWidth = 2; c.beginPath(); c.moveTo(4, -34); c.quadraticCurveTo(64, -51, 130, -34); c.lineTo(130, -10); c.stroke();
        c.fillStyle = '#f1e2c2'; c.beginPath(); c.moveTo(-3, -5); c.quadraticCurveTo(66, -23, 136, -5); for (let i = 9; i >= 0; i--) { const x = -3 + i * 14; c.lineTo(x + 7, 12 + Math.sin(i * 2.2) * 5); c.lineTo(x, -3); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(80,40,50,.3)'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(8, -9 - i * 2.4); c.quadraticCurveTo(66, -24 - i * 2.4, 126, -9 - i * 2.4); c.stroke(); } if (s > 0) { c.fillStyle = mix(T.ink[0], '#8a3550', .35); c.beginPath(); c.arc(78, -50, 25, 0, TAU); c.fill(); eye(c, 78, -52, 19, look, heat); c.fillStyle = mix(T.ink[0], '#8a3550', .5); c.beginPath(); c.arc(78, -52, 21, Math.PI * 1.08, Math.PI * 1.92); c.closePath(); c.fill(); } c.restore(); }
    },
    house(c, b, T, t, heat, look) { // A casa que esqueceu a planta
      const br = Math.sin(t * 1.6) * 2.5, wall = mix(T.ink[0], '#6b4a78', .42); c.strokeStyle = T.ink[1]; c.lineCap = 'round'; c.lineWidth = 11; for (const s of [-1, 1]) { const st = Math.sin(t * 2.4 + s) * 7; c.beginPath(); c.moveTo(s * 34, 46); c.lineTo(s * 56 + st, 70); c.lineTo(s * 44 + st, 98); c.stroke(); c.lineWidth = 6; for (const q of [-1, 0, 1]) { c.beginPath(); c.moveTo(s * 44 + st, 97); c.lineTo(s * 44 + st + q * 13, 104); c.stroke(); } c.lineWidth = 11; }
      c.save(); c.rotate(Math.sin(t * 1.1) * .035); c.fillStyle = mix(wall, '#000000', .35); c.fillRect(26, -116 + br, 21, 46); c.fillStyle = mix(wall, T.light, .2); c.fillRect(23, -119 + br, 27, 6); for (let i = 0; i < 4; i++) { c.fillStyle = alpha(T.ink[0], .5 - i * .1); c.beginPath(); c.arc(37 + i * 9 + Math.sin(t * 2 + i) * 4, -130 - i * 17 - (t * 20 % 17), 7 + i * 4, 0, TAU); c.fill(); }
      c.fillStyle = horizontal(c, -66, 66, [mix(wall, T.light, .24), wall, mix(wall, '#05030c', .45)]); shape(c, [[-60, -40 + br], [60, -44 + br], [54, 52], [-56, 54]], c.fillStyle); c.strokeStyle = 'rgba(8,4,18,.25)'; c.lineWidth = 1.3; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-58, -30 + i * 11); c.lineTo(56, -32 + i * 11); c.stroke(); }
      shape(c, [[-80, -36 + br], [-6, -104 + br], [80, -40 + br]], horizontal(c, -80, 80, [mix('#8a3a4b', T.light, .2), '#6b2b45', '#30112b'])); c.strokeStyle = alpha(T.light, .55); c.lineWidth = 2; c.beginPath(); c.moveTo(-80, -36 + br); c.lineTo(-6, -104 + br); c.stroke(); c.strokeStyle = 'rgba(20,4,16,.35)'; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-80 + i * 15, -36 - i * 14 + br + 10); c.lineTo(80 - i * 17, -40 - i * 13 + br + 10); c.stroke(); }
      for (const s of [-1, 1]) { c.fillStyle = '#12071a'; c.fillRect(s * 29 - 16, -26, 32, 30); eye(c, s * 29, -11, 12.5, look, heat); c.strokeStyle = '#e4bd80'; c.lineWidth = 3; c.strokeRect(s * 29 - 16, -26, 32, 30); c.lineWidth = 6; c.strokeStyle = '#2a0f2a'; c.beginPath(); c.moveTo(s * 11, -31 + 6); c.lineTo(s * 48, -36); c.stroke(); }
      const m = 9 + heat * 13 + Math.sin(t * 3) * 2; c.fillStyle = '#0d0413'; c.beginPath(); c.moveTo(-24, 52); c.lineTo(-24, 34 - m * .4); c.quadraticCurveTo(0, 12 - m, 24, 34 - m * .4); c.lineTo(24, 52); c.fill(); c.fillStyle = '#f3e4c5'; for (let i = 0; i < 5; i++) shape(c, [[-22 + i * 9, 26 - m * .3 - Math.sin((i + .5) / 5 * Math.PI) * 7], [-17 + i * 9, 37], [-13 + i * 9, 26 - m * .3 - Math.sin((i + .5) / 5 * Math.PI) * 7]], c.fillStyle); shine(c, '#ff6a4d', 0, 46, 32, .5 + heat * .5); c.restore();
    },
    echo(c, b, T, t, heat, look) { // Três bocas que só repetem
      c.strokeStyle = alpha(T.secondary, .5); c.lineWidth = 2; for (let i = 0; i < 4; i++) { const r = 66 + ((t * 42 + i * 30) % 120); c.globalAlpha = (1 - (r - 66) / 120) * .55; c.beginPath(); c.arc(0, -6, r, 0, TAU); c.stroke(); } c.globalAlpha = 1;
      c.strokeStyle = T.ink[1]; c.lineCap = 'round'; c.lineWidth = 9; for (let i = 0; i < 5; i++) { const s = i - 2; c.beginPath(); c.moveTo(s * 15, 36); c.quadraticCurveTo(s * 25, 70, s * 30 + Math.sin(t * 2 + i) * 9, 100); c.stroke(); }
      [[-2.42, .92], [-.72, .92], [-1.57, 1.08]].forEach(([a, k], i) => { c.save(); c.rotate(a + Math.sin(t * 1.4 + i) * .09); c.scale(k, k); const p = 1 + Math.sin(t * 6 + i * 2) * .05 + heat * .18; c.fillStyle = vertical(c, -42, 42, ['#ffd3b0', '#a4607c', '#43204f']); c.beginPath(); c.moveTo(24, -10); c.quadraticCurveTo(68, -13, 98, -43 * p); c.lineTo(98, 43 * p); c.quadraticCurveTo(68, 13, 24, 10); c.fill(); c.strokeStyle = 'rgba(60,20,50,.35)'; c.lineWidth = 1.4; for (const q of [-.5, 0, .5]) { c.beginPath(); c.moveTo(28, q * 14); c.quadraticCurveTo(66, q * 20, 97, q * 70 * p); c.stroke(); } c.fillStyle = '#17071c'; c.beginPath(); c.ellipse(98, 0, 12, 43 * p, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffe0bd'; c.lineWidth = 3; c.stroke(); shine(c, '#ff5f82', 98, 0, 26, .5 + heat * .5); c.restore(); });
      c.fillStyle = inkFill(c, T, 50, heat * .4); c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill(); c.strokeStyle = '#e4b487'; c.lineWidth = 4; c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 37, 0, TAU); c.stroke(); eye(c, 0, -3, 21, look, heat);
    },
    chrono(c, b, T, t, heat, look) { // Relógio que apaga o depois
      for (const [r, n, s] of [[92, 22, .25], [72, 16, -.4]]) { c.save(); c.rotate(t * s * (1 + heat * 3)); c.fillStyle = mix(T.ink[0], '#4a86a0', r > 80 ? .28 : .46); c.beginPath(); for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * TAU, k = i % 4 < 2 ? r : r * .88; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); c.moveTo(r * .74, 0); c.arc(0, 0, r * .74, 0, TAU, true); c.fill('evenodd'); c.strokeStyle = alpha(T.light, .3); c.lineWidth = 1.2; c.stroke(); c.restore(); }
      const g = c.createRadialGradient(-18, -22, 6, 0, 0, 62); g.addColorStop(0, '#f6f2dc'); g.addColorStop(.7, '#c7d3c0'); g.addColorStop(1, '#5d7f8c'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.fill(); c.strokeStyle = '#173048'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#d9b36a'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 56, 0, TAU); c.stroke(); c.fillStyle = '#1b2f49'; c.font = '700 12px Cinzel, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i / 12 * TAU; c.globalAlpha = ((i + Math.floor(t * 1.5)) % 5) ? .9 : .16; c.fillText(n, Math.sin(a) * 45, -Math.cos(a) * 45); }); c.globalAlpha = 1;
      eye(c, 0, 0, 17, look, heat); c.lineCap = 'round'; for (const [len, w, s] of [[34, 6, -.9], [50, 4, 2.6]]) { const a = t * s * (1 + heat * 4); c.strokeStyle = '#15182f'; c.lineWidth = w; c.beginPath(); c.moveTo(Math.cos(a) * 17, Math.sin(a) * 17); c.lineTo(Math.cos(a) * len, Math.sin(a) * len); c.stroke(); }
      c.strokeStyle = T.ink[1]; for (let i = 0; i < 6; i++) { const s = i - 2.5; c.lineWidth = 7; c.beginPath(); c.moveTo(s * 16, 56); c.quadraticCurveTo(s * 24, 80, s * 27 + Math.sin(t * 2.4 + i) * 7, 102); c.stroke(); }
    },
    paradox(c, b, T, t, heat, look) { // Triângulo impossível
      for (let i = 0; i < 9; i++) { const a = t * .5 + i / 9 * TAU, r = 104 + Math.sin(t * 1.4 + i * 2) * 11; c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r * .84); c.rotate(a * 2 + t); shape(c, [[0, -10], [6, 0], [0, 10], [-6, 0]], i % 2 ? T.secondary : T.primary); c.restore(); }
      c.save(); c.rotate(Math.sin(t * .7) * .1); const R0 = 98, w = 27, tones = [mix(T.ink[0], '#ffab78', .62), mix(T.ink[0], '#a34d8b', .58), mix(T.ink[0], '#2f123f', .5)], at = (r, a, s = 0) => [Math.cos(a) * r - Math.sin(a) * s, Math.sin(a) * r + Math.cos(a) * s];
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3; c.save(); c.rotate(a + Math.PI / 2); const q = w / Math.cos(Math.PI / 6); shape(c, [[-q * .5, -R0 + 6], [q * .5, -R0 + 6], [q * .5 + (R0 * .87), 49 - w * .25], [q * .5 + (R0 * .87) - q, 49 - w * .25], [0, -R0 + 6 + q * .9], [-R0 * .42, 24], [-R0 * .42 - q * .52, 24 - w * .4]], tones[i]); c.strokeStyle = alpha('#fff0d0', .5); c.lineWidth = 1.4; c.stroke(); c.restore(); }
      const g = c.createRadialGradient(0, 4, 4, 0, 4, 42); g.addColorStop(0, '#3a1246'); g.addColorStop(1, '#0c0313'); c.fillStyle = g; c.beginPath(); c.arc(0, 4, 36, 0, TAU); c.fill(); eye(c, 0, 4, 19, look, heat); c.restore();
    }
  };
  function drawBoss(c, b, T, t, target) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, dx = target.x - cx, dy = target.y - cy, d = Math.hypot(dx, dy) || 1, look = { x: dx / d, y: dy / d }, open = b.vulnerable > 0, heat = clamp(b.windup || 0, 0, 1);
    c.save(); c.translate(cx, cy); if (b.flash > 0) c.translate(Math.sin(t * 90) * 3, 0);
    shine(c, open ? T.secondary : '#ff4e68', 0, 0, 190, open ? .55 : .24); (BOSS[b.kind] || BOSS.glitch)(c, b, T, t, heat, look);
    if (!open && b.guard > 0) { // Escudo de letras embaralhadas enquanto a defesa está de pé
      c.globalAlpha = Math.min(1, b.guard); c.strokeStyle = alpha('#ff9aa8', .55); c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 134, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 154, 0, TAU); c.stroke(); c.font = '700 15px Cinzel, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffc2c9'; const word = b.runes || 'NULLVERB'; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + t * .3; c.save(); c.rotate(a); c.translate(0, -144); c.fillText(word[i % word.length], 0, 0); c.restore(); }
    }
    c.restore();
  }

  /* ---------- objetos ---------- */
  function drawBook(c, x, y, T, t, done, near) {
    c.save(); c.translate(x, y); c.fillStyle = 'rgba(5,4,14,.3)'; c.beginPath(); c.ellipse(0, 1, 32, 5, 0, 0, TAU); c.fill();
    if (!done) { shine(c, T.light, 0, -66, 74 + Math.sin(t * 2.4) * 6, near ? .8 : .5); c.fillStyle = alpha(T.light, .11); shape(c, [[-20, -58], [20, -58], [50, -200], [-50, -200]], vertical(c, -200, -58, [alpha(T.light, 0), alpha(T.light, .3)])); }
    c.fillStyle = horizontal(c, -22, 22, [mix(T.stone[0], T.trim, .34), T.stone[0], T.stone[2]]); shape(c, [[-24, 0], [-20, -9], [20, -9], [24, 0]], c.fillStyle); shape(c, [[-9, -9], [-7, -44], [7, -44], [9, -9]], c.fillStyle); shape(c, [[-9, -40], [-25, -52], [25, -52], [9, -40]], c.fillStyle); c.strokeStyle = alpha(T.trim, .4); c.lineWidth = 1.1; c.stroke(); c.strokeStyle = alpha(T.trim, .5); c.lineWidth = 2; c.beginPath(); c.moveTo(-4, -18); c.lineTo(0, -31); c.lineTo(4, -18); c.stroke();
    c.translate(0, -54); if (done) { c.fillStyle = '#6e3442'; c.fillRect(-19, -8, 38, 9); c.fillStyle = '#f3e4c5'; c.fillRect(-17, -6, 37, 5); c.fillStyle = '#8d4756'; c.fillRect(-19, -10, 38, 4); c.fillStyle = T.secondary; c.beginPath(); c.arc(0, -8, 2.6, 0, TAU); c.fill(); shine(c, T.secondary, 0, -8, 24, .4); }
    else { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.fillStyle = '#6e3442'; c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(14, -7, 30, -2); c.lineTo(30, 2); c.quadraticCurveTo(14, -3, 0, 6); c.fill(); c.fillStyle = horizontal(c, 0, 28, ['#cbb594', '#fff8e6', '#f6e8ca']); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(12, -15, 28, -7); c.lineTo(28, -3); c.quadraticCurveTo(14, -8, 0, 3); c.fill(); c.strokeStyle = 'rgba(96,58,60,.4)'; c.lineWidth = .8; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(5, -6 + i * 2.6); c.quadraticCurveTo(14, -12 + i * 2.6, 25, -7 + i * 2); c.stroke(); } c.restore(); }
      c.font = '700 15px Cinzel, Georgia, serif'; c.textAlign = 'center'; for (let i = 0; i < 6; i++) { const p = (t * .32 + i / 6) % 1; c.globalAlpha = Math.sin(p * Math.PI) * .95; c.fillStyle = i % 2 ? '#fff8e2' : T.light; c.fillText('LEXICONAEGIS'[(i * 5 + Math.floor(t * .32 + i / 6)) % 12], Math.sin(p * 5 + i * 2.1) * (9 + p * 22), -14 - p * 84); } c.globalAlpha = 1; }
    c.restore();
  }
  function drawCheckpoint(c, x, y, T, t, on) {
    c.save(); c.translate(x, y); c.fillStyle = horizontal(c, -16, 16, [mix(T.stone[0], T.trim, .3), T.stone[0], T.stone[2]]); shape(c, [[-15, 0], [-11, -7], [11, -7], [15, 0]], c.fillStyle); shape(c, [[-5, -7], [-4, -46], [4, -46], [5, -7]], c.fillStyle); c.beginPath(); c.moveTo(-17, -57); c.quadraticCurveTo(0, -36, 17, -57); c.closePath(); c.fill(); c.strokeStyle = alpha(T.trim, .5); c.lineWidth = 1.3; c.stroke();
    if (on) { shine(c, T.light, 0, -72, 92 + Math.sin(t * 9) * 5, .75); for (const [k, col] of [[1, mix(T.light, '#ff7b3d', .35)], [.66, T.light], [.36, '#fffdf0']]) { const s = Math.sin(t * 8 + k * 4) * 3 * k; c.fillStyle = col; c.beginPath(); c.moveTo(-12 * k, -56); c.bezierCurveTo(-15 * k, -70, -4 * k + s, -74, s, -56 - 38 * k); c.bezierCurveTo(5 * k + s, -74, 15 * k, -70, 12 * k, -56); c.quadraticCurveTo(0, -50, -12 * k, -56); c.fill(); } } else { c.fillStyle = '#2b2233'; c.beginPath(); c.ellipse(0, -56, 13, 3.4, 0, 0, TAU); c.fill(); shine(c, '#ff8b5e', 0, -57, 13, .3); }
    c.restore();
  }
  const CORE_GLYPH = ['V', 'G', 'C'];
  function drawCore(c, x, y, T, t, i) {
    const b = Math.sin(t * 2 + i) * 5, w = Math.cos(t * 1.7 + i); c.save(); c.translate(x, y + b); shine(c, T.secondary, 0, 0, 58, .8); c.strokeStyle = alpha('#fff4d4', .75); c.lineWidth = 1.3; c.beginPath(); c.ellipse(0, 0, 25, 9, t * .8, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(0, 0, 25, 9, -t * .8 + 1, 0, TAU); c.stroke();
    shape(c, [[0, -19], [13, 0], [0, 19], [-13, 0]], mix(T.secondary, '#ffffff', .25)); shape(c, [[0, -19], [13 * w, 0], [0, 19], [-13, 0]], mix(T.secondary, '#ffffff', .68)); c.fillStyle = 'rgba(70,34,40,.85)'; c.font = '700 13px Cinzel, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(CORE_GLYPH[i % 3], 0, 1); c.restore();
  }
  // Véu de letras que fecha o caminho; `open` vai de 0 (fechado) a 1 (dissolvido).
  const veils = new Map();
  function veil(T, words) {
    const key = T.primary + words[0]; if (veils.has(key)) return veils.get(key);
    const [cv, c] = sheet(96, 720), R = window.LexiconLevels.random(words.join('').length * 97), text = words.join('').replace(/[^a-z]/gi, '').toUpperCase() || 'LEXICON'; c.textAlign = 'center'; for (let col = 0; col < 5; col++) { let y = R() * 30; while (y < 720) { const s = 13 + R() * 8; c.font = `600 ${s}px Cinzel, Georgia, serif`; c.fillStyle = alpha(R() < .3 ? '#ffffff' : mix(T.primary, '#ffffff', .3), .25 + R() * .65); c.fillText(text[Math.floor(R() * text.length)], 11 + col * 18.5, y); y += s + 5 + R() * 6; } }
    const [glass, g] = sheet(160, 720); g.fillStyle = horizontal(g, 6, 154, [alpha(T.primary, 0), alpha(T.primary, .3), alpha(T.ink[1], .4), alpha(T.primary, .3), alpha(T.primary, 0)]); g.fillRect(6, 0, 148, 720); g.fillStyle = alpha('#ffffff', .75); g.fillRect(32, 0, 1.5, 720); g.fillRect(126.5, 0, 1.5, 720);
    if (veils.size > 6) veils.clear(); const set = { letters: cv, glass }; veils.set(key, set); return set;
  }
  function drawGate(c, g, T, t, words, floor) {
    const a = 1 - g.open, cx = g.x + g.w / 2; if (a > 0) {
      const { letters: cv, glass } = veil(T, words), off = (t * 46) % 720; c.save(); c.globalAlpha = a; c.drawImage(glass, 0, 0, 160, floor, cx - 80, 0, 160, floor); c.beginPath(); c.rect(g.x - 40, 0, g.w + 80, floor); c.clip(); const spread = 1 + g.open * .7; c.translate(cx, 0); c.scale(spread, 1); c.drawImage(cv, -48, off - 720 - g.open * 160); c.drawImage(cv, -48, off - g.open * 160); c.restore();
      c.save(); c.globalAlpha = a; shine(c, T.primary, cx, floor, 110, .8); c.restore(); }
    for (const s of [-1, 1]) { const px = cx + s * (g.w / 2 + 6); c.fillStyle = horizontal(c, px - 11, px + 11, [mix(T.stone[0], T.trim, .36), T.stone[0], T.stone[2]]); shape(c, [[px - 11, floor], [px - 8, floor - 74], [px, floor - 90], [px + 8, floor - 74], [px + 11, floor]], c.fillStyle); shine(c, g.open < 1 ? T.primary : T.secondary, px, floor - 62, 17, .9); c.fillStyle = g.open < 1 ? T.primary : T.secondary; shape(c, [[px, floor - 69], [px + 4, floor - 62], [px, floor - 55], [px - 4, floor - 62]], c.fillStyle); }
  }
  // Ponte feita com as palavras da frase que o aluno acabou de montar.
  function drawBridge(c, b, T, t) {
    const n = b.words.length, w = b.w / n; for (let i = 0; i < n; i++) { const p = clamp(b.progress * n - i, 0, 1); if (p <= 0) continue; const x = b.x + i * w, y = b.y + (1 - p) * -64 + Math.sin(t * 1.6 + i * .7) * (p < 1 ? 3 : .9); c.save(); c.globalAlpha = p; c.fillStyle = vertical(c, y, y + 27, [mix(T.secondary, '#ffffff', .5), mix(T.secondary, T.stone[0], .35), T.stone[1]]); shape(c, [[x + 1.5, y], [x + w - 1.5, y], [x + w - 4, y + 25], [x + 4, y + 25]], c.fillStyle); c.strokeStyle = alpha('#fffbe9', .75); c.lineWidth = 1.2; c.stroke(); let size = 17; c.font = `700 ${size}px Cinzel, Georgia, serif`; while (size > 7 && c.measureText(b.words[i]).width > w - 12) c.font = `700 ${--size}px Cinzel, Georgia, serif`; c.fillStyle = 'rgba(46,22,34,.9)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.words[i], x + w / 2, y + 13.5); c.restore(); shine(c, T.secondary, x + w / 2, y + 30, 40, .24 * p); }
  }
  function wrapLines(c, text, max) { const lines = []; let line = ''; for (const word of String(text).split(' ')) { const next = line ? line + ' ' + word : word; if (line && c.measureText(next).width > max) { lines.push(line); line = word; } else line = next; } lines.push(line); return lines; }
  function measureSeal(c, label, size = 21) { c.font = `700 ${size}px "Plus Jakarta Sans", sans-serif`; const lines = wrapLines(c, label, 186); return { lines, size, w: clamp(Math.max(...lines.map(l => c.measureText(l).width)) + 54, 132, 244), h: 34 + lines.length * size * 1.2 }; }
  function drawSeal(c, d, T, t, i) {
    c.save(); c.translate(d.x + d.w / 2, d.y + d.h / 2); c.rotate(Math.sin(t * 1.3 + i) * .02 + (d.shake > 0 ? Math.sin(t * 60) * .05 : 0)); const w = d.w / 2, h = d.h / 2, bad = d.shake > 0; shine(c, bad ? '#ff5f74' : T.light, 0, 0, d.w * .8, .5);
    c.strokeStyle = alpha(T.trim, .55); c.lineWidth = 1.2; c.beginPath(); c.moveTo(-w * .5, -h); c.lineTo(-w * .5, -h - 700); c.moveTo(w * .5, -h); c.lineTo(w * .5, -h - 700); c.stroke();
    c.fillStyle = vertical(c, -h, h, bad ? ['#ffd8d8', '#eba4a4'] : ['#fffaf0', '#f0dcb6']); c.beginPath(); c.moveTo(-w + 12, -h); c.lineTo(w - 12, -h); c.quadraticCurveTo(w - 10, -h + 10, w, -h + 12); c.lineTo(w, h - 12); c.quadraticCurveTo(w - 10, h - 10, w - 12, h); c.lineTo(-w + 12, h); c.quadraticCurveTo(-w + 10, h - 10, -w, h - 12); c.lineTo(-w, -h + 12); c.quadraticCurveTo(-w + 10, -h + 10, -w + 12, -h); c.closePath(); c.fill(); c.strokeStyle = '#a5713a'; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(165,113,58,.42)'; c.lineWidth = 1; c.strokeRect(-w + 9, -h + 9, d.w - 18, d.h - 18);
    c.fillStyle = '#2b1a30'; c.font = `700 ${d.size}px "Plus Jakarta Sans", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; d.lines.forEach((l, k) => c.fillText(l, 0, (k - (d.lines.length - 1) / 2) * d.size * 1.2 + 1)); c.fillStyle = '#8a3d4c'; c.beginPath(); c.arc(0, h + 1, 13, 0, TAU); c.fill(); c.fillStyle = '#ffe9c8'; c.font = '700 14px "Plus Jakarta Sans", sans-serif'; c.fillText(String(i + 1), 0, h + 2); c.restore();
  }
  function drawPit(c, p, T, t) {
    const y = 684; c.fillStyle = vertical(c, 640, 720, [alpha(T.ink[1], 0), alpha(T.ink[1], .9)]); c.fillRect(p.x, 630, p.w, 90); c.fillStyle = vertical(c, y - 6, 720, [mix(T.ink[0], '#c05a86', .32), T.ink[0], T.ink[1]]); c.beginPath(); c.moveTo(p.x, 720); for (let x = 0; x <= p.w; x += 10) c.lineTo(p.x + x, y + Math.sin(x * .05 + t * 2) * 3 + Math.sin(x * .023 - t * 1.3) * 3); c.lineTo(p.x + p.w, 720); c.closePath(); c.fill(); c.strokeStyle = alpha('#ff9fb4', .5); c.lineWidth = 1.5; c.beginPath(); for (let x = 0; x <= p.w; x += 10) c[x ? 'lineTo' : 'moveTo'](p.x + x, y + Math.sin(x * .05 + t * 2) * 3 + Math.sin(x * .023 - t * 1.3) * 3); c.stroke();
    for (let i = 0; i < p.w / 60; i++) { const k = (t * .4 + i * .37) % 1; c.globalAlpha = 1 - k; c.fillStyle = mix(T.ink[0], '#e07a9a', .3); c.beginPath(); c.arc(p.x + 22 + i * 57 + Math.sin(i * 9) * 9, y - k * 24, 3 + (i % 3), 0, TAU); c.fill(); } c.globalAlpha = 1;
  }
  function drawBolt(c, b, T) { const a = Math.atan2(b.vy, b.vx), x = b.x + b.w / 2, y = b.y + b.h / 2, r = b.charged ? 40 : 19; shine(c, b.charged ? T.secondary : T.light, x, y, r, .95); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = horizontal(c, -(b.charged ? 40 : 25), 7, [alpha(T.light, 0), b.charged ? T.secondary : '#fff7dc']); c.beginPath(); c.moveTo(-(b.charged ? 40 : 25), 0); c.quadraticCurveTo(2, b.charged ? -8 : -3.4, b.charged ? 13 : 8, 0); c.quadraticCurveTo(2, b.charged ? 8 : 3.4, -(b.charged ? 40 : 25), 0); c.fill(); if (b.charged) { c.rotate(-a); c.font = '700 21px Cinzel, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#5a2b28'; c.fillText(b.glyph || 'A', 0, 1); } c.restore(); }
  function drawInkShot(c, b, T, t) { const x = b.x + b.w / 2, y = b.y + b.h / 2, r = b.w * .62; shine(c, '#ff4e68', x, y, r * 3.4, .8); c.fillStyle = T.ink[1]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#ffa3ae'; c.lineWidth = 1.7; c.stroke(); if (b.glyph) { c.fillStyle = '#ffd5d8'; c.font = `700 ${r * 1.4}px Cinzel, Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.glyph, x, y + 1); } else { c.fillStyle = '#ffd2d2'; c.beginPath(); c.arc(x - r * .25, y - r * .25, r * .28, 0, TAU); c.fill(); } }
  function drawDoor(c, x, floor, T, closed) { // Arco da arena do chefe
    c.save(); c.translate(x, floor); const g = horizontal(c, -112, 112, [mix(T.stone[0], T.trim, .36), T.stone[0], T.stone[2]]); c.fillStyle = g; for (const s of [-1, 1]) { shape(c, [[s * 112, 0], [s * 106, -250], [s * 72, -250], [s * 68, 0]], g); c.fillRect(s * 90 - 28, -262, 56, 14); c.fillRect(s * 90 - 26, -12, 52, 12); } c.beginPath(); c.arc(0, -262, 116, Math.PI, 0); c.arc(0, -262, 80, 0, Math.PI, true); c.closePath(); c.fill(); c.strokeStyle = alpha(T.trim, .45); c.lineWidth = 1.5; c.stroke();
    c.fillStyle = alpha(T.trim, .75); c.font = '700 16px Cinzel, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; [...'NULL·VERB'].forEach((ch, i) => { c.save(); c.translate(0, -262); c.rotate((i - 4) * .24); c.fillText(ch, 0, -98); c.restore(); }); if (closed > 0) { c.globalAlpha = closed; c.fillStyle = vertical(c, -340, 0, [alpha('#ff5f74', .1), alpha('#ff5f74', .42)]); c.beginPath(); c.moveTo(-68, 0); c.lineTo(-72, -262); c.arc(0, -262, 80, Math.PI, 0); c.lineTo(68, 0); c.fill(); } c.restore();
  }

  window.LexiconFigures = { CAPES, makeCape, moveCape, drawHero, aegisDisc, drawEnemy, drawBoss, BOSS, drawBook, drawCheckpoint, drawCore, drawGate, drawBridge, measureSeal, drawSeal, drawPit, drawBolt, drawInkShot, drawDoor };
})();
