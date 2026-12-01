// =============================================================================
// game/decorators/shared.js — utilitários compartilhados dos decoradores
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';

export const IDENT = new THREE.Matrix4();

export const shuffle = (arr, rng) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/** Textura de névoa rasteira (ruído suave, tileável o suficiente). */
export function fogTexture(rng) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const k = c.getContext('2d');
  k.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const r = 20 + rng() * 60;
    for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) {
      const g = k.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      g.addColorStop(0, 'rgba(255,255,255,0.18)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      k.fillStyle = g;
      k.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
