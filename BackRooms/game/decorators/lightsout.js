// =============================================================================
// game/decorators/lightsout.js — Nível 6 — Luzes Apagadas
// Concreto liso, frio e escuro de verdade: a lanterna quase não sai da mão. Dá para
// se guiar pelo som das ondas (a porta para o Nível 7), pelas setas de tinta
// fosforescente de quem passou antes e pelos bastões de luz. Numa parede há um
// interruptor. Alguém escreveu ao lado para não ligar.
//   A tinta fosforescente carrega: o que a lanterna iluminou fica aceso por um
//   tempo. O rodapé vira o rastro de por onde você já passou.
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { makeCanvas, ctx2d, clampTex } from '../../engine/textures/util.js';
import { findPath, fullSides, wallMount, DIRS, worldToCell } from '../../engine/maze.js';
import { figure } from '../scares.js';
import { hurt } from '../traps.js';
import { join } from '../props/mall-props.js';

function paint(draw, w = 128, h = 128) {
  const c = makeCanvas(w, h);
  const k = ctx2d(c);
  k.strokeStyle = k.fillStyle = '#fff';
  k.lineCap = 'round';
  draw(k);
  return clampTex(c);
}

/** Tinta que ainda guarda um resto de luz. */
function glowDecal(ctx, tex, mount, y, w, h, flip, power) {
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaMap: tex, transparent: true, color: new THREE.Color(0.25 * power, 1.1 * power, 0.5 * power), depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2 });
  ctx.disposables.push(mat);
  const m = new THREE.Mesh(P.UNIT.plane, mat);
  m.scale.set(w, h, 1);
  m.position.set(mount.x + mount.nx * 0.012, y, mount.z + mount.nz * 0.012);
  m.rotation.set(0, Math.atan2(mount.nx, mount.nz), flip ? Math.PI : 0);
  ctx.group.add(m);
  (ctx.glowPaint ||= []).push({ x: mount.x, y, z: mount.z, c: 0.25, base: mat.color.clone(), mat });
  return m;
}

/** Rodapé fosforescente em pedaços + a carga que a lanterna deixa nele e nas pinturas. */
function phosphor(ctx) {
  const { maze, rng, level, group } = ctx;
  const strips = [];
  for (const c of ctx.openCells) for (const m of ctx.mounts(c.x, c.y)) {
    if (rng() < 0.24) continue; // arrancado
    strips.push({ x: m.x + m.nx * 0.012, y: 0.13, z: m.z + m.nz * 0.012, ry: Math.atan2(m.nx, m.nz), c: 0, k: rng() });
  }
  if (!strips.length) return;
  const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSt = vec3(uv, instanceMatrix[3].x * 7.3 + instanceMatrix[3].z * 3.1);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vSt;
      float sh1(float x){ return fract(sin(x * 91.7) * 43758.5); }
      float sn(float x){ float i = floor(x), f = fract(x); return mix(sh1(i), sh1(i + 1.0), f * f * (3.0 - 2.0 * f)); }`)
      .replace('#include <map_fragment>', `
        // descascado: falhas ao longo da fita e a beirada roída
        float worn = sn(vSt.x * 9.0 + vSt.z) * 0.65 + sn(vSt.x * 41.0 + vSt.z * 3.0) * 0.35;
        float edge = smoothstep(0.0, 0.3, min(vSt.y, 1.0 - vSt.y) + (sn(vSt.x * 70.0 + vSt.z) - 0.5) * 0.2);
        diffuseColor.a = smoothstep(0.26, 0.4, worn) * edge * smoothstep(0.0, 0.02, min(vSt.x, 1.0 - vSt.x));`);
  };
  const mesh = new THREE.InstancedMesh(P.UNIT.plane, mat, strips.length);
  const o = new THREE.Object3D();
  const col = new THREE.Color();
  const paintAt = (i) => {
    const s = strips[i];
    const v = 0.035 + s.k * 0.02 + s.c * s.c * 0.95;
    mesh.setColorAt(i, col.setRGB(v * 0.24, v, v * 0.46));
  };
  strips.forEach((s, i) => {
    o.position.set(s.x, s.y, s.z);
    o.rotation.y = s.ry;
    o.scale.set(maze.cell * 0.94, 0.036, 1);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    paintAt(i);
  });
  mesh.computeBoundingSphere();
  group.add(mesh);
  ctx.disposables.push(mat);
  if (ctx.preview) return;
  const paints = ctx.glowPaint || [];
  let acc = 0;
  ctx.onUpdate((dt, g) => {
    acc += dt;
    if (acc < 0.1) return;
    const step = acc;
    acc = 0;
    const pl = g.player;
    const f = pl.flashPos;
    const d = pl.flashDir;
    const lit = (s) => {
      const x = s.x - f.x;
      const y = s.y - f.y;
      const z = s.z - f.z;
      const l = Math.hypot(x, y, z);
      if (l > 5.5 || !pl.flashOn) return 0;
      const a = l < 1.3 ? 1 : (x * d.x + y * d.y + z * d.z) / l;
      if (a < 0.72) return 0;
      const k = Math.max(0, l - 0.35) / l;
      return level.collision.segmentBlocked(f.x, f.z, f.x + x * k, f.z + z * k) ? 0 : (a - 0.72) * 3.6 * (1 - l / 6);
    };
    const fade = Math.exp(-step / 16);
    strips.forEach((s, i) => {
      const add = lit(s) * step * 1.5;
      if (!add && s.c < 0.004) return;
      s.c = Math.min(1, s.c * fade + add);
      paintAt(i);
    });
    mesh.instanceColor.needsUpdate = true;
    for (const p of paints) {
      p.c = Math.min(1, Math.max(0.12, p.c * fade) + lit(p) * step * 1.8);
      p.mat.color.copy(p.base).multiplyScalar(0.55 + p.c * 1.5);
    }
  });
  level.phosphor = strips;
}

/** O que a mão encontra no teto e no chão: canos, luminárias de grade mortas, vidro. */
function ducts(ctx) {
  const { maze, rng, batch, M } = ctx;
  const { cell, height } = maze;
  const cage = join([
    [new THREE.LatheGeometry([[0, 0], [0.1, 0], [0.11, -0.03], [0.09, -0.06], [0.06, -0.06]].map(([a, b]) => new THREE.Vector2(a, b)), 14)],
    ...[0, 1, 2].map((i) => [P.UNIT.torus, P.xf(0, -0.1 - i * 0.045, 0, 0, 0.078 - i * 0.012, 0.078 - i * 0.012, 0.09, Math.PI / 2)]),
    ...[0, 1, 2, 3].map((i) => [P.UNIT.cylLow, P.xf(Math.sin(i * 1.571) * 0.066, -0.13, Math.cos(i * 1.571) * 0.066, 0, 0.004, 0.15, 0.004)]),
  ]);
  ctx.disposables.push(cage);
  for (const c of ctx.openCells) {
    const q = ctx.cellCenter(c.x, c.y);
    for (const m of ctx.mounts(c.x, c.y)) {
      const ry = Math.atan2(m.nx, m.nz);
      if (rng() < 0.55) {
        const n = 1 + Math.floor(rng() * 3);
        const p = batch.at(m.x, height - 0.14, m.z, ry);
        for (let i = 0; i < n; i++) p.part(P.UNIT.cyl, i ? M.darkMetal : M.rust, 0, -i * 0.1, 0.09, 0.034 - i * 0.008, cell, 0.034 - i * 0.008, 0, 0, Math.PI / 2);
        for (const e of [-0.3, 0.3]) p.part(P.UNIT.box, M.darkMetal, e * cell, -(n - 1) * 0.05, 0.055, 0.03, n * 0.1 + 0.05, 0.11);
      }
    }
    if ((c.x * 3 + c.y * 5) % 7 === 0) {
      batch.add(cage, M.darkMetal, P.xf(q.x, height, q.z, rng() * 6, 1.3, 1.3, 1.3, (rng() - 0.5) * 0.2));
      for (let i = 0; i < 9; i++) batch.add(P.UNIT.box, M.glass, P.xf(q.x + (rng() - 0.5) * 0.7, 0.006, q.z + (rng() - 0.5) * 0.7, rng() * 6, 0.02 + rng() * 0.04, 0.004, 0.015 + rng() * 0.03));
    }
  }
}

/** Um par de olhos no fim do corredor. Some se você chega perto ou acende a lanterna nele. */
function watchers(ctx) {
  if (ctx.preview) return;
  const { level, group } = ctx;
  const tex = paint((k) => {
    for (const s of [-1, 1]) {
      const g = k.createRadialGradient(64 + s * 19, 64, 1, 64 + s * 19, 64, 11);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.45, 'rgba(255,255,255,0.75)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      k.fillStyle = g;
      k.beginPath();
      k.arc(64 + s * 19, 64, 11, 0, 7);
      k.fill();
    }
  });
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, color: 0xcfe8c0, opacity: 0 });
  const eyes = new THREE.Sprite(mat);
  eyes.scale.set(0.42, 0.42, 1);
  eyes.visible = false;
  group.add(eyes);
  ctx.disposables.push(tex, mat);
  let wait = 22;
  let life = 0;
  let blink = 1;
  const f = new THREE.Vector3();
  ctx.onUpdate((dt, g) => {
    const p = g.player.pos;
    if (life <= 0) {
      if ((wait -= dt) > 0 || g.state !== 'playing') return;
      wait = 1.5;
      g.camera.getWorldDirection(f);
      const c = ctx.openCells[Math.floor(Math.random() * ctx.openCells.length)];
      const q = ctx.cellCenter(c.x, c.y);
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      if (d < 7 || d > 16 || ((q.x - p.x) * f.x + (q.z - p.z) * f.z) / d < 0.8 || level.collision.segmentBlocked(p.x, p.z, q.x, q.z)) return;
      eyes.position.set(q.x, 1.35 + Math.random() * 0.55, q.z);
      life = 6 + Math.random() * 6;
      blink = 1.2;
      return;
    }
    life -= dt;
    blink -= dt;
    if (blink < -0.13) blink = 0.6 + Math.random() * 2.4;
    const x = eyes.position.x - p.x;
    const z = eyes.position.z - p.z;
    const d = Math.hypot(x, z) || 1;
    const seen = g.player.flashOn && (x * g.player.flashDir.x + z * g.player.flashDir.z) / d > 0.96 && d < 9;
    if ((d < 5 || seen) && life > 0.25) {
      life = 0.25;
      if (d < 5) g.audio.whisper?.(0.6);
      g.player.sanity = Math.max(0.05, g.player.sanity - 0.015);
    }
    eyes.visible = life > 0;
    mat.opacity = blink < 0 ? 0 : Math.min(0.55, life * 1.6);
    if (life <= 0) wait = 24 + Math.random() * 30;
  });
}

export function decorateLightsOut(ctx) {
  const { maze, rng, level, game, batch, M } = ctx;
  const arrow = paint((k) => {
    k.lineWidth = 13;
    k.beginPath();
    k.moveTo(14, 66);
    k.lineTo(108, 60);
    k.moveTo(80, 34);
    k.lineTo(110, 60);
    k.lineTo(84, 90);
    k.stroke();
  });
  const eye = paint((k) => {
    k.lineWidth = 6;
    k.beginPath();
    k.ellipse(64, 64, 46, 24, 0, 0, 7);
    k.moveTo(20, 104);
    k.lineTo(108, 22);
    k.stroke();
    k.beginPath();
    k.arc(64, 64, 11, 0, 7);
    k.fill();
  });
  ctx.disposables.push(arrow, eye);
  const door = level.portals.find((p) => p.target === 'ocean');
  if (door) {
    const c = worldToCell(maze, door.position.x, door.position.z);
    const path = findPath(maze, ctx.spawnCell.x, ctx.spawnCell.y, c.x, c.y);
    // setas de alguém que conhecia o caminho: vão rareando
    let prev = ctx.spawnCell;
    path.forEach((q, i) => {
      if (i % 2 === 0 && rng() < 0.85 - (i / path.length) * 0.5) {
        const dx = q.x - prev.x;
        const dz = q.y - prev.y;
        const side = fullSides(maze, prev.x, prev.y).find((d) => DIRS[d].dx * dx + DIRS[d].dy * dz === 0);
        if (side !== undefined) {
          const m = wallMount(maze, prev.x, prev.y, side);
          glowDecal(ctx, arrow, m, 1.25 + rng() * 0.25, 0.42, 0.42, m.nz * dx - m.nx * dz < 0, 0.8 - (i / path.length) * 0.45);
        }
      }
      prev = q;
    });
    let t = 1;
    ctx.onUpdate((dt, g) => {
      t -= dt;
      if (t > 0 || g.state !== 'playing') return;
      t = 4.6;
      g.audio.waveWash(door.position, 0.85); // o mar do outro lado
    });
  }
  // olhos riscados: um aviso espalhado
  const walls = [];
  for (const c of ctx.openCells) if (!ctx.isReserved(c.x, c.y)) for (const m of ctx.mounts(c.x, c.y)) walls.push(m);
  for (let i = 0; i < 7 && walls.length; i++) glowDecal(ctx, eye, walls.splice(Math.floor(rng() * walls.length), 1)[0], 1.5 + rng() * 0.4, 0.34, 0.34, false, 0.35 + rng() * 0.35);
  // restos de expedição: saco de dormir, bastões gastos, um ainda aceso
  let camps = 0;
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y) || camps >= 4 || rng() > 0.03) continue;
    camps++;
    const p = ctx.corner(c.x, c.y, Math.floor(rng() * 4), 0.7);
    P.sleepingBag(batch, M, p.x, p.z, rng() * 6);
    ctx.lootSpots.push(new THREE.Vector3(p.x + 0.4, 0.01, p.z));
    if (camps < 3) level.addGlow(p.x, p.z, { y: 0.25, color: 0x8dff9e, mul: 0.32 });
  }
  // mãos na parede: alguém seguiu o corredor tateando, com tinta nos dedos
  const hand = paint((k) => {
    k.beginPath();
    k.ellipse(62, 84, 21, 24, 0, 0, 7);
    k.fill();
    k.lineWidth = 11;
    for (const [x, y, a, b] of [[45, 70, 34, 34], [57, 62, 53, 20], [70, 62, 73, 22], [81, 70, 91, 34], [44, 92, 20, 72]]) (k.beginPath(), k.moveTo(x, y), k.lineTo(a, b), k.stroke());
    k.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 60; i++) k.fillRect(rng() * 128, rng() * 128, 1 + rng() * 5, 1 + rng() * 2);
  });
  ctx.disposables.push(hand);
  for (let i = 0; i < 9 && walls.length; i++) {
    const m = walls.splice(Math.floor(rng() * walls.length), 1)[0];
    const n = 2 + Math.floor(rng() * 3);
    for (let j = 0; j < n; j++) {
      const u = (j - n / 2) * 0.34;
      glowDecal(ctx, hand, { x: m.x + m.nz * u, z: m.z - m.nx * u, nx: m.nx, nz: m.nz }, 1.15 + rng() * 0.2, 0.2, 0.2, false, 0.16 + rng() * 0.22).rotation.z = (rng() - 0.5) * 0.9;
    }
  }
  ducts(ctx);
  phosphor(ctx);
  watchers(ctx);
  if (door) {
    // por baixo da porta do mar escapa uma luz que ondula
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(door.group?.quaternion || new THREE.Quaternion());
    const f = level.addGlow(door.position.x + n.x * 0.5, door.position.z + n.z * 0.5, { y: 0.12, color: 0x3fa8c8, mul: 0.32 });
    if (!ctx.preview) ctx.onUpdate(() => (f.cur = f.level = 0.6 + Math.sin(level.uTime.value * 1.7) * 0.2 + Math.sin(level.uTime.value * 4.3) * 0.12));
  }
  theSwitch(ctx, walls);
  if (!game.flags.darkHint && !ctx.preview) {
    game.flags.darkHint = true;
    setTimeout(() => game.toast('A lanterna acende, mas a luz não vai longe. Escute: há ondas em algum lugar.', 6), 2500);
    game.flags.journalTips.add('Nível 6: a luz não funciona direito. Bastões de luz funcionam. O som das ondas vem da porta para o Nível 7. A tinta do rodapé guarda a luz da lanterna por uns segundos: parede acesa é caminho já feito.');
  }
}

/** "POR FAVOR NÃO ACENDA": acende. */
function theSwitch(ctx, walls) {
  const m = walls.splice(Math.floor(ctx.rng() * walls.length), 1)[0];
  if (!m || ctx.preview) return;
  const { level, batch, M } = ctx;
  const ry = Math.atan2(m.nx, m.nz);
  const p = batch.at(m.x + m.nx * 0.02, 1.25, m.z + m.nz * 0.02, ry);
  p.part(P.UNIT.box, M.darkMetal, 0, 0, 0, 0.16, 0.24, 0.05);
  const lever = new THREE.Mesh(P.UNIT.box, M.metal);
  lever.scale.set(0.022, 0.12, 0.022);
  lever.position.set(m.x + m.nx * 0.07, 1.3, m.z + m.nz * 0.07);
  lever.rotation.y = ry;
  ctx.group.add(lever);
  const txt = paint((k) => {
    k.font = '700 34px "Courier New", monospace';
    k.textAlign = 'center';
    ['POR FAVOR', 'NÃO ACENDA', 'eles estão', 'DORMINDO EM PÉ'].forEach((s, i) => k.fillText(s, 160 + (i % 2) * 6, 42 + i * 42));
  }, 320, 190);
  ctx.disposables.push(txt);
  glowDecal(ctx, txt, m, 1.82, 0.95, 0.56, false, 0.7);
  const at = new THREE.Vector3(m.x + m.nx * 0.1, 1.25, m.z + m.nz * 0.1);
  let left = 0;
  let figs = [];
  let old = null;
  const clear = () => {
    for (const f of figs) {
      ctx.group.remove(f.g);
      f.g.traverse((o) => o.geometry?.dispose());
      f.mats.forEach((q) => q.dispose());
    }
    figs = [];
  };
  ctx.addInteractable({
    position: at,
    radius: 2,
    facing: 0.5,
    label: () => 'Acender a luz',
    enabled: () => left <= 0 && !old,
    action: (g) => {
      g.audio.flashlightClick(true);
      g.audio.duckTo?.(0, 1.2, 0.05);
      lever.rotation.x = 0.7;
      old = { hemi: g.hemi.intensity, d: g.scene.fog.density };
      left = 2.6;
      const pl = g.player.pos;
      // o corredor inteiro, cheio, todos virados para você
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
        const r = 1.5 + Math.random() * 4.5;
        const x = pl.x + Math.sin(a) * r;
        const z = pl.z + Math.cos(a) * r;
        if (level.collision.overlaps(x, z, 0.22) || level.collision.segmentBlocked(pl.x, pl.z, x, z)) continue;
        const f = figure(true);
        f.g.position.set(x, 0, z);
        f.g.rotation.y = Math.atan2(pl.x - x, pl.z - z);
        f.g.scale.setScalar(0.82 + Math.random() * 0.2);
        f.g.visible = false;
        ctx.group.add(f.g);
        figs.push(f);
      }
    },
  });
  ctx.onUpdate((dt, g) => {
    if (!old) return;
    left -= dt;
    const T = 2.6 - left;
    const on = (T > 0.55 && T < 1.25) || (T > 1.55 && T < 1.68);
    g.hemi.intensity = on ? 1.5 : old.hemi;
    g.scene.fog.density = on ? 0.05 : old.d;
    for (const f of figs) f.g.visible = on;
    if (on && !old.hit) {
      old.hit = true;
      g.audio.fluorescentIgnite?.();
      g.audio.horrorHit?.(1);
    }
    if (T > 1.5 && !old.close) {
      // na segunda vez, mais perto
      old.close = true;
      const pl = g.player.pos;
      for (const f of figs) {
        const d = Math.hypot(f.g.position.x - pl.x, f.g.position.z - pl.z);
        const k = Math.max(0.95, d * 0.5) / d;
        f.g.position.set(pl.x + (f.g.position.x - pl.x) * k, 0, pl.z + (f.g.position.z - pl.z) * k);
      }
      g.audio.playSample?.('screech', { gain: 0.7, duration: 1.2, fadeOut: 0.5 });
    }
    if (left > 0) return;
    g.hemi.intensity = old.hemi;
    g.scene.fog.density = old.d;
    old = null;
    lever.rotation.x = 0;
    clear();
    hurt(g, { sanity: 0.16, shake: 0.5, red: 0.2, msg: 'A luz apaga sozinha. O corredor está vazio. O corredor sempre esteve vazio.' });
    if (!g.flags.switchSeen) {
      g.flags.switchSeen = true;
      g.stats?.add('switch');
      g.giveItem('glowstick', 3);
    }
  });
}
