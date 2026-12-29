// Cenários dos três setores. Tudo é pintado uma vez em telas auxiliares;
// durante o jogo cada camada custa só um drawImage.
(function(){
  const C = window.ChemCore = window.ChemCore || {}, U = C.Utils, A = C.Art;
  const VW = 1120, VH = 630;

  const PALETTE = {
    1:{top:'#060a13', mid:'#13233a', haze:'#3a6088', light:'#cfe8f8', accent:'#9ec9e6', second:'#f3c977', ground:'#1a2534', groundLow:'#070b12', liquid:'#7a8cf0'},
    2:{top:'#0c0706', mid:'#381b13', haze:'#93502c', light:'#ffdcae', accent:'#e3a06c', second:'#93c4b6', ground:'#2c1e19', groundLow:'#0c0706', liquid:'#ff9a48'},
    3:{top:'#060a08', mid:'#15281e', haze:'#527a55', light:'#ebf4cd', accent:'#b9d08f', second:'#dfa35c', ground:'#1d2620', groundLow:'#070a08', liquid:'#a6d65a'}
  };

  class Scenery {
    constructor(year, scale = 1) {
      this.year = year; this.scale = scale; this.p = PALETTE[year];
      this.sky = this.layer(VW, VH, g => this.paintSky(g));
      this.far = this.layer(1700, VH, g => this['far' + year](g));
      this.mid = this.layer(1900, VH, g => this['mid' + year](g));
      this.near = this.layer(1500, VH, g => this['near' + year](g));
      this.fore = this.layer(1800, VH, g => this['fore' + year](g));
      this.shafts = this.layer(VW, VH, g => this.paintShafts(g));
      const r = U.seeded(year * 31);
      this.motes = Array.from({length:46}, () => ({x:r() * VW, y:r() * VH, z:.3 + r() * .9, s:r() * 6.28, v:4 + r() * 12}));
    }
    layer(w, h, paint) {
      const c = A.canvas(w * this.scale, h * this.scale), g = c.getContext('2d');
      g.scale(this.scale, this.scale); paint(g);
      return {c, w, h};
    }

    // ---------- desenho por quadro ----------
    back(g, cam, t, near = true) {
      g.drawImage(this.sky.c, 0, 0, VW, VH);
      this.strip(g, this.far, cam.x * .12, cam.y * .15);
      this.pulse(g, cam, t);
      this.strip(g, this.mid, cam.x * .3, cam.y * .35);
      g.globalAlpha = .55 + Math.sin(t * .23) * .2; g.drawImage(this.shafts.c, 0, 0, VW, VH); g.globalAlpha = 1;
      if (this.year === 2) { g.fillStyle = 'rgba(20,9,5,.3)'; g.fillRect(0, 0, VW, VH); }
      if (near) this.strip(g, this.near, cam.x * .55, cam.y * .6);
    }
    front(g, cam, t) {
      const p = this.p;
      g.fillStyle = p.light;
      for (const m of this.motes) {
        const x = ((m.x - cam.x * m.z * .6 + t * m.v) % VW + VW) % VW, y = ((m.y + Math.sin(t * .4 + m.s) * 14 - t * m.v * .35) % VH + VH) % VH;
        g.globalAlpha = .1 + .22 * m.z * (.5 + .5 * Math.sin(t * .9 + m.s)); const s = m.z * 2.1; g.fillRect(x, y, s, s);
      }
      g.globalAlpha = 1;
      this.strip(g, this.fore, cam.x * 1.28, cam.y * 1.2);
    }
    strip(g, l, x, y) { const o = -((x % l.w + l.w) % l.w); for (let k = o; k < VW; k += l.w) if (k + l.w > 0) g.drawImage(l.c, k, -y, l.w, l.h); }
    pulse(g, cam, t) {
      const p = this.p, x = ((820 - cam.x * .12) % 1700 + 1700) % 1700, y = 300 - cam.y * .15;
      for (const k of [x, x - 1700]) if (k > -420 && k < VW + 420) { A.light(g, k, y, 330 + Math.sin(t * .7) * 26, p.haze, .5); A.light(g, k, y, 120 + Math.sin(t * 1.9) * 12, p.light, .34); }
    }

    // ---------- comum ----------
    paintSky(g) {
      const p = this.p, d = g.createLinearGradient(0, 0, 0, VH);
      d.addColorStop(0, p.top); d.addColorStop(.45, p.mid); d.addColorStop(.86, A.mix(p.mid, p.haze, .42)); d.addColorStop(1, A.mix(p.mid, p.top, .5));
      g.fillStyle = d; g.fillRect(0, 0, VW, VH);
    }
    paintShafts(g) {
      g.globalCompositeOperation = 'lighter';
      const r = U.seeded(this.year * 77);
      for (let i = 0; i < 5; i++) {
        const x = 90 + i * 230 + r() * 80, w = 50 + r() * 80, d = g.createLinearGradient(0, 0, 0, VH * .92);
        d.addColorStop(0, A.rgba(this.p.light, .13)); d.addColorStop(1, A.rgba(this.p.light, 0));
        g.fillStyle = d; g.beginPath(); g.moveTo(x, -10); g.lineTo(x + w, -10); g.lineTo(x + w - 190, VH); g.lineTo(x - 330, VH); g.closePath(); g.fill();
      }
    }
    hazeOver(g, w, from, alpha) { const d = g.createLinearGradient(0, from, 0, VH); d.addColorStop(0, A.rgba(this.p.haze, 0)); d.addColorStop(1, A.rgba(this.p.haze, alpha)); g.globalCompositeOperation = 'source-atop'; g.fillStyle = d; g.fillRect(0, 0, w, VH); g.globalCompositeOperation = 'source-over'; }
    metal(g, x, w, base, light = .35) { const d = g.createLinearGradient(x, 0, x + w, 0); d.addColorStop(0, A.mix(base, '#000000', .55)); d.addColorStop(.2, A.mix(base, this.p.light, light)); d.addColorStop(.36, base); d.addColorStop(.8, A.mix(base, '#000000', .5)); d.addColorStop(1, A.mix(base, this.p.haze, .3)); return d; }

    // ---------- Setor Atômico: o anel do acelerador e os tubos de descarga ----------
    far1(g) {
      const p = this.p, col = A.mix(p.mid, p.haze, .34), cx = 820, cy = 300;
      g.fillStyle = A.mix(p.mid, p.haze, .16);
      for (let i = 0; i < 9; i++) { const x = i * 190 + 10; g.beginPath(); g.moveTo(x, VH); g.lineTo(x, 150); g.quadraticCurveTo(x + 8, 20, x + 95, -30); g.lineTo(x + 110, -30); g.quadraticCurveTo(x + 30, 30, x + 26, 150); g.lineTo(x + 26, VH); g.fill(); }
      for (const [r, w, seg, k] of [[318, 34, 24, .2], [270, 26, 24, .42], [226, 40, 16, .3], [172, 16, 32, .6], [138, 30, 12, .36], [92, 10, 24, .75]]) {
        for (let i = 0; i < seg; i++) {
          const a = i / seg * Math.PI * 2 + .02, b = (i + 1) / seg * Math.PI * 2 - .02, lit = .5 - .5 * Math.sin((a + b) / 2);
          g.strokeStyle = A.mix(col, p.light, k * .42 * lit + .02); g.lineWidth = w; g.beginPath(); g.arc(cx, cy, r, a, b); g.stroke();
          g.strokeStyle = A.rgba(p.light, .1 + .16 * lit); g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r - w / 2 + 1, a, b); g.stroke();
        }
      }
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = this.metal(g, 100, 235, col, .3); g.fillRect(104, -9, 232, 18); g.fillStyle = A.rgba(p.second, .55); for (let k = 0; k < 6; k++) g.fillRect(128 + k * 34, -2, 9, 3); g.restore(); }
      this.hazeOver(g, 1700, 180, .5);
    }
    mid1(g) {
      const p = this.p, tubes = ['#f28fae', '#ffd28c', '#ff8d63', '#93b9ff', '#ffc94f', '#b9a0ff'];
      const lines = [[.18, .42, .5, .9], [.2, .55, .62, .7], [.6, .66, .72, .8, .86], [.12, .3, .52, .58], [.6, .62], [.1, .22, .34, .5, .7]];
      g.fillStyle = A.mix(p.mid, '#000000', .42); g.fillRect(0, 470, 1900, 12); g.fillRect(0, 60, 1900, 16);
      g.strokeStyle = A.rgba(p.light, .16); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 470); g.lineTo(1900, 470); g.stroke();
      for (let x = 0; x < 1900; x += 38) { g.fillStyle = A.mix(p.mid, '#000000', .4); g.fillRect(x, 430, 2, 40); } g.fillRect(0, 428, 1900, 3);
      for (let i = 0; i < 6; i++) {
        const x = 120 + i * 316, c = tubes[i], w = 46, y0 = 118, y1 = 402;
        g.fillStyle = A.mix(p.mid, '#000000', .35); g.fillRect(x - 11, 70, w + 22, 48); g.fillRect(x - 11, y1, w + 22, 70);
        A.light(g, x + w / 2, 262, 190, c, .5);
        const d = g.createLinearGradient(x, 0, x + w, 0); d.addColorStop(0, A.rgba(c, .16)); d.addColorStop(.5, A.rgba(A.mix(c, '#ffffff', .5), .72)); d.addColorStop(1, A.rgba(c, .16));
        g.fillStyle = d; A.round(g, x, y0, w, y1 - y0, 22); g.fill();
        g.strokeStyle = 'rgba(225,238,248,.42)'; g.lineWidth = 1.6; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.3)'; A.round(g, x + 7, y0 + 18, 4, y1 - y0 - 46, 2); g.fill();
        g.fillStyle = '#0a0f18'; g.fillRect(x - 4, y1 + 18, w + 8, 20);
        for (const f of lines[i]) { g.fillStyle = A.rgba(c, .95); g.fillRect(x - 2 + f * (w + 2), y1 + 20, 1.6, 16); }
      }
      this.hazeOver(g, 1900, 300, .34);
    }
    near1(g) {
      const p = this.p, base = A.mix(p.top, p.mid, .55);
      for (const x of [130, 880]) {
        g.fillStyle = this.metal(g, x, 74, base, .16); g.fillRect(x, -10, 74, VH + 20);
        for (let y = 20; y < VH; y += 86) { g.fillStyle = this.metal(g, x - 9, 92, A.mix(base, '#000000', .15), .22); g.fillRect(x - 9, y, 92, 15); g.fillStyle = A.rgba(p.light, .2); g.fillRect(x - 9, y, 92, 1); }
        g.fillStyle = A.rgba(p.accent, .8); g.fillRect(x + 33, 150, 3, 120); A.light(g, x + 34, 210, 70, p.accent, .42);
      }
      g.strokeStyle = A.mix(p.top, '#000000', .2); for (let k = 0; k < 6; k++) { g.lineWidth = 4 + k % 3 * 2; g.beginPath(); g.moveTo(-10, 40 + k * 11); for (const [a, b] of [[130, 880], [954, 1500]]) { g.lineTo(a, 40 + k * 9); g.quadraticCurveTo((a + b) / 2, 150 + k * 17, b, 40 + k * 11); } g.stroke(); }
    }
    // Primeiro plano só nas bordas: nunca cobre a área de jogo.
    fore1(g) {
      const c = '#03060b';
      g.strokeStyle = c; for (const [w, a, b] of [[11, 70, 96], [6, 40, 150], [4, 20, 118]]) { g.lineWidth = w; g.beginPath(); g.moveTo(-10, 6); for (let x = 0; x < 1800; x += 600) g.quadraticCurveTo(x + 300, a + b * .5, x + 600, 6); g.stroke(); }
      g.fillStyle = c; for (const x of [0, 600, 1200, 1794]) { g.fillRect(x - 26, -10, 52, 34); g.fillRect(x - 15, 20, 30, 16); }
    }
    // ---------- Setor Termodinâmico: casa de caldeiras e alambiques de cobre ----------
    far2(g) {
      const p = this.p, wall = A.mix(p.mid, p.haze, .14);
      g.fillStyle = wall; g.fillRect(0, 60, 1700, VH);
      for (let i = 0; i < 7; i++) {
        const x = 30 + i * 243, big = i === 3, w = big ? 210 : 128, y = big ? 90 : 170, cx = x + 80;
        const d = g.createLinearGradient(0, y, 0, y + 330); d.addColorStop(0, A.mix(p.haze, p.light, .55)); d.addColorStop(.5, p.haze); d.addColorStop(1, A.mix(p.haze, p.mid, .7));
        g.fillStyle = d; g.beginPath(); g.moveTo(cx - w / 2, y + 330); g.lineTo(cx - w / 2, y + w / 2); g.arc(cx, y + w / 2, w / 2, Math.PI, 0); g.lineTo(cx + w / 2, y + 330); g.fill();
        g.strokeStyle = A.mix(p.mid, '#000000', .3); g.lineWidth = 4; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(cx + k * w / 4, y); g.lineTo(cx + k * w / 4, y + 330); g.stroke(); } for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(cx - w / 2, y + k * 66); g.lineTo(cx + w / 2, y + k * 66); g.stroke(); }
        g.lineWidth = 9; g.beginPath(); g.moveTo(cx - w / 2, y + 330); g.lineTo(cx - w / 2, y + w / 2); g.arc(cx, y + w / 2, w / 2, Math.PI, 0); g.lineTo(cx + w / 2, y + 330); g.stroke();
      }
      g.fillStyle = A.mix(p.mid, '#000000', .25); g.fillRect(0, 470, 1700, 200);
      for (let x = 0; x < 1700; x += 243) { g.fillStyle = A.mix(p.mid, '#000000', .18); g.fillRect(x - 14, 0, 30, VH); g.fillStyle = A.rgba(p.light, .1); g.fillRect(x + 14, 0, 2, VH); }
      this.hazeOver(g, 1700, 210, .44);
    }
    still(g, x, y, s, copper) {
      // alambique: caldeira, capitel e pescoço de cisne
      const w = 150 * s, body = this.metal(g, x - w / 2, w, copper, .62);
      g.fillStyle = body;
      g.beginPath(); g.moveTo(x - w * .5, y); g.bezierCurveTo(x - w * .62, y - 70 * s, x - w * .46, y - 128 * s, x - w * .17, y - 150 * s); g.lineTo(x + w * .17, y - 150 * s); g.bezierCurveTo(x + w * .46, y - 128 * s, x + w * .62, y - 70 * s, x + w * .5, y); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x - w * .14, y - 150 * s); g.bezierCurveTo(x - w * .4, y - 196 * s, x - w * .24, y - 240 * s, x, y - 246 * s); g.bezierCurveTo(x + w * .24, y - 240 * s, x + w * .4, y - 196 * s, x + w * .14, y - 150 * s); g.fill();
      g.strokeStyle = body; g.lineWidth = 20 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 238 * s); g.bezierCurveTo(x + 8 * s, y - 320 * s, x + 130 * s, y - 320 * s, x + 158 * s, y - 214 * s); g.lineTo(x + 176 * s, y - 90 * s); g.stroke();
      g.strokeStyle = 'rgba(255,226,190,.4)'; g.lineWidth = 2.5 * s; g.beginPath(); g.moveTo(x - 5 * s, y - 240 * s); g.bezierCurveTo(x + 4 * s, y - 330 * s, x + 126 * s, y - 330 * s, x + 154 * s, y - 218 * s); g.stroke();
      for (const k of [18, 86, 150]) { const hw = k === 150 ? w * .2 : w * (k === 18 ? .545 : .5); g.fillStyle = A.mix(copper, '#1a0d08', .55); g.fillRect(x - hw, y - k * s, hw * 2, 8 * s); g.fillStyle = 'rgba(255,220,180,.35)'; for (let q = -hw + 6; q < hw - 2; q += 15 * s) { g.beginPath(); g.arc(x + q, y - (k - 4) * s, 1.7 * s, 0, 7); g.fill(); } }
      g.fillStyle = 'rgba(255,238,214,.34)'; g.beginPath(); g.ellipse(x - w * .27, y - 84 * s, 7 * s, 34 * s, .18, 0, 7); g.fill();
      A.gauge(g, x + w * .12, y - 56 * s, 17 * s, .62, {ticks:5});
    }
    mid2(g) {
      const p = this.p, copper = '#a8603a';
      g.strokeStyle = this.metal(g, 0, 40, '#6d4430', .3); for (const [y, w] of [[96, 20], [130, 10]]) { g.strokeStyle = A.mix('#7c4c33', p.mid, .3); g.lineWidth = w; g.beginPath(); g.moveTo(0, y); g.lineTo(1900, y); g.stroke(); g.strokeStyle = 'rgba(255,214,170,.2)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y - w * .28); g.lineTo(1900, y - w * .28); g.stroke(); for (let x = 60; x < 1900; x += 190) { g.fillStyle = A.mix('#7c4c33', '#000000', .3); g.fillRect(x, y - w * .8, 12, w * 1.6); } }
      this.still(g, 230, 474, 1.05, copper); this.still(g, 880, 474, 1.3, A.mix(copper, '#c98a5a', .3)); this.still(g, 1510, 474, .92, copper);
      for (const x of [560, 1240]) { g.fillStyle = this.metal(g, x - 62, 124, '#4a3026', .3); A.round(g, x - 62, 214, 124, 262, 14); g.fill(); g.fillStyle = '#1a0c07'; A.round(g, x - 38, 356, 76, 72, 38); g.fill(); A.light(g, x, 398, 110, '#ff8a3c', .85); g.fillStyle = '#ffb765'; g.beginPath(); g.moveTo(x - 26, 424); g.quadraticCurveTo(x - 20, 386, x - 6, 400); g.quadraticCurveTo(x, 366, x + 9, 396); g.quadraticCurveTo(x + 22, 384, x + 26, 424); g.fill(); g.strokeStyle = '#1a0c07'; g.lineWidth = 4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * 14, 358); g.lineTo(x + k * 14, 428); g.stroke(); } A.gauge(g, x, 268, 24, .48); }
      g.fillStyle = A.mix(p.mid, '#000000', .5); g.fillRect(0, 472, 1900, 170); g.fillStyle = A.rgba(p.light, .18); g.fillRect(0, 472, 1900, 1.5);
      this.hazeOver(g, 1900, 330, .3);
    }
    wheel(g, x, y, r, c) { g.strokeStyle = c; g.lineWidth = r * .17; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineWidth = r * .1; for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } g.fillStyle = c; g.beginPath(); g.arc(x, y, r * .2, 0, 7); g.fill(); }
    near2(g) {
      const base = '#2a1811';
      for (const [x, w] of [[150, 44], [214, 26], [870, 58], [1180, 22]]) { g.fillStyle = this.metal(g, x, w, base, .3); g.fillRect(x, -10, w, VH + 20); for (let y = 70; y < VH; y += 176) { g.fillStyle = this.metal(g, x - 7, w + 14, A.mix(base, '#000000', .2), .34); g.fillRect(x - 7, y, w + 14, 17); } }
      this.wheel(g, 172, 330, 34, '#6d2d1c'); this.wheel(g, 899, 250, 40, '#6d2d1c');
      g.strokeStyle = '#1a0f0a'; g.lineWidth = 3; for (const x of [420, 1010, 1330]) for (let y = 0; y < 170 + (x % 90); y += 13) { g.beginPath(); g.ellipse(x, y, y % 2 ? 3 : 5, 7, 0, 0, 7); g.stroke(); }
    }
    fore2(g) {
      g.fillStyle = '#080403'; g.fillRect(0, -10, 1800, 26); for (let x = 90; x < 1800; x += 300) g.fillRect(x, -10, 34, 40);
      for (const [x, l] of [[240, 120], [760, 84], [1420, 140]]) { g.strokeStyle = '#080403'; g.lineWidth = 4; for (let y = 10; y < l; y += 15) { g.beginPath(); g.ellipse(x, y, y % 2 ? 4 : 6.5, 9, 0, 0, 7); g.stroke(); } }
    }
    // ---------- Setor Carbono: cúpula geodésica, colunas de grafite, estufa ----------
    far3(g) {
      const p = this.p, cx = 820, cy = 470, R = 390;
      const d = g.createRadialGradient(cx, cy - 170, 20, cx, cy - 100, R); d.addColorStop(0, A.rgba(p.light, .36)); d.addColorStop(1, A.rgba(p.haze, .1)); g.fillStyle = d; g.beginPath(); g.arc(cx, cy, R, Math.PI, 0); g.fill();
      const pts = []; for (let r = 0; r <= 6; r++) { const phi = r / 6 * Math.PI / 2, n = Math.max(1, r * 5); pts.push(Array.from({length:n + 1}, (_, i) => { const th = i / n * Math.PI; return [cx - Math.cos(th) * Math.sin(phi) * R, cy - Math.cos(phi) * R * 1 + Math.sin(th) * Math.sin(phi) * -18]; })); }
      g.strokeStyle = A.rgba(A.mix(p.haze, p.light, .5), .55); g.lineWidth = 2.4;
      for (let r = 1; r < pts.length; r++) for (let i = 0; i < pts[r].length; i++) { const a = pts[r][i]; if (pts[r][i + 1]) { A.line(g, [a, pts[r][i + 1]]); g.stroke(); } const up = pts[r - 1], j = Math.round(i * (up.length - 1) / Math.max(1, pts[r].length - 1)); A.line(g, [a, up[j]]); g.stroke(); if (up[j + 1] && i % 2) { A.line(g, [a, up[j + 1]]); g.stroke(); } g.fillStyle = A.rgba(p.light, .55); g.beginPath(); g.arc(a[0], a[1], 2.6, 0, 7); g.fill(); }
      const r = U.seeded(5); for (let i = 0; i < 36; i++) { const x = r() * 1700, h = 90 + r() * 200; this.frond(g, x, 520, h, A.mix(p.mid, p.haze, .1 + r() * .22), r); }
      g.fillStyle = A.mix(p.mid, p.haze, .12); g.fillRect(0, 512, 1700, 130);
      this.hazeOver(g, 1700, 250, .46);
    }
    frond(g, x, y, h, color, r) { g.strokeStyle = color; g.fillStyle = color; const lean = (r() - .5) * h * .5, tipX = x + lean; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - h * .6, tipX, y - h); g.stroke(); for (let k = 2; k < 11; k++) { const f = k / 11, bx = x + lean * f * f, by = y - h * f, l = h * .26 * Math.sin(f * 3) + 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + s * l * .6, by - l * .35, bx + s * l, by + l * .22); g.quadraticCurveTo(bx + s * l * .5, by + l * .06, bx, by); g.fill(); } } }
    hexColumn(g, x, y, r, base) { const p = this.p, H = VH - y + 20, k = r * .42; g.fillStyle = A.mix(base, '#000000', .45); g.fillRect(x - r, y, r * .5, H); g.fillStyle = A.mix(base, p.light, .08); g.fillRect(x - r * .5, y + k, r, H); g.fillStyle = A.mix(base, '#000000', .62); g.fillRect(x + r * .5, y, r * .5, H); g.fillStyle = A.mix(base, p.light, .28); A.line(g, [[x - r, y], [x - r * .5, y - k], [x + r * .5, y - k], [x + r, y], [x + r * .5, y + k], [x - r * .5, y + k]], true); g.fill(); g.strokeStyle = A.rgba(p.light, .3); g.lineWidth = 1; g.stroke(); }
    mid3(g) {
      const p = this.p, r = U.seeded(9), base = A.mix(p.mid, '#0a0f0c', .3);
      for (const cx of [170, 700, 1240, 1700]) { const cols = []; for (let i = 0; i < 9; i++) cols.push([cx + (i - 4) * 33, 500 - Math.max(0, 150 - Math.abs(i - 4) * 36) - r() * 60 + (i % 2) * 16]); cols.sort((a, b) => a[1] - b[1]); for (const c of cols) this.hexColumn(g, c[0], c[1], 23, base); for (let i = 0; i < 5; i++) this.frond(g, cx - 120 + r() * 240, 470 + r() * 40, 50 + r() * 60, A.mix('#3c6a43', p.mid, r() * .5), r); }
      for (const [x, y, s] of [[430, 190, 54], [980, 130, 70], [1480, 210, 48]]) {
        g.strokeStyle = A.rgba(p.light, .3); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, -10); g.lineTo(x, y - s); g.stroke();
        A.light(g, x, y, s * 3, p.second, .62); A.light(g, x, y, s * 1.1, '#ffe7b5', .8);
        for (const b of A.fullerene.bonds) { const a = A.fullerene.pos[b[0]], c = A.fullerene.pos[b[1]]; g.strokeStyle = A.rgba(a[2] + c[2] > 0 ? '#f1ecd2' : p.second, a[2] + c[2] > 0 ? .85 : .3); g.lineWidth = a[2] + c[2] > 0 ? 2.2 : 1.2; g.beginPath(); g.moveTo(x + a[0] * s, y + a[1] * s); g.lineTo(x + c[0] * s, y + c[1] * s); g.stroke(); }
      }
      this.hazeOver(g, 1900, 330, .28);
    }
    near3(g) {
      const r = U.seeded(21), base = '#101813';
      for (const x of [140, 176, 210, 900, 936]) this.hexColumn(g, x, -30 + (x % 3) * 8, 24, base);
      for (const x of [175, 918]) { g.strokeStyle = '#1d3322'; g.lineWidth = 3; for (let k = 0; k < 5; k++) { const x0 = x - 46 + k * 23, l = 150 + r() * 260; g.beginPath(); g.moveTo(x0, -5); g.bezierCurveTo(x0 + 16, l * .3, x0 - 18, l * .6, x0 + 6, l); g.stroke(); g.fillStyle = '#26442c'; for (let y = 20; y < l; y += 17) { const s = y % 2 ? 1 : -1; g.beginPath(); g.ellipse(x0 + s * 8 + Math.sin(y * .02) * 6, y, 9, 4.4, s * .5, 0, 7); g.fill(); } } }
    }
    fore3(g) {
      const r = U.seeded(33);
      g.fillStyle = '#040705'; for (let i = 0; i < 26; i++) { const x = i * 71; g.beginPath(); g.ellipse(x, -9 + (i % 3) * 7, 36, 14 + r() * 22, .3 * (i % 2 ? 1 : -1), 0, 7); g.fill(); }
    }
    // ---------- chão e plataformas ----------
    block(g, r) {
      const p = this.p, seed = U.seeded(Math.round(r.x * 7 + r.y)), d = g.createLinearGradient(0, r.y, 0, r.y + Math.max(120, r.h));
      d.addColorStop(0, p.ground); d.addColorStop(.35, A.mix(p.ground, p.groundLow, .62)); d.addColorStop(1, p.groundLow);
      g.fillStyle = d; g.fillRect(r.x, r.y, r.w, r.h);
      g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
      if (this.year === 1) {
        for (let x = r.x + 6; x < r.x + r.w; x += 118) { g.strokeStyle = 'rgba(0,0,0,.42)'; g.lineWidth = 2; g.strokeRect(x, r.y + 26, 108, 74); g.strokeStyle = A.rgba(p.light, .07); g.lineWidth = 1; g.strokeRect(x + 1.5, r.y + 27.5, 105, 71); if (seed() > .5) { g.fillStyle = A.rgba(p.accent, .5); g.fillRect(x + 84, r.y + 40, 14, 2.5); g.fillRect(x + 84, r.y + 46, 8, 2.5); } }
        g.fillStyle = A.rgba(p.light, .5); g.fillRect(r.x, r.y + 13, r.w, 1.6);
      } else if (this.year === 2) {
        for (let row = 0; row < 6; row++) for (let x = r.x - (row % 2) * 27; x < r.x + r.w; x += 54) { g.fillStyle = A.rgba(seed() > .5 ? '#5a3324' : '#1d100b', .34); g.fillRect(x + 1.5, r.y + 22 + row * 21, 51, 18); }
        g.fillStyle = A.rgba(p.light, .3); for (let x = r.x + 12; x < r.x + r.w; x += 30) { g.beginPath(); g.arc(x, r.y + 9, 1.9, 0, 7); g.fill(); }
      } else {
        for (let x = r.x; x < r.x + r.w + 30; x += 44) for (let k = 0; k < 3; k++) { const hx = x + (k % 2) * 22, hy = r.y + 34 + k * 38; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; g.lineTo(hx + Math.cos(a) * 23, hy + Math.sin(a) * 23); } g.closePath(); g.fillStyle = A.rgba(seed() > .5 ? '#2c3a30' : '#0c120e', .4); g.fill(); g.strokeStyle = 'rgba(0,0,0,.36)'; g.lineWidth = 1.5; g.stroke(); }
        g.fillStyle = '#3d5d37'; for (let x = r.x; x < r.x + r.w; x += 7) { const h = 4 + seed() * 9; g.beginPath(); g.ellipse(x, r.y + 3, 6, h, 0, 0, 7); g.fill(); }
      }
      g.restore();
      const top = g.createLinearGradient(0, r.y, 0, r.y + 10); top.addColorStop(0, A.rgba(A.mix(p.accent, p.light, .4), this.year === 3 ? .6 : .85)); top.addColorStop(.24, A.rgba(p.accent, .3)); top.addColorStop(1, A.rgba(p.accent, 0));
      g.fillStyle = top; g.fillRect(r.x, r.y, r.w, 10);
      g.fillStyle = A.rgba(p.light, .16); g.fillRect(r.x, r.y, 1.5, Math.min(r.h, 130)); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(r.x + r.w - 2, r.y, 2, r.h);
    }
    slab(g, r) {
      const p = this.p, x = r.x, y = r.y, w = r.w, h = 17;
      const sh = g.createLinearGradient(0, y + h, 0, y + h + 30); sh.addColorStop(0, 'rgba(0,0,0,.4)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(x + 8, y + h, w - 16, 30);
      if (this.year === 1) {
        g.fillStyle = this.metal(g, x + 14, 10, '#26354a', .2); g.fillRect(x + 16, y + h, 7, 16); g.fillRect(x + w - 23, y + h, 7, 16);
        const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, '#3b4f69'); d.addColorStop(.4, '#1d2a3c'); d.addColorStop(1, '#0b111b'); g.fillStyle = d; A.round(g, x, y, w, h, 5); g.fill();
        g.fillStyle = A.rgba(p.accent, .75); g.fillRect(x + 10, y + 10, w - 20, 1.8);
      } else if (this.year === 2) {
        const d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, '#6b4632'); d.addColorStop(.45, '#33201a'); d.addColorStop(1, '#120a07'); g.fillStyle = d; g.fillRect(x, y, w, h);
        g.fillStyle = 'rgba(0,0,0,.42)'; for (let k = x + 9; k < x + w - 9; k += 13) g.fillRect(k, y + 6, 7, 7);
        g.strokeStyle = '#2a1811'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 12, y + h); g.lineTo(x + 34, y + h + 17); g.moveTo(x + w - 12, y + h); g.lineTo(x + w - 34, y + h + 17); g.stroke();
      } else {
        const d = g.createLinearGradient(0, y, 0, y + 26); d.addColorStop(0, '#3e4e41'); d.addColorStop(1, '#0d130f'); g.fillStyle = d; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); for (let k = w; k > 0; k -= 26) { g.lineTo(x + k - 5, y + 15); g.lineTo(x + k - 13, y + 24); g.lineTo(x + Math.max(0, k - 21), y + 15); } g.closePath(); g.fill();
        const s = U.seeded(x | 0); g.fillStyle = '#4c7144'; for (let k = 3; k < w; k += 6) { g.beginPath(); g.ellipse(x + k, y + 2, 5, 3 + s() * 5, 0, 0, 7); g.fill(); }
        g.strokeStyle = '#3d5d37'; g.lineWidth = 1.6; for (let k = 14; k < w; k += 30 + s() * 26) { const l = 14 + s() * 26; g.beginPath(); g.moveTo(x + k, y + 12); g.quadraticCurveTo(x + k + 5, y + 12 + l / 2, x + k - 2, y + 12 + l); g.stroke(); }
      }
      g.fillStyle = A.rgba(A.mix(p.accent, p.light, .5), .85); g.fillRect(x + 2, y, w - 4, 1.8);
    }
  }
  C.Scenery = Scenery;
  C.Scenery.palette = PALETTE;
  C.VIEW = {w:VW, h:VH};
})();
