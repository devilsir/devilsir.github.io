/* NOCTIS ECLIPSE — Esqueleto vetorial dos personagens.
   Todo corpo (herói, rival ou inimigo) nasce daqui: as articulações têm posição e
   largura conhecidas, então roupa e equipamento são desenhados sobre a anatomia. */
(function () {
  "use strict";

  /* ---------- números, cores e sorteio repetível ---------- */
  const n = (v) => Math.round(v * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function rgb(c) {
    let h = String(c || "#808080").replace("#", "");
    if (h.length === 3) h = h.replace(/./g, "$&$&");
    const v = parseInt(h, 16);
    return Number.isNaN(v) ? [128, 128, 128] : [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  function mix(a, b, t) {
    const x = rgb(a), y = rgb(b);
    return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * clamp(t, 0, 1)).toString(16).padStart(2, "0")).join("");
  }
  const darker = (c, t) => mix(c, "#04050a", t);
  const lighter = (c, t) => mix(c, "#ffffff", t);
  function rng(seed) {
    let a = 0;
    String(seed).split("").forEach((ch) => (a = (a * 31 + ch.charCodeAt(0)) | 0));
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- caminhos ---------- */
  const P = (p) => n(p[0]) + " " + n(p[1]);
  const poly = (pts, open) => "M" + pts.map(P).join("L") + (open ? "" : "Z");
  function smooth(pts, open) {
    const len = pts.length;
    if (len < 3) return poly(pts, open);
    const at = (i) => (open ? pts[clamp(i, 0, len - 1)] : pts[(i + len) % len]);
    let d = "M" + P(pts[0]);
    for (let i = 0; i < (open ? len - 1 : len); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
      d += "C" + P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6]) + " " + P([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6]) + " " + P(c);
    }
    return d + (open ? "" : "Z");
  }
  const flip = (pts, cx) => pts.map((p) => [2 * cx - p[0], p[1]]).reverse();
  /* Contorno simétrico a partir da metade esquerda (de cima para baixo). */
  const mirror = (pts, cx) => pts.concat(flip(pts, cx));

  /* ---------- ossos: t vai do início ao fim, k = 1 é o lado de fora ---------- */
  function bone(a, b, wa, wb, bulge, side) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const nx = (dy / L) * side, ny = (-dx / L) * side;
    const w = (t) => wa + (wb - wa) * t + (bulge || 0) * Math.sin(Math.PI * clamp(t, 0, 1));
    const q = (t, k) => [a[0] + dx * t + nx * k * w(t), a[1] + dy * t + ny * k * w(t)];
    return {
      a, b, L, w, q, side,
      ang: (Math.atan2(dy, dx) * 180) / Math.PI,
      s: (tk, open) => smooth(tk.map((p) => q(p[0], p[1])), open),
      p: (tk, open) => poly(tk.map((p) => q(p[0], p[1])), open),
    };
  }
  /* Tronco: v = 0 no ombro, 1 no quadril; u = -1..1 na largura daquele ponto. */
  function trunk(cx, prof) {
    const y0 = prof[0][0], y1 = prof[prof.length - 1][0];
    const hw = (y) => {
      if (y <= y0) return prof[0][1];
      for (let i = 1; i < prof.length; i++)
        if (y <= prof[i][0]) {
          const p = prof[i - 1], r = prof[i], t = (y - p[0]) / (r[0] - p[0]);
          return p[1] + (r[1] - p[1]) * (t * t * (3 - 2 * t));
        }
      return prof[prof.length - 1][1];
    };
    const q = (v, u) => { const y = y0 + (y1 - y0) * v; return [cx + u * hw(y), y]; };
    return { cx, y0, y1, hw, q, s: (l, o) => smooth(l.map((p) => q(p[0], p[1])), o), p: (l, o) => poly(l.map((p) => q(p[0], p[1])), o) };
  }

  /* ---------- pincel: guarda gradientes com nomes únicos ---------- */
  let serial = 0;
  function Ctx() {
    this.id = "ne_" + ++serial + "_";
    this.defs = "";
    this.cache = {};
  }
  /* Um desenho guardado em memória ganha nomes novos a cada uso: se dois iguais
     dividem a página e o primeiro está oculto, o navegador perde os gradientes. */
  function fresh(html) {
    const map = {};
    return html.replace(/ne_(\d+)_/g, (_, k) => "ne_" + (map[k] || (map[k] = ++serial)) + "_");
  }
  Ctx.prototype.lin = function (stops, dir) {
    const d = dir || "v";
    const key = "l" + d + stops.join("|");
    if (this.cache[key]) return this.cache[key];
    const id = this.id + "g" + Object.keys(this.cache).length;
    const v = { v: '0" y1="0" x2="0" y2="1', h: '0" y1="0" x2="1" y2="0', d: '0" y1="0" x2="1" y2="1', u: '1" y1="0" x2="0" y2="1' }[d];
    this.defs += `<linearGradient id="${id}" x1="${v}">` + this.stops(stops) + "</linearGradient>";
    return (this.cache[key] = `url(#${id})`);
  };
  Ctx.prototype.rad = function (stops, cx, cy, r) {
    const key = "r" + stops.join("|") + cx + cy + r;
    if (this.cache[key]) return this.cache[key];
    const id = this.id + "g" + Object.keys(this.cache).length;
    this.defs += `<radialGradient id="${id}" cx="${cx || 0.5}" cy="${cy || 0.5}" r="${r || 0.5}">` + this.stops(stops) + "</radialGradient>";
    return (this.cache[key] = `url(#${id})`);
  };
  /* "cor@opacidade" permite transparência em qualquer parada. */
  Ctx.prototype.stops = function (list) {
    return list
      .map((s, i) => {
        const p = s.split("@");
        return `<stop offset="${n((i / (list.length - 1)) * 100)}%" stop-color="${p[0]}"${p[1] !== undefined ? ` stop-opacity="${p[1]}"` : ""}/>`;
      })
      .join("");
  };
  Ctx.prototype.glow = function (x, y, r, color, op) {
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${this.rad([color + "@" + (op || 0.6), color + "@0.12", color + "@0"])}"/>`;
  };
  /* Superfície de um material: metal tem faixa de brilho, tecido é suave. */
  Ctx.prototype.mat = function (m) {
    if (m.tex === "cloth") return this.lin([mix(m.m, m.l, 0.22), m.m, m.d]);
    if (m.tex === "leather") return this.lin([mix(m.m, m.l, 0.4), m.m, m.d], "d");
    if (m.tex === "glass") return this.lin([m.l, m.m, m.d, m.m, m.d], "d");
    if (m.tex === "bone") return this.lin([m.l, mix(m.l, m.m, 0.5), m.m, m.d]);
    if (m.tex === "stone") return this.lin([m.l, m.m, m.m, m.d], "d");
    return this.lin([m.l, m.m, mix(m.m, m.d, 0.6), m.m, m.d], "d");
  };

  const fill = (d, f, extra) => `<path d="${d}" fill="${f}"${extra ? " " + extra : ""}/>`;
  const line = (d, c, w, extra) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${extra ? " " + extra : ""}/>`;
  const shape = (d, f, o, w) => `<path d="${d}" fill="${f}" stroke="${o}" stroke-width="${n(w || 2)}" stroke-linejoin="round"/>`;

  /* ---------- medidas dos corpos ---------- */
  function limbs(J, o) {
    const cx = J.cx, arm = (side) => {
      const pose = side < 0 ? o.poseL : o.poseR, z = o.armLen;
      const s = [cx + side * o.sw, o.sy];
      const A = {
        rest: [[24, 82], [34, 158], [37, 180]],
        hold: [[28, 74], [58, 128], [69, 146]],
        open: [[36, 72], [66, 134], [78, 154]],
        low: [[24, 82], [44, 152], [52, 172]],
        hip: [[42, 66], [8, 118], [-2, 128]],
      }[pose || "rest"];
      const pt = (p) => [s[0] + side * p[0] * o.armOut, s[1] + p[1] * z];
      const e = pt(A[0]), w = pt(A[1]), h = pt(A[2]);
      return { side, s, e, w, h, U: bone(s, e, o.aw[0], o.aw[1], o.aw[1] * 0.18, side), F: bone(e, w, o.aw[1] * 1.02, o.aw[2], o.aw[2] * 0.42, side) };
    };
    const leg = (side) => {
      const p = (d) => [cx + side * d[0], d[1]];
      const h = p(o.leg[0]), k = p(o.leg[1]), a = p(o.leg[2]);
      const L = { side, h, k, a, T: bone(h, k, o.lw[0], o.lw[1], o.lw[1] * 0.12, side), S: bone(k, a, o.lw[1] * 0.98, o.lw[2], o.lw[2] * 0.42, side), f: a };
      if (o.leg[3]) {
        L.f = p(o.leg[3]);
        L.M = bone(a, L.f, o.lw[2] * 1.02, o.lw[2] * 0.9, 0, side);
      }
      return L;
    };
    J.L = arm(-1); J.R = arm(1);
    J.lL = leg(-1); J.lR = leg(1);
    J.arms = [J.L, J.R];
    J.legs = [J.lL, J.lR];
    return J;
  }
  function human(o) {
    o = Object.assign({ sh: 1, wa: 1, hi: 1, bulk: 1, head: 1, fem: false, poseL: "rest", poseR: "rest", drop: 0 }, o);
    if (o.fem) { o.sh *= 0.84; o.wa *= 0.8; o.hi *= 1.04; o.bulk *= 0.82; }
    const cx = 200, y = o.drop, sw = 50 * o.sh, hs = o.head * (o.fem ? 0.95 : 1);
    const J = {
      kind: "human", cx, fem: o.fem, ground: 568,
      head: { x: cx, y: 100 + y, hw: 24.5 * hs, s: hs, top: 100 + y - 38 * hs, chin: 100 + y + 36 * hs, eye: 100 + y },
      neck: { y: 150 + y, w: 11 * o.bulk },
      T: trunk(cx, [[164 + y, sw * 0.86], [184 + y, sw + 3], [216 + y, 47 * o.sh * (o.fem ? 1.04 : 1)], [252 + y, 40 * (o.sh + o.wa) / 2], [288, 35 * o.wa], [314, 39 * o.hi], [338, 43 * o.hi]]),
      hand: 9.4 * (o.fem ? 0.85 : 1) * Math.sqrt(o.bulk),
    };
    return limbs(J, {
      sw, sy: 181 + y, armLen: (354 - 181 - y) / 173, armOut: 1, poseL: o.poseL, poseR: o.poseR,
      aw: [14.5 * o.bulk, 11.5 * o.bulk, 7.6 * o.bulk], lw: [22 * o.hi * (o.fem ? 1 : o.bulk), 13.5 * (0.4 + 0.6 * o.bulk), 8.6 * (0.4 + 0.6 * o.bulk)],
      leg: [[20.5 * o.hi, 332], [28, 434], [34, 534]],
    });
  }
  function wolf(o) {
    o = Object.assign({ sh: 1, wa: 1, hi: 1, bulk: 1, head: 1, poseL: "rest", poseR: "rest", drop: 0 }, o);
    const cx = 200, y = o.drop, sw = 70 * o.sh;
    const J = {
      kind: "wolf", cx, ground: 568,
      head: { x: cx, y: 112 + y, hw: 40 * o.head, s: o.head, top: 112 + y - 44 * o.head, chin: 112 + y + 58 * o.head, eye: 112 + y - 2 },
      neck: { y: 172 + y, w: 26 * o.bulk },
      T: trunk(cx, [[158 + y, sw * 0.8], [184 + y, sw + 4], [222 + y, 66 * o.sh], [262 + y, 54 * (o.sh + o.wa) / 2], [306, 44 * o.wa], [330, 47 * o.hi], [350, 51 * o.hi]]),
      hand: 14.5 * Math.sqrt(o.bulk),
    };
    return limbs(J, {
      sw, sy: 186 + y, armLen: 1.06, armOut: 1.12, poseL: o.poseL, poseR: o.poseR,
      aw: [23 * o.bulk, 18 * o.bulk, 13.5 * o.bulk], lw: [30 * o.hi * Math.sqrt(o.bulk), 19 * Math.sqrt(o.bulk), 12 * Math.sqrt(o.bulk)],
      leg: [[28 * o.hi, 346], [48, 428], [37, 500], [46, 544]],
    });
  }

  /* ---------- pelagem ---------- */
  function tufts(q, list, amp, seed, open) {
    /* q(t,k): base; list: sequência [t,k,sentido] do contorno; cada trecho vira mecha */
    const r = rng(seed);
    let d = "";
    list.forEach((p, i) => {
      const a = q(p[0], p[1]);
      if (!i) { d = "M" + P(a); return; }
      const b = list[i - 1], j = 0.75 + r() * 0.5;
      const mt = b[0] + (p[0] - b[0]) * 0.92, out = (p[1] >= 0 ? 1 : -1) * amp * j;
      if (Math.abs(p[0] - b[0]) < 1e-6) { const m = (b[1] + p[1]) / 2, dn = amp * 0.42 * j; d += `Q${P(q(b[0] + dn * 0.5, b[1]))} ${P(q(b[0] + dn, m))}L${P(a)}`; return; }
      const tip = q(mt + (p[0] > b[0] ? 0.05 : -0.02), (b[1] + p[1]) / 2 + out);
      const c = q(b[0] + (p[0] - b[0]) * 0.42, (b[1] + p[1]) / 2 + out * 0.92);
      d += `Q${P(c)} ${P(tip)}L${P(a)}`;
    });
    return d + (open ? "" : "Z");
  }
  const steps = (a, b, c, k) => Array.from({ length: c + 1 }, (_, i) => [a + ((b - a) * i) / c, typeof k === "function" ? k(i / c) : k]);
  function furLimb(c, B, pal, seed, o) {
    o = Object.assign({ t0: 0, t1: 1, n: 6, amp: 0.26 }, o);
    const out = steps(o.t0, o.t1, o.n, 1), inn = steps(o.t1, o.t0, o.n, -1);
    const base = tufts(B.q, out.concat([[o.t1, 0.5], [o.t1, 0], [o.t1, -0.5]], inn), o.amp, seed);
    const light = B.side < 0 ? 1 : -1; // a luz vem do alto, à esquerda
    let s = shape(base, c.lin(light > 0 ? [pal[2], pal[1], pal[0]] : [pal[1], pal[1], pal[0]], light > 0 ? "h" : "d"), pal.o, 2.2);
    s += fill(B.s([[o.t0, light * 0.82], [(o.t0 + o.t1) / 2, light * 0.9], [o.t1, light * 0.8], [(o.t0 + o.t1) / 2, light * 0.34]]), pal[2], 'opacity=".34"');
    s += fill(B.s([[o.t0, -light * 0.95], [(o.t0 + o.t1) / 2, -light * 0.98], [o.t1, -light * 0.9], [(o.t0 + o.t1) / 2, -light * 0.36]]), pal.o, 'opacity=".38"');
    return s + ticks(B.q, seed, o.t0, o.t1, 9, pal);
  }
  /* Pequenos traços que dão a textura do pelo. */
  function ticks(q, seed, t0, t1, count, pal, spread) {
    const r = rng(seed + "t");
    let a = "", b = "";
    for (let i = 0; i < count; i++) {
      const t = t0 + (t1 - t0) * (0.08 + r() * 0.8), k = (r() * 2 - 1) * (spread || 0.72), dt = 0.06 + r() * 0.05;
      const d = `M${P(q(t, k - 0.1))}Q${P(q(t + dt * 0.7, k - 0.02))} ${P(q(t + dt, k + 0.03))}L${P(q(t, k + 0.12))}`;
      if (i % 3) a += d; else b += d;
    }
    return line(a, pal.o, 1.3, 'opacity=".55"') + line(b, pal[2], 1.2, 'opacity=".6"');
  }
  /* Coroa de mechas em volta de um ponto (juba e golas de pele). */
  function mane(x, y, rx, ry, count, amp, color, outline, seed, from, to) {
    const r = rng(seed), a0 = from === undefined ? 0 : from, a1 = to === undefined ? Math.PI * 2 : to;
    let d = "";
    for (let i = 0; i <= count; i++) {
      const a = a0 + ((a1 - a0) * i) / count, da = (a1 - a0) / count;
      const b = [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
      if (!i) d = "M" + P(b);
      if (i === count) break;
      const j = 1 + amp * (0.7 + r() * 0.6), ta = a + da * 0.62;
      const tip = [x + Math.cos(ta) * rx * j, y + Math.sin(ta) * ry * j + amp * ry * 0.42];
      const mid = [x + Math.cos(a + da * 0.2) * rx * (1 + amp * 0.62), y + Math.sin(a + da * 0.2) * ry * (1 + amp * 0.62)];
      const nx = [x + Math.cos(a + da) * rx, y + Math.sin(a + da) * ry];
      d += `Q${P(mid)} ${P(tip)}Q${P([(tip[0] + nx[0]) / 2, (tip[1] + nx[1]) / 2])} ${P(nx)}`;
    }
    return shape(d + "Z", color, outline, 2);
  }

  /* ---------- corpo de lobo ---------- */
  function wolfTail(c, J, pal, seed) {
    const h = J.T.q(1, 0.55), x = h[0], y = h[1] + 18;
    const pts = [[x, y - 14], [x + 46, y + 20], [x + 78, y + 74], [x + 74, y + 128], [x + 96, y + 146], [x + 60, y + 158], [x + 66, y + 176], [x + 34, y + 156], [x + 26, y + 164], [x + 18, y + 128], [x + 8, y + 74], [x - 10, y + 28]];
    return `<g class="wb-tail">${shape(smooth(pts), c.lin([pal[1], pal[0], pal[2]], "d"), pal.o, 2.2)}${line(smooth([[x + 18, y + 18], [x + 48, y + 66], [x + 48, y + 124]], true), pal[2], 3, 'opacity=".4"')}${line(smooth([[x + 6, y + 30], [x + 28, y + 80], [x + 32, y + 138]], true), pal.o, 2, 'opacity=".5"')}</g>`;
  }
  function wolfLeg(c, L, pal, seed) {
    let s = furLimb(c, L.S, pal, seed + "s", { t0: -0.06, n: 5, amp: 0.2 });
    if (L.M) s += fill(L.M.s([[-0.1, 1], [0.5, 0.95], [1, 1], [1, -1], [0.5, -0.95], [-0.1, -1]]), pal[1]) + line(L.M.s([[0, 1], [1, 1]], true), pal.o, 2) + line(L.M.s([[0, -1], [1, -1]], true), pal.o, 2);
    s += furLimb(c, L.T, pal, seed + "t", { t0: -0.02, t1: 1.05, n: 6, amp: 0.14 });
    return s;
  }
  function paw(c, L, pal, claw) {
    const s = L.side, a = L.f, q = (x, y) => [a[0] + s * x, a[1] + y];
    let o = shape(smooth([q(-13, -8), q(12, -8), q(24, 6), q(32, 20), q(25, 25), q(-14, 25), q(-19, 14)]), c.lin([pal[1], pal[0]]), pal.o, 2.2);
    [[-10, 0], [6, 3], [22, 2]].forEach((t) => {
      o += shape(smooth([q(t[0] - 8, 8), q(t[0], 5), q(t[0] + 8, 9), q(t[0] + 7, 22), q(t[0] - 7, 22)]), mix(pal[1], pal[2], 0.35), pal.o, 1.5);
      o += shape(poly([q(t[0] - 4.5, 18), q(t[0] + 5, 18), q(t[0] + 3.5, 32)]), claw[1], claw[0], 1.1);
    });
    return o;
  }
  function wolfTorso(c, J, pal, seed) {
    const T = J.T, left = steps(0.02, 1, 7, -1), right = steps(1, 0.02, 7, 1);
    let s = shape(tufts(T.q, left.concat(right), 0.1, seed), c.lin([pal[1], pal[1], pal[0]]), pal.o, 2.4);
    const belly = mix(pal[1], pal[2], 0.62);
    s += fill(T.s([[0.12, -0.2], [0.2, -0.62], [0.36, -0.66], [0.46, -0.5], [0.8, -0.44], [1, -0.5], [1, 0.5], [0.8, 0.44], [0.46, 0.5], [0.36, 0.66], [0.2, 0.62], [0.12, 0.2]]), c.lin([belly, mix(pal[1], pal[2], 0.3), pal[1]]), 'opacity=".9"');
    /* peitoral e abdômen */
    [-1, 1].forEach((u) => {
      s += fill(T.s([[0.16, u * 0.06], [0.14, u * 0.52], [0.26, u * 0.82], [0.4, u * 0.62], [0.42, u * 0.1]]), u < 0 ? pal[2] : pal[1], 'opacity=".42"');
      s += line(T.s([[0.16, u * 0.8], [0.32, u * 0.84], [0.42, u * 0.56], [0.41, u * 0.06]], true), pal.o, 2, 'opacity=".62"');
      [0.52, 0.64, 0.76].forEach((v) => (s += fill(T.s([[v - 0.03, u * 0.07], [v - 0.035, u * 0.34], [v + 0.05, u * 0.36], [v + 0.06, u * 0.07]]), u < 0 ? pal[2] : pal[1], 'opacity=".34"') + line(T.s([[v + 0.055, u * 0.06], [v + 0.06, u * 0.22], [v + 0.04, u * 0.38]], true), pal.o, 1.5, 'opacity=".5"')));
      s += fill(T.s([[0.3, u * 0.96], [0.5, u * 0.98], [0.72, u * 0.98], [0.6, u * 0.66]]), pal.o, 'opacity=".34"');
    });
    s += line(T.p([[0.16, 0], [0.42, 0], [0.9, 0]], true), pal.o, 1.6, 'opacity=".55"');
    return s + ticks(T.q, seed, 0.1, 0.95, 20, pal, 0.86);
  }
  function wolfArm(c, A, pal, seed) {
    return furLimb(c, A.F, pal, seed + "f", { t0: -0.12, t1: 1.02, n: 6, amp: 0.28 }) + furLimb(c, A.U, pal, seed + "u", { t0: -0.12, t1: 1.04, n: 6, amp: 0.22 });
  }
  /* Mão: k = escala; "grip" fecha os dedos em volta do cabo. */
  function wolfHand(c, J, A, pal, claw, grip) {
    const k = J.hand / 14.5, s = A.side, h = A.h, q = (x, y) => [h[0] + s * x * k, h[1] + y * k];
    let o = shape(smooth([q(-13, -16), q(13, -16), q(17, 2), q(11, 16), q(-10, 16), q(-17, 2)]), c.lin([pal[1], pal[0]]), pal.o, 2.2);
    if (grip) return o;
    [[-13, 10, -4], [-4, 15, -1], [6, 15, 3], [15, 9, 8]].forEach((f) => {
      o += shape(smooth([q(f[0] - 4.6, f[1] - 8), q(f[0] + 4.6, f[1] - 8), q(f[0] + 5 + f[2] * 0.4, f[1] + 11), q(f[0] - 4 + f[2] * 0.4, f[1] + 11)]), mix(pal[0], pal[1], 0.6), pal.o, 1.6);
      o += shape(`M${P(q(f[0] - 3.6 + f[2] * 0.4, f[1] + 9))}Q${P(q(f[0] - 4 + f[2], f[1] + 20))} ${P(q(f[0] + f[2] * 1.5, f[1] + 33))}Q${P(q(f[0] + 6 + f[2], f[1] + 19))} ${P(q(f[0] + 4.4 + f[2] * 0.4, f[1] + 9))}Z`, c.lin([claw[2], claw[1]]), claw[0], 1.1);
    });
    return o;
  }
  function gripFingers(c, J, A, cols, claw) {
    const k = J.hand / (J.kind === "wolf" ? 14.5 : 9.4), wolfy = J.kind === "wolf", h = A.h, s = A.side;
    const W = (wolfy ? 13 : 8.4) * k, H = (wolfy ? 7.4 : 4.7) * k;
    let o = "";
    for (let i = 0; i < 4; i++) {
      const y = h[1] - H * 1.7 + i * H * 1.02, x0 = h[0] - s * W * 0.8, x1 = h[0] + s * W * (0.95 - i * 0.05);
      o += `<path d="M${n(x0)} ${n(y)}L${n(x1)} ${n(y - 0.6)}" stroke="${cols.o}" stroke-width="${n(H * 1.32)}" stroke-linecap="round"/><path d="M${n(x0)} ${n(y)}L${n(x1)} ${n(y - 0.6)}" stroke="${i % 2 ? cols[1] : mix(cols[1], cols[2], 0.35)}" stroke-width="${n(H * 0.92)}" stroke-linecap="round"/>`;
      if (claw) o += shape(poly([[x0, y - H * 0.4], [x0, y + H * 0.4], [x0 - s * W * 0.62, y + H * 0.5]]), claw[1], claw[0], 0.9);
    }
    return o;
  }

  /* ---------- cabeça de lobo ---------- */
  function wolfHead(c, J, pal, hair, o) {
    const e = o.eye, r = o.seed || "w";
    let s = "";
    const ear = (sd) => {
      const m = (x, y) => [sd * x, y], long = o.ears || 1;
      let t = shape(smooth([m(9, -32), m(20, -58 * long), m(37, -92 * long), m(46, -58 * long), m(44, -20)]), c.lin([hair[1], pal[1], pal[0]]), pal.o, 2.2);
      t += fill(smooth([m(19, -36), m(26, -58 * long), m(36, -78 * long), m(40, -52 * long), m(37, -24)]), c.lin([mix(pal[2], "#b5707a", 0.42), darker(pal[0], 0.35)]));
      t += line(`M${P(m(22, -30))}Q${P(m(27, -48 * long))} ${P(m(31, -58 * long))}M${P(m(30, -26))}Q${P(m(34, -42))} ${P(m(36, -54 * long))}`, pal[2], 1.5, 'opacity=".6"');
      if (o.notch && sd > 0) t += fill(poly([m(47, -62), m(36, -56), m(46, -47)]), "#0b0c12");
      return t;
    };
    s += ear(-1) + ear(1);
    /* crânio com bochechas peludas */
    const half = [[0, -46], [-16, -45], [-31, -32], [-40, -14], [-54, 2], [-43, 4], [-53, 20], [-40, 18], [-45, 35], [-31, 30], [-29, 46], [-17, 45]];
    s += shape(poly(mirror(half, 0)), c.lin([pal[1], pal[1], pal[0]]), pal.o, 2.4);
    s += fill(poly([[0, -45], [-16, -44], [-30, -31], [-38, -14], [-46, 0], [-26, -4], [-14, -14], [-5, -38]]), pal[2], 'opacity=".38"');
    s += fill(poly([[38, -14], [54, 2], [43, 4], [53, 20], [40, 18], [45, 35], [31, 30], [29, 46], [20, 44], [26, 10], [30, -6]]), pal.o, 'opacity=".34"');
    s += line("M-44 8L-33 9M-44 22L-32 21M-34 33L-26 30M44 8L33 9M44 22L32 21M34 33L26 30M-10 -40Q-7 -30 -6 -20M10 -40Q7 -30 6 -20M0 -42V-24", pal.o, 1.5, 'opacity=".6"');
    if (o.mask) s += fill(poly(mirror([[0, -30], [-10, -22], [-30, -14], [-34, 0], [-20, 12], [-19, 34], [-12, 44]], 0)), o.mask, 'opacity=".75"');
    /* boca aberta por trás do focinho */
    if (o.jaw !== "closed") {
      s += shape("M-19 27Q0 20 19 27L16 54Q0 68 -16 54Z", c.lin(["#1a0409", "#4c0b16", "#240509"]), pal.o, 2);
      s += fill("M-9 47Q0 38 9 47Q8 57 0 59Q-8 57 -9 47Z", "#a83b4c") + line("M0 44V57", "#6d1c2a", 1.2);
      s += shape("M-17 48Q-15 62 0 66Q15 62 17 48L13 53Q0 61 -13 53Z", c.lin([pal[1], pal[0]]), pal.o, 1.8);
      s += fill("M-14 55L-11.5 41L-8.5 57ZM14 55L11.5 41L8.5 57ZM-6 58.6L-4.4 51L-2.6 59.4ZM6 58.6L4.4 51L2.6 59.4Z", o.teeth || "#f4ead2");
    } else {
      s += shape("M-16 38Q0 48 16 38Q14 54 0 58Q-14 54 -16 38Z", c.lin([pal[1], pal[0]]), pal.o, 1.8);
    }
    /* focinho */
    s += shape(smooth([[0, -16], [-10, -10], [-13, 8], [-22, 20], [-22, 33], [-12, 37], [0, 33], [12, 37], [22, 33], [22, 20], [13, 8], [10, -10]]), c.lin([mix(pal[1], pal[2], 0.5), mix(pal[1], pal[2], 0.75), pal[1]]), pal.o, 1.9);
    s += fill(smooth([[-2, -12], [-9, -6], [-11, 9], [-19, 21], [-19, 29], [-8, 24], [-3, 10]]), pal[2], 'opacity=".55"');
    s += line("M-8 -2Q-4 1 0 0Q4 1 8 -2M-10 6Q-5 9 0 7Q5 9 10 6M-12 13Q-6 15 0 13", pal.o, 1.4, 'opacity=".55"');
    s += fill("M-14 26h1.6v1.6h-1.6zM-17 29h1.6v1.6h-1.6zM-11 29.5h1.6v1.6h-1.6zM12.4 26h1.6v1.6h-1.6zM15.4 29h1.6v1.6h-1.6zM9.4 29.5h1.6v1.6h-1.6z", pal.o, 'opacity=".7"');
    s += shape("M-10 14Q0 7 10 14Q9 22 3.5 24H-3.5Q-9 22 -10 14Z", c.lin(["#3a3a46", "#0c0c12"]), "#050509", 1.4) + fill("M-6 14Q-2 11 3 12.4Q-1 14.4 -6 15.4Z", "#fff", 'opacity=".42"') + line("M0 24V31", "#0a0a10", 2);
    /* presas de cima */
    const fang = o.teeth || "#f7eed8";
    if (o.jaw !== "closed") s += fill("M-17 33L-14 50L-9.6 35.6ZM17 33L14 50L9.6 35.6ZM-8 35.4L-6.4 42L-4.4 34.6ZM8 35.4L6.4 42L4.4 34.6ZM-3.4 34L-2 39L-.4 33.4ZM3.4 34L2 39L.4 33.4Z", c.lin(["#c9b993", fang])) + line("M-17 33L-14 50L-9.6 35.6M17 33L14 50L9.6 35.6", "#4a3c28", 0.8);
    else s += fill("M-15 35L-12.6 46L-9 36.6ZM15 35L12.6 46L9 36.6Z", fang) + line("M-19 34Q-9 40 0 33Q9 40 19 34", "#0a0a10", 1.8);
    if (o.goldTooth) s += fill("M17 33L14 50L9.6 35.6Z", "#f0b93c") + line("M17 33L14 50L9.6 35.6", "#7a5110", 0.9);
    /* olhos */
    s += fill("M-34 -12L-8 -1L-10 9Q-24 11 -34 -12ZM34 -12L8 -1L10 9Q24 11 34 -12Z", darker(pal[0], 0.5));
    if (o.glow > 0) s += c.glow(-19, 0, 12 + o.glow * 9, e, 0.3 + o.glow * 0.18) + (o.blind ? "" : c.glow(19, 0, 12 + o.glow * 9, e, 0.3 + o.glow * 0.18));
    s += `<g class="wb-eyes">` + shape("M-29 -7L-10 1Q-12 7 -18 6.6Q-25 5 -29 -7Z", c.lin([lighter(e, 0.55), e, darker(e, 0.25)]), "#08080d", 1.2) + (o.blind ? shape("M29 -7L10 1Q12 7 18 6.6Q25 5 29 -7Z", "#c9d2dc", "#08080d", 1.2) : shape("M29 -7L10 1Q12 7 18 6.6Q25 5 29 -7Z", c.lin([lighter(e, 0.55), e, darker(e, 0.25)]), "#08080d", 1.2) + '<ellipse cx="17.6" cy="1.6" rx="1.4" ry="3.8" fill="#07070b"/>') + '<ellipse cx="-17.6" cy="1.6" rx="1.4" ry="3.8" fill="#07070b"/></g>';
    s += shape("M-38 -20Q-22 -18 -6 -3L-8 -9Q-14 -22 -33 -27ZM38 -20Q22 -18 6 -3L8 -9Q14 -22 33 -27Z", c.lin([hair[1], pal[0]]), pal.o, 1.6);
    if (o.scar) s += line("M27 -30Q20 -8 22 18", "#6e1a26", 4.2) + line("M27 -30Q20 -8 22 18M22 -20L28 -18M19 -4L26 -3M19 8L25 9", "#d4707c", 1.4);
    /* topete */
    s += shape(poly([[-30, -30], [-33, -46], [-22, -42], [-21, -58], [-10, -48], [-3, -64], [5, -49], [15, -60], [19, -44], [31, -48], [29, -30], [17, -36], [10, -24], [2, -36], [-7, -24], [-15, -36]]), c.lin([hair[1], hair[0]]), pal.o, 2);
    s += line("M-20 -52L-16 -38M-3 -58L-2 -40M14 -54L12 -38", hair[2], 1.6, 'opacity=".6"');
    if (o.beard) s += shape(poly([[-24, 46], [-22, 66], [-13, 58], [-10, 82], [-2, 64], [6, 84], [12, 60], [22, 68], [24, 46], [10, 60], [-10, 60]]), c.lin([hair[1], hair[0]]), pal.o, 1.8);
    return `<g transform="translate(${n(J.head.x)} ${n(J.head.y)}) scale(${n(J.head.s * 100) / 100})">${s}</g>`;
  }

  /* ---------- corpo humano ---------- */
  const legPath = (L, k, end) => smooth([L.T.q(-0.04, k), L.T.q(0.45, k), L.T.q(0.96, k), L.S.q(0.32, k), L.S.q(end || 1, k), L.S.q(end || 1, -k), L.S.q(0.32, -k), L.T.q(0.96, -k), L.T.q(0.45, -k), L.T.q(-0.02, -k * 0.94)]);
  const armPath = (A, k, end) => smooth([A.U.q(-0.12, 0.5 * k), A.U.q(0.02, k), A.U.q(0.5, k), A.U.q(1, k), A.F.q(0.45, k), A.F.q(end || 1, k), A.F.q(end || 1, -k), A.F.q(0.45, -k), A.U.q(0.96, -k), A.U.q(0.5, -k), A.U.q(0.1, -k * 0.9)]);
  function cloth(col, tint) {
    return { d: darker(col, 0.55), m: col, l: lighter(col, 0.28), o: darker(col, 0.82), e: tint || lighter(col, 0.4), tex: "cloth" };
  }
  function trousers(c, J, m, stripe) {
    return J.legs.map((L) => {
      const lit = L.side < 0 ? -1 : 1;
      let s = shape(legPath(L, 1.04), c.lin(L.side < 0 ? [m.l, m.m, m.d] : [m.m, m.m, m.d], "h"), m.o, 2);
      s += line(L.T.s([[0.12, -0.5 * lit], [0.5, -0.1], [0.98, 0.2]], true), m.o, 1.8, 'opacity=".5"') + line(L.T.s([[0.82, 0.8], [0.98, 0.1], [0.94, -0.7]], true), m.o, 1.6, 'opacity=".6"') + line(L.S.s([[0.05, -0.6], [0.4, -0.1], [0.9, 0.1]], true), m.o, 1.5, 'opacity=".45"');
      if (stripe) s += line(L.T.s([[0, 0.86], [0.5, 0.86], [1, 0.86]], true), stripe, 1.8) + line(L.S.s([[0, 0.86], [0.6, 0.86]], true), stripe, 1.8);
      return s;
    }).join("");
  }
  const bootPts = (L) => { const a = L.a, s = L.side, q = (x, y) => [a[0] + s * x, a[1] + y]; return q; };
  function shoes(c, J, m, high) {
    return J.legs.map((L) => {
      const q = bootPts(L), t = high ? -52 : -22;
      let s = shape(smooth([q(-9.5, t), q(11, t), q(9, -8), q(12, 8), q(23, 22), q(24, 33), q(4, 34), q(-10, 34), q(-11, 14), q(-8, -4)]), c.lin([m.l, m.m, m.d], "d"), m.o, 2);
      s += line(poly([q(-10, 30), q(24, 30)], true), m.o, 2.4) + line(smooth([q(-2, t + 8), q(0, 0), q(8, 16)], true), lighter(m.l, 0.3), 1.6, 'opacity=".45"');
      s += line(poly([q(-9, t + 3), q(10, t + 3)], true), m.e, 2);
      return s;
    }).join("");
  }
  function bareTorso(c, J, skin) {
    const T = J.T, nk = J.neck;
    const pts = mirror([[J.cx - nk.w, nk.y - 14], [J.cx - nk.w - 3, nk.y + 4], T.q(0.02, -0.9), T.q(0.12, -1), T.q(0.3, -1), T.q(0.5, -1), T.q(0.72, -1), T.q(1, -1)], J.cx);
    let s = shape(smooth(pts), c.lin([skin[2], skin[1], skin[0]]), skin.o, 2);
    [-1, 1].forEach((u) => (s += line(T.s([[0.1, u * 0.7], [0.3, u * 0.72], [0.36, u * 0.4], [0.33, u * 0.06]], true), skin[0], 2, 'opacity=".55"')));
    return s + line(T.p([[0.1, 0], [0.9, 0]], true), skin[0], 1.6, 'opacity=".45"');
  }
  function neck(c, J, skin) {
    const x = J.cx, w = J.neck.w, y = J.head.chin - 14, b = J.neck.y + 18;
    return shape(`M${n(x - w)} ${n(y)}Q${n(x - w + 1.5)} ${n(b - 14)} ${n(x - w - 8)} ${n(b)}L${n(x + w + 8)} ${n(b)}Q${n(x + w - 1.5)} ${n(b - 14)} ${n(x + w)} ${n(y)}Z`, c.lin([skin[0], skin[1], skin[1]]), skin.o, 1.8) + fill(`M${n(x - w)} ${n(y)}L${n(x + w)} ${n(y)}L${n(x + w - 1)} ${n(y + 16)}Q${n(x)} ${n(y + 24)} ${n(x - w + 1)} ${n(y + 15)}Z`, skin[0], 'opacity=".75"');
  }
  const torsoPath = (J, k, end) => { const T = J.T; return smooth(mirror([[J.cx - J.neck.w - 1, J.neck.y + 4], T.q(0, -0.92 * k), T.q(0.1, -1.02 * k), T.q(0.3, -1.02 * k), T.q(0.5, -1.02 * k), T.q(0.72, -1.02 * k), T.q(end || 1, -1.03 * k)], J.cx)); };
  function sleeves(c, J, m, cuff, end) {
    return J.arms.map((A) => {
      let s = shape(armPath(A, 1.1, end || 0.94), c.lin(A.side < 0 ? [m.l, m.m, m.d] : [m.m, m.m, m.d], A.side < 0 ? "h" : "d"), m.o, 2);
      s += line(A.U.s([[0.2, -0.5], [0.6, 0.1], [0.95, 0.5]], true), m.o, 1.6, 'opacity=".5"') + line(A.F.s([[-0.02, -0.7], [0.08, 0.2], [0, 0.9]], true), m.o, 1.7, 'opacity=".55"');
      if (cuff) s += shape(A.F.p([[0.82, 1.32], [1, 1.36], [1, -1.36], [0.82, -1.32]]), c.mat(cuff), cuff.o, 1.6);
      return s;
    }).join("");
  }
  function hand(c, J, A, skin, grip) {
    const k = J.hand / 9.4, s = A.side, h = A.h, q = (x, y) => [h[0] + s * x * k, h[1] + y * k];
    let o = shape(smooth([q(-7, -14), q(6, -14), q(9, -2), q(7, 8), q(-6, 8), q(-10, -3)]), c.lin([skin[2], skin[1]]), skin.o, 1.7);
    if (grip) return o;
    [[-7.4, 3, -1.4], [-2.6, 6, -0.4], [2.4, 6, 0.6], [7, 3, 1.8]].forEach((f) => {
      o += shape(smooth([q(f[0] - 2.4, f[1] - 4), q(f[0] + 2.4, f[1] - 4), q(f[0] + 2.2 + f[2], f[1] + 11), q(f[0] + f[2] * 1.4, f[1] + 15), q(f[0] - 2 + f[2], f[1] + 11)]), skin[1], skin.o, 1.2);
    });
    return o + shape(smooth([q(-9, -6), q(-5, -5), q(-7, 6), q(-11, 9), q(-13, 3)]), skin[1], skin.o, 1.2);
  }

  /* ---------- rosto humano ---------- */
  function face(c, J, skin, o) {
    const e = o.eye, f = J.fem, id = o.skull ? "skull" : "";
    let s = "";
    if (o.earring) s += "";
    const ear = (sd) => {
      const m = (x, y) => [sd * x, y];
      return o.roundEars
        ? shape(smooth([m(23, -6), m(30, -9), m(30, 5), m(24, 10)]), skin[1], skin.o, 1.5)
        : shape(smooth([m(22, -4), m(31, -14), m(42, -27), m(37, -6), m(30, 8), m(22, 11)]), c.lin([skin[2], skin[1]]), skin.o, 1.6) + line(`M${P(m(26, 4))}Q${P(m(31, -6))} ${P(m(37, -18))}`, skin[0], 1.6, 'opacity=".8"');
    };
    if (!id) s += ear(-1) + ear(1);
    const jaw = f ? [[0, -37], [-15, -35], [-24, -20], [-24.5, -2], [-21, 14], [-12, 28], [-4, 36]] : o.broad ? [[0, -37], [-17, -35], [-26, -20], [-26, 0], [-24, 18], [-15, 34], [-6, 38]] : [[0, -37], [-16, -35], [-25, -20], [-25, -1], [-22, 15], [-13, 31], [-5, 37]];
    s += shape(smooth(mirror(jaw, 0)), c.lin([skin[2], skin[1], mix(skin[1], skin[0], 0.35)]), skin.o, 1.8);
    /* luz e sombra do osso */
    s += fill(smooth([[4, -36], [16, -34], [25, -20], [25, -1], [21, 16], [12, 31], [4, 37], [9, 20], [16, 8], [14, -8]]), skin[0], 'opacity=".34"');
    s += fill(smooth([[-23, 4], [-14, 9], [-9, 17], [-12, 26], [-19, 16]]), skin[0], `opacity="${f ? 0.26 : 0.42}"`) + fill(smooth([[23, 4], [14, 9], [9, 17], [12, 26], [19, 16]]), skin[0], `opacity="${f ? 0.26 : 0.42}"`);
    s += fill(smooth([[-19, 2], [-12, 5], [-8, 8], [-16, 9]]), lighter(skin[2], 0.35), 'opacity=".5"');
    /* órbitas */
    s += fill("M-22 -6Q-12 -12 -3 -3Q-6 7 -13 6.6Q-20 5 -22 -6ZM22 -6Q12 -12 3 -3Q6 7 13 6.6Q20 5 22 -6Z", mix(skin[0], "#3a0f1e", 0.45), 'opacity=".7"');
    if (o.glow > 0) s += c.glow(-11.4, -0.6, 6 + o.glow * 6, e, 0.28 + o.glow * 0.2) + c.glow(11.4, -0.6, 6 + o.glow * 6, e, 0.28 + o.glow * 0.2);
    const eye = (sd) => {
      const m = (x, y) => P([sd * x, y]);
      return shape(`M${m(19, -2.6)}Q${m(12, -7.4)} ${m(4.6, 0.8)}Q${m(11, 4.6)} ${m(19, -2.6)}Z`, "#ece3e4", "#12080d", 0.9) + `<circle cx="${n(sd * 11.4)}" cy="-1.2" r="3.7" fill="${c.rad([lighter(e, 0.6), e, darker(e, 0.35)])}"/><ellipse cx="${n(sd * 11.4)}" cy="-1.2" rx="1" ry="2.6" fill="#08060a"/><circle cx="${n(sd * 11.4 - 1.3)}" cy="-2.6" r=".9" fill="#fff"/>` + line(`M${m(20.4, -3.4)}Q${m(12, -8.6)} ${m(4, 0.6)}`, "#12080d", f ? 2.6 : 2) + (f ? line(`M${m(19.6, -3.6)}L${m(23.6, -7)}`, "#12080d", 1.8) : "");
    };
    s += `<g class="wb-eyes">${eye(-1)}${eye(1)}</g>`;
    const brow = o.brow || "#17131a";
    s += f ? line("M-21 -9.6Q-13 -15.6 -5 -8.4M21 -9.6Q13 -15.6 5 -8.4", brow, 2.4) : fill("M-23 -9Q-14 -16 -3.4 -6.4L-4.6 -3.8Q-14 -11 -22 -5.6ZM23 -9Q14 -16 3.4 -6.4L4.6 -3.8Q14 -11 22 -5.6Z", brow);
    /* nariz e boca */
    s += fill("M1 -5L5 12Q3 16 0 15.4L0 -5Z", skin[0], 'opacity=".55"') + line("M-4.6 13Q-2 16.4 0 15.2Q2 16.4 4.6 13", skin.o, 1.3, 'opacity=".85"') + line("M-1.6 -3L-2 9", lighter(skin[2], 0.5), 1.4, 'opacity=".6"');
    const lip = o.lip || (f ? "#8e1f35" : mix(skin[0], "#7a2636", 0.5));
    if (o.snarl) s += shape("M-10 21Q0 17 10 21Q8 30 0 30.6Q-8 30 -10 21Z", "#2a060d", skin.o, 1.2) + fill("M-7.4 21L-5.6 28L-3.6 20.4ZM7.4 21L5.6 28L3.6 20.4Z", "#fff8ea") + line("M-10 21Q0 17 10 21", lip, 2);
    else s += fill(f ? "M-8.4 22.4Q-3.4 18.6 0 20.4Q3.4 18.6 8.4 22.4Q3 28 0 28Q-3 28 -8.4 22.4Z" : "M-9.6 22.4Q-3.4 20 0 21.2Q3.4 20 9.6 22.4Q3 26.4 0 26.4Q-3 26.4 -9.6 22.4Z", lip) + line("M-8.6 22.6Q0 24.4 8.6 22.6", "#1c070d", 1.1) + fill("M-5.4 23L-4.3 27.4L-3 23.4ZM5.4 23L4.3 27.4L3 23.4Z", "#fff8ea");
    if (o.beard) s += o.beard;
    return s;
  }

  /* ---------- cabelos (coordenadas do rosto) ---------- */
  const HAIR = {
    slick: { f: () => ["M-26 -8Q-31 -30 -18 -42Q0 -52 18 -42Q31 -30 26 -8Q22 -20 14 -28Q6 -30 0 -19Q-6 -30 -14 -28Q-22 -20 -26 -8Z", "M-14 -40Q-10 -34 -5 -26M0 -46V-24M14 -40Q10 -34 5 -26M-22 -34Q-20 -28 -17 -25M22 -34Q20 -28 17 -25"] },
    swept: { f: () => ["M-27 -4Q-33 -30 -19 -43Q2 -56 22 -42Q32 -30 27 -4Q25 -16 21 -22Q8 -22 -4 -32Q-12 -20 -22 -18Q-26 -12 -27 -4Z", "M-18 -40Q0 -48 20 -34M-20 -34Q-2 -40 18 -28M-22 -28Q-14 -30 -6 -34"] },
    long: {
      b: () => ["M-27 -20Q-40 10 -36 52Q-40 76 -30 92Q-22 74 -20 40L20 40Q22 74 30 92Q40 76 36 52Q40 10 27 -20Q0 -50 -27 -20Z", "M-32 10Q-34 48 -30 80M-26 20Q-27 50 -26 70M32 10Q34 48 30 80M26 20Q27 50 26 70"],
      f: () => ["M-27 14Q-34 -28 -18 -43Q0 -53 18 -43Q34 -28 27 14Q25 -10 18 -24Q8 -30 0 -36Q-8 -30 -18 -24Q-25 -10 -27 14Z", "M0 -48Q-14 -38 -24 -10M0 -48Q14 -38 24 -10M-6 -45Q-18 -34 -25 -20M6 -45Q18 -34 25 -20"],
    },
    wavy: {
      b: () => ["M-28 -20Q-48 0 -38 24Q-52 40 -38 58Q-48 76 -30 90Q-16 80 -18 44L18 44Q16 80 30 90Q48 76 38 58Q52 40 38 24Q48 0 28 -20Q0 -52 -28 -20Z", "M-34 4Q-42 18 -32 32Q-42 46 -32 62Q-36 72 -30 80M34 4Q42 18 32 32Q42 46 32 62Q36 72 30 80"],
      f: () => ["M-27 18Q-38 -6 -30 -28Q-20 -50 4 -50Q28 -48 32 -26Q38 -4 27 18Q29 -6 18 -20Q2 -22 -8 -34Q-14 -18 -23 -10Q-24 6 -27 18Z", "M-8 -40Q6 -28 24 -20M-4 -46Q14 -40 29 -22M-12 -40Q-22 -28 -28 -8"],
    },
    updo: {
      b: () => ["M-16 -42Q-24 -62 0 -68Q24 -62 16 -42Z", "M-12 -46Q-6 -60 8 -62M-4 -44Q4 -54 13 -52"],
      f: () => ["M-26 0Q-32 -28 -18 -42Q0 -52 18 -42Q32 -28 26 0Q26 14 30 26Q22 20 22 -6Q18 -24 0 -31Q-18 -24 -22 -6Q-22 20 -30 26Q-26 14 -26 0Z", "M-20 -34Q-8 -44 0 -46Q8 -44 20 -34M-24 -20Q-14 -34 0 -38Q14 -34 24 -20"],
    },
    bob: {
      b: () => ["M-28 -18Q-38 8 -33 34L33 34Q38 8 28 -18Q0 -50 -28 -18Z", ""],
      f: () => ["M-33 34Q-40 -8 -27 -32Q-14 -50 0 -49Q14 -50 27 -32Q40 -8 33 34Q24 30 23 22Q27 -4 21 -15L-21 -15Q-27 -4 -23 22Q-24 30 -33 34Z", "M-28 24Q-33 -6 -22 -30M28 24Q33 -6 22 -30M-12 -44L-13 -17M0 -46V-17M12 -44L13 -17"],
    },
    crop: { f: () => ["M-26 -8Q-31 -32 -17 -43L-10 -40L-4 -49L3 -41L12 -48L15 -40Q31 -32 26 -8Q24 -18 19 -24L10 -20L3 -27L-5 -20L-12 -27L-19 -21Q-24 -18 -26 -8Z", "M-14 -38L-10 -26M0 -42L2 -28M13 -40L11 -26"] },
    grave: {
      b: () => ["M-26 -16Q-36 20 -30 62L-22 48L-18 74L-10 40L10 40L18 74L22 48L30 62Q36 20 26 -16Q0 -48 -26 -16Z", ""],
      f: () => ["M-27 22Q-35 -24 -19 -42Q0 -54 19 -42Q35 -24 27 22L21 -4L16 10L12 -18L3 -6L-4 -26L-9 -4L-15 -20L-18 12L-22 -4Z", "M-20 -34L-22 -8M-8 -44L-6 -24M8 -44L6 -18M20 -34L22 -8"],
    },
    none: { f: () => ["", ""] },
  };
  function hairDraw(c, style, part, hair) {
    const h = HAIR[style] || HAIR.slick, g = h[part] && h[part]();
    if (!g || !g[0]) return "";
    return shape(g[0], c.lin(part === "b" ? [hair[1], hair[0], darker(hair[0], 0.4)] : [hair[2], hair[1], hair[0]]), darker(hair[0], 0.7), 1.8) + (g[1] ? line(g[1], hair[2], 1.4, 'opacity=".6"') : "");
  }
  const BEARDS = {
    goatee: (h) => fill("M-6.4 29Q0 26.6 6.4 29Q5.4 41 0 47Q-5.4 41 -6.4 29Z", h[0]) + line("M0 31V42", h[2], 1.2, 'opacity=".6"'),
    lord: (h) => fill("M-13 20Q-6 14.6 0 18.4Q6 14.6 13 20Q15 23 18 20Q14 27 8 22.4Q3 21 0 20.6Q-3 21 -8 22.4Q-14 27 -18 20Q-15 23 -13 20ZM-6 29.4Q0 27.6 6 29.4Q5 42 0 50Q-5 42 -6 29.4Z", h[0]) + line("M0 32V45M-9 19Q-5 17.4 -2 19M9 19Q5 17.4 2 19", h[2], 1, 'opacity=".6"'),
    full: (h) => fill("M-25 2Q-22 14 -15 19Q-6 14 0 18Q6 14 15 19Q22 14 25 2Q27 26 16 40Q6 52 0 54Q-6 52 -16 40Q-27 26 -25 2ZM-9 22Q0 19.6 9 22Q4 27 0 27Q-4 27 -9 22Z", h[0], 'fill-rule="evenodd"') + line("M-12 28Q-8 40 -3 48M12 28Q8 40 3 48M-19 18Q-17 30 -11 40M19 18Q17 30 11 40M0 31V50", h[2], 1.2, 'opacity=".5"'),
    stubble: (h) => fill("M-24 4Q-20 24 -10 31Q0 38 10 31Q20 24 24 4Q25 22 14 34Q0 44 -14 34Q-25 22 -24 4Z", h[0], 'opacity=".45"'),
  };

  /* ---------- capas ---------- */
  function cape(c, J, kind, out, inn, trim) {
    const cx = J.cx, S = J.L.s, w = cx - S[0], y = J.neck.y + 6, H = J.head;
    const spread = J.kind === "wolf" ? 1.05 : 1;
    let b = "", f = "";
    const bottom = kind === "short" ? 338 : kind === "wings" ? 470 : 552, ww = w * spread;
    if (kind === "wings") {
      /* asas de morcego: varas e membrana */
      const side = (s) => {
        const q = (x, yy) => [cx + s * x, yy];
        const tips = [q(ww + 128, y - 62), q(ww + 134, y + 108), q(ww + 96, y + 190), q(ww + 50, y + 238), q(ww * 0.6, y + 262)];
        let d = `M${P(q(10, y + 14))}Q${P(q(ww + 30, y - 40))} ${P(tips[0])}`;
        for (let i = 1; i < tips.length; i++) d += `Q${P(q((Math.abs(tips[i - 1][0] - cx) + Math.abs(tips[i][0] - cx)) / 2 - 26, (tips[i - 1][1] + tips[i][1]) / 2 + (i === 1 ? 8 : -20)))} ${P(tips[i])}`;
        return shape(d + `L${P(q(6, y + 120))}Z`, c.lin([inn.m, inn.d, out.d]), out.o, 2.6) + tips.slice(0, 4).map((t) => line(`M${P(q(ww * 0.7, y + 2))}Q${P(q((Math.abs(t[0] - cx) + ww) / 2, (t[1] + y) / 2 - 14))} ${P(t)}`, mix(out.m, out.l, 0.3), 3.4)).join("");
      };
      b += side(-1) + side(1);
    } else {
      const L = [[cx - w * 0.62, y], [cx - ww - 10, y + 26], [cx - ww - 26, y + 130], [cx - ww - 44, y + 260], [cx - ww - 54, bottom - 14]];
      const hem = kind === "torn" ? [[cx - ww - 40, bottom + 4], [cx - ww - 26, bottom - 26], [cx - ww - 6, bottom + 6], [cx - 34, bottom - 22], [cx - 20, bottom + 4], [cx, bottom - 26]] : [[cx - ww - 24, bottom + 6], [cx - 40, bottom - 2], [cx, bottom + 2]];
      const pts = L.concat(hem), all = pts.concat(flip(pts.slice(0, -1), cx));
      const d = kind === "torn" ? "M" + P(all[0]) + all.slice(1).map((p) => "L" + P(p)).join("") + "Z" : smooth(all);
      b += shape(d, c.lin([inn.d, inn.m, inn.d]), out.o, 2.6);
      /* dobras do forro */
      for (let i = -3; i <= 3; i++) if (i) b += line(`M${n(cx + i * w * 0.24)} ${n(y + 40)}Q${n(cx + i * ww * 0.36)} ${n(y + 210)} ${n(cx + i * (ww + 34) * 0.31)} ${n(bottom - 12)}`, i % 2 ? inn.l : darker(inn.d, 0.4), i % 2 ? 2 : 5, `opacity="${i % 2 ? 0.28 : 0.5}"`);
      /* abas de fora, por cima dos ombros */
      [-1, 1].forEach((s) => {
        const q = (x, yy) => [cx + s * x, yy];
        const edge = [q(w * 0.5, y - 2), q(ww + 6, y + 14), q(ww + 24, y + 90), q(ww + 42, y + 220), q(ww + 56, bottom - 16), q(ww + 34, bottom + 4), q(ww + 20, y + 260), q(ww + 6, y + 130), q(w * 0.86, y + 34)];
        b += shape(smooth(edge), c.lin(s < 0 ? [out.l, out.m, out.d] : [out.m, out.m, out.d], "d"), out.o, 2.2);
        b += line(smooth([q(ww + 6, y + 40), q(ww + 24, y + 150), q(ww + 42, y + 300)], true), out.l, 2, 'opacity=".35"');
        if (trim) b += line(smooth([q(w * 0.86, y + 34), q(ww + 6, y + 130), q(ww + 20, y + 260), q(ww + 34, bottom + 2)], true), trim, 2.4);
      });
    }
    /* gola alta */
    if (kind === "high" || kind === "wings") {
      const t = H.y - (J.kind === "wolf" ? 6 : 26), z = kind === "wings" ? 0.86 : 1;
      b += [-1, 1].map((s) => { const q = (x, yy) => [cx + s * x * z, yy]; return shape(`M${P(q(8, y + 14))}L${P(q(26, y - 12))}Q${P(q(36, t + 40))} ${P(q(62, t))}Q${P(q(60, y - 26))} ${P(q(w * 0.92, y + 12))}Z`, c.lin([inn.l, inn.m, inn.d]), out.o, 2.4) + line(`M${P(q(62, t))}Q${P(q(60, y - 26))} ${P(q(w * 0.92, y + 12))}`, trim || out.l, 2.4) + line(`M${P(q(30, y - 2))}Q${P(q(40, t + 44))} ${P(q(57, t + 12))}`, inn.l, 1.8, 'opacity=".4"'); }).join("");
    }
    if (kind === "fur") f += mane(cx, y + 6, w * 0.98, 20, 22, 0.42, c.lin([lighter(inn.l, 0.45), mix(inn.l, "#9a8f86", 0.5), "#4b4340"]), "#1b1716", "fur" + w);
    return { b: `<g class="wb-cloak">${b}</g>`, f };
  }

  /* ---------- cenários de origem (preenchem o quadro inteiro) ---------- */
  function stage(kind, faction, tint) {
    const c = new Ctx(), blood = faction === "bloodbound", R = rng("stage" + kind);
    const A = blood ? { sky: ["#170811", "#3b1020", "#6b2230"], moon: "#ff9c8c", far: "#2a0f1b", near: "#12070d", haze: "#a03a4a" } : { sky: ["#070b16", "#16243f", "#35557f"], moon: "#e6f0ff", far: "#12203a", near: "#080d18", haze: "#6f93c8" };
    const o = [];
    o.push(`<rect width="600" height="600" fill="${c.lin(A.sky)}"/>`);
    for (let i = 0; i < 46; i++) o.push(`<circle cx="${n(R() * 600)}" cy="${n(R() * 300)}" r="${n(0.5 + R() * 1.2)}" fill="#fff" opacity="${n(0.2 + R() * 0.6)}"/>`);
    const moon = (x, y, r) => c.glow(x, y, r * 2.8, A.moon, 0.42) + `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.rad([lighter(A.moon, 0.6), A.moon, mix(A.moon, A.sky[1], 0.35)], 0.38, 0.35, 0.75)}"/><g fill="${mix(A.moon, A.sky[2], 0.45)}" opacity=".45"><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.2}"/><circle cx="${x + r * 0.32}" cy="${y + r * 0.26}" r="${r * 0.27}"/><circle cx="${x + r * 0.1}" cy="${y - r * 0.5}" r="${r * 0.12}"/><circle cx="${x - r * 0.24}" cy="${y + r * 0.46}" r="${r * 0.14}"/></g>`;
    const ground = (y, col) => fill(`M0 ${y}Q150 ${y - 16} 300 ${y}T600 ${y}V600H0Z`, col || c.lin([A.far, A.near]));
    const tree = (x, y, h, s) => { const q = (a, b) => `${n(x + a * s)} ${n(y - b * h)}`; return line(`M${q(0, 0)}Q${q(8, 0.4)} ${q(0, 0.62)}M${q(3, 0.42)}Q${q(34, 0.6)} ${q(48, 0.86)}M${q(26, 0.6)}L${q(52, 0.62)}M${q(2, 0.56)}Q${q(-24, 0.72)} ${q(-32, 1)}M${q(-14, 0.72)}L${q(-44, 0.78)}M${q(0, 0.62)}L${q(10, 1.04)}`, A.near, h * 0.03) + line(`M${q(0, 0)}Q${q(8, 0.4)} ${q(0, 0.62)}`, A.near, h * 0.07); };
    const win = (x, y, w, h, col) => shape(`M${x} ${y + h}V${y + w / 2}Q${x} ${y} ${x + w / 2} ${y - w * 0.3}Q${x + w} ${y} ${x + w} ${y + w / 2}V${y + h}Z`, col, A.near, 3);
    if (kind === "exile") {
      o.push(moon(300, 178, 96), fill("M0 380L90 280L170 350L260 250L350 340L450 262L540 344L600 300V600H0Z", A.far), ground(430), fill("M240 600L290 430H312L390 600Z", mix(A.far, A.haze, 0.22), 'opacity=".7"'), tree(70, 470, 250, 1), tree(540, 462, 220, -1));
    } else if (kind === "survivor") {
      o.push(moon(420, 130, 52), fill("M0 420V300L50 250L100 300V270L150 220V300L200 280V420ZM600 420V260L560 230L520 280V250L470 210V330L420 300V420Z", A.far));
      [[34, 318], [66, 318], [126, 300], [540, 300], [488, 290]].forEach((p) => o.push(`<rect x="${p[0]}" y="${p[1]}" width="13" height="20" fill="#ffb35c" opacity=".85"/>`, c.glow(p[0] + 6, p[1] + 10, 24, "#ff9a3c", 0.4)));
      o.push(ground(420), line("M40 470L90 440M60 480L120 452M470 452L540 478M500 440L560 460", "#2b1c18", 9), c.glow(300, 520, 260, "#ff7a30", 0.16));
    } else if (kind === "acolyte") {
      const gl = ["#c23a55", "#3f74c9", "#d69c3c", "#5aa57a"];
      o.push(`<rect width="600" height="600" fill="${c.lin([mix(A.near, "#1a1a24", 0.4), A.far, A.near])}"/>`, win(222, 70, 156, 330, A.near));
      for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) o.push(`<rect x="${232 + k * 46}" y="${120 + r * 46}" width="42" height="42" fill="${gl[(r * 2 + k) % 4]}" opacity="${n(0.5 + R() * 0.4)}"/>`);
      o.push(`<circle cx="300" cy="102" r="26" fill="${A.moon}" opacity=".9"/>`, c.glow(300, 230, 260, A.moon, 0.26), fill("M232 396L120 600H480L368 396Z", A.moon, 'opacity=".1"'));
      [60, 130, 470, 540].forEach((x) => o.push(`<rect x="${x - 15}" y="40" width="30" height="470" fill="${c.lin([A.far, lighter(A.far, 0.12), A.near], "h")}"/>`, `<rect x="${x - 22}" y="498" width="44" height="16" fill="${A.far}"/>`));
      o.push(ground(510), [96, 170, 430, 504].map((x) => `<rect x="${x - 4}" y="478" width="8" height="40" fill="#e9dcc0"/>` + c.glow(x, 470, 30, "#ffb24d", 0.7) + fill(`M${x - 4} 476Q${x} 456 ${x + 4} 476Z`, "#ffe2a0")).join(""));
    } else if (kind === "outrider") {
      o.push(moon(170, 140, 60), fill("M0 360L80 210L150 330L240 170L330 330L420 200L500 320L600 220V600H0Z", A.far), fill("M240 170L218 214L240 204L256 220L268 206ZM80 210L64 244L82 236L96 248ZM420 200L402 236L420 226L438 244Z", lighter(A.moon, 0.2), 'opacity=".55"'));
      for (let i = 0; i < 15; i++) { const x = i * 43 + R() * 14, h = 90 + R() * 80, y = 452; o.push(fill(`M${n(x)} ${n(y - h)}L${n(x + 26)} ${y}H${n(x - 26)}ZM${n(x)} ${n(y - h * 0.7)}L${n(x + 32)} ${y + 8}H${n(x - 32)}Z`, i % 2 ? A.near : mix(A.near, A.far, 0.5))); }
      o.push(ground(450));
    } else if (kind === "heir") {
      const m = "#b98a4a";
      o.push(`<rect width="600" height="600" fill="${c.lin([mix(A.near, "#20131b", 0.5), A.far, A.near])}"/>`, win(90, 60, 90, 260, A.sky[2]), win(420, 60, 90, 260, A.sky[2]), moon(465, 130, 26));
      [-1, 1].forEach((s) => o.push(fill(`M${300 + s * 210} 0Q${300 + s * 120} 90 ${300 + s * 150} 430L${300 + s * 310} 446V0Z`, c.lin(blood ? ["#7d1b2c", "#3a0a14"] : ["#2c4775", "#101b31"])), line(`M${300 + s * 190} 60Q${300 + s * 152} 160 ${300 + s * 180} 430`, m, 2, 'opacity=".5"')));
      o.push(shape("M206 480V210L236 150L262 190L300 96L338 190L364 150L394 210V480Z", c.lin([mix(A.far, "#3a2430", 0.5), A.near]), m, 3), shape("M232 470V236Q300 150 368 236V470Z", c.lin(blood ? ["#6d1628", "#2b0710"] : ["#27406b", "#0f182b"]), m, 2), `<circle cx="300" cy="150" r="10" fill="${tint || A.moon}"/>`, ground(500, c.lin([mix(A.far, "#4a2f33", 0.3), A.near])), fill("M210 600L250 500H350L390 600Z", blood ? "#6b1526" : "#25406e", 'opacity=".8"'));
    } else if (kind === "bell warden") {
      o.push(moon(300, 150, 70), fill("M0 0H86V600H0ZM514 0H600V600H514ZM86 0Q300 150 514 0V-10H86Z", c.lin([mix(A.near, A.far, 0.4), A.near])), line("M300 0V110", "#3a2b20", 8), shape("M236 250Q250 224 252 176Q254 122 300 112Q346 122 348 176Q350 224 364 250Q300 274 236 250Z", c.lin(["#d9a95a", "#7d5523", "#3a2410"], "d"), "#160d07", 3.5), `<circle cx="300" cy="266" r="13" fill="#4a3014" stroke="#160d07" stroke-width="3"/>`, line("M258 180Q300 196 342 180M250 226Q300 246 350 226", "#f1cd85", 2.4, 'opacity=".6"'), ground(480), line("M86 420H200M400 420H514M86 440H190M410 440H514", A.near, 7));
      for (let i = 0; i < 7; i++) { const x = 130 + R() * 340, y = 60 + R() * 200; o.push(line(`M${n(x - 9)} ${n(y)}Q${n(x - 4)} ${n(y - 6)} ${n(x)} ${n(y)}Q${n(x + 4)} ${n(y - 6)} ${n(x + 9)} ${n(y)}`, A.near, 2.4)); }
    } else if (kind === "grave pilgrim") {
      o.push(moon(430, 140, 58), fill("M0 400L120 330L260 380L400 320L600 390V600H0Z", A.far), tree(92, 440, 260, 1.1));
      [[60, 470, 1], [170, 452, 0.8], [430, 452, 0.85], [540, 474, 1.05]].forEach((g, i) => { const [x, y, s] = g; o.push(shape(i % 2 ? `M${x - 24 * s} ${y}V${y - 60 * s}Q${x} ${y - 96 * s} ${x + 24 * s} ${y - 60 * s}V${y}Z` : `M${x - 7 * s} ${y}V${y - 52 * s}H${x - 26 * s}V${y - 66 * s}H${x - 7 * s}V${y - 92 * s}H${x + 7 * s}V${y - 66 * s}H${x + 26 * s}V${y - 52 * s}H${x + 7 * s}V${y}Z`, c.lin([mix(A.far, "#8a97a8", 0.3), A.near]), A.near, 2.4)); });
      o.push(ground(456), [[0, 90], [220, 60], [470, 90]].map((m) => `<ellipse cx="${m[0] + 60}" cy="478" rx="170" ry="24" fill="${A.haze}" opacity=".14"/>`).join(""));
    } else {
      o.push(c.glow(300, 230, 330, "#a14bff", 0.5), shape("M300 20L322 130L290 190L334 260L296 340L326 420L300 480L282 412L306 338L262 258L300 188L276 122Z", c.lin(["#fff0ff", "#d879ff", "#6a1fae"]), "#3b0f66", 3), line("M322 130L400 90L440 130M334 260L420 280L470 240M262 258L180 230L130 270M276 122L200 80L170 110M326 420L400 440", "#b86bff", 3, 'opacity=".8"'));
      for (let i = 0; i < 13; i++) { const x = 60 + R() * 480, y = 70 + R() * 330, s = 8 + R() * 22; o.push(shape(`M${n(x)} ${n(y - s)}L${n(x + s * 0.7)} ${n(y - s * 0.1)}L${n(x + s * 0.2)} ${n(y + s * 0.8)}L${n(x - s * 0.7)} ${n(y + s * 0.2)}Z`, c.lin([mix(A.far, "#7a4bb0", 0.5), A.near]), "#0b0614", 1.6)); }
      o.push(ground(470, c.lin(["#24123d", "#0a0613"])));
    }
    o.push(`<rect width="600" height="600" fill="${c.rad([A.near + "@0", A.near + "@0.1", A.near + "@0.78"], 0.5, 0.42, 0.72)}"/>`, `<ellipse cx="300" cy="566" rx="250" ry="30" fill="${A.haze}" opacity=".12"/>`);
    return `<svg class="ne-stage" viewBox="0 0 600 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${c.defs}</defs>${o.join("")}</svg>`;
  }

  window.WB_RIG = {
    fresh, n, clamp, mix, darker, lighter, rng, P, poly, smooth, mirror, flip, bone, trunk, Ctx, fill, line, shape, steps, tufts, ticks, mane,
    human, wolf, furLimb, wolfTail, wolfLeg, paw, wolfTorso, wolfArm, wolfHand, gripFingers, wolfHead,
    cloth, trousers, shoes, bareTorso, neck, torsoPath, legPath, armPath, sleeves, hand, bootPts, face, hairDraw, BEARDS, HAIR, cape, stage,
  };
})();
