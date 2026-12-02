// =============================================================================
// game/jerry/bird-wing.js — Asas esculpidas de arara-azul (inspiradas na
//   silhueta crescente, envergadura ampla e onda articulada de voo de
//   arara_fly_embedded.glb).
//   6 camadas reais de penas (primárias emarginadas, secundárias/terciárias,
//   coberteiras maiores, coberteiras médias/menores + álula, escapulares e
//   subalares), membrana fina recolhida sob as coberteiras, coloração rica por
//   pena e cinemática articulada em 3 zonas (ombro → cotovelo/punho → pontas).
// =============================================================================
import * as THREE from 'three';

const { lerp, smoothstep } = THREE.MathUtils;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const spanAxis = v(1, 0, 0);
const strokeAxis = v(0, 1, 0);
const sweepAxis = v(0, 0, 1);
const dorsal = v(0, 0, -1);
const flank = v(0.92, 0, -0.39);

// Estações do aerofólio aberto: fino e contido dentro das camadas de coberteiras
// para jamais atravessar as penas dorsais em nenhuma fase da batida.
const open = [
  [0.036, 0.064, -0.024, 0.038, -0.050, -0.040, 0.010],
  [0.094, 0.068, -0.031, 0.090, -0.052, -0.041, 0.011],
  [0.160, 0.084, -0.036, 0.148, -0.044, -0.039, 0.0095],
  [0.232, 0.098, -0.039, 0.212, -0.032, -0.037, 0.008],
  [0.296, 0.080, -0.039, 0.270, -0.028, -0.035, 0.0055],
  [0.354, 0.052, -0.036, 0.328, -0.024, -0.034, 0.0035],
  [0.400, 0.022, -0.032, 0.382, -0.016, -0.031, 0.0016],
];

// Asa recolhida no poleiro: envolve o flanco esguio e acompanha suavemente a linha da cauda.
const folded = [
  [0.036, 0.066, -0.024, 0.040, 0.018, -0.036, 0.007],
  [0.054, 0.056, -0.016, 0.048, -0.022, -0.045, 0.0075],
  [0.061, 0.022, -0.013, 0.050, -0.052, -0.052, 0.007],
  [0.057, -0.016, -0.022, 0.046, -0.072, -0.057, 0.0058],
  [0.049, -0.050, -0.036, 0.039, -0.090, -0.064, 0.0045],
  [0.039, -0.082, -0.050, 0.030, -0.106, -0.072, 0.003],
  [0.030, -0.108, -0.062, 0.022, -0.120, -0.079, 0.0016],
];

function membrane(stations, normal, camber = 0) {
  const rail = (i) => new THREE.CatmullRomCurve3(stations.map((row) => v(...row.slice(i, i + 3))));
  const front = rail(0);
  const rear = rail(3);
  const points = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const a = front.getPoint(t);
    const b = rear.getPoint(t);
    const station = t * (stations.length - 1);
    const lo = Math.floor(station);
    const depth = lerp(stations[lo][6], stations[Math.min(lo + 1, stations.length - 1)][6], station - lo);
    for (let j = 0; j <= 16; j++) {
      const angle = (j / 16) * Math.PI * 2;
      const chord = (1 - Math.cos(angle)) * 0.5;
      const airfoil = Math.sin(angle) * depth * (1.22 - 0.54 * chord) + camber * Math.sin(Math.PI * chord) * (1 - t * 0.45);
      points.push(a.clone().lerp(b, chord).addScaledVector(normal, airfoil));
    }
  }
  return points;
}

const openSurface = membrane(open, dorsal, 0.0032);
const foldedSurface = membrane(folded, flank, 0.0014);

function buildMembrane(material) {
  const geo = new THREE.BufferGeometry();
  const uv = [];
  const index = [];
  for (let i = 0; i <= 26; i++) {
    for (let j = 0; j <= 16; j++) {
      uv.push(i / 26, j / 16);
      if (i === 26 || j === 16) continue;
      const a = i * 17 + j;
      const b = a + 17;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(openSurface.length * 3), 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Constrói todas as 6 camadas de penas com imbricação densa e transição contínua. */
function featherRows() {
  const primaries = [];
  const secondaries = [];
  const greaterCoverts = [];
  const lesserCoverts = [];
  const scapulars = [];
  const underwing = [];

  const add = (list, a, b, c, d, width, order, tint = 0xffffff, slot = 0) => {
    list.push({
      base: v(...a),
      tip: v(...b),
      rest: v(...c),
      restTip: v(...d),
      width,
      order,
      tint: new THREE.Color(tint),
      slot,
    });
  };

  // --- 1. SECUNDÁRIAS & TERCIÁRIAS (14 penas largas, sobreposição fechada sem frestas) ---
  for (let i = 0; i < 14; i++) {
    const k = i / 13;
    const x = lerp(0.034, 0.226, k);
    const y = lerp(0.036, 0.058, k) - Math.sin(k * Math.PI) * 0.004;
    const z = lerp(-0.036, -0.041, k);
    const rx = 0.049 + Math.sin(k * Math.PI * 0.85) * 0.012;
    const ry = lerp(0.042, -0.048, k);
    const rz = lerp(-0.025, -0.056, k);
    const ripple = Math.sin(i * 2.31);

    const shade = new THREE.Color().setHSL(0.602 + (i % 3) * 0.004, 0.14, 0.94 - k * 0.07 + ripple * 0.02);
    add(
      secondaries,
      [x, y - 0.018, z],
      [x + lerp(-0.008, 0.046, k), lerp(-0.144, -0.172, Math.sin(k * Math.PI * 0.72)), z + 0.014],
      [rx - 0.004, ry, rz],
      [lerp(0.044, 0.026, k), lerp(-0.140, -0.208, k) + ripple * 0.004, lerp(-0.055, -0.078, k)],
      lerp(0.052, 0.057, Math.sin(k * Math.PI)),
      k,
      shade,
    );

    // Coberteiras maiores: posicionadas claramente acima (-Z) da membrana, com caimento suave
    const covShade = new THREE.Color().setHSL(0.594 + (i % 3) * 0.005, 0.14, 0.96 - k * 0.06);
    add(
      greaterCoverts,
      [x + 0.001, y + 0.018, z - 0.016],
      [x + lerp(0.008, 0.040, k), lerp(-0.072, -0.078, k) + ripple * 0.004, z - 0.009],
      [rx + 0.004, ry + 0.022, rz - 0.001],
      [lerp(0.050, 0.036, k), ry - 0.088 + ripple * 0.004, rz - 0.018],
      0.048,
      k,
      covShade,
    );

    // Coberteiras médias/menores cobrindo totalmente o bordo de ataque e a membrana
    const lessShade = new THREE.Color().setHSL(0.588, 0.15, 0.99 - k * 0.05);
    add(
      lesserCoverts,
      [x + 0.002, y + 0.036, z - 0.018],
      [x + lerp(0.012, 0.034, k), lerp(-0.022, -0.018, k) + ripple * 0.003, z - 0.016],
      [rx - 0.001, ry + 0.034, rz + 0.002],
      [lerp(0.054, 0.042, k), ry - 0.034 + ripple * 0.003, rz - 0.011],
      0.044,
      k,
      lessShade,
    );

    // Subalares (face inferior densa)
    add(
      underwing,
      [x - 0.002, y + 0.016, z + 0.014],
      [x + lerp(0.008, 0.034, k), y - 0.110, z + 0.011],
      [rx - 0.014, ry, rz + 0.003],
      [rx - 0.016, ry - 0.090, rz - 0.010],
      0.046,
      k,
      0x86a2c6,
    );
  }

  // --- 2. PRIMÁRIAS (11 penas longas e largas em crescente até x = 0.565, pontas dedilhadas) ---
  for (let i = 0; i < 11; i++) {
    const k = i / 10;
    const x = lerp(0.228, 0.394, k);
    const y = lerp(0.060, 0.020, Math.pow(k, 1.15));
    const z = lerp(-0.040, -0.032, k);
    const rx = lerp(0.052, 0.032, k);
    const ry = lerp(-0.026, -0.084, k);
    const rz = lerp(-0.054, -0.068, k);

    const tipX = lerp(0.282, 0.565, Math.pow(Math.sin(k * 1.48), 0.92));
    const tipY = lerp(-0.168, 0.024, Math.pow(k, 1.56)) - Math.sin(k * Math.PI) * 0.015;
    const tipZ = z + 0.018 - k * 0.016;

    const pShade = new THREE.Color().setHSL(0.608 + k * 0.016, 0.18, 0.93 - k * 0.18);
    const slot = smoothstep(k, 0.55, 1.0);

    add(
      primaries,
      [x, y, z],
      [tipX, tipY, tipZ],
      [rx, ry, rz],
      // No poleiro, as pontas das primárias afinam suavemente encostadas sobre a base da cauda
      [lerp(0.031, 0.010, k), lerp(-0.204, -0.268, k), lerp(-0.072, -0.104, k)],
      lerp(0.054, 0.036, k),
      k,
      pShade,
      slot,
    );

    // Coberteiras maiores primárias (acima da membrana, cobrindo o punho e a mão)
    const pcShade = new THREE.Color().setHSL(0.598 + k * 0.01, 0.16, 0.94 - k * 0.10);
    add(
      greaterCoverts,
      [x - 0.005, y + 0.022, z - 0.014],
      [lerp(x + 0.054, x + 0.106, k), y - lerp(0.078, 0.024, k), z - 0.008],
      [rx + 0.004, ry + 0.020, rz - 0.003],
      [lerp(0.042, 0.022, k), ry - 0.086, rz - 0.020],
      lerp(0.042, 0.030, k),
      k,
      pcShade,
    );

    // Coberteiras marginais ao longo do bordo de ataque do punho e mão
    if (i < 9) {
      const mk = i / 8;
      add(
        lesserCoverts,
        [lerp(0.218, 0.362, mk), lerp(0.094, 0.048, mk), lerp(-0.040, -0.035, mk) - 0.013],
        [lerp(0.258, 0.408, mk), lerp(0.016, -0.004, mk), lerp(-0.039, -0.034, mk) - 0.012],
        [lerp(0.054, 0.038, mk), lerp(0.002, -0.062, mk), lerp(-0.034, -0.056, mk)],
        [lerp(0.048, 0.030, mk), lerp(-0.052, -0.114, mk), lerp(-0.048, -0.068, mk)],
        lerp(0.038, 0.026, mk),
        mk,
        0xb8d4fa,
      );
    }

    // Subalares primárias
    if (i < 9) {
      add(
        underwing,
        [x - 0.006, y + 0.012, z + 0.010],
        [x + lerp(0.046, 0.090, k), y - lerp(0.082, 0.028, k), z + 0.019],
        [rx - 0.014, ry, rz + 0.002],
        [rx - 0.018, ry - 0.084, rz - 0.012],
        0.038,
        k,
        0x7b98be,
      );
    }
  }

  // --- 3. ÁLULA (3 peninhas no punho) ---
  for (let i = 0; i < 3; i++) {
    const k = i / 2;
    add(
      lesserCoverts,
      [0.214 + k * 0.016, 0.098 - k * 0.005, -0.050],
      [0.264 + k * 0.034, 0.084 - k * 0.015, -0.051],
      [0.058 - k * 0.003, 0.018 - k * 0.010, -0.015 - k * 0.004],
      [0.054 - k * 0.004, -0.032 - k * 0.012, -0.032 - k * 0.006],
      0.022 - k * 0.002,
      k,
      0x9ec0ec,
    );
  }

  // --- 4. ESCAPULARES E MANTO (10 penas acompanhando a curva natural do dorso → ombro) ---
  for (let i = 0; i < 10; i++) {
    const k = i / 9;
    const scShade = new THREE.Color().setHSL(0.600, 0.16, 0.92 - k * 0.06);
    add(
      scapulars,
      [0.020 + k * 0.064, 0.068 - k * 0.022, -0.044 - k * 0.011],
      [0.034 + k * 0.076, -0.012 - k * 0.038, -0.052 - k * 0.005],
      [0.022 + k * 0.020, 0.074 - k * 0.018, -0.038 - k * 0.014],
      [0.050 - k * 0.010, 0.000 - k * 0.042, -0.046 - k * 0.022],
      0.036,
      k,
      scShade,
    );
  }

  for (const f of [...primaries, ...secondaries, ...greaterCoverts, ...lesserCoverts, ...scapulars]) {
    f.rest.x -= 0.006 - f.order * 0.0025;
    f.rest.z += 0.002;
  }

  return [primaries, secondaries, greaterCoverts, lesserCoverts, scapulars, underwing];
}

const rows = featherRows();

/** Uma só asa por lado. Membrana e 6 camadas de penas acompanham a onda de 3 zonas. */
export function buildWing(M, g) {
  const root = new THREE.Group();
  const skin = buildMembrane(M.wingBase);
  root.add(skin);

  const specs = [
    [M.flight, g.featherPrimary || g.feather],
    [M.secondary || M.flight, g.feather],
    [M.covert, g.featherCovert || g.featherFlat],
    [M.covert, g.featherCovert || g.featherFlat],
    [M.scapular, g.featherCovert || g.featherFlat],
    [M.underwing, g.featherCovert || g.featherFlat],
  ];

  const layers = specs.map(([material, geo], rowIdx) => {
    const mesh = new THREE.InstancedMesh(geo, material, rows[rowIdx].length);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = rowIdx < 3;
    mesh.receiveShadow = true;
    for (let i = 0; i < rows[rowIdx].length; i++) {
      mesh.setColorAt(i, rows[rowIdx][i].tint);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    root.add(mesh);
    return mesh;
  });

  const shoulderPivot = v(0.040, 0.064, -0.036);
  const wristPivot = v(0.228, 0.086, -0.040);
  const point = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const xAxis = new THREE.Vector3();
  const yAxis = new THREE.Vector3();
  const zAxis = new THREE.Vector3();
  const basis = new THREE.Matrix4();
  const featherObj = new THREE.Object3D();
  const tip = new THREE.Vector3();
  const shoulderSpin = new THREE.Quaternion();
  const shoulderSweep = new THREE.Quaternion();
  const shoulderTwist = new THREE.Quaternion();
  const wristSpin = new THREE.Quaternion();
  const wristFoldQ = new THREE.Quaternion();
  const staged = new THREE.Vector3();
  let lastSpread = -1;

  function deform(out, source, rest, k, tipFlex = 0, splay = 0) {
    const { spread, bend, wristFlap, wristTwist, lag, tuck } = k;
    const uHand = smoothstep(source.x, 0.145, 0.395);
    const uTip = smoothstep(source.x, 0.31, 0.565);

    staged.copy(source);

    if (uTip > 0.001) {
      staged.z += (lag + tipFlex) * uTip * uTip;
      staged.y += splay * uTip;
    }

    if (uHand > 0.001) {
      staged.sub(wristPivot);
      staged.x *= 1 - tuck * 0.25 * uHand;
      wristFoldQ.setFromAxisAngle(sweepAxis, -bend * uHand);
      staged.applyQuaternion(wristFoldQ);
      wristSpin.setFromAxisAngle(strokeAxis, wristFlap * uHand);
      staged.applyQuaternion(wristSpin);
      if (Math.abs(wristTwist) > 1e-4) {
        staged.applyAxisAngle(spanAxis, wristTwist * uHand);
      }
      staged.add(wristPivot);
    }

    staged.sub(shoulderPivot);
    staged.applyQuaternion(shoulderTwist);
    staged.applyQuaternion(shoulderSweep);
    staged.applyQuaternion(shoulderSpin);
    staged.add(shoulderPivot);

    out.copy(staged).lerp(rest, 1 - spread);
    const mid = Math.sin(Math.PI * spread);
    if (mid > 0.001) {
      out.x += mid * 0.016;
      out.z -= mid * 0.011;
    }
    return out;
  }

  function pose(spread, flap = 0, bend = 0, twist = 0, lag = 0, extra = null) {
    if (spread === 0 && lastSpread === 0) return;
    lastSpread = spread;

    const k = {
      spread,
      bend,
      sweep: extra?.sweep ?? 0,
      wristFlap: extra?.wristFlap ?? 0,
      wristTwist: extra?.wristTwist ?? 0,
      lag,
      tuck: extra?.tuck ?? 0,
      liftCurl: extra?.liftCurl ?? 0,
      flutter: extra?.flutter ?? 0,
      splay: extra?.splay ?? 0,
    };

    shoulderSpin.setFromAxisAngle(strokeAxis, flap);
    shoulderSweep.setFromAxisAngle(sweepAxis, k.sweep);
    shoulderTwist.setFromAxisAngle(spanAxis, twist);

    const positions = skin.geometry.attributes.position;
    for (let i = 0; i < openSurface.length; i++) {
      deform(point, openSurface[i], foldedSurface[i], k);
      positions.setXYZ(i, point.x, point.y, point.z);
    }
    positions.needsUpdate = true;
    skin.geometry.computeVertexNormals();

    for (const [rowIdx, mesh] of layers.entries()) {
      const isUnder = rowIdx === 5;
      normal
        .copy(dorsal)
        .multiplyScalar(isUnder ? -1 : 1)
        .applyQuaternion(shoulderTwist)
        .applyQuaternion(shoulderSweep)
        .applyQuaternion(shoulderSpin)
        .lerp(flank, 1 - spread)
        .normalize();

      for (const [i, f] of rows[rowIdx].entries()) {
        const isPrimary = rowIdx === 0;
        const tipFlex = isPrimary
          ? -k.liftCurl * (0.45 + 0.55 * f.order) + k.flutter * Math.sin(i * 1.9 + f.order * 5.0)
          : rowIdx === 1
            ? k.flutter * 0.35 * Math.sin(i * 1.4)
            : 0;
        const splay = isPrimary ? f.slot * k.splay : 0;

        deform(featherObj.position, f.base, f.rest, k);
        deform(tip, f.tip, f.restTip, k, tipFlex, splay);

        // Escalonamento limpo por camada dorsal para cobrir a membrana sem z-fighting
        const baseLift = rowIdx === 2 ? 0.0022 : rowIdx === 3 ? 0.0048 : rowIdx === 4 ? 0.0054 : 0;
        const tipLift = (i % 4) * 0.00065 + (rowIdx === 2 ? 0.0030 : rowIdx === 3 ? 0.0056 : rowIdx === 4 ? 0.0060 : 0);
        if (baseLift > 0) featherObj.position.addScaledVector(normal, baseLift * spread);
        tip.addScaledVector(normal, tipLift);

        yAxis.copy(featherObj.position).sub(tip);
        const length = Math.max(0.005, yAxis.length());
        yAxis.divideScalar(length);
        xAxis.crossVectors(normal, yAxis);
        if (xAxis.lengthSq() < 1e-6) xAxis.set(1, 0, 0);
        else xAxis.normalize();
        zAxis.crossVectors(xAxis, yAxis);
        basis.makeBasis(xAxis, yAxis, zAxis);
        featherObj.quaternion.setFromRotationMatrix(basis);

        const widthScale = (f.width * lerp(rowIdx === 0 ? 0.78 : 0.88, 1.0, spread)) / 0.22;
        featherObj.scale.set(widthScale, length, length);
        featherObj.updateMatrix();
        mesh.setMatrixAt(i, featherObj.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  return {
    root,
    pose,
    dispose() {
      skin.geometry.dispose();
      for (const layer of layers) layer.dispose();
    },
  };
}

/** Pivô de pena individual (retrizes e coberteiras da cauda), com a raiz na origem. */
export function feather(parent, geo, mat, length, width, x, y, z) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.set(width / 0.22, length, length);
  mesh.castShadow = length > 0.14;
  mesh.receiveShadow = true;
  pivot.add(mesh);
  parent.add(pivot);
  return pivot;
}
