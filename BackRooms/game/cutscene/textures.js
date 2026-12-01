// =============================================================================
// game/cutscene/textures.js — Texturas em Canvas só da casa da introdução:
// toalha de mesa, gratinado da lasanha, tapete persa, vista noturna da janela,
// rótulo do vinho, foto no porta-retrato e palha do cesto de pães.
// =============================================================================
import * as THREE from 'three';
import { mulberry32 } from '../../engine/textures/index.js';

function canvasTex(w, h, draw, { repeat = null, clamp = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const k = c.getContext('2d');
  draw(k, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (!clamp) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(...repeat);
  return t;
}

/** Toalha creme com padrão adamascado discreto e barra bordada. */
export function tableclothTexture() {
  return canvasTex(512, 1024, (k, w, h) => {
    k.fillStyle = '#f2ece0';
    k.fillRect(0, 0, w, h);
    // trama
    k.globalAlpha = 0.06;
    k.fillStyle = '#7a6a50';
    for (let y = 0; y < h; y += 3) k.fillRect(0, y, w, 1);
    for (let x = 0; x < w; x += 3) k.fillRect(x, 0, 1, h);
    // adamascado: medalhões claros
    k.globalAlpha = 0.09;
    k.strokeStyle = '#b8a888';
    k.lineWidth = 3;
    for (let y = 64; y < h; y += 128) {
      for (let x = (y / 128) % 2 ? 64 : 0; x <= w; x += 128) {
        k.beginPath();
        k.ellipse(x, y, 30, 42, 0, 0, Math.PI * 2);
        k.stroke();
        k.beginPath();
        k.ellipse(x, y, 12, 18, 0, 0, Math.PI * 2);
        k.stroke();
      }
    }
    // barra: duas linhas vermelhas perto da borda
    k.globalAlpha = 0.75;
    k.strokeStyle = '#a8322a';
    k.lineWidth = 5;
    k.strokeRect(22, 22, w - 44, h - 44);
    k.lineWidth = 2;
    k.strokeRect(34, 34, w - 68, h - 68);
    k.globalAlpha = 1;
  });
}

/** Topo gratinado da lasanha: queijo dourado, bordas tostadas, molho aparecendo. */
export function lasagnaTopTexture() {
  const rng = mulberry32(7);
  return canvasTex(256, 256, (k, w, h) => {
    k.fillStyle = '#e8c068';
    k.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 4 + rng() * 16;
      const g = k.createRadialGradient(x, y, 0, x, y, r);
      const brown = rng() < 0.6;
      g.addColorStop(0, brown ? 'rgba(150,84,30,0.75)' : 'rgba(176,52,26,0.7)');
      g.addColorStop(1, 'rgba(150,84,30,0)');
      k.fillStyle = g;
      k.beginPath();
      k.arc(x, y, r, 0, Math.PI * 2);
      k.fill();
    }
    // ervas
    k.fillStyle = '#3d6a2a';
    for (let i = 0; i < 70; i++) k.fillRect(rng() * w, rng() * h, 2 + rng() * 2, 1 + rng() * 2);
    // bordas mais tostadas
    const e = k.createLinearGradient(0, 0, 0, h);
    e.addColorStop(0, 'rgba(110,60,20,0.45)');
    e.addColorStop(0.12, 'rgba(110,60,20,0)');
    e.addColorStop(0.88, 'rgba(110,60,20,0)');
    e.addColorStop(1, 'rgba(110,60,20,0.45)');
    k.fillStyle = e;
    k.fillRect(0, 0, w, h);
  });
}

/** Tapete persa: campo vermelho, bordas azul-marinho, medalhão central e desgaste. */
export function persianRugTexture() {
  const rng = mulberry32(31);
  return canvasTex(512, 768, (k, w, h) => {
    k.fillStyle = '#7a1e1c';
    k.fillRect(0, 0, w, h);
    // bordas
    const band = (inset, width, color) => {
      k.strokeStyle = color;
      k.lineWidth = width;
      k.strokeRect(inset + width / 2, inset + width / 2, w - 2 * inset - width, h - 2 * inset - width);
    };
    band(0, 46, '#1f2a4a');
    band(46, 6, '#d8b06a');
    band(10, 3, '#d8b06a');
    // motivos repetidos na borda
    k.fillStyle = '#c9a25a';
    for (let x = 30; x < w - 20; x += 34) for (const y of [23, h - 23]) diamond(k, x, y, 9, 12);
    for (let y = 30; y < h - 20; y += 34) for (const x of [23, w - 23]) diamond(k, x, y, 12, 9);
    // campo: losangos pequenos
    k.fillStyle = 'rgba(32,44,80,0.55)';
    for (let y = 90; y < h - 80; y += 42) for (let x = 90 + ((y / 42) % 2) * 21; x < w - 80; x += 42) diamond(k, x, y, 6, 8);
    // medalhão
    k.fillStyle = '#1f2a4a';
    diamond(k, w / 2, h / 2, 150, 250);
    k.fillStyle = '#9a2a24';
    diamond(k, w / 2, h / 2, 118, 205);
    k.fillStyle = '#d8b06a';
    diamond(k, w / 2, h / 2, 64, 110);
    k.fillStyle = '#1f2a4a';
    k.beginPath();
    k.arc(w / 2, h / 2, 34, 0, Math.PI * 2);
    k.fill();
    k.fillStyle = '#e8cf9a';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      k.beginPath();
      k.arc(w / 2 + Math.cos(a) * 20, h / 2 + Math.sin(a) * 20, 6, 0, Math.PI * 2);
      k.fill();
    }
    // cantoneiras
    k.fillStyle = '#1f2a4a';
    for (const [x, y] of [[96, 96], [w - 96, 96], [96, h - 96], [w - 96, h - 96]]) {
      k.beginPath();
      k.arc(x, y, 22, 0, Math.PI * 2);
      k.fill();
    }
    // fibras e desgaste
    for (let i = 0; i < 9000; i++) {
      const v = rng();
      k.fillStyle = v < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,230,200,0.05)';
      k.fillRect(rng() * w, rng() * h, 1, 2 + rng() * 3);
    }
    const g = k.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, h * 0.7);
    g.addColorStop(0, 'rgba(255,235,210,0.06)');
    g.addColorStop(1, 'rgba(0,0,0,0.18)');
    k.fillStyle = g;
    k.fillRect(0, 0, w, h);
  });
}

function diamond(k, x, y, rx, ry) {
  k.beginPath();
  k.moveTo(x, y - ry);
  k.lineTo(x + rx, y);
  k.lineTo(x, y + ry);
  k.lineTo(x - rx, y);
  k.closePath();
  k.fill();
}

/** Vista noturna: céu, lua, estrelas, árvores e casas vizinhas com janelas acesas. */
export function nightViewTexture() {
  const rng = mulberry32(99);
  return canvasTex(1024, 640, (k, w, h) => {
    const sky = k.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#04060f');
    sky.addColorStop(0.55, '#0c1630');
    sky.addColorStop(1, '#1b2238');
    k.fillStyle = sky;
    k.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      k.fillStyle = `rgba(255,255,240,${0.2 + rng() * 0.7})`;
      const s = rng() < 0.1 ? 2 : 1;
      k.fillRect(rng() * w, rng() * h * 0.6, s, s);
    }
    // lua com halo
    const mx = w * 0.7;
    const my = h * 0.2;
    const halo = k.createRadialGradient(mx, my, 10, mx, my, 120);
    halo.addColorStop(0, 'rgba(220,225,255,0.35)');
    halo.addColorStop(1, 'rgba(220,225,255,0)');
    k.fillStyle = halo;
    k.fillRect(mx - 130, my - 130, 260, 260);
    k.fillStyle = '#e8e6d8';
    k.beginPath();
    k.arc(mx, my, 26, 0, Math.PI * 2);
    k.fill();
    k.fillStyle = 'rgba(160,160,150,0.35)';
    for (const [dx, dy, r] of [[-8, -6, 6], [7, 5, 5], [-2, 10, 3]]) {
      k.beginPath();
      k.arc(mx + dx, my + dy, r, 0, Math.PI * 2);
      k.fill();
    }
    // casas vizinhas
    let x = -20;
    while (x < w) {
      const bw = 140 + rng() * 120;
      const bh = 110 + rng() * 90;
      const y0 = h - bh;
      k.fillStyle = '#080a12';
      k.fillRect(x, y0, bw, bh);
      k.beginPath();
      k.moveTo(x - 10, y0);
      k.lineTo(x + bw / 2, y0 - 50 - rng() * 30);
      k.lineTo(x + bw + 10, y0);
      k.fill();
      for (let wy = y0 + 22; wy < h - 30; wy += 44) {
        for (let wx = x + 18; wx < x + bw - 30; wx += 46) {
          if (rng() < 0.35) {
            k.fillStyle = rng() < 0.5 ? '#f2c66a' : '#e8a54a';
            k.fillRect(wx, wy, 20, 24);
            k.fillStyle = 'rgba(0,0,0,0.5)';
            k.fillRect(wx + 9, wy, 2, 24);
          }
        }
      }
      x += bw + 20 + rng() * 40;
    }
    // árvores na frente
    for (let i = 0; i < 7; i++) {
      const tx = rng() * w;
      const r = 50 + rng() * 60;
      k.fillStyle = '#03050a';
      k.beginPath();
      k.arc(tx, h - 60 - r * 0.6, r, 0, Math.PI * 2);
      k.fill();
      k.fillRect(tx - 6, h - 80, 12, 80);
    }
    // poste com luz
    const lx = w * 0.18;
    const glow = k.createRadialGradient(lx, h * 0.55, 2, lx, h * 0.55, 90);
    glow.addColorStop(0, 'rgba(255,200,120,0.85)');
    glow.addColorStop(1, 'rgba(255,200,120,0)');
    k.fillStyle = glow;
    k.fillRect(lx - 100, h * 0.55 - 100, 200, 200);
    k.fillStyle = '#05070c';
    k.fillRect(lx - 3, h * 0.55, 6, h * 0.45);
  });
}

/** Rótulo de vinho. */
export function wineLabelTexture() {
  return canvasTex(256, 128, (k, w, h) => {
    k.fillStyle = '#efe4c8';
    k.fillRect(0, 0, w, h);
    k.strokeStyle = '#7a1e1c';
    k.lineWidth = 4;
    k.strokeRect(70, 8, 116, h - 16);
    k.fillStyle = '#5a1412';
    k.font = 'bold 20px Georgia, serif';
    k.textAlign = 'center';
    k.fillText('TINTO', 128, 56);
    k.font = '12px Georgia, serif';
    k.fillText('SECO · 1994', 128, 80);
    k.fillStyle = '#b08a3a';
    k.fillRect(90, 92, 76, 3);
  });
}

/** Foto antiga dos amigos (silhuetas na praia, tom quente). */
export function photoTexture() {
  return canvasTex(256, 180, (k, w, h) => {
    const g = k.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#e9a86a');
    g.addColorStop(0.55, '#f4d29a');
    g.addColorStop(0.56, '#6a8aa0');
    g.addColorStop(1, '#d8c08a');
    k.fillStyle = g;
    k.fillRect(0, 0, w, h);
    k.fillStyle = '#3a2a22';
    for (let i = 0; i < 5; i++) {
      const x = 40 + i * 44;
      k.beginPath();
      k.arc(x, 92, 13, 0, Math.PI * 2);
      k.fill();
      k.beginPath();
      k.ellipse(x, 140, 20, 34, 0, 0, Math.PI * 2);
      k.fill();
    }
    k.fillStyle = 'rgba(255,240,210,0.18)';
    k.fillRect(0, 0, w, h);
  });
}

/** Trama de palha (cesto de pães). */
export function wickerTexture() {
  return canvasTex(128, 128, (k, w, h) => {
    k.fillStyle = '#8a5e2e';
    k.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      for (let x = 0; x < w; x += 16) {
        const off = (y / 8) % 2 ? 8 : 0;
        k.fillStyle = '#b5844a';
        k.fillRect(x + off, y + 1, 12, 6);
        k.fillStyle = 'rgba(0,0,0,0.25)';
        k.fillRect(x + off + 12, y, 4, 8);
      }
    }
  }, { clamp: false, repeat: [4, 2] });
}
