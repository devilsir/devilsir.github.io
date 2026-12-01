// =============================================================================
// game/cutscene/kit.js — Ferramentas de modelagem da casa da introdução:
// materiais/geometrias registrados para descarte, torno (LatheGeometry),
// PropBatch (mescla os opacos por material → poucas chamadas de desenho) e
// malhas avulsas para o que é transparente (vidro, água, voal).
// =============================================================================
import * as THREE from 'three';
import { PropBatch, UNIT, xf } from '../props/core.js';

/**
 * @param {THREE.Group} group  grupo da casa (coordenadas locais)
 * @param {Array} D            lista de descartáveis
 */
export function makeKit(group, D) {
  const batch = new PropBatch();
  const mat = (color, roughness = 0.7, metalness = 0, extra = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
    D.push(m);
    return m;
  };
  const geo = (g) => {
    D.push(g);
    return g;
  };
  /** Perfil [[raio, altura], …] girado em torno de Y (anti-horário = faces para fora). */
  const lathe = (pts, seg = 28) => geo(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg));
  /** Peça opaca mesclada no lote. */
  const put = (g, m, x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => batch.add(g, m, xf(x, y, z, ry, sx, sy, sz, rx, rz));
  /** Placer com origem/rotação locais: .part(geo, mat, lx, ly, lz, sx, sy, sz, lry, lrx, lrz). */
  const at = (x, y, z, ry = 0, s = 1) => batch.at(x, y, z, ry, s);
  /** Malha avulsa (transparentes, ou que precisa de renderOrder). */
  const mesh = (g, m, x, y, z, ry = 0, s = 1, order = 0) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.rotation.y = ry;
    if (Array.isArray(s)) o.scale.set(...s);
    else o.scale.setScalar(s);
    o.renderOrder = order;
    group.add(o);
    return o;
  };
  /** Gera as malhas mescladas (chamar no fim). */
  const finish = () => {
    for (const m of batch.build(group, { cast: true, receive: true })) D.push(m.geometry);
  };
  return { mat, geo, lathe, put, at, mesh, finish, U: UNIT };
}
