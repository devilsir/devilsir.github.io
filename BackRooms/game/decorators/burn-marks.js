// =============================================================================
// game/decorators/burn-marks.js — marcas de queimado: como se algo (ou alguém)
// tivesse pegado fogo encostado na parede. Fuligem subindo pela parede, às
// vezes com uma silhueta vaga, tinta descascada em volta e uma mancha
// chamuscada no carpete. Texturas em canvas, geradas uma vez por nível.
// Uso: addBurnMarks(ctx, quantidade) dentro do decorador do bioma.
// =============================================================================
import * as THREE from 'three';

const blob = (k, x, y, r, a, rgb = '0,0,0') => {
  const g = k.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  k.fillStyle = g;
  k.fillRect(x - r, y - r, r * 2, r * 2);
};

/** Fuligem na parede (256×384): coluna de fumaça, silhueta opcional, tinta descascada. */
function wallBurnTexture(rng, figure) {
  const W = 256;
  const H = 384;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const k = c.getContext('2d');
  // tinta descascada: placas acinzentadas irregulares em volta
  for (let i = 0; i < 60; i++) {
    const x = W * (0.1 + rng() * 0.8);
    const y = H * (0.25 + rng() * 0.7);
    k.fillStyle = `rgba(${205 + rng() * 30},${205 + rng() * 30},${200 + rng() * 25},${0.22 + rng() * 0.3})`;
    k.beginPath();
    k.moveTo(x, y);
    for (let j = 0; j < 6; j++) k.lineTo(x + (rng() - 0.5) * 34, y + (rng() - 0.5) * 26);
    k.closePath();
    k.fill();
  }
  // coluna de fuligem: escura embaixo, abrindo e clareando para cima
  for (let i = 0; i < 70; i++) {
    const t = rng();
    const y = H * (1 - t * 0.95);
    const spread = 18 + t * 70;
    const x = W / 2 + (rng() - 0.5) * spread * 1.3 + Math.sin(t * 7 + rng()) * 10;
    blob(k, x, y, 16 + t * 46 + rng() * 14, (0.35 - t * 0.25) * (0.6 + rng() * 0.6), '12,9,5');
  }
  // silhueta: cabeça, ombros, tronco (como se alguém estivesse encostado)
  if (figure) {
    const cx = W / 2 + (rng() - 0.5) * 20;
    blob(k, cx, H * 0.36, 26, 0.75, '6,5,3');
    for (let i = 0; i < 9; i++) blob(k, cx + (rng() - 0.5) * 46, H * (0.47 + i * 0.05), 34 + rng() * 10, 0.55, '6,5,3');
    blob(k, cx - 40, H * 0.5, 22, 0.45, '6,5,3');
    blob(k, cx + 40, H * 0.5, 22, 0.45, '6,5,3');
  }
  // carbonizado junto ao chão + respingos
  for (let i = 0; i < 18; i++) blob(k, W / 2 + (rng() - 0.5) * 120, H - rng() * 40, 20 + rng() * 30, 0.6, '5,4,2');
  for (let i = 0; i < 260; i++) {
    k.fillStyle = `rgba(8,6,3,${rng() * 0.5})`;
    k.fillRect(W / 2 + (rng() - 0.5) * 200, H * (0.2 + rng() * 0.8), 1 + rng() * 3, 1 + rng() * 3);
  }
  // borda suave (nada de retângulo visível)
  k.globalCompositeOperation = 'destination-in';
  const m = k.createRadialGradient(W / 2, H * 0.62, H * 0.18, W / 2, H * 0.62, H * 0.55);
  m.addColorStop(0, 'rgba(0,0,0,1)');
  m.addColorStop(1, 'rgba(0,0,0,0)');
  k.fillStyle = m;
  k.fillRect(0, 0, W, H);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Mancha chamuscada no piso (256×256). */
function floorBurnTexture(rng) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const k = c.getContext('2d');
  for (let i = 0; i < 40; i++) {
    const a = rng() * Math.PI * 2;
    const r = rng() * S * 0.3;
    blob(k, S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r * 0.8, 20 + rng() * 40, 0.25 + rng() * 0.35, '6,4,2');
  }
  for (let i = 0; i < 12; i++) blob(k, S * (0.15 + rng() * 0.7), S * (0.15 + rng() * 0.7), 6 + rng() * 14, 0.5, '4,3,1');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const decalMat = (map, disposables) => {
  const m = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  disposables.push(m, map);
  return m;
};

/**
 * Espalha marcas de queimado em paredes livres longe do spawn.
 * @param {object} ctx  contexto do decorador (game/level/build.js)
 * @param {number} count
 */
export function addBurnMarks(ctx, count) {
  const { rng, group } = ctx;
  const cells = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y));
  const wallMats = [decalMat(wallBurnTexture(rng, true), ctx.disposables), decalMat(wallBurnTexture(rng, false), ctx.disposables)];
  const floorMat = decalMat(floorBurnTexture(rng), ctx.disposables);
  const wallGeo = new THREE.PlaneGeometry(1.7, 2.55);
  const floorGeo = new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2);
  ctx.disposables.push(wallGeo, floorGeo);
  let placed = 0;
  for (let tries = 0; tries < count * 12 && placed < count && cells.length; tries++) {
    const c = cells[Math.floor(rng() * cells.length)];
    const mounts = ctx.mounts(c.x, c.y);
    if (!mounts.length) continue;
    const m = mounts[Math.floor(rng() * mounts.length)];
    ctx.reserve(c.x, c.y);
    const yaw = Math.atan2(m.nx, m.nz);
    const wall = new THREE.Mesh(wallGeo, wallMats[rng() < 0.55 ? 0 : 1]);
    wall.position.set(m.x + m.nx * 0.012 + -m.nz * (rng() - 0.5) * 0.6, 1.27, m.z + m.nz * 0.012 + m.nx * (rng() - 0.5) * 0.6);
    wall.rotation.y = yaw;
    wall.receiveShadow = true;
    group.add(wall);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.set(m.x + m.nx * 0.55, 0.006 + placed * 0.0004, m.z + m.nz * 0.55);
    floor.rotation.y = rng() * Math.PI * 2;
    floor.receiveShadow = true;
    group.add(floor);
    placed++;
  }
}
