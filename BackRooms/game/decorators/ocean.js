// =============================================================================
// game/decorators/ocean.js — Nível 7 — Talassofobia
// Mar frio e parado embaixo de um teto de concreto. Uma sala de estar que boia sem
// boiar, píeres de tábua que não chegam até onde deveriam, boias que piscam. Entre
// um píer e outro é preciso nadar; alguma coisa do tamanho de um ônibus escuta.
//   oceanTerrain   água funda em tudo, menos na sala, nos píeres e nas ilhas
//   decorateOcean  água, tábuas, cordas, móveis, boias, saídas (caverna, Nível 9)
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { waterNormalTexture } from '../../engine/textures/index.js';
import { makeCanvas, ctx2d, mulberry32, toTexture } from '../../engine/textures/util.js';
import { MODELS, makePut, rootMatrix } from '../furniture/models.js';
import { addReflections } from '../reflections.js';
import { join } from '../props/mall-props.js';

export const SEA_DEPTH = -7;
const SEA_Y = -0.1;

export function oceanTerrain({ maze, rng }) {
  const { W, H } = maze;
  const fy = new Float32Array(W * H).fill(SEA_DEPTH);
  const dry = (x, y) => {
    if (x >= 0 && y >= 0 && x < W && y < H) fy[y * W + x] = 0;
  };
  const block = (x, y, w, h) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dry(x + i, y + j);
  };
  block(2, 2, 3, 3); // a sala
  const isles = [
    { x: 14, y: 3, w: 3, h: 2, id: 'forte' },
    { x: 3, y: 14, w: 2, h: 3, id: 'barco' },
    { x: 15, y: 15, w: 3, h: 3, id: 'saida' },
    { x: 9, y: 9, w: 2, h: 2, id: 'meio' },
  ];
  for (const i of isles) block(i.x, i.y, i.w, i.h);
  // píeres em L entre as ilhas, com falhas de 1 ou 2 casas (3,6 a 7 m de água)
  const link = (a, b) => {
    const pts = [];
    let x = a[0];
    let y = a[1];
    const first = rng() < 0.5;
    const goX = () => { while (x !== b[0]) (x += Math.sign(b[0] - x)), pts.push([x, y]); };
    const goY = () => { while (y !== b[1]) (y += Math.sign(b[1] - y)), pts.push([x, y]); };
    if (first) (goX(), goY());
    else (goY(), goX());
    const gap = 2 + Math.floor(rng() * Math.max(1, pts.length - 5));
    const n = rng() < 0.45 ? 2 : 1;
    pts.forEach(([px, py], i) => (i >= gap && i < gap + n) || dry(px, py));
  };
  link([4, 3], [14, 4]);
  link([3, 4], [3, 14]);
  link([4, 4], [9, 9]);
  link([10, 10], [15, 16]);
  link([16, 4], [16, 15]);
  maze.isles = isles;
  return fy;
}

export function decorateOcean(ctx) {
  const { maze, rng, batch, M, level, group, game } = ctx;
  const { W, H, cell } = maze;
  const fy = ctx.floorY;
  const isDry = (x, y) => x >= 0 && y >= 0 && x < W && y < H && fy[y * W + x] === 0;
  const size = W * cell;
  sea(ctx, isDry, size);
  planks(ctx, isDry);
  columns(ctx, isDry, size);

  // ---- estacas com corda enrolada, cordas frouxas, lampiões
  const rope = new THREE.MeshStandardMaterial({ color: 0x9a865e, roughness: 1 });
  ctx.disposables.push(rope);
  const post = (x, z, h = 0.95) => {
    batch.add(P.UNIT.cyl, M.darkWood, P.xf(x, h / 2 - 1.2, z, rng() * 3, 0.08, h + 2.4, 0.08, (rng() - 0.5) * 0.05, (rng() - 0.5) * 0.05));
    batch.add(P.UNIT.sphere, M.wood, P.xf(x, h, z, 0, 0.088, 0.045, 0.088));
    for (let i = 0; i < 4; i++) batch.add(P.UNIT.torus, rope, P.xf(x, h - 0.2 - i * 0.035, z, 0, 0.09, 0.09, 0.22, Math.PI / 2 + (rng() - 0.5) * 0.1));
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isDry(x, y)) continue;
    const cc = ctx.cellCenter(x, y);
    const h = cell / 2;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (isDry(x + dx, y + dy)) continue;
      const ex = cc.x + dx * h;
      const ez = cc.z + dy * h;
      batch.add(P.UNIT.box, M.darkWood, P.xf(ex - dx * 0.05, -0.12, ez - dy * 0.05, 0, dx ? 0.12 : cell, 0.24, dy ? 0.12 : cell));
      if ((x * 3 + y * 5) % 3 !== 0) {
        const a = new THREE.Vector3(ex - dx * 0.12 - dy * (h - 0.1), 0.82, ez - dy * 0.12 - dx * (h - 0.1));
        const b = new THREE.Vector3(ex - dx * 0.12 + dy * (h - 0.1), 0.82, ez - dy * 0.12 + dx * (h - 0.1));
        if (rng() < 0.6) P.cableSag(batch, rope, a, b, 0.2, 0.017);
        post(a.x, a.z);
        post(b.x, b.z);
      }
    }
  }
  // ---- a sala de estar no meio do nada
  const r0 = ctx.cellCenter(3, 3);
  const rug = P.UNIT.box;
  batch.add(rug, M.red, P.xf(r0.x, 0.034, r0.z, 0, 3.2, 0.014, 2.3));
  const put = (x, z, ry) => makePut(batch, rootMatrix({ x, z, ry }));
  const place = (name, x, z, ry, o, top) => {
    const s = MODELS[name](put(x, z, ry), o);
    ctx.addBox({ ...P.rotAabb(x, z, s.w, s.d, ry), top: top || s.h }, { sight: false });
    return s;
  };
  // o tapete tem borda e franja
  batch.add(P.UNIT.box, M.gold, P.xf(r0.x, 0.031, r0.z, 0, 3.4, 0.014, 2.5));
  for (let i = 0; i < 26; i++) for (const s of [-1, 1]) batch.add(P.UNIT.box, M.cloth, P.xf(r0.x + s * 1.75, 0.032, r0.z - 1.2 + i * 0.096, 0, 0.12, 0.006, 0.02));
  place('armchair', r0.x - 1.05, r0.z - 1.2, 0.35, { style: 'chesterfield', fabric: 'tan' }, 0.55);
  place('tvStand', r0.x + 0.1, r0.z + 1.75, Math.PI, {});
  place('sofa', r0.x + 1.55, r0.z + 0.3, -Math.PI / 2, { seats: 2, style: 'classic', fabric: 'tan' }, 0.5);
  const shelf = ctx.cellCenter(2, 2);
  const spines = [0x5a2f28, 0x2f4238, 0x6b5a3a, 0x2c3448, 0x4a3a2c].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
  ctx.disposables.push(...spines);
  const s0 = batch.at(shelf.x - 0.9, 0, shelf.z - 1.2, 0.1);
  s0.part(P.UNIT.box, M.darkWood, 0, 1, 0, 1.1, 2, 0.32);
  for (let i = 0; i < 5; i++) for (let k = 0; k < 9; k++) s0.part(P.UNIT.box, spines[(i * 2 + k * 3 + ((i * k) % 2)) % spines.length], -0.44 + k * 0.11, 0.22 + i * 0.38, 0.05, 0.07, 0.24 + (k % 3) * 0.03, 0.24);
  ctx.addBox(P.aabb(shelf.x - 0.9, shelf.z - 1.2, 0.6, 0.22));
  const tb = MODELS.coffeeTable(put(r0.x + 0.05, r0.z - 0.1, 0), {});
  ctx.addBox({ ...P.aabb(r0.x + 0.05, r0.z - 0.1, tb.w / 2, tb.d / 2), top: 0.45 }, { sight: false });
  ctx.lootSpots.push(new THREE.Vector3(r0.x + 0.05, 0.46, r0.z - 0.1));
  MODELS.floorLamp(put(r0.x + 1.6, r0.z - 1.5, 0), { on: true });
  ctx.addFixture({ x: r0.x + 1.6, y: 1.75, z: r0.z - 1.5, ly: 1.6, style: 'none', type: 'normal', color: 0xffd9a0, intensityMul: 1.2 });

  // ---- lâmpadas penduradas longe umas das outras, sobre os píeres
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isDry(x, y) || (x * 7 + y * 3) % 5 !== 0 || (x < 5 && y < 5)) continue;
    const c = ctx.cellCenter(x, y);
    ctx.addFixture({ x: c.x, z: c.z, y: 2.7, ly: 2.5, style: 'bulb', type: rng() < 0.3 ? 'flicker' : 'normal' });
  }

  // ---- boias com luz e sino
  const red = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.4, 0.2), fog: false });
  ctx.disposables.push(red);
  const buoys = [];
  for (let i = 0; i < 6; i++) {
    let x;
    let y;
    let n = 0;
    do (x = Math.floor(rng() * W)), (y = Math.floor(rng() * H));
    while (isDry(x, y) && n++ < 40);
    const c = ctx.cellCenter(x, y);
    const g = new THREE.Group();
    const add = (geo, m, py, s) => {
      const o = new THREE.Mesh(geo, m);
      o.position.y = py;
      o.scale.set(...s);
      g.add(o);
      return o;
    };
    const parts = buoyParts();
    add(parts.hull, M.ribbon, 0, [1, 1, 1]);
    add(parts.band, M.cloth, 0, [1, 1, 1]);
    add(parts.cage, M.darkMetal, 0, [1, 1, 1]);
    const l = add(P.UNIT.sphere, red, 1.3, [0.07, 0.09, 0.07]);
    g.position.set(c.x, SEA_Y, c.z);
    group.add(g);
    buoys.push({ g, l, k: rng() * 6, f: level.addGlow(c.x, c.z, { y: 1, color: 0xff4a30, mul: 0.5 }), bell: rng() * 6 });
  }
  ctx.onUpdate((dt, gm) => {
    const T = level.uTime.value;
    for (const b of buoys) {
      b.g.rotation.set(Math.sin(T * 0.9 + b.k) * 0.14, 0, Math.cos(T * 0.7 + b.k) * 0.14);
      b.g.position.y = SEA_Y + Math.sin(T * 0.8 + b.k) * 0.05;
      const on = (T + b.k) % 2.6 < 0.35;
      b.l.visible = on;
      b.f.cur = b.f.level = on ? 1 : 0;
      b.bell -= dt;
      if (b.bell <= 0) {
        b.bell = 5 + Math.random() * 8;
        if (b.g.position.distanceTo(gm.player.pos) < 22) gm.audio.clink?.({ x: b.g.position.x, y: 1, z: b.g.position.z });
      }
    }
  });

  // ---- barco a remo virado em prateleira de suprimentos
  const isle = Object.fromEntries((maze.isles || []).map((i) => [i.id, i]));
  if (isle.barco) {
    const c = ctx.cellCenter(isle.barco.x, isle.barco.y + 1);
    const p = batch.at(c.x + 0.3, 0.02, c.z, 0.5);
    const boat = rowboat();
    p.part(boat.hull, M.wood, 0, 0, 0);
    p.part(boat.rim, M.darkWood, 0, 0, 0);
    for (const z of [-0.75, 0.45]) p.part(P.UNIT.box, M.darkWood, 0, 0.34, z, 1.12, 0.04, 0.26);
    for (const s of [-1, 1]) {
      p.part(P.UNIT.cylLow, M.chairWood, s * 0.36, 0.44, 0.1, 0.022, 2.1, 0.022, 0.1 * s, Math.PI / 2 - 0.06);
      p.part(P.UNIT.box, M.chairWood, s * 0.36 + s * 0.1, 0.5, 1.2, 0.14, 0.02, 0.5, 0.1 * s, -0.06);
    }
    ctx.addBox({ ...P.aabb(c.x + 0.3, c.z, 0.9, 1.4), top: 0.5 }, { sight: false });
    for (let i = 0; i < 3; i++) ctx.lootSpots.push(new THREE.Vector3(c.x + 0.3 + (rng() - 0.5) * 0.5, 0.42, c.z + (rng() - 0.5)));
  }
  // ---- "Forte Rendição": tapumes, velas e um altar virado para a água
  if (isle.forte) {
    for (let i = 0; i < isle.forte.w; i++) {
      const c = ctx.cellCenter(isle.forte.x + i, isle.forte.y);
      // paliçada: tábuas em pé, cada uma de um tamanho, com duas travessas
      for (let k = 0; k < 15; k++) {
        const h = 1.25 + rng() * 0.75;
        batch.add(P.UNIT.box, rng() < 0.35 ? M.darkWood : M.chairWood, P.xf(c.x + ((k + 0.5) / 15 - 0.5) * cell, h / 2 - 0.1, c.z - cell / 2 + 0.25 + (rng() - 0.5) * 0.04, 0, cell / 15 - 0.02, h, 0.045, 0, (rng() - 0.5) * 0.05));
      }
      for (const y of [0.45, 1.1]) batch.add(P.UNIT.box, M.darkWood, P.xf(c.x, y, c.z - cell / 2 + 0.31, 0, cell, 0.12, 0.05, 0, (rng() - 0.5) * 0.02));
      ctx.addBox({ minX: c.x - cell / 2, maxX: c.x + cell / 2, minZ: c.z - cell / 2 + 0.15, maxZ: c.z - cell / 2 + 0.35 });
    }
    const c = ctx.cellCenter(isle.forte.x + 1, isle.forte.y);
    batch.add(P.UNIT.box, M.concrete, P.xf(c.x, 0.45, c.z, 0, 1.3, 0.9, 0.6));
    ctx.addBox({ ...P.aabb(c.x, c.z, 0.65, 0.3), top: 0.9 }, { sight: false });
    for (let i = 0; i < 7; i++) {
      batch.add(P.UNIT.cyl, M.cloth, P.xf(c.x - 0.5 + i * 0.17, 0.96 + (i % 3) * 0.02, c.z + (i % 2) * 0.12 - 0.05, 0, 0.022, 0.12, 0.022));
      batch.add(P.UNIT.sphere, M.bulbWarm, P.xf(c.x - 0.5 + i * 0.17, 1.05 + (i % 3) * 0.02, c.z + (i % 2) * 0.12 - 0.05, 0, 0.012, 0.024, 0.012));
    }
    ctx.addFixture({ x: c.x, y: 1.3, z: c.z, ly: 1.3, style: 'none', type: 'flicker', color: 0xffb060, intensityMul: 0.8 });
    ctx.lootSpots.push(new THREE.Vector3(c.x + 0.45, 0.91, c.z), new THREE.Vector3(c.x - 1, 0.01, c.z + 0.7));
  }

  addReflections(ctx, { y: SEA_Y + 0.035, wet: 1, power: 3, range: 70, ripple: 0.9, size: 0.3 });
  flotsam(ctx, isDry, size);

  // ---- a caverna: um clarão embaixo d'água, no meio do caminho
  if (!ctx.preview) {
    let spot = null;
    for (let i = 0; i < 300 && !spot; i++) {
      const x = 6 + Math.floor(rng() * (W - 8));
      const y = 6 + Math.floor(rng() * (H - 8));
      if (!isDry(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => isDry(x + a, y + b))) spot = ctx.cellCenter(x, y);
    }
    if (spot) {
      const gm = new THREE.SpriteMaterial({ map: ctx.sprite, color: 0x39d6c0, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
      ctx.disposables.push(gm);
      const glow = new THREE.Sprite(gm);
      glow.position.set(spot.x, -0.9, spot.z);
      glow.scale.setScalar(4.2);
      group.add(glow);
      level.addGlow(spot.x, spot.z, { y: 0.3, color: 0x39d6c0, mul: 0.7 });
      ctx.onUpdate(() => (gm.opacity = 0.38 + Math.sin(level.uTime.value * 1.1) * 0.14));
      ctx.addInteractable({
        position: new THREE.Vector3(spot.x, 0.1, spot.z),
        radius: 2.6,
        facing: 0.1,
        label: () => 'Mergulhar na caverna submersa',
        enabled: () => game.player.swimming,
        action: (g) => {
          g.audio.splash({ x: spot.x, y: 0, z: spot.z });
          g.stats?.add('dive');
          g.world.transition('caves', { effect: 'noclip', fall: true });
        },
      });
    }
    if (!game.flags.oceanHint) {
      game.flags.oceanHint = true;
      setTimeout(() => game.toast('Água funda. Se as duas luzes acenderem lá embaixo, saia da água.', 6), 2500);
      game.flags.journalTips.add('Nível 7: a Coisa ouve quem nada. Atravesse os vãos devagar e só quando ela estiver longe. Em cima do píer ela não alcança.');
    }
  }
}

// ---------------------------------------------------------------------------
// Água
// ---------------------------------------------------------------------------
/** Superfície: duas camadas de onda, espuma e tom mais claro em volta da madeira. */
function sea(ctx, isDry, size) {
  const { maze, level, group } = ctx;
  const { W, H } = maze;
  // mapa de proximidade da madeira, borrado
  const S = 8;
  const c = makeCanvas(W * S, H * S);
  const k = ctx2d(c);
  k.fillStyle = '#000';
  k.fillRect(0, 0, W * S, H * S);
  k.fillStyle = '#fff';
  k.filter = 'blur(3px)';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isDry(x, y)) k.fillRect(x * S - 0.5, y * S - 0.5, S + 1, S + 1);
  const near = toTexture(c, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  near.flipY = false;
  const nrm = waterNormalTexture(256);
  const mat = new THREE.MeshStandardMaterial({ color: 0x06181c, roughness: 0.07, metalness: 0.1, transparent: true, opacity: 0.94, normalMap: nrm, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 1.8, depthWrite: false });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = level.uTime;
    sh.uniforms.tNear = { value: near };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; varying vec2 vSea;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vSea = vec2(position.x + ${(size / 2).toFixed(2)}, ${(size / 2).toFixed(2)} - position.y);
        transformed.z += sin(position.x * 0.55 + uTime * 0.8) * 0.032 + sin(position.y * 0.8 - uTime * 0.6 + position.x * 0.2) * 0.028;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uTime; uniform sampler2D tNear; varying vec2 vSea; float seaFoam;
        float wh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float wn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(wh(i), wh(i+vec2(1,0)), f.x), mix(wh(i+vec2(0,1)), wh(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `
        float shore = texture2D(tNear, vSea / ${size.toFixed(2)}).r;
        float lap = sin(uTime * 0.9 + wn(vSea * 0.7) * 7.0) * 0.05;
        float n1 = wn(vSea * 5.0 + uTime * vec2(0.25, -0.18));
        float n2 = wn(vSea * 11.0 - uTime * vec2(0.3, 0.2));
        seaFoam = smoothstep(0.3 + lap, 0.52 + lap, shore + (n1 - 0.5) * 0.32) * smoothstep(0.42, 0.7, n2 * 0.6 + n1 * 0.5);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.13, 0.13), smoothstep(0.02, 0.5, shore));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.5, 0.48), seaFoam * 0.7);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.9, seaFoam);')
      .replace('#include <normal_fragment_maps>', `
        vec2 w1 = texture2D(normalMap, vSea * 0.19 + uTime * vec2(0.011, 0.016)).xy * 2.0 - 1.0;
        vec2 w2 = texture2D(normalMap, vSea.yx * 0.067 - uTime * vec2(0.008, 0.005)).xy * 2.0 - 1.0;
        vec3 wN = normalize(vec3((w1 + w2 * 1.3) * normalScale, 1.0));
        normal = normalize((viewMatrix * vec4(wN.x, wN.z, -wN.y, 0.0)).xyz);`);
  };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(size, size, 70, 70), mat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(size / 2, SEA_Y, size / 2);
  water.renderOrder = 1;
  group.add(water);
  ctx.disposables.push(nrm, near, mat);
}

/** Tábuas soltas, cada uma com o seu tom, vão e empeno; a direção segue o píer. */
function planks(ctx, isDry) {
  const { maze, group } = ctx;
  const { W, H, cell } = maze;
  const r = mulberry32(ctx.level.seed ^ 0x9143);
  const c = makeCanvas(256, 64);
  const k = ctx2d(c);
  k.fillStyle = '#b9ab94';
  k.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 150; i++) {
    k.strokeStyle = `rgba(${40 + r() * 40 | 0},${30 + r() * 30 | 0},20,${0.04 + r() * 0.1})`;
    k.lineWidth = 0.5 + r() * 1.4;
    const y = r() * 64;
    k.beginPath();
    k.moveTo(0, y);
    k.bezierCurveTo(80, y + (r() - 0.5) * 9, 170, y + (r() - 0.5) * 9, 256, y);
    k.stroke();
  }
  for (const x of [9, 247]) for (const y of [16, 48]) (k.fillStyle = '#2a211a', k.beginPath(), k.ellipse(x, y, 0.8, 2.4, 0, 0, 7), k.fill());
  const tex = toTexture(c, { srgb: true });
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 });
  ctx.disposables.push(tex, mat);
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const N = 12;
  const o = new THREE.Object3D();
  const col = new THREE.Color();
  const blocks = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isDry(x, y)) continue;
    const id = `${x >> 2},${y >> 2}`;
    if (!blocks.has(id)) blocks.set(id, []);
    blocks.get(id).push([x, y]);
  }
  for (const cells of blocks.values()) {
    const m = new THREE.InstancedMesh(geo, mat, cells.length * N);
    let n = 0;
    for (const [x, y] of cells) {
      const alongX = isDry(x + 1, y) || isDry(x - 1, y); // tábua atravessada em relação a quem anda
      const q = ctx.cellCenter(x, y);
      for (let i = 0; i < N; i++) {
        const u = ((i + 0.5) / N - 0.5) * cell;
        o.position.set(q.x + (alongX ? u : (r() - 0.5) * 0.07), 0.006 + r() * 0.008, q.z + (alongX ? (r() - 0.5) * 0.07 : u));
        o.rotation.set((r() - 0.5) * 0.008, (alongX ? Math.PI / 2 : 0) + (r() - 0.5) * 0.016, 0);
        o.scale.set(cell - 0.02 + r() * 0.1, 0.03, cell / N - 0.022 - r() * 0.014);
        o.updateMatrix();
        m.setMatrixAt(n, o.matrix);
        const v = 0.36 + r() * 0.3;
        m.setColorAt(n++, col.setRGB(v * 1.0, v * (0.86 + r() * 0.06), v * (0.7 + r() * 0.1)));
      }
    }
    m.computeBoundingSphere();
    m.receiveShadow = true;
    group.add(m);
  }
  ctx.disposables.push(geo);
}

/** Colunas de concreto que saem da água e seguram o teto, com a marca da maré. */
function columns(ctx, isDry, size) {
  const { maze, batch, M } = ctx;
  const { W, H, cell, height } = maze;
  const r = mulberry32(ctx.level.seed ^ 0x77c1);
  const algae = new THREE.MeshStandardMaterial({ color: 0x24382c, roughness: 0.5 });
  const g = join([[new THREE.LatheGeometry([[0.62, -7], [0.62, height - 0.9], [0.72, height - 0.6], [1.25, height - 0.12], [1.3, height]].map(([a, b]) => new THREE.Vector2(a, b)), 20)]]);
  const ring = join([[new THREE.LatheGeometry([[0.625, -0.6], [0.655, -0.2], [0.65, 0.06], [0.64, 0.16], [0.624, 0.34]].map(([a, b]) => new THREE.Vector2(a, b)), 20)]]);
  ctx.disposables.push(algae, g, ring);
  let n = 0;
  for (let y = 1; y < H; y += 4) for (let x = 1; x < W; x += 4) {
    if (isDry(x, y) || isDry(x + 1, y) || isDry(x - 1, y) || isDry(x, y + 1) || isDry(x, y - 1) || r() < 0.2) continue;
    const q = ctx.cellCenter(x, y);
    batch.add(g, M.concrete, P.xf(q.x, 0, q.z, r() * 6));
    batch.add(ring, algae, P.xf(q.x, 0, q.z, r() * 6, 1, 0.8 + r() * 0.5, 1));
    ctx.addBox(P.aabb(q.x, q.z, 0.58, 0.58), { sight: false });
    n++;
  }
  // vigas do teto de coluna a coluna e a linha da maré nas paredes
  for (let i = 1; i < W; i += 4) {
    const q = (i + 0.5) * cell;
    batch.add(P.UNIT.box, M.concrete, P.xf(q, height - 0.16, size / 2, 0, 0.5, 0.34, size));
    batch.add(P.UNIT.box, M.concrete, P.xf(size / 2, height - 0.16, q, 0, size, 0.34, 0.5));
  }
  for (const [x, z, lx, lz] of [[size / 2, 0.23, size, 0.04], [size / 2, size - 0.23, size, 0.04], [0.23, size / 2, 0.04, size], [size - 0.23, size / 2, 0.04, size]]) batch.add(P.UNIT.box, algae, P.xf(x, 0.05, z, 0, lx, 0.5, lz));
  return n;
}

/** Barris, caixotes e folhas boiando, e a névoa rasteira em cima da água. */
function flotsam(ctx, isDry, size) {
  if (ctx.preview) return;
  const { M, group, level, maze } = ctx;
  const r = mulberry32(ctx.level.seed ^ 0xf107);
  const list = [];
  const barrel = join([[new THREE.LatheGeometry([[0, -0.42], [0.25, -0.42], [0.31, -0.15], [0.31, 0.15], [0.25, 0.42], [0, 0.42]].map(([a, b]) => new THREE.Vector2(a, b)), 14)]]);
  ctx.disposables.push(barrel);
  for (let i = 0; i < 16; i++) {
    const x = Math.floor(r() * maze.W);
    const y = Math.floor(r() * maze.H);
    if (isDry(x, y)) continue;
    const q = ctx.cellCenter(x, y);
    const k = i % 3;
    const m = new THREE.Mesh(k === 0 ? barrel : P.UNIT.box, k === 0 ? M.wood : k === 1 ? M.crate : M.paper);
    if (k === 1) m.scale.setScalar(0.5 + r() * 0.2);
    if (k === 2) m.scale.set(0.3, 0.004, 0.42);
    group.add(m);
    list.push({ m, x: q.x + (r() - 0.5) * 2, z: q.z + (r() - 0.5) * 2, k: r() * 9, t: k });
  }
  const fog = new THREE.SpriteMaterial({ map: ctx.sprite, color: 0x5a7a80, transparent: true, opacity: 0.05, depthWrite: false });
  ctx.disposables.push(fog);
  const mist = Array.from({ length: 26 }, () => {
    const s = new THREE.Sprite(fog);
    s.scale.set(9 + r() * 7, 1.6 + r() * 1.4, 1);
    group.add(s);
    return { s, x: r() * size, z: r() * size, v: 0.1 + r() * 0.2 };
  });
  ctx.onUpdate((dt) => {
    const T = level.uTime.value;
    for (const o of list) {
      o.m.position.set(o.x + Math.sin(T * 0.06 + o.k) * 0.8, SEA_Y + (o.t === 2 ? 0.05 : 0.02) + Math.sin(T * 0.8 + o.k) * 0.04, o.z + Math.cos(T * 0.05 + o.k) * 0.8);
      o.m.rotation.set((o.t === 0 ? Math.PI / 2 : 0) + Math.sin(T * 0.7 + o.k) * 0.12, o.k + Math.sin(T * 0.1 + o.k) * 0.6, Math.cos(T * 0.6 + o.k) * 0.12);
    }
    for (const o of mist) {
      o.x = (o.x + o.v * dt) % size;
      o.s.position.set(o.x, 0.45, o.z);
    }
  });
}

let _buoy = null;
function buoyParts() {
  if (_buoy) return _buoy;
  const L = (pts) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 22);
  const bars = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 6.283 + 0.4;
    bars.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.3, 0.2], [0.2, 0.75], [0.12, 1.16], [0.1, 1.42], [0, 1.5]].map(([q, y]) => new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q))), 10, 0.014, 5)]);
  }
  bars.push([P.UNIT.torus, P.xf(0, 0.72, 0, 0, 0.21, 0.21, 0.4, Math.PI / 2)], [P.UNIT.cyl, P.xf(0, 1.18, 0, 0, 0.12, 0.03, 0.12)], [L([[0, 0.98], [0.09, 0.8], [0.1, 0.78], [0, 0.78]])]);
  _buoy = { hull: join([[L([[0, -0.35], [0.3, -0.3], [0.46, -0.05], [0.47, 0.08], [0.4, 0.19], [0.1, 0.24], [0, 0.24]])]]), band: join([[L([[0.472, -0.03], [0.478, 0.0], [0.478, 0.05], [0.47, 0.08]])]]), cage: join(bars) };
  return _buoy;
}

let _boat = null;
/** Casco de barco a remo: seção em U que fecha na proa. */
function rowboat() {
  if (_boat) return _boat;
  const g = new THREE.PlaneGeometry(1, 1, 18, 14);
  const p = g.attributes.position;
  const at = (u, v, e = 0) => {
    // v: -0,5 popa … 0,5 proa; u: borda a borda
    const s = v + 0.5;
    const w = 0.62 * Math.pow(Math.max(0, Math.sin(Math.PI * (0.2 + s * 0.8))), 0.6) + e;
    const a = u * Math.PI;
    const deep = 0.5 - Math.pow(s, 3) * 0.12;
    return [Math.sin(a) * w, 0.52 + s * s * 0.16 - Math.cos(a) * (deep + e), v * 3];
  };
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...at(p.getX(i), p.getY(i)));
  g.computeVertexNormals();
  const back = g.clone();
  const ix = back.index.array;
  for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  back.computeVertexNormals();
  const rim = [];
  for (const s of [-0.5, 0.5]) rim.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => new THREE.Vector3(...at(s, i / 8 - 0.5)))), 20, 0.03, 6)]);
  rim.push([P.UNIT.box, P.xf(0, 0.36, -1.5, 0, 0.72, 0.4, 0.05)]);
  _boat = { hull: join([[g], [back]]), rim: join(rim) };
  return _boat;
}
