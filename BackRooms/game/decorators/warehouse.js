// =============================================================================
// game/decorators/warehouse.js — Nível 1 — Depósito industrial
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { fogTexture } from './shared.js';

// ---------------------------------------------------------------------------
// Nível 1 — Depósito Industrial
// ---------------------------------------------------------------------------
export function decorateWarehouse(ctx) {
  const { maze, rng, batch, M } = ctx;
  const inset = maze.cell * 0.2;
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y)) continue;
    const room = maze.isRoom[c.y * maze.W + c.x];
    for (let k = 0; k < 4; k++) {
      if (rng() > (room ? 0.42 : 0.12)) continue;
      const p = ctx.corner(c.x, c.y, k, inset + 0.2);
      if (rng() < 0.75) {
        ctx.breakable({ name: 'caixotes de madeira', yields: { wood: 2 }, x: p.x, z: p.z, w: 1.1, d: 1.1, h: 1.2, sturdy: true }, (it) => {
          const s = P.crateStack(batch, M, p.x, p.z, rng);
          it.d.h = s.top;
          it.yields = s.top > 1.7 ? { wood: 3, scrap: 1 } : { wood: 2 };
          it.box = ctx.addBox(s.box);
          if (rng() < 0.3 && s.top <= 1.55) ctx.lootSpots.push(new THREE.Vector3(p.x, s.top + 0.01, p.z));
        });
      } else {
        ctx.breakable({ name: 'palete de madeira', yields: { wood: 2 }, x: p.x, z: p.z, w: 1.2, d: 1.2, h: 0.16 }, (it) => {
          it.box = ctx.addBox(P.pallet(batch, M, p.x, p.z, Math.floor(rng() * 4) * (Math.PI / 2)), { sight: false });
        });
      }
    }
    // estantes encostadas nas paredes dos corredores
    if (!room) {
      for (const m of ctx.mounts(c.x, c.y)) {
        if (rng() > 0.22) continue;
        const rx = m.x + m.nx * 0.45;
        const rz = m.z + m.nz * 0.45;
        ctx.breakable({ name: 'estante metálica', yields: { scrap: 3, iron: 1 }, x: rx, z: rz, w: maze.cell * 0.55, d: 0.9, h: 3.2, sturdy: true }, (it) => {
          const r = P.rack(batch, M, m, maze.cell * 0.55, 3.2, rng);
          it.box = ctx.addBox(r.box);
          ctx.lootSpots.push(...r.spots);
        });
      }
    }
  }
  // névoa rasteira: dois planos translúcidos rolando lentamente
  const tex = fogTexture(rng);
  ctx.disposables.push(tex);
  const size = maze.W * maze.cell;
  for (const [y, op, sp] of [[0.25, 0.35, 0.004], [0.7, 0.2, -0.003]]) {
    const t = tex.clone();
    t.needsUpdate = true;
    t.repeat.set(size / 14, size / 14);
    const mat = new THREE.MeshBasicMaterial({ map: t, color: 0xb9b6a8, transparent: true, opacity: op, depthWrite: false });
    const fog = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    fog.rotation.x = -Math.PI / 2;
    fog.position.set(size / 2, y, size / 2);
    fog.renderOrder = 2;
    ctx.group.add(fog);
    ctx.disposables.push(mat, t);
    ctx.onUpdate((dt) => {
      t.offset.x += dt * sp;
      t.offset.y += dt * sp * 0.6;
    });
  }
}
