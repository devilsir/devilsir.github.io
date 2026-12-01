// =============================================================================
// game/party/friends.js — O protagonista e os 6 amigos do jantar (dados).
//   model  chave em game/models.js (player, human, michelle, rpm)
//   skin   paleta do "Animated Human" (Quaternius) — só para model 'human'
//   falls  true = está no corredor com você e cai no Nível 0 logo depois
// ensureRig(char, scene): cria (uma vez) o personagem animado de cada um.
// =============================================================================
import * as THREE from 'three';
import { createRig, humanSkin } from '../models.js';

export const PROTAGONIST = { id: 'nando', name: 'Nando', model: 'player', color: '#e8c35a', role: 'você' };

export const FRIENDS = [
  { id: 'bia', name: 'Bia', model: 'michelle', color: '#ff8fa3', falls: true, role: 'a roteirista' },
  { id: 'caio', name: 'Caio', model: 'human', skin: 'ClothedLightSkin', color: '#7fc8ff', falls: true, role: 'o do som' },
  { id: 'duda', name: 'Duda', model: 'human', skin: 'ClothedDarkSkin1', color: '#9dff9d', falls: true, role: 'a iluminação' },
  { id: 'rafa', name: 'Rafa', model: 'rpm', color: '#ffb36a', role: 'o cozinheiro' },
  { id: 'lia', name: 'Lia', model: 'human', skin: 'ClothedLightSkin2', color: '#d7a6ff', role: 'a cética' },
  { id: 'tiago', name: 'Tiago', model: 'human', skin: 'ClothedDarkSkin', color: '#ffe36a', role: 'o dono da casa' },
];

export const CHARACTERS = [PROTAGONIST, ...FRIENDS];
export const byId = (id) => CHARACTERS.find((c) => c.id === id);

/** Personagem animado do `char` (cacheado no próprio objeto). */
export function ensureRig(char, scene) {
  if (char.rig) return char.rig;
  const tint = char.model === 'human' && char.skin ? (m) => ((m.map = humanSkin(char.skin)), (m.color = new THREE.Color(1, 1, 1))) : null;
  const rig = createRig(char.model, { tint });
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
