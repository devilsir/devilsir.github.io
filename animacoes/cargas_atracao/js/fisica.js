/* Física da mesa. Sem tela e sem DOM: roda igual no navegador e no Node (testes).
   Unidades: centímetro, microcoulomb, newton, segundo, quilograma.
   k = 9·10⁹ N·m²/C²  →  90 N·cm²/µC²; o potencial sai em quilovolts com 900. */
(function (raiz) {
  'use strict';
  const K = 90, KV = 900;
  const L = 100, A = 60;                       // bandeja, em cm
  const QMAX = 4, VMAX = 170;
  const RAIO = { carga: 2.4, q: 2, metal: 3.4, isolante: 3.4, gaiola: 11 };
  const MASSA = { carga: .5, q: .5, metal: .5, isolante: .4, gaiola: 9 };
  const prende = (v, a, b) => v < a ? a : v > b ? b : v;
  const num = (v, p) => Number.isFinite(v) ? v : p;

  let cont = 0;

  class Mesa {
    constructor() {
      this.materiais = {};                     // nome → { ordem, polar }
      this.arrasto = .22;                      // perda de velocidade por segundo
      this.limpar();
    }

    limpar() {
      this.corpos = []; this.paredes = []; this.eventos = [];
      this.t = 0; this.fora = []; this.dentro = []; this.gaiola = null;
      return this;
    }

    por(tipo, d = {}) {
      const R = RAIO[tipo] || 2.4;
      const c = {
        id: ++cont, tipo, mat: d.mat || (tipo === 'metal' ? 'aluminio' : tipo === 'gaiola' ? 'cobre' : ''),
        x: prende(num(d.x, L / 2), R, L - R), y: prende(num(d.y, A / 2), R, A - R), vx: 0, vy: 0,
        R, m: MASSA[tipo] || .5, q: prende(num(d.q, 0), -QMAX, QMAX), polar: 0,
        preso: d.preso !== undefined ? !!d.preso : false, fixo: !!d.fixo, terra: !!d.terra, dono: d.dono || '',
        dentro: false, pts: [], fx: 0, fy: 0
      };
      if (tipo === 'gaiola') { c.preso = true; this.gaiola = c; }
      if (tipo === 'isolante') c.polar = (this.materiais[c.mat] || {}).polar || .4;
      this.corpos.push(c);
      return c;
    }

    tirar(c) {
      const i = this.corpos.indexOf(c);
      if (i >= 0) this.corpos.splice(i, 1);
      if (this.gaiola === c) this.gaiola = null;
      return i >= 0;
    }

    parede(x, y, w, h, mov) {
      const p = { x, y, w, h, x0: x, y0: y, vx: 0, vy: 0, mov: mov || null };
      this.paredes.push(p); return p;
    }

    /* ---------- campo ----------
       Cada corpo vira um punhado de cargas pontuais:
       · carga e isolante: a carga líquida no centro (o isolante soma um dipolo induzido);
       · metal: cargas-imagem, a solução exata para esfera condutora;
       · gaiola: por fora se comporta como metal; por dentro o campo externo é zero. */
    calcular() {
      const C = this.corpos, g = this.gaiola;
      for (const c of C) {
        c.dentro = !!g && c !== g && Math.hypot(c.x - g.x, c.y - g.y) < g.R;
        c.pts.length = 0;
        if (c.tipo !== 'metal' && c.tipo !== 'gaiola') c.pts.push({ x: c.x, y: c.y, q: c.q });
      }
      const metais = C.filter(c => c.tipo === 'metal' || c.tipo === 'gaiola');
      for (const m of metais) this._imagens(m, null);
      if (metais.length > 1) {                 // metal perto de metal: segunda ordem
        const antes = new Map(metais.map(m => [m, m.pts.slice()]));
        for (const m of metais) this._imagens(m, antes);
      }
      for (const c of C) {
        if (c.tipo !== 'isolante') continue;
        const e = this._deOutros(c, c.x, c.y), E = Math.hypot(e.x, e.y);
        c.ex = e.x; c.ey = e.y;
        if (E < 1e-4) continue;
        const s = .45 * c.R, qd = c.R * c.R * c.polar * E / (K * .9), nx = e.x / E, ny = e.y / E;
        c.pts.push({ x: c.x + nx * s, y: c.y + ny * s, q: qd }, { x: c.x - nx * s, y: c.y - ny * s, q: -qd });
      }
      this.fora.length = 0; this.dentro.length = 0;
      for (const c of C) for (const p of c.pts) (c.dentro ? this.dentro : this.fora).push(p);
      return this;
    }

    _imagens(m, antes) {
      const R = m.R, pts = [], miudo = antes ? .02 : .003; let centro = m.q, total = 0;
      if (m.tipo === 'gaiola') for (const b of this.corpos) if (b.dentro) centro += b.q;
      for (const b of this.corpos) {
        if (b === m || (m.tipo === 'gaiola' ? b.dentro : b.dentro !== m.dentro)) continue;
        const lista = antes && antes.has(b) ? antes.get(b) : [{ x: b.x, y: b.y, q: b.q }];
        for (const p of lista) {
          if (Math.abs(p.q) < .003) continue;
          const dx = p.x - m.x, dy = p.y - m.y, d2 = Math.max(dx * dx + dy * dy, R * R * 1.0001);
          const qi = -p.q * R / Math.sqrt(d2);
          total += qi;
          if (Math.abs(qi) > miudo) pts.push({ x: m.x + dx * R * R / d2, y: m.y + dy * R * R / d2, q: qi });
          else centro += qi;                   // miúda demais: some no centro
        }
      }
      if (m.terra) { m.q = prende(total, -QMAX, QMAX); centro = 0; } else centro -= total;
      pts.push({ x: m.x, y: m.y, q: centro });
      m.pts = pts;
    }

    _deOutros(c, x, y) {
      let ex = 0, ey = 0;
      for (const b of this.corpos) {
        if (b === c || (c && b.dentro !== c.dentro)) continue;
        for (const p of b.pts) {
          const dx = x - p.x, dy = y - p.y, r2 = Math.max(dx * dx + dy * dy, .3), v = K * p.q / (r2 * Math.sqrt(r2));
          ex += v * dx; ey += v * dy;
        }
      }
      return { x: ex, y: ey };
    }

    naGaiola(x, y) { const g = this.gaiola; return !!g && (x - g.x) ** 2 + (y - g.y) ** 2 < g.R * g.R; }

    /* N/µC, que é o mesmo que 10⁶ N/C */
    campo(x, y) {
      const f = this.naGaiola(x, y) ? this.dentro : this.fora;
      let ex = 0, ey = 0;
      for (let i = 0; i < f.length; i++) {
        const p = f[i], dx = x - p.x, dy = y - p.y, r2 = Math.max(dx * dx + dy * dy, .3), v = K * p.q / (r2 * Math.sqrt(r2));
        ex += v * dx; ey += v * dy;
      }
      return { x: ex, y: ey, m: Math.hypot(ex, ey) };
    }

    /* kV */
    potencial(x, y) {
      const g = this.gaiola;
      if (g && this.naGaiola(x, y)) {
        let v = this._pot(this.fora, g.x + g.R * 1.001, g.y);
        for (const p of this.dentro) v += KV * p.q * (1 / Math.max(Math.hypot(x - p.x, y - p.y), .5) - 1 / g.R);
        return v;
      }
      return this._pot(this.fora, x, y);
    }
    _pot(f, x, y) { let v = 0; for (const p of f) v += KV * p.q / Math.max(Math.hypot(x - p.x, y - p.y), .5); return v; }

    /* Força de b sobre a. Como é soma de pares, a ação e a reação saem iguais. */
    forcaEntre(a, b) {
      let x = 0, y = 0;
      if (a.dentro !== b.dentro) return { x, y, m: 0 };
      for (const p of a.pts) for (const s of b.pts) {
        const dx = p.x - s.x, dy = p.y - s.y, r2 = Math.max(dx * dx + dy * dy, .3), v = K * p.q * s.q / (r2 * Math.sqrt(r2));
        x += v * dx; y += v * dy;
      }
      return { x, y, m: Math.hypot(x, y) };
    }

    forcas() {
      const C = this.corpos;
      for (const c of C) { c.fx = 0; c.fy = 0; }
      for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
        const f = this.forcaEntre(C[i], C[j]);
        C[i].fx += f.x; C[i].fy += f.y; C[j].fx -= f.x; C[j].fy -= f.y;
      }
      return this;
    }

    /* Densidade de carga na superfície do metal, pela lei de Gauss: σ ∝ E·n. */
    superficie(m, n = 48) {
      const v = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, nx = Math.cos(a), ny = Math.sin(a), r = m.R * 1.02;
        let e = 0;
        const x = m.x + nx * r, y = m.y + ny * r;
        for (const p of (m.dentro ? this.dentro : this.fora)) {
          const dx = x - p.x, dy = y - p.y, r2 = Math.max(dx * dx + dy * dy, .05);
          e += p.q / (r2 * Math.sqrt(r2)) * (dx * nx + dy * ny);
        }
        v[i] = e * r * r;                      // µC, se fosse uniforme
      }
      return v;
    }

    /* ---------- eletrização ---------- */
    /* Atrito: `ds` é quanto um deslizou sobre o outro, em cm. */
    esfregar(a, b, ds) {
      const ma = this.materiais[a.mat], mb = this.materiais[b.mat];
      if (!ma || !mb || a.tipo !== 'isolante' || b.tipo !== 'isolante') return 0;
      const dif = mb.ordem - ma.ordem;
      if (!dif) return 0;
      const doa = dif > 0 ? a : b, ganha = dif > 0 ? b : a;
      const teto = this.tetoAtrito(a.mat, b.mat);
      const falta = Math.min(teto - doa.q, teto + ganha.q);
      const dq = Math.min(Math.max(falta, 0), ds * .012 * (1 + Math.abs(dif) * .35));
      if (dq <= 0) return 0;
      doa.q += dq; ganha.q -= dq;
      this.eventos.push({ tipo: 'atrito', de: doa, para: ganha, dq });
      return dq;
    }
    tetoAtrito(m1, m2) { return .5 + .25 * Math.abs(this.materiais[m1].ordem - this.materiais[m2].ordem); }

    /* Contato: dois metais que se tocam ficam no mesmo potencial. */
    contatos() {
      const M = this.corpos.filter(c => c.tipo === 'metal' || c.tipo === 'gaiola');
      let houve = false;
      for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) {
        const a = M[i], b = M[j];
        if (a.dentro !== b.dentro && a.tipo !== 'gaiola' && b.tipo !== 'gaiola') continue;
        if (a.dentro || b.dentro) continue;
        const d = Math.hypot(a.x - b.x, a.y - b.y), vao = d - a.R - b.R;
        if (vao > .5) continue;
        const D = Math.max(d, a.R + b.R), pa = this._potSem(a, b, a), pb = this._potSem(a, b, b);
        let t;
        if (a.terra && b.terra) continue;
        else if (a.terra) t = b.q + b.R * (pb + a.q / D);       // b perde t
        else if (b.terra) t = a.q + a.R * (pa + b.q / D);
        else t = (a.q / a.R - b.q / b.R + pa - pb + (b.q - a.q) / D) / (1 / a.R + 1 / b.R - 2 / D);
        if (Math.abs(t) < .02) continue;
        const antes = [a.q, b.q];
        if (a.terra) b.q = prende(b.q - t, -QMAX, QMAX);
        else if (b.terra) a.q = prende(a.q - t, -QMAX, QMAX);
        else { a.q -= t; b.q += t; }
        houve = true;
        this.eventos.push({ tipo: 'contato', a, b, t, antes });
      }
      if (houve) this.calcular();
      return houve;
    }
    _potSem(a, b, onde) {                      // µC/cm, sem os dois que se tocam
      let v = 0;
      for (const c of this.corpos) if (c !== a && c !== b && c.dentro === onde.dentro) v += c.q / Math.max(Math.hypot(c.x - onde.x, c.y - onde.y), 1);
      return v;
    }

    /* ---------- movimento ---------- */
    passo(dt) {
      this.t += dt;
      for (const p of this.paredes) {
        if (!p.mov) continue;
        const f = this.t * p.mov.w + (p.mov.fase || 0), s = Math.sin(f) * p.mov.a, v = Math.cos(f) * p.mov.a * p.mov.w;
        if (p.mov.eixo === 'x') { p.x = p.x0 + s; p.vx = v; } else { p.y = p.y0 + s; p.vy = v; }
      }
      this.calcular(); this.contatos(); this.forcas();
      const freio = Math.exp(-this.arrasto * dt);
      for (const c of this.corpos) {
        if (c.preso || c.fixo) { c.vx = c.vy = 0; continue; }
        c.vx = (c.vx + 100 * c.fx / c.m * dt) * freio;
        c.vy = (c.vy + 100 * c.fy / c.m * dt) * freio;
        const v = Math.hypot(c.vx, c.vy);
        if (v > VMAX) { c.vx *= VMAX / v; c.vy *= VMAX / v; }
        c.x += c.vx * dt; c.y += c.vy * dt;
      }
      this.choques();
    }

    choques() {
      const C = this.corpos;
      for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
        const a = C[i], b = C[j];
        if (a.tipo === 'gaiola' || b.tipo === 'gaiola') { this._naGrade(a.tipo === 'gaiola' ? a : b, a.tipo === 'gaiola' ? b : a); continue; }
        const dx = b.x - a.x, dy = b.y - a.y, min = a.R + b.R; let d = Math.hypot(dx, dy);
        if (d >= min) continue;
        const pa = a.preso || a.fixo, pb = b.preso || b.fixo;
        if (pa && pb) continue;
        const nx = d > 1e-6 ? dx / d : 1, ny = d > 1e-6 ? dy / d : 0, over = min - d;
        const wa = pa ? 0 : pb ? 1 : b.m / (a.m + b.m), wb = 1 - wa - (pa && pb ? 1 : 0);
        a.x -= nx * over * wa; a.y -= ny * over * wa;
        if (!pb) { b.x += nx * over * wb; b.y += ny * over * wb; }
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rel < 0) {
          const e = -rel > 12 ? .32 : 0, j = -(1 + e) * rel;
          a.vx -= j * nx * wa; a.vy -= j * ny * wa;
          if (!pb) { b.vx += j * nx * wb; b.vy += j * ny * wb; }
          if (-rel > 6) this.eventos.push({ tipo: 'batida', v: -rel, x: a.x + nx * a.R, y: a.y + ny * a.R, a, b });
        }
      }
      for (const c of C) if (!c.preso && !c.fixo) this.conter(c);
    }

    _naGrade(g, c) {
      if (c.preso || c.fixo) return;
      const dx = c.x - g.x, dy = c.y - g.y, d = Math.hypot(dx, dy) || 1e-6, nx = dx / d, ny = dy / d;
      const vn = c.vx * nx + c.vy * ny;
      if (d < g.R && d > g.R - c.R - .5) { c.x = g.x + nx * (g.R - c.R - .5); c.y = g.y + ny * (g.R - c.R - .5); if (vn > 0) { c.vx -= 1.3 * vn * nx; c.vy -= 1.3 * vn * ny; } }
      else if (d >= g.R && d < g.R + c.R + .5) { c.x = g.x + nx * (g.R + c.R + .5); c.y = g.y + ny * (g.R + c.R + .5); if (vn < 0) { c.vx -= 1.3 * vn * nx; c.vy -= 1.3 * vn * ny; } }
    }

    /* Mantém um corpo dentro da borda e fora do vidro. Serve também para quem arrasta. */
    conter(c, folga = 0) {
      const r = c.R, e = .5; let v = 0;
      if (c.x < r) { c.x = r; if (c.vx < 0) { v = -c.vx; c.vx *= -e; } }
      if (c.x > L - r) { c.x = L - r; if (c.vx > 0) { v = c.vx; c.vx *= -e; } }
      if (c.y < r) { c.y = r; if (c.vy < 0) { v = Math.max(v, -c.vy); c.vy *= -e; } }
      if (c.y > A - r) { c.y = A - r; if (c.vy > 0) { v = Math.max(v, c.vy); c.vy *= -e; } }
      for (const p of this.paredes) {
        const px = prende(c.x, p.x, p.x + p.w), py = prende(c.y, p.y, p.y + p.h);
        let dx = c.x - px, dy = c.y - py, d = Math.hypot(dx, dy); const min = r + folga;
        if (d >= min) continue;
        if (d < 1e-4) {                        // centro dentro da parede: sai pelo lado mais perto
          const s = [[c.x - p.x, -1, 0], [p.x + p.w - c.x, 1, 0], [c.y - p.y, 0, -1], [p.y + p.h - c.y, 0, 1]].sort((a, b) => a[0] - b[0])[0];
          c.x += s[1] * (s[0] + min); c.y += s[2] * (s[0] + min); dx = s[1]; dy = s[2]; d = 1;
        } else { c.x = px + dx / d * min; c.y = py + dy / d * min; }
        const nx = dx / d, ny = dy / d, vn = (c.vx - p.vx) * nx + (c.vy - p.vy) * ny;
        if (vn < 0) { c.vx -= 1.4 * vn * nx; c.vy -= 1.4 * vn * ny; v = Math.max(v, -vn); }
      }
      if (v > 6) this.eventos.push({ tipo: 'borda', v, x: c.x, y: c.y, a: c });
    }

    /* Lugar livre mais perto de (x, y) para um corpo de raio R. */
    vaga(x, y, R, area, menos) {
      const livre = (px, py) => {
        const a = area || { x: 0, y: 0, w: L, h: A }, m = area ? 0 : R;
        if (px < Math.max(R, a.x + m) || py < Math.max(R, a.y + m) || px > Math.min(L - R, a.x + a.w - m) || py > Math.min(A - R, a.y + a.h - m)) return false;
        for (const c of this.corpos) {
          if (c === menos) continue;
          const d = Math.hypot(c.x - px, c.y - py);
          if (c.tipo === 'gaiola' ? Math.abs(d - c.R) < R + .8 : d < c.R + R + .3) return false;
        }
        for (const p of this.paredes) if (Math.hypot(px - prende(px, p.x, p.x + p.w), py - prende(py, p.y, p.y + p.h)) < R + .2) return false;
        return true;
      };
      if (livre(x, y)) return { x, y };
      for (let r = 1; r < 110; r += 1) for (let i = 0, n = 8 + r * 2; i < n; i++) {
        const a = i / n * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (livre(px, py)) return { x: px, y: py };
      }
      return null;
    }

    /* Retrato para voltar depois. */
    guardar() {
      return {
        c: this.corpos.map(c => ({ tipo: c.tipo, mat: c.mat, x: +c.x.toFixed(3), y: +c.y.toFixed(3), q: +c.q.toFixed(4), preso: c.preso, fixo: c.fixo, terra: c.terra, dono: c.dono, id: c.id })),
        p: this.paredes.map(p => ({ x: p.x0, y: p.y0, w: p.w, h: p.h, mov: p.mov }))
      };
    }
    repor(s) {
      const ant = new Map(this.corpos.map(c => [c.id, c]));
      this.limpar();
      for (const d of s.c || []) {
        const c = this.por(d.tipo, d), v = ant.get(d.id);
        if (v) c.id = v.id;                    // mesma peça: a tela anima de onde ela está
      }
      for (const p of s.p || []) this.parede(p.x, p.y, p.w, p.h, p.mov);
      return this.calcular().forcas();
    }
  }

  raiz.Fisica = { Mesa, K, KV, L, A, QMAX, RAIO, prende };
})(typeof window !== 'undefined' ? window : globalThis);
