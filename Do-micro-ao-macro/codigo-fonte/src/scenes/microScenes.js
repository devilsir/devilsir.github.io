import * as THREE from 'three';
import { mulberry32, fbm3D } from '../engine/noise.js';
import {
  createPlasmaMaterial,
  createBacksideCoronaMaterial,
  createGluonMaterial,
  createFresnelShellMaterial
} from '../engine/shaders.js';

export function applyGroupOpacity(group, opacity, pulse = 0, elapsed = 0) {
  group.traverse(obj => {
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (let i = 0; i < mats.length; i++) {
      const m = mats[i];
      if (!m) continue;
      if (m.uniforms) {
        if (m.uniforms.uOpacity !== undefined) {
          const base = m.userData.baseOpacity !== undefined ? m.userData.baseOpacity : 1.0;
          m.uniforms.uOpacity.value = base * opacity;
        }
        if (m.uniforms.uTime !== undefined) m.uniforms.uTime.value = elapsed;
        if (m.uniforms.uPulse !== undefined) m.uniforms.uPulse.value = pulse;
        // Solid ShaderMaterials (Earth, Sun, Plasma cores) stay strictly opaque when opacity >= 0.94
        // preventing transparent-sorting glitches & depth flips when zooming!
        if (m.userData.solidShader) {
          const needsTransp = opacity < 0.94;
          if (m.transparent !== needsTransp) {
            m.transparent = needsTransp;
            m.needsUpdate = true;
          }
          m.depthWrite = opacity > 0.48;
        }
      } else {
        if (!m.userData._opacityInit) {
          m.userData._opacityInit = true;
          if (m.userData.baseOpacity === undefined) {
            m.userData.baseOpacity = m.opacity !== undefined ? m.opacity : 1.0;
          }
          m.userData.origTransparent = !!m.transparent;
          m.userData.origDepthWrite = m.depthWrite !== false;
        }
        const finalOp = m.userData.baseOpacity * opacity;
        const needsTransp = m.userData.origTransparent || opacity < 0.94;
        if (m.transparent !== needsTransp) {
          m.transparent = needsTransp;
          m.needsUpdate = true;
        }
        m.depthWrite = m.userData.origDepthWrite && opacity > 0.48;
        m.opacity = finalOp;
      }
    }
  });
}

// =========================================================================
// 0. QUARK ELEMENTAR & ESPUMA QUÂNTICA (10^-18 m) — ZERO ZOOM ARTIFACTS!
// Uses a true 3D BackSide volumetric corona shell (no slicing sprite quad!) and clean non-intersecting shells!
// =========================================================================
export function buildQuarkScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(101);

  // Fiery chromodynamic plasma core (r = 1.32 -> locks 1:1 to Proton Quark #0 r = 0.46)
  const coreMat = createPlasmaMaterial('#ff5c1c', '#ffd49c', '#fff2c2', 1.1);
  coreMat.depthWrite = true;
  const core = new THREE.Mesh(new THREE.SphereGeometry(1.32, 64, 64), coreMat);
  core.renderOrder = 1;
  group.add(core);

  // Clean FrontSide-only outer quantum field shell (r = 1.54 -> strictly outside core + displacement!)
  const fieldMat = createFresnelShellMaterial('#521808', '#ffbd80', 2.8, 0.07);
  fieldMat.side = THREE.FrontSide;
  const fieldShell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.54, 4), fieldMat);
  fieldShell.renderOrder = 2;
  group.add(fieldShell);

  // True 3D volumetric BackSide corona sphere (never slices through the quark at any zoom or angle!)
  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 48, 48),
    createBacksideCoronaMaterial('#ff8c42', 2.8, 0.72)
  );
  corona.renderOrder = 0;
  group.add(corona);

  // Delicate quantum spin / color-charge rings (strictly outside corona core)
  const rings = [];
  [
    { r: 2.15, tiltX: 0.9, tiltZ: 0.25, col: '#ffaa66', speed: 0.55 },
    { r: 2.72, tiltX: -0.65, tiltZ: 0.85, col: '#69c9ff', speed: -0.38 },
    { r: 3.3, tiltX: 1.25, tiltZ: -0.5, col: '#d18aff', speed: 0.26 },
    { r: 3.85, tiltX: -1.1, tiltZ: -0.9, col: '#ffd29c', speed: -0.18 }
  ].forEach(cfg => {
    const mat = new THREE.MeshBasicMaterial({
      color: cfg.col,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    mat.userData.baseOpacity = 0.34;
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, 0.014, 12, 128), mat);
    mesh.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
    mesh.userData.speed = cfg.speed;
    rings.push(mesh);
    group.add(mesh);
  });

  // Quantum foam fluctuations (1,400 shimmering virtual vacuum particles strictly outside r = 2.0)
  const foamCount = 1400;
  const positions = new Float32Array(foamCount * 3);
  const colors = new Float32Array(foamCount * 3);
  const palette = [
    new THREE.Color('#ff9a5c'),
    new THREE.Color('#5ec8ff'),
    new THREE.Color('#c882ff'),
    new THREE.Color('#ffe2b8')
  ];
  for (let i = 0; i < foamCount; i++) {
    const rad = 2.0 + Math.pow(rand(), 0.7) * 7.2;
    const th = rand() * Math.PI * 2;
    const ph = Math.acos(2 * rand() - 1);
    positions[i * 3] = rad * Math.sin(ph) * Math.cos(th);
    positions[i * 3 + 1] = rad * Math.cos(ph);
    positions[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th);
    const c = palette[Math.floor(rand() * palette.length)];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  const foamGeo = new THREE.BufferGeometry();
  foamGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  foamGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const foamMat = new THREE.PointsMaterial({
    size: 0.14,
    map: shared.glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.68,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  foamMat.userData.baseOpacity = 0.68;
  const foam = new THREE.Points(foamGeo, foamMat);
  group.add(foam);

  // Ephemeral virtual gluon loops starting cleanly outside fieldShell (r = 1.62)
  const arcs = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const pts = [];
    const a0 = rand() * Math.PI * 2;
    const elev = (rand() - 0.5) * 2.4;
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const r = 1.64 + Math.sin(u * Math.PI) * (1.1 + rand() * 1.4);
      const ang = a0 + u * 1.5;
      pts.push(new THREE.Vector3(Math.cos(ang) * r, elev * Math.sin(u * Math.PI), Math.sin(ang) * r));
    }
    arcs.add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.022, 8, false),
      createGluonMaterial(i % 2 === 0 ? '#ff934f' : '#63c5ff', '#d68fff')
    ));
  }
  group.add(arcs);

  return {
    group,
    anchorToNext: new THREE.Vector3(-1.62, 0.88, 0.28),
    scaleRatioToNext: 0.46 / 1.32,
    update(elapsed, localT, opacity, pulse) {
      core.rotation.y = elapsed * 0.42;
      fieldShell.rotation.y = -elapsed * 0.28;
      fieldShell.rotation.z = elapsed * 0.16;
      core.scale.setScalar(1 + pulse * 0.2 + Math.sin(elapsed * 3.2) * 0.02);
      corona.scale.setScalar(1 + pulse * 0.35 + Math.sin(elapsed * 4.0) * 0.04);

      rings.forEach(r => {
        r.rotation.y += 0.008 * r.userData.speed;
        r.rotation.x += 0.003 * r.userData.speed;
      });
      foam.rotation.y = elapsed * 0.08;
      arcs.rotation.y = -elapsed * 0.22;
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 1. INTERIOR DE UM PRÓTON (10^-15 m) — COM JUNÇÃO Y DE GLÚONS (LATTICE QCD!)
// =========================================================================
export function buildProtonScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(202);

  const boundary = new THREE.Mesh(
    new THREE.SphereGeometry(3.25, 48, 48),
    createFresnelShellMaterial('#192848', '#ff995e', 3.0, 0.055)
  );
  group.add(boundary);

  const quarkSpecs = [
    { pos: new THREE.Vector3(-1.62, 0.88, 0.28), core: '#ff5c1c', rim: '#ffd49c', vein: '#fff2c2', seed: 1.1 },
    { pos: new THREE.Vector3(1.66, 0.62, -0.35), core: '#1e88ff', rim: '#8ce3ff', vein: '#d8f6ff', seed: 4.3 },
    { pos: new THREE.Vector3(0.0, -1.65, 0.2), core: '#b332ff', rim: '#ff9ce8', vein: '#ffe0f8', seed: 7.7 }
  ];

  const quarks = quarkSpecs.map(s => {
    const q = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 48, 48),
      createPlasmaMaterial(s.core, s.rim, s.vein, s.seed)
    );
    q.position.copy(s.pos);
    q.userData.basePos = s.pos.clone();
    group.add(q);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: shared.glowTex,
        color: s.rim,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.42
      })
    );
    glow.material.userData.baseOpacity = 0.42;
    glow.scale.set(2.0, 2.0, 1);
    q.add(glow);
    return q;
  });

  // Authentic Lattice-QCD Y-shaped central gluon flux junction + outer braided flux tubes!
  const junction = new THREE.Vector3(0.02, -0.05, 0.04);
  const junctionGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: shared.glowTex,
      color: '#ffe0b8',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.45
    })
  );
  junctionGlow.material.userData.baseOpacity = 0.45;
  junctionGlow.position.copy(junction);
  junctionGlow.scale.set(1.8, 1.8, 1);
  group.add(junctionGlow);

  quarkSpecs.forEach((s, idx) => {
    const mid = s.pos.clone().lerp(junction, 0.5).add(new THREE.Vector3(0, 0.14, 0.18 * (idx - 1)));
    const yCurve = new THREE.CatmullRomCurve3([s.pos, mid, junction]);
    group.add(new THREE.Mesh(
      new THREE.TubeGeometry(yCurve, 28, 0.082, 10, false),
      createGluonMaterial(s.rim, '#ffe6c4')
    ));
  });

  // Outer braided gluon exchange loops
  [[0, 1], [1, 2], [2, 0]].forEach(([a, b], pIdx) => {
    const pA = quarkSpecs[a].pos;
    const pB = quarkSpecs[b].pos;
    for (let strand = 0; strand < 3; strand++) {
      const mid = pA.clone().add(pB).multiplyScalar(0.5);
      const offsetAngle = (strand / 3) * Math.PI * 2 + pIdx;
      mid.add(new THREE.Vector3(
        Math.cos(offsetAngle) * 0.58,
        Math.sin(offsetAngle) * 0.58,
        Math.sin(offsetAngle * 1.7) * 0.52
      ));
      const curve = new THREE.CatmullRomCurve3([pA, mid, pB]);
      group.add(new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.044 - strand * 0.008, 8, false),
        createGluonMaterial(strand % 2 === 0 ? '#ff9d5c' : '#63d2ff', strand === 1 ? '#e285ff' : '#ffdca8')
      ));
    }
  });

  // Virtual sea quark-antiquark cloud
  const seaCount = 560;
  const seaPos = new Float32Array(seaCount * 3);
  for (let i = 0; i < seaCount; i++) {
    const r = Math.cbrt(rand()) * 2.95;
    const th = rand() * Math.PI * 2;
    const ph = Math.acos(2 * rand() - 1);
    seaPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    seaPos[i * 3 + 1] = r * Math.cos(ph);
    seaPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const seaGeo = new THREE.BufferGeometry();
  seaGeo.setAttribute('position', new THREE.BufferAttribute(seaPos, 3));
  const seaMat = new THREE.PointsMaterial({
    size: 0.11,
    map: shared.glowTex,
    color: '#ffc99e',
    transparent: true,
    opacity: 0.54,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  seaMat.userData.baseOpacity = 0.54;
  const sea = new THREE.Points(seaGeo, seaMat);
  group.add(sea);

  return {
    group,
    anchorToNext: new THREE.Vector3(-0.72, 1.17, 0.0),
    scaleRatioToNext: 0.24,
    getIncomingAnchor(outVec) {
      // Exact live wobbling coordinate of Quark #0 inside the Proton!
      outVec.copy(quarks[0].position);
    },
    update(elapsed, localT, opacity, pulse) {
      group.rotation.y = elapsed * 0.16;
      group.rotation.z = Math.sin(elapsed * 0.3) * 0.08;
      quarks.forEach((q, idx) => {
        const bp = q.userData.basePos;
        q.position.set(
          bp.x + Math.sin(elapsed * 3.1 + idx * 2.1) * 0.055,
          bp.y + Math.cos(elapsed * 2.7 + idx * 1.7) * 0.055,
          bp.z + Math.sin(elapsed * 2.3 + idx * 2.9) * 0.055
        );
        q.scale.setScalar(1 + pulse * 0.16);
      });
      sea.rotation.y = -elapsed * 0.35;
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 2. NÚCLEO DE CARBONO-12 (10^-14 m) — INTERATIVO
// =========================================================================
export function buildNucleusScene(shared) {
  const group = new THREE.Group();
  const cluster = new THREE.Group();
  group.add(cluster);

  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ];

  const interactiveObjects = [];
  const nucleons = [];

  rawVerts.forEach((v, idx) => {
    const isProton = idx % 2 === 0;
    const vec = new THREE.Vector3(v[0], v[1], v[2]).normalize().multiplyScalar(1.38);
    const mat = isProton
      ? createPlasmaMaterial('#d9381e', '#ffb573', '#ffe5b8', idx * 1.3)
      : createPlasmaMaterial('#1e52a8', '#8ad2ff', '#d6f0ff', idx * 1.7 + 10);

    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.76, 44, 44), mat);
    mesh.position.copy(vec);
    mesh.userData.basePos = vec.clone();
    mesh.userData.nucleon = {
      id: idx,
      isProton,
      subject: isProton ? 'Próton' : 'Nêutron',
      detail: isProton
        ? 'Dois quarks up e um quark down · Carga elétrica +1 · Parte do núcleo de Carbono-12'
        : 'Um quark up e dois quarks down · Carga elétrica 0 · Estabiliza a repulsão entre prótons'
    };
    cluster.add(mesh);
    nucleons.push(mesh);
    interactiveObjects.push(mesh);
  });

  const bondGroup = new THREE.Group();
  for (let i = 0; i < nucleons.length; i++) {
    for (let j = i + 1; j < nucleons.length; j++) {
      const dist = nucleons[i].position.distanceTo(nucleons[j].position);
      if (dist < 1.65) {
        const curve = new THREE.LineCurve3(nucleons[i].position, nucleons[j].position);
        bondGroup.add(new THREE.Mesh(
          new THREE.TubeGeometry(curve, 8, 0.04, 6, false),
          createGluonMaterial('#ff9a62', '#6bc8ff')
        ));
      }
    }
  }
  cluster.add(bondGroup);

  const aura = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: shared.glowTex,
      color: '#7ab8ff',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.22
    })
  );
  aura.material.userData.baseOpacity = 0.22;
  aura.scale.set(6.8, 6.8, 1);
  group.add(aura);

  return {
    group,
    interactiveObjects,
    anchorToNext: new THREE.Vector3(0, 0, 0),
    scaleRatioToNext: 0.14,
    getIncomingAnchor(outVec) {
      // Exact live coordinate of Proton #0 inside Carbon-12 (including cluster.rotation.x)!
      outVec.copy(nucleons[0].position).applyQuaternion(cluster.quaternion);
    },
    update(elapsed, localT, opacity, pulse) {
      group.rotation.y = elapsed * 0.14;
      cluster.rotation.x = Math.sin(elapsed * 0.22) * 0.14;
      nucleons.forEach((n, idx) => {
        const bp = n.userData.basePos;
        const j = 0.04;
        n.position.set(
          bp.x + Math.sin(elapsed * 3.4 + idx) * j,
          bp.y + Math.cos(elapsed * 2.9 + idx * 1.4) * j,
          bp.z + Math.sin(elapsed * 2.5 + idx * 2.2) * j
        );
        n.scale.setScalar(1 + pulse * 0.12);
      });
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 3. ÁTOMO DE CARBONO (10^-10 m) — ORBITAIS 1s + 2p COM FASE QUÂNTICA (+ / -)
// =========================================================================
export function buildAtomScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(303);

  group.add(new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#ffe5c4' })
  ));

  const nucGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: shared.glowTex,
      color: '#ffba7a',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.85
    })
  );
  nucGlow.material.userData.baseOpacity = 0.85;
  nucGlow.scale.set(1.4, 1.4, 1);
  group.add(nucGlow);

  group.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 36, 36),
    createFresnelShellMaterial('#19588f', '#72e0ff', 2.4, 0.07)
  ));

  // Dual-phase 2p_x, 2p_y, 2p_z dumbbell lobes (opposite wave-function signs in cyan vs violet!)
  const lobeGroup = new THREE.Group();
  const lobeGeo = new THREE.SphereGeometry(1.0, 32, 32);
  lobeGeo.scale(0.66, 1.4, 0.66);
  const posMat = createFresnelShellMaterial('#1478b8', '#6be8ff', 2.5, 0.055);
  const negMat = createFresnelShellMaterial('#6332b8', '#d49cff', 2.5, 0.055);

  [
    [0, 0, 0],
    [0, 0, Math.PI / 2],
    [Math.PI / 2, 0, 0]
  ].forEach(rot => {
    const pair = new THREE.Group();
    const top = new THREE.Mesh(lobeGeo, posMat);
    top.position.y = 1.65;
    const bot = new THREE.Mesh(lobeGeo, negMat);
    bot.position.y = -1.65;
    pair.add(top, bot);
    pair.rotation.set(rot[0], rot[1], rot[2]);
    lobeGroup.add(pair);
  });
  group.add(lobeGroup);

  const count = 5400;
  const pos = new Float32Array(count * 3);
  const cols = new Float32Array(count * 3);
  const cCyan = new THREE.Color('#66e0ff');
  const cViolet = new THREE.Color('#c88aff');
  const cWarm = new THREE.Color('#ffe0b5');

  for (let i = 0; i < count; i++) {
    let x = 0, y = 0, z = 0;
    let c = cCyan;
    if (i < 1200) {
      const r = Math.pow(rand(), 0.65) * 1.45;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      x = r * Math.sin(ph) * Math.cos(th);
      y = r * Math.cos(ph);
      z = r * Math.sin(ph) * Math.sin(th);
      c = rand() < 0.35 ? cWarm : cCyan;
    } else {
      const axis = i % 3;
      const sign = rand() < 0.5 ? 1 : -1;
      const u = Math.pow(rand(), 0.6);
      const main = sign * (0.45 + u * 3.15);
      const spread = Math.sin(u * Math.PI) * 1.15 * Math.sqrt(rand());
      const ang = rand() * Math.PI * 2;
      const o1 = Math.cos(ang) * spread;
      const o2 = Math.sin(ang) * spread;
      if (axis === 0) { x = main; y = o1; z = o2; }
      else if (axis === 1) { y = main; x = o1; z = o2; }
      else { z = main; x = o1; y = o2; }
      c = sign > 0 ? cCyan : cViolet;
    }
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    cols[i * 3] = c.r;
    cols[i * 3 + 1] = c.g;
    cols[i * 3 + 2] = c.b;
  }

  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  cloudGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const cloudMat = new THREE.PointsMaterial({
    size: 0.1,
    map: shared.glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.66,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  cloudMat.userData.baseOpacity = 0.66;
  const cloud = new THREE.Points(cloudGeo, cloudMat);
  group.add(cloud);

  const electrons = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: shared.glowTex,
        color: '#c9f4ff',
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.92
      })
    );
    sp.material.userData.baseOpacity = 0.92;
    sp.scale.set(0.42, 0.42, 1);
    sp.userData = {
      radius: i < 2 ? 1.25 : 2.6 + (i % 2) * 0.5,
      speed: (i < 2 ? 1.7 : 0.95) * (i % 2 === 0 ? 1 : -1),
      tilt: (i / 6) * Math.PI,
      phase: i * 1.15
    };
    electrons.push(sp);
    group.add(sp);
  }

  return {
    group,
    anchorToNext: new THREE.Vector3(-1.45, 0.48, 0),
    scaleRatioToNext: 0.15,
    update(elapsed, localT, opacity, pulse) {
      lobeGroup.rotation.y = elapsed * 0.16;
      lobeGroup.rotation.x = Math.sin(elapsed * 0.18) * 0.22;
      cloud.rotation.y = elapsed * 0.16;
      cloud.rotation.x = lobeGroup.rotation.x;
      cloud.scale.setScalar(1 + pulse * 0.15);

      electrons.forEach(e => {
        const d = e.userData;
        const a = elapsed * d.speed + d.phase;
        e.position.set(
          Math.cos(a) * d.radius,
          Math.sin(a) * d.radius * Math.sin(d.tilt),
          Math.sin(a) * d.radius * Math.cos(d.tilt)
        );
      });

      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 4. PAR DE BASES (ADENINA–TIMINA) + DESOXIRRIBOSE + FOSFATO PO₄⁻ (5×10^-10 m)
// =========================================================================
export function buildNucleotideScene(shared) {
  const group = new THREE.Group();

  const matC = new THREE.MeshPhysicalMaterial({ color: '#58d4e6', emissive: '#0c3a4a', emissiveIntensity: 0.4, roughness: 0.18, metalness: 0.35, clearcoat: 1.0 });
  const matN = new THREE.MeshPhysicalMaterial({ color: '#4578ff', emissive: '#0d2266', emissiveIntensity: 0.42, roughness: 0.2, metalness: 0.3, clearcoat: 0.95 });
  const matO = new THREE.MeshPhysicalMaterial({ color: '#ff5252', emissive: '#590d0d', emissiveIntensity: 0.42, roughness: 0.2, metalness: 0.25, clearcoat: 0.95 });
  const matH = new THREE.MeshPhysicalMaterial({ color: '#f0f7ff', emissive: '#4d6680', emissiveIntensity: 0.32, roughness: 0.15, clearcoat: 1.0 });
  const matP = new THREE.MeshPhysicalMaterial({ color: '#ffae42', emissive: '#663406', emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.35, clearcoat: 0.95 });
  const bondMat = new THREE.MeshPhysicalMaterial({ color: '#bddcf0', emissive: '#1d3c52', emissiveIntensity: 0.28, roughness: 0.25, metalness: 0.55, clearcoat: 0.6 });
  const vdwMat = createFresnelShellMaterial('#164d6e', '#7ae6ff', 3.0, 0.03);

  const up = new THREE.Vector3(0, 1, 0);

  function addAtom(type, x, y, z = 0) {
    const specs = {
      C: { r: 0.32, m: matC },
      N: { r: 0.30, m: matN },
      O: { r: 0.29, m: matO },
      H: { r: 0.19, m: matH },
      P: { r: 0.38, m: matP }
    }[type];
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(specs.r, 28, 28), specs.m);
    mesh.position.set(x, y, z);
    group.add(mesh);

    // Subtle van der Waals electron cloud shell on heavy atoms
    if (type !== 'H') {
      const halo = new THREE.Mesh(new THREE.SphereGeometry(specs.r * 1.48, 16, 16), vdwMat);
      halo.position.copy(mesh.position);
      group.add(halo);
    }
    return mesh.position;
  }

  function addBond(pA, pB, doubleBond = false) {
    const dir = pB.clone().sub(pA);
    const len = dir.length();
    const mid = pA.clone().add(pB).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
    if (!doubleBond) {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, len, 12), bondMat);
      cyl.position.copy(mid);
      cyl.quaternion.copy(quat);
      group.add(cyl);
    } else {
      const perp = new THREE.Vector3(-dir.y, dir.x, 0).normalize().multiplyScalar(0.072);
      [-1, 1].forEach(s => {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, len, 10), bondMat);
        cyl.position.copy(mid).addScaledVector(perp, s);
        cyl.quaternion.copy(quat);
        group.add(cyl);
      });
    }
  }

  // Helper to attach a real 5-membered Deoxyribose pentose ring + tetrahedral PO4 phosphate group!
  function addSugarPhosphate(attachPt, sideSign) {
    const sx = attachPt.x + sideSign * 0.72;
    const sy = attachPt.y - 0.82;
    const sz = sideSign * 0.22;
    const c1 = addAtom('C', sx, sy, sz);
    const o4 = addAtom('O', sx + sideSign * 0.45, sy + 0.35, sz + 0.16);
    const c4 = addAtom('C', sx + sideSign * 0.92, sy - 0.12, sz + 0.08);
    const c3 = addAtom('C', sx + sideSign * 0.65, sy - 0.76, sz - 0.12);
    const c2 = addAtom('C', sx - sideSign * 0.04, sy - 0.68, sz - 0.08);
    addBond(attachPt, c1);
    addBond(c1, o4); addBond(o4, c4); addBond(c4, c3); addBond(c3, c2); addBond(c2, c1);

    // Tetrahedral Phosphate PO4- group attached to C4/C5'
    const c5 = addAtom('C', c4.x + sideSign * 0.56, c4.y + 0.36, c4.z + 0.1);
    const p = addAtom('P', c5.x + sideSign * 0.66, c5.y + 0.58, c5.z + 0.14);
    const po1 = addAtom('O', p.x, p.y + 0.52, p.z + 0.15);
    const po2 = addAtom('O', p.x + sideSign * 0.48, p.y - 0.22, p.z + 0.24);
    const po3 = addAtom('O', p.x - sideSign * 0.18, p.y - 0.32, p.z - 0.38);
    addBond(c4, c5); addBond(c5, p);
    addBond(p, po1, true); addBond(p, po2); addBond(p, po3);
  }

  // --- ADENINE (Purine: fused 6+5 ring) ---
  const aN1 = addAtom('N', -0.78, 0.0, 0.0);
  const aC6 = addAtom('C', -1.45, 0.48, 0.0); // Anchor from Carbon Atom!
  const aC5 = addAtom('C', -2.35, 0.02, 0.0);
  const aC4 = addAtom('C', -2.35, -0.96, 0.0);
  const aN3 = addAtom('N', -1.48, -1.44, 0.0);
  const aC2 = addAtom('C', -0.76, -0.94, 0.0);
  const aN7 = addAtom('N', -3.28, 0.34, 0.05);
  const aC8 = addAtom('C', -3.84, -0.48, 0.08);
  const aN9 = addAtom('N', -3.28, -1.26, 0.04);
  const aNH2 = addAtom('N', -1.32, 1.44, 0.0);
  const aH1 = addAtom('H', -0.58, 1.72, 0.0);
  const aH2 = addAtom('H', -2.02, 1.92, 0.0);

  addBond(aN1, aC6, true); addBond(aC6, aC5); addBond(aC5, aC4, true);
  addBond(aC4, aN3); addBond(aN3, aC2, true); addBond(aC2, aN1);
  addBond(aC5, aN7); addBond(aN7, aC8, true); addBond(aC8, aN9); addBond(aN9, aC4);
  addBond(aC6, aNH2); addBond(aNH2, aH1); addBond(aNH2, aH2);
  addSugarPhosphate(aN9, -1);

  // --- THYMINE (Pyrimidine: 6-ring + Methyl) ---
  const tN3 = addAtom('N', 1.18, 0.0, 0.0);
  const tH3 = addAtom('H', 0.46, 0.0, 0.0);
  const tC4 = addAtom('C', 1.85, 0.88, 0.0);
  const tO4 = addAtom('O', 1.24, 1.68, 0.0);
  const tC5 = addAtom('C', 2.86, 0.72, 0.0);
  const tMe = addAtom('C', 3.66, 1.54, 0.08);
  const tC6 = addAtom('C', 3.12, -0.24, 0.0);
  const tN1 = addAtom('N', 2.48, -1.04, 0.0);
  const tC2 = addAtom('C', 1.48, -0.92, 0.0);
  const tO2 = addAtom('O', 0.82, -1.66, 0.0);

  addBond(tN3, tH3); addBond(tN3, tC4); addBond(tC4, tO4, true);
  addBond(tC4, tC5); addBond(tC5, tMe); addBond(tC5, tC6, true);
  addBond(tC6, tN1); addBond(tN1, tC2); addBond(tC2, tN3); addBond(tC2, tO2, true);
  addSugarPhosphate(tN1, 1);

  // Subtle glowing aromatic ring pi-orbital discs
  const ringDiscMat = new THREE.MeshBasicMaterial({
    color: '#5ae6d8',
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  ringDiscMat.userData.baseOpacity = 0.14;
  const r1 = new THREE.Mesh(new THREE.CircleGeometry(0.75, 6), ringDiscMat);
  r1.position.set(-1.55, -0.46, 0);
  const r2 = new THREE.Mesh(new THREE.CircleGeometry(0.78, 6), ringDiscMat);
  r2.position.set(2.15, -0.08, 0);
  group.add(r1, r2);

  // Glowing animated Hydrogen Bond bridges!
  const hBondBeads = [];
  const hBeadGeo = new THREE.SphereGeometry(0.085, 14, 14);
  const hBeadMat = new THREE.MeshBasicMaterial({ color: '#ffd996', transparent: true, opacity: 0.94 });
  hBeadMat.userData.baseOpacity = 0.94;

  [[aH1, tO4], [aN1, tH3]].forEach(([pA, pB]) => {
    group.add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.LineCurve3(pA, pB), 16, 0.036, 8, false),
      createGluonMaterial('#5ce8c8', '#ffd996')
    ));
    for (let k = 1; k <= 4; k++) {
      const b = new THREE.Mesh(hBeadGeo, hBeadMat);
      b.position.lerpVectors(pA, pB, k / 5);
      b.userData.phase = k * 0.9;
      hBondBeads.push(b);
      group.add(b);
    }
  });

  return {
    group,
    anchorToNext: new THREE.Vector3(0, 0, 0),
    scaleRatioToNext: 0.24,
    update(elapsed, localT, opacity, pulse) {
      group.rotation.y = Math.sin(elapsed * 0.35) * 0.26;
      group.rotation.x = Math.cos(elapsed * 0.28) * 0.12;
      hBondBeads.forEach(b => {
        b.scale.setScalar(0.85 + Math.sin(elapsed * 5.0 + b.userData.phase) * 0.25 + pulse * 0.45);
      });
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 5. DUPLA HÉLICE DE DNA (2×10^-9 m) — COM ANÉIS AROMÁTICOS PLANARES DE BASES!
// =========================================================================
export function buildDnaScene(shared) {
  const group = new THREE.Group();
  const helixGroup = new THREE.Group();
  helixGroup.rotation.z = -0.32;
  group.add(helixGroup);

  const turns = 2.6;
  const height = 10.8;
  const radius = 1.5;
  const grooveAngle = THREE.MathUtils.degToRad(142);
  const steps = 150;
  const ptsA = [];
  const ptsB = [];

  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const y = (u - 0.5) * height;
    const ang = u * Math.PI * 2 * turns;
    ptsA.push(new THREE.Vector3(Math.cos(ang) * radius, y, Math.sin(ang) * radius));
    ptsB.push(new THREE.Vector3(Math.cos(ang + grooveAngle) * radius, y, Math.sin(ang + grooveAngle) * radius));
  }

  const backboneMat = new THREE.MeshPhysicalMaterial({
    color: '#5cd8d2',
    roughness: 0.18,
    metalness: 0.42,
    clearcoat: 1.0,
    emissive: '#0c3f47',
    emissiveIntensity: 0.5
  });
  helixGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 160, 0.12, 14, false), backboneMat));
  helixGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 160, 0.12, 14, false), backboneMat));

  // Sculpted planar hexagonal ring plate geometry for nitrogenous bases!
  const hexPlateGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.065, 6);
  const pentPlateGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.065, 5);
  const linkCylGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.55, 8);
  linkCylGeo.rotateZ(Math.PI / 2);
  const beadGeo = new THREE.SphereGeometry(0.18, 18, 18);
  const hDotGeo = new THREE.SphereGeometry(0.048, 10, 10);

  const matA = new THREE.MeshPhysicalMaterial({ color: '#ff8552', roughness: 0.22, metalness: 0.25, clearcoat: 0.85, emissive: '#692008', emissiveIntensity: 0.42 });
  const matT = new THREE.MeshPhysicalMaterial({ color: '#ffd366', roughness: 0.22, metalness: 0.25, clearcoat: 0.85, emissive: '#634608', emissiveIntensity: 0.42 });
  const matC = new THREE.MeshPhysicalMaterial({ color: '#4ad6ff', roughness: 0.22, metalness: 0.25, clearcoat: 0.85, emissive: '#0a4463', emissiveIntensity: 0.42 });
  const matG = new THREE.MeshPhysicalMaterial({ color: '#58f0a8', roughness: 0.22, metalness: 0.25, clearcoat: 0.85, emissive: '#0a5232', emissiveIntensity: 0.42 });
  const beadMat = new THREE.MeshPhysicalMaterial({ color: '#ffbe66', roughness: 0.18, metalness: 0.45, clearcoat: 1.0, emissive: '#59330a', emissiveIntensity: 0.35 });
  const hDotMat = new THREE.MeshBasicMaterial({ color: '#fff3cf', transparent: true, opacity: 0.85 });
  hDotMat.userData.baseOpacity = 0.85;

  const rand = mulberry32(404);
  const xAxis = new THREE.Vector3(1, 0, 0);

  for (let i = 0; i < 28; i++) {
    const u = (i + 0.5) / 28;
    const y = (u - 0.5) * height;
    const ang = u * Math.PI * 2 * turns;
    const pA = new THREE.Vector3(Math.cos(ang) * radius, y, Math.sin(ang) * radius);
    const pB = new THREE.Vector3(Math.cos(ang + grooveAngle) * radius, y, Math.sin(ang + grooveAngle) * radius);

    const b1 = new THREE.Mesh(beadGeo, beadMat);
    b1.position.copy(pA);
    const b2 = new THREE.Mesh(beadGeo, beadMat);
    b2.position.copy(pB);
    helixGroup.add(b1, b2);

    const dir = pB.clone().sub(pA);
    const len = dir.length();
    dir.normalize();
    const rungGroup = new THREE.Group();
    rungGroup.position.copy(pA).addScaledVector(dir, len * 0.5);
    rungGroup.quaternion.setFromUnitVectors(xAxis, dir);

    const isAT = rand() < 0.5;
    const flip = rand() < 0.5;
    const leftMat = isAT ? (flip ? matA : matT) : (flip ? matG : matC);
    const rightMat = isAT ? (flip ? matT : matA) : (flip ? matC : matG);

    // Purine (fused 6+5 aromatic rings) + Pyrimidine (6 ring) aligned cleanly across the rung!
    const buildPurine = (mat, sign) => {
      const g = new THREE.Group();
      const hex = new THREE.Mesh(hexPlateGeo, mat);
      hex.position.x = sign * 0.34;
      const pent = new THREE.Mesh(pentPlateGeo, mat);
      pent.position.x = sign * 0.72;
      const stem = new THREE.Mesh(linkCylGeo, mat);
      stem.position.x = sign * 1.02;
      g.add(hex, pent, stem);
      return g;
    };
    const buildPyrimidine = (mat, sign) => {
      const g = new THREE.Group();
      const hex = new THREE.Mesh(hexPlateGeo, mat);
      hex.position.x = sign * 0.42;
      const stem = new THREE.Mesh(linkCylGeo, mat);
      stem.position.x = sign * 0.92;
      g.add(hex, stem);
      return g;
    };

    rungGroup.add(flip ? buildPurine(leftMat, -1) : buildPyrimidine(leftMat, -1));
    rungGroup.add(flip ? buildPyrimidine(rightMat, 1) : buildPurine(rightMat, 1));

    // Double (A-T) or Triple (C-G) glowing hydrogen bond dots
    const hCount = isAT ? 2 : 3;
    for (let h = 0; h < hCount; h++) {
      const dot = new THREE.Mesh(hDotGeo, hDotMat);
      dot.position.set(0, 0, (h - (hCount - 1) / 2) * 0.16);
      rungGroup.add(dot);
    }
    helixGroup.add(rungGroup);
  }

  return {
    group,
    anchorToNext: new THREE.Vector3(0, 0, 0),
    scaleRatioToNext: 0.2,
    update(elapsed, localT, opacity, pulse) {
      helixGroup.rotation.y = elapsed * 0.26;
      helixGroup.scale.setScalar(1 + pulse * 0.08);
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 6. CROMATINA & NUCLEOSSOMOS (3×10^-8 m) — OCTÂMEROS DE HISTONAS MULTI-SUBUNIDADE!
// =========================================================================
export function buildChromatinScene(shared) {
  const group = new THREE.Group();
  const fiber = new THREE.Group();
  group.add(fiber);

  const histColors = ['#e8a654', '#d98842', '#f0be73', '#c77238'];
  const histMats = histColors.map(c => new THREE.MeshPhysicalMaterial({
    color: c,
    emissive: '#3d1d06',
    emissiveIntensity: 0.35,
    bumpMap: shared.organicBumpTex,
    bumpScale: 0.04,
    roughness: 0.32,
    metalness: 0.18,
    clearcoat: 0.72
  }));

  const strandAMat = new THREE.MeshPhysicalMaterial({ color: '#58e8dc', emissive: '#0e4c52', emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.35, clearcoat: 0.9 });
  const strandBMat = new THREE.MeshPhysicalMaterial({ color: '#8ab8ff', emissive: '#14306b', emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.35, clearcoat: 0.9 });

  const spoolCount = 8;
  const subGeo = new THREE.CapsuleGeometry(0.24, 0.34, 8, 14);
  const strandAPts = [];
  const strandBPts = [];

  for (let i = 0; i < spoolCount; i++) {
    const u = (i / (spoolCount - 1) - 0.5) * 2;
    const ang = i * 1.15;
    const rad = 1.65;
    const center = new THREE.Vector3(Math.cos(ang) * rad, u * 3.8, Math.sin(ang) * rad);

    // Sculpt each Histone Octamer out of 8 distinct intertwined protein lobes (H2A, H2B, H3, H4)!
    const octamer = new THREE.Group();
    octamer.position.copy(center);
    octamer.rotation.set(0.35, ang, 0.5);
    for (let s = 0; s < 8; s++) {
      const a = (s / 8) * Math.PI * 2;
      const layer = s < 4 ? 0.16 : -0.16;
      const lobe = new THREE.Mesh(subGeo, histMats[s % 4]);
      lobe.position.set(Math.cos(a) * 0.44, layer, Math.sin(a) * 0.44);
      lobe.rotation.set(0.4 * Math.sin(a), a, 0.4 * Math.cos(a));
      octamer.add(lobe);
    }
    fiber.add(octamer);

    const quat = octamer.quaternion;
    const wrapSteps = 26;
    for (let k = 0; k <= wrapSteps; k++) {
      const wt = k / wrapSteps;
      const wAng = wt * Math.PI * 3.3;
      const basePt = new THREE.Vector3(Math.cos(wAng) * 0.88, (wt - 0.5) * 0.56, Math.sin(wAng) * 0.88);
      const twist = wt * Math.PI * 10.0;
      const offA = new THREE.Vector3(Math.cos(twist) * 0.08, Math.sin(twist) * 0.08, 0);
      strandAPts.push(basePt.clone().add(offA).applyQuaternion(quat).add(center));
      strandBPts.push(basePt.clone().sub(offA).applyQuaternion(quat).add(center));
    }
  }

  fiber.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandAPts), 340, 0.055, 8, false), strandAMat));
  fiber.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandBPts), 340, 0.055, 8, false), strandBMat));

  return {
    group,
    anchorToNext: new THREE.Vector3(-0.38, 0.15, 0),
    scaleRatioToNext: 0.22,
    update(elapsed, localT, opacity, pulse) {
      fiber.rotation.y = elapsed * 0.18;
      fiber.rotation.z = Math.sin(elapsed * 0.24) * 0.12;
      fiber.scale.setScalar(1 + pulse * 0.07);
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 7. CÉLULA HUMANA (10^-5 m) — REBUILD MUSEU XVIVO: MEMBRANA COM MICROVILOSIDADES,
//    POROS NUCLEARES, RER COM 320 RIBOSSOMOS, MITOCÔNDRIAS COM CRISTAS EM ZIG-ZAG,
//    GOLGI, CENTRÍOLOS 9-TRIPLETES E VESÍCULAS MOTORAS KINESINA!
// =========================================================================
export function buildCellScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(606);

  // 1. Organic sculpted plasma membrane with gentle cellular microvilli undulations!
  const memGeo = new THREE.SphereGeometry(3.7, 68, 68);
  const mPos = memGeo.attributes.position;
  for (let i = 0; i < mPos.count; i++) {
    const vx = mPos.getX(i);
    const vy = mPos.getY(i);
    const vz = mPos.getZ(i);
    const n = fbm3D(vx * 0.9 + 1.2, vy * 0.9 - 0.8, vz * 0.9 + 2.4, 3);
    const villi = Math.pow(Math.max(0, Math.sin(vx * 3.4) * Math.cos(vy * 3.4) * Math.sin(vz * 3.4)), 3.0) * 0.16;
    const scale = 0.96 + n * 0.09 + villi;
    mPos.setXYZ(i, vx * scale * 1.05, vy * scale * 0.95, vz * scale * 1.02);
  }
  memGeo.computeVertexNormals();
  const membrane = new THREE.Mesh(memGeo, createFresnelShellMaterial('#0c3b66', '#69dcff', 2.3, 0.085));
  group.add(membrane);

  // 2. Detailed Double-Envelope Nucleus with 42 8-Fold Nuclear Pore Complexes + Internal Chromatin!
  const nucGroup = new THREE.Group();
  nucGroup.position.set(-0.38, 0.15, 0.0);
  group.add(nucGroup);

  nucGroup.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.32, 48, 48),
    createFresnelShellMaterial('#2d1c72', '#b094ff', 2.0, 0.24)
  ));

  // Tangled glowing 3D chromatin fibers visible inside the translucent nucleus!
  const chromMat = createGluonMaterial('#8c70ff', '#62e6ff');
  for (let c = 0; c < 6; c++) {
    const pts = [];
    let cur = new THREE.Vector3((rand() - 0.5) * 1.2, (rand() - 0.5) * 1.2, (rand() - 0.5) * 1.2);
    for (let k = 0; k < 12; k++) {
      pts.push(cur.clone());
      cur.add(new THREE.Vector3((rand() - 0.5) * 0.7, (rand() - 0.5) * 0.7, (rand() - 0.5) * 0.7));
      if (cur.length() > 1.05) cur.setLength(1.05);
    }
    nucGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 42, 0.028, 6, false), chromMat));
  }

  // Dense luminous Nucleolus inside the nucleus
  const nucleolus = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 28, 28),
    createPlasmaMaterial('#662e8f', '#ffd8b0', '#fff0d6', 2.2)
  );
  nucleolus.position.set(0.18, 0.12, 0.12);
  nucGroup.add(nucleolus);

  // 42 Instanced Nuclear Pore Complex rings dotted across nuclear envelope
  const poreGeo = new THREE.TorusGeometry(0.075, 0.022, 8, 12);
  const poreMat = new THREE.MeshPhysicalMaterial({ color: '#d5c2ff', emissive: '#4d3299', emissiveIntensity: 0.45, roughness: 0.25, clearcoat: 0.8 });
  const pores = new THREE.InstancedMesh(poreGeo, poreMat, 42);
  const pDummy = new THREE.Object3D();
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 42; i++) {
    const y = 1 - (i / 41) * 2;
    const rY = Math.sqrt(Math.max(0, 1 - y * y));
    const th = golden * i;
    const dir = new THREE.Vector3(Math.cos(th) * rY, y, Math.sin(th) * rY).normalize();
    pDummy.position.copy(dir).multiplyScalar(1.33);
    pDummy.lookAt(dir.clone().multiplyScalar(3));
    pDummy.updateMatrix();
    pores.setMatrixAt(i, pDummy.matrix);
  }
  nucGroup.add(pores);

  // 3. Layered Undulating Rough Endoplasmic Reticulum (rER) + 320 Studded Ribosome Pearls!
  const erMat = new THREE.MeshPhysicalMaterial({
    color: '#3884c2',
    emissive: '#0c2a4d',
    emissiveIntensity: 0.42,
    bumpMap: shared.organicBumpTex,
    bumpScale: 0.03,
    roughness: 0.28,
    clearcoat: 0.7,
    transparent: true,
    opacity: 0.76
  });
  erMat.userData.baseOpacity = 0.76;

  const riboPositions = [];
  for (let i = 0; i < 6; i++) {
    const r = 1.56 + i * 0.18;
    const erPts = [];
    const startAng = i * 0.45 - 0.8;
    const spanAng = Math.PI * (1.05 + (i % 2) * 0.2);
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      const a = startAng + u * spanAng;
      const wave = Math.sin(u * Math.PI * 5 + i) * 0.14;
      const pt = new THREE.Vector3(
        Math.cos(a) * (r + wave),
        (i - 2.5) * 0.22 + Math.cos(u * Math.PI * 3) * 0.12,
        Math.sin(a) * (r + wave)
      );
      erPts.push(pt);
      if (k > 1 && k < 23 && riboPositions.length < 320) {
        for (let b = 0; b < 2; b++) {
          riboPositions.push(pt.clone().add(new THREE.Vector3((rand() - 0.5) * 0.16, (rand() - 0.5) * 0.16, (rand() - 0.5) * 0.16)));
        }
      }
    }
    const erTube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(erPts), 40, 0.085, 10, false), erMat);
    erTube.position.copy(nucGroup.position);
    group.add(erTube);
  }

  const riboGeo = new THREE.SphereGeometry(0.036, 8, 8);
  const riboMat = new THREE.MeshPhysicalMaterial({ color: '#ffd98c', emissive: '#6e440a', emissiveIntensity: 0.45, roughness: 0.25 });
  const ribos = new THREE.InstancedMesh(riboGeo, riboMat, riboPositions.length);
  riboPositions.forEach((p, idx) => {
    pDummy.position.copy(p).add(nucGroup.position);
    pDummy.rotation.set(0, 0, 0);
    pDummy.scale.setScalar(0.85 + rand() * 0.4);
    pDummy.updateMatrix();
    ribos.setMatrixAt(idx, pDummy.matrix);
  });
  group.add(ribos);

  // 4. 14 Sculpted Mitochondria with Continuous Serpentine Zig-Zagging Inner Cristae Ribbons!
  const mitoOuterMat = new THREE.MeshPhysicalMaterial({
    color: '#eb6e34',
    emissive: '#591c06',
    emissiveIntensity: 0.35,
    bumpMap: shared.organicBumpTex,
    bumpScale: 0.025,
    roughness: 0.2,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.62
  });
  mitoOuterMat.userData.baseOpacity = 0.62;
  const cristaMat = new THREE.MeshPhysicalMaterial({ color: '#ffdf9e', emissive: '#a85a14', emissiveIntensity: 0.65, roughness: 0.25 });

  // Build serpentine folded inner cristae tube geometry once & reuse across all 14 mitochondria!
  const cristaPts = [];
  for (let k = 0; k <= 16; k++) {
    const u = k / 16;
    const y = (u - 0.5) * 0.68;
    const zig = (k % 2 === 0 ? 1 : -1) * 0.14;
    cristaPts.push(new THREE.Vector3(zig, y, Math.sin(u * Math.PI * 3) * 0.06));
  }
  const cristaTubeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cristaPts), 48, 0.028, 6, false);
  const mitoShellGeo = new THREE.CapsuleGeometry(0.24, 0.6, 12, 20);

  const mitochondria = [];
  for (let i = 0; i < 14; i++) {
    const th = (i / 14) * Math.PI * 2 + rand() * 0.35;
    const ph = 0.48 + rand() * 2.15;
    const r = 2.05 + rand() * 1.15;
    const mGroup = new THREE.Group();
    mGroup.add(new THREE.Mesh(mitoShellGeo, mitoOuterMat));
    mGroup.add(new THREE.Mesh(cristaTubeGeo, cristaMat));
    mGroup.position.set(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.82, r * Math.sin(ph) * Math.sin(th));
    mGroup.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    mGroup.userData.basePos = mGroup.position.clone();
    mGroup.userData.phase = rand() * 6.28;
    mitochondria.push(mGroup);
    group.add(mGroup);
  }

  // 5. Sculpted 6-Stack Golgi Apparatus with Bulbous Cisternal Rims + Budding Secretory Vesicles!
  const golgi = new THREE.Group();
  golgi.position.set(1.65, -0.82, 0.72);
  golgi.rotation.set(0.48, -0.58, 0.38);
  const golgiMat = new THREE.MeshPhysicalMaterial({
    color: '#3ad4a8',
    emissive: '#0c4738',
    emissiveIntensity: 0.45,
    bumpMap: shared.organicBumpTex,
    bumpScale: 0.02,
    roughness: 0.24,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.86
  });
  golgiMat.userData.baseOpacity = 0.86;
  const bulbGeo = new THREE.SphereGeometry(0.095, 12, 12);
  for (let i = 0; i < 6; i++) {
    const rad = 0.48 + i * 0.13;
    const arcLen = Math.PI * 0.72;
    const arc = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.052, 12, 32, arcLen), golgiMat);
    arc.position.z = (i - 2.5) * 0.085;
    // Dilated secretory bulbs at both tips of each Golgi cisterna!
    const b1 = new THREE.Mesh(bulbGeo, golgiMat);
    b1.position.set(rad, 0, arc.position.z);
    const b2 = new THREE.Mesh(bulbGeo, golgiMat);
    b2.position.set(Math.cos(arcLen) * rad, Math.sin(arcLen) * rad, arc.position.z);
    golgi.add(arc, b1, b2);
  }
  for (let v = 0; v < 18; v++) {
    const ves = new THREE.Mesh(new THREE.SphereGeometry(0.05 + rand() * 0.05, 10, 10), golgiMat);
    ves.position.set((rand() - 0.5) * 1.4, 0.5 + rand() * 0.9, (rand() - 0.5) * 0.9);
    golgi.add(ves);
  }
  group.add(golgi);

  // 6. Orthogonal Pair of 9-Triplet Centrioles (Centrosome) + 26 Microtubule Tracks with Moving Kinesin Cargos!
  const centrosome = new THREE.Group();
  centrosome.position.set(1.18, 0.92, 0.55);
  const centMat = new THREE.MeshPhysicalMaterial({ color: '#ffd978', emissive: '#6e4e0a', emissiveIntensity: 0.55, roughness: 0.25, clearcoat: 0.8 });
  const bladeGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.36, 6);
  const buildCentriole = () => {
    const cg = new THREE.Group();
    for (let b = 0; b < 9; b++) {
      const a = (b / 9) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, centMat);
      blade.position.set(Math.cos(a) * 0.11, 0, Math.sin(a) * 0.11);
      cg.add(blade);
    }
    return cg;
  };
  const c1 = buildCentriole();
  const c2 = buildCentriole();
  c2.rotation.z = Math.PI / 2;
  c2.position.set(0.24, -0.06, 0.08);
  centrosome.add(c1, c2);
  group.add(centrosome);

  // Radiating Cytoskeleton Microtubule curves + actively moving golden Kinesin cargo vesicles!
  const trackCurves = [];
  const trackMat = new THREE.MeshBasicMaterial({
    color: '#63d6ff',
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  trackMat.userData.baseOpacity = 0.24;

  for (let i = 0; i < 24; i++) {
    const dir = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
    const mid = centrosome.position.clone().lerp(dir.clone().multiplyScalar(3.45), 0.5).add(
      new THREE.Vector3((rand() - 0.5) * 0.9, (rand() - 0.5) * 0.9, (rand() - 0.5) * 0.9)
    );
    const curve = new THREE.CatmullRomCurve3([centrosome.position.clone(), mid, dir.clone().multiplyScalar(3.48)]);
    trackCurves.push(curve);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.012, 5, false), trackMat));
  }

  const cargoGeo = new THREE.SphereGeometry(0.068, 12, 12);
  const cargoMat = new THREE.MeshPhysicalMaterial({ color: '#ffea9e', emissive: '#c47e18', emissiveIntensity: 0.8, roughness: 0.2 });
  const cargos = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(cargoGeo, cargoMat);
    m.userData = { curve: trackCurves[i % trackCurves.length], phase: rand(), speed: 0.14 + rand() * 0.12 };
    cargos.push(m);
    group.add(m);
  }

  // 7. Lysosomes & Peroxisomes (translucent emerald enzyme vesicles)
  const lysoMat = createFresnelShellMaterial('#195c38', '#78f5ad', 2.0, 0.28);
  const enzymeMat = new THREE.MeshBasicMaterial({ color: '#b5ffd4', transparent: true, opacity: 0.8 });
  enzymeMat.userData.baseOpacity = 0.8;
  for (let i = 0; i < 8; i++) {
    const lg = new THREE.Group();
    const r = 0.2 + rand() * 0.12;
    lg.add(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 16), lysoMat));
    for (let e = 0; e < 4; e++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 8, 8), enzymeMat);
      dot.position.set((rand() - 0.5) * r * 0.8, (rand() - 0.5) * r * 0.8, (rand() - 0.5) * r * 0.8);
      lg.add(dot);
    }
    const rad = 1.9 + rand() * 1.2;
    const th = rand() * Math.PI * 2;
    const ph = Math.acos(2 * rand() - 1);
    lg.position.set(rad * Math.sin(ph) * Math.cos(th), rad * Math.cos(ph) * 0.85, rad * Math.sin(ph) * Math.sin(th));
    group.add(lg);
  }

  return {
    group,
    anchorToNext: new THREE.Vector3(0, 0, 0),
    scaleRatioToNext: 0.68 / 3.7,
    update(elapsed, localT, opacity, pulse) {
      group.rotation.y = elapsed * 0.1;
      mitochondria.forEach(m => {
        const p = m.userData.phase;
        m.position.y = m.userData.basePos.y + Math.sin(elapsed * 0.9 + p) * 0.11;
        m.rotation.z += 0.003;
      });
      // Animate Kinesin cargo vesicles smoothly riding along the microtubule highway!
      cargos.forEach(c => {
        const u = (c.userData.phase + elapsed * c.userData.speed) % 1.0;
        c.position.copy(c.userData.curve.getPoint(u));
      });
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 8. CAPILAR & HEMÁCIAS (10^-4 m) — PAREDE ENDOTELIAL + LEUCÓCITO COM MICROVILOSIDADES
//    + 42 HEMÁCIAS BICÔNCAVAS EM FLUXO LAMINAR + PLAQUETAS ESTRELADAS!
// =========================================================================
export function buildBloodstreamScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(801);

  const vesselCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-12, -1.1, -2.2),
    new THREE.Vector3(-4, 0.25, 0.3),
    new THREE.Vector3(4, -0.2, -0.25),
    new THREE.Vector3(12, 0.9, 2.0)
  ]);

  // Organic displaced endothelial capillary wall
  const vesselGeo = new THREE.TubeGeometry(vesselCurve, 64, 3.65, 36, false);
  const vPos = vesselGeo.attributes.position;
  for (let i = 0; i < vPos.count; i++) {
    const vx = vPos.getX(i);
    const vy = vPos.getY(i);
    const vz = vPos.getZ(i);
    const n = fbm3D(vx * 0.6, vy * 0.6, vz * 0.6, 3) * 0.22;
    vPos.setXYZ(i, vx, vy * (1 + n * 0.25), vz * (1 + n * 0.25));
  }
  vesselGeo.computeVertexNormals();
  const vessel = new THREE.Mesh(vesselGeo, createFresnelShellMaterial('#470b14', '#e34f68', 2.2, 0.17));
  group.add(vessel);

  // Hero Sculpted Leukocyte (Neutrophil, r=0.68) right at (0,0,0) matching Célula Humana!
  const heroCell = new THREE.Group();
  const leuGeo = new THREE.SphereGeometry(0.68, 48, 48);
  const lp = leuGeo.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const vx = lp.getX(i);
    const vy = lp.getY(i);
    const vz = lp.getZ(i);
    const ruffle = 1 + Math.pow(Math.abs(Math.sin(vx * 14) * Math.cos(vy * 14) * Math.sin(vz * 14)), 1.5) * 0.14;
    lp.setXYZ(i, vx * ruffle, vy * ruffle, vz * ruffle);
  }
  leuGeo.computeVertexNormals();
  heroCell.add(new THREE.Mesh(leuGeo, createFresnelShellMaterial('#124a78', '#75e0ff', 2.1, 0.2)));

  // Authentic 3-lobed neutrophil nucleus connected by thin chromatin bridges!
  const lobeMat = createPlasmaMaterial('#362880', '#b89eff', '#eee0ff', 3.1);
  [[-0.18, 0.14, 0.05], [0.2, 0.06, -0.1], [-0.04, -0.2, 0.12]].forEach(([x, y, z]) => {
    const lb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 18), lobeMat);
    lb.position.set(x, y, z);
    heroCell.add(lb);
  });
  group.add(heroCell);

  // 42 High-Res Biconcave Red Blood Cells (48-segment Evans-Fung profile + organic bump + IBL clearcoat!)
  const rbcProfile = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const angle = t * Math.PI;
    const r = Math.sin(angle);
    const sign = t <= 0.5 ? 1 : -1;
    const y = sign * 0.5 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.21 + 2.0 * r * r - 1.12 * r * r * r * r);
    rbcProfile.push(new THREE.Vector2(r * 0.72, y * 0.72));
  }
  const rbcGeo = new THREE.LatheGeometry(rbcProfile, 44);
  const rbcMat = new THREE.MeshPhysicalMaterial({
    color: '#c41626',
    emissive: '#4a050b',
    emissiveIntensity: 0.45,
    bumpMap: shared.organicBumpTex,
    bumpScale: 0.015,
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12
  });

  const cells = [];
  for (let i = 0; i < 42; i++) {
    const mesh = new THREE.Mesh(rbcGeo, rbcMat);
    const u = rand();
    const radial = 0.88 + Math.sqrt(rand()) * 1.6;
    const ang = rand() * Math.PI * 2;
    // Authentic laminar Poiseuille flow: RBCs closer to center flow faster than near walls!
    const laminarFactor = 1.0 - Math.pow(radial / 2.8, 2.0) * 0.55;
    mesh.userData = {
      u,
      speed: (0.04 + rand() * 0.025) * laminarFactor,
      offY: Math.cos(ang) * radial,
      offZ: Math.sin(ang) * radial,
      rotSpeed: new THREE.Vector3((rand() - 0.5) * 0.75, (rand() - 0.5) * 0.75, (rand() - 0.5) * 0.75)
    };
    mesh.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    mesh.scale.setScalar(0.8 + rand() * 0.34);
    cells.push(mesh);
    group.add(mesh);
  }

  // 18 Spiky Star-Shaped Platelets (Plaquetas) drifting in the bloodstream!
  const platMat = new THREE.MeshPhysicalMaterial({ color: '#ffd99e', emissive: '#6e4c18', emissiveIntensity: 0.4, roughness: 0.3, clearcoat: 0.7 });
  const platBodyGeo = new THREE.IcosahedronGeometry(0.14, 1);
  const spikeGeo = new THREE.ConeGeometry(0.032, 0.22, 5);
  const platelets = [];
  for (let i = 0; i < 18; i++) {
    const pg = new THREE.Group();
    pg.add(new THREE.Mesh(platBodyGeo, platMat));
    for (let s = 0; s < 6; s++) {
      const sp = new THREE.Mesh(spikeGeo, platMat);
      const d = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
      sp.position.copy(d).multiplyScalar(0.16);
      sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      pg.add(sp);
    }
    const radial = 0.9 + rand() * 1.5;
    const ang = rand() * Math.PI * 2;
    pg.userData = { u: rand(), speed: 0.055 + rand() * 0.03, offY: Math.cos(ang) * radial, offZ: Math.sin(ang) * radial };
    platelets.push(pg);
    group.add(pg);
  }

  const pCount = 520;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const pt = vesselCurve.getPoint(rand());
    pPos[i * 3] = pt.x + (rand() - 0.5) * 4.5;
    pPos[i * 3 + 1] = pt.y + (rand() - 0.5) * 4.5;
    pPos[i * 3 + 2] = pt.z + (rand() - 0.5) * 4.5;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.11,
    map: shared.glowTex,
    color: '#ffc6b8',
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  pMat.userData.baseOpacity = 0.4;
  group.add(new THREE.Points(pGeo, pMat));

  return {
    group,
    anchorToNext: new THREE.Vector3(0.05, 0.35, 0.12),
    scaleRatioToNext: 0.15,
    update(elapsed, localT, opacity, pulse) {
      heroCell.rotation.y = elapsed * 0.24;
      heroCell.position.y = Math.sin(elapsed * 1.2) * 0.07;
      cells.forEach(c => {
        const d = c.userData;
        const u = (d.u + elapsed * d.speed) % 1.0;
        const pt = vesselCurve.getPoint(u);
        c.position.set(pt.x, pt.y + d.offY, pt.z + d.offZ);
        c.rotation.x += d.rotSpeed.x * 0.015;
        c.rotation.y += d.rotSpeed.y * 0.015;
        c.rotation.z += d.rotSpeed.z * 0.015;
      });
      platelets.forEach(p => {
        const d = p.userData;
        const u = (d.u + elapsed * d.speed) % 1.0;
        const pt = vesselCurve.getPoint(u);
        p.position.set(pt.x, pt.y + d.offY, pt.z + d.offZ);
        p.rotation.y += 0.02;
      });
      vessel.scale.setScalar(1 + Math.sin(elapsed * 2.4) * 0.025);
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}
