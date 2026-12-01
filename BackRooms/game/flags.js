// =============================================================================
// game/flags.js — "Bandeiras" de progresso de uma partida (códigos do Hub,
// lugares descobertos, loot pego, notas lidas, dicas, upgrades). Tudo aqui é
// salvo no save (Sets viram arrays em game/save/serialize.js).
// =============================================================================
import { HUB_DOORS } from './biomes.js';

export function freshFlags() {
  // códigos aleatórios das portas do Hub trancadas por código (achados em notas, rádios e missões)
  const codes = {};
  for (const d of HUB_DOORS) if (d.lock?.type === 'code') codes[d.num] = String(Math.floor(1000 + Math.random() * 9000));
  return {
    codes,
    knownCodes: new Set(),
    unlockedHub: new Set(),
    discovered: new Set(),
    looted: new Set(),
    notesRead: new Set(),
    codeNotes: {},
    journalTips: new Set(),
    upgrades: { flashlight: false, detector: false },
    knowsEmergency: false,
  };
}

/** Campos do tipo Set (para serializar/restaurar). */
export const SET_FLAGS = ['knownCodes', 'unlockedHub', 'discovered', 'looted', 'notesRead', 'journalTips'];
