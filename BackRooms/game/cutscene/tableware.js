// =============================================================================
// game/cutscene/tableware.js — A mesa posta do jantar: pratos com borda,
// fatias de lasanha em camadas, salada, talheres e guardanapos; copos e taças
// com líquido (vinho, suco, refrigerante, água); travessa com a lasanha
// gratinada já servida, cesto de pães, saladeira, garrafa, jarra e castiçais.
// Tudo em coordenadas locais da casa; ver house.js (TABLE, SEATS).
// =============================================================================
import * as THREE from 'three';
import { lasagnaTopTexture, wineLabelTexture, wickerTexture } from './textures.js';

/** Bebida de cada lugar. */
const DRINK = { nando: 'wine', tiago: 'wine', rafa: 'cola', lia: 'water', duda: 'juice', caio: 'cola', bia: 'wine' };
/** Quanto já foi comido (1 = fatia inteira, 0 = prato vazio). */
const EATEN = { nando: 0.85, tiago: 0.4, rafa: 0.7, lia: 1, duda: 0.55, caio: 0, bia: 0.75 };

/**
 * @param {object} K      kit (kit.js)
 * @param {object} T      TABLE {x, z, w, l, top}
 * @param {object} SEATS  lugares
 * @param {Array} D       descartáveis
 * @param {THREE.Group} group
 */
export function setTable(K, T, SEATS, D, group) {
  const { mat, lathe, put, at, mesh, geo, U } = K;
  const TOP = T.top;
  const tex = (t) => (D.push(t), t);

  // ---- materiais ---------------------------------------------------------------
  const porcelain = mat(0xf6f3ec, 0.22, 0.02);
  const blueLine = mat(0x2f4f8a, 0.3);
  const chrome = mat(0xd4d8dc, 0.18, 1);
  const brass = mat(0xb48a3a, 0.28, 0.9);
  const pasta = mat(0xe6c27a, 0.6);
  const sauce = mat(0xa0301a, 0.45);
  const bechamel = mat(0xf1e4bf, 0.55);
  const cheeseTop = mat(0xffffff, 0.55, 0, { map: tex(lasagnaTopTexture()) });
  const greens = [mat(0x4f8a2e, 0.6), mat(0x6fa63a, 0.6), mat(0x3a6a24, 0.6), mat(0x8ab84a, 0.6)];
  const tomato = mat(0xc8281c, 0.3);
  const cucumber = mat(0xb9d88a, 0.5);
  const bread = mat(0xc4823a, 0.75);
  const breadTop = mat(0x9a5a22, 0.7);
  const napkins = [mat(0x8a2228, 0.95), mat(0xefe6d2, 0.95)];
  const knifeHandle = mat(0x3a2214, 0.5);
  const glassMat = mat(0xeaf4f8, 0.03, 0, { transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide });
  const liquids = {
    wine: mat(0x4a0612, 0.08, 0.05),
    juice: mat(0xff9418, 0.3, 0, { emissive: 0x4a1e00, emissiveIntensity: 0.6 }),
    cola: mat(0x2a1407, 0.08, 0.05),
    water: mat(0xa8d0e0, 0.05, 0, { transparent: true, opacity: 0.38, depthWrite: false }),
  };

  // ---- geometrias por torno --------------------------------------------------------
  const plateGeo = lathe([[0, 0], [0.065, 0], [0.068, 0.004], [0.1, 0.008], [0.127, 0.019], [0.13, 0.022], [0.126, 0.023], [0.1, 0.013], [0.085, 0.009], [0, 0.009]], 36);
  const rimGeo = geo(new THREE.TorusGeometry(0.117, 0.0016, 4, 48));
  const tumblerGeo = lathe([[0, 0], [0.03, 0], [0.031, 0.004], [0.036, 0.105], [0.0335, 0.105], [0.0285, 0.01], [0, 0.01]], 28);
  const wineGlassGeo = lathe([[0, 0], [0.034, 0], [0.034, 0.003], [0.006, 0.008], [0.004, 0.09], [0.007, 0.097], [0.028, 0.11], [0.037, 0.14], [0.035, 0.172], [0.031, 0.19], [0.029, 0.19], [0.033, 0.172], [0.035, 0.14], [0.026, 0.113], [0, 0.101]], 28);
  const wineLiquid = lathe([[0, 0.103], [0.025, 0.114], [0.0335, 0.14], [0, 0.14]], 24);
  const tumblerLiquid = (f) => {
    const h = 0.011 + f * 0.084;
    const r = 0.0285 + ((h - 0.01) / 0.095) * 0.005 - 0.001;
    return lathe([[0, 0.011], [0.0275, 0.011], [r, h], [0, h]], 24);
  };

  // ---- cada lugar ---------------------------------------------------------------
  for (const [id, s] of Object.entries(SEATS)) {
    const head = s.x === 0;
    const f = head ? { x: 0, z: -1 } : { x: -Math.sign(s.x), z: 0 }; // para a mesa
    const r = { x: -f.z, z: f.x }; // direita de quem senta
    const yaw = Math.atan2(f.x, f.z);
    const px = head ? T.x : T.x + Math.sign(s.x) * (T.w / 2 - 0.175);
    const pz = head ? T.z + T.l / 2 - 0.175 : s.z;
    put(plateGeo, porcelain, px, TOP, pz);
    put(rimGeo, blueLine, px, TOP + 0.0186, pz, 0, 1, 1, 1, Math.PI / 2);
    // fatia de lasanha em camadas (ou o que sobrou dela)
    const eaten = EATEN[id] ?? 1;
    const P = at(px - f.x * 0.01, TOP + 0.009, pz - f.z * 0.01, yaw);
    if (eaten > 0.05) {
      const sw = 0.085;
      const sd = 0.068 * eaten;
      let y = 0;
      for (const [m, h] of [[pasta, 0.005], [sauce, 0.009], [pasta, 0.005], [bechamel, 0.006], [sauce, 0.008], [cheeseTop, 0.008]]) {
        P.part(U.box, m, 0, y + h / 2, -0.005 + (0.068 - sd) / 2, sw, h, sd);
        y += h;
      }
    } else {
      // prato raspado: mancha de molho e o garfo largado em cima
      P.part(U.sphere, sauce, 0.01, 0.0005, 0.0, 0.05, 0.0015, 0.035);
    }
    // salada no canto do prato
    for (let k = 0; k < 4; k++) {
      const a = k * 1.3 + id.length;
      P.part(U.sphere, greens[k % greens.length], -0.055 + Math.cos(a) * 0.012, 0.006 + k * 0.002, 0.045 + Math.sin(a) * 0.012, 0.026, 0.005, 0.017, a, 0.25, 0.15);
    }
    P.part(U.sphere, tomato, -0.04, 0.012, 0.06, 0.011, 0.011, 0.011);
    // guardanapo dobrado + garfo à esquerda, faca à direita
    const nap = napkins[id.length % 2];
    const L = at(px - r.x * 0.175, TOP, pz - r.z * 0.175, yaw);
    L.part(U.box, nap, 0, 0.005, -0.005, 0.085, 0.01, 0.15);
    fork(L, chrome, 0.0105);
    const R = at(px + r.x * 0.17, TOP, pz + r.z * 0.17, yaw);
    knife(R, chrome, knifeHandle);
    // bebida: à frente e à direita do prato
    const gx = px + r.x * 0.14 + f.x * 0.17;
    const gz = pz + r.z * 0.14 + f.z * 0.17;
    const drink = DRINK[id] || 'water';
    if (drink === 'wine') {
      mesh(wineLiquid, liquids.wine, gx, TOP, gz, 0, 1, 1);
      mesh(wineGlassGeo, glassMat, gx, TOP, gz, 0, 1, 3);
    } else {
      const lm = liquids[drink];
      mesh(tumblerLiquid(drink === 'water' ? 0.8 : 0.6), lm, gx, TOP, gz, 0, 1, drink === 'water' ? 2 : 1);
      mesh(tumblerGeo, glassMat, gx, TOP, gz, 0, 1, 3);
    }
  }

  // ---- travessa com a lasanha (uma porção já servida) ---------------------------------
  const dishM = mat(0xf2ebdc, 0.25);
  const dishBlue = mat(0x2f4f8a, 0.35);
  const Dsh = at(T.x, TOP, T.z - 0.15, 0);
  Dsh.part(U.box, dishM, 0, 0.006, 0, 0.24, 0.012, 0.33);
  for (const sx of [-1, 1]) Dsh.part(U.box, dishM, sx * 0.1125, 0.032, 0, 0.015, 0.064, 0.33);
  for (const sz of [-1, 1]) Dsh.part(U.box, dishM, 0, 0.032, sz * 0.1575, 0.21, 0.064, 0.015);
  for (const sx of [-1, 1]) Dsh.part(U.box, dishBlue, sx * 0.1125, 0.066, 0, 0.022, 0.005, 0.335);
  for (const sz of [-1, 1]) Dsh.part(U.box, dishBlue, 0, 0.066, sz * 0.1575, 0.245, 0.005, 0.022);
  for (const sz of [-1, 1]) Dsh.part(U.box, dishM, 0, 0.05, sz * 0.19, 0.11, 0.012, 0.04);
  const layers = [[pasta, 0.006], [sauce, 0.01], [pasta, 0.006], [bechamel, 0.007], [sauce, 0.009], [cheeseTop, 0.008]];
  const block = (x0, x1, z0, z1) => {
    let y = 0.012;
    for (const [m, h] of layers) {
      Dsh.part(U.box, m, (x0 + x1) / 2, y + h / 2, (z0 + z1) / 2, x1 - x0, h, z1 - z0);
      y += h;
    }
  };
  block(-0.105, 0.105, -0.15, 0.05);
  block(-0.105, 0, 0.05, 0.15);
  Dsh.part(U.box, sauce, 0.052, 0.0128, 0.1, 0.1, 0.0015, 0.095);
  // espátula apoiada no vão
  Dsh.part(U.box, chrome, 0.05, 0.03, 0.095, 0.055, 0.002, 0.07, 0, 0.35);
  Dsh.part(U.cyl, mat(0x2a1a10, 0.6), 0.05, 0.075, 0.175, 0.006, 0.12, 0.006, 0, -1.1);

  // ---- cesto de pães --------------------------------------------------------------------
  const wicker = mat(0xffffff, 0.9, 0, { map: tex(wickerTexture()) });
  const basket = lathe([[0, 0], [0.07, 0], [0.084, 0.01], [0.1, 0.06], [0.096, 0.063], [0.08, 0.014], [0, 0.013]], 24);
  put(basket, wicker, T.x, TOP, T.z - 0.72, 0, 1, 1, 1.35);
  put(U.box, napkins[1], T.x, TOP + 0.03, T.z - 0.72, 0.4, 0.16, 0.004, 0.2, 0.15, 0.1);
  for (const [dx, dz, ry] of [[-0.03, -0.05, 0.3], [0.03, -0.01, -0.4], [-0.02, 0.05, 1.2], [0.035, 0.07, 0.7], [0, 0.0, 2]]) {
    put(U.sphere, bread, T.x + dx, TOP + 0.05, T.z - 0.72 + dz, ry, 0.042, 0.028, 0.032);
    put(U.box, breadTop, T.x + dx, TOP + 0.077, T.z - 0.72 + dz, ry + 0.5, 0.03, 0.002, 0.004);
  }

  // ---- saladeira ------------------------------------------------------------------------
  const bowlWood = mat(0x8a5a2e, 0.45);
  const bowl = lathe([[0, 0], [0.05, 0], [0.052, 0.006], [0.1, 0.058], [0.11, 0.074], [0.104, 0.076], [0.094, 0.062], [0.047, 0.012], [0, 0.012]], 28);
  const SZ = T.z + 0.42;
  put(bowl, bowlWood, T.x, TOP, SZ);
  put(U.sphere, greens[2], T.x, TOP + 0.05, SZ, 0, 0.088, 0.028, 0.088);
  for (let k = 0; k < 22; k++) {
    const a = k * 2.399;
    const rr = 0.02 + (k % 5) * 0.014;
    put(U.sphere, greens[k % 4], T.x + Math.cos(a) * rr, TOP + 0.074 - rr * 0.25, SZ + Math.sin(a) * rr, a, 0.032, 0.006, 0.02, 0.3 * Math.sin(k), 0.3 * Math.cos(k));
  }
  for (let k = 0; k < 7; k++) {
    const a = k * 0.9 + 0.4;
    put(U.sphere, tomato, T.x + Math.cos(a) * 0.05, TOP + 0.078, SZ + Math.sin(a) * 0.05, 0, 0.012, 0.012, 0.012);
  }
  for (let k = 0; k < 5; k++) {
    const a = k * 1.25 + 1.1;
    put(U.cyl, cucumber, T.x + Math.cos(a) * 0.035, TOP + 0.08, SZ + Math.sin(a) * 0.035, 0, 0.014, 0.004, 0.014, 0.3, 0.2);
  }

  // ---- garrafa de vinho e jarra de suco --------------------------------------------------------
  const bottleGlass = mat(0x15301a, 0.1, 0.35);
  const bottle = lathe([[0, 0], [0.036, 0], [0.038, 0.006], [0.038, 0.2], [0.03, 0.236], [0.0145, 0.258], [0.0135, 0.3], [0.0155, 0.302], [0.0155, 0.312], [0, 0.312]], 28);
  const BX = T.x + 0.08;
  const BZ = T.z + 0.78;
  put(bottle, bottleGlass, BX, TOP, BZ);
  const labelM = mat(0xffffff, 0.8, 0, { map: tex(wineLabelTexture()) });
  put(geo(new THREE.CylinderGeometry(0.0388, 0.0388, 0.085, 28, 1, true)), labelM, BX, TOP + 0.11, BZ, Math.PI);
  put(U.cyl, mat(0x7a1a1c, 0.35, 0.6), BX, TOP + 0.292, BZ, 0, 0.0162, 0.04, 0.0162);
  const pitcher = lathe([[0, 0], [0.054, 0], [0.057, 0.01], [0.06, 0.12], [0.052, 0.19], [0.057, 0.22], [0.054, 0.221], [0.049, 0.19], [0.0565, 0.12], [0.052, 0.013], [0, 0.012]], 30);
  const pitcherJuice = lathe([[0, 0.013], [0.051, 0.013], [0.055, 0.12], [0.051, 0.15], [0, 0.15]], 24);
  const PX = T.x - 0.085;
  const PZ = T.z + 0.74;
  mesh(pitcherJuice, liquids.juice, PX, TOP, PZ, 0, 1, 1);
  mesh(pitcher, glassMat, PX, TOP, PZ, 0, 1, 3);
  const handle = mesh(geo(new THREE.TorusGeometry(0.045, 0.007, 6, 16, Math.PI)), glassMat, PX - 0.058, TOP + 0.12, PZ, 0, 1, 3);
  handle.rotation.set(0, 0, Math.PI / 2);

  // ---- castiçais com velas acesas ---------------------------------------------------------
  const holder = lathe([[0, 0], [0.034, 0], [0.034, 0.008], [0.012, 0.02], [0.009, 0.07], [0.016, 0.08], [0.008, 0.092], [0.008, 0.13], [0.02, 0.135], [0.02, 0.142], [0, 0.142]], 24);
  const wax = mat(0xf3ead2, 0.6);
  const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.55, 0.6) });
  D.push(flameM);
  const CZ = T.z - 1.08;
  for (const [dx, h] of [[-0.07, 0.15], [0.07, 0.12]]) {
    put(holder, brass, T.x + dx, TOP, CZ);
    put(U.cyl, wax, T.x + dx, TOP + 0.142 + h / 2, CZ, 0, 0.011, h, 0.011);
    put(U.cyl, mat(0x111111, 0.9), T.x + dx, TOP + 0.142 + h + 0.006, CZ, 0, 0.0012, 0.012, 0.0012);
    mesh(U.sphere, flameM, T.x + dx, TOP + 0.142 + h + 0.024, CZ, 0, [0.007, 0.02, 0.007]);
  }
  const candle = new THREE.PointLight(0xffb060, 0.9, 3.2, 2);
  candle.position.set(T.x, TOP + 0.35, CZ);
  group.add(candle);

  // ---- saleiro e pimenteiro ------------------------------------------------------------------
  const shaker = lathe([[0, 0], [0.016, 0], [0.017, 0.004], [0.014, 0.05], [0.0145, 0.058], [0, 0.064]], 16);
  put(shaker, porcelain, T.x + 0.11, TOP, T.z + 0.15);
  put(shaker, mat(0x2a2a2a, 0.4), T.x + 0.11, TOP, T.z + 0.2);
}

const BOX = new THREE.BoxGeometry(1, 1, 1); // compartilhada (o PropBatch clona)

/** Garfo (local: +Z aponta para a mesa). */
function fork(P, chrome, y0) {
  P.part(BOX, chrome, 0, y0 + 0.0015, -0.04, 0.011, 0.003, 0.1);
  P.part(BOX, chrome, 0, y0 + 0.0025, 0.018, 0.006, 0.003, 0.022);
  P.part(BOX, chrome, 0, y0 + 0.0035, 0.036, 0.022, 0.003, 0.016);
  for (let i = 0; i < 4; i++) P.part(BOX, chrome, -0.0081 + i * 0.0054, y0 + 0.004, 0.058, 0.0032, 0.0022, 0.03);
}
/** Faca (cabo de madeira, lâmina cromada). */
function knife(P, chrome, handle) {
  P.part(BOX, handle, 0, 0.004, -0.045, 0.013, 0.008, 0.085);
  P.part(BOX, chrome, 0, 0.0015, 0.05, 0.016, 0.0015, 0.11);
}
