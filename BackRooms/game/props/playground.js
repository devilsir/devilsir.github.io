// =============================================================================
// game/props/playground.js — parquinho (soft play) do Level Fun: estrutura de
// tubos acolchoados com rede ao longo das paredes, discos de pular em postes,
// torre com escorregador, blocos de espuma, painel de jogo da velha, bolinhas
// soltas no chão e a PISCINA DE BOLINHAS (milhares de bolinhas instanciadas,
// borda de espuma e o "fundo" de bolinhas apinhadas).
// =============================================================================
import * as THREE from 'three';
import { UNIT, xf, cylinderBetween, aabb } from './core.js';
import { floorSkin } from './party.js';
import { PALETTE } from './party-textures.js';

/** Paletas da estrutura (postes, tubos, painel de baixo). */
export const FRAME_PALETTES = [
  { post: 'blue', tube: 'blue', pad: 'red' }, // azul (foto do traje amarelo)
  { post: 'yellow', tube: 'yellow', pad: 'orange' }, // amarelo
  { post: 'green', tube: 'green', pad: 'purple' }, // verde e roxo
];

/**
 * Trecho da estrutura de parquinho na frente de uma parede (uma célula).
 * @returns {object} AABB da faixa entre a parede e a rede (colisão)
 */
export function playFrame(batch, P, mount, cell, height, pal, inset = 0.42) {
  const tx = -mount.nz;
  const tz = mount.nx;
  const ox = mount.x + mount.nx * inset;
  const oz = mount.z + mount.nz * inset;
  const half = cell / 2;
  const top = height - 0.28;
  const A = (y, s = -1) => new THREE.Vector3(ox + tx * half * s, y, oz + tz * half * s);
  for (const s of [-1, 1]) cylinderBetween(batch, P.foam[pal.post], A(0, s), A(height - 0.02, s), 0.075);
  for (const y of [0.55, 1.35, top]) cylinderBetween(batch, P.foam[pal.tube], A(y, -1), A(y, 1), 0.05);
  const ry = Math.atan2(mount.nx, mount.nz);
  batch.add(UNIT.box, P.foam[pal.pad], xf(ox, 0.27, oz, ry, cell, 0.54, 0.1));
  batch.add(UNIT.plane, P.net, xf(ox, (0.55 + top) / 2, oz, ry, cell, top - 0.55, 1));
  // a rede de cima (teto da estrutura) entre a parede e o tubo
  batch.add(UNIT.plane, P.net, xf(mount.x + mount.nx * (inset / 2), top, mount.z + mount.nz * (inset / 2), ry, cell, inset, 1, -Math.PI / 2));
  const x0 = mount.x - tx * half;
  const x1 = mount.x + tx * half;
  const z0 = mount.z - tz * half;
  const z1 = mount.z + tz * half;
  const ex = mount.nx * (inset + 0.08);
  const ez = mount.nz * (inset + 0.08);
  return { minX: Math.min(x0, x1, x0 + ex, x1 + ex), maxX: Math.max(x0, x1, x0 + ex, x1 + ex), minZ: Math.min(z0, z1, z0 + ez, z1 + ez), maxZ: Math.max(z0, z1, z0 + ez, z1 + ez) };
}

/** Três discos de pular em postes (vermelho, verde, amarelo). */
export function steppingPads(batch, P, x, z, ry) {
  const p = batch.at(x, 0, z, ry);
  const pads = [
    [-0.62, 0.32, 'red'],
    [0, 0.46, 'green'],
    [0.62, 0.6, 'yellow'],
  ];
  for (const [lx, h, c] of pads) {
    p.part(UNIT.cyl, P.foam.blue, lx, h / 2, 0, 0.06, h, 0.06);
    p.part(UNIT.cyl, P.foam[c], lx, h + 0.07, 0, 0.27, 0.14, 0.27);
  }
}

/** Torre de espuma com escada e escorregador. Retorna a AABB. */
export function slideTower(batch, P, x, z, ry) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, P.foam.blue, 0, 0.5, 0, 1.0, 1.0, 1.0);
  p.part(UNIT.box, P.foam.red, 0, 1.02, 0, 1.04, 0.06, 1.04);
  for (let i = 0; i < 3; i++) p.part(UNIT.box, P.foam.yellow, -0.68, 0.17 + i * 0.3, -0.25 + i * 0.12, 0.36, 0.3 + i * 0.3, 0.3); // degraus de espuma
  // escorregador: rampa inclinada saindo para +Z local
  const len = 2.1;
  const ang = Math.atan2(0.95, 1.85);
  p.part(UNIT.box, P.foam.yellow, 0, 0.52, 0.5 + 0.92, 0.62, 0.05, len, 0, ang);
  for (const sx of [-1, 1]) p.part(UNIT.box, P.foam.orange, sx * 0.32, 0.62, 0.5 + 0.92, 0.06, 0.2, len, 0, ang);
  const c = Math.abs(Math.cos(ry));
  const s = Math.abs(Math.sin(ry));
  // pegada: torre 1×1 + rampa ~1.9 m à frente
  const hw = 0.55 * c + 1.45 * s;
  const hd = 0.55 * s + 1.45 * c;
  const fx = Math.sin(ry) * 0.9;
  const fz = Math.cos(ry) * 0.9;
  return aabb(x + fx, z + fz, hw, hd);
}

/** Bloco de espuma (degrau/banco). */
export function foamBlock(batch, mat, x, z, ry, w, h, d) {
  batch.add(UNIT.box, mat, xf(x, h / 2, z, ry, w, h, d));
  return aabb(x, z, Math.max(w, d) / 2, Math.max(w, d) / 2);
}

/** Painel de jogo da velha preso na rede/parede. */
export function ticTacToe(batch, P, mount, inset, y = 1.35) {
  batch.add(UNIT.plane, P.ttt, xf(mount.x + mount.nx * (inset + 0.06), y, mount.z + mount.nz * (inset + 0.06), Math.atan2(mount.nx, mount.nz), 0.75, 0.75, 1));
}

/** Bolinhas soltas pelo chão. */
export function looseBalls(batch, P, x, z, r, n, rng) {
  const keys = Object.keys(P.foam);
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    const d = Math.sqrt(rng()) * r;
    batch.add(UNIT.sphere, P.foam[keys[Math.floor(rng() * keys.length)]], xf(x + Math.cos(a) * d, 0.075, z + Math.sin(a) * d, 0, 0.075, 0.075, 0.075));
  }
}

// ---------------------------------------------------------------------------
// Piscina de bolinhas
// ---------------------------------------------------------------------------
const BALL_GEO = new THREE.SphereGeometry(1, 9, 6);
BALL_GEO.userData.keep = true;

/**
 * Bolinhas 3D (instâncias) + o fundo apinhado em cada célula da piscina.
 * @param {Array<{x:number,z:number}>} centers  centros das células da piscina
 * @returns {THREE.InstancedMesh|null}
 */
export function ballPitFill(group, batch, P, centers, cell, rng, maxBalls = 9000) {
  if (!centers.length) return null;
  for (const c of centers) floorSkin(batch, P.soup, c.x, c.z, cell, -0.11);
  const area = centers.length * cell * cell;
  const gap = Math.max(0.14, Math.sqrt(area / maxBalls));
  const per = Math.floor(cell / gap);
  const count = centers.length * per * per;
  const mesh = new THREE.InstancedMesh(BALL_GEO, P.ball, count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const v = new THREE.Vector3();
  const col = new THREE.Color();
  const colors = PALETTE.map((h) => new THREE.Color(h));
  let i = 0;
  for (const c of centers) {
    for (let a = 0; a < per; a++) for (let b = 0; b < per; b++) {
      const r = 0.07 + rng() * 0.012;
      v.set(c.x - cell / 2 + (a + 0.5) * gap + (rng() - 0.5) * gap * 0.5, -0.07 + rng() * 0.06, c.z - cell / 2 + (b + 0.5) * gap + (rng() - 0.5) * gap * 0.5);
      m.compose(v, q, s.setScalar(r));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, col.copy(colors[Math.floor(rng() * colors.length)]));
      i++;
    }
  }
  mesh.count = i;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

/** Borda de espuma de um lado da piscina (de dentro da célula da piscina). */
export function pitRim(batch, mat, mount, cell, depth) {
  const h = depth + 0.22;
  const x = mount.x + mount.nx * 0.11;
  const z = mount.z + mount.nz * 0.11;
  const ry = Math.atan2(mount.nx, mount.nz);
  batch.add(UNIT.box, mat, xf(x, -depth + h / 2, z, ry, cell + 0.02, h, 0.22));
}
