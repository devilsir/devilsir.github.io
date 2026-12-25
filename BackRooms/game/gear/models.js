// =============================================================================
// game/gear/models.js — Modelos 3D dos itens novos (pedra, ferro, cobre,
// munição, isqueiro, fósforos, sinalizador, molotov, barra de cereais, corda,
// bastão, bastão com pregos, cano, pé de cabra, revólver).
//   gearModel(id)        → Group "de pé" (armas: cabo na origem, ponta em +Y;
//                          revólver: cano para −Z). Usado na mão (gear.js).
//   gearPickup(id)       → Group deitado no chão (coletável).
// Geometrias e materiais são compartilhados e nunca descartados (keep).
// =============================================================================
import * as THREE from 'three';

let S = null;
function shared() {
  if (S) return S;
  const keepM = (m) => ((m.userData.keep = true), m);
  const keepG = (g) => ((g.userData.keep = true), g);
  const std = (color, roughness = 0.6, metalness = 0, extra = {}) => keepM(new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra }));
  const lathe = (pts, seg = 24) => keepG(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg));
  // pedra irregular
  const rock = new THREE.IcosahedronGeometry(0.1, 2);
  const rp = rock.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const x = rp.getX(i);
    const y = rp.getY(i);
    const z = rp.getZ(i);
    const n = 1 + Math.sin(x * 41 + y * 13) * 0.12 + Math.sin(z * 37 - x * 11) * 0.1;
    rp.setXYZ(i, x * n, y * n * 0.7, z * n);
  }
  rock.computeVertexNormals();
  S = {
    m: {
      stone: std(0x8d8a82, 0.95),
      stoneDark: std(0x6a675f, 0.95),
      iron: std(0x5f6870, 0.45, 0.85),
      rust: std(0x7a4a2a, 0.8, 0.4),
      copper: std(0xc8743a, 0.3, 0.95),
      spool: std(0x3a3028, 0.8),
      brass: std(0xc9a246, 0.3, 0.9),
      lead: std(0x8a8a8a, 0.4, 0.6),
      card: std(0xb88a4a, 0.9),
      cardDark: std(0x5a3a20, 0.9),
      redPlastic: std(0xd8432f, 0.35, 0.05, { transparent: true, opacity: 0.92 }),
      chrome: std(0xd0d4d8, 0.18, 1),
      match: std(0xe8cf9a, 0.8),
      matchHead: std(0xb3241a, 0.7),
      flare: std(0xd8261a, 0.45),
      white: std(0xeeeeea, 0.7),
      glass: keepM(new THREE.MeshPhysicalMaterial({ color: 0x8fb39a, roughness: 0.06, transmission: 0.6, thickness: 0.01, transparent: true, opacity: 0.55 })),
      fuel: std(0xc27a1a, 0.2, 0, { transparent: true, opacity: 0.8 }),
      rag: std(0xd8d0c0, 0.95),
      wrapper: std(0x2e7d3c, 0.35, 0.3),
      wrapperLabel: std(0xe8c84a, 0.5),
      rope: std(0xd6c79a, 0.95),
      wood: std(0xc79a5a, 0.5),
      woodDark: std(0x6a4024, 0.6),
      tape: std(0x222222, 0.9),
      nail: std(0x9aa0a4, 0.35, 0.9),
      pipe: std(0x8a9096, 0.4, 0.8),
      redPaint: std(0xb8322a, 0.45, 0.4),
      gun: std(0x2a2c30, 0.35, 0.85),
      grip: std(0x4a2c1a, 0.55),
      flame: keepM(new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.7, 0.4), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })),
      flameRed: keepM(new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.6, 0.3), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })),
    },
    g: {
      rock: keepG(rock),
      bar: keepG(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 10)),
      rib: keepG(new THREE.TorusGeometry(0.0125, 0.0025, 4, 10)),
      spool: keepG(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 24)),
      core: keepG(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 16)),
      coil: keepG(new THREE.TorusGeometry(0.042, 0.012, 8, 28)),
      box: keepG(new THREE.BoxGeometry(1, 1, 1)),
      bullet: keepG(lathe([[0.001, 0], [0.0048, 0], [0.0048, 0.018], [0.0045, 0.022], [0.0025, 0.03], [0.001, 0.032]], 12)),
      cyl: keepG(new THREE.CylinderGeometry(1, 1, 1, 18)),
      wheel: keepG(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 14)),
      stick: keepG(new THREE.CylinderGeometry(0.0018, 0.0018, 0.045, 5)),
      head: keepG(new THREE.SphereGeometry(0.0034, 8, 6)),
      bottle: lathe([[0.001, 0], [0.035, 0], [0.038, 0.01], [0.038, 0.12], [0.03, 0.15], [0.013, 0.17], [0.012, 0.21], [0.014, 0.215], [0.001, 0.215]], 24),
      liquid: lathe([[0.001, 0.004], [0.034, 0.004], [0.034, 0.09], [0.001, 0.09]], 20),
      rag: keepG(new THREE.ConeGeometry(0.018, 0.07, 8, 1, true)),
      flameCone: keepG(new THREE.ConeGeometry(0.008, 0.03, 8)),
      bat: lathe([[0.001, 0], [0.022, 0], [0.024, 0.008], [0.016, 0.016], [0.014, 0.08], [0.015, 0.2], [0.022, 0.38], [0.032, 0.55], [0.034, 0.7], [0.03, 0.74], [0.001, 0.75]], 24),
      grip: keepG(new THREE.CylinderGeometry(0.0158, 0.0158, 0.16, 16)),
      nail: keepG(new THREE.CylinderGeometry(0.0022, 0.0022, 0.06, 6)),
      pipe: keepG(new THREE.CylinderGeometry(0.019, 0.019, 0.62, 18, 1, true)),
      pipeRing: keepG(new THREE.CylinderGeometry(0.024, 0.024, 0.04, 18)),
      crowbar: keepG(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.035, -0.03, 0), new THREE.Vector3(0.02, 0.0, 0), new THREE.Vector3(0, 0.05, 0), new THREE.Vector3(0, 0.5, 0), new THREE.Vector3(0.01, 0.56, 0), new THREE.Vector3(0.05, 0.6, 0), new THREE.Vector3(0.085, 0.575, 0)]), 48, 0.011, 10)),
      drum: keepG(new THREE.CylinderGeometry(0.019, 0.019, 0.036, 6)),
      barrel: keepG(new THREE.CylinderGeometry(0.0075, 0.0075, 0.11, 12)),
      guard: keepG(new THREE.TorusGeometry(0.014, 0.0025, 6, 16, Math.PI)),
    },
  };
  return S;
}

/** Group "de pé" do item (armas com o cabo na origem). */
export function gearModel(id) {
  const { m, g } = shared();
  const grp = new THREE.Group();
  const add = (geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, parent = grp) => {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z);
    o.scale.set(sx, sy, sz);
    o.rotation.set(rx, ry, rz);
    o.castShadow = true;
    parent.add(o);
    return o;
  };
  switch (id) {
    case 'stone':
      add(g.rock, m.stone, 0, 0.05, 0, 1, 1, 1, 0, 0.3);
      add(g.rock, m.stoneDark, 0.11, 0.035, 0.05, 0.6, 0.6, 0.7, 0.4, 1);
      add(g.rock, m.stone, -0.08, 0.03, 0.08, 0.5, 0.55, 0.5, 1, 2);
      break;
    case 'iron':
      for (let i = 0; i < 3; i++) {
        const b = add(g.bar, i === 1 ? m.rust : m.iron, (i - 1) * 0.026, 0.012 + (i === 1 ? 0.02 : 0), 0, 1, 1, 1, 0, 0, Math.PI / 2);
        for (let k = -5; k <= 5; k++) add(g.rib, b.material, 0, k * 0.05, 0, 1, 1, 1, Math.PI / 2, 0, 0, b);
      }
      add(g.wheel, m.copper, 0, 0.025, 0, 6, 0.5, 6, 0, 0, Math.PI / 2);
      break;
    case 'copper':
      add(g.spool, m.spool, 0, 0.006, 0);
      add(g.spool, m.spool, 0, 0.12, 0);
      add(g.core, m.spool, 0, 0.063, 0);
      for (let k = 0; k < 4; k++) add(g.coil, m.copper, 0, 0.022 + k * 0.026, 0, 1, 1, 1, Math.PI / 2);
      break;
    case 'ammo':
      add(g.box, m.card, 0, 0.018, 0, 0.07, 0.036, 0.05);
      for (let i = 0; i < 3; i++) add(g.bullet, m.brass, -0.02 + i * 0.012, 0.036, 0.008 * (i % 2), 1, 1, 1);
      add(g.bullet, m.brass, 0.06, 0.005, 0.02, 1, 1, 1, 0, 0, Math.PI / 2);
      break;
    case 'lighter':
      add(g.box, m.redPlastic, 0, 0.03, 0, 0.026, 0.06, 0.012);
      add(g.box, m.chrome, 0, 0.068, 0, 0.026, 0.016, 0.013);
      add(g.wheel, m.chrome, -0.004, 0.08, 0, 1, 1, 1, 0, 0, Math.PI / 2);
      add(g.box, m.chrome, 0.007, 0.079, 0, 0.007, 0.008, 0.01);
      break;
    case 'matches': {
      add(g.box, m.cardDark, 0, 0.009, 0, 0.055, 0.018, 0.036);
      add(g.box, m.white, 0.012, 0.0185, 0, 0.055, 0.001, 0.036);
      for (let i = 0; i < 5; i++) {
        const s = add(g.stick, m.match, 0.032 + i * 0.002, 0.012, -0.012 + i * 0.006, 1, 1, 1, 0, 0, Math.PI / 2);
        add(g.head, m.matchHead, 0, 0.024, 0, 1, 1.3, 1, 0, 0, 0, s);
      }
      break;
    }
    case 'flare':
      add(g.cyl, m.flare, 0, 0.1, 0, 0.017, 0.2, 0.017);
      add(g.cyl, m.white, 0, 0.12, 0, 0.0175, 0.05, 0.0175);
      add(g.cyl, m.tape, 0, 0.208, 0, 0.019, 0.02, 0.019);
      break;
    case 'glowstick':
      m.glow ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 2.6, 0.95), fog: false });
      add(g.cyl, m.glow, 0, 0.012, 0, 0.0085, 0.16, 0.0085, 0, 0, Math.PI / 2);
      add(g.cyl, m.tape, 0.086, 0.012, 0, 0.0095, 0.016, 0.0095, 0, 0, Math.PI / 2);
      break;
    case 'bear_trap':
      add(g.cyl, m.rust, 0, 0.012, 0, 0.09, 0.014, 0.09);
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
        const a = ((i + 0.5) / 7) * Math.PI;
        add(g.box, m.rust, Math.cos(a) * 0.19, 0.016, s * Math.sin(a) * 0.19, 0.075, 0.016, 0.018, 0, s * (a - Math.PI / 2) * -1);
        add(g.box, m.rust, Math.cos(a) * 0.185, 0.035, s * Math.sin(a) * 0.185, 0.012, 0.03, 0.012);
      }
      break;
    case 'molotov':
      add(g.bottle, m.glass);
      add(g.liquid, m.fuel);
      add(g.rag, m.rag, 0, 0.235, 0, 1, 1, 1, Math.PI);
      break;
    case 'cereal_bar':
      add(g.box, m.wrapper, 0, 0.009, 0, 0.12, 0.018, 0.035);
      add(g.box, m.wrapperLabel, 0, 0.0185, 0, 0.06, 0.001, 0.03);
      for (const s of [-1, 1]) add(g.box, m.wrapper, s * 0.066, 0.009, 0, 0.012, 0.006, 0.037);
      break;
    case 'rope':
      for (let k = 0; k < 5; k++) add(g.coil, m.rope, 0, 0.012 + k * 0.016, 0, 2.3 - k * 0.05, 2.3 - k * 0.05, 1.2, Math.PI / 2);
      break;
    case 'bat':
    case 'nailbat':
      add(g.bat, id === 'nailbat' ? m.woodDark : m.wood);
      add(g.grip, m.tape, 0, 0.1, 0);
      if (id === 'nailbat') for (let i = 0; i < 14; i++) add(g.nail, m.nail, Math.cos(i * 2.4) * 0.03, 0.48 + (i % 7) * 0.035, Math.sin(i * 2.4) * 0.03, 1, 1, 1, Math.sin(i * 2.4) * 1.57, 0, -Math.cos(i * 2.4) * 1.57);
      break;
    case 'pipe':
      add(g.pipe, m.pipe, 0, 0.31, 0);
      add(g.pipeRing, m.rust, 0, 0.6, 0);
      add(g.grip, m.tape, 0, 0.1, 0, 1.25, 1, 1.25);
      break;
    case 'crowbar':
      add(g.crowbar, m.redPaint);
      break;
    case 'pistol': {
      // revólver com o cano para −Z e o cabo para baixo (origem = empunhadura)
      add(g.box, m.gun, 0, 0.03, -0.035, 0.016, 0.034, 0.07);
      add(g.drum, m.gun, 0, 0.032, -0.045, 1, 1, 1, Math.PI / 2, 0, 0);
      add(g.barrel, m.gun, 0, 0.042, -0.12, 1, 1, 1, Math.PI / 2, 0, 0);
      add(g.box, m.gun, 0, 0.052, -0.1, 0.004, 0.006, 0.1);
      add(g.box, m.grip, 0, -0.018, 0.0, 0.02, 0.07, 0.03, 0.35);
      add(g.guard, m.gun, 0, 0.006, -0.03, 1, 1, 1, Math.PI, Math.PI / 2, 0);
      break;
    }
    default:
      add(g.box, m.card, 0, 0.05, 0, 0.1, 0.1, 0.1);
  }
  return grp;
}

/** Coletável deitado no chão. */
export function gearPickup(id) {
  const inner = gearModel(id);
  const g = new THREE.Group();
  if (['bat', 'nailbat', 'pipe', 'crowbar', 'flare'].includes(id)) {
    inner.rotation.set(0, 0.4, Math.PI / 2);
    inner.position.set(id === 'flare' ? 0.1 : 0.32, id === 'bat' || id === 'nailbat' ? 0.034 : 0.02, 0);
  } else if (id === 'molotov') {
    inner.rotation.set(0, 0.6, Math.PI / 2);
    inner.position.set(0.1, 0.038, 0);
  } else if (id === 'pistol') {
    inner.rotation.set(0, 0.5, Math.PI / 2);
    inner.position.y = 0.012;
  }
  g.add(inner);
  return g;
}

/** Chama pequena (isqueiro/fósforo) — cone aditivo; anime a escala. */
export function flameMesh(red = false) {
  const { m, g } = shared();
  const f = new THREE.Mesh(g.flameCone, red ? m.flameRed : m.flame);
  f.renderOrder = 5;
  return f;
}
