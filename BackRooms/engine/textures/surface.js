// =============================================================================
// engine/textures/surface.js — createSurface(kind,…): escolhe o gerador e devolve {map, normalMap, roughnessMap}
// (extraído de textures.js)
// =============================================================================
import { mulberry32 } from './util.js';
import { books, brick, paint, tiles, wallpaper } from './walls.js';
import { asphalt, carpet, concrete, metal, wood } from './floors.js';
import { ceiling } from './ceiling.js';

export const GENERATORS = { wallpaper, carpet, ceiling, concrete, brick, metal, tiles, wood, books, asphalt, paint };

/**
 * Gera uma superfície PBR.
 * @param {string} kind  tipo de gerador
 * @param {object} opts  parâmetros do gerador
 * @param {number} size  resolução base (largura do canvas)
 * @param {number} seed
 * @param {number} anisotropy
 */
export function createSurface(kind, opts, size, seed, anisotropy = 8) {
  const gen = GENERATORS[kind];
  if (!gen) throw new Error(`Superfície desconhecida: ${kind}`);
  const set = gen(size, mulberry32(seed), opts || {});
  for (const t of Object.values(set)) t.anisotropy = anisotropy;
  return set;
}
