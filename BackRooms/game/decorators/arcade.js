// =============================================================================
// game/decorators/arcade.js — Nível 40 — Pizzaria Roller Rockin'
// Fliperama dos anos 80 sem ninguém: carpete de planetas, luz negra, fileiras de
// máquinas ligadas, pista de boliche, mesas de pizza, balcão de prêmios com o Pat.
// "Os Clientes" jogam sem aparecer: máquina com o banquinho puxado está ocupada, e
// quem mete a mão nela acorda no chão horas depois. As livres dá para jogar.
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { makeCanvas, ctx2d, toTexture } from '../../engine/textures/util.js';
import { GAMES, cabinetKit, booth, dinerTable, pendant, jukebox, bowlingPin, discoBall, airHockey, stool } from '../props/arcade-props.js';
import { addReflections } from '../reflections.js';
import { neon } from './city.js';
import { openCabinet, makePat } from '../arcade.js';
import { hurt } from '../traps.js';
import { FULL, getEdge } from '../../engine/maze.js';

export function decorateArcade(ctx) {
  const { maze, rng, batch, M, level, game } = ctx;
  const kit = cabinetKit(ctx);
  const uv = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.2, 2.6), fog: false });
  ctx.disposables.push(uv);
  const n = GAMES.length;
  let free = 0;
  const cabinet = (x, z, ry, kind = Math.floor(rng() * n)) => {
    if (!ctx.fits(P.rotAabb(x, z, 0.7, 0.75, ry))) return;
    const p = batch.at(x, 0, z, ry);
    kit.place(p, kind, M);
    ctx.addBox({ ...P.rotAabb(x, z, 0.7, 0.75, ry) });
    const fx = Math.sin(ry);
    const fz = Math.cos(ry);
    const busy = rng() < 0.42 && ctx.fits(P.aabb(x + fx * 0.85, z + fz * 0.85, 0.17, 0.17));
    if (busy) {
      // banquinho puxado: tem alguém jogando
      const sx = x + fx * 0.85;
      const sz = z + fz * 0.85;
      ctx.addBox({ ...stool(batch, M, sx, sz, M.balloons[kind % 5]), top: 0.66 }, { sight: false });
    }
    if (ctx.preview) return;
    const at = new THREE.Vector3(x + fx * 0.3, 1.2, z + fz * 0.3);
    if (!busy) free++;
    ctx.addInteractable({
      position: at,
      radius: 1.9,
      facing: 0.6,
      label: () => (busy ? `${GAMES[kind][0]} (os botões estão se mexendo)` : `Jogar ${GAMES[kind][0]}`),
      action: (g2) => {
        if (!busy) {
          g2.audio.arcadeBlip(at, kind);
          return openCabinet(g2);
        }
        faint(ctx, g2);
      },
    });
    if (busy) machineBusy(ctx, at, kind);
  };

  // ---- boliche, balcão e salão: um retângulo livre para cada (as salas do labirinto se sobrepõem)
  const rooms = [...maze.rooms].sort((a, b) => b.w * b.h - a.w * a.h);
  const plot = (sizes, ok = () => true) => {
    for (const [w, h] of sizes) {
      const list = [];
      for (const r of rooms) for (let y = r.y0; y + h <= r.y0 + r.h; y++) for (let x = r.x0; x + w <= r.x0 + r.w; x++) {
        const q = { x0: x, y0: y, w, h };
        let free = true;
        for (let j = 0; j < h && free; j++) for (let i = 0; i < w && free; i++) free = !ctx.isReserved(x + i, y + j) && !ctx.isSealed(x + i, y + j);
        if (free && ok(q)) list.push(q);
      }
      if (!list.length) continue;
      const q = list[Math.floor(rng() * list.length)];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) ctx.reserve(q.x0 + i, q.y0 + j);
      return q;
    }
    return null;
  };
  const both = (l) => l.flatMap(([w, h]) => (rng() < 0.5 ? [[w, h], [h, w]] : [[h, w], [w, h]]));
  const hasWall = (q) => {
    for (let y = q.y0; y < q.y0 + q.h; y++) for (let x = q.x0; x < q.x0 + q.w; x++) if (ctx.mounts(x, y).some((m) => counterFits(ctx, m))) return true;
    return false;
  };
  const lane = plot(both([[6, 3], [5, 3], [5, 2], [4, 2]]));
  if (lane) bowling(ctx, lane);
  const dine = plot(both([[4, 3], [3, 3], [3, 2], [2, 2]]));
  if (dine) pizzas(ctx, dine);
  const desk = plot(both([[2, 2], [2, 1], [1, 1]]), hasWall);
  if (desk) counter(ctx, desk);

  // ---- máquinas: em ilhas de costas nas salas, encostadas nos corredores
  let count = 0;
  for (const r of rooms) {
    for (let y = r.y0; y < r.y0 + r.h; y++) for (let x = r.x0; x < r.x0 + r.w; x++) {
      if (ctx.isReserved(x, y) || ctx.isSealed(x, y) || rng() < 0.35 || count > 74) continue;
      const q = ctx.cellCenter(x, y);
      if (rng() < 0.14 && ctx.fits(P.aabb(q.x, q.z, 1.1, 1.1))) {
        const h = airHockey(batch, M, uv, q.x, q.z, rng() < 0.5 ? 0 : Math.PI / 2);
        ctx.addBox({ ...h, top: 0.8 }, { sight: false });
        ctx.reserve(x, y);
        continue;
      }
      for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) {
        const px = q.x + i * 0.74;
        const pz = q.z + s * 0.38;
        if (ctx.collision.overlaps(px, pz, 0.3)) continue;
        cabinet(px, pz, s > 0 ? 0 : Math.PI);
        count++;
      }
      ctx.reserve(x, y);
    }
  }
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y) || count > 96) continue;
    for (const m of ctx.mounts(c.x, c.y)) {
      if (rng() > 0.3) {
        if (rng() < 0.5) mural(ctx, m);
        continue;
      }
      for (let i = -1; i <= 1; i++) {
        const x = m.x + m.nx * 0.42 + m.nz * i * 0.74;
        const z = m.z + m.nz * 0.42 - m.nx * i * 0.74;
        if (ctx.collision.overlaps(x + m.nx * 0.1, z + m.nz * 0.1, 0.28)) continue;
        cabinet(x, z, Math.atan2(m.nx, m.nz));
        count++;
      }
      break;
    }
  }
  // ---- luz negra: tubos no teto dos corredores
  for (const c of ctx.openCells) {
    if ((c.x + c.y) % 3) continue;
    const q = ctx.cellCenter(c.x, c.y);
    const along = getEdge(maze, c.x, c.y, 0) === FULL || getEdge(maze, c.x, c.y, 1) === FULL;
    batch.add(P.UNIT.cyl, uv, P.xf(q.x, maze.height - 0.08, q.z, 0, 0.022, maze.cell * 0.55, 0.022, along ? 0 : Math.PI / 2, along ? Math.PI / 2 : 0));
    ctx.addFixture({ x: q.x, y: maze.height - 0.1, z: q.z, ly: maze.height - 0.5, style: 'none', type: rng() < 0.06 ? 'flicker' : 'normal', color: [0x7a4cff, 0x35c8ff, 0xff4fb0][(c.x + c.y) % 9 ? 0 : 1 + (c.x % 2)], intensityMul: 1 });
  }
  starCeiling(ctx);
  if (!ctx.preview && !game.flags.arcadeHint) {
    game.flags.arcadeHint = true;
    game.flags.journalTips.add('Nível 40: máquina com banquinho puxado está ocupada, mesmo que você não veja ninguém. Não mexa. As outras pagam fichas, e o Pat troca fichas por prêmios.');
  }
  void level;
  void free;
}

/** Estrelinhas que brilham no escuro, coladas no teto por alguém paciente. */
function starCeiling(ctx) {
  const { maze, rng, group, level } = ctx;
  const n = 1500;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) pos.set([rng() * maze.W * maze.cell, maze.height - 0.015, rng() * maze.H * maze.cell], i * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: ctx.sprite, color: 0x9affc8, size: 0.085, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending });
  group.add(new THREE.Points(g, mat));
  ctx.disposables.push(g, mat);
  if (!ctx.preview) ctx.onUpdate(() => (mat.opacity = 0.68 + Math.sin(level.uTime.value * 0.8) * 0.12));
}

/** Máquina ocupada: bipes e o banquinho que range. */
function machineBusy(ctx, at, kind) {
  let t = Math.random() * 5;
  ctx.onUpdate((dt, g) => {
    t -= dt;
    if (t > 0 || g.state !== 'playing') return;
    t = 1.2 + Math.random() * 3;
    if (at.distanceTo(g.player.pos) < 9) g.audio.arcadeBlip(at, kind);
  });
}

/** Meteu a mão na máquina de alguém. */
let out = false;
function faint(ctx, g) {
  if (out) return;
  out = true;
  g.audio.glitchHit();
  g.audio.powerDown();
  g.toast('Uma mão que não existe segura o seu pulso.', 3);
  g.postfx.uniforms.uGlitch.value = 1;
  const cells = ctx.openCells.filter((c) => !ctx.collision.overlaps(ctx.cellCenter(c.x, c.y).x, ctx.cellCenter(c.x, c.y).z, 0.4));
  const c = cells[Math.floor(Math.random() * cells.length)];
  const q = ctx.cellCenter(c.x, c.y);
  setTimeout(() => {
    g.world.warp({ x: q.x, z: q.z, yaw: Math.random() * 6 }, { hold: 2.4, onArrive: () => {
      out = false;
      hurt(g, { energy: 0.2, sanity: 0.08, red: 0, shake: 0.2, msg: 'Você acorda no chão. A partida deles acabou.' });
      g.player.stamina = 0.3;
    } });
  }, 700);
}

function mural(ctx, m) {
  const { rng, group } = ctx;
  const c = makeCanvas(256, 192);
  const k = ctx2d(c);
  const NE = ['#ff3fa4', '#35e0ff', '#ffe14a', '#7dff5a', '#b06bff', '#ff8a2a'];
  const pick = () => NE[Math.floor(rng() * 6)];
  const r = 26 + rng() * 34;
  const x = 90 + rng() * 70;
  const y = 96;
  k.fillStyle = pick();
  k.beginPath();
  k.arc(x, y, r, 0, 7);
  k.fill();
  k.fillStyle = 'rgba(10,8,40,0.35)';
  k.beginPath();
  k.arc(x + r * 0.35, y + r * 0.3, r * 0.85, 0, 7);
  k.fill();
  k.strokeStyle = pick();
  k.lineWidth = 7;
  k.beginPath();
  k.ellipse(x, y, r * 1.8, r * 0.4, -0.3, 0, 7);
  k.stroke();
  for (let i = 0; i < 14; i++) {
    k.fillStyle = pick();
    const px = rng() * 256;
    const py = rng() * 192;
    const s = 3 + rng() * 6;
    k.beginPath();
    for (let j = 0; j < 8; j++) k.lineTo(px + Math.cos((j / 8) * 6.283) * (j % 2 ? s * 0.3 : s), py + Math.sin((j / 8) * 6.283) * (j % 2 ? s * 0.3 : s));
    k.fill();
  }
  const tex = toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  const mat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color(0.5, 0.5, 0.5), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  ctx.disposables.push(tex, mat);
  const q = new THREE.Mesh(P.UNIT.plane, mat);
  q.scale.set(2.2, 1.65, 1);
  q.position.set(m.x + m.nx * 0.012, 1.6, m.z + m.nz * 0.012);
  q.rotation.y = Math.atan2(m.nx, m.nz);
  group.add(q);
}

function bowling(ctx, r) {
  const { batch, M, maze, rng } = ctx;
  const { cell } = maze;
  const alongX = r.w >= r.h;
  const L = (alongX ? r.w : r.h) * cell - 1.2;
  const Wd = (alongX ? r.h : r.w) * cell;
  const cx = (r.x0 + r.w / 2) * cell;
  const cz = (r.y0 + r.h / 2) * cell;
  // réguas no comprimento da pista, cada uma de um tom
  const lc = makeCanvas(256, 256);
  const lk = ctx2d(lc);
  for (let i = 0; i < 10; i++) {
    const s = 0.86 + rng() * 0.24;
    lk.fillStyle = `rgb(${206 * s | 0},${148 * s | 0},${84 * s | 0})`;
    lk.fillRect((i * 256) / 10, 0, 26, 256);
    lk.fillStyle = 'rgba(70,36,14,0.55)';
    lk.fillRect((i * 256) / 10, 0, 1.6, 256);
    for (let j = 0; j < 7; j++) {
      lk.fillStyle = `rgba(110,62,26,${0.05 + rng() * 0.12})`;
      lk.fillRect((i * 256) / 10 + rng() * 25, 0, 1 + rng() * 2, 256);
    }
  }
  const laneTex = toTexture(lc, { srgb: true });
  laneTex.anisotropy = 8;
  ctx.disposables.push(laneTex);
  const wood = new THREE.MeshStandardMaterial({ map: laneTex, roughness: 0.12 });
  const pin = new THREE.MeshStandardMaterial({ color: 0xf2eee2, roughness: 0.25 });
  const glow = [0xff3fa4, 0x35e0ff, 0xffe14a].map((c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.7) }));
  ctx.disposables.push(wood, pin, ...glow);
  const PIN = bowlingPin();
  const lanes = Math.max(1, Math.floor((Wd - 1.6) / 1.5));
  const ry = alongX ? Math.PI / 2 : 0;
  for (let i = 0; i < lanes; i++) {
    const o = (i - (lanes - 1) / 2) * 1.5;
    const p = batch.at(cx + (alongX ? 0 : o), 0, cz + (alongX ? o : 0), ry);
    p.part(P.UNIT.box, wood, 0, 0.03, 0, 1.05, 0.06, L);
    for (let k = -4; k <= 4; k++) p.part(P.UNIT.box, M.darkWood, k * 0.105, 0.0605, 0, 0.004, 0.002, L); // emendas das réguas
    p.part(P.UNIT.box, M.black, 0, 0.061, -L / 2 + 1.7, 1.05, 0.003, 0.03); // linha de falta
    for (let k = -3; k <= 3; k++) p.part(P.UNIT.cone, M.black, k * 0.15, 0.062, -L / 2 + 3.6 - Math.abs(k) * 0.16, 0.028, 0.16, 0.002, 0, Math.PI / 2);
    for (const s of [-1, 1]) {
      // canaleta redonda e o friso aceso entre as pistas
      p.part(P.UNIT.box, M.black, s * 0.63, 0.008, 0, 0.2, 0.016, L);
      p.part(P.UNIT.cylLow, M.darkMetal, s * 0.535, 0.03, 0, 0.022, L, 0.022, 0, Math.PI / 2);
      p.part(P.UNIT.box, glow[i % 3], s * 0.735, 0.03, 0, 0.018, 0.05, L);
    }
    // casa dos pinos: testeira com faixas de luz
    p.part(P.UNIT.box, M.black, 0, 1.5, L / 2 - 0.2, 1.5, 1.5, 0.3);
    p.part(P.UNIT.box, M.balloons[i % 5], 0, 1.6, L / 2 - 0.36, 1.42, 1.0, 0.02);
    for (let k = 0; k < 4; k++) p.part(P.UNIT.box, glow[(i + k) % 3], 0, 1.28 + k * 0.2, L / 2 - 0.375, 1.3 - k * 0.28, 0.035, 0.012);
    p.part(P.UNIT.box, M.black, 0, 0.45, L / 2 - 0.06, 1.5, 0.9, 0.04);
    for (let a = 0; a < 4; a++) for (let b = 0; b <= a; b++) {
      if (rng() < 0.22) continue;
      const down = rng() < 0.12;
      const px = (b - a / 2) * 0.26;
      const pz = L / 2 - 1.3 + a * 0.23;
      for (const [g2, mt] of [[PIN.body, pin], [PIN.band, M.ribbon]]) p.part(g2, mt, px, down ? 0.115 : 0.06, pz, 1, 1, 1, rng() * 6 * (down ? 1 : 0), down ? Math.PI / 2 : 0);
    }
    // retorno de bolas arredondado
    p.part(P.UNIT.cyl, M.black, 0.68, 0.16, -L / 2 + 0.75, 0.17, 0.32, 0.5);
    p.part(P.UNIT.torus, M.chrome, 0.68, 0.33, -L / 2 + 0.75, 0.165, 0.49, 0.5, 0, Math.PI / 2);
    for (let k = 0; k < 3; k++) p.part(P.UNIT.sphere, M.balloons[(i + k) % 5], 0.68, 0.42, -L / 2 + 0.49 + k * 0.25, 0.108, 0.108, 0.108);
    // de vez em quando, uma bola desce sozinha
    if (i === 0 && !ctx.preview) ghostBall(ctx, p.matrix, L);
  }
  ctx.addFixture({ x: cx, y: 2.6, z: cz, ly: 2.3, style: 'none', type: 'normal', color: 0xff5fc0, intensityMul: 0.9 });
  const half = [(r.w * cell) / 2, (r.h * cell) / 2];
  discoBall(ctx, cx, cz, { half, top: maze.height });
  addReflections(ctx, { y: 0.064, wet: 1, power: 1.6, range: 24, size: 0.35, area: [cx - half[0] + 0.6, cz - half[1] + 0.6, cx + half[0] - 0.6, cz + half[1] - 0.6] });
}

function ghostBall(ctx, matrix, L) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x3a1a8a, roughness: 0.1 });
  ctx.disposables.push(mat);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), mat);
  ctx.group.add(b);
  b.visible = false;
  let t = 12;
  ctx.onUpdate((dt, g) => {
    t -= dt;
    const go = 2.6;
    if (t < 0) t = 25 + Math.random() * 30;
    b.visible = t < go;
    if (!b.visible) return;
    const k = 1 - t / go;
    b.position.set(Math.sin(k * 3) * 0.12, 0.17, -L / 2 + 0.6 + k * (L - 1.8)).applyMatrix4(matrix);
    b.rotation.x = k * 60;
    if (t + dt >= go) g.audio.playSample?.('rumble', { pos: b.position, ref: 3, gain: 0.35, rate: 1.7, duration: 2.6, fadeOut: 0.3 });
    if (t < 0.05) g.audio.rockFall?.(b.position);
  });
}

function pizzas(ctx, r) {
  const { batch, M, maze, rng } = ctx;
  const { cell } = maze;
  const crust = new THREE.MeshStandardMaterial({ color: 0xc98a3a, roughness: 0.9 });
  const cheese = new THREE.MeshStandardMaterial({ color: 0xe8b83a, roughness: 0.45 });
  const sauce = new THREE.MeshStandardMaterial({ color: 0x86ff3a, roughness: 0.15, emissive: new THREE.Color(0.35, 1.1, 0.12) });
  const shades = [0xc8283a, 0x2a8a5a, 0xd8902a].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.25, side: THREE.DoubleSide, emissive: new THREE.Color(color).multiplyScalar(0.55) }));
  ctx.disposables.push(crust, cheese, sauce, ...shades);
  const food = { crust, cheese };
  let tables = 0;
  for (let y = r.y0; y < r.y0 + r.h; y++) for (let x = r.x0; x < r.x0 + r.w; x++) {
    if (rng() < 0.2) continue;
    const q = ctx.cellCenter(x, y);
    if (ctx.collision.overlaps(q.x, q.z, 0.9)) continue;
    const ry = (rng() < 0.5 ? [0, Math.PI / 2] : [Math.PI / 2, 0]).find((a) => ctx.fits(P.rotAabb(q.x, q.z, 1.5, 2.36, a)));
    if (ry === undefined) continue;
    const p = batch.at(q.x, 0, q.z, ry);
    dinerTable(p, M, food, rng);
    booth(p, M, M.balloons[3], -0.92, false);
    booth(p, M, M.balloons[3], 0.92, true);
    p.part(P.UNIT.cyl, sauce, 0.35, 0.86, 0.12, 0.035, 0.18, 0.035); // o Molho Universal
    p.part(P.UNIT.cone, M.red, 0.35, 0.985, 0.12, 0.026, 0.07, 0.026);
    pendant(batch, M, shades[tables++ % 3], q.x, q.z, 1.95, maze.height);
    if (tables % 3 === 1) ctx.addFixture({ x: q.x, y: 1.9, z: q.z, ly: 1.75, style: 'none', type: 'normal', color: 0xffc98a, intensityMul: 0.55 });
    ctx.addBox({ ...P.rotAabb(q.x, q.z, 1.5, 2.36, ry), top: 0.76 }, { sight: false });
    if (rng() < 0.6) ctx.lootSpots.push(new THREE.Vector3(q.x + 0.1, 0.77, q.z - 0.2));
    if (!ctx.preview && rng() < 0.4) universalSauce(ctx, q);
  }
  music(ctx, r);
}

/** A vitrola do salão: funciona. Quem estiver perto também escuta. */
function music(ctx, r) {
  const { batch, M, level } = ctx;
  const roomy = (q) => !ctx.collision.overlaps(q.x + q.nx * 0.52, q.z + q.nz * 0.52, 0.44) && ctx.fits(P.rotAabb(q.x + q.nx * 0.36, q.z + q.nz * 0.36, 0.92, 0.6, Math.atan2(q.nx, q.nz)));
  let m = null;
  for (let y = r.y0; y < r.y0 + r.h && !m; y++) for (let x = r.x0; x < r.x0 + r.w && !m; x++) m = ctx.mounts(x, y).find(roomy) || null;
  if (!m) for (const c of ctx.openCells) if (!ctx.isReserved(c.x, c.y) && (m = ctx.mounts(c.x, c.y).find(roomy))) break; // sem parede livre no salão: vai para um corredor
  if (!m) return;
  const tubes = [new THREE.Color(2.2, 0.5, 1.2), new THREE.Color(0.4, 1.4, 2.2)].map((color) => new THREE.MeshBasicMaterial({ color }));
  ctx.disposables.push(...tubes);
  const at = new THREE.Vector3(m.x + m.nx * 0.36, 1, m.z + m.nz * 0.36);
  ctx.addBox({ ...jukebox(batch, M, tubes, at.x, at.z, Math.atan2(m.nx, m.nz)) });
  ctx.addFixture({ x: at.x + m.nx * 0.5, y: 1.2, z: at.z + m.nz * 0.5, ly: 1.2, style: 'none', type: 'normal', color: 0xff70c8, intensityMul: 0.45 });
  if (ctx.preview) return;
  // três discos curtos: baixo andando e uma melodia por cima
  const SONGS = [
    { bpm: 0.19, bass: [40, 47, 52, 47, 45, 52, 57, 52, 47, 54, 59, 54, 45, 52, 57, 52], lead: [76, 0, 71, 72, 74, 0, 72, 71, 69, 0, 69, 72, 76, 0, 74, 72, 71, 0, 71, 72, 74, 0, 76, 0, 72, 0, 69, 0, 69, 0, 0, 0] },
    { bpm: 0.16, bass: [43, 43, 55, 43, 46, 46, 58, 46, 48, 48, 60, 48, 41, 41, 53, 41], lead: [79, 82, 86, 0, 84, 82, 79, 0, 77, 79, 82, 0, 79, 0, 74, 0] },
    { bpm: 0.26, bass: [45, 52, 57, 60, 41, 48, 53, 57, 43, 50, 55, 59, 40, 47, 52, 56], lead: [84, 0, 0, 83, 81, 0, 79, 0, 81, 0, 0, 0, 76, 0, 0, 0] },
  ];
  let song = -1;
  let left = 0;
  let k = 0;
  let next = 0;
  ctx.addInteractable({ position: at, radius: 2, facing: 0.5, label: () => (left > 0 ? 'Trocar o disco' : 'Pôr uma música'), action: (g) => {
    song = (song + 1) % SONGS.length;
    left = 30;
    k = 0;
    next = 0.5;
    g.audio.coins();
    g.makeNoise(at.x, at.z, 9);
    g.player.sanity = Math.min(1, g.player.sanity + 0.05);
  } });
  ctx.onUpdate((dt, g) => {
    const T = level.uTime.value;
    const on = left > 0 ? 1 : 0.45;
    tubes[0].color.setHSL((T * 0.07) % 1, 0.9, 0.5).multiplyScalar(2.2 * on * (left > 0 ? 0.8 + Math.abs(Math.sin(T * 6)) * 0.4 : 1));
    tubes[1].color.setHSL((T * 0.07 + 0.45) % 1, 0.9, 0.5).multiplyScalar(2.2 * on);
    if (left <= 0) return;
    left -= dt;
    next -= dt;
    if (next > 0 || !g.audio.ready) return;
    const s = SONGS[song];
    next = s.bpm;
    const o = g.audio._out(at, 4);
    const now = g.audio.ctx.currentTime;
    const hz = (m2) => 440 * 2 ** ((m2 - 69) / 12) * (left < 2 ? 0.7 + left * 0.15 : 1); // o disco morre
    const b = s.bass[k % s.bass.length];
    const l = s.lead[k % s.lead.length];
    g.audio._tone(o, now, { type: 'triangle', freq: hz(b), peak: 0.13, attack: 0.005, release: s.bpm * 1.1 });
    if (l) g.audio._tone(o, now, { type: 'square', freq: hz(l), peak: 0.035, attack: 0.005, release: s.bpm * 1.6 });
    if (k % 4 === 2) g.audio._noiseHit(o, now, { type: 'highpass', freq: 5200, peak: 0.05, attack: 0.002, release: 0.05 });
    k++;
  });
}

/** Molho verde: por um minuto você tem certeza de que é cadete espacial. */
function universalSauce(ctx, q) {
  let used = false;
  let t = 0;
  ctx.addInteractable({ position: new THREE.Vector3(q.x, 0.9, q.z), radius: 1.8, facing: 0.6, label: () => 'Provar o Molho Universal', enabled: () => !used, action: (g) => {
    used = true;
    t = 45;
    g.audio.eat();
    g.audio.arcadeBlip(null, 2);
    g.player.stamina = 1;
    g.player.exhausted = false;
    g.toast('Você é um cadete espacial. Sempre foi. A gravidade está mais fraca.', 5);
    g.stats?.add('sauce');
  } });
  ctx.onUpdate((dt, g) => {
    if (t <= 0) return;
    t -= dt;
    // pulos mais altos e flutuação
    if ((g.player.air || 0) > 0.02 && g.player.vy < 0) g.player.vy += dt * 9.5;
    g.player.stamina = Math.min(1, g.player.stamina + dt * 0.12);
    g.postfx.uniforms.uSanity.value = Math.max(g.postfx.uniforms.uSanity.value, 0.35 * Math.min(1, t / 6));
    if (t <= 0) {
      g.player.sanity = Math.max(0.05, g.player.sanity - 0.05);
      g.toast('O efeito passa. Você não é cadete de nada.', 3);
    }
  });
}

/** Balcão + o corredorzinho do Pat atrás dele, contados como um bloco só. */
const counterFits = (ctx, m) => ctx.fits(P.rotAabb(m.x + m.nx * 0.83, m.z + m.nz * 0.83, ctx.maze.cell * 0.9, 1.66, Math.atan2(m.nx, m.nz)));

function counter(ctx, r) {
  const { batch, M, maze, rng, group } = ctx;
  const { cell } = maze;
  // encosta numa parede cheia da sala
  let best = null;
  for (let y = r.y0; y < r.y0 + r.h; y++) for (let x = r.x0; x < r.x0 + r.w; x++) for (const m of ctx.mounts(x, y)) if (!best && counterFits(ctx, m)) best = m;
  if (!best) return;
  const m = best;
  const ry = Math.atan2(m.nx, m.nz);
  const w = cell * 0.9;
  const p = batch.at(m.x, 0, m.z, ry);
  // balcão estofado em losangos, com vitrine de vidro em cima
  p.part(P.UNIT.box, M.black, 0, 0.06, 1.35, w, 0.12, 0.5);
  for (let i = 0; i < 9; i++) p.part(P.UNIT.cyl, M.balloons[0], (i / 8 - 0.5) * (w - 0.38), 0.46, 1.5, 0.21, 0.68, 0.12);
  p.part(P.UNIT.box, M.balloons[0], 0, 0.46, 1.32, w, 0.7, 0.42);
  for (const y of [0.13, 0.82]) p.part(P.UNIT.box, M.chrome, 0, y, 1.36, w + 0.04, 0.035, 0.58);
  p.part(P.UNIT.box, M.glass, 0, 0.94, 1.35, w, 0.2, 0.54);
  p.part(P.UNIT.box, M.chrome, 0, 1.045, 1.35, w + 0.04, 0.025, 0.58);
  for (let i = 0; i < 16; i++) p.part([P.UNIT.sphere, P.UNIT.box, P.UNIT.cyl][i % 3], M.balloons[i % 5], (i / 15 - 0.5) * (w - 0.3), 0.88, 1.28 + (i % 2) * 0.16, 0.05, 0.05, 0.05, i);
  for (let i = 0; i < 4; i++) p.part(P.UNIT.box, M.darkWood, 0, 1.0 + i * 0.45, 0.16, w, 0.04, 0.3);
  // prêmios na estante: ursos, bolas, caixas
  for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) {
    const o = -w / 2 + 0.25 + k * ((w - 0.5) / 6);
    const c = M.balloons[(i * 3 + k) % 5];
    if ((i + k) % 3 === 0) {
      p.part(P.UNIT.sphere, c, o, 1.12 + i * 0.45, 0.17, 0.085, 0.1, 0.08);
      p.part(P.UNIT.sphere, c, o, 1.25 + i * 0.45, 0.18, 0.065, 0.06, 0.06);
      for (const s of [-1, 1]) p.part(P.UNIT.sphere, c, o + s * 0.05, 1.3 + i * 0.45, 0.17, 0.024, 0.024, 0.02);
    } else if ((i + k) % 3 === 1) p.part(P.UNIT.sphere, c, o, 1.12 + i * 0.45, 0.17, 0.095, 0.095, 0.095);
    else p.part(P.UNIT.box, c, o, 1.12 + i * 0.45, 0.17, 0.2, 0.2, 0.16, rng() * 0.5);
  }
  const at = (d) => ({ x: m.x + m.nx * d, z: m.z + m.nz * d });
  const b = at(1.35);
  ctx.addBox({ ...P.rotAabb(b.x, b.z, w, 0.6, ry), top: 1.05 }, { sight: false });
  neon(ctx, { x: m.x, z: m.z, nx: m.nx, nz: m.nz }, 'PRÊMIOS', '#ffe14a', 2.85, 0.8);
  const f = at(1.1);
  ctx.addFixture({ x: f.x, y: 2.7, z: f.z, ly: 2.5, style: 'none', type: 'normal', color: 0xffe9c0, intensityMul: 0.6 });
  if (ctx.preview) return;
  const s = at(0.75);
  makePat(ctx.game, ctx.level, s.x, s.z, ry);
  void group;
}
