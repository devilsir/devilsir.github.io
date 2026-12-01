// =============================================================================
// game/decorators/hotel.js — Nível 5 — Hotel
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { shuffle } from './shared.js';

// ---------------------------------------------------------------------------
// Nível 5 — Hotel Clássico
// ---------------------------------------------------------------------------
export function decorateHotel(ctx) {
  const { maze, rng, batch, M } = ctx;
  const decorDoors = [];
  const freeMounts = [];
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y)) continue;
    const room = maze.isRoom[c.y * maze.W + c.x];
    const cc = ctx.cellCenter(c.x, c.y);
    if (room) {
      P.chandelier(batch, M, cc.x, cc.z, maze.height);
      ctx.addFixture({ x: cc.x, y: maze.height - 0.58, z: cc.z, style: 'chandelier', type: rng() < 0.15 ? 'flicker' : 'normal' });
    }
    for (const m of ctx.mounts(c.x, c.y)) {
      if (!room && rng() < 0.35) freeMounts.push(m);
      else if (rng() < 0.12) P.painting(ctx.group, m, 1.7, Math.floor(rng() * 999), ctx.disposables);
    }
  }
  // portas numeradas decorativas (trancadas) que mudam de lugar
  shuffle(freeMounts, rng);
  const count = Math.min(28, Math.floor(freeMounts.length * 0.6));
  for (let i = 0; i < count; i++) {
    const m = freeMounts[i];
    const num = `${2 + Math.floor(rng() * 3)}${String(Math.floor(rng() * 40)).padStart(2, '0')}`;
    const d = P.doorModel('hotel', num, m, ctx.voidMat, M, ctx.disposables);
    ctx.group.add(d.group);
    const door = { model: d, mount: m, num };
    decorDoors.push(door);
    ctx.addInteractable({
      pos: new THREE.Vector3(),
      get position() {
        return this.pos.set(door.mount.x + door.mount.nx * 0.3, 1.2, door.mount.z + door.mount.nz * 0.3);
      },
      radius: 1.8,
      label: () => `Quarto ${door.num} — trancado`,
      action: (game) => {
        game.audio.knock(door.mount);
        game.player.sanity = Math.max(0, game.player.sanity - 0.02);
        game.toast(Math.random() < 0.5 ? 'Algo bate de volta do outro lado.' : 'Silêncio. Depois, uma risada abafada.');
      },
    });
  }
  const spare = freeMounts.slice(count);
  // portas que trocam de lugar quando ninguém está olhando
  let shiftTimer = 15;
  const tmp = new THREE.Vector3();
  ctx.onUpdate((dt, game) => {
    shiftTimer -= dt;
    if (shiftTimer > 0 || !spare.length) return;
    shiftTimer = 15 + Math.random() * 20;
    const camDir = game.camera.getWorldDirection(tmp);
    for (const door of decorDoors) {
      const dx = door.mount.x - game.player.pos.x;
      const dz = door.mount.z - game.player.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 6 || dist > 25) continue;
      if ((dx * camDir.x + dz * camDir.z) / dist > -0.2) continue; // está à vista
      const j = Math.floor(Math.random() * spare.length);
      const target = spare[j];
      spare[j] = door.mount;
      door.mount = target;
      door.model.group.position.set(target.x, 0, target.z);
      door.model.group.rotation.y = Math.atan2(target.nx, target.nz);
      break;
    }
  });
}
