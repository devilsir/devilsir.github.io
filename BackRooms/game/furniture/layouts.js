// =============================================================================
// game/furniture/layouts.js — Como os móveis são arrumados numa sala.
// Modos (cada um é uma função (L) que chama L.add(item)):
//   normal     sala de estar: sofá na parede, mesinha, poltrona, TV, abajur,
//              mesa de jantar com cadeiras (uma às vezes tombada)
//   pile       amontoado: cadeiras, poltronas, TVs, caixas e cômodas empilhados
//              tortos no meio da sala (foto 1)
//   showroom   salão com sofás soltos e fios pelo chão (foto 2)
//   lonely     uma poltrona sozinha virada para o canto (foto 3)
//   giant      mesa e cadeiras gigantes (foto 4)
//   crammed    sala lotada de sofás listrados em fileiras, alguns em pé (foto 5)
//   wall       "erros": sofá atravessando a parede, cadeira cravada na parede,
//              sofá de cabeça para baixo no teto, poltrona flutuando (fotos 6/7)
//   scattered  cadeiras e caixas espalhadas, várias tombadas
// item = { model, opts, t: {x, y, z, rx, ry, rz, s}, collide: 'box'|'none', sight }
// =============================================================================
import { MODELS } from './models.js';
import { PALETTES } from './materials.js';

const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const TAU = Math.PI * 2;
const yawFrom = (nx, nz) => Math.atan2(nx, nz);

function fabric(L) {
  return pick(L.rng, PALETTES[L.palette] || PALETTES.mixed);
}

/** Paredes da sala ordenadas aleatoriamente. */
function walls(L) {
  return [...L.mounts].sort(() => L.rng() - 0.5);
}

/** Item encostado numa parede (frente para dentro da sala). */
function againstWall(L, m, model, opts, extra = {}) {
  const d = L.dims(model, opts);
  const off = (extra.gap ?? 0.04) + d.d / 2;
  const tx = -m.nz;
  const tz = m.nx;
  const slide = extra.slide || 0;
  const x = m.x + m.nx * off + tx * slide;
  const z = m.z + m.nz * off + tz * slide;
  if (!L.isFree(x, z, Math.min(d.w, d.d) * 0.45)) return null;
  return L.add({ model, opts, t: { x, z, ry: yawFrom(m.nx, m.nz) + (extra.ry || 0) }, collide: 'box', sight: d.h > 1.3 });
}

// ---------------------------------------------------------------------------
export function normal(L) {
  const { rng } = L;
  const ws = walls(L);
  const fab = fabric(L);
  const m = ws[0];
  if (m) {
    const style = pick(rng, ['classic', 'classic', 'chesterfield', 'modern']);
    const sofa = againstWall(L, m, 'sofa', { seats: 3, style, fabric: fab });
    if (sofa) {
      const ry = sofa.t.ry;
      const fx = Math.sin(ry);
      const fz = Math.cos(ry);
      const cx = sofa.t.x + fx * 1.1;
      const cz = sofa.t.z + fz * 1.1;
      if (L.isFree(cx, cz, 0.4)) L.add({ model: 'coffeeTable', opts: { dark: rng() < 0.5 }, t: { x: cx, z: cz, ry }, collide: 'box' });
      // poltrona de lado, meio virada para a mesinha
      const side = rng() < 0.5 ? -1 : 1;
      const ax = sofa.t.x + fz * side * 1.75 + fx * 0.9;
      const az = sofa.t.z - fx * side * 1.75 + fz * 0.9;
      if (L.isFree(ax, az, 0.5)) L.add({ model: 'armchair', opts: { fabric: rng() < 0.6 ? fab : fabric(L), style }, t: { x: ax, z: az, ry: ry + side * 1.2 }, collide: 'box' });
      const lx = sofa.t.x - fz * side * 1.45;
      const lz = sofa.t.z + fx * side * 1.45;
      if (rng() < 0.6 && L.isFree(lx, lz, 0.25)) L.add({ model: 'floorLamp', opts: {}, t: { x: lx, z: lz, ry: rng() * TAU }, collide: 'box' });
    }
  }
  // TV na parede oposta
  if (m) {
    const opp = ws.find((w) => w.nx * m.nx + w.nz * m.nz < -0.7);
    if (opp) againstWall(L, opp, 'tvStand', {});
  }
  // mais um móvel de parede
  const w2 = ws.find((w) => w !== m && Math.abs(w.nx * m.nx + w.nz * m.nz) < 0.3);
  if (w2) againstWall(L, w2, pick(rng, ['dresser', 'bookshelf', 'dresser']), { light: rng() < 0.5 });
  // mesa de jantar no centro das salas grandes
  if (L.room.w >= 4 && L.room.h >= 3 && rng() < 0.7) {
    const c = L.center;
    const ox = (rng() - 0.5) * L.cell;
    const oz = (rng() - 0.5) * L.cell;
    if (L.isFree(c.x + ox, c.z + oz, 1.0)) {
      const ry = rng() < 0.5 ? 0 : Math.PI / 2;
      L.add({ model: 'table', opts: { dark: rng() < 0.4 }, t: { x: c.x + ox, z: c.z + oz, ry }, collide: 'box' });
      const spots = [[0.45, 0.62], [-0.45, 0.62], [0.45, -0.62], [-0.45, -0.62]];
      for (const [sx, sz] of spots) {
        const lx = Math.cos(ry) * sx + Math.sin(ry) * sz;
        const lz = -Math.sin(ry) * sx + Math.cos(ry) * sz;
        const knocked = rng() < 0.15;
        const chairYaw = Math.atan2(-lx, -lz) + (rng() - 0.5) * 0.4;
        L.add({ model: 'woodChair', opts: { fabric: rng() < 0.4 ? fab : null }, t: { x: c.x + ox + lx * (knocked ? 1.6 : 1), y: knocked ? 0.22 : 0, z: c.z + oz + lz * (knocked ? 1.6 : 1), ry: chairYaw, rx: knocked ? -Math.PI / 2 : 0 }, collide: knocked ? 'none' : 'box' });
      }
    }
  }
}

// ---------------------------------------------------------------------------
const PILE_POOL = [
  ['woodChair', {}],
  ['woodChair', { dark: true }],
  ['stool', {}],
  ['armchair', {}],
  ['sofa', { seats: 2 }],
  ['crtTV', {}],
  ['cardboardBox', { size: 0.6 }],
  ['cardboardBox', { size: 0.45 }],
  ['dresser', { light: true, h: 0.7 }],
  ['floorLamp', { dish: true }],
  ['table', { w: 0.9, d: 0.6 }],
  ['officeChair', {}],
];

/** Pilha de móveis num ponto. */
export function pileAt(L, cx, cz, n = 10, radius = 1.1) {
  const { rng } = L;
  const placed = [];
  const items = [];
  let top = 0;
  for (let i = 0; i < n; i++) {
    const [model, base] = pick(rng, PILE_POOL);
    const opts = { ...base };
    if (model === 'armchair' || model === 'sofa') opts.fabric = fabric(L);
    if (model === 'woodChair' && rng() < 0.4) opts.fabric = fabric(L);
    const d = L.dims(model, opts);
    const a = rng() * TAU;
    const r = rng() * radius * (1 - i / (n * 1.6));
    const x = cx + Math.cos(a) * r;
    const z = cz + Math.sin(a) * r;
    let y = 0;
    for (const p of placed) if (Math.hypot(p.x - x, p.z - z) < (p.w + d.w) * 0.42) y = Math.max(y, p.y + p.h * 0.82);
    y = Math.min(y, 2.1);
    const tilt = rng() < 0.55;
    const flip = rng() < 0.12;
    const t = { x, z, y: flip ? y + d.h : y, ry: rng() * TAU, rx: tilt ? (rng() - 0.5) * 1.6 : 0, rz: flip ? Math.PI : tilt ? (rng() - 0.5) * 1.1 : 0 };
    items.push(L.add({ model, opts, t, collide: 'none' }));
    placed.push({ x, z, y, h: d.h, w: Math.max(d.w, d.d) });
    top = Math.max(top, y + d.h);
  }
  const R = radius + 0.45;
  const box = L.box({ minX: cx - R, maxX: cx + R, minZ: cz - R, maxZ: cz + R }, top > 1.6);
  const groupBox = { box, remaining: items.length };
  for (const it of items) it.groupBox = groupBox;
}

export function pile(L) {
  const { rng } = L;
  const rad = Math.min(1.0, L.cell * 0.34);
  const clear = Math.min(1.4, rad + 0.35);
  // no centro da sala ou encostado numa parede
  const m = rng() < 0.4 ? walls(L)[0] : null;
  const cx = m ? m.x + m.nx * clear : L.center.x + (rng() - 0.5) * 0.5;
  const cz = m ? m.z + m.nz * clear : L.center.z + (rng() - 0.5) * 0.5;
  if (!L.isFree(cx, cz, clear)) return;
  pileAt(L, cx, cz, 8 + Math.floor(rng() * 7), rad);
}

// ---------------------------------------------------------------------------
export function showroom(L) {
  const { rng } = L;
  if (L.room.w * L.room.h < 9) return normal(L);
  const spots = [];
  const n = 4 + Math.floor(rng() * 5);
  for (let i = 0; i < n * 6 && spots.length < n; i++) {
    const x = L.bounds.minX + 1.4 + rng() * (L.bounds.maxX - L.bounds.minX - 2.8);
    const z = L.bounds.minZ + 1.4 + rng() * (L.bounds.maxZ - L.bounds.minZ - 2.8);
    if (spots.some((s) => Math.hypot(s.x - x, s.z - z) < 2.6)) continue;
    if (!L.isFree(x, z, 1.2)) continue;
    spots.push({ x, z });
  }
  for (const s of spots) {
    const one = rng() < 0.3;
    const style = pick(rng, ['modern', 'classic', 'chesterfield', 'recliner']);
    L.add({ model: one ? 'armchair' : 'sofa', opts: { seats: 2 + Math.floor(rng() * 2), style, fabric: fabric(L), open: style === 'recliner' && rng() < 0.5 }, t: { x: s.x, z: s.z, ry: rng() * TAU }, collide: 'box' });
  }
  // fios pelo chão serpenteando entre os sofás
  for (let c = 0; c < 2; c++) {
    let x = L.bounds.minX + 0.4 + rng() * (L.bounds.maxX - L.bounds.minX - 0.8);
    let z = L.bounds.minZ + 0.3;
    let a = Math.PI / 2 + (rng() - 0.5);
    const pts = [[x, z]];
    for (let i = 0; i < 26; i++) {
      a += (rng() - 0.5) * 0.9;
      x = Math.max(L.bounds.minX + 0.3, Math.min(L.bounds.maxX - 0.3, x + Math.cos(a) * 0.55));
      z = Math.max(L.bounds.minZ + 0.3, Math.min(L.bounds.maxZ - 0.3, z + Math.sin(a) * 0.55));
      pts.push([x, z]);
    }
    L.cable(pts);
  }
}

// ---------------------------------------------------------------------------
export function lonely(L) {
  const { rng } = L;
  const b = L.bounds;
  const corners = [
    [b.minX, b.minZ],
    [b.maxX, b.minZ],
    [b.minX, b.maxZ],
    [b.maxX, b.maxZ],
  ].sort(() => rng() - 0.5);
  for (const [qx, qz] of corners) {
    const sx = Math.sign(L.center.x - qx);
    const sz = Math.sign(L.center.z - qz);
    const x = qx + sx * 0.75;
    const z = qz + sz * 0.75;
    if (!L.isFree(x, z, 0.55)) continue;
    // de frente para o canto, de costas para a sala
    L.add({ model: 'armchair', opts: { fabric: pick(rng, ['floral', 'tan', 'leather:brown', 'sage']), style: pick(rng, ['classic', 'chesterfield']) }, t: { x, z, ry: Math.atan2(-sx, -sz) }, collide: 'box' });
    return;
  }
}

// ---------------------------------------------------------------------------
export function giant(L) {
  const { rng } = L;
  if (L.room.w < 3 || L.room.h < 3) return lonely(L);
  const s = 1.9 + rng() * 0.5;
  const c = L.center;
  if (!L.isFree(c.x, c.z, 1.6)) return;
  const ry = rng() < 0.5 ? 0 : Math.PI / 2;
  const dark = rng() < 0.7;
  const tw = 0.9;
  const td = 0.6;
  const table = L.add({ model: 'table', opts: { w: tw, d: td, dark }, t: { x: c.x, z: c.z, ry, s }, collide: 'none' });
  // pernas da mesa colidem (dá para passar por baixo!)
  table.boxes = [];
  for (const lx of [-1, 1]) for (const lz of [-1, 1]) {
    const px = (lx * (tw / 2 - 0.08)) * s;
    const pz = (lz * (td / 2 - 0.08)) * s;
    const wx = c.x + Math.cos(ry) * px + Math.sin(ry) * pz;
    const wz = c.z - Math.sin(ry) * px + Math.cos(ry) * pz;
    table.boxes.push(L.box({ minX: wx - 0.08, maxX: wx + 0.08, minZ: wz - 0.08, maxZ: wz + 0.08 }, false));
  }
  const n = 2 + Math.floor(rng() * 2);
  for (let i = 0; i < n; i++) {
    const a = ry + (i / n) * TAU + Math.PI / 2;
    const r = 0.62 * s;
    const x = c.x + Math.sin(a) * r;
    const z = c.z + Math.cos(a) * r;
    L.add({ model: 'woodChair', opts: { dark }, t: { x, z, ry: a + Math.PI, s }, collide: 'box' });
  }
}

// ---------------------------------------------------------------------------
export function crammed(L) {
  const { rng } = L;
  const b = L.bounds;
  const alongX = b.maxX - b.minX >= b.maxZ - b.minZ;
  const len = alongX ? b.maxX - b.minX : b.maxZ - b.minZ;
  const depth = alongX ? b.maxZ - b.minZ : b.maxX - b.minX;
  const rows = Math.max(1, Math.floor((depth - 1.6) / 2.0));
  const main = rng() < 0.8 ? 'striped' : fabric(L);
  for (let r = 0; r < rows; r++) {
    const across = (alongX ? b.minZ : b.minX) + 1.3 + r * 2.0;
    let u = (alongX ? b.minX : b.minZ) + 1.1;
    const end = (alongX ? b.maxX : b.maxZ) - 1.1;
    while (u < end - 0.8) {
      const seats = rng() < 0.3 ? 1 : 2 + Math.floor(rng() * 2);
      const w = seats * 0.62 + 0.32;
      if (u + w > end) break;
      const cu = u + w / 2;
      const x = alongX ? cu : across;
      const z = alongX ? across : cu;
      const ry = (alongX ? 0 : Math.PI / 2) + (rng() < 0.5 ? 0 : Math.PI) + (rng() - 0.5) * 0.25;
      if (L.isFree(x, z, 0.4)) {
        const stand = rng() < 0.12;
        L.add({ model: seats === 1 ? 'armchair' : 'sofa', opts: { seats, fabric: rng() < 0.85 ? main : fabric(L) }, t: { x, z, y: stand ? 0.45 : 0, ry, rx: stand ? -Math.PI / 2 + 0.15 : (rng() - 0.5) * 0.08 }, collide: 'box' });
      }
      u += w + 0.05 + rng() * 0.3;
    }
  }
  // dois sofás em pé encostados na parede do fundo
  const m = walls(L)[0];
  if (m && len > 4) for (let i = 0; i < 2; i++) againstWall(L, m, 'sofa', { seats: 2, fabric: main }, { slide: (i - 0.5) * 1.8, gap: -0.2 });
}

// ---------------------------------------------------------------------------
export function wall(L) {
  const { rng } = L;
  const ws = walls(L);
  const n = 1 + Math.floor(rng() * 3);
  for (let i = 0; i < n && i < ws.length; i++) {
    const m = ws[i];
    const kind = pick(rng, ['through', 'through', 'stuck', 'ceiling', 'float', 'chairWall']);
    const ry = yawFrom(m.nx, m.nz);
    const tx = -m.nz;
    const tz = m.nx;
    const slide = (rng() - 0.5) * 1.2;
    if (kind === 'through') {
      // atravessando a parede (metade de cada lado)
      const opts = { seats: 2 + Math.floor(rng() * 2), fabric: fabric(L), style: pick(rng, ['classic', 'chesterfield']) };
      const x = m.x + m.nx * 0.12 + tx * slide;
      const z = m.z + m.nz * 0.12 + tz * slide;
      if (!L.isFree(x + m.nx * 0.4, z + m.nz * 0.4, 0.3)) continue;
      L.add({ model: rng() < 0.5 ? 'sofa' : 'armchair', opts, t: { x, z, ry: ry + Math.PI / 2 + (rng() - 0.5) * 0.5, rz: (rng() - 0.5) * 0.15 }, collide: 'box' });
    } else if (kind === 'stuck') {
      // cravado na parede a meia altura
      L.add({ model: pick(rng, ['woodChair', 'crtTV', 'armchair']), opts: { fabric: fabric(L) }, t: { x: m.x + m.nx * 0.2 + tx * slide, z: m.z + m.nz * 0.2 + tz * slide, y: 1.0 + rng() * 0.8, ry: ry + (rng() - 0.5), rx: (rng() - 0.5) * 2, rz: (rng() - 0.5) * 1.5 }, collide: 'none' });
    } else if (kind === 'ceiling') {
      // de cabeça para baixo no teto
      const d = L.dims('sofa', { seats: 2 });
      L.add({ model: 'sofa', opts: { seats: 2, fabric: fabric(L) }, t: { x: m.x + m.nx * (d.d / 2 + 0.05) + tx * slide, z: m.z + m.nz * (d.d / 2 + 0.05) + tz * slide, y: L.height - 0.02, ry: ry + Math.PI, rz: Math.PI }, collide: 'none' });
    } else if (kind === 'float') {
      const x = m.x + m.nx * 0.9 + tx * slide;
      const z = m.z + m.nz * 0.9 + tz * slide;
      if (!L.isFree(x, z, 0.5)) continue;
      L.add({ model: 'armchair', opts: { fabric: fabric(L) }, t: { x, z, y: 0.25 + rng() * 0.3, ry, rx: (rng() - 0.5) * 0.2 }, collide: 'box' });
    } else {
      // cadeiras empilhadas saindo da parede
      for (let k = 0; k < 3; k++) L.add({ model: 'woodChair', opts: {}, t: { x: m.x + m.nx * 0.18 + tx * (slide + k * 0.3), z: m.z + m.nz * 0.18 + tz * (slide + k * 0.3), y: 0.4 + k * 0.45, ry: ry + (rng() - 0.5) * 2, rx: (rng() - 0.5) * 1.4 }, collide: 'none' });
    }
  }
}

// ---------------------------------------------------------------------------
export function scattered(L) {
  const { rng } = L;
  const n = 4 + Math.floor(rng() * 5);
  const b = L.bounds;
  for (let i = 0; i < n; i++) {
    const x = b.minX + 0.7 + rng() * (b.maxX - b.minX - 1.4);
    const z = b.minZ + 0.7 + rng() * (b.maxZ - b.minZ - 1.4);
    if (!L.isFree(x, z, 0.4)) continue;
    const model = pick(rng, ['woodChair', 'woodChair', 'stool', 'officeChair', 'cardboardBox', 'crtTV']);
    const knocked = rng() < 0.45;
    const d = L.dims(model, {});
    L.add({ model, opts: { size: 0.4 + rng() * 0.3 }, t: { x, z, y: knocked ? Math.min(d.d, d.h) * 0.5 : 0, ry: rng() * TAU, rx: knocked ? (rng() < 0.5 ? -1 : 1) * Math.PI / 2 : 0 }, collide: knocked ? 'none' : 'box' });
  }
}

export const LAYOUTS = { normal, pile, showroom, lonely, giant, crammed, wall, scattered };

/** Um "erro" isolado num corredor (fora das salas). */
export function corridorOddity(L, m) {
  const { rng } = L;
  const ry = yawFrom(m.nx, m.nz);
  const r = rng();
  if (r < 0.35) {
    // cadeira de frente para a parede
    const x = m.x + m.nx * 0.45;
    const z = m.z + m.nz * 0.45;
    if (L.isFree(x, z, 0.3)) L.add({ model: 'woodChair', opts: {}, t: { x, z, ry: ry + Math.PI }, collide: 'box' });
  } else if (r < 0.6) {
    const x = m.x + m.nx * 0.1;
    const z = m.z + m.nz * 0.1;
    const sofa = L.add({ model: 'sofa', opts: { seats: 2, fabric: fabric(L) }, t: { x, z, ry: ry + Math.PI / 2, rz: (rng() - 0.5) * 0.2 }, collide: 'none' });
    sofa.box = L.box({ minX: x + m.nx * 0.25 - 0.3, maxX: x + m.nx * 0.25 + 0.3, minZ: z + m.nz * 0.25 - 0.3, maxZ: z + m.nz * 0.25 + 0.3 }, false);
  } else if (r < 0.8) {
    const x = m.x + m.nx * 0.4;
    const z = m.z + m.nz * 0.4;
    if (L.isFree(x, z, 0.3)) L.add({ model: 'crtTV', opts: {}, t: { x, z, ry: ry + (rng() - 0.5) * 0.6 }, collide: 'box' });
  } else {
    const x = m.x + m.nx * 0.45;
    const z = m.z + m.nz * 0.45;
    if (L.isFree(x, z, 0.35)) for (let k = 0; k < 2 + Math.floor(rng() * 2); k++) L.add({ model: 'cardboardBox', opts: { size: 0.4 + rng() * 0.25 }, t: { x: x + (rng() - 0.5) * 0.3, z: z + (rng() - 0.5) * 0.3, y: k * 0.36, ry: rng() * TAU }, collide: k === 0 ? 'box' : 'none' });
  }
}

/** Móvel abandonado num espaço aberto (ruas, praças, calçadas do Subúrbio). */
export function openOddity(L, cx, cz) {
  const { rng } = L;
  const r = rng();
  if (r < 0.28) {
    if (L.isFree(cx, cz, 0.9)) L.add({ model: rng() < 0.5 ? 'sofa' : 'armchair', opts: { seats: 2, fabric: fabric(L) }, t: { x: cx, z: cz, ry: rng() * TAU }, collide: 'box' });
  } else if (r < 0.52) {
    if (L.isFree(cx, cz, 0.8)) {
      L.add({ model: 'table', opts: { w: 1.0, d: 0.65, dark: rng() < 0.5 }, t: { x: cx, z: cz, ry: rng() * TAU }, collide: 'box' });
      const a = rng() * TAU;
      if (L.isFree(cx + Math.cos(a) * 0.85, cz + Math.sin(a) * 0.85, 0.35)) L.add({ model: 'woodChair', opts: {}, t: { x: cx + Math.cos(a) * 0.85, z: cz + Math.sin(a) * 0.85, ry: rng() * TAU }, collide: 'box' });
    }
  } else if (r < 0.72) {
    if (L.isFree(cx, cz, 0.45)) L.add({ model: pick(rng, ['crtTV', 'dresser', 'bookshelf']), opts: {}, t: { x: cx, z: cz, ry: rng() * TAU }, collide: 'box' });
  } else if (r < 0.88) {
    if (L.isFree(cx, cz, 0.45)) for (let k = 0; k < 2 + Math.floor(rng() * 3); k++) L.add({ model: 'cardboardBox', opts: { size: 0.42 + rng() * 0.24 }, t: { x: cx + (rng() - 0.5) * 0.4, z: cz + (rng() - 0.5) * 0.4, y: k * 0.38, ry: rng() * TAU }, collide: k === 0 ? 'box' : 'none' });
  } else if (L.isFree(cx, cz, 1.35)) {
    pileAt(L, cx, cz, 6 + Math.floor(rng() * 4), 0.9);
  }
}

export { MODELS };
