// =============================================================================
// game/decorators/pipes.js — Nível 2 — Túneis de tubulação
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';

// ---------------------------------------------------------------------------
// Nível 2 — Túneis de Tubulação
// ---------------------------------------------------------------------------
export function decoratePipes(ctx) {
  const { maze, rng, batch, M } = ctx;
  const mats = [M.pipe, M.pipe, M.rust, M.copper, M.hotPipe];
  const h = maze.height;
  const vents = [];
  for (const c of ctx.openCells) {
    const cc = ctx.cellCenter(c.x, c.y);
    for (const m of ctx.mounts(c.x, c.y)) {
      const tx = -m.nz;
      const tz = m.nx;
      const half = maze.cell / 2;
      for (const y of [0.3, 1.95, 2.25]) {
        if (rng() < 0.3) continue;
        const r = 0.05 + rng() * 0.05;
        const off = 0.08 + r;
        const a = new THREE.Vector3(m.x + m.nx * off - tx * half, y, m.z + m.nz * off - tz * half);
        const b = new THREE.Vector3(m.x + m.nx * off + tx * half, y, m.z + m.nz * off + tz * half);
        P.cylinderBetween(batch, mats[Math.floor(rng() * mats.length)], a, b, r);
      }
      if (rng() < 0.12 && vents.length < 12) vents.push(m);
    }
    // cano no teto
    if (rng() < 0.6) {
      const along = rng() < 0.5;
      const a = new THREE.Vector3(cc.x - (along ? maze.cell / 2 : 0), h - 0.15, cc.z - (along ? 0 : maze.cell / 2));
      const b = new THREE.Vector3(cc.x + (along ? maze.cell / 2 : 0), h - 0.15, cc.z + (along ? 0 : maze.cell / 2));
      P.cylinderBetween(batch, M.pipe, a, b, 0.09);
    }
  }
  // válvulas de vapor (perigo)
  const N = 40;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(vents.length * N * 3);
  const vel = new Float32Array(vents.length * N * 3);
  const life = new Float32Array(vents.length * N);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0xd8d4cc, size: 0.45, map: ctx.sprite, transparent: true, opacity: 0.35, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  ctx.group.add(pts);
  ctx.disposables.push(geo, mat);
  const ventState = vents.map((m, i) => {
    const origin = new THREE.Vector3(m.x + m.nx * 0.2, 1.1 + rng() * 0.6, m.z + m.nz * 0.2);
    batch.add(P.UNIT.torus, M.red, P.xf(m.x + m.nx * 0.12, origin.y, m.z + m.nz * 0.12, Math.atan2(m.nx, m.nz), 0.14, 0.14, 0.14));
    P.cylinderBetween(batch, M.rust, new THREE.Vector3(m.x, origin.y, m.z), origin, 0.05);
    return { m, origin, timer: 3 + rng() * 10, burst: 0, i };
  });
  for (let i = 0; i < life.length; i++) pos[i * 3 + 1] = -100;
  ctx.onUpdate((dt, game) => {
    for (const v of ventState) {
      v.timer -= dt;
      if (v.timer <= 0 && v.burst <= 0) {
        v.burst = 1.6;
        v.timer = 6 + Math.random() * 10;
        game.audio.steamBurst(v.origin);
      }
      if (v.burst > 0) {
        v.burst -= dt;
        // emite partículas
        for (let k = 0; k < N; k++) {
          const id = v.i * N + k;
          if (life[id] <= 0 && Math.random() < 0.5) {
            life[id] = 0.8 + Math.random() * 0.6;
            pos[id * 3] = v.origin.x;
            pos[id * 3 + 1] = v.origin.y;
            pos[id * 3 + 2] = v.origin.z;
            vel[id * 3] = v.m.nx * (2 + Math.random() * 2) + (Math.random() - 0.5);
            vel[id * 3 + 1] = (Math.random() - 0.2) * 0.8;
            vel[id * 3 + 2] = v.m.nz * (2 + Math.random() * 2) + (Math.random() - 0.5);
          }
        }
        // jato queima: drena energia e sanidade
        const p = game.player.pos;
        const dx = p.x - (v.origin.x + v.m.nx * 0.8);
        const dz = p.z - (v.origin.z + v.m.nz * 0.8);
        if (dx * dx + dz * dz < 1.1) {
          game.player.energy = Math.max(0, game.player.energy - dt * 0.08);
          game.player.sanity = Math.max(0, game.player.sanity - dt * 0.03);
          game.postfx.uniforms.uDamage.value = Math.max(game.postfx.uniforms.uDamage.value, 0.25);
          if (Math.random() < dt * 2) game.toast('O vapor queima!', 1.2);
        }
      }
    }
    for (let id = 0; id < life.length; id++) {
      if (life[id] <= 0) continue;
      life[id] -= dt;
      pos[id * 3] += vel[id * 3] * dt;
      pos[id * 3 + 1] += vel[id * 3 + 1] * dt + dt * 0.4;
      pos[id * 3 + 2] += vel[id * 3 + 2] * dt;
      vel[id * 3] *= 0.96;
      vel[id * 3 + 2] *= 0.96;
      if (life[id] <= 0) pos[id * 3 + 1] = -100;
    }
    geo.attributes.position.needsUpdate = true;
  });
}
