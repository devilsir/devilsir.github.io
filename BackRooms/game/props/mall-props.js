// =============================================================================
// game/props/mall-props.js — Peças do Shopping (Nível 33) e da pizzaria (Nível 40):
//   cafeSet (mesa + cadeiras de concha) · planter · slatBench · stall (quiosque)
//   escalator (parada) · totem (mapa) · gumball · rocketRide · binTall · banner
// Geometrias montadas uma vez e reaproveitadas.
// =============================================================================
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from '../../engine/textures/util.js';
import { UNIT, xf, aabb, rotAabb } from './core.js';

const cache = new Map();
const once = (id, make) => {
  if (!cache.has(id)) cache.set(id, make());
  return cache.get(id);
};
export const join = (list) => {
  const gs = list.map(([g, m]) => {
    const c = g.index ? g.toNonIndexed() : g.clone();
    for (const n of Object.keys(c.attributes)) if (!['position', 'normal', 'uv'].includes(n)) c.deleteAttribute(n);
    return m ? c.applyMatrix4(m) : c;
  });
  const all = mergeGeometries(gs);
  const out = mergeVertices(all);
  all.dispose();
  gs.forEach((g) => g.dispose());
  out.userData.keep = true;
  return out;
};
const lathe = (pts, n = 20) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);
const tube = (pts, r, seg = 12, rs = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, rs);

/** A mesma peça vista por trás (o material do lote só desenha a frente). */
function back(geo) {
  const g = geo.clone();
  const ix = g.index.array;
  for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  return g;
}

/** Superfície dobrada com espessura: f(u, v) → [x, y, z], u e v de -1/0 a 1. */
function shell(f, nu, nv, thick) {
  const make = (off, flip) => {
    const g = new THREE.PlaneGeometry(2, 1, nu, nv);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i), p.getY(i) + 0.5));
    g.computeVertexNormals();
    const n = g.attributes.normal;
    if (off) for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) - n.getX(i) * off, p.getY(i) - n.getY(i) * off, p.getZ(i) - n.getZ(i) * off);
    if (flip) {
      const ix = g.index.array;
      for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
      g.computeVertexNormals();
    }
    return g;
  };
  return [[make(0, false)], [make(thick, true)]];
}

const smooth = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);

/** Cadeira de concha de plástico: assento fundo, encosto que abraça, pés de tubo. */
export function shellChair(p, M, color, x, z, ry, tipped = false) {
  const g = once('chair', () => {
    const seat = join(shell((u, v) => {
      // v: 0 = beirada da frente, 0,5 = fundo do assento, 1 = topo do encosto
      const back = smooth(0.42, 0.72, v);
      const w = 0.225 * (1 - 0.22 * smooth(0.6, 1, v)) * (1 - 0.1 * smooth(0.2, 0, v));
      const edge = u * u;
      const s = Math.min(1, v / 0.55);
      const zz = 0.22 - s * 0.42 - back * smooth(0.55, 1, v) * 0.1 + edge * back * 0.075;
      const y = 0.44 - Math.sin(s * Math.PI) * 0.03 - smooth(0.12, 0, v) * 0.03 + back * (v - 0.5) * 0.78 + edge * (1 - back) * 0.035;
      return [u * w, y, zz];
    }, 12, 20, 0.012));
    const legs = [];
    for (const s of [-1, 1]) {
      legs.push([tube([[s * 0.13, 0.42, 0.12], [s * 0.19, 0.2, 0.18], [s * 0.21, 0, 0.21]], 0.011, 8)]);
      legs.push([tube([[s * 0.13, 0.42, -0.12], [s * 0.19, 0.2, -0.2], [s * 0.21, 0, -0.24]], 0.011, 8)]);
      legs.push([UNIT.box, xf(s * 0.13, 0.415, 0, 0, 0.018, 0.018, 0.26)]);
    }
    legs.push([UNIT.box, xf(0, 0.415, 0, 0, 0.26, 0.018, 0.018)]);
    return { seat, legs: join(legs) };
  });
  const y = tipped ? 0.24 : 0;
  p.part(g.seat, color, x, y, z, 1, 1, 1, ry, tipped ? -1.62 : 0);
  p.part(g.legs, M.chrome, x, y, z, 1, 1, 1, ry, tipped ? -1.62 : 0);
}

/** Mesa redonda com pé torneado e quatro cadeiras. */
export function cafeSet(p, M, color, rng) {
  const g = once('table', () => ({
    top: join([[lathe([[0, 0.735], [0.47, 0.735], [0.5, 0.745], [0.5, 0.762], [0.485, 0.772], [0, 0.772]], 28)]]),
    foot: join([[lathe([[0.3, 0], [0.3, 0.015], [0.2, 0.035], [0.05, 0.07], [0.035, 0.12], [0.035, 0.68], [0.06, 0.72], [0.18, 0.735]], 20)]]),
    rim: join([[UNIT.torus, xf(0, 0.754, 0, 0, 0.5, 0.5, 0.35, Math.PI / 2)]]),
  }));
  p.part(g.top, M.plastic, 0, 0, 0);
  p.part(g.foot, M.chrome, 0, 0, 0);
  p.part(g.rim, M.chrome, 0, 0, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 6.283 + 0.4 + (rng() - 0.5) * 0.3;
    const r = 0.78 + rng() * 0.18;
    shellChair(p, M, color, Math.sin(a) * r, Math.cos(a) * r, a + Math.PI + (rng() - 0.5) * 0.5, rng() < 0.1);
  }
  if (rng() < 0.6) {
    // bandeja, copo com canudo, embalagem amassada
    p.part(UNIT.box, M.red, 0.1, 0.785, 0.05, 0.4, 0.014, 0.28, 0.3);
    p.part(once('cup', () => join([[lathe([[0, 0], [0.03, 0], [0.042, 0.13], [0.045, 0.13], [0.045, 0.138], [0, 0.14]], 14)], [UNIT.cylLow, xf(0.012, 0.18, 0, 0, 0.004, 0.14, 0.004, 0, 0.15)]])), M.cloth, 0.2, 0.79, 0.02);
    p.part(UNIT.sphere, M.paper, 0.0, 0.81, 0.12, 0.05, 0.03, 0.045);
    return true;
  }
  return false;
}

/** Folhas em arco (palmeira de vaso). */
export function fronds(seed, n, len, wide) {
  const r = mulberry32(seed);
  const list = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 * 2.4 + r() * 0.5;
    const up = 0.35 + r() * 1.0;
    const L = len * (0.7 + r() * 0.5);
    const g = new THREE.PlaneGeometry(2, 1, 2, 9);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const u = p.getX(k);
      const v = p.getY(k) + 0.5;
      const w = wide * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.88)) * (1 - v * 0.25);
      const out = L * (v * 0.9);
      const y = up * L * v * 1.25 - v * v * L * 0.75;
      p.setXYZ(k, u * w, y + Math.abs(u) * w * 0.35, out);
    }
    g.computeVertexNormals();
    list.push([g, xf(0, 0, 0, a)]);
  }
  return join(list);
}

/** Vaso de shopping com planta de verdade. tall = palmeira. */
export function planter(batch, M, leaf, x, z, rng, tall = false) {
  const pot = once('pot', () => join([[lathe([[0.3, 0], [0.34, 0.02], [0.42, 0.5], [0.45, 0.52], [0.45, 0.58], [0.4, 0.58], [0.39, 0.52], [0, 0.5]], 24)]]));
  const k = Math.floor(rng() * 3);
  const low = once(`frond${k}`, () => fronds(5 + k, 26, 0.85, 0.05));
  batch.add(pot, M.plastic, xf(x, 0, z));
  batch.add(UNIT.cyl, M.roof, xf(x, 0.5, z, 0, 0.39, 0.02, 0.39));
  if (tall) {
    batch.add(once('stem', () => join([[tube([[0, 0.5, 0], [0.04, 1, 0.02], [-0.02, 1.5, 0.03], [0.02, 2, 0]], 0.045, 14, 7)]])), M.wood, xf(x, 0, z));
    batch.add(once('crown', () => fronds(31, 22, 1.25, 0.075)), leaf, xf(x + 0.02, 1.95, z, rng() * 6));
  }
  batch.add(low, leaf, xf(x, 0.5, z, rng() * 6, tall ? 0.6 : 1, tall ? 0.6 : 1, tall ? 0.6 : 1));
  return aabb(x, z, 0.44, 0.44);
}

/** Banco de ripas com pés de aço curvado, ao longo de X. */
export function slatBench(batch, M, x, z, ry, len = 2) {
  const p = batch.at(x, 0, z, ry);
  for (let i = 0; i < 6; i++) p.part(UNIT.box, M.chairWood, 0, 0.44 + Math.abs(i - 2.5) * 0.006, -0.2 + i * 0.08, len, 0.035, 0.065);
  const foot = once('foot', () => join([[tube([[0, 0.42, -0.2], [0, 0.2, -0.17], [0, 0.02, -0.24], [0, 0.015, 0], [0, 0.02, 0.24], [0, 0.2, 0.17], [0, 0.42, 0.2]], 0.018, 22)]]));
  for (const s of [-1, 1]) p.part(foot, M.chrome, s * (len / 2 - 0.25), 0, 0);
  return rotAabb(x, z, len, 0.5, ry);
}

/** Quiosque: balcão redondo com vitrine, toldo em gomos e fileira de lâmpadas. */
export function stall(batch, M, glass, x, z, rng) {
  const c = M.balloons[Math.floor(rng() * 5)];
  const g = once('stall', () => {
    const roofA = [];
    const roofB = [];
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 6.283;
      const seg = new THREE.ConeGeometry(1.75, 0.75, 1, 1, true, a0, 6.283 / n);
      const val = new THREE.CircleGeometry(0.34, 10, Math.PI, Math.PI); // franja em meia-lua, pendurada na beirada
      const m = a0 + 3.1416 / n;
      const at = xf(Math.sin(m) * 1.72, 2.63, Math.cos(m) * 1.72, m, 1, 0.62, 1);
      for (const g of [seg, back(seg)]) (i % 2 ? roofA : roofB).push([g, xf(0, 3.0, 0)]);
      for (const g of [val, back(val)]) (i % 2 ? roofA : roofB).push([g, at]);
    }
    const post = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283;
      post.push([UNIT.cyl, xf(Math.sin(a) * 1.12, 1.8, Math.cos(a) * 1.12, 0, 0.025, 1.6, 0.025)]);
    }
    const bulbs = [];
    for (let i = 0; i < 24; i++) bulbs.push([UNIT.sphere, xf(Math.sin((i / 24) * 6.283) * 1.22, 1.03, Math.cos((i / 24) * 6.283) * 1.22, 0, 0.025, 0.025, 0.025)]);
    return {
      body: join([[lathe([[1.05, 0], [1.05, 0.06], [1.12, 0.1], [1.12, 0.94], [1.2, 0.98], [1.2, 1.02], [0.85, 1.02], [0.85, 0.95]], 30)]]),
      kick: join([[lathe([[1.13, 0.12], [1.135, 0.12], [1.135, 0.2], [1.13, 0.2]], 30)], [lathe([[1.13, 0.8], [1.135, 0.8], [1.135, 0.86], [1.13, 0.86]], 30)]]),
      dome: join([[lathe([[1.12, 1.03], [1.12, 1.3], [1.02, 1.38], [0.88, 1.38]], 30)]]),
      roofA: join(roofA),
      roofB: join(roofB),
      post: join(post),
      bulbs: join(bulbs),
    };
  });
  const m = xf(x, 0, z, rng() * 6);
  batch.add(g.body, c, m);
  batch.add(g.kick, M.chrome, m);
  batch.add(g.dome, glass, m);
  batch.add(g.roofA, M.cloth, m);
  batch.add(g.roofB, c, m);
  batch.add(g.post, M.chrome, m);
  batch.add(g.bulbs, M.bulbWarm, m);
  batch.add(UNIT.sphere, M.gold, xf(x, 3.42, z, 0, 0.07, 0.09, 0.07));
  // o que se vende: caixinhas e potes em volta, atrás do vidro
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * 6.283;
    const t = Math.floor(rng() * 3);
    const mt = [M.balloons[Math.floor(rng() * 5)], M.paper, M.gold][Math.floor(rng() * 3)];
    batch.add(t ? UNIT.box : UNIT.cyl, mt, xf(x + Math.sin(a) * 1.0, 1.09, z + Math.cos(a) * 1.0, a, t ? 0.13 : 0.05, 0.1 + rng() * 0.08, t ? 0.1 : 0.05));
  }
  return aabb(x, z, 1.12, 1.12);
}

/** Caixa de colisão da escada rolante (para perguntar se cabe antes de montar). */
export function escalatorBox(x, z, ry, rise) {
  const run = rise * 1.75;
  const mid = 0.65 + run / 2;
  return rotAabb(x + Math.sin(ry) * mid, z + Math.cos(ry) * mid, 1.7, run + 1.5, ry);
}

/** Escada rolante parada que sobe até o forro. Corre em +Z local; base na origem. */
export function escalator(batch, M, x, z, ry, rise) {
  const p = batch.at(x, 0, z, ry);
  const run = rise * 1.75;
  const a = Math.atan2(rise, run);
  const L = Math.hypot(rise, run);
  const n = Math.floor(rise / 0.21);
  for (let i = 0; i < n; i++) {
    p.part(UNIT.box, M.darkMetal, 0, 0.1 + i * 0.21, 0.9 + (i + 0.5) * (run / n), 1, 0.21, run / n + 0.02);
    p.part(UNIT.box, M.yellow, 0, 0.208 + i * 0.21, 0.92 + i * (run / n), 0.98, 0.006, 0.025);
    for (let k = 0; k < 8; k++) p.part(UNIT.box, M.metal, -0.43 + k * 0.123, 0.208 + i * 0.21, 0.92 + (i + 0.5) * (run / n), 0.02, 0.01, run / n - 0.05);
  }
  p.part(UNIT.box, M.metal, 0, 0.02, 0.35, 1.7, 0.04, 1.2);
  for (const s of [-1, 1]) {
    p.part(UNIT.box, M.chrome, s * 0.68, rise / 2 + 0.1, 0.9 + run / 2, 0.3, 0.5, L + 0.2, 0, -a);
    p.part(UNIT.box, M.glass, s * 0.68, rise / 2 + 0.68, 0.9 + run / 2, 0.02, 0.8, L, 0, -a);
    p.part(UNIT.box, M.black, s * 0.68, rise / 2 + 1.1, 0.9 + run / 2, 0.1, 0.07, L + 0.05, 0, -a);
    // o corrimão faz a volta embaixo
    p.part(once('newel', () => join([[tube([[0, 1.08, 0.95], [0, 0.98, 0.55], [0, 0.72, 0.22], [0, 0.42, 0.2], [0, 0.2, 0.45]], 0.045, 18, 7)]])), M.black, s * 0.68, 0, 0);
    p.part(UNIT.box, M.chrome, s * 0.68, 0.22, 0.62, 0.28, 0.44, 0.75);
  }
  // cavaletes de manutenção
  for (const s of [-0.4, 0.4]) p.part(UNIT.box, M.yellow, s, 0.5, -0.35, 0.05, 1, 0.05);
  for (const h of [0.55, 0.85]) for (let i = 0; i < 6; i++) p.part(UNIT.box, i % 2 ? M.black : M.yellow, -0.5 + i * 0.2, h, -0.38, 0.2, 0.16, 0.03);
  return escalatorBox(x, z, ry, rise);
}

/** Máquina de chicletes. */
export function gumball(batch, M, glass, x, z, rng) {
  const g = once('gum', () => ({
    base: join([[lathe([[0.17, 0], [0.17, 0.03], [0.05, 0.07], [0.035, 0.6], [0.09, 0.66], [0.13, 0.7], [0.13, 0.92], [0.1, 0.96]], 18)], [lathe([[0.1, 1.29], [0.13, 1.31], [0.08, 1.37], [0, 1.4]], 18)]]),
    bowl: join([[lathe([[0.1, 0.95], [0.16, 1.03], [0.17, 1.13], [0.15, 1.24], [0.1, 1.3]], 20)]]),
  }));
  const m = xf(x, 0, z, rng() * 6);
  batch.add(g.base, M.ribbon, m);
  batch.add(g.bowl, glass, m);
  batch.add(UNIT.cyl, M.chrome, xf(x, 0.8, z + 0.13, 0, 0.035, 0.03, 0.035, Math.PI / 2));
  for (let i = 0; i < 40; i++) {
    const a = rng() * 6.283;
    const r = Math.sqrt(rng()) * 0.125;
    batch.add(UNIT.cylLow, M.balloons[i % 5], xf(x + Math.cos(a) * r, 1.0 + rng() * 0.14, z + Math.sin(a) * r, 0, 0.02, 0.034, 0.02, rng() * 3, rng() * 3));
  }
  return aabb(x, z, 0.18, 0.18);
}

/** Foguetinho de moeda. Devolve { box, group } — quem chama pode balançar. */
export function rocketRide(M) {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z);
    o.scale.set(sx, sy, sz);
    o.rotation.set(rx, 0, rz);
    o.castShadow = true;
    g.add(o);
    return o;
  };
  const body = once('rocket', () => join([[lathe([[0, -0.8], [0.2, -0.78], [0.3, -0.5], [0.34, 0], [0.28, 0.45], [0.14, 0.75], [0, 0.88]], 22), xf(0, 0, 0, 0, 1, 1, 1, Math.PI / 2)]]));
  add(body, M.ribbon, 0, 0.92, 0);
  add(UNIT.sphere, M.cloth, 0, 0.92, 0.82, 0.09, 0.09, 0.12);
  for (const s of [-1, 1]) add(once('fin', () => {
    const f = new THREE.Shape();
    f.moveTo(0, 0);
    f.lineTo(0.42, -0.34);
    f.lineTo(0.42, -0.62);
    f.lineTo(0, -0.42);
    return join([[new THREE.ExtrudeGeometry(f, { depth: 0.04, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }).rotateX(Math.PI / 2)]]);
  }), M.yellow, s * 0.22, 0.95, 0, s, 1, 1);
  add(UNIT.box, M.black, 0, 1.18, -0.08, 0.36, 0.12, 0.55);
  add(UNIT.torus, M.chrome, 0, 1.36, 0.22, 0.13, 0.13, 0.4, -0.5);
  add(UNIT.cyl, M.chrome, 0, 0.42, 0, 0.05, 0.5, 0.05);
  const base = new THREE.Group();
  const b = new THREE.Mesh(UNIT.box, M.yellow);
  b.scale.set(0.75, 0.22, 1.3);
  b.position.y = 0.11;
  const box = new THREE.Mesh(UNIT.box, M.chrome);
  box.scale.set(0.22, 0.7, 0.2);
  box.position.set(0.55, 0.35, 0.45);
  base.add(b, box);
  return { ride: g, base };
}

/** Lixeira alta de shopping. */
export function binTall(batch, M, x, z) {
  const g = once('bin', () => ({ body: join([[lathe([[0.2, 0], [0.22, 0.03], [0.22, 0.72], [0.2, 0.76]], 20)], [lathe([[0.21, 0.88], [0.2, 0.95], [0.12, 1.02], [0, 1.04]], 20)]]), slot: join([[lathe([[0.19, 0.74], [0.19, 0.9]], 20)]]) }));
  batch.add(g.body, M.chrome, xf(x, 0, z));
  batch.add(g.slot, M.black, xf(x, 0, z));
  return aabb(x, z, 0.23, 0.23);
}
