// =============================================================================
// game/decorators/fun-rooms.js — salas temáticas do Level Fun (pelas fotos):
//   party    → salão escuro de confete, paredes laranja, fileiras de mesas com
//              toalha de bolinhas e cubos coloridos, bandeirinhas, um balão solto;
//   birthday → carpete verde, mesas brancas com cadeirinhas azuis e copos
//              vermelhos, mesa de presentes, cachos de balões, "HAPPY BIRTHDAY";
//   softplay → parquinho: tatame EVA, estrutura de tubos com rede nas paredes,
//              piscina de bolinhas no meio, discos de pular, escorregador;
//   ballpit  → piscina de bolinhas grande, paredes verde-água, mesas com
//              cones espetados e bolo, bandeirinhas;
//   lonely   → salinha vazia: mesa dobrável, cadeiras e balões vermelhos.
// O tema de cada sala é sorteado ANTES do terreno (planFunRooms), porque as
// piscinas rebaixam o piso (maze.fun.pits → floorY = -PIT_DEPTH).
// =============================================================================
import * as THREE from 'three';
import { DIRS, passable, fullSides, cellCenter } from '../../engine/maze.js';
import { mulberry32 } from '../../engine/textures/index.js';
import * as P from '../props/index.js';
import { partyMaterials, floorSkin, longTable, kidChair, cubeStool, tableSetting, hatRow, cake, foldingSet, bunting, balloonBunch } from '../props/party.js';
import { playFrame, FRAME_PALETTES, steppingPads, slideTower, foamBlock, ticTacToe, looseBalls, ballPitFill, pitRim } from '../props/playground.js';
import { letteringTexture } from '../props/party-textures.js';

/** Profundidade das piscinas de bolinhas (o jogador afunda até o joelho). */
export const PIT_DEPTH = 0.55;

const THEMES_BIG = { party: 3, birthday: 2, softplay: 2.6, ballpit: 2, plain: 0.7 };
const THEMES_SMALL = { lonely: 3, party: 1.2, birthday: 1, plain: 1.3 };
const SKINS = {
  party: { wall: 'orange', floor: ['carpet', 'confetti'] },
  birthday: { wall: 'orange', floor: ['carpet', 'green'] },
  softplay: { wall: 'navy', floor: ['eva', 'red'] },
  ballpit: { wall: 'teal', floor: ['eva', 'red'] },
  lonely: { wall: 'orange', floor: ['carpet', 'confetti'] },
};
const LETTERING = ['HAPPY BIRTHDAY', 'HAPPY BIRTHDAY', 'FELIZ ANIVERSÁRIO', 'FIQUE PARA A FESTA =)'];

function pick(rng, table) {
  const e = Object.entries(table);
  let r = rng() * e.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of e) if ((r -= w) <= 0) return k;
  return e[0][0];
}

/**
 * Sorteia o tema de cada sala e as células das piscinas (chamado pelo terreno).
 * @returns {{rooms:object[], owner:Int16Array, pits:Set<number>}}
 */
export function planFunRooms(maze, spawnCell, isReserved) {
  const rng = mulberry32((maze.seed ^ 0xf00f) >>> 0);
  const { W, H } = maze;
  const owner = new Int16Array(W * H).fill(-1);
  const rooms = [];
  for (const r of maze.rooms) {
    const id = rooms.length;
    const cells = [];
    for (let y = r.y0; y < r.y0 + r.h; y++) for (let x = r.x0; x < r.x0 + r.w; x++) {
      const i = y * W + x;
      if (owner[i] >= 0 || maze.solid[i] || maze.sealed?.[i] || maze.seam?.[i]) continue;
      owner[i] = id;
      cells.push({ x, y });
    }
    if (!cells.length) continue;
    const big = r.w >= 3 && r.h >= 3 && cells.length >= 9;
    rooms.push({ x0: r.x0, y0: r.y0, w: r.w, h: r.h, id, cells, theme: pick(rng, big ? THEMES_BIG : THEMES_SMALL) });
  }
  const pits = new Set();
  const nearSpawn = (x, y) => Math.abs(x - spawnCell.x) + Math.abs(y - spawnCell.y) <= 2;
  for (const r of rooms) {
    if (r.theme !== 'ballpit' && r.theme !== 'softplay') continue;
    let x0 = r.x0 + 1;
    let y0 = r.y0 + 1;
    let x1 = r.x0 + r.w - 2;
    let y1 = r.y0 + r.h - 2;
    if (r.theme === 'softplay') {
      // piscina menor (até 2×2) num canto do miolo
      x0 += Math.floor(rng() * Math.max(1, x1 - x0));
      y0 += Math.floor(rng() * Math.max(1, y1 - y0));
      x1 = Math.min(x1, x0 + 1);
      y1 = Math.min(y1, y0 + 1);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (owner[i] !== r.id || isReserved(x, y) || nearSpawn(x, y)) continue;
      pits.add(i);
    }
  }
  maze.fun = { rooms, owner, pits, spawn: { x: spawnCell.x, y: spawnCell.y } };
  return maze.fun;
}

/**
 * Decora as salas temáticas e as piscinas. Reserva as células usadas.
 * @returns {{themed:Set<number>, PM:object, rng:Function, busyMount:Function, skin:Function}}
 */
export function decorateFunRooms(ctx) {
  const { maze, batch, M, level, group } = ctx;
  const W = maze.W;
  const cell = maze.cell;
  const H = maze.height;
  const rng = mulberry32((maze.seed ^ 0xfe57) >>> 0);
  const PM = partyMaterials(level.disposables, cell);
  const fun = maze.fun || { rooms: [], owner: new Int16Array(W * maze.H).fill(-1), pits: new Set() };
  const themed = new Set();

  // paredes ocupadas (portas, elevadores, esconderijos, paredes instáveis): sem pele por cima
  const busy = [];
  for (const p of level.portals) if (p.mount) busy.push(p.mount);
  for (const v of level.vertical) if (v.type === 'lift') busy.push(v.position);
  for (const s of level.hideSpots) busy.push(s.pos);
  for (const w of level.falseWalls) busy.push(w.center);
  const busyMount = (m) => busy.some((b) => Math.hypot(b.x - m.x, b.z - m.z) < 1.15);
  // pisos ocupados (alçapões, escadas): sem carpete por cima
  const busyFloor = new Set();
  for (const p of level.portals) if (p.kind === 'trapdoor' || p.kind === 'drain') busyFloor.add(Math.floor(p.z / cell) * W + Math.floor(p.x / cell));
  for (const v of level.vertical) if (v.type === 'stairs') busyFloor.add(v.cell.y * W + v.cell.x);
  // onde não pode ter mesa/brinquedo: frente das escadas e elevadores, chegada do jogador
  const avoid = new Set(busyFloor);
  for (const v of level.vertical) {
    if (v.type === 'stairs') avoid.add((v.cell.y + DIRS[v.dIn].dy) * W + v.cell.x + DIRS[v.dIn].dx);
    else avoid.add(v.spec.mount.cy * W + v.spec.mount.cx);
  }
  if (fun.spawn) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) avoid.add((fun.spawn.y + dy) * W + fun.spawn.x + dx);

  const isPit = (x, y) => fun.pits.has(y * W + x);
  /** Pele de parede/piso numa célula. */
  const skin = (x, y, wallMat, floorMat) => {
    const i = y * W + x;
    const pit = fun.pits.has(i);
    for (const m of ctx.mounts(x, y)) {
      if (busyMount(m) || !wallMat) continue;
      const y0 = pit ? -PIT_DEPTH : 0;
      batch.add(P.UNIT.plane, wallMat, P.xf(m.x + m.nx * 0.012, (y0 + H) / 2, m.z + m.nz * 0.012, Math.atan2(m.nx, m.nz), cell, H - y0, 1));
    }
    if (floorMat && !pit && !busyFloor.has(i)) {
      const c = cellCenter(maze, x, y);
      floorSkin(batch, floorMat, c.x, c.z, cell);
    }
  };

  for (const r of fun.rooms) {
    if (r.theme === 'plain') continue;
    const sk = SKINS[r.theme];
    const wallMat = PM.walls[sk.wall];
    const floorMat = PM[sk.floor[0]][r.theme === 'softplay' ? ['red', 'blue', 'green'][r.id % 3] : sk.floor[1]];
    for (const c of r.cells) {
      themed.add(c.y * W + c.x);
      skin(c.x, c.y, wallMat, floorMat);
    }
    const room = roomInfo(ctx, fun, r, isPit, avoid);
    THEMES[r.theme](ctx, PM, room, rng, busyMount);
    const at = room.dry[0] && cellCenter(maze, room.dry[0].x, room.dry[0].y);
    if (at) (level.funSpots ||= []).push({ theme: r.theme, x: at.x, z: at.z, cells: r.cells.length });
    for (const c of r.cells) ctx.reserve(c.x, c.y);
  }

  // ---- Pilares dentro das salas temáticas ganham a mesma pintura -------------
  const themeAt = (x, y) => (x >= 0 && y >= 0 && x < W && y < maze.H && fun.owner[y * W + x] >= 0 ? fun.rooms.find((o) => o.id === fun.owner[y * W + x]) : null);
  for (const p of maze.pillars) {
    const gx = Math.round(p.x / cell);
    const gy = Math.round(p.z / cell);
    const r = [themeAt(gx, gy), themeAt(gx - 1, gy - 1), themeAt(gx - 1, gy), themeAt(gx, gy - 1)].find((o) => o && o.theme !== 'plain');
    if (!r) continue;
    const s = maze.pillarSize + 0.025;
    const pit = isPit(gx, gy) || isPit(gx - 1, gy) || isPit(gx, gy - 1) || isPit(gx - 1, gy - 1);
    const y0 = pit ? -PIT_DEPTH : 0;
    batch.add(P.UNIT.box, PM.walls[SKINS[r.theme].wall], P.xf(p.x, (y0 + H) / 2, p.z, 0, s, H - y0, s));
  }

  // ---- Piscinas: bolinhas, borda de espuma, piso "de bolinhas" ----------------
  level.surfaces = level.surfaces || new Map();
  const centers = [];
  const rims = [PM.foam.blue, PM.foam.red, PM.foam.yellow];
  for (const i of fun.pits) {
    const x = i % W;
    const y = Math.floor(i / W);
    level.surfaces.set(i, 'balls');
    const c = cellCenter(maze, x, y);
    centers.push(c);
    for (let d = 0; d < 4; d++) {
      const nx = x + DIRS[d].dx;
      const ny = y + DIRS[d].dy;
      if (!passable(maze, x, y, d) || isPit(nx, ny)) continue;
      const mount = { x: c.x + DIRS[d].dx * (cell / 2), z: c.z + DIRS[d].dy * (cell / 2), nx: -DIRS[d].dx, nz: -DIRS[d].dy };
      pitRim(batch, rims[(x + y + d) % rims.length], mount, cell, PIT_DEPTH);
    }
  }
  ballPitFill(group, batch, PM, centers, cell, rng);
  // algo brilhando entre as bolinhas…
  for (const c of centers) if (rng() < 0.35) ctx.lootSpots.push(new THREE.Vector3(c.x + (rng() - 0.5), -0.02, c.z + (rng() - 0.5)));

  return { themed, PM, rng, busyMount, skin };
}

// ---------------------------------------------------------------------------
// Utilitários de sala
// ---------------------------------------------------------------------------
function roomInfo(ctx, fun, r, isPit, avoid) {
  const { maze } = ctx;
  const W = maze.W;
  const cell = maze.cell;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of r.cells) {
    minX = Math.min(minX, c.x);
    minY = Math.min(minY, c.y);
    maxX = Math.max(maxX, c.x);
    maxY = Math.max(maxY, c.y);
  }
  const owns = (x, y) => x >= 0 && y >= 0 && x < W && y < maze.H && fun.owner[y * W + x] === r.id;
  /** Ponto do mundo livre dentro da sala (fora de piscina/escada). */
  const freeAt = (wx, wz) => {
    const x = Math.floor(wx / cell);
    const y = Math.floor(wz / cell);
    return owns(x, y) && !isPit(x, y) && !avoid.has(y * W + x);
  };
  return {
    r,
    cells: r.cells,
    dry: r.cells.filter((c) => !isPit(c.x, c.y) && !avoid.has(c.y * W + c.x)),
    // retângulo em metros
    x0: minX * cell,
    z0: minY * cell,
    x1: (maxX + 1) * cell,
    z1: (maxY + 1) * cell,
    owns,
    freeAt,
    isPit,
    mounts: () => r.cells.flatMap((c) => ctx.mounts(c.x, c.y)),
  };
}

/** Varais de bandeirinhas atravessando a sala no sentido mais comprido. */
function roomBunting(ctx, PM, room, rng, lines = 2) {
  const { batch, M, maze } = ctx;
  const along = room.x1 - room.x0 >= room.z1 - room.z0;
  const H = maze.height;
  for (let k = 0; k < lines; k++) {
    const t = (k + 1) / (lines + 1) + (rng() - 0.5) * 0.08;
    if (along) {
      const z = room.z0 + (room.z1 - room.z0) * t;
      bunting(batch, M, PM, { x: room.x0 + 0.15, z }, { x: room.x1 - 0.15, z }, H - 0.12, 0.35, rng);
    } else {
      const x = room.x0 + (room.x1 - room.x0) * t;
      bunting(batch, M, PM, { x, z: room.z0 + 0.15 }, { x, z: room.z1 - 0.15 }, H - 0.12, 0.35, rng);
    }
  }
  // um varal na diagonal às vezes
  if (rng() < 0.5) bunting(batch, M, PM, { x: room.x0 + 0.2, z: room.z0 + 0.2 }, { x: room.x1 - 0.2, z: room.z1 - 0.2 }, H - 0.25, 0.5, rng);
}

/**
 * Fileiras de mesas compridas no sentido mais comprido da sala.
 * @param {(t:object)=>void} each  chamado para cada mesa colocada
 */
function tableRows(ctx, room, rng, { len = 2.2, gap = 2.3, margin = 0.95 } = {}, each) {
  const along = room.x1 - room.x0 >= room.z1 - room.z0;
  const [a0, a1, b0, b1] = along ? [room.x0, room.x1, room.z0, room.z1] : [room.z0, room.z1, room.x0, room.x1];
  const rows = Math.max(1, Math.floor((b1 - b0 - margin) / gap));
  for (let k = 0; k < rows; k++) {
    const b = b0 + (b1 - b0) * ((k + 0.5) / rows);
    for (let a = a0 + margin + len / 2; a + len / 2 <= a1 - margin + 1e-3; a += len + 0.35) {
      const x = along ? a : b;
      const z = along ? b : a;
      const ry = along ? 0 : Math.PI / 2;
      const ends = [-len / 2, 0, len / 2].map((o) => (along ? [x + o, z] : [x, z + o]));
      if (!ends.every(([px, pz]) => room.freeAt(px, pz))) continue;
      each({ x, z, ry, len, along });
    }
  }
}

// ---------------------------------------------------------------------------
// Temas
// ---------------------------------------------------------------------------
const THEMES = {
  /** Salão de confete escuro (foto do Roblox): mesas de bolinhas e cubos coloridos. */
  party(ctx, PM, room, rng) {
    const { batch, M } = ctx;
    const foams = Object.values(PM.foam);
    tableRows(ctx, room, rng, {}, (t) => {
      ctx.breakable({ name: 'mesa de festa', yields: { wood: 3, scrap: 1 }, x: t.x, z: t.z, w: t.along ? t.len : 0.95, d: t.along ? 0.95 : t.len, h: 0.8, sturdy: true }, (it) => {
        it.box = ctx.addBox(longTable(batch, M, PM.cloth, t.x, t.z, t.ry, t.len), { sight: false });
        if (rng() < 0.4) cake(batch, M, PM, t.x, 0.76, t.z, rng);
      });
      // cubinhos coloridos dos dois lados (as "cadeiras" das crianças)
      const n = Math.floor(t.len / 0.75);
      for (let i = 0; i < n; i++) {
        const o = -t.len / 2 + (i + 0.5) * (t.len / n);
        for (const s of [-1, 1]) {
          if (rng() < 0.3) continue;
          const px = t.along ? t.x + o : t.x + s * 0.72;
          const pz = t.along ? t.z + s * 0.72 : t.z + o;
          ctx.breakable({ name: 'cubo de assento', yields: { wood: 1 }, x: px, z: pz, w: 0.4, d: 0.4, h: 0.4 }, () => {
            cubeStool(batch, foams[Math.floor(rng() * foams.length)], px, pz, (rng() - 0.5) * 0.5);
          });
        }
      }
      if (rng() < 0.6) ctx.lootSpots.push(new THREE.Vector3(t.x + (rng() - 0.5) * t.len * 0.6 * (t.along ? 1 : 0), 0.78, t.z + (rng() - 0.5) * t.len * 0.6 * (t.along ? 0 : 1)));
    });
    // balão vermelho solto, com o barbante até o chão
    const c = room.dry[Math.floor(rng() * room.dry.length)];
    if (c) {
      const cc = ctx.cellCenter(c.x, c.y);
      balloonBunch(batch, M, cc.x + 1.0, cc.z + 1.0, 0.02, rng, { n: 1, top: ctx.maze.height - 0.35, color: 0 });
    }
    roomBunting(ctx, PM, room, rng, 2);
  },

  /** Salão de aniversário: carpete verde, mesas brancas, cadeirinhas azuis. */
  birthday(ctx, PM, room, rng, busyMount) {
    const { batch, M, maze } = ctx;
    tableRows(ctx, room, rng, { gap: 2.6 }, (t) => {
      ctx.breakable({ name: 'mesa de festa', yields: { wood: 3, scrap: 1 }, x: t.x, z: t.z, w: t.along ? t.len : 0.95, d: t.along ? 0.95 : t.len, h: 0.8, sturdy: true }, (it) => {
        it.box = ctx.addBox(longTable(batch, M, PM.whiteCloth, t.x, t.z, t.ry, t.len), { sight: false });
        tableSetting(batch, PM, t.x, t.z, t.ry, t.len, 0.9, rng);
      });
      const n = Math.floor(t.len / 0.6);
      for (let i = 0; i < n; i++) {
        const o = -t.len / 2 + (i + 0.5) * (t.len / n);
        for (const s of [-1, 1]) {
          if (rng() < 0.15) continue;
          const px = t.along ? t.x + o : t.x + s * 0.7;
          const pz = t.along ? t.z + s * 0.7 : t.z + o;
          const face = t.along ? (s > 0 ? Math.PI : 0) : s > 0 ? -Math.PI / 2 : Math.PI / 2;
          ctx.breakable({ name: 'cadeirinha', yields: { wood: 1 }, x: px, z: pz, w: 0.45, d: 0.45, h: 0.85 }, () => {
            kidChair(batch, PM.chairBlue, px, pz, face + (rng() - 0.5) * 0.3);
          });
        }
      }
      if (rng() < 0.5) ctx.lootSpots.push(new THREE.Vector3(t.x, 0.78, t.z));
    });
    // letreiro numa parede livre e mesa de presentes noutra
    const mounts = room.mounts().filter((m) => !busyMount(m));
    if (mounts.length) {
      const m = mounts.splice(Math.floor(rng() * mounts.length), 1)[0];
      const tex = letteringTexture(LETTERING[Math.floor(rng() * LETTERING.length)]);
      ctx.disposables.push(tex);
      P.wallDecal(ctx.group, tex, m, maze.height - 0.75, maze.cell * 0.95, maze.cell * 0.95 * (192 / 1024), false, ctx.disposables);
    }
    if (mounts.length) {
      const m = mounts[Math.floor(rng() * mounts.length)];
      const x = m.x + m.nx * 0.6;
      const z = m.z + m.nz * 0.6;
      if (room.freeAt(x, z)) {
        const alongZ = Math.abs(m.nx) > 0.5;
        ctx.breakable({ name: 'mesa de presentes', yields: { wood: 2, scrap: 1 }, x, z, w: alongZ ? 0.75 : 1.65, d: alongZ ? 1.65 : 0.75, h: 0.9, sturdy: true }, (it) => {
          it.box = ctx.addBox(longTable(batch, M, PM.whiteCloth, x, z, alongZ ? Math.PI / 2 : 0, 1.6, 0.7), { sight: false });
          for (let i = 0; i < 5; i++) {
            const s = 0.18 + rng() * 0.16;
            const o = (rng() - 0.5) * 1.2;
            const px = x + (alongZ ? 0 : o) + (rng() - 0.5) * 0.2;
            const pz = z + (alongZ ? o : 0) + (rng() - 0.5) * 0.2;
            batch.add(P.UNIT.box, M.balloons[Math.floor(rng() * M.balloons.length)], P.xf(px, 0.77 + s / 2, pz, 0, s, s, s));
            batch.add(P.UNIT.box, M.ribbon, P.xf(px, 0.77 + s / 2, pz, 0, s + 0.01, s + 0.01, 0.035));
          }
        });
      }
    }
    // cachos de balões nos cantos
    for (const c of room.dry.filter(() => rng() < 0.35).slice(0, 3)) {
      const k = Math.floor(rng() * 4);
      const p = ctx.corner(c.x, c.y, k, 0.45);
      if (room.freeAt(p.x, p.z)) balloonBunch(batch, M, p.x, p.z, 0.02, rng, { n: 4 + Math.floor(rng() * 3), top: maze.height - 0.5 });
    }
    roomBunting(ctx, PM, room, rng, 3);
  },

  /** Parquinho: estrutura com rede nas paredes, piscina, discos, escorregador. */
  softplay(ctx, PM, room, rng, busyMount) {
    const { batch, maze } = ctx;
    const pal = FRAME_PALETTES[room.r.id % FRAME_PALETTES.length];
    const inset = 0.42;
    const frames = [];
    for (const m of room.mounts()) {
      if (busyMount(m)) continue;
      ctx.addBox(playFrame(batch, PM, m, maze.cell, maze.height, pal, inset), { sight: false });
      frames.push(m);
    }
    if (frames.length) ticTacToe(batch, PM, frames[Math.floor(rng() * frames.length)], inset);
    // células secas vizinhas da piscina: escorregador e discos de pular
    const edge = room.dry.map((c) => ({ c, d: [0, 1, 2, 3].find((d) => passable(maze, c.x, c.y, d) && room.isPit(c.x + DIRS[d].dx, c.y + DIRS[d].dy)) })).filter((o) => o.d !== undefined);
    if (edge.length) {
      const o = edge.splice(Math.floor(rng() * edge.length), 1)[0];
      const cc = ctx.cellCenter(o.c.x, o.c.y);
      const ry = Math.atan2(DIRS[o.d].dx, DIRS[o.d].dy);
      // a torre fica no fundo da célula e o escorregador desce para a piscina
      ctx.addBox(slideTower(batch, PM, cc.x - DIRS[o.d].dx * 0.75, cc.z - DIRS[o.d].dy * 0.75, ry), { sight: false });
      ctx.lootSpots.push(new THREE.Vector3(cc.x - DIRS[o.d].dx * 0.75, 1.06, cc.z - DIRS[o.d].dy * 0.75));
    }
    if (edge.length) {
      const o = edge[Math.floor(rng() * edge.length)];
      const cc = ctx.cellCenter(o.c.x, o.c.y);
      steppingPads(batch, PM, cc.x, cc.z, Math.atan2(DIRS[o.d].dy, -DIRS[o.d].dx));
    }
    const foams = Object.values(PM.foam);
    for (const c of room.dry) {
      if (fullSides(maze, c.x, c.y).length) continue; // blocos só no miolo (longe da estrutura)
      if (rng() < 0.3) {
        const cc = ctx.cellCenter(c.x, c.y);
        ctx.addBox(foamBlock(batch, foams[Math.floor(rng() * foams.length)], cc.x + (rng() - 0.5), cc.z + (rng() - 0.5), rng() * 0.4, 0.7, 0.35 + rng() * 0.3, 0.7), { sight: false });
      }
    }
    for (const c of room.dry) if (rng() < 0.5) {
      const cc = ctx.cellCenter(c.x, c.y);
      looseBalls(batch, PM, cc.x, cc.z, 1.0, 4 + Math.floor(rng() * 8), rng);
    }
  },

  /** Piscina de bolinhas grande com mesas de cones e bandeirinhas. */
  ballpit(ctx, PM, room, rng) {
    const { batch, M } = ctx;
    // mesas encostadas nas paredes das células secas
    let tables = 0;
    for (const c of room.dry) {
      if (tables >= 3) break;
      const ms = ctx.mounts(c.x, c.y);
      if (!ms.length || rng() < 0.4) continue;
      const m = ms[0];
      const x = m.x + m.nx * 0.65;
      const z = m.z + m.nz * 0.65;
      const ry = Math.abs(m.nx) > 0.5 ? Math.PI / 2 : 0;
      ctx.breakable({ name: 'mesa de festa', yields: { wood: 3, scrap: 1 }, x, z, w: ry ? 0.85 : 2.05, d: ry ? 2.05 : 0.85, h: 0.9, sturdy: true }, (it) => {
        it.box = ctx.addBox(longTable(batch, M, rng() < 0.5 ? PM.cloth : PM.whiteCloth, x, z, ry, 2.0, 0.8), { sight: false });
        hatRow(batch, PM, x, z, ry, 1.7, rng);
        if (rng() < 0.5) cake(batch, M, PM, x, 0.76, z, rng);
      });
      tables++;
    }
    for (const c of room.dry) if (rng() < 0.4) {
      const cc = ctx.cellCenter(c.x, c.y);
      looseBalls(batch, PM, cc.x, cc.z, 1.1, 3 + Math.floor(rng() * 6), rng);
    }
    const c = room.dry[Math.floor(rng() * room.dry.length)];
    if (c) {
      const p = ctx.corner(c.x, c.y, Math.floor(rng() * 4), 0.5);
      balloonBunch(batch, M, p.x, p.z, 0.02, rng, { n: 2, top: ctx.maze.height - 0.4 });
    }
    roomBunting(ctx, PM, room, rng, 2);
  },

  /** Salinha vazia: mesa dobrável, cadeiras e um cacho de balões vermelhos. */
  lonely(ctx, PM, room, rng) {
    const { batch, M } = ctx;
    const cx = (room.x0 + room.x1) / 2;
    const cz = (room.z0 + room.z1) / 2;
    const spot = room.freeAt(cx, cz) ? { x: cx, z: cz } : room.dry[0] && ctx.cellCenter(room.dry[0].x, room.dry[0].y);
    if (!spot) return;
    const ry = rng() < 0.5 ? 0 : Math.PI / 2;
    ctx.breakable({ name: 'mesa dobrável', yields: { wood: 2, scrap: 2 }, x: spot.x, z: spot.z, w: ry ? 0.9 : 1.4, d: ry ? 1.4 : 0.9, h: 0.8 }, (it) => {
      it.box = ctx.addBox(foldingSet(batch, M, PM, spot.x, spot.z, ry, rng, 2 + Math.floor(rng() * 3)), { sight: false });
    });
    balloonBunch(batch, M, spot.x + 0.1, spot.z, 0.76, rng, { n: 4, top: Math.min(ctx.maze.height - 0.35, 2.35), color: 0 });
    ctx.lootSpots.push(new THREE.Vector3(spot.x - 0.3, 0.77, spot.z + 0.1));
  },
};
