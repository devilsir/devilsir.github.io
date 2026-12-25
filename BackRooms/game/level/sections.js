// =============================================================================
// game/level/sections.js — níveis "praticamente infinitos".
// Cada nível de labirinto (e o subúrbio) é uma grade sem fim de SEÇÕES. A seção
// (sx, sy) tem a semente section(base, sx, sy); a (0,0) usa a própria base.
// Seções vizinhas compartilham a borda: as aberturas dessa borda saem da mesma
// semente nos dois lados, e a célula da abertura ("costura") é a MESMA célula
// física nas duas seções — a última coluna de uma é a primeira da outra.
// Ao entrar fundo numa costura, o mundo troca para a seção vizinha mantendo
// sua posição (world.continueSection). Voltar leva à mesma seção de antes.
// A costura é um corredor escuro (sem luminária) que continua além da borda.
// ANDARES: a seção também tem um andar `sf` (0 = térreo). Outro andar = outra
// planta do mesmo nível (semente e costuras próprias); elevadores e escadas
// trocam de andar mantendo sx/sy (game/level/floors.js).
// =============================================================================
import * as THREE from 'three';
import { DIRS, FULL, OPEN, setEdge, getEdge, inBounds } from '../../engine/maze.js';
import { mulberry32 } from '../../engine/textures/index.js';
import { reconnect } from '../../engine/rooms.js';

/** Lados: 0 = N (-z), 1 = S (+z), 2 = O (-x), 3 = L (+x) — iguais a DIRS. */
const SIDE_DELTA = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
];

/** Bioma sem fim? (labirintos e cidade; hub, abrigos e corredor de emergência não) */
export function isEndless(biome) {
  const t = biome.layout.type;
  return !biome.finite && (t === 'maze' || t === 'city');
}

const mix = (a, b) => (Math.imul(a ^ (b + 0x9e3779b9 + (a << 6) + (a >>> 2)), 0x85ebca6b) ^ 0xc2b2ae35) >>> 0;

/** Semente de uma seção. */
export function sectionSeed(s) {
  if (!s.sx && !s.sy && !s.sf) return s.base >>> 0;
  const h = mix(mix(mix(s.base >>> 0, s.sx | 0), s.sy | 0), 0x5ec7);
  return (s.sf ? mix(h, 0xf1007 + (s.sf | 0)) : h) >>> 0;
}

/** Base das costuras de um andar (o térreo mantém a base original). */
const floorBase = (base, sf) => (sf ? mix(base >>> 0, 0xf100 + (sf | 0)) : base);

/** Aberturas de uma borda compartilhada (mesmo resultado dos dois lados). */
function borderOpenings(base, kind, a, b, len, city) {
  const rng = mulberry32(mix(mix(mix(base >>> 0, kind === 'v' ? 11 : 23), a | 0), b | 0));
  const cand = [];
  for (let p = 2; p <= len - 3; p++) if (!city || p % 3 === 0) cand.push(p);
  const n = Math.min(cand.length, 2 + (rng() < 0.4 ? 1 : 0));
  const out = [];
  while (out.length < n && cand.length) {
    const p = cand.splice(Math.floor(rng() * cand.length), 1)[0];
    if (out.every((q) => Math.abs(q - p) >= 3)) out.push(p);
  }
  return out;
}

/**
 * Abre as costuras nas 4 bordas da seção e reconecta o labirinto.
 * Chame logo depois de gerar a grade (antes de qualquer outra coisa usar arestas).
 * @returns {Array<{x:number,y:number,side:number}>} células de costura
 */
export function applySectionBorders(maze, section, layout) {
  const { W, H } = maze;
  const city = layout.type === 'city';
  const { sx, sy } = section;
  const base = floorBase(section.base, section.sf);
  // borda vertical entre (i-1, j) e (i, j) = ('v', i, j); horizontal entre (i, j-1) e (i, j) = ('h', i, j)
  const sides = [
    { side: 0, list: borderOpenings(base, 'h', sx, sy, W, city), cell: (p) => ({ x: p, y: 0 }) },
    { side: 1, list: borderOpenings(base, 'h', sx, sy + 1, W, city), cell: (p) => ({ x: p, y: H - 1 }) },
    { side: 2, list: borderOpenings(base, 'v', sx, sy, H, city), cell: (p) => ({ x: 0, y: p }) },
    { side: 3, list: borderOpenings(base, 'v', sx + 1, sy, H, city), cell: (p) => ({ x: W - 1, y: p }) },
  ];
  const seams = [];
  maze.seam = new Uint8Array(W * H);
  for (const s of sides) {
    for (const p of s.list) {
      const c = s.cell(p);
      const inner = { x: c.x - DIRS[s.side].dx, y: c.y - DIRS[s.side].dy };
      if (maze.solid[c.y * W + c.x] || maze.solid[inner.y * W + inner.x]) continue;
      if (maze.sealed) maze.sealed[c.y * W + c.x] = 0;
      setEdge(maze, c.x, c.y, s.side, OPEN); // a borda externa vira passagem
      setEdge(maze, c.x, c.y, s.side ^ 1, OPEN); // e liga para dentro
      if (!city) {
        // corredor reto: paredes nos dois lados da costura
        for (const d of s.side < 2 ? [2, 3] : [0, 1]) setEdge(maze, c.x, c.y, d, FULL);
        maze.isRoom[c.y * W + c.x] = 0;
      }
      maze.seam[c.y * W + c.x] = 1;
      seams.push({ x: c.x, y: c.y, side: s.side });
    }
  }
  if (!city && seams.length) {
    // as paredes da costura podem ter isolado vizinhos: religa sem passar pelas costuras
    const sealed = maze.sealed || (maze.sealed = new Uint8Array(W * H));
    const was = seams.map((c) => sealed[c.y * W + c.x]);
    for (const c of seams) sealed[c.y * W + c.x] = 1;
    reconnect(maze, mulberry32(maze.seed ^ 0x5ea3), { inBounds, getEdge, setEdge, partial: () => OPEN });
    seams.forEach((c, i) => (sealed[c.y * W + c.x] = was[i]));
  }
  maze.seams = seams;
  return seams;
}

/**
 * Corredor escuro além de cada abertura (só visual; você troca de seção antes de chegar lá).
 * @param {{wall:THREE.Material, floor:THREE.Material, ceil:THREE.Material|null}} mats
 */
export function buildSeamStubs(level, maze, mats) {
  if (!maze.seams?.length || level.biome.layout.type === 'city' || level.biome.outdoor) return;
  const { cell, height } = maze;
  const T = maze.wallT;
  const len = cell * 3;
  const dis = level.disposables;
  const floorGeo = new THREE.PlaneGeometry(cell, len).rotateX(-Math.PI / 2);
  const ceilGeo = new THREE.PlaneGeometry(cell, len).rotateX(Math.PI / 2);
  const wallGeo = new THREE.BoxGeometry(T, height, len);
  const endGeo = new THREE.PlaneGeometry(cell, height);
  const endMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  // véus pretos translúcidos ao longo do corredor: ele some aos poucos no escuro
  const veilMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false, fog: false });
  dis.push(floorGeo, ceilGeo, wallGeo, endGeo, endMat, veilMat);
  for (const s of maze.seams) {
    const g = new THREE.Group();
    const cc = { x: (s.x + 0.5) * cell, z: (s.y + 0.5) * cell };
    // origem na borda externa, eixo -Z local apontando para fora do mapa
    const [dx, dz] = SIDE_DELTA[s.side];
    g.position.set(cc.x + (dx * cell) / 2, 0, cc.z + (dz * cell) / 2);
    g.rotation.y = Math.atan2(-dx, -dz);
    const f = new THREE.Mesh(floorGeo, mats.floor);
    f.position.set(0, 0, -len / 2);
    g.add(f);
    if (mats.ceil) {
      const c = new THREE.Mesh(ceilGeo, mats.ceil);
      c.position.set(0, height, -len / 2);
      g.add(c);
    }
    for (const sx of [-cell / 2, cell / 2]) {
      const w = new THREE.Mesh(wallGeo, mats.wall);
      w.position.set(sx, height / 2, -len / 2);
      g.add(w);
    }
    for (let i = 1; i <= 6; i++) {
      const v = new THREE.Mesh(endGeo, veilMat);
      v.position.set(0, height / 2, -len * (0.1 + i * 0.13));
      v.renderOrder = 2;
      g.add(v);
    }
    const end = new THREE.Mesh(endGeo, endMat);
    end.position.set(0, height / 2, -len);
    g.add(end);
    level.group.add(g);
  }
}

/** Gatilho: entrou fundo numa costura → seção vizinha. */
export function addSectionTrigger(level) {
  const maze = level.maze;
  if (!maze.seams?.length) return;
  const cell = maze.cell;
  level.updates.push((dt, game) => {
    if (game.state !== 'playing' || game.world.busy || game.player.hidden || game.player.falling) return;
    const p = game.player.pos;
    const x = Math.floor(p.x / cell);
    const y = Math.floor(p.z / cell);
    if (!inBounds(maze, x, y) || !maze.seam[y * maze.W + x]) return;
    const s = maze.seams.find((q) => q.x === x && q.y === y);
    if (!s) return;
    // distância até a borda externa
    const edge = s.side === 0 ? p.z : s.side === 1 ? maze.H * cell - p.z : s.side === 2 ? p.x : maze.W * cell - p.x;
    if (edge < cell * 0.28) game.world.continueSection(s.side);
  });
}

/** Seção vizinha e deslocamento das coordenadas (local atual → local da vizinha). */
export function neighborSection(level, side) {
  const s = level.section;
  const [dx, dy] = SIDE_DELTA[side];
  const m = level.maze;
  return {
    section: { base: s.base, sx: s.sx + dx, sy: s.sy + dy, sf: s.sf || 0 },
    shift: { x: -dx * (m.W - 1) * m.cell, z: -dy * (m.H - 1) * m.cell },
  };
}
