// =============================================================================
// game/decorators/archives.js — Os Arquivos
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';

// ---------------------------------------------------------------------------
// Arquivos / Estantes
// ---------------------------------------------------------------------------
export function decorateArchives(ctx) {
  const { maze, rng, batch, M } = ctx;
  let lamps = 0;
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y)) continue;
    const room = maze.isRoom[c.y * maze.W + c.x];
    const cc = ctx.cellCenter(c.x, c.y);
    if (room && rng() < 0.3) {
      const k = Math.floor(rng() * 4);
      const p = ctx.corner(c.x, c.y, k, 0.55);
      const ry = rng() < 0.5 ? 0 : Math.PI / 2;
      let fix = null;
      ctx.breakable({ name: 'mesa de leitura', yields: { wood: 3, copper: 1 }, x: p.x, z: p.z, w: ry ? 0.85 : 1.65, d: ry ? 1.65 : 0.85, h: 0.95, sturdy: true, onBreak: () => { if (fix) { fix.type = 'dead'; fix.level = 0; fix.cur = 0; } } }, (it) => {
        const t = P.readingTable(batch, M, p.x, p.z, ry);
        it.box = ctx.addBox(t.box, { sight: false });
        ctx.lootSpots.push(new THREE.Vector3(p.x - 0.3, 0.8, p.z));
        if (lamps < 5) {
          ctx.addFixture({ x: t.lamp.x, y: t.lamp.y, z: t.lamp.z, style: 'none', type: 'normal', color: 0x9fff9a });
          fix = ctx.level.fixtures[ctx.level.fixtures.length - 1];
          lamps++;
        }
      });
    }
    // papéis espalhados pelo chão
    for (let i = 0; i < 2; i++) {
      if (rng() < 0.4) batch.add(P.UNIT.plane, M.paper, P.xf(cc.x + (rng() - 0.5) * maze.cell * 0.7, 0.01, cc.z + (rng() - 0.5) * maze.cell * 0.7, rng() * 6, 0.21, 0.28, 1, -Math.PI / 2));
    }
  }
}
