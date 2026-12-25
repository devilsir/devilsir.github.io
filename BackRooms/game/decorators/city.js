// =============================================================================
// game/decorators/city.js — Nível 11 — A Cidade que Nunca Dorme
// Uma cidade inteira acesa e sem dono. Prédios de épocas misturadas, blocos pretos
// lacrados, semáforos trabalhando para ninguém. Quando você não está olhando,
// alguns carros andam um pouco. Quem passa na calçada não tem rosto.
//   shiftingCars   carros que só trocam de vaga fora da sua vista
// =============================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as P from '../props/index.js';
import * as S from '../props/street.js';
import { parkBench, tree } from '../props/street.js';
import { facadeMaterial, tower, shopMaterial, shopPane } from '../props/facade.js';
import { addReflections } from '../reflections.js';
import { makeCanvas, ctx2d, mulberry32, toTexture } from '../../engine/textures/util.js';
import { skyDome } from './wheat.js';
import { carAlarm } from '../traps.js';

const NEON = [
  ['HOTEL', '#ff4d6a'], ['24 HORAS', '#35e0ff'], ['PASTELARIA', '#ffd23f'], ['CINE ROXY', '#ff8a2a'], ['BILHAR', '#7dff5a'], ['SONHOS', '#b06bff'],
  ['RELÓGIOS', '#ffe9a0'], ['FOTO 1 HORA', '#ff5fd0'], ['BANCO', '#9fd0ff'], ['SAUNA', '#ff6a3a'], ['LAMEN', '#ff4030'], ['ABERTO', '#5affc0'],
];

function roadTexture() {
  const c = makeCanvas(256, 256);
  const k = ctx2d(c);
  k.fillStyle = 'rgba(226,222,205,0.85)';
  for (let i = 0; i < 7; i++) k.fillRect(12 + i * 35, 8, 20, 240);
  k.globalCompositeOperation = 'destination-out';
  const r = mulberry32(6);
  for (let i = 0; i < 900; i++) {
    k.globalAlpha = r();
    k.fillRect(r() * 256, r() * 256, r() * 7, r() * 4);
  }
  return toTexture(c, { srgb: true });
}

/** Vidro negro: sem janela nenhuma, mas espelha as luzes acesas dos vizinhos. */
function monolith() {
  const m = new THREE.MeshStandardMaterial({ color: 0x08080b, roughness: 0.1, metalness: 0.3 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMW = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMW;\nfloat mh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }')
      .replace('#include <emissivemap_fragment>', `
        vec3 mn = normalize(cross(dFdx(vMW), dFdy(vMW)));
        vec3 mv = normalize(vMW - cameraPosition);
        vec3 mr = reflect(mv, mn);
        float fr = 0.07 + 0.93 * pow(1.0 - abs(dot(mn, mv)), 3.0);
        // a cidade no espelho: silhueta de prédios e janelas acesas, um pouco tortas
        vec2 q = vec2(atan(mr.x, mr.z) * 9.0 + sin(vMW.y * 0.7) * 0.03, mr.y / max(length(mr.xz), 0.05));
        float b = floor(q.x);
        float top = 0.25 + mh(vec2(b, 3.0)) * 0.9;
        vec2 w = vec2(fract(q.x) * 5.0, q.y * 14.0);
        float win = step(0.72, mh(floor(w) + b * 7.0)) * step(0.2, fract(w.x)) * step(fract(w.x), 0.75) * step(0.25, fract(w.y)) * step(fract(w.y), 0.8);
        vec3 refl = mix(vec3(0.045, 0.028, 0.06), vec3(0.015, 0.015, 0.022), step(q.y, top)) + vec3(1.0, 0.74, 0.42) * win * step(q.y, top - 0.04) * step(0.02, q.y);
        // emendas das placas
        vec2 pl = abs(fract(vec2(vMW.x + vMW.z, vMW.y) / vec2(2.4, 3.6)) - 0.5);
        totalEmissiveRadiance += refl * fr * 1.6 + vec3(0.012, 0.012, 0.016) * step(0.492, max(pl.x, pl.y));`);
  };
  m.customProgramCacheKey = () => 'monolito';
  return m;
}

export function decorateCity(ctx) {
  const { maze, rng, batch, M, level, group } = ctx;
  const { W, H, cell } = maze;
  skyDome(ctx, { top: 0x0a0d1c, low: 0x2a2436, cloud: 0.9, speed: 0.012, glow: 0x3a2412 });
  const { mats, trims } = towerMaterials(ctx);
  const shop = shopMaterial(level.uTime);
  const bark = new THREE.MeshStandardMaterial({ color: 0x4a3b2c, roughness: 1 });
  const leaf = S.leafMaterial(0xb8c8a0);
  const beacon = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.3, 0.2), fog: false }); // luz vermelha no alto dos prédios
  ctx.disposables.push(shop, bark, leaf, leaf.map, beacon);
  ctx.onUpdate(() => beacon.color.setRGB(level.uTime.value % 2.6 < 1.3 ? 5 : 0.25, 0.1, 0.08));
  const glows = []; // letreiros que também se refletem no asfalto
  const mono = monolith();
  const walk = new THREE.MeshStandardMaterial({ color: 0x6d6a63, roughness: 0.92 });
  const zebra = new THREE.MeshStandardMaterial({ map: roadTexture(), transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  ctx.disposables.push(mono, walk, zebra, zebra.map);
  const isStreet = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !maze.solid[y * W + x];
  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  const fronts = []; // fachadas livres viradas para a rua

  // ---- quarteirões 2×2: um prédio por quarteirão ou quatro menores
  for (let by = 1; by < H; by += 3) for (let bx = 1; bx < W; bx += 3) {
    if (!maze.solid[by * W + bx]) {
      plaza(ctx, bx, by, bark, leaf);
      continue;
    }
    const x0 = bx * cell;
    const z0 = by * cell;
    const D = cell * 2;
    batch.add(P.UNIT.box, walk, P.xf(x0 + D / 2, 0.06, z0 + D / 2, 0, D - 0.3, 0.12, D - 0.3));
    // meio-fio de pedra
    for (const [dx, dz] of dirs) batch.add(P.UNIT.box, M.concrete, P.xf(x0 + D / 2 + dx * (D / 2 - 0.1), 0.07, z0 + D / 2 + dz * (D / 2 - 0.1), 0, dx ? 0.2 : D - 0.1, 0.15, dx ? D - 0.1 : 0.2));
    const put = (cx, cz, w, h, k) => {
      if (k < 0) {
        batch.add(P.UNIT.box, mono, P.xf(cx, h / 2, cz, 0, w, h, w));
        // nenhuma janela. Menos uma, acesa, com alguém
        const [nx, nz] = dirs[Math.floor(rng() * 4)];
        const at = batch.at(cx + nx * (w / 2 + 0.02) + nz * (rng() - 0.5) * w * 0.6, 7.5 + rng() * 6, cz + nz * (w / 2 + 0.02) + nx * (rng() - 0.5) * w * 0.6, Math.atan2(nx, nz));
        at.part(P.UNIT.box, M.bulbWarm, 0, 0, 0, 1.1, 1.5, 0.02);
        at.part(P.UNIT.sphere, M.black, 0.08, 0.05, 0.02, 0.13, 0.17, 0.01);
        at.part(P.UNIT.sphere, M.black, 0.08, -0.5, 0.02, 0.3, 0.42, 0.01);
        at.part(P.UNIT.box, M.black, 0, 0, 0.02, 0.04, 1.5, 0.03);
        batch.add(P.UNIT.box, M.concrete, P.xf(cx, h + 0.2, cz, 0, w + 0.3, 0.5, w + 0.3));
      } else h = tower(batch, mats[k], trims[k], cx, cz, w, w, h, rng() * 90);
      ctx.addBox(P.aabb(cx, cz, w / 2, w / 2));
      if (h > 26) {
        batch.add(P.UNIT.cylLow, M.darkMetal, P.xf(cx, h + 2.4, cz, 0, 0.04, 4.8, 0.04));
        batch.add(P.UNIT.sphere, beacon, P.xf(cx, h + 4.85, cz, 0, 0.13, 0.13, 0.13));
      } else if (rng() < 0.6) S.waterTank(batch, M, cx + w * 0.2, h, cz - w * 0.15, 0.95);
      return h;
    };
    const big = rng() < 0.42;
    if (big) {
      const w = D - 3.4;
      const m = rng() < 0.14 ? -1 : Math.floor(rng() * 4);
      const h = put(x0 + D / 2, z0 + D / 2, w, 22 + rng() * 34, m);
      for (const [dx, dy] of dirs) for (const o of [-0.25, 0.25]) if (m >= 0) fronts.push({ x: x0 + D / 2 + dx * (w / 2) + dy * o * w, z: z0 + D / 2 + dy * (w / 2) + dx * o * w, nx: dx, nz: dy, h, k: m, w: w / 2 });
    } else {
      const w = cell - 1.75;
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const cx = x0 + (i + 0.5) * cell + (i ? -0.4 : 0.4) * 0.6;
        const cz = z0 + (j + 0.5) * cell + (j ? -0.4 : 0.4) * 0.6;
        const k = Math.floor(rng() * 4);
        const h = put(cx, cz, w, 9 + rng() * 22, k);
        for (const [dx, dy] of dirs) if (isStreet(bx + i + dx, by + j + dy)) fronts.push({ x: cx + dx * (w / 2), z: cz + dy * (w / 2), nx: dx, nz: dy, h, k, w });
      }
    }
  }
  // ---- a cidade continua para lá da seção: quarteirões só para a vista
  const far = mulberry32(level.seed ^ 0xc17);
  const ground = new THREE.MeshStandardMaterial({ color: 0x17171b, roughness: 1 });
  ctx.disposables.push(ground);
  batch.add(P.UNIT.box, ground, P.xf((W * cell) / 2, -0.06, (H * cell) / 2, 0, (W + 14) * cell, 0.02, (H + 14) * cell));
  for (let by = -5; by < H + 5; by += 3) for (let bx = -5; bx < W + 5; bx += 3) {
    if (bx > 0 && by > 0 && bx < W - 1 && by < H - 1) continue;
    const h = 14 + far() * 40;
    const w = cell * 2 - 2 - far() * 3;
    const x = (bx + 1) * cell;
    const z = (by + 1) * cell;
    const k = Math.floor(far() * 4);
    const top = tower(batch, mats[k], trims[k], x, z, w, w, h, far() * 90);
    if (top > 34) batch.add(P.UNIT.sphere, beacon, P.xf(x, top + 1.2, z, 0, 0.16, 0.16, 0.16));
  }
  for (let i = fronts.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [fronts[i], fronts[j]] = [fronts[j], fronts[i]];
  }

  // ---- portas que levam a outros níveis, na fachada
  for (const [target, style, text, col, prompt] of [['mall', 'reinforced', 'SHOPPING', '#ffd23f', 'Entrar no shopping'], ['arcade', 'party', 'PIZZA & FLIPER', '#ff3fa4', 'Entrar na pizzaria'], ['wheat', 'wood', 'ESTRADA', '#c9e08a', 'Sair da cidade pela estrada velha']]) {
    const f = fronts.pop();
    if (!f) break;
    ctx.addPortal({ kind: 'door', style, label: '', mount: f, target, prompt, route: true });
    neon(ctx, f, text, col, 3.2);
    glows.push({ x: f.x + f.nx * 0.2, y: 3.2, z: f.z + f.nz * 0.2, color: new THREE.Color(col).multiplyScalar(2.6), size: 1.5 });
    ctx.addFixture({ x: f.x + f.nx * 0.8, y: 2.8, z: f.z + f.nz * 0.8, style: 'none', type: 'normal', color: col, intensityMul: 0.55, size: 0.01 });
  }
  // ---- térreo: lojas, portarias, aparelhos de ar e escadas de incêndio
  let signs = 0;
  let blades = 0;
  let ladders = 0;
  for (const f of fronts) {
    const ry = Math.atan2(f.nx, f.nz);
    const p = batch.at(f.x + f.nx * 0.03, 0.12, f.z + f.nz * 0.03, ry);
    for (let y = 2; y < Math.min(6, f.h / 3.1); y++) if (rng() < 0.3) S.acUnit(p, M, (rng() < 0.5 ? -1 : 1) * f.w * 0.28, y * 3.1 + 0.52);
    if (rng() > 0.62) {
      entrance(p, M, trims[f.k], rng);
      if (f.k === 0 && ladders < 5 && f.h > 11 && rng() < 0.7) {
        ladders++;
        S.fireEscape(p, M, Math.min(5, Math.floor(f.h / 3.1) - 1), 3.1);
      }
      continue;
    }
    const lit = rng() < 0.66;
    storefront(p, M, trims[f.k], shop, lit, rng);
    if (lit && signs < 14) {
      signs++;
      const [t, c] = NEON[Math.floor(rng() * NEON.length)];
      const y = 3.55 + rng() * 0.3;
      if (blades < 5 && f.h > 12 && rng() < 0.45) {
        blades++;
        bladeSign(ctx, f, t, c);
        glows.push({ x: f.x + f.nx * 0.7, y: 5.2, z: f.z + f.nz * 0.7, color: new THREE.Color(c).multiplyScalar(3.2), size: 0.7 });
      } else {
        neon(ctx, f, t, c, y);
        glows.push({ x: f.x + f.nx * 0.2, y, z: f.z + f.nz * 0.2, color: new THREE.Color(c).multiplyScalar(2.4), size: 1.5 });
      }
      glows.push({ x: f.x + f.nx * 0.2, y: 1.6, z: f.z + f.nz * 0.2, color: new THREE.Color(1.3, 1.2, 1), size: 1.2 }); // a vitrine
      ctx.addFixture({ x: f.x + f.nx * 1.1, y: 2.9, z: f.z + f.nz * 1.1, style: 'none', type: rng() < 0.25 ? 'flicker' : 'normal', color: c, intensityMul: 0.45, size: 0.01 });
    }
    for (let i = 0; i < 2; i++) if (rng() < 0.5) ctx.lootSpots.push(new THREE.Vector3(f.x + f.nx * (0.9 + rng()) - f.nz * (rng() - 0.5) * 3, 0.13, f.z + f.nz * (0.9 + rng()) + f.nx * (rng() - 0.5) * 3));
  }

  // ---- ruas: postes, faixas, semáforos, carros, bancos
  const lights = [];
  const spots = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isStreet(x, y)) continue;
    const cc = ctx.cellCenter(x, y);
    const cross = x % 3 === 0 && y % 3 === 0;
    if (cross) {
      for (const [dx, dy] of dirs) {
        if (!isStreet(x + dx, y + dy)) continue;
        batch.add(P.UNIT.plane, zebra, P.xf(cc.x + dx * cell * 0.4, 0.012, cc.z + dy * cell * 0.4, 0, 1.5, cell * 0.72, 1, -Math.PI / 2, dx ? 0 : Math.PI / 2));
      }
      if (rng() < 0.7) lights.push(signal(ctx, cc.x + cell * 0.42, cc.z + cell * 0.42, rng() * 9));
      const k = Math.floor(rng() * 4);
      const p = ctx.corner(x, y, k, 0.9);
      const lamp = S.curvedLamp(batch, M, p.x, p.z, Math.atan2(cc.x - p.x, cc.z - p.z) - Math.PI / 2, 6);
      // na calçada da esquina: hidrante, lixeira ou caixa de correio
      const q = { x: p.x + Math.sign(p.x - cc.x) * 1.5, z: p.z + Math.sign(p.z - cc.z) * 1.5 };
      const what = rng();
      if (what < 0.8 && !ctx.collision.overlaps(q.x, q.z, 0.3)) ctx.addBox(what < 0.28 ? S.hydrant(batch, M, q.x, q.z, rng() * 6) : what < 0.58 ? S.trashCan(batch, M, q.x, q.z, rng) : S.mailbox(batch, M, q.x, q.z, Math.floor(rng() * 4) * 1.5708), { sight: false });
      ctx.addBox(lamp.box, { sight: false });
      ctx.addFixture({ x: lamp.head.x, y: lamp.head.y, z: lamp.head.z, style: 'streetlamp', type: rng() < 0.15 ? 'flicker' : 'normal' });
      continue;
    }
    const along = x % 3 === 0; // rua que corre em Z
    // faixa amarela no meio
    for (const o of [-0.3, 0.05]) batch.add(P.UNIT.box, M.yellow, P.xf(cc.x + (along ? 0 : o * cell), 0.008, cc.z + (along ? o * cell : 0), 0, along ? 0.13 : cell * 0.22, 0.004, along ? cell * 0.22 : 0.13));
    if (ctx.isReserved(x, y)) continue;
    for (const s of [-1, 1]) {
      if (rng() < 0.3) spots.push({ x: cc.x + (along ? s * cell * 0.31 : 0), z: cc.z + (along ? 0 : s * cell * 0.31), ry: (along ? 0 : Math.PI / 2) + (s > 0 ? Math.PI : 0) });
    }
    if (rng() < 0.12) subway(ctx, cc, along);
    else if (rng() < 0.14) newsstand(ctx, cc.x + (along ? cell * 0.36 : 0), cc.z + (along ? 0 : cell * 0.36), along ? -Math.PI / 2 : Math.PI);
  }
  // metade dos carros é fixa, o resto muda de vaga quando ninguém vê
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  let alarms = 0;
  for (const s of spots.splice(0, Math.floor(spots.length * 0.4))) {
    ctx.breakable({ name: 'carro abandonado', yields: { scrap: 3, iron: 2, fuel: 1 }, x: s.x, z: s.z, w: 1.9, d: 4.3, h: 1.4, sturdy: true, entityBreak: false }, (it) => {
      it.box = ctx.addBox({ ...cityCar(batch, M, s.x, s.z, s.ry, rng), top: 1.35 });
    });
    if (alarms < 3 && rng() < 0.3 && !ctx.preview) {
      alarms++;
      carAlarm(level, s.x, s.z);
      const led = new THREE.Mesh(P.UNIT.sphere, M.bulbRed);
      led.scale.setScalar(0.02);
      led.position.set(s.x, 1.02, s.z + (Math.cos(s.ry) * 1.02));
      group.add(led);
      ctx.onUpdate(() => (led.visible = level.uTime.value % 1.4 < 0.12));
    }
  }
  if (!ctx.preview) shiftingCars(ctx, spots);
  ctx.onUpdate((dt) => lights.forEach((l) => l(dt)));
  steam(ctx);
  addReflections(ctx, { wet: 0.35, power: 1.5, extra: glows, size: 0.35 });
}

export const cityCar = S.sedan;

/** Os quatro tipos de fachada e a pedra que combina com cada um (Níveis 9 e 11). */
export function towerMaterials(ctx) {
  const kinds = ['brick', 'glass', 'concrete', 'plaster'];
  const mats = kinds.map((k) => facadeMaterial(k, ctx.game.quality.texSize, ctx.level.uTime));
  const trims = [0x6f665b, 0x2a2e33, 0x605e58, 0x857860].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 }));
  for (const m of mats) ctx.disposables.push(m, ...Object.values(m.userData.textures));
  ctx.disposables.push(...trims);
  return { mats, trims };
}

/** Loja: vidraça com a loja atrás, porta de vidro, faixa e toldo listrado com franja. */
function storefront(p, M, trim, shop, lit, rng) {
  const B = P.UNIT.box;
  p.part(B, trim, 0, 0.18, 0.04, 4.9, 0.36, 0.14);
  for (const x of [-2.36, 0.72, 2.36]) p.part(B, trim, x, 1.4, 0.05, 0.2, 2.8, 0.18);
  p.part(B, M.darkMetal, 0, 2.62, 0.04, 4.9, 0.44, 0.12);
  const pane = (x, w, y, h, seed) => (lit ? shopPane(p, shop, x, y, 0.05, w, h, seed) : p.part(P.UNIT.plane, M.darkGlass, x, y, 0.05, w, h, 1));
  const seed = Math.floor(rng() * 900);
  pane(-0.82, 2.88, 1.38, 2.04, seed);
  pane(1.54, 1.44, 1.3, 2.2, seed + 1);
  for (const x of [-1.54, -0.1]) p.part(B, M.darkMetal, x, 1.38, 0.07, 0.045, 2.04, 0.05); // montantes
  // porta
  p.part(B, M.darkMetal, 1.54, 1.3, 0.08, 0.05, 2.2, 0.05);
  p.part(B, M.darkMetal, 1.54, 0.42, 0.08, 1.4, 0.08, 0.05);
  for (const s of [-1, 1]) p.part(P.UNIT.cyl, M.chrome, 1.54 + s * 0.1, 1.15, 0.13, 0.015, 0.4, 0.015);
  if (!lit) for (let i = 0; i < 11; i++) p.part(B, M.metal, -0.82, 0.44 + i * 0.19, 0.09, 2.9, 0.17, 0.02, 0, 0.12); // porta de enrolar
  // toldo
  const c = [M.red, M.green, M.fabric, M.carColors[1]][Math.floor(rng() * 4)];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const x = -2.45 + ((i + 0.5) * 4.9) / n;
    const m = i % 2 ? M.cloth : c;
    p.part(B, m, x, 2.98, 0.62, 4.9 / n, 0.025, 1.25, 0, 0.36);
    p.part(P.UNIT.cyl, m, x, 2.72, 1.2, 2.45 / n, 0.02, 0.1, 0, Math.PI / 2);
  }
  for (const s of [-1, 1]) p.part(P.UNIT.cylLow, M.darkMetal, s * 2.4, 2.72, 0.62, 0.014, 1.2, 0.014, 0, Math.PI / 2 + 0.05);
  if (rng() < 0.4) {
    // cavalete na calçada
    const x = -2 + rng() * 2;
    for (const s of [-1, 1]) p.part(B, M.black, x, 0.45, 1.5 + s * 0.14, 0.55, 0.92, 0.025, 0, s * -0.27);
    p.part(B, M.plastic, x, 0.52, 1.66, 0.42, 0.56, 0.012, 0, -0.27);
  }
}

/** Portaria de prédio: degraus, porta com bandeira, luminária e interfone. */
function entrance(p, M, trim, rng) {
  const B = P.UNIT.box;
  for (let i = 0; i < 2; i++) p.part(B, trim, 0, 0.08 + i * 0.13, 0.5 - i * 0.17, 1.9 - i * 0.2, 0.16, 0.7 - i * 0.3);
  p.part(B, trim, 0, 1.5, 0.03, 1.75, 2.75, 0.16);
  p.part(B, [M.darkWood, M.green, M.red][Math.floor(rng() * 3)], 0, 1.4, 0.08, 1.2, 2.2, 0.1);
  for (const s of [-1, 1]) {
    p.part(P.UNIT.plane, M.darkGlass, s * 0.29, 1.78, 0.135, 0.42, 1.05, 1);
    p.part(B, trim, s * 0.29, 0.72, 0.13, 0.42, 0.6, 0.02);
  }
  p.part(P.UNIT.sphere, M.gold, 0.08, 1.2, 0.17, 0.03, 0.03, 0.03);
  p.part(B, trim, 0, 2.95, 0.3, 2.1, 0.14, 0.7);
  p.part(P.UNIT.sphere, rng() < 0.6 ? M.bulbWarm : M.plastic, 0, 2.78, 0.35, 0.09, 0.07, 0.09);
  p.part(B, M.chrome, 0.78, 1.45, 0.12, 0.13, 0.24, 0.02);
  for (let i = 0; i < 2; i++) if (rng() < 0.5) p.part(B, i ? M.black : M.fabricGray, 1.5 + rng() * 0.5, 0.25, 0.4, 0.5, 0.5, 0.42, rng()); // sacos de lixo
}

/** Letreiro de quina, em pé, preso à fachada: lê dos dois lados da rua. */
function bladeSign(ctx, f, text, color) {
  const { batch, M, group } = ctx;
  const c = makeCanvas(128, 512);
  const k = ctx2d(c);
  k.fillStyle = '#0b0a0e';
  k.fillRect(0, 0, 128, 512);
  k.strokeStyle = color;
  k.lineWidth = 5;
  k.shadowColor = color;
  k.shadowBlur = 16;
  k.strokeRect(10, 10, 108, 492);
  k.textAlign = 'center';
  k.textBaseline = 'middle';
  const w = text.replace(/ /g, '').slice(0, 9);
  const step = 440 / w.length;
  k.font = `700 ${Math.min(74, step * 0.95) | 0}px "Trebuchet MS", system-ui, sans-serif`;
  [...w].forEach((ch, i) => {
    k.fillStyle = color;
    k.fillText(ch, 64, 40 + step * (i + 0.5));
    k.shadowBlur = 0;
    k.fillStyle = 'rgba(255,255,255,0.65)';
    k.fillText(ch, 64, 40 + step * (i + 0.5));
    k.shadowBlur = 16;
  });
  const tex = toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.7, 1.7, 1.7), fog: false });
  ctx.disposables.push(tex, mat);
  const ry = Math.atan2(f.nx, f.nz);
  const x = f.x + f.nx * 0.72;
  const z = f.z + f.nz * 0.72;
  const p = batch.at(x, 5.6, z, ry);
  p.part(P.UNIT.box, M.black, 0, 0, 0, 0.16, 3.3, 0.86);
  for (const y of [-1.2, 1.2]) p.part(P.UNIT.box, M.darkMetal, 0, y, -0.55, 0.05, 0.05, 0.4);
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(P.UNIT.plane, mat);
    m.scale.set(0.8, 3.2, 1);
    m.position.set(x + Math.cos(ry) * 0.085 * s, 5.6, z - Math.sin(ry) * 0.085 * s);
    m.rotation.y = ry + (s * Math.PI) / 2;
    group.add(m);
  }
}

/** Letreiro de neon na fachada. */
export function neon(ctx, m, text, color, y, scale = 1) {
  const c = makeCanvas(512, 128);
  const k = ctx2d(c);
  k.textAlign = 'center';
  k.textBaseline = 'middle';
  let size = 84;
  do k.font = `700 ${size}px "Trebuchet MS", system-ui, sans-serif`;
  while (k.measureText(text).width > 470 && (size -= 6) > 20);
  k.shadowColor = color;
  k.shadowBlur = 26;
  k.strokeStyle = color;
  k.lineWidth = 7;
  k.strokeText(text, 256, 66);
  k.shadowBlur = 8;
  k.strokeStyle = '#fff';
  k.lineWidth = 2.4;
  k.strokeText(text, 256, 66);
  const tex = toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, color: new THREE.Color(1.9, 1.9, 1.9), depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  ctx.disposables.push(tex, mat);
  const s = new THREE.Mesh(P.UNIT.plane, mat);
  s.scale.set(3.4 * scale, 0.85 * scale, 1);
  s.position.set(m.x + m.nx * 0.14, y, m.z + m.nz * 0.14);
  s.rotation.y = Math.atan2(m.nx, m.nz);
  ctx.group.add(s);
  if (ctx.rng() < 0.4 && !ctx.preview) {
    let t = 2;
    ctx.onUpdate((dt) => {
      t -= dt;
      if (t < 0) t = Math.random() < 0.6 ? 0.05 + Math.random() * 0.1 : 2 + Math.random() * 7;
      const v = t < 0.16 ? 0.5 : 1.9;
      mat.color.setRGB(v, v, v);
    });
  }
  return s;
}

/** Semáforo que cumpre o ciclo. */
function signal(ctx, x, z, phase) {
  const { batch, M, group } = ctx;
  batch.add(P.UNIT.cyl, M.darkMetal, P.xf(x, 1.6, z, 0, 0.06, 3.2, 0.06));
  batch.add(P.UNIT.box, M.black, P.xf(x, 3.3, z, 0, 0.26, 0.8, 0.26));
  ctx.addBox(P.aabb(x, z, 0.1, 0.1), { sight: false });
  const col = [[4, 0.3, 0.2], [4, 2.4, 0.2], [0.3, 4, 0.8]];
  const bulbs = col.map((c, i) => {
    const m = new THREE.MeshBasicMaterial({ color: 0x111111, fog: false });
    ctx.disposables.push(m);
    const faces = [[0, 0.135], [0, -0.135], [0.135, 0], [-0.135, 0]].map(([dx, dz]) => P.UNIT.sphere.clone().applyMatrix4(P.xf(x + dx, 3.55 - i * 0.25, z + dz, 0, dx ? 0.02 : 0.085, 0.085, dz ? 0.02 : 0.085)));
    group.add(new THREE.Mesh(mergeGeometries(faces), m)); // as quatro faces numa peça só
    return { m, c };
  });
  let t = phase;
  let was = -1;
  return (dt) => {
    t = (t + dt) % 14;
    const on = t < 6 ? 0 : t < 12 ? 2 : 1;
    if (on === was) return;
    was = on;
    bulbs.forEach((b, i) => (i === on ? b.m.color.setRGB(...b.c) : b.m.color.setRGB(0.04, 0.04, 0.04)));
  };
}

function plaza(ctx, bx, by, bark, leaf) {
  const { batch, M, maze, rng, level } = ctx;
  const S = maze.cell * 2;
  const x = bx * maze.cell + S / 2;
  const z = by * maze.cell + S / 2;
  const grass = new THREE.MeshStandardMaterial({ color: 0x24331d, roughness: 1 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x8a857a, roughness: 0.8 });
  const water = new THREE.MeshStandardMaterial({ color: 0x9fb8b2, roughness: 0.04, emissive: new THREE.Color(0.06, 0.09, 0.08) });
  ctx.disposables.push(grass, stone, water);
  batch.add(P.UNIT.box, grass, P.xf(x, 0.03, z, 0, S - 1.4, 0.06, S - 1.4));
  for (const r of [0, Math.PI / 2]) batch.add(P.UNIT.box, stone, P.xf(x, 0.04, z, r, S - 1.2, 0.07, 2));
  // fonte de Água de Amêndoas
  batch.add(new THREE.CylinderGeometry(2.1, 2.25, 0.55, 28, 1, true), stone, P.xf(x, 0.28, z));
  batch.add(new THREE.CylinderGeometry(1.85, 1.85, 0.55, 28, 1, true), stone, P.xf(x, 0.28, z, 0, -1, 1, 1));
  batch.add(new THREE.RingGeometry(1.85, 2.18, 28).rotateX(-Math.PI / 2), stone, P.xf(x, 0.555, z));
  batch.add(new THREE.CircleGeometry(1.86, 28).rotateX(-Math.PI / 2), water, P.xf(x, 0.42, z));
  batch.add(P.UNIT.cyl, stone, P.xf(x, 0.8, z, 0, 0.16, 1.2, 0.16));
  batch.add(P.UNIT.sphere, stone, P.xf(x, 1.45, z, 0, 0.5, 0.12, 0.5));
  ctx.addBox({ ...P.aabb(x, z, 2.1, 2.1), top: 0.56 }, { sight: false });
  let sips = 2;
  ctx.addInteractable({ position: new THREE.Vector3(x, 0.6, z), radius: 3.4, facing: 0.3, label: () => 'Beber da fonte', enabled: () => sips > 0, action: (g) => {
    sips--;
    g.audio.drink();
    g.player.sanity = Math.min(1, g.player.sanity + 0.3);
    g.toast('Amêndoas. A fonte continua cheia.', 2.5);
  } });
  for (const [dx, dz, ry] of [[0, 3.4, Math.PI], [0, -3.4, 0], [3.4, 0, -Math.PI / 2], [-3.4, 0, Math.PI / 2]]) {
    ctx.addBox({ ...parkBench(batch, M, x + dx, 0.05, z + dz, ry), top: 0.46 }, { sight: false });
  }
  // canteiros baixos em volta do gramado
  for (let i = 0; i < 26; i++) {
    const a = rng() * 6.283;
    const r = S * (0.3 + rng() * 0.12);
    batch.add(P.UNIT.sphere, M.green, P.xf(x + Math.cos(a) * r, 0.12, z + Math.sin(a) * r, rng() * 6, 0.25 + rng() * 0.3, 0.14 + rng() * 0.16, 0.25 + rng() * 0.3));
  }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const tx = x + sx * S * 0.32;
    const tz = z + sz * S * 0.32;
    ctx.addBox(tree(batch, bark, leaf, tx, tz, rng, 1.05), { sight: false });
    batch.add(P.UNIT.torus, stone, P.xf(tx, 0.08, tz, 0, 0.75, 0.75, 1.2, Math.PI / 2));
  }
  ctx.addFixture({ x, y: 3.2, z, ly: 3, style: 'none', type: 'normal', color: 0xffe2b0, intensityMul: 0.6 });
  void level;
}

function newsstand(ctx, x, z, ry) {
  const { batch, M } = ctx;
  ctx.addBox(S.kiosk(batch, M, x, z, ry, ctx.rng));
  ctx.addFixture({ x: x + Math.sin(ry) * 0.7, y: 2.2, z: z + Math.cos(ry) * 0.7, style: 'none', type: 'normal', color: 0xfff0cc, intensityMul: 0.35 });
  ctx.lootSpots.push(new THREE.Vector3(x + Math.sin(ry) * 0.9, 0.02, z + Math.cos(ry) * 0.9));
}

/** Boca do metrô: a escada desce para os Túneis (Nível 2). */
let subways = null;
function subway(ctx, cc, along) {
  if (subways === ctx.level || ctx.preview) return;
  subways = ctx.level;
  ctx.addPortal({ kind: 'manhole', x: cc.x + (along ? 2.6 : 0), z: cc.z + (along ? 0 : 2.6), target: 'pipes', prompt: 'Descer pelo respiro do metrô' });
}

/**
 * Cada carro tem 2 vagas com caixa de colisão pronta (a grade de colisão é fixa).
 * Troca quando está longe e fora do seu campo de visão, com um motor ao longe.
 */
function shiftingCars(ctx, spots) {
  const { M, group, level, rng, collision } = ctx;
  const cars = [];
  while (spots.length >= 2 && cars.length < 7) {
    const a = spots.pop();
    // a segunda vaga mais perto da primeira
    spots.sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z));
    const b = spots.shift();
    const g = new THREE.Group();
    const bt = new P.PropBatch();
    cityCar(bt, M, 0, 0, 0, rng);
    bt.build(g);
    group.add(g);
    const pts = [a, b].map((s) => ({ ...s, box: ctx.addBox({ ...P.rotAabb(s.x, s.z, 1.9, 4.3, s.ry), top: 1.35 }) }));
    collision.boxes[pts[1].box].disabled = true;
    g.position.set(a.x, 0, a.z);
    g.rotation.y = a.ry;
    cars.push({ g, pts, at: 0, t: 8 + rng() * 14 });
  }
  const f = new THREE.Vector3();
  ctx.onUpdate((dt, game) => {
    const p = game.player.pos;
    game.camera.getWorldDirection(f);
    const hid = (s) => {
      const dx = s.x - p.x;
      const dz = s.z - p.z;
      const d = Math.hypot(dx, dz) || 1;
      return d > 7 && ((dx * f.x + dz * f.z) / d < 0.25 || collision.segmentBlocked(p.x, p.z, s.x, s.z));
    };
    for (const c of cars) {
      c.t -= dt;
      if (c.t > 0) continue;
      const from = c.pts[c.at];
      const to = c.pts[1 - c.at];
      if (!hid(from) || !hid(to)) continue;
      c.t = 14 + Math.random() * 30;
      c.at = 1 - c.at;
      collision.boxes[from.box].disabled = true;
      collision.boxes[to.box].disabled = false;
      c.g.position.set(to.x, 0, to.z);
      c.g.rotation.y = to.ry;
      if (Math.hypot(to.x - p.x, to.z - p.z) < 40) game.audio.playSample?.('servo', { pos: { x: to.x, y: 0.5, z: to.z }, ref: 6, gain: 0.35, rate: 0.35, duration: 1.4, fadeOut: 0.6 });
      if (!game.flags.carsHint) {
        game.flags.carsHint = true;
        game.flags.journalTips.add('Nível 11: os carros mudam de lugar quando ninguém está olhando. Nunca enquanto alguém olha.');
      }
    }
    void level;
  });
}

/** Vapor saindo das grelhas do chão. */
function steam(ctx) {
  const { group, maze, rng, level } = ctx;
  const mat = new THREE.SpriteMaterial({ map: ctx.sprite, color: 0xb8bcc8, transparent: true, opacity: 0.1, depthWrite: false });
  ctx.disposables.push(mat);
  const list = [];
  for (let i = 0; i < 7; i++) {
    const c = ctx.openCells[Math.floor(rng() * ctx.openCells.length)];
    const q = ctx.cellCenter(c.x, c.y);
    const x = q.x + (rng() - 0.5) * maze.cell * 0.5;
    const z = q.z + (rng() - 0.5) * maze.cell * 0.5;
    ctx.batch.add(P.UNIT.box, ctx.M.darkMetal, P.xf(x, 0.01, z, 0, 0.9, 0.02, 0.9));
    for (let k = 0; k < 7; k++) {
      const s = new THREE.Sprite(mat);
      group.add(s);
      list.push({ s, x, z, k: k / 7 });
    }
  }
  ctx.onUpdate(() => {
    const T = level.uTime.value * 0.22;
    for (const o of list) {
      const t = (T + o.k) % 1;
      o.s.position.set(o.x + Math.sin(t * 5 + o.k * 9) * 0.3 * t, 0.2 + t * 3.4, o.z + t * 0.5);
      o.s.scale.setScalar(0.6 + t * 2.6);
      o.s.visible = t < 0.96;
    }
  });
}
