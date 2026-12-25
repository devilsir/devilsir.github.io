// =============================================================================
// game/decorators/mall.js — Nível 33 — Shopping Infinito
// Corredores largos de piso polido, vitrines acesas, grades baixadas, fonte seca,
// praça de alimentação, música de elevador. Perto da entrada tudo é limpo; quanto
// mais longe (seção), mais água, mofo e hera (rot = 0..1). As vitrines têm
// manequins. Um deles muda de vitrine (biome.hazard: mannequin).
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { FULL, getEdge } from '../../engine/maze.js';
import { makeCanvas, ctx2d, mulberry32, toTexture } from '../../engine/textures/util.js';
import { cafeSet, planter, slatBench, stall, escalator, escalatorBox, gumball, rocketRide, binTall } from '../props/mall-props.js';
import { shopMaterial, shopPane } from '../props/facade.js';
import { addReflections } from '../reflections.js';
import { neon } from './city.js';
import { createRig } from '../models.js';

const SHOPS = [
  ['MODA & CIA', '#ff6fa8'], ['RELOJOARIA', '#ffe9a0'], ['DISCOS', '#7dc8ff'], ['BRINQUEDOS', '#ffd23f'], ['ÓTICA', '#9dffcf'], ['SAPATARIA', '#ff9a5a'],
  ['LIVRARIA', '#d8c0ff'], ['PERFUMARIA', '#ffb0e0'], ['ELETRO', '#6affff'], ['TUDO 1,99', '#ff5a4a'], ['PET SHOP', '#a8ff7a'], ['SOUVENIRS', '#ffc27a'],
];

function shutterTexture() {
  const c = makeCanvas(128, 128);
  const k = ctx2d(c);
  for (let y = 0; y < 128; y += 8) {
    const g = k.createLinearGradient(0, y, 0, y + 8);
    g.addColorStop(0, '#5c6064');
    g.addColorStop(0.45, '#a9adb0');
    g.addColorStop(1, '#4a4d50');
    k.fillStyle = g;
    k.fillRect(0, y, 128, 8);
  }
  const r = mulberry32(3);
  for (let i = 0; i < 40; i++) {
    k.fillStyle = `rgba(60,40,20,${r() * 0.2})`;
    k.fillRect(r() * 128, r() * 128, 1 + r() * 4, 10 + r() * 40);
  }
  return toTexture(c, { srgb: true });
}

function moldTexture() {
  const c = makeCanvas(256, 256);
  const k = ctx2d(c);
  const r = mulberry32(33);
  for (let i = 0; i < 260; i++) {
    const x = 128 + (r() - 0.5) * 190;
    const y = 256 - r() ** 1.6 * 230;
    const s = 4 + r() * 22;
    const g = k.createRadialGradient(x, y, 0, x, y, s);
    g.addColorStop(0, `rgba(${22 + r() * 20 | 0},${30 + r() * 26 | 0},${16 + r() * 14 | 0},0.5)`);
    g.addColorStop(1, 'rgba(20,30,16,0)');
    k.fillStyle = g;
    k.fillRect(x - s, y - s, s * 2, s * 2);
  }
  return toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
}

/** Manequim parado: o mesmo corpo da entidade, congelado numa pose e virado malha simples. */
let poses = null;
export function mannequinGeo() {
  if (poses) return poses;
  const list = [];
  for (const [clip, time] of [['idle', 0.4], ['walk', 0.3], ['idle', 1.6], ['agree', 0.8]]) {
    const rig = createRig('xbot');
    if (!rig) return [];
    rig.play(rig.has(clip) ? clip : 'idle', { fade: 0 });
    rig.update(time);
    rig.root.scale.set(1, 1.02, 1);
    rig.root.updateMatrixWorld(true);
    const parts = [];
    rig.root.traverse((o) => {
      if (!o.isSkinnedMesh) return;
      o.skeleton.update();
      const g = new THREE.BufferGeometry();
      const n = o.geometry.attributes.position.count;
      const pos = new Float32Array(n * 3);
      const v = new THREE.Vector3();
      for (let i = 0; i < n; i++) {
        o.getVertexPosition(i, v);
        v.applyMatrix4(o.matrixWorld);
        pos.set([v.x, v.y, v.z], i * 3);
      }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      if (o.geometry.index) g.setIndex(Array.from(o.geometry.index.array));
      parts.push(simplify(g, 0.013));
      g.dispose();
    });
    rig.dispose();
    list.push(parts);
  }
  return (poses = list);
}

/** Junta vértices que caem no mesmo cubinho: de longe não muda, e pesa um quarto. */
function simplify(g, size) {
  const p = g.attributes.position;
  const map = new Map();
  const pos = [];
  const to = new Uint32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const k = `${Math.round(p.getX(i) / size)},${Math.round(p.getY(i) / size)},${Math.round(p.getZ(i) / size)}`;
    let n = map.get(k);
    if (n === undefined) {
      map.set(k, (n = pos.length / 3));
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
    }
    to[i] = n;
  }
  const idx = [];
  const src = g.index ? g.index.array : Array.from({ length: p.count }, (_, i) => i);
  for (let i = 0; i < src.length; i += 3) {
    const [a, b, c] = [to[src[i]], to[src[i + 1]], to[src[i + 2]]];
    if (a !== b && b !== c && a !== c) idx.push(a, b, c);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setIndex(idx);
  out.computeVertexNormals();
  out.userData.keep = true;
  return out;
}

/** Roupa pintada no vértice: [blusa, calça, sapato]; mãos, cabeça e pescoço ficam de plástico. */
const OUTFITS = [[0x7a2a3a, 0x20242c, 0x141414], [0x2a3f6a, 0xb8ac90, 0x3a2418], [0xd8cbb0, 0x3a4a6a, 0x141414], [0x3a5a3a, 0x4a3a2a, 0x20140c], [0x8a6a2a, 0x1a1a1e, 0x141414], [0x5a3a6a, 0x5a3a6a, 0xd8d0c0]];
const dressed = new Map();
function dress(pose, i, o) {
  const id = `${pose},${o}`;
  if (dressed.has(id)) return dressed.get(id);
  const list = poses[pose].map((g) => {
    const p = g.attributes.position;
    const col = new Float32Array(p.count * 3);
    const skin = new THREE.Color(0xd9d2c4);
    const c = OUTFITS[o].map((h) => new THREE.Color(h));
    for (let k = 0; k < p.count; k++) {
      const y = p.getY(k);
      const arm = Math.abs(p.getX(k)) > 0.19;
      const q = y > 1.5 || (arm && y < 1.02 && y > 0.5) ? skin : y > 0.98 ? c[0] : y > 0.09 ? c[1] : c[2];
      q.toArray(col, k * 3);
    }
    const n = g.clone();
    n.setAttribute('color', new THREE.BufferAttribute(col, 3));
    n.userData.keep = true;
    return n;
  });
  dressed.set(id, list);
  return list;
}

export function decorateMall(ctx) {
  const { maze, rng, batch, M, level, group } = ctx;
  const { cell, height, W } = maze;
  const s = level.section || { sx: 0, sy: 0, sf: 0 };
  const rot = (level.rot = Math.min(1, (Math.hypot(s.sx, s.sy) + Math.abs(s.sf || 0) * 0.5) / 4));
  const shutTex = shutterTexture();
  const mold = moldTexture();
  const shut = new THREE.MeshStandardMaterial({ map: shutTex, roughness: 0.45, metalness: 0.5 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xa8c0c4, roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false });
  const skin = new THREE.MeshStandardMaterial({ color: 0xd9d2c4, roughness: 0.3 });
  const walls = ['#8a7f98', '#8d8a72', '#7a8f92', '#96786a'].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.92 }));
  const kit = { black: new THREE.MeshStandardMaterial({ color: 0x101014, roughness: 0.25 }), paper: new THREE.MeshStandardMaterial({ color: 0xd8cfb8, roughness: 0.9 }), tube: new THREE.MeshStandardMaterial({ color: 0x20303a, roughness: 0.2, emissive: new THREE.Color(0.35, 0.6, 0.85) }), pink: new THREE.MeshStandardMaterial({ color: 0xc98aa8, roughness: 0.15, transparent: true, opacity: 0.8 }), fur: new THREE.MeshStandardMaterial({ color: 0x9a6a3c, roughness: 1 }) };
  ctx.disposables.push(...walls, ...Object.values(kit));
  const moldM = new THREE.MeshStandardMaterial({ map: mold, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const vine = new THREE.MeshStandardMaterial({ color: 0x2f4a22, roughness: 0.9, side: THREE.DoubleSide });
  ctx.disposables.push(shutTex, mold, shut, glass, skin, moldM, vine);
  const dummies = mannequinGeo();
  const suits = [0x7a2a3a, 0x2a3f6a, 0x3a5a3a, 0x8a6a2a, 0x5a3a6a, 0x1a1a1e].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
  const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
  const deep = shopMaterial(level.uTime);
  const leaf = new THREE.MeshStandardMaterial({ color: 0x4a7038, roughness: 0.75, side: THREE.DoubleSide });
  ctx.disposables.push(...suits, cloth, deep, leaf);
  const dummy = (x, y, z, ry, k) => {
    if (!dummies.length) return;
    const bare = k % 4 === 0; // alguns continuam nus
    for (const g of bare ? dummies[k % dummies.length] : dress(k % dummies.length, k, k % OUTFITS.length)) {
      const m = new THREE.Mesh(g, bare ? skin : cloth);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.castShadow = true;
      group.add(m);
    }
  };
  // ---- colunas com rodapé e friso de aço
  for (const q of maze.pillars) for (const [y, h, e] of [[0.12, 0.24, 0.03], [2.95, 0.07, 0.04], [3.1, 0.03, 0.04]]) batch.add(P.UNIT.box, M.chrome, P.xf(q.x, y, q.z, 0, maze.pillarSize + e, h, maze.pillarSize + e));
  // ---- lojas nas paredes
  let shops = 0;
  let dolls = 0;
  let n = 0;
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y)) continue;
    for (const m of ctx.mounts(c.x, c.y)) {
      n++;
      if (rng() > 0.62) {
        if (rng() < rot * 0.9) P.wallDecal(group, mold, m, 1.3, 2.4, 2.6, false, ctx.disposables);
        continue;
      }
      const ry = Math.atan2(m.nx, m.nz);
      const w = cell * 0.86;
      const p = batch.at(m.x + m.nx * 0.02, 0, m.z + m.nz * 0.02, ry);
      const [name, col] = SHOPS[Math.floor(rng() * SHOPS.length)];
      p.part(P.UNIT.box, M.darkMetal, 0, 2.72, 0.06, w + 0.1, 0.62, 0.16);
      for (const e of [-1, 1]) p.part(P.UNIT.box, M.plastic, (e * w) / 2, 1.3, 0.08, 0.14, 2.6, 0.2);
      const open = rng() < 0.42 - rot * 0.25 && ctx.fits(edgeBox(m, w, 0.72));
      if (open) {
        // vitrine rasa: fundo claro, tablado, manequins, vidro
        p.part(P.UNIT.box, walls[n % 4], 0, 1.3, 0.02, w - 0.1, 2.5, 0.03);
        p.part(P.UNIT.box, M.chairWood, 0, 0.14, 0.34, w - 0.1, 0.28, 0.62);
        const g = new THREE.Mesh(P.UNIT.plane, glass);
        g.scale.set(w - 0.14, 2.3, 1);
        g.position.set(m.x + m.nx * 0.68, 1.42, m.z + m.nz * 0.68);
        g.rotation.y = ry;
        g.renderOrder = 3;
        group.add(g);
        p.part(P.UNIT.box, M.chrome, 0, 2.42, 0.66, w - 0.1, 0.05, 0.05);
        p.part(P.UNIT.box, M.chrome, 0, 0.28, 0.66, w - 0.1, 0.05, 0.05);
        const q = Math.floor(w / 1.3);
        for (let i = 0; i < q; i++) {
          const o = (i - (q - 1) / 2) * 1.25;
          if (dolls < 26 && rng() < (name === 'MODA & CIA' ? 0.95 : 0.4)) {
            dolls++;
            dummy(m.x + m.nx * 0.36 + m.nz * o, 0.28, m.z + m.nz * 0.36 - m.nx * o, ry + (rng() - 0.5) * 0.7, Math.floor(rng() * 99));
          } else goods(p, name, o, M, kit, suits, rng);
        }
        ctx.addBox({ ...edgeBox(m, w, 0.72) }, { sight: false });
        if (shops < 16) ctx.addFixture({ x: m.x + m.nx * 1.1, y: 2.5, z: m.z + m.nz * 1.1, ly: 2.3, style: 'none', type: rng() < 0.12 + rot * 0.4 ? 'flicker' : 'normal', color: 0xfff0d2, intensityMul: 0.4 });
      } else if (rng() < 0.34) {
        // loja vista pelo vidro: o shader mostra o fundo dela (game/props/facade.js)
        shopPane(p, deep, 0, 1.32, 0.04, w - 0.14, 2.42, Math.floor(rng() * 900));
        for (const x of [-w / 2 + 0.12, -w / 6, w / 6, w / 2 - 0.12]) p.part(P.UNIT.box, M.chrome, x, 1.3, 0.06, 0.05, 2.5, 0.07);
        p.part(P.UNIT.box, M.chrome, 0, 0.09, 0.06, w - 0.1, 0.16, 0.08);
        for (const e of [-1, 1]) p.part(P.UNIT.cyl, M.chrome, e * 0.12, 1.15, 0.13, 0.016, 0.5, 0.016);
      } else {
        const up = rng() < 0.22 ? 0.55 : 0; // grade meio aberta
        p.part(P.UNIT.box, shut, 0, 1.28 + up / 2, 0.05, w - 0.1, 2.5 - up, 0.04);
        if (up) p.part(P.UNIT.box, M.black, 0, up / 2, 0.02, w - 0.1, up, 0.03);
      }
      if (rng() < (open ? 0.95 : 0.4) && shops < 26) neon(ctx, { x: m.x + m.nx * 0.05, z: m.z + m.nz * 0.05, nx: m.nx, nz: m.nz }, name, col, 2.72, 0.62);
      shops++;
      if (rng() < rot * 0.8) hangVines(ctx, vine, m, w);
    }
  }
  // ---- meio dos corredores largos e das praças
  const rooms = [...maze.rooms].sort((a, b) => b.w * b.h - a.w * a.h);
  rooms.forEach((r, i) => {
    const x = (r.x0 + r.w / 2) * cell;
    const z = (r.y0 + r.h / 2) * cell;
    const cx = Math.floor(r.x0 + r.w / 2);
    const cy = Math.floor(r.y0 + r.h / 2);
    if (ctx.isReserved(cx, cy) || ctx.isSealed(cx, cy)) return;
    if (r.w >= 3 && r.h >= 3 && i === 0) fountain(ctx, x, z, rot);
    else if (r.w * r.h >= 6 && i % 2) foodCourt(ctx, r);
    else if (r.w * r.h >= 4) kiosk(ctx, x, z, glass);
  });
  // ---- escada rolante parada: some no forro
  const wide = rooms.find((r, i) => i > 0 && r.w * r.h >= 9 && Math.max(r.w, r.h) >= 3);
  if (wide) {
    const along = wide.h >= wide.w;
    const x = (wide.x0 + (along ? 0.5 : 0.35)) * cell;
    const z = (wide.y0 + (along ? 0.35 : 0.5)) * cell;
    const c0 = { x: Math.floor(x / cell), y: Math.floor(z / cell) };
    const len = height * 1.75 + 1.6;
    const far = along ? { x: x, z: z + len } : { x: x + len, z };
    if (!ctx.isReserved(c0.x, c0.y) && !ctx.isSealed(c0.x, c0.y) && !ctx.collision.overlaps(along ? x : x + len / 2, along ? z + len / 2 : z, 0.9) && (along ? far.z : far.x) < ((along ? wide.y0 + wide.h : wide.x0 + wide.w) - 0.1) * cell && ctx.fits(escalatorBox(x, z, along ? 0 : Math.PI / 2, height)))
      ctx.addBox(escalator(batch, M, x, z, along ? 0 : Math.PI / 2, height), { sight: false });
  }
  banners(ctx, rooms);
  oddities(ctx, glass, leaf, rng);
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y) || rng() > 0.2) continue;
    const q = ctx.cellCenter(c.x, c.y);
    if (ctx.collision.overlaps(q.x, q.z, 1.2)) continue;
    const along = getEdge(maze, c.x, c.y, 0) === FULL && getEdge(maze, c.x, c.y, 1) === FULL ? 0 : Math.PI / 2;
    planterBench(ctx, q.x, q.z, along, leaf);
  }
  addReflections(ctx, { wet: 1, power: 0.75, range: 26, size: 0.75 }); // piso encerado
  // ---- estrago: poças, entulho do forro, mato nas juntas
  if (rot > 0.05) {
    const wet = new THREE.MeshStandardMaterial({ color: 0x2a3430, roughness: 0.03, metalness: 0.2, transparent: true, opacity: 0.72, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
    ctx.disposables.push(wet);
    for (const c of ctx.openCells) {
      const q = ctx.cellCenter(c.x, c.y);
      if (rng() < rot * 0.55) {
        const m = new THREE.Mesh(new THREE.CircleGeometry(0.7 + rng() * 1.6, 22).rotateX(-Math.PI / 2), wet);
        m.position.set(q.x + (rng() - 0.5) * 2, 0.012, q.z + (rng() - 0.5) * 2);
        m.scale.set(1, 1, 0.6 + rng() * 0.6);
        group.add(m);
      }
      for (let i = 0; i < rot * 5; i++) if (rng() < 0.4) batch.add(P.UNIT.cone, vine, P.xf(q.x + (rng() - 0.5) * cell, 0.09, q.z + (rng() - 0.5) * cell, rng() * 6, 0.05, 0.2 + rng() * 0.2, 0.05, (rng() - 0.5) * 0.5));
    }
  }
  void n;
  void W;
  void height;
}

/** O que cada loja põe na vitrine (sobre o tablado, em x = o). */
function goods(p, shop, o, M, K, suits, rng) {
  const B = P.UNIT;
  const cor = () => suits[Math.floor(rng() * suits.length)];
  const Y = 0.28;
  const plinth = (h) => p.part(B.box, M.plastic, o, Y + h / 2, 0.36, 0.5, h, 0.36);
  switch (shop) {
    case 'RELOJOARIA':
      for (let i = 0; i < 5; i++) {
        const x = o - 0.42 + (i % 3) * 0.42;
        const y = 1.15 + Math.floor(i / 3) * 0.5;
        const r = 0.13 + rng() * 0.05;
        p.part(B.cyl, M.gold, x, y, 0.05, r, 0.03, r, 0, Math.PI / 2);
        p.part(B.cyl, K.paper, x, y, 0.063, r * 0.86, 0.03, r * 0.86, 0, Math.PI / 2);
        for (const [l, a] of [[0.6, rng() * 6], [0.42, rng() * 6]]) p.part(B.box, K.black, x + Math.sin(a) * r * l * 0.5, y + Math.cos(a) * r * l * 0.5, 0.082, 0.012, r * l, 0.004, 0, 0, -a);
      }
      return;
    case 'DISCOS':
      for (let i = 0; i < 6; i++) {
        const x = o - 0.4 + (i % 3) * 0.4;
        const y = 1.1 + Math.floor(i / 3) * 0.42;
        if (rng() < 0.5) p.part(B.box, cor(), x, y, 0.05, 0.34, 0.34, 0.012);
        else (p.part(B.cyl, K.black, x, y, 0.05, 0.16, 0.012, 0.16, 0, Math.PI / 2), p.part(B.cyl, cor(), x, y, 0.056, 0.05, 0.012, 0.05, 0, Math.PI / 2));
      }
      p.part(B.box, M.chairWood, o, Y + 0.2, 0.36, 0.7, 0.4, 0.36);
      for (let i = 0; i < 9; i++) p.part(B.box, cor(), o - 0.3 + i * 0.075, Y + 0.48, 0.36, 0.012, 0.3, 0.3, 0, 0, 0.12);
      return;
    case 'BRINQUEDOS':
    case 'SOUVENIRS':
      // urso, bola, blocos
      p.part(B.sphere, K.fur, o - 0.2, Y + 0.17, 0.36, 0.15, 0.17, 0.13);
      p.part(B.sphere, K.fur, o - 0.2, Y + 0.42, 0.37, 0.12, 0.115, 0.11);
      for (const s of [-1, 1]) {
        p.part(B.sphere, K.fur, o - 0.2 + s * 0.09, Y + 0.52, 0.36, 0.045, 0.045, 0.025);
        p.part(B.sphere, K.fur, o - 0.2 + s * 0.13, Y + 0.05, 0.46, 0.055, 0.055, 0.09);
        p.part(B.sphere, K.black, o - 0.2 + s * 0.04, Y + 0.44, 0.475, 0.013, 0.013, 0.01);
      }
      p.part(B.sphere, M.balloons[Math.floor(rng() * 5)], o + 0.2, Y + 0.13, 0.4, 0.13, 0.13, 0.13);
      for (let i = 0; i < 4; i++) p.part(B.box, M.balloons[(i * 2) % 5], o + 0.22 + (i % 2) * 0.13 * (i < 3 ? 1 : 0.5), Y + 0.06 + (i === 3 ? 0.12 : 0), 0.2, 0.115, 0.115, 0.115, rng());
      return;
    case 'SAPATARIA':
      for (let i = 0; i < 6; i++) p.part(B.box, i % 2 ? K.paper : cor(), o - 0.32 + (i % 3) * 0.32, Y + 0.07 + Math.floor(i / 3) * 0.13, 0.2, 0.29, 0.12, 0.18);
      for (const s of [-1, 1]) {
        p.part(B.sphere, K.black, o + s * 0.09, Y + 0.05, 0.5, 0.045, 0.045, 0.12);
        p.part(B.box, K.black, o + s * 0.09, Y + 0.08, 0.43, 0.07, 0.09, 0.08);
      }
      return;
    case 'LIVRARIA':
      for (let i = 0; i < 7; i++) p.part(B.box, cor(), o + (rng() - 0.5) * 0.06, Y + 0.025 + i * 0.045, 0.34, 0.28, 0.04, 0.2, (rng() - 0.5) * 0.5);
      for (let i = 0; i < 9; i++) p.part(B.box, cor(), o - 0.4 + i * 0.1, 1.32, 0.12, 0.05, 0.22 + rng() * 0.06, 0.15);
      p.part(B.box, M.chairWood, o, 1.18, 0.12, 0.98, 0.03, 0.2);
      return;
    case 'PERFUMARIA':
      plinth(0.55);
      for (let i = 0; i < 5; i++) {
        const x = o - 0.18 + (i % 3) * 0.18;
        const z = 0.29 + (i > 2 ? 0.14 : 0);
        p.part(B.box, K.pink, x, Y + 0.62, z, 0.09, 0.13, 0.05);
        p.part(B.cyl, M.gold, x, Y + 0.71, z, 0.018, 0.05, 0.018);
      }
      return;
    case 'ELETRO':
      for (let i = 0; i < 2; i++) {
        p.part(B.box, K.black, o, Y + 0.25 + i * 0.52, 0.3, 0.62, 0.48, 0.42);
        p.part(B.box, K.tube, o - 0.05, Y + 0.26 + i * 0.52, 0.512, 0.44, 0.36, 0.01);
      }
      return;
    case 'ÓTICA':
      plinth(0.7);
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) p.part(B.torus, K.black, o - 0.16 + i * 0.16 + s * 0.032, Y + 0.75, 0.42, 0.028, 0.026, 0.04);
      p.part(B.box, K.paper, o, 1.62, 0.05, 0.5, 0.7, 0.012);
      for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) p.part(B.box, K.black, o + (j - i / 2) * (0.12 - i * 0.012), 1.86 - i * 0.14, 0.06, 0.07 - i * 0.012, 0.08 - i * 0.014, 0.004);
      return;
    case 'PET SHOP':
      // gaiolas abertas
      for (let i = 0; i < 9; i++) p.part(B.cylLow, M.chrome, o - 0.24 + i * 0.06, Y + 0.3, 0.5, 0.005, 0.56, 0.005);
      for (let i = 0; i < 9; i++) p.part(B.cylLow, M.chrome, o - 0.24 + i * 0.06, Y + 0.3, 0.2, 0.005, 0.56, 0.005);
      p.part(B.box, M.chrome, o, Y + 0.59, 0.35, 0.52, 0.02, 0.33);
      p.part(B.box, K.paper, o, Y + 0.02, 0.35, 0.52, 0.03, 0.33);
      p.part(B.cyl, M.red, o + 0.1, Y + 0.05, 0.36, 0.06, 0.05, 0.06);
      return;
    default:
      for (let i = 0; i < 4; i++) p.part(B.box, i % 2 ? cor() : K.paper, o + (i % 2 ? 0.18 : -0.16), Y + 0.13 + Math.floor(i / 2) * 0.27, 0.32, 0.3, 0.26, 0.26, rng() * 0.4);
  }
}

const edgeBox = (m, w, d) => ({
  minX: Math.min(m.x, m.x + m.nx * d) - Math.abs(m.nz) * (w / 2),
  maxX: Math.max(m.x, m.x + m.nx * d) + Math.abs(m.nz) * (w / 2),
  minZ: Math.min(m.z, m.z + m.nz * d) - Math.abs(m.nx) * (w / 2),
  maxZ: Math.max(m.z, m.z + m.nz * d) + Math.abs(m.nx) * (w / 2),
});

function hangVines(ctx, mat, m, w) {
  const { rng, batch } = ctx;
  for (let i = 0; i < 9; i++) {
    const o = (rng() - 0.5) * w;
    const l = 0.4 + rng() * 1.5;
    const x = m.x + m.nx * 0.16 + m.nz * o;
    const z = m.z + m.nz * 0.16 - m.nx * o;
    batch.add(P.UNIT.cylLow, mat, P.xf(x, 3 - l / 2, z, 0, 0.008, l, 0.008));
    for (let k = 0; k < l * 7; k++) batch.add(P.UNIT.plane, mat, P.xf(x + (rng() - 0.5) * 0.12, 3 - rng() * l, z + (rng() - 0.5) * 0.12, rng() * 6, 0.09, 0.09, 1, rng() - 0.5));
  }
}

function fountain(ctx, x, z, rot) {
  const { batch, M, level, group } = ctx;
  if (!ctx.fits(P.aabb(x, z, 2.55, 2.55))) return;
  const stone = new THREE.MeshStandardMaterial({ color: 0xb9b09e, roughness: 0.35 });
  const water = new THREE.MeshStandardMaterial({ color: rot > 0.4 ? 0x3a4a30 : 0x6fa8a8, roughness: 0.03, transparent: true, opacity: 0.85, depthWrite: false });
  ctx.disposables.push(stone, water);
  batch.add(new THREE.CylinderGeometry(2.6, 2.75, 0.6, 8, 1, true), stone, P.xf(x, 0.3, z));
  batch.add(new THREE.CylinderGeometry(2.3, 2.3, 0.6, 8, 1, true).scale(-1, 1, 1), stone, P.xf(x, 0.3, z));
  batch.add(new THREE.RingGeometry(2.3, 2.68, 8).rotateX(-Math.PI / 2), stone, P.xf(x, 0.602, z));
  const w = new THREE.Mesh(new THREE.CircleGeometry(2.32, 8).rotateX(-Math.PI / 2), water);
  w.position.set(x, 0.42, z);
  group.add(w);
  batch.add(P.UNIT.cyl, stone, P.xf(x, 0.9, z, 0, 0.22, 1.3, 0.22));
  batch.add(new THREE.SphereGeometry(0.8, 18, 8, 0, 6.283, 1.57, 1.57), stone, P.xf(x, 1.75, z, 0, 1, 0.42, 1));
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4;
    const r = 0.5 + ((i * 37) % 100) / 60;
    batch.add(P.UNIT.cylLow, i % 3 ? M.copper : M.gold, P.xf(x + Math.cos(a) * r, 0.05, z + Math.sin(a) * r, 0, 0.018, 0.005, 0.018));
  }
  ctx.addBox({ ...P.aabb(x, z, 2.55, 2.55), top: 0.6 }, { sight: false });
  ctx.addFixture({ x, y: 2.2, z, ly: 2, style: 'none', type: 'normal', color: 0xbfe8ff, intensityMul: 0.7 });
  let done = false;
  ctx.addInteractable({ position: new THREE.Vector3(x, 0.5, z), radius: 3.9, facing: 0.35, label: () => 'Pegar as moedas da fonte', enabled: () => !done, action: (g) => {
    done = true;
    g.audio.coins();
    g.economy.add?.(12);
    g.audio.splash({ x, y: 0.4, z });
    g.player.sanity = Math.max(0.05, g.player.sanity - 0.06);
    g.toast('12 créditos. Cada moeda era o desejo de alguém. Você sente alguns.', 4);
  } });
  void level;
}

function foodCourt(ctx, r) {
  const { batch, M, maze, rng } = ctx;
  const { cell } = maze;
  for (let y = r.y0; y < r.y0 + r.h; y++) for (let x = r.x0; x < r.x0 + r.w; x++) {
    if (ctx.isReserved(x, y) || ctx.isSealed(x, y) || rng() < 0.3) continue;
    const q = ctx.cellCenter(x, y);
    if (ctx.collision.overlaps(q.x, q.z, 1) || !ctx.fits(P.aabb(q.x, q.z, 0.5, 0.5))) continue;
    const c = M.balloons[(x + y) % 5];
    const p = batch.at(q.x + (rng() - 0.5) * 0.8, 0, q.z + (rng() - 0.5) * 0.8, (rng() - 0.5) * 0.6);
    if (cafeSet(p, M, c, rng)) ctx.lootSpots.push(new THREE.Vector3(q.x, 0.79, q.z));
    ctx.addBox({ ...P.aabb(q.x, q.z, 0.5, 0.5), top: 0.76 }, { sight: false });
  }
  void cell;
}

function kiosk(ctx, x, z, glass) {
  const { batch, M, rng } = ctx;
  if (ctx.collision.overlaps(x, z, 1.4) || !ctx.fits(P.aabb(x, z, 1.12, 1.12))) return;
  ctx.addBox({ ...stall(batch, M, glass, x, z, rng), top: 1.05 }, { sight: false });
  for (let i = 0; i < 2; i++) ctx.lootSpots.push(new THREE.Vector3(x + (rng() - 0.5) * 1.4, 1.05, z + (rng() - 0.5) * 1.4));
  ctx.addFixture({ x, y: 2.4, z, ly: 2.2, style: 'none', type: 'normal', color: 0xffe6c0, intensityMul: 0.5 });
}

function planterBench(ctx, x, z, ry, leaf) {
  const { batch, M, rng } = ctx;
  // no sentido em que não atravanca o corredor; se não der, fica só o vaso, ou nada
  const boxes = (a) => [P.aabb(x, z, 0.44, 0.44), ...[-1, 1].map((s) => P.rotAabb(x + Math.cos(a) * s * 1.35, z - Math.sin(a) * s * 1.35, 1.6, 0.5, a))];
  const turn = [ry, ry + Math.PI / 2].find((a) => ctx.fits(...boxes(a)));
  if (turn === undefined) {
    if (ctx.fits(P.aabb(x, z, 0.44, 0.44))) ctx.addBox({ ...planter(batch, M, leaf, x, z, rng, true), top: 0.6 }, { sight: false });
    return;
  }
  ry = turn;
  const ux = Math.cos(ry);
  const uz = -Math.sin(ry);
  ctx.addBox({ ...planter(batch, M, leaf, x, z, rng, rng() < 0.45), top: 0.6 }, { sight: false });
  for (const s of [-1, 1]) ctx.addBox({ ...slatBench(batch, M, x + ux * s * 1.35, z + uz * s * 1.35, ry, 1.6), top: 0.46 }, { sight: false });
  if (rng() < 0.35 && !ctx.collision.overlaps(x + ux * 2.5, z + uz * 2.5, 0.25) && ctx.fits(P.aabb(x + ux * 2.5, z + uz * 2.5, 0.23, 0.23))) ctx.addBox(binTall(batch, M, x + ux * 2.5, z + uz * 2.5), { sight: false });
}

/** Faixas de liquidação penduradas do forro. */
function banners(ctx, rooms) {
  const { maze, rng, group, batch, M } = ctx;
  const make = (big, small, bg) => {
    const c = makeCanvas(256, 384);
    const k = ctx2d(c);
    k.fillStyle = bg;
    k.fillRect(0, 0, 256, 384);
    k.fillStyle = 'rgba(255,255,255,0.14)';
    for (let i = -4; i < 8; i++) (k.save(), k.translate(i * 60, 0), k.rotate(0.5), k.fillRect(0, -100, 24, 800), k.restore());
    k.fillStyle = '#fff6df';
    k.textAlign = 'center';
    k.font = '900 92px "Arial Black", Arial, sans-serif';
    k.fillText(big, 128, 200);
    k.font = '700 25px Arial, sans-serif';
    small.split('|').forEach((t, i) => k.fillText(t, 128, 256 + i * 34));
    const tex = toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
    const mat = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.9 });
    ctx.disposables.push(tex, mat);
    return mat;
  };
  const mats = [make('50%', 'DE DESCONTO|NA PRÓXIMA VIDA', '#a8283a'), make('SALE', 'ÚLTIMOS DIAS|DESDE 1986', '#1f5a6a'), make('ABERTO', '', '#c0762a'), make('SAÍDA', 'POR AQUI|(MAIS OU MENOS)', '#3a6a3a')];
  const list = [];
  rooms.slice(0, 7).forEach((r, i) => {
    const m = new THREE.Mesh(P.UNIT.plane, mats[i % 4]);
    const x = (r.x0 + 0.5 + Math.floor(rng() * r.w)) * maze.cell;
    const z = (r.y0 + r.h / 2) * maze.cell + 1.2;
    m.scale.set(1.15, 1.7, 1);
    m.position.set(x, maze.height - 1.15, z);
    m.rotation.y = rng() < 0.5 ? 0 : Math.PI / 2;
    group.add(m);
    for (const s of [-0.5, 0.5]) batch.add(P.UNIT.cylLow, M.darkMetal, P.xf(x + (m.rotation.y ? 0 : s), maze.height - 0.15, z + (m.rotation.y ? s : 0), 0, 0.005, 0.32, 0.005));
    list.push({ m, k: rng() * 6, y: m.rotation.y });
  });
  ctx.onUpdate(() => {
    const T = ctx.level.uTime.value;
    for (const o of list) (o.m.rotation.x = Math.sin(T * 0.7 + o.k) * 0.035), (o.m.rotation.y = o.y + Math.sin(T * 0.43 + o.k) * 0.05);
  });
}

/** Coisas de corredor: foguetinho de moeda, chicletes. */
function oddities(ctx, glass, leaf, rng) {
  const { batch, M, group } = ctx;
  const cells = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y) && ctx.mounts(c.x, c.y).length);
  let rides = 0;
  for (let i = 0; i < 9 && cells.length; i++) {
    const c = cells.splice(Math.floor(rng() * cells.length), 1)[0];
    const p = ctx.corner(c.x, c.y, Math.floor(rng() * 4), 0.95);
    if (ctx.collision.overlaps(p.x, p.z, 0.75) || !ctx.fits(P.aabb(p.x, p.z, 0.6, 0.6))) continue;
    if (rides < 2 && i % 3 === 0) {
      rides++;
      const { ride, base } = rocketRide(M);
      const g = new THREE.Group();
      g.add(ride, base);
      g.position.set(p.x, 0, p.z);
      g.rotation.y = rng() * 6;
      group.add(g);
      ctx.addBox({ ...P.aabb(p.x, p.z, 0.6, 0.6), top: 1 }, { sight: false });
      let left = 0;
      ctx.addInteractable({ position: new THREE.Vector3(p.x, 0.9, p.z), radius: 2, facing: 0.4, label: () => 'Pôr uma moeda no foguetinho', enabled: () => left <= 0, action: (gm) => {
        left = 14;
        gm.audio.coins();
        gm.makeNoise(p.x, p.z, 10);
        gm.player.sanity = Math.min(1, gm.player.sanity + 0.06);
      } });
      let beat = 0;
      const tune = [72, 76, 79, 76, 72, 67, 72, 0, 74, 77, 81, 77, 74, 69, 74, 0];
      let k = 0;
      ctx.onUpdate((dt, gm) => {
        if (left <= 0 && Math.abs(ride.rotation.x) < 0.002) return;
        left -= dt;
        const a = Math.max(0, Math.min(1, left));
        const T = ctx.level.uTime.value;
        ride.rotation.x = Math.sin(T * 3) * 0.16 * a;
        ride.rotation.z = Math.sin(T * 2.1) * 0.07 * a;
        ride.position.y = Math.abs(Math.sin(T * 3)) * 0.05 * a;
        beat -= dt;
        if (beat < 0 && a > 0 && gm.audio.ready) {
          beat = 0.2;
          const m = tune[k++ % tune.length];
          // a música desafina quando a moeda acaba
          if (m) gm.audio._tone(gm.audio._out({ x: p.x, y: 1, z: p.z }, 3), gm.audio.ctx.currentTime, { type: 'square', freq: 440 * 2 ** ((m - 69) / 12) * (0.8 + 0.2 * Math.min(1, left / 4)), peak: 0.05, attack: 0.004, release: 0.13 });
        }
      });
    } else ctx.addBox(gumball(batch, M, glass, p.x, p.z, rng), { sight: false });
  }
  void leaf;
}
