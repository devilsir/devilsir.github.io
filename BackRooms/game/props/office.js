// =============================================================================
// game/props/office.js — mobília de escritório (Nível 4): cadeira giratória,
// arquivo de aço com gavetas, estação de trabalho com CRT, mesa de reunião,
// copiadora, bebedouro, caixas de papelão e papel jogado no chão.
// Todas recebem um PropBatch e devolvem a AABB para colisão (quando bloqueiam).
// =============================================================================
import * as THREE from 'three';
import { UNIT, xf } from './core.js';

/** Materiais próprios do escritório (crie um por nível; vão para disposables). */
export function officeMaterials(disposables) {
  const std = (color, rough, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const OM = {
    cabinet: std(0xc8bfac, 0.55, 0.35), // aço bege dos arquivos
    handle: std(0x6f6a60, 0.4, 0.8),
    cardboard: std(0xa8875a, 0.95),
    tape: std(0xc9b48a, 0.6),
    laminate: std(0xb9b2a2, 0.5), // tampo de mesa
    conference: std(0x4a2418, 0.35), // mogno da mesa de reunião
    mesh: std(0x1b1c1f, 0.85), // tela da cadeira
    copier: std(0xd8d6cf, 0.5),
    waterBlue: new THREE.MeshStandardMaterial({ color: 0x8fc4e8, roughness: 0.1, transparent: true, opacity: 0.6 }),
  };
  disposables.push(...Object.values(OM));
  return OM;
}

/** AABB de um retângulo w×d girado ry em torno de (x,z). */
export function rotBox(x, z, w, d, ry) {
  const c = Math.abs(Math.cos(ry));
  const s = Math.abs(Math.sin(ry));
  const hx = (w * c + d * s) / 2;
  const hz = (w * s + d * c) / 2;
  return { minX: x - hx, maxX: x + hx, minZ: z - hz, maxZ: z + hz };
}

/** Cadeira giratória de escritório (base em estrela, pistão, assento e encosto de tela). */
export function officeChair(batch, M, OM, x, z, ry, tipped = false) {
  const p = batch.at(x, tipped ? 0.28 : 0, z, ry);
  const rx = tipped ? Math.PI / 2 : 0;
  const part = (geo, mat, lx, ly, lz, sx, sy, sz, lry = 0, lrx = 0, lrz = 0) => {
    if (!tipped) return p.part(geo, mat, lx, ly, lz, sx, sy, sz, lry, lrx, lrz);
    // tombada: gira tudo 90° em X (encosto no chão)
    const m = xf(0, 0, 0, 0, 1, 1, 1, rx).multiply(xf(lx, ly, lz, lry, sx, sy, sz, lrx, lrz));
    batch.add(geo, mat, p.matrix.clone().multiply(m));
  };
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    part(UNIT.box, M.black, Math.sin(a) * 0.17, 0.06, Math.cos(a) * 0.17, 0.05, 0.035, 0.34, a);
    part(UNIT.sphere, M.black, Math.sin(a) * 0.32, 0.03, Math.cos(a) * 0.32, 0.03, 0.03, 0.03);
  }
  part(UNIT.cyl, M.chrome, 0, 0.27, 0, 0.025, 0.4, 0.025);
  part(UNIT.box, OM.mesh, 0, 0.48, 0, 0.48, 0.07, 0.46);
  part(UNIT.box, OM.mesh, 0, 0.83, -0.23, 0.44, 0.58, 0.05, 0, -0.12);
  for (const sx of [-0.24, 0.24]) {
    part(UNIT.box, M.black, sx, 0.62, -0.02, 0.04, 0.03, 0.3);
    part(UNIT.box, M.black, sx, 0.55, -0.1, 0.03, 0.14, 0.03);
  }
}

/** Arquivo lateral de aço (largura 0.9, profundidade 0.5); gavetas na face +z local. */
export function lateralCabinet(batch, OM, x, z, ry, drawers = 4, rng = Math.random) {
  const h = drawers * 0.33 + 0.05;
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, OM.cabinet, 0, h / 2, 0, 0.9, h, 0.5);
  for (let i = 0; i < drawers; i++) {
    const y = 0.05 + i * 0.33 + 0.165;
    const out = rng() < 0.08 ? 0.18 : 0; // gaveta aberta
    p.part(UNIT.box, OM.cabinet, 0, y, 0.25 + out / 2, 0.86, 0.3, 0.02 + out);
    p.part(UNIT.box, OM.handle, 0, y + 0.07, 0.27 + out, 0.4, 0.025, 0.03);
    p.part(UNIT.box, OM.handle, -0.3, y + 0.1, 0.262 + out, 0.08, 0.05, 0.005); // porta-etiqueta
  }
  return rotBox(x, z, 0.92, 0.52, ry);
}

/** Estação de trabalho: tampo, pés de metal, CRT, teclado, papéis; cadeira opcional. Fundo = +z local. */
export function workstation(batch, M, OM, x, z, ry, rng, chair = true) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, OM.laminate, 0, 0.74, 0, 1.4, 0.035, 0.72);
  for (const sx of [-0.66, 0.66]) p.part(UNIT.box, M.metal, sx, 0.36, 0, 0.04, 0.72, 0.64);
  p.part(UNIT.box, M.metal, 0, 0.5, 0.33, 1.3, 0.4, 0.02); // painel de modéstia
  if (rng() < 0.85) {
    p.part(UNIT.box, M.monitor, 0.15, 0.97, 0.12, 0.4, 0.36, 0.38);
    p.part(UNIT.plane, M.screen, 0.15, 0.98, -0.071, 0.32, 0.26, 1, Math.PI);
    p.part(UNIT.box, M.monitor, 0.15, 0.775, -0.2, 0.44, 0.025, 0.15); // teclado
  }
  if (rng() < 0.5) p.part(UNIT.box, OM.cabinet, -0.45, 0.33, 0.05, 0.38, 0.62, 0.55); // gaveteiro
  for (let i = 0; i < 1 + Math.floor(rng() * 3); i++) p.part(UNIT.plane, M.paper, -0.4 + rng() * 0.25, 0.76 + i * 0.002, -0.05 + rng() * 0.2, 0.21, 0.28, 1, rng() * 6, -Math.PI / 2);
  if (chair && rng() < 0.85) {
    const c = new THREE.Vector3(0.1 + (rng() - 0.5) * 0.4, 0, -0.75 - rng() * 0.3).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
    officeChair(batch, M, OM, x + c.x, z + c.z, ry + Math.PI + (rng() - 0.5) * 1.4, rng() < 0.07);
  }
  return rotBox(x, z, 1.42, 0.74, ry);
}

/** Mesa de reunião oval de mogno com cadeiras em volta (eixo longo = x local). */
export function conferenceTable(batch, M, OM, x, z, ry, len, rng) {
  const p = batch.at(x, 0, z, ry);
  const w = 1.25;
  p.part(UNIT.box, OM.conference, 0, 0.74, 0, len - w, 0.05, w);
  for (const sx of [-1, 1]) p.part(UNIT.cyl, OM.conference, sx * (len - w) / 2, 0.74, 0, w / 2, 0.05, w / 2);
  p.part(UNIT.box, OM.conference, 0, 0.36, 0, len * 0.55, 0.7, 0.35);
  const n = Math.max(2, Math.floor((len - 0.4) / 0.75));
  for (let i = 0; i < n; i++) {
    const lx = -((n - 1) * 0.75) / 2 + i * 0.75;
    for (const sz of [-1, 1]) {
      if (rng() < 0.12) continue;
      const c = new THREE.Vector3(lx, 0, sz * (w / 2 + 0.35 + rng() * 0.15)).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
      officeChair(batch, M, OM, x + c.x, z + c.z, ry + (sz > 0 ? Math.PI : 0) + (rng() - 0.5) * 0.6, rng() < 0.05);
    }
  }
  return rotBox(x, z, len, w, ry);
}

/** Copiadora grande (face +z local). */
export function copier(batch, M, OM, x, z, ry) {
  const p = batch.at(x, 0, z, ry);
  p.part(UNIT.box, OM.copier, 0, 0.45, 0, 0.75, 0.9, 0.62);
  p.part(UNIT.box, M.black, 0, 0.91, 0, 0.7, 0.03, 0.55);
  p.part(UNIT.box, OM.copier, 0.1, 1.0, -0.05, 0.6, 0.14, 0.45);
  p.part(UNIT.box, M.monitor, -0.25, 0.94, 0.25, 0.18, 0.06, 0.1);
  for (let i = 0; i < 3; i++) p.part(UNIT.box, OM.handle, 0, 0.18 + i * 0.22, 0.315, 0.6, 0.015, 0.01);
  p.part(UNIT.box, OM.copier, 0.46, 0.75, 0, 0.18, 0.04, 0.3); // bandeja de saída
  return rotBox(x, z, 0.8, 0.66, ry);
}

/** Bebedouro com galão. */
export function waterCooler(batch, M, OM, x, z) {
  const p = batch.at(x, 0, z, 0);
  p.part(UNIT.box, OM.copier, 0, 0.5, 0, 0.32, 1.0, 0.32);
  p.part(UNIT.cyl, OM.waterBlue, 0, 1.22, 0, 0.14, 0.42, 0.14);
  p.part(UNIT.box, M.red, -0.06, 0.82, 0.165, 0.04, 0.05, 0.03);
  p.part(UNIT.box, M.chrome, 0.06, 0.82, 0.165, 0.04, 0.05, 0.03);
  return { minX: x - 0.18, maxX: x + 0.18, minZ: z - 0.18, maxZ: z + 0.18 };
}

/** Pilha de caixas de papelão (de mudança). */
export function cardboardPile(batch, OM, x, z, rng, n = 4) {
  let y = 0;
  let minX = x;
  let maxX = x;
  let minZ = z;
  let maxZ = z;
  for (let i = 0; i < n; i++) {
    const w = 0.4 + rng() * 0.25;
    const d = 0.32 + rng() * 0.18;
    const h = 0.28 + rng() * 0.12;
    const ox = i && rng() < 0.6 ? (rng() - 0.5) * 0.15 : (rng() - 0.5) * 0.9;
    const oz = i && rng() < 0.6 ? (rng() - 0.5) * 0.15 : (rng() - 0.5) * 0.9;
    if (i && rng() < 0.45) y += 0;
    else if (i) y += h;
    const r = rng() * 0.5;
    const p = batch.at(x + ox, y, z + oz, r);
    p.part(UNIT.box, OM.cardboard, 0, h / 2, 0, w, h, d);
    p.part(UNIT.box, OM.tape, 0, h + 0.002, 0, 0.06, 0.004, d + 0.002);
    minX = Math.min(minX, x + ox - w / 2);
    maxX = Math.max(maxX, x + ox + w / 2);
    minZ = Math.min(minZ, z + oz - w / 2);
    maxZ = Math.max(maxZ, z + oz + w / 2);
  }
  return { minX, maxX, minZ, maxZ };
}

/** Papéis e lixo espalhados no carpete (sem colisão). */
export function paperLitter(batch, M, OM, x, z, spread, n, rng) {
  for (let i = 0; i < n; i++) {
    const px = x + (rng() - 0.5) * spread;
    const pz = z + (rng() - 0.5) * spread;
    if (rng() < 0.82) batch.add(UNIT.plane, M.paper, xf(px, 0.004 + rng() * 0.003, pz, rng() * 6.3, 0.21, 0.28, 1, -Math.PI / 2));
    else batch.add(UNIT.box, OM.cardboard, xf(px, 0.01, pz, rng() * 6.3, 0.12 + rng() * 0.2, 0.02, 0.08 + rng() * 0.1)); // pedaço de papelão
  }
}
