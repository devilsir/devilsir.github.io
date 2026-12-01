// =============================================================================
// game/props/furnishings.js — props de cenário: caixas, estantes, mesas, cadeiras, carros, macas, geradores, barricadas…
// (extraído de game/props.js)
// =============================================================================
import * as THREE from 'three';
import { UNIT, aabb, cylinderBetween, rotAabb, xf } from './core.js';

export function crateStack(batch, M, x, z, rng, maxH = 3) {
  const n = 1 + Math.floor(rng() * Math.min(3, maxH));
  let y = 0;
  let maxS = 0;
  for (let i = 0; i < n; i++) {
    const s = 0.8 + rng() * 0.4 - i * 0.1;
    const ry = (rng() - 0.5) * 0.4;
    batch.add(UNIT.box, rng() < 0.5 ? M.crate : M.crate2, xf(x + (rng() - 0.5) * 0.1, y + s / 2, z + (rng() - 0.5) * 0.1, ry, s, s, s));
    y += s;
    maxS = Math.max(maxS, s);
  }
  return { box: aabb(x, z, maxS * 0.6, maxS * 0.6), top: y };
}

export function pallet(batch, M, x, z, ry) {
  const p = batch.at(x, 0, z, ry);
  for (let i = 0; i < 5; i++) p.part(UNIT.box, M.wood, -0.5 + i * 0.25, 0.13, 0, 0.12, 0.02, 1.2);
  for (const dz of [-0.5, 0, 0.5]) p.part(UNIT.box, M.wood, 0, 0.06, dz, 1.1, 0.1, 0.1);
  return rotAabb(x, z, 1.1, 1.2, ry);
}

/** Estante metálica de depósito encostada numa parede (mount = face da parede). */
export function rack(batch, M, mount, len, h, rng) {
  const ry = Math.atan2(mount.nx, mount.nz);
  const x = mount.x + mount.nx * 0.45;
  const z = mount.z + mount.nz * 0.45;
  const p = batch.at(x, 0, z, ry);
  for (const dx of [-len / 2, len / 2]) for (const dz of [-0.4, 0.4]) p.part(UNIT.box, M.yellow, dx, h / 2, dz, 0.06, h, 0.06);
  const levels = Math.max(2, Math.floor(h / 1.1));
  const spots = [];
  for (let i = 1; i <= levels; i++) {
    const y = (i * h) / (levels + 0.3);
    p.part(UNIT.box, M.metal, 0, y, 0, len, 0.04, 0.85);
    // caixas nas prateleiras
    let cx = -len / 2 + 0.3;
    while (cx < len / 2 - 0.3) {
      const s = 0.35 + rng() * 0.3;
      if (rng() < 0.7) p.part(UNIT.box, rng() < 0.5 ? M.crate : M.crate2, cx + s / 2, y + 0.02 + s / 2, (rng() - 0.5) * 0.2, s, s, s);
      else if (i === 1) spots.push(new THREE.Vector3().setFromMatrixPosition(p.matrix.clone().multiply(xf(cx + 0.2, y + 0.03, 0))));
      cx += s + 0.1;
    }
  }
  return { box: rotAabb(x, z, len + 0.1, 0.9, ry), spots };
}

export function desk(batch, M, x, z, ry, rng) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, M.plastic, 0, 0.74, 0, 1.4, 0.04, 0.72);
  p.part(UNIT.box, M.fabricGray, -0.68, 0.37, 0, 0.04, 0.72, 0.68);
  p.part(UNIT.box, M.fabricGray, 0.68, 0.37, 0, 0.04, 0.72, 0.68);
  // monitor CRT
  p.part(UNIT.box, M.monitor, 0.1, 0.98, 0.12, 0.42, 0.38, 0.4);
  p.part(UNIT.plane, M.screen, 0.1, 0.99, -0.081, 0.34, 0.28, 1, Math.PI);
  p.part(UNIT.box, M.monitor, 0.1, 0.77, -0.25, 0.45, 0.03, 0.16);
  // cadeira
  if (rng() < 0.8) {
    const cr = (rng() - 0.5) * 1.2;
    p.part(UNIT.box, M.black, 0.1, 0.48, -0.65, 0.48, 0.07, 0.46, cr);
    p.part(UNIT.box, M.black, 0.1, 0.8, -0.86, 0.46, 0.55, 0.06, cr);
    p.part(UNIT.cyl, M.chrome, 0.1, 0.24, -0.65, 0.03, 0.45, 0.03);
  }
  // papéis
  p.part(UNIT.plane, M.paper, -0.35, 0.765, 0.05, 0.21, 0.28, 1, rng(), -Math.PI / 2);
  return rotAabb(x, z, 1.45, 0.8, ry);
}

/**
 * Cadeira de madeira com encosto de ripas e assento estofado (low poly).
 * rx/rz inclinam (cadeira tombada) e y eleva (pilhas de cadeiras).
 */
export function chair(batch, M, x, y, z, ry, rx = 0, rz = 0) {
  const base = xf(x, y, z, ry, 1, 1, 1, rx, rz);
  const part = (geo, mat, lx, ly, lz, sx, sy, sz, lrx = 0) => batch.add(geo, mat, base.clone().multiply(xf(lx, ly, lz, 0, sx, sy, sz, lrx)));
  const W = M.chairWood || M.wood;
  for (const [lx, lz] of [[-0.19, 0.18], [0.19, 0.18], [-0.19, -0.18], [0.19, -0.18]]) part(UNIT.box, W, lx, 0.22, lz, 0.04, 0.44, 0.04);
  part(UNIT.box, W, 0, 0.45, 0, 0.44, 0.04, 0.42);
  part(UNIT.box, M.chairSeat || M.fabric, 0, 0.49, 0.01, 0.4, 0.05, 0.38);
  for (const lx of [-0.19, 0.19]) part(UNIT.box, W, lx, 0.72, -0.19, 0.04, 0.56, 0.04, -0.08);
  for (const ly of [0.66, 0.79, 0.92]) part(UNIT.box, W, 0, ly, -0.2 - (ly - 0.47) * 0.08, 0.36, 0.06, 0.02, -0.08);
  part(UNIT.box, W, 0, 0.12, 0.18, 0.36, 0.025, 0.025);
  part(UNIT.box, W, 0, 0.12, -0.18, 0.36, 0.025, 0.025);
}

/** Divisória de baia (painel de tecido). */
export function partition(batch, M, x, z, ry, len, h = 1.5) {
  batch.add(UNIT.box, M.fabric, xf(x, h / 2, z, ry, len, h, 0.06));
  batch.add(UNIT.box, M.metal, xf(x, h + 0.015, z, ry, len, 0.03, 0.08));
  return rotAabb(x, z, len, 0.1, ry);
}

export function transformer(batch, M, x, z, ry) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, M.darkMetal, 0, 0.8, 0, 1.2, 1.6, 0.9);
  for (let i = 0; i < 7; i++) {
    p.part(UNIT.box, M.metal, -0.45 + i * 0.15, 0.8, 0.5, 0.03, 1.3, 0.12);
    p.part(UNIT.box, M.metal, -0.45 + i * 0.15, 0.8, -0.5, 0.03, 1.3, 0.12);
  }
  for (let i = 0; i < 3; i++) {
    for (let k = 0; k < 4; k++) p.part(UNIT.cyl, M.ceramic, -0.35 + i * 0.35, 1.65 + k * 0.07, 0, 0.08 - (k % 2) * 0.02, 0.05, 0.08 - (k % 2) * 0.02);
    p.part(UNIT.cyl, M.copper, -0.35 + i * 0.35, 2.0, 0, 0.015, 0.15, 0.015);
  }
  p.part(UNIT.plane, M.yellow, 0, 1.0, 0.452, 0.3, 0.3);
  return rotAabb(x, z, 1.3, 1.2, ry);
}

export function partyTable(batch, M, x, z, rng) {
  const p = batch.at(x, 0, z, rng() * Math.PI);
  p.part(UNIT.cyl, M.cloth, 0, 0.75, 0, 0.62, 0.03, 0.62);
  p.part(UNIT.cyl, M.cloth, 0, 0.5, 0, 0.63, 0.5, 0.63);
  p.part(UNIT.cyl, M.cake, 0.1, 0.84, 0, 0.16, 0.14, 0.16);
  p.part(UNIT.cyl, M.balloons[0], 0.1, 0.92, 0, 0.17, 0.02, 0.17);
  p.part(UNIT.cyl, M.cloth, 0.1, 0.98, 0, 0.008, 0.08, 0.008);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    p.part(UNIT.cyl, M.plastic, Math.cos(a) * 0.4, 0.775, Math.sin(a) * 0.4, 0.09, 0.01, 0.09);
  }
  return aabb(x, z, 0.65, 0.65);
}

export function balloons(batch, M, x, z, rng, n = 5, ceil = 3) {
  for (let i = 0; i < n; i++) {
    const bx = x + (rng() - 0.5) * 0.6;
    const bz = z + (rng() - 0.5) * 0.6;
    const by = Math.min(ceil - 0.35, 1.5 + rng() * 1.2);
    batch.add(UNIT.sphere, M.balloons[Math.floor(rng() * M.balloons.length)], xf(bx, by, bz, 0, 0.21, 0.26, 0.21));
    cylinderBetween(batch, M.string, new THREE.Vector3(bx, by - 0.26, bz), new THREE.Vector3(x, 0.02, z), 0.004, UNIT.cylLow);
  }
  batch.add(UNIT.cyl, M.darkMetal, xf(x, 0.02, z, 0, 0.06, 0.04, 0.06));
}

export function present(batch, M, x, z, rng) {
  const s = 0.25 + rng() * 0.25;
  const ry = rng() * Math.PI;
  batch.add(UNIT.box, M.balloons[Math.floor(rng() * M.balloons.length)], xf(x, s / 2, z, ry, s, s, s));
  batch.add(UNIT.box, M.ribbon, xf(x, s / 2, z, ry, s + 0.01, s + 0.01, 0.04));
  batch.add(UNIT.box, M.ribbon, xf(x, s / 2, z, ry, 0.04, s + 0.01, s + 0.01));
}

/** Estrutura de lustre (as lâmpadas são instâncias emissivas do sistema de luminárias). */
export function chandelier(batch, M, x, z, ceil) {
  batch.add(UNIT.cyl, M.gold, xf(x, ceil - 0.25, z, 0, 0.015, 0.5, 0.015));
  batch.add(UNIT.torus, M.gold, xf(x, ceil - 0.55, z, 0, 0.45, 0.45, 0.45, Math.PI / 2));
  batch.add(UNIT.sphere, M.gold, xf(x, ceil - 0.55, z, 0, 0.08, 0.12, 0.08));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    cylinderBetween(batch, M.gold, new THREE.Vector3(x, ceil - 0.5, z), new THREE.Vector3(x + Math.cos(a) * 0.45, ceil - 0.58, z + Math.sin(a) * 0.45), 0.01);
  }
}

export function streetLamp(batch, M, x, z, ry, h = 6) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.cyl, M.darkMetal, 0, h / 2, 0, 0.08, h, 0.08);
  p.part(UNIT.box, M.darkMetal, 0.6, h, 0, 1.3, 0.08, 0.08);
  p.part(UNIT.box, M.darkMetal, 1.2, h - 0.08, 0, 0.5, 0.12, 0.3);
  return { box: aabb(x, z, 0.12, 0.12), head: new THREE.Vector3().setFromMatrixPosition(p.matrix.clone().multiply(xf(1.2, h - 0.18, 0))) };
}

export function house(batch, M, x, z, w, d, h, ry, rng) {
  const p = batch.at(x, 0, z, ry);
  const wall = M.houseWalls[Math.floor(rng() * M.houseWalls.length)];
  p.part(UNIT.box, wall, 0, h / 2, 0, w, h, d);
  // telhado em prisma triangular
  p.part(UNIT.prism, M.roof, 0, h + 0.575, 0, 1.15, w + 0.4, d * 0.62, 0, 0, Math.PI / 2);
  p.part(UNIT.box, M.darkWood, 0, 1.05, d / 2 + 0.01, 1.0, 2.1, 0.05);
  for (const sx of [-w / 3, w / 3]) {
    const lit = rng() < 0.25;
    p.part(UNIT.box, lit ? M.litWindow : M.darkGlass, sx, 1.6, d / 2 + 0.01, 0.9, 0.9, 0.04);
    p.part(UNIT.box, lit ? M.litWindow : M.darkGlass, sx, 1.6, -d / 2 - 0.01, 0.9, 0.9, 0.04);
  }
  return rotAabb(x, z, w, d, ry);
}

/** Prédio: fachadas planas com textura de janelas repetida em escala real. */
export function building(batch, mat, x, z, w, d, h) {
  const face = (cx, cz, len, ry) => {
    const g = UNIT.plane.clone();
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (len / 6), uv.getY(i) * (h / 12));
    batch.add(g, mat, xf(cx, h / 2, cz, ry, len, h, 1));
  };
  face(x, z + d / 2, w, 0);
  face(x, z - d / 2, w, Math.PI);
  face(x + w / 2, z, d, Math.PI / 2);
  face(x - w / 2, z, d, -Math.PI / 2);
  return aabb(x, z, w / 2, d / 2);
}

export function car(batch, M, x, z, ry, rng) {
  const p = batch.at(x, 0, z, ry);
  const body = M.carColors[Math.floor(rng() * M.carColors.length)];
  p.part(UNIT.box, body, 0, 0.6, 0, 1.8, 0.6, 4.2);
  p.part(UNIT.box, body, 0, 1.1, -0.2, 1.6, 0.5, 2.2);
  p.part(UNIT.box, M.darkGlass, 0, 1.1, -0.2, 1.62, 0.4, 2.0);
  for (const dx of [-0.85, 0.85]) for (const dz of [-1.35, 1.35]) p.part(UNIT.cyl, M.tire, dx, 0.35, dz, 0.35, 0.25, 0.35, 0, 0, Math.PI / 2);
  return rotAabb(x, z, 1.9, 4.3, ry);
}

export function gurney(batch, M, x, z, ry) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, M.chrome, 0, 0.7, 0, 0.7, 0.04, 2.0);
  p.part(UNIT.box, M.mattress, 0, 0.77, 0, 0.66, 0.1, 1.95);
  for (const dx of [-0.3, 0.3]) for (const dz of [-0.9, 0.9]) {
    p.part(UNIT.cyl, M.chrome, dx, 0.37, dz, 0.015, 0.66, 0.015);
    p.part(UNIT.cyl, M.black, dx, 0.05, dz, 0.05, 0.04, 0.05, 0, 0, Math.PI / 2);
  }
  p.part(UNIT.box, M.chrome, 0, 0.95, 0.98, 0.7, 0.35, 0.03);
  return rotAabb(x, z, 0.75, 2.05, ry);
}

export function ivStand(batch, M, x, z) {
  batch.add(UNIT.cyl, M.chrome, xf(x, 0.9, z, 0, 0.012, 1.8, 0.012));
  batch.add(UNIT.box, M.chrome, xf(x, 1.8, z, 0, 0.4, 0.02, 0.02));
  batch.add(UNIT.box, M.glass, xf(x + 0.15, 1.6, z, 0, 0.1, 0.2, 0.04));
  return aabb(x, z, 0.15, 0.15);
}

export function sleepingBag(batch, M, x, z, ry) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.sphere, M.green, 0, 0.1, 0, 0.38, 0.1, 1.0);
  p.part(UNIT.box, M.cloth, 0, 0.08, 0.8, 0.45, 0.1, 0.3);
}

export function generator(batch, M, x, z, ry) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, M.red, 0, 0.35, 0, 0.9, 0.6, 0.6);
  p.part(UNIT.box, M.darkMetal, 0, 0.3, 0, 1.0, 0.6, 0.05);
  p.part(UNIT.cyl, M.darkMetal, 0.3, 0.8, 0.1, 0.04, 0.4, 0.04);
  p.part(UNIT.box, M.black, -0.2, 0.68, 0, 0.3, 0.06, 0.4);
  return rotAabb(x, z, 1.0, 0.7, ry);
}

export function lampStand(batch, M, x, z, h = 1.7) {
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    cylinderBetween(batch, M.darkMetal, new THREE.Vector3(x + Math.cos(a) * 0.35, 0, z + Math.sin(a) * 0.35), new THREE.Vector3(x, h * 0.6, z), 0.015);
  }
  batch.add(UNIT.cyl, M.darkMetal, xf(x, h * 0.8, z, 0, 0.02, h * 0.4, 0.02));
  batch.add(UNIT.box, M.darkMetal, xf(x, h, z, 0, 0.3, 0.22, 0.12));
  batch.add(UNIT.plane, M.bulbWarm, xf(x, h, z + 0.061, 0, 0.26, 0.18, 1));
  return { box: aabb(x, z, 0.3, 0.3), light: new THREE.Vector3(x, h, z + 0.3) };
}

/** Tábuas pregadas numa parede (barricada). */
export function barricade(batch, M, mount, rng, h = 2.2) {
  const ry = Math.atan2(mount.nx, mount.nz);
  const x = mount.x + mount.nx * 0.05;
  const z = mount.z + mount.nz * 0.05;
  const p = batch.at(x, 0, z, ry);
  for (let i = 0; i < 5; i++) p.part(UNIT.box, M.wood, (rng() - 0.5) * 0.4, 0.3 + i * (h / 5), 0, 1.6 + rng() * 0.4, 0.16, 0.04, 0, 0, (rng() - 0.5) * 0.5);
}

export function noticeBoard(batch, M, mount) {
  const ry = Math.atan2(mount.nx, mount.nz);
  batch.add(UNIT.plane, M.board, xf(mount.x + mount.nx * 0.02, 1.5, mount.z + mount.nz * 0.02, ry, 1.4, 0.88, 1));
  return new THREE.Vector3(mount.x + mount.nx * 0.3, 1.5, mount.z + mount.nz * 0.3);
}

export function radioModel(batch, M, x, y, z, ry) {
  const p = batch.at(x, y, z, ry);
  p.part(UNIT.box, M.darkMetal, 0, 0.1, 0, 0.32, 0.2, 0.14);
  p.part(UNIT.cyl, M.chrome, 0.12, 0.35, 0, 0.005, 0.3, 0.005, 0, 0.2);
  p.part(UNIT.cyl, M.black, -0.07, 0.12, 0.071, 0.04, 0.01, 0.04, 0, Math.PI / 2);
  p.part(UNIT.box, M.bulbGreen, 0.07, 0.15, 0.071, 0.06, 0.02, 0.01);
}

export function readingTable(batch, M, x, z, ry) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, M.darkWood, 0, 0.76, 0, 1.6, 0.05, 0.8);
  for (const dx of [-0.72, 0.72]) for (const dz of [-0.32, 0.32]) p.part(UNIT.box, M.darkWood, dx, 0.37, dz, 0.06, 0.74, 0.06);
  p.part(UNIT.cyl, M.gold, 0.5, 0.85, 0.1, 0.012, 0.18, 0.012);
  p.part(UNIT.cone, M.lampshade, 0.5, 0.96, 0.1, 0.12, 0.08, 0.08, 0, 0, Math.PI / 2);
  p.part(UNIT.plane, M.paper, -0.3, 0.79, 0, 0.21, 0.28, 1, 0.3, -Math.PI / 2);
  return { box: rotAabb(x, z, 1.65, 0.85, ry), lamp: new THREE.Vector3().setFromMatrixPosition(p.matrix.clone().multiply(xf(0.5, 0.92, 0.1))) };
}

export function ladderOnWall(batch, M, mount, h) {
  const ry = Math.atan2(mount.nx, mount.nz);
  const p = batch.at(mount.x + mount.nx * 0.12, 0, mount.z + mount.nz * 0.12, ry);
  for (const dx of [-0.25, 0.25]) p.part(UNIT.cyl, M.chrome, dx, h / 2, 0, 0.02, h, 0.02);
  for (let y = 0.3; y < h; y += 0.3) p.part(UNIT.cyl, M.chrome, 0, y, 0, 0.015, 0.5, 0.015, 0, 0, Math.PI / 2);
}

export function deckChair(batch, M, x, z, ry) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, M.plastic, 0, 0.32, 0, 0.6, 0.04, 1.2);
  p.part(UNIT.box, M.plastic, 0, 0.55, -0.62, 0.6, 0.5, 0.04, 0, -0.5);
  for (const dx of [-0.27, 0.27]) for (const dz of [-0.5, 0.5]) p.part(UNIT.cyl, M.chrome, dx, 0.16, dz, 0.015, 0.32, 0.015);
  return rotAabb(x, z, 0.65, 1.3, ry);
}

/** Cabo pendurado em catenária. */
export function cableSag(batch, mat, a, b, sag = 0.6, r = 0.02) {
  const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
  mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  batch.add(new THREE.TubeGeometry(curve, 10, r, 5, false), mat, new THREE.Matrix4());
}
