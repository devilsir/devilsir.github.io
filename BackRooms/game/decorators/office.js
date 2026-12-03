// =============================================================================
// game/decorators/office.js — Nível 4 — Escritório Liminal
// Inspirado em andares de escritório abandonados: plano aberto com colunas,
// forro de placas com luminárias 2×4, carpete cinza-azulado, baias em "+"
// com corredores entre elas, corredores de arquivos de aço, salas de reunião,
// salinhas de gerente, caixas de mudança e papel espalhado pelo chão.
// Cada sala ganha um "modo"; o resto do mobiliário (sofás etc.) vem de
// game/furniture (bem menos frequente neste bioma).
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { DIRS, passable } from '../../engine/maze.js';

const MODES = { cubicles: 4, filing: 1.6, conference: 1.2, open: 2.2, moving: 1 };
const pickMode = (rng) => {
  let r = rng() * Object.values(MODES).reduce((a, b) => a + b, 0);
  for (const [k, w] of Object.entries(MODES)) if ((r -= w) <= 0) return k;
  return 'open';
};

export function decorateOffice(ctx) {
  const { maze, rng, batch, M } = ctx;
  const OM = P.officeMaterials(ctx.disposables);
  const cell = maze.cell;
  const W = maze.W;
  const free = (x, y) => x >= 0 && y >= 0 && x < W && y < maze.H && !ctx.isReserved(x, y) && !maze.solid[y * W + x];
  const block = (b) => ctx.addBox(b, { sight: false });
  /** A célula tem passagem para fora da sala? (não bloquear entradas) */
  const touchesExit = (room, x, y) => {
    for (let d = 0; d < 4; d++) {
      const nx = x + DIRS[d].dx;
      const ny = y + DIRS[d].dy;
      const inside = nx >= room.x0 && nx < room.x0 + room.w && ny >= room.y0 && ny < room.y0 + room.h;
      if (!inside && passable(maze, x, y, d)) return true;
    }
    return false;
  };

  // ---- salas -------------------------------------------------------------------
  for (const room of maze.rooms) {
    if (room.exits === 'sealed') continue;
    const area = room.w * room.h;
    const cells = [];
    for (let y = room.y0; y < room.y0 + room.h; y++) for (let x = room.x0; x < room.x0 + room.w; x++) if (free(x, y) && maze.isRoom[y * W + x]) cells.push({ x, y });
    if (cells.length < Math.max(1, area * 0.6)) continue;
    if (area <= 4) privateOffice(cells);
    else {
      const mode = pickMode(rng);
      if (mode === 'cubicles') cubicles(room, cells);
      else if (mode === 'filing') filing(room, cells);
      else if (mode === 'conference' && room.w >= 2 && room.h >= 2) conference(room, cells);
      else if (mode === 'moving') moving(cells);
      else openFloor(cells);
    }
  }

  // ---- corredores: arquivos, bebedouro, copiadora, janelas, papel ---------------
  let windows = 0;
  for (const c of ctx.openCells) {
    if (!free(c.x, c.y)) continue;
    const room = maze.isRoom[c.y * W + c.x];
    const cc = ctx.cellCenter(c.x, c.y);
    const mounts = ctx.mounts(c.x, c.y);
    for (const m of mounts) {
      if (windows < 18 && rng() < 0.1) {
        P.windowModel(batch, M, ctx.group, m, ctx.windowMat);
        windows++;
      }
    }
    if (!room && mounts.length && rng() < 0.12) {
      const m = mounts[Math.floor(rng() * mounts.length)];
      const ry = Math.atan2(m.nx, m.nz);
      const kind = rng();
      const at = (inset) => ({ x: m.x + m.nx * inset, z: m.z + m.nz * inset });
      if (kind < 0.55) {
        const p = at(0.27);
        const drawers = 3 + Math.floor(rng() * 2);
        ctx.breakable({ name: 'arquivo de aço', yields: { scrap: 2, iron: 1 }, x: p.x, z: p.z, w: 0.92, d: 0.52, h: drawers * 0.33 + 0.05, sturdy: true }, (it) => {
          it.box = block(P.lateralCabinet(batch, OM, p.x, p.z, ry, drawers, rng));
        });
      } else if (kind < 0.72) {
        const p = at(0.2);
        ctx.breakable({ name: 'bebedouro', yields: { scrap: 1, part: 1 }, x: p.x, z: p.z, w: 0.36, d: 0.36, h: 1.4 }, (it) => {
          it.box = block(P.waterCooler(batch, M, OM, p.x, p.z));
        });
      } else if (kind < 0.86) {
        const p = at(0.36);
        ctx.breakable({ name: 'copiadora', yields: { part: 2, scrap: 2, copper: 1 }, x: p.x, z: p.z, w: 0.8, d: 0.66, h: 1.1, sturdy: true }, (it) => {
          it.box = block(P.copier(batch, M, OM, p.x, p.z, ry));
        });
      } else {
        const p = at(0.45);
        ctx.breakable({ name: 'caixas de papelão', yields: { wood: 2 }, x: p.x, z: p.z, w: 0.9, d: 0.9, h: 0.8 }, (it) => {
          it.box = block(P.cardboardPile(batch, OM, p.x, p.z, rng, 2 + Math.floor(rng() * 3)));
        });
      }
      ctx.reserve(c.x, c.y);
    }
    if (rng() < 0.25) P.paperLitter(batch, M, OM, cc.x, cc.z, cell * 0.8, 1 + Math.floor(rng() * 4), rng);
  }

  // ---- modos de sala -------------------------------------------------------------
  function cubicles(room, cells) {
    // baias em "+" (4 mesas) em células alternadas: sobram corredores entre elas
    for (const c of cells) {
      const ox = c.x - room.x0;
      const oy = c.y - room.y0;
      const cc = ctx.cellCenter(c.x, c.y);
      if (ox % 2 || oy % 2 || touchesExit(room, c.x, c.y)) {
        if (rng() < 0.35) P.paperLitter(batch, M, OM, cc.x, cc.z, cell * 0.8, 2 + Math.floor(rng() * 4), rng);
        continue;
      }
      const L = cell * 0.82;
      const ph = 1.3 + rng() * 0.15;
      ctx.breakable({ name: 'divisória de baia', yields: { wood: 2, scrap: 1 }, x: cc.x, z: cc.z, w: L, d: L, h: ph, sturdy: true }, (it) => {
        it.boxes = [block(P.partition(batch, M, cc.x, cc.z, 0, L, ph)), block(P.partition(batch, M, cc.x, cc.z, Math.PI / 2, L, ph))];
      });
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        if (rng() < 0.1) continue; // baia vazia
        const ry = sz > 0 ? Math.PI : 0; // fundo da mesa encostado na divisória
        const dx = cc.x + sx * 0.76;
        const dz = cc.z + sz * 0.42;
        ctx.breakable({ name: 'mesa de escritório', yields: { wood: 2, scrap: 1, part: 1 }, x: dx, z: dz, w: 1.42, d: 0.9, h: 1.15, sturdy: true }, (it) => {
          it.box = block(P.workstation(batch, M, OM, dx, dz, ry, rng));
        });
        if (rng() < 0.35) ctx.lootSpots.push(new THREE.Vector3(dx - sx * 0.35, 0.77, dz));
      }
      ctx.reserve(c.x, c.y);
    }
  }

  function filing(room, cells) {
    // fileiras de arquivos de costas uns para os outros, com corredores entre elas
    const alongX = room.w >= room.h;
    for (const c of cells) {
      const row = alongX ? c.y - room.y0 : c.x - room.x0;
      if (row % 2 || touchesExit(room, c.x, c.y)) continue;
      const cc = ctx.cellCenter(c.x, c.y);
      for (let i = -1; i <= 1; i++) {
        if (rng() < 0.12) continue;
        for (const side of [-1, 1]) {
          const x = alongX ? cc.x + i * 0.92 : cc.x + side * 0.26;
          const z = alongX ? cc.z + side * 0.26 : cc.z + i * 0.92;
          const ry = alongX ? (side > 0 ? 0 : Math.PI) : side > 0 ? Math.PI / 2 : -Math.PI / 2;
          ctx.breakable({ name: 'arquivo de aço', yields: { scrap: 2, iron: 1 }, x, z, w: 0.92, d: 0.52, h: 1.37, sturdy: true }, (it) => {
            it.box = block(P.lateralCabinet(batch, OM, x, z, ry, 4, rng));
          });
        }
      }
      ctx.reserve(c.x, c.y);
    }
  }

  function conference(room, cells) {
    // mesa no meio da sala, no sentido mais comprido
    const cx = (room.x0 + room.w / 2) * cell;
    const cz = (room.y0 + room.h / 2) * cell;
    const alongX = room.w >= room.h;
    const len = Math.min(4.2, (alongX ? room.w : room.h) * cell - 1.6);
    ctx.breakable({ name: 'mesa de reunião', yields: { wood: 4, scrap: 2 }, x: cx, z: cz, w: alongX ? len : 1.3, d: alongX ? 1.3 : len, h: 0.9, sturdy: true }, (it) => {
      it.box = block(P.conferenceTable(batch, M, OM, cx, cz, alongX ? 0 : Math.PI / 2, len, rng));
    });
    for (const c of cells) {
      ctx.reserve(c.x, c.y);
      const mounts = ctx.mounts(c.x, c.y);
      if (mounts.length && rng() < 0.3) {
        const m = mounts[0];
        const x = m.x + m.nx * 0.27;
        const z = m.z + m.nz * 0.27;
        ctx.breakable({ name: 'arquivo de aço', yields: { scrap: 2, iron: 1 }, x, z, w: 0.92, d: 0.52, h: 1.04, sturdy: true }, (it) => {
          it.box = block(P.lateralCabinet(batch, OM, x, z, Math.atan2(m.nx, m.nz), 3, rng));
        });
      }
    }
  }

  function privateOffice(cells) {
    // sala de gerente: mesa de costas para a parede, cadeira, arquivo, caixas
    const c = cells[0];
    const mounts = ctx.mounts(c.x, c.y);
    if (!mounts.length) return;
    const m = mounts[Math.floor(rng() * mounts.length)];
    const ry = Math.atan2(m.nx, m.nz) + Math.PI;
    const wx = m.x + m.nx * 0.75;
    const wz = m.z + m.nz * 0.75;
    ctx.breakable({ name: 'mesa de escritório', yields: { wood: 2, scrap: 1, part: 1 }, x: wx, z: wz, w: 1.42, d: 0.9, h: 1.15, sturdy: true }, (it) => {
      it.box = block(P.workstation(batch, M, OM, wx, wz, ry, rng));
    });
    const other = mounts.filter((q) => q !== m);
    if (other.length) {
      const o = other[Math.floor(rng() * other.length)];
      const drawers = 3 + Math.floor(rng() * 2);
      const ax = o.x + o.nx * 0.27;
      const az = o.z + o.nz * 0.27;
      ctx.breakable({ name: 'arquivo de aço', yields: { scrap: 2, iron: 1 }, x: ax, z: az, w: 0.92, d: 0.52, h: drawers * 0.33 + 0.05, sturdy: true }, (it) => {
        it.box = block(P.lateralCabinet(batch, OM, ax, az, Math.atan2(o.nx, o.nz), drawers, rng));
      });
    }
    if (rng() < 0.5) {
      const cc = ctx.cellCenter(c.x, c.y);
      const bx = cc.x + (rng() - 0.5);
      const bz = cc.z + (rng() - 0.5);
      ctx.breakable({ name: 'caixas de papelão', yields: { wood: 2 }, x: bx, z: bz, w: 0.9, d: 0.9, h: 0.8 }, (it) => {
        it.box = block(P.cardboardPile(batch, OM, bx, bz, rng, 2 + Math.floor(rng() * 3)));
      });
    }
    for (const q of cells) ctx.reserve(q.x, q.y);
  }

  function moving(cells) {
    // "mudança pela metade": caixas, cadeiras largadas, papel por todo lado
    for (const c of cells) {
      const cc = ctx.cellCenter(c.x, c.y);
      const r = rng();
      if (r < 0.3) {
        const bx = cc.x + (rng() - 0.5) * 1.2;
        const bz = cc.z + (rng() - 0.5) * 1.2;
        ctx.breakable({ name: 'caixas de papelão', yields: { wood: 2 }, x: bx, z: bz, w: 0.9, d: 0.9, h: 0.9 }, (it) => {
          it.box = block(P.cardboardPile(batch, OM, bx, bz, rng, 3 + Math.floor(rng() * 4)));
        });
      } else if (r < 0.5) {
        const cx = cc.x + (rng() - 0.5) * 1.5;
        const cz = cc.z + (rng() - 0.5) * 1.5;
        ctx.breakable({ name: 'cadeira de escritório', yields: { scrap: 2 }, x: cx, z: cz, w: 0.5, d: 0.5, h: 0.9 }, () => {
          P.officeChair(batch, M, OM, cx, cz, rng() * 6.3, rng() < 0.3);
        });
      }
      P.paperLitter(batch, M, OM, cc.x, cc.z, cell * 0.9, 3 + Math.floor(rng() * 6), rng);
    }
  }

  function openFloor(cells) {
    // salão vazio (só colunas, papel no chão, uma cadeira esquecida)
    for (const c of cells) {
      const cc = ctx.cellCenter(c.x, c.y);
      if (rng() < 0.06) {
        const cx = cc.x + (rng() - 0.5) * 1.6;
        const cz = cc.z + (rng() - 0.5) * 1.6;
        ctx.breakable({ name: 'cadeira de escritório', yields: { scrap: 2 }, x: cx, z: cz, w: 0.5, d: 0.5, h: 0.9 }, () => {
          P.officeChair(batch, M, OM, cx, cz, rng() * 6.3, rng() < 0.4);
        });
      }
      if (rng() < 0.5) P.paperLitter(batch, M, OM, cc.x, cc.z, cell, 1 + Math.floor(rng() * 4), rng);
    }
  }
}
