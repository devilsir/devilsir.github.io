// =============================================================================
// engine/rooms.js — Salas de todos os tamanhos para os labirintos.
//   Tamanhos: minúscula (1–2), pequena, média (roomW/roomH do bioma), grande,
//   enorme (até ~45% do nível) e "salão-corredor" (1 de largura, comprido).
//   Saídas: 'maze' (herda as passagens do labirinto), 'one' (uma porta),
//   'few' (2–3), 'many' (metade das bordas abertas) e 'sealed' (nenhuma —
//   só se entra fazendo noclip; nada é gerado lá dentro).
// Depois de fechar bordas, reconnect() reabre passagens para que todo o resto
// do nível continue conectado.
// Ajuste por bioma: layout.opts.roomKinds / roomExits (pesos) e roomDensity.
// =============================================================================

const FULL = 1;
const OPEN = 0;
const DIRS = [
  { dx: 0, dy: -1 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 1, dy: 0 },
];

export const ROOM_KINDS = { tiny: 1.2, small: 2, medium: 2.4, large: 1.3, huge: 0.45, hall: 0.9 };
export const ROOM_EXITS = { maze: 3, one: 1.4, few: 1.6, many: 1, sealed: 0.35 };

function pick(rng, table) {
  const e = Object.entries(table);
  let r = rng() * e.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of e) if ((r -= w) <= 0) return k;
  return e[0][0];
}
const between = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));

/** Tamanho (w, h) em células para um tipo de sala. */
function sizeFor(kind, rng, o, W, H) {
  const maxW = Math.max(3, Math.floor(W * 0.45));
  const maxH = Math.max(3, Math.floor(H * 0.45));
  switch (kind) {
    case 'tiny':
      return [between(rng, 1, 2), between(rng, 1, 2)];
    case 'small':
      return [between(rng, 2, 3), between(rng, 2, 3)];
    case 'large':
      return [Math.min(maxW, between(rng, 6, 9)), Math.min(maxH, between(rng, 5, 8))];
    case 'huge':
      return [Math.min(maxW, between(rng, 9, 14)), Math.min(maxH, between(rng, 8, 13))];
    case 'hall':
      return rng() < 0.5 ? [1, Math.min(H - 2, between(rng, 5, 12))] : [Math.min(W - 2, between(rng, 5, 12)), 1];
    default:
      return [between(rng, o.roomW[0], o.roomW[1]), between(rng, o.roomH[0], o.roomH[1])];
  }
}

/**
 * Esculpe as salas no labirinto.
 * api = { setEdge, getEdge, inBounds, partial() }
 */
export function carveRooms(maze, rng, api) {
  const { W, H } = maze;
  const o = maze.opts;
  const kinds = o.roomKinds || ROOM_KINDS;
  const exitsT = o.roomExits || ROOM_EXITS;
  maze.sealed = new Uint8Array(W * H);
  const count = Math.round(W * H * o.roomDensity * (o.roomBoost ?? 1.35));
  let huge = 0;
  for (let r = 0; r < count; r++) {
    let kind = pick(rng, kinds);
    if (kind === 'huge' && huge >= Math.max(1, Math.floor((W * H) / 500))) kind = 'large';
    const [rw, rh] = sizeFor(kind, rng, o, W, H);
    if (rw >= W || rh >= H) continue;
    if (kind === 'huge') huge++;
    const x0 = Math.floor(rng() * (W - rw));
    const y0 = Math.floor(rng() * (H - rh));
    const big = rw * rh >= 30;
    const pillarHall = kind !== 'hall' && kind !== 'tiny' && rng() < (big ? Math.max(o.pillarHall, 0.7) : o.pillarHall);
    let exits = pick(rng, exitsT);
    if (exits === 'sealed' && rw * rh > 9) exits = 'one'; // só salas pequenas ficam fechadas
    const room = { x0, y0, w: rw, h: rh, pillarHall, kind, exits };
    maze.rooms.push(room);
    for (let y = y0; y < y0 + rh; y++) {
      for (let x = x0; x < x0 + rw; x++) {
        maze.isRoom[y * W + x] = 1;
        if (x < x0 + rw - 1) api.setEdge(maze, x, y, 3, !pillarHall && rng() < o.roomPartial ? api.partial() : OPEN);
        if (y < y0 + rh - 1) api.setEdge(maze, x, y, 1, !pillarHall && rng() < o.roomPartial ? api.partial() : OPEN);
      }
    }
    if (exits !== 'maze') setExits(maze, rng, room, api);
  }
  reconnect(maze, rng, api);
}

/** Bordas da sala que dão para dentro do nível. */
function border(maze, room, api) {
  const list = [];
  for (let y = room.y0; y < room.y0 + room.h; y++) {
    for (let x = room.x0; x < room.x0 + room.w; x++) {
      for (let d = 0; d < 4; d++) {
        const nx = x + DIRS[d].dx;
        const ny = y + DIRS[d].dy;
        if (!api.inBounds(maze, nx, ny)) continue;
        if (nx >= room.x0 && nx < room.x0 + room.w && ny >= room.y0 && ny < room.y0 + room.h) continue;
        list.push({ x, y, d });
      }
    }
  }
  return list;
}

function setExits(maze, rng, room, api) {
  const edges = border(maze, room, api);
  for (const e of edges) api.setEdge(maze, e.x, e.y, e.d, FULL);
  if (room.exits === 'sealed') {
    for (let y = room.y0; y < room.y0 + room.h; y++) for (let x = room.x0; x < room.x0 + room.w; x++) maze.sealed[y * maze.W + x] = 1;
    return;
  }
  const n = room.exits === 'one' ? 1 : room.exits === 'few' ? between(rng, 2, 3) : Math.max(2, Math.floor(edges.length * 0.5));
  for (let i = 0; i < n && edges.length; i++) {
    const e = edges.splice(Math.floor(rng() * edges.length), 1)[0];
    api.setEdge(maze, e.x, e.y, e.d, OPEN);
  }
}

/** Garante que todas as células (fora das salas lacradas) se alcançam. */
export function reconnect(maze, rng, api) {
  const { W, H } = maze;
  const ok = (x, y) => !maze.sealed[y * W + x] && !maze.solid[y * W + x];
  const seen = new Uint8Array(W * H);
  let start = -1;
  for (let i = 0; i < W * H && start < 0; i++) if (ok(i % W, Math.floor(i / W))) start = i;
  if (start < 0) return;
  const queue = [start];
  seen[start] = 1;
  const flood = () => {
    while (queue.length) {
      const i = queue.pop();
      const x = i % W;
      const y = Math.floor(i / W);
      for (let d = 0; d < 4; d++) {
        const nx = x + DIRS[d].dx;
        const ny = y + DIRS[d].dy;
        if (!api.inBounds(maze, nx, ny) || !ok(nx, ny)) continue;
        const j = ny * W + nx;
        if (seen[j] || api.getEdge(maze, x, y, d) === FULL) continue;
        seen[j] = 1;
        queue.push(j);
      }
    }
  };
  flood();
  for (let guard = 0; guard < W * H; guard++) {
    const cand = [];
    for (let i = 0; i < W * H; i++) {
      if (!seen[i]) continue;
      const x = i % W;
      const y = Math.floor(i / W);
      for (let d = 0; d < 4; d++) {
        const nx = x + DIRS[d].dx;
        const ny = y + DIRS[d].dy;
        if (api.inBounds(maze, nx, ny) && ok(nx, ny) && !seen[ny * W + nx]) cand.push({ x, y, d, j: ny * W + nx });
      }
    }
    if (!cand.length) break;
    const c = cand[Math.floor(rng() * cand.length)];
    api.setEdge(maze, c.x, c.y, c.d, OPEN);
    seen[c.j] = 1;
    queue.push(c.j);
    flood();
  }
}
