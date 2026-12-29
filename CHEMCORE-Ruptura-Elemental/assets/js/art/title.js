// Cena de abertura: o agente diante de um orbital em ruptura.
// A nuvem usa as formas reais dos orbitais p, d e f; as duas cores são as fases da função de onda.
(function(){
  const C = window.ChemCore = window.ChemCore || {}, U = C.Utils, A = C.Art, {w:VW, h:VH} = C.VIEW;
  const cache = {};
  C.scenery = year => cache[year] || (cache[year] = new C.Scenery(year, 1));

  // Pinta um cenário parado (cartões e fundos de tela).
  C.still = (canvas, year, camX = [0, 2166, 1067, 2166][year]) => { canvas.width = VW; canvas.height = VH; const g = canvas.getContext('2d'), s = C.scenery(year); s.back(g, {x:camX, y:40}, 3, false); };

  class TitleScene {
    constructor(canvas, year, calm) {
      this.cv = canvas; canvas.width = VW; canvas.height = VH; this.g = canvas.getContext('2d', {alpha:false}); this.s = C.scenery(year); this.t = 0; this.calm = calm; this.n = 2300;
      const sign = {p:(x, y, z) => z, d:(x, y, z) => 3 * z * z - (x*x + y*y + z*z), dx:(x, y) => x * x - y * y, f:(x, y, z) => z * (x * x - y * y)};
      this.sets = ['f', 'p', 'd', 'dx'].map((k, i) => { const p = A.orbital(k, this.n, i + 3), s = new Uint8Array(this.n); for (let j = 0; j < this.n; j++) s[j] = sign[k](p[j*3], p[j*3+1], p[j*3+2]) > 0 ? 1 : 0; return {p, s}; });
      const r = U.seeded(99); this.noise = Float32Array.from({length:this.n * 2}, () => r() * 2 - 1);
      this.agent = new C.Actors.Agent(); this.p = {x:-17, y:-54, w:34, h:54, vx:0, vy:0, facing:-1, onGround:true, aiming:0, dash:0, shield:0, wind:9};
      this.last = performance.now(); this.alive = true; this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
    }
    stop() { this.alive = false; }
    loop(now) { if (!this.alive || !this.cv.isConnected) return; const dt = U.clamp((now - this.last) / 1000, 0, .05); this.last = now; if (!document.hidden) { this.t += this.calm ? dt * .25 : dt; this.draw(dt); } requestAnimationFrame(this.loop); }
    draw(dt) {
      const g = this.g, t = this.t, s = this.s, p = s.p, cam = {x:727 + Math.sin(t * .05) * 40, y:46}; s.back(g, cam, t, false);
      const cx = 812, cy = 262, R = 236, phase = t / 8, a = Math.floor(phase) % 4, b = (a + 1) % 4, q = U.clamp((phase % 1 - .68) / .32, 0, 1), k = U.ease(q), burst = Math.sin(q * Math.PI) * .5;
      const d = g.createRadialGradient(cx, cy, 0, cx, cy, 420); d.addColorStop(0, A.rgba(p.top, .1)); d.addColorStop(.5, A.rgba(p.top, .55)); d.addColorStop(1, A.rgba(p.top, 0)); g.fillStyle = d; g.fillRect(cx - 420, 0, 840, VH);
      A.light(g, cx, cy, 380, p.haze, .9); A.light(g, cx, cy, 90 + burst * 160, p.light, .55 + burst * .4);
      const ry = t * .16, rx = .42 + Math.sin(t * .11) * .3, cY = Math.cos(ry), sY = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx), A0 = this.sets[a], B0 = this.sets[b], N = this.noise, buckets = [[], [], [], [], [], []];
      for (let i = 0; i < this.n; i++) { const j = i * 3, e = 1 + burst * (1 + N[i]), x = (A0.p[j] + (B0.p[j] - A0.p[j]) * k) * e, y = (A0.p[j+1] + (B0.p[j+1] - A0.p[j+1]) * k) * e, z = (A0.p[j+2] + (B0.p[j+2] - A0.p[j+2]) * k) * e, X = x * cY + y * sY, Y = -x * sY + y * cY, Z = z * cX - Y * sX, D = z * sX + Y * cX, f = 1 + D * .28, tw = Math.sin(t * 1.4 + i) * .008; buckets[(k > .5 ? B0.s[i] : A0.s[i]) * 3 + (D > .25 ? 2 : D > -.25 ? 1 : 0)].push(cx + (X + tw) * R * f, cy - (Z + tw) * R * f); }
      g.globalCompositeOperation = 'lighter'; buckets.forEach((list, i) => { const w = i % 3; g.fillStyle = A.rgba(i < 3 ? p.accent : p.second, [.26, .44, .78][w]); const z = [1.4, 1.8, 2.4][w]; for (let j = 0; j < list.length; j += 2) g.fillRect(list[j], list[j + 1], z, z); }); g.globalCompositeOperation = 'source-over';
      // passarela e agente, em contraluz
      const y0 = 560; s.block(g, {x:560, y:y0, w:640, h:120}); const v = g.createLinearGradient(520, 0, 700, 0); v.addColorStop(0, A.rgba(p.top, 1)); v.addColorStop(1, A.rgba(p.top, 0)); g.fillStyle = v; g.fillRect(540, y0 - 4, 170, 90); A.light(g, cx, y0, 190, p.light, .3 + burst * .3);
      this.agent.update(this.p, dt, t); g.save(); g.translate(cx - 8, y0 + 1); g.scale(2.05, 2.05); this.agent.draw(g, this.p, t, {accent:p.accent, glow:p.second, rim:p.light, dark:.42}); g.restore();
      s.front(g, cam, t);
      const l = g.createLinearGradient(0, 0, 640, 0); l.addColorStop(0, A.rgba(p.top, .93)); l.addColorStop(.55, A.rgba(p.top, .6)); l.addColorStop(1, A.rgba(p.top, 0)); g.fillStyle = l; g.fillRect(0, 0, 640, VH);
    }
  }
  C.TitleScene = TitleScene;
})();
