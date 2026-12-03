// Cenário de cada fase, em camadas com paralaxe (unidades: a tela tem 720 de altura).
// Céu + papel, sol e raios, montanhas e névoas da página (repetidas espelhadas), peças únicas
// (penhasco com cascata, templo, árvores), lanternas no céu, névoa verde com relâmpagos,
// chão de tinta, pedras com inscrições, lanternas de pedra e capim em primeiro plano.
// Mais: lua e estrelas, raios de sol entre a névoa, garças cruzando o céu, vaga-lumes, neve,
// lago com o reflexo da lua, ponte de corda sobre o mar de nuvens e personagens das cinemáticas.
import { GROUND } from './player.js';
import { POSE, approach, solve, drawMonk } from './monk.js';
import { stroke, dab, wing } from './brush.js';
import { sfx } from '../sfx.js';

const VH = 720;
const GLYPHS = ['道', '水', '心', '光', '忍', '靜'];
const r1 = (x) => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

function paperPattern(ctx) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(90, 70, 40, ${Math.random() * 0.07})`;
    g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  g.strokeStyle = 'rgba(120, 95, 60, 0.08)';
  for (let i = 0; i < 40; i++) {
    g.beginPath();
    const x = Math.random() * 256, y = Math.random() * 256;
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.random() * 40 - 20, y + Math.random() * 40 - 20, x + Math.random() * 60 - 30, y + Math.random() * 60 - 30);
    g.stroke();
  }
  return ctx.createPattern(c, 'repeat');
}

export function createScene(ctx, art) {
  const paper = paperPattern(ctx);
  let S = null, skyL = [], bolt = null, boltT = 3, flash = 0, T = 0;
  const lanterns = [], steles = [], npcs = [], cranes = [], flies = [], flakes = [], stars = [];

  return {
    lanterns, steles, npcs,
    get flash() { return flash; },
    set stageFlash(v) { flash = v; },
    // personagem de cinemática (o mestre): { x, face, pose, look }
    npc(o) {
      const n = { x: 0, y: GROUND, face: 1, pose: 'master', look: 'master', alpha: 1, vx: 0, walk: 0, ...o };
      n.cur = { ...POSE[n.pose], hb: [...POSE[n.pose].hb], hf: [...POSE[n.pose].hf] };
      npcs.push(n);
      return n;
    },
    // bando de garças grandes passando perto da câmera (vista do mar de nuvens)
    flyby(n) {
      for (let i = 0; i < n; i++) cranes.push({ x: -0.25 - i * 0.07 - Math.random() * 0.05, y: 0.22 + Math.random() * 0.28, s: 1.3 + Math.random() * 0.9, v: 0.085 + Math.random() * 0.03, ph: Math.random() * 6, once: true });
    },
    set(stage) {
      S = stage;
      npcs.length = 0;
      const rnd = Math.random;
      cranes.length = 0;
      for (let i = 0; i < (S.cranes ?? 0); i++) cranes.push({ x: rnd() * 1.6 - 0.3, y: 0.12 + rnd() * 0.3, s: 0.5 + rnd() * 0.7, v: 0.012 + rnd() * 0.012, ph: rnd() * 6 });
      flies.length = 0;
      for (let i = 0; i < (S.fireflies ?? 0); i++) flies.push({ x: rnd() * 1400, y: 300 + rnd() * 300, ph: rnd() * 6, d: 0.6 + rnd() * 0.7 });
      flakes.length = 0;
      for (let i = 0; i < (S.snow ?? 0) * 140; i++) flakes.push({ x: rnd() * 1600, y: rnd() * 720, r: 1 + rnd() * 2.6, v: 30 + rnd() * 60, ph: rnd() * 6, d: 0.4 + rnd() * 1.2 });
      stars.length = 0;
      if (S.stars) for (let i = 0; i < 120; i++) stars.push({ x: rnd(), y: rnd() * 0.55, r: 0.4 + rnd() * 1.3, ph: rnd() * 6 });
      lanterns.length = 0;
      (S.lanterns ?? []).forEach((x) => lanterns.push({ x, lit: false, t: 0 }));
      steles.length = 0;
      (S.steles ?? []).forEach((s, i) => steles.push({ ...s, read: false, glyph: GLYPHS[(i + S.num.charCodeAt(0)) % GLYPHS.length] }));
      skyL = Array.from({ length: S.skyLanterns ?? 0 }, () => ({ x: Math.random(), y: Math.random(), s: 0.6 + Math.random(), v: 0.012 + Math.random() * 0.02, ph: Math.random() * 6 }));
      bolt = null; boltT = 2.5; flash = 0;
    },

    update(dt) {
      T += dt;
      for (const l of skyL) { l.y -= l.v * dt; if (l.y < -0.1) { l.y = 1.05; l.x = Math.random(); } }
      for (const c of cranes) { c.x += c.v * dt; if (c.x > 1.35) { if (c.once) c.gone = true; c.x = -0.35; c.y = 0.1 + Math.random() * 0.3; } }
      for (let i = cranes.length - 1; i >= 0; i--) if (cranes[i].gone) cranes.splice(i, 1);
      for (const f of flakes) { f.y += f.v * f.d * dt; f.x += Math.sin(T * 0.8 + f.ph) * 12 * dt - 14 * dt; if (f.y > 730) { f.y = -10; f.x = Math.random() * 1600; } }
      for (const n of npcs) {
        approach(n.cur, POSE[n.pose] ?? POSE.master, 1 - Math.exp(-dt * 6));
        n.x += n.vx * dt;
        if (n.vx) n.walk += dt * 6;
      }
      for (const l of lanterns) if (l.lit) l.t += dt;
      flash = Math.max(0, flash - dt * 4);
      if (S?.blight) {
        boltT -= dt;
        if (boltT <= 0) {
          boltT = 4 + Math.random() * 4;
          const pts = [[0.3 + Math.random() * 0.6, -0.02]];
          for (let i = 0; i < 7; i++) { const [x, y] = pts[pts.length - 1]; pts.push([x + (Math.random() - 0.55) * 0.08, y + 0.06 + Math.random() * 0.04]); }
          bolt = { pts, t: 0 };
          flash = 1;
          sfx('heavy');
        }
        if (bolt) { bolt.t += dt; if (bolt.t > 0.45) bolt = null; }
      }
    },

    // tudo o que fica atrás dos personagens
    drawBack(ctx, cam, t, VW) {
      const g = ctx.createLinearGradient(0, 0, 0, VH);
      g.addColorStop(0, S.sky[0]); g.addColorStop(0.6, S.sky[1]); g.addColorStop(1, S.sky[2]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VW, VH);
      if (!S.dark) { ctx.fillStyle = paper; ctx.fillRect(0, 0, VW, VH); }

      if (stars.length) drawStars(ctx, stars, VW, t);
      if (S.moon) drawMoon(ctx, S.moon, VW, t, cam);
      if (S.sun) drawSun(ctx, S.sun, VW, t, cam);
      if (S.rays) drawRays(ctx, S.sun ?? S.moon, S.rays, VW, t, cam);
      if (S.blight) drawBlightGlow(ctx, VW, t, cam);
      for (const c of cranes) drawCrane(ctx, ((c.x * VW * 1.3 - cam * 0.03) % (VW * 1.7) + VW * 1.7) % (VW * 1.7) - VW * 0.3, c.y * VH, c.s, t + c.ph, S.dark);
      const span = VW * 1.2;
      for (const l of skyL) drawSkyLantern(ctx, ((((l.x * span - cam * 0.05) % span) + span) % span) - VW * 0.1, l.y * VH * 0.8, l.s, t + l.ph);
      if (bolt) drawBolt(ctx, bolt, VW);

      const layers = S.layers;
      for (let i = 0; i < layers.length; i++) {
        const L = layers[i];
        if (L.fog) drawFog(ctx, art[`fog-${L.fog}`], L, cam, t, VW);
        else if (L.lake) drawLake(ctx, L, S, cam, t, VW);
        else if (L.drift) drawFog(ctx, art[L.img], L, cam, t, VW);
        else drawRepeat(ctx, art[L.img], L, cam, VW);
        for (const p of S.props) if (p.d < 1 && p.d >= L.d && p.d < (layers[i + 1]?.d ?? 1)) drawProp(ctx, art[p.img], p, cam, t);
      }
    },

    // chão e peças no plano do andarilho (coordenadas do mundo; a câmera já está aplicada)
    drawWorld(ctx, cam, t, VW, fx) {
      if (S.ground === 'bridge') drawBridgeUnder(ctx, art, cam, t, VW);
      for (const p of S.props) if (p.d >= 1) drawProp(ctx, art[p.img], { ...p, d: 0 }, 0, t);
      for (const s of steles) drawStele(ctx, s, t);
      for (const l of lanterns) drawStoneLantern(ctx, l, t);
      if (S.ground === 'bridge') drawBridge(ctx, cam, VW, t);
      else drawGround(ctx, art, cam, VW, S);
      fx.drawGround(ctx);
      for (const n of npcs) {
        const pose = n.vx ? { ...n.cur, f1: 0.3 * Math.sin(n.walk), b1: -0.3 * Math.sin(n.walk) } : n.cur;
        ctx.globalAlpha = n.alpha;
        drawMonk(ctx, solve(pose), { x: n.x, y: n.y, face: n.face, look: n.look, ink: n.ink ?? '#2b241c', back: '#3e352b', sash: '#6b5a3a', accent: '#8a7a5a', ground: GROUND, t });
        ctx.globalAlpha = 1;
      }
    },

    // primeiro plano: capim e névoa baixa passando na frente
    drawFront(ctx, cam, t, VW) {
      for (const f of flies) drawFirefly(ctx, ((f.x - cam * f.d) % 1500 + 1500) % 1500 - 50, f.y + Math.sin(t * 0.9 + f.ph) * 30, t + f.ph);
      if (S.frontBamboo) drawRepeat(ctx, art['bamboo-near'], { d: 1.45, bottom: -60, h: 900, a: 1 }, cam + 400, VW, 2.4);
      // capim do primeiro plano: tufos de pinceladas finas que afinam na ponta e balançam
      const off = cam * 1.35;
      const grass = S.dark ? '#050403' : S.ground === 'snow' ? 'rgba(90, 100, 112, .55)' : '#0f0c09';
      for (let k = Math.floor(off / 140) - 1; k < (off + VW) / 140 + 1 && S.ground !== 'bridge' && S.ground !== 'snow'; k++) {
        if (r1(k) < 0.45) continue;
        const x = k * 140 - off + r1(k + 9) * 80, h = 34 + r1(k + 3) * 54;
        for (let b = 0; b < 7; b++) {
          const bx = x - 24 + b * 8, sway = Math.sin(t * 1.6 + k + b) * 6, hh = h * (0.55 + r1(k * 7 + b) * 0.5), lean = (b - 3) * 4;
          stroke(ctx, [[bx, VH + 4], [bx + lean * 0.4 + sway * 0.4, VH - hh * 0.5], [bx + lean + sway, VH - hh]], 5 + r1(k + b) * 3, { taper: [0.05, 1], color: grass, steps: 4 });
        }
      }
      const fogImg = art[S.blight ? 'fog-dark' : 'fog-soft'];
      if (fogImg) drawFog(ctx, fogImg, { d: 1.2, bottom: -40, h: 150, a: S.dark ? (S.blight ? 0.6 : 0.28) : 0.5, speed: 22 }, cam, t, VW);
      if (flakes.length) {
        ctx.fillStyle = '#fbfbf8';
        for (const f of flakes) {
          const x = ((f.x - cam * f.d * 0.5) % 1600 + 1600) % 1600 - 100;
          ctx.globalAlpha = 0.55 + 0.4 * (f.d / 1.6);
          ctx.beginPath(); ctx.arc(x, f.y, f.r * f.d, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    },
  };
}

function drawRepeat(ctx, img, L, cam, VW, gap = 1) {
  if (!img) return;
  const h = L.h, w = ((h * img.width) / img.height) * gap, y = VH - L.bottom - h, off = cam * L.d;
  ctx.globalAlpha = L.a ?? 1;
  for (let k = Math.floor(off / w); k * w - off < VW; k++) {
    const x = k * w - off;
    if (gap !== 1) { if (((k % 3) + 3) % 3 === 1) continue; ctx.drawImage(img, x, y, w / gap, h); continue; }
    // 1 px de sobra entre os ladrilhos: sem fresta clara na emenda
    if (((k % 2) + 2) % 2) { ctx.save(); ctx.translate(x + w + 0.5, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, w + 1, h); ctx.restore(); }
    else ctx.drawImage(img, x - 0.5, y, w + 1, h);
  }
  ctx.globalAlpha = 1;
}

function drawFog(ctx, img, L, cam, t, VW) {
  if (!img) return;
  const h = L.h, w = (h * img.width) / img.height, y = VH - L.bottom - h;
  const off = (cam * L.d + t * (L.speed ?? 10)) % w;
  ctx.globalAlpha = L.a ?? 0.8;
  for (let x = -off; x < VW; x += w) ctx.drawImage(img, x - 0.5, y, w + 1.5, h);
  ctx.globalAlpha = 1;
}

function drawProp(ctx, img, p, cam, t) {
  if (!img) return;
  const h = p.h, w = (h * img.width) / img.height;
  const x = p.x - cam * p.d - w / 2, y = VH - p.bottom - h;
  ctx.globalAlpha = p.a ?? 1;
  if (p.flip) { ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, w, h); ctx.restore(); }
  else ctx.drawImage(img, x, y, w, h);
  ctx.globalAlpha = 1;
  if (p.falls) drawFalls(ctx, x + w * 0.586, y + h * 0.07, w * 0.034, h * 0.8, t);
}

// cascata em pincel: fios de água claros que tremem, riscos que descem e névoa na base
function drawFalls(ctx, x, y, w, h, t) {
  const cx = x + w / 2;
  for (let i = 0; i < 6; i++) {
    const off = (i - 2.5) * w * 0.22, wob = Math.sin(t * 3 + i * 1.7) * w * 0.06;
    const a = i === 2 || i === 3 ? 0.95 : 0.55;
    ctx.globalAlpha = a;
    stroke(ctx, [[cx + off, y], [cx + off * 1.05 + wob, y + h * 0.35], [cx + off * 1.15 - wob, y + h * 0.7], [cx + off * 1.3, y + h * 0.9]],
      w * (i === 2 || i === 3 ? 0.42 : 0.26), { taper: [0.5, 0.3], color: '#f7f3e8', steps: 5 });
  }
  // riscos de espuma descendo
  for (let i = 0; i < 10; i++) {
    const k = (i * 0.137 + t * 0.85) % 1, yy = y + k * h * 0.85, xx = cx + (((i * 37) % 9) - 4) * w * 0.09;
    ctx.globalAlpha = 0.5 * Math.sin(Math.PI * k);
    stroke(ctx, [[xx, yy], [xx, yy + 18 + (i % 3) * 10]], 2.2, { taper: [0.8, 0.8], color: '#9a9283', steps: 2 });
  }
  // névoa da queda: aguadas macias que sobem
  for (let i = 0; i < 5; i++) {
    const k = (t * 0.4 + i / 5) % 1, r = w * (1.4 + k * 1.8);
    const g = ctx.createRadialGradient(cx + (i - 2) * w * 0.5, y + h * 0.9 - k * 40, 0, cx + (i - 2) * w * 0.5, y + h * 0.9 - k * 40, r);
    g.addColorStop(0, `rgba(250, 247, 238, ${0.55 * (1 - k)})`); g.addColorStop(1, 'rgba(250, 247, 238, 0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(cx + (i - 2) * w * 0.5 - r, y + h * 0.9 - k * 40 - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
}

function drawSun(ctx, s, VW, t, cam) {
  const x = s.x * VW - cam * 0.02, y = (s.rise ? s.y + 0.04 * Math.sin(t * 0.1) : s.y) * VH;
  // raios girando devagar, cintilando
  ctx.save();
  ctx.translate(x, y);
  ctx.globalCompositeOperation = 'screen';
  for (let band = 0; band < 2; band++) {
    ctx.rotate((band ? -1 : 1) * (t * 0.02) + band * 0.13);
    const n = band ? 14 : 22;
    ctx.globalAlpha = (band ? 0.16 : 0.12) * (0.75 + 0.25 * Math.sin(t * (band ? 1.3 : 0.8)));
    ctx.fillStyle = s.warm ? '#ffd98a' : '#fff0c8';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, wa = band ? 0.05 : 0.025;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - wa) * 900, Math.sin(a - wa) * 900);
      ctx.lineTo(Math.cos(a + wa) * 900, Math.sin(a + wa) * 900);
      ctx.fill();
    }
  }
  ctx.restore();
  const halo = ctx.createRadialGradient(x, y, s.r * 0.6, x, y, s.r * 3.2);
  halo.addColorStop(0, 'rgba(255, 226, 160, 0.5)'); halo.addColorStop(1, 'rgba(255, 226, 160, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(x, y, s.r * 3.2, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(x, y, 0, x, y, s.r);
  g.addColorStop(0, s.warm ? 'rgba(214, 74, 40, 0.55)' : 'rgba(190, 60, 36, 0.4)');
  g.addColorStop(0.8, s.warm ? 'rgba(214, 74, 40, 0.42)' : 'rgba(190, 60, 36, 0.3)');
  g.addColorStop(1, 'rgba(190, 60, 36, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill();
}

function drawBlightGlow(ctx, VW, t, cam) {
  const blobs = [[0.62, 0.5, 0.45], [0.82, 0.58, 0.35], [0.4, 0.62, 0.3]];
  for (const [bx, by, br] of blobs) {
    const x = bx * VW - cam * 0.03, y = by * VH, r = br * VW * (1 + Math.sin(t * 0.7 + bx * 9) * 0.06);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(142, 224, 58, 0.42)'); g.addColorStop(0.5, 'rgba(90, 170, 30, 0.18)'); g.addColorStop(1, 'rgba(60, 120, 20, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function drawBolt(ctx, b, VW) {
  ctx.save();
  ctx.globalAlpha = 1 - b.t / 0.45;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const [c, w] of [['#0b0907', 16], ['#f4efe4', 6]]) {
    ctx.strokeStyle = c; ctx.lineWidth = w;
    ctx.beginPath();
    b.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * VW, y * VH) : ctx.moveTo(x * VW, y * VH)));
    ctx.stroke();
  }
  ctx.restore();
}

function drawSkyLantern(ctx, x, y, s, t) {
  const w = 10 * s, h = 13 * s;
  x += Math.sin(t * 0.8) * 8;
  const g = ctx.createRadialGradient(x, y, 0, x, y, w * 2.4);
  g.addColorStop(0, 'rgba(255, 190, 90, 0.5)'); g.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, w * 2.4, 0, Math.PI * 2); ctx.fill();
  const b = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
  b.addColorStop(0, '#e0782a'); b.addColorStop(0.6, '#ffc35a'); b.addColorStop(1, '#fff2b8');
  ctx.fillStyle = b;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, w * 0.35); ctx.fill();
}

function groundY(x) { return GROUND + 3 * Math.sin(x * 0.013) + 2 * Math.sin(x * 0.037 + 1); }

// chão: faixa pintada (pincelada grossa no topo, aguada e cerdas secas) + tufos de capim
function drawGround(ctx, art, cam, VW, S) {
  const style = S.ground ?? 'earth';
  const key = S.blight ? 'ground-dark' : style === 'snow' ? 'ground-snow' : style === 'stone' ? 'ground-stone' : style === 'moss' ? 'ground-moss' : S.dark ? 'ground-dark' : 'ground-earth';
  ctx.save();
  ctx.translate(cam, 0);
  drawRepeat(ctx, art[key], { d: 1, bottom: VH - (GROUND - 20) - 150, h: 150 }, cam, VW);
  ctx.restore();
  if (style === 'stone' || style === 'snow') return;
  const x0 = cam - 40, x1 = cam + VW + 40;
  const leaf = S.blight ? '#0c0a07' : style === 'moss' ? '#0a0d08' : '#16120d';
  for (let k = Math.floor(x0 / 46); k * 46 < x1; k++) {
    if (r1(k + 50) < 0.55) continue;
    const x = k * 46 + r1(k) * 30, y = GROUND + 2;
    for (let b = -2; b <= 2; b++) stroke(ctx, [[x + b * 3, y], [x + b * 5, y - 8], [x + b * 8, y - 13 - r1(k + b) * 9]], 2.6, { taper: [0.1, 1], color: leaf, steps: 3 });
  }
}

function drawStele(ctx, s, t) {
  const x = s.x, y = GROUND + 2, w = 46, h = 120;
  stroke(ctx, [[x, y - 8], [x + 1, y - h / 2], [x, y - h + 14]], w, { taper: [0, 0.12], color: '#2a251d', width: (u) => 1 - 0.04 * Math.sin(u * 9), steps: 4 });
  stroke(ctx, [[x - 33, y - 5], [x, y - 7], [x + 33, y - 5]], 15, { taper: [0.3, 0.3], color: '#1a1611' });
  ctx.globalAlpha = 0.6;
  stroke(ctx, [[x - w / 2 + 6, y - h + 22], [x - w / 2 + 4, y - h / 2], [x - w / 2 + 7, y - 20]], 1.8, { taper: [0.7, 0.8], color: '#f7f2e6' });
  ctx.globalAlpha = 1;
  const glow = s.read ? 0.6 + 0.4 * Math.sin(t * 2) : 0.55;
  ctx.fillStyle = s.read ? `rgba(242, 195, 24, ${glow})` : 'rgba(239, 228, 198, 0.55)';
  ctx.font = '700 26px "Noto Serif SC", "Songti SC", serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s.glyph, x, y - h + 40);
  ctx.fillText('言', x, y - h + 74);
  if (s.read) {
    const g = ctx.createRadialGradient(x, y - 60, 0, x, y - 60, 120);
    g.addColorStop(0, 'rgba(242, 195, 24, 0.18)'); g.addColorStop(1, 'rgba(242, 195, 24, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - 60, 120, 0, Math.PI * 2); ctx.fill();
  }
}

// lanterna de pedra (tōrō) em pinceladas: base, haste, plataforma, câmara de luz e chapéu
function drawStoneLantern(ctx, l, t) {
  const x = l.x, y = GROUND + 2, ink = '#221d16';
  if (l.lit) {
    const f = 0.85 + 0.15 * Math.sin(t * 9 + x) * Math.sin(t * 5.3);
    const g = ctx.createRadialGradient(x, y - 74, 0, x, y - 74, 110);
    g.addColorStop(0, `rgba(255, 200, 90, ${0.45 * f})`); g.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - 74, 110, 0, Math.PI * 2); ctx.fill();
  }
  stroke(ctx, [[x - 24, y - 5], [x, y - 6], [x + 24, y - 5]], 12, { taper: [0.3, 0.3], color: ink });
  stroke(ctx, [[x, y - 10], [x, y - 57]], 13, { taper: [0.1, 0.1], color: ink, steps: 2 });
  stroke(ctx, [[x - 20, y - 59], [x, y - 60], [x + 20, y - 59]], 8, { taper: [0.3, 0.3], color: ink });
  ctx.fillStyle = l.lit ? `rgba(255, ${190 + Math.sin(t * 11 + x) * 25}, 80, 1)` : '#3a3228';
  ctx.fillRect(x - 11, y - 87, 22, 25);
  stroke(ctx, [[x - 12, y - 62], [x - 12, y - 88]], 5, { taper: [0.2, 0.2], color: ink, steps: 2 });
  stroke(ctx, [[x + 12, y - 62], [x + 12, y - 88]], 5, { taper: [0.2, 0.2], color: ink, steps: 2 });
  ctx.fillStyle = ink;
  ctx.beginPath(); ctx.moveTo(x - 31, y - 87); ctx.quadraticCurveTo(x - 12, y - 92, x - 6, y - 104); ctx.quadraticCurveTo(x, y - 112, x + 6, y - 104); ctx.quadraticCurveTo(x + 12, y - 92, x + 31, y - 87); ctx.quadraticCurveTo(x, y - 84, x - 31, y - 87); ctx.fill();
  dab(ctx, x, y - 112, 4, 5, Math.PI / 2, ink);
}

// ---------- céu noturno, lua, raios, garças, vaga-lumes, lago ----------
function drawStars(ctx, stars, VW, t) {
  ctx.fillStyle = '#f4efe0';
  for (const s of stars) {
    ctx.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.3 + s.ph * 3));
    ctx.beginPath(); ctx.arc(s.x * VW, s.y * VH, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, m, VW, t, cam) {
  const x = m.x * VW - cam * 0.015, y = m.y * VH, r = m.r;
  const halo = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 4.5);
  halo.addColorStop(0, 'rgba(236, 232, 214, .38)'); halo.addColorStop(1, 'rgba(236, 232, 214, 0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r * 4.5, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, '#fbf8ec'); g.addColorStop(1, '#e2dcc4');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160, 150, 120, .18)';
  for (const [dx, dy, rr] of [[-0.3, -0.1, 0.22], [0.25, 0.2, 0.16], [0.1, -0.35, 0.12], [-0.1, 0.35, 0.1]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, Math.PI * 2); ctx.fill(); }
  // fiapos de nuvem passando na frente
  ctx.fillStyle = 'rgba(40, 46, 60, .55)';
  for (let i = 0; i < 3; i++) {
    const cx = x + (((t * (6 + i * 3) + i * 140) % 520) - 260), cy = y + (i - 1) * r * 0.55;
    ctx.beginPath(); ctx.ellipse(cx, cy, r * (1.1 + i * 0.3), r * 0.09, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRays(ctx, src, R, VW, t, cam) {
  if (!src) return;
  const x = src.x * VW - cam * 0.02, y = src.y * VH;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const n = R.n ?? 6;
  for (let i = 0; i < n; i++) {
    const a = (R.a ?? 1.9) + (i - n / 2) * (R.spread ?? 0.12) + Math.sin(t * 0.2 + i) * 0.02;
    const w0 = 0.022 + (i % 3) * 0.01, L = 1100;
    const al = (R.alpha ?? 0.12) * (0.6 + 0.4 * Math.sin(t * 0.5 + i * 1.7));
    // três camadas cada vez mais largas e fracas: a borda do raio se desfaz como aguada
    for (const [m, f] of [[1, 0.45], [1.9, 0.3], [3, 0.2]]) {
      const w = w0 * m;
      const g = ctx.createLinearGradient(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L);
      g.addColorStop(0, `rgba(255, 228, 170, ${al * f})`); g.addColorStop(1, 'rgba(255, 228, 170, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a - w) * L, y + Math.sin(a - w) * L);
      ctx.lineTo(x + Math.cos(a + w) * L, y + Math.sin(a + w) * L);
      ctx.fill();
    }
  }
  ctx.restore();
}

// garça-de-coroa-vermelha em pincel: corpo em aguada clara, pescoço preto num só traço,
// asas largas com as penas da ponta em tinta abrindo como dedos, pernas esticadas atrás
export function drawCrane(ctx, x, y, s, t, dark) {
  const ph = t * 2.6;
  // batida: desce rápido, sobe devagar
  const f = Math.sin(ph) > 0 ? Math.sin(ph) * 0.95 : Math.sin(ph) * 0.6;
  const paper = dark ? '#d9d4c6' : '#f7f2e6', ink = '#16130f';
  ctx.save();
  ctx.translate(x, y + Math.sin(ph) * -3 * s + Math.sin(t * 0.7) * 5);
  ctx.scale(s, s);
  ctx.rotate(-0.04 + Math.sin(ph) * 0.03);
  // asa de trás (mais apagada)
  ctx.globalAlpha *= 0.75;
  wing(ctx, 4, -5, f * 0.85, { fill: dark ? '#b9b4a8' : '#e6decd', tip: '#2b251e', len: 54 });
  ctx.globalAlpha /= 0.75;
  // pernas
  stroke(ctx, [[-14, 2], [-34, 5], [-52, 7]], 2.2, { taper: [0.2, 0.6], color: '#2b251e' });
  // cauda preta
  stroke(ctx, [[-10, -2], [-22, 0], [-30, 3]], 9, { taper: [0.3, 0.9], color: ink });
  // corpo
  stroke(ctx, [[-22, 0], [-4, -1], [14, -3]], 17, { taper: [0.75, 0.55], bulge: 0.15, color: paper });
  stroke(ctx, [[-18, 6], [0, 6], [14, 2]], 1.6, { taper: [0.9, 0.9], color: 'rgba(22,19,15,.55)' });
  // pescoço e cabeça
  stroke(ctx, [[10, -4], [24, -7], [36, -7], [46, -9]], 5.2, { taper: [0.15, 0.2], color: ink });
  ctx.fillStyle = paper;
  dab(ctx, 47, -9, 3.6, 2.8, -0.1);
  dab(ctx, 46, -11.5, 2, 1.3, -0.1, '#c0392b');
  stroke(ctx, [[49, -9], [55, -8], [61, -7]], 2.2, { taper: [0.1, 1], color: '#6b604d' });
  // asa da frente
  wing(ctx, 2, -6, f, { fill: paper, tip: ink, len: 60, line: 'rgba(22,19,15,.55)' });
  ctx.restore();
}

function drawFirefly(ctx, x, y, t) {
  const a = 0.4 + 0.6 * Math.max(0, Math.sin(t * 2.2));
  const g = ctx.createRadialGradient(x, y, 0, x, y, 14);
  g.addColorStop(0, `rgba(230, 255, 150, ${a})`); g.addColorStop(1, 'rgba(230, 255, 150, 0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(250, 255, 210, ${a})`; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
}

// lago: faixa de água escura com o reflexo da lua tremulando em traços
function drawLake(ctx, L, S, cam, t, VW) {
  const top = VH - L.bottom - L.h, h = L.h;
  const g = ctx.createLinearGradient(0, top, 0, top + h);
  g.addColorStop(0, 'rgba(58,65,82,0)'); g.addColorStop(0.14, L.c0 ?? '#3a4152'); g.addColorStop(1, L.c1 ?? '#1a1f29');
  ctx.fillStyle = g; ctx.fillRect(0, top, VW, h);
  // margem do outro lado: um traço longo de tinta com juncos
  const off = (cam * L.d) % 400;
  ctx.globalAlpha = 0.6;
  stroke(ctx, [[-20, top + 14], [VW * 0.3, top + 17], [VW * 0.7, top + 13], [VW + 20, top + 16]], 5, { taper: [0.9, 0.9], color: '#141820' });
  for (let x = -off; x < VW; x += 400) for (let k = 0; k < 6; k++) stroke(ctx, [[x + k * 9, top + 16], [x + k * 9 + 3, top + 2 - (k % 3) * 5]], 1.8, { taper: [0.1, 1], color: '#141820', steps: 2 });
  ctx.globalAlpha = 1;
  const src = S.moon ?? S.sun;
  if (src) {
    const x = src.x * VW - cam * 0.015;
    // reflexo da lua: pinceladas curtas que tremem e se afinam conforme se afastam
    for (let i = 0; i < 12; i++) {
      const y = top + 14 + i * ((h - 18) / 12), w = (src.r * 1.3) * (1 - i / 18) * (0.55 + 0.45 * Math.sin(t * 2 + i * 1.7));
      const cx = x + Math.sin(t * 1.3 + i) * 6 + Math.sin(i * 2.3) * 8;
      ctx.globalAlpha = 0.55 - i * 0.03;
      stroke(ctx, [[cx - w / 2, y], [cx, y + Math.sin(t + i) * 1.2], [cx + w / 2, y]], 3.2 - i * 0.12, { taper: [0.9, 0.9], color: '#f6f0d7', steps: 3 });
    }
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = 'rgba(220, 225, 235, .18)'; ctx.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    const y = top + 10 + i * h / 10, off = ((cam * L.d + t * 12 + i * 90) % 300);
    ctx.beginPath();
    for (let x = -off; x < VW; x += 300) { ctx.moveTo(x, y); ctx.lineTo(x + 60 + (i % 3) * 30, y); }
    ctx.stroke();
  }
}

// ponte de corda: pranchas sobre o vazio, cordas que caem entre os postes, nuvens lá embaixo
const POST = 520;
function drawBridgeUnder(ctx, art, cam, t, VW) {
  const img = art['cloud-sun'];
  if (img) {
    ctx.save();
    ctx.translate(cam, 0);
    drawFog(ctx, img, { d: 1, bottom: -150, h: 330, a: 0.95, speed: 14 }, cam, t, VW);
    ctx.restore();
  }
  // pilares de rocha que sobem do mar de nuvens e seguram a ponte (somem na névoa embaixo)
  for (let k = Math.floor((cam - 600) / (POST * 3)); k * POST * 3 < cam + VW + 600; k++) {
    const x = k * POST * 3, top = GROUND + 6;
    const g = ctx.createLinearGradient(0, top, 0, VH + 10);
    g.addColorStop(0, 'rgba(36,30,23,1)'); g.addColorStop(0.55, 'rgba(60,48,36,.75)'); g.addColorStop(1, 'rgba(120,90,60,0)');
    ctx.fillStyle = g;
    // rocha cárstica: lados irregulares que se alargam para baixo
    const L = [[x - 46, top + 4], [x - 52, top + 30], [x - 47, top + 52], [x - 60, top + 80], [x - 66, top + 110], [x - 80, VH + 10]];
    const R = [[x + 44, top + 2], [x + 40, top + 26], [x + 54, top + 48], [x + 50, top + 74], [x + 66, top + 104], [x + 74, VH + 10]];
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    ctx.quadraticCurveTo(x - 30, top - 8, x - 6, top - 4);
    ctx.quadraticCurveTo(x + 22, top - 10, R[0][0], R[0][1]);
    for (let i = 1; i < R.length; i++) ctx.quadraticCurveTo(R[i - 1][0] + 6, (R[i - 1][1] + R[i][1]) / 2, R[i][0], R[i][1]);
    for (let i = L.length - 1; i >= 0; i--) ctx.lineTo(L[i][0], L[i][1]);
    ctx.fill();
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 6; i++) stroke(ctx, [[x - 38 + i * 13, top + 6 + (i % 2) * 6], [x - 42 + i * 14, top + 40], [x - 48 + i * 16, top + 80 + (i % 3) * 14]], 3 + (i % 2) * 2, { taper: [0.2, 0.95], color: '#120f0b' });
    ctx.globalAlpha = 1;
    stroke(ctx, [[x - 46, top + 4], [x - 6, top - 5], [x + 44, top + 2]], 4, { taper: [0.8, 0.8], color: '#120f0b' });
  }
  // um véu de nuvem na frente da base dos pilares: eles nascem do mar branco
  if (img) {
    ctx.save();
    ctx.translate(cam, 0);
    drawFog(ctx, img, { d: 1.08, bottom: -230, h: 330, a: 0.85, speed: 22 }, cam, t, VW);
    ctx.restore();
  }
}
function drawBridge(ctx, cam, VW, t) {
  const x0 = cam - 60, x1 = cam + VW + 60, deck = GROUND + 2;
  // cordas de baixo
  ctx.strokeStyle = '#2a2016'; ctx.lineWidth = 3;
  for (let k = Math.floor(x0 / POST); k * POST < x1; k++) {
    const a = k * POST, b = a + POST;
    ctx.beginPath(); ctx.moveTo(a, deck + 10); ctx.quadraticCurveTo((a + b) / 2, deck + 34, b, deck + 10); ctx.stroke();
  }
  // pranchas: uma viga em pincelada e tábuas em toques curtos
  stroke(ctx, [[x0, deck + 4], [x1, deck + 4]], 9, { taper: [0, 0], color: '#2e2218', steps: 2 });
  for (let x = Math.floor(x0 / 22) * 22; x < x1; x += 22) {
    const r = r1(x / 22);
    stroke(ctx, [[x + 2, deck - 1 + r * 2], [x + 10, deck - 2 + r * 2], [x + 18, deck - 1 + r * 2]], 7 + r * 2, { taper: [0.35, 0.35], color: r < 0.5 ? '#4a3826' : '#3a2b1d', steps: 2 });
  }
  ctx.strokeStyle = 'rgba(247,242,230,.25)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, deck - 1); ctx.lineTo(x1, deck - 1); ctx.stroke();
  // postes e corrimão de corda
  for (let k = Math.floor(x0 / POST); k * POST < x1 + POST; k++) {
    const a = k * POST, b = a + POST, sway = Math.sin(t * 1.1 + k) * 3;
    ctx.strokeStyle = '#1e170f'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(a, deck + 12); ctx.lineTo(a, deck - 78); ctx.stroke();
    ctx.strokeStyle = '#b8322a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(a, deck - 74); ctx.lineTo(a + 6, deck - 58 + sway); ctx.stroke();
    ctx.strokeStyle = '#2a2016'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(a, deck - 72); ctx.quadraticCurveTo((a + b) / 2, deck - 36 + sway, b, deck - 72); ctx.stroke();
    ctx.lineWidth = 1.2;
    for (let i = 1; i < 10; i++) {
      const x = a + (POST * i) / 10, u = i / 10, ry = deck - 72 + 4 * u * (1 - u) * (36 + sway);
      ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x, deck); ctx.stroke();
    }
  }
}
