import * as THREE from 'three';
import { mulberry32, fbm3D, createNebulaCloudTexture } from '../engine/noise.js';
import { animarMateriais, criarLote, unirCasca, dissolverBorda } from '../engine/lote.js';
import { createGluonMaterial, createFresnelShellMaterial } from '../engine/shaders.js';

// =========================================================================
// 9. REDE VASCULAR & MÃO HUMANA (5×10^-2 m) — ESCULTURA ANATÔMICA MULTI-FALANGE
// Oriented & proportioned to lock 1:1 directly into the Astronomer's raised left hand!
// =========================================================================
export function buildVascularHandScene(shared) {
  const group = new THREE.Group();
  const hand = new THREE.Group();
  hand.position.y = -0.3;
  hand.rotation.set(0.08, 0.14, 0.06); // Mirrors the astronomer's raised open hand angle!
  group.add(hand);

  const skinMat = createFresnelShellMaterial('#161428', '#7ac4ff', 2.25, 0.085);
  const boneMat = new THREE.MeshPhysicalMaterial({
    color: '#c8d6eb',
    emissive: '#1e2c44',
    emissiveIntensity: 0.25,
    roughness: 0.45,
    transparent: true,
    opacity: 0.16,
    depthWrite: false
  });

  const nailMat = createFresnelShellMaterial('#2d4066', '#b8e0ff', 1.8, 0.22);

  // 1. Sculpted Forearm & Wrist
  const forearmProfile = [
    new THREE.Vector2(0.96, -4.1),
    new THREE.Vector2(0.92, -3.4),
    new THREE.Vector2(0.84, -2.6),
    new THREE.Vector2(0.75, -1.95),
    new THREE.Vector2(0.72, -1.55),
    new THREE.Vector2(0.88, -1.18)
  ];
  const forearm = new THREE.Mesh(new THREE.LatheGeometry(forearmProfile, 32), skinMat);
  forearm.scale.set(1.08, 1.0, 0.64);
  hand.add(forearm);

  // 2. Sculpted Anatomical Palm
  const palmShape = new THREE.Shape();
  palmShape.moveTo(-0.78, -1.25);
  palmShape.bezierCurveTo(-1.32, -0.82, -1.42, -0.1, -1.18, 0.72);
  palmShape.bezierCurveTo(-0.72, 1.12, 0.68, 1.14, 1.15, 0.68);
  palmShape.bezierCurveTo(1.36, 0.12, 1.24, -0.78, 0.76, -1.25);
  palmShape.quadraticCurveTo(0, -1.36, -0.78, -1.25);

  const palmGeo = new THREE.ExtrudeGeometry(palmShape, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.18,
    bevelSegments: 10,
    curveSegments: 24
  });
  palmGeo.translate(0, 0, -0.22);
  hand.add(new THREE.Mesh(palmGeo, skinMat));

  const thenar = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 20), skinMat);
  thenar.position.set(-0.76, -0.52, 0.18);
  thenar.scale.set(0.85, 1.12, 0.56);
  const hypothenar = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 18), skinMat);
  hypothenar.position.set(0.76, -0.58, 0.14);
  hypothenar.scale.set(0.68, 1.25, 0.48);
  hand.add(thenar, hypothenar);

  const arteryMat = createGluonMaterial('#ff3348', '#ff9e78');
  const veinMat = createGluonMaterial('#2572e8', '#75c8ff');

  function addVessel(pts, radius, isArtery = true) {
    hand.add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, radius, 8, false),
      isArtery ? arteryMat : veinMat
    ));
  }

  function buildFinger({ basePos, rotZ, rotY = 0, segments, curls }) {
    const root = new THREE.Group();
    root.position.copy(basePos);
    root.rotation.set(0, rotY, rotZ);
    hand.add(root);

    const metaBone = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 1.25, 6, 10), boneMat);
    metaBone.position.set(0, -0.72, -0.02);
    root.add(metaBone);

    let parent = root;
    const worldJoints = [];
    root.updateMatrixWorld(true);
    worldJoints.push(basePos.clone());

    segments.forEach((seg, sIdx) => {
      const pivot = new THREE.Group();
      if (sIdx > 0) pivot.position.y = segments[sIdx - 1].len;
      pivot.rotation.x = curls[sIdx];
      parent.add(pivot);

      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(seg.rTop, seg.rBot, seg.len, 18), skinMat);
      cyl.position.y = seg.len * 0.5;
      pivot.add(cyl);

      pivot.add(new THREE.Mesh(new THREE.SphereGeometry(seg.rBot * 1.01, 16, 14), skinMat));

      const pBone = new THREE.Mesh(new THREE.CapsuleGeometry(seg.rTop * 0.42, seg.len * 0.62, 6, 8), boneMat);
      pBone.position.y = seg.len * 0.5;
      pivot.add(pBone);

      if (sIdx === segments.length - 1) {
        const tip = new THREE.Mesh(new THREE.SphereGeometry(seg.rTop * 0.98, 16, 14), skinMat);
        tip.position.y = seg.len;
        tip.scale.set(1.0, 1.15, 0.86);
        pivot.add(tip);

        const nail = new THREE.Mesh(
          new THREE.CylinderGeometry(seg.rTop * 0.72, seg.rTop * 0.78, seg.len * 0.52, 12, 1, true, -0.7, 1.4),
          nailMat
        );
        nail.position.set(0, seg.len * 0.76, -seg.rTop * 0.28);
        nail.rotation.y = Math.PI;
        pivot.add(nail);
      }

      pivot.updateMatrixWorld(true);
      const tipLocal = new THREE.Vector3(0, seg.len, 0);
      pivot.localToWorld(tipLocal);
      hand.worldToLocal(tipLocal);
      worldJoints.push(tipLocal);
      parent = pivot;
    });

    return worldJoints;
  }

  const fingerConfigs = [
    {
      basePos: new THREE.Vector3(-1.18, -0.35, 0.16),
      rotZ: 0.74, rotY: 0.42,
      segments: [{ len: 0.88, rBot: 0.28, rTop: 0.24 }, { len: 0.72, rBot: 0.23, rTop: 0.19 }],
      curls: [0.16, 0.22]
    },
    {
      basePos: new THREE.Vector3(-0.84, 0.96, 0.02),
      rotZ: 0.12,
      segments: [
        { len: 0.95, rBot: 0.235, rTop: 0.21 },
        { len: 0.66, rBot: 0.205, rTop: 0.18 },
        { len: 0.52, rBot: 0.175, rTop: 0.145 }
      ],
      curls: [0.15, 0.24, 0.18]
    },
    {
      basePos: new THREE.Vector3(-0.26, 1.08, 0.02),
      rotZ: 0.02,
      segments: [
        { len: 1.06, rBot: 0.245, rTop: 0.22 },
        { len: 0.74, rBot: 0.215, rTop: 0.185 },
        { len: 0.56, rBot: 0.18, rTop: 0.15 }
      ],
      curls: [0.14, 0.22, 0.18]
    },
    {
      basePos: new THREE.Vector3(0.32, 1.0, 0.01),
      rotZ: -0.06,
      segments: [
        { len: 0.96, rBot: 0.23, rTop: 0.205 },
        { len: 0.68, rBot: 0.20, rTop: 0.175 },
        { len: 0.52, rBot: 0.17, rTop: 0.14 }
      ],
      curls: [0.18, 0.26, 0.2]
    },
    {
      basePos: new THREE.Vector3(0.84, 0.78, -0.02),
      rotZ: -0.18,
      segments: [
        { len: 0.74, rBot: 0.2, rTop: 0.18 },
        { len: 0.52, rBot: 0.175, rTop: 0.155 },
        { len: 0.44, rBot: 0.15, rTop: 0.125 }
      ],
      curls: [0.22, 0.28, 0.22]
    }
  ];

  // Radial & Ulnar Arteries + Superficial & Deep Palmar Arches
  addVessel([
    new THREE.Vector3(-0.46, -4.0, 0.12),
    new THREE.Vector3(-0.48, -2.4, 0.12),
    new THREE.Vector3(-0.56, -1.15, 0.14),
    new THREE.Vector3(-0.32, -0.15, 0.16),
    new THREE.Vector3(0.18, 0.08, 0.16),
    new THREE.Vector3(0.64, -0.28, 0.14),
    new THREE.Vector3(0.56, -1.35, 0.12),
    new THREE.Vector3(0.46, -2.5, 0.1),
    new THREE.Vector3(0.44, -4.0, 0.08)
  ], 0.082, true);

  addVessel([
    new THREE.Vector3(-0.5, -1.35, -0.06),
    new THREE.Vector3(-0.15, -0.58, -0.05),
    new THREE.Vector3(0.32, -0.54, -0.05),
    new THREE.Vector3(0.58, -1.18, -0.06)
  ], 0.056, true);

  addVessel([
    new THREE.Vector3(-0.24, -4.0, -0.18),
    new THREE.Vector3(-0.34, -2.1, -0.18),
    new THREE.Vector3(-0.45, -0.65, -0.22),
    new THREE.Vector3(0.05, 0.12, -0.22),
    new THREE.Vector3(0.54, -0.55, -0.2),
    new THREE.Vector3(0.32, -2.1, -0.18),
    new THREE.Vector3(0.26, -4.0, -0.16)
  ], 0.068, false);

  fingerConfigs.forEach(cfg => {
    const joints = buildFinger(cfg);
    const palmOrigin = new THREE.Vector3(cfg.basePos.x * 0.42, -0.15, 0.14);

    [-0.075, 0.075].forEach(sideOff => {
      const pts = [palmOrigin.clone()];
      joints.forEach((j, ji) => {
        const taper = 1 - (ji / joints.length) * 0.6;
        pts.push(j.clone().add(new THREE.Vector3(sideOff * taper, 0, 0.03)));
      });
      addVessel(pts, 0.036, true);
    });

    const vPts = [new THREE.Vector3(cfg.basePos.x * 0.45, -0.2, -0.18)];
    joints.forEach(j => vPts.push(j.clone().add(new THREE.Vector3(0, 0, -0.08))));
    addVessel(vPts, 0.028, false);

    const tipPt = joints[joints.length - 1];
    const capLoop = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: shared.glowTex,
        color: '#ff6e70',
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.48
      })
    );
    capLoop.position.copy(tipPt);
    capLoop.scale.set(0.45, 0.45, 1);
    hand.add(capLoop);
  });

  unirCasca(hand, skinMat);

  const rand = mulberry32(919);
  const bPos = new Float32Array(240 * 3);
  for (let i = 0; i < 240; i++) {
    bPos[i * 3] = (rand() - 0.5) * 6.5;
    bPos[i * 3 + 1] = (rand() - 0.5) * 7.5;
    bPos[i * 3 + 2] = (rand() - 0.5) * 4.0;
  }
  const bGeo = new THREE.BufferGeometry();
  bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  const bMat = new THREE.PointsMaterial({
    size: 0.1,
    map: shared.glowTex,
    color: '#ff968a',
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  group.add(new THREE.Points(bGeo, bMat));

  return {
    group,
    anchorToNext: new THREE.Vector3(-0.62, 1.38, 0.46), // Overridden live by buildHumanScene.getIncomingAnchor!
    scaleRatioToNext: 0.068, // Shrinks exact hand (height ~3.4) down to 0.23m matching astronomer's raised hand!
    update(elapsed, pulse) {
      hand.rotation.y = 0.14 + Math.sin(elapsed * 0.35) * 0.14;
      const beat = 1 + Math.pow(Math.max(0, Math.sin(elapsed * 3.8)), 4) * 0.02 + pulse * 0.06;
      hand.scale.setScalar(beat);
      animarMateriais(group, pulse, elapsed);
    }
  };
}

// =========================================================================
// 10. ESCALA HUMANA (10^0 m) — ESCULTURA ORGÂNICA REALISTA (SEM CAIXAS/CILINDROS RÍGIDOS!)
//     COM MÃO ESQUERDA ERGUIDA DE 5 DEDOS ENCAIXADA 1:1 COM A MÃO VASCULAR!
// =========================================================================
export function buildHumanScene(shared) {
  const group = new THREE.Group();
  const rand = mulberry32(808);

  // 1. Stratified rocky alpine summit crag
  const hillGeo = new THREE.PlaneGeometry(22, 22, 88, 88);
  hillGeo.rotateX(-Math.PI / 2);
  const hPos = hillGeo.attributes.position;
  const hCols = new Float32Array(hPos.count * 3);
  const cDarkRock = new THREE.Color('#111826');
  const cWarmStone = new THREE.Color('#3d2f2b');
  const tmp = new THREE.Color();

  for (let i = 0; i < hPos.count; i++) {
    const x = hPos.getX(i);
    const z = hPos.getZ(i);
    const d = Math.sqrt(x * x + z * z);
    const plateau = Math.exp(-d * d * 0.1) * 1.9 - 1.9;
    const strata = Math.sin(plateau * 8.5) * 0.05;
    const rugged = (fbm3D(x * 0.58 + 3.1, 0, z * 0.58 - 1.4, 4) - 0.5) * 0.88 * Math.min(1, d * 0.36);
    hPos.setY(i, plateau + strata + rugged);

    const glowFactor = Math.exp(-d * d * 0.24);
    tmp.copy(cDarkRock).lerp(cWarmStone, glowFactor * 0.78);
    hCols[i * 3] = tmp.r;
    hCols[i * 3 + 1] = tmp.g;
    hCols[i * 3 + 2] = tmp.b;
  }
  hillGeo.setAttribute('color', new THREE.BufferAttribute(hCols, 3));
  hillGeo.computeVertexNormals();
  const chaoMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    bumpMap: shared.organicBumpTex,
    bumpScale: 0.08,
    roughness: 0.9,
    metalness: 0.06
  });
  dissolverBorda(chaoMat, 6.5, 10.6);
  const chao = new THREE.Mesh(hillGeo, chaoMat);
  chao.renderOrder = -2;
  group.add(chao);

  // 2. Sculpted Realistic-Proportioned Human Astronomer (1.78m)
  const human = new THREE.Group();
  human.position.set(-0.34, -0.04, 0.06);
  human.rotation.y = 0.28;
  group.add(human);

  const coatMat = new THREE.MeshPhysicalMaterial({
    color: '#2c3d59',
    emissive: '#1e1614',
    emissiveIntensity: 0.22,
    bumpMap: shared.organicBumpTex,
    bumpScale: 0.018,
    roughness: 0.62,
    metalness: 0.08,
    clearcoat: 0.15
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: '#9c4534',
    emissive: '#2e100a',
    emissiveIntensity: 0.25,
    bumpMap: shared.organicBumpTex,
    bumpScale: 0.025,
    roughness: 0.86
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#1b2333', roughness: 0.78 });
  const leatherMat = new THREE.MeshPhysicalMaterial({ color: '#3d281c', roughness: 0.44, metalness: 0.14, clearcoat: 0.35 });
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: '#d4a68c',
    emissive: '#382218',
    emissiveIntensity: 0.26,
    roughness: 0.46,
    clearcoat: 0.12
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1d161b', roughness: 0.68 });
  const brassMat = new THREE.MeshPhysicalMaterial({ color: '#e6b263', roughness: 0.18, metalness: 0.94, clearcoat: 0.85 });

  // Tailored Modern Expedition Parka (natural athletic torso silhouette — NOT a wide bell skirt!)
  const coatProfile = [
    new THREE.Vector2(0.195, 0.72), // Clean tailored hip hem
    new THREE.Vector2(0.188, 0.86), // Lower waist
    new THREE.Vector2(0.172, 1.04), // Athletic waist taper
    new THREE.Vector2(0.218, 1.28), // Broad sculpted chest
    new THREE.Vector2(0.242, 1.44), // Strong structured shoulders
    new THREE.Vector2(0.12, 1.52),  // Collar base
    new THREE.Vector2(0.098, 1.59)  // Turned-up parka collar
  ];
  const coatGeo = new THREE.LatheGeometry(coatProfile, 36);
  const cPos = coatGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const vx = cPos.getX(i);
    const vy = cPos.getY(i);
    const vz = cPos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const subtleFold = 1 + Math.sin(ang * 6.0) * 0.022 * Math.max(0, (1.15 - vy) / 0.45);
    cPos.setXYZ(i, vx * 1.06 * subtleFold, vy, vz * 0.66 * subtleFold);
  }
  coatGeo.computeVertexNormals();
  human.add(new THREE.Mesh(coatGeo, coatMat));

  // Front vertical metallic zipper placket + leather backpack shoulder straps over chest!
  const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.76, 0.012), brassMat);
  zipper.position.set(0, 1.12, 0.145);
  human.add(zipper);

  [-0.12, 0.12].forEach(sx => {
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 1.45, -0.14),
      new THREE.Vector3(sx * 1.05, 1.47, 0.04),
      new THREE.Vector3(sx * 1.02, 1.22, 0.14),
      new THREE.Vector3(sx * 0.96, 1.02, 0.12)
    ]);
    human.add(new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 16, 0.018, 6, false), leatherMat));
  });

  // Leather belt + gleaming brass buckle around waist
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.176, 0.02, 8, 28), leatherMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.06, 0.66, 1.0);
  belt.position.y = 1.02;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.042, 0.02), brassMat);
  buckle.position.set(0, 1.02, 0.128);
  human.add(belt, buckle);

  // Wrapped crimson explorer scarf + animated gently fluttering scarf tail!
  const scarfWrap = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.042, 12, 24), scarfMat);
  scarfWrap.rotation.x = Math.PI / 2 + 0.14;
  scarfWrap.position.set(0, 1.52, 0.01);
  human.add(scarfWrap);

  const scarfTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 1.5, -0.06),
    new THREE.Vector3(-0.18, 1.34, -0.18),
    new THREE.Vector3(-0.28, 1.15, -0.34),
    new THREE.Vector3(-0.36, 1.04, -0.48)
  ]);
  const scarfTail = new THREE.Mesh(new THREE.TubeGeometry(scarfTailCurve, 20, 0.036, 8, false), scarfMat);
  scarfTail.scale.set(1.4, 0.65, 1.0);
  human.add(scarfTail);

  // Softly sculpted rounded expedition backpack (beveled ExtrudeGeometry — ZERO sharp boxes!)
  const packShape = new THREE.Shape();
  packShape.moveTo(-0.13, -0.2);
  packShape.quadraticCurveTo(-0.16, 0, -0.12, 0.18);
  packShape.quadraticCurveTo(0, 0.24, 0.12, 0.18);
  packShape.quadraticCurveTo(0.16, 0, 0.13, -0.2);
  packShape.quadraticCurveTo(0, -0.24, -0.13, -0.2);
  const packGeo = new THREE.ExtrudeGeometry(packShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 6
  });
  packGeo.translate(0, 0, -0.06);
  const backpack = new THREE.Mesh(packGeo, leatherMat);
  backpack.position.set(0, 1.24, -0.21);
  const bedroll = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.24, 8, 14), scarfMat);
  bedroll.rotation.z = Math.PI / 2;
  bedroll.position.set(0, 1.49, -0.21);
  human.add(backpack, bedroll);

  // Sculpted Expressive Human Head & Full Facial Anatomy:
  // Cranium, Cheekbones, Jaw, Eye Sockets, Sclera + Colored Irises + Pupils + Specular Glints,
  // Eyebrows, Sculpted 3D Nose (Bridge + Tip + Nostrils), Sculpted Lips/Mouth, Ears & Swept Hair!
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 0.12, 16), skinMat);
  neck.position.set(0, 1.58, 0.01);
  human.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.72, 0.02);
  headGroup.rotation.set(-0.14, -0.06, 0);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.116, 32, 28), skinMat);
  cranium.scale.set(0.86, 1.09, 0.96);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.074, 24, 18), skinMat);
  jaw.position.set(0, -0.068, 0.036);
  jaw.scale.set(0.78, 0.88, 0.92);

  // Subtle shaded cheek / orbital brow structure
  const browMat = new THREE.MeshStandardMaterial({ color: '#1b1418', roughness: 0.72 });
  const scleraMat = new THREE.MeshPhysicalMaterial({ color: '#f8fafc', emissive: '#38404d', emissiveIntensity: 0.22, roughness: 0.12, clearcoat: 1.0 });
  const irisMat = new THREE.MeshPhysicalMaterial({ color: '#3b6b94', emissive: '#102438', emissiveIntensity: 0.25, roughness: 0.1, clearcoat: 1.0 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#090b10' });
  const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const lipMat = new THREE.MeshStandardMaterial({ color: '#a85f52', emissive: '#361612', emissiveIntensity: 0.2, roughness: 0.42 });
  const noseShadeMat = new THREE.MeshPhysicalMaterial({ color: '#c49276', emissive: '#301c13', emissiveIntensity: 0.24, roughness: 0.48 });

  // Eyes (Left & Right: eyeball sclera, colored iris, dark pupil, bright catchlight glint, eyelids & curved eyebrows!)
  [-1, 1].forEach(side => {
    const ex = side * 0.037;
    const ey = 0.012;
    const ez = 0.095;

    // Eyeball (white sclera)
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 16, 14), scleraMat);
    eye.position.set(ex, ey, ez);
    eye.scale.set(1.05, 0.86, 0.72);
    headGroup.add(eye);

    // Colored Iris
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 12), irisMat);
    iris.position.set(ex, ey, ez + 0.0085);
    iris.scale.set(1.0, 1.0, 0.5);
    headGroup.add(iris);

    // Dark Pupil
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 12, 10), pupilMat);
    pupil.position.set(ex, ey, ez + 0.012);
    pupil.scale.set(1.0, 1.0, 0.45);
    headGroup.add(pupil);

    // Tiny crisp white specular catchlight glint so the eyes look genuinely alive!
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 8, 8), glintMat);
    glint.position.set(ex + 0.004, ey + 0.004, ez + 0.0145);
    headGroup.add(glint);

    // Upper eyelid lash line
    const lashCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ex - 0.018, ey + 0.004, ez + 0.006),
      new THREE.Vector3(ex, ey + 0.014, ez + 0.012),
      new THREE.Vector3(ex + 0.018, ey + 0.004, ez + 0.006)
    ]);
    headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lashCurve, 10, 0.0032, 6, false), browMat));

    // Sculpted arched eyebrow
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ex - side * 0.02, ey + 0.028, ez + 0.008),
      new THREE.Vector3(ex + side * 0.002, ey + 0.036, ez + 0.011),
      new THREE.Vector3(ex + side * 0.024, ey + 0.025, ez + 0.002)
    ]);
    headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(browCurve, 10, 0.0048, 6, false), browMat));

    // Sculpted Ear on each side of the head
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0065, 8, 14), noseShadeMat);
    ear.position.set(side * 0.098, -0.005, -0.005);
    ear.rotation.y = side * 1.25;
    ear.scale.set(0.75, 1.35, 0.8);
    headGroup.add(ear);
  });

  // Sculpted 3D Nose (anatomical nasal bridge + rounded nasal tip + subtle wing flares & nostrils!)
  const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0145, 0.044, 12), noseShadeMat);
  noseBridge.position.set(0, -0.006, 0.112);
  noseBridge.rotation.x = -0.34;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 14, 12), skinMat);
  noseTip.position.set(0, -0.025, 0.123);
  noseTip.scale.set(1.05, 0.85, 0.95);
  [-1, 1].forEach(side => {
    const nostrilWing = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 10), noseShadeMat);
    nostrilWing.position.set(side * 0.011, -0.029, 0.114);
    headGroup.add(nostrilWing);
  });
  headGroup.add(noseBridge, noseTip);

  // Sculpted Expressive Mouth / Upper & Lower Lips (gentle calm smile!)
  const upperLipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.026, -0.056, 0.094),
    new THREE.Vector3(-0.01, -0.052, 0.106),
    new THREE.Vector3(0, -0.054, 0.107),
    new THREE.Vector3(0.01, -0.052, 0.106),
    new THREE.Vector3(0.026, -0.056, 0.094)
  ]);
  const lowerLipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.024, -0.058, 0.094),
    new THREE.Vector3(0, -0.065, 0.106),
    new THREE.Vector3(0.024, -0.058, 0.094)
  ]);
  headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(upperLipCurve, 14, 0.0052, 6, false), lipMat));
  headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lowerLipCurve, 14, 0.0062, 6, false), lipMat));

  // Hair cap + sculpted swept hair locks framing forehead and sides
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.121, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hairCap.position.set(0, 0.022, -0.018);
  hairCap.rotation.x = -0.32;
  for (let h = -2; h <= 2; h++) {
    const lockCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(h * 0.032, 0.1, 0.04),
      new THREE.Vector3(h * 0.046, 0.085, -0.065),
      new THREE.Vector3(h * 0.04, 0.008, -0.128)
    ]);
    headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lockCurve, 12, 0.024, 6, false), hairMat));
  }
  headGroup.add(cranium, jaw, hairCap);
  human.add(headGroup);

  // Anatomically Contoured Lathe Legs & Sculpted Rounded Hiking Boots!
  const thighGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.064, -0.42),
    new THREE.Vector2(0.076, -0.22),
    new THREE.Vector2(0.092, -0.04),
    new THREE.Vector2(0.084, 0)
  ], 18);
  const shinGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.046, -0.4),
    new THREE.Vector2(0.056, -0.24),
    new THREE.Vector2(0.068, -0.12), // Sculpted calf muscle curve!
    new THREE.Vector2(0.062, 0)
  ], 18);

  function buildLeg(xSign, hipRotX, kneeRotX) {
    const hip = new THREE.Group();
    hip.position.set(xSign * 0.105, 0.84, 0);
    hip.rotation.x = hipRotX;
    hip.add(new THREE.Mesh(thighGeo, pantsMat));

    const knee = new THREE.Group();
    knee.position.y = -0.42;
    knee.rotation.x = kneeRotX;
    knee.add(new THREE.Mesh(new THREE.SphereGeometry(0.064, 14, 12), pantsMat));
    knee.add(new THREE.Mesh(shinGeo, pantsMat));

    // Rounded anatomical hiking boot (NO boxy rectangle!)
    const boot = new THREE.Group();
    boot.position.set(0, -0.41, 0.02);
    boot.rotation.x = -(hipRotX + kneeRotX);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.06, 0.11, 16), leatherMat);
    const heel = new THREE.Mesh(new THREE.SphereGeometry(0.054, 14, 12), leatherMat);
    heel.position.set(0, -0.04, -0.01);
    const vamp = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.11, 8, 14), leatherMat);
    vamp.rotation.x = Math.PI / 2;
    vamp.scale.set(1.05, 1.0, 0.78);
    vamp.position.set(0, -0.052, 0.065);
    boot.add(cuff, heel, vamp);
    knee.add(boot);

    hip.add(knee);
    human.add(hip);
  }
  buildLeg(-1, 0.06, 0.04);
  buildLeg(1, -0.28, 0.42);

  // Sculpted Contoured Sleeves + Miniature 5-Fingered Open Raised Left Hand!
  const upperArmGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.054, -0.32),
    new THREE.Vector2(0.064, -0.16),
    new THREE.Vector2(0.072, 0)
  ], 16);
  const foreArmGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.042, -0.27),
    new THREE.Vector2(0.054, -0.1),
    new THREE.Vector2(0.056, 0)
  ], 16);

  // Helper to sculpt a miniature 5-fingered open human hand on the astronomer!
  function buildMiniHand() {
    const hg = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 12), skinMat);
    palm.scale.set(0.95, 1.12, 0.42);
    hg.add(palm);
    const fSpecs = [
      [-0.042, 0.01, 0.65, 0.048],
      [-0.028, 0.052, 0.14, 0.062],
      [-0.008, 0.058, 0.03, 0.068],
      [0.014, 0.054, -0.06, 0.062],
      [0.032, 0.044, -0.18, 0.05]
    ];
    fSpecs.forEach(([fx, fy, rz, fl]) => {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, fl, 4, 8), skinMat);
      f.position.set(fx, fy + fl * 0.35, 0.004);
      f.rotation.set(0.18, 0, rz);
      hg.add(f);
    });
    return hg;
  }

  // LEFT ARM: Gracefully extended outward-forward so the open 5-fingered hand is cleanly silhouetted against the stars!
  const leftShoulder = new THREE.Group();
  leftShoulder.position.set(-0.245, 1.43, 0.0);
  const BAIXO = new THREE.Vector3(0, -1, 0);
  const ombroQ = new THREE.Quaternion().setFromUnitVectors(BAIXO, new THREE.Vector3(-0.8, 0.02, 0.42).normalize());
  leftShoulder.quaternion.copy(ombroQ);
  leftShoulder.add(new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 14), coatMat));
  leftShoulder.add(new THREE.Mesh(upperArmGeo, coatMat));

  const leftElbow = new THREE.Group();
  leftElbow.position.y = -0.32;
  const antebracoQ = new THREE.Quaternion().setFromUnitVectors(BAIXO, new THREE.Vector3(-0.16, 0.97, 0.16).normalize());
  leftElbow.quaternion.copy(ombroQ).invert().multiply(antebracoQ);
  leftElbow.add(new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), coatMat));
  leftElbow.add(new THREE.Mesh(foreArmGeo, coatMat));

  const raisedHandAnchor = new THREE.Group();
  raisedHandAnchor.position.set(0, -0.31, 0.01);
  raisedHandAnchor.quaternion.copy(antebracoQ).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08, -0.14, 0.06)));
  raisedHandAnchor.add(buildMiniHand());

  // Subtle warm lantern rim glint on the raised palm
  const palmGlint = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: shared.glowTex,
      color: '#ffbe8a',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.24
    })
  );
  palmGlint.scale.set(0.32, 0.32, 1);
  raisedHandAnchor.add(palmGlint);

  leftElbow.add(raisedHandAnchor);
  leftShoulder.add(leftElbow);
  human.add(leftShoulder);

  // RIGHT ARM: Resting naturally on the equatorial telescope's focus mount!
  const rightShoulder = new THREE.Group();
  rightShoulder.position.set(0.235, 1.43, 0.0);
  rightShoulder.rotation.set(-0.56, 0, -0.2);
  rightShoulder.add(new THREE.Mesh(new THREE.SphereGeometry(0.074, 16, 14), coatMat));
  rightShoulder.add(new THREE.Mesh(upperArmGeo, coatMat));

  const rightElbow = new THREE.Group();
  rightElbow.position.y = -0.32;
  rightElbow.rotation.x = -0.68;
  rightElbow.add(new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), coatMat));
  rightElbow.add(new THREE.Mesh(foreArmGeo, coatMat));
  const rightHand = buildMiniHand();
  rightHand.position.y = -0.3;
  rightHand.rotation.x = Math.PI * 0.6;
  rightElbow.add(rightHand);
  rightShoulder.add(rightElbow);
  human.add(rightShoulder);

  // 3. Museum-Detail Equatorial Brass & Carbon Refractor Telescope
  const scopeGroup = new THREE.Group();
  scopeGroup.position.set(0.44, -0.02, 0.24);
  group.add(scopeGroup);

  const tripodMat = new THREE.MeshPhysicalMaterial({ color: '#262f3d', roughness: 0.32, metalness: 0.85, clearcoat: 0.5 });
  const scopeBodyMat = new THREE.MeshPhysicalMaterial({ color: '#eff4fc', roughness: 0.16, metalness: 0.28, clearcoat: 1.0 });
  const lensMat = new THREE.MeshPhysicalMaterial({ color: '#45b8ff', emissive: '#0c3a66', emissiveIntensity: 0.45, roughness: 0.04, metalness: 0.2, clearcoat: 1.0 });

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.013, 1.38, 10), tripodMat);
    leg.position.set(Math.cos(a) * 0.24, 0.62, Math.sin(a) * 0.24);
    leg.rotation.set(-Math.sin(a) * 0.34, 0, Math.cos(a) * 0.34);
    scopeGroup.add(leg);
  }
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.02, 16), tripodMat);
  tray.position.y = 0.56;
  scopeGroup.add(tray);

  const eqHead = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.16, 16), tripodMat);
  eqHead.position.y = 1.24;
  scopeGroup.add(eqHead);

  const cwShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), tripodMat);
  cwShaft.position.set(0.12, 1.12, -0.08);
  cwShaft.rotation.z = -0.65;
  const cw1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 16), brassMat);
  cw1.position.set(0.2, 1.04, -0.08);
  cw1.rotation.z = -0.65;
  scopeGroup.add(cwShaft, cw1);

  const tube = new THREE.Group();
  tube.position.y = 1.32;
  tube.rotation.set(-0.62, -0.35, 0);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 1.12, 24), scopeBodyMat);
  barrel.rotation.x = Math.PI / 2;
  const dewShield = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.076, 0.28, 24), scopeBodyMat);
  dewShield.rotation.x = Math.PI / 2;
  dewShield.position.z = -0.64;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.076, 24), lensMat);
  lens.position.z = -0.76;
  lens.rotation.y = Math.PI;
  const brassBand1 = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 24), brassMat);
  brassBand1.position.z = -0.48;
  const brassBand2 = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 8, 24), brassMat);
  brassBand2.position.z = 0.25;
  const finder = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.36, 12), tripodMat);
  finder.rotation.x = Math.PI / 2;
  finder.position.set(0.085, 0.075, 0.1);
  const focuser = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, 0.18, 14), brassMat);
  focuser.rotation.x = Math.PI / 2;
  focuser.position.z = 0.62;
  const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.14, 14), tripodMat);
  eyepiece.position.set(0, 0.07, 0.68);
  eyepiece.rotation.x = 0.35;
  tube.add(barrel, dewShield, lens, brassBand1, brassBand2, finder, focuser, eyepiece);
  scopeGroup.add(tube);

  // 4. Vintage Brass Camp Lantern + REAL Local Warm PointLight illuminating the Astronomer & Summit Rock!
  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(-1.05, 0.02, 0.48);
  lanternGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.06, 16), brassMat));
  const lGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.068, 0.16, 16),
    new THREE.MeshBasicMaterial({ color: '#ffe2a6' })
  );
  lGlass.position.y = 0.11;
  const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.07, 16), brassMat);
  lCap.position.y = 0.22;
  lanternGroup.add(lGlass, lCap);
  group.add(lanternGroup);

  const lanternLight = new THREE.PointLight('#ffaa58', 5.8, 9.5, 1.4);
  lanternLight.position.set(-1.02, 0.42, 0.65);
  group.add(lanternLight);

  // Cool sapphire moonlight/starlight rim light + subtle warm portrait key light illuminating face & eyes clearly!
  const starRimLight = new THREE.PointLight('#6eb8ff', 4.2, 10.0, 1.4);
  starRimLight.position.set(1.6, 2.4, -1.5);
  group.add(starRimLight);

  const faceFillLight = new THREE.PointLight('#ffe0c2', 2.4, 5.5, 1.5);
  faceFillLight.position.set(-0.25, 1.85, 1.35);
  group.add(faceFillLight);

  const lanternGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: shared.glowTex,
      color: '#ffae5c',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.78
    })
  );
  lanternGlow.position.set(-1.05, 0.16, 0.48);
  lanternGlow.scale.set(1.85, 1.85, 1);
  group.add(lanternGlow);

  // Subtle metric 1m reference circle
  const scaleRing = new THREE.Mesh(
    new THREE.RingGeometry(1.26, 1.29, 64),
    new THREE.MeshBasicMaterial({ color: '#ffd29c', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
  );
  scaleRing.rotation.x = -Math.PI / 2;
  scaleRing.position.y = 0.02;
  group.add(scaleRing);

  // Estrelas da Via Láctea, na mesma faixa em que o fundo clareia
  const vlEixo = new THREE.Vector3(0.27, -0.92, -0.27).normalize();
  const vlPos = [];
  const vlCor = [];
  const vlTom = ['#ffffff', '#cfe0ff', '#ffe2c2'].map(c => new THREE.Color(c));
  const vlDir = new THREE.Vector3();
  while (vlPos.length < 2600 * 3) {
    vlDir.set(rand() - 0.5, rand() - 0.5, rand() - 0.5);
    if (vlDir.lengthSq() > 0.25) continue;
    vlDir.normalize();
    vlDir.addScaledVector(vlEixo, -vlDir.dot(vlEixo) + (rand() + rand() + rand() - 1.5) * 0.24).normalize();
    if (vlDir.y < 0.02) continue;
    vlPos.push(vlDir.x * 42, vlDir.y * 42, vlDir.z * 42);
    vlTom[Math.floor(rand() * 3)].clone().multiplyScalar(0.25 + Math.pow(rand(), 3) * 1.4).toArray(vlCor, vlCor.length);
  }
  const vlGeo = new THREE.BufferGeometry();
  vlGeo.setAttribute('position', new THREE.Float32BufferAttribute(vlPos, 3));
  vlGeo.setAttribute('color', new THREE.Float32BufferAttribute(vlCor, 3));
  const viaLactea = new THREE.Points(vlGeo, new THREE.PointsMaterial({
    size: 0.3, map: shared.glowTex, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
  }));
  viaLactea.renderOrder = -3;
  group.add(viaLactea);

  // Nuvens de estrelas distantes ao longo da faixa, com a fenda escura de poeira no meio
  const vlLado = new THREE.Vector3(1, 0, 0).addScaledVector(vlEixo, -vlEixo.x).normalize();
  const vlFrente = new THREE.Vector3().crossVectors(vlEixo, vlLado).normalize();
  const vlNuvens = [];
  const vlPoeira = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    vlDir.copy(vlLado).multiplyScalar(Math.cos(a)).addScaledVector(vlFrente, Math.sin(a));
    const nucleo = Math.max(0, 1 - vlDir.distanceTo(new THREE.Vector3(0.12, 0.24, -0.96)) / 0.9);
    const w = 8 + rand() * 6 + nucleo * 5;
    const p = vlDir.clone().addScaledVector(vlEixo, (rand() - 0.5) * 0.09).normalize().multiplyScalar(40);
    vlNuvens.push({ pos: p, w, h: w * 0.8, cor: nucleo > 0.3 ? (i % 2 ? '#ffd9ac' : '#e7b7c4') : (i % 2 ? '#86a5ee' : '#b3a4ea'), op: 0.2 + nucleo * 0.34, rot: rand() * 6.28 });
    vlPoeira.push({ pos: vlDir.clone().addScaledVector(vlEixo, (rand() - 0.5) * 0.05).normalize().multiplyScalar(39), w: w * 0.62, h: w * 0.3, cor: '#05060d', op: 0.75, rot: 0.32 + (rand() - 0.5) * 0.5 });
  }
  const vlTex = createNebulaCloudTexture(73, 256);
  const vlClaro = criarLote(vlNuvens, vlTex);
  const vlEscuro = criarLote(vlPoeira, vlTex, { blending: THREE.NormalBlending });
  vlClaro.renderOrder = -5;
  vlEscuro.renderOrder = -4;
  group.add(vlClaro, vlEscuro);

  const flyCount = 60;
  const fPos = new Float32Array(flyCount * 3);
  for (let i = 0; i < flyCount; i++) {
    fPos[i * 3] = (rand() - 0.5) * 10;
    fPos[i * 3 + 1] = rand() * 4.4;
    fPos[i * 3 + 2] = (rand() - 0.5) * 10;
  }
  const fGeo = new THREE.BufferGeometry();
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  const fMat = new THREE.PointsMaterial({
    size: 0.1,
    map: shared.glowTex,
    color: '#ffd89e',
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const flies = new THREE.Points(fGeo, fMat);
  group.add(flies);

  return {
    group,
    anchorToNext: new THREE.Vector3(0, 0.15, -2.2),
    scaleRatioToNext: 0.14,
    getIncomingAnchor(outVec) {
      // Posição viva da mão erguida, que balança com a respiração
      raisedHandAnchor.getWorldPosition(outVec);
      group.worldToLocal(outVec);
    },
    update(elapsed, pulse) {
      flies.rotation.y = elapsed * 0.05;
      flies.position.y = Math.sin(elapsed * 0.8) * 0.14;
      const ar = Math.sin(elapsed * 1.15);
      human.scale.y = 1 + ar * 0.003;
      human.rotation.z = Math.sin(elapsed * 0.31) * 0.008;
      headGroup.rotation.set(-0.2 + Math.sin(elapsed * 0.23) * 0.05, -0.12 + Math.sin(elapsed * 0.17 + 1) * 0.16, 0);
      leftShoulder.quaternion.copy(ombroQ);
      leftShoulder.rotateZ(Math.sin(elapsed * 0.62) * 0.035 + ar * 0.01);
      scarfTail.rotation.y = Math.sin(elapsed * 2.4) * 0.08;
      scarfTail.rotation.z = Math.cos(elapsed * 1.9) * 0.05;
      lanternGlow.scale.setScalar(1.8 + Math.sin(elapsed * 5.6) * 0.12);
      lanternLight.intensity = (5.4 + Math.sin(elapsed * 6.2) * 0.45);
      starRimLight.intensity = 4.2;
      faceFillLight.intensity = 2.4;
      animarMateriais(group, pulse, elapsed);
    }
  };
}
