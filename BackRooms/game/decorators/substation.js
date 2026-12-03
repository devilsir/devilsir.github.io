// =============================================================================
// game/decorators/substation.js — Nível 3 — Subestação elétrica
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';

// ---------------------------------------------------------------------------
// Nível 3 — Subestação Elétrica
// ---------------------------------------------------------------------------
export function decorateSubstation(ctx) {
  const { maze, rng, batch, M } = ctx;
  const h = maze.height;
  const sparks = [];
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y)) continue;
    const cc = ctx.cellCenter(c.x, c.y);
    const room = maze.isRoom[c.y * maze.W + c.x];
    if (room && rng() < 0.45) {
      const k = Math.floor(rng() * 4);
      const p = ctx.corner(c.x, c.y, k, 0.75);
      ctx.breakable({ name: 'transformador', yields: { copper: 2, iron: 1, part: 1 }, x: p.x, z: p.z, w: 1.3, d: 1.2, h: 2.0, sturdy: true, entityBreak: false }, (it) => {
        it.box = ctx.addBox(P.transformer(batch, M, p.x, p.z, Math.floor(rng() * 2) * (Math.PI / 2)));
      });
      ctx.lootSpots.push(new THREE.Vector3(p.x + (rng() - 0.5) * 0.4, 0.01, p.z + (k & 2 ? -0.75 : 0.75)));
    }
    // eletrocalha no teto
    if (rng() < 0.5) batch.add(P.UNIT.box, M.metal, P.xf(cc.x, h - 0.2, cc.z, rng() < 0.5 ? 0 : Math.PI / 2, maze.cell, 0.06, 0.3));
    // cabos pendurados
    if (rng() < 0.25) {
      const a = new THREE.Vector3(cc.x - maze.cell * 0.4, h - 0.05, cc.z + (rng() - 0.5));
      const b = new THREE.Vector3(cc.x + maze.cell * 0.4, h - 0.05, cc.z + (rng() - 0.5));
      P.cableSag(batch, M.black, a, b, 0.4 + rng() * 0.6);
    }
    for (const m of ctx.mounts(c.x, c.y)) if (rng() < 0.06 && sparks.length < 10) sparks.push(m);
  }
  // fios desencapados soltando faíscas
  const flash = new THREE.PointLight(0x9fc8ff, 0, 6, 2);
  ctx.group.add(flash);
  const N = 24;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(sparks.length * N * 3).fill(-100);
  const vel = new Float32Array(sparks.length * N * 3);
  const life = new Float32Array(sparks.length * N);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: new THREE.Color(4, 3.5, 2), size: 0.06, map: ctx.sprite, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  ctx.group.add(pts);
  ctx.disposables.push(geo, mat);
  const state = sparks.map((m, i) => {
    const o = new THREE.Vector3(m.x + m.nx * 0.1, 2.0 + rng() * 0.5, m.z + m.nz * 0.1);
    P.cylinderBetween(batch, M.copper, o, new THREE.Vector3(o.x + m.nx * 0.2, o.y - 0.4, o.z + m.nz * 0.2), 0.012);
    P.cylinderBetween(batch, M.black, new THREE.Vector3(m.x, h, m.z), o, 0.02);
    return { o, m, timer: 1 + rng() * 6, i };
  });
  let flashT = 0;
  ctx.onUpdate((dt, game) => {
    flashT -= dt;
    flash.intensity = flashT > 0 ? 6 * Math.random() : 0;
    for (const s of state) {
      s.timer -= dt;
      if (s.timer > 0) continue;
      s.timer = 2 + Math.random() * 7;
      const d = game.player.pos.distanceTo(s.o);
      if (d < 25) game.audio.crackle(s.o, 1);
      if (d < 1.4) {
        game.player.sanity = Math.max(0, game.player.sanity - 0.05);
        game.toast('Choque! Fique longe dos fios.', 1.5);
      }
      flash.position.copy(s.o);
      flashT = 0.15;
      for (let k = 0; k < N; k++) {
        const id = s.i * N + k;
        life[id] = 0.3 + Math.random() * 0.5;
        pos[id * 3] = s.o.x;
        pos[id * 3 + 1] = s.o.y - 0.35;
        pos[id * 3 + 2] = s.o.z;
        vel[id * 3] = (Math.random() - 0.5) * 3 + s.m.nx;
        vel[id * 3 + 1] = Math.random() * 2;
        vel[id * 3 + 2] = (Math.random() - 0.5) * 3 + s.m.nz;
      }
    }
    for (let id = 0; id < life.length; id++) {
      if (life[id] <= 0) continue;
      life[id] -= dt;
      vel[id * 3 + 1] -= 9.8 * dt;
      pos[id * 3] += vel[id * 3] * dt;
      pos[id * 3 + 1] = Math.max(0.02, pos[id * 3 + 1] + vel[id * 3 + 1] * dt);
      pos[id * 3 + 2] += vel[id * 3 + 2] * dt;
      if (life[id] <= 0) pos[id * 3 + 1] = -100;
    }
    geo.attributes.position.needsUpdate = true;
  });
}
