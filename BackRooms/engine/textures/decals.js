// =============================================================================
// engine/textures/decals.js — texturas avulsas: painel de luz, cookie da lanterna, sprites, portas, placas, marcas, papel, telas, quadros, prédios, água, tapete
// (extraído de textures.js)
// =============================================================================
import * as THREE from 'three';
import { FBM, clampTex, ctx2d, heightToNormalCanvas, makeCanvas, mulberry32, pick, toTexture } from './util.js';
import { metal, wood } from './floors.js';

// ===========================================================================
// Texturas auxiliares
// ===========================================================================

/** Difusor da luminária (multiplicado por cor HDR por instância). */
export function lightPanelTexture() {
  const W = 128;
  const H = 256;
  const c = makeCanvas(W, H);
  const k = ctx2d(c);
  k.fillStyle = '#e9e7df';
  k.fillRect(0, 0, W, H);
  for (const tx of [W * 0.3, W * 0.7]) {
    const g = k.createLinearGradient(tx - 22, 0, tx + 22, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    k.fillStyle = g;
    k.fillRect(tx - 22, 10, 44, H - 20);
  }
  k.strokeStyle = 'rgba(160,155,140,0.35)';
  for (let x = 0; x < W; x += 6) { k.beginPath(); k.moveTo(x, 0); k.lineTo(x, H); k.stroke(); }
  for (let y = 0; y < H; y += 6) { k.beginPath(); k.moveTo(0, y); k.lineTo(W, y); k.stroke(); }
  k.strokeStyle = '#6b6860';
  k.lineWidth = 8;
  k.strokeRect(0, 0, W, H);
  const rng = mulberry32(77);
  for (let i = 0; i < 9; i++) {
    k.fillStyle = 'rgba(40,35,25,0.55)';
    k.beginPath();
    k.ellipse(10 + rng() * (W - 20), H * 0.75 + rng() * H * 0.2, 2 + rng() * 2, 1 + rng(), rng() * 3, 0, Math.PI * 2);
    k.fill();
  }
  return clampTex(c);
}

/** Cookie (gobo) da lanterna. */
export function flashlightCookie() {
  const S = 256;
  const c = makeCanvas(S, S);
  const k = ctx2d(c);
  k.fillStyle = '#000';
  k.fillRect(0, 0, S, S);
  const cx = S / 2;
  const g = k.createRadialGradient(cx, cx, 0, cx, cx, S / 2);
  g.addColorStop(0.0, 'rgb(255,250,235)');
  g.addColorStop(0.18, 'rgb(235,225,200)');
  g.addColorStop(0.3, 'rgb(150,140,120)');
  g.addColorStop(0.36, 'rgb(95,90,78)');
  g.addColorStop(0.44, 'rgb(130,122,105)');
  g.addColorStop(0.75, 'rgb(55,50,42)');
  g.addColorStop(1.0, 'rgb(0,0,0)');
  k.fillStyle = g;
  k.fillRect(0, 0, S, S);
  const rng = mulberry32(1234);
  for (let i = 0; i < 40; i++) {
    k.strokeStyle = `rgba(0,0,0,${0.05 + rng() * 0.1})`;
    k.lineWidth = 1 + rng() * 2;
    k.beginPath();
    const a = rng() * Math.PI * 2;
    const r = rng() * S * 0.35;
    k.moveTo(cx + Math.cos(a) * r, cx + Math.sin(a) * r);
    k.lineTo(cx + Math.cos(a + 0.2) * (r + 20), cx + Math.sin(a + 0.2) * (r + 20));
    k.stroke();
  }
  return clampTex(c);
}

/** Sprite circular suave (partículas, brilhos). */
export function particleSprite() {
  const S = 64;
  const c = makeCanvas(S, S);
  const k = ctx2d(c);
  const g = k.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  k.fillStyle = g;
  k.fillRect(0, 0, S, S);
  return clampTex(c);
}

/**
 * Folha de porta. styles: metal | wood | hotel | party | hospital | reinforced | office
 * @param {string} style
 * @param {string} [label] número do quarto / placa
 */
export function doorTexture(style, label = '') {
  const W = 256;
  const H = 512;
  const c = makeCanvas(W, H);
  const k = ctx2d(c);
  const rng = mulberry32(style.length * 97 + label.length * 13 + 5);
  const bases = { metal: '#9d9378', wood: '#7a4f2c', hotel: '#5a1f18', party: '#f29bc0', hospital: '#c9d6cf', reinforced: '#4d5348', office: '#b8ae98' };
  k.fillStyle = bases[style] || '#888';
  k.fillRect(0, 0, W, H);
  if (style === 'wood' || style === 'hotel') {
    for (let i = 0; i < 40; i++) {
      k.strokeStyle = `rgba(30,15,5,${0.08 + rng() * 0.12})`;
      k.beginPath();
      const x = rng() * W;
      k.moveTo(x, 0);
      k.bezierCurveTo(x + 10, H / 3, x - 10, (2 * H) / 3, x + 5, H);
      k.stroke();
    }
    k.strokeStyle = 'rgba(0,0,0,0.45)';
    k.lineWidth = 6;
    k.strokeRect(30, 30, W - 60, H * 0.4);
    k.strokeRect(30, H * 0.5, W - 60, H * 0.44);
    k.strokeStyle = 'rgba(255,220,180,0.15)';
    k.lineWidth = 2;
    k.strokeRect(36, 36, W - 72, H * 0.4 - 12);
  }
  if (style === 'metal' || style === 'reinforced' || style === 'hospital') {
    k.strokeStyle = 'rgba(30,30,25,0.5)';
    k.lineWidth = 3;
    k.strokeRect(24, 30, W - 48, H * 0.38);
    k.strokeRect(24, H * 0.5, W - 48, H * 0.44);
    k.fillStyle = '#5b5850';
    k.fillRect(20, H * 0.47, W - 40, 16);
    if (style === 'hospital') {
      k.fillStyle = 'rgba(200,230,255,0.6)';
      k.fillRect(W * 0.3, 60, W * 0.4, 110);
      k.strokeRect(W * 0.3, 60, W * 0.4, 110);
    }
  }
  if (style === 'reinforced') {
    for (let i = 0; i < 3; i++) {
      k.fillStyle = '#2f332c';
      k.fillRect(0, H * (0.2 + i * 0.3), W, 26);
    }
    k.save();
    k.beginPath();
    k.rect(0, H * 0.06, W, 22);
    k.clip();
    for (let x = -40; x < W + 40; x += 24) {
      k.fillStyle = '#d9b51c';
      k.beginPath();
      k.moveTo(x, H * 0.06);
      k.lineTo(x + 12, H * 0.06);
      k.lineTo(x - 10, H * 0.06 + 22);
      k.lineTo(x - 22, H * 0.06 + 22);
      k.fill();
    }
    k.restore();
  }
  if (style === 'party') {
    const pal = ['#ffd23f', '#3bceac', '#6a4cff', '#ff5f7e', '#ffffff'];
    for (let i = 0; i < 80; i++) {
      k.fillStyle = pick(rng, pal);
      k.beginPath();
      k.arc(rng() * W, rng() * H, 3 + rng() * 9, 0, Math.PI * 2);
      k.fill();
    }
    k.strokeStyle = '#fff';
    k.lineWidth = 6;
    k.strokeRect(14, 14, W - 28, H - 28);
  }
  if (style === 'office') {
    k.fillStyle = 'rgba(150,190,210,0.55)';
    k.fillRect(W * 0.62, 50, W * 0.22, H * 0.5);
  }
  if (label) {
    const plate = style === 'hotel';
    k.fillStyle = plate ? '#c9a13a' : '#e8e2cc';
    k.fillRect(W / 2 - 60, H * 0.14, 120, 50);
    k.fillStyle = plate ? '#2a1405' : '#1f2a22';
    k.font = `bold ${label.length > 4 ? 20 : 34}px Georgia, serif`;
    k.textAlign = 'center';
    k.textBaseline = 'middle';
    k.fillText(label, W / 2, H * 0.14 + 26);
  }
  for (let i = 0; i < 300; i++) {
    k.fillStyle = `rgba(${60 + rng() * 40},${40 + rng() * 20},20,${rng() * 0.12})`;
    k.fillRect(rng() * W, H * 0.8 + rng() * H * 0.2, 1 + rng() * 4, 1 + rng() * 3);
  }
  return clampTex(c);
}

/** Placa luminosa (EXIT, números do Hub…). */
export function signTexture(text, { fg = '#7dffa0', bg = '#062a0e', border = '#2fd65a', w = 256, h = 96, arrow = false } = {}) {
  const c = makeCanvas(w, h);
  const k = ctx2d(c);
  k.fillStyle = bg;
  k.fillRect(0, 0, w, h);
  k.strokeStyle = border;
  k.lineWidth = 4;
  k.strokeRect(6, 6, w - 12, h - 12);
  k.fillStyle = fg;
  const size = Math.min(h * 0.6, (w * 1.4) / Math.max(3, text.length));
  k.font = `bold ${size}px "Arial Black", Arial, sans-serif`;
  k.textAlign = 'center';
  k.textBaseline = 'middle';
  k.fillText(text, w / 2 + (arrow ? 14 : 0), h / 2 + 3);
  if (arrow) {
    k.beginPath();
    k.moveTo(30, h / 2);
    k.lineTo(50, h / 2 - 16);
    k.lineTo(50, h / 2 + 16);
    k.closePath();
    k.fill();
  }
  return clampTex(c);
}

/** Caixote de madeira com estêncil. */
export function crateTexture(label = 'SUPRIMENTOS') {
  const S = 256;
  const c = makeCanvas(S, S);
  const k = ctx2d(c);
  const rng = mulberry32(31 + label.length);
  k.fillStyle = '#9c7a4a';
  k.fillRect(0, 0, S, S);
  for (let i = 0; i < 5; i++) {
    const v = 0.8 + rng() * 0.3;
    k.fillStyle = `rgb(${(156 * v) | 0},${(122 * v) | 0},${(74 * v) | 0})`;
    k.fillRect(0, (i * S) / 5 + 2, S, S / 5 - 4);
  }
  k.strokeStyle = '#5b4224';
  k.lineWidth = 22;
  k.strokeRect(11, 11, S - 22, S - 22);
  k.beginPath();
  k.moveTo(20, 20);
  k.lineTo(S - 20, S - 20);
  k.stroke();
  k.fillStyle = 'rgba(20,15,10,0.65)';
  k.font = 'bold 22px monospace';
  k.textAlign = 'center';
  k.fillText(label, S / 2, S * 0.62);
  return clampTex(c);
}

/** Quadro de avisos de cortiça. */
export function noticeBoardTexture() {
  const W = 512;
  const H = 320;
  const c = makeCanvas(W, H);
  const k = ctx2d(c);
  const rng = mulberry32(404);
  k.fillStyle = '#a7774a';
  k.fillRect(0, 0, W, H);
  for (let i = 0; i < 4000; i++) {
    k.fillStyle = rng() < 0.5 ? 'rgba(60,35,15,0.3)' : 'rgba(210,170,120,0.3)';
    k.fillRect(rng() * W, rng() * H, 2, 2);
  }
  k.fillStyle = '#ece4cf';
  k.save();
  k.translate(40, 30);
  k.rotate(-0.04);
  k.fillRect(0, 0, 220, 170);
  k.strokeStyle = '#2b3a8c';
  k.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    k.beginPath();
    let x = 20 + rng() * 180;
    let y = 20 + rng() * 130;
    k.moveTo(x, y);
    for (let j = 0; j < 3; j++) {
      if (rng() < 0.5) x = 10 + rng() * 200;
      else y = 10 + rng() * 150;
      k.lineTo(x, y);
    }
    k.stroke();
  }
  k.fillStyle = '#c0281e';
  k.font = 'bold 16px monospace';
  k.fillText('X', 150, 90);
  k.fillText('?', 60, 140);
  k.restore();
  for (let i = 0; i < 6; i++) {
    const x = 280 + (i % 2) * 110 + rng() * 10;
    const y = 20 + Math.floor(i / 2) * 95 + rng() * 10;
    k.save();
    k.translate(x, y);
    k.rotate((rng() - 0.5) * 0.15);
    k.fillStyle = rng() < 0.3 ? '#f4e27a' : '#f2efe6';
    k.fillRect(0, 0, 95, 80);
    k.strokeStyle = 'rgba(30,30,40,0.6)';
    for (let l = 0; l < 6; l++) {
      k.beginPath();
      k.moveTo(8, 14 + l * 10);
      k.lineTo(8 + 30 + rng() * 50, 14 + l * 10);
      k.stroke();
    }
    k.restore();
    k.fillStyle = pick(rng, ['#d12', '#1a5', '#24c', '#fc0']);
    k.beginPath();
    k.arc(x + 47, y + 4, 5, 0, Math.PI * 2);
    k.fill();
  }
  k.strokeStyle = '#5b3a1c';
  k.lineWidth = 16;
  k.strokeRect(0, 0, W, H);
  return clampTex(c);
}

/** Decalques de exploradores: 'arrow' (seta spray), 'shelter' (marca de abrigo), 'x'. */
export function markTexture(kind, color = '#ff7a1a') {
  const S = 256;
  const c = makeCanvas(S, S);
  const k = ctx2d(c);
  const rng = mulberry32(kind.length * 7 + color.length);
  const spray = (fn) => {
    k.save();
    k.strokeStyle = color;
    k.fillStyle = color;
    k.lineCap = 'round';
    k.lineJoin = 'round';
    k.shadowColor = color;
    k.shadowBlur = 8;
    fn();
    k.restore();
    for (let i = 0; i < 120; i++) {
      k.fillStyle = color;
      k.globalAlpha = rng() * 0.5;
      k.beginPath();
      k.arc(S / 2 + (rng() - 0.5) * S * 0.9, S / 2 + (rng() - 0.5) * S * 0.7, rng() * 2, 0, Math.PI * 2);
      k.fill();
    }
    k.globalAlpha = 1;
  };
  if (kind === 'arrow') {
    spray(() => {
      k.lineWidth = 18;
      k.beginPath();
      k.moveTo(30, 128);
      k.lineTo(200, 128);
      k.moveTo(150, 78);
      k.lineTo(210, 128);
      k.lineTo(150, 178);
      k.stroke();
    });
  } else if (kind === 'x') {
    spray(() => {
      k.lineWidth = 16;
      k.beginPath();
      k.moveTo(60, 60);
      k.lineTo(196, 196);
      k.moveTo(196, 60);
      k.lineTo(60, 196);
      k.stroke();
    });
  } else {
    k.save();
    k.beginPath();
    k.rect(0, 0, S, 40);
    k.rect(0, S - 40, S, 40);
    k.clip();
    for (let x = -60; x < S + 60; x += 32) {
      k.fillStyle = '#e0b81c';
      k.beginPath();
      k.moveTo(x, 0);
      k.lineTo(x + 16, 0);
      k.lineTo(x - 24, S);
      k.lineTo(x - 40, S);
      k.fill();
    }
    k.restore();
    spray(() => {
      k.lineWidth = 12;
      k.beginPath();
      k.arc(S / 2, S / 2, 62, 0, Math.PI * 2);
      k.stroke();
      k.beginPath();
      k.moveTo(S / 2, S / 2 - 40);
      k.lineTo(S / 2 + 36, S / 2 + 28);
      k.lineTo(S / 2 - 36, S / 2 + 28);
      k.closePath();
      k.stroke();
    });
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Rótulo de garrafa / embalagem. */
export function labelTexture(text, bg = '#f3eedb', fg = '#5a4a2a') {
  const c = makeCanvas(256, 128);
  const k = ctx2d(c);
  k.fillStyle = bg;
  k.fillRect(0, 0, 256, 128);
  k.fillStyle = fg;
  k.font = 'bold 28px Georgia, serif';
  k.textAlign = 'center';
  k.textBaseline = 'middle';
  const lines = text.split('\n');
  lines.forEach((l, i) => k.fillText(l, 128, 64 + (i - (lines.length - 1) / 2) * 32));
  return clampTex(c);
}

/** Papel com anotações rabiscadas. */
export function paperTexture(seed = 1) {
  const c = makeCanvas(128, 160);
  const k = ctx2d(c);
  const rng = mulberry32(seed);
  k.fillStyle = '#efe8d4';
  k.fillRect(0, 0, 128, 160);
  k.strokeStyle = 'rgba(30,30,60,0.7)';
  for (let l = 0; l < 11; l++) {
    k.beginPath();
    k.moveTo(10, 16 + l * 12);
    k.lineTo(10 + 40 + rng() * 64, 16 + l * 12 + (rng() - 0.5) * 2);
    k.stroke();
  }
  k.fillStyle = 'rgba(120,90,40,0.25)';
  k.beginPath();
  k.arc(90, 120, 22, 0, Math.PI * 2);
  k.fill();
  return clampTex(c);
}

/** Tela de computador antigo (texto verde). */
export function screenTexture(seed = 3) {
  const c = makeCanvas(128, 96);
  const k = ctx2d(c);
  const rng = mulberry32(seed);
  k.fillStyle = '#061208';
  k.fillRect(0, 0, 128, 96);
  k.fillStyle = '#5dff7a';
  k.font = '9px monospace';
  const words = ['NIVEL', 'ERRO', '0x00F', 'NOCLIP', 'SAIDA?', 'C:\\>', 'AGUA', '....', 'AJUDA', 'DIR', 'NAO HA'];
  for (let l = 0; l < 8; l++) k.fillText(`${pick(rng, words)} ${pick(rng, words)}`, 6, 12 + l * 11);
  return clampTex(c);
}

/** Quadro/pintura abstrata (casa, hotel). */
export function paintingTexture(seed = 9) {
  const c = makeCanvas(192, 128);
  const k = ctx2d(c);
  const rng = mulberry32(seed);
  const g = k.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, `hsl(${rng() * 60 + 180},30%,${30 + rng() * 20}%)`);
  g.addColorStop(1, `hsl(${rng() * 60 + 20},35%,${25 + rng() * 15}%)`);
  k.fillStyle = g;
  k.fillRect(0, 0, 192, 128);
  k.fillStyle = `hsl(${rng() * 360},20%,20%)`;
  k.beginPath();
  k.moveTo(0, 90);
  for (let x = 0; x <= 192; x += 16) k.lineTo(x, 70 + rng() * 30);
  k.lineTo(192, 128);
  k.lineTo(0, 128);
  k.fill();
  k.strokeStyle = '#6b4a1e';
  k.lineWidth = 12;
  k.strokeRect(0, 0, 192, 128);
  return clampTex(c);
}

/** Fachada de prédio: janelas (cor) + máscara emissiva das luzes acesas. */
export function buildingTextures(seed = 5, { base = '#3b3a3d', lit = 0.12 } = {}) {
  const W = 256;
  const H = 512;
  const c = makeCanvas(W, H);
  const e = makeCanvas(W, H);
  const k = ctx2d(c);
  const ke = ctx2d(e);
  const rng = mulberry32(seed);
  k.fillStyle = base;
  k.fillRect(0, 0, W, H);
  ke.fillStyle = '#000';
  ke.fillRect(0, 0, W, H);
  const cols = 4;
  const rows = 8;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = 18 + i * (W / cols);
    const y = 22 + j * (H / rows);
    const w = W / cols - 36;
    const h = H / rows - 36;
    const on = rng() < lit;
    k.fillStyle = on ? '#e8c77a' : '#101418';
    k.fillRect(x, y, w, h);
    k.strokeStyle = '#1c1b1d';
    k.lineWidth = 4;
    k.strokeRect(x, y, w, h);
    if (on) {
      ke.fillStyle = rng() < 0.3 ? '#9fd0ff' : '#ffcf7a';
      ke.fillRect(x, y, w, h);
    }
  }
  return { map: toTexture(c, { srgb: true }), emissiveMap: toTexture(e, { srgb: true }) };
}

/** Normal map de ondulações tileável (água). */
export function waterNormalTexture(size = 256) {
  const rng = mulberry32(37);
  const f = new FBM(rng, 4, 4);
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size;
    const v = y / size;
    h[y * size + x] = f.sample(u, v) * 0.6 + Math.sin((u + v) * Math.PI * 8) * 0.04 + Math.sin(u * Math.PI * 12) * 0.03;
  }
  return toTexture(heightToNormalCanvas(h, size, size, 6, true));
}

/** Tapete persa (cutscene da casa). */
export function rugTexture() {
  const c = makeCanvas(256, 384);
  const k = ctx2d(c);
  k.fillStyle = '#6b1d1d';
  k.fillRect(0, 0, 256, 384);
  k.strokeStyle = '#d8b06a';
  k.lineWidth = 10;
  k.strokeRect(16, 16, 224, 352);
  k.lineWidth = 3;
  k.strokeRect(36, 36, 184, 312);
  k.fillStyle = '#1f2b4a';
  k.beginPath();
  k.moveTo(128, 80);
  k.lineTo(200, 192);
  k.lineTo(128, 304);
  k.lineTo(56, 192);
  k.fill();
  k.fillStyle = '#d8b06a';
  k.beginPath();
  k.arc(128, 192, 26, 0, Math.PI * 2);
  k.fill();
  return clampTex(c);
}

/** Libera recursivamente todas as texturas de um objeto. */
export function disposeTextures(tex) {
  if (!tex) return;
  const visit = (o) => {
    if (o && o.isTexture) o.dispose();
    else if (Array.isArray(o)) o.forEach(visit);
    else if (o && typeof o === 'object') Object.values(o).forEach(visit);
  };
  visit(tex);
}
