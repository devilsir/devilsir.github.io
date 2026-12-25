// =============================================================================
// game/decorators/courtyard.js — Nível 188 — O Pátio das Janelas
// Um poço de concreto branco com janelas até onde a vista alcança. Silêncio, 13,8
// graus. As de baixo têm alguém (game/windows.js). Uma delas está mesmo vazia, com
// a cortina se mexendo: é a única saída, e ela troca de lugar quando você vira as
// costas. Quando o gramofone toca, todos os braços saem ao mesmo tempo: fique no
// círculo de bétula até a música parar.
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { livingWindow, windowGlass } from '../windows.js';
import { skyDome } from './wheat.js';
import { join, fronds } from '../props/mall-props.js';
import { leafMaterial, parkBench } from '../props/street.js';

const MUSIC_EVERY = [38, 62];
const MUSIC_FOR = 13;

export function decorateCourtyard(ctx) {
  const { maze, rng, batch, M, level, group, game } = ctx;
  const { W, H, cell, height } = maze;
  const size = W * cell;
  const c = size / 2;
  skyDome(ctx, { top: 0xaab2b4, low: 0xd2d4d0, cloud: 0.3, speed: 0.004 });
  const white = new THREE.MeshStandardMaterial({ color: 0xd9dad4, roughness: 0.8 });
  const birch = new THREE.MeshStandardMaterial({ color: 0xe2d3b4, roughness: 0.55 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x9fa29c, roughness: 0.9 });
  ctx.disposables.push(white, birch, stone);

  // ---- janelas altas: instâncias que compartilham três vidros
  const up = [0, 1, 2].map((i) => windowGlass(3 + i * 2.7));
  ctx.disposables.push(...up);
  const frames = [];
  const panes = up.map(() => []);
  const side = [[0, 0, 1], [0, 1, -1], [1, 0, 1], [1, 1, -1]]; // eixo, borda, normal
  const o = new THREE.Object3D();
  for (const [ax, far, n] of side) for (let row = 1; row < 7; row++) for (let i = 0; i < W * 2; i++) {
    const t = (i + 0.5) * (cell / 2);
    if ((i * 7 + row * 13 + ax * 5) % 11 === 0) continue;
    const e = (far ? size : 0) + n * (maze.wallT / 2 + 0.03); // um dedo à frente da parede
    o.position.set(ax ? e : t, 1.9 + row * 2.6, ax ? t : e);
    o.rotation.y = ax ? (n * Math.PI) / 2 : n > 0 ? 0 : Math.PI;
    o.scale.set(1, 1.5, 1);
    o.updateMatrix();
    panes[(i + row * 2) % 3].push(o.matrix.clone());
    frames.push(o.matrix.clone());
  }
  const inst = (geo, mat, list) => {
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((x, i) => m.setMatrixAt(i, x));
    m.computeBoundingSphere();
    group.add(m);
    return m;
  };
  panes.forEach((l, i) => inst(P.UNIT.plane, up[i], l));
  const fg = [[0, 0.5, 1.12, 0.06], [0, -0.5, 1.2, 0.07], [-0.5, 0, 0.07, 1], [0.5, 0, 0.07, 1], [0, 0, 0.035, 1]].map(([x, y, w, h]) => ({ x, y, w, h }));
  inst(join([...fg.map((f) => [new THREE.BoxGeometry(f.w, f.h, 0.08).translate(f.x, f.y, 0.02)]), [new THREE.BoxGeometry(1.34, 0.05, 0.3).translate(0, -0.545, 0.12)], [new THREE.BoxGeometry(1.2, 0.05, 0.14).translate(0, 0.55, 0.05)]]), white, frames);
  facades(ctx, side, frames, { white, stone, size });

  // ---- piso: caminho em pentágono e o círculo de bétula
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return new THREE.Vector3(c + Math.cos(a) * size * 0.31, 0, c + Math.sin(a) * size * 0.31);
  });
  for (let i = 0; i < 5; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const L = a.distanceTo(b);
    const ry = Math.atan2(b.x - a.x, b.z - a.z);
    for (let k = 0; k < L / 0.95; k++) {
      const t = ((k + 0.5) * 0.95) / L;
      batch.add(P.UNIT.box, stone, P.xf(a.x + (b.x - a.x) * t, 0.015, a.z + (b.z - a.z) * t, ry + (rng() - 0.5) * 0.05, 1.5, 0.03, 0.86));
    }
    const m = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    for (let k = 1; k < 7; k++) batch.add(P.UNIT.box, stone, P.xf(m.x + (c - m.x) * (k / 8), 0.012, m.z + (c - m.z) * (k / 8), Math.atan2(c - m.x, c - m.z), 0.8, 0.024, 0.55));
  }
  const R = 1.9;
  batch.add(new THREE.TorusGeometry(R, 0.12, 10, 48).rotateX(Math.PI / 2), birch, P.xf(c, 0.12, c));
  for (let i = 0; i < 12; i++) batch.add(P.UNIT.box, birch, P.xf(c + Math.cos((i / 12) * 6.283) * R, 0.07, c + Math.sin((i / 12) * 6.283) * R, -(i / 12) * 6.283, 0.3, 0.14, 0.05));

  // ---- jardim: bancos de frente para o centro, arbustos podados em vasos
  const green = leafMaterial(0x9aa884);
  const dark = new THREE.MeshStandardMaterial({ color: 0x3d4a34, roughness: 1 });
  ctx.disposables.push(green, dark);
  const pot = join([[new THREE.LatheGeometry([[0.26, 0], [0.3, 0.03], [0.36, 0.42], [0.42, 0.46], [0.42, 0.54], [0.36, 0.54], [0.34, 0.48], [0, 0.46]].map(([a, b]) => new THREE.Vector2(a, b)), 22)]]);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 6.283 + 0.785;
    const bx = c + Math.cos(a) * 5.6;
    const bz = c + Math.sin(a) * 5.6;
    if (Math.hypot(bx - (c + 5.6), bz - (c - 4.2)) > 2.4) {
      const ry = Math.atan2(c - bx, c - bz);
      const b = parkBench(batch, M, bx, 0, bz, ry);
      ctx.addBox({ ...(b?.minX !== undefined ? b : P.rotAabb(bx, bz, 1.7, 0.6, ry)), top: 0.5 }, { sight: false });
    }
    for (const s of [-1, 1]) {
      const q = a + s * 0.36;
      const x = c + Math.cos(q) * 6.6;
      const z = c + Math.sin(q) * 6.6;
      if (Math.hypot(x - (c + 5.6), z - (c - 4.2)) < 1.8) continue;
      batch.add(pot, stone, P.xf(x, 0, z));
      batch.add(P.UNIT.cone, dark, P.xf(x, 1.35, z, 0, 0.36, 1.75, 0.36));
      for (let k = 0; k < 46; k++) {
        const u = k / 46;
        const w = (1 - u) * 0.4 + 0.03;
        const t = k * 2.4;
        batch.add(P.UNIT.plane, green, P.xf(x + Math.cos(t) * w, 0.55 + u * 1.75, z + Math.sin(t) * w, -t + Math.PI / 2, 0.34, 0.3, 1, -0.35, rng() * 3));
      }
      ctx.addBox({ ...P.aabb(x, z, 0.38, 0.38), top: 0.54 }, { sight: false });
    }
  }

  // ---- mesa posta com gramofone e relógio parado
  const mx = c + 5.6;
  const mz = c - 4.2;
  const tb = batch.at(mx, 0, mz, 0.4);
  tb.part(P.UNIT.cyl, M.cloth, 0, 0.74, 0, 0.75, 0.03, 0.75);
  tb.part(P.UNIT.cone, M.cloth, 0, 0.45, 0, 0.78, 0.62, 0.78);
  tb.part(P.UNIT.box, M.darkWood, 0.1, 0.83, 0, 0.36, 0.15, 0.36);
  tb.part(P.UNIT.cyl, M.black, 0.1, 0.915, 0, 0.15, 0.012, 0.15);
  ctx.addBox({ ...P.aabb(mx, mz, 0.7, 0.7), top: 0.76 }, { sight: false });
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.02, 0.55, 18, 6, true), M.gold);
  M.gold.side = THREE.DoubleSide;
  const hp = horn.geometry.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const t = hp.getY(i) / 0.55 + 0.5;
    const k = 0.35 + t * t * 0.65;
    hp.setXYZ(i, hp.getX(i) * k + 0, hp.getY(i), hp.getZ(i) * k);
  }
  horn.geometry.computeVertexNormals();
  horn.position.set(mx - 0.05, 1.22, mz - 0.1);
  horn.rotation.set(-0.9, 0.4, 0, 'YXZ');
  group.add(horn);
  ctx.lootSpots.push(new THREE.Vector3(mx - 0.35, 0.77, mz + 0.3));
  for (let i = 0; i < 2; i++) P.chair(batch, M, mx + (i ? 1.05 : -1.05), 0, mz + 0.2, i ? -1.4 : 1.6);

  // ---- as janelas de baixo: vivas, menos uma
  const wins = [];
  for (const [ax, far, n] of side) for (let i = 1; i < W * 2 - 1; i += 2) {
    const t = (i + 0.5) * (cell / 2);
    const e = (far ? size : 0) + n * (maze.wallT / 2);
    wins.push(livingWindow(ctx, { x: ax ? e : t, z: ax ? t : e, nx: ax ? n : 0, nz: ax ? 0 : n }, { w: 1.15, h: 1.7, y: 1.55, frame: white }));
  }
  if (ctx.preview) return;
  // a janela de verdade: cortina branca que se mexe
  const cloth = new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.95, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  ctx.disposables.push(cloth);
  const cg = new THREE.PlaneGeometry(0.62, 1.75, 10, 14);
  ctx.disposables.push(cg);
  const curtain = new THREE.Mesh(cg, cloth);
  group.add(curtain);
  let exit = null;
  const setExit = (w) => {
    if (exit) exit.empty = false;
    exit = w;
    w.empty = true;
    curtain.position.set(w.at.x + w.mount.nx * 0.16, 1.5, w.at.z + w.mount.nz * 0.16);
    curtain.rotation.y = Math.atan2(w.mount.nx, w.mount.nz);
  };
  const farWins = () => wins.filter((w) => w !== exit && w.at.distanceTo(game.player.pos) > 12);
  setExit(wins[Math.floor(rng() * wins.length)]);
  ctx.addInteractable({
    get position() {
      return exit.at;
    },
    radius: 2.2,
    facing: 0.5,
    label: () => 'Passar pela janela vazia',
    enabled: () => !(level.windowRage > 0),
    action: (g) => {
      g.stats?.add('courtyard');
      g.world.transition('warehouse', { effect: 'noclip' });
    },
  });
  const f = new THREE.Vector3();
  let away = 0;
  let next = 26 + rng() * 14;
  let play = 0;
  let note = 0;
  let ni = 0;
  const WALTZ = [64, 0, 67, 71, 0, 71, 69, 0, 66, 67, 0, 0, 62, 0, 66, 69, 0, 69, 67, 0, 64, 66, 0, 0];
  ctx.onUpdate((dt, g) => {
    for (const m of up) m.uniforms.uTime.value += dt;
    const T = level.uTime.value;
    const p = cg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 1.75;
      const loose = 0.5 - y;
      p.setZ(i, Math.sin(T * 1.7 + p.getX(i) * 5 + y * 3) * 0.12 * loose + loose * (0.16 + Math.sin(T * 0.9) * 0.13));
    }
    p.needsUpdate = true;
    // muda de lugar se você der as costas por uns segundos, de longe
    const pl = g.player.pos;
    g.camera.getWorldDirection(f);
    const dx = exit.at.x - pl.x;
    const dz = exit.at.z - pl.z;
    const d = Math.hypot(dx, dz);
    away = d > 9 && (dx * f.x + dz * f.z) / d < 0.1 ? away + dt : 0;
    if (away > 5.5) {
      away = 0;
      const l = farWins();
      if (l.length) setExit(l[Math.floor(Math.random() * l.length)]);
    }
    // gramofone
    level.windowRage = play > 0 ? play : 0;
    if (play > 0) {
      play -= dt;
      note -= dt;
      if (note <= 0 && g.audio.ready) {
        note = 0.27;
        const m = WALTZ[ni++ % WALTZ.length];
        if (m) {
          const o2 = g.audio._out({ x: mx, y: 1.2, z: mz }, 6);
          g.audio._tone(o2, g.audio.ctx.currentTime, { type: 'triangle', freq: 440 * 2 ** ((m - 69) / 12) * (1 + Math.sin(T * 3) * 0.012), peak: 0.22, attack: 0.01, release: 0.42 });
        }
      }
      horn.scale.setScalar(1 + Math.sin(T * 11) * 0.03);
      const safe = Math.hypot(pl.x - c, pl.z - c) < R;
      if (!safe && !g.creative.god) {
        g.player.sanity = Math.max(0.02, g.player.sanity - dt * 0.035);
        g.postfx.uniforms.uSanity.value = Math.max(g.postfx.uniforms.uSanity.value, 0.6);
      }
      if (play <= 0) {
        next = MUSIC_EVERY[0] + Math.random() * (MUSIC_EVERY[1] - MUSIC_EVERY[0]);
        g.toast('A agulha chega ao fim. Os braços voltam para dentro.', 3);
      }
      return;
    }
    next -= dt;
    if (next > 0) return;
    play = MUSIC_FOR;
    g.audio.staticBurst();
    g.toast(g.flags.courtHint ? 'O gramofone! Para o círculo!' : 'O gramofone começa sozinho. Todas as cortinas se mexem. O círculo de madeira no centro: vá para dentro dele!', 5);
    g.flags.courtHint = true;
    g.flags.journalTips.add('Nível 188: quando a música tocar, fique dentro do círculo de bétula. A saída é a única janela sem ninguém, com a cortina se mexendo. Ela muda de lugar se você der as costas.');
  });
  setTimeout(() => game.toast('Centenas de janelas. Em todas há alguém. Quase todas.', 5), 2500);
  void height;
  void H;
}

/** O que faz da parede um prédio: frisos, calhas, venezianas, vasos, varais, hera. */
function facades(ctx, side, frames, { white, stone, size }) {
  const { batch, M, rng, group, level, maze } = ctx;
  const { cell, W } = maze;
  const m4 = new THREE.Matrix4();
  // uma peça na parede: u ao longo dela, y altura, d para fora
  const wall = ([ax, far, n], u, y, d) => {
    const e = (far ? size : 0) + n * (maze.wallT / 2 + d);
    return { x: ax ? e : u, y, z: ax ? u : e, ry: ax ? (n * Math.PI) / 2 : n > 0 ? 0 : Math.PI };
  };
  const put = (geo, mat, s, u, y, d, sx, sy, sz, rx = 0, rz = 0) => {
    const q = wall(s, u, y, d);
    batch.add(geo, mat, P.xf(q.x, q.y, q.z, q.ry, sx, sy, sz, rx, rz));
  };
  const top = 1.9 + 6 * 2.6 + 1.35;
  for (const s of side) {
    for (let row = 1; row < 7; row++) put(P.UNIT.box, white, s, size / 2, 1.9 + row * 2.6 - 1.32, 0.04, size, 0.1, 0.1);
    put(P.UNIT.box, stone, s, size / 2, 0.28, 0.03, size, 0.56, 0.08); // embasamento
    put(P.UNIT.box, white, s, size / 2, top, 0.16, size, 0.22, 0.4);
    for (let i = 0; i < W * 4; i++) put(P.UNIT.box, white, s, ((i + 0.5) * cell) / 4, top - 0.2, 0.1, 0.12, 0.2, 0.22);
    for (const k of [2, W - 2]) {
      const u = k * cell;
      put(P.UNIT.cyl, stone, s, u, top / 2, 0.11, 0.055, top, 0.055);
      put(P.UNIT.box, stone, s, u, top - 0.3, 0.14, 0.26, 0.3, 0.22);
      for (let y = 1; y < top; y += 2.6) put(P.UNIT.box, stone, s, u, y, 0.07, 0.19, 0.05, 0.14);
      put(P.UNIT.cyl, stone, s, u, 0.12, 0.2, 0.055, 0.28, 0.055, 0.9);
    }
  }
  // por janela: veneziana, vaso, toalha no peitoril
  const teal = new THREE.MeshStandardMaterial({ color: 0x7d968c, roughness: 0.85 });
  const clay = new THREE.MeshStandardMaterial({ color: 0xa8674a, roughness: 0.95 });
  const leaf = new THREE.MeshStandardMaterial({ color: 0x5f7a4a, roughness: 0.85, side: THREE.DoubleSide });
  ctx.disposables.push(teal, clay, leaf);
  const pot = join([[new THREE.LatheGeometry([[0, 0], [0.08, 0], [0.11, 0.16], [0.125, 0.165], [0.125, 0.2], [0, 0.18]].map(([a, b]) => new THREE.Vector2(a, b)), 14)]]);
  const plant = fronds(12, 14, 0.34, 0.03);
  const shutter = join([[new THREE.BoxGeometry(0.5, 1.5, 0.035)], ...Array.from({ length: 11 }, (_, i) => [new THREE.BoxGeometry(0.4, 0.05, 0.03), P.xf(0, -0.62 + i * 0.124, 0.025, 0, 1, 1, 1, 0.5)])]);
  ctx.disposables.push(pot, plant, shutter);
  const v = new THREE.Vector3();
  const local = (f, x, y, z, ry = 0, s = 1) => m4.copy(f).multiply(new THREE.Matrix4().makeScale(1, 1 / 1.5, 1)).multiply(P.xf(x, y, z, ry, s, s, s)).clone();
  frames.forEach((f) => {
    const r = rng();
    if (r < 0.2) for (const s of [-1, 1]) batch.add(shutter, teal, local(f, s * 0.82, 0, 0.05 + 0.03, s * -0.12));
    else if (r < 0.36) for (let i = 0; i < 1 + rng() * 2.5; i++) {
      const x = -0.35 + i * 0.34;
      batch.add(pot, clay, local(f, x, -0.78, 0.17));
      batch.add(plant, leaf, local(f, x, -0.6, 0.17, rng() * 6, 0.8 + rng() * 0.5));
    }
  });
  // varais: roupa de quem? balança mesmo sem vento
  const wash = [0xf4f1e8, 0x6f8fa8, 0xc9975f, 0x7f9a78, 0xa83a3a].map((color) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = level.uTime;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>
        float sw = uv.y * uv.y; // uv.y = distância até o varal
        transformed.x += sin(uTime * 1.3 + position.x * 0.9 + position.z * 1.7) * 0.1 * sw;
        transformed.z += cos(uTime * 1.1 + position.z * 0.8 + position.x * 1.5 + uv.y * 3.0) * 0.12 * sw;`);
    };
    m.customProgramCacheKey = () => 'wash';
    return m;
  });
  ctx.disposables.push(...wash);
  const hang = (g) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i), -p.getY(i));
    return join([[g]]);
  };
  const shape = (pts) => {
    const s = new THREE.Shape();
    pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y));
    return hang(new THREE.ShapeGeometry(s));
  };
  const sheet = (w, h) => hang(new THREE.PlaneGeometry(w, h, 5, 6).translate(0, -h / 2, 0));
  const clothes = [
    [sheet(1.1, 1.0), 1.2],
    [sheet(0.42, 0.66), 0.55],
    [shape([[-0.18, 0], [-0.4, -0.26], [-0.29, -0.36], [-0.2, -0.26], [-0.2, -0.66], [0.2, -0.66], [0.2, -0.26], [0.29, -0.36], [0.4, -0.26], [0.18, 0]]), 0.85],
    [shape([[-0.17, 0], [-0.21, -0.85], [-0.05, -0.85], [0, -0.24], [0.05, -0.85], [0.21, -0.85], [0.17, 0]]), 0.5],
    [shape([[-0.05, 0], [-0.05, -0.24], [-0.15, -0.3], [-0.12, -0.36], [0.05, -0.33], [0.05, 0]]), 0.24],
  ];
  ctx.disposables.push(...clothes.map((c) => c[0]));
  for (let i = 0; i < 11; i++) {
    const s = side[i % 4];
    const row = 1 + Math.floor(rng() * 4);
    const a = (1 + Math.floor(rng() * (W * 2 - 6)) + 0.5) * (cell / 2);
    const b = a + cell * (rng() < 0.5 ? 1 : 1.5);
    const y = 1.9 + row * 2.6 - 0.62;
    const p0 = wall(s, a, y, 0.55);
    const p1 = wall(s, b, y, 0.55);
    P.cableSag(batch, M.string, v.set(p0.x, y, p0.z).clone(), v.set(p1.x, y, p1.z).clone(), 0.1, 0.006);
    for (const u of [a, b]) put(P.UNIT.cylLow, M.darkMetal, s, u, y, 0.28, 0.012, 0.56, 0.012, Math.PI / 2);
    for (let u = a + 0.45; u < b - 0.4; ) {
      const [g, w] = clothes[Math.floor(rng() * clothes.length)];
      u += w / 2;
      if (u > b - 0.35) break;
      const t = (u - a) / (b - a);
      put(g, wash[rng() < 0.07 ? 4 : Math.floor(rng() * 4)], s, u, y - 4 * 0.1 * t * (1 - t), 0.55, 1, 1, 1);
      for (const e of [-0.12, 0.12]) put(P.UNIT.box, M.chairWood, s, u + e, y - 4 * 0.1 * t * (1 - t), 0.55, 0.015, 0.07, 0.02);
      u += w / 2 + 0.12;
    }
  }
  // hera que sobe por um canto
  const ivy = leafMaterial(0x8b9a6a);
  ctx.disposables.push(ivy);
  const N = 1100;
  const cards = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), ivy, N);
  const o = new THREE.Object3D();
  const tint = new THREE.Color();
  // dez ramos, cada um sobe torto até onde deu; embaixo eles se juntam numa moita
  const vines = Array.from({ length: 10 }, (_, i) => ({ s: side[i % 2 ? 0 : 2], u: 0.4 + rng() * 7, h: 2.5 + rng() ** 1.6 * 11, k: rng() * 9, w: 0.25 + rng() * 0.45 }));
  for (let i = 0; i < N; i++) {
    const b0 = vines[i % 10];
    const h = rng() ** 1.25 * b0.h;
    const u = b0.u + Math.sin(h * 0.6 + b0.k) * 0.8 + Math.sin(h * 1.9 + b0.k * 2) * 0.3 + (rng() - 0.5) * (b0.w + 1.6 * Math.max(0, 1 - h / 2));
    const q = wall(b0.s, Math.max(0.25, u), h, 0.06 + rng() * 0.1);
    o.position.set(q.x, q.y, q.z);
    o.rotation.set((rng() - 0.5) * 0.5, q.ry + (rng() - 0.5) * 0.7, rng() * 6);
    o.scale.setScalar(0.4 + rng() * 0.45);
    o.updateMatrix();
    cards.setMatrixAt(i, o.matrix);
    const b = 0.6 + rng() * 0.6;
    cards.setColorAt(i, tint.setRGB(b, b, b * 0.9));
  }
  cards.computeBoundingSphere();
  cards.receiveShadow = true;
  group.add(cards);
}
