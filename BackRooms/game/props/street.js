// =============================================================================
// game/props/street.js — Peças de rua com forma de verdade (Níveis 9 e 11):
//   sedan · tree · curvedLamp · hydrant · trashCan · mailbox · kiosk · parkBench
//   acUnit · fireEscape · waterTank · bladeSign
// As geometrias são montadas uma vez e reaproveitadas (userData.keep).
// =============================================================================
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeCanvas, ctx2d, mulberry32, toTexture } from '../../engine/textures/util.js';
import { UNIT, xf, rotAabb, aabb } from './core.js';

const cache = new Map();
const once = (id, make) => {
  if (!cache.has(id)) cache.set(id, make());
  return cache.get(id);
};
/** Junta peças [geometria, matriz] sem índice, para qualquer mistura. */
const join = (list) => {
  const gs = list.map(([g, m]) => {
    const c = g.index ? g.toNonIndexed() : g.clone();
    for (const n of Object.keys(c.attributes)) if (!['position', 'normal', 'uv'].includes(n)) c.deleteAttribute(n);
    return m ? c.applyMatrix4(m) : c;
  });
  const all = mergeGeometries(gs);
  const out = mergeVertices(all); // com índice, como as geometrias do lote
  all.dispose();
  gs.forEach((g) => g.dispose());
  out.userData.keep = true;
  return out;
};
const shape = (pts) => {
  const s = new THREE.Shape();
  pts.forEach(([a, b, c, d], i) => {
    if (!i) s.moveTo(a, b);
    else if (c !== undefined) s.quadraticCurveTo(c, d, a, b);
    else s.lineTo(a, b);
  });
  return s;
};

// ---------------------------------------------------------------------------
// Carro
// ---------------------------------------------------------------------------
/** Perfil (comprimento × altura) extrudado na largura, com quinas arredondadas. */
function slab(s, width, bevel) {
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 2, curveSegments: 7 });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  g.rotateY(-Math.PI / 2); // x do perfil → z do mundo (frente = +z)
  return g;
}

function carParts() {
  const body = new THREE.Shape();
  const R = 0.4;
  body.moveTo(2.12, 0.34);
  body.quadraticCurveTo(2.2, 0.5, 2.13, 0.66); // para-choque e frente
  body.quadraticCurveTo(2.05, 0.78, 1.8, 0.8);
  body.quadraticCurveTo(1.2, 0.86, 0.86, 0.92); // capô
  body.lineTo(-1.52, 0.94);
  body.quadraticCurveTo(-2.05, 0.92, -2.12, 0.82); // porta-malas
  body.quadraticCurveTo(-2.2, 0.6, -2.12, 0.36);
  body.lineTo(-1.32 - R, 0.3);
  body.absarc(-1.32, 0.33, R, Math.PI, 0, true); // caixas de roda
  body.lineTo(1.32 - R, 0.26);
  body.absarc(1.32, 0.33, R, Math.PI, 0, true);
  body.closePath();
  const cabin = shape([[0.8, 0.88], [0.12, 1.36, 0.42, 1.2], [-0.95, 1.36, -0.4, 1.42], [-1.6, 0.9, -1.35, 1.22]]);
  const roof = shape([[0.14, 1.33], [-0.95, 1.33, -0.4, 1.4], [-0.95, 1.38, -0.96, 1.36], [0.14, 1.38, -0.4, 1.45]]);
  const m = (x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => xf(x, y, z, ry, sx, sy, sz, rx, rz);
  const paint = [[slab(body, 1.74, 0.09)], [slab(roof, 1.3, 0.05)]];
  // colunas do teto, presas ao vidro
  for (const s of [-1, 1]) {
    paint.push([UNIT.box, m(s * 0.655, 1.13, 0.47, 0.05, 0.06, 0.88, 0.63)]);
    paint.push([UNIT.box, m(s * 0.655, 1.14, -1.28, 0.05, 0.1, 0.8, -0.66)]);
    paint.push([UNIT.box, m(s * 0.69, 1.12, -0.42, 0.04, 0.46, 0.07)]);
    paint.push([UNIT.sphere, m(s * 0.95, 0.98, 0.66, 0.1, 0.07, 0.06)]); // retrovisores
    paint.push([UNIT.box, m(s * 0.86, 0.95, 0.66, 0.14, 0.03, 0.04)]);
  }
  const dark = [];
  for (const s of [-1, 1]) {
    for (const z of [0.62, -0.42, -1.05]) dark.push([UNIT.box, m(s * 0.872, 0.62, z, 0.012, 0.56, 0.014)]); // vãos das portas
    dark.push([UNIT.box, m(s * 0.872, 0.3, 0, 0.02, 0.07, 1.8)]);
  }
  dark.push([UNIT.box, m(0, 0.56, 2.155, 0.96, 0.15, 0.04)]); // grade
  dark.push([UNIT.box, m(0, 0.33, 2.12, 1.5, 0.1, 0.12)], [UNIT.box, m(0, 0.35, -2.13, 1.5, 0.1, 0.1)]);
  const chrome = [];
  for (let i = 0; i < 4; i++) chrome.push([UNIT.box, m(0, 0.505 + i * 0.038, 2.182, 0.98, 0.009, 0.01)]);
  chrome.push([new THREE.CapsuleGeometry(0.055, 1.62, 3, 8), m(0, 0.42, 2.18, 1, 1, 1, 0, 0, Math.PI / 2)], [new THREE.CapsuleGeometry(0.055, 1.62, 3, 8), m(0, 0.45, -2.17, 1, 1, 1, 0, 0, Math.PI / 2)]);
  for (const s of [-1, 1]) for (const z of [0.5, -0.55]) chrome.push([UNIT.box, m(s * 0.885, 0.78, z - 0.2, 0.02, 0.025, 0.15)]);
  const lens = [];
  const tail = [];
  for (const s of [-1, 1]) {
    lens.push([UNIT.sphere, m(s * 0.66, 0.6, 2.08, 0.15, 0.1, 0.1)]);
    chrome.push([UNIT.torus, m(s * 0.66, 0.6, 2.12, 0.15, 0.105, 0.2)]);
    tail.push([UNIT.box, m(s * 0.64, 0.7, -2.13, 0.36, 0.12, 0.05)]);
  }
  const plate = [[UNIT.box, m(0, 0.56, -2.165, 0.36, 0.12, 0.012)], [UNIT.box, m(0, 0.36, 2.235, 0.36, 0.11, 0.012)]];
  const tire = [];
  const tyre = new THREE.TorusGeometry(0.245, 0.095, 8, 22).rotateY(Math.PI / 2).scale(1.15, 1, 1);
  const hub = new THREE.LatheGeometry([[0, 0.05], [0.05, 0.05], [0.07, 0.02], [0.13, 0.03], [0.16, 0.06], [0.185, 0.05], [0.19, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 16).rotateZ(-Math.PI / 2);
  for (const s of [-1, 1]) for (const z of [-1.32, 1.32]) {
    tire.push([tyre, m(s * 0.78, 0.335, z, 1, 1, 1)]);
    dark.push([UNIT.cyl, m(s * 0.7, 0.335, z, 0.24, 0.1, 0.24, 0, 0, Math.PI / 2)]);
    chrome.push([hub, m(s * 0.81, 0.335, z, 1, 1, 1, 0, s > 0 ? 0 : Math.PI, 0)]);
  }
  return { paint: join(paint), glass: join([[slab(cabin, 1.42, 0.07)]]), dark: join(dark), chrome: join(chrome), lens: join(lens), tail: join(tail), plate: join(plate), tire: join(tire) };
}

export function sedan(batch, M, x, z, ry, rng) {
  const g = once('car', carParts);
  const m = xf(x, 0, z, ry);
  const body = M.carColors[Math.floor(rng() * M.carColors.length)];
  batch.add(g.paint, body, m);
  batch.add(g.glass, M.darkGlass, m);
  batch.add(g.dark, M.black, m);
  batch.add(g.chrome, M.chrome, m);
  batch.add(g.lens, M.cloth, m);
  batch.add(g.tail, M.ribbon, m);
  batch.add(g.plate, M.plastic, m);
  batch.add(g.tire, M.tire, m);
  return rotAabb(x, z, 1.9, 4.35, ry);
}

// ---------------------------------------------------------------------------
// Árvore: tronco torto, galhos e tufos de folhas recortadas
// ---------------------------------------------------------------------------
function leafTexture() {
  const S = 256;
  const c = makeCanvas(S, S);
  const k = ctx2d(c);
  const r = mulberry32(77);
  for (let i = 0; i < 150; i++) {
    const a = r() * 6.283;
    const d = Math.sqrt(r()) * S * 0.4;
    const s = 0.55 + r() * 0.75;
    k.save();
    k.translate(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d);
    k.rotate(r() * 6.283);
    const l = 0.55 + r() * 0.75;
    k.fillStyle = `rgb(${(70 * l) | 0},${(96 * l) | 0},${(44 * l) | 0})`;
    k.beginPath();
    k.moveTo(0, -13 * s);
    k.quadraticCurveTo(8 * s, -3 * s, 0, 13 * s);
    k.quadraticCurveTo(-8 * s, -3 * s, 0, -13 * s);
    k.fill();
    k.strokeStyle = 'rgba(20,30,10,0.35)';
    k.lineWidth = 1;
    k.beginPath();
    k.moveTo(0, -11 * s);
    k.lineTo(0, 11 * s);
    k.stroke();
    k.restore();
  }
  return toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
}

export function leafMaterial(color = 0xffffff) {
  const map = once('leafTex', leafTexture); // uma folha só para o jogo todo
  const mat = new THREE.MeshStandardMaterial({ map, color, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 });
  // a média da textura mistura o fundo transparente (preto) nas beiradas: divide pela cobertura
  mat.onBeforeCompile = (sh) => (sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb /= max(sampledDiffuseColor.a, 0.25);'));
  mat.customProgramCacheKey = () => 'leaf';
  return mat;
}

function treeParts(seed) {
  const r = mulberry32(seed);
  const wood = [];
  const tips = [];
  const limb = (a, dir, len, rad, depth) => {
    const pts = [a.clone()];
    const d = dir.clone();
    const p = a.clone();
    for (let i = 0; i < 4; i++) {
      d.add(new THREE.Vector3((r() - 0.5) * 0.4, 0.12, (r() - 0.5) * 0.4)).normalize();
      p.addScaledVector(d, len / 4);
      pts.push(p.clone());
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const t = new THREE.TubeGeometry(curve, 6, rad, 6);
    // afina para a ponta
    const pos = t.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const ring = Math.floor(i / 7) / 6;
      const c = curve.getPointAt(Math.min(1, ring));
      const k = 1 - ring * 0.55;
      pos.setXYZ(i, c.x + (pos.getX(i) - c.x) * k, c.y + (pos.getY(i) - c.y) * k, c.z + (pos.getZ(i) - c.z) * k);
    }
    t.computeVertexNormals();
    wood.push([t]);
    if (depth > 0) {
      const n = depth > 1 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const b = curve.getPointAt(0.55 + (i / n) * 0.42);
        const q = (i / n) * 6.283 + r() * 1.5;
        limb(b, new THREE.Vector3(Math.cos(q), 0.55 + r() * 0.5, Math.sin(q)).normalize(), len * (0.5 + r() * 0.2), rad * 0.5, depth - 1);
      }
    }
    if (depth < 2) tips.push(p.clone(), curve.getPointAt(0.65));
  };
  limb(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), 2.9, 0.15, 2);
  const mid = tips.reduce((s, t) => s.add(t), new THREE.Vector3()).divideScalar(tips.length);
  const leaves = [];
  const card = new THREE.PlaneGeometry(1, 1);
  for (const t of tips) for (let i = 0; i < 2; i++) {
    const s = 1.05 + r() * 0.65;
    leaves.push([card, xf(t.x + (r() - 0.5) * 0.6, t.y + (r() - 0.3) * 0.5, t.z + (r() - 0.5) * 0.6, r() * 6.283, s, s, s, (r() - 0.5) * 1.6, r() * 6.283)]);
  }
  const L = join(leaves);
  // luz macia: a normal de cada folha aponta para fora da copa
  const p = L.attributes.position;
  const n = L.attributes.normal;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i)).sub(mid);
    v.y += 0.5;
    v.normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return { wood: join(wood), leaves: L };
}

export function tree(batch, bark, leaf, x, z, rng, s = 1) {
  const g = once(`tree${Math.floor(rng() * 4)}`, () => treeParts(100 + cache.size * 13));
  const m = xf(x, 0, z, rng() * 6.283, s, s * (0.92 + rng() * 0.2), s);
  batch.add(g.wood, bark, m);
  batch.add(g.leaves, leaf, m);
  return aabb(x, z, 0.2 * s, 0.2 * s);
}

// ---------------------------------------------------------------------------
// Casa térrea: telhado de duas águas com beiral, chaminé, varanda, venezianas
// ---------------------------------------------------------------------------
/** pane(p, x, y, z, w, h, ry) desenha a vidraça acesa; devolve a caixa de colisão. */
export function cottage(batch, M, x, z, w, d, h, ry, rng, pane) {
  const p = batch.at(x, 0, z, ry);
  const wall = M.houseWalls[Math.floor(rng() * M.houseWalls.length)];
  const trim = M.plastic;
  const B = UNIT.box;
  p.part(B, M.concrete, 0, 0.16, 0, w + 0.12, 0.32, d + 0.12);
  p.part(B, wall, 0, h / 2 + 0.15, 0, w, h - 0.3, d);
  for (let i = 1; i < 9; i++) p.part(B, wall, 0, 0.3 + (i * (h - 0.3)) / 9, 0, w + 0.035, 0.03, d + 0.035); // tábuas sobrepostas
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.part(B, trim, (sx * w) / 2, h / 2, (sz * d) / 2, 0.14, h, 0.14);
  // telhado: duas águas (o beiral passa da parede) e os oitões
  const rise = 1.5;
  const L = Math.hypot(d / 2 + 0.45, rise);
  const a = Math.atan2(rise, d / 2 + 0.45);
  for (const s of [-1, 1]) {
    p.part(B, M.roof, 0, h + rise / 2 - 0.12, (s * (d / 2 + 0.45)) / 2, w + 0.7, 0.1, L, 0, s * a);
    for (let i = 1; i < 6; i++) p.part(B, M.roof, 0, h + rise - 0.1 - (i / 6) * rise, s * (i / 6) * (d / 2 + 0.45), w + 0.72, 0.045, 0.1, 0, s * a);
    p.part(B, trim, 0, h - 0.16, s * (d / 2 + 0.44), w + 0.74, 0.16, 0.05);
  }
  p.part(B, M.roof, 0, h + rise - 0.06, 0, w + 0.72, 0.1, 0.24);
  const gable = once('gable', () => {
    const g = new THREE.ExtrudeGeometry(shape([[-0.5, 0], [0.5, 0], [0, 1]]), { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -0.5).rotateY(Math.PI / 2);
    return join([[g]]);
  });
  p.part(gable, wall, 0, h - 0.02, 0, w - 0.06, rise - 0.14, d);
  p.part(B, M.rust, w * 0.28, h + rise * 0.9, -d * 0.18, 0.55, 1.5, 0.55);
  p.part(B, M.concrete, w * 0.28, h + rise * 0.9 + 0.78, -d * 0.18, 0.68, 0.1, 0.68);
  // varanda: piso, degrau, colunas, telhado baixo, porta com vidro
  const pw = Math.min(2.6, w * 0.5);
  p.part(B, M.wood, 0, 0.17, d / 2 + 0.75, pw, 0.34, 1.5);
  p.part(B, M.concrete, 0, 0.08, d / 2 + 1.65, 1.2, 0.17, 0.36);
  p.part(B, M.roof, 0, h - 0.42, d / 2 + 0.82, pw + 0.4, 0.09, 1.8, 0, 0.14);
  for (const s of [-1, 1]) {
    p.part(B, trim, s * (pw / 2 - 0.08), 1.35, d / 2 + 1.4, 0.11, h - 0.85, 0.11);
    p.part(B, trim, s * (pw / 2 - 0.08), 1.0, d / 2 + 0.75, 0.05, 0.05, 1.3);
    for (let i = 0; i < 6; i++) p.part(B, trim, s * (pw / 2 - 0.08), 0.68, d / 2 + 0.2 + i * 0.22, 0.03, 0.66, 0.03);
  }
  p.part(B, trim, 0, 1.4, d / 2 + 0.02, 1.16, 2.22, 0.06);
  p.part(B, [M.red, M.green, M.darkWood][Math.floor(rng() * 3)], 0, 1.36, d / 2 + 0.05, 0.96, 2.06, 0.06);
  p.part(UNIT.plane, M.darkGlass, 0, 1.85, d / 2 + 0.085, 0.5, 0.6, 1);
  p.part(UNIT.sphere, M.gold, 0.38, 1.28, d / 2 + 0.11, 0.035, 0.035, 0.035);
  const win = (wx, wz, q, ww = 1.05) => {
    const lit = pane && rng() < 0.4;
    const n = { x: Math.sin(q), z: Math.cos(q) };
    const t = { x: Math.cos(q), z: -Math.sin(q) };
    if (lit) pane(p, wx + n.x * 0.03, 1.66, wz + n.z * 0.03, ww, 1.15, q);
    else p.part(UNIT.plane, M.darkGlass, wx + n.x * 0.03, 1.66, wz + n.z * 0.03, ww, 1.15, 1, q);
    const bar = (u, y, bw, bh, e = 0.05) => p.part(B, trim, wx + t.x * u + n.x * 0.05, y, wz + t.z * u + n.z * 0.05, bw, bh, e, q);
    bar(0, 2.27, ww + 0.22, 0.1, 0.09);
    bar(0, 1.05, ww + 0.26, 0.09, 0.16);
    for (const s of [-1, 1]) bar((s * ww) / 2, 1.66, 0.08, 1.2);
    bar(0, 1.66, 0.04, 1.15, 0.03);
    bar(0, 1.72, ww, 0.04, 0.03);
    for (const s of [-1, 1]) {
      p.part(B, M.green, wx + t.x * s * (ww / 2 + 0.22) + n.x * 0.04, 1.66, wz + t.z * s * (ww / 2 + 0.22) + n.z * 0.04, 0.3, 1.2, 0.035, q);
      for (let i = 0; i < 6; i++) p.part(B, M.green, wx + t.x * s * (ww / 2 + 0.22) + n.x * 0.065, 1.18 + i * 0.19, wz + t.z * s * (ww / 2 + 0.22) + n.z * 0.065, 0.24, 0.05, 0.02, q);
    }
  };
  for (const s of [-1, 1]) {
    win(s * w * 0.35, d / 2, 0, 0.95);
    win(s * w * 0.27, -d / 2, Math.PI);
    win((s * w) / 2, -d * 0.12, (s * Math.PI) / 2);
  }
  return rotAabb(x, z, w, d, ry);
}

// ---------------------------------------------------------------------------
// Mobiliário urbano
// ---------------------------------------------------------------------------
const lathe = (pts, n = 16) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);

/** Poste de braço curvo. Devolve { box, head }. */
export function curvedLamp(batch, M, x, z, ry, h = 6) {
  const g = once(`lamp${h}`, () => {
    const c = new THREE.CatmullRomCurve3([[0, 0, 0], [0, h * 0.5, 0], [0, h * 0.86, 0], [0.16, h * 0.98, 0], [0.7, h * 1.03, 0], [1.2, h, 0]].map((p) => new THREE.Vector3(...p)));
    return {
      pole: join([[new THREE.TubeGeometry(c, 26, 0.055, 8)], [lathe([[0.2, 0], [0.2, 0.08], [0.13, 0.14], [0.12, 0.7], [0.075, 0.78], [0.06, 0.9]], 12)], [lathe([[0.02, 0.1], [0.13, 0.08], [0.24, 0], [0.22, -0.05]], 14), xf(1.3, h + 0.0, 0, 0, 1.5, 1, 0.9)]]),
      lens: join([[UNIT.sphere, xf(1.3, h - 0.05, 0, 0, 0.27, 0.05, 0.16)]]),
    };
  });
  const m = xf(x, 0, z, ry);
  batch.add(g.pole, M.darkMetal, m);
  batch.add(g.lens, M.plastic, m);
  return { box: aabb(x, z, 0.14, 0.14), head: new THREE.Vector3().setFromMatrixPosition(m.clone().multiply(xf(1.3, h - 0.14, 0))) };
}

export function hydrant(batch, M, x, z, ry = 0) {
  const g = once('hydrant', () => join([[lathe([[0.13, 0], [0.13, 0.05], [0.095, 0.07], [0.09, 0.46], [0.12, 0.48], [0.12, 0.52], [0.085, 0.58], [0.03, 0.64], [0.025, 0.69], [0, 0.69]])], [UNIT.cyl, xf(0, 0.38, 0, 0, 0.045, 0.32, 0.045, 0, Math.PI / 2)], [UNIT.cyl, xf(0, 0.36, 0.1, 0, 0.06, 0.1, 0.06, Math.PI / 2)]]));
  batch.add(g, M.red, xf(x, 0, z, ry));
  return aabb(x, z, 0.14, 0.14);
}

export function trashCan(batch, M, x, z, rng) {
  const g = once('trash', () => {
    const bars = [];
    for (let i = 0; i < 16; i++) bars.push([UNIT.box, xf(Math.cos((i / 16) * 6.283) * 0.26, 0.42, Math.sin((i / 16) * 6.283) * 0.26, -(i / 16) * 6.283, 0.014, 0.74, 0.045)]);
    for (const y of [0.08, 0.42, 0.78]) bars.push([UNIT.torus, xf(0, y, 0, 0, 0.265, 0.265, 0.265, Math.PI / 2)]);
    return { metal: join(bars), can: join([[new THREE.CylinderGeometry(0.235, 0.22, 0.72, 14, 1, true), xf(0, 0.42, 0)], [UNIT.sphere, xf(0, 0.74, 0, 0, 0.22, 0.1, 0.22)]]) };
  });
  const m = xf(x, 0, z, rng() * 6);
  batch.add(g.metal, M.green, m);
  batch.add(g.can, M.black, m);
  for (let i = 0; i < 3; i++) batch.add(UNIT.box, i ? M.plastic : M.fabricGray, xf(x + (rng() - 0.5) * 0.3, 0.82, z + (rng() - 0.5) * 0.3, rng() * 6, 0.12, 0.05, 0.16, rng(), rng()));
  return aabb(x, z, 0.27, 0.27);
}

export function mailbox(batch, M, x, z, ry) {
  const g = once('mail', () => {
    const s = new THREE.Shape();
    s.moveTo(-0.24, 0);
    s.lineTo(0.24, 0);
    s.lineTo(0.24, 0.55);
    s.absarc(0, 0.55, 0.24, 0, Math.PI, false);
    s.closePath();
    const box = new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 10 }).translate(0, 0.28, -0.21).rotateY(Math.PI / 2);
    const legs = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) legs.push([UNIT.box, xf(a * 0.17, 0.14, b * 0.17, 0, 0.05, 0.3, 0.05)]);
    return { box: join([[box], ...legs]), slot: join([[UNIT.box, xf(0.24, 0.88, 0, 0, 0.03, 0.035, 0.3)]]) };
  });
  const m = xf(x, 0, z, ry - Math.PI / 2);
  batch.add(g.box, M.carColors[1], m);
  batch.add(g.slot, M.black, m);
  return aabb(x, z, 0.25, 0.25);
}

/** Banco de praça com braços de ferro. */
export function parkBench(batch, M, x, y, z, ry) {
  const g = once('bench', () => {
    const wood = [];
    const curve = [[-0.2, 0.44, 0.05], [-0.07, 0.43, 0], [0.06, 0.43, 0], [0.19, 0.45, -0.1]];
    for (const [d, h, r] of curve) wood.push([UNIT.box, xf(0, h, d, 0, 1.75, 0.035, 0.105, r)]);
    for (let i = 0; i < 4; i++) wood.push([UNIT.box, xf(0, 0.57 + i * 0.115, -0.26 - i * 0.035, 0, 1.75, 0.09, 0.03, -0.28)]);
    const iron = [];
    for (const s of [-0.78, 0.78]) {
      const c = new THREE.CatmullRomCurve3([[0.24, 0, 0], [0.2, 0.25, 0], [0.22, 0.42, 0], [0, 0.4, 0], [-0.24, 0.42, 0], [-0.3, 0.7, 0], [-0.38, 0.95, 0]].map(([a, b]) => new THREE.Vector3(0, b, a)));
      iron.push([new THREE.TubeGeometry(c, 20, 0.02, 6), xf(s, 0, 0)]);
      iron.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.26, 0], [-0.24, 0.22], [-0.24, 0.42]].map(([a, b]) => new THREE.Vector3(0, b, a))), 8, 0.02, 6), xf(s, 0, 0)]);
      iron.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.3, 0.66], [-0.05, 0.68], [0.18, 0.64], [0.22, 0.42]].map(([a, b]) => new THREE.Vector3(0, b, a))), 12, 0.018, 6), xf(s, 0, 0)]);
    }
    return { wood: join(wood), iron: join(iron) };
  });
  const m = xf(x, y, z, ry);
  batch.add(g.wood, M.chairWood, m);
  batch.add(g.iron, M.darkMetal, m);
  return rotAabb(x, z, 1.85, 0.6, ry);
}

/** Aparelho de ar preso à parede, com grade e suporte (referencial de batch.at). */
export function acUnit(p, M, x, y, z = 0) {
  p.part(UNIT.box, M.monitor, x, y, z + 0.24, 0.72, 0.42, 0.44);
  p.part(UNIT.torus, M.darkMetal, x - 0.08, y, z + 0.465, 0.16, 0.16, 0.2);
  p.part(UNIT.torus, M.darkMetal, x - 0.08, y, z + 0.465, 0.09, 0.09, 0.2);
  for (let i = 0; i < 5; i++) p.part(UNIT.box, M.darkMetal, x + 0.24, y - 0.14 + i * 0.07, z + 0.465, 0.16, 0.012, 0.01);
  for (const s of [-0.26, 0.26]) p.part(UNIT.box, M.darkMetal, x + s, y - 0.28, z + 0.2, 0.035, 0.035, 0.42, 0, 0.35);
}

/** Escada de incêndio em ziguezague, `floors` andares (referencial de batch.at, parede em z = 0). */
export function fireEscape(p, M, floors, floorH) {
  const W = 3;
  const D = 1.05;
  for (let i = 1; i <= floors; i++) {
    const y = i * floorH + 0.25;
    for (let k = 0; k < 6; k++) p.part(UNIT.box, M.rust, 0, y, 0.1 + k * (D / 6), W, 0.03, 0.09);
    for (const s of [-1, 1]) {
      p.part(UNIT.box, M.rust, (s * W) / 2, y + 0.95, D / 2, 0.035, 0.035, D);
      p.part(UNIT.box, M.rust, (s * W) / 2, y + 0.5, D, 0.035, 0.96, 0.035);
      p.part(UNIT.box, M.rust, s * W * 0.36, y - 0.3, D * 0.45, 0.04, 0.04, D * 1.1, 0, -0.55);
    }
    p.part(UNIT.box, M.rust, 0, y + 0.95, D, W, 0.035, 0.035);
    p.part(UNIT.box, M.rust, 0, y + 0.5, D, W, 0.02, 0.02);
    for (let k = 1; k < 9; k++) p.part(UNIT.box, M.rust, -W / 2 + (k * W) / 9, y + 0.48, D, 0.014, 0.94, 0.014);
    if (i === floors) continue;
    // lance até o andar de cima, alternando o lado
    const s = i % 2 ? 1 : -1;
    const run = 2.1;
    const L = Math.hypot(run, floorH);
    const a = Math.atan2(floorH, run) * s;
    for (const d of [0.32, 0.78]) p.part(UNIT.box, M.rust, 0, y + floorH / 2, d, L, 0.09, 0.025, 0, 0, a);
    for (let k = 0; k < 9; k++) p.part(UNIT.box, M.rust, (-run / 2 + ((k + 0.5) * run) / 9) * s, y + ((k + 0.5) * floorH) / 9, 0.55, 0.2, 0.02, 0.44);
  }
}

/** Caixa d'água de madeira no telhado. */
export function waterTank(batch, M, x, y, z, s = 1) {
  const g = once('tank', () => {
    const legs = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) legs.push([UNIT.box, xf(a * 0.7, 0.8, b * 0.7, 0, 0.09, 1.6, 0.09)], [UNIT.box, xf(a * 0.7, 0.8, 0, 0, 0.05, 0.05, 1.9, 0.7 * b)]);
    for (const h of [1.75, 2.4, 3.1, 3.6]) legs.push([UNIT.torus, xf(0, h, 0, 0, 1.02, 1.02, 0.5, Math.PI / 2)]);
    return { iron: join(legs), wood: join([[new THREE.CylinderGeometry(1, 1.04, 2.1, 18), xf(0, 2.7, 0)], [new THREE.ConeGeometry(1.16, 0.75, 18), xf(0, 4.1, 0)]]) };
  });
  const m = xf(x, y, z, 0, s, s, s);
  batch.add(g.iron, M.darkMetal, m);
  batch.add(g.wood, M.darkWood, m);
}

/** Banca de jornal com toldo listrado, revistas em pé e jornais empilhados. */
export function kiosk(batch, M, x, z, ry, rng) {
  const p = batch.at(x, 0.1, z, ry);
  p.part(UNIT.box, M.green, 0, 1.15, -0.42, 2.3, 2.3, 0.08);
  for (const s of [-1, 1]) {
    p.part(UNIT.box, M.green, s * 1.12, 1.15, 0, 0.08, 2.3, 0.9);
    p.part(UNIT.cyl, M.darkMetal, s * 1.12, 1.2, 0.5, 0.035, 2.4, 0.035);
    // revisteiros laterais
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) p.part(UNIT.box, M.balloons[Math.floor(rng() * 5)], s * 1.175, 0.7 + i * 0.5, -0.27 + k * 0.27, 0.012, 0.3, 0.21, 0, 0, s * -0.12);
  }
  p.part(UNIT.box, M.darkWood, 0, 0.45, 0.32, 2.2, 0.9, 0.3);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) p.part(UNIT.box, M.balloons[Math.floor(rng() * 5)], -0.8 + i * 0.52, 1.15 + k * 0.48, -0.36, 0.3, 0.4, 0.015, 0, -0.12);
  for (let i = 0; i < 5; i++) {
    const h = 0.03 + rng() * 0.12;
    p.part(UNIT.box, i % 2 ? M.paper : M.plastic, -0.84 + i * 0.42, 0.9 + h / 2, 0.34, 0.3, h, 0.22, (rng() - 0.5) * 0.3);
  }
  for (let i = 0; i < 12; i++) p.part(UNIT.box, i % 2 ? M.cloth : M.red, -1.265 + i * 0.23, 2.34, 0.42, 0.23, 0.025, 1.35, 0, 0.3);
  for (let i = 0; i < 12; i++) p.part(UNIT.cyl, i % 2 ? M.cloth : M.red, -1.265 + i * 0.23, 2.13, 1.06, 0.115, 0.02, 0.09, 0, Math.PI / 2);
  p.part(UNIT.box, M.darkMetal, 0, 2.55, -0.05, 2.5, 0.06, 1.1);
  p.part(UNIT.cyl, M.bulbWarm, 0, 2.2, 0.05, 0.018, 1.6, 0.018, 0, 0, Math.PI / 2);
  return rotAabb(x, z, 2.4, 1.2, ry);
}
