// =============================================================================
// game/party/friends.js — O protagonista e os 6 amigos do jantar (dados).
//   model  chave em game/models.js (player, michelle, rpm, rb:<Nome> = Rocketbox)
//   falls  true = está no corredor com você e cai no Nível 0 logo depois
// ensureRig(char, scene): cria (uma vez) o personagem animado de cada um.
// =============================================================================
import * as THREE from 'three';
import { createRig } from '../models.js';

export const PROTAGONIST = { id: 'nando', name: 'Nando', model: 'player', color: '#e8c35a', role: 'você' };

export const FRIENDS = [
  { id: 'bia', name: 'Bia', model: 'michelle', color: '#ff8fa3', falls: true, role: 'a roteirista' },
  { id: 'caio', name: 'Caio', model: 'rb:Male_Adult_09', color: '#7fc8ff', falls: true, role: 'o do som' },
  { id: 'duda', name: 'Duda', model: 'rb:Female_Adult_11', color: '#9dff9d', falls: true, role: 'a iluminação' },
  { id: 'rafa', name: 'Rafa', model: 'rpm', color: '#ffb36a', role: 'o cozinheiro' },
  { id: 'lia', name: 'Lia', model: 'rb:Female_Adult_13', color: '#d7a6ff', role: 'a cética' },
  { id: 'tiago', name: 'Tiago', model: 'rb:Male_Adult_12', color: '#ffe36a', role: 'o dono da casa' },
];

export const CHARACTERS = [PROTAGONIST, ...FRIENDS];
export const byId = (id) => CHARACTERS.find((c) => c.id === id);

/** Personagem animado do `char` (cacheado no próprio objeto). */
export function ensureRig(char, scene) {
  if (char.rig) return char.rig;
  const rig = createRig(char.model);
  if (!rig) return null;
  rig.root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });
  rig.root.visible = false;
  scene?.add(rig.root);
  char.rig = rig;
  return rig;
}
