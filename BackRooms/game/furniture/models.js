// =============================================================================
// game/furniture/models.js — Móveis low poly montados com caixas/cilindros e
// mesclados por material (PropBatch → poucos draw calls).
// Convenção: origem no chão, centro do móvel; a FRENTE aponta para +Z local.
// Cada função recebe `put(geo, mat, x, y, z, sx, sy, sz, rx?, ry?, rz?)`
// (coordenadas locais) e devolve o tamanho {w, d, h} para colisão/empilhar.
// MODELS lista tudo; `makePut(batch, transform)` cria o `put` com a
// transformação do móvel (posição, rotação em 3 eixos, escala).
// =============================================================================
import * as THREE from 'three';
import { UNIT } from '../props/index.js';
import { furnitureMaterials, upholstery } from './materials.js';

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

/** Matriz raiz de um móvel. t = {x, y, z, rx, ry, rz, s} */
export function rootMatrix(t) {
  _e.set(t.rx || 0, t.ry || 0, t.rz || 0, 'YXZ');
  _q.setFromEuler(_e);
  const s = t.s || 1;
  return new THREE.Matrix4().compose(_p.set(t.x, t.y || 0, t.z), _q, _s.set(s, s, s));
}

export function makePut(batch, root) {
  return (geo, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => {
    _e.set(rx, ry, rz);
    _q.setFromEuler(_e);
    _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
    batch.add(geo, mat, root.clone().multiply(_m));
  };
}

const legs4 = (put, mat, w, d, h, r = 0.025, inset = 0.06) => {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(UNIT.cyl, mat, sx * (w / 2 - inset), h / 2, sz * (d / 2 - inset), r, h, r);
};

// ---------------------------------------------------------------------------
// Estofados
// ---------------------------------------------------------------------------
/** Sofá. o = { seats, style: 'classic'|'chesterfield'|'modern'|'recliner', fabric } */
export function sofa(put, o = {}) {
  const F = furnitureMaterials();
  const seats = o.seats || 3;
  const style = o.style || 'classic';
  const mat = upholstery(o.fabric || 'tan');
  const seatW = style === 'modern' ? 0.72 : 0.62;
  const armW = style === 'chesterfield' ? 0.2 : style === 'modern' ? 0.24 : 0.16;
  const w = seats * seatW + armW * 2;
  const d = style === 'recliner' ? 1.0 : 0.88;
  const baseH = style === 'modern' ? 0.2 : 0.26;
  const legH = style === 'modern' ? 0.05 : 0.08;
  const backH = style === 'chesterfield' ? 0.42 : style === 'modern' ? 0.36 : 0.46;
  // pés
  legs4(put, style === 'modern' ? F.black : F.woodDark, w - 0.05, d - 0.05, legH, 0.025);
  // base
  put(UNIT.box, mat, 0, legH + baseH / 2, 0, w, baseH, d);
  // almofadas do assento
  const cw = (w - armW * 2) / seats;
  for (let i = 0; i < seats; i++) {
    const x = -w / 2 + armW + cw * (i + 0.5);
    put(UNIT.box, mat, x, legH + baseH + 0.07, 0.05, cw - 0.025, 0.14, d - 0.22);
    // encosto
    if (style !== 'chesterfield') put(UNIT.box, mat, x, legH + baseH + 0.14 + backH / 2, -d / 2 + 0.17, cw - 0.03, backH, 0.2, -0.12);
  }
  // encosto inteiriço (chesterfield) e capitonê (botões)
  if (style === 'chesterfield') {
    put(UNIT.box, mat, 0, legH + baseH + backH / 2 + 0.05, -d / 2 + 0.11, w, backH + 0.1, 0.22);
    for (let i = 0; i < seats * 3; i++) put(UNIT.sphere, F.woodDark, -w / 2 + armW + ((i + 0.5) / (seats * 3)) * (w - armW * 2), legH + baseH + backH * 0.6, -d / 2 + 0.225, 0.012, 0.012, 0.012);
  }
  // braços
  const armH = style === 'chesterfield' ? backH + 0.05 : style === 'modern' ? 0.3 : 0.34;
  for (const sx of [-1, 1]) {
    put(UNIT.box, mat, sx * (w / 2 - armW / 2), legH + baseH + armH / 2, 0, armW, armH, d);
    if (style === 'chesterfield') put(UNIT.cyl, mat, sx * (w / 2 - armW / 2), legH + baseH + armH, 0, armW * 0.62, d, armW * 0.62, Math.PI / 2);
  }
  // apoio de pés da poltrona reclinável
  if (style === 'recliner' && o.open) put(UNIT.box, mat, 0, legH + 0.25, d / 2 + 0.25, w - armW * 2 - 0.05, 0.1, 0.45);
  return { w, d: d + (o.open ? 0.5 : 0), h: legH + baseH + 0.14 + backH };
}

export const armchair = (put, o = {}) => sofa(put, { ...o, seats: 1 });

// ---------------------------------------------------------------------------
// Cadeiras, banquetas, mesas
// ---------------------------------------------------------------------------
/** Cadeira de madeira com encosto de ripas (escada). */
export function woodChair(put, o = {}) {
  const F = furnitureMaterials();
  const wood = o.dark ? F.woodDark : F.wood;
  const seat = o.fabric ? upholstery(o.fabric) : wood;
  const s = 0.44;
  legs4(put, wood, s, s, 0.45, 0.018, 0.03);
  put(UNIT.box, seat, 0, 0.47, 0, s, 0.045, s);
  for (const sx of [-1, 1]) put(UNIT.cyl, wood, sx * (s / 2 - 0.03), 0.75, -s / 2 + 0.03, 0.017, 0.58, 0.017);
  for (let i = 0; i < 3; i++) put(UNIT.box, wood, 0, 0.62 + i * 0.13, -s / 2 + 0.03, s - 0.06, 0.05, 0.02);
  return { w: s, d: s, h: 1.04 };
}

/** Banqueta alta (pernas abertas). */
export function stool(put) {
  const F = furnitureMaterials();
  put(UNIT.cyl, F.wood, 0, 0.66, 0, 0.17, 0.05, 0.17);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    put(UNIT.cyl, F.wood, Math.cos(a) * 0.16, 0.32, Math.sin(a) * 0.16, 0.017, 0.68, 0.017, Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14);
  }
  for (let i = 0; i < 2; i++) put(UNIT.box, F.wood, 0, 0.25, 0, 0.36, 0.02, 0.02, 0, (i * Math.PI) / 2);
  return { w: 0.4, d: 0.4, h: 0.7 };
}

/** Cadeira de escritório com rodinhas. */
export function officeChair(put, o = {}) {
  const F = furnitureMaterials();
  const fab = upholstery(o.fabric || 'charcoal');
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    put(UNIT.box, F.black, Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15, 0.3, 0.035, 0.04, 0, -a);
    put(UNIT.sphere, F.black, Math.cos(a) * 0.29, 0.03, Math.sin(a) * 0.29, 0.03, 0.03, 0.03);
  }
  put(UNIT.cyl, F.metal, 0, 0.28, 0, 0.025, 0.42, 0.025);
  put(UNIT.box, fab, 0, 0.5, 0, 0.48, 0.08, 0.46);
  put(UNIT.box, fab, 0, 0.85, -0.22, 0.44, 0.52, 0.06, -0.08);
  return { w: 0.6, d: 0.6, h: 1.12 };
}

/** Mesa de jantar/reunião. */
export function table(put, o = {}) {
  const F = furnitureMaterials();
  const w = o.w || 1.4;
  const d = o.d || 0.8;
  const h = o.h || 0.75;
  const wood = o.dark ? F.woodDark : F.wood;
  legs4(put, wood, w, d, h - 0.04, 0.03, 0.08);
  put(UNIT.box, wood, 0, h - 0.02, 0, w, 0.04, d);
  put(UNIT.box, wood, 0, h - 0.09, 0, w - 0.16, 0.08, d - 0.16);
  return { w, d, h };
}

export const coffeeTable = (put, o = {}) => table(put, { w: 1.0, d: 0.55, h: 0.42, ...o });

// ---------------------------------------------------------------------------
// Eletrônicos, luz, armários
// ---------------------------------------------------------------------------
/** TV de tubo bege. */
export function crtTV(put) {
  const F = furnitureMaterials();
  put(UNIT.box, F.beige, 0, 0.24, 0, 0.56, 0.46, 0.46);
  put(UNIT.box, F.beige, 0, 0.22, -0.32, 0.4, 0.34, 0.2);
  put(UNIT.plane, F.screen, -0.04, 0.25, 0.231, 0.38, 0.3, 1);
  for (let i = 0; i < 3; i++) put(UNIT.cyl, F.black, 0.21, 0.36 - i * 0.07, 0.235, 0.02, 0.02, 0.02, Math.PI / 2);
  put(UNIT.cyl, F.metal, 0.08, 0.6, -0.1, 0.006, 0.35, 0.006, 0, 0, 0.5);
  put(UNIT.cyl, F.metal, -0.08, 0.6, -0.1, 0.006, 0.35, 0.006, 0, 0, -0.5);
  return { w: 0.56, d: 0.66, h: 0.48 };
}

/** Abajur de pé (refletor de estúdio, como na foto da pilha). */
export function floorLamp(put, o = {}) {
  const F = furnitureMaterials();
  put(UNIT.cyl, F.black, 0, 0.02, 0, 0.18, 0.04, 0.18);
  put(UNIT.cyl, F.black, 0, 0.85, 0, 0.015, 1.66, 0.015);
  if (o.dish) {
    put(UNIT.cyl, F.black, 0, 1.68, 0.05, 0.24, 0.04, 0.24, 1.1);
    put(UNIT.cyl, F.shade, 0, 1.7, 0.07, 0.2, 0.02, 0.2, 1.1);
  } else put(UNIT.cone, F.shade, 0, 1.68, 0, 0.2, 0.28, 0.2);
  return { w: 0.4, d: 0.4, h: 1.85 };
}

/** Cômoda / gaveteiro. */
export function dresser(put, o = {}) {
  const F = furnitureMaterials();
  const w = o.w || 1.1;
  const h = o.h || 0.85;
  const wood = o.light ? F.woodLight : F.wood;
  put(UNIT.box, wood, 0, h / 2 + 0.05, 0, w, h, 0.48);
  const n = Math.max(2, Math.round(h / 0.22));
  for (let i = 0; i < n; i++) {
    const y = 0.05 + (h / n) * (i + 0.5);
    put(UNIT.box, F.woodDark, 0, y, 0.242, w - 0.08, h / n - 0.04, 0.01);
    put(UNIT.sphere, F.metal, 0, y, 0.255, 0.02, 0.02, 0.02);
  }
  legs4(put, F.woodDark, w - 0.06, 0.42, 0.05, 0.02, 0.03);
  return { w, d: 0.48, h: h + 0.05 };
}

/** Estante aberta. */
export function bookshelf(put) {
  const F = furnitureMaterials();
  const w = 0.9;
  const h = 1.8;
  const d = 0.32;
  for (const sx of [-1, 1]) put(UNIT.box, F.woodDark, sx * (w / 2 - 0.015), h / 2, 0, 0.03, h, d);
  put(UNIT.box, F.woodDark, 0, h / 2, -d / 2 + 0.01, w, h, 0.02);
  for (let i = 0; i <= 4; i++) put(UNIT.box, F.woodDark, 0, 0.02 + (i * (h - 0.04)) / 4, 0, w - 0.03, 0.03, d);
  return { w, d, h };
}

/** Caixa de papelão com fita. */
export function cardboardBox(put, o = {}) {
  const F = furnitureMaterials();
  const s = o.size || 0.5;
  put(UNIT.box, F.cardboard, 0, s * 0.4, 0, s, s * 0.8, s * 0.8);
  put(UNIT.box, F.tape, 0, s * 0.8 + 0.002, 0, 0.06, 0.004, s * 0.8 + 0.002);
  return { w: s, d: s * 0.8, h: s * 0.8 };
}

/** Colchão velho. */
export function mattress(put) {
  const F = furnitureMaterials();
  put(UNIT.box, F.mattress, 0, 0.11, 0, 1.4, 0.22, 1.95);
  return { w: 1.4, d: 1.95, h: 0.22 };
}

/** Rack de TV (cômoda baixa) com a TV em cima. */
export function tvStand(put) {
  dresser(put, { w: 1.0, h: 0.5, light: true });
  const tv = (geo, mat, x, y, z, sx, sy, sz, rx, ry, rz) => put(geo, mat, x, y + 0.55, z, sx, sy, sz, rx, ry, rz);
  crtTV(tv);
  return { w: 1.0, d: 0.66, h: 1.05 };
}

/** Catálogo (nome → construtor, para sorteios e para o console). */
export const MODELS = { sofa, armchair, woodChair, stool, officeChair, table, coffeeTable, crtTV, floorLamp, dresser, bookshelf, cardboardBox, mattress, tvStand };
