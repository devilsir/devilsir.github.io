import * as THREE from 'three';
import {
  mulberry32,
  fbm3D,
  createPlanetTexture,
  createSaturnRingTexture,
  createNebulaCloudTexture
} from '../engine/noise.js';
import {
  createSunMaterial,
  createGalaxyPointsMaterial,
  createGluonMaterial,
  createFresnelShellMaterial,
  createNebulaPillarMaterial,
  createCmbHorizonMaterial
} from '../engine/shaders.js';
import { applyGroupOpacity } from './microScenes.js';

// Crisp 3D astronomical star-label sprite generator
function createStarLabelSprite(title, subtitle, accentHex = '#cfe4ff') {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '500 26px Inter, system-ui, sans-serif';
  ctx.fillStyle = '#f5f8ff';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 8;
  ctx.fillText(title, 160, 34);

  if (subtitle) {
    ctx.font = '400 18px "JetBrains Mono", monospace';
    ctx.fillStyle = accentHex;
    ctx.fillText(subtitle, 160, 62);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity: 0.86,
    depthWrite: false
  });
  mat.userData.baseOpacity = 0.86;
  const sp = new THREE.Sprite(mat);
  sp.scale.set(2.2, 0.58, 1);
  return sp;
}

function createSpiralGalaxyGeometry({
  count = 16000,
  radius = 6.2,
  arms = 4,
  spin = 2.9,
  randomness = 0.38,
  bulgeRatio = 0.16,
  thickness = 0.44,
  coreColor = '#fff1d0',
  armColor = '#6fb8ff',
  hiiColor = '#ff7eb6',
  seed = 1000
}) {
  const rand = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);

  const cCore = new THREE.Color(coreColor);
  const cMid = new THREE.Color('#ffd096');
  const cArm = new THREE.Color(armColor);
  const cHii = new THREE.Color(hiiColor);
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const isBulge = i < count * bulgeRatio;
    let x = 0, y = 0, z = 0, rNorm = 0;

    if (isBulge) {
      const r = Math.pow(rand(), 1.8) * radius * 0.25;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      x = r * Math.sin(ph) * Math.cos(th) * 1.32;
      y = r * Math.cos(ph) * 0.45;
      z = r * Math.sin(ph) * Math.sin(th) * 0.85;
      rNorm = r / radius;
      tmp.copy(cCore).lerp(cMid, rand() * 0.55);
      sizes[i] = 0.13 + rand() * 0.22;
      speeds[i] = 0.08 + (1 - rNorm) * 0.06;
    } else {
      const r = (0.1 + Math.pow(rand(), 0.72) * 0.9) * radius;
      rNorm = r / radius;
      const armIndex = i % arms;
      const branchAngle = (armIndex / arms) * Math.PI * 2;
      const spiralAngle = Math.pow(rNorm, 0.76) * spin * Math.PI;

      const spread = (0.14 + rNorm * randomness) * radius * 0.24;
      const rx = (rand() + rand() - 1) * spread;
      const rz = (rand() + rand() - 1) * spread;
      const ry = (rand() + rand() - 1) * thickness * (1 - rNorm * 0.72);

      const ang = branchAngle + spiralAngle;
      x = Math.cos(ang) * r + rx;
      y = ry;
      z = Math.sin(ang) * r + rz;

      if (rand() < 0.12 && rNorm > 0.2 && rNorm < 0.88) {
        tmp.copy(cHii).lerp(cCore, rand() * 0.2);
        sizes[i] = 0.24 + rand() * 0.34;
      } else {
        tmp.copy(cMid).lerp(cArm, Math.min(1, Math.pow(rNorm, 0.55) * 1.25));
        if (rand() < 0.16) tmp.lerp(cCore, 0.4);
        sizes[i] = 0.12 + Math.pow(rand(), 2.0) * 0.28;
      }
      speeds[i] = 0.035 + (1 - rNorm) * 0.075;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
    phases[i] = rand() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  return geo;
}

// 3 procedural galaxy disc textures: 2-arm grand spiral, 4-arm barred spiral, and golden giant elliptical!
function createMiniGalaxyTexture(size = 128, type = 'spiral2') {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const half = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r > 1.0) continue;
      const theta = Math.atan2(dy, dx);

      let intensity = 0;
      const core = Math.exp(-r * r * 14.0);
      if (type === 'elliptical') {
        const er = Math.sqrt(dx * dx * 0.85 + dy * dy * 1.75);
        intensity = Math.exp(-er * 3.4) * Math.max(0, 1 - r);
      } else {
        const arms = type === 'spiral4' ? 4 : 2;
        const bar = type === 'spiral4' ? Math.exp(-dy * dy * 28.0) * Math.exp(-dx * dx * 5.0) * 0.65 : 0;
        const spiral = Math.pow(0.5 + 0.5 * Math.cos(theta * arms - r * 8.2), 2.4);
        const disc = Math.exp(-r * 2.4) * (0.22 + 0.78 * spiral);
        intensity = Math.min(1, core * 1.1 + bar + disc * 0.88) * Math.max(0, 1 - r);
      }

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(Math.min(255, (0.76 + core * 0.24) * 255));
      img.data[idx + 1] = Math.round(Math.min(255, (0.8 + core * 0.2) * 255));
      img.data[idx + 2] = 255;
      img.data[idx + 3] = Math.round(intensity * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// =========================================================================
// 15. SISTEMA SOLAR (10^12 m) — COM COMETA VOLUMÉTRICO DE CAUDA DUPLA (ZERO CONES!)
// =========================================================================
export function buildSolarSystemScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(1111);

  const sun = new THREE.Mesh(new THREE.SphereGeometry(1.15, 48, 48), createSunMaterial());
  group.add(sun);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 1.1, -0.2, Math.sin(a) * 1.1),
      new THREE.Vector3(Math.cos(a + 0.16) * 1.68, 0.35 * (i % 2 === 0 ? 1 : -1), Math.sin(a + 0.16) * 1.68),
      new THREE.Vector3(Math.cos(a + 0.34) * 1.1, 0.18, Math.sin(a + 0.34) * 1.1)
    ]);
    sun.add(new THREE.Mesh(
      new THREE.TubeGeometry(archCurve, 20, 0.032, 6, false),
      createGluonMaterial('#ff7b29', '#ffe194')
    ));
  }

  const sunHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: shared.glowTex,
      color: '#ff9b3d',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.65
    })
  );
  sunHalo.material.userData.baseOpacity = 0.65;
  sunHalo.scale.set(5.4, 5.4, 1);
  group.add(sunHalo);

  const planetSpecs = [
    { dist: 1.9, r: 0.11, speed: 0.72, phase: 0.6, tex: createPlanetTexture(['#75706b', '#a8a29c', '#57524e'], false, 1) },
    { dist: 2.55, r: 0.17, speed: 0.52, phase: 2.1, tex: createPlanetTexture(['#d4a66a', '#ebd09e', '#b57b3f'], true, 2), glow: '#f2c98a' },
    { dist: 3.3, r: 0.19, speed: 0.38, phase: 0.3, isEarth: true, glow: '#58b4ff' },
    { dist: 4.1, r: 0.14, speed: 0.3, phase: 4.4, tex: createPlanetTexture(['#a84628', '#d97145', '#6e2816'], false, 4) },
    { dist: 5.85, r: 0.48, speed: 0.17, phase: 1.4, tex: createPlanetTexture(['#c4956a', '#ebd5b8', '#9c623d', '#d9b58d'], true, 5, 256, 128, true), hasMoons: true, glow: '#e0b07e' },
    { dist: 7.45, r: 0.4, speed: 0.125, phase: 3.7, tex: createPlanetTexture(['#d9c598', '#f2e4c2', '#b89f6e'], true, 6), hasRings: true },
    { dist: 8.95, r: 0.26, speed: 0.09, phase: 5.1, tex: createPlanetTexture(['#7cd9e6', '#a8eef5', '#5eb6c7'], true, 7), hasThinRing: true, glow: '#8ae8f2' },
    { dist: 10.3, r: 0.25, speed: 0.068, phase: 2.8, tex: createPlanetTexture(['#2b5ad9', '#4f86f7', '#1a3899'], true, 8), glow: '#4f86ff' }
  ];

  const saturnRingTex = createSaturnRingTexture(256);
  const orbitPivots = [];
  const jupMoons = [];
  let earthPivotRef = null;

  planetSpecs.forEach(p => {
    const ringGeo = new THREE.RingGeometry(p.dist - 0.012, p.dist + 0.012, 128);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: p.isEarth ? '#6ec4ff' : '#8598b8',
      transparent: true,
      opacity: p.isEarth ? 0.42 : 0.18,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    ringMat.userData.baseOpacity = ringMat.opacity;
    group.add(new THREE.Mesh(ringGeo, ringMat));

    const pivot = new THREE.Group();
    pivot.rotation.y = p.phase;
    pivot.userData.speed = p.speed;
    group.add(pivot);

    const mat = p.isEarth
      ? new THREE.MeshStandardMaterial({ map: shared.earthTex.dayTex, roughness: 0.6 })
      : new THREE.MeshStandardMaterial({ map: p.tex, roughness: 0.72, metalness: 0.05 });

    const mesh = new THREE.Mesh(new THREE.SphereGeometry(p.r, 28, 28), mat);
    mesh.position.x = p.dist;
    pivot.add(mesh);
    if (p.isEarth) earthPivotRef = { pivot, dist: p.dist };

    if (p.glow) {
      const pHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: shared.glowTex,
          color: p.glow,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          opacity: 0.34
        })
      );
      pHalo.material.userData.baseOpacity = 0.34;
      pHalo.scale.setScalar(p.r * 3.4);
      mesh.add(pHalo);
    }

    if (p.hasMoons) {
      for (let m = 0; m < 4; m++) {
        const mp = new THREE.Group();
        const moon = new THREE.Mesh(
          new THREE.SphereGeometry(0.042, 10, 10),
          new THREE.MeshStandardMaterial({ color: m === 0 ? '#ffd27d' : '#c8d0dc', roughness: 0.85 })
        );
        moon.position.x = p.r + 0.25 + m * 0.16;
        mp.rotation.y = m * 1.6;
        mp.userData.speed = 1.8 - m * 0.3;
        mp.add(moon);
        mesh.add(mp);
        jupMoons.push(mp);
      }
    }

    if (p.hasRings) {
      const sRingGeo = new THREE.RingGeometry(p.r * 1.38, p.r * 2.48, 72);
      const posAttr = sRingGeo.attributes.position;
      const uvAttr = sRingGeo.attributes.uv;
      for (let k = 0; k < posAttr.count; k++) {
        const vx = posAttr.getX(k);
        const vy = posAttr.getY(k);
        const rad = Math.sqrt(vx * vx + vy * vy);
        uvAttr.setXY(k, (rad - p.r * 1.38) / (p.r * (2.48 - 1.38)), 0.5);
      }
      const sRingMat = new THREE.MeshBasicMaterial({
        map: saturnRingTex,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      sRingMat.userData.baseOpacity = 0.9;
      const sRing = new THREE.Mesh(sRingGeo, sRingMat);
      sRing.rotation.x = Math.PI / 2 - 0.46;
      mesh.add(sRing);
    }

    if (p.hasThinRing) {
      const uRing = new THREE.Mesh(
        new THREE.RingGeometry(p.r * 1.5, p.r * 1.72, 48),
        new THREE.MeshBasicMaterial({ color: '#9ee8f5', transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })
      );
      uRing.material.userData.baseOpacity = 0.32;
      uRing.rotation.y = 0.2;
      mesh.add(uRing);
    }

    orbitPivots.push({ pivot, mesh });
  });

  // 1,500-rock Instanced Asteroid Belt
  const astCount = 1500;
  const astGeo = new THREE.DodecahedronGeometry(0.032, 0);
  const astMat = new THREE.MeshStandardMaterial({ color: '#8f877d', roughness: 0.9, flatShading: true });
  const belt = new THREE.InstancedMesh(astGeo, astMat, astCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < astCount; i++) {
    const r = 4.65 + rand() * 0.72;
    const ang = rand() * Math.PI * 2;
    const y = (rand() - 0.5) * 0.34;
    dummy.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
    dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    const s = 0.4 + rand() * 1.45;
    dummy.scale.set(s, s * (0.6 + rand() * 0.6), s);
    dummy.updateMatrix();
    belt.setMatrixAt(i, dummy.matrix);
  }
  group.add(belt);

  // =========================================================================
  // PHOTOREALISTIC VOLUMETRIC COMET (67P Bilobed Nucleus + Coma + 900-Particle Dual Tail!)
  // ZERO geometric cones!
  // =========================================================================
  // Faint inclined elliptical comet orbit track
  const cometOrbitPts = [];
  for (let k = 0; k <= 96; k++) {
    const a = (k / 96) * Math.PI * 2;
    cometOrbitPts.push(new THREE.Vector3(Math.cos(a) * 8.2 - 3.2, Math.sin(a) * 1.6, Math.sin(a) * 4.5));
  }
  const cOrbitMat = new THREE.LineBasicMaterial({
    color: '#6ecfff',
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending
  });
  cOrbitMat.userData.baseOpacity = 0.14;
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(cometOrbitPts), cOrbitMat));

  const comet = new THREE.Group();
  group.add(comet);

  // Bilobed icy-rock comet nucleus (like 67P/Churyumov-Gerasimenko)
  const nucMat = new THREE.MeshStandardMaterial({ color: '#6b7280', roughness: 0.92, flatShading: true });
  const lobeA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 1), nucMat);
  lobeA.position.x = -0.04;
  const lobeB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 1), nucMat);
  lobeB.position.set(0.055, 0.02, 0.01);
  comet.add(lobeA, lobeB);

  // Luminous cyan Coma gas envelope around nucleus
  const coma = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: shared.glowTex,
      color: '#ccf6ff',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.95
    })
  );
  coma.material.userData.baseOpacity = 0.95;
  coma.scale.set(0.92, 0.92, 1);
  comet.add(coma);

  // 920-particle volumetric Dual Tail (straight blue-cyan Ion Tail + curving golden Dust Tail!)
  const tailCount = 920;
  const tPos = new Float32Array(tailCount * 3);
  const tCol = new Float32Array(tailCount * 3);
  const tMeta = [];
  const cIonStart = new THREE.Color('#c8f4ff');
  const cIonEnd = new THREE.Color('#2284e8');
  const cDustStart = new THREE.Color('#fff0c8');
  const cDustEnd = new THREE.Color('#c97a32');
  const tmpCol = new THREE.Color();

  for (let i = 0; i < tailCount; i++) {
    const isIon = i < 460;
    const seedPhase = rand();
    const spreadRad = rand();
    const spreadAng = rand() * Math.PI * 2;
    tMeta.push({ isIon, phase: seedPhase, spreadRad, spreadAng, speed: isIon ? 0.85 : 0.45 });
  }
  const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
  tailGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
  const tailMat = new THREE.PointsMaterial({
    size: 0.22,
    map: shared.glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  tailMat.userData.baseOpacity = 0.72;
  const tailPoints = new THREE.Points(tailGeo, tailMat);
  group.add(tailPoints);

  const _cometPos = new THREE.Vector3();
  const _cometPrev = new THREE.Vector3();
  const _antiSun = new THREE.Vector3();
  const _velBack = new THREE.Vector3();
  const _perp1 = new THREE.Vector3();
  const _perp2 = new THREE.Vector3();

  return {
    group,
    anchorToNext: new THREE.Vector3(0, 0, 0),
    scaleRatioToNext: 0.16,
    getIncomingAnchor(outVec) {
      if (earthPivotRef) {
        const ang = earthPivotRef.pivot.rotation.y;
        outVec.set(
          Math.cos(ang) * earthPivotRef.dist + 2.6 * 0.16,
          0,
          -Math.sin(ang) * earthPivotRef.dist
        );
      } else {
        outVec.set(3.3 + 2.6 * 0.16, 0, 0);
      }
    },
    update(elapsed, localT, opacity, pulse) {
      sun.rotation.y = elapsed * 0.1;
      belt.rotation.y = elapsed * 0.045;
      orbitPivots.forEach(({ pivot, mesh }) => {
        pivot.rotation.y += 0.008 * pivot.userData.speed;
        mesh.rotation.y = elapsed * 0.45;
      });
      jupMoons.forEach(mp => { mp.rotation.y += 0.015 * mp.userData.speed; });

      // Animate comet orbit & physically accurate volumetric Ion + curved Dust tails!
      const ca = elapsed * 0.24 + 1.05;
      _cometPos.set(Math.cos(ca) * 8.2 - 3.2, Math.sin(ca) * 1.6, Math.sin(ca) * 4.5);
      _cometPrev.set(Math.cos(ca - 0.04) * 8.2 - 3.2, Math.sin(ca - 0.04) * 1.6, Math.sin(ca - 0.04) * 4.5);
      comet.position.copy(_cometPos);
      lobeA.rotation.y = elapsed * 1.2;

      _antiSun.copy(_cometPos).normalize(); // Straight away from Sun!
      _velBack.copy(_cometPrev).sub(_cometPos).normalize(); // Trailing along orbital path!
      _perp1.set(0, 1, 0).cross(_antiSun).normalize();
      _perp2.copy(_antiSun).cross(_perp1).normalize();

      const posArr = tailGeo.attributes.position.array;
      const colArr = tailGeo.attributes.color.array;
      for (let i = 0; i < tailCount; i++) {
        const m = tMeta[i];
        const u = (m.phase + elapsed * m.speed) % 1.0; // 0 at nucleus -> 1 at tail tip
        const fade = Math.pow(1 - u, 1.35);

        if (m.isIon) {
          // Narrow, crisp straight cyan plasma tail pushed radially by solar wind!
          const len = u * 3.8;
          const coneR = (0.04 + u * 0.28) * Math.sqrt(m.spreadRad);
          const ox = Math.cos(m.spreadAng) * coneR;
          const oy = Math.sin(m.spreadAng) * coneR;
          posArr[i * 3] = _cometPos.x + _antiSun.x * len + _perp1.x * ox + _perp2.x * oy;
          posArr[i * 3 + 1] = _cometPos.y + _antiSun.y * len + _perp1.y * ox + _perp2.y * oy;
          posArr[i * 3 + 2] = _cometPos.z + _antiSun.z * len + _perp1.z * ox + _perp2.z * oy;
          tmpCol.copy(cIonStart).lerp(cIonEnd, u).multiplyScalar(fade);
        } else {
          // Broader warm golden dust tail curving gracefully between antiSun and orbital trail!
          const len = u * 2.85;
          const curveMix = Math.min(0.68, u * 0.72);
          const dx = _antiSun.x * (1 - curveMix) + _velBack.x * curveMix;
          const dy = _antiSun.y * (1 - curveMix) + _velBack.y * curveMix;
          const dz = _antiSun.z * (1 - curveMix) + _velBack.z * curveMix;
          const coneR = (0.06 + u * 0.56) * Math.sqrt(m.spreadRad);
          const ox = Math.cos(m.spreadAng) * coneR;
          const oy = Math.sin(m.spreadAng) * coneR;
          posArr[i * 3] = _cometPos.x + dx * len + _perp1.x * ox + _perp2.x * oy;
          posArr[i * 3 + 1] = _cometPos.y + dy * len + _perp1.y * ox + _perp2.y * oy;
          posArr[i * 3 + 2] = _cometPos.z + dz * len + _perp1.z * ox + _perp2.z * oy;
          tmpCol.copy(cDustStart).lerp(cDustEnd, u).multiplyScalar(fade * 0.85);
        }
        colArr[i * 3] = tmpCol.r;
        colArr[i * 3 + 1] = tmpCol.g;
        colArr[i * 3 + 2] = tmpCol.b;
      }
      tailGeo.attributes.position.needsUpdate = true;
      tailGeo.attributes.color.needsUpdate = true;

      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 16. VIZINHANÇA INTERESTELAR (10^16 m) — ATLAS 3D DE ESTRELAS COM RÓTULOS & ESPECTROS REAIS!
// =========================================================================
export function buildInterstellarScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(1616);

  // Precision polar astrometry grid (5 al, 10 al, 15 al rings + radial compass spokes!)
  [2.5, 5.0, 7.5].forEach((r, idx) => {
    const ringGeo = new THREE.RingGeometry(r - 0.014, r + 0.014, 128);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#6ea4eb',
      transparent: true,
      opacity: 0.22 - idx * 0.04,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    ringMat.userData.baseOpacity = ringMat.opacity;
    group.add(new THREE.Mesh(ringGeo, ringMat));
  });

  // 8 subtle radial galactic-longitude compass spokes on y = 0 plane
  const spokePts = [];
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    spokePts.push(new THREE.Vector3(Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6));
    spokePts.push(new THREE.Vector3(Math.cos(a) * 7.8, 0, Math.sin(a) * 7.8));
  }
  const spokeMat = new THREE.LineBasicMaterial({ color: '#5685c7', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending });
  spokeMat.userData.baseOpacity = 0.12;
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(spokePts), spokeMat));

  // Real nearby stars with authentic 3D spheres, spectral-class coronas, diffraction spikes & floating 3D labels!
  const nearbyStars = [
    { name: 'Sol', dist: '0 al · G2V', pos: [0, 0, 0], col: '#fff1b8', r: 0.16, halo: 1.55, label: true },
    { name: 'Alfa Centauri', dist: '4,3 al · G2V+K1V', pos: [1.75, -0.45, 1.45], col: '#ffe099', r: 0.15, halo: 1.45, label: true, binary: true },
    { name: 'Estrela de Barnard', dist: '6,0 al · M4V', pos: [-2.15, 0.95, 1.95], col: '#ff734a', r: 0.09, halo: 0.95, label: true },
    { name: 'Sírius A/B', dist: '8,6 al · A1V', pos: [3.3, -1.25, -2.9], col: '#bce6ff', r: 0.22, halo: 2.25, label: true },
    { name: 'Epsilon Eridani', dist: '10,5 al · K2V', pos: [-4.0, -0.82, -2.55], col: '#ffc67a', r: 0.12, halo: 1.2, label: false },
    { name: 'Tau Ceti', dist: '11,9 al · G8V', pos: [-4.65, 1.55, 1.85], col: '#ffe6ad', r: 0.13, halo: 1.25, label: true },
    { name: 'Procyon', dist: '11,5 al · F5IV', pos: [4.45, 0.65, -2.85], col: '#f2f7ff', r: 0.17, halo: 1.55, label: true },
    { name: 'Altair', dist: '16,7 al · A7V', pos: [2.25, 2.75, 5.1], col: '#d4ecff', r: 0.18, halo: 1.7, label: true },
    { name: 'Vega', dist: '25,0 al · A0V', pos: [-3.25, 3.45, -5.4], col: '#a8d8ff', r: 0.21, halo: 2.0, label: true },
    { name: 'Fomalhaut', dist: '25,1 al · A3V', pos: [5.5, -2.1, 3.6], col: '#d9eeff', r: 0.17, halo: 1.6, label: false },
    { name: 'Wolf 359', dist: '7,9 al · M6V', pos: [-1.45, -2.15, 2.8], col: '#ff5d3d', r: 0.075, halo: 0.85, label: false },
    { name: '61 Cygni', dist: '11,4 al · K5V', pos: [0.85, 2.85, -4.1], col: '#ffae66', r: 0.11, halo: 1.15, label: false }
  ];

  const dropLinePts = [];
  const baseDotGeo = new THREE.RingGeometry(0.06, 0.11, 20);
  baseDotGeo.rotateX(-Math.PI / 2);
  const baseDotMat = new THREE.MeshBasicMaterial({ color: '#7ab4ff', transparent: true, opacity: 0.45, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  baseDotMat.userData.baseOpacity = 0.45;

  nearbyStars.forEach((st, idx) => {
    const sGroup = new THREE.Group();
    sGroup.position.set(st.pos[0], st.pos[1], st.pos[2]);

    // Real 3D emissive star sphere
    sGroup.add(new THREE.Mesh(
      new THREE.SphereGeometry(st.r, 20, 20),
      new THREE.MeshBasicMaterial({ color: st.col })
    ));

    // Binary companion for Alfa Centauri A/B!
    if (st.binary) {
      const comp = new THREE.Mesh(
        new THREE.SphereGeometry(st.r * 0.75, 16, 16),
        new THREE.MeshBasicMaterial({ color: '#ffbe78' })
      );
      comp.position.set(0.28, 0.08, -0.14);
      sGroup.add(comp);
    }

    // Crisp diffraction spike halo
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: shared.diffractionTex,
        color: st.col,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.94
      })
    );
    sp.material.userData.baseOpacity = 0.94;
    sp.scale.set(st.halo, st.halo, 1);
    sGroup.add(sp);

    // Floating 3D astronomical star name & light-year distance label
    if (st.label) {
      const lbl = createStarLabelSprite(st.name, st.dist, st.col);
      lbl.position.set(0, st.r + 0.56, 0);
      sGroup.add(lbl);
    }

    group.add(sGroup);

    if (idx > 0) {
      dropLinePts.push(new THREE.Vector3(st.pos[0], st.pos[1], st.pos[2]));
      dropLinePts.push(new THREE.Vector3(st.pos[0], 0, st.pos[2]));
      const ring = new THREE.Mesh(baseDotGeo, baseDotMat);
      ring.position.set(st.pos[0], 0, st.pos[2]);
      group.add(ring);
    }
  });

  const stemMat = new THREE.LineBasicMaterial({ color: '#7da8e6', transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending });
  stemMat.userData.baseOpacity = 0.28;
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(dropLinePts), stemMat));

  // Background interstellar field stars
  const fCount = 2000;
  const fPos = new Float32Array(fCount * 3);
  const fCol = new Float32Array(fCount * 3);
  const palette = [new THREE.Color('#ffffff'), new THREE.Color('#b5daff'), new THREE.Color('#ffe0b5'), new THREE.Color('#ffb58a')];
  for (let i = 0; i < fCount; i++) {
    const r = 2.2 + Math.pow(rand(), 0.7) * 10.2;
    const th = rand() * Math.PI * 2;
    const ph = Math.acos(2 * rand() - 1);
    fPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    fPos[i * 3 + 1] = r * Math.cos(ph) * 0.72;
    fPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    const c = palette[Math.floor(rand() * palette.length)];
    fCol[i * 3] = c.r; fCol[i * 3 + 1] = c.g; fCol[i * 3 + 2] = c.b;
  }
  const fGeo = new THREE.BufferGeometry();
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  fGeo.setAttribute('color', new THREE.BufferAttribute(fCol, 3));
  const fMat = new THREE.PointsMaterial({
    size: 0.12,
    map: shared.glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  fMat.userData.baseOpacity = 0.72;
  group.add(new THREE.Points(fGeo, fMat));

  // Soft outer Local Interstellar Cloud wisps bridging seamlessly into the Nebula!
  const localCloudTex = createNebulaCloudTexture(11, 256);
  const localCloudColors = ['#5494e8', '#b854c9', '#4cc9e8', '#8a5cf0'];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rad = 6.4 + rand() * 3.8;
    const cMat = new THREE.SpriteMaterial({
      map: localCloudTex,
      color: localCloudColors[i % localCloudColors.length],
      transparent: true,
      opacity: 0.09,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      rotation: rand() * Math.PI * 2
    });
    cMat.userData.baseOpacity = 0.09;
    const sp = new THREE.Sprite(cMat);
    sp.position.set(Math.cos(a) * rad, (rand() - 0.5) * 4.5, Math.sin(a) * rad);
    const sc = 4.6 + rand() * 3.6;
    sp.scale.set(sc, sc * 0.8, 1);
    group.add(sp);
  }

  return {
    group,
    anchorToNext: new THREE.Vector3(0, 0, 0),
    scaleRatioToNext: 0.22,
    update(elapsed, localT, opacity, pulse) {
      group.rotation.y = elapsed * 0.036;
      group.scale.setScalar(1 + pulse * 0.06);
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 17. NEBULOSA ESTELAR (10^18 m) — JWST COSMIC CLIFFS & PILARES COM RIM-IONIZATION SHADER
//     + JATOS PROTOESTELARES HERBIG-HARO + 60 CAMADAS VOLUMÉTRICAS!
// =========================================================================
export function buildNebulaScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(1212);

  // 1. Sculpted Organic Billowing 3D Molecular Dust Pillars & Cosmic Cliffs (NO cylinder sticks!)
  const pillarMatA = createNebulaPillarMaterial('#160b21', '#ffb05c', '#5ce2ff');
  const pillarMatB = createNebulaPillarMaterial('#1b0d1f', '#ff6eb8', '#ffd285');

  function buildOrganicPillar(lobeSpecs, mat) {
    const pg = new THREE.Group();
    lobeSpecs.forEach(([x, y, z, rx, ry, rz, seed]) => {
      // Indexed SphereGeometry gives silky smooth vertex normals (zero faceted low-poly triangles!)
      const g = new THREE.SphereGeometry(1.0, 44, 32);
      const attr = g.attributes.position;
      for (let i = 0; i < attr.count; i++) {
        const vx = attr.getX(i);
        const vy = attr.getY(i);
        const vz = attr.getZ(i);
        const n = fbm3D(vx * 1.7 + seed, vy * 1.7 - seed, vz * 1.7 + seed * 0.5, 4);
        const disp = 0.72 + n * 0.56;
        attr.setXYZ(i, vx * rx * disp, vy * ry * disp, vz * rz * disp);
      }
      g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, mat);
      mesh.position.set(x, y, z);
      pg.add(mesh);
    });
    return pg;
  }

  // Main towering left Pillar (multi-lobe billowing cosmic cloud column!)
  group.add(buildOrganicPillar([
    [-2.5, -2.5, 0.3, 1.3, 1.1, 1.1, 1.2],
    [-2.2, -1.1, 0.5, 1.0, 1.2, 0.95, 2.7],
    [-1.95, 0.25, 0.65, 0.85, 1.0, 0.8, 4.1],
    [-1.75, 1.35, 0.7, 0.6, 0.72, 0.6, 5.8]
  ], pillarMatA));

  // Center-right sweeping Cosmic Cliff ridge
  group.add(buildOrganicPillar([
    [1.8, -2.6, -0.2, 1.6, 1.0, 1.2, 7.1],
    [1.3, -1.5, 0.2, 1.15, 0.95, 1.0, 8.4],
    [0.85, -0.55, 0.45, 0.78, 0.82, 0.75, 9.6],
    [2.8, -1.7, -0.5, 1.35, 1.15, 1.1, 11.2]
  ], pillarMatB));

  // 2. Herbig-Haro Bipolar Protostellar Jets erupting from newborn stars inside the pillar tips!
  [
    { origin: new THREE.Vector3(-1.72, 1.68, 0.72), dir: new THREE.Vector3(0.55, 0.72, 0.25).normalize(), len: 2.2 },
    { origin: new THREE.Vector3(0.82, -0.12, 0.52), dir: new THREE.Vector3(-0.62, 0.68, 0.3).normalize(), len: 1.8 }
  ].forEach(j => {
    const p1 = j.origin.clone().addScaledVector(j.dir, -j.len);
    const p2 = j.origin.clone().addScaledVector(j.dir, j.len);
    group.add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.LineCurve3(p1, p2), 20, 0.028, 6, false),
      createGluonMaterial('#63e8ff', '#ffe09e')
    ));
    const proto = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: shared.diffractionTex, color: '#fff2cc', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.96 })
    );
    proto.material.userData.baseOpacity = 0.96;
    proto.position.copy(j.origin);
    proto.scale.set(1.1, 1.1, 1);
    group.add(proto);
  });

  // 3. 60 Multi-Layered Volumetric Ionized Nebula Cloud Puffs (H-alpha crimson, O-III teal, S-II gold, indigo)
  const cloudTextures = [
    createNebulaCloudTexture(11, 256),
    createNebulaCloudTexture(29, 256),
    createNebulaCloudTexture(57, 256)
  ];
  const nebulaPalette = ['#e84a9b', '#2ec4f5', '#ff9b4a', '#7c4dff', '#ff5ea8', '#3ce0c8'];
  const clouds = [];

  for (let i = 0; i < 60; i++) {
    const tex = cloudTextures[i % cloudTextures.length];
    const col = nebulaPalette[i % nebulaPalette.length];
    const baseOp = 0.16 + rand() * 0.18;
    const mat = new THREE.SpriteMaterial({
      map: tex,
      color: col,
      transparent: true,
      opacity: baseOp,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      rotation: rand() * Math.PI * 2
    });
    mat.userData.baseOpacity = baseOp;
    const sp = new THREE.Sprite(mat);

    const spreadR = Math.pow(rand(), 0.72) * 6.4;
    const th = rand() * Math.PI * 2;
    const ph = Math.acos(2 * rand() - 1);
    sp.position.set(
      spreadR * Math.sin(ph) * Math.cos(th) * 1.4,
      spreadR * Math.cos(ph) * 0.85,
      spreadR * Math.sin(ph) * Math.sin(th) - 0.6
    );
    const s = 3.4 + rand() * 5.4;
    sp.scale.set(s, s * (0.72 + rand() * 0.45), 1);
    sp.userData.rotSpeed = (rand() - 0.5) * 0.05;
    clouds.push(sp);
    group.add(sp);
  }

  // 4. 4,000 Embedded Glittering Star-Cluster Stars + 18 JWST Diffraction-Spike O-Type Stars!
  const starCount = 4000;
  const sPos = new Float32Array(starCount * 3);
  const sCol = new Float32Array(starCount * 3);
  const starPalette = [new THREE.Color('#ffffff'), new THREE.Color('#9cd8ff'), new THREE.Color('#ffd9a8'), new THREE.Color('#ffb0de')];
  for (let i = 0; i < starCount; i++) {
    const r = Math.pow(rand(), 1.25) * 9.0;
    const th = rand() * Math.PI * 2;
    const ph = Math.acos(2 * rand() - 1);
    sPos[i * 3] = r * Math.sin(ph) * Math.cos(th) * 1.35;
    sPos[i * 3 + 1] = r * Math.cos(ph) * 0.88;
    sPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    const c = starPalette[Math.floor(rand() * starPalette.length)];
    sCol[i * 3] = c.r; sCol[i * 3 + 1] = c.g; sCol[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.13,
    map: shared.glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  starMat.userData.baseOpacity = 0.85;
  group.add(new THREE.Points(starGeo, starMat));

  for (let i = 0; i < 18; i++) {
    const hero = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: shared.diffractionTex,
        color: i % 3 === 0 ? '#b8e8ff' : i % 3 === 1 ? '#ffe4be' : '#ffd0ee',
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.92
      })
    );
    hero.material.userData.baseOpacity = 0.92;
    hero.position.set((rand() - 0.5) * 6.8, (rand() - 0.35) * 3.8, (rand() - 0.5) * 4.4);
    const sc = 0.85 + rand() * 1.35;
    hero.scale.set(sc, sc, 1);
    group.add(hero);
  }

  return {
    group,
    anchorToNext: new THREE.Vector3(2.8, 0.08, 1.4),
    scaleRatioToNext: 0.16,
    update(elapsed, localT, opacity, pulse) {
      group.rotation.y = elapsed * 0.032;
      clouds.forEach(c => { c.material.rotation += c.userData.rotSpeed * 0.01; });
      group.scale.setScalar(1 + pulse * 0.07);
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 18. VIA LÁCTEA (10^21 m) — 48.000 ESTRELAS + AGLOMERADOS GLOBULARES
// =========================================================================
export function buildMilkyWayScene(shared) {
  const group = new THREE.Group();

  const galaxyGeo = createSpiralGalaxyGeometry({
    count: 48000,
    radius: 6.9,
    arms: 4,
    spin: 2.9,
    randomness: 0.4,
    bulgeRatio: 0.17,
    thickness: 0.38,
    coreColor: '#fff3d6',
    armColor: '#69b4ff',
    hiiColor: '#ff70b8',
    seed: 1313
  });
  group.add(new THREE.Points(galaxyGeo, createGalaxyPointsMaterial(shared.glowTex, 1.02)));

  const coreGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: shared.glowTex,
      color: '#ffcf8a',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.34
    })
  );
  coreGlow.material.userData.baseOpacity = 0.34;
  coreGlow.scale.set(4.2, 2.8, 1);
  group.add(coreGlow);

  const rand = mulberry32(1818);
  for (let i = 0; i < 18; i++) {
    const gc = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: shared.glowTex,
        color: '#ffe4b8',
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.45
      })
    );
    gc.material.userData.baseOpacity = 0.45;
    const r = 2.0 + rand() * 5.0;
    const th = rand() * Math.PI * 2;
    const y = (rand() - 0.5) * 4.5;
    gc.position.set(Math.cos(th) * r, y, Math.sin(th) * r);
    const sc = 0.28 + rand() * 0.25;
    gc.scale.set(sc, sc, 1);
    group.add(gc);
  }

  const markerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.24, 32),
    new THREE.MeshBasicMaterial({
      color: '#ffd29c',
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  markerRing.material.userData.baseOpacity = 0.78;
  markerRing.rotation.x = -Math.PI / 2;
  markerRing.position.set(2.8, 0.08, 1.4);
  group.add(markerRing);

  return {
    group,
    anchorToNext: new THREE.Vector3(-2.8, -0.4, 1.2),
    scaleRatioToNext: 2.35 / 6.9,
    update(elapsed, localT, opacity, pulse) {
      markerRing.scale.setScalar(1 + Math.sin(elapsed * 3.0) * 0.16);
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 19. GRUPO LOCAL DE GALÁXIAS (10^22 m)
// =========================================================================
export function buildLocalGroupScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(1414);

  function addGalaxy({ pos, rot, count, radius, arms, spin, coreColor, armColor, hiiColor, seed, coreScale }) {
    const g = new THREE.Group();
    g.position.set(pos[0], pos[1], pos[2]);
    g.rotation.set(rot[0], rot[1], rot[2]);

    const geo = createSpiralGalaxyGeometry({
      count, radius, arms, spin, randomness: 0.36, bulgeRatio: 0.15,
      thickness: radius * 0.075, coreColor, armColor, hiiColor, seed
    });
    g.add(new THREE.Points(geo, createGalaxyPointsMaterial(shared.glowTex, 1.05)));

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: shared.glowTex, color: coreColor, transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.3
      })
    );
    glow.material.userData.baseOpacity = 0.3;
    glow.scale.set(coreScale * 0.85, coreScale * 0.58, 1);
    g.add(glow);
    group.add(g);
    return g;
  }

  addGalaxy({ pos: [-2.8, -0.4, 1.2], rot: [0.35, 0.2, -0.25], count: 7500, radius: 2.35, arms: 4, spin: 2.6, coreColor: '#ffe7be', armColor: '#6cb8ff', hiiColor: '#ff78b8', seed: 1401, coreScale: 2.1 });
  addGalaxy({ pos: [3.2, 1.15, -1.6], rot: [0.95, -0.4, 0.52], count: 10500, radius: 3.4, arms: 2, spin: 3.4, coreColor: '#fff0cc', armColor: '#86c5ff', hiiColor: '#d98cff', seed: 1402, coreScale: 3.0 });
  addGalaxy({ pos: [4.8, -1.8, 1.4], rot: [-0.45, 0.6, 0.3], count: 3800, radius: 1.55, arms: 3, spin: 2.2, coreColor: '#e8f4ff', armColor: '#68b2ff', hiiColor: '#ff6eb4', seed: 1403, coreScale: 1.35 });

  [
    [-4.3, -1.5, 2.2, 0.65, '#9ed4ff'], [-1.7, -1.65, 2.5, 0.45, '#b6dcff'],
    [2.1, 2.2, -2.2, 0.55, '#ffe0b3'], [4.4, 2.1, -0.9, 0.48, '#ffd4a3'],
    [-0.4, 2.5, -3.2, 0.72, '#a3beff'], [-5.2, 1.9, -2.5, 0.62, '#d1b5ff'],
    [0.5, -2.9, -2.6, 0.58, '#8ec9ff'], [6.1, 0.4, -3.5, 0.78, '#ffdba8']
  ].forEach(([x, y, z, r, col], idx) => {
    addGalaxy({ pos: [x, y, z], rot: [rand() * 2, rand() * 2, rand() * 2], count: 680, radius: r, arms: 2, spin: 1.4, coreColor: col, armColor: col, hiiColor: '#ffffff', seed: 1450 + idx, coreScale: r * 1.6 });
  });

  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.8, -0.4, 1.2), new THREE.Vector3(0.1, 0.8, 0.2), new THREE.Vector3(3.2, 1.15, -1.6)
  ]);
  const stPos = new Float32Array(340 * 3);
  for (let i = 0; i < 340; i++) {
    const u = rand();
    const p = bridgeCurve.getPoint(u);
    const spread = 0.35 + Math.sin(u * Math.PI) * 0.45;
    stPos[i * 3] = p.x + (rand() - 0.5) * spread;
    stPos[i * 3 + 1] = p.y + (rand() - 0.5) * spread;
    stPos[i * 3 + 2] = p.z + (rand() - 0.5) * spread;
  }
  const streamGeo = new THREE.BufferGeometry();
  streamGeo.setAttribute('position', new THREE.BufferAttribute(stPos, 3));
  const streamMat = new THREE.PointsMaterial({ size: 0.085, map: shared.glowTex, color: '#9bc4ff', transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false });
  streamMat.userData.baseOpacity = 0.32;
  group.add(new THREE.Points(streamGeo, streamMat));

  return {
    group,
    anchorToNext: new THREE.Vector3(-3.8, 1.2, 1.6),
    scaleRatioToNext: 0.18,
    update(elapsed, localT, opacity, pulse) {
      group.rotation.y = elapsed * 0.032;
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 20. SUPERAGLOMERADO LANIAKEA (5×10^23 m) — 140 RIOS GRAVITACIONAIS VIVOS,
//     32.000 GALÁXIAS, 110 GALÁXIAS HERO + FRONTEIRA DA BACIA GRAVITACIONAL!
// =========================================================================
export function buildLaniakeaScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(2020);

  const attractor = new THREE.Vector3(0.45, -0.15, 0);
  const streamCount = 140;
  const flowCurves = [];
  const lineVerts = [];
  const lineCols = [];

  const cCore = new THREE.Color('#ffe0a3');
  const cMid = new THREE.Color('#ff7b6b');
  const cOuter = new THREE.Color('#66b5ff');
  const cViolet = new THREE.Color('#b68cff');
  const tmp = new THREE.Color();

  // 4 distinct feather-like supercluster tributaries (Virgo, Hydra-Centaurus, Pavo-Indus, Southern)
  for (let i = 0; i < streamCount; i++) {
    const lobe = i % 4;
    const baseAngle = (lobe / 4) * Math.PI * 2 + (rand() - 0.5) * 1.15;
    const elev = (rand() - 0.5) * 1.15;
    const len = 5.4 + rand() * 5.6;

    const pStart = new THREE.Vector3(
      Math.cos(baseAngle) * Math.cos(elev) * len,
      Math.sin(elev) * len * 0.68,
      Math.sin(baseAngle) * Math.cos(elev) * len
    );
    const pMid1 = pStart.clone().lerp(attractor, 0.36).add(
      new THREE.Vector3((rand() - 0.5) * 2.2, (rand() - 0.5) * 1.5, (rand() - 0.5) * 2.2)
    );
    const pMid2 = pStart.clone().lerp(attractor, 0.72).add(
      new THREE.Vector3((rand() - 0.5) * 1.0, (rand() - 0.5) * 0.8, (rand() - 0.5) * 1.0)
    );
    const pEnd = attractor.clone().add(new THREE.Vector3((rand() - 0.5) * 0.45, (rand() - 0.5) * 0.45, (rand() - 0.5) * 0.45));

    const curve = new THREE.CatmullRomCurve3([pStart, pMid1, pMid2, pEnd]);
    flowCurves.push(curve);

    const pts = curve.getPoints(24);
    for (let k = 0; k < pts.length - 1; k++) {
      const u = k / (pts.length - 1);
      lineVerts.push(pts[k].x, pts[k].y, pts[k].z, pts[k + 1].x, pts[k + 1].y, pts[k + 1].z);
      tmp.copy(lobe % 2 === 0 ? cOuter : cViolet)
        .lerp(cMid, Math.min(1, u * 1.35))
        .lerp(cCore, Math.max(0, (u - 0.55) * 2.1));
      lineCols.push(tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b);
    }
  }

  const streamGeo = new THREE.BufferGeometry();
  streamGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3));
  streamGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineCols, 3));
  const streamMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending
  });
  streamMat.userData.baseOpacity = 0.44;
  group.add(new THREE.LineSegments(streamGeo, streamMat));

  // 32,000 bright galaxies vividly tracing the entire feather basin from edge to Great Attractor!
  const pCount = 32000;
  const gPos = new Float32Array(pCount * 3);
  const gCol = new Float32Array(pCount * 3);
  const gSize = new Float32Array(pCount);
  const gSpeed = new Float32Array(pCount);
  const gPhase = new Float32Array(pCount);

  for (let i = 0; i < pCount; i++) {
    const curve = flowCurves[i % flowCurves.length];
    // Balanced uniform-ish distribution along tributaries so outer wings glow vividly!
    const u = Math.pow(rand(), 0.88);
    const pt = curve.getPoint(u);
    const spread = (1 - u * 0.6) * 0.54;
    gPos[i * 3] = pt.x + (rand() - 0.5) * spread;
    gPos[i * 3 + 1] = pt.y + (rand() - 0.5) * spread;
    gPos[i * 3 + 2] = pt.z + (rand() - 0.5) * spread;

    tmp.copy(i % 3 === 0 ? cViolet : cOuter)
      .lerp(cMid, Math.min(1, u * 1.4))
      .lerp(cCore, Math.max(0, (u - 0.55) * 2.2));
    gCol[i * 3] = tmp.r; gCol[i * 3 + 1] = tmp.g; gCol[i * 3 + 2] = tmp.b;
    gSize[i] = 0.1 + Math.pow(rand(), 1.9) * 0.24;
    gSpeed[i] = 0.01;
    gPhase[i] = rand() * Math.PI * 2;
  }

  const ptsGeo = new THREE.BufferGeometry();
  ptsGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
  ptsGeo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
  ptsGeo.setAttribute('aSize', new THREE.BufferAttribute(gSize, 1));
  ptsGeo.setAttribute('aSpeed', new THREE.BufferAttribute(gSpeed, 1));
  ptsGeo.setAttribute('aPhase', new THREE.BufferAttribute(gPhase, 1));
  group.add(new THREE.Points(ptsGeo, createGalaxyPointsMaterial(shared.glowTex, 1.32)));

  // 110 Distinct Visible Tilted Mini Galaxies riding the gravitational rivers!
  const miniTex2 = createMiniGalaxyTexture(128, 'spiral2');
  const miniEll = createMiniGalaxyTexture(128, 'elliptical');
  const miniGeo = new THREE.PlaneGeometry(1, 1);
  const miniTints = ['#ffe3b5', '#9ed4ff', '#d4b2ff', '#ffbedc'];
  for (let i = 0; i < 110; i++) {
    const curve = flowCurves[i % flowCurves.length];
    const pt = curve.getPoint(0.12 + rand() * 0.78);
    const mat = new THREE.MeshBasicMaterial({
      map: i % 3 === 0 ? miniEll : miniTex2,
      color: miniTints[i % miniTints.length],
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    mat.userData.baseOpacity = 0.78;
    const disc = new THREE.Mesh(miniGeo, mat);
    disc.position.copy(pt).add(new THREE.Vector3((rand() - 0.5) * 0.4, (rand() - 0.5) * 0.4, (rand() - 0.5) * 0.4));
    disc.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    const sc = 0.28 + rand() * 0.48;
    disc.scale.set(sc, sc * 0.75, 1);
    group.add(disc);
  }

  // Subtle translucent Laniakea gravitational watershed basin shell
  const basinShell = new THREE.Mesh(
    new THREE.SphereGeometry(10.8, 36, 36),
    createFresnelShellMaterial('#161b42', '#709eff', 3.4, 0.025)
  );
  basinShell.scale.set(1.15, 0.78, 1.05);
  group.add(basinShell);

  // Great Attractor luminous hub
  const attractorGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: shared.glowTex, color: '#ffc27a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.48 })
  );
  attractorGlow.material.userData.baseOpacity = 0.48;
  attractorGlow.position.copy(attractor);
  attractorGlow.scale.set(4.2, 4.2, 1);
  group.add(attractorGlow);

  // Local Group cyan locator ring + label!
  const localMarker = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.31, 32),
    new THREE.MeshBasicMaterial({ color: '#8ce0ff', transparent: true, opacity: 0.82, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  localMarker.material.userData.baseOpacity = 0.82;
  localMarker.position.set(-3.8, 1.2, 1.6);
  group.add(localMarker);

  const localLbl = createStarLabelSprite('Grupo Local', 'Via Láctea · Andrômeda', '#8ce0ff');
  localLbl.position.set(-3.8, 1.85, 1.6);
  localLbl.scale.set(2.8, 0.74, 1);
  group.add(localLbl);

  const gaLbl = createStarLabelSprite('Grande Atrator', 'Núcleo de Laniakea', '#ffd29c');
  gaLbl.position.set(0.45, 0.95, 0.4);
  gaLbl.scale.set(2.8, 0.74, 1);
  group.add(gaLbl);

  // 64 Animated bright galaxy-cluster pulses streaming continuously toward the Great Attractor!
  const flowSprites = [];
  for (let i = 0; i < 64; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: shared.glowTex,
        color: i % 2 === 0 ? '#ffe0a8' : '#a8d8ff',
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.78
      })
    );
    sp.material.userData.baseOpacity = 0.78;
    sp.scale.set(0.36, 0.36, 1);
    sp.userData = { curve: flowCurves[i % flowCurves.length], phase: rand(), speed: 0.085 + rand() * 0.065 };
    flowSprites.push(sp);
    group.add(sp);
  }

  return {
    group,
    anchorToNext: new THREE.Vector3(0, 0, 0),
    scaleRatioToNext: 0.22,
    update(elapsed, localT, opacity, pulse) {
      group.rotation.y = elapsed * 0.026;
      localMarker.lookAt(0, 3.6, 14.8);
      flowSprites.forEach(sp => {
        const u = (sp.userData.phase + elapsed * sp.userData.speed) % 1.0;
        sp.position.copy(sp.userData.curve.getPoint(u));
      });
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}

// =========================================================================
// 21. TEIA CÓSMICA & UNIVERSO OBSERVÁVEL (10^26 m) — 56 SUPERAGLOMERADOS,
//     38.000 GALÁXIAS, 320 DISCOS ESPIRAIS/ELÍPTICOS EM 3D + HORIZONTE CMB!
// =========================================================================
export function buildCosmicWebScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(1515);

  // 56 evenly balanced Supercluster Hubs around (0,0,0) leaving organic dark cosmic voids!
  const nodes = [new THREE.Vector3(0, 0, 0)];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 1; i < 56; i++) {
    const y = 1 - (i / 55) * 2;
    const rY = Math.sqrt(Math.max(0, 1 - y * y));
    const th = golden * i + (rand() - 0.5) * 0.45;
    const r = 3.4 + Math.pow(rand(), 0.72) * 9.6;
    nodes.push(new THREE.Vector3(
      r * Math.cos(th) * rY * 1.12,
      r * y * 0.94,
      r * Math.sin(th) * rY * 1.12
    ));
  }

  // Organic curved dark-matter filament bridges connecting neighboring hubs
  const edges = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dist = nodes[i].distanceTo(nodes[j]);
      if (dist < 5.6 && edges.length < 165) {
        const mid = nodes[i].clone().add(nodes[j]).multiplyScalar(0.5);
        mid.add(new THREE.Vector3((rand() - 0.5) * 1.5, (rand() - 0.5) * 1.5, (rand() - 0.5) * 1.5));
        edges.push({ curve: new THREE.CatmullRomCurve3([nodes[i], mid, nodes[j]]) });
      }
    }
  }

  // Volumetric glowing filament gas veils along every cosmic web bridge!
  const filTex = createNebulaCloudTexture(91, 128);
  const filPalette = ['#634ee6', '#3d76e8', '#9c54e0', '#d16eb8', '#d99a5c'];
  for (let e = 0; e < Math.min(edges.length, 95); e++) {
    const curve = edges[e].curve;
    for (let s = 1; s <= 3; s++) {
      const pt = curve.getPoint(s / 4);
      const puffMat = new THREE.SpriteMaterial({
        map: filTex,
        color: filPalette[(e + s) % filPalette.length],
        transparent: true,
        opacity: 0.1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        rotation: rand() * Math.PI * 2
      });
      puffMat.userData.baseOpacity = 0.1;
      const puff = new THREE.Sprite(puffMat);
      puff.position.copy(pt);
      const sz = 2.1 + rand() * 1.9;
      puff.scale.set(sz, sz, 1);
      group.add(puff);
    }
  }

  // 38,000 dense shimmering filament galaxies tracing the dark-matter architecture!
  const galCount = 38000;
  const gPos = new Float32Array(galCount * 3);
  const gCol = new Float32Array(galCount * 3);
  const gSize = new Float32Array(galCount);
  const gSpeed = new Float32Array(galCount);
  const gPhase = new Float32Array(galCount);

  const cNode = new THREE.Color('#ffe2ad');
  const cMid = new THREE.Color('#bc99ff');
  const cOuter = new THREE.Color('#5cb0ff');
  const cPink = new THREE.Color('#f278ca');
  const tmp = new THREE.Color();

  for (let i = 0; i < galCount; i++) {
    const p = new THREE.Vector3();
    if (i < galCount * 0.25) {
      const node = nodes[i % nodes.length];
      const rad = Math.pow(rand(), 1.65) * 1.6;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      p.set(
        node.x + rad * Math.sin(ph) * Math.cos(th),
        node.y + rad * Math.cos(ph),
        node.z + rad * Math.sin(ph) * Math.sin(th)
      );
      tmp.copy(cNode).lerp(cMid, rand() * 0.48);
      gSize[i] = 0.14 + rand() * 0.26;
    } else if (edges.length > 0) {
      const edge = edges[i % edges.length];
      const u = rand();
      const pt = edge.curve.getPoint(u);
      const thickness = 0.22 + Math.sin(u * Math.PI) * 0.62;
      const rad = Math.pow(rand(), 1.3) * thickness;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      p.set(
        pt.x + rad * Math.sin(ph) * Math.cos(th),
        pt.y + rad * Math.cos(ph),
        pt.z + rad * Math.sin(ph) * Math.sin(th)
      );
      const tCol = rand();
      if (tCol < 0.14) tmp.copy(cPink);
      else tmp.copy(cMid).lerp(cOuter, rand());
      gSize[i] = 0.09 + Math.pow(rand(), 1.9) * 0.22;
    }
    gPos[i * 3] = p.x; gPos[i * 3 + 1] = p.y; gPos[i * 3 + 2] = p.z;
    gCol[i * 3] = tmp.r; gCol[i * 3 + 1] = tmp.g; gCol[i * 3 + 2] = tmp.b;
    gSpeed[i] = 0.007;
    gPhase[i] = rand() * Math.PI * 2;
  }

  const webPtsGeo = new THREE.BufferGeometry();
  webPtsGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
  webPtsGeo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
  webPtsGeo.setAttribute('aSize', new THREE.BufferAttribute(gSize, 1));
  webPtsGeo.setAttribute('aSpeed', new THREE.BufferAttribute(gSpeed, 1));
  webPtsGeo.setAttribute('aPhase', new THREE.BufferAttribute(gPhase, 1));
  group.add(new THREE.Points(webPtsGeo, createGalaxyPointsMaterial(shared.glowTex, 1.08)));

  // 320 Distinct Visible 3D Tilted Galaxies (2-arm spirals, 4-arm barred spirals, and golden ellipticals!)
  const galTextures = [
    createMiniGalaxyTexture(128, 'spiral2'),
    createMiniGalaxyTexture(128, 'spiral4'),
    createMiniGalaxyTexture(128, 'elliptical')
  ];
  const miniDiscGeo = new THREE.PlaneGeometry(1, 1);
  const galaxyTints = ['#ffe3b8', '#a8d4ff', '#d5b3ff', '#ffd0e8', '#ffffff'];

  for (let i = 0; i < 320; i++) {
    let basePos;
    if (i < nodes.length) {
      basePos = nodes[i].clone().add(new THREE.Vector3((rand() - 0.5) * 0.6, (rand() - 0.5) * 0.6, (rand() - 0.5) * 0.6));
    } else {
      const edge = edges[i % edges.length];
      basePos = edge.curve.getPoint(0.12 + rand() * 0.76).add(
        new THREE.Vector3((rand() - 0.5) * 1.15, (rand() - 0.5) * 1.15, (rand() - 0.5) * 1.15)
      );
    }

    const mat = new THREE.MeshBasicMaterial({
      map: galTextures[i % galTextures.length],
      color: galaxyTints[i % galaxyTints.length],
      transparent: true,
      opacity: 0.84,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    mat.userData.baseOpacity = 0.84;
    const disc = new THREE.Mesh(miniDiscGeo, mat);
    disc.position.copy(basePos);
    disc.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    const sc = 0.34 + Math.pow(rand(), 1.4) * 0.88;
    disc.scale.set(sc, sc * (0.62 + rand() * 0.38), 1);
    group.add(disc);
  }

  // Radiant Supercluster Core Halos (centered + balanced across the sphere)
  nodes.slice(0, 18).forEach((n, idx) => {
    const hub = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: shared.glowTex,
        color: idx === 0 ? '#ffd89e' : idx % 2 === 0 ? '#9c8aff' : '#72b8ff',
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: idx === 0 ? 0.38 : 0.22
      })
    );
    hub.material.userData.baseOpacity = hub.material.opacity;
    hub.position.copy(n);
    const s = idx === 0 ? 3.6 : 2.2 + rand() * 1.5;
    hub.scale.set(s, s, 1);
    group.add(hub);
  });

  // Gossamer Observable Universe Cosmic Microwave Background (CMB) Spherical Horizon!
  group.add(new THREE.Mesh(new THREE.SphereGeometry(14.8, 56, 56), createCmbHorizonMaterial()));

  return {
    group,
    anchorToNext: new THREE.Vector3(0, 0, 0),
    update(elapsed, localT, opacity, pulse) {
      group.rotation.y = elapsed * 0.02;
      group.rotation.x = Math.sin(elapsed * 0.07) * 0.05;
      applyGroupOpacity(group, opacity, pulse, elapsed);
    }
  };
}
