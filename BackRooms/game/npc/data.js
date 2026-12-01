// =============================================================================
// game/npc/data.js — ofertas de troca, nomes de upgrades, direções e cores dos modelos
// (extraído de game/npc.js)
// =============================================================================
import { NPC } from './npc.js';

/** Ofertas de troca dos comerciantes (custo → recompensa). */
export const TRADE_POOL = [
  { give: { part: 2 }, get: { battery: 2 } },
  { give: { record: 1 }, get: { almond_water: 1 } },
  { give: { battery: 1, ration: 1 }, get: { almond_water: 1 } },
  { give: { part: 1 }, get: { ration: 2 } },
  { give: { record: 2 }, get: { battery: 3 } },
  { give: { part: 3, record: 1 }, get: { key_hub_02: 1 } },
  { give: { almond_water: 2, part: 2 }, get: { key_hub_37: 1 } },
  { give: { record: 3 }, get: { key_hub_arq: 1 } },
  { give: { part: 2, record: 2 }, get: { key_hub_05: 1 } },
  { give: { part: 4 }, upgrade: 'flashlight', label: 'Lanterna tática (mais forte, gasta menos)' },
  { give: { record: 2, part: 2 }, upgrade: 'detector', label: 'Detector de instabilidade (apita perto de noclips)' },
];

export const UPGRADE_NAMES = {
  flashlight: 'Lanterna tática',
  detector: 'Detector de instabilidade',
};

export const DIR_NAMES = ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'];

export function cardinal(dx, dz) {
  // -z = norte, +x = leste
  const a = Math.atan2(dx, -dz);
  const i = Math.round(((a + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8;
  return DIR_NAMES[i];
}

// ---------------------------------------------------------------------------
// Modelo
// ---------------------------------------------------------------------------
/** Cores (corpo / juntas) do manequim low poly por tipo de NPC. */
export const XBOT_TINT = {
  trader: { body: 0x7a5228, joints: 0x2a1f14 },
  survivor: { body: 0x5f6a78, joints: 0x34343c },
  missing: { body: 0x56684f, joints: 0x2a2a2a },
};

export const RIG_FOR = { guard: 'soldier', captain: 'clark' };
