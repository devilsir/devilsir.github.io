// Desenho químico: luz, esferas, moléculas 3D (geometria calculada) e vidraria.
(function(){
  const C = window.ChemCore = window.ChemCore || {}, U = C.Utils;
  const A = C.Art = {};

  A.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

  // ---------- cor ----------
  const parse = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  A.rgba = (hex, a) => { const [r, g, b] = parse(hex); return `rgba(${r},${g},${b},${a})`; };
  A.mix = (a, b, t) => { const p = parse(a), q = parse(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  // ---------- luz: sprites prontos, porque shadowBlur derruba placas fracas ----------
  const glows = new Map();
  A.glow = color => {
    if (glows.has(color)) return glows.get(color);
    const c = A.canvas(128, 128), g = c.getContext('2d'), d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    d.addColorStop(0, A.rgba(color, .9)); d.addColorStop(.18, A.rgba(color, .46)); d.addColorStop(.5, A.rgba(color, .12)); d.addColorStop(1, A.rgba(color, 0));
    g.fillStyle = d; g.fillRect(0, 0, 128, 128);
    glows.set(color, c);
    return c;
  };
  A.light = (g, x, y, r, color, alpha = 1) => {
    if (alpha <= 0.004) return;
    const op = g.globalCompositeOperation, al = g.globalAlpha;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * Math.min(1, alpha);
    g.drawImage(A.glow(color), x - r, y - r, r * 2, r * 2);
    g.globalCompositeOperation = op; g.globalAlpha = al;
  };

  // ---------- esfera vítrea ----------
  const balls = new Map();
  A.ball = color => {
    if (balls.has(color)) return balls.get(color);
    const s = 96, c = A.canvas(s, s), g = c.getContext('2d'), r = 46;
    let d = g.createRadialGradient(s * .37, s * .32, 2, s / 2, s / 2, r);
    d.addColorStop(0, A.mix(color, '#ffffff', .62)); d.addColorStop(.32, A.mix(color, '#ffffff', .12)); d.addColorStop(.72, A.mix(color, '#0b0e14', .34)); d.addColorStop(1, A.mix(color, '#0b0e14', .72));
    g.fillStyle = d; g.beginPath(); g.arc(s / 2, s / 2, r, 0, 7); g.fill();
    g.globalCompositeOperation = 'lighter';
    d = g.createRadialGradient(s * .64, s * .76, 1, s * .64, s * .76, s * .34);
    d.addColorStop(0, A.rgba(color, .34)); d.addColorStop(1, A.rgba(color, 0));
    g.fillStyle = d; g.beginPath(); g.arc(s / 2, s / 2, r, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(s * .36, s * .28, 8, 4.6, -.6, 0, 7); g.fill();
    balls.set(color, c);
    return c;
  };
  A.sphere = (g, x, y, r, color) => g.drawImage(A.ball(color), x - r * 1.043, y - r * 1.043, r * 2.086, r * 2.086);

  // ---------- elementos ----------
  A.atomColor = {H:'#e8e4db', C:'#565c66', N:'#6d93dd', O:'#dc6a58', F:'#9fd6c0', Cl:'#8ec77c', Br:'#b0563f', S:'#e3c45c', P:'#e29950', Na:'#b59be2', Mg:'#9fc7a6', Al:'#b4bcc8', K:'#a582d6', Ca:'#a9c79a', Fe:'#c6825a', Cu:'#cf8456', Zn:'#9fadbd', Ag:'#d3d6da', B:'#e0b7a4', Mn:'#a67fb5', Cr:'#8fa6b8'};
  A.atomRadius = {H:.31, C:.52, N:.5, O:.48, F:.44, Cl:.66, Br:.72, S:.66, P:.66, B:.55, Na:.78, Mg:.7, Al:.66, K:.86, Ca:.8, Fe:.68, Cu:.68, Zn:.66, Ag:.74, Mn:.68, Cr:.68};
  A.mass = {H:1.008, C:12.011, N:14.007, O:15.999, Fe:55.845, Na:22.99, Cl:35.45, Al:26.982, Ca:40.078};

  // ---------- vetores ----------
  const V = {add:(a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]], mul:(a, k) => [a[0]*k, a[1]*k, a[2]*k], dot:(a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross:(a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]};
  V.norm = a => { const l = Math.hypot(...a) || 1; return V.mul(a, 1 / l); };

  // ---------- moléculas ----------
  const VALENCE = {C:4, N:3, O:2, F:1, Cl:1, Br:1, H:1, S:2, P:3, B:3};
  const LONE = {O:2, N:1, S:2, P:1};
  const LENGTH = {C:1.5, N:1.42, O:1.38, F:1.34, Cl:1.7, Br:1.85, S:1.75, P:1.75, B:1.5, H:1.08};

  // Leitor mínimo de SMILES (cadeias, ramos, = e #). Basta para o Ensino Médio.
  A.smiles = text => {
    const atoms = [], bonds = [], stack = [];
    let prev = -1, order = 1;
    for (const tk of text.match(/Cl|Br|[CNOFSPB]|[=#()]/g) || []) {
      if (tk === '=') order = 2; else if (tk === '#') order = 3;
      else if (tk === '(') stack.push(prev); else if (tk === ')') prev = stack.pop();
      else { atoms.push(tk); if (prev >= 0) bonds.push([prev, atoms.length - 1, order]); prev = atoms.length - 1; order = 1; }
    }
    return {atoms, bonds};
  };

  // Posiciona cada vizinho segundo o número de regiões eletrônicas (4: 109,5°; 3: 120°; 2: 180°).
  A.build = ({atoms, bonds}) => {
    atoms = [...atoms]; bonds = bonds.map(b => [...b]);
    const heavy = atoms.length;
    for (let i = 0; i < heavy; i++) {
      const used = bonds.reduce((s, b) => s + (b[0] === i || b[1] === i ? b[2] : 0), 0);
      const free = (VALENCE[atoms[i]] ?? 0) - used;
      for (let k = 0; k < free; k++) { atoms.push('H'); bonds.push([i, atoms.length - 1, 1]); }
    }
    const near = atoms.map(() => []);
    for (const [a, b, o] of bonds) { near[a].push([b, o]); near[b].push([a, o]); }
    const pos = atoms.map(() => null);
    pos[0] = [0, 0, 0];
    const place = (i, from, ref) => {
      const list = near[i].map(n => n[0]).filter(n => n !== from);
      const regions = near[i].length + (near[i].length > 1 || i === 0 ? (LONE[atoms[i]] && !(atoms[i] === 'S' && near[i].length > 2) ? (atoms[i] === 'O' && near[i].length === 1 ? 0 : LONE[atoms[i]]) : 0) : 0);
      const angle = regions >= 4 ? 1.9106 : regions === 3 ? 2.0944 : Math.PI;
      let axis, p, start = 0;
      if (from < 0) { axis = [1, 0, 0]; p = [0, 1, 0]; }
      else { axis = V.norm(V.add(pos[from], V.mul(pos[i], -1))); p = V.add(ref, V.mul(axis, -V.dot(ref, axis))); p = Math.hypot(...p) < .01 ? V.norm(V.cross(axis, Math.abs(axis[0]) < .9 ? [1,0,0] : [0,1,0])) : V.norm(p); }
      const q = V.cross(axis, p), dirs = [];
      if (from < 0) { dirs.push(axis); start = 1; }
      const slots = Math.max(regions, near[i].length) - 1;
      for (let k = 0; k < slots; k++) {
        const f = slots ? k * 2 * Math.PI / (regions === 3 ? 2 : slots) : 0;
        dirs.push(V.add(V.mul(axis, Math.cos(angle)), V.mul(V.add(V.mul(p, Math.cos(f)), V.mul(q, Math.sin(f))), Math.sin(angle))));
      }
      list.forEach((n, k) => {
        const o = near[i].find(x => x[0] === n)[1];
        const len = Math.min(LENGTH[atoms[i]] ?? 1.5, 9) / 2 + (LENGTH[atoms[n]] ?? 1.5) / 2 - (o - 1) * .12;
        pos[n] = V.add(pos[i], V.mul(V.norm(dirs[k]), len));
      });
      list.forEach((n, k) => { const other = near[i].map(x => x[0]).find(x => x !== n); const r = other === undefined ? p : V.mul(V.add(pos[other], V.mul(pos[i], -1)), -1); place(n, i, r); });
    };
    if (atoms.length > 1) place(0, -1, [0, 1, 0]);
    return A.center({atoms, bonds, pos});
  };
  A.center = m => {
    const c = V.mul(m.pos.reduce(V.add, [0, 0, 0]), 1 / m.pos.length);
    m.pos = m.pos.map(p => V.add(p, V.mul(c, -1)));
    m.size = Math.max(.7, ...m.pos.map((p, i) => Math.hypot(...p) + (A.atomRadius[m.atoms[i]] || .6)));
    return m;
  };

  const ring = (n, r, phase = 0) => Array.from({length:n}, (_, i) => [Math.cos(phase + i * 2 * Math.PI / n) * r, Math.sin(phase + i * 2 * Math.PI / n) * r, 0]);
  const SPECIAL = {
    'H₂':() => ({atoms:['H','H'], bonds:[[0,1,1]], pos:[[-.37,0,0],[.37,0,0]]}),
    'CO':() => ({atoms:['C','O'], bonds:[[0,1,3]], pos:[[-.56,0,0],[.56,0,0]]}),
    'Fe':() => ({atoms:['Fe'], bonds:[], pos:[[0,0,0]]}),
    'Fe₂O₃':() => ({atoms:['Fe','Fe','O','O','O'], bonds:[[0,2,1],[0,3,1],[0,4,1],[1,2,1],[1,3,1],[1,4,1]], pos:[[0,1.05,0],[0,-1.05,0],...[0,1,2].map(i => [Math.cos(i*2.0944)*1.25, 0, Math.sin(i*2.0944)*1.25])]}),
    'C₆H₆':() => ({atoms:[...'CCCCCC',...'HHHHHH'], bonds:[...[0,1,2,3,4,5].map(i => [i,(i+1)%6,i%2?1:2]),...[0,1,2,3,4,5].map(i => [i,i+6,1])], pos:[...ring(6,1.4),...ring(6,2.45)]}),
    'NaCl':() => { const atoms = [], pos = [], bonds = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) { atoms.push((x+y+z) % 2 ? 'Na' : 'Cl'); pos.push([(x-1)*1.55,(y-1)*1.55,(z-1)*1.55]); } for (let i = 0; i < 27; i++) for (let j = i+1; j < 27; j++) if (Math.abs(Math.hypot(pos[i][0]-pos[j][0], pos[i][1]-pos[j][1], pos[i][2]-pos[j][2]) - 1.55) < .1) bonds.push([i,j,.4]); return {atoms, bonds, pos}; },
    'NaClO':() => ({atoms:['Na','Cl','O'], bonds:[[1,2,1]], pos:[[-2,0,0],[.6,0,0],[2.2,0,0]]})
  };
  const SMILES = {'O₂':'O=O', 'N₂':'N#N', 'H₂O':'O', 'NH₃':'N', 'CO₂':'C(=O)=O','CH₄':'C', 'BF₃':'B(F)(F)F', 'C₂H₆':'CC', 'C₂H₄':'C=C', 'C₂H₂':'C#C', 'H₂SO₄':'S(=O)(=O)(O)O', 'C₂H₆O':'CCO', 'C₂H₄O₂':'CC(=O)O', 'C₆H₁₂O₆':'OCC(O)C(O)C(O)C(O)C=O', '(C₂H₄)ₙ':'CCCCCCCCCC'};
  const molCache = new Map();
  // Aceita fórmula conhecida ("H₂O") ou SMILES ("smi:CC(O)C").
  A.mol = key => {
    if (molCache.has(key)) return molCache.get(key);
    const m = SPECIAL[key] ? A.center(SPECIAL[key]()) : A.build(A.smiles(key.startsWith('smi:') ? key.slice(4) : SMILES[key] || 'C'));
    molCache.set(key, m);
    return m;
  };

  // Desenha a molécula em (x,y); s = pixels por ângström; ry/rx = rotação.
  A.drawMol = (g, m, x, y, s, ry = 0, rx = 0, {highlight = null, bondColor = '#aeb4bd'} = {}) => {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const pts = m.pos.map(p => { const X = p[0]*cy + p[2]*sy, Z = -p[0]*sy + p[2]*cy, Y = p[1]*cx - Z*sx, Z2 = p[1]*sx + Z*cx, k = 1 + Z2 * .045; return [x + X*s*k, y - Y*s*k, Z2, k]; });
    const items = [];
    m.bonds.forEach(b => items.push({z:(pts[b[0]][2] + pts[b[1]][2]) / 2 - .02, b}));
    m.atoms.forEach((a, i) => items.push({z:pts[i][2], a, i}));
    items.sort((p, q) => p.z - q.z);
    g.lineCap = 'round';
    for (const it of items) {
      if (it.b) {
        const [a, b, o] = it.b, P = m.pos[a], Q = m.pos[b], L3 = Math.hypot(P[0]-Q[0], P[1]-Q[1], P[2]-Q[2]) || 1;
        // a ligação começa na superfície do átomo, não no centro
        const fa = o < 1 ? 0 : (A.atomRadius[m.atoms[a]] || .6) * .72 / L3, fb = o < 1 ? 0 : (A.atomRadius[m.atoms[b]] || .6) * .72 / L3, A0 = pts[a], B0 = pts[b];
        const p = [U.lerp(A0[0], B0[0], fa), U.lerp(A0[1], B0[1], fa)], q = [U.lerp(B0[0], A0[0], fb), U.lerp(B0[1], A0[1], fb)];
        const dx = q[0]-p[0], dy = q[1]-p[1], l = Math.hypot(dx, dy) || 1, nx = -dy/l, ny = dx/l;
        const w = Math.max(1.2, s * (o < 1 ? .05 : o > 1 ? .1 : .17)), n = Math.max(1, Math.round(o)), gap = s * .2;
        for (let k = 0; k < n; k++) {
          const off = (k - (n - 1) / 2) * gap;
          g.strokeStyle = A.mix(bondColor, '#10141b', U.clamp(.42 - it.z * .12, 0, .7)); g.lineWidth = w;
          g.beginPath(); g.moveTo(p[0] + nx*off, p[1] + ny*off); g.lineTo(q[0] + nx*off, q[1] + ny*off); g.stroke();
          if (o >= 1 && s > 16) { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = w * .28; g.beginPath(); g.moveTo(p[0] + nx*off - w*.2, p[1] + ny*off - w*.2); g.lineTo(q[0] + nx*off - w*.2, q[1] + ny*off - w*.2); g.stroke(); }
        }
      } else {
        const p = pts[it.i], r = (A.atomRadius[it.a] || .6) * s * p[3];
        if (highlight?.includes(it.i)) A.light(g, p[0], p[1], r * 2.6, '#f3d9a4', .6);
        A.sphere(g, p[0], p[1], r, A.atomColor[it.a] || '#a0a6b0');
      }
    }
  };

  // Carbono-60: icosaedro truncado, calculado a partir do icosaedro.
  A.fullerene = (() => {
    const f = (1 + Math.sqrt(5)) / 2, ico = [];
    for (const a of [-1, 1]) for (const b of [-f, f]) ico.push([0, a, b], [a, b, 0], [b, 0, a]);
    const pos = [], bonds = [], at = ico.map(() => []);
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(Math.hypot(ico[i][0]-ico[j][0], ico[i][1]-ico[j][1], ico[i][2]-ico[j][2]) - 2) < .01) {
      const p = V.add(V.mul(ico[i], 2/3), V.mul(ico[j], 1/3)), q = V.add(V.mul(ico[i], 1/3), V.mul(ico[j], 2/3));
      at[i].push(pos.length); pos.push(p); at[j].push(pos.length); pos.push(q); bonds.push([pos.length - 2, pos.length - 1]);
    }
    for (const five of at) for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) { const p = pos[five[a]], q = pos[five[b]]; if (Math.hypot(p[0]-q[0], p[1]-q[1], p[2]-q[2]) < .7) bonds.push([five[a], five[b]]); }
    return {pos:pos.map(V.norm), bonds};
  })();

  // ---------- nuvem de probabilidade de orbitais (assinatura do jogo) ----------
  // Amostragem por rejeição das formas angulares s, p, d e f.
  A.orbital = (kind, n, seed = 7) => {
    const rng = U.seeded(seed * 977 + 13), pts = new Float32Array(n * 3);
    const shape = {s:() => 1, p:(x, y, z) => z*z, d:(x, y, z) => (3*z*z - 1) ** 2 / 4, dx:(x, y) => (x*x - y*y) ** 2 * 1, f:(x, y, z) => (z * (x*x - y*y)) ** 2 * 6.7}[kind];
    let i = 0;
    while (i < n) {
      const z = rng() * 2 - 1, a = rng() * 6.2832, s = Math.sqrt(1 - z*z), x = Math.cos(a)*s, y = Math.sin(a)*s;
      if (rng() > shape(x, y, z)) continue;
      const r = kind === 's' ? .28 + .5 * Math.pow(rng(), .6) : .3 + .7 * Math.sqrt(rng()) * (.72 + .28 * rng());
      pts[i*3] = x*r; pts[i*3+1] = y*r; pts[i*3+2] = z*r; i++;
    }
    return pts;
  };

  // ---------- traço ----------
  A.round = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  A.line = (g, pts, close) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); };

  // ---------- vidraria ----------
  // Béquer com líquido. level 0..1. Devolve a área do líquido.
  A.beaker = (g, x, y, w, h, {level = 0, color = '#7fb2d8', alpha = .5, t = 0, marks = true, lip = true} = {}) => {
    const top = y, bottom = y + h, r = Math.min(16, w * .12), ly = bottom - 4 - (h - 16) * U.clamp(level, 0, 1);
    if (level > 0.005) {
      g.save();
      g.beginPath(); g.moveTo(x + 3, top); g.lineTo(x + 3, bottom - r); g.quadraticCurveTo(x + 3, bottom - 3, x + r, bottom - 3); g.lineTo(x + w - r, bottom - 3); g.quadraticCurveTo(x + w - 3, bottom - 3, x + w - 3, bottom - r); g.lineTo(x + w - 3, top); g.closePath(); g.clip();
      const d = g.createLinearGradient(0, ly, 0, bottom);
      d.addColorStop(0, A.rgba(color, alpha)); d.addColorStop(1, A.rgba(A.mix(color, '#05080d', .45), Math.min(1, alpha + .18)));
      g.fillStyle = d; g.beginPath(); g.moveTo(x, ly);
      for (let i = 0; i <= 12; i++) g.lineTo(x + w * i / 12, ly + Math.sin(t * 1.7 + i * .8) * 1.3);
      g.lineTo(x + w, bottom); g.lineTo(x, bottom); g.closePath(); g.fill();
      g.fillStyle = A.rgba(A.mix(color, '#ffffff', .55), .5 * Math.min(1, alpha + .3)); g.beginPath(); g.ellipse(x + w / 2, ly, w / 2 - 3, Math.min(6, w * .045), 0, 0, 7); g.fill();
      g.restore();
    }
    g.lineWidth = 2; g.lineJoin = 'round'; g.strokeStyle = 'rgba(226,234,240,.62)';
    g.beginPath(); if (lip) g.moveTo(x - 6, top - 3); else g.moveTo(x, top); g.lineTo(x, top + 3); g.lineTo(x, bottom - r); g.quadraticCurveTo(x, bottom, x + r, bottom); g.lineTo(x + w - r, bottom); g.quadraticCurveTo(x + w, bottom, x + w, bottom - r); g.lineTo(x + w, top + 3); if (lip) g.lineTo(x + w + 6, top - 3); g.stroke();
    if (marks) { g.strokeStyle = 'rgba(226,234,240,.34)'; g.lineWidth = 1; for (let i = 1; i < 5; i++) { const my = bottom - 4 - (h - 16) * i / 5; g.beginPath(); g.moveTo(x + w - 5, my); g.lineTo(x + w - (i % 2 ? 14 : 20), my); g.stroke(); } }
    const s = g.createLinearGradient(x, 0, x + w, 0);
    s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.08, 'rgba(255,255,255,.2)'); s.addColorStop(.15, 'rgba(255,255,255,.04)'); s.addColorStop(.86, 'rgba(255,255,255,0)'); s.addColorStop(.95, 'rgba(255,255,255,.1)'); s.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = s; g.fillRect(x + 2, top + 6, w - 4, h - 14);
    return {x:x + 5, y:ly + 4, w:w - 10, h:bottom - 6 - ly};
  };
  // Erlenmeyer; (x,y) = centro da base.
  A.flask = (g, x, y, w, h, {level = 0, color = '#7fb2d8', alpha = .5, t = 0} = {}) => {
    const n = w * .17, neck = y - h * .62, top = y - h;
    const path = () => { g.beginPath(); g.moveTo(x - n, top); g.lineTo(x - n, neck); g.lineTo(x - w/2 + 6, y - 12); g.quadraticCurveTo(x - w/2, y, x - w/2 + 14, y); g.lineTo(x + w/2 - 14, y); g.quadraticCurveTo(x + w/2, y, x + w/2 - 6, y - 12); g.lineTo(x + n, neck); g.lineTo(x + n, top); };
    if (level > .005) {
      g.save(); path(); g.clip();
      const ly = y - h * .6 * level, d = g.createLinearGradient(0, ly, 0, y);
      d.addColorStop(0, A.rgba(color, alpha)); d.addColorStop(1, A.rgba(A.mix(color, '#05080d', .4), Math.min(1, alpha + .15)));
      g.fillStyle = d; g.beginPath(); g.moveTo(x - w, ly); for (let i = 0; i <= 14; i++) g.lineTo(x - w/2 + w * i / 14, ly + Math.sin(t * 2.2 + i) * 1.4); g.lineTo(x + w, y); g.lineTo(x - w, y); g.closePath(); g.fill();
      g.restore();
    }
    path(); g.lineWidth = 2; g.lineJoin = 'round'; g.strokeStyle = 'rgba(226,234,240,.62)'; g.stroke();
    g.beginPath(); g.moveTo(x - n - 5, top); g.lineTo(x + n + 5, top); g.lineWidth = 3; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - n + 1, neck + 10); g.lineTo(x - w/2 + 18, y - 18); g.stroke();
  };
  // Mostrador analógico. v e marcas em fração 0..1.
  A.gauge = (g, x, y, r, v, {color = '#f3d9a4', ghost = null, label = '', ticks = 10} = {}) => {
    const a0 = Math.PI * .8, a1 = Math.PI * 2.2, at = f => a0 + (a1 - a0) * U.clamp(f, 0, 1);
    const d = g.createRadialGradient(x - r*.3, y - r*.4, r*.1, x, y, r); d.addColorStop(0, '#262d38'); d.addColorStop(1, '#10141b');
    g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(214,190,150,.55)'; g.stroke();
    g.strokeStyle = 'rgba(235,231,223,.55)'; for (let i = 0; i <= ticks; i++) { const a = at(i / ticks), l = i % 5 ? .87 : .8; g.lineWidth = i % 5 ? 1 : 1.8; g.beginPath(); g.moveTo(x + Math.cos(a)*r*.93, y + Math.sin(a)*r*.93); g.lineTo(x + Math.cos(a)*r*l, y + Math.sin(a)*r*l); g.stroke(); }
    const needle = (f, col, w) => { const a = at(f); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - Math.cos(a)*r*.16, y - Math.sin(a)*r*.16); g.lineTo(x + Math.cos(a)*r*.74, y + Math.sin(a)*r*.74); g.stroke(); };
    if (ghost !== null) needle(ghost, 'rgba(235,231,223,.35)', 2);
    needle(v, color, 3);
    g.fillStyle = '#d8c39b'; g.beginPath(); g.arc(x, y, r*.07, 0, 7); g.fill();
    if (label) { U.chemDraw(g, label, x, y + r*.5, {size:Math.max(11, r*.17), color:'rgba(235,231,223,.8)'}); }
  };
  // Balança de dois pratos. tilt > 0 desce à direita. Devolve o centro dos pratos.
  A.scale = (g, x, y, w, tilt) => {
    const a = U.clamp(tilt, -1, 1) * .2, dx = Math.cos(a) * w / 2, dy = Math.sin(a) * w / 2, brass = '#c9a56b';
    const pole = g.createLinearGradient(x - 6, 0, x + 6, 0); pole.addColorStop(0, '#6f5a38'); pole.addColorStop(.4, '#e3c591'); pole.addColorStop(1, '#6f5a38');
    g.fillStyle = pole; g.fillRect(x - 5, y, 10, 214); A.round(g, x - 70, y + 210, 140, 12, 5); g.fill();
    g.strokeStyle = brass; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x + dx, y + dy); g.stroke();
    g.strokeStyle = 'rgba(255,240,210,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - dx, y - dy - 2); g.lineTo(x + dx, y + dy - 2); g.stroke();
    g.fillStyle = '#ecd3a2'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
    const pans = [[x - dx, y - dy], [x + dx, y + dy]].map(([px, py]) => {
      const by = py + 128, r = Math.min(98, w * .24);
      g.strokeStyle = 'rgba(214,190,150,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px, py); g.lineTo(px - r, by); g.moveTo(px, py); g.lineTo(px + r, by); g.stroke();
      const d = g.createLinearGradient(0, by, 0, by + 16); d.addColorStop(0, '#d9bb84'); d.addColorStop(1, '#5e4a2c');
      g.fillStyle = d; g.beginPath(); g.moveTo(px - r - 4, by); g.quadraticCurveTo(px, by + 26, px + r + 4, by); g.closePath(); g.fill();
      return {x:px, y:by, r};
    });
    return {left:pans[0], right:pans[1]};
  };
})();
