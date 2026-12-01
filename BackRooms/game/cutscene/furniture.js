// =============================================================================
// game/cutscene/furniture.js — Móveis da sala de jantar da introdução: mesa com
// pés torneados e toalha caindo em dobras, cadeiras com encosto de ripas e
// almofada, aparador com portas almofadadas (vaso de flores, porta-retrato e
// fruteira em cima) e a luminária pendente.
// =============================================================================
import * as THREE from 'three';
import { tableclothTexture, photoTexture } from './textures.js';

/** Painel de pano caindo (plano XY, de y=0 até -drop), com dobras para +Z. */
function skirtGeo(len, drop, folds) {
  const g = new THREE.PlaneGeometry(len, drop, Math.max(8, Math.round(folds * 6)), 6);
  g.translate(0, -drop / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const v = Math.min(1, Math.max(0, -p.getY(i) / drop)); // 0 no topo, 1 na barra
    p.setZ(i, 0.012 * Math.sin((x / len) * Math.PI * 2 * folds) * Math.pow(v, 1.3) + 0.018 * v);
  }
  g.computeVertexNormals();
  return g;
}

/** Mesa posta: estrutura + toalha. Retorna a altura do tampo (onde a louça apoia). */
export function buildTable(K, T, D) {
  const { mat, lathe, put, geo, U } = K;
  const wood = mat(0x5e3a1e, 0.5);
  const top = T.h + 0.025;
  put(U.box, wood, T.x, T.h, T.z, 0, T.w, 0.045, T.l);
  for (const sx of [-1, 1]) put(U.box, wood, T.x + sx * (T.w / 2 - 0.07), T.h - 0.07, T.z, 0, 0.025, 0.09, T.l - 0.18);
  for (const sz of [-1, 1]) put(U.box, wood, T.x, T.h - 0.07, T.z + sz * (T.l / 2 - 0.07), 0, T.w - 0.18, 0.09, 0.025);
  const leg = lathe([[0, 0], [0.022, 0], [0.024, 0.02], [0.017, 0.07], [0.02, 0.26], [0.034, 0.32], [0.021, 0.4], [0.026, 0.6], [0.032, 0.62], [0.032, T.h - 0.02], [0, T.h - 0.02]], 18);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(leg, wood, T.x + sx * (T.w / 2 - 0.08), 0, T.z + sz * (T.l / 2 - 0.08));

  // toalha: tampo com textura + 4 barras caindo em dobras
  const clothTop = mat(0xffffff, 0.92, 0, { map: (() => { const t = tableclothTexture(); D.push(t); return t; })() });
  const cloth = mat(0xf0e9dc, 0.92, 0, { side: THREE.DoubleSide });
  const hang = 0.11;
  const W = T.w + hang * 2;
  const L = T.l + hang * 2;
  put(U.box, clothTop, T.x, top + 0.001, T.z, 0, W, 0.002, L);
  const drop = 0.27;
  const sideL = geo(skirtGeo(L + 0.01, drop, 9));
  const sideW = geo(skirtGeo(W + 0.01, drop, 4));
  put(sideW, cloth, T.x, top + 0.001, T.z + L / 2, 0);
  put(sideW, cloth, T.x, top + 0.001, T.z - L / 2, Math.PI);
  put(sideL, cloth, T.x + W / 2, top + 0.001, T.z, Math.PI / 2);
  put(sideL, cloth, T.x - W / 2, top + 0.001, T.z, -Math.PI / 2);
  // trilho de mesa vermelho no centro
  put(U.box, mat(0xa8322a, 0.9), T.x, top + 0.002, T.z, 0, 0.32, 0.0015, T.l * 0.92);
  return top + 0.0035;
}

/** Cadeira de jantar (local: +Z = para onde quem senta olha). */
export function buildChair(K, x, z, yaw, fabricMat, wood) {
  const { at, lathe, U } = K;
  const P = at(x, 0, z, yaw);
  P.part(U.box, wood, 0, 0.45, 0, 0.44, 0.035, 0.42);
  P.part(U.box, fabricMat, 0, 0.488, 0.01, 0.4, 0.042, 0.37);
  P.part(U.box, fabricMat, 0, 0.509, 0.01, 0.37, 0.004, 0.34); // costura do topo
  const front = K.frontLeg || (K.frontLeg = lathe([[0, 0], [0.016, 0], [0.018, 0.03], [0.013, 0.1], [0.022, 0.2], [0.015, 0.28], [0.019, 0.43], [0, 0.43]], 14));
  for (const sx of [-1, 1]) P.part(front, wood, sx * 0.19, 0, 0.18);
  // pés de trás viram as colunas do encosto (levemente inclinadas)
  for (const sx of [-1, 1]) P.part(U.box, wood, sx * 0.19, 0.5, -0.195, 0.034, 1.0, 0.034, 0, -0.06);
  P.part(U.box, wood, 0, 0.94, -0.225, 0.43, 0.075, 0.03, 0, -0.06);
  P.part(U.box, wood, 0, 0.6, -0.205, 0.38, 0.03, 0.022, 0, -0.06);
  for (const sx of [-0.11, 0, 0.11]) P.part(U.box, wood, sx, 0.77, -0.215, 0.045, 0.32, 0.016, 0, -0.06);
  // travessas entre os pés
  for (const sz of [-1, 1]) P.part(U.box, wood, 0, 0.15, sz * 0.185, 0.36, 0.018, 0.018);
  for (const sx of [-1, 1]) P.part(U.box, wood, sx * 0.19, 0.12, 0, 0.018, 0.018, 0.36);
}

/** Aparador encostado na parede do fundo, com vaso, porta-retrato e fruteira. */
export function buildSideboard(K, x, z, D) {
  const { mat, lathe, at, geo, U } = K;
  const body = mat(0x3e2614, 0.55);
  const topWood = mat(0x5a3a1e, 0.4);
  const brass = mat(0xb48a3a, 0.28, 0.9);
  const P = at(x, 0, z, Math.PI); // frente (+Z local) virada para a sala
  P.part(U.box, body, 0, 0.45, 0, 1.6, 0.74, 0.44);
  P.part(U.box, topWood, 0, 0.835, 0.01, 1.66, 0.03, 0.48);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.part(U.box, body, sx * 0.74, 0.04, sz * 0.18, 0.05, 0.08, 0.05);
  for (const px of [-0.52, 0, 0.52]) {
    P.part(U.box, body, px, 0.45, 0.225, 0.5, 0.62, 0.014);
    P.part(U.box, topWood, px, 0.45, 0.234, 0.4, 0.5, 0.012);
    P.part(U.sphere, brass, px + (px <= 0 ? 0.19 : -0.19), 0.52, 0.25, 0.014, 0.014, 0.014);
  }
  // vaso com flores
  const vase = lathe([[0, 0], [0.05, 0], [0.065, 0.06], [0.07, 0.12], [0.045, 0.22], [0.035, 0.26], [0.042, 0.28], [0.036, 0.28], [0, 0.27]], 24);
  P.part(vase, mat(0x2f5a7a, 0.2, 0.1), -0.5, 0.85, 0);
  const stem = mat(0x3a6a2a, 0.7);
  const blooms = [mat(0xc8283a, 0.6), mat(0xf2d04a, 0.6), mat(0xf4f0e8, 0.6), mat(0xd86a9a, 0.6)];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const tilt = 0.18 + (i % 3) * 0.1;
    const h = 0.26 + (i % 4) * 0.04;
    const tx = Math.cos(a) * Math.sin(tilt) * h;
    const tz = Math.sin(a) * Math.sin(tilt) * h;
    P.part(U.cyl, stem, -0.5 + tx / 2, 1.1 + h / 2 - 0.02, tz / 2, 0.003, h, 0.003, 0, Math.sin(a) * tilt, -Math.cos(a) * tilt);
    P.part(U.sphere, blooms[i % 4], -0.5 + tx, 1.1 + h * Math.cos(tilt), tz, 0.035, 0.026, 0.035, a);
    P.part(U.sphere, stem, -0.5 + tx * 0.6, 1.1 + h * 0.55, tz * 0.6, 0.03, 0.004, 0.014, a, 0.4, 0.2);
  }
  // porta-retrato
  const photo = mat(0xffffff, 0.5, 0, { map: (() => { const t = photoTexture(); D.push(t); return t; })() });
  P.part(U.box, mat(0x1c1410, 0.4), 0.38, 0.95, -0.04, 0.26, 0.2, 0.018, 0, -0.12);
  P.part(geo(new THREE.PlaneGeometry(0.22, 0.155)), photo, 0.38, 0.952, -0.029, 1, 1, 1, 0, -0.12);
  // fruteira
  const bowl = lathe([[0, 0], [0.05, 0], [0.06, 0.01], [0.15, 0.05], [0.155, 0.056], [0.145, 0.054], [0.055, 0.017], [0, 0.016]], 28);
  P.part(bowl, mat(0xf0e8d8, 0.25), 0.02, 0.85, 0.02);
  const apple = mat(0xa8241c, 0.35);
  const orange = mat(0xe8801c, 0.6);
  for (const [dx, dz, m, r] of [[-0.05, 0.02, apple, 0.038], [0.04, -0.03, orange, 0.04], [0.01, 0.06, apple, 0.036], [0.07, 0.05, orange, 0.038], [-0.02, -0.06, orange, 0.039]]) {
    P.part(U.sphere, m, 0.02 + dx, 0.89 + r * 0.6, 0.02 + dz, r, r * 0.92, r);
  }
  const banana = geo(new THREE.TorusGeometry(0.075, 0.015, 8, 16, 1.5));
  const yellow = mat(0xe8c83a, 0.55);
  for (const k of [0, 1]) P.part(banana, yellow, -0.02 + k * 0.03, 0.935 + k * 0.012, -0.03, 1, 1, 0.85, 0.3 + k * 0.4, Math.PI / 2, 0);
}

/** Luminária pendente sobre a mesa (cúpula torneada verde, interior claro). */
export function buildPendant(K, x, y, z, ceilY, lampMat) {
  const { mat, lathe, put, mesh, U } = K;
  const shade = lathe([[0.3, 0], [0.27, 0.025], [0.19, 0.085], [0.1, 0.17], [0.055, 0.215], [0.045, 0.235], [0, 0.24]], 40);
  put(shade, mat(0x2e4a34, 0.35, 0.4), x, y, z);
  mesh(shade, mat(0xf4ead0, 0.6, 0, { side: THREE.BackSide, emissive: 0x6a5530, emissiveIntensity: 0.6 }), x, y, z, 0, 0.985);
  put(K.geo(new THREE.TorusGeometry(0.3, 0.006, 6, 48)), mat(0xb48a3a, 0.3, 0.9), x, y, z, 0, 1, 1, 1, Math.PI / 2);
  put(U.cyl, mat(0x111111, 0.6), x, (y + 0.24 + ceilY) / 2, z, 0, 0.005, ceilY - y - 0.24, 0.005);
  put(U.cyl, mat(0x2e4a34, 0.35, 0.4), x, ceilY - 0.02, z, 0, 0.06, 0.04, 0.06);
  mesh(U.sphere, lampMat, x, y + 0.08, z, 0, [0.055, 0.07, 0.055]);
}
