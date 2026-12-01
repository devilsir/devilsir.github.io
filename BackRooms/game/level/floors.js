// =============================================================================
// game/level/floors.js — ANDARES de um mesmo nível: planejamento de escadas e
// elevadores (onde ficam, de que tipo, se estão quebrados) e o ponto de chegada.
//
// Cada andar é outra planta da mesma seção (sf em game/level/sections.js). As
// ligações são estáveis: a escada nº j / o elevador nº k existem em todos os
// andares (cada andar sorteia ONDE eles ficam); subir pela escada j leva à
// escada j do andar de cima. O tipo de cada elevador vem do nº (igual em todos
// os andares); quebras vêm do nº + andar:
//   - lance de escada entre os andares f e f+1 quebrado → quebrado nos dois lados;
//   - porta de elevador quebrada (sem energia / emperrada) só naquele andar.
// Config por bioma: biome.vertical = { floors:[min,max], stairs, elevators,
//   brokenStairs, brokenLifts, lifts:{ floors, local, faulty }, style }.
// Modelos/interações: game/level/lifts.js e game/props/lifts.js.
// =============================================================================
import { DIRS, fullSides, cellCenter, deadEnds } from '../../engine/maze.js';
import { mulberry32 } from '../../engine/textures/index.js';

/** Andar atual (0 = térreo). */
export const floorOf = (level) => level?.section?.sf || 0;
/** Nome do andar: Térreo, 3º andar, Subsolo 2. */
export const floorLabel = (f) => (f === 0 ? 'Térreo' : f < 0 ? `Subsolo ${-f}` : `${f}º andar`);
/** Rótulo curto (painel do elevador): T, 3, S2. */
export const floorShort = (f) => (f === 0 ? 'T' : f < 0 ? `S${-f}` : String(f));

const mix = (a, b) => (Math.imul(a ^ (b + 0x9e3779b9 + (a << 6) + (a >>> 2)), 0x85ebca6b) ^ 0xc2b2ae35) >>> 0;
/** Número 0..1 estável para (seção, ligação, extra). */
function roll(section, link, extra = 0, salt = 0) {
  let h = mix(section.base >>> 0, 0x57a1 + salt);
  h = mix(h, section.sx | 0);
  h = mix(h, section.sy | 0);
  h = mix(h, link);
  h = mix(h, extra | 0);
  return (h % 100000) / 100000;
}

function pickWeighted(r, table) {
  const entries = Object.entries(table);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let x = r * total;
  for (const [k, w] of entries) {
    x -= w;
    if (x <= 0) return k;
  }
  return entries[0][0];
}

/** Lance entre os andares f e f+1: 'ok' | 'broken' | 'end' (não existe andar). */
function flightState(section, cfg, link, f) {
  const [min, max] = cfg.floors;
  if (f < min || f + 1 > max) return 'end';
  return roll(section, link, f, 1) < (cfg.brokenStairs ?? 0.3) ? 'broken' : 'ok';
}

/** Tipo do elevador nº k (igual em todos os andares): floors | local | faulty. */
function liftKind(section, cfg, link) {
  return pickWeighted(roll(section, link, 0, 2), cfg.lifts || { floors: 3, local: 1, faulty: 1 });
}

/**
 * Escolhe as células das escadas (becos sem saída) e as paredes dos elevadores.
 * Chame logo depois de reservar o spawn (antes de terreno, paredes e portas).
 * @returns {null | {floor, range, stairs:object[], lifts:object[], noFloor:Set<number>}}
 */
export function planVertical(maze, section, cfg, { isReserved, reserve, dist }) {
  if (!cfg || !section) return null;
  const f = section.sf || 0;
  const [min, max] = cfg.floors;
  const rng = mulberry32((maze.seed ^ 0x3a17e) >>> 0);
  const W = maze.W;
  const free = (x, y) => !isReserved(x, y) && !maze.seam?.[y * W + x] && !maze.sealed?.[y * W + x] && !maze.solid[y * W + x] && dist[y * W + x] >= 3 && dist[y * W + x] < 1e9;
  const plan = { floor: f, range: [min, max], stairs: [], lifts: [], noFloor: new Set() };

  // ---- Escadas: becos sem saída (o vão de entrada é o único lado aberto) -----
  const ends = deadEnds(maze).filter((c) => free(c.x, c.y));
  for (let j = 0; j < (cfg.stairs || 0) && ends.length; j++) {
    const c = ends.splice(Math.floor(rng() * ends.length), 1)[0];
    const full = fullSides(maze, c.x, c.y);
    const dIn = [0, 1, 2, 3].find((d) => !full.includes(d));
    if (dIn === undefined) continue;
    const nx = c.x + DIRS[dIn].dx;
    const ny = c.y + DIRS[dIn].dy;
    if (nx < 0 || ny < 0 || nx >= W || ny >= maze.H || maze.solid[ny * W + nx]) continue;
    reserve(c.x, c.y);
    reserve(nx, ny); // a frente da escada fica livre de props
    plan.noFloor.add(c.y * W + c.x); // o lance que desce abre um buraco no piso
    plan.stairs.push({ link: j, x: c.x, y: c.y, dIn, up: flightState(section, cfg, j, f), down: flightState(section, cfg, j, f - 1) });
  }

  // ---- Elevadores: uma face de parede livre em qualquer célula --------------
  const cells = [];
  for (let y = 0; y < maze.H; y++) for (let x = 0; x < W; x++) if (free(x, y) && fullSides(maze, x, y).length) cells.push({ x, y });
  const takeMount = () => {
    for (let tries = 0; tries < 40 && cells.length; tries++) {
      const c = cells.splice(Math.floor(rng() * cells.length), 1)[0];
      if (isReserved(c.x, c.y)) continue;
      const sides = fullSides(maze, c.x, c.y);
      if (!sides.length) continue;
      const d = sides[Math.floor(rng() * sides.length)];
      reserve(c.x, c.y);
      // a face da parede é calculada na construção (paredes grossas vêm depois)
      return { dir: d, cx: c.x, cy: c.y };
    }
    return null;
  };
  for (let k = 0; k < (cfg.elevators || 0); k++) {
    let kind = liftKind(section, cfg, k);
    const r = roll(section, k, f, 3);
    const door = r < (cfg.brokenLifts ?? 0.2) ? (r < (cfg.brokenLifts ?? 0.2) / 2 ? 'dead' : 'jammed') : 'ok';
    const mount = takeMount();
    if (!mount) break;
    if (kind === 'local') {
      // elevador local: vem em par (um leva ao outro, no mesmo andar)
      const other = takeMount();
      if (!other) kind = 'floors';
      else {
        const a = { link: k, kind, door: 'ok', mount, pair: 1 };
        const b = { link: k, kind, door: 'ok', mount: other, pair: 2 };
        a.partner = b;
        b.partner = a;
        plan.lifts.push(a, b);
        continue;
      }
    }
    plan.lifts.push({ link: k, kind, door, mount });
  }
  return plan;
}

/** Centro da célula de uma escada e a direção para fora (para o vão de entrada). */
export function stairFrame(maze, s) {
  const c = cellCenter(maze, s.x, s.y);
  return { cx: c.x, cz: c.z, nx: DIRS[s.dIn].dx, nz: DIRS[s.dIn].dy };
}

/**
 * Onde o jogador aparece ao chegar por elevador/escada (e abre as portas na chegada).
 * @param {{type:'lift'|'stairs', link:number, from:number}} arrive
 */
export function arrivalSpot(level, arrive, game) {
  const list = level.vertical || [];
  let v = list.find((o) => o.type === arrive.type && o.link === arrive.link);
  // a escada/elevador nº tal não coube neste andar: qualquer outro do mesmo tipo
  if (!v) v = list.find((o) => o.type === arrive.type) || list[0];
  if (!v) return null;
  v.onArrive?.(game, arrive);
  return v.spawn;
}
