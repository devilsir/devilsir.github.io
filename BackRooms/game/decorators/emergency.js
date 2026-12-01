// =============================================================================
// game/decorators/emergency.js — Nível ! — corredor de emergência
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';

// ---------------------------------------------------------------------------
// Nível ! — Corredor de Emergência
// ---------------------------------------------------------------------------
export function decorateEmergency(ctx) {
  const { maze, rng, batch, M } = ctx;
  const cell = maze.cell;
  let side = 1;
  for (let y = 5; y < maze.H - 2; y += 2 + Math.floor(rng() * 2)) {
    side = -side;
    const x = cell / 2 + side * 0.85;
    const z = (y + 0.5) * cell;
    if (rng() < 0.75) ctx.addBox(P.gurney(batch, M, x, z, (rng() - 0.5) * 0.3));
    else ctx.addBox(P.ivStand(batch, M, x, z));
  }
  // corrimão hospitalar
  const len = maze.H * cell;
  for (const x of [0.12, cell - 0.12]) P.cylinderBetween(batch, M.chrome, new THREE.Vector3(x, 0.9, 0.2), new THREE.Vector3(x, 0.9, len - 0.2), 0.025);
  ctx.addPortal({ kind: 'door', style: 'hospital', label: 'SAÍDA', mount: ctx.mountAt(0, maze.H - 1, 1), target: 'hub', sign: true, exitSign: true, prompt: 'Atravessar a porta de saída' });
}
