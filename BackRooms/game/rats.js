// =============================================================================
// game/rats.js — Ratos da Morte (Entidade 24): um bando que anda junto, foge da luz
// e do barulho, e vem quando você para no escuro com comida na mochila. Mordem
// pouco; roubam ração. Quando passam correndo, é porque fugiam de alguma coisa.
//   new RatSwarm(game, level, x, z, n)   · addRats(ctx, n)
// Todos os ratos são uma malha só instanciada (corpo, cabeça, orelhas, rabo).
// =============================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loft } from './creatures/kit.js';
import { cellCenter, worldToCell, passable, DIRS } from '../engine/maze.js';

let ratGeo = null;
function geometry() {
  if (ratGeo) return ratGeo;
  const body = loft([{ p: [0, 0.028, -0.085], rx: 0.012 }, { p: [0, 0.042, -0.055], rx: 0.036, ry: 0.034 }, { p: [0, 0.042, 0], rx: 0.032, ry: 0.031 }, { p: [0, 0.04, 0.05], rx: 0.024 }, { p: [0, 0.034, 0.09], rx: 0.016 }, { p: [0, 0.027, 0.118], rx: 0.005 }], { radial: 8, rings: 10 });
  const tail = loft([{ p: [0, 0.028, -0.08], rx: 0.006 }, { p: [0.015, 0.012, -0.15], rx: 0.0045 }, { p: [-0.012, 0.008, -0.24], rx: 0.0015 }], { radial: 5, rings: 8 });
  const ears = [-1, 1].map((s) => new THREE.SphereGeometry(0.013, 6, 5).scale(1, 1, 0.4).translate(s * 0.017, 0.062, 0.062));
  const feet = [[-1, -0.05], [1, -0.05], [-1, 0.035], [1, 0.035]].map(([s, z]) => new THREE.BoxGeometry(0.008, 0.02, 0.018).translate(s * 0.02, 0.01, z));
  const list = [body, tail, ...ears, ...feet].map((g) => {
    const o = g.index ? g.toNonIndexed() : g;
    o.deleteAttribute('uv');
    return o;
  });
  ratGeo = mergeGeometries(list);
  ratGeo.userData.keep = true;
  return ratGeo;
}

const _o = new THREE.Object3D();

export class RatSwarm {
  constructor(game, level, x, z, n = 12) {
    this.game = game;
    this.level = level;
    this.mat = new THREE.MeshStandardMaterial({ color: 0x3a332c, roughness: 0.85 });
    level.disposables.push(this.mat);
    this.mesh = new THREE.InstancedMesh(geometry(), this.mat, n);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    level.group.add(this.mesh);
    this.rats = Array.from({ length: n }, () => ({ x: x + (Math.random() - 0.5) * 0.8, z: z + (Math.random() - 0.5) * 0.8, a: Math.random() * 6, v: 0, s: 0.85 + Math.random() * 0.5, k: Math.random() * 9 }));
    this.goal = { x, z };
    this.mode = 'roam';
    this.t = 0;
    this.sq = 1;
    this.steal = 0;
    level.updates.push((dt) => this.update(dt));
  }

  _wander() {
    const { maze } = this.level;
    let c = worldToCell(maze, this.goal.x, this.goal.z);
    for (let i = 0; i < 2; i++) {
      const ds = [0, 1, 2, 3].filter((d) => passable(maze, c.x, c.y, d));
      if (!ds.length) break;
      const d = ds[Math.floor(Math.random() * ds.length)];
      c = { x: c.x + DIRS[d].dx, y: c.y + DIRS[d].dy };
    }
    const cc = cellCenter(maze, c.x, c.y);
    const off = maze.cell * 0.32;
    this.goal = { x: cc.x + (Math.random() < 0.5 ? -off : off), z: cc.z + (Math.random() < 0.5 ? -off : off) };
  }

  /** Correm passando por (x, z) e seguem em frente (evento). */
  stampede(x, z) {
    this.goal = { x, z };
    this.mode = 'flee';
    this.t = 5;
  }

  update(dt) {
    const g = this.game;
    const p = g.player;
    if (g.state !== 'playing') return;
    let cx = 0;
    let cz = 0;
    for (const r of this.rats) (cx += r.x), (cz += r.z);
    cx /= this.rats.length;
    cz /= this.rats.length;
    const d = Math.hypot(p.pos.x - cx, p.pos.z - cz);
    this.mesh.visible = d < 34;
    if (d > 45) return;
    this.t -= dt;
    // a luz da lanterna ou um barulhão espalha o bando
    const lit = p.flashOn && g.flashlight.intensity > 1 && d < 11 && ((cx - p.flashPos.x) * p.flashDir.x + (cz - p.flashPos.z) * p.flashDir.z) / (d || 1) > 0.86;
    if ((lit || p.noise > 12) && d < 9 && this.mode !== 'flee') {
      this.mode = 'flee';
      this.t = 3.5;
      const k = 7 / (d || 1);
      this.goal = { x: cx + (cx - p.pos.x) * k, z: cz + (cz - p.pos.z) * k };
      g.audio.squeak({ x: cx, y: 0.1, z: cz });
    }
    const hungry = g.inventory.has('ration') || g.inventory.has('cereal_bar') || g.inventory.has('sunflower_seeds');
    if (this.mode === 'flee' && this.t <= 0) (this.mode = 'roam'), (this.t = 2);
    if (this.mode === 'roam') {
      if (hungry && !lit && d < 7 && p.speed < 1.5 && !p.hidden && !this.level.collision.segmentBlocked(cx, cz, p.pos.x, p.pos.z)) this.mode = 'beg';
      else if (this.t <= 0) (this.t = 2 + Math.random() * 4), this._wander();
    }
    if (this.mode === 'beg') {
      this.goal = { x: p.pos.x, z: p.pos.z };
      if (!hungry || d > 9 || p.hidden) this.mode = 'roam';
      if (d < 1.1) {
        this.steal += dt;
        if (!g.creative.god) p.energy = Math.max(0.05, p.energy - dt * 0.012);
        if (this.steal > 3.5) {
          this.steal = 0;
          const id = ['ration', 'cereal_bar', 'sunflower_seeds'].find((i) => g.inventory.has(i));
          if (id && !g.creative.active) {
            g.inventory.remove(id);
            g.toast('Os ratos levaram um pouco da sua comida. Lanterna neles!', 3.5);
            g.flags.journalTips.add('Ratos: vêm atrás de comida quando você para no escuro. A luz da lanterna espalha o bando.');
          }
          this.mode = 'flee';
          this.t = 4;
          this.goal = { x: cx + (Math.random() - 0.5) * 14, z: cz + (Math.random() - 0.5) * 14 };
        }
      } else this.steal = Math.max(0, this.steal - dt);
    }
    this.sq -= dt;
    if (this.sq <= 0 && d < 12) {
      this.sq = this.mode === 'roam' ? 2 + Math.random() * 4 : 0.5 + Math.random();
      g.audio.squeak({ x: cx, y: 0.1, z: cz });
    }
    const speed = this.mode === 'flee' ? 4.6 : this.mode === 'beg' ? 2.2 : 1.3;
    const col = this.level.collision;
    this.rats.forEach((r, i) => {
      let dx = this.goal.x + Math.cos(i * 2.4) * 0.45 - r.x;
      let dz = this.goal.z + Math.sin(i * 2.4) * 0.45 - r.z;
      const l = Math.hypot(dx, dz) || 1;
      dx /= l;
      dz /= l;
      const o = this.rats[(i + 1) % this.rats.length];
      const sx = r.x - o.x;
      const sz = r.z - o.z;
      const sl = Math.hypot(sx, sz) || 1;
      if (sl < 0.2) (dx += (sx / sl) * 0.8), (dz += (sz / sl) * 0.8);
      const w = l < 0.25 && this.mode === 'roam' ? 0 : speed * (0.75 + 0.35 * Math.sin(this.level.uTime.value * 3 + r.k)) * r.s;
      r.v += (w - r.v) * Math.min(1, dt * 6);
      const a = Math.atan2(dx, dz) + Math.sin(this.level.uTime.value * 5 + r.k) * 0.4;
      r.a += Math.atan2(Math.sin(a - r.a), Math.cos(a - r.a)) * Math.min(1, dt * 9);
      const q = { x: r.x + Math.sin(r.a) * r.v * dt, z: r.z + Math.cos(r.a) * r.v * dt };
      col.resolveCircle(q, 0.07, { feet: -1 });
      r.x = q.x;
      r.z = q.z;
      r.k += r.v * dt * 14;
      _o.position.set(r.x, Math.max(0, this.level.floorAt(r.x, r.z)) + Math.abs(Math.sin(r.k)) * 0.012, r.z);
      _o.rotation.set(Math.sin(r.k) * 0.07, r.a, Math.sin(r.k * 0.5) * 0.06);
      _o.scale.setScalar(r.s * 1.25);
      _o.updateMatrix();
      this.mesh.setMatrixAt(i, _o.matrix);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

export function addRats(ctx, bands = 1) {
  if (ctx.preview) return;
  const cells = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y));
  for (let i = 0; i < bands && cells.length; i++) {
    const c = cells[Math.floor(ctx.rng() * cells.length)];
    const cc = ctx.cellCenter(c.x, c.y);
    new RatSwarm(ctx.game, ctx.level, cc.x, cc.z, 9 + Math.floor(ctx.rng() * 8));
  }
}
