// =============================================================================
// game/furniture/breakable.js — Móveis destrutíveis: E perto de um móvel →
// "Desmontar …" → some do mundo (os vértices dele no lote mesclado colapsam),
// a colisão sai e você ganha recursos de construção (madeira, sucata, peças).
// Móveis gerados com o nível ficam desmontados no save (flags.looted).
// FURN_INFO: nome e rendimento de cada modelo de game/furniture/models.js.
// =============================================================================
import * as THREE from 'three';
import { ITEMS } from '../items.js';

export const FURN_INFO = {
  sofa: { name: 'sofá', yields: { wood: 2, scrap: 1 } },
  armchair: { name: 'poltrona', yields: { wood: 2 } },
  woodChair: { name: 'cadeira', yields: { wood: 2 } },
  stool: { name: 'banqueta', yields: { wood: 1 } },
  officeChair: { name: 'cadeira de escritório', yields: { scrap: 2 } },
  table: { name: 'mesa', yields: { wood: 3 } },
  coffeeTable: { name: 'mesinha de centro', yields: { wood: 2 } },
  crtTV: { name: 'TV de tubo', yields: { part: 1, scrap: 1 } },
  floorLamp: { name: 'abajur', yields: { part: 1, scrap: 1 } },
  dresser: { name: 'cômoda', yields: { wood: 3 } },
  bookshelf: { name: 'estante', yields: { wood: 3 } },
  cardboardBox: { name: 'caixa de papelão', yields: { wood: 1 } },
  mattress: { name: 'colchão', yields: { wood: 1 } },
  tvStand: { name: 'rack', yields: { wood: 2, part: 1 } },
};

const yieldsOf = (item) => {
  const base = item.yields || FURN_INFO[item.model]?.yields || { wood: 1 };
  const s = Math.max(1, Math.min(3, Math.round(item.t?.s || 1))); // móveis gigantes rendem mais
  return Object.fromEntries(Object.entries(base).map(([k, n]) => [k, n * s]));
};
const yieldText = (y) => Object.entries(y).map(([k, n]) => `+${n} ${ITEMS[k]?.short || ITEMS[k]?.name || k}`).join(' ');

/** Libera as caixas de colisão de um móvel (simples, múltiplas ou caixa compartilhada de pilha). */
function releaseBoxes(level, item) {
  if (item.box !== undefined && item.box !== null) level.collision.removeBox(item.box);
  if (item.boxes) for (const idx of item.boxes) if (idx !== undefined && idx !== null) level.collision.removeBox(idx);
  if (item.groupBox) {
    item.groupBox.remaining--;
    if (item.groupBox.remaining <= 0 && !item.groupBox.removed) {
      item.groupBox.removed = true;
      level.collision.removeBox(item.groupBox.box);
    }
  }
}

/** Derruba no chão coletáveis que estavam apoiados em cima do móvel desmontado. */
function dropSupportedPickups(level, item, s) {
  const rad = Math.max(item.d?.w || 1, item.d?.d || 1) * s * 0.65 + 0.35;
  for (const pk of level.pickups || []) {
    if (!pk.alive || !pk.model) continue;
    if (Math.hypot(pk.position.x - item.t.x, pk.position.z - item.t.z) > rad) continue;
    const gy = (level.floorAt?.(pk.position.x, pk.position.z) ?? 0) + 0.01;
    if (pk.model.position.y > gy + 0.05) {
      pk.model.position.y = gy;
      pk.position.y = gy + 0.15;
    }
  }
}

/** Some com os vértices do móvel (triângulos degenerados). */
function collapse(ranges) {
  for (const r of ranges) {
    const pos = r.mesh.geometry.attributes.position;
    const a = pos.array;
    const x = a[r.start * 3];
    const y = a[r.start * 3 + 1];
    const z = a[r.start * 3 + 2];
    for (let i = r.start; i < r.start + r.count; i++) {
      a[i * 3] = x;
      a[i * 3 + 1] = y;
      a[i * 3 + 2] = z;
    }
    pos.needsUpdate = true;
  }
}

/**
 * Registra os móveis de um lote já construído.
 * items: [{ model, t, opts, box (índice de colisão ou undefined), d: {w,d,h} }]
 * idPrefix: null = não persiste (móveis criados pelo console).
 */
export function registerBreakables(game, level, batch, items, idPrefix) {
  level.breakables ||= [];
  items.forEach((item, i) => {
    const ranges = batch.ranges.get(item);
    if (!ranges?.length) return;
    const id = idPrefix ? `${idPrefix}${i}` : null;
    const s = item.t.s || 1;
    const h = (item.d?.h || 0.8) * s;
    const y = (item.t.y || 0) + Math.min(1.4, h * 0.55);
    const info = item.name ? { name: item.name } : FURN_INFO[item.model] || { name: 'móvel' };
    const yields = yieldsOf(item);
    const remove = () => {
      collapse(ranges);
      releaseBoxes(level, item);
      dropSupportedPickups(level, item, s);
      item.onBreak?.(level);
      const k = level.interactables.indexOf(it);
      if (k >= 0) level.interactables.splice(k, 1);
      item.broken = true;
    };
    const it = {
      position: new THREE.Vector3(item.t.x, y, item.t.z),
      // medido do olho (1,6 m): precisa cobrir a distância até móveis baixos ou largos
      radius: item.radius ?? Math.max(2.4, Math.min(4.2, Math.max(item.d?.w || 1, item.d?.d || 1) * s * 0.65 + 1.5)),
      facing: item.facing ?? 0.55,
      furniture: true,
      label: () => `Desmontar ${info.name} (${yieldText(yields)})`,
      enabled: () => !item.broken && !game.build?.active,
      action: (g) => {
        remove(false);
        if (id) g.flags.looted.add(id);
        for (const [k, n] of Object.entries(yields)) g.inventory.add(k, n);
        g.audio.breakPiece?.(it.position);
        g.makeNoise(it.position.x, it.position.z, 8);
        g.toast(`Você desmontou ${info.name}: ${yieldText(yields)}`, 2.5);
      },
    };
    if (id && game.flags.looted.has(id)) {
      remove(true);
      return;
    }
    // caixa de colisão: altura (pular por cima / subir — game/player/jump.js) e
    // pancadas das entidades (engine/entity/obstacles.js)
    const boxIndices = [];
    if (item.box !== undefined && item.box !== null) boxIndices.push(item.box);
    if (item.boxes) for (const idx of item.boxes) if (idx !== undefined && idx !== null) boxIndices.push(idx);
    if (boxIndices.length) {
      const tilted = Math.abs(item.t.rx || 0) > 0.3 || Math.abs(item.t.rz || 0) > 0.3;
      const topY = (item.t.y || 0) + (tilted ? h * 0.6 : h);
      const sturdy = item.sturdy ?? /dresser|bookshelf|table|tvStand/.test(item.model || '');
      const furn = {
        sturdy,
        hp: (sturdy ? 110 : 60) * Math.min(2, s),
        get broken() {
          return !!item.broken;
        },
        hit: (dmg) => {
          if (item.broken) return;
          furn.hp -= dmg;
          game.audio.furnitureCrack?.(it.position);
          game.makeNoise(it.position.x, it.position.z, 10);
          if (furn.hp > 0) return;
          remove(false);
          if (id) game.flags.looted.add(id);
          game.audio.furnitureBreak?.(it.position);
          game.shake = Math.max(game.shake || 0, it.position.distanceTo(game.player.pos) < 6 ? 0.25 : 0);
          // sobra recurso no chão às vezes
          if (Math.random() < 0.5 && level.addPickup) {
            const gy = (level.floorAt?.(it.position.x, it.position.z) ?? 0) + 0.01;
            level.addPickup(Object.keys(yields)[0] || 'wood', it.position.clone().setY(gy));
          }
        },
      };
      for (const idx of boxIndices) {
        const cbox = level.collision.boxes[idx];
        if (!cbox) continue;
        if (cbox.top === undefined) cbox.top = topY;
        if (item.entityBreak !== false) cbox.furn = furn;
      }
    }
    level.interactables.push(it);
    level.breakables.push(it);
  });
}
