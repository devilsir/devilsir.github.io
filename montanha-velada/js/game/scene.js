// Cenário de cada fase, em camadas com paralaxe (unidades: a tela tem 720 de altura).
// Céu + papel, sol e raios, montanhas e névoas da página (repetidas espelhadas), peças únicas
// (penhasco com cascata, templo, árvores), lanternas no céu, névoa verde com relâmpagos,
// chão de tinta, pedras com inscrições, lanternas de pedra e capim em primeiro plano.
import { GROUND } from './player.js';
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
  let S = null, skyL = [], bolt = null, boltT = 3, flash = 0;
  const lanterns = [], steles = [];

  return {
    lanterns, steles,
    get flash() { return flash; },
    set(stage) {
      S = stage;
      lanterns.length = 0;
      (S.lanterns ?? []).forEach((x) => lanterns.push({ x, lit: false, t: 0 }));
      steles.length = 0;
      (S.steles ?? []).forEach((s, i) => steles.push({ ...s, read: false, glyph: GLYPHS[(i + S.num.charCodeAt(0)) % GLYPHS.length] }));
      skyL = Array.from({ length: S.skyLanterns ?? 0 }, () => ({ x: Math.random(), y: Math.random(), s: 0.6 + Math.random(), v: 0.012 + Math.random() * 0.02, ph: Math.random() * 6 }));
      bolt = null; boltT = 2.5; flash = 0;
    },

    update(dt) {
      for (const l of skyL) { l.y -= l.v * dt; if (l.y < -0.1) { l.y = 1.05; l.x = Math.random(); } }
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

      if (S.sun) drawSun(ctx, S.sun, VW, t, cam);
      if (S.blight) drawBlightGlow(ctx, VW, t, cam);
      const span = VW * 1.2;
      for (const l of skyL) drawSkyLantern(ctx, ((((l.x * span - cam * 0.05) % span) + span) % span) - VW * 0.1, l.y * VH * 0.8, l.s, t + l.ph);
      if (bolt) drawBolt(ctx, bolt, VW);

      const layers = S.layers;
      for (let i = 0; i < layers.length; i++) {
        const L = layers[i];
        if (L.fog) drawFog(ctx, art[`fog-${L.fog}`], L, cam, t, VW);
        else drawRepeat(ctx, art[L.img], L, cam, VW);
        for (const p of S.props) if (p.d < 1 && p.d >= L.d && p.d < (layers[i + 1]?.d ?? 1)) drawProp(ctx, art[p.img], p, cam, t);
      }
    },

    // chão e peças no plano do andarilho (coordenadas do mundo; a câmera já está aplicada)
    drawWorld(ctx, cam, t, VW, fx) {
      for (const p of S.props) if (p.d >= 1) drawProp(ctx, art[p.img], { ...p, d: 0 }, 0, t);
      for (const s of steles) drawStele(ctx, s, t);
      for (const l of lanterns) drawStoneLantern(ctx, l, t);
      drawGround(ctx, cam, VW, S.dark);
      fx.drawGround(ctx);
    },

    // primeiro plano: capim e névoa baixa passando na frente
    drawFront(ctx, cam, t, VW) {
      const off = cam * 1.35;
      ctx.fillStyle = S.dark ? '#050403' : '#0f0c09';
      for (let k = Math.floor(off / 140) - 1; k < (off + VW) / 140 + 1; k++) {
        if (r1(k) < 0.45) continue;
        const x = k * 140 - off + r1(k + 9) * 80, h = 30 + r1(k + 3) * 50;
        ctx.beginPath();
        ctx.moveTo(x - 30, VH);
        for (let b = 0; b < 6; b++) {
          const bx = x - 24 + b * 9, sway = Math.sin(t * 1.6 + k + b) * 5;
          ctx.quadraticCurveTo(bx + sway, VH - h * (0.6 + r1(k * 7 + b) * 0.5), bx + 5 + sway * 1.4, VH - h * (0.7 + r1(k + b) * 0.5));
          ctx.lineTo(bx + 7, VH);
        }
        ctx.fill();
      }
      const fogImg = art[S.dark ? 'fog-dark' : 'fog-soft'];
      if (fogImg) drawFog(ctx, fogImg, { d: 1.2, bottom: -40, h: 150, a: S.dark ? 0.6 : 0.5, speed: 22 }, cam, t, VW);
    },
  };
}

function drawRepeat(ctx, img, L, cam, VW) {
  if (!img) return;
  const h = L.h, w = (h * img.width) / img.height, y = VH - L.bottom - h, off = cam * L.d;
  ctx.globalAlpha = L.a ?? 1;
  for (let k = Math.floor(off / w); k * w - off < VW; k++) {
    const x = k * w - off;
    if (((k % 2) + 2) % 2) { ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, w, h); ctx.restore(); }
    else ctx.drawImage(img, x, y, w, h);
  }
  ctx.globalAlpha = 1;
}

function drawFog(ctx, img, L, cam, t, VW) {
  if (!img) return;
  const h = L.h, w = (h * img.width) / img.height, y = VH - L.bottom - h;
  const off = (cam * L.d + t * (L.speed ?? 10)) % w;
  ctx.globalAlpha = L.a ?? 0.8;
  for (let x = -off; x < VW; x += w) ctx.drawImage(img, x, y, w + 1, h);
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

// cascata: coluna branca com faixas que descem, base em espuma
function drawFalls(ctx, x, y, w, h, t) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, 'rgba(246,241,228,0)'); g.addColorStop(0.25, '#f1ebdc'); g.addColorStop(0.5, '#fff'); g.addColorStop(0.75, '#f1ebdc'); g.addColorStop(1, 'rgba(246,241,228,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h * 0.92);
  ctx.fillStyle = 'rgba(200, 190, 170, 0.45)';
  for (let i = 0; i < 9; i++) {
    const yy = y + ((i * 0.13 + t * 0.9) % 1) * h * 0.9;
    ctx.fillRect(x + w * 0.2, yy, w * 0.6, 4 + (i % 3) * 3);
  }
  for (let i = 0; i < 6; i++) {
    const k = (t * 0.5 + i / 6) % 1;
    ctx.fillStyle = `rgba(250, 247, 238, ${0.7 * (1 - k)})`;
    ctx.beginPath();
    ctx.ellipse(x + w / 2 + (i - 2.5) * w * 0.6, y + h * 0.9 - k * 30, w * (0.8 + k), w * (0.5 + k * 0.6), 0, 0, Math.PI * 2);
    ctx.fill();
  }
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

function drawGround(ctx, cam, VW, dark) {
  const x0 = cam - 40, x1 = cam + VW + 40;
  const g = ctx.createLinearGradient(0, GROUND - 10, 0, VH);
  g.addColorStop(0, dark ? '#0c0a07' : '#1c1812'); g.addColorStop(1, dark ? '#040302' : '#2a241b');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x0, VH);
  for (let x = x0; x <= x1; x += 16) ctx.lineTo(x, groundY(x) - 2 * r1(Math.floor(x / 16)));
  ctx.lineTo(x1, VH);
  ctx.closePath();
  ctx.fill();
  // pincel seco claro no alto do chão
  ctx.strokeStyle = dark ? 'rgba(142, 224, 58, 0.25)' : 'rgba(247, 242, 230, 0.35)';
  ctx.lineWidth = 2;
  for (let k = Math.floor(x0 / 90); k * 90 < x1; k++) {
    if (r1(k) < 0.4) continue;
    const x = k * 90 + r1(k + 1) * 40, len = 30 + r1(k + 2) * 70;
    ctx.beginPath(); ctx.moveTo(x, groundY(x) + 6); ctx.lineTo(x + len, groundY(x + len) + 5 + r1(k + 3) * 4); ctx.stroke();
  }
  // tufos de capim no alto do chão
  ctx.strokeStyle = dark ? '#0c0a07' : '#1c1812';
  ctx.lineWidth = 2.2;
  for (let k = Math.floor(x0 / 46); k * 46 < x1; k++) {
    if (r1(k + 50) < 0.5) continue;
    const x = k * 46 + r1(k) * 30, y = groundY(x);
    for (let b = -2; b <= 2; b++) { ctx.beginPath(); ctx.moveTo(x + b * 3, y); ctx.quadraticCurveTo(x + b * 5, y - 8, x + b * 8, y - 12 - r1(k + b) * 8); ctx.stroke(); }
  }
}

function drawStele(ctx, s, t) {
  const x = s.x, y = GROUND + 2, w = 46, h = 120;
  ctx.fillStyle = '#2a251d';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, [16, 16, 4, 4]); ctx.fill();
  ctx.fillStyle = '#1a1611';
  ctx.fillRect(x - w / 2 - 8, y - 14, w + 16, 14);
  ctx.strokeStyle = 'rgba(247, 242, 230, 0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x - w / 2 + 5, y - h + 18); ctx.quadraticCurveTo(x - w / 2 + 3, y - h / 2, x - w / 2 + 6, y - 18); ctx.stroke();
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

function drawStoneLantern(ctx, l, t) {
  const x = l.x, y = GROUND + 2;
  if (l.lit) {
    const f = 0.85 + 0.15 * Math.sin(t * 9 + x) * Math.sin(t * 5.3);
    const g = ctx.createRadialGradient(x, y - 74, 0, x, y - 74, 110);
    g.addColorStop(0, `rgba(255, 200, 90, ${0.45 * f})`); g.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - 74, 110, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#221d16';
  ctx.fillRect(x - 22, y - 10, 44, 10);
  ctx.fillRect(x - 6, y - 56, 12, 46);
  ctx.fillRect(x - 18, y - 60, 36, 6);
  ctx.fillStyle = l.lit ? `rgba(255, ${190 + Math.sin(t * 11 + x) * 25}, 80, 1)` : '#3a3228';
  ctx.fillRect(x - 13, y - 88, 26, 26);
  ctx.fillStyle = '#221d16';
  ctx.fillRect(x - 13, y - 88, 4, 26); ctx.fillRect(x + 9, y - 88, 4, 26);
  ctx.beginPath(); ctx.moveTo(x - 30, y - 88); ctx.quadraticCurveTo(x, y - 104, x + 30, y - 88); ctx.lineTo(x + 18, y - 96); ctx.lineTo(x, y - 110); ctx.lineTo(x - 18, y - 96); ctx.closePath(); ctx.fill();
}
