// =============================================================================
// game/building/resources.js — montes de recursos coletáveis espalhados pelos níveis
// (extraído de game/building.js)
// =============================================================================
import * as THREE from 'three';
import { ITEMS } from '../items.js';

// =============================================================================
// Pontos de coleta de recursos
// =============================================================================
export const NODE_LABEL = {
  wood: 'Desmontar madeira (cadeiras e tábuas)',
  scrap: 'Recolher sucata de metal',
  brick: 'Juntar tijolos e azulejos soltos',
  part: 'Arrancar peças eletrônicas',
  fuel: 'Pegar o galão de combustível',
};

export function nodeModel(kind, rng, mats) {
  const g = new THREE.Group();
  const box = (w, h, d, m, x, y, z, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    o.rotation.set(0, ry, rz);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
  };
  switch (kind) {
    case 'wood':
      for (let i = 0; i < 5; i++) box(0.9 + rng() * 0.3, 0.035, 0.1, mats.wood, (rng() - 0.5) * 0.2, 0.02 + i * 0.04, (rng() - 0.5) * 0.3, (rng() - 0.5) * 1.2);
      box(0.05, 0.45, 0.05, mats.wood, 0.3, 0.12, 0.1, 0.4, 1.2);
      break;
    case 'scrap':
      for (let i = 0; i < 6; i++) box(0.15 + rng() * 0.35, 0.03 + rng() * 0.08, 0.1 + rng() * 0.3, i % 2 ? mats.rust : mats.metal, (rng() - 0.5) * 0.5, 0.04 + rng() * 0.12, (rng() - 0.5) * 0.5, rng() * 3, (rng() - 0.5) * 0.4);
      break;
    case 'brick':
      for (let i = 0; i < 7; i++) box(0.22, 0.07, 0.11, mats.brick, (i % 3) * 0.23 - 0.23, 0.035 + Math.floor(i / 3) * 0.07, (rng() - 0.5) * 0.05, (rng() - 0.5) * 0.2);
      break;
    case 'part':
      box(0.36, 0.22, 0.26, mats.dark, 0, 0.11, 0, rng());
      box(0.3, 0.02, 0.2, mats.board, 0.05, 0.23, 0.02, rng());
      break;
    case 'fuel':
      box(0.3, 0.42, 0.16, mats.red, 0, 0.21, 0, rng() * 3);
      box(0.06, 0.08, 0.06, mats.dark, 0.08, 0.46, 0, 0);
      break;
    default:
      break;
  }
  return g;
}

/**
 * Espalha montes de recursos conforme BIOMES[id].resources = {wood:[min,max], …}.
 */
export function spawnResourceNodes(game, level, biome, placeFloor, rng) {
  const cfg = biome.resources;
  if (!cfg) return;
  const pool = level.id === 'poolrooms';
  const mats = {
    wood: new THREE.MeshStandardMaterial({ color: 0x8a6034, roughness: 0.85 }),
    rust: new THREE.MeshStandardMaterial({ color: 0x6b3a22, roughness: 0.85, metalness: 0.4 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x8a8c88, roughness: 0.5, metalness: 0.6 }),
    brick: new THREE.MeshStandardMaterial({ color: pool ? 0xdfeeee : 0x9a4a32, roughness: pool ? 0.2 : 0.9 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x2a2b2c, roughness: 0.6, metalness: 0.4 }),
    board: new THREE.MeshStandardMaterial({ color: 0x1f6a34, roughness: 0.5, emissive: new THREE.Color(0.02, 0.12, 0.04) }),
    red: new THREE.MeshStandardMaterial({ color: 0xa8241a, roughness: 0.5, metalness: 0.2 }),
  };
  level.disposables.push(...Object.values(mats));
  let i = 0;
  for (const [kind, [lo, hi]] of Object.entries(cfg)) {
    const n = lo + Math.floor(rng() * (hi - lo + 1));
    for (let k = 0; k < n; k++, i++) {
      const id = `${level.id}:${level.seed}:res${i}`;
      if (game.flags.looted.has(id)) continue;
      const pos = placeFloor();
      if (!pos) continue;
      const model = nodeModel(kind, rng, mats);
      model.position.copy(pos);
      model.rotation.y = rng() * Math.PI * 2;
      level.group.add(model);
      const amount = kind === 'part' || kind === 'fuel' ? 1 + Math.floor(rng() * 2) : 2 + Math.floor(rng() * 3);
      const node = { alive: true };
      level.interactables.push({
        position: pos.clone().setY(pos.y + 0.3),
        radius: 1.9,
        facing: 0.45,
        label: () => `${NODE_LABEL[kind]} (+${amount} ${ITEMS[kind].short || ITEMS[kind].name})`,
        enabled: () => node.alive,
        action: (g) => {
          node.alive = false;
          level.group.remove(model);
          model.traverse((o) => o.geometry?.dispose());
          g.flags.looted.add(id);
          g.inventory.add(kind, amount);
          g.audio.build(pos, kind === 'scrap' || kind === 'part');
          g.makeNoise(pos.x, pos.z, 7);
          g.toast(`+${amount} ${ITEMS[kind].name}`, 2);
        },
      });
    }
  }
}
