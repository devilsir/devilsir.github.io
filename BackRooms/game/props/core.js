// =============================================================================
// game/props/core.js — geometrias unitárias, transformações, PropBatch (mescla por material), materiais
// (extraído de game/props.js)
// =============================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crateTexture, noticeBoardTexture, screenTexture, paperTexture, doorTexture, markTexture, paintingTexture, signTexture } from '../../engine/textures/index.js';
import { balloons } from './furnishings.js';

// ---------------------------------------------------------------------------
// Geometrias unitárias compartilhadas (escaladas via matriz)
// ---------------------------------------------------------------------------
export const UNIT = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
  cylLow: new THREE.CylinderGeometry(1, 1, 1, 6),
  sphere: new THREE.SphereGeometry(1, 14, 10),
  cone: new THREE.ConeGeometry(1, 1, 12, 1, true),
  prism: new THREE.CylinderGeometry(1, 1, 1, 3, 1, false, Math.PI / 2), // ápice em +X local
  plane: new THREE.PlaneGeometry(1, 1),
  torus: new THREE.TorusGeometry(1, 0.08, 6, 24),
};

export const _p = new THREE.Vector3();

export const _s = new THREE.Vector3();

export const _q = new THREE.Quaternion();

export const _e = new THREE.Euler();

/** Matriz a partir de posição/rotação/escala. */
export function xf(x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
  _e.set(rx, ry, rz);
  _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
}

/**
 * Acumula geometrias transformadas e as mescla por material.
 * `batch.tag = obj` antes de adicionar peças marca de quem elas são; depois de
 * build(), `batch.ranges.get(obj)` = [{ mesh, start, count }] (faixas de vértices)
 * — usado para "apagar" um móvel destruído sem desfazer a mescla.
 */
export class PropBatch {
  constructor() {
    this.parts = new Map();
    this.tags = new Map();
    this.tag = null;
    this.ranges = new Map();
  }
  add(geo, mat, matrix) {
    const g = geo.clone();
    g.applyMatrix4(matrix);
    if (!this.parts.has(mat)) {
      this.parts.set(mat, []);
      this.tags.set(mat, []);
    }
    this.parts.get(mat).push(g);
    this.tags.get(mat).push(this.tag);
  }
  /** Retorna um "placer" com origem/rotação local (coordenadas do prop). */
  at(x, y, z, ry = 0, s = 1) {
    const base = xf(x, y, z, ry, s, s, s);
    const batch = this;
    return {
      part(geo, mat, lx, ly, lz, sx = 1, sy = 1, sz = 1, lry = 0, lrx = 0, lrz = 0) {
        batch.add(geo, mat, base.clone().multiply(xf(lx, ly, lz, lry, sx, sy, sz, lrx, lrz)));
      },
      matrix: base,
    };
  }
  build(parent, { cast = true, receive = true } = {}) {
    const meshes = [];
    for (const [mat, all] of this.parts) for (const [list, tags] of this._blocks(all, this.tags.get(mat))) {
      const spans = [];
      let start = 0;
      list.forEach((g, i) => {
        const count = g.attributes.position.count;
        if (tags[i]) spans.push({ tag: tags[i], start, count });
        start += count;
      });
      const merged = mergeGeometries(list, false);
      list.forEach((g) => g.dispose());
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, mat);
      for (const s of spans) {
        if (!this.ranges.has(s.tag)) this.ranges.set(s.tag, []);
        this.ranges.get(s.tag).push({ mesh, start: s.start, count: s.count });
      }
      mesh.castShadow = cast && !mat.isMeshBasicMaterial;
      mesh.receiveShadow = receive;
      parent.add(mesh);
      meshes.push(mesh);
    }
    this.parts.clear();
    this.tags.clear();
    return meshes;
  }
  /** Lote grande vira blocos de ~22 m (só o que está à vista é desenhado). */
  _blocks(list, tags) {
    let n = 0;
    for (const g of list) n += g.attributes.position.count;
    if (n < 6000) return [[list, tags]];
    const map = new Map();
    list.forEach((g, i) => {
      const p = g.attributes.position;
      const k = Math.floor(p.getX(0) / 22) + Math.floor(p.getZ(0) / 22) * 1000;
      if (!map.has(k)) map.set(k, [[], []]);
      const b = map.get(k);
      b[1][b[0].length] = tags[i];
      b[0].push(g);
    });
    return [...map.values()];
  }
}

/**
 * Funde as malhas de um grupo numa só: a cor de cada uma vai para o vértice e todas
 * passam a usar `mat` (vertexColors). Filhos com userData.live (os que se mexem
 * sozinhos) e materiais fora de `mats` ficam como estão.
 */
export function fuse(root, mat, mats) {
  const list = [];
  const gone = [];
  const walk = (o, m) => {
    for (const c of o.children) {
      if (c.userData.live) continue;
      c.updateMatrix();
      const k = new THREE.Matrix4().multiplyMatrices(m, c.matrix);
      if (c.isMesh && mats.includes(c.material)) {
        const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
        for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
        g.applyMatrix4(k);
        const col = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < col.length; i += 3) c.material.color.toArray(col, i);
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        list.push(g);
        gone.push(c);
      }
      walk(c, k);
    }
  };
  walk(root, new THREE.Matrix4());
  if (list.length < 2) return list.forEach((g) => g.dispose());
  const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
  mesh.castShadow = mesh.receiveShadow = true;
  for (const c of gone) (c.removeFromParent(), Object.values(UNIT).includes(c.geometry) || c.geometry.dispose());
  list.forEach((g) => g.dispose());
  root.add(mesh);
  return mesh;
}

/** Cilindro entre dois pontos. */
export function cylinderBetween(batch, mat, a, b, r, geo = UNIT.cyl) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const m = new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(r, len, r));
  batch.add(geo, mat, m);
}

// ---------------------------------------------------------------------------
// Materiais compartilhados de props (criados por nível e descartados juntos)
// ---------------------------------------------------------------------------
export function createPropMaterials() {
  const std = (color, roughness = 0.7, metalness = 0.1, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const basic = (r, g, b, extra = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), ...extra });
  const M = {
    crate: std(0xffffff, 0.85, 0, { map: crateTexture('SUPRIMENTOS') }),
    crate2: std(0xffffff, 0.85, 0, { map: crateTexture('FRÁGIL') }),
    wood: std(0x6b4a2a, 0.8, 0),
    chairWood: std(0x8a5a2c, 0.55, 0),
    chairSeat: std(0x4f6170, 0.9, 0),
    darkWood: std(0x3b2614, 0.7, 0),
    // metal puro só aparece com mapa de reflexo (qualidade alta): meio-termo que funciona em todas
    metal: std(0x8a8c88, 0.42, 0.45),
    darkMetal: std(0x2e2f30, 0.6, 0.6),
    rust: std(0x6b3a22, 0.85, 0.4),
    pipe: std(0x5f6465, 0.42, 0.5),
    copper: std(0xb06a3e, 0.36, 0.55),
    hotPipe: std(0x6b3a22, 0.6, 0.5, { emissive: new THREE.Color(0x7a2200), emissiveIntensity: 0.7 }),
    ceramic: std(0x9a7a5a, 0.4, 0.1),
    fabric: std(0x5a6b7a, 0.95, 0),
    fabricGray: std(0x7c7a74, 0.95, 0),
    plastic: std(0xd8d2c0, 0.5, 0),
    black: std(0x141414, 0.6, 0.1),
    monitor: std(0xcfc8b4, 0.6, 0),
    screen: new THREE.MeshBasicMaterial({ map: screenTexture(3), color: new THREE.Color(1.4, 1.6, 1.4) }),
    cloth: std(0xf0ece0, 0.9, 0),
    balloons: [std(0xff3d6a, 0.25, 0.05), std(0xffd23f, 0.25, 0.05), std(0x3bceac, 0.25, 0.05), std(0x6a4cff, 0.25, 0.05), std(0xff8c42, 0.25, 0.05)],
    string: std(0xeeeeee, 0.9, 0),
    cake: std(0xf7efe0, 0.7, 0),
    ribbon: std(0xd12a4a, 0.5, 0),
    glass: std(0x99aab5, 0.05, 0.2, { transparent: true, opacity: 0.35 }),
    gold: std(0xd0a840, 0.28, 0.55),
    chrome: std(0xd6dadd, 0.18, 0.6),
    red: std(0x7a1a14, 0.8, 0),
    yellow: std(0xd9b51c, 0.6, 0.1),
    green: std(0x3b5a3a, 0.9, 0),
    mattress: std(0xdfe8e4, 0.8, 0),
    roof: std(0x3a2a24, 0.85, 0),
    houseWalls: [std(0xbfb6a0, 0.9, 0), std(0x8ea0a8, 0.9, 0), std(0xa58e7a, 0.9, 0), std(0xd2c9b8, 0.9, 0)],
    carColors: [std(0x7a2323, 0.3, 0.2), std(0x294468, 0.3, 0.2), std(0x8d8c7e, 0.3, 0.2), std(0x385c3c, 0.3, 0.2)],
    tire: std(0x151515, 0.9, 0),
    darkGlass: std(0x0d1216, 0.1, 0.5),
    litWindow: basic(2.6, 2.0, 1.1),
    bulbWarm: basic(2.4, 1.75, 1),
    bulbCool: basic(2.1, 2.2, 2.4),
    bulbRed: basic(2.6, 0.2, 0.15),
    bulbGreen: basic(0.25, 2.4, 0.45),
    lampshade: std(0x2f5a3a, 0.5, 0.2, { side: THREE.DoubleSide }),
    paper: std(0xffffff, 0.95, 0, { map: paperTexture(11), side: THREE.DoubleSide }),
    board: std(0xffffff, 0.9, 0, { map: noticeBoardTexture() }),
    concrete: std(0x7d7a72, 0.9, 0),
    sign: (text, opts) => new THREE.MeshBasicMaterial({ map: signTexture(text, opts), color: new THREE.Color(2, 2, 2) }),
  };
  M._dispose = () => {
    const seen = new Set();
    const visit = (o) => {
      if (!o || seen.has(o)) return;
      seen.add(o);
      if (o.isMaterial) {
        if (o.map) o.map.dispose();
        o.dispose();
      } else if (Array.isArray(o)) o.forEach(visit);
    };
    Object.values(M).forEach(visit);
  };
  return M;
}

// ---------------------------------------------------------------------------
// Props estáticos. Todos retornam (opcionalmente) a AABB de colisão.
// ---------------------------------------------------------------------------
export const aabb = (x, z, hw, hd) => ({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });

/** AABB de um retângulo w×d rotacionado por ry (só múltiplos de 90° são exatos). */
export const rotAabb = (x, z, w, d, ry) => {
  const s = Math.abs(Math.sin(ry)) > 0.5;
  return aabb(x, z, (s ? d : w) / 2, (s ? w : d) / 2);
};
