// =============================================================================
// game/decorators/hub.js — O Hub (portas numeradas)
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { HUB_DOORS } from '../biomes.js';

// ---------------------------------------------------------------------------
// O Hub — túnel com portas numeradas
// ---------------------------------------------------------------------------
export function decorateHub(ctx) {
  const { maze, batch, M, game } = ctx;
  HUB_DOORS.forEach((d, i) => {
    const y = 1 + Math.floor(i / 2); // duas por trecho, uma de cada lado
    const dir = i % 2 === 0 ? 2 : 3;
    const m = ctx.mountAt(0, y, dir);
    const unlocked = !d.lock || game.flags.unlockedHub.has(d.num);
    ctx.addPortal({ kind: 'door', style: 'metal', label: d.num, mount: m, target: d.target, lock: unlocked ? null : d.lock, hubNum: d.num, sign: true });
  });
  ctx.addPortal({ kind: 'door', style: 'reinforced', label: 'M.E.G.', mount: ctx.mountAt(0, 0, 0), target: { biome: 'shelter', variant: 'meg', parent: 'warehouse' }, sign: true });
  ctx.addPortal({ kind: 'door', style: 'reinforced', label: 'B.N.T.G.', mount: ctx.mountAt(0, maze.H - 1, 1), target: { biome: 'shelter', variant: 'bntg', parent: 'office' }, sign: true });
  // canos e conduítes ao longo do túnel
  const len = maze.H * maze.cell;
  for (const x of [0.25, maze.cell - 0.25]) {
    P.cylinderBetween(batch, M.pipe, new THREE.Vector3(x, maze.height - 0.3, 0.2), new THREE.Vector3(x, maze.height - 0.3, len - 0.2), 0.07);
    P.cylinderBetween(batch, M.rust, new THREE.Vector3(x, maze.height - 0.5, 0.2), new THREE.Vector3(x, maze.height - 0.5, len - 0.2), 0.04);
  }
}
