import * as THREE from 'three';
import {
  mulberry32,
  fbm3D,
  createSolarPanelTexture,
  createIssModuleTexture,
  createNebulaCloudTexture
} from '../engine/noise.js';
import {
  createEarthShaderMaterial,
  createAtmosphereMaterial,
  createAuroraMaterial,
  createWaterShaderMaterial
} from '../engine/shaders.js';
import { applyGroupOpacity } from './microScenes.js';

// =========================================================================
// 11. VALE & CORDILHEIRA ALPINA (10^3 m) — ANFITEATRO NEVADO, LAGO REFLETIVO,
//     RIO GLACIAL, PINHEIROS EM 3 CAMADAS E CABANAS ALPINAS 3D!
// =========================================================================
export function buildMountainValleyScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(1103);

  const size = 21;
  const segs = 112;
  const geo = new THREE.PlaneGeometry(size, size, segs, segs);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cWaterBed = new THREE.Color('#091b2e');
  const cMeadow = new THREE.Color('#1d4b34');
  const cRock = new THREE.Color('#3b4454');
  const cSnow = new THREE.Color('#c2d2e4');
  const tmp = new THREE.Color();

  const treeSpots = [];
  const cabinSpots = [];

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const radialDist = Math.hypot(x, z);
    const distCenter = Math.sqrt(x * x * 0.72 + z * z * 1.05);

    const frontOpen = z > 0.4 ? Math.max(0.14, 1 - Math.min(1, (z - 0.4) / 4.2)) : 1.0;
    const valleyBowl = Math.min(1, Math.pow(distCenter / 4.4, 1.75)) * frontOpen;

    const n1 = fbm3D(x * 0.22 + 4.2, 0.5, z * 0.22 - 2.1, 5);
    const n2 = fbm3D(x * 0.52 - 1.7, 1.1, z * 0.52 + 3.3, 3);
    const ridge1 = Math.pow(1 - Math.abs(n1 * 2 - 1), 1.8);
    const ridge2 = Math.pow(1 - Math.abs(n2 * 2 - 1), 1.6);

    const islandMask = Math.max(0, 1 - Math.pow(radialDist / 10.2, 4.2));
    const y = (-1.15 + valleyBowl * (1.85 + ridge1 * 3.6 + ridge2 * 1.35)) * islandMask - (1 - islandMask) * 1.4;
    pos.setY(i, y);

    if (y < -0.58) {
      tmp.copy(cWaterBed);
    } else if (y < 0.72) {
      tmp.copy(cMeadow).lerp(cRock, Math.max(0, (y + 0.2) * 0.58));
      if (y > -0.46 && y < 0.56 && islandMask > 0.45 && rand() < 0.11 && treeSpots.length < 340) {
        treeSpots.push(new THREE.Vector3(x, y, z));
      }
      if (y > -0.52 && y < -0.18 && z > -0.6 && z < 3.0 && Math.abs(x) < 3.4 && rand() < 0.035 && cabinSpots.length < 10) {
        cabinSpots.push(new THREE.Vector3(x, y, z));
      }
    } else if (y < 1.75) {
      tmp.copy(cRock).lerp(cSnow, Math.max(0, (y - 1.05) / 0.7));
    } else {
      tmp.copy(cSnow);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  group.add(new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      bumpMap: shared.organicBumpTex,
      bumpScale: 0.06,
      roughness: 0.84,
      metalness: 0.06
    })
  ));

  // Animated Reflective Alpine Lake Water Shader
  const lake = new THREE.Mesh(new THREE.CircleGeometry(3.4, 64), createWaterShaderMaterial());
  lake.rotation.x = -Math.PI / 2;
  lake.position.y = -0.6;
  group.add(lake);

  // Shimmering glacial meltwater river descending from the back snow saddle into the alpine lake!
  const riverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.8, 1.35, -5.2),
    new THREE.Vector3(-1.1, 0.45, -3.8),
    new THREE.Vector3(-0.6, -0.25, -2.5),
    new THREE.Vector3(-0.2, -0.56, -1.4)
  ]);
  const riverMat = new THREE.MeshPhysicalMaterial({
    color: '#2b78a8',
    emissive: '#0c2f4a',
    emissiveIntensity: 0.35,
    roughness: 0.1,
    metalness: 0.25,
    clearcoat: 1.0
  });
  group.add(new THREE.Mesh(new THREE.TubeGeometry(riverCurve, 24, 0.11, 6, false), riverMat));

  // Multi-tiered Alpine Pine Trees
  const trunkGeo = new THREE.CylinderGeometry(0.025, 0.038, 0.2, 5);
  trunkGeo.translate(0, 0.1, 0);
  const tier1Geo = new THREE.ConeGeometry(0.15, 0.28, 7);
  tier1Geo.translate(0, 0.25, 0);
  const tier2Geo = new THREE.ConeGeometry(0.115, 0.24, 7);
  tier2Geo.translate(0, 0.39, 0);
  const tier3Geo = new THREE.ConeGeometry(0.075, 0.18, 7);
  tier3Geo.translate(0, 0.51, 0);

  const trunkMat = new THREE.MeshStandardMaterial({ color: '#3b291e', roughness: 0.95 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: '#1b4f36', roughness: 0.85, flatShading: true });
  const topFoliageMat = new THREE.MeshStandardMaterial({ color: '#276646', roughness: 0.85, flatShading: true });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeSpots.length);
  const bough1 = new THREE.InstancedMesh(tier1Geo, foliageMat, treeSpots.length);
  const bough2 = new THREE.InstancedMesh(tier2Geo, foliageMat, treeSpots.length);
  const bough3 = new THREE.InstancedMesh(tier3Geo, topFoliageMat, treeSpots.length);
  const dummy = new THREE.Object3D();

  treeSpots.forEach((p, idx) => {
    dummy.position.copy(p);
    const sc = 0.62 + rand() * 0.65;
    dummy.scale.set(sc, sc * (0.9 + rand() * 0.35), sc);
    dummy.rotation.y = rand() * Math.PI * 2;
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);
    bough1.setMatrixAt(idx, dummy.matrix);
    bough2.setMatrixAt(idx, dummy.matrix);
    bough3.setMatrixAt(idx, dummy.matrix);
  });
  group.add(trunks, bough1, bough2, bough3);

  // Miniature 3D A-Frame Alpine Timber Cabins with Warm Glowing Windows along the shore!
  const cabinWoodMat = new THREE.MeshStandardMaterial({ color: '#452e20', roughness: 0.88 });
  const cabinRoofMat = new THREE.MeshStandardMaterial({ color: '#cbd8e8', roughness: 0.8 });
  const winGlowMat = new THREE.MeshBasicMaterial({ color: '#ffd485' });
  cabinSpots.forEach(p => {
    const cg = new THREE.Group();
    cg.position.set(p.x, p.y + 0.04, p.z);
    cg.rotation.y = rand() * Math.PI * 2;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.2), cabinWoodMat);
    base.position.y = 0.05;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 4), cabinRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 0.16;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.05), winGlowMat);
    win.position.set(0, 0.055, 0.105);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: shared.glowTex, color: '#ffbe66', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.72 })
    );
    halo.material.userData.baseOpacity = 0.72;
    halo.position.set(0, 0.08, 0.12);
    halo.scale.set(0.42, 0.42, 1);
    cg.add(base, roof, win, halo);
    group.add(cg);
  });

  // Soft translucent valley mist wisps
  const mistTex = createNebulaCloudTexture(88, 256);
  const clouds = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const cMat = new THREE.SpriteMaterial({
      map: mistTex,
      color: '#cfe2f7',
      transparent: true,
      opacity: 0.13,
      depthWrite: false
    });
    cMat.userData.baseOpacity = 0.13;
    const sp = new THREE.Sprite(cMat);
    sp.position.set((rand() - 0.5) * 12, 1.8 + rand() * 1.8, (rand() - 0.5) * 12);
    const w = 3.6 + rand() * 3.8;
    sp.scale.set(w, w * 0.34, 1);
    clouds.add(sp);
  }
  group.add(clouds);

  return {
    group,
    anchorToNext: new THREE.Vector3(0, -1.98, 0),
    scaleRatioToNext: 0.16,
    update(elapsed, localT, opacity, pulse) {
      group.rotation.y = Math.sin(elapsed * 0.14) * 0.26;
      clouds.rotation.y = elapsed * 0.025;
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 12. ÓRBITA BAIXA & ESTAÇÃO ESPACIAL (4×10^5 m) — ISS COM CANADARM2, NAVE DE CARGA & AURORA 3X
// =========================================================================
export function buildLowOrbitScene(shared) {
  const group = new THREE.Group();

  // Concentric curved Earth limb (r = 12.12 avoids z-fighting during 1:1 curvature lock into Planeta Terra!)
  const limbGroup = new THREE.Group();
  limbGroup.position.set(0, -14.2, 0);
  group.add(limbGroup);

  const sunDir = new THREE.Vector3(1.1, 0.35, 0.72).normalize();
  const limbEarthMat = createEarthShaderMaterial(
    shared.earthTex.dayTex,
    shared.earthTex.nightTex,
    shared.earthTex.bumpTex,
    shared.earthTex.cloudTex,
    sunDir
  );
  const limbEarth = new THREE.Mesh(new THREE.SphereGeometry(12.12, 72, 72), limbEarthMat);
  limbEarth.renderOrder = 1;
  limbGroup.add(limbEarth);

  const limbClouds = new THREE.Mesh(
    new THREE.SphereGeometry(12.28, 56, 56),
    new THREE.MeshStandardMaterial({
      map: shared.earthTex.cloudTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    })
  );
  limbClouds.material.userData.baseOpacity = 0.78;
  limbClouds.renderOrder = 2;
  limbGroup.add(limbClouds);
  const limbAtmo = new THREE.Mesh(new THREE.SphereGeometry(12.68, 56, 56), createAtmosphereMaterial('#4bb2ff'));
  limbAtmo.renderOrder = 3;
  limbGroup.add(limbAtmo);

  // =========================================================================
  // BREATHTAKING 3D SINUOUS AURORA BOREALIS CURTAINS (4 sweeping magnetic-oval ribbons!)
  // Extruded vertically along multi-wave 3D curves wrapping around Earth's polar limb!
  // =========================================================================
  function buildSweepingAuroraCurtain(curvePoints, height, phaseOffset) {
    const curve = new THREE.CatmullRomCurve3(curvePoints);
    const segsX = 96;
    const segsY = 14;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let ix = 0; ix <= segsX; ix++) {
      const u = ix / segsX;
      const basePt = curve.getPoint(u);
      // Local radial "up" pointing outward from Earth's center (0, -14.2, 0)
      const upDir = basePt.clone().sub(new THREE.Vector3(0, -14.2, 0)).normalize();
      for (let iy = 0; iy <= segsY; iy++) {
        const v = iy / segsY;
        const pt = basePt.clone().addScaledVector(upDir, v * height);
        positions.push(pt.x, pt.y, pt.z);
        uvs.push(u, v);
      }
    }

    for (let ix = 0; ix < segsX; ix++) {
      for (let iy = 0; iy < segsY; iy++) {
        const a = ix * (segsY + 1) + iy;
        const b = (ix + 1) * (segsY + 1) + iy;
        const c = (ix + 1) * (segsY + 1) + (iy + 1);
        const d = ix * (segsY + 1) + (iy + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, createAuroraMaterial(phaseOffset));
    mesh.renderOrder = 4;
    return mesh;
  }

  // 4 sweeping folded 3D Aurora drapery ribbons arcing gracefully over the curved blue atmosphere!
  group.add(buildSweepingAuroraCurtain([
    new THREE.Vector3(-7.4, -3.2, -1.6),
    new THREE.Vector3(-4.2, -2.05, -0.6),
    new THREE.Vector3(-1.2, -1.55, -1.5),
    new THREE.Vector3(2.2, -1.68, -0.7),
    new THREE.Vector3(5.6, -2.4, -1.9),
    new THREE.Vector3(8.0, -3.6, -2.8)
  ], 2.55, 0.0));

  group.add(buildSweepingAuroraCurtain([
    new THREE.Vector3(-6.8, -3.1, -2.6),
    new THREE.Vector3(-3.0, -1.95, -1.9),
    new THREE.Vector3(0.4, -1.52, -2.8),
    new THREE.Vector3(3.6, -1.95, -1.8),
    new THREE.Vector3(7.0, -3.25, -3.2)
  ], 2.9, 2.1));

  group.add(buildSweepingAuroraCurtain([
    new THREE.Vector3(-5.8, -2.75, -3.8),
    new THREE.Vector3(-1.8, -1.75, -3.2),
    new THREE.Vector3(1.8, -1.78, -4.1),
    new THREE.Vector3(5.8, -2.9, -3.9)
  ], 3.1, 4.3));

  group.add(buildSweepingAuroraCurtain([
    new THREE.Vector3(-4.5, -2.15, -1.1),
    new THREE.Vector3(-0.6, -1.55, -0.35),
    new THREE.Vector3(3.2, -1.85, -1.25)
  ], 2.05, 5.7));

  // Dedicated Orbital Lighting right on the ISS: bright cool Earthshine bounce from below + crisp Sun key from above-right!
  const earthshineLight = new THREE.PointLight('#52b4ff', 3.8, 9.0, 1.4);
  earthshineLight.position.set(0, -1.4, 1.8);
  group.add(earthshineLight);

  const orbitalSunLight = new THREE.PointLight('#fff4de', 4.6, 12.0, 1.2);
  orbitalSunLight.position.set(4.5, 4.2, 4.8);
  group.add(orbitalSunLight);

  // =========================================================================
  // NASA-GRADE 3D INTERNATIONAL SPACE STATION (ISS)
  // Aerospace panel/rivet hull textures, 3D diagonal spaceframe truss, Quest Airlock w/ O2 tanks,
  // ELC science racks (AMS-02), Cupola with 3D metallic window mullions, Crew Dragon, Canadarm2 & 16 solar blankets!
  // =========================================================================
  const iss = new THREE.Group();
  iss.position.set(0.05, 1.15, 1.8);
  iss.rotation.set(0.28, -0.46, -0.12);
  group.add(iss);

  const issHullTex = createIssModuleTexture(512);
  const hullMat = new THREE.MeshPhysicalMaterial({
    map: issHullTex,
    bumpMap: issHullTex,
    bumpScale: 0.015,
    color: '#f2f6fc',
    roughness: 0.28,
    metalness: 0.56,
    clearcoat: 0.58
  });
  const shieldMat = new THREE.MeshPhysicalMaterial({
    map: issHullTex,
    color: '#d4ddeb',
    roughness: 0.34,
    metalness: 0.72,
    clearcoat: 0.42
  });
  const kaptonMat = new THREE.MeshPhysicalMaterial({ color: '#e6aa3e', roughness: 0.2, metalness: 0.96, clearcoat: 0.85 });
  const darkHullMat = new THREE.MeshStandardMaterial({ color: '#272f3d', roughness: 0.4, metalness: 0.84 });
  const trussMat = new THREE.MeshPhysicalMaterial({ color: '#bcc8db', roughness: 0.28, metalness: 0.9, clearcoat: 0.38 });
  const solarTex = createSolarPanelTexture(512);
  const solarMat = new THREE.MeshPhysicalMaterial({
    map: solarTex,
    emissive: '#4d2d08',
    emissiveIntensity: 0.44,
    roughness: 0.14,
    metalness: 0.74,
    clearcoat: 1.0,
    side: THREE.DoubleSide
  });

  // 1. Real 3D Integrated Spaceframe Truss (4 longitudinal rails + 44 diagonal cross-bracing struts!)
  const trussLen = 6.6;
  const railGeo = new THREE.CylinderGeometry(0.018, 0.018, trussLen, 6);
  railGeo.rotateZ(Math.PI / 2);
  [[-0.11, -0.11], [-0.11, 0.11], [0.11, -0.11], [0.11, 0.11]].forEach(([ry, rz]) => {
    const rail = new THREE.Mesh(railGeo, trussMat);
    rail.position.set(0, ry, rz);
    iss.add(rail);
  });

  // Diagonal lattice struts along the entire 6.6-unit truss
  const bays = 22;
  const bayW = trussLen / bays;
  const strutGeo = new THREE.CylinderGeometry(0.01, 0.01, 1.0, 5);
  const struts = new THREE.InstancedMesh(strutGeo, trussMat, bays * 4);
  const sDummy = new THREE.Object3D();
  const sUp = new THREE.Vector3(0, 1, 0);
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const sDir = new THREE.Vector3();
  let sIdx = 0;
  for (let b = 0; b < bays; b++) {
    const x0 = -trussLen / 2 + b * bayW;
    const x1 = x0 + bayW;
    const flip = b % 2 === 0 ? 1 : -1;
    const pairs = [
      [[x0, -0.11 * flip, 0.11], [x1, 0.11 * flip, 0.11]],
      [[x0, 0.11 * flip, -0.11], [x1, -0.11 * flip, -0.11]],
      [[x0, 0.11, -0.11 * flip], [x1, 0.11, 0.11 * flip]],
      [[x0, -0.11, 0.11 * flip], [x1, -0.11, -0.11 * flip]]
    ];
    pairs.forEach(([a, c]) => {
      p0.set(a[0], a[1], a[2]);
      p1.set(c[0], c[1], c[2]);
      sDir.copy(p1).sub(p0);
      const len = sDir.length();
      sDummy.position.copy(p0).add(p1).multiplyScalar(0.5);
      sDummy.quaternion.setFromUnitVectors(sUp, sDir.normalize());
      sDummy.scale.set(1, len, 1);
      sDummy.updateMatrix();
      struts.setMatrixAt(sIdx++, sDummy.matrix);
    });
  }
  iss.add(struts);

  // SARJ (Solar Alpha Rotary Joint) geared golden rotary rings + central S0 Truss hub
  const s0Hub = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.34), shieldMat);
  iss.add(s0Hub);
  [-1.55, 1.55].forEach(xPos => {
    const sarj = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.042, 12, 24), kaptonMat);
    sarj.rotation.y = Math.PI / 2;
    sarj.position.x = xPos;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 16), darkHullMat);
    drum.rotation.z = Math.PI / 2;
    drum.position.x = xPos;
    iss.add(sarj, drum);
  });

  // 2. Pressurized Habitation & Science Module Cluster (Russian Segment -> Unity -> Destiny -> Harmony -> Columbus/Kibo!)
  // Destiny US Lab + Harmony Node 2 (forward spine)
  const destiny = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.35, 24), hullMat);
  destiny.rotation.x = Math.PI / 2;
  destiny.position.z = 0.45;
  iss.add(destiny);

  // Unity Node 1 + Zarya + Zvezda stepped aft Russian segment
  const unity = new THREE.Mesh(new THREE.SphereGeometry(0.27, 22, 18), shieldMat);
  unity.position.z = -0.28;
  const zarya = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.92, 22), hullMat);
  zarya.rotation.x = Math.PI / 2;
  zarya.position.z = -0.88;
  const zvezda = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.82, 22), shieldMat);
  zvezda.rotation.x = Math.PI / 2;
  zvezda.position.z = -1.68;
  iss.add(unity, zarya, zvezda);

  // Twin smaller angled solar arrays on Zvezda (iconic ISS Russian segment feature!)
  [-0.78, 0.78].forEach(sx => {
    const rWing = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.3), solarMat);
    rWing.position.set(sx, 0.08, -1.62);
    rWing.rotation.x = Math.PI / 2 - 0.32;
    iss.add(rWing);
  });

  // Gold Kapton MLI foil collars & micrometeoroid bands along pressurized spine
  [-1.25, -0.45, 0.05, 0.65, 1.05].forEach(z => {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.028, 10, 24), z < 0 ? kaptonMat : darkHullMat);
    collar.position.z = z;
    iss.add(collar);
  });

  // Columbus (ESA, starboard +X) & Kibo (JAXA, port -X) + Kibo Exposed Facility external science porch + JEM top cylinder!
  const columbus = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.98, 22), hullMat);
  columbus.rotation.z = Math.PI / 2;
  columbus.position.set(0.68, 0, 0.82);
  const kibo = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 1.18, 22), hullMat);
  kibo.rotation.z = Math.PI / 2;
  kibo.position.set(-0.76, 0, 0.82);
  const jemTop = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 18), shieldMat);
  jemTop.position.set(-0.62, 0.32, 0.82);
  const kiboPorch = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.34), trussMat);
  kiboPorch.position.set(-1.58, -0.02, 0.82);
  iss.add(columbus, kibo, jemTop, kiboPorch);

  // Docked Crew Dragon Capsule (forward IDA port: sleek white conical hull + trunk + solar fins + glowing docking LEDs!)
  const dragonTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.32, 20), hullMat);
  dragonTrunk.rotation.x = Math.PI / 2;
  dragonTrunk.position.z = 1.38;
  const dragonCone = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.34, 20), hullMat);
  dragonCone.rotation.x = Math.PI / 2;
  dragonCone.position.z = 1.71;
  const dragonNose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), darkHullMat);
  dragonNose.position.z = 1.88;
  const dockRingLed = new THREE.Mesh(
    new THREE.TorusGeometry(0.155, 0.012, 8, 24),
    new THREE.MeshBasicMaterial({ color: '#69e4ff' })
  );
  dockRingLed.position.z = 1.22;
  iss.add(dragonTrunk, dragonCone, dragonNose, dockRingLed);

  // Docked Progress Cargo Craft at aft Zvezda port
  const progress = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.48, 16), darkHullMat);
  progress.rotation.x = Math.PI / 2;
  progress.position.z = -2.28;
  iss.add(progress);

  // Illuminated Cupola 7-Window Observation Dome with real 3D metallic window mullions!
  const cupolaGroup = new THREE.Group();
  cupolaGroup.position.set(0, -0.25, -0.28);
  const cupolaGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: '#ffe5a8', emissive: '#ffaa44', emissiveIntensity: 0.78, roughness: 0.04, metalness: 0.2, clearcoat: 1.0 })
  );
  cupolaGlass.rotation.x = Math.PI;
  const cupolaRim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.022, 8, 18), darkHullMat);
  cupolaRim.rotation.x = Math.PI / 2;
  cupolaGroup.add(cupolaGlass, cupolaRim);
  // 6 radial metallic window frame ribs around the Cupola dome
  for (let m = 0; m < 6; m++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.154, 0.008, 6, 12, Math.PI * 0.5), darkHullMat);
    rib.rotation.y = (m / 6) * Math.PI * 2;
    rib.rotation.z = Math.PI;
    cupolaGroup.add(rib);
  }
  iss.add(cupolaGroup);

  // Quest Joint Airlock (starboard of Unity) with 4 external high-pressure spherical O2/N2 tanks!
  const quest = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.52, 18), shieldMat);
  quest.rotation.z = Math.PI / 2;
  quest.position.set(0.46, -0.02, -0.28);
  iss.add(quest);
  [[-0.08, 0.18], [0.08, 0.18], [-0.08, -0.18], [0.08, -0.18]].forEach(([tz, ty]) => {
    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), kaptonMat);
    tank.position.set(0.42, ty, -0.28 + tz);
    iss.add(tank);
  });

  // External Express Logistics Carriers (ELCs) + AMS-02 Alpha Magnetic Spectrometer mounted on truss!
  [-1.18, 1.18].forEach(ex => {
    const elc = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.36), darkHullMat);
    elc.position.set(ex, 0.24, 0.08);
    iss.add(elc);
  });
  const ams02 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 16), kaptonMat);
  ams02.position.set(1.18, 0.42, 0.08);
  iss.add(ams02);

  // Articulated Canadarm2 Robotic Arm with Golden Elbow Joint + Ku-Band Parabolic Dish Antenna!
  const armSeg1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, 0.16, 0.25),
    new THREE.Vector3(0.52, 0.48, 0.45),
    new THREE.Vector3(0.74, 0.62, 0.64)
  ]);
  const armSeg2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.74, 0.62, 0.64),
    new THREE.Vector3(0.95, 0.44, 0.88),
    new THREE.Vector3(1.08, 0.24, 1.05)
  ]);
  iss.add(new THREE.Mesh(new THREE.TubeGeometry(armSeg1, 14, 0.026, 8, false), hullMat));
  iss.add(new THREE.Mesh(new THREE.TubeGeometry(armSeg2, 14, 0.024, 8, false), hullMat));
  const armElbow = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), kaptonMat);
  armElbow.position.set(0.74, 0.62, 0.64);
  iss.add(armElbow);

  const kuDish = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
    hullMat
  );
  kuDish.position.set(0.32, 0.34, -0.05);
  kuDish.rotation.set(0.6, 0.4, 0.4);
  iss.add(kuDish);

  // 3. 8 DOUBLE-BLANKET Golden Photovoltaic Solar Array Wings (2 parallel panels + central aluminum tension mast + tip spreader bar!)
  const blanketGeo = new THREE.PlaneGeometry(0.26, 2.48);
  const mastGeo = new THREE.CylinderGeometry(0.018, 0.018, 2.68, 8);
  const spreaderGeo = new THREE.BoxGeometry(0.62, 0.028, 0.028);
  const canisterGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.34, 12);

  [-2.92, -2.14, 2.14, 2.92].forEach(xPos => {
    const betaGimbal = new THREE.Mesh(canisterGeo, kaptonMat);
    betaGimbal.position.set(xPos, 0, 0);
    iss.add(betaGimbal);

    [-1, 1].forEach(ySign => {
      const wingGroup = new THREE.Group();
      wingGroup.position.set(xPos, ySign * 1.4, 0);
      wingGroup.rotation.y = 0.28; // Catching orbital sunlight!

      const leftBlanket = new THREE.Mesh(blanketGeo, solarMat);
      leftBlanket.position.x = -0.17;
      const rightBlanket = new THREE.Mesh(blanketGeo, solarMat);
      rightBlanket.position.x = 0.17;
      const centerMast = new THREE.Mesh(mastGeo, trussMat);
      const tipBar = new THREE.Mesh(spreaderGeo, trussMat);
      tipBar.position.y = ySign * 1.26;
      const rootBar = new THREE.Mesh(spreaderGeo, trussMat);
      rootBar.position.y = -ySign * 1.24;

      wingGroup.add(leftBlanket, rightBlanket, centerMast, tipBar, rootBar);
      iss.add(wingGroup);
    });
  });

  // 4. 6 Louvered White Thermal Radiator Panels extending aft off S1 & P1 truss bays!
  const radMat = new THREE.MeshPhysicalMaterial({ color: '#f2f6ff', roughness: 0.22, metalness: 0.28, clearcoat: 0.7, side: THREE.DoubleSide });
  [-1.08, -0.82, 0.82, 1.08].forEach(xPos => {
    const rad = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1.32), radMat);
    rad.position.set(xPos, 0.04, -0.82);
    rad.rotation.x = Math.PI / 2;
    iss.add(rad);
  });

  // Port (red) and Starboard (green) orbital navigation strobes!
  const beaconRed = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: shared.glowTex, color: '#ff5244', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 })
  );
  beaconRed.material.userData.baseOpacity = 0.9;
  beaconRed.position.set(-3.32, 0.16, 0);
  beaconRed.scale.set(0.42, 0.42, 1);

  const beaconGreen = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: shared.glowTex, color: '#4cff94', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 })
  );
  beaconGreen.material.userData.baseOpacity = 0.9;
  beaconGreen.position.set(3.32, 0.16, 0);
  beaconGreen.scale.set(0.42, 0.42, 1);
  iss.add(beaconRed, beaconGreen);

  const leoToEarthRatio = 2.75 / 12.2;
  return {
    group,
    anchorToNext: new THREE.Vector3(0, 14.2 * leoToEarthRatio, 0),
    scaleRatioToNext: leoToEarthRatio,
    update(elapsed, localT, opacity, pulse) {
      limbEarth.rotation.y = elapsed * 0.085;
      limbClouds.rotation.y = elapsed * 0.11;
      limbEarthMat.uniforms.uCloudOffset.value = -(elapsed * (0.11 - 0.085)) / (Math.PI * 2);
      iss.position.y = 1.15 + Math.sin(elapsed * 0.85) * 0.09;
      iss.rotation.y = -0.46 + Math.sin(elapsed * 0.28) * 0.08;
      const blink = Math.sin(elapsed * 4.8) > 0.35 ? 0.95 : 0.12;
      beaconRed.material.userData.baseOpacity = blink;
      beaconGreen.material.userData.baseOpacity = blink;
      earthshineLight.intensity = 3.8 * opacity;
      orbitalSunLight.intensity = 4.6 * opacity;
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 13. PLANETA TERRA (10^7 m) — TEXTURA 1024×512 + SOMBRAS DE NUVENS + AURORAS POLARES
// =========================================================================
export function buildEarthScene(shared) {
  const group = new THREE.Group();
  const earthTilt = new THREE.Group();
  earthTilt.rotation.z = THREE.MathUtils.degToRad(23.4);
  group.add(earthTilt);

  const sunDir = new THREE.Vector3(1.1, 0.35, 0.72).normalize();
  const earthMat = createEarthShaderMaterial(
    shared.earthTex.dayTex,
    shared.earthTex.nightTex,
    shared.earthTex.bumpTex,
    shared.earthTex.cloudTex,
    sunDir
  );
  const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(2.75, 80, 80), earthMat);
  earthMesh.renderOrder = 1;
  earthTilt.add(earthMesh);

  const cloudMat = new THREE.MeshStandardMaterial({
    map: shared.earthTex.cloudTex,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    roughness: 0.9
  });
  cloudMat.userData.baseOpacity = 0.84;
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(2.81, 64, 64), cloudMat);
  clouds.renderOrder = 2;
  earthTilt.add(clouds);

  const atmo = new THREE.Mesh(new THREE.SphereGeometry(2.98, 56, 56), createAtmosphereMaterial('#4faaff'));
  atmo.renderOrder = 3;
  group.add(atmo);

  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.32, 0.009, 8, 128),
    new THREE.MeshBasicMaterial({
      color: '#a8d8ff',
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  orbitRing.material.userData.baseOpacity = 0.22;
  orbitRing.rotation.set(Math.PI * 0.36, 0.25, 0.15);
  group.add(orbitRing);

  const iss = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: shared.glowTex,
      color: '#fff4d6',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.95
    })
  );
  iss.material.userData.baseOpacity = 0.95;
  iss.scale.set(0.32, 0.32, 1);
  orbitRing.add(iss);

  return {
    group,
    anchorToNext: new THREE.Vector3(-2.6, 0, 0),
    scaleRatioToNext: 1.08 / 2.75,
    update(elapsed, localT, opacity, pulse) {
      earthMesh.rotation.y = elapsed * 0.085;
      clouds.rotation.y = elapsed * 0.11;
      earthMat.uniforms.uCloudOffset.value = -(elapsed * (0.11 - 0.085)) / (Math.PI * 2);
      const a = elapsed * 0.65;
      iss.position.set(Math.cos(a) * 3.32, Math.sin(a) * 3.32, 0);
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 14. SISTEMA TERRA-LUA (4×10^8 m)
// =========================================================================
export function buildEarthMoonScene(shared) {
  const group = new THREE.Group();
  const sunDir = new THREE.Vector3(1.0, 0.22, 0.55).normalize();

  const earthGroup = new THREE.Group();
  earthGroup.position.set(-2.6, 0, 0);
  group.add(earthGroup);

  const earthMat = createEarthShaderMaterial(
    shared.earthTex.dayTex,
    shared.earthTex.nightTex,
    shared.earthTex.bumpTex,
    shared.earthTex.cloudTex,
    sunDir
  );
  const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(1.08, 64, 64), earthMat);
  earthMesh.renderOrder = 1;
  earthGroup.add(earthMesh);

  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(1.12, 48, 48),
    new THREE.MeshStandardMaterial({
      map: shared.earthTex.cloudTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    })
  );
  clouds.material.userData.baseOpacity = 0.78;
  clouds.renderOrder = 2;
  earthGroup.add(clouds);
  const emAtmo = new THREE.Mesh(new THREE.SphereGeometry(1.22, 40, 40), createAtmosphereMaterial('#52adff'));
  emAtmo.renderOrder = 3;
  earthGroup.add(emAtmo);

  const moonDist = 6.2;
  const orbitGeo = new THREE.TorusGeometry(moonDist, 0.015, 8, 160);
  orbitGeo.rotateX(Math.PI / 2);
  const orbitMat = new THREE.MeshBasicMaterial({
    color: '#9db8e0',
    transparent: true,
    opacity: 0.26,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  orbitMat.userData.baseOpacity = 0.26;
  const orbitLine = new THREE.Mesh(orbitGeo, orbitMat);
  orbitLine.position.copy(earthGroup.position);
  orbitLine.rotation.z = 0.09;
  group.add(orbitLine);

  const moonPivot = new THREE.Group();
  moonPivot.position.copy(earthGroup.position);
  moonPivot.rotation.z = 0.09;
  group.add(moonPivot);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.33, 44, 44),
    new THREE.MeshStandardMaterial({
      map: shared.moonTex,
      bumpMap: shared.moonTex,
      bumpScale: 0.018,
      roughness: 0.92,
      metalness: 0.02
    })
  );
  moon.position.set(moonDist, 0, 0);
  moonPivot.add(moon);

  const beamGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(1.1, 0, 0),
    new THREE.Vector3(moonDist - 0.35, 0, 0)
  ]);
  const beamMat = new THREE.LineBasicMaterial({
    color: '#ffd29c',
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending
  });
  beamMat.userData.baseOpacity = 0.18;
  moonPivot.add(new THREE.Line(beamGeo, beamMat));

  const lightPhoton = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: shared.glowTex,
      color: '#ffe0a8',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.95
    })
  );
  lightPhoton.material.userData.baseOpacity = 0.95;
  lightPhoton.scale.set(0.42, 0.42, 1);
  moonPivot.add(lightPhoton);

  return {
    group,
    anchorToNext: new THREE.Vector3(3.15, 0, 0.95),
    scaleRatioToNext: 0.16,
    update(elapsed, localT, opacity, pulse) {
      earthMesh.rotation.y = elapsed * 0.14;
      clouds.rotation.y = elapsed * 0.17;
      earthMat.uniforms.uCloudOffset.value = -(elapsed * 0.03) / (Math.PI * 2);
      moonPivot.rotation.y = -0.35 + elapsed * 0.12;
      moon.rotation.y = -moonPivot.rotation.y;
      const p = (elapsed / 1.28) % 1.0;
      lightPhoton.position.set(1.1 + p * (moonDist - 1.45), 0, 0);
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}
