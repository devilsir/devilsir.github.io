// =============================================================================
// game/level/features.js — Estruturas extras da geração (ativadas por bioma em
// `biome.features`):
//   halfWalls  muretas na altura da cintura com corrimão de madeira, dentro das
//              salas (a navegação trata como parede; a visão passa por cima)
//   pits       salas com buracos quadrados no chão (grade de poços escuros com
//              passarelas entre eles)
// E thickenTunnels(): a parede de cada túnel baixo fica grossa (o duto
// atravessa uma parede de verdade, em vez de uma luva saindo da parede fina).
// =============================================================================
import * as THREE from 'three';
import { FULL, OPEN, DIRS, bfs, getEdge, setEdge, edgeKey } from '../../engine/maze.js';
import { worldBox } from '../stealth.js';

const IDENT = new THREE.Matrix4();

// ---------------------------------------------------------------------------
// Túneis em paredes grossas
// ---------------------------------------------------------------------------
/** Engrossa a aresta de cada túnel e as vizinhas na mesma linha (um bloco de parede). */
export function thickenTunnels(maze, passageKeys, skip) {
  const T = Math.min(maze.cell * 0.32, 1.0);
  if (T <= maze.wallT) return;
  if (!maze.thick) maze.thick = new Map();
  const { W } = maze;
  for (const [k, kind] of passageKeys) {
    if (kind !== 'tunnel') continue;
    maze.thick.set(k, T);
    const [t, iS] = k.split(':');
    const i = +iS;
    const near = t === 'h' ? [i - 1, i + 1].filter((n) => Math.floor(n / W) === Math.floor(i / W)) : [i - (W + 1), i + (W + 1)];
    for (const n of near) {
      const nk = `${t}:${n}`;
      const arr = t === 'h' ? maze.hW : maze.vW;
      if (n < 0 || n >= arr.length || arr[n] !== FULL || skip.has(nk) || passageKeys.has(nk)) continue;
      maze.thick.set(nk, Math.max(maze.thick.get(nk) || 0, T));
    }
  }
}

// ---------------------------------------------------------------------------
// Muretas
// ---------------------------------------------------------------------------
/**
 * Escolhe trechos de arestas ABERTAS dentro das salas e os fecha com muretas.
 * Cada trecho só fica se o nível continuar todo conectado a partir do spawn.
 * @returns {Set<string>} chaves das arestas com mureta
 */
export function planHalfWalls(maze, rng, count, spawn) {
  const keys = new Set();
  if (!count || !maze.rooms?.length) return keys;
  const { W, H } = maze;
  const inRoom = (x, y) => x >= 0 && y >= 0 && x < W && y < H && maze.isRoom[y * W + x] && !maze.solid[y * W + x];
  const reach = () => {
    let n = 0;
    for (const d of bfs(maze, spawn.x, spawn.y)) if (d >= 0) n++;
    return n;
  };
  const base = reach();
  // trechos: linhas internas de cada sala (arestas S ou L entre duas células da sala)
  const runs = [];
  for (const r of maze.rooms) {
    for (let y = r.y0; y < r.y0 + r.h; y++) {
      for (let x = r.x0; x < r.x0 + r.w; x++) {
        for (const d of [1, 3]) {
          const len = 2 + Math.floor(rng() * 3);
          const run = [];
          for (let k = 0; k < len; k++) {
            const cx = d === 1 ? x + k : x;
            const cy = d === 1 ? y : y + k;
            const nx = cx + DIRS[d].dx;
            const ny = cy + DIRS[d].dy;
            if (!inRoom(cx, cy) || !inRoom(nx, ny) || getEdge(maze, cx, cy, d) !== OPEN) break;
            if (Math.abs(cx - spawn.x) <= 1 && Math.abs(cy - spawn.y) <= 1) break;
            run.push({ x: cx, y: cy, d });
          }
          if (run.length >= 2) runs.push(run);
        }
      }
    }
  }
  for (let i = runs.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [runs[i], runs[j]] = [runs[j], runs[i]];
  }
  const used = new Set();
  let placed = 0;
  for (const run of runs) {
    if (placed >= count) break;
    if (run.some((e) => used.has(edgeKey(maze, e.x, e.y, e.d)) || getEdge(maze, e.x, e.y, e.d) !== OPEN)) continue;
    // trechos longos deixam uma passagem
    const gap = run.length >= 3 ? 1 + Math.floor(rng() * (run.length - 2)) : -1;
    const closed = run.filter((_, k) => k !== gap);
    for (const e of closed) setEdge(maze, e.x, e.y, e.d, FULL);
    if (reach() < base) {
      for (const e of closed) setEdge(maze, e.x, e.y, e.d, OPEN);
      continue;
    }
    for (const e of closed) {
      const k = edgeKey(maze, e.x, e.y, e.d);
      keys.add(k);
      used.add(k);
    }
    placed++;
  }
  return keys;
}

/**
 * Desenha as muretas (corpo com o papel de parede + corrimão de madeira).
 * @param {Array} segs  segmentos (buildSegments) das arestas com mureta
 */
export function buildHalfWalls(batch, segs, wallMat, railMat, { uMeters, height, wallT }) {
  const h = 1.05;
  for (const s of segs) {
    const b = s.box;
    const alongX = Math.abs(s.rot) < 0.1;
    batch.add(worldBox(b.minX, b.maxX, 0, h, b.minZ, b.maxZ, uMeters, height), wallMat, IDENT);
    const r = 0.05; // corrimão mais largo que a mureta
    const cx = (b.minX + b.maxX) / 2;
    const cz = (b.minZ + b.maxZ) / 2;
    const lenX = alongX ? b.maxX - b.minX : wallT + r;
    const lenZ = alongX ? wallT + r : b.maxZ - b.minZ;
    batch.add(new THREE.BoxGeometry(lenX, 0.045, lenZ), railMat, new THREE.Matrix4().makeTranslation(cx, h + 0.0225, cz));
  }
}

// ---------------------------------------------------------------------------
// Salas com buracos no chão
// ---------------------------------------------------------------------------
/**
 * Escolhe salas (3x3 ou maiores, sem pilares) e marca as células internas: o
 * piso delas terá 4 poços cada.
 * @returns {Set<number>} índices das células (y * W + x)
 */
export function planPits(maze, rng, count, isReserved) {
  const cells = new Set();
  if (!count || !maze.rooms?.length) return cells;
  const { W, cell } = maze;
  const pillarIn = (x, y) => maze.pillars.some((p) => p.x >= x * cell - 0.01 && p.x <= (x + 1) * cell + 0.01 && p.z >= y * cell - 0.01 && p.z <= (y + 1) * cell + 0.01);
  const rooms = maze.rooms.filter((r) => r.w >= 3 && r.h >= 3);
  for (let i = rooms.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [rooms[i], rooms[j]] = [rooms[j], rooms[i]];
  }
  let placed = 0;
  for (const r of rooms) {
    if (placed >= count) break;
    const inner = [];
    let ok = true;
    for (let y = r.y0 + 1; y < r.y0 + r.h - 1 && ok; y++) {
      for (let x = r.x0 + 1; x < r.x0 + r.w - 1; x++) {
        if (isReserved(x, y) || maze.solid[y * W + x] || maze.sealed?.[y * W + x]) {
          ok = false;
          break;
        }
        // célula encostada num pilar ou com divisória: fica com piso inteiro
        if (pillarIn(x, y) || [0, 1, 2, 3].some((d) => getEdge(maze, x, y, d) !== OPEN)) continue;
        inner.push(y * W + x);
      }
    }
    if (!ok || !inner.length) continue;
    for (const i of inner) cells.add(i);
    placed++;
  }
  return cells;
}

/** Caixa sem a face de cima (+Y), para o poço (visto por dentro: BackSide). */
function openTopBox(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  const idx = Array.from(g.index.array);
  idx.splice(12, 6);
  g.setIndex(idx);
  g.clearGroups();
  return g;
}

/**
 * Piso com 4 poços por célula marcada + paredes/fundo dos poços + colisão
 * (bloqueia passar, não bloqueia a visão).
 */
export function buildPits(batch, collision, maze, cells, floorMat, disposables) {
  if (!cells.size) return;
  const { W, cell } = maze;
  const P = 0.8; // lado do poço
  const off = cell / 4; // centros dos poços: ±cell/4
  const depth = 1.4;
  const pitMat = floorMat.clone();
  pitMat.side = THREE.BackSide;
  pitMat.color = new THREE.Color(0.85, 0.78, 0.55);
  disposables.push(pitMat);
  const bottom = new THREE.MeshStandardMaterial({ color: 0x2a2410, roughness: 1 });
  disposables.push(bottom);
  // faixas do piso: [borda, poço, cruz, poço, borda]
  const cuts = [0, cell / 2 - off - P / 2, cell / 2 - off + P / 2, cell / 2 + off - P / 2, cell / 2 + off + P / 2, cell];
  for (const i of cells) {
    const x0 = (i % W) * cell;
    const z0 = Math.floor(i / W) * cell;
    for (let a = 0; a < 5; a++) {
      for (let b = 0; b < 5; b++) {
        if ((a === 1 || a === 3) && (b === 1 || b === 3)) continue; // poço
        const xa = x0 + cuts[a];
        const xb = x0 + cuts[a + 1];
        const za = z0 + cuts[b];
        const zb = z0 + cuts[b + 1];
        const g = new THREE.PlaneGeometry(xb - xa, zb - za).rotateX(-Math.PI / 2);
        const uv = g.attributes.uv;
        const p = g.attributes.position;
        for (let k = 0; k < p.count; k++) {
          const wx = (xa + xb) / 2 + p.getX(k);
          const wz = (za + zb) / 2 + p.getZ(k);
          uv.setXY(k, (wx - x0) / cell, 1 - (wz - z0) / cell);
        }
        batch.add(g, floorMat, new THREE.Matrix4().makeTranslation((xa + xb) / 2, 0, (za + zb) / 2));
      }
    }
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const px = x0 + cell / 2 + sx * off;
        const pz = z0 + cell / 2 + sz * off;
        batch.add(openTopBox(P, depth, P), pitMat, new THREE.Matrix4().makeTranslation(px, -depth / 2, pz));
        batch.add(new THREE.PlaneGeometry(P, P).rotateX(-Math.PI / 2), bottom, new THREE.Matrix4().makeTranslation(px, -depth + 0.01, pz));
        // pulando dá para atravessar (top baixo), mas não para ficar em pé em cima
        collision.addBox({ minX: px - P / 2 + 0.05, maxX: px + P / 2 - 0.05, minZ: pz - P / 2 + 0.05, maxZ: pz + P / 2 - 0.05, blocksSight: false, top: 0.3, noStand: true });
      }
    }
  }
}
