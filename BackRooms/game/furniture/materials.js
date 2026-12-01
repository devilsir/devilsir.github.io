// =============================================================================
// game/furniture/materials.js — Materiais dos móveis (criados uma vez e
// reaproveitados entre níveis; nunca descartados). Tecidos lisos, couro,
// veludo, listrado anos 70 e floral (texturas em Canvas), madeiras, metal,
// plástico bege de TV de tubo e papelão.
// =============================================================================
import * as THREE from 'three';

let cache = null;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Listras verticais laranja/marrom (sofás da sala lotada). */
function stripes() {
  return canvasTex(128, 128, (k, w, h) => {
    const cols = ['#7a2a14', '#a5461f', '#c9682b', '#5a1f10', '#b8562a', '#e08a3c', '#6b2412'];
    let x = 0;
    while (x < w) {
      const sw = 2 + Math.random() * 7;
      k.fillStyle = cols[Math.floor(Math.random() * cols.length)];
      k.fillRect(x, 0, sw, h);
      x += sw;
    }
    k.globalAlpha = 0.12;
    for (let i = 0; i < 400; i++) {
      k.fillStyle = Math.random() < 0.5 ? '#000' : '#fff';
      k.fillRect(Math.random() * w, Math.random() * h, 1, 1);
    }
  });
}

/** Floral desbotado (sofá de vovó). */
function floral() {
  return canvasTex(256, 256, (k, w, h) => {
    k.fillStyle = '#c9b48a';
    k.fillRect(0, 0, w, h);
    const cols = ['#8a3a2a', '#5a6a3a', '#b0703a', '#3a4a5a', '#d8c090'];
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 4 + Math.random() * 12;
      k.fillStyle = cols[Math.floor(Math.random() * cols.length)];
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        k.beginPath();
        k.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.3, a, 0, Math.PI * 2);
        k.fill();
      }
    }
  });
}

/** Ruído suave para tecido liso (quebra a cor chapada). */
function weave() {
  return canvasTex(64, 64, (k, w, h) => {
    k.fillStyle = '#ffffff';
    k.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      k.fillStyle = `rgba(0,0,0,${0.04 + Math.random() * 0.05})`;
      k.fillRect(0, y, w, 1);
    }
    for (let i = 0; i < 500; i++) {
      k.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
      k.fillRect(Math.random() * w, Math.random() * h, 1, 1);
    }
  });
}

export function furnitureMaterials() {
  if (cache) return cache;
  const w = weave();
  const fab = (color, rough = 0.95) => new THREE.MeshStandardMaterial({ color, map: w, roughness: rough, metalness: 0 });
  const std = (color, rough = 0.6, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
  cache = {
    fabrics: {
      tan: fab(0xc9a46a),
      mustard: fab(0xc79a3a),
      orange: fab(0xc4552a),
      olive: fab(0x8a8a4a),
      gray: fab(0x9a9a96),
      lightGray: fab(0xcac8c2),
      navy: fab(0x2f3a5c),
      charcoal: fab(0x3a3c40),
      sage: fab(0x8fa08a),
      velvet: fab(0x6e1616, 0.8),
      pink: fab(0xb07a7a),
    },
    leather: { tan: std(0xa8683a, 0.45), brown: std(0x5a3420, 0.5), black: std(0x1c1a19, 0.4) },
    striped: new THREE.MeshStandardMaterial({ map: stripes(), roughness: 0.92 }),
    floral: new THREE.MeshStandardMaterial({ map: floral(), roughness: 0.95 }),
    woodLight: std(0xa8763e, 0.6),
    wood: std(0x7a4f2a, 0.62),
    woodDark: std(0x3b2614, 0.55),
    metal: std(0x9a9ca0, 0.35, 0.8),
    black: std(0x161616, 0.5, 0.2),
    beige: std(0xcfc6ad, 0.55),
    screen: std(0x0d120f, 0.15, 0.3, { emissive: new THREE.Color(0x0b1a10), emissiveIntensity: 0.6 }),
    cardboard: std(0xb08a5a, 0.95),
    tape: std(0xc8b48a, 0.5),
    shade: std(0xe8ddc0, 0.8, 0, { side: THREE.DoubleSide, emissive: new THREE.Color(0x2a2010), emissiveIntensity: 0.4 }),
    mattress: std(0xd8d6cc, 0.9),
    cable: std(0x101010, 0.5),
  };
  // materiais compartilhados entre níveis: o descarte do nível não deve apagá-los
  const all = [...Object.values(cache.fabrics), ...Object.values(cache.leather), ...Object.values(cache).filter((m) => m.isMaterial)];
  for (const m of all) m.userData.keep = true;
  return cache;
}

/** Paletas por clima de bioma. */
export const PALETTES = {
  beige: ['tan', 'mustard', 'olive', 'lightGray', 'leather:tan', 'floral'],
  office: ['gray', 'charcoal', 'navy', 'lightGray', 'leather:black'],
  hotel: ['velvet', 'striped', 'floral', 'pink', 'leather:brown', 'navy'],
  mixed: ['tan', 'orange', 'gray', 'navy', 'charcoal', 'sage', 'leather:tan', 'leather:brown', 'striped', 'floral', 'mustard'],
};

/** Material de estofado a partir de um nome de paleta. */
export function upholstery(name) {
  const F = furnitureMaterials();
  if (name === 'striped') return F.striped;
  if (name === 'floral') return F.floral;
  if (name.startsWith('leather:')) return F.leather[name.slice(8)];
  return F.fabrics[name] || F.fabrics.tan;
}
