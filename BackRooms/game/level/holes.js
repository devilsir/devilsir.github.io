// =============================================================================
// game/level/holes.js — BURACOS abertos no chão (o piso simplesmente acaba).
// Tipos (sorteados por buraco):
//   abyss  poço sem fundo: você cai por muito tempo… até morrer
//   floor  dá alguns andares abaixo no MESMO nível (1–2): cai, se machuca, sobrevive
//   level  atravessa para outro nível (como um noclip pelo chão)
// O buraco ocupa o meio da célula (dá para contornar pela beirada); NPCs e
// entidades não entram (caixa `hole`), o jogador sim — e pode pulá-lo.
// Sopra um vento grave de dentro (aviso sonoro de perto).
// Config por bioma: biome.holes = { count: [min, max], types: { abyss, floor, level } }
// (sem fim: padrão ligado; `holes: false` desliga).
// =============================================================================
import * as THREE from 'three';
import { cellCenter, worldToCell, bfs } from '../../engine/maze.js';
import { worldBox } from '../stealth.js';

const IDENT = new THREE.Matrix4();

/** Configuração efetiva do bioma (ou null). */
export function holeConfig(biome, endless) {
  if (biome.holes === false) return null;
  if (biome.holes) return biome.holes;
  if (!endless || biome.layout.type !== 'maze') return null;
  return { count: [1, 3], types: { abyss: 1, floor: 1.2, level: 0.8 } };
}

/**
 * Escolhe as células dos buracos.
 * @returns {Array<{x,y,type,k}>}
 */
export function planHoles(maze, rng, cfg, { isReserved, reserve, dist, floorY, sf = 0, minFloor = 0 }) {
  if (!cfg) return [];
  const { W } = maze;
  const [a, b] = cfg.count;
  const n = a + Math.floor(rng() * (b - a + 1));
  const cands = [];
  for (let i = 0; i < W * maze.H; i++) {
    const x = i % W;
    const y = Math.floor(i / W);
    if (maze.solid[i] || maze.sealed?.[i] || maze.seam?.[i] || isReserved(x, y) || dist[i] < 5) continue;
    if (floorY && floorY[i] !== 0) continue;
    cands.push({ x, y });
  }
  const types = { abyss: 1, floor: 1, level: 1, ...(cfg.types || {}) };
  if (sf - 1 < minFloor) types.floor = 0; // último andar de baixo: não há para onde cair "dentro" do nível
  const total = Object.values(types).reduce((s, v) => s + v, 0);
  const out = [];
  for (let i = 0; i < n && cands.length; i++) {
    const c = cands.splice(Math.floor(rng() * cands.length), 1)[0];
    let r = rng() * total;
    let type = 'abyss';
    for (const [k, w] of Object.entries(types)) if ((r -= w) <= 0) {
      type = k;
      break;
    }
    const k = type === 'floor' ? Math.max(1, Math.min(sf - minFloor, 1 + (rng() < 0.35 ? 1 : 0))) : 0;
    reserve(c.x, c.y);
    out.push({ ...c, type, k });
  }
  return out;
}

/** Caixa sem a face de cima (vista por dentro). */
function shaftBox(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  const idx = Array.from(g.index.array);
  idx.splice(12, 6); // tira +Y
  g.setIndex(idx);
  g.clearGroups();
  return g;
}

/**
 * Piso em volta, poço, beirada quebrada, colisão (só para NPCs) e o vento.
 * @returns {Array} level.holes (retângulos de queda)
 */
export function buildHoles(holes, { level, batch, maze, collision, floorMat, M, height, uMeters, game, rng }) {
  const out = [];
  if (!holes.length) return out;
  const { cell } = maze;
  const S = Math.min(cell * 0.52, 1.9); // lado do buraco
  const dis = level.disposables;
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0x4a443a, roughness: 1, side: THREE.BackSide });
  const slabMat = new THREE.MeshStandardMaterial({ color: 0x5e5644, roughness: 0.95 });
  const black = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const below = new THREE.MeshStandardMaterial({ color: 0x2c2716, roughness: 1, emissive: new THREE.Color(0.09, 0.08, 0.05) });
  dis.push(shaftMat, slabMat, black, below);
  for (const h of holes) {
    const cc = cellCenter(maze, h.x, h.y);
    const x0 = h.x * cell;
    const z0 = h.y * cell;
    const a = cell / 2 - S / 2;
    // piso em 4 tiras em volta do buraco
    const strips = [
      [0, cell, 0, a],
      [0, cell, cell - a, cell],
      [0, a, a, cell - a],
      [cell - a, cell, a, cell - a],
    ];
    for (const [xa, xb, za, zb] of strips) {
      const g = new THREE.PlaneGeometry(xb - xa, zb - za).rotateX(-Math.PI / 2);
      const uv = g.attributes.uv;
      const p = g.attributes.position;
      for (let k = 0; k < p.count; k++) uv.setXY(k, ((xa + xb) / 2 + p.getX(k)) / cell, 1 - ((za + zb) / 2 + p.getZ(k)) / cell);
      batch.add(g, floorMat, new THREE.Matrix4().makeTranslation(x0 + (xa + xb) / 2, 0, z0 + (za + zb) / 2));
    }
    // poço: paredes de concreto; a laje aparece em corte no topo
    const depth = h.type === 'abyss' ? 70 : h.type === 'level' ? 30 : 6;
    batch.add(shaftBox(S, depth, S), shaftMat, new THREE.Matrix4().makeTranslation(cc.x, -depth / 2, cc.z));
    batch.add(shaftBox(S - 0.01, 0.28, S - 0.01), slabMat, new THREE.Matrix4().makeTranslation(cc.x, -0.14, cc.z));
    const bottom = h.type === 'floor' ? below : h.type === 'level' ? level.voidMat || black : black;
    batch.add(new THREE.PlaneGeometry(S, S).rotateX(-Math.PI / 2), bottom, new THREE.Matrix4().makeTranslation(cc.x, -depth + 0.02, cc.z));
    // beirada quebrada: lascas de laje e carpete se projetando para dentro
    for (let k = 0; k < 9; k++) {
      const side = Math.floor(rng() * 4);
      const t = (rng() - 0.5) * (S - 0.2);
      const len = 0.1 + rng() * 0.28;
      const wid = 0.12 + rng() * 0.3;
      const inX = side === 2 ? 1 : side === 3 ? -1 : 0;
      const inZ = side === 0 ? 1 : side === 1 ? -1 : 0;
      const ex = cc.x + (side === 2 ? -S / 2 : side === 3 ? S / 2 : t) + inX * len * 0.5;
      const ez = cc.z + (side === 0 ? -S / 2 : side === 1 ? S / 2 : t) + inZ * len * 0.5;
      const w = inX ? len : wid;
      const d = inZ ? len : wid;
      const y0 = -0.08 - rng() * 0.15;
      batch.add(worldBox(ex - w / 2, ex + w / 2, y0, 0.005, ez - d / 2, ez + d / 2, uMeters, height), k % 3 ? slabMat : floorMat, IDENT);
    }
    // entulho caído na beirada
    for (let k = 0; k < 4; k++) {
      const ang = rng() * Math.PI * 2;
      const r = S / 2 + 0.15 + rng() * 0.35;
      const sz = 0.05 + rng() * 0.09;
      batch.add(new THREE.BoxGeometry(sz, sz * 0.7, sz * 1.2), slabMat, new THREE.Matrix4().makeRotationY(rng() * 3).setPosition(cc.x + Math.cos(ang) * r, sz * 0.35, cc.z + Math.sin(ang) * r));
    }
    // colisão: barra NPCs e entidades; o jogador passa (e cai)
    const r = S / 2;
    collision.addBox({ minX: cc.x - r, maxX: cc.x + r, minZ: cc.z - r, maxZ: cc.z + r, blocksSight: false, hole: true });
    // vento grave saindo do buraco
    if (game.audio.ready && game.audio.hasSample?.('fall_wind')) {
      const em = game.audio.createEmitter(cc.x, -0.5, cc.z, 1.2, 2.2);
      const loop = game.audio.sampleLoop('fall_wind', { out: em, gain: h.type === 'abyss' ? 0.35 : 0.2, lowpass: 500 });
      loop?.set(1, 1);
      if (loop) level.loops.push({ stop: () => (loop.stop(0.3), setTimeout(() => em.disconnect(), 500)) });
    }
    out.push({ ...h, cx: cc.x, cz: cc.z, minX: cc.x - r + 0.12, maxX: cc.x + r - 0.12, minZ: cc.z - r + 0.12, maxZ: cc.z + r - 0.12 });
  }
  void M;
  return out;
}

/** Buraco sob o ponto (ou null). */
export function holeAt(level, x, z) {
  for (const h of level.holes || []) if (x > h.minX && x < h.maxX && z > h.minZ && z < h.maxZ) return h;
  return null;
}

/** Lugar seguro para aterrissar perto de (x,z): célula aberta, alcançável e sem buraco. */
export function safeLanding(level, x, z) {
  const m = level.maze;
  const c = worldToCell(m, x, z);
  const cx = Math.max(0, Math.min(m.W - 1, c.x));
  const cy = Math.max(0, Math.min(m.H - 1, c.y));
  const i = cy * m.W + cx;
  const ok = (j) => !m.solid[j] && !m.sealed?.[j] && !m.seam?.[j];
  if (ok(i) && !holeAt(level, x, z)) return { x, z };
  // procura a célula aberta mais perto (em linha reta) que tenha caminho
  const sp = worldToCell(m, level.spawn.x, level.spawn.z);
  const reach = bfs(m, sp.x, sp.y);
  let best = null;
  let bd = Infinity;
  for (let j = 0; j < reach.length; j++) {
    if (reach[j] < 0 || !ok(j)) continue;
    const q = cellCenter(m, j % m.W, Math.floor(j / m.W));
    if (holeAt(level, q.x, q.z)) continue;
    const d = Math.hypot(q.x - x, q.z - z);
    if (d < bd) {
      bd = d;
      best = q;
    }
  }
  return best ? { x: best.x, z: best.z } : { x: level.spawn.x, z: level.spawn.z };
}
