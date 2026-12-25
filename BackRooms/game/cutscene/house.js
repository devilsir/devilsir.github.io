// =============================================================================
// game/cutscene/house.js — A casa da introdução (montada longe do nível, em ORIGIN):
//   sala de jantar (z 2..8.4) com mesa posta para 7, cadeiras, luminária pendente,
//   aparador e janela; porta para o corredor (z 2 → -9) com quadros e o tapete
//   torto onde o protagonista tropeça (z -3.8).
// Os objetos ficam em arquivos próprios: tableware.js (louça, comida, copos),
// furniture.js (mesa, cadeiras, aparador, pendente), window-rug.js (janela,
// cortinas, tapete), textures.js (texturas em canvas), kit.js (ferramentas).
// buildHouse() → { group, disposables, ambient, pendant, chairs, hallLights, hallLamp, rug }
//   chairs: cadeiras soltas (dá para puxar: { id, group, x, z, yaw, home })
// =============================================================================
import * as THREE from 'three';
import { createSurface, doorTexture, paintingTexture } from '../../engine/textures/index.js';
import { makeKit } from './kit.js';
import { setTable } from './tableware.js';
import { buildTable, buildChair, buildSideboard, buildPendant } from './furniture.js';
import { buildWindowWall, buildCurtains, buildRug } from './window-rug.js';

export const ORIGIN = new THREE.Vector3(-200, 0, -200);
export const HALL = { W: 2.4, L: 11, H: 2.6 };
export const DINING = { x0: -3, x1: 3, z0: 2, z1: 8.4, H: 2.6 };
export const TABLE = { x: 0, z: 5.2, w: 1.0, l: 2.6, h: 0.76 };
/** Tapete torto do corredor (onde o protagonista tropeça e o chão se abre). */
export const RUG = { z: -3.8, w: 1.3, l: 1.9 };

/**
 * Lugares à mesa (coordenadas locais da casa). yaw = para onde o corpo olha; y = altura
 * do quadril (padrão 0,56). A Bia é baixinha: senta numa almofada a mais, senão o ombro
 * dela fica na altura do tampo.
 */
export const SEATS = {
  nando: { x: 0, z: 6.95, yaw: Math.PI }, // cabeceira, olhando para a porta
  tiago: { x: -0.82, z: 4.4, yaw: Math.PI / 2 },
  rafa: { x: -0.82, z: 5.2, yaw: Math.PI / 2 },
  lia: { x: -0.82, z: 6.0, yaw: Math.PI / 2 },
  duda: { x: 0.82, z: 4.4, yaw: -Math.PI / 2 },
  caio: { x: 0.82, z: 5.2, yaw: -Math.PI / 2 },
  bia: { x: 0.9, y: 0.67, z: 6.0, yaw: -Math.PI / 2 },
};

export function buildHouse() {
  const g = new THREE.Group();
  g.position.copy(ORIGIN);
  const D = [];
  const surf = (kind, opts, rx, ry) => {
    const s = createSurface(kind, opts, 384, 77, 4);
    for (const t of Object.values(s)) t.repeat.set(rx, ry);
    D.push(...Object.values(s));
    // paredes pintadas: sem normal map (com a luz rasante ele vira "dobras" enormes)
    const flat = kind === 'paint';
    const m = new THREE.MeshStandardMaterial({ map: s.map, roughnessMap: flat ? null : s.roughnessMap, normalMap: flat ? null : s.normalMap, roughness: flat ? 0.9 : 1 });
    if (!flat) m.normalScale.set(0.5, 0.5);
    D.push(m);
    return m;
  };
  const std = (color, roughness = 0.7, metalness = 0, extra = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
    D.push(m);
    return m;
  };
  const plane = (w, h, mat, x, y, z, rx, ry) => {
    const geo = new THREE.PlaneGeometry(w, h);
    D.push(geo);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const K = makeKit(g, D);
  const { put, U } = K;
  const frameMat = std(0x2a1a10, 0.45);
  const gilt = std(0xb08a3a, 0.35, 0.8);
  /** Quadro com moldura (dourada ou escura) numa parede lateral. */
  const painting = (seed, w, h, x, y, z, ry, gold) => {
    const tex = paintingTexture(seed);
    const pm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
    D.push(tex, pm);
    const nx = Math.sin(ry);
    const nz = Math.cos(ry);
    put(U.box, gold ? gilt : frameMat, x + nx * 0.015, y, z + nz * 0.015, ry, w + 0.08, h + 0.08, 0.03);
    plane(w, h, pm, x + nx * 0.032, y, z + nz * 0.032, 0, ry);
  };

  // ---- Corredor ---------------------------------------------------------------
  const { W, L, H } = HALL;
  const floorMat = surf('wood', { base: [130, 90, 55], planks: 6 }, 1.5, 6);
  const wallMat = surf('paint', { base: '#e9e1d0', baseboard: { color: '#f4f1ea', frac: 0.05 }, damp: 0, wrapY: true }, 4, 1);
  const ceilMat = surf('paint', { base: '#f2eee4', damp: 0, wrapY: true }, 2, 6);
  plane(W, L, floorMat, 0, 0, -L / 2 + 2, -Math.PI / 2, 0);
  plane(W, L, ceilMat, 0, H, -L / 2 + 2, Math.PI / 2, 0);
  plane(L, H, wallMat, -W / 2, H / 2, -L / 2 + 2, 0, Math.PI / 2);
  plane(L, H, wallMat, W / 2, H / 2, -L / 2 + 2, 0, -Math.PI / 2);
  plane(W, H, wallMat, 0, H / 2, -L + 2, 0, 0);
  const dt = doorTexture('wood');
  const dm = new THREE.MeshStandardMaterial({ map: dt, roughness: 0.6 });
  D.push(dt, dm);
  plane(0.95, 2.05, dm, 0, 1.03, -L + 2.03, 0, 0);
  const trim = std(0xf2ede2, 0.5);
  for (const sx of [-1, 1]) put(U.box, trim, sx * 0.515, 1.04, -L + 2.02, 0, 0.08, 2.1, 0.04);
  put(U.box, trim, 0, 2.11, -L + 2.02, 0, 1.11, 0.08, 0.04);
  put(U.sphere, std(0xb08a3a, 0.3, 0.9), 0.36, 1.0, -L + 2.07, 0, 0.025, 0.025, 0.025);
  for (let i = 0; i < 4; i++) {
    const side = i % 2 ? 1 : -1;
    painting(i * 17 + 3, 0.7, 0.48, side * (W / 2), 1.6, -1 - i * 2.1, -side * Math.PI / 2, i % 2 === 0);
  }
  // aparador estreito no fim do corredor
  put(U.box, frameMat, -W / 2 + 0.17, 0.4, -6.4, 0, 0.3, 0.8, 0.9);
  put(U.box, std(0x5a3a1e, 0.4), -W / 2 + 0.17, 0.815, -6.4, 0, 0.33, 0.03, 0.94);
  const rug = buildRug(K, 0, RUG.z, 0.05, D);

  // ---- Sala de jantar -----------------------------------------------------------
  const R = DINING;
  const RW = R.x1 - R.x0;
  const RL = R.z1 - R.z0;
  const rFloor = surf('wood', { base: [112, 74, 44], planks: 7 }, 3, 3);
  const rWall = surf('paint', { base: '#d8c9a8', baseboard: { color: '#efe8da', frac: 0.05 }, damp: 0, wrapY: true }, 3, 1);
  const rCeil = surf('paint', { base: '#efe9db', damp: 0, wrapY: true }, 3, 3);
  plane(RW, RL, rFloor, 0, 0.001, (R.z0 + R.z1) / 2, -Math.PI / 2, 0);
  plane(RW, RL, rCeil, 0, R.H, (R.z0 + R.z1) / 2, Math.PI / 2, 0);
  plane(RL, R.H, rWall, R.x0, R.H / 2, (R.z0 + R.z1) / 2, 0, Math.PI / 2);
  buildWindowWall(K, R, rWall, g, D); // parede x1 com o vão da janela
  plane(RW, R.H, rWall, 0, R.H / 2, R.z1, 0, Math.PI);
  // parede da porta (z = 2) com vão de 1.2 m para o corredor
  const dw = 0.6;
  const side = RW / 2 - dw;
  plane(side, R.H, rWall, R.x0 + side / 2, R.H / 2, R.z0, 0, 0);
  plane(side, R.H, rWall, R.x1 - side / 2, R.H / 2, R.z0, 0, 0);
  plane(dw * 2, R.H - 2.1, rWall, 0, 2.1 + (R.H - 2.1) / 2, R.z0, 0, 0);
  // o mesmo lado visto do corredor
  plane(side, R.H, wallMat, R.x0 + side / 2, R.H / 2, R.z0 - 0.002, 0, Math.PI);
  plane(side, R.H, wallMat, R.x1 - side / 2, R.H / 2, R.z0 - 0.002, 0, Math.PI);
  plane(dw * 2, R.H - 2.1, wallMat, 0, 2.1 + (R.H - 2.1) / 2, R.z0 - 0.002, 0, Math.PI);
  // batente da porta
  for (const sx of [-1, 1]) put(U.box, trim, sx * dw, 1.06, R.z0, 0, 0.08, 2.12, 0.14);
  put(U.box, trim, 0, 2.12, R.z0, 0, dw * 2 + 0.16, 0.08, 0.14);
  // rodameio (faixa na altura da cintura) nas paredes sem janela
  const chairRail = std(0xefe8da, 0.5);
  put(U.box, chairRail, R.x0 + 0.012, 0.9, (R.z0 + R.z1) / 2, 0, 0.025, 0.05, RL);
  put(U.box, chairRail, 0, 0.9, R.z1 - 0.012, 0, RW, 0.05, 0.025);

  buildCurtains(K, R);
  // quadros e aparador
  for (let i = 0; i < 2; i++) painting(91 + i * 7, 0.9, 0.62, R.x0, 1.62, 4.2 + i * 2.4, Math.PI / 2, i === 0);
  buildSideboard(K, 0, R.z1 - 0.25, D);

  // ---- Mesa posta ---------------------------------------------------------------
  const T = { ...TABLE };
  T.top = buildTable(K, T, D);
  const chairWood = std(0x4a2c16, 0.5);
  const fabric = std(0x3a5a4a, 0.92);
  const cushion = std(0x8a3a2e, 0.95);
  // cada cadeira é um grupo próprio (lote mesclado só dela) para poder ser puxada
  const chairs = [];
  for (const [id, s] of Object.entries(SEATS)) {
    const fx = Math.sin(s.yaw);
    const fz = Math.cos(s.yaw);
    const cg = new THREE.Group();
    const CK = makeKit(cg, D);
    buildChair(CK, 0, 0, s.yaw, fabric, chairWood);
    if (s.y) CK.at(0, 0, 0, s.yaw).part(CK.U.box, cushion, 0, 0.51 + (s.y - 0.56) / 2, 0.01, 0.36, s.y - 0.56, 0.33);
    CK.finish();
    const c = { id, group: cg, x: s.x - fx * 0.12, z: s.z - fz * 0.12, yaw: s.yaw };
    c.home = { x: c.x, z: c.z };
    cg.position.set(c.x, 0, c.z);
    g.add(cg);
    chairs.push(c);
  }
  setTable(K, T, SEATS, D, g);

  // ---- Luzes ----------------------------------------------------------------------
  const lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.6, 1.15) });
  D.push(lampMat);
  const domeGeo = K.lathe([[0.2, 0], [0.17, -0.05], [0.1, -0.085], [0, -0.095]], 28);
  const domeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.45, 1.05), side: THREE.DoubleSide });
  D.push(domeMat);
  const hallLights = [];
  for (const z of [0, -4.5]) {
    const l = new THREE.PointLight(0xffd9a0, 5, 9, 1.6);
    l.position.set(0, H - 0.25, z);
    l.userData.base = l.intensity;
    hallLights.push(l);
    g.add(l);
    K.mesh(domeGeo, domeMat, 0, H - 0.005, z);
    put(U.cyl, gilt, 0, H - 0.008, z, 0, 0.21, 0.012, 0.21);
  }
  buildPendant(K, TABLE.x, 1.66, TABLE.z, R.H, lampMat);
  const pendant = new THREE.PointLight(0xffcf8a, 4.5, 8, 1.5);
  pendant.position.set(TABLE.x, 1.68, TABLE.z);
  g.add(pendant);
  const fill = new THREE.PointLight(0xffe2b8, 3.2, 10, 1.4);
  fill.position.set(-1.5, 2.3, 7.4);
  g.add(fill);
  const amb = new THREE.HemisphereLight(0xffe9c8, 0x3a2a1a, 0.55);
  g.add(amb);
  K.finish();
  return { group: g, disposables: D, ambient: amb, pendant, chairs, hallLights, hallLamp: domeMat, rug };
}

/** Coordenadas locais da casa → mundo. */
export const toWorld = (x, y, z, out = new THREE.Vector3()) => out.set(ORIGIN.x + x, ORIGIN.y + y, ORIGIN.z + z);
