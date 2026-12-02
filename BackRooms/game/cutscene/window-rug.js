// =============================================================================
// game/cutscene/window-rug.js — Janela da sala (parede com vão de verdade,
// batentes, caixilho com 4 vidros, peitoril, vista noturna lá fora), cortinas
// de veludo com pregas presas por abraçadeiras, voal e varão; e o tapete persa
// torto do corredor, com franjas, uma dobra e a ponta levantada (o tropeço).
// =============================================================================
import * as THREE from 'three';
import { nightViewTexture, persianRugTexture } from './textures.js';

/** Vão da janela na parede x = R.x1 (coordenadas locais da casa). */
export const WINDOW = { z0: 5.55, z1: 6.85, y0: 0.95, y1: 2.0 };

/**
 * Parede leste com a janela. Substitui o plano inteiro da parede por 4 pedaços
 * com UV contínuo (mesma textura/rodapé das outras paredes).
 */
export function buildWindowWall(K, R, wallMat, group, D) {
  const { mat, put, mesh, geo, U } = K;
  const W = WINDOW;
  const RL = R.z1 - R.z0;
  const rect = (za, zb, ya, yb) => {
    const g = geo(new THREE.PlaneGeometry(zb - za, yb - ya));
    const p = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, ((za + zb) / 2 + p.getX(i) - R.z0) / RL, ((ya + yb) / 2 + p.getY(i)) / R.H);
    const m = new THREE.Mesh(g, wallMat);
    m.position.set(R.x1, (ya + yb) / 2, (za + zb) / 2);
    m.rotation.y = -Math.PI / 2;
    m.receiveShadow = true;
    group.add(m);
  };
  rect(R.z0, R.z1, 0, W.y0);
  rect(R.z0, R.z1, W.y1, R.H);
  rect(R.z0, W.z0, W.y0, W.y1);
  rect(W.z1, R.z1, W.y0, W.y1);

  const trim = mat(0xf3eee2, 0.45);
  const cz = (W.z0 + W.z1) / 2;
  const cy = (W.y0 + W.y1) / 2;
  const ww = W.z1 - W.z0;
  const wh = W.y1 - W.y0;
  const X = R.x1;
  // batentes (profundidade da parede)
  put(U.box, trim, X + 0.08, cy, W.z0 - 0.01, 0, 0.16, wh, 0.02);
  put(U.box, trim, X + 0.08, cy, W.z1 + 0.01, 0, 0.16, wh, 0.02);
  put(U.box, trim, X + 0.08, W.y1 + 0.01, cz, 0, 0.16, 0.02, ww + 0.04);
  put(U.box, trim, X + 0.08, W.y0 - 0.01, cz, 0, 0.16, 0.02, ww + 0.04);
  // guarnição na face da parede
  put(U.box, trim, X - 0.01, cy + 0.035, W.z0 - 0.045, 0, 0.02, wh + 0.07, 0.07);
  put(U.box, trim, X - 0.01, cy + 0.035, W.z1 + 0.045, 0, 0.02, wh + 0.07, 0.07);
  put(U.box, trim, X - 0.01, W.y1 + 0.035, cz, 0, 0.02, 0.07, ww + 0.16);
  // peitoril e avental
  put(U.box, trim, X - 0.05, W.y0 - 0.015, cz, 0, 0.14, 0.03, ww + 0.22);
  put(U.box, trim, X - 0.01, W.y0 - 0.075, cz, 0, 0.02, 0.09, ww + 0.1);
  // caixilho com 4 vidros
  const sashX = X + 0.11;
  put(U.box, trim, sashX, cy, W.z0 + 0.0225, 0, 0.04, wh, 0.045);
  put(U.box, trim, sashX, cy, W.z1 - 0.0225, 0, 0.04, wh, 0.045);
  put(U.box, trim, sashX, W.y1 - 0.0225, cz, 0, 0.04, 0.045, ww);
  put(U.box, trim, sashX, W.y0 + 0.0225, cz, 0, 0.04, 0.045, ww);
  put(U.box, trim, sashX, cy, cz, 0, 0.035, wh, 0.03);
  put(U.box, trim, sashX, cy + 0.05, cz, 0, 0.035, 0.03, ww);
  put(U.box, mat(0xb48a3a, 0.3, 0.9), sashX - 0.03, cy + 0.05, cz + 0.04, 0, 0.02, 0.012, 0.05); // trinco
  const glass = mat(0x9ab4c8, 0.02, 0.6, { transparent: true, opacity: 0.16, depthWrite: false });
  mesh(geo(new THREE.PlaneGeometry(ww, wh)), glass, sashX + 0.005, cy, cz, -Math.PI / 2, 1, 3);
  // lá fora: céu noturno, lua, casas vizinhas
  const night = new THREE.MeshBasicMaterial({ map: nightViewTexture(), fog: false });
  D.push(night.map, night);
  mesh(geo(new THREE.PlaneGeometry(3.5, 2.2)), night, X + 1.4, 1.5, cz, -Math.PI / 2);
  const moon = new THREE.PointLight(0x8ea4ff, 0.7, 4.5, 2);
  moon.position.set(X - 0.4, cy + 0.2, cz);
  group.add(moon);
}

/** Painel de cortina com pregas; `outer` = lado preso (0 = -X local, 1 = +X local). */
function drapeGeo(w, h, folds, outer, pinchAt = 0.45, pinch = 0.55) {
  const g = new THREE.PlaneGeometry(w, h, 48, 36);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u0 = (p.getX(i) + w / 2) / w;
    const v = (p.getY(i) + h / 2) / h; // 0 = barra, 1 = topo
    const u = outer === 0 ? u0 : 1 - u0; // 0 = lado preso na parede
    const gth = 1 - pinch * Math.exp(-(((v - pinchAt) / 0.17) ** 2)); // abraçadeira
    const x = u * w * gth;
    p.setX(i, outer === 0 ? -w / 2 + x : w / 2 - x);
    const depth = 0.035 * (0.55 + 0.45 * (1 - gth) / pinch + 0.3 * (1 - v));
    p.setZ(i, Math.sin(u * Math.PI * 2 * folds) * depth + (1 - gth) * 0.06);
  }
  g.computeVertexNormals();
  return g;
}

/** Varão, cortinas de veludo com abraçadeiras e voal na janela. */
export function buildCurtains(K, R) {
  const { mat, put, mesh, geo, U } = K;
  const W = WINDOW;
  const cz = (W.z0 + W.z1) / 2;
  const X = R.x1 - 0.12;
  const rodY = W.y1 + 0.2;
  const brass = mat(0xb48a3a, 0.28, 0.9);
  const z0 = W.z0 - 0.5;
  const z1 = W.z1 + 0.5;
  put(U.cyl, brass, X, rodY, cz, 0, 0.012, z1 - z0, 0.012, Math.PI / 2);
  for (const z of [z0, z1]) put(U.sphere, brass, X, rodY, z + (z === z0 ? -0.03 : 0.03), 0, 0.03, 0.03, 0.03);
  for (const z of [z0 + 0.12, z1 - 0.12]) put(U.box, brass, X + 0.06, rodY, z, 0, 0.12, 0.02, 0.02);
  const velvet = mat(0x6a1a1c, 0.82, 0, { side: THREE.DoubleSide });
  const h = rodY - 0.04;
  const w = 0.62;
  const ring = K.geo(new THREE.TorusGeometry(0.018, 0.004, 6, 16));
  for (const [outer, zc] of [[0, z0 + w / 2], [1, z1 - w / 2]]) {
    const g = geo(drapeGeo(w, h, 5, outer));
    // plano XY → local +X vira +Z do mundo e a profundidade das pregas aponta para a sala
    mesh(g, velvet, X, h / 2 + 0.01, zc, -Math.PI / 2);
    for (let k = 0; k < 7; k++) put(ring, brass, X, rodY, zc - w / 2 + 0.04 + k * ((w - 0.08) / 6));
    // abraçadeira dourada na altura da prega
    const zb = outer === 0 ? z0 + w * 0.26 : z1 - w * 0.26;
    put(U.box, brass, X - 0.04, h * 0.45 + 0.01, zb, 0, 0.05, 0.035, w * 0.42);
  }
  // voal fino (deixa ver a noite lá fora)
  const voile = mat(0xfffdf6, 0.9, 0, { transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
  const vg = geo(new THREE.PlaneGeometry(W.z1 - W.z0 + 0.4, rodY - W.y0 + 0.05, 40, 2));
  const vp = vg.attributes.position;
  for (let i = 0; i < vp.count; i++) vp.setZ(i, Math.sin(vp.getX(i) * 26) * 0.012);
  vg.computeVertexNormals();
  mesh(vg, voile, X + 0.05, (rodY + W.y0) / 2 - 0.02, cz, -Math.PI / 2, 1, 4);
}

/**
 * Tapete do corredor: plano com pelo, borda rebaixada, uma dobra atravessada e
 * o canto levantado — é nele que o Nando tropeça. Franjas nas pontas.
 */
export function buildRug(K, x, z, ry, D) {
  const { mat, mesh, at, U } = K;
  const RW = 1.3;
  const RLn = 1.9;
  const g = new THREE.PlaneGeometry(RW, RLn, 52, 76).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  const lift = (rx, rz) => {
    let y = 0.008;
    const edge = Math.min(RW / 2 - Math.abs(rx), RLn / 2 - Math.abs(rz));
    if (edge < 0.02) y = 0.004 + edge * 0.2;
    // dobra atravessada (perto da ponta por onde ele entra)
    const d = rz - (0.42 + 0.14 * rx);
    y += 0.05 * Math.exp(-((d / 0.07) ** 2)) * (0.55 + 0.45 * Math.cos(rx * 2.2));
    // canto levantado/dobrado
    const cd = Math.hypot(rx - RW / 2, rz - RLn / 2);
    if (cd < 0.42) y += 0.11 * (1 - cd / 0.42) ** 2;
    return y;
  };
  for (let i = 0; i < p.count; i++) p.setY(i, lift(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  D.push(g);
  const tex = persianRugTexture();
  const rugMat = mat(0xffffff, 0.97, 0, { map: tex, side: THREE.DoubleSide });
  D.push(tex);
  const rug = mesh(g, rugMat, x, 0, z, ry);
  rug.receiveShadow = true;
  // franjas
  const fringe = mat(0xe8dcc0, 0.9);
  const P = at(x, 0, z, ry);
  for (const sz of [-1, 1]) {
    for (let k = 0; k < 34; k++) {
      const rx = -RW / 2 + 0.04 + (k / 33) * (RW - 0.08);
      const rz = sz * (RLn / 2 + 0.025);
      const y = lift(rx, sz * (RLn / 2 - 0.001));
      P.part(U.box, fringe, rx + Math.sin(k * 7.1) * 0.004, y * 0.8 + 0.002, rz, 0.005, 0.0025, 0.05, Math.sin(k * 3.3) * 0.15);
    }
  }
  return rug;
}
