// =============================================================================
// game/props/party-textures.js — texturas em canvas do Level Fun: toalha de
// bolinhas, tatame EVA de encaixe, carpete de confete escuro, carpetes lisos,
// paredes pintadas com rodapé, rede do parquinho, jogo da velha, letreiro de
// parabéns e a "sopa" de bolinhas vista de cima.
// =============================================================================
import * as THREE from 'three';

const PALETTE = ['#ff3d6a', '#ffd23f', '#3bceac', '#6a4cff', '#ff8c42', '#2fa4ff', '#7ed957'];

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function tex(c, { repeat = null, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

/** Ruído fino de tecido/carpete por cima. */
function grain(k, w, h, n = 2500, a = 0.06) {
  for (let i = 0; i < n; i++) {
    k.fillStyle = Math.random() < 0.5 ? `rgba(0,0,0,${Math.random() * a})` : `rgba(255,255,255,${Math.random() * a})`;
    k.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}

/** Toalha branca com bolinhas coloridas (mesas da festa). */
export function polkaClothTexture() {
  const [c, k] = canvas(256);
  k.fillStyle = '#f4f1ea';
  k.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      k.fillStyle = PALETTE[(x * 3 + y * 5) % PALETTE.length];
      k.beginPath();
      k.arc(x * 64 + (y % 2) * 32 + 16, y * 64 + 32, 15, 0, Math.PI * 2);
      k.fill();
    }
  }
  grain(k, 256, 256, 1500, 0.04);
  return tex(c, { repeat: [5, 2.5] }); // bolinhas pequenas na mesa de 2 m
}

/** Tatame EVA de encaixe: 2×2 placas alternando duas cores, com os dentes. */
export function evaMatTexture(a = '#d8332c', b = '#f2c12e') {
  const S = 256;
  const [c, k] = canvas(S);
  const h = S / 2;
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    k.fillStyle = (x + y) % 2 ? b : a;
    k.fillRect(x * h, y * h, h, h);
  }
  // dentes do encaixe: a cor de uma placa invade a vizinha
  const tooth = h / 8;
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    const col = (x + y) % 2 ? b : a;
    k.fillStyle = col;
    for (let i = 1; i < 8; i += 2) {
      k.fillRect(x * h + h - 1, y * h + i * tooth, tooth * 0.8, tooth); // direita
      k.fillRect(x * h + i * tooth, y * h + h - 1, tooth, tooth * 0.8); // embaixo
    }
  }
  k.strokeStyle = 'rgba(0,0,0,0.25)';
  k.lineWidth = 1.5;
  k.strokeRect(0.5, 0.5, S - 1, S - 1);
  k.beginPath();
  k.moveTo(h, 0);
  k.lineTo(h, S);
  k.moveTo(0, h);
  k.lineTo(S, h);
  k.stroke();
  // textura de espuma
  grain(k, S, S, 3000, 0.07);
  return tex(c, { repeat: [1, 1] });
}

/** Carpete escuro com confete, serpentinas e formas (salão da festa). */
export function confettiCarpetTexture() {
  const S = 512;
  const [c, k] = canvas(S);
  k.fillStyle = '#1d1f2b';
  k.fillRect(0, 0, S, S);
  grain(k, S, S, 9000, 0.12);
  const wrap = (fn) => {
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      k.save();
      k.translate(dx, dy);
      fn();
      k.restore();
    }
  };
  for (let i = 0; i < 70; i++) {
    const col = PALETTE[i % PALETTE.length];
    const x = Math.random() * S;
    const y = Math.random() * S;
    const kind = i % 4;
    wrap(() => {
      k.strokeStyle = col;
      k.fillStyle = col;
      k.lineWidth = 3;
      if (kind === 0) {
        // serpentina ondulada
        k.beginPath();
        for (let t = 0; t < 1; t += 0.05) {
          const px = x + t * 70;
          const py = y + Math.sin(t * 14) * 7;
          if (t === 0) k.moveTo(px, py);
          else k.lineTo(px, py);
        }
        k.stroke();
      } else if (kind === 1) {
        k.beginPath();
        k.arc(x, y, 6, 0, Math.PI * 2);
        k.stroke();
      } else if (kind === 2) {
        k.save();
        k.translate(x, y);
        k.rotate(Math.random() * 3);
        k.fillRect(-6, -6, 12, 12);
        k.restore();
      } else {
        k.beginPath();
        k.moveTo(x, y - 7);
        k.lineTo(x + 7, y + 6);
        k.lineTo(x - 7, y + 6);
        k.closePath();
        k.fill();
      }
    });
  }
  for (let i = 0; i < 500; i++) {
    k.fillStyle = PALETTE[i % PALETTE.length];
    k.fillRect(Math.random() * S, Math.random() * S, 2, 2);
  }
  return tex(c, { repeat: [1, 1] });
}

/** Carpete liso (verde do salão de aniversário, vermelho dos corredores). */
export function plainCarpetTexture(base) {
  const [c, k] = canvas(256);
  k.fillStyle = base;
  k.fillRect(0, 0, 256, 256);
  grain(k, 256, 256, 9000, 0.1);
  return tex(c, { repeat: [1, 1] });
}

/** Parede pintada lisa com rodapé claro (cobre a parede de cada célula). */
export function paintedWallTexture(base, board = '#efe9dc') {
  const [c, k] = canvas(256, 512);
  k.fillStyle = base;
  k.fillRect(0, 0, 256, 512);
  const g = k.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, 'rgba(0,0,0,0.12)');
  g.addColorStop(0.5, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.1)');
  k.fillStyle = g;
  k.fillRect(0, 0, 256, 512);
  grain(k, 256, 512, 4000, 0.05);
  k.fillStyle = board;
  k.fillRect(0, 512 - 26, 256, 26);
  k.fillStyle = 'rgba(0,0,0,0.25)';
  k.fillRect(0, 512 - 27, 256, 2);
  return tex(c);
}

/** Rede do parquinho (malha quadrada com transparência). */
export function netTexture(color = '#1b1b22') {
  const S = 128;
  const [c, k] = canvas(S);
  k.clearRect(0, 0, S, S);
  k.strokeStyle = color;
  k.lineWidth = 2.2;
  for (let i = 0; i <= S; i += 16) {
    k.beginPath();
    k.moveTo(i, 0);
    k.lineTo(i, S);
    k.moveTo(0, i);
    k.lineTo(S, i);
    k.stroke();
  }
  const t = tex(c, { repeat: [1, 1] });
  return t;
}

/** Painel de jogo da velha (X e O coloridos). */
export function ticTacToeTexture() {
  const [c, k] = canvas(256);
  k.fillStyle = '#2b2d6e';
  k.fillRect(0, 0, 256, 256);
  const cell = 256 / 3;
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
    k.fillStyle = (x + y) % 2 ? '#e8e2d0' : '#f6d64a';
    k.fillRect(x * cell + 6, y * cell + 6, cell - 12, cell - 12);
    const cx = x * cell + cell / 2;
    const cy = y * cell + cell / 2;
    k.lineWidth = 11;
    if ((x * 7 + y * 3) % 3 === 0) {
      k.strokeStyle = '#3bb0c9';
      k.beginPath();
      k.arc(cx, cy, cell * 0.26, 0, Math.PI * 2);
      k.stroke();
    } else if ((x + y * 2) % 3 === 1) {
      k.strokeStyle = '#d8332c';
      k.beginPath();
      k.moveTo(cx - 20, cy - 20);
      k.lineTo(cx + 20, cy + 20);
      k.moveTo(cx + 20, cy - 20);
      k.lineTo(cx - 20, cy + 20);
      k.stroke();
    }
  }
  return tex(c);
}

/** Letreiro de letras coloridas recortadas (fundo transparente). */
export function letteringTexture(text) {
  const [c, k] = canvas(1024, 192);
  k.clearRect(0, 0, 1024, 192);
  k.font = 'bold 120px "Arial Black", Arial, sans-serif';
  k.textBaseline = 'middle';
  const total = k.measureText(text).width + text.length * 6;
  const s = Math.min(1, 980 / total);
  k.setTransform(s, 0, 0, s, (1024 - total * s) / 2, 0);
  let x = 0;
  [...text].forEach((ch, i) => {
    const w = k.measureText(ch).width;
    const y = 96 + Math.sin(i * 1.7) * 10;
    k.fillStyle = 'rgba(0,0,0,0.35)';
    k.fillText(ch, x + 5, y + 6);
    k.fillStyle = PALETTE[i % PALETTE.length];
    k.fillText(ch, x, y);
    x += w + 6;
  });
  return tex(c);
}

/** Bolinhas apinhadas vistas de cima (fundo da piscina, entre as bolinhas 3D). */
export function ballSoupTexture() {
  const S = 256;
  const [c, k] = canvas(S);
  k.fillStyle = '#1a1430';
  k.fillRect(0, 0, S, S);
  for (let i = 0; i < 700; i++) {
    const x = Math.random() * S;
    const y = Math.random() * S;
    const r = 6 + Math.random() * 3;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      // cópias só perto da borda (repetição sem emenda)
      if ((dx && x > r && x < S - r) || (dy && y > r && y < S - r)) continue;
      const g = k.createRadialGradient(x + dx - r * 0.35, y + dy - r * 0.35, 1, x + dx, y + dy, r);
      const col = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.25, col);
      g.addColorStop(1, 'rgba(0,0,0,0.6)');
      k.fillStyle = g;
      k.beginPath();
      k.arc(x + dx, y + dy, r, 0, Math.PI * 2);
      k.fill();
    }
  }
  return tex(c, { repeat: [1, 1] });
}

export { PALETTE };
