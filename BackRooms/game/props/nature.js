// =============================================================================
// game/props/nature.js — Peças de caverna e de roça:
//   crystals · roots · lightShaft · puddles · tent · embers · signBoard
//   barn (telhado holandês) · hayRoll · windpump (cata-vento) · fallenFence · pond
// Geometrias montadas uma vez e reaproveitadas. As que se mexem recebem ctx.
// =============================================================================
import * as THREE from 'three';
import { makeCanvas, ctx2d, mulberry32, toTexture } from '../../engine/textures/util.js';
import { UNIT, xf, aabb } from './core.js';
import { join, fronds } from './mall-props.js';

const cache = new Map();
const once = (id, make) => {
  if (!cache.has(id)) cache.set(id, make());
  return cache.get(id);
};
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tube = (pts, r, seg = 12, rs = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, rs);

// ---------------------------------------------------------------------------
// Caverna
// ---------------------------------------------------------------------------
/** Drusa: prismas de seis lados com ponta, abrindo em leque. */
export function crystals(batch, mat, x, y, z, ry, s, rng, flip = false) {
  const k = Math.floor(rng() * 3);
  const g = once(`gem${k}`, () => {
    const r = mulberry32(60 + k);
    const list = [];
    for (let i = 0; i < 9; i++) {
      const h = i ? 0.28 + r() * 0.5 : 1;
      const w = i ? 0.05 + r() * 0.05 : 0.13;
      const one = new THREE.LatheGeometry([[w * 0.85, 0], [w, h * 0.35], [w * 0.95, h * 0.78], [0, h]].map(([a, b]) => new THREE.Vector2(a, b)), 6).toNonIndexed();
      one.computeVertexNormals(); // faces chapadas
      const a = i * 2.4 + r();
      const lean = i ? 0.35 + r() * 0.55 : r() * 0.12;
      list.push([one, xf(Math.sin(a) * 0.12 * (i ? 1 : 0), -0.05, Math.cos(a) * 0.12 * (i ? 1 : 0), 0, 1, 1, 1, Math.cos(a) * lean, -Math.sin(a) * lean)]);
    }
    return join(list);
  });
  batch.add(g, mat, xf(x, y, z, ry, s, s, s, flip ? Math.PI : 0));
}

/** Raízes que descem do teto. */
export function roots(batch, mat, x, y, z, rng, len = 1.6) {
  const k = Math.floor(rng() * 3);
  const g = once(`root${k}`, () => {
    const r = mulberry32(80 + k);
    const list = [];
    for (let i = 0; i < 9; i++) {
      const a = r() * 6.28;
      const d = 0.1 + r() * 0.45;
      const l = 0.35 + r() * 0.65;
      let px = Math.cos(a) * d;
      let pz = Math.sin(a) * d;
      const pts = [];
      for (let j = 0; j <= 5; j++) {
        pts.push([px, -(j / 5) * l, pz]);
        px += (r() - 0.5) * 0.13;
        pz += (r() - 0.5) * 0.13;
      }
      const t = tube(pts, 0.022, 9, 5);
      const p = t.attributes.position;
      for (let q = 0; q < p.count; q++) {
        // afina para a ponta
        const f = Math.floor(q / 6) / 9;
        const c = pts[Math.min(5, Math.round(f * 5))];
        const w = 1 - f * 0.8;
        p.setX(q, c[0] + (p.getX(q) - c[0]) * w);
        p.setZ(q, c[2] + (p.getZ(q) - c[2]) * w);
      }
      t.computeVertexNormals();
      list.push([t]);
    }
    return join(list);
  });
  batch.add(g, mat, xf(x, y, z, rng() * 6.28, 1, len, 1));
}

/** Facho que entra por um buraco no teto, com poeira subindo. */
export function lightShaft(ctx, x, z, top, color = 0xa8c4d4) {
  const { group, level } = ctx;
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: level.uTime, uCol: { value: new THREE.Color(color) } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vH; void main(){ vH = uv.y; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uCol; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vH;
      float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      void main(){
        float e = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
        vec3 q = vec3(vP.x, vP.y - uTime * 0.05, vP.z) * 14.0;
        vec3 c = floor(q);
        float mote = step(0.985, h(c)) * smoothstep(0.35, 0.0, length(fract(q) - 0.5));
        float a = e * smoothstep(0.0, 0.35, vH) * (0.25 + vH * 0.75);
        gl_FragColor = vec4(uCol * (a * 0.24 + mote * e * 0.5), 1.0);
      }`,
  });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.15, top, 26, 1, true), mat);
  cone.position.set(x, top / 2, z);
  cone.renderOrder = 3;
  // a boca do buraco
  const hole = new THREE.CircleGeometry(0.5, 22);
  const p = hole.attributes.position;
  for (let i = 1; i < p.count; i++) {
    const a = Math.atan2(p.getY(i), p.getX(i));
    const s = 1 + Math.sin(a * 3) * 0.16 + Math.sin(a * 7) * 0.08;
    p.setXY(i, p.getX(i) * s, p.getY(i) * s);
  }
  const sky = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), fog: false });
  const m = new THREE.Mesh(hole, sky);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, top - 0.02, z);
  group.add(cone, m);
  ctx.disposables.push(mat, sky);
  ctx.addFixture({ x, y: top - 0.3, z, ly: top * 0.6, style: 'none', type: 'normal', color, intensityMul: 1.15 });
}

/** Tufo de samambaia. */
export function fern(batch, leaf, x, z, rng, s = 0.6) {
  batch.add(once('fern', () => fronds(91, 20, 0.8, 0.07)), leaf, xf(x, 0, z, rng() * 6.28, s, s, s));
}

/** Poças com a gota que cai do teto e o anel que ela abre. list = [{ x, z, r, top }] */
export function puddles(ctx, list) {
  if (!list.length) return;
  const { group, level } = ctx;
  const mat = new THREE.MeshStandardMaterial({ color: 0x0b0f10, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = level.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPd; varying float vPe;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPe = uv.x; vPd = vec3(position.xz * vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[2].xyz)), fract(instanceMatrix[3].x * 3.7 + instanceMatrix[3].z * 1.3));');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying vec3 vPd; varying float vPe;').replace('#include <map_fragment>', 'diffuseColor.a *= smoothstep(0.0, 0.28, vPe) * (0.62 + 0.38 * pow(1.0 - abs(normalize(vViewPosition).y), 2.0));').replace('#include <normal_fragment_maps>', `
      float pr = length(vPd.xy);
      float ph = fract(uTime * 0.3 + vPd.z) * 1.5;
      float ring = sin((pr - ph) * 42.0) * exp(-abs(pr - ph) * 10.0) * exp(-ph * 1.8);
      vec3 wn = normalize(vec3(vPd.x / max(pr, 0.01) * ring * 0.55, 1.0, vPd.y / max(pr, 0.01) * ring * 0.55));
      normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);`);
  };
  const g = new THREE.CircleGeometry(1, 34).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 1; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const s = 0.86 + Math.sin(a * 2 + 1) * 0.12 + Math.sin(a * 5) * 0.07 + Math.sin(a * 9 + 2) * 0.03;
    p.setXYZ(i, p.getX(i) * s, 0, p.getZ(i) * s);
  }
  // uv.x vira a distância da beirada (0 na borda): a água some na pedra em vez de terminar num corte
  for (let i = 0; i < p.count; i++) g.attributes.uv.setX(i, i ? 0 : 1);
  const m = new THREE.InstancedMesh(g, mat, list.length);
  const drop = new THREE.InstancedMesh(UNIT.sphere, ctx.M.chrome, list.length);
  const o = new THREE.Object3D();
  list.forEach((q, i) => {
    o.position.set(q.x, 0.012, q.z);
    o.rotation.set(0, 0, 0);
    o.scale.set(q.r, 1, q.r * (0.7 + (i % 4) * 0.1));
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  });
  m.computeBoundingSphere();
  drop.frustumCulled = false;
  drop.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(m, drop);
  ctx.disposables.push(mat);
  ctx.onUpdate((dt, game) => {
    const T = level.uTime.value;
    const c = game.player.pos;
    let n = 0;
    for (const q of list) {
      if ((q.x - c.x) ** 2 + (q.z - c.z) ** 2 > 200) continue;
      const f = (((T * 0.3 + ((((q.x * 3.7 + q.z * 1.3) % 1) + 1) % 1)) % 1) + 1) % 1;
      const left = (1 - f) / 0.3; // segundos até a gota bater
      const y = 4.9 * (0.75 * 0.75 - (0.75 - left) ** 2) * (left < 0.75 ? 1 : 0);
      if (left > 0.75 || y > q.top) continue;
      o.position.set(q.x, Math.max(0.02, y), q.z);
      o.scale.set(0.009, 0.03, 0.009);
      o.updateMatrix();
      drop.setMatrixAt(n++, o.matrix);
    }
    drop.count = n;
    drop.instanceMatrix.needsUpdate = true;
  });
}

/** Barraca de lona em A, com a porta aberta para +Z. */
export function tent(batch, M, mat, x, z, ry) {
  const g = once('tent', () => {
    const list = [];
    for (const s of [-1, 1]) for (const f of [1, -1]) {
      const pl = new THREE.PlaneGeometry(1, 1, 8, 6);
      const p = pl.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) + 0.5; // comprimento
        const v = p.getY(i) + 0.5; // 0 chão, 1 cumeeira
        const sag = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.09 + Math.sin(u * Math.PI) * v * 0.05;
        p.setXYZ(i, s * (0.78 * (1 - v)) - s * sag * 0.6, 1.2 * v - sag, (u - 0.5) * 2.1);
      }
      if ((s > 0) !== (f > 0)) {
        const ix = pl.index.array;
        for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
      }
      pl.computeVertexNormals();
      list.push([pl]);
    }
    const back = new THREE.Shape();
    back.moveTo(-0.78, 0);
    back.lineTo(0.78, 0);
    back.lineTo(0, 1.2);
    list.push([new THREE.ExtrudeGeometry(back, { depth: 0.01, bevelEnabled: false }), xf(0, 0, -1.02)]);
    // a aba da porta, jogada de lado
    list.push([new THREE.BoxGeometry(0.02, 0.85, 0.34), xf(0.42, 0.45, 1.08, 0.3, 1, 1, 1, 0, 0.55)]);
    return join(list);
  });
  const m = xf(x, 0, z, ry);
  batch.add(g, mat, m);
  const p = batch.at(x, 0, z, ry);
  for (const e of [-1, 1]) p.part(UNIT.cyl, M.darkMetal, 0, 0.62, e * 1.0, 0.014, 1.25, 0.014);
  for (const e of [-1, 1]) for (const s of [-1, 1]) {
    p.part(UNIT.cylLow, M.string, s * 0.55, 0.6, e * 1.32, 0.005, 1.55, 0.005, 0, e * -0.55, s * 0.78);
  }
  p.part(UNIT.box, M.green, 0, 0.05, -0.05, 0.62, 0.09, 1.75); // saco de dormir
  p.part(UNIT.box, M.cloth, 0, 0.12, -0.72, 0.42, 0.1, 0.26);
  return aabb(x, z, 0.85, 0.85);
}

/** Fogueira que virou brasa. Devolve o material da brasa para quem quiser fazer pulsar. */
export function embers(batch, M, stone, x, z, rng, hot) {
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283;
    batch.add(UNIT.sphere, stone, xf(x + Math.cos(a) * 0.36, 0.05, z + Math.sin(a) * 0.36, a, 0.1 + rng() * 0.04, 0.08 + rng() * 0.03, 0.09));
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3 + rng();
    batch.add(UNIT.cyl, M.black, xf(x + Math.cos(a) * 0.08, 0.1 + i * 0.012, z + Math.sin(a) * 0.08, a, 0.034, 0.52, 0.034, 0, 1.25));
  }
  for (let i = 0; i < 16; i++) batch.add(UNIT.sphere, hot, xf(x + (rng() - 0.5) * 0.36, 0.035 + rng() * 0.05, z + (rng() - 0.5) * 0.36, rng() * 6, 0.02 + rng() * 0.03, 0.016, 0.03));
}

/** Tábua pintada à mão num poste. */
export function signBoard(ctx, x, z, ry, lines, { w = 1.1, h = 0.5, y = 1.35 } = {}) {
  const { batch, M, group } = ctx;
  const c = makeCanvas(384, 176);
  const k = ctx2d(c);
  k.fillStyle = '#6d5638';
  k.fillRect(0, 0, 384, 176);
  const r = mulberry32(lines.length * 77 + 5);
  for (let i = 0; i < 70; i++) {
    k.strokeStyle = `rgba(30,20,10,${0.08 + r() * 0.2})`;
    k.lineWidth = 1 + r() * 2;
    const yy = r() * 176;
    k.beginPath();
    k.moveTo(0, yy);
    k.bezierCurveTo(120, yy + r() * 8 - 4, 260, yy + r() * 8 - 4, 384, yy);
    k.stroke();
  }
  for (const yy of [58, 118]) (k.fillStyle = '#1d140b'), k.fillRect(0, yy, 384, 3);
  k.fillStyle = '#efe2c4';
  k.textAlign = 'center';
  lines.forEach((t, i) => {
    k.font = `700 ${i ? 30 : 46}px "Comic Sans MS", "Segoe Print", cursive`;
    k.save();
    k.translate(192, 56 + i * 46);
    k.rotate((r() - 0.5) * 0.05);
    k.fillText(t, 0, 0, 350);
    k.restore();
  });
  const tex = toTexture(c, { srgb: true });
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 });
  ctx.disposables.push(tex, mat);
  const m = new THREE.Mesh(UNIT.box, [M.darkWood, M.darkWood, M.darkWood, M.darkWood, mat, mat]);
  m.scale.set(w, h, 0.045);
  m.position.set(x, y, z);
  m.rotation.set(0, ry, (r() - 0.5) * 0.08);
  m.castShadow = true;
  group.add(m);
  batch.add(UNIT.cyl, M.darkWood, xf(x - Math.sin(ry) * 0.05, y / 2 + 0.1, z - Math.cos(ry) * 0.05, 0, 0.04, y + 0.2, 0.04));
}

// ---------------------------------------------------------------------------
// Roça
// ---------------------------------------------------------------------------
function boardTexture() {
  const c = makeCanvas(256, 256);
  const k = ctx2d(c);
  const r = mulberry32(321);
  for (let i = 0; i < 6; i++) {
    const s = 0.8 + r() * 0.35;
    k.fillStyle = `rgb(${128 * s | 0},${46 * s | 0},${34 * s | 0})`;
    k.fillRect((i * 256) / 6, 0, 43, 256);
    for (let j = 0; j < 26; j++) {
      k.strokeStyle = r() < 0.3 ? `rgba(170,140,115,${r() * 0.35})` : `rgba(40,12,8,${r() * 0.35})`;
      k.lineWidth = 0.6 + r() * 1.8;
      const x = (i * 256) / 6 + r() * 42;
      const y = r() * 256;
      k.beginPath();
      k.moveTo(x, y);
      k.lineTo(x + (r() - 0.5) * 3, y + 20 + r() * 90);
      k.stroke();
    }
    k.fillStyle = '#180806';
    k.fillRect((i * 256) / 6, 0, 2.4, 256);
  }
  return toTexture(c, { srgb: true });
}

function strawTexture(spiral) {
  const c = makeCanvas(256, 256);
  const k = ctx2d(c);
  const r = mulberry32(spiral ? 71 : 70);
  k.fillStyle = '#8f7234';
  k.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const s = 0.7 + r() * 0.55;
    k.strokeStyle = `rgba(${206 * s | 0},${168 * s | 0},${88 * s | 0},0.75)`;
    k.lineWidth = 0.7 + r() * 1.3;
    k.beginPath();
    if (spiral) {
      const q = Math.sqrt(r()) * 126;
      const a = r() * 6.28;
      k.arc(128, 128, q, a, a + 0.12 + 9 / (q + 8));
    } else {
      const x = r() * 256;
      const y = r() * 256;
      k.moveTo(x, y);
      k.lineTo(x + (r() - 0.5) * 9, y + 10 + r() * 26);
    }
    k.stroke();
  }
  if (spiral) {
    k.strokeStyle = 'rgba(70,50,18,0.75)';
    k.lineWidth = 2.4;
    k.beginPath();
    for (let a = 0; a < 6.283 * 7; a += 0.1) k[a ? 'lineTo' : 'moveTo'](128 + Math.cos(a) * a * 2.8, 128 + Math.sin(a) * a * 2.8);
    k.stroke();
  }
  return toTexture(c, { srgb: true });
}

/** Materiais da roça, um jogo por nível. */
export function farmMaterials(ctx) {
  const maps = [boardTexture(), strawTexture(false), strawTexture(true)];
  const F = {
    board: new THREE.MeshStandardMaterial({ map: maps[0], roughness: 0.95 }),
    straw: new THREE.MeshStandardMaterial({ map: maps[1], roughness: 1 }),
    curl: new THREE.MeshStandardMaterial({ map: maps[2], roughness: 1 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xc9c2b2, roughness: 0.9 }),
  };
  ctx.disposables.push(...maps, ...Object.values(F));
  return F;
}

/** Fardo redondo deitado. */
export function hayRoll(batch, F, x, z, ry, s = 1) {
  const g = once('roll', () => ({
    side: join([[new THREE.CylinderGeometry(0.72, 0.72, 1.25, 30, 1, true), xf(0, 0.7, 0, 0, 1, 1, 1, 0, Math.PI / 2)]]),
    caps: join([[new THREE.CircleGeometry(0.72, 30), xf(0.625, 0.7, 0, Math.PI / 2)], [new THREE.CircleGeometry(0.72, 30), xf(-0.625, 0.7, 0, -Math.PI / 2)]]),
  }));
  batch.add(g.side, F.straw, xf(x, 0, z, ry, s, s, s));
  batch.add(g.caps, F.curl, xf(x, 0, z, ry, s, s, s));
  return aabb(x, z, 0.72 * s, 0.72 * s);
}

/** Celeiro de telhado holandês, aberto para +Z. Medidas em metros. */
export function barn(p, M, F, { w = 5.2, d = 5.6, h = 2.7 } = {}) {
  const prof = [[-w / 2, h], [-w * 0.34, h + 1.35], [0, h + 2.05], [w * 0.34, h + 1.35], [w / 2, h]];
  const face = (hole) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    prof.forEach(([x, y]) => s.lineTo(x, y));
    s.lineTo(w / 2, 0);
    if (hole) {
      s.lineTo(1.5, 0);
      s.lineTo(1.5, 2.35);
      s.lineTo(-1.5, 2.35);
      s.lineTo(-1.5, 0);
    }
    return join([[new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false })]]);
  };
  const side = () => {
    const s = new THREE.Shape();
    s.moveTo(-d / 2, 0);
    s.lineTo(-d / 2, h);
    s.lineTo(d / 2, h);
    s.lineTo(d / 2, 0);
    return join([[new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false })]]);
  };
  const g = once(`barn${w}${d}${h}`, () => ({ front: face(true), back: face(false), side: side() }));
  const B = UNIT.box;
  p.part(g.front, F.board, 0, 0, d / 2 - 0.07);
  p.part(g.back, F.board, 0, 0, -d / 2);
  for (const s of [-1, 1]) p.part(g.side, F.board, s * (w / 2) - 0.035, 0, 0, 1, 1, 1, Math.PI / 2);
  // telhado: quatro águas de tábua, com o beiral passando
  for (let i = 0; i < 4; i++) {
    const [ax, ay] = prof[i];
    const [bx, by] = prof[i + 1];
    const a = Math.atan2(by - ay, bx - ax);
    const L = Math.hypot(bx - ax, by - ay) + (i === 0 || i === 3 ? 0.35 : 0.06);
    const sh = i === 0 ? -0.15 : i === 3 ? 0.15 : 0;
    const cx = (ax + bx) / 2 + Math.cos(a) * sh;
    const cy = (ay + by) / 2 + Math.sin(a) * sh;
    p.part(B, M.roof, cx, cy + 0.06, 0, L, 0.09, d + 0.8, 0, 0, a);
    for (let k = 1; k < 5; k++) p.part(B, M.roof, cx + Math.cos(a) * L * (k / 5 - 0.5), cy + 0.115 + Math.sin(a) * L * (k / 5 - 0.5), 0, 0.09, 0.04, d + 0.82, 0, 0, a);
    for (const e of [-1, 1]) p.part(B, F.trim, cx, cy, e * (d / 2 + 0.38), L, 0.17, 0.05, 0, 0, a);
  }
  p.part(B, M.roof, 0, h + 2.14, 0, 0.3, 0.09, d + 0.82);
  // molduras, porta de correr em X, janela do palheiro, viga com roldana
  for (const s of [-1, 1]) {
    p.part(B, F.trim, s * 1.56, 1.2, d / 2 + 0.02, 0.13, 2.4, 0.06);
    p.part(B, F.trim, s * (w / 2 - 0.05), h / 2, d / 2 + 0.02, 0.13, h, 0.06);
    const dx = s * 1.98;
    p.part(B, F.trim, dx, 0.22, d / 2 + 0.09, 1.0, 0.11, 0.05);
    p.part(B, F.trim, dx, 2.18, d / 2 + 0.09, 1.0, 0.11, 0.05);
    for (const e of [-1, 1]) {
      p.part(B, F.trim, dx + e * 0.46, 1.2, d / 2 + 0.09, 0.1, 2.05, 0.05);
      p.part(B, F.trim, dx, 1.2, d / 2 + 0.085, 0.09, 2.14, 0.04, 0, 0, e * 0.42);
    }
  }
  p.part(B, F.trim, 0, 2.42, d / 2 + 0.02, 3.25, 0.14, 0.06);
  p.part(B, M.darkMetal, 0, 2.36, d / 2 + 0.12, w, 0.05, 0.04);
  p.part(B, M.black, 0, h + 0.85, d / 2 + 0.005, 0.85, 0.85, 0.02);
  for (const s of [-1, 1]) {
    p.part(B, F.trim, s * 0.45, h + 0.85, d / 2 + 0.03, 0.08, 0.98, 0.04);
    p.part(B, F.trim, 0, h + 0.85 + s * 0.45, d / 2 + 0.03, 0.98, 0.08, 0.04);
  }
  p.part(B, M.darkWood, 0, h + 1.62, d / 2 + 0.35, 0.13, 0.15, 1);
  p.part(UNIT.torus, M.rust, 0, h + 1.44, d / 2 + 0.72, 0.09, 0.09, 0.3, Math.PI / 2);
  p.part(UNIT.cylLow, M.string, 0.09, h + 0.75, d / 2 + 0.72, 0.012, 1.35, 0.012);
  // por dentro: tesouras, mezanino com feno, escada
  for (const z of [-d * 0.25, d * 0.2]) {
    p.part(B, M.darkWood, 0, h - 0.05, z, w - 0.1, 0.16, 0.14);
    for (const s of [-1, 1]) p.part(B, M.darkWood, s * (w / 2 - 0.12), h / 2, z, 0.14, h, 0.14);
  }
  p.part(B, M.wood, 0, h + 0.06, -d / 2 + 0.95, w - 0.15, 0.06, 1.8);
  for (const s of [-1, 1]) p.part(B, M.chairWood, w / 2 - 0.55 + s * 0.2, h / 2 + 0.2, -d / 2 + 2.0, 0.05, h + 0.4, 0.07, 0, -0.12);
  for (let i = 0; i < 8; i++) p.part(UNIT.cylLow, M.chairWood, w / 2 - 0.55, 0.25 + i * 0.34, -d / 2 + 2.14 - i * 0.041, 0.018, 0.42, 0.018, 0, 0, Math.PI / 2);
}

/** Cata-vento de fazenda. Roda e reclama. */
export function windpump(ctx, x, z) {
  const { batch, M, group, level } = ctx;
  const H = 8.2;
  const legs = once('pump', () => {
    const list = [];
    const at = (s, t, y) => {
      const k = 1.05 - (y / H) * 0.88;
      return V(s * k, y, t * k);
    };
    const rod = (a, b, r) => list.push([new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, r, 5)]);
    const C = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
    C.forEach(([s, t], i) => {
      const [u, v] = C[(i + 1) % 4];
      rod(at(s, t, 0), at(s, t, H), 0.035);
      for (let k = 0; k < 4; k++) {
        const y0 = (k * H) / 4;
        const y1 = ((k + 1) * H) / 4;
        rod(at(s, t, y1), at(u, v, y1), 0.018);
        rod(at(s, t, y0), at(u, v, y1), 0.012);
        rod(at(u, v, y0), at(s, t, y1), 0.012);
      }
    });
    return join(list);
  });
  batch.add(legs, M.rust, xf(x, 0, z));
  batch.add(UNIT.box, M.wood, xf(x, H, z, 0, 0.7, 0.05, 0.7));
  // bebedouro redondo embaixo
  batch.add(once('trough', () => join([[new THREE.LatheGeometry([[0.85, 0], [0.9, 0], [0.9, 0.55], [0.84, 0.55], [0.84, 0.05], [0, 0.05]].map(([a, b]) => new THREE.Vector2(a, b)), 26)]])), M.metal, xf(x + 1.9, 0, z));
  const rotor = once('rotor', () => {
    const list = [];
    for (let i = 0; i < 16; i++) {
      const b = new THREE.BoxGeometry(0.3, 0.86, 0.012);
      const p = b.attributes.position;
      for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) p.setX(k, p.getX(k) * 0.42);
      list.push([b, new THREE.Matrix4().makeRotationZ((i / 16) * 6.283).multiply(xf(0, 0.82, 0, 0.5))]);
    }
    for (const r of [0.45, 1.05]) list.push([UNIT.torus, xf(0, 0, 0, 0, r, r, 0.14)]);
    list.push([UNIT.cyl, xf(0, 0, 0, 0, 0.09, 0.2, 0.09, Math.PI / 2)]);
    return join(list);
  });
  const head = new THREE.Group();
  const wheel = new THREE.Mesh(rotor, M.metal);
  wheel.position.z = 0.42;
  const vane = new THREE.Mesh(UNIT.box, M.red);
  vane.scale.set(0.02, 0.62, 0.9);
  vane.position.z = -1.35;
  const arm = new THREE.Mesh(UNIT.box, M.rust);
  arm.scale.set(0.05, 0.05, 1.9);
  arm.position.z = -0.5;
  head.add(wheel, vane, arm);
  head.position.set(x, H + 0.35, z);
  wheel.castShadow = true;
  group.add(head);
  ctx.addBox({ ...aabb(x, z, 1.02, 1.02) }, { sight: false });
  ctx.addBox({ ...aabb(x + 1.9, z, 0.85, 0.85), top: 0.55 }, { sight: false });
  let a = 0;
  let creak = 2;
  ctx.onUpdate((dt, game) => {
    const T = level.uTime.value;
    const v = 0.9 + Math.sin(T * 0.13) * 0.6 + Math.sin(T * 0.37) * 0.3;
    a += v * dt;
    wheel.rotation.z = -a;
    head.rotation.y = 0.6 + Math.sin(T * 0.08) * 0.5;
    creak -= dt * v;
    if (creak < 0) {
      creak = 3.4;
      if (head.position.distanceTo(game.player.pos) < 34) game.audio.ready && game.audio._hit('creak', game.audio._out({ x, y: 5, z }, 5), 0.35);
    }
  });
}

/** Trecho de cerca caída: mourões tortos e o arame solto entre eles (não bloqueia). */
export function fallenFence(batch, M, x, z, ry, n, rng) {
  const c = Math.cos(ry);
  const s = -Math.sin(ry);
  let prev = null;
  for (let i = 0; i < n; i++) {
    const px = x + c * i * 2.2;
    const pz = z + s * i * 2.2;
    const lx = (rng() - 0.5) * 0.34;
    const lz = (rng() - 0.5) * 0.34;
    const h = 1.05 + rng() * 0.25;
    batch.add(UNIT.cyl, M.darkWood, xf(px, h / 2 - 0.08, pz, rng() * 3, 0.055, h, 0.055, lx, lz));
    const top = [px - lz * h * 0.8, h * 0.82, pz + lx * h * 0.8];
    if (prev && rng() < 0.75) {
      const down = rng() < 0.5;
      const mid = [(prev[0] + top[0]) / 2, down ? 0.06 : 0.5, (prev[2] + top[2]) / 2 + (rng() - 0.5) * 0.3];
      const g = tube([prev, mid, top], 0.008, 10, 4);
      batch.add(g, M.rust, xf(0, 0, 0));
    }
    prev = top;
  }
}

/** Lagoa: espelha o céu (a cor da neblina, que acompanha a hora) e escurece embaixo de você. */
export function pondMaterial(ctx) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -1 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = ctx.level.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uTime; varying vec3 vWP;
        float ph(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float pn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(ph(i), ph(i+vec2(1,0)), f.x), mix(ph(i+vec2(0,1)), ph(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `
        vec3 pv = normalize(vWP - cameraPosition);
        float w = pn(vWP.xz * vec2(2.0, 5.0) + uTime * vec2(0.12, 0.35)) + pn(vWP.zx * 6.0 - uTime * 0.3) * 0.5 - 0.75;
        float fr = 0.06 + 0.94 * pow(1.0 - clamp(-pv.y + w * 0.07, 0.0, 1.0), 3.0);
        #ifdef USE_FOG
        vec3 skyC = fogColor;
        #else
        vec3 skyC = vec3(0.45, 0.46, 0.4); // prévia do catálogo: sem neblina
        #endif
        diffuseColor.rgb = mix(skyC * vec3(0.16, 0.15, 0.1), skyC * (0.92 + w * 0.1), fr);`);
  };
  mat.customProgramCacheKey = () => 'pond';
  ctx.disposables.push(mat);
  return mat;
}

/** Taboas e pedras na beira da lagoa. */
export function reeds(batch, M, green, stone, x, z, r, rng) {
  const g = once('reed', () => {
    const q = mulberry32(44);
    const stem = [];
    const head = [];
    for (let i = 0; i < 9; i++) {
      const px = (q() - 0.5) * 0.5;
      const pz = (q() - 0.5) * 0.5;
      const h = 0.8 + q() * 0.7;
      const l = (q() - 0.5) * 0.3;
      stem.push([tube([[px, 0, pz], [px + l * 0.3, h * 0.6, pz], [px + l, h, pz + l * 0.4]], 0.009, 5, 4)]);
      if (i % 2) head.push([new THREE.CapsuleGeometry(0.022, 0.15, 3, 7), xf(px + l * 0.95, h - 0.04, pz + l * 0.38, 0, 1, 1, 1, 0, -l * 0.6)]);
    }
    return { stem: join(stem), head: join(head) };
  });
  for (let i = 0; i < 11; i++) {
    const a = rng() * 6.283;
    const m = xf(x + Math.cos(a) * r * (0.92 + rng() * 0.2), 0, z + Math.sin(a) * r * (0.92 + rng() * 0.2), rng() * 6);
    batch.add(g.stem, green, m);
    batch.add(g.head, M.darkWood, m);
  }
  for (let i = 0; i < 9; i++) {
    const a = rng() * 6.283;
    const s = 0.1 + rng() * 0.2;
    batch.add(once('rock', () => join([[new THREE.IcosahedronGeometry(1, 1)]])), stone, xf(x + Math.cos(a) * r * 1.05, s * 0.2, z + Math.sin(a) * r * 1.05, rng() * 6, s * 1.3, s * 0.7, s));
  }
}
