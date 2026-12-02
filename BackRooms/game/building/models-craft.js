// =============================================================================
// game/building/models-craft.js — Modelos das peças de pedra, ferro e ofícios:
//   parede de pedra, piso de pedra, barricada de pedras, portão de ferro,
//   parede blindada, estacas de ferro, alarme de latas, fogueira, forja,
//   bancada de trabalho, gerador a diesel e holofote.
// Blocos repetidos são mesclados numa geometria só (poucas chamadas de desenho).
// ctx = { group, box, cyl, M, G, H } (ver pieces.js). Retorna as partes animadas.
// =============================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createSurface } from '../../engine/textures/index.js';

let C = null;
function mats() {
  if (C) return C;
  const keep = (m) => ((m.userData.keep = true), m);
  const tex = (kind, opts, seed, rep = [1, 1]) => {
    const t = createSurface(kind, opts, 256, seed, 4);
    for (const k of Object.values(t)) k.repeat.set(...rep);
    return t;
  };
  const stone = tex('concrete', { base: '#807c74', forms: false }, 51);
  const steel = tex('metal', { base: '#60666c' }, 52);
  C = {
    stone: keep(new THREE.MeshStandardMaterial({ map: stone.map, normalMap: stone.normalMap, roughnessMap: stone.roughnessMap, color: 0xd8d4cc, roughness: 1 })),
    stoneDark: keep(new THREE.MeshStandardMaterial({ map: stone.map, normalMap: stone.normalMap, color: 0x8f8a80, roughness: 1 })),
    mortar: keep(new THREE.MeshStandardMaterial({ color: 0x4e4a44, roughness: 1 })),
    steel: keep(new THREE.MeshStandardMaterial({ map: steel.map, normalMap: steel.normalMap, roughnessMap: steel.roughnessMap, color: 0xb8bec4, metalness: 0.75, roughness: 1 })),
    iron: keep(new THREE.MeshStandardMaterial({ color: 0x4a4f55, roughness: 0.45, metalness: 0.85 })),
    rust: keep(new THREE.MeshStandardMaterial({ color: 0x6e3f24, roughness: 0.85, metalness: 0.35 })),
    log: keep(new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 0.9 })),
    ash: keep(new THREE.MeshStandardMaterial({ color: 0x2a2826, roughness: 1 })),
    ember: keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.6, 0.12) })),
    mouth: keep(new THREE.MeshBasicMaterial({ color: 0x0a0604 })),
    can: keep(new THREE.MeshStandardMaterial({ color: 0xb8bcc0, roughness: 0.3, metalness: 0.9 })),
    rope: keep(new THREE.MeshStandardMaterial({ color: 0xd6c79a, roughness: 0.95 })),
    red: keep(new THREE.MeshStandardMaterial({ color: 0xa8241a, roughness: 0.45, metalness: 0.3 })),
    yellow: keep(new THREE.MeshStandardMaterial({ color: 0xd8b21a, roughness: 0.5, metalness: 0.2 })),
    black: keep(new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.7 })),
    lensOff: keep(new THREE.MeshStandardMaterial({ color: 0xcfd6dc, roughness: 0.1, metalness: 0.2 })),
    lensOn: keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.8, 3.2) })),
  };
  return C;
}
export const craftMats = mats;

/** Junta caixas/geometrias transformadas numa malha só. */
function merged(list, mat, parent) {
  const geo = mergeGeometries(list, false);
  list.forEach((g) => g.dispose());
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const boxG = (w, h, d, x, y, z, ry = 0, rz = 0, rx = 0) => new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z);
const rockG = (r, x, y, z, rng, sy = 0.7) => {
  const g = new THREE.IcosahedronGeometry(r, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const n = 0.8 + rng() * 0.35;
    p.setXYZ(i, p.getX(i) * n, p.getY(i) * n * sy, p.getZ(i) * n);
  }
  g.computeVertexNormals();
  return g.translate(x, y, z);
};
function rngOf(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export const CRAFT_MODELS = {
  stonewall({ group, G, H }) {
    const X = mats();
    const rng = rngOf(7 + Math.round(G * 100));
    const h = Math.min(2.7, H);
    const rows = Math.round(h / 0.27);
    const rh = h / rows;
    const blocks = [];
    for (let r = 0; r < rows; r++) {
      let x = -G / 2 + (r % 2 ? 0 : -0.18);
      while (x < G / 2) {
        const len = 0.32 + rng() * 0.22;
        const a = Math.max(-G / 2, x);
        const b = Math.min(G / 2, x + len);
        if (b - a > 0.05) blocks.push(boxG(b - a - 0.025, rh - 0.025, 0.3 + rng() * 0.04, (a + b) / 2, r * rh + rh / 2, (rng() - 0.5) * 0.02));
        x += len;
      }
    }
    merged(blocks, X.stone, group);
    merged([boxG(G - 0.02, h - 0.02, 0.26, 0, h / 2, 0)], X.mortar, group);
    return {};
  },
  stonefloor({ group, G }) {
    const X = mats();
    const rng = rngOf(11);
    const n = 3;
    const s = (G - 0.02) / n;
    const tiles = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) tiles.push(boxG(s - 0.03, 0.05 + rng() * 0.015, s - 0.03, -G / 2 + s * (i + 0.5), 0.028, -G / 2 + s * (j + 0.5), (rng() - 0.5) * 0.06));
    merged(tiles, X.stone, group);
    merged([boxG(G - 0.03, 0.03, G - 0.03, 0, 0.015, 0)], X.mortar, group);
    return {};
  },
  barricade({ group, G }) {
    const X = mats();
    const rng = rngOf(23);
    const rocks = [];
    for (let i = 0; i < 16; i++) {
      const x = -G / 2 + 0.15 + rng() * (G - 0.3);
      const layer = i < 8 ? 0 : i < 13 ? 1 : 2;
      rocks.push(rockG(0.17 + rng() * 0.08, x, 0.14 + layer * 0.27, (rng() - 0.5) * 0.25, rng));
    }
    merged(rocks.slice(0, 10), X.stone, group);
    merged(rocks.slice(10), X.stoneDark, group);
    return {};
  },
  irongate({ group, G, H }) {
    const X = mats();
    const h = Math.min(2.3, H);
    const leaves = [];
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set((s * G) / 2, 0, 0);
      group.add(pivot);
      const w = G / 2 - 0.03;
      const bars = [boxG(0.07, h, 0.07, -s * 0.035, h / 2, 0), boxG(0.06, h, 0.06, -s * (w - 0.03), h / 2, 0)];
      for (const y of [0.12, h / 2, h - 0.1]) bars.push(boxG(w, 0.06, 0.05, (-s * w) / 2, y, 0));
      for (let k = 1; k < 6; k++) bars.push(new THREE.CylinderGeometry(0.016, 0.016, h - 0.1, 8).translate(-s * (k * w) / 6, h / 2, 0));
      for (let k = 1; k < 6; k++) bars.push(new THREE.ConeGeometry(0.03, 0.12, 6).translate(-s * (k * w) / 6, h + 0.0, 0));
      merged(bars, X.iron, pivot);
      leaves.push({ pivot, s });
    }
    return { leaves };
  },
  armorwall({ group, G, H }) {
    const X = mats();
    const h = Math.min(2.8, H);
    merged([boxG(G, h, 0.16, 0, h / 2, 0)], X.steel, group);
    const ribs = [];
    for (const y of [0.25, h / 2, h - 0.25]) ribs.push(boxG(G, 0.1, 0.2, 0, y, 0));
    for (const x of [-G / 2 + 0.05, G / 2 - 0.05]) ribs.push(boxG(0.1, h, 0.2, x, h / 2, 0));
    for (let i = 0; i < 6; i++) for (const z of [-0.105, 0.105]) for (const y of [0.25, h - 0.25]) ribs.push(new THREE.SphereGeometry(0.018, 6, 4).translate(-G / 2 + 0.15 + (i * (G - 0.3)) / 5, y, z));
    merged(ribs, X.iron, group);
    // faixas de perigo
    const stripe = [];
    for (let i = 0; i < 5; i++) stripe.push(boxG(0.12, 0.3, 0.005, -G / 2 + 0.25 + i * ((G - 0.5) / 4), 0.6, 0.083, 0, 0.6));
    merged(stripe, X.yellow, group);
    return {};
  },
  spikes({ group, G }) {
    const X = mats();
    const frame = [];
    for (const z of [-0.35, 0, 0.35]) frame.push(boxG(G * 0.8, 0.08, 0.08, 0, 0.04, z));
    merged(frame, X.log, group);
    const sp = [];
    for (let i = 0; i < 5; i++) {
      for (const z of [-0.35, 0, 0.35]) {
        const x = -G * 0.35 + (i * G * 0.7) / 4;
        sp.push(new THREE.ConeGeometry(0.03, 0.55, 6).rotateZ((i % 2 ? 0.35 : -0.35)).rotateX(z * 0.8).translate(x, 0.3, z));
      }
    }
    merged(sp, X.rust, group);
    return {};
  },
  alarm({ group, G }) {
    const X = mats();
    const posts = [];
    for (const s of [-1, 1]) posts.push(new THREE.CylinderGeometry(0.025, 0.03, 0.6, 8).translate((s * G) / 2.4, 0.3, 0));
    merged(posts, X.log, group);
    merged([new THREE.CylinderGeometry(0.006, 0.006, (G / 2.4) * 2, 6).rotateZ(Math.PI / 2).translate(0, 0.5, 0)], X.rope, group);
    const cans = [];
    for (let i = 0; i < 5; i++) {
      const pivot = new THREE.Group();
      pivot.position.set(-G / 3 + (i * G * 0.67) / 4, 0.5, 0);
      group.add(pivot);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 12), X.can);
      c.position.y = -0.12;
      c.castShadow = true;
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.08, 4), X.rope);
      str.position.y = -0.04;
      pivot.add(c, str);
      cans.push(pivot);
    }
    return { cans };
  },
  campfire({ group }) {
    const X = mats();
    const rng = rngOf(31);
    const ring = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ring.push(rockG(0.1 + rng() * 0.04, Math.cos(a) * 0.42, 0.06, Math.sin(a) * 0.42, rng, 0.75));
    }
    merged(ring, X.stone, group);
    const logs = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      logs.push(new THREE.CylinderGeometry(0.045, 0.05, 0.6, 8).rotateZ(1.1).rotateY(a).translate(Math.cos(a) * 0.1, 0.16, Math.sin(a) * 0.1));
    }
    merged(logs, X.log, group);
    merged([new THREE.CylinderGeometry(0.34, 0.36, 0.03, 20).translate(0, 0.015, 0)], X.ash, group);
    const embers = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), X.ember);
    embers.scale.y = 0.35;
    embers.position.y = 0.03;
    group.add(embers);
    return { embers, fireAt: new THREE.Vector3(0, 0.1, 0) };
  },
  forge({ group }) {
    const X = mats();
    const rng = rngOf(41);
    const base = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) base.push(boxG(0.28, 0.2, 0.9, -0.42 + i * 0.28, 0.1 + r * 0.2, -0.05, 0, (rng() - 0.5) * 0.03));
    merged(base, X.stone, group);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), X.stoneDark);
    dome.scale.set(1.05, 0.8, 0.9);
    dome.position.set(0, 0.6, -0.05);
    dome.castShadow = true;
    group.add(dome);
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20, 0, Math.PI), X.mouth);
    mouth.position.set(0, 0.62, 0.38);
    group.add(mouth);
    merged([new THREE.CylinderGeometry(0.09, 0.11, 0.9, 12).translate(0.22, 1.3, -0.2)], X.rust, group);
    // bigorna ao lado
    const anvil = [boxG(0.14, 0.4, 0.14, 0.75, 0.2, 0.35), boxG(0.3, 0.1, 0.14, 0.75, 0.45, 0.35), new THREE.ConeGeometry(0.06, 0.16, 8).rotateZ(Math.PI / 2).translate(0.96, 0.45, 0.35)];
    merged(anvil, X.iron, group);
    return { mouth, fireAt: new THREE.Vector3(0, 0.62, 0.22) };
  },
  workbench({ group }) {
    const X = mats();
    const wood = [boxG(1.2, 0.07, 0.62, 0, 0.88, 0)];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) wood.push(boxG(0.07, 0.85, 0.07, sx * 0.54, 0.425, sz * 0.25));
    wood.push(boxG(1.1, 0.05, 0.55, 0, 0.25, 0));
    wood.push(boxG(1.2, 0.7, 0.04, 0, 1.25, -0.29)); // painel de ferramentas
    merged(wood, X.log, group);
    const tools = [boxG(0.12, 0.1, 0.12, 0.45, 0.97, 0.15), boxG(0.04, 0.05, 0.2, 0.45, 1.04, 0.15)]; // morsa
    tools.push(boxG(0.03, 0.22, 0.02, -0.4, 1.3, -0.26), boxG(0.1, 0.04, 0.025, -0.4, 1.42, -0.26)); // martelo
    tools.push(boxG(0.32, 0.1, 0.005, 0, 1.3, -0.265)); // serrote
    tools.push(new THREE.TorusGeometry(0.06, 0.012, 6, 16).translate(0.35, 1.32, -0.26)); // rolo de arame
    merged(tools, X.iron, group);
    merged([boxG(0.2, 0.02, 0.14, -0.2, 0.93, 0.1, 0.3), boxG(0.06, 0.05, 0.06, 0.1, 0.94, 0.05)], X.red, group);
    return {};
  },
  generator({ group }) {
    const X = mats();
    const frame = [];
    for (const x of [-0.42, 0.42]) for (const z of [-0.28, 0.28]) frame.push(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 8).translate(x, 0.31, z));
    for (const y of [0.04, 0.6]) for (const z of [-0.28, 0.28]) frame.push(new THREE.CylinderGeometry(0.02, 0.02, 0.86, 8).rotateZ(Math.PI / 2).translate(0, y, z));
    merged(frame, X.iron, group);
    const engine = new THREE.Group();
    group.add(engine);
    merged([boxG(0.42, 0.34, 0.36, -0.12, 0.26, 0), boxG(0.18, 0.24, 0.3, 0.22, 0.2, 0), new THREE.CylinderGeometry(0.12, 0.12, 0.1, 16).rotateX(Math.PI / 2).translate(-0.12, 0.3, 0.2)], X.black, engine);
    merged([boxG(0.5, 0.18, 0.4, 0, 0.55, 0)], X.red, engine); // tanque
    merged([new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8).translate(0.34, 0.6, -0.15), new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8).translate(0.1, 0.67, 0.05)], X.rust, engine);
    merged([boxG(0.02, 0.12, 0.16, 0.42, 0.35, 0.1)], X.yellow, engine);
    return { engine };
  },
  floodlight({ group }) {
    const X = mats();
    const legs = [];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      legs.push(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 6).rotateZ(0.28).rotateY(a).translate(Math.cos(a) * 0.2, 0.72, Math.sin(a) * 0.2));
    }
    legs.push(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8).translate(0, 1.6, 0));
    merged(legs, X.iron, group);
    const head = new THREE.Group();
    head.position.set(0, 1.85, 0);
    head.rotation.x = 0.35;
    group.add(head);
    merged([boxG(0.42, 0.3, 0.14, 0, 0, 0), boxG(0.46, 0.04, 0.18, 0, 0.17, 0.02)], X.black, head);
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.24), X.lensOff);
    lens.position.z = 0.072;
    head.add(lens);
    const light = new THREE.SpotLight(0xfff2dc, 0, 22, 0.62, 0.45, 1.4);
    light.position.set(0, 0, 0.1);
    head.add(light);
    head.add(light.target);
    light.target.position.set(0, 0, 3);
    return { lens, light };
  },
};
