// Personagens e objetos do cenário: agente, íons, chefes, terminal, comporta, saída.
(function(){
  const C = window.ChemCore = window.ChemCore || {}, U = C.Utils, A = C.Art;
  const TAU = Math.PI * 2;

  // Corrente de pontos (Verlet) para jaleco e cachecol.
  class Chain {
    constructor(n, len) { this.len = len; this.p = Array.from({length:n}, () => ({x:0, y:0, ox:0, oy:0})); this.cold = true; }
    update(x, y, dt, gravity, windX, windY = 0) {
      const p = this.p, k = Math.min(dt, .033);
      if (this.cold || Math.hypot(p[0].x - x, p[0].y - y) > 160) { p.forEach((q, i) => { q.x = q.ox = x; q.y = q.oy = y + i * this.len; }); this.cold = false; }
      for (let i = 1; i < p.length; i++) { const q = p[i], vx = (q.x - q.ox) * .9, vy = (q.y - q.oy) * .9; q.ox = q.x; q.oy = q.y; q.x += vx + windX * k * k * 60; q.y += vy + (gravity + windY) * k * k * 60; }
      p[0].x = x; p[0].y = y;
      for (let it = 0; it < 3; it++) for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, m = (d - this.len) / d; if (i === 1) { b.x -= dx * m; b.y -= dy * m; } else { a.x += dx * m * .5; a.y += dy * m * .5; b.x -= dx * m * .5; b.y -= dy * m * .5; } }
    }
  }

  // ---------- agente de jaleco ----------
  class Agent {
    constructor() { this.coat = new Chain(5, 6.4); this.scarf = new Chain(7, 5); this.ph = 0; this.lean = 0; this.aim = 0; this.land = 0; this.air = 0; }
    update(p, dt, t) {
      const speed = Math.abs(p.vx);
      this.ph += speed * dt * .046;
      const want = p.dash > 0 ? .5 : U.clamp(speed / 330, 0, 1) * .17;
      this.lean = U.lerp(this.lean, want, 1 - Math.pow(.0005, dt));
      this.aim = U.lerp(this.aim, p.aiming > 0 ? 1 : 0, 1 - Math.pow(p.aiming > 0 ? 1e-9 : .004, dt));
      if (p.onGround && this.air > .22) this.land = 1; this.air = p.onGround ? 0 : this.air + dt; this.land = Math.max(0, this.land - dt * 5);
      const f = p.facing, x = p.x + p.w / 2, y = p.y + p.h;
      const breeze = Math.sin(t * 1.3) * 3 + (p.wind || 0);
      this.coat.update(x - f * (5 + this.lean * 6), y - 31, dt, 21, -p.vx * .05 - f * 5 + breeze, -Math.max(0, p.vy) * .055);
      this.scarf.update(x - f * (2 - this.lean * 14), y - 47, dt, 9, -p.vx * .07 - f * 9 + breeze * 2.2 + Math.sin(t * 7) * 3, Math.sin(t * 5) * 7 - Math.max(0, p.vy) * .05);
    }
    draw(g, p, t, {accent = '#9ec9e6', glow = '#8cc4f2', rim = '#cfe8f8', dark = 0} = {}) {
      const f = p.facing, cx = p.x + p.w / 2, moving = p.onGround && Math.abs(p.vx) > 28, idle = p.onGround && !moving;
      const bob = moving ? Math.abs(Math.sin(this.ph)) * -2.2 : idle ? Math.sin(t * 2) * .5 : 0, squash = this.land * 4;
      const by = p.y + p.h + bob + squash, s = Math.sin(this.lean), c = Math.cos(this.lean);
      const P = (x, y) => { const ry = y + 26; return [cx + f * (x * c - ry * s), by - 26 + x * s * .3 + ry * c]; };
      const limb = (x, y, a, l, b, m) => { const j = [x + Math.sin(a) * l, y + Math.cos(a) * l]; return [P(x, y), P(...j), P(j[0] + Math.sin(b) * m, j[1] + Math.cos(b) * m)]; };
      const stroke = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; A.line(g, pts); g.stroke(); };
      const ivory = A.mix('#ece4d3', '#0a0d12', dark), shade = A.mix('#a49b8b', '#07090d', dark), suit = A.mix('#262e3b', '#05070a', dark), suitHi = A.mix('#3c4759', '#080b10', dark), boot = A.mix('#12161e', '#030406', dark);
      // pernas
      let L;
      if (!p.onGround) { const up = U.clamp(-p.vy / 600, -1, 1); L = [[.75 + up * .35, -.55 - up * .3], [-.35 - up * .2, -.95 + up * .35]]; }
      else if (moving) { const q = this.ph; L = [q, q + Math.PI].map(a => { const th = Math.sin(a) * .82 + .08; return [th, th - Math.max(.08, .62 + Math.cos(a + .5) * .75)]; }); }
      else { const sq = this.land * .5; L = [[.16 + sq, -.06 - sq], [-.14 + sq * .4, -.24 - sq]]; }
      const legs = L.map((l, i) => limb(i ? -2.6 : 2.6, -27, l[0], 13, l[1], 13.5));
      const drawLeg = (q, col) => { stroke(q, 6.4, col); const k = q[2]; g.fillStyle = boot; g.beginPath(); g.ellipse(k[0] + f * 2.2, k[1] - .6, 5.6, 3, 0, 0, TAU); g.fill(); };
      // cachecol (atrás)
      const sc = this.scarf.p; for (let i = 1; i < sc.length; i++) stroke([[sc[i-1].x, sc[i-1].y], [sc[i].x, sc[i].y]], 5.4 - i * .45, A.mix(A.mix(accent, '#101319', dark), '#000000', i * .05));
      // braço de trás e perna de trás
      const swing = moving ? Math.sin(this.ph + Math.PI) * .7 : idle ? .1 : -.5;
      stroke(limb(-2, -43, -swing * .9, 9, -swing * .9 + .7, 9), 5, shade);
      drawLeg(legs[1], A.mix(suit, '#000000', .3));
      // jaleco: painel que voa
      const ch = this.coat.p, hem = P(5.5, moving ? -13 : -10);
      const back = g.createLinearGradient(cx - f * 14, 0, cx + f * 8, 0); back.addColorStop(0, shade); back.addColorStop(1, ivory);
      g.fillStyle = back; g.beginPath(); g.moveTo(...P(-6.8, -45)); g.lineTo(...P(-6.6, -32)); for (let i = 1; i < ch.length; i++) g.lineTo(ch[i].x - f * i * .9, ch[i].y); g.quadraticCurveTo((ch[4].x + hem[0]) / 2, Math.max(ch[4].y, hem[1]) + 2.5, ...hem); g.lineTo(...P(6.6, -30)); g.lineTo(...P(6.4, -44)); g.closePath(); g.fill();
      drawLeg(legs[0], suit); stroke([legs[0][0], legs[0][1]], 2, suitHi);
      // tronco
      const chest = g.createLinearGradient(cx - f * 8, 0, cx + f * 8, 0); chest.addColorStop(0, shade); chest.addColorStop(.55, ivory); chest.addColorStop(1, A.mix(ivory, '#ffffff', .3 * (1 - dark)));
      g.fillStyle = chest; g.beginPath(); g.moveTo(...P(-6.8, -45)); g.quadraticCurveTo(...P(0, -49.5), ...P(6.8, -45)); g.lineTo(...P(6.4, -28)); g.lineTo(...P(7, -20)); g.lineTo(...P(1.6, -22)); g.lineTo(...P(-6.6, -27)); g.closePath(); g.fill();
      g.fillStyle = suit; g.beginPath(); g.moveTo(...P(2.6, -46)); g.lineTo(...P(6.6, -45)); g.lineTo(...P(5.6, -26)); g.lineTo(...P(4.2, -26)); g.closePath(); g.fill();
      stroke([P(-6.4, -30), P(6.2, -30)], 2.2, A.mix(suit, '#000000', .2));
      // cabeça
      const hd = P(1.6, -54.5); g.fillStyle = A.mix('#2d3440', '#05070a', dark); g.beginPath(); g.ellipse(hd[0], hd[1], 7.1, 7.9, 0, 0, TAU); g.fill();
      g.fillStyle = A.mix('#454f5f', '#080a0e', dark); g.beginPath(); g.ellipse(hd[0] + f * 1.7, hd[1] + 3.6, 5, 3.9, 0, 0, TAU); g.fill();
      g.strokeStyle = A.rgba(rim, .6); g.lineWidth = 1.2; g.beginPath(); g.ellipse(hd[0], hd[1], 6.9, 7.7, 0, f > 0 ? Math.PI * 1.02 : Math.PI * 1.35, f > 0 ? Math.PI * 1.65 : Math.PI * 1.98); g.stroke();
      g.fillStyle = '#0a0d12'; A.round(g, hd[0] + (f > 0 ? -1.6 : -7.4), hd[1] - 3.6, 9, 5.6, 2.6); g.fill(); g.fillStyle = A.mix(glow, '#ffffff', .35); A.round(g, hd[0] + (f > 0 ? .6 : -6.9), hd[1] - 2.6, 6.3, 3.5, 1.7); g.fill(); A.light(g, hd[0] + f * 4, hd[1] - 1, 13, glow, .6);
      // gola do cachecol
      stroke([P(-4.6, -47.2), P(1, -45.6), P(6, -47)], 5.2, A.mix(accent, '#101319', dark));
      // braço da frente + modulador
      const a1 = U.lerp(moving ? Math.sin(this.ph) * .5 + .25 : .3, 1.42, this.aim), a2 = U.lerp(1.25, 1.55, this.aim), kick = (p.kick || 0) * 3;
      const arm = limb(1 - kick * .4, -42.5, a1, 9, a2, 9.5 - kick); stroke(arm, 5.6, ivory); stroke([arm[1], arm[2]], 1.4, shade);
      const h = arm[2], ax = arm[2][0] - arm[1][0], ay = arm[2][1] - arm[1][1], an = Math.atan2(ay, ax);
      g.save(); g.translate(h[0], h[1]); g.rotate(an); g.fillStyle = '#171c25'; A.round(g, -3, -3.4, 17, 6.8, 2.4); g.fill(); g.fillStyle = glow; A.round(g, 1, -1.7, 8.5, 3.4, 1.6); g.fill(); g.fillStyle = '#d3b680'; g.fillRect(11, -3.8, 2.6, 7.6); g.restore();
      this.muzzle = [h[0] + Math.cos(an) * 15, h[1] + Math.sin(an) * 15];
      A.light(g, h[0] + Math.cos(an) * 6, h[1] + Math.sin(an) * 6, 13 + (p.charge || 0) * 24, glow, .5 + (p.charge || 0) * .4);
      if (p.shield > 0) { g.strokeStyle = A.rgba('#bfe6f5', .22 + .12 * Math.sin(t * 5)); g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * TAU / 6 + t * .5; g.lineTo(cx + Math.cos(a) * 34, p.y + p.h / 2 + Math.sin(a) * 40); } g.stroke(); A.light(g, cx, p.y + p.h / 2, 52, '#8cc4f2', .2); }
    }
  }

  // ---------- íons e cristais ----------
  const sign = (g, s, x, y, size, color) => { g.strokeStyle = color; g.lineWidth = size * .26; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - size / 2, y); g.lineTo(x + size / 2, y); if (s === '+') { g.moveTo(x, y - size / 2); g.lineTo(x, y + size / 2); } g.stroke(); };
  const Foes = {
    cation(g, e, t, k) {
      const x = e.x + e.w / 2, y = e.y + e.h / 2 + Math.sin(t * 3 + e.seed) * 2, c = U.modeColor.proton;
      A.light(g, x, y, 46, c, .42);
      for (let i = 0; i < 2; i++) { g.save(); g.translate(x, y); g.rotate((i ? -1 : 1) * (.5 + Math.sin(t * .8 + e.seed) * .12)); g.strokeStyle = A.rgba('#f7c4b6', .75); g.lineWidth = 1.7; for (let s = 0; s < 3; s++) { const a = t * (1.4 + i * .5) + s * 2.09; g.beginPath(); g.ellipse(0, 0, 24, 9.5, 0, a, a + 1.25); g.stroke(); } g.restore(); }
      A.sphere(g, x, y, 13.5, c); sign(g, '+', x + k.look * 2.5, y, 10.5, '#fff6ee');
    },
    anion(g, e, t, k) {
      const x = e.x + e.w / 2, y = e.y + e.h / 2, c = U.modeColor.electron;
      A.light(g, x, y, 60, c, .5);
      A.sphere(g, x, y, 12.5, c); sign(g, '−', x + k.look * 2.5, y, 10.5, '#f3faff');
      for (let i = 0; i < 5; i++) { const a = t * 3.1 + i * 1.2566 + e.seed, r = 21 + Math.sin(t * 2 + i) * 2.5, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r * .72; g.strokeStyle = A.rgba(c, .28); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r, r * .72, 0, a - .7, a); g.stroke(); g.fillStyle = '#e4f3ff'; g.beginPath(); g.arc(ex, ey, 2.7, 0, TAU); g.fill(); }
      if (e.shoot < .4) A.light(g, x, y, 34 * (1 - e.shoot / .4) + 10, '#e4f3ff', .7);
    },
    crystal(g, e, t) {
      const x = e.x + e.w / 2, y = e.y + e.h / 2, s = 13.5, ry = t * .9 + e.seed, rx = .55;
      A.light(g, x, y, 52, '#e9dcbf', .26);
      const pt = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1]) { const X = a * Math.cos(ry) + d * Math.sin(ry), Z = -a * Math.sin(ry) + d * Math.cos(ry), Y = b * Math.cos(rx) - Z * Math.sin(rx); pt.push([x + X * s, y - Y * s, b * Math.sin(rx) + Z * Math.cos(rx), (a + b + d + 3) / 2 % 2]); }
      g.lineWidth = 2; for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) { const p = pt[i], q = pt[i | b]; g.strokeStyle = A.rgba('#efe6d2', .3 + (p[2] + q[2]) * .1); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
      pt.sort((a, b) => a[2] - b[2]).forEach(p => A.sphere(g, p[0], p[1], p[3] ? 7.6 : 5.6, p[3] ? '#b8c9bb' : '#cbb6e6'));
      if (e.charge > 0) A.light(g, x, y, 40, '#fff1cf', .5);
    }
  };

  // ---------- chefes ----------
  const Bosses = {
    // Núcleo de prótons e nêutrons com camadas eletrônicas desgovernadas.
    a5(g, b, t, col) {
      const x = b.x + b.w / 2, y = b.y + b.h / 2;
      A.light(g, x, y, 230, col, .6);
      const shell = (r, tilt, spd, n, back) => { g.save(); g.translate(x, y); g.rotate(tilt + Math.sin(t * .5 + r) * .16); g.lineWidth = back ? 1.6 : 2.6; g.strokeStyle = A.rgba(A.mix(col, '#ffffff', .4), back ? .28 : .8); g.beginPath(); g.ellipse(0, 0, r, r * .34, 0, back ? Math.PI : 0, back ? TAU : Math.PI); g.stroke(); for (let i = 0; i < n; i++) { const a = (t * spd + i * TAU / n) % TAU; if ((a > Math.PI) !== back) continue; const ex = Math.cos(a) * r, ey = Math.sin(a) * r * .34; A.light(g, ex, ey, 17, '#dff0ff', .8); A.sphere(g, ex, ey, back ? 4.4 : 6, U.modeColor.electron); } g.restore(); };
      const shells = [[74, .25, 2.1, 2], [96, -.75, -1.7, 4], [122, 1.15, 1.3, 5]];
      shells.forEach(s => shell(...s, true));
      const rng = U.seeded(11); const ps = Array.from({length:26}, (_, i) => { const u = rng() * 2 - 1, a = rng() * TAU + t * .55, r = 30 * Math.cbrt((i + 4) / 30), q = Math.sqrt(1 - u * u); return [Math.cos(a) * q * r + Math.sin(t * 9 + i * 2) * 1.4, u * r + Math.cos(t * 8 + i) * 1.4, Math.sin(a) * q * r, i % 2]; }).sort((p, q) => p[2] - q[2]);
      for (const p of ps) A.sphere(g, x + p[0], y + p[1], 11.5, b.hitFlash > 0 ? '#ffffff' : p[3] ? '#d97a66' : '#8b95a8');
      shells.forEach(s => shell(...s, false));
    },
    // Coração de reator: metade fornalha, metade gelo.
    t5(g, b, t, col) {
      const x = b.x + b.w / 2, y = b.y + b.h / 2, beat = 1 + Math.max(0, Math.sin(t * 3.4)) ** 6 * .07, R = 62 * beat;
      A.light(g, x + 46, y, 190, '#ff8a3c', .55); A.light(g, x - 46, y, 190, '#8fd2ee', .5);
      for (let i = 0; i < 9; i++) { const a = Math.PI * .56 + i * .26 + Math.sin(t + i) * .03, l = 92 + (i * 37 % 40) + Math.sin(t * 1.3 + i * 2) * 5, w = .085; g.fillStyle = A.rgba(i % 2 ? '#d6f1fb' : '#8cc7e2', .88); A.line(g, [[x + Math.cos(a - w) * R * .8, y + Math.sin(a - w) * R * .8], [x + Math.cos(a) * l, y + Math.sin(a) * l], [x + Math.cos(a + w) * R * .8, y + Math.sin(a + w) * R * .8]], true); g.fill(); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1; A.line(g, [[x + Math.cos(a) * R * .8, y + Math.sin(a) * R * .8], [x + Math.cos(a) * l, y + Math.sin(a) * l]]); g.stroke(); }
      for (let i = 0; i < 8; i++) { const a = -Math.PI * .44 + i * .26, l = 88 + Math.sin(t * 7 + i * 1.7) * 16 + (i * 29 % 26), d = g.createLinearGradient(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l); d.addColorStop(.4, '#ffcf7a'); d.addColorStop(1, 'rgba(255,90,40,0)'); g.fillStyle = d; g.beginPath(); g.moveTo(x + Math.cos(a - .15) * R * .85, y + Math.sin(a - .15) * R * .85); g.quadraticCurveTo(x + Math.cos(a - .05) * l * .8, y + Math.sin(a - .05) * l * .8, x + Math.cos(a) * l, y + Math.sin(a) * l); g.quadraticCurveTo(x + Math.cos(a + .1) * l * .7, y + Math.sin(a + .1) * l * .7, x + Math.cos(a + .15) * R * .85, y + Math.sin(a + .15) * R * .85); g.fill(); }
      const d = g.createLinearGradient(x - R, 0, x + R, 0); d.addColorStop(0, '#3b6a82'); d.addColorStop(.47, '#1b2027'); d.addColorStop(.53, '#2a1812'); d.addColorStop(1, '#a24a22'); g.fillStyle = b.hitFlash > 0 ? '#ffffff' : d; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + Math.PI / 6; g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } g.closePath(); g.fill(); g.lineWidth = 4; g.strokeStyle = '#c9a56b'; g.stroke();
      g.strokeStyle = 'rgba(255,235,205,.35)'; g.lineWidth = 1.5; for (const k of [.8, .6]) { g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * TAU / 6 + Math.PI / 6 + t * (k > .7 ? .3 : -.5); g.lineTo(x + Math.cos(a) * R * k, y + Math.sin(a) * R * k); } g.stroke(); }
      A.sphere(g, x, y, 21, col); A.light(g, x, y, 62 * beat, col, .9);
    },
    // Fulereno vivo em torno de um núcleo radioativo.
    c5(g, b, t, col) {
      const x = b.x + b.w / 2, y = b.y + b.h / 2, R = 80 + Math.sin(t * 2.2) * 3, ry = t * .55, rx = Math.sin(t * .37) * .6, open = b.hitFlash > 0 ? 1.1 : 1;
      A.light(g, x, y, 240, col, .5);
      const F = A.fullerene, pt = F.pos.map((p, i) => { const X = p[0]*Math.cos(ry) + p[2]*Math.sin(ry), Z = -p[0]*Math.sin(ry) + p[2]*Math.cos(ry), Y = p[1]*Math.cos(rx) - Z*Math.sin(rx), z = p[1]*Math.sin(rx) + Z*Math.cos(rx), r = R * open * (1 + .05 * Math.sin(t * 5 + i * 1.7)); return [x + X * r, y + Y * r, z]; });
      const side = front => { for (const [i, j] of F.bonds) { const z = pt[i][2] + pt[j][2]; if ((z > 0) !== front) continue; g.strokeStyle = front ? A.mix('#59616c', '#e8edf0', U.clamp(z * .35, 0, .8)) : 'rgba(120,132,140,.36)'; g.lineWidth = front ? 4.4 : 2; g.beginPath(); g.moveTo(pt[i][0], pt[i][1]); g.lineTo(pt[j][0], pt[j][1]); g.stroke(); } pt.forEach(p => { if ((p[2] > 0) === front) A.sphere(g, p[0], p[1], front ? 6.4 : 3.8, b.hitFlash > 0 ? '#ffffff' : front ? '#6b737e' : '#3b424b'); }); };
      side(false); A.sphere(g, x, y, 27 + Math.sin(t * 6) * 1.6, col); A.light(g, x, y, 96, col, 1);
      g.save(); g.translate(x, y); g.rotate(t * .8); g.fillStyle = 'rgba(12,14,18,.82)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, 18, i * TAU / 3, i * TAU / 3 + 1.05); g.arc(0, 0, 6, i * TAU / 3 + 1.05, i * TAU / 3, true); g.fill(); } g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.fill(); g.restore();
      side(true);
    }
  };

  // ---------- objetos ----------
  const Props = {
    terminal(g, k, t, pal, near) {
      const x = k.x + k.w / 2, y = k.y + k.h, on = k.solved, c = on ? '#b9d6a8' : pal.second, float = Math.sin(t * 1.4 + k.index) * 2;
      A.light(g, x, y - 66, near && !on ? 118 : 86, c, on ? .3 : .42 + .1 * Math.sin(t * 2.4));
      const d = g.createLinearGradient(x - 24, 0, x + 24, 0); d.addColorStop(0, '#0e131b'); d.addColorStop(.3, '#4a5563'); d.addColorStop(.55, '#232b37'); d.addColorStop(1, '#0a0e14');
      g.fillStyle = d; A.line(g, [[x - 13, y - 38], [x + 13, y - 38], [x + 20, y - 4], [x + 25, y], [x - 25, y], [x - 20, y - 4]], true); g.fill();
      g.fillStyle = '#c9a56b'; A.round(g, x - 24, y - 45, 48, 7, 3); g.fill(); g.fillStyle = 'rgba(255,240,210,.6)'; g.fillRect(x - 21, y - 44.5, 42, 1.2);
      g.fillStyle = A.rgba(c, .9); for (let i = 0; i < 3; i++) { g.globalAlpha = on || i === Math.floor(t * 2) % 3 ? 1 : .28; g.fillRect(x - 9 + i * 7, y - 26, 4, 2.4); } g.globalAlpha = 1;
      A.drawMol(g, A.mol(k.mol), x, y - 74 + float, k.molScale, t * .7, .35);
      g.fillStyle = 'rgba(205,228,242,.09)'; g.strokeStyle = 'rgba(222,236,246,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 21, y - 45); g.lineTo(x - 21, y - 80); g.arc(x, y - 80, 21, Math.PI, 0); g.lineTo(x + 21, y - 45); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 80, 16.5, Math.PI * 1.08, Math.PI * 1.36); g.stroke(); g.fillStyle = '#c9a56b'; g.beginPath(); g.arc(x, y - 103, 2.8, 0, TAU); g.fill();
    },
    gate(g, k, t, pal) {
      const {x, w} = k, y0 = k.top, y1 = k.y + k.h, lift = U.ease(k.anim) * (y1 - y0 + 20), base = A.mix(pal.ground, '#8a97a8', .16);
      g.save(); g.beginPath(); g.rect(x - 22, y0, w + 44, y1 - y0); g.clip();
      g.translate(0, -lift);
      const d = g.createLinearGradient(x, 0, x + w, 0); d.addColorStop(0, '#0a0e14'); d.addColorStop(.25, A.mix(base, '#ffffff', .22)); d.addColorStop(.6, base); d.addColorStop(1, '#0a0e14'); g.fillStyle = d; g.fillRect(x, y0, w, y1 - y0);
      for (let y = y1 - 74; y > y0 - 74; y -= 74) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x, y, w, 3); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x, y + 3, w, 1); g.strokeStyle = A.rgba(pal.accent, .22); g.lineWidth = 1.4; A.line(g, [[x + 6, y + 16], [x + w / 2, y + 30], [x + w - 6, y + 16]]); g.stroke(); }
      const cy = y1 - 92, c = pal.second; A.light(g, x + w / 2, cy, 66, c, .5 + .15 * Math.sin(t * 2)); g.fillStyle = '#10151d'; g.strokeStyle = '#c9a56b'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.lineTo(x + w / 2 + Math.cos(a) * 17, cy + Math.sin(a) * 17); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = c; g.font = `600 14px ${U.font}`; g.textAlign = 'center'; g.fillText(k.index + 1, x + w / 2, cy + 5);
      g.restore();
      for (const px of [x - 17, x + w + 3]) { const e = g.createLinearGradient(px, 0, px + 14, 0); e.addColorStop(0, '#0b0f16'); e.addColorStop(.35, A.mix(base, '#ffffff', .2)); e.addColorStop(1, '#080b10'); g.fillStyle = e; g.fillRect(px, y0, 14, y1 - y0); g.fillStyle = '#c9a56b'; g.fillRect(px - 2, y1 - 8, 18, 8); }
    },
    exit(g, k, t, pal, ready) {
      const x = k.x + k.w / 2, y = k.y + k.h, c = ready ? '#ffe9bd' : pal.haze, w = 74, h = 138;
      A.light(g, x, y - 70, ready ? 210 : 110, ready ? '#f3d08d' : pal.haze, ready ? .85 : .4);
      const d = g.createLinearGradient(0, y - h, 0, y); d.addColorStop(0, A.rgba(c, ready ? .95 : .2)); d.addColorStop(1, A.rgba(c, ready ? .4 : .05)); g.fillStyle = d; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y); g.fill();
      if (!ready) { g.strokeStyle = 'rgba(210,220,230,.2)'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * 13, y); g.lineTo(x + i * 13, y - h + 12); g.stroke(); } }
      g.lineWidth = 9; g.strokeStyle = A.mix(pal.ground, '#ffffff', .12); g.beginPath(); g.moveTo(x - w / 2 - 4, y); g.lineTo(x - w / 2 - 4, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2 + 4, Math.PI, 0); g.lineTo(x + w / 2 + 4, y); g.stroke(); g.lineWidth = 1.6; g.strokeStyle = '#c9a56b'; g.stroke();
    },
    core(g, x, y, t, c, k = 1) { A.light(g, x, y, 62 * k, c, .95); for (let i = 0; i < 3; i++) { g.save(); g.translate(x, y); g.rotate(i * 1.047 + t * .5); g.strokeStyle = A.rgba(A.mix(c, '#ffffff', .5), .8); g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, 20 * k, 7 * k, 0, 0, TAU); g.stroke(); g.restore(); } A.sphere(g, x, y, 7.5 * k, c); },
    token(g, k, t, pal, known) {
      const x = k.x, y = k.y + Math.sin(t * 2 + k.x) * 4, c = known ? '#8d9aa8' : pal.second;
      A.light(g, x, y, 40, c, known ? .22 : .6); g.save(); g.translate(x, y); g.transform(.9 + .1 * Math.cos(t * 1.3 + k.x), Math.sin(t * 1.3 + k.x) * .06, 0, 1, 0, 0);
      const d = g.createLinearGradient(-15, -18, 15, 18); d.addColorStop(0, A.mix(c, '#141922', .34)); d.addColorStop(1, A.mix(c, '#141922', .78)); g.fillStyle = d; A.round(g, -15, -18, 30, 36, 4); g.fill(); g.strokeStyle = A.rgba(A.mix(c, '#ffffff', .5), .9); g.lineWidth = 1.4; g.stroke();
      g.fillStyle = '#fdf8ec'; g.textAlign = 'center'; g.font = `600 16px ${U.font}`; g.fillText(k.symbol, 0, 7); g.font = `500 8px ${U.font}`; g.fillText(k.z, 0, -9); g.restore();
    },
    pool(g, r, t, pal) {
      const c = pal.liquid; const d = g.createLinearGradient(0, r.y, 0, r.y + r.h); d.addColorStop(0, A.rgba(c, .8)); d.addColorStop(.3, A.rgba(A.mix(c, '#000000', .55), .9)); d.addColorStop(1, A.mix(c, '#000000', .88)); g.fillStyle = d;
      g.beginPath(); g.moveTo(r.x, r.y + 200); for (let x = r.x; x <= r.x + r.w; x += 14) g.lineTo(x, r.y + 5 + Math.sin(x * .035 + t * 1.8) * 3 + Math.sin(x * .09 - t * 2.6) * 1.6); g.lineTo(r.x + r.w, r.y + 200); g.fill();
      g.strokeStyle = A.mix(c, '#ffffff', .55); g.lineWidth = 1.8; g.beginPath(); for (let x = r.x; x <= r.x + r.w; x += 14) g.lineTo(x, r.y + 5 + Math.sin(x * .035 + t * 1.8) * 3 + Math.sin(x * .09 - t * 2.6) * 1.6); g.stroke();
      for (let x = r.x + 60; x < r.x + r.w; x += 150) A.light(g, x, r.y + 4, 105, c, .34);
      for (let i = 0; i < r.w / 46; i++) { const q = (t * .5 + i * .37) % 1, bx = r.x + 16 + (i * 73.7) % (r.w - 32); g.globalAlpha = 1 - q; g.strokeStyle = A.mix(c, '#ffffff', .6); g.lineWidth = 1.2; g.beginPath(); g.arc(bx, r.y + 42 - q * 40, 2 + i % 3 * 1.4, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    },
    jet(g, h, t, pal, year) {
      const x = h.x + h.w / 2, y = h.y + h.h, on = h.on, warn = h.warn; g.fillStyle = '#0c1017'; A.round(g, h.x - 7, y - 9, h.w + 14, 10, 3); g.fill(); g.fillStyle = '#c9a56b'; g.fillRect(h.x - 4, y - 10, h.w + 8, 2);
      if (warn) A.light(g, x, y - 8, 26 + 9 * Math.sin(t * 26), pal.liquid, .85);
      if (!on) return; A.light(g, x, y - h.h * .5, h.h * .66, pal.liquid, .7);
      if (year === 1) { for (let k = 0; k < 3; k++) { g.strokeStyle = k ? A.rgba(pal.liquid, .75) : '#f0f3ff'; g.lineWidth = k ? 4 - k : 2; g.beginPath(); g.moveTo(x, y - 8); for (let q = y - 24; q > h.y; q -= 17) g.lineTo(x + (Math.random() - .5) * h.w * .95, q); g.stroke(); } }
      else for (let i = 0; i < 9; i++) { const q = (t * 2.6 + i / 9) % 1, r = h.w * (.3 + q * .5); g.globalAlpha = (1 - q) * .75; g.fillStyle = q < .35 ? A.mix(pal.liquid, '#ffffff', .6) : pal.liquid; g.beginPath(); g.ellipse(x + Math.sin(t * 9 + i * 2) * 5 * q, y - 8 - q * (h.h - 12), r, r * 1.6, 0, 0, TAU); g.fill(); } g.globalAlpha = 1;
    }
  };
  C.Actors = {Agent, Foes, Bosses, Props, Chain};
})();
