// =============================================================================
// game/creatures/index.js — Registro das criaturas esculpidas por código.
// Uma entidade com `creature: '<id>'` (engine/entity/kinds.js) usa uma destas no
// lugar do manequim esticado. Cada classe tem:
//   root                       grupo na origem da entidade, frente em +Z
//   eyeY                       altura dos olhos (câmera, agarrão)
//   update(dt, e, { dist, chasing, t })
//   dispose()
// Criatura nova: um arquivo aqui na pasta + uma linha em CREATURES. Para ver:
// /tools/criaturas-viewer.html?c=<id>
// =============================================================================
import { Hound } from './hound.js';
import { Clump } from './clump.js';
import { Crawler } from './crawler.js';
import { Moth } from './moth.js';
import { Scarecrow } from './scarecrow.js';
import { Toon } from './toon.js';
import { Leviathan } from './leviathan.js';
import { SkinStealer } from './skin.js';

export const CREATURES = {
  hound: Hound,
  clump: Clump,
  crawler: Crawler,
  moth: Moth,
  scarecrow: Scarecrow,
  toon: Toon,
  leviathan: Leviathan,
  skin: SkinStealer,
};

export function buildCreature(id, entity, opts = {}) {
  const C = CREATURES[id];
  return C ? new C(opts, entity) : null;
}
