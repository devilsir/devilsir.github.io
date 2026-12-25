// =============================================================================
// game/decorators/caves.js — Nível 8 — Cavernas
// As paredes da grade viram rocha de verdade: blocos muito divididos, empurrados no
// vértice por um ruído em coordenadas do mundo (uma parede continua na outra). O
// teto desce em estalactites. Quem passou antes deixou a "9ª Estrada": estacas com
// luz laranja que levam à saída.
// Tem ainda: cogumelos que brilham, poços de piche (afundam), nascentes de Água de
// Amêndoas, ossos e estalactites soltas (game/traps.js).
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { findPath, worldToCell } from '../../engine/maze.js';
import { FBM, mulberry32 } from '../../engine/textures/util.js';
import { hurt } from '../traps.js';
import { crystals, roots, lightShaft, fern, puddles, tent, embers, signBoard } from '../props/nature.js';
import { addReflections } from '../reflections.js';

const NOISE = /* glsl */ `
  float rh(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float rn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(rh(i), rh(i+vec3(1,0,0)), f.x), mix(rh(i+vec3(0,1,0)), rh(i+vec3(1,1,0)), f.x), f.y),
               mix(mix(rh(i+vec3(0,0,1)), rh(i+vec3(1,0,1)), f.x), mix(rh(i+vec3(0,1,1)), rh(i+vec3(1,1,1)), f.x), f.y), f.z); }
  float rockN(vec3 p){ return rn(p * 0.55) * 0.55 + rn(p * 1.3 + 7.0) * 0.3 + rn(p * 3.1 + 3.0) * 0.15; }
`;

// textura projetada pelos três eixos do mundo: nada estica nas quinas nem nas curvas
const TRI = /* glsl */ `
  varying vec3 vRW;
  varying vec3 vRN;
  vec3 triW(){ vec3 w = pow(abs(normalize(vRN)) + 0.001, vec3(5.0)); w /= w.x + w.y + w.z; w *= step(0.05, w); return w / (w.x + w.y + w.z); }
  // só lê os eixos que contam (quase sempre um): três leituras por mapa pesavam demais
  vec4 triS(sampler2D t, vec3 p, vec3 w, vec3 dx, vec3 dy){
    vec4 c = vec4(0.0);
    if (w.x > 0.0) c += textureGrad(t, p.zy, dx.zy, dy.zy) * w.x;
    if (w.y > 0.0) c += textureGrad(t, p.xz, dx.xz, dy.xz) * w.y;
    if (w.z > 0.0) c += textureGrad(t, p.xy, dx.xy, dy.xy) * w.z;
    return c;
  }
`;

/** Rocha: desloca o vértice para fora e refaz a normal pela inclinação na tela (amp 0 = só a textura). */
export function rockMaterial(base, amp = 0.55, tex = 0.3) {
  const m = base.clone();
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${TRI}`)
      .replace('#include <map_fragment>', `vec3 tw = triW(); vec3 tp = vRW * ${tex.toFixed(3)}; vec3 tdx = dFdx(tp); vec3 tdy = dFdy(tp); diffuseColor *= triS(map, tp, tw, tdx, tdy);
        // camadas de sedimento que ondulam, e o pé da parede encharcado
        float wav = sin(vRW.x * 0.7 + vRW.z * 0.5) * 0.45 + sin(vRW.x * 1.9 - vRW.z * 1.3) * 0.16;
        float band = smoothstep(0.22, 0.46, abs(fract(vRW.y * 1.15 + wav) - 0.5)) * (0.6 + 0.4 * sin(vRW.y * 9.0 + wav * 5.0));
        diffuseColor.rgb *= mix(vec3(1.1, 1.0, 0.88), vec3(0.62, 0.66, 0.74), band * 0.7);
        float soak = smoothstep(0.85, 0.05, vRW.y + wav * 0.35);
        diffuseColor.rgb *= 1.0 - soak * 0.42;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * triS(roughnessMap, tp, tw, tdx, tdy).g * (1.0 - soak * 0.55);')
      .replace('#include <normal_fragment_maps>', `
        vec3 tnd = vec3(0.0);
        if (tw.x > 0.0) { vec3 q = textureGrad(normalMap, tp.zy, tdx.zy, tdy.zy).xyz * 2.0 - 1.0; tnd += vec3(0.0, q.y, q.x) * tw.x; }
        if (tw.y > 0.0) { vec3 q = textureGrad(normalMap, tp.xz, tdx.xz, tdy.xz).xyz * 2.0 - 1.0; tnd += vec3(q.x, 0.0, q.y) * tw.y; }
        if (tw.z > 0.0) { vec3 q = textureGrad(normalMap, tp.xy, tdx.xy, tdy.xy).xyz * 2.0 - 1.0; tnd += vec3(q.x, q.y, 0.0) * tw.z; }
        normal = normalize(normal + (viewMatrix * vec4(tnd, 0.0)).xyz * normalScale.x);`);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vRW;\nvarying vec3 vRN;\n${NOISE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          vec4 rp = vec4(transformed, 1.0);
          vec3 rnW = objectNormal;
          #ifdef USE_INSTANCING
            rp = instanceMatrix * rp;
            rnW = mat3(instanceMatrix) * rnW;
          #endif
          rp = modelMatrix * rp;
          float rk = (rockN(rp.xyz) - 0.32) * ${amp.toFixed(3)};
          transformed += objectNormal * rk;
          vRN = normalize(mat3(modelMatrix) * rnW);
          vRW = rp.xyz + vRN * rk;
        }`);
    // normal da superfície deslocada (derivadas), misturada com o mapa de relevo
    if (amp > 0) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
      vec3 rdx = dFdx(vViewPosition);
      vec3 rdy = dFdy(vViewPosition);
      vec3 rockGeo = normalize(cross(rdx, rdy));
      normal = normalize(mix(normal, rockGeo, 0.7));
      nonPerturbedNormal = normal;`);
  };
  m.customProgramCacheKey = () => `rock${amp}|${tex}`;
  return m;
}

export function decorateCaves(ctx) {
  const { maze, rng, batch, M, level, group, game } = ctx;
  const { W, H, cell, height } = maze;
  const rock = rockMaterial(ctx.wallMat);
  const still = rockMaterial(ctx.wallMat, 0, 0.36); // teto, estalactites e pedras soltas
  ctx.disposables.push(rock, still);
  const T = maze.wallT;
  const inst = (geo, mat, list, place) => {
    // em blocos de ~18 m: o que está fora da vista nem é desenhado
    const blocks = new Map();
    list.forEach((it, i) => {
      const k = `${Math.floor(it.x / 18)},${Math.floor(it.z / 18)}`;
      if (!blocks.has(k)) blocks.set(k, []);
      blocks.get(k).push([it, i]);
    });
    const o = new THREE.Object3D();
    for (const part of blocks.values()) {
      const mesh = new THREE.InstancedMesh(geo, mat, part.length);
      part.forEach(([it, i], n) => {
        o.scale.set(1, 1, 1);
        o.rotation.set(0, 0, 0);
        place(o, it, i);
        o.updateMatrix();
        mesh.setMatrixAt(n, o.matrix);
      });
      mesh.computeBoundingSphere();
      mesh.boundingSphere.radius += 0.6; // o relevo da rocha sai do bloco
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
  };
  // ---- paredes
  const wall = new THREE.BoxGeometry(cell + T * 0.4, height + 0.6, T * 0.8, 12, 13, 2);
  const part = new THREE.BoxGeometry(maze.partialLen + T * 0.4, height + 0.6, T * 0.8, 6, 13, 2);
  const at = (o, s) => {
    o.position.set(s.x, height / 2, s.z);
    o.rotation.y = s.rot;
  };
  inst(wall, rock, ctx.segs.full, at);
  inst(part, rock, ctx.segs.part, at);
  // cantos: pedras grandes escondem as quinas
  const corners = new Map();
  for (const s of ctx.segs.full) {
    const h = cell / 2;
    for (const k of [-1, 1]) {
      const x = s.x + (s.rot ? 0 : k * h);
      const z = s.z + (s.rot ? k * h : 0);
      corners.set(`${Math.round(x * 4)},${Math.round(z * 4)}`, { x, z });
    }
  }
  const boulder = new THREE.CylinderGeometry(T * 0.62, T * 0.78, height + 0.6, 14, 12, true);
  inst(boulder, rock, [...corners.values()], (o, c, i) => {
    o.position.set(c.x, height / 2, c.z);
    o.rotation.y = i * 1.7;
    o.scale.set(1 + (i % 3) * 0.12, 1, 1 + (i % 4) * 0.08);
  });
  for (const p of maze.pillars) ctx.addBox({ minX: p.x - 0.45, maxX: p.x + 0.45, minZ: p.z - 0.45, maxZ: p.z + 0.45 });
  inst(boulder, rock, maze.pillars, (o, c, i) => {
    o.position.set(c.x, height / 2, c.z);
    o.rotation.y = i;
  });

  // ---- teto ondulado (CPU: a altura também posiciona as estalactites)
  const fbm = new FBM(mulberry32(level.seed ^ 0xcafe), 9, 4);
  const size = W * cell;
  const top = (x, z) => height + 0.35 - fbm.sample(x / size, z / size) * 1.25;
  level.ceilAt = top; // o Rastejante anda por ele
  const N = Math.min(170, Math.round(size / 0.62));
  const cg = new THREE.PlaneGeometry(size, H * cell, N, N).rotateX(Math.PI / 2);
  const cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i) + size / 2;
    const z = cp.getZ(i) + (H * cell) / 2;
    cp.setXYZ(i, x, top(x, z), z);
  }
  cg.computeVertexNormals();
  const ceil = new THREE.Mesh(cg, still);
  group.add(ceil);
  // ---- estalactites e estalagmites
  const spike = new THREE.ConeGeometry(0.5, 1, 9, 7);
  const sp = spike.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const y = sp.getY(i);
    const k = 1 + Math.sin(y * 17) * 0.13 + Math.sin(y * 7 + 2) * 0.1;
    sp.setXYZ(i, sp.getX(i) * k, y, sp.getZ(i) * k);
  }
  spike.computeVertexNormals();
  const down = [];
  const upList = [];
  for (const c of ctx.openCells) {
    const cc = ctx.cellCenter(c.x, c.y);
    for (let i = 0; i < 5; i++) {
      if (rng() > 0.72) continue;
      const x = cc.x + (rng() - 0.5) * cell * 0.95;
      const z = cc.z + (rng() - 0.5) * cell * 0.95;
      const l = 0.25 + rng() ** 2 * 1.35;
      down.push({ x, z, l, r: 0.1 + l * 0.17, y: top(x, z) });
      if (rng() < 0.3 && ctx.collision.overlaps(x, z, 0.5)) upList.push({ x, z, l: l * 0.8, r: 0.16 + l * 0.16 });
    }
    // no canto da célula, colunas: teto e chão quase se encontram
    if (!ctx.isReserved(c.x, c.y) && rng() < 0.2) {
      const p = ctx.corner(c.x, c.y, Math.floor(rng() * 4), 0.75);
      upList.push({ x: p.x, z: p.z, l: 1.4 + rng() * 0.8, r: 0.42 });
      down.push({ x: p.x, z: p.z, l: 1.1 + rng() * 0.6, r: 0.36, y: top(p.x, p.z) });
      ctx.addBox({ ...P.aabb(p.x, p.z, 0.26, 0.26) }, { sight: false });
    }
  }
  inst(spike, still, down, (o, s, i) => {
    o.position.set(s.x, s.y - s.l / 2 + 0.12, s.z);
    o.rotation.set(Math.PI, i, 0);
    o.scale.set(s.r * 2, s.l, s.r * 2);
  });
  inst(spike, still, upList, (o, s, i) => {
    o.position.set(s.x, s.l / 2 - 0.03, s.z);
    o.rotation.y = i;
    o.scale.set(s.r * 2, s.l, s.r * 2);
  });
  // entulho
  const stones = [];
  for (const c of ctx.openCells) for (let i = 0; i < 4; i++) {
    const cc = ctx.cellCenter(c.x, c.y);
    stones.push({ x: cc.x + (rng() - 0.5) * cell, z: cc.z + (rng() - 0.5) * cell, s: 0.04 + rng() ** 3 * 0.34 });
  }
  inst(new THREE.DodecahedronGeometry(1, 0), still, stones, (o, s, i) => {
    o.position.set(s.x, s.s * 0.25, s.z);
    o.rotation.set(i, i * 2, i * 3);
    o.scale.set(s.s, s.s * 0.6, s.s * 0.9);
  });

  mushrooms(ctx, inst);
  ninthRoad(ctx);
  tarPools(ctx);
  springs(ctx);
  camp(ctx);
  scenery(ctx, top);
  addReflections(ctx, { wet: 0.12, power: 1.6, range: 22, size: 0.25 });
  // ossos
  const bone = new THREE.MeshStandardMaterial({ color: 0xb8ab8e, roughness: 0.7 });
  ctx.disposables.push(bone);
  for (const c of ctx.openCells) {
    if (rng() > 0.05) continue;
    const p = ctx.corner(c.x, c.y, Math.floor(rng() * 4), 0.9);
    batch.add(P.UNIT.sphere, bone, P.xf(p.x, 0.08, p.z, rng() * 6, 0.085, 0.095, 0.11));
    for (let i = 0; i < 5; i++) batch.add(P.UNIT.cylLow, bone, P.xf(p.x + (rng() - 0.5) * 0.9, 0.025, p.z + (rng() - 0.5) * 0.9, rng() * 6, 0.016, 0.24 + rng() * 0.15, 0.016, 0, Math.PI / 2));
  }
  if (!game.flags.caveHint && !ctx.preview) {
    game.flags.caveHint = true;
    game.flags.journalTips.add('Nível 8: siga as estacas de luz laranja (a 9ª Estrada). O que anda no teto é cego: pare de fazer barulho e ele passa.');
  }
}

/** Buracos de luz com raiz e samambaia, drusas de cristal, poças onde pinga. */
function scenery(ctx, top) {
  const { rng, batch, M } = ctx;
  const gems = [[0x9a78e0, [0.1, 0.05, 0.2]], [0x6fb8d8, [0.03, 0.12, 0.17]], [0xd8b070, [0.14, 0.08, 0.02]]].map(([color, e]) => new THREE.MeshStandardMaterial({ color, roughness: 0.12, metalness: 0.05, emissive: new THREE.Color(...e) }));
  const leaf = new THREE.MeshStandardMaterial({ color: 0x41603a, roughness: 0.8, side: THREE.DoubleSide });
  ctx.disposables.push(...gems, leaf);
  const free = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y));
  const pick = () => free.splice(Math.floor(rng() * free.length), 1)[0];
  const wet = [];
  for (let i = 0; i < 3 && free.length; i++) {
    const c = pick();
    const q = ctx.cellCenter(c.x, c.y);
    const x = q.x + (rng() - 0.5) * 0.8;
    const z = q.z + (rng() - 0.5) * 0.8;
    lightShaft(ctx, x, z, top(x, z), [0xa8c4d4, 0xc4ccb8, 0x9ab4d8][i]);
    for (let k = 0; k < 4; k++) roots(batch, M.darkWood, x + (rng() - 0.5) * 1.1, top(x, z) + 0.12, z + (rng() - 0.5) * 1.1, rng, 0.9 + rng() * 0.6);
    for (let k = 0; k < 6; k++) fern(batch, leaf, x + (rng() - 0.5) * 1.7, z + (rng() - 0.5) * 1.7, rng, 0.35 + rng() * 0.35);
    wet.push({ x: x + 0.2, z: z - 0.1, r: 0.6, top: top(x, z) });
  }
  let lit = 0;
  for (const c of ctx.openCells) {
    const ms = ctx.mounts(c.x, c.y);
    if (!ms.length || rng() > 0.13) continue;
    const m = ms[Math.floor(rng() * ms.length)];
    const k = Math.floor(rng() * 3);
    const o = (rng() - 0.5) * 1.8;
    const x = m.x + m.nx * 0.3 - m.nz * o;
    const z = m.z + m.nz * 0.3 + m.nx * o;
    const up = rng() < 0.2;
    crystals(batch, gems[k], x, up ? top(x, z) + 0.03 : 0, z, rng() * 6, 0.4 + rng() * 0.55, rng, up);
    if (rng() < 0.6) crystals(batch, gems[k], x + m.nx * 0.2 + m.nz * 0.35, 0, z + m.nz * 0.2 - m.nx * 0.35, rng() * 6, 0.22 + rng() * 0.2, rng);
    if (lit++ < 7) ctx.level.addGlow(x + m.nx * 0.3, z + m.nz * 0.3, { y: 0.55, color: [0x9a70ff, 0x58c0ff, 0xffb050][k], mul: 0.35 });
  }
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y) || rng() > 0.16) continue;
    const q = ctx.cellCenter(c.x, c.y);
    const x = q.x + (rng() - 0.5) * 1.6;
    const z = q.z + (rng() - 0.5) * 1.6;
    wet.push({ x, z, r: 0.35 + rng() * 0.7, top: top(x, z) });
  }
  puddles(ctx, wet);
}

/** Parada da 9ª Estrada: alguém dormiu aqui até outro dia. */
function camp(ctx) {
  const { maze, rng, batch, M, level } = ctx;
  const { cell } = maze;
  const rooms = maze.rooms.filter((r) => r.w * r.h >= 4);
  for (const r of rooms) {
    const c = { x: r.x0, y: r.y0 };
    if (ctx.isReserved(c.x, c.y) || ctx.isReserved(c.x + 1, c.y) || ctx.isSealed(c.x, c.y)) continue;
    const q = ctx.cellCenter(c.x, c.y);
    if (ctx.collision.overlaps(q.x, q.z, 1)) continue;
    const canvas = new THREE.MeshStandardMaterial({ color: 0x8a7a4a, roughness: 0.95 });
    const hot = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.8, 0.12) });
    ctx.disposables.push(canvas, hot);
    ctx.addBox({ ...tent(batch, M, canvas, q.x, q.z, 0.9), top: 1.2 }, { sight: false });
    const fx = q.x + cell * 0.55;
    const fz = q.z + cell * 0.42;
    embers(batch, M, ctx.wallMat, fx, fz, rng, hot);
    const glow = level.addGlow(fx, fz, { y: 0.45, color: 0xff7a2a, mul: 0.8 });
    signBoard(ctx, q.x + cell * 0.85, q.z - 0.6, 0.35, ['9ª ESTRADA', 'siga as luzes laranja', 'fale baixo. ELE OUVE'], { w: 1.15, h: 0.52 });
    batch.add(P.UNIT.box, M.crate, P.xf(q.x - 0.2, 0.2, q.z + 1.35, 0.4, 0.4, 0.4, 0.4));
    batch.add(P.UNIT.cyl, M.metal, P.xf(fx + 0.55, 0.07, fz - 0.2, 0, 0.055, 0.14, 0.055));
    ctx.lootSpots.push(new THREE.Vector3(q.x - 0.2, 0.42, q.z + 1.35), new THREE.Vector3(fx - 0.6, 0.02, fz + 0.3));
    let rest = true;
    ctx.addInteractable({
      position: new THREE.Vector3(fx, 0.25, fz),
      radius: 2,
      facing: 0.4,
      label: () => 'Esquentar as mãos na brasa',
      enabled: () => rest,
      action: (g) => {
        rest = false;
        g.player.sanity = Math.min(1, g.player.sanity + 0.25);
        g.player.stamina = 1;
        g.toast('Ainda está quente. Quem dormiu aqui saiu faz pouco, e saiu correndo.', 3.5);
      },
    });
    ctx.onUpdate(() => {
      const t = level.uTime.value;
      const k = 0.72 + Math.sin(t * 2.3) * 0.14 + Math.sin(t * 7.1) * 0.07;
      hot.color.setRGB(3.6 * k, 0.9 * k * k, 0.12);
      glow.cur = glow.level = k;
    });
    return;
  }
}

function mushrooms(ctx, inst) {
  const { rng, level } = ctx;
  const cap = new THREE.MeshStandardMaterial({ color: 0x1b5a5c, roughness: 0.35, emissive: new THREE.Color(0.12, 1.5, 1.25) });
  const stem = new THREE.MeshStandardMaterial({ color: 0x9fc9bd, roughness: 0.6, emissive: new THREE.Color(0.02, 0.18, 0.16) });
  ctx.disposables.push(cap, stem);
  const caps = [];
  let glows = 0;
  for (const c of ctx.openCells) {
    if (rng() > 0.17) continue;
    const ms = ctx.mounts(c.x, c.y);
    if (!ms.length) continue;
    const m = ms[Math.floor(rng() * ms.length)];
    const n = 4 + Math.floor(rng() * 8);
    const cx = m.x + m.nx * 0.45 - m.nz * (rng() - 0.5) * 1.5;
    const cz = m.z + m.nz * 0.45 + m.nx * (rng() - 0.5) * 1.5;
    for (let i = 0; i < n; i++) caps.push({ x: cx + (rng() - 0.5) * 0.7, z: cz + (rng() - 0.5) * 0.7, h: 0.05 + rng() * 0.2, r: 0.03 + rng() * 0.07 });
    if (glows++ < 26) level.addGlow(cx, cz, { y: 0.5, color: 0x37e8cf, mul: 0.5 });
  }
  inst(new THREE.SphereGeometry(1, 12, 6, 0, 6.283, 0, 1.7), cap, caps, (o, s) => {
    o.position.set(s.x, s.h, s.z);
    o.scale.set(s.r, s.r * 0.75, s.r);
  });
  inst(new THREE.CylinderGeometry(0.22, 0.3, 1, 6), stem, caps, (o, s) => {
    o.position.set(s.x, s.h / 2, s.z);
    o.scale.set(s.r, s.h, s.r);
  });
  let t = 0;
  ctx.onUpdate((dt) => {
    t += dt;
    cap.emissive.setRGB(0.12, 1.3 + Math.sin(t * 0.9) * 0.35, 1.1 + Math.sin(t * 0.9) * 0.3);
  });
}

/** Estacas com luz laranja até a porta do trigal. */
function ninthRoad(ctx) {
  const { maze, batch, M, level } = ctx;
  const door = level.portals.find((p) => p.target === 'wheat');
  if (!door) return;
  const c = worldToCell(maze, door.position.x, door.position.z);
  const path = findPath(maze, ctx.spawnCell.x, ctx.spawnCell.y, c.x, c.y);
  const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 1.7, 0.35), fog: false });
  ctx.disposables.push(lamp);
  path.forEach((q, i) => {
    if (i % 3 !== 1) return;
    const p = ctx.corner(q.x, q.y, (i * 7) % 4, 0.95);
    batch.add(P.UNIT.cyl, M.darkMetal, P.xf(p.x, 0.55, p.z, 0, 0.022, 1.1, 0.022));
    batch.add(P.UNIT.box, M.yellow, P.xf(p.x, 1.0, p.z, i, 0.2, 0.13, 0.02));
    batch.add(P.UNIT.sphere, lamp, P.xf(p.x, 1.13, p.z, 0, 0.035, 0.035, 0.035));
    level.addGlow(p.x, p.z, { y: 1.15, color: 0xff9a3c, mul: 0.75 });
  });
}

/** Piche: segura as pernas; quem para nele afunda para outro nível. */
function tarPools(ctx) {
  const { rng, level, group, maze } = ctx;
  const tar = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.05, metalness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 });
  ctx.disposables.push(tar);
  const pools = [];
  const cells = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y) && ctx.dist[c.y * maze.W + c.x] > 5);
  for (let i = 0; i < 3 && cells.length; i++) {
    const c = cells.splice(Math.floor(rng() * cells.length), 1)[0];
    const cc = ctx.cellCenter(c.x, c.y);
    ctx.reserve(c.x, c.y);
    const r = 1 + rng() * 0.35;
    const g = new THREE.CircleGeometry(r, 30).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let k = 1; k < p.count; k++) {
      const a = Math.atan2(p.getZ(k), p.getX(k));
      const s = 1 + Math.sin(a * 3 + i) * 0.12 + Math.sin(a * 5) * 0.06;
      p.setXYZ(k, p.getX(k) * s, 0, p.getZ(k) * s);
    }
    const m = new THREE.Mesh(g, tar);
    m.position.set(cc.x, 0.015, cc.z);
    group.add(m);
    const bub = Array.from({ length: 4 }, () => {
      const b = new THREE.Mesh(P.UNIT.sphere, tar);
      group.add(b);
      return { b, t: rng() * 3, x: 0, z: 0 };
    });
    pools.push({ x: cc.x, z: cc.z, r, bub });
  }
  const inTar = (x, z) => pools.find((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < (q.r * 0.92) ** 2);
  level.speedAt = (x, z) => ((level.game?.player.air || 0) < 0.05 && inTar(x, z) ? 0.3 : 1);
  let sunk = 0;
  ctx.onUpdate((dt, game) => {
    level.game = game;
    for (const q of pools) for (const b of q.bub) {
      b.t -= dt;
      if (b.t < 0) {
        b.t = 1.4 + Math.random() * 3;
        const a = Math.random() * 6.28;
        const r = Math.random() * q.r * 0.7;
        b.x = q.x + Math.cos(a) * r;
        b.z = q.z + Math.sin(a) * r;
      }
      const k = b.t < 0.7 ? Math.sin((b.t / 0.7) * Math.PI) : 0;
      b.b.position.set(b.x, 0, b.z);
      b.b.scale.setScalar(0.001 + k * 0.11);
    }
    const p = game.player;
    if (!inTar(p.pos.x, p.pos.z) || (p.air || 0) > 0.05 || p.hidden) {
      sunk = Math.max(0, sunk - dt * 2);
      return;
    }
    sunk += dt * (p.speed < 0.4 ? 1.6 : 0.6);
    p.landDip = Math.max(p.landDip || 0, Math.min(0.9, sunk * 0.2));
    p.stamina = Math.max(0, p.stamina - dt * 0.12);
    if (sunk > 1 && !game.flags.tarHint) {
      game.flags.tarHint = true;
      game.toast('O piche puxa as pernas. Não pare!', 3);
    }
    if (sunk > 5 && !game.world.busy) {
      sunk = 0;
      hurt(game, { sanity: 0.1, red: 0.2, msg: 'O piche fecha por cima da sua cabeça. Do outro lado, há chão.' });
      game.world.transition('random', { effect: 'noclip', fall: true });
    }
  });
}

/** Nascente de Água de Amêndoas: um gole por nível. */
function springs(ctx) {
  const { rng, group, maze, batch, game } = ctx;
  const mat = new THREE.MeshStandardMaterial({ color: 0xd9d3bd, roughness: 0.05, emissive: new THREE.Color(0.16, 0.15, 0.1), polygonOffset: true, polygonOffsetFactor: -2 });
  ctx.disposables.push(mat);
  const cells = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y) && ctx.mounts(c.x, c.y).length && ctx.dist[c.y * maze.W + c.x] > 3);
  for (let i = 0; i < 2 && cells.length; i++) {
    const c = cells.splice(Math.floor(rng() * cells.length), 1)[0];
    ctx.reserve(c.x, c.y);
    const m = ctx.mounts(c.x, c.y)[0];
    const x = m.x + m.nx * 1.05;
    const z = m.z + m.nz * 1.05;
    const pool = new THREE.Mesh(new THREE.CircleGeometry(0.62, 26).rotateX(-Math.PI / 2), mat);
    pool.position.set(x, 0.03, z);
    group.add(pool);
    for (let k = 0; k < 13; k++) {
      const a = (k / 13) * 6.283;
      batch.add(P.UNIT.sphere, ctx.wallMat, P.xf(x + Math.cos(a) * 0.68, 0.05, z + Math.sin(a) * 0.68, k, 0.13 + rng() * 0.07, 0.1 + rng() * 0.06, 0.15));
    }
    ctx.addFixture({ x, y: 0.7, z, ly: 0.7, style: 'none', type: 'normal', color: 0xfff3cf, intensityMul: 0.45 });
    let dry = false;
    ctx.addInteractable({
      position: new THREE.Vector3(x, 0.2, z),
      radius: 2.1,
      facing: 0.4,
      label: () => 'Beber da nascente',
      enabled: () => !dry,
      action: (g) => {
        dry = true;
        mat.emissive.multiplyScalar(0.4);
        g.audio.drink();
        g.player.sanity = Math.min(1, g.player.sanity + 0.4);
        g.player.energy = Math.min(1, g.player.energy + 0.25);
        g.toast('Água de Amêndoas, gelada, direto da pedra. A cabeça clareia.', 3);
      },
    });
  }
  void game;
}
