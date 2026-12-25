// =============================================================================
// engine/textures/surface.js — createSurface(kind,…): escolhe o gerador e devolve {map, normalMap, roughnessMap}
// (extraído de textures.js)
// =============================================================================
import { mulberry32 } from './util.js';
import { books, brick, paint, tiles, wallpaper } from './walls.js';
import { asphalt, carpet, concrete, metal, wood } from './floors.js';
import { ceiling } from './ceiling.js';
import { rock, soil, cosmic, terrazzo } from './extra.js';

// desenhar uma superfície custa centenas de ms: as últimas ficam guardadas, para que
// trocar de seção ou voltar a um nível seja rápido
const VARIANTS = 2;
const MAX_PIXELS = 26e6; // ~100 MB de imagem
const cache = new Map();

export const GENERATORS = { wallpaper, carpet, ceiling, concrete, brick, metal, tiles, wood, books, asphalt, paint, rock, soil, cosmic, terrazzo };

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
  const v = Math.abs(seed) % VARIANTS;
  const id = `${kind}|${size}|${v}|${JSON.stringify(opts || {})}`;
  let base = cache.get(id);
  if (base) cache.delete(id); // volta para o fim da fila (usada agora)
  else base = gen(size, mulberry32(0x5eed + v * 7919), opts || {});
  cache.set(id, base);
  trim();
  const set = {};
  for (const [k, t] of Object.entries(base)) {
    const c = t.clone(); // mesma imagem; a placa de vídeo libera quando o nível fecha
    c.anisotropy = anisotropy;
    c.needsUpdate = true;
    set[k] = c;
  }
  return set;
}

/** Esquece as superfícies menos usadas quando passam do limite de memória. */
function trim() {
  let px = 0;
  const keep = [...cache.entries()].reverse();
  for (const [id, set] of keep) {
    for (const t of Object.values(set)) px += (t.image?.width || 0) * (t.image?.height || 0);
    if (px > MAX_PIXELS) cache.delete(id);
  }
}
