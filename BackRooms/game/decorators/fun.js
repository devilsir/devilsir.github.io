// =============================================================================
// game/decorators/fun.js — Level Fun — festa
//   funTerrain   → sorteia o tema das salas e rebaixa as piscinas de bolinhas
//   decorateFun  → salas temáticas (fun-rooms.js) + corredores: arcos de balões,
//                  corredores de carpete vermelho com balões na parede,
//                  bandeirinhas; o resto ganha mesinhas, balões e presentes.
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { DIRS, passable, cellCenter } from '../../engine/maze.js';
import { planFunRooms, decorateFunRooms, PIT_DEPTH } from './fun-rooms.js';
import { balloonArch, bunting, wallBalloons } from '../props/party.js';

/** Terreno: piscinas de bolinhas (piso rebaixado) nas salas de parquinho/piscina. */
export function funTerrain({ maze, isReserved, reserve, spawnCell }) {
  const fun = planFunRooms(maze, spawnCell, isReserved);
  const fy = new Float32Array(maze.W * maze.H);
  for (const i of fun.pits) fy[i] = -PIT_DEPTH;
  // salas temáticas ficam reservadas: portas de verdade, túneis, esconderijos e
  // móveis aleatórios vão para os corredores (a sala é decorada inteira depois)
  for (const r of fun.rooms) if (r.theme !== 'plain') for (const c of r.cells) reserve?.(c.x, c.y);
  return fy;
}

// ---------------------------------------------------------------------------
// Level Fun — Sala da Festa
// ---------------------------------------------------------------------------
export function decorateFun(ctx) {
  const { maze, rng, batch, M } = ctx;
  const W = maze.W;
  const cell = maze.cell;
  const H = maze.height;
  const { themed, PM, rng: frng, busyMount, skin } = decorateFunRooms(ctx);
  const owner = maze.fun?.owner;
  // lugares temáticos (console: tp festa <tema>)
  const spots = (ctx.level.funSpots ||= []);

  // ---- Corredores ---------------------------------------------------------------
  const corridor = ctx.openCells.filter((c) => {
    const i = c.y * W + c.x;
    return !(owner && owner[i] >= 0) && !maze.isRoom[i] && !ctx.isReserved(c.x, c.y);
  });
  const straight = (c) => {
    const open = [0, 1, 2, 3].filter((d) => passable(maze, c.x, c.y, d));
    return open.length === 2 && open[0] >> 1 === open[1] >> 1 ? open[0] : -1; // dois lados opostos abertos
  };
  // corredores de carpete vermelho e paredes amarelas, balões presos na parede
  const runs = 3 + Math.floor(frng() * 3);
  for (let k = 0; k < runs && corridor.length; k++) {
    let c = corridor[Math.floor(frng() * corridor.length)];
    let last = -1;
    for (let step = 0; step < 5 + Math.floor(frng() * 6); step++) {
      const i = c.y * W + c.x;
      if (themed.has(i) || ctx.isReserved(c.x, c.y) || (owner && owner[i] >= 0) || maze.isRoom[i]) break;
      themed.add(i);
      if (step === 0) spots.push({ theme: 'carpete', ...cellCenter(maze, c.x, c.y) });
      skin(c.x, c.y, PM.walls.yellow, PM.carpet.red);
      for (const m of ctx.mounts(c.x, c.y)) if (!busyMount(m) && frng() < 0.35) wallBalloons(batch, M, m, frng);
      const dirs = [0, 1, 2, 3].filter((d) => passable(maze, c.x, c.y, d));
      if (!dirs.length) break;
      const d = last >= 0 && dirs.includes(last) && frng() < 0.75 ? last : dirs[Math.floor(frng() * dirs.length)];
      last = d;
      c = { x: c.x + DIRS[d].dx, y: c.y + DIRS[d].dy };
      if (c.x < 0 || c.y < 0 || c.x >= W || c.y >= maze.H) break;
    }
  }
  for (const c of corridor) {
    const d = straight(c);
    if (d < 0) continue;
    const cc = cellCenter(maze, c.x, c.y);
    const r = frng();
    if (r < 0.07) {
      // arco de balões atravessando o corredor
      balloonArch(batch, M, cc.x, cc.z, Math.atan2(DIRS[d].dx, DIRS[d].dy), cell - 0.55, H, frng);
      spots.push({ theme: 'arco', x: cc.x - DIRS[d].dx * cell * 0.45, z: cc.z - DIRS[d].dy * cell * 0.45 });
      themed.add(c.y * W + c.x);
    } else if (r < 0.16) {
      // bandeirinhas ao longo do corredor
      const a = { x: cc.x - DIRS[d].dx * cell * 0.5, z: cc.z - DIRS[d].dy * cell * 0.5 };
      const b = { x: cc.x + DIRS[d].dx * cell * 0.5, z: cc.z + DIRS[d].dy * cell * 0.5 };
      bunting(batch, M, PM, a, b, H - 0.15, 0.25, frng);
    }
  }

  // ---- O resto (salas "comuns" e corredores): mesinhas, balões, presentes ------
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y) || themed.has(c.y * W + c.x)) continue;
    const room = maze.isRoom[c.y * W + c.x];
    for (let k = 0; k < 4; k++) {
      const r = rng();
      const p = ctx.corner(c.x, c.y, k, 0.75);
      if (room && r < 0.18) {
        ctx.breakable({ name: 'mesa de festa', yields: { wood: 2 }, x: p.x, z: p.z, w: 1.3, d: 1.3, h: 0.85 }, (it) => {
          it.box = ctx.addBox(P.partyTable(batch, M, p.x, p.z, rng), { sight: false });
        });
        if (rng() < 0.6) ctx.lootSpots.push(new THREE.Vector3(p.x - 0.25, 0.79, p.z + 0.2));
      } else if (r < (room ? 0.45 : 0.15)) P.balloons(batch, M, p.x, p.z, rng, 3 + Math.floor(rng() * 4), maze.height);
      else if (r < (room ? 0.6 : 0.2)) P.present(batch, M, p.x, p.z, rng);
    }
  }
}
