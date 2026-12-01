// =============================================================================
// game/level/thick-walls.js — Paredes grossas: escolhe trechos retos de paredes
// internas e os engrossa (maze.thick: chave da aresta → espessura). A navegação
// continua pelas arestas; só a geometria, a colisão e os "mounts" mudam
// (engine/maze.js: buildSegments / wallMount usam edgeThickness()).
// Ajuste por bioma: layout.thickWalls = chance por trecho (0 desliga).
// =============================================================================
import { FULL } from '../../engine/maze.js';

/** Espessura das paredes grossas deste labirinto (0 = não há espaço para engrossar). */
export function thickWallSize(maze) {
  const T = Math.min(maze.wallT + 0.42, maze.cell * 0.2);
  return T > maze.wallT + 0.05 ? T : 0;
}

/**
 * Marca alguns trechos (1–4 arestas seguidas) de paredes internas como grossos.
 * @param {object} maze
 * @param {() => number} rng
 * @param {object} L  biome.layout
 */
export function planThickWalls(maze, rng, L) {
  const chance = L.thickWalls ?? 0.22;
  if (L.type !== 'maze' || L.renderWalls === false || !chance) return;
  const T = thickWallSize(maze);
  if (!T) return;
  const { W, H } = maze;
  const runs = [];
  // linhas horizontais internas (arestas hW de y = 1..H-1)
  for (let y = 1; y < H; y++) {
    for (let x = 0; x < W; ) {
      if (maze.hW[y * W + x] !== FULL) {
        x++;
        continue;
      }
      let e = x;
      while (e < W && maze.hW[y * W + e] === FULL) e++;
      runs.push({ key: (i) => `h:${y * W + i}`, a: x, b: e });
      x = e;
    }
  }
  // linhas verticais internas (arestas vW de x = 1..W-1)
  for (let x = 1; x < W; x++) {
    for (let y = 0; y < H; ) {
      if (maze.vW[y * (W + 1) + x] !== FULL) {
        y++;
        continue;
      }
      let e = y;
      while (e < H && maze.vW[e * (W + 1) + x] === FULL) e++;
      runs.push({ key: (i) => `v:${i * (W + 1) + x}`, a: y, b: e });
      y = e;
    }
  }
  maze.thick = new Map();
  for (const r of runs) {
    if (rng() >= chance) continue;
    const len = r.b - r.a;
    const n = Math.min(len, 1 + Math.floor(rng() * 4));
    const s0 = r.a + Math.floor(rng() * (len - n + 1));
    for (let i = s0; i < s0 + n; i++) maze.thick.set(r.key(i), T);
  }
}
