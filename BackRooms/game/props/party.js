// =============================================================================
// game/props/party.js — props das salas de festa do Level Fun: materiais da
// festa, mesas compridas com toalha, cadeirinhas, cubos, copos/pratos, chapéus
// de festa (cones), bolo, bandeirinhas (varal), cachos de balões, arco de
// balões, mesa e cadeira dobráveis, letreiro e pele de parede/piso por sala.
// Parquinho e piscina de bolinhas: game/props/playground.js.
// =============================================================================
import * as THREE from 'three';
import { UNIT, xf, cylinderBetween, aabb } from './core.js';
import { polkaClothTexture, evaMatTexture, confettiCarpetTexture, plainCarpetTexture, paintedWallTexture, netTexture, ticTacToeTexture, ballSoupTexture, PALETTE } from './party-textures.js';

/** Bandeirinha: triângulo com a base no varal (eixo X) e a ponta para baixo. */
const FLAG_GEO = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.12, 0, 0, 0.12, 0, 0, 0, -0.26, 0], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0.5, 0], 2));
  g.setIndex([0, 2, 1]); // indexada, como as outras (senão a mescla por material falha)
  return g;
})();

/**
 * Materiais da festa (um conjunto por nível; vão para level.disposables).
 * @param {number} cell  tamanho da célula (repetição dos pisos)
 */
export function partyMaterials(disposables, cell) {
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...extra });
  const mapped = (map, extra = {}) => std(0xffffff, { map, ...extra });
  const floorRep = (t, m) => (t.repeat.set(cell / m, cell / m), t);
  const overlay = (map, extra = {}) => mapped(map, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, roughness: 0.95, ...extra });
  const P = {
    cloth: mapped(polkaClothTexture(), { roughness: 0.9 }),
    whiteCloth: std(0xf2eee6, { roughness: 0.9 }),
    eva: {
      red: overlay(floorRep(evaMatTexture('#d8332c', '#f2c12e'), 1.2), { roughness: 0.6 }),
      blue: overlay(floorRep(evaMatTexture('#2f6fd6', '#f28c28'), 1.2), { roughness: 0.6 }),
      green: overlay(floorRep(evaMatTexture('#3aa655', '#7b4fd6'), 1.2), { roughness: 0.6 }),
    },
    carpet: {
      confetti: overlay(floorRep(confettiCarpetTexture(), 2.2)),
      green: overlay(floorRep(plainCarpetTexture('#2f7d3c'), 1.5)),
      red: overlay(floorRep(plainCarpetTexture('#a01d26'), 1.5)),
    },
    walls: {
      orange: mapped(paintedWallTexture('#c66d27'), { roughness: 0.9 }),
      teal: mapped(paintedWallTexture('#2e8a84'), { roughness: 0.9 }),
      navy: mapped(paintedWallTexture('#243660', '#3a4f86'), { roughness: 0.9 }),
      yellow: mapped(paintedWallTexture('#d9a734'), { roughness: 0.9 }),
      green: mapped(paintedWallTexture('#3d8a52', '#2a6a3c'), { roughness: 0.9 }),
    },
    net: mapped(netTexture(), { transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }),
    flags: PALETTE.map((c) => std(c, { side: THREE.DoubleSide, roughness: 0.85 })),
    foam: { red: std(0xd8332c), blue: std(0x2f6fd6), yellow: std(0xf2c12e), green: std(0x3aa655), purple: std(0x7b4fd6), orange: std(0xf28c28) },
    chairBlue: std(0x2f5fc9, { roughness: 0.4 }),
    cup: std(0xd8282c, { roughness: 0.4 }),
    plate: std(0xf7f5ef, { roughness: 0.35 }),
    hat: std(0xf3f0ea, { roughness: 0.6 }),
    ball: std(0xffffff, { roughness: 0.3 }),
    soup: mapped(ballSoupTexture(), { roughness: 0.5 }),
    ttt: mapped(ticTacToeTexture(), { roughness: 0.6 }),
    folding: std(0xe9e7e1, { roughness: 0.5 }),
    tube: std(0x2f6fd6, { roughness: 0.5 }),
  };
  P.soup.map.repeat.set(cell / 1.1, cell / 1.1);
  const seen = new Set();
  const visit = (o) => {
    if (!o || seen.has(o)) return;
    seen.add(o);
    if (o.isMaterial) disposables.push(o, o.map);
    else if (typeof o === 'object') Object.values(o).forEach(visit);
  };
  visit(P);
  return P;
}

// ---------------------------------------------------------------------------
// Pele da sala: parede pintada e piso por cima do do bioma
// ---------------------------------------------------------------------------
/** Painel de parede cobrindo a face de uma célula. */
export function wallSkin(batch, mat, mount, cell, height) {
  batch.add(UNIT.plane, mat, xf(mount.x + mount.nx * 0.012, height / 2, mount.z + mount.nz * 0.012, Math.atan2(mount.nx, mount.nz), cell, height, 1));
}

/** Piso por cima do piso do bioma (carpete, tatame). */
export function floorSkin(batch, mat, cx, cz, cell, y = 0.004) {
  batch.add(UNIT.plane, mat, xf(cx, y, cz, 0, cell, cell, 1, -Math.PI / 2));
}

// ---------------------------------------------------------------------------
// Mesas, cadeiras e comida
// ---------------------------------------------------------------------------
/** Mesa comprida com toalha caindo (salão de festa). Retorna a AABB. */
export function longTable(batch, M, cloth, x, z, ry, len, w = 0.9) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, cloth, 0, 0.745, 0, len + 0.06, 0.03, w + 0.06);
  p.part(UNIT.box, cloth, 0, 0.58, 0, len + 0.07, 0.32, w + 0.07); // saia da toalha
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.part(UNIT.cyl, M.darkMetal, sx * (len / 2 - 0.1), 0.22, sz * (w / 2 - 0.08), 0.02, 0.44, 0.02);
  const c = Math.abs(Math.cos(ry));
  return aabb(x, z, (c * len + (1 - c) * w) / 2 + 0.04, ((1 - c) * len + c * w) / 2 + 0.04);
}

/** Cadeirinha de plástico. */
export function kidChair(batch, mat, x, z, ry) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, mat, 0, 0.43, 0, 0.4, 0.045, 0.4);
  p.part(UNIT.box, mat, 0, 0.68, -0.18, 0.4, 0.42, 0.04);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.part(UNIT.cyl, mat, sx * 0.17, 0.21, sz * 0.17, 0.018, 0.42, 0.018);
}

/** Cubo de espuma colorido (banquinho). */
export function cubeStool(batch, mat, x, z, ry, s = 0.38) {
  batch.add(UNIT.box, mat, xf(x, s / 2, z, ry, s, s, s));
}

/** Pratos e copos vermelhos ao longo da mesa. */
export function tableSetting(batch, P, x, z, ry, len, w, rng) {
  const p = batch.at(x, 0, z, ry);
  const n = Math.max(1, Math.floor(len / 0.6));
  for (let i = 0; i < n; i++) {
    const lx = -len / 2 + (i + 0.5) * (len / n);
    for (const sz of [-1, 1]) {
      if (rng() < 0.15) continue;
      p.part(UNIT.cyl, P.plate, lx, 0.765, sz * (w / 2 - 0.18), 0.11, 0.012, 0.11);
      if (rng() < 0.8) p.part(UNIT.cyl, P.cup, lx + 0.16, 0.81, sz * (w / 2 - 0.12), 0.035, 0.1, 0.035);
    }
  }
}

/** Chapéu de festa / cone branco espetado. */
export function partyHat(batch, mat, x, y, z, s = 1) {
  batch.add(UNIT.cone, mat, xf(x, y + 0.13 * s, z, 0, 0.075 * s, 0.26 * s, 0.075 * s));
}

/** Fileira de cones (chapéus) em cima de uma mesa, como espinhos. */
export function hatRow(batch, P, x, z, ry, len, rng) {
  const p = batch.at(x, 0, z, ry);
  const n = Math.max(2, Math.floor(len / 0.35));
  for (let i = 0; i < n; i++) {
    const lx = -len / 2 + (i + 0.5) * (len / n);
    const m = new THREE.Vector3(lx, 0, (rng() - 0.5) * 0.4).applyMatrix4(p.matrix);
    partyHat(batch, P.hat, m.x, 0.76, m.z, 0.9 + rng() * 0.4);
  }
}

/** Bolo de aniversário com velas. */
export function cake(batch, M, P, x, y, z, rng) {
  batch.add(UNIT.cyl, P.plate, xf(x, y + 0.01, z, 0, 0.24, 0.02, 0.24));
  batch.add(UNIT.cyl, M.cake, xf(x, y + 0.1, z, 0, 0.18, 0.16, 0.18));
  batch.add(UNIT.cyl, P.flags[3], xf(x, y + 0.2, z, 0, 0.13, 0.06, 0.13));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + rng();
    batch.add(UNIT.cyl, P.flags[i % P.flags.length], xf(x + Math.cos(a) * 0.08, y + 0.27, z + Math.sin(a) * 0.08, 0, 0.007, 0.07, 0.007));
  }
}

/** Mesa dobrável branca com cadeiras dobráveis (salinha vazia). */
export function foldingSet(batch, M, P, x, z, ry, rng, chairs = 4) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, P.folding, 0, 0.73, 0, 1.2, 0.04, 0.7);
  for (const sx of [-1, 1]) {
    p.part(UNIT.cyl, M.metal, sx * 0.5, 0.36, 0, 0.015, 0.72, 0.015, 0, 0.35);
    p.part(UNIT.cyl, M.metal, sx * 0.5, 0.36, 0, 0.015, 0.72, 0.015, 0, -0.35);
  }
  const seats = [
    [0, 0.62, Math.PI],
    [0, -0.62, 0],
    [0.85, 0, -Math.PI / 2],
    [-0.85, 0, Math.PI / 2],
  ].slice(0, chairs);
  for (const [lx, lz, r] of seats) {
    const v = new THREE.Vector3(lx, 0, lz).applyMatrix4(p.matrix);
    const q = batch.at(v.x, 0, v.z, ry + r + (rng() - 0.5) * 0.4);
    q.part(UNIT.box, P.folding, 0, 0.46, 0, 0.42, 0.03, 0.4);
    q.part(UNIT.box, P.folding, 0, 0.78, -0.2, 0.42, 0.24, 0.025);
    for (const sx of [-1, 1]) {
      q.part(UNIT.cyl, M.metal, sx * 0.19, 0.45, 0.05, 0.012, 0.92, 0.012, 0, -0.25);
      q.part(UNIT.cyl, M.metal, sx * 0.19, 0.24, 0.05, 0.012, 0.5, 0.012, 0, 0.35);
    }
  }
  const c = Math.abs(Math.cos(ry));
  return aabb(x, z, (c * 1.2 + (1 - c) * 0.7) / 2 + 0.05, ((1 - c) * 1.2 + c * 0.7) / 2 + 0.05);
}

// ---------------------------------------------------------------------------
// Bandeirinhas e balões
// ---------------------------------------------------------------------------
/** Varal de bandeirinhas entre dois pontos (barriga de `sag` m no meio). */
export function bunting(batch, M, P, a, b, y, sag, rng) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dz);
  if (len < 0.5) return;
  const ry = Math.atan2(-dz, dx);
  const at = (t) => new THREE.Vector3(a.x + dx * t, y - sag * 4 * t * (1 - t), a.z + dz * t);
  const segs = Math.max(4, Math.round(len / 0.5));
  for (let i = 0; i < segs; i++) cylinderBetween(batch, M.string, at(i / segs), at((i + 1) / segs), 0.006, UNIT.cylLow);
  const n = Math.floor(len / 0.34);
  const off = Math.floor(rng() * P.flags.length);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const p0 = at(t - 0.5 / n);
    const p1 = at(t + 0.5 / n);
    const tilt = Math.atan2(p1.y - p0.y, len / n); // acompanha a barriga do varal
    const p = at(t);
    batch.add(FLAG_GEO, P.flags[(i + off) % P.flags.length], xf(p.x, p.y, p.z, ry, 1, 1, 1, 0, tilt));
  }
}

/** Cacho de balões presos num ponto (mesa ou chão). */
export function balloonBunch(batch, M, x, z, anchorY, rng, { n = 4, top = 2.3, color = -1 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rng();
    const bx = x + Math.cos(a) * 0.2;
    const bz = z + Math.sin(a) * 0.2;
    const by = top - rng() * 0.25;
    const mat = M.balloons[color >= 0 ? color : Math.floor(rng() * M.balloons.length)];
    batch.add(UNIT.sphere, mat, xf(bx, by, bz, 0, 0.19, 0.24, 0.19));
    batch.add(UNIT.cone, mat, xf(bx, by - 0.25, bz, 0, 0.03, 0.04, 0.03, Math.PI));
    cylinderBetween(batch, M.string, new THREE.Vector3(bx, by - 0.27, bz), new THREE.Vector3(x, anchorY, z), 0.004, UNIT.cylLow);
  }
}

/** Arco de balões atravessando um corredor (colunas + arco no alto). */
export function balloonArch(batch, M, x, z, ry, width, height, rng) {
  const p = batch.at(x, 0, z, ry);
  const r = width / 2;
  const springY = height - r - 0.15;
  const pts = [];
  for (let y = 0.15; y < springY; y += 0.2) pts.push([-r, y], [r, y]);
  for (let a = 0; a <= Math.PI + 1e-3; a += 0.2 / r) pts.push([-Math.cos(a) * r, springY + Math.sin(a) * r]);
  for (const [lx, ly] of pts) {
    for (let k = 0; k < 3; k++) {
      const s = 0.12 + rng() * 0.05;
      const mat = M.balloons[Math.floor(rng() * M.balloons.length)];
      p.part(UNIT.sphere, mat, lx + (rng() - 0.5) * 0.12, ly + (rng() - 0.5) * 0.1, (k - 1) * 0.13, s, s * 1.1, s);
    }
  }
}

/** Balões presos na parede (corredores de carpete vermelho). */
export function wallBalloons(batch, M, mount, rng) {
  const tx = -mount.nz;
  const tz = mount.nx;
  const n = 1 + Math.floor(rng() * 2);
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * 0.42;
    const x = mount.x + mount.nx * 0.2 + tx * o;
    const z = mount.z + mount.nz * 0.2 + tz * o;
    batch.add(UNIT.sphere, M.balloons[Math.floor(rng() * M.balloons.length)], xf(x, 1.85 + rng() * 0.2, z, 0, 0.19, 0.23, 0.19));
  }
}
