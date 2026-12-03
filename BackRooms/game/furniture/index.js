// =============================================================================
// game/furniture/index.js — Mobília aleatória dos níveis.
// furnishLevel(ctx): chamado por game/level/build.js depois dos esconderijos;
//   percorre as salas do labirinto (maze.rooms), sorteia um modo de arrumação
//   por sala (config.js) e espalha "erros" isolados pelos corredores.
// spawnFurniture(game, level, modo, x, z, yaw): cria um arranjo na hora
//   (comando `spawn movel <modo>` do modo criativo).
// =============================================================================
import { PropBatch, cylinderBetween } from '../props/index.js';
import * as THREE from 'three';
import { MODELS, rootMatrix, makePut } from './models.js';
import { LAYOUTS, corridorOddity, openOddity } from './layouts.js';
import { furnitureMaterials } from './materials.js';
import { FURNITURE } from './config.js';
import { registerBreakables } from './breakable.js';

export const FURNITURE_MODES = Object.keys(LAYOUTS);

const noop = () => {};
const dimCache = new Map();
function dims(model, opts) {
  const k = `${model}:${JSON.stringify(opts || {})}`;
  if (!dimCache.has(k)) dimCache.set(k, MODELS[model](noop, opts || {}));
  return dimCache.get(k);
}

function weighted(rng, table) {
  const entries = Object.entries(table);
  let r = rng() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of entries) if ((r -= w) <= 0) return k;
  return entries[0][0];
}

/**
 * Monta o objeto "L" que os layouts usam.
 * env = { batch, rng, collision, maze, height, cell, palette, isReservedAt(x,z), avoid[], addBox(b, sight) }
 */
function makeL(env, room, bounds, mounts) {
  const { batch, collision, maze } = env;
  const F = furnitureMaterials();
  const L = {
    rng: env.rng,
    room,
    bounds,
    center: { x: (bounds.minX + bounds.maxX) / 2, z: (bounds.minZ + bounds.maxZ) / 2 },
    mounts,
    cell: maze.cell,
    height: maze.height,
    palette: env.palette,
    dims,
    count: 0,
    isFree(x, z, r) {
      if (x < r || z < r || x > maze.W * maze.cell - r || z > maze.H * maze.cell - r) return false;
      if (env.isReservedAt(x, z)) return false;
      if (collision.overlaps(x, z, r)) return false;
      for (const p of maze.pillars || []) if (Math.abs(p.x - x) < r + 0.5 && Math.abs(p.z - z) < r + 0.5) return false;
      for (const a of env.avoid) if (Math.hypot(a.x - x, a.z - z) < r + (a.r || 1.2)) return false;
      if (env.floorAt && Math.abs(env.floorAt(x, z)) > 0.05) return false;
      return true;
    },
    add(item) {
      const root = rootMatrix(item.t);
      batch.tag = item; // marca as peças (móvel destrutível — breakable.js)
      MODELS[item.model](makePut(batch, root), item.opts || {});
      batch.tag = null;
      item.d = dims(item.model, item.opts);
      env.items?.push(item);
      L.count++;
      if (item.collide === 'box') {
        const d = dims(item.model, item.opts);
        const s = item.t.s || 1;
        const tilted = Math.abs(item.t.rx || 0) > 0.3 || Math.abs(item.t.rz || 0) > 0.3;
        const ry = item.t.ry || 0;
        let w = d.w * s;
        let dd = d.d * s;
        if (tilted) w = dd = Math.max(d.h, d.d) * s * 0.8;
        const hw = (Math.abs(Math.cos(ry)) * w + Math.abs(Math.sin(ry)) * dd) / 2;
        const hd = (Math.abs(Math.sin(ry)) * w + Math.abs(Math.cos(ry)) * dd) / 2;
        item.box = env.addBox({ minX: item.t.x - hw * 0.92, maxX: item.t.x + hw * 0.92, minZ: item.t.z - hd * 0.92, maxZ: item.t.z + hd * 0.92 }, !!item.sight);
      }
      return item;
    },
    box(b, sight) {
      return env.addBox(b, sight);
    },
    cable(pts) {
      for (let i = 1; i < pts.length; i++) {
        const a = new THREE.Vector3(pts[i - 1][0], 0.016, pts[i - 1][1]);
        const b = new THREE.Vector3(pts[i][0], 0.016, pts[i][1]);
        cylinderBetween(batch, F.cable, a, b, 0.016);
      }
    },
  };
  return L;
}

/** Mobília de um nível inteiro (na geração). */
export function furnishLevel(ctx) {
  const cfg = FURNITURE[ctx.biome.id];
  if (!cfg) return;
  const { maze, level, rng } = ctx;
  if (!maze.rooms?.length && !cfg.oddities) return;
  const avoid = [];
  for (const p of level.portals) if (p.position) avoid.push({ x: p.position.x, z: p.position.z, r: 1.6 });
  for (const h of level.hideSpots || []) if (h.front) avoid.push({ x: h.front.x, z: h.front.z, r: 1.0 });
  for (const n of level.floorNoclips || []) avoid.push({ x: n.x, z: n.z, r: (n.r || 0.6) + 0.6 });
  for (const n of level.npcs) avoid.push({ x: n.pos.x, z: n.pos.z, r: 1.0 });
  const batch = new PropBatch();
  const env = {
    batch,
    rng,
    maze,
    collision: ctx.collision,
    palette: cfg.palette,
    floorAt: (x, z) => level.floorAt(x, z),
    avoid,
    isReservedAt: (x, z) => ctx.isReserved(Math.floor(x / maze.cell), Math.floor(z / maze.cell)),
    addBox: (b, sight) => ctx.addBox(b, { sight }),
    items: [],
  };
  let total = 0;
  const rooms = [];
  for (const room of maze.rooms || []) {
    if (rng() > cfg.rooms) continue;
    if (Math.min(room.w, room.h) < 2) continue; // salões-corredor e salinhas 1×1: não entulha a passagem
    let reserved = 0;
    const mounts = [];
    for (let y = room.y0; y < room.y0 + room.h; y++) {
      for (let x = room.x0; x < room.x0 + room.w; x++) {
        if (ctx.isReserved(x, y)) reserved++;
        mounts.push(...ctx.mounts(x, y));
      }
    }
    if (reserved > 2) continue;
    const c = maze.cell;
    const bounds = { minX: room.x0 * c + 0.2, maxX: (room.x0 + room.w) * c - 0.2, minZ: room.y0 * c + 0.2, maxZ: (room.y0 + room.h) * c - 0.2 };
    const L = makeL(env, room, bounds, mounts);
    let mode = weighted(rng, cfg.modes);
    if (room.pillarHall && (mode === 'crammed' || mode === 'giant')) mode = 'showroom';
    LAYOUTS[mode](L);
    total += L.count;
    if (L.count) rooms.push({ mode, x: L.center.x, z: L.center.z });
  }
  // "erros" soltos pelos corredores (e calçadas/praças no Subúrbio)
  const isCity = ctx.biome.layout.type === 'city';
  const corridors = ctx.openCells.filter((cc) => !maze.isRoom[cc.y * maze.W + cc.x] && !ctx.isReserved(cc.x, cc.y));
  const oddCount = Math.round((cfg.oddities || 0) * (level.section && !isCity ? 1.5 : 1));
  for (let i = 0; i < oddCount && corridors.length; i++) {
    const cc = corridors[Math.floor(rng() * corridors.length)];
    const bounds = { minX: cc.x * maze.cell, maxX: (cc.x + 1) * maze.cell, minZ: cc.y * maze.cell, maxZ: (cc.y + 1) * maze.cell };
    if (isCity) {
      const L = makeL(env, { x0: cc.x, y0: cc.y, w: 1, h: 1 }, bounds, []);
      const c = ctx.cellCenter(cc.x, cc.y);
      const off = maze.cell * 0.28;
      const px = c.x + (rng() < 0.5 ? -off : off) + (rng() - 0.5) * 0.8;
      const pz = c.z + (rng() < 0.5 ? -off : off) + (rng() - 0.5) * 0.8;
      openOddity(L, px, pz);
      total += L.count;
      continue;
    }
    const ms = ctx.mounts(cc.x, cc.y);
    if (!ms.length) continue;
    const m = ms[Math.floor(rng() * ms.length)];
    const L = makeL(env, { x0: cc.x, y0: cc.y, w: 1, h: 1 }, bounds, ms);
    corridorOddity(L, m);
    total += L.count;
  }
  batch.build(ctx.group);
  if (!ctx.preview) registerBreakables(ctx.game, level, batch, env.items, `${level.id}:${level.seed}:furn`);
  level.furnitureCount = total;
  level.furnitureRooms = rooms; // [{mode, x, z}] — usado por `tp movel` no console
}

/** Cria um arranjo agora (modo criativo). */
export function spawnFurniture(game, level, mode, x, z, yaw = 0) {
  const batch = new PropBatch();
  const maze = level.maze;
  const env = {
    batch,
    rng: Math.random,
    maze,
    collision: level.collision,
    palette: 'mixed',
    floorAt: () => 0,
    avoid: [{ x: game.player.pos.x, z: game.player.pos.z, r: 0.5 }],
    isReservedAt: () => false,
    addBox: (b, sight) => level.collision.addBox({ ...b, blocksSight: sight }),
    items: [],
  };
  const R = 3;
  const bounds = { minX: x - R, maxX: x + R, minZ: z - R, maxZ: z + R };
  // paredes reais por perto viram "mounts" (para wall/normal)
  const mounts = [];
  for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    let d = 0.4;
    while (d < R && !level.collision.segmentBlocked(x, z, x - nx * d, z - nz * d)) d += 0.2;
    if (d < R) mounts.push({ x: x - nx * d, z: z - nz * d, nx, nz });
  }
  if (!mounts.length) mounts.push({ x: x - Math.sin(yaw) * 2, z: z - Math.cos(yaw) * 2, nx: Math.sin(yaw), nz: Math.cos(yaw) });
  const L = makeL(env, { x0: 0, y0: 0, w: 4, h: 4 }, bounds, mounts);
  LAYOUTS[mode](L);
  const group = new THREE.Group();
  batch.build(group);
  level.group.add(group);
  registerBreakables(game, level, batch, env.items, null);
  return L.count;
}
