// =============================================================================
// game/cutscene/blocking.js — "Física" de quem anda na casa da introdução
// (coordenadas LOCAIS da casa, ver house.js): paredes, vão da porta, mesa,
// aparadores e cadeiras viram obstáculos; ninguém atravessa móveis nem outra
// pessoa. As cadeiras são dinâmicas (podem ser puxadas para trás).
//   blockers(house)          → lista de obstáculos estáticos
//   pushOut(p, r, list, ign) → empurra o ponto p (x,z) para fora de tudo
// =============================================================================
import { DINING, HALL, TABLE } from './house.js';

/** Retângulo (x0..x1, z0..z1). */
const rect = (x0, x1, z0, z1, tag) => ({ kind: 'rect', x0, x1, z0, z1, tag });

/** Obstáculos fixos: paredes com o vão da porta, mesa, aparadores. */
export function blockers() {
  const R = DINING;
  const hw = HALL.W / 2;
  const door = 0.6;
  const T = TABLE;
  return [
    // parede entre sala e corredor (z = 2) com vão de 1,2 m
    rect(R.x0 - 1, -door, R.z0 - 0.06, R.z0 + 0.06, 'wall'),
    rect(door, R.x1 + 1, R.z0 - 0.06, R.z0 + 0.06, 'wall'),
    // laterais do corredor (tudo fora dele é parede)
    rect(R.x0 - 1, -hw, -HALL.L + 1, R.z0 - 0.06, 'wall'),
    rect(hw, R.x1 + 1, -HALL.L + 1, R.z0 - 0.06, 'wall'),
    // mesa (com a toalha), aparador do fundo e o aparador estreito do corredor
    rect(T.x - T.w / 2 - 0.04, T.x + T.w / 2 + 0.04, T.z - T.l / 2 - 0.04, T.z + T.l / 2 + 0.04, 'table'),
    rect(-0.85, 0.85, R.z1 - 0.5, R.z1 + 1, 'sideboard'),
    rect(-hw - 1, -hw + 0.34, -6.9, -5.9, 'cabinet'),
  ];
}

/** Limites gerais (sala + corredor). */
function clampBounds(p, r) {
  const R = DINING;
  p.x = Math.max(R.x0 + r, Math.min(R.x1 - r, p.x));
  p.z = Math.max(-HALL.L + 2 + r, Math.min(R.z1 - r, p.z));
}

/** Empurra p para fora de um retângulo (pelo lado mais próximo). */
function outOfRect(p, r, b) {
  const cx = Math.max(b.x0, Math.min(b.x1, p.x));
  const cz = Math.max(b.z0, Math.min(b.z1, p.z));
  const dx = p.x - cx;
  const dz = p.z - cz;
  const d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return false;
  if (d2 > 1e-8) {
    const d = Math.sqrt(d2);
    p.x = cx + (dx / d) * r;
    p.z = cz + (dz / d) * r;
  } else {
    // centro dentro do retângulo: sai pela borda mais perto
    const opts = [
      [b.x0 - r - p.x, 0],
      [b.x1 + r - p.x, 0],
      [0, b.z0 - r - p.z],
      [0, b.z1 + r - p.z],
    ].sort((a, c) => Math.abs(a[0] + a[1]) - Math.abs(c[0] + c[1]));
    p.x += opts[0][0];
    p.z += opts[0][1];
  }
  return true;
}

/**
 * Cadeira como obstáculo: retângulo girado (0,46 × 0,46 m) em torno do centro.
 * `c` = { x, z, yaw } (posição atual da cadeira, que pode ter sido puxada).
 */
function outOfChair(p, r, c) {
  // mundo → local (mesma convenção do rotation.y do three.js) e de volta
  const s = Math.sin(c.yaw);
  const co = Math.cos(c.yaw);
  const dx = p.x - c.x;
  const dz = p.z - c.z;
  const q = { x: dx * co - dz * s, z: dx * s + dz * co };
  if (!outOfRect(q, r, { x0: -0.23, x1: 0.23, z0: -0.25, z1: 0.22 })) return false;
  p.x = c.x + q.x * co + q.z * s;
  p.z = c.z - q.x * s + q.z * co;
  return true;
}

/**
 * Empurra o ponto p (local da casa) para fora das paredes, móveis e cadeiras.
 * `chairs` = [{ x, z, yaw, id }], `ignore` = id de cadeira que não conta (a própria, ao levantar).
 */
export function pushOut(p, r, list, chairs = [], ignore = null) {
  for (let it = 0; it < 3; it++) {
    let hit = false;
    for (const b of list) hit = outOfRect(p, r, b) || hit;
    for (const c of chairs) if (c.id !== ignore) hit = outOfChair(p, r * 0.85, c) || hit;
    clampBounds(p, r);
    if (!hit) break;
  }
  return p;
}
