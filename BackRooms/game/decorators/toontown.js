// =============================================================================
// game/decorators/toontown.js — Nível 94 — Movimento
// Uma cidade de desenho animado dos anos 30, em preto, branco e sépia. As casas
// respiram, as flores dançam, a música sai dos postes. De dia, as Animações
// acenam. O sino toca, a música para, e à noite elas procuram quem não é desenho.
//   level.night  0 = dia … 1 = noite (traits.js: nightOnly; loop passa ctx.night)
//   Dentro do cinema não entra ninguém: é o abrigo da noite.
// =============================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as P from '../props/index.js';
import { makeCanvas, ctx2d, mulberry32, toTexture } from '../../engine/textures/util.js';
import { skyDome } from './wheat.js';

const DAY = 105;
const NIGHT = 80;
const FPS = 10; // tudo se mexe "de dois em dois quadros"
const GRAY = [0xe8e2d2, 0xcac3b2, 0xa9a293, 0x857e70, 0x5e584d, 0x38342d];

function hatch(seed, base = '#cfc8b6') {
  const c = makeCanvas(256, 256);
  const k = ctx2d(c);
  const r = mulberry32(seed);
  k.fillStyle = base;
  k.fillRect(0, 0, 256, 256);
  k.strokeStyle = 'rgba(40,34,26,0.22)';
  k.lineWidth = 1.2;
  for (let i = 0; i < 90; i++) {
    const x = r() * 256;
    const y = r() * 256;
    k.beginPath();
    k.moveTo(x, y);
    k.lineTo(x + 18 + r() * 20, y - 16 - r() * 14);
    k.stroke();
  }
  return toTexture(c, { srgb: true });
}

export function decorateToontown(ctx) {
  const { maze, rng, batch, M, level, group, game } = ctx;
  const { W, H, cell } = maze;
  const sky = skyDome(ctx, { top: 0x9a9382, low: 0xe2dac4, cloud: 0.35, speed: 0.01 });
  const tex = hatch(94);
  const mats = GRAY.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, map: tex }));
  const ink = new THREE.MeshStandardMaterial({ color: 0x14120f, roughness: 0.7 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf2ecdc, roughness: 0.7 });
  const lit = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.23, 0.2) }); // janelas: acendem à noite
  const toon = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.88 }); // peças fundidas
  const solid = [...mats, ink, white];
  ctx.disposables.push(tex, ...solid, lit, toon);
  const live = (o) => ((o.userData.live = true), o);
  const pair = (geo, d) => mergeGeometries([geo.clone().translate(-d, 0, 0), geo.translate(d, 0, 0)]);
  const movers = []; // { o, f(t) } atualizados a 10 quadros por segundo
  const chimneys = [];
  const isStreet = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !maze.solid[y * W + x];
  const mesh = (geo, mat, x, y, z, parent) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  // ---- casas tortas com cara
  const house = (x, z, ry, w, h) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    group.add(g);
    const body = new THREE.BoxGeometry(w, h, w * 0.9, 6, 8, 6);
    const p = body.attributes.position;
    for (let i = 0; i < p.count; i++) {
      // parede barriguda e topo torto
      const t = p.getY(i) / h + 0.5;
      const b = 1 + Math.sin(t * Math.PI) * 0.14 - t * 0.1;
      p.setXYZ(i, p.getX(i) * b + (t - 0.5) * 0.35, p.getY(i), p.getZ(i) * b);
    }
    body.computeVertexNormals();
    const wall = mats[Math.floor(rng() * 3)];
    mesh(body, wall, 0, h / 2, 0, g);
    const roof = mesh(new THREE.ConeGeometry(w * 0.86, h * 0.62, 4, 4), mats[4], 0.18, h + h * 0.3, 0, g);
    roof.rotation.y = Math.PI / 4;
    const rp = roof.geometry.attributes.position;
    for (let i = 0; i < rp.count; i++) rp.setX(i, rp.getX(i) + Math.max(0, rp.getY(i) / (h * 0.62) + 0.1) ** 2 * 0.6);
    const front = w * 0.46;
    const face = w * 0.492 + 0.03; // à frente da barriga da parede
    // olhos = janelas, boca = porta
    const e = live(mesh(pair(new THREE.CircleGeometry(w * 0.115, 22), w * 0.23), lit, 0, h * 0.64, face, g));
    const rim = live(mesh(pair(new THREE.RingGeometry(w * 0.115, w * 0.145, 22), w * 0.23), ink, 0, h * 0.64, face + 0.005, g));
    const pu = live(mesh(pair(new THREE.CircleGeometry(w * 0.045, 16), w * 0.23), ink, 0, h * 0.62, face + 0.015, g));
    // sobrancelhas: de dia caídas para fora; à noite o traço vira do avesso e a casa fica brava
    const bg = new THREE.CapsuleGeometry(w * 0.018, w * 0.2, 3, 8).rotateZ(Math.PI / 2);
    const brow = live(mesh(mergeGeometries([bg.clone().rotateZ(0.2).translate(-w * 0.23, 0, 0), bg.clone().rotateZ(-0.2).translate(w * 0.23, 0, 0)]), ink, 0, h * 0.64 + w * 0.23, face + 0.01, g));
    for (const o of [e, rim, pu, brow]) o.castShadow = false;
    e.scale.y = rim.scale.y = 1.35;
    movers.push({ x, z, f: (t, n, look) => {
      pu.position.x = Math.max(-1, Math.min(1, look(g))) * w * 0.05;
      const blink = Math.sin(t * 0.9 + x) > 0.985;
      e.scale.y = rim.scale.y = blink ? 0.12 : 1.35 - n * 0.35;
      brow.scale.y = 1 - n * 3.2 || 0.01;
      brow.position.y = h * 0.64 + w * (0.23 - n * 0.08) + Math.max(0, Math.sin(t * 0.37 + z)) * 0.12 * (1 - n);
    } });
    const door = mesh(new THREE.CapsuleGeometry(w * 0.12, h * 0.2, 4, 16), ink, 0, h * 0.18, front - 0.02, g);
    door.scale.z = 0.35;
    mesh(new THREE.SphereGeometry(0.05, 10, 8), white, w * 0.06, h * 0.18, front + 0.08, g);
    // degraus, moldura da porta, telhas em camadas, jardineira
    for (let i = 0; i < 2; i++) mesh(new THREE.CylinderGeometry(w * (0.2 - i * 0.04), w * (0.21 - i * 0.04), 0.12, 18, 1, false, -Math.PI / 2, Math.PI), mats[1 + i], 0, 0.06 + i * 0.12, front - 0.02, g);
    for (let i = 1; i < 5; i++) {
      const u = i / 5;
      const s = (1 - u) * w * 0.86 * 1.02;
      const lay = mesh(new THREE.CylinderGeometry(s * 0.97, s * 1.03, 0.07, 4), mats[5], 0.18 + Math.max(0, u - 0.4) ** 2 * 0.6, h + h * 0.3 - h * 0.31 + u * h * 0.62, 0, g);
      lay.rotation.y = Math.PI / 4;
    }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) mesh(new THREE.SphereGeometry(0.13, 9, 7), i % 2 ? white : mats[3], s * w * 0.31 + (i - 1) * 0.18, 0.13, front + 0.18, g);
    // chaminé torta que solta fumaça em anéis
    mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.9, 10), mats[3], w * 0.3, h * 1.25, 0, g).rotation.z = -0.14;
    mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 16).rotateX(Math.PI / 2), ink, w * 0.3 + 0.07, h * 1.25 + 0.45, 0, g);
    const cp = new THREE.Vector3(w * 0.3 + 0.08, h * 1.25 + 0.5, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
    chimneys.push({ x: x + cp.x, y: cp.y, z: z + cp.z, k: rng() * 6 });
    P.fuse(g, toon, solid);
    const k = rng() * 6;
    movers.push({ x, z, f: (t) => {
      const b = 1 + Math.sin(t * 3 + k) * 0.03;
      g.scale.set(1 / b, b, 1 / b);
    } });
    ctx.addBox(P.aabb(x, z, w * 0.52, w * 0.5));
  };
  let cinema = null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!maze.solid[y * W + x]) continue;
    const cc = ctx.cellCenter(x, y);
    const dirs = [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]].filter(([dx, dy]) => isStreet(x + dx, y + dy));
    const [dx, dy, ry] = dirs[Math.floor(rng() * dirs.length)] || [0, 1, 0];
    if (!cinema && dirs.length && ctx.dist[(y + dy) * W + x + dx] > 3) {
      cinema = { x: cc.x, z: cc.z, ry, dx, dy };
      buildCinema(ctx, cinema, { mats, ink, white, lit, mesh, fuse: (g) => P.fuse(g, toon, solid) });
      continue;
    }
    house(cc.x, cc.z, ry, cell * (0.5 + rng() * 0.12), 3.2 + rng() * 1.7);
    if (dirs.length && rng() < 0.62) fence(ctx, cc.x, cc.z, ry, cell, white, ink);
  }

  // ---- ruas: postes-alto-falante, flores que dançam, cercas, carros, colinas
  const speakers = [];
  let cars = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isStreet(x, y)) continue;
    const cc = ctx.cellCenter(x, y);
    if (x % 3 === 0 && y % 3 === 0 && !ctx.isReserved(x, y)) {
      const q = ctx.corner(x, y, Math.floor(rng() * 4), 0.8);
      const g = new THREE.Group();
      g.position.set(q.x, 0, q.z);
      group.add(g);
      mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.4, 10), ink, 0, 1.7, 0, g);
      for (const a of [0, 2.1, 4.2]) {
        const horn = mesh(new THREE.CylinderGeometry(0.28, 0.05, 0.5, 14, 1, true).rotateX(Math.PI / 2), mats[2], Math.sin(a) * 0.32, 3.3, Math.cos(a) * 0.32, g);
        horn.rotation.y = a;
        horn.material.side = THREE.DoubleSide;
        movers.push({ x: q.x, z: q.z, f: (t, n) => horn.scale.setScalar(1 + (1 - n) * Math.max(0, Math.sin(t * 8.4 + a)) * 0.2) });
      }
      ctx.addBox(P.aabb(q.x, q.z, 0.14, 0.14), { sight: false });
      speakers.push(q);
      ctx.addFixture({ x: q.x, y: 3.5, z: q.z, ly: 3.2, style: 'none', type: 'normal', color: 0xfff0d0, intensityMul: 0.7 });
    }
    // canteiro com flores de rosto
    for (let i = 0; i < 3; i++) {
      if (rng() > 0.2) continue;
      const q = ctx.corner(x, y, Math.floor(rng() * 4), 0.5 + rng() * 0.5);
      if (ctx.collision.overlaps(q.x, q.z, 0.2)) continue;
      const g = new THREE.Group();
      g.position.set(q.x, 0, q.z);
      group.add(g);
      const hgt = 0.5 + rng() * 0.45;
      mesh(new THREE.CylinderGeometry(0.02, 0.025, hgt, 6), ink, 0, hgt / 2, 0, g);
      const f = live(new THREE.Group());
      f.position.y = hgt;
      g.add(f);
      for (let j = 0; j < 6; j++) mesh(new THREE.SphereGeometry(0.075, 10, 8), white, Math.cos(j * 1.047) * 0.11, Math.sin(j * 1.047) * 0.11, 0, f).scale.z = 0.4;
      mesh(new THREE.SphereGeometry(0.085, 14, 10), mats[3], 0, 0, 0.02, f).scale.z = 0.6;
      for (const s of [-1, 1]) mesh(new THREE.CircleGeometry(0.016, 8), ink, s * 0.03, 0.018, 0.075, f);
      P.fuse(f, toon, solid);
      const a = rng() * 6;
      movers.push({ x: q.x, z: q.z, f: (t, n, look) => {
        const d = 1 - n;
        g.rotation.z = Math.sin(t * 4.2 + a) * 0.35 * d + n * 0.5; // à noite murcham
        g.scale.y = 1 + Math.sin(t * 8.4 + a) * 0.14 * d - n * 0.25;
        f.rotation.y = look(g) * 0.8;
      } });
    }
    // árvore-pirulito que balança no compasso
    if (rng() < 0.17 && !ctx.isReserved(x, y)) {
      const q = ctx.corner(x, y, Math.floor(rng() * 4), 0.9);
      if (!ctx.collision.overlaps(q.x, q.z, 0.35)) {
        const g = live(new THREE.Group());
        g.position.set(q.x, 0, q.z);
        g.rotation.y = rng() * 6;
        group.add(g);
        const s = 0.8 + rng() * 0.5;
        mesh(new THREE.CylinderGeometry(0.07 * s, 0.16 * s, 1.5 * s, 9, 3), ink, 0, 0.75 * s, 0, g);
        for (let i = 0; i < 4; i++) mesh(new THREE.SphereGeometry((0.62 - i * 0.1) * s, 16, 11), mats[2 + (i % 2)], Math.sin(i * 2.3) * 0.24 * s, (1.65 + i * 0.36) * s, Math.cos(i * 2.3) * 0.2 * s, g);
        P.fuse(g, toon, solid);
        const a = rng() * 6;
        const y0 = g.rotation.y;
        movers.push({ x: q.x, z: q.z, f: (t, n) => {
          const d = 1 - n;
          g.rotation.set(Math.sin(t * 2.1 + a) * 0.05, y0, Math.sin(t * 4.2 + a) * 0.11 * d);
          const b = 1 + Math.sin(t * 8.4 + a) * 0.05 * d;
          g.scale.set(1 / b, b, 1 / b);
        } });
        ctx.addBox(P.aabb(q.x, q.z, 0.15, 0.15), { sight: false });
      }
    }
    if (cars < 5 && rng() < 0.05 && !ctx.isReserved(x, y)) {
      cars++;
      toonCar(ctx, cc.x + cell * 0.2, cc.z, rng() < 0.5 ? 0 : Math.PI / 2, { mats, ink, white, mesh, movers, k: rng() * 6, live, fuse: (g) => P.fuse(g, toon, solid) });
    }
  }
  // colinas redondas em volta (só vista)
  const hill = new THREE.MeshStandardMaterial({ color: 0x9c9584, roughness: 1 });
  ctx.disposables.push(hill);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 6.283;
    const r = 9 + (i % 4) * 3;
    // em volta do quadrado do mapa, com o raio inteiro para fora dele
    const R = (W * cell * 0.5 + r + 2 + (i % 3) * 7) / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    const m = mesh(new THREE.SphereGeometry(r, 20, 12), hill, W * cell * 0.5 + Math.cos(a) * R, -3.5, H * cell * 0.5 + Math.sin(a) * R, group);
    m.scale.y = 0.85;
    m.castShadow = false;
  }

  const actors = skyActors(ctx);
  // anéis de fumaça das chaminés mais próximas
  const smoke = new THREE.InstancedMesh(new THREE.TorusGeometry(0.2, 0.06, 7, 16).rotateX(Math.PI / 2), white, 60);
  smoke.frustumCulled = false;
  smoke.count = 0;
  group.add(smoke);
  const so = new THREE.Object3D();
  const puff = (t, p) => {
    let k = 0;
    for (const c of chimneys) {
      if (k > 57 || (c.x - p.x) ** 2 + (c.z - p.z) ** 2 > 1000) continue;
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.22 + c.k + i / 3) % 1;
        const s = (0.55 + u * 1.7) * Math.min(1, (1 - u) * 2.6);
        so.position.set(c.x + Math.sin(u * 5 + c.k) * 0.25, c.y + u * 2.6, c.z);
        so.rotation.set(Math.sin(u * 7) * 0.25, 0, Math.cos(u * 6) * 0.25);
        so.scale.setScalar(Math.max(0.001, s));
        so.updateMatrix();
        smoke.setMatrixAt(k++, so.matrix);
      }
    }
    smoke.count = k;
    smoke.instanceMatrix.needsUpdate = true;
  };

  // ---- o relógio do mundo: dia ↔ noite
  level.night = 0;
  if (ctx.preview) return;
  let clock = 25; // começa com o dia andando
  let acc = 0;
  let t10 = 0;
  let bell = false;
  let tune = 0;
  let beat = 0;
  const NOTES = [60, 64, 67, 72, 71, 67, 64, 0, 62, 65, 69, 74, 72, 69, 65, 0, 60, 64, 67, 72, 76, 72, 67, 64, 65, 62, 59, 62, 60, 0, 60, 0];
  const v = new THREE.Vector3();
  ctx.onUpdate((dt, g) => {
    clock += dt;
    const T = clock % (DAY + NIGHT);
    const dusk = T > DAY - 6 ? Math.min(1, (T - (DAY - 6)) / 8) : 0;
    const dawn = T > DAY + NIGHT - 6 ? (T - (DAY + NIGHT - 6)) / 6 : 0;
    const n = (level.night = Math.max(0, dusk - dawn));
    if (T > DAY - 8 && !bell) {
      bell = true;
      g.audio.townBell(true);
      g.toast(g.flags.toonHint ? 'O sino. Está escurecendo.' : 'Um sino. A música desafina e para. Saia da rua: o cinema está aberto.', 5);
      g.flags.toonHint = true;
      g.flags.journalTips.add('Nível 94: de dia as Animações são mansas. Quando o sino toca, vá para o cinema (a fachada com a tela acesa) e espere o dia.');
    }
    if (T < 10 && bell) {
      bell = false;
      g.audio.townBell(false);
      g.toast('Amanheceu. A música volta como se nada tivesse acontecido.', 4);
      g.stats?.add('toonNights');
    }
    // a cidade escurece: humor aplicado por cima da atmosfera do bioma
    g.atmosphere.mood('noite', n, { fog: 0x0a0906, sky: 0x4a463c, ground: 0x0c0a08, hemi: 0.28, density: 1.7 });
    sky.uniforms.uTint.value.setScalar(1 - n * 0.93);
    lit.color.setRGB(0.25 + n * 2, 0.23 + n * 1.6, 0.2 + n * 0.9);
    // música dos postes
    beat -= dt;
    if (beat <= 0 && g.audio.ready && n < 0.9) {
      beat = 0.21 + n * 0.25;
      const m = NOTES[tune++ % NOTES.length];
      let near = speakers[0];
      for (const s of speakers) if (Math.hypot(s.x - g.player.pos.x, s.z - g.player.pos.z) < Math.hypot(near.x - g.player.pos.x, near.z - g.player.pos.z)) near = s;
      if (m && near) {
        const o = g.audio._out({ x: near.x, y: 3, z: near.z }, 5);
        const f = 440 * 2 ** ((m - 69) / 12) * (1 - n * 0.35 + Math.sin(tune) * n * 0.05);
        g.audio._tone(o, g.audio.ctx.currentTime, { type: 'triangle', freq: f, peak: 0.09, attack: 0.006, release: 0.2 });
        if (tune % 4 === 1) g.audio._tone(o, g.audio.ctx.currentTime, { type: 'square', freq: f / 4, peak: 0.035, attack: 0.004, release: 0.12 });
      }
    }
    actors.follow(g.camera.position, n);
    acc += dt;
    if (acc < 1 / FPS) return;
    acc = 0;
    t10 += 1 / FPS;
    const p = g.player.pos;
    actors.tick(t10, n);
    puff(t10, p);
    const look = (o) => {
      o.worldToLocal(v.set(p.x, 1.6, p.z));
      return Math.atan2(v.x, Math.max(0.3, v.z)) / 1.2;
    };
    for (const m of movers) if ((m.x - p.x) ** 2 + (m.z - p.z) ** 2 < 1100) m.f(t10, n, look);
  });
  if (!game.flags.toonIntro) {
    game.flags.toonIntro = true;
    setTimeout(() => game.toast('As casas piscam para você. Uma flor dança. Está tudo bem, enquanto for dia.', 5), 2500);
  }
  void batch;
  void M;
}

/** Cerquinha de ripas na frente da casa, com o vão do portão. */
function fence(ctx, x, z, ry, cell, white, ink) {
  const { batch, rng } = ctx;
  const p = batch.at(x, 0, z, ry);
  const front = cell * 0.44;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const u = s * (0.85 + i * 0.29);
      const h = 0.62 + Math.sin(i * 1.7 + x) * 0.06;
      p.part(P.UNIT.box, white, u, h / 2, front, 0.13, h, 0.035, 0, 0, (rng() - 0.5) * 0.14);
      p.part(P.UNIT.cylLow, white, u, h, front, 0.075, 0.035, 0.09, Math.PI / 6, Math.PI / 2);
    }
    for (const y of [0.22, 0.48]) p.part(P.UNIT.box, white, s * 1.86, y, front - 0.03, 2.2, 0.06, 0.025, 0, 0, (rng() - 0.5) * 0.03);
    p.part(P.UNIT.cyl, ink, s * 0.62, 0.42, front, 0.055, 0.84, 0.055);
    p.part(P.UNIT.sphere, white, s * 0.62, 0.9, front, 0.1, 0.1, 0.1);
    const a = new THREE.Vector3(s * 1.75, 0, front).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry);
    ctx.addBox({ ...P.rotAabb(x + a.x, z + a.z, 2.35, 0.1, ry), top: 0.7 }, { sight: false });
  }
}

/** Sol com cara (de dia), lua que não gosta de você (à noite) e nuvens de algodão. */
function skyActors(ctx) {
  const { group, level } = ctx;
  const INK = '#1a1712';
  const paint = (S, fn) => {
    const c = makeCanvas(S, S);
    const k = ctx2d(c);
    k.lineCap = k.lineJoin = 'round';
    fn(k, S);
    const t = toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
    const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false });
    // no fundo de tudo: qualquer coisa do cenário passa na frente
    m.onBeforeCompile = (sh) => (sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z = gl_Position.w;'));
    m.customProgramCacheKey = () => 'toonsky';
    ctx.disposables.push(t, m);
    return m;
  };
  const eye = (k, x, y, w, h, cut) => {
    k.fillStyle = INK;
    k.beginPath();
    k.ellipse(x, y, w, h, 0, 0, 7);
    k.fill();
    k.fillStyle = cut; // a fatia que falta, como nos desenhos de 1930
    k.beginPath();
    k.moveTo(x, y);
    k.arc(x, y, h * 1.2, -1.2, -0.45);
    k.fill();
  };
  const sun = paint(512, (k) => {
    const g = k.createRadialGradient(220, 200, 20, 256, 256, 150);
    g.addColorStop(0, '#fffdf2');
    g.addColorStop(1, '#e9dfc2');
    k.fillStyle = g;
    k.strokeStyle = INK;
    k.lineWidth = 11;
    k.beginPath();
    k.arc(256, 256, 140, 0, 7);
    k.fill();
    k.stroke();
    eye(k, 212, 222, 19, 36, '#f6efd9');
    eye(k, 300, 222, 19, 36, '#f6efd9');
    k.beginPath();
    k.moveTo(178, 288);
    k.quadraticCurveTo(256, 390, 334, 288);
    k.closePath();
    k.fillStyle = INK;
    k.fill();
    k.fillStyle = '#b9ae95';
    k.beginPath();
    k.ellipse(256, 332, 34, 17, 0, 0, 7);
    k.fill();
    k.lineWidth = 7;
    for (const s of [-1, 1]) (k.beginPath(), k.arc(256 + s * 84, 286, 16, s > 0 ? 3.6 : 4.4, s > 0 ? 5.1 : 5.9), k.stroke());
  });
  const rays = paint(512, (k) => {
    k.translate(256, 256);
    for (let i = 0; i < 16; i++) {
      k.rotate(6.283 / 16);
      k.fillStyle = '#f3ead0';
      k.strokeStyle = INK;
      k.lineWidth = 8;
      k.beginPath();
      k.moveTo(-20, -158);
      k.lineTo(0, i % 2 ? -205 : -242);
      k.lineTo(20, -158);
      k.closePath();
      k.fill();
      k.stroke();
    }
  });
  const moon = paint(512, (k) => {
    k.fillStyle = '#cfc8b4';
    k.strokeStyle = '#000';
    k.lineWidth = 11;
    k.beginPath();
    k.arc(256, 256, 165, 0, 7);
    k.fill();
    k.stroke();
    k.fillStyle = 'rgba(80,72,58,0.4)';
    for (const [x, y, r] of [[160, 170, 26], [356, 150, 18], [370, 330, 30], [150, 330, 16], [250, 130, 14]]) (k.beginPath(), k.arc(x, y, r, 0, 7), k.fill());
    eye(k, 206, 232, 24, 32, '#e8e2d0');
    eye(k, 310, 232, 24, 32, '#e8e2d0');
    k.lineWidth = 17;
    k.beginPath();
    k.moveTo(160, 172);
    k.lineTo(236, 206);
    k.moveTo(356, 172);
    k.lineTo(280, 206);
    k.stroke();
    k.beginPath();
    k.moveTo(150, 300);
    k.quadraticCurveTo(256, 356, 362, 300);
    k.quadraticCurveTo(256, 430, 150, 300);
    k.fillStyle = '#0c0a08';
    k.fill();
    k.fillStyle = '#efe8d4';
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9;
      const x = 162 + u * 188;
      const y = 303 + Math.sin(u * Math.PI) * 27;
      k.beginPath();
      k.moveTo(x - 10, y);
      k.lineTo(x + 10, y);
      k.lineTo(x, y + 9 + Math.sin(u * Math.PI) * 17);
      k.fill();
    }
  });
  const cloud = paint(512, (k) => {
    const B = [[130, 280, 62], [205, 235, 80], [300, 225, 88], [385, 270, 66], [255, 290, 74]];
    for (const [c, w] of [[INK, 9], ['#f4eedd', 0]]) {
      k.fillStyle = c;
      for (const [x, y, r] of B) (k.beginPath(), k.arc(x, y, r + w, 0, 7), k.fill());
      k.fillRect(118 - w, 290, 290 + w * 2, 52 + w);
    }
    k.strokeStyle = 'rgba(60,54,44,0.45)';
    k.lineWidth = 6;
    for (const [x, y, r] of B.slice(1, 4)) (k.beginPath(), k.arc(x - 6, y + 14, r * 0.62, 3.6, 5.2), k.stroke());
  });
  const rig = new THREE.Group();
  group.add(rig);
  const add = (mat, az, el, s, order) => {
    const m = new THREE.Mesh(P.UNIT.plane, mat);
    m.frustumCulled = false;
    m.renderOrder = order;
    m.scale.setScalar(s);
    const put = (a, e) => {
      m.position.set(Math.sin(a) * Math.cos(e) * 30, Math.sin(e) * 30, Math.cos(a) * Math.cos(e) * 30);
      m.lookAt(rig.position);
    };
    put(az, el);
    rig.add(m);
    return { m, put, az, el, s, mat };
  };
  const AZ = 0.7;
  const R = add(rays, AZ, 0.55, 15, -9);
  const S = add(sun, AZ, 0.55, 15, -8);
  const L = add(moon, AZ + 0.5, 0.5, 12, -8);
  const C = [0, 1.3, 2.5, 3.6, 4.9].map((a, i) => add(cloud, a, 0.22 + (i % 3) * 0.13, 8 + (i % 3) * 2.5, -7));
  L.m.visible = false;
  void level;
  const v = new THREE.Vector3();
  return {
    follow: (cam) => rig.position.copy(cam),
    // a dez quadros por segundo, como o resto da cidade
    tick(t, n) {
      const beat = Math.sin(t * 4.2) * 0.02 * (1 - n);
      const e = 0.55 - n * 1.1;
      S.m.visible = R.m.visible = n < 0.95;
      L.m.visible = n > 0.05;
      const face = (o, az, el, roll) => {
        o.m.position.set(Math.sin(az) * Math.cos(el) * 30, Math.sin(el) * 30, Math.cos(az) * Math.cos(el) * 30);
        o.m.lookAt(v.copy(rig.position));
        o.m.rotateZ(roll);
      };
      face(S, AZ, e, Math.sin(t * 1.05) * 0.08);
      face(R, AZ, e, t * 0.25);
      S.m.scale.setScalar(S.s * (1 + beat));
      R.m.scale.setScalar(R.s * (1 - beat * 2));
      face(L, AZ + 0.5, -0.5 + n, Math.sin(t * 0.4) * 0.05);
      C.forEach((c, i) => face(c, c.az + t * 0.006 * (1 + i * 0.2), c.el, 0));
      cloud.color.setScalar(1 - n * 0.82);
      cloud.opacity = 1 - n * 0.35;
    },
  };
}

function toonCar(ctx, x, z, ry, { mats, ink, white, mesh, movers, k, live, fuse }) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  ctx.group.add(g);
  const b = live(new THREE.Group());
  g.add(b);
  const body = mesh(new THREE.SphereGeometry(1, 22, 14), mats[1], 0, 0.75, 0, b);
  body.scale.set(0.75, 0.42, 1.5);
  const top = mesh(new THREE.SphereGeometry(0.7, 20, 14), mats[2], 0, 1.2, -0.2, b);
  top.scale.set(0.85, 0.75, 1);
  for (const s of [-1, 1]) {
    const e = mesh(new THREE.SphereGeometry(0.17, 14, 10), white, s * 0.36, 0.9, 1.25, b);
    mesh(new THREE.CircleGeometry(0.07, 12), ink, 0, 0, 0.175, e);
  }
  mesh(new THREE.TorusGeometry(0.34, 0.05, 8, 20, Math.PI).rotateX(Math.PI).rotateZ(0), ink, 0, 0.68, 1.42, b);
  for (const sx of [-1, 1]) for (const sz of [-0.85, 0.85]) mesh(new THREE.TorusGeometry(0.28, 0.12, 10, 18).rotateY(Math.PI / 2), ink, sx * 0.72, 0.38, sz, g);
  fuse(b);
  fuse(g);
  movers.push({ x, z, f: (t, n) => {
    const s = 1 + Math.sin(t * 8.4 + k) * 0.06 * (1 - n);
    b.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
  } });
  ctx.addBox({ ...P.rotAabb(x, z, 1.7, 3.1, ry), top: 1.1 }, { sight: false });
}

/** O cinema: três paredes, telhado, tela. Lá dentro você está escondido. */
function buildCinema(ctx, c, { mats, ink, white, lit, mesh, fuse }) {
  const { group, level, maze, game } = ctx;
  const S = maze.cell * 0.86;
  const h = 3.8;
  const g = new THREE.Group();
  g.position.set(c.x, 0, c.z);
  g.rotation.y = c.ry;
  group.add(g);
  const wall = (x, z, w, d) => {
    mesh(new THREE.BoxGeometry(w, h, d), mats[3], x, h / 2, z, g);
    const a = new THREE.Vector3(x, 0, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.ry);
    ctx.addBox({ ...P.rotAabb(c.x + a.x, c.z + a.z, w, d, c.ry) });
  };
  wall(0, -S / 2, S, 0.2);
  for (const s of [-1, 1]) {
    wall((s * S) / 2, 0, 0.2, S);
    wall(s * (S / 2 - (S - 1.5) / 4), S / 2, (S - 1.5) / 2, 0.2);
  }
  mesh(new THREE.BoxGeometry(S + 0.3, 0.2, S + 0.3), ink, 0, h, 0, g);
  // marquise com lâmpadas
  mesh(new THREE.BoxGeometry(S * 0.9, 0.7, 1), white, 0, 2.75, S / 2 + 0.5, g);
  const tex = marquee();
  const tm = new THREE.MeshBasicMaterial({ map: tex });
  ctx.disposables.push(tex, tm);
  mesh(new THREE.PlaneGeometry(S * 0.86, 0.6), tm, 0, 2.75, S / 2 + 1.01, g);
  for (let i = 0; i < 12; i++) mesh(new THREE.SphereGeometry(0.05, 8, 6), lit, -S * 0.42 + (i / 11) * S * 0.84, 2.36, S / 2 + 1, g);
  // tela: um filme de você andando
  const cv = makeCanvas(128, 96);
  const k = ctx2d(cv);
  const st = toTexture(cv, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  st.generateMipmaps = false;
  st.minFilter = THREE.LinearFilter;
  const sm = new THREE.MeshBasicMaterial({ map: st, color: new THREE.Color(1.3, 1.25, 1.1) });
  ctx.disposables.push(st, sm);
  mesh(new THREE.PlaneGeometry(S * 0.7, S * 0.5), sm, 0, 1.9, -S / 2 + 0.12, g);
  for (let r = 0; r < 2; r++) for (let i = -1; i <= 1; i++) {
    const s = mesh(new THREE.BoxGeometry(0.6, 0.45, 0.5), mats[4], i * 0.95, 0.24, 0.3 + r * 1.2, g);
    mesh(new THREE.BoxGeometry(0.6, 0.6, 0.12), mats[4], 0, 0.45, 0.28, s);
  }
  fuse(g);
  ctx.addFixture({ x: c.x, y: 2.4, z: c.z, ly: 2, style: 'none', type: 'flicker', color: 0xfff0d8, intensityMul: 0.6 });
  if (ctx.preview) return;
  level.shelterAt = (x, z) => {
    const a = new THREE.Vector3(x - c.x, 0, z - c.z).applyAxisAngle(new THREE.Vector3(0, 1, 0), -c.ry);
    return Math.abs(a.x) < S / 2 && Math.abs(a.z) < S / 2;
  };
  // porta de saída da cabine
  const door = new THREE.Vector3(S / 2 - 0.1, 0, -S * 0.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.ry);
  const nrm = new THREE.Vector3(-1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.ry);
  ctx.addPortal({ kind: 'door', style: 'party', label: '', mount: { x: c.x + door.x, z: c.z + door.z, nx: Math.round(nrm.x), nz: Math.round(nrm.z) }, target: 'suburbs', prompt: 'Sair pela cabine de projeção', route: true });
  let t = 0;
  let f = 0;
  ctx.onUpdate((dt, gm) => {
    t += dt;
    if (t < 0.1) return;
    t = 0;
    f++;
    if (Math.hypot(gm.player.pos.x - c.x, gm.player.pos.z - c.z) > 16) return;
    k.fillStyle = '#cfc6b0';
    k.fillRect(0, 0, 128, 96);
    k.fillStyle = '#5a5446';
    k.fillRect(0, 72, 128, 24);
    for (let i = 0; i < 4; i++) k.fillRect(((i * 40 - f * 3) % 160) + 140 * (((i * 40 - f * 3) % 160) < -20), 44, 22, 28);
    // o boneco: capuz amarelo vira cinza
    const b = Math.abs(Math.sin(f * 0.7)) * 4;
    k.fillStyle = '#1a1712';
    k.fillRect(58, 48 - b, 12, 18);
    k.beginPath();
    k.arc(64, 43 - b, 8, 0, 7);
    k.fill();
    k.lineWidth = 3;
    k.strokeStyle = '#1a1712';
    k.beginPath();
    k.moveTo(61, 65 - b);
    k.lineTo(61 + Math.sin(f * 0.7) * 8, 76);
    k.moveTo(67, 65 - b);
    k.lineTo(67 - Math.sin(f * 0.7) * 8, 76);
    k.stroke();
    if (f % 90 > 78) {
      // por um segundo ele olha para a plateia
      k.fillStyle = '#fff';
      k.fillRect(60, 40 - b, 3, 4);
      k.fillRect(66, 40 - b, 3, 4);
    }
    k.fillStyle = 'rgba(20,16,10,0.5)';
    for (let i = 0; i < 5; i++) k.fillRect(Math.random() * 128, 0, 1, 96);
    st.needsUpdate = true;
  });
  void game;
}

function marquee() {
  const c = makeCanvas(512, 90);
  const k = ctx2d(c);
  k.fillStyle = '#f2ecdc';
  k.fillRect(0, 0, 512, 90);
  k.fillStyle = '#14120f';
  k.textAlign = 'center';
  k.font = '900 38px Georgia, serif';
  k.fillText('CINE MOVIMENTO', 256, 42);
  k.font = 'italic 24px Georgia, serif';
  k.fillText('hoje: VOCÊ · sessão a noite toda', 256, 74);
  return toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
}
