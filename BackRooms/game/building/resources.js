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
  stone: 'Juntar pedras e blocos de concreto',
  iron: 'Puxar vergalhões e barras de ferro',
  copper: 'Arrancar bobinas de fio de cobre',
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
    case 'stone': {
      // entulho: pedras irregulares e um bloco de concreto quebrado
      for (let i = 0; i < 7; i++) {
        const r = 0.08 + rng() * 0.1;
        const geo = new THREE.IcosahedronGeometry(r, 1);
        const p = geo.attributes.position;
        for (let k = 0; k < p.count; k++) {
          const n = 0.8 + rng() * 0.35;
          p.setXYZ(k, p.getX(k) * n, p.getY(k) * n * 0.7, p.getZ(k) * n);
        }
        geo.computeVertexNormals();
        const o = new THREE.Mesh(geo, i % 3 ? mats.stone : mats.stoneDark);
        o.position.set((rng() - 0.5) * 0.6, r * 0.6 + (i > 4 ? 0.1 : 0), (rng() - 0.5) * 0.5);
        o.castShadow = o.receiveShadow = true;
        g.add(o);
      }
      box(0.4, 0.18, 0.22, mats.stone, 0.12, 0.09, -0.12, rng(), 0.12);
      break;
    }
    case 'iron':
      // feixe de vergalhões enferrujados + duas barras chatas
      for (let i = 0; i < 6; i++) {
        const o = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.1, 8), i % 2 ? mats.rust : mats.metal);
        o.rotation.set(0, (rng() - 0.5) * 0.2, Math.PI / 2 + (rng() - 0.5) * 0.08);
        o.position.set(0, 0.016 + (i % 3) * 0.028, -0.04 + Math.floor(i / 3) * 0.03);
        o.castShadow = true;
        g.add(o);
      }
      box(0.9, 0.025, 0.06, mats.metal, 0.05, 0.1, 0.1, 0.15);
      box(0.9, 0.025, 0.06, mats.rust, -0.05, 0.13, 0.12, -0.1);
      break;
    case 'copper': {
      // carretel de cabo de cobre tombado
      const spool = new THREE.Group();
      const disc = new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20);
      for (const z of [-0.13, 0.13]) {
        const d = new THREE.Mesh(disc, mats.dark);
        d.rotation.x = Math.PI / 2;
        d.position.z = z;
        spool.add(d);
      }
      for (let k = 0; k < 5; k++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 8, 28), mats.copper);
        t.position.z = -0.1 + k * 0.05;
        spool.add(t);
      }
      spool.position.y = 0.2;
      spool.traverse((o) => o.isMesh && (o.castShadow = true));
      g.add(spool);
      break;
    }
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
    stone: new THREE.MeshStandardMaterial({ color: 0x8d8a82, roughness: 0.95 }),
    stoneDark: new THREE.MeshStandardMaterial({ color: 0x67635b, roughness: 0.95 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xc8743a, roughness: 0.3, metalness: 0.95 }),
  };
  level.disposables.push(...Object.values(mats));
  // seções sem fim são maiores (helpers.SECTION_SCALE): acompanha o multiplicador de loot
  const mul = level.section && biome.layout?.type === 'maze' ? 1.5 : 1;
  let i = 0;
  for (const [kind, [lo, hi]] of Object.entries(cfg)) {
    const n = Math.round((lo + Math.floor(rng() * (hi - lo + 1))) * mul);
    for (let k = 0; k < n; k++, i++) {
      const id = `${level.id}:${level.seed}:res${i}`;
      if (game.flags.looted.has(id)) continue;
      const pos = placeFloor();
      if (!pos) continue;
      const model = nodeModel(kind, rng, mats);
      model.position.copy(pos);
      model.rotation.y = rng() * Math.PI * 2;
      level.group.add(model);
      const amount = kind === 'part' || kind === 'fuel' || kind === 'copper' || kind === 'iron' ? 1 + Math.floor(rng() * 2) : 2 + Math.floor(rng() * 3);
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
          g.audio.build(pos, kind === 'scrap' || kind === 'part' || kind === 'iron' || kind === 'copper');
          g.makeNoise(pos.x, pos.z, 7);
          g.toast(`+${amount} ${ITEMS[kind].name}`, 2);
        },
      });
    }
  }
}
