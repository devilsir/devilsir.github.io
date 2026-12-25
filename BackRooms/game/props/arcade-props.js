// =============================================================================
// game/props/arcade-props.js — Peças da Pizzaria (Nível 40):
//   GAMES · cabinetKit (perfil de máquina de verdade, friso aceso, tela que pisca)
//   booth · dinerTable · pendant · jukebox · bowlingPin · discoBall · airHockey
// Geometrias montadas uma vez e reaproveitadas.
// =============================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeCanvas, ctx2d, mulberry32, toTexture } from '../../engine/textures/util.js';
import { UNIT, xf, aabb, rotAabb } from './core.js';
import { join } from './mall-props.js';

const cache = new Map();
const once = (id, make) => {
  if (!cache.has(id)) cache.set(id, make());
  return cache.get(id);
};
const lathe = (pts, n = 18) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);

export const GAMES = [
  ['FIO', '#ffe26a'], ['COSMO 9', '#35e0ff'], ['CAPITÃO ESTRELA', '#ff3fa4'], ['ESGOTO', '#7dff5a'], ['TURBO 88', '#ff8a2a'], ['PORTA 37', '#5affc0'], ['MARIPOSA', '#b06bff'],
];
const N = GAMES.length;
const S = 256;
const ROW = { screen: [0, 256], top: [256, 344], side: [344, 856] };
const TOTAL = 856;
const vOf = (y) => 1 - y / TOTAL;

/** Um desenho por jogo, na lateral da máquina. */
function emblem(k, i, col, r) {
  k.lineJoin = k.lineCap = 'round';
  k.strokeStyle = '#0b0812';
  k.lineWidth = 7;
  const fillStroke = (c) => ((k.fillStyle = c), k.fill(), k.stroke());
  k.beginPath();
  if (i === 0) {
    // o Fio: rabisco com olhos
    k.lineWidth = 9;
    k.strokeStyle = col;
    let [x, y] = [0, -70];
    k.moveTo(x, y);
    for (let j = 0; j < 22; j++) k.lineTo((x = (r() - 0.5) * 120), (y += 7));
    k.stroke();
    k.fillStyle = '#fff';
    for (const s of [-1, 1]) (k.beginPath(), k.arc(s * 18, -52, 9, 0, 7), k.fill());
  } else if (i === 1) {
    k.arc(0, 0, 56, 0, 7);
    fillStroke(col);
    k.beginPath();
    k.ellipse(0, 0, 100, 24, -0.35, 0, 7);
    k.lineWidth = 11;
    k.strokeStyle = '#ff5fc0';
    k.stroke();
  } else if (i === 2) {
    for (let j = 0; j < 10; j++) k.lineTo(Math.sin(j * 0.6283) * (j % 2 ? 36 : 88), -Math.cos(j * 0.6283) * (j % 2 ? 36 : 88));
    k.closePath();
    fillStroke(col);
    k.fillStyle = '#fff';
    for (const s of [-1, 1]) (k.beginPath(), k.ellipse(s * 15, -6, 7, 12, 0, 0, 7), k.fill());
  } else if (i === 3) {
    for (const [q, w] of [[80, '#2c4a24'], [58, '#0a140a']]) (k.beginPath(), k.arc(0, 0, q, 0, 7), fillStroke(w));
    k.fillStyle = col;
    for (const s of [-1, 1]) (k.beginPath(), k.ellipse(s * 20, -6, 12, 8, s * 0.4, 0, 7), k.fill());
  } else if (i === 4) {
    k.moveTo(-86, 20);
    k.quadraticCurveTo(-70, -10, -34, -12);
    k.lineTo(-10, -44);
    k.lineTo(42, -44);
    k.lineTo(60, -10);
    k.quadraticCurveTo(92, -6, 88, 26);
    k.closePath();
    fillStroke(col);
    for (const s of [-50, 50]) (k.beginPath(), k.arc(s, 26, 19, 0, 7), fillStroke('#e8e8f0'));
  } else if (i === 5) {
    k.rect(-46, -86, 92, 172);
    fillStroke('#123a34');
    k.fillStyle = col;
    k.font = '900 60px "Arial Black", Arial';
    k.textAlign = 'center';
    k.fillText('37', 0, 4);
    k.beginPath();
    k.arc(28, 40, 7, 0, 7);
    k.fill();
  } else {
    for (const s of [-1, 1]) {
      k.beginPath();
      k.moveTo(0, -10);
      k.bezierCurveTo(s * 50, -100, s * 120, -60, s * 92, 0);
      k.bezierCurveTo(s * 100, 60, s * 40, 70, 0, 22);
      fillStroke(col);
      k.beginPath();
      k.arc(s * 58, -26, 15, 0, 7);
      fillStroke('#1a0d2a');
    }
    k.beginPath();
    k.ellipse(0, 4, 10, 44, 0, 0, 7);
    fillStroke('#f0e6ff');
  }
}

/** Atlas: uma coluna por jogo com tela, letreiro e arte lateral. */
function atlas() {
  const c = makeCanvas(S * N, TOTAL);
  const k = ctx2d(c);
  const r = mulberry32(40);
  GAMES.forEach(([name, col], i) => {
    const part = ([a, b], fn) => {
      k.save();
      k.translate(i * S, a);
      k.beginPath();
      k.rect(0, 0, S, b - a);
      k.clip();
      fn(b - a);
      k.restore();
    };
    part(ROW.screen, () => {
      k.fillStyle = ['#120f04', '#04051a', '#1a0420', '#06140a', '#160808', '#04140f', '#0c0618'][i];
      k.fillRect(0, 0, S, S);
      for (let j = 0; j < 46; j++) {
        k.fillStyle = j % 3 ? 'rgba(255,255,255,0.7)' : col;
        k.fillRect(Math.floor(r() * 64) * 4, Math.floor(r() * 64) * 4, 4, 4);
      }
      // bichos em bloquinhos, simétricos
      for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) {
        k.fillStyle = a === 1 ? '#ffffff' : col;
        const bits = Array.from({ length: 12 }, () => r() < 0.6);
        for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) if (bits[y * 3 + x]) (k.fillRect(26 + b * 44 + x * 5, 40 + a * 34 + y * 5, 5, 5), k.fillRect(26 + b * 44 + (5 - x) * 5, 40 + a * 34 + y * 5, 5, 5));
      }
      k.fillStyle = col;
      k.fillRect(112, 222, 32, 12);
      k.fillRect(124, 210, 8, 12);
      k.fillStyle = '#fff';
      k.font = '700 17px "Courier New", monospace';
      k.fillText('1UP 08800', 12, 22);
      k.textAlign = 'right';
      k.fillText('REC 99990', 244, 22);
      k.font = '700 26px "Courier New", monospace';
      k.textAlign = 'center';
      k.fillText('INSIRA FICHA', 128, 184);
    });
    part(ROW.top, (h) => {
      const g = k.createLinearGradient(0, 0, S, 0);
      g.addColorStop(0, col);
      g.addColorStop(0.12, col);
      g.addColorStop(1, '#2a1240');
      k.fillStyle = g;
      k.fillRect(0, 0, S, h);
      k.strokeStyle = 'rgba(255,255,255,0.35)';
      k.lineWidth = 3;
      for (let j = 0; j < 9; j++) (k.beginPath(), k.moveTo(70 + j * 26, h), k.lineTo(130 + j * 26, 0), k.stroke());
      k.textAlign = 'center';
      k.textBaseline = 'middle';
      let z = 58;
      do k.font = `italic 900 ${z}px "Trebuchet MS", sans-serif`;
      while (k.measureText(name).width > S - 26 && (z -= 3) > 12);
      k.strokeStyle = '#0a0612';
      k.lineWidth = 11;
      k.strokeText(name, S / 2, h / 2 + 2);
      k.fillStyle = '#fff';
      k.fillText(name, S / 2, h / 2 + 2);
    });
    part(ROW.side, (h) => {
      const g = k.createLinearGradient(0, 0, S, h);
      g.addColorStop(0, '#171022');
      g.addColorStop(0.55, '#241636');
      g.addColorStop(1, '#0d0914');
      k.fillStyle = g;
      k.fillRect(0, 0, S, h);
      const [a, b, d] = [1, 3, 5].map((q) => parseInt(col.slice(q, q + 2), 16));
      for (let j = 0; j < 5; j++) {
        k.strokeStyle = `rgba(${a},${b},${d},${0.9 - j * 0.16})`;
        k.lineWidth = 17 - j * 3;
        k.beginPath();
        k.moveTo(-20, 330 + j * 32);
        k.bezierCurveTo(80, 230 + j * 38, 150, 470 + j * 12, 290, 300 + j * 34);
        k.stroke();
      }
      k.save();
      k.translate(128, 190);
      k.rotate(-0.12);
      emblem(k, i, col, r);
      k.restore();
    });
  });
  const t = toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  t.anisotropy = 4;
  return t;
}

const PROFILE = [[-0.36, 0], [0.3, 0], [0.3, 0.76], [0.42, 0.9], [0.42, 1.0], [0.15, 1.12], [0.02, 1.62], [0.24, 1.72], [0.28, 1.77], [0.28, 2.02], [-0.36, 2.02]];

/** Materiais e montador das máquinas. kit.place(p, tipo) usa o referencial de batch.at. */
export function cabinetKit(ctx) {
  const map = atlas();
  const lit = new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.5, 1.5, 1.5) });
  lit.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = ctx.level.uTime;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <map_fragment>', `#include <map_fragment>
      if (vMapUv.y > ${vOf(ROW.screen[1]).toFixed(4)}) {
        // tubo de imagem: linhas, uma faixa que sobe, "INSIRA FICHA" piscando
        float kd = floor(vMapUv.x * ${N}.0);
        float sy = (vMapUv.y - ${vOf(ROW.screen[1]).toFixed(4)}) / ${(ROW.screen[1] / TOTAL).toFixed(4)};
        float sx = fract(vMapUv.x * ${N}.0);
        diffuseColor.rgb *= 0.8 + 0.2 * sin(sy * 520.0);
        diffuseColor.rgb *= 1.0 + 0.35 * smoothstep(0.08, 0.0, abs(fract(sy - uTime * 0.23 + kd * 0.3) - 0.5));
        if (sy > 0.24 && sy < 0.36 && fract(uTime * 0.9 + kd * 0.37) < 0.4) diffuseColor.rgb *= 0.06;
        vec2 q = vec2(sx, sy) * 2.0 - 1.0;
        diffuseColor.rgb *= 1.0 - 0.75 * dot(q * q, q * q);
        diffuseColor.rgb += vec3(0.02, 0.03, 0.05);
      }`);
  };
  const art = new THREE.MeshStandardMaterial({ map, roughness: 0.45, emissiveMap: map, emissive: new THREE.Color(0.22, 0.22, 0.22) });
  const black = new THREE.MeshStandardMaterial({ color: 0x15131a, roughness: 0.45 });
  ctx.disposables.push(map, lit, art, black);
  const setUV = (g, fn) => {
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ...fn(uv.getX(i), uv.getY(i), i));
    return g;
  };
  const kinds = GAMES.map((_, i) => once(`cab${i}`, () => {
    const u = (t) => (i + 0.004 + t * 0.992) / N;
    const cut = ([a, b]) => setUV(new THREE.PlaneGeometry(1, 1), (x, y) => [u(x), vOf(b) + (vOf(a) - vOf(b)) * y]);
    const list = [
      [cut(ROW.screen), xf(0, 1.375, 0.093, 0, 0.55, 0.47, 1, -0.254)],
      [cut(ROW.top), xf(0, 1.895, 0.284, 0, 0.64, 0.21, 1)],
    ];
    // friso aceso em volta da lateral: aponta para um ponto da cor do jogo no atlas
    for (const s of [-1, 1]) for (let j = 1; j < PROFILE.length - 1; j++) {
      const [az, ay] = PROFILE[j];
      const [bz, by] = PROFILE[j + 1];
      const L = Math.hypot(bz - az, by - ay);
      const g = setUV(new THREE.BoxGeometry(0.034, 0.014, L + 0.012), () => [u(0.03), vOf(300)]);
      list.push([g, xf(s * 0.336, (ay + by) / 2, (az + bz) / 2, 0, 1, 1, 1, -Math.atan2(by - ay, bz - az))]);
    }
    // laterais com a arte
    const sh = new THREE.Shape();
    PROFILE.forEach(([z, y], j) => sh[j ? 'lineTo' : 'moveTo'](z, y));
    const sides = [];
    for (const s of [-1, 1]) {
      const g = new THREE.ShapeGeometry(sh);
      setUV(g, (z, y) => {
        const t = (z + 0.36) / 0.78;
        return [u(s > 0 ? 1 - t : t), vOf(ROW.side[1]) + (vOf(ROW.side[0]) - vOf(ROW.side[1])) * (y / 2.02)];
      });
      sides.push([g, xf(s * 0.352, 0, 0, s > 0 ? -Math.PI / 2 : -Math.PI / 2)]);
      if (s > 0) {
        const ix = g.index.array;
        for (let q = 0; q < ix.length; q += 3) [ix[q], ix[q + 1]] = [ix[q + 1], ix[q]];
        const nn = g.attributes.normal;
        for (let q = 0; q < nn.count; q++) nn.setZ(q, -1);
      }
    }
    return { lit: join(list), side: join(sides) };
  }));
  const body = once('cabbody', () => {
    const B = UNIT.box;
    const list = [
      [B, xf(0, 0.38, -0.035, 0, 0.68, 0.76, 0.65)],
      [B, xf(0, 0.88, 0.0, 0, 0.68, 0.3, 0.72)],
      [B, xf(0, 1.06, 0.28, 0, 0.66, 0.03, 0.31, 0.42)], // painel dos botões
      [B, xf(0, 1.5, -0.2, 0, 0.68, 1.02, 0.32)],
      [B, xf(0, 1.895, -0.04, 0, 0.68, 0.25, 0.63)],
      [B, xf(0, 1.66, 0.1, 0, 0.66, 0.03, 0.26, 0.42)],
    ];
    // moldura funda da tela
    for (const s of [-1, 1]) list.push([B, xf(s * 0.31, 1.375, 0.12, 0, 0.07, 0.52, 0.09, -0.254)]);
    list.push([B, xf(0, 1.13, 0.17, 0, 0.66, 0.05, 0.07, -0.254)]);
    return join(list);
  });
  const chrome = once('cabchrome', () => join([
    [UNIT.cyl, xf(-0.16, 1.13, 0.27, 0, 0.01, 0.13, 0.01)],
    [UNIT.cyl, xf(-0.16, 1.075, 0.27, 0, 0.04, 0.012, 0.04, 0.42)],
    [new RoundedBoxGeometry(0.3, 0.34, 0.02, 2, 0.012), xf(0, 0.42, 0.302)],
    [UNIT.box, xf(-0.07, 0.36, 0.314, 0, 0.09, 0.12, 0.01)],
    [UNIT.box, xf(0.07, 0.36, 0.314, 0, 0.09, 0.12, 0.01)],
  ]));
  const slots = once('cabslots', () => join([[UNIT.box, xf(-0.07, 0.51, 0.314, 0, 0.045, 0.055, 0.008)], [UNIT.box, xf(0.07, 0.51, 0.314, 0, 0.045, 0.055, 0.008)]]));
  const knob = once('cabknob', () => join([[UNIT.sphere, xf(-0.16, 1.2, 0.27, 0, 0.032, 0.032, 0.032)]]));
  const btn = once('cabbtn', () => join([[lathe([[0, 0.016], [0.018, 0.015], [0.024, 0.008], [0.026, 0]], 12)]]));
  return {
    lit,
    black,
    place(p, kind, M) {
      p.part(body, black, 0, 0, 0);
      p.part(kinds[kind].lit, lit, 0, 0, 0);
      p.part(kinds[kind].side, art, 0, 0, 0);
      p.part(chrome, M.chrome, 0, 0, 0);
      p.part(slots, M.bulbRed, 0, 0, 0);
      p.part(knob, M.balloons[(kind * 2) % 5], 0, 0, 0);
      for (let i = 0; i < 4; i++) p.part(btn, M.balloons[(i + kind) % 5], 0.03 + i * 0.075, 1.093 + (i % 2) * -0.018, 0.25 + (i % 2) * 0.045, 1, 1, 1, 0, 0.42);
    },
  };
}

/** Banco de lanchonete: encosto em gomos, rolo em cima, assento fofo. Costas em -Z. */
export function booth(p, M, color, z, flip) {
  const g = once('booth', () => {
    const soft = [];
    const n = 7;
    for (let i = 0; i < n; i++) soft.push([new THREE.CapsuleGeometry(0.105, 0.42, 2, 8), xf((i / (n - 1) - 0.5) * 1.3, 0.82, -0.14, 0, 1.02, 1, 0.75)]);
    soft.push([new THREE.CapsuleGeometry(0.075, 1.34, 3, 10), xf(0, 1.16, -0.18, 0, 1, 1, 1, 0, Math.PI / 2)]);
    soft.push([new RoundedBoxGeometry(1.48, 0.17, 0.52, 3, 0.07), xf(0, 0.43, 0.08)]);
    soft.push([UNIT.box, xf(0, 0.68, -0.279, 0, 1.38, 0.8, 0.02)]);
    return {
      soft: join(soft),
      hard: join([[UNIT.box, xf(0, 0.17, 0.02, 0, 1.4, 0.34, 0.42)], [UNIT.box, xf(0, 0.62, -0.25, 0, 1.5, 1.08, 0.05)]]),
      pipe: join([[UNIT.box, xf(0, 0.345, 0.27, 0, 1.44, 0.022, 0.022)], [UNIT.box, xf(0, 0.03, 0.235, 0, 1.42, 0.06, 0.012)]]),
    };
  });
  const ry = flip ? Math.PI : 0;
  p.part(g.soft, color, 0, 0, z, 1, 1, 1, ry);
  p.part(g.hard, M.black, 0, 0, z, 1, 1, 1, ry);
  p.part(g.pipe, M.chrome, 0, 0, z, 1, 1, 1, ry);
}

/** Mesa de fórmica com friso cromado, pizza (falta um pedaço), copos e guardanapo. */
export function dinerTable(p, M, food, rng) {
  const g = once('diner', () => ({
    top: join([[new RoundedBoxGeometry(1.46, 0.04, 0.78, 2, 0.018), xf(0, 0.75, 0)]]),
    rim: join([[new RoundedBoxGeometry(1.5, 0.026, 0.82, 2, 0.012), xf(0, 0.748, 0)], [lathe([[0.26, 0], [0.26, 0.02], [0.06, 0.06], [0.04, 0.12], [0.04, 0.7], [0.14, 0.735]], 18)]]),
  }));
  p.part(g.top, M.red, 0, 0, 0);
  p.part(g.rim, M.chrome, 0, 0, 0);
  const eaten = 1 + Math.floor(rng() * 4);
  const th = 6.283 * (1 - eaten / 8);
  const turn = rng() * 6;
  const pie = once(`pie${eaten}`, () => ({
    crust: join([[new THREE.TorusGeometry(0.215, 0.02, 7, 26, th).rotateX(-Math.PI / 2), xf(0, 0.012, 0)]]),
    cheese: join([[new THREE.CylinderGeometry(0.21, 0.21, 0.016, 26, 1, false, Math.PI / 2, th), xf(0, 0.008, 0)]]),
  }));
  p.part(UNIT.cyl, M.metal, -0.25, 0.775, 0, 0.27, 0.008, 0.27);
  p.part(pie.crust, food.crust, -0.25, 0.78, 0, 1, 1, 1, turn);
  p.part(pie.cheese, food.cheese, -0.25, 0.78, 0, 1, 1, 1, turn);
  for (let i = 0; i < 9; i++) {
    const a = -(0.12 + (i / 9) * (th - 0.2));
    const r = 0.07 + (i % 3) * 0.05;
    const b = a - turn;
    p.part(UNIT.cyl, M.red, -0.25 + Math.cos(b) * r, 0.798, Math.sin(b) * r, 0.024, 0.006, 0.024);
  }
  const cup = once('soda', () => ({
    c: join([[lathe([[0, 0], [0.03, 0], [0.043, 0.13], [0.046, 0.132], [0.045, 0.138]], 14)]]),
    s: join([[UNIT.cylLow, xf(0.01, 0.16, 0, 0, 0.004, 0.18, 0.004, 0.08, -0.16)]]),
  }));
  for (const [x, z] of [[0.05, 0.27], [0.02, -0.26]]) {
    if (rng() < 0.3) continue;
    p.part(cup.c, M.balloons[Math.floor(rng() * 5)], x, 0.77, z);
    p.part(cup.s, M.cloth, x, 0.77, z);
  }
  p.part(UNIT.box, M.chrome, 0.6, 0.83, -0.12, 0.09, 0.12, 0.13);
  p.part(UNIT.box, M.paper, 0.6, 0.86, -0.12, 0.092, 0.05, 0.1);
}

/** Lustre de vidro colorido, desses de pizzaria. Pendura do teto em y = top. */
export function pendant(batch, M, shade, x, z, y, top) {
  const g = once('pendant', () => ({ s: join([[lathe([[0.05, 0.2], [0.09, 0.19], [0.24, 0.06], [0.27, 0], [0.27, -0.05], [0.262, -0.05], [0.262, 0], [0.23, 0.06], [0.05, 0.17]], 12)]]), rim: join([[lathe([[0.275, -0.06], [0.28, -0.05], [0.28, -0.03], [0.272, -0.02]], 12)], [lathe([[0.24, 0.05], [0.25, 0.06], [0.24, 0.075]], 12)], [UNIT.cyl, xf(0, 0.21, 0, 0, 0.05, 0.04, 0.05)]]) }));
  batch.add(g.s, shade, xf(x, y, z));
  batch.add(g.rim, M.gold, xf(x, y, z));
  batch.add(UNIT.sphere, M.bulbWarm, xf(x, y + 0.03, z, 0, 0.05, 0.06, 0.05));
  batch.add(UNIT.cylLow, M.black, xf(x, (y + 0.22 + top) / 2, z, 0, 0.006, top - y - 0.22, 0.006));
}

/** Vitrola de arco. Devolve { box, front }. */
export function jukebox(batch, M, tubes, x, z, ry) {
  const arc = (r, t, d) => {
    const s = new THREE.Shape();
    s.moveTo(-r, 0);
    s.lineTo(-r, 1.0);
    s.absarc(0, 1.0, r, Math.PI, 0, true);
    s.lineTo(r, 0);
    if (t) {
      s.lineTo(r - t, 0);
      s.lineTo(r - t, 1.0);
      s.absarc(0, 1.0, r - t, 0, Math.PI, false);
      s.lineTo(-r + t, 0);
    }
    return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 18 });
  };
  const g = once('juke', () => ({
    body: join([[arc(0.44, 0, 0.5), xf(0, 0.06, -0.3)]]),
    t1: join([[arc(0.4, 0.05, 0.03), xf(0, 0.08, 0.2)]]),
    t2: join([[arc(0.32, 0.035, 0.03), xf(0, 0.08, 0.2)]]),
    grill: join(Array.from({ length: 7 }, (_, i) => [UNIT.box, xf((i - 3) * 0.075, 0.42, 0.215, 0, 0.02, 0.5, 0.02)])),
  }));
  const p = batch.at(x, 0, z, ry);
  p.part(g.body, M.darkWood, 0, 0, 0);
  p.part(g.t1, tubes[0], 0, 0, 0);
  p.part(g.t2, tubes[1], 0, 0, 0);
  p.part(g.grill, M.chrome, 0, 0, 0);
  p.part(UNIT.box, M.black, 0, 1.12, 0.205, 0.5, 0.3, 0.02);
  for (let i = 0; i < 9; i++) p.part(UNIT.cyl, i === 4 ? M.gold : M.black, (i - 4) * 0.05, 1.12, 0.22, 0.1, 0.006, 0.1, 0, 0, Math.PI / 2 - 0.2);
  p.part(UNIT.box, M.chrome, 0, 0.82, 0.24, 0.56, 0.08, 0.1, 0, 0.5);
  for (let i = 0; i < 10; i++) p.part(UNIT.box, M.balloons[i % 5], (i - 4.5) * 0.05, 0.86, 0.255, 0.035, 0.014, 0.04, 0, 0.5);
  return rotAabb(x, z, 0.92, 0.6, ry);
}

/** Pino torneado (base em y = 0). */
export const bowlingPin = () => once('pin', () => ({
  body: join([[lathe([[0, 0], [0.028, 0], [0.046, 0.06], [0.06, 0.13], [0.05, 0.2], [0.028, 0.255], [0.025, 0.28], [0.032, 0.32], [0.028, 0.355], [0, 0.38]], 14)]]),
  band: join([[lathe([[0.0295, 0.25], [0.0295, 0.262]], 14)], [lathe([[0.027, 0.272], [0.027, 0.284]], 14)]]),
}));

/** Globo de espelhos: gira e joga pontinhos no chão e no teto da sala. */
export function discoBall(ctx, x, z, { half, top }) {
  const { group, level, batch, M } = ctx;
  const g = new THREE.SphereGeometry(0.27, 22, 14).toNonIndexed();
  const col = new Float32Array(g.attributes.position.count * 3);
  const r = mulberry32(3);
  for (let i = 0; i < col.length; i += 9) {
    const v = 0.35 + r() * 0.65;
    for (let k = 0; k < 9; k++) col[i + k] = v * (k % 3 === 2 ? 1.06 : 1);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.55, emissive: 0x18141f });
  const ball = new THREE.Mesh(g, mat);
  ball.position.set(x, top - 0.62, z);
  group.add(ball);
  batch.add(UNIT.cylLow, M.chrome, xf(x, top - 0.18, z, 0, 0.012, 0.36, 0.012));
  ctx.disposables.push(g, mat);
  if (ctx.preview || ctx.game.quality.key === 'low') return;
  const n = 90;
  const dot = new THREE.MeshBasicMaterial({ map: ctx.sprite, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffffff });
  const pts = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), dot, n);
  pts.frustumCulled = false;
  pts.renderOrder = 3;
  group.add(pts);
  ctx.disposables.push(dot);
  const dirs = Array.from({ length: n }, () => ({ a: r() * 6.283, y: (0.25 + r() * 0.75) * (r() < 0.72 ? -1 : 1) }));
  const HUE = [0xff5fc0, 0x5fc8ff, 0xffe07a, 0xb06bff];
  const c = new THREE.Color();
  dirs.forEach((_, i) => pts.setColorAt(i, c.set(HUE[i % 4]).multiplyScalar(0.55)));
  const o = new THREE.Object3D();
  ctx.onUpdate((dt, game) => {
    const T = level.uTime.value;
    ball.rotation.y = T * 0.35;
    pts.visible = (game.player.pos.x - x) ** 2 + (game.player.pos.z - z) ** 2 < 700;
    if (!pts.visible) return;
    dirs.forEach((d, i) => {
      const a = d.a + T * 0.35;
      const h = d.y < 0 ? ball.position.y - 0.075 : top - 0.02 - ball.position.y;
      const k = h / Math.abs(d.y);
      const R = Math.sqrt(Math.max(0, 1 - d.y * d.y)) * k;
      const px = Math.sin(a) * R;
      const pz = Math.cos(a) * R;
      const inside = Math.abs(px) < half[0] - 0.15 && Math.abs(pz) < half[1] - 0.15;
      o.position.set(x + px, d.y < 0 ? 0.075 : top - 0.02, z + pz);
      o.rotation.set(0, a, d.y > 0 ? Math.PI : 0);
      const s = inside ? 0.16 + R * 0.05 : 0.0001;
      o.scale.set(s, 1, s * (1 + R * 0.12));
      o.updateMatrix();
      pts.setMatrixAt(i, o.matrix);
    });
    pts.instanceMatrix.needsUpdate = true;
  });
}

/** Mesa de hóquei a ar. */
export function airHockey(batch, M, neon, x, z, ry) {
  const g = once('hockey', () => ({
    body: join([[new RoundedBoxGeometry(1.2, 0.34, 2.2, 3, 0.1), xf(0, 0.62, 0)], [UNIT.box, xf(0, 0.25, 0.7, 0, 0.7, 0.5, 0.3)], [UNIT.box, xf(0, 0.25, -0.7, 0, 0.7, 0.5, 0.3)]]),
    top: join([[UNIT.box, xf(0, 0.782, 0, 0, 1.02, 0.02, 2.0)]]),
    line: join([[UNIT.box, xf(0, 0.794, 0, 0, 1.0, 0.004, 0.022)], [new THREE.TorusGeometry(0.2, 0.011, 4, 30).rotateX(Math.PI / 2), xf(0, 0.793, 0)], [UNIT.box, xf(0.555, 0.81, 0, 0, 0.02, 0.03, 2.06)], [UNIT.box, xf(-0.555, 0.81, 0, 0, 0.02, 0.03, 2.06)]]),
    mallet: join([[lathe([[0, 0.012], [0.05, 0.01], [0.055, 0.03], [0.02, 0.035], [0.018, 0.075], [0.024, 0.09], [0, 0.1]], 16)]]),
  }));
  const p = batch.at(x, 0, z, ry);
  p.part(g.body, M.black, 0, 0, 0);
  p.part(g.top, M.cloth, 0, 0, 0);
  p.part(g.line, neon, 0, 0, 0);
  p.part(g.mallet, M.red, 0.2, 0.79, 0.7);
  p.part(g.mallet, M.balloons[3], -0.15, 0.79, -0.72);
  p.part(UNIT.cyl, M.red, 0.05, 0.797, -0.2, 0.04, 0.01, 0.04);
  return rotAabb(x, z, 1.2, 2.2, ry);
}

/** Banquinho giratório. */
export function stool(batch, M, x, z, color) {
  const g = once('stool', () => ({ seat: join([[lathe([[0, 0.68], [0.14, 0.68], [0.175, 0.66], [0.18, 0.625], [0.16, 0.6], [0, 0.6]], 20)]]), leg: join([[lathe([[0.17, 0], [0.17, 0.012], [0.05, 0.035], [0.028, 0.07], [0.028, 0.6]], 18)], [new THREE.TorusGeometry(0.13, 0.01, 6, 22).rotateX(Math.PI / 2), xf(0, 0.24, 0)], [lathe([[0.181, 0.618], [0.186, 0.63], [0.181, 0.645]], 20)]]) }));
  batch.add(g.seat, color, xf(x, 0, z));
  batch.add(g.leg, M.chrome, xf(x, 0, z));
  return aabb(x, z, 0.17, 0.17);
}
