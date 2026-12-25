// =============================================================================
// engine/maze.js — Grades de células para todos os biomas: geração procedural de
// labirintos (Level 0, depósito, túneis…), grades abertas (Hub, abrigos,
// corredor de emergência, cidade), navegação BFS e colisão AABB.
//
// Representação: grade W x H de células com `maze.cell` metros. Arestas:
//   hW[y * W + x]        → parede ao longo de X em z = y*cell (lado N da célula)
//   vW[y * (W + 1) + x]  → parede ao longo de Z em x = x*cell (lado O da célula)
// Valores: OPEN, FULL, PART_A / PART_B (divisória parcial presa a um canto,
// deixa 60% de vão → sempre transitável).
// =============================================================================
import { carveRooms } from './rooms.js';
import { mulberry32 } from './textures/index.js';

export const OPEN = 0;
export const FULL = 1;
export const PART_A = 2;
export const PART_B = 3;

// 0 = N (-z), 1 = S (+z), 2 = O (-x), 3 = L (+x)
export const DIRS = [
  { dx: 0, dy: -1 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 1, dy: 0 },
];
export const OPPOSITE = [1, 0, 3, 2];
/** yaw da câmera para olhar em cada direção (frente da câmera = -Z em yaw 0). */
export const DIR_YAW = [0, Math.PI, Math.PI / 2, -Math.PI / 2];

const DEFAULTS = {
  cell: 3,
  height: 3,
  wallT: 0.16,
  pillar: 0.5,
  partialFrac: 0.4,
  straightBias: 0.6,
  braid: 0.13,
  braidPartial: 0.3,
  roomDensity: 1 / 85,
  roomW: [3, 7],
  roomH: [3, 6],
  pillarHall: 0.55,
  roomPartial: 0.07,
  freePillars: 0.3,
};

/** Cria uma grade vazia (todas as arestas = `fill`). */
export function createGrid(W, H, opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  return {
    W,
    H,
    cell: o.cell,
    height: o.height,
    wallT: o.wallT,
    pillarSize: o.pillar,
    partialLen: o.cell * o.partialFrac,
    hW: new Uint8Array(W * (H + 1)).fill(FULL),
    vW: new Uint8Array((W + 1) * H).fill(FULL),
    isRoom: new Uint8Array(W * H),
    solid: new Uint8Array(W * H), // células ocupadas por blocos (prédios da cidade)
    pillars: [],
    rooms: [],
    opts: o,
  };
}

// ---------------------------------------------------------------------------
// Acesso às arestas
// ---------------------------------------------------------------------------
function edgeRef(maze, x, y, dir) {
  const { W } = maze;
  switch (dir) {
    case 0: return { arr: maze.hW, i: y * W + x, k: 'h' };
    case 1: return { arr: maze.hW, i: (y + 1) * W + x, k: 'h' };
    case 2: return { arr: maze.vW, i: y * (W + 1) + x, k: 'v' };
    default: return { arr: maze.vW, i: y * (W + 1) + x + 1, k: 'v' };
  }
}
export function getEdge(maze, x, y, dir) {
  const r = edgeRef(maze, x, y, dir);
  return r.arr[r.i];
}
export function setEdge(maze, x, y, dir, v) {
  const r = edgeRef(maze, x, y, dir);
  r.arr[r.i] = v;
}
/** Identificador único de uma aresta ("h:12" / "v:40"). */
export function edgeKey(maze, x, y, dir) {
  const r = edgeRef(maze, x, y, dir);
  return `${r.k}:${r.i}`;
}
/** Espessura de uma aresta: paredes "grossas" ficam em `maze.thick` (chave → metros). */
export function edgeThickness(maze, key) {
  return maze.thick?.get(key) ?? maze.wallT;
}
export function inBounds(maze, x, y) {
  return x >= 0 && y >= 0 && x < maze.W && y < maze.H;
}
export function passable(maze, x, y, dir) {
  const d = DIRS[dir];
  const nx = x + d.dx;
  const ny = y + d.dy;
  if (!inBounds(maze, nx, ny)) return false;
  if (maze.solid[ny * maze.W + nx]) return false;
  return getEdge(maze, x, y, dir) !== FULL;
}
/** Alguma aresta FULL do labirinto é cruzada pelo segmento A→B (metros)? */
export function wallBetween(maze, ax, az, bx, bz) {
  const { W, H, cell } = maze;
  const dx = bx - ax;
  const dz = bz - az;
  // paredes verticais (x = i*cell) entre os dois pontos
  for (let i = Math.floor(Math.min(ax, bx) / cell) + 1; i * cell < Math.max(ax, bx); i++) {
    const y = Math.floor((az + dz * ((i * cell - ax) / dx)) / cell);
    if (i >= 0 && i <= W && y >= 0 && y < H && maze.vW[y * (W + 1) + i] === FULL) return true;
  }
  // paredes horizontais (z = j*cell)
  for (let j = Math.floor(Math.min(az, bz) / cell) + 1; j * cell < Math.max(az, bz); j++) {
    const x = Math.floor((ax + dx * ((j * cell - az) / dz)) / cell);
    if (j >= 0 && j <= H && x >= 0 && x < W && maze.hW[j * W + x] === FULL) return true;
  }
  return false;
}
export function fullSides(maze, x, y) {
  return [0, 1, 2, 3].filter((d) => getEdge(maze, x, y, d) === FULL);
}

// ---------------------------------------------------------------------------
// Geração
// ---------------------------------------------------------------------------
/**
 * Labirinto procedural: backtracker com viés de corredores retos (tudo
 * conectado) + braiding (laços) + salas amplas com pilares + divisórias
 * parciais. Os becos sem saída remanescentes ficam.
 */
export function generateMaze(seed, W, H, opts = {}) {
  const rng = mulberry32(seed);
  const maze = createGrid(W, H, opts);
  const o = maze.opts;
  maze.seed = seed;

  // 1) Backtracker
  const visited = new Uint8Array(W * H);
  const sx = Math.floor(rng() * W);
  const sy = Math.floor(rng() * H);
  const stack = [{ x: sx, y: sy, last: -1 }];
  visited[sy * W + sx] = 1;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const options = [];
    for (let d = 0; d < 4; d++) {
      const nx = cur.x + DIRS[d].dx;
      const ny = cur.y + DIRS[d].dy;
      if (nx >= 0 && ny >= 0 && nx < W && ny < H && !visited[ny * W + nx]) options.push(d);
    }
    if (!options.length) {
      stack.pop();
      continue;
    }
    let dir = options[Math.floor(rng() * options.length)];
    if (cur.last >= 0 && options.includes(cur.last) && rng() < o.straightBias) dir = cur.last;
    setEdge(maze, cur.x, cur.y, dir, OPEN);
    const nx = cur.x + DIRS[dir].dx;
    const ny = cur.y + DIRS[dir].dy;
    visited[ny * W + nx] = 1;
    stack.push({ x: nx, y: ny, last: dir });
  }

  const partial = () => (rng() < 0.5 ? PART_A : PART_B);

  // 2) Braiding
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      for (const dir of [1, 3]) {
        if (!inBounds(maze, x + DIRS[dir].dx, y + DIRS[dir].dy)) continue;
        if (getEdge(maze, x, y, dir) !== FULL) continue;
        if (rng() < o.braid) setEdge(maze, x, y, dir, rng() < o.braidPartial ? partial() : OPEN);
      }
    }
  }

  // 3) Salas de todos os tamanhos, com ou sem saídas (engine/rooms.js)
  if (o.roomVariety !== false) {
    carveRooms(maze, rng, { setEdge, getEdge, inBounds, partial });
    addPillars(maze, rng);
    return maze;
  }
  // (modo antigo: só salas médias que herdam as passagens)
  const roomCount = Math.round(W * H * o.roomDensity);
  for (let r = 0; r < roomCount; r++) {
    const rw = o.roomW[0] + Math.floor(rng() * (o.roomW[1] - o.roomW[0] + 1));
    const rh = o.roomH[0] + Math.floor(rng() * (o.roomH[1] - o.roomH[0] + 1));
    if (rw >= W || rh >= H) continue;
    const x0 = Math.floor(rng() * (W - rw));
    const y0 = Math.floor(rng() * (H - rh));
    const pillarHall = rng() < o.pillarHall;
    maze.rooms.push({ x0, y0, w: rw, h: rh, pillarHall });
    for (let y = y0; y < y0 + rh; y++) {
      for (let x = x0; x < x0 + rw; x++) {
        maze.isRoom[y * W + x] = 1;
        if (x < x0 + rw - 1) setEdge(maze, x, y, 3, !pillarHall && rng() < o.roomPartial ? partial() : OPEN);
        if (y < y0 + rh - 1) setEdge(maze, x, y, 1, !pillarHall && rng() < o.roomPartial ? partial() : OPEN);
      }
    }
  }

  // 4) Pilares em cantos internos livres
  addPillars(maze, rng);
  return maze;
}

/** Grade aberta: só as bordas são paredes (Hub, abrigos, corredores, cidade). */
export function openGrid(W, H, opts = {}) {
  const maze = createGrid(W, H, opts);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (x < W - 1) setEdge(maze, x, y, 3, OPEN);
      if (y < H - 1) setEdge(maze, x, y, 1, OPEN);
    }
  }
  return maze;
}

function cornerFree(maze, cx, cy) {
  const { W } = maze;
  const a = maze.hW[cy * W + (cx - 1)];
  const b = maze.hW[cy * W + cx];
  const c = maze.vW[(cy - 1) * (W + 1) + cx];
  const d = maze.vW[cy * (W + 1) + cx];
  return a !== FULL && b !== FULL && c !== FULL && d !== FULL;
}

export function addPillars(maze, rng, freeChance = maze.opts.freePillars) {
  const { W, H } = maze;
  const set = new Set();
  for (const room of maze.rooms) {
    for (let cy = room.y0 + 1; cy < room.y0 + room.h; cy++) {
      for (let cx = room.x0 + 1; cx < room.x0 + room.w; cx++) {
        const grid = (cx - room.x0) % 2 === 0 && (cy - room.y0) % 2 === 0;
        if ((room.pillarHall ? grid || rng() < 0.25 : rng() < 0.12) && cornerFree(maze, cx, cy)) set.add(cy * (W + 1) + cx);
      }
    }
  }
  for (let cy = 1; cy < H; cy++) {
    for (let cx = 1; cx < W; cx++) if (cornerFree(maze, cx, cy) && rng() < freeChance) set.add(cy * (W + 1) + cx);
  }
  for (const key of set) {
    const cx = key % (W + 1);
    const cy = Math.floor(key / (W + 1));
    maze.pillars.push({ x: cx * maze.cell, z: cy * maze.cell });
  }
}

// ---------------------------------------------------------------------------
// Consultas
// ---------------------------------------------------------------------------
export function worldToCell(maze, x, z) {
  return {
    x: Math.min(maze.W - 1, Math.max(0, Math.floor(x / maze.cell))),
    y: Math.min(maze.H - 1, Math.max(0, Math.floor(z / maze.cell))),
  };
}
export function cellCenter(maze, x, y) {
  return { x: (x + 0.5) * maze.cell, z: (y + 0.5) * maze.cell };
}

export function bfs(maze, sx, sy) {
  const { W, H } = maze;
  const dist = new Int32Array(W * H).fill(-1);
  const queue = new Int32Array(W * H);
  let head = 0;
  let tail = 0;
  dist[sy * W + sx] = 0;
  queue[tail++] = sy * W + sx;
  while (head < tail) {
    const id = queue[head++];
    const x = id % W;
    const y = (id / W) | 0;
    for (let d = 0; d < 4; d++) {
      if (!passable(maze, x, y, d)) continue;
      const n = (y + DIRS[d].dy) * W + (x + DIRS[d].dx);
      if (dist[n] !== -1) continue;
      dist[n] = dist[id] + 1;
      queue[tail++] = n;
    }
  }
  return dist;
}

/** Caminho mais curto (lista de células, sem a inicial). */
export function findPath(maze, sx, sy, tx, ty) {
  const { W, H } = maze;
  if (sx === tx && sy === ty) return [];
  const prev = new Int32Array(W * H).fill(-1);
  const queue = new Int32Array(W * H);
  let head = 0;
  let tail = 0;
  const s = sy * W + sx;
  const t = ty * W + tx;
  prev[s] = s;
  queue[tail++] = s;
  while (head < tail) {
    const id = queue[head++];
    if (id === t) break;
    const x = id % W;
    const y = (id / W) | 0;
    for (let d = 0; d < 4; d++) {
      if (!passable(maze, x, y, d)) continue;
      const n = (y + DIRS[d].dy) * W + (x + DIRS[d].dx);
      if (prev[n] !== -1) continue;
      prev[n] = id;
      queue[tail++] = n;
    }
  }
  if (prev[t] === -1) return [];
  const path = [];
  for (let c = t; c !== s; c = prev[c]) path.push({ x: c % W, y: (c / W) | 0 });
  return path.reverse();
}

/** Ponto na face interna de uma parede da célula (x,y), com a normal para dentro. */
export function wallMount(maze, x, y, dir) {
  const c = cellCenter(maze, x, y);
  const off = maze.cell / 2 - edgeThickness(maze, edgeKey(maze, x, y, dir)) / 2;
  switch (dir) {
    case 0: return { x: c.x, z: c.z - off, nx: 0, nz: 1 };
    case 1: return { x: c.x, z: c.z + off, nx: 0, nz: -1 };
    case 2: return { x: c.x - off, z: c.z, nx: 1, nz: 0 };
    default: return { x: c.x + off, z: c.z, nx: -1, nz: 0 };
  }
}

export function deadEnds(maze) {
  const out = [];
  for (let y = 0; y < maze.H; y++) {
    for (let x = 0; x < maze.W; x++) {
      if (maze.solid[y * maze.W + x]) continue;
      if (fullSides(maze, x, y).length === 3) out.push({ x, y });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Segmentos de parede (instâncias) + caixas de colisão
// ---------------------------------------------------------------------------
/**
 * Converte as arestas em segmentos { x, z, rot, kind:'full'|'partial', key, box }.
 */
export function buildSegments(maze) {
  const { W, H, cell } = maze;
  const T = maze.wallT;
  const L = maze.partialLen;
  const segs = [];
  const add = (x, z, rot, kind, key, minX, maxX, minZ, maxZ) =>
    segs.push({ x, z, rot, kind, key, thick: kind === 'full' ? edgeThickness(maze, key) : T, box: { minX, maxX, minZ, maxZ } });
  // paredes grossas: o comprimento continua estendido só pela espessura base
  // (para não invadir corredores perpendiculares), mas a profundidade cresce
  const th = (key) => edgeThickness(maze, key) / 2;

  for (let y = 0; y <= H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const v = maze.hW[i];
      if (v === OPEN) continue;
      const z = y * cell;
      const x0 = x * cell;
      const x1 = (x + 1) * cell;
      const key = `h:${i}`;
      if (v === FULL) add((x0 + x1) / 2, z, 0, 'full', key, x0 - T / 2, x1 + T / 2, z - th(key), z + th(key));
      else if (v === PART_A) add(x0 + L / 2, z, 0, 'partial', key, x0 - T / 2, x0 + L + T / 2, z - T / 2, z + T / 2);
      else add(x1 - L / 2, z, 0, 'partial', key, x1 - L - T / 2, x1 + T / 2, z - T / 2, z + T / 2);
    }
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x <= W; x++) {
      const i = y * (W + 1) + x;
      const v = maze.vW[i];
      if (v === OPEN) continue;
      const xw = x * cell;
      const z0 = y * cell;
      const z1 = (y + 1) * cell;
      const key = `v:${i}`;
      if (v === FULL) add(xw, (z0 + z1) / 2, Math.PI / 2, 'full', key, xw - th(key), xw + th(key), z0 - T / 2, z1 + T / 2);
      else if (v === PART_A) add(xw, z0 + L / 2, Math.PI / 2, 'partial', key, xw - T / 2, xw + T / 2, z0 - T / 2, z0 + L + T / 2);
      else add(xw, z1 - L / 2, Math.PI / 2, 'partial', key, xw - T / 2, xw + T / 2, z1 - L - T / 2, z1 + T / 2);
    }
  }
  return segs;
}

// ---------------------------------------------------------------------------
// Colisão: AABBs num hash espacial por célula
// ---------------------------------------------------------------------------
export class CollisionWorld {
  constructor(maze) {
    this.maze = maze;
    this.cell = maze.cell;
    this.W = maze.W;
    this.H = maze.H;
    this.boxes = [];
    this.cells = Array.from({ length: this.W * this.H }, () => []);
    this.stamp = new Uint32Array(64);
    this.stampId = 0;
  }

  /** Adiciona uma AABB {minX,maxX,minZ,maxZ, blocksSight?} e retorna o índice. */
  addBox(b) {
    if (b.blocksSight === undefined) b.blocksSight = true;
    const idx = this.boxes.length;
    this.boxes.push(b);
    if (this.stamp.length < this.boxes.length) {
      const s = new Uint32Array(this.boxes.length * 2);
      s.set(this.stamp);
      this.stamp = s;
    }
    const margin = 0.55; // > raio do jogador/entidades → basta consultar 1 célula
    const c = this.cell;
    const x0 = Math.max(0, Math.floor((b.minX - margin) / c));
    const x1 = Math.min(this.W - 1, Math.floor((b.maxX + margin) / c));
    const z0 = Math.max(0, Math.floor((b.minZ - margin) / c));
    const z1 = Math.min(this.H - 1, Math.floor((b.maxZ + margin) / c));
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.cells[z * this.W + x].push(idx);
    return idx;
  }

  _list(x, z) {
    const cx = Math.floor(x / this.cell);
    const cz = Math.floor(z / this.cell);
    if (cx < 0 || cz < 0 || cx >= this.W || cz >= this.H) return [];
    return this.cells[cz * this.W + cx];
  }

  /**
   * O jogador atravessa esta caixa? Vãos "só do jogador" (túneis, passagens
   * secretas, portas automáticas) bloqueiam sempre as entidades.
   */
  static passes(b, mode) {
    // buraco no chão: só barra NPCs/entidades (o jogador pode cair — game/level/holes.js);
    // amigos do grupo (noHole) desviam, a não ser pulando atrás de você
    if (b.hole) return !!mode?.player && !mode.noHole;
    // caixa baixa (b.top) e pés acima dela: pulou por cima / está em cima (game/player/jump.js)
    if (mode && mode.feet !== undefined && b.top !== undefined && mode.feet >= b.top - CollisionWorld.STEP) return true;
    if (!mode || !mode.player || !b.entityBlock) return false;
    if (b.needsCrouch && !mode.crouch) return false;
    if (b.panel && !b.panel.open) return false;
    if (b.autoDoor && !b.autoDoor.open) return false;
    return true;
  }

  /**
   * Empurra o círculo para fora das caixas (desliza nas paredes e quinas).
   * @param {{player?:boolean, crouch?:boolean}} [mode]
   */
  resolveCircle(p, r, mode) {
    let hit = false;
    this.lastHit = null;
    for (let iter = 0; iter < 3; iter++) {
      let moved = false;
      const list = this._list(p.x, p.z);
      for (let k = 0; k < list.length; k++) {
        const b = this.boxes[list[k]];
        if (b.disabled || CollisionWorld.passes(b, mode)) continue;
        const cx = Math.max(b.minX, Math.min(p.x, b.maxX));
        const cz = Math.max(b.minZ, Math.min(p.z, b.maxZ));
        const dx = p.x - cx;
        const dz = p.z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r * r) continue;
        hit = true;
        moved = true;
        this.lastHit = b;
        if (d2 > 1e-10) {
          const d = Math.sqrt(d2);
          p.x += (dx / d) * (r - d);
          p.z += (dz / d) * (r - d);
        } else {
          const pen = [
            [p.x - b.minX + r, -1, 0],
            [b.maxX - p.x + r, 1, 0],
            [p.z - b.minZ + r, 0, -1],
            [b.maxZ - p.z + r, 0, 1],
          ].sort((a, c) => a[0] - c[0])[0];
          p.x += pen[1] * pen[0];
          p.z += pen[2] * pen[0];
        }
      }
      if (!moved) break;
    }
    p.x = Math.max(r, Math.min(this.W * this.cell - r, p.x));
    p.z = Math.max(r, Math.min(this.H * this.cell - r, p.z));
    return hit;
  }

  /**
   * Altura do topo mais alto em que dá para pisar sob o círculo (caixas com
   * `top`, sem `noStand`), considerando só as que estão até STEP acima dos pés.
   * @returns {number} -Infinity se não há nenhuma
   */
  supportAt(x, z, r, feet) {
    let best = -Infinity;
    const list = this._list(x, z);
    for (let k = 0; k < list.length; k++) {
      const b = this.boxes[list[k]];
      if (b.disabled || b.top === undefined || b.noStand || b.hole || b.top > feet + CollisionWorld.STEP || b.top <= best) continue;
      if (x < b.minX - r || x > b.maxX + r || z < b.minZ - r || z > b.maxZ + r) continue;
      best = b.top;
    }
    return best;
  }

  /** O círculo sobrepõe alguma caixa (sem resolver)? */
  overlaps(x, z, r, mode) {
    const list = this._list(x, z);
    for (let k = 0; k < list.length; k++) {
      const b = this.boxes[list[k]];
      if (b.disabled || CollisionWorld.passes(b, mode)) continue;
      const cx = Math.max(b.minX, Math.min(x, b.maxX));
      const cz = Math.max(b.minZ, Math.min(z, b.maxZ));
      if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return b;
    }
    return null;
  }

  /**
   * Dá para pôr estas caixas aqui sem fechar uma passagem? Compara, numa janela em volta,
   * o que era um caminho só antes com o que sobra depois: se partiu em dois, não cabe.
   */
  fits(list, r = 0.36, step = 0.28, margin = 1.15) {
    let [x0, z0, x1, z1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const b of list) {
      x0 = Math.min(x0, b.minX - margin);
      z0 = Math.min(z0, b.minZ - margin);
      x1 = Math.max(x1, b.maxX + margin);
      z1 = Math.max(z1, b.maxZ + margin);
    }
    const W = Math.ceil((x1 - x0) / step) + 1;
    const H = Math.ceil((z1 - z0) / step) + 1;
    const near = (b, x, z) => (x - Math.max(b.minX, Math.min(x, b.maxX))) ** 2 + (z - Math.max(b.minZ, Math.min(z, b.maxZ))) ** 2 < r * r;
    // porta que abre, túnel e painel são caminho: não contam como parede
    const solid = (x, z) => this._list(x, z).some((k) => { const b = this.boxes[k]; return !b.disabled && !b.door && !b.entityBlock && !b.hole && near(b, x, z); });
    const now = new Uint8Array(W * H);
    const then = new Uint8Array(W * H);
    const size = this.cell;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = x0 + i * step;
      const z = z0 + j * step;
      if (x < 0 || z < 0 || x >= this.W * size || z >= this.H * size || solid(x, z)) continue;
      now[j * W + i] = 1;
      then[j * W + i] = list.some((b) => near(b, x, z)) ? 0 : 1;
    }
    const label = (free) => {
      const id = new Int16Array(W * H);
      const sizes = [0];
      const stack = [];
      for (let s = 0; s < free.length; s++) {
        if (!free[s] || id[s]) continue;
        const n = sizes.push(0) - 1;
        id[s] = n;
        stack.push(s);
        while (stack.length) {
          const c = stack.pop();
          sizes[n]++;
          const cx = c % W;
          for (const [q, ok] of [[c - 1, cx > 0], [c + 1, cx < W - 1], [c - W, c >= W], [c + W, c + W < free.length]]) {
            if (!ok || !free[q] || id[q]) continue;
            id[q] = n;
            stack.push(q);
          }
        }
      }
      return { id, sizes };
    };
    const a = label(now);
    const b = label(then);
    const heir = new Map(); // caminho de antes → o pedaço que ficou dele
    for (let s = 0; s < then.length; s++) {
      if (!then[s] || b.sizes[b.id[s]] < 6) continue; // fresta: ninguém passava
      const old = heir.get(a.id[s]);
      if (old === undefined) heir.set(a.id[s], b.id[s]);
      else if (old !== b.id[s]) return false;
    }
    return true;
  }

  /** Remove uma caixa (marca como desativada; o índice continua válido). */
  removeBox(idx) {
    if (this.boxes[idx]) this.boxes[idx].disabled = true;
  }

  /** Distância do ponto até a caixa de índice idx (0 = dentro). */
  distToBox(x, z, idx) {
    const b = this.boxes[idx];
    const dx = Math.max(b.minX - x, 0, x - b.maxX);
    const dz = Math.max(b.minZ - z, 0, z - b.maxZ);
    return Math.hypot(dx, dz);
  }

  static segBox(ax, az, dx, dz, b) {
    let tmin = 0;
    let tmax = 1;
    if (Math.abs(dx) < 1e-9) {
      if (ax < b.minX || ax > b.maxX) return false;
    } else {
      let t1 = (b.minX - ax) / dx;
      let t2 = (b.maxX - ax) / dx;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return false;
    }
    if (Math.abs(dz) < 1e-9) {
      if (az < b.minZ || az > b.maxZ) return false;
    } else {
      let t1 = (b.minZ - az) / dz;
      let t2 = (b.maxZ - az) / dz;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return false;
    }
    return true;
  }

  /** Linha de visão bloqueada entre A e B? */
  segmentBlocked(ax, az, bx, bz) {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(len / (this.cell * 0.4)));
    this.stampId = (this.stampId + 1) >>> 0;
    if (this.stampId === 0) {
      this.stamp.fill(0);
      this.stampId = 1;
    }
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const list = this._list(ax + dx * t, az + dz * t);
      for (let k = 0; k < list.length; k++) {
        const idx = list[k];
        if (this.stamp[idx] === this.stampId) continue;
        this.stamp[idx] = this.stampId;
        const b = this.boxes[idx];
        if (b.disabled || !b.blocksSight) continue;
        if (CollisionWorld.segBox(ax, az, dx, dz, b)) return true;
      }
    }
    return false;
  }
}

/** Degrau: caixas até essa altura acima dos pés não barram (sobe-se nelas). */
CollisionWorld.STEP = 0.32;
