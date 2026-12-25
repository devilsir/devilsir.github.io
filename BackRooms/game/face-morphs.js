// =============================================================================
// game/face-morphs.js — Cria no carregamento o movimento de rosto que falta em
// dois modelos (chamado por prepare(), em game/models.js):
//   michelle  o arquivo tem lábios e o interior da boca modelados, mas nada que os
//             mova: morphs mouthOpen (mandíbula), mouthSmile, mouthRound, browUp
//   rpm       só abre a boca e sorri: ganha pálpebras (calotas de pele sobre os olhos)
// Medidas em metros, na pose de repouso do arquivo (x = lado, y = altura, z = frente).
// =============================================================================
import * as THREE from 'three';

const ss = THREE.MathUtils.smoothstep;
const gauss = (d, r) => Math.exp(-(d * d) / (2 * r * r));

/** Boca da Michelle: emenda dos lábios plana em y, com `w` de meia largura. */
const LIPS = { y: 1.3985, z: 0.0995, w: 0.0255, hingeY: 1.425, hingeZ: 0.012, angle: 0.2 };

function michelle(scene) {
  const mesh = scene.getObjectByName('Ch03');
  if (!mesh?.isSkinnedMesh) return;
  const geo = mesh.geometry;
  const { position: P, normal: N, skinIndex: I, skinWeight: W } = geo.attributes;
  const head = mesh.skeleton.bones.findIndex((b) => /Head$/.test(b.name));
  const names = ['mouthOpen', 'mouthSmile', 'mouthRound', 'browUp'];
  const out = names.map(() => new Float32Array(P.count * 3));
  const L = LIPS;
  const sin = Math.sin(L.angle);
  const cos = Math.cos(L.angle);
  for (let i = 0; i < P.count; i++) {
    let hw = 0;
    for (let k = 0; k < 4; k++) if (I.getComponent(i, k) === head) hw += W.getComponent(i, k);
    if (hw < 0.05) continue;
    const x = P.getX(i);
    const y = P.getY(i);
    const z = P.getZ(i);
    if (z < 0 || y > 1.56) continue;
    const ax = Math.abs(x);
    const under = L.y - y; // m abaixo da emenda
    // lábio de baixo ou de cima? na emenda os dois estão no mesmo lugar: a normal decide
    const lower = Math.abs(under) < 0.0013 && ax < L.w + 0.001 ? N.getY(i) > 0 : under > 0;
    if (lower) {
      const lip = Math.sqrt(Math.max(0, 1 - (ax / L.w) ** 2)); // abertura em elipse: fecha nos cantos
      const w = THREE.MathUtils.lerp(lip, 1, ss(under, 0, ax < L.w ? 0.012 : 0.024)) * ss(z, 0, 0.045) * hw;
      const dy = y - L.hingeY;
      const dz = z - L.hingeZ;
      out[0][i * 3 + 1] = (dy * cos - dz * sin - dy) * w;
      out[0][i * 3 + 2] = (dy * sin + dz * cos - dz) * w;
    } else if (ax < L.w && under > -0.012 && z > 0.06) out[0][i * 3 + 1] = 0.0016 * Math.sqrt(Math.max(0, 1 - (ax / L.w) ** 2)) * hw;
    if (z > 0.05) {
      const side = Math.sign(x) || 1;
      const c = gauss(Math.hypot(ax - L.w, y - L.y), 0.011) * hw;
      out[1][i * 3] = side * 0.0055 * c;
      out[1][i * 3 + 1] = 0.007 * c;
      out[1][i * 3 + 2] = -0.003 * c;
      const r = gauss(Math.max(0, Math.hypot(ax * 0.7, y - L.y) - 0.006), 0.009) * hw;
      out[2][i * 3] = -x * 0.42 * r;
      out[2][i * 3 + 2] = 0.006 * r;
      out[3][i * 3 + 1] = 0.007 * ss(y, 1.483, 1.492) * (1 - ss(y, 1.508, 1.54)) * ss(ax, 0.004, 0.016) * hw;
    }
  }
  geo.morphAttributes.position = names.map((n, k) => {
    const a = new THREE.BufferAttribute(out[k], 3);
    a.name = n;
    return a;
  });
  geo.morphTargetsRelative = true;
  mesh.updateMorphTargets();
}

/** Calota de pele que gira sobre o olho. userData.eyelid = ângulo com o olho aberto. */
function rpm(scene) {
  const skin = scene.getObjectByName('Wolf3D_Head');
  const head = scene.getObjectByName('Head');
  if (!skin || !head) return;
  scene.updateMatrixWorld(true);
  const P = skin.geometry.attributes.position;
  const UV = skin.geometry.attributes.uv;
  const mat = (Array.isArray(skin.material) ? skin.material[0] : skin.material).clone();
  mat.name = 'eyelid';
  mat.normalMap = null;
  mat.vertexColors = true; // sombra da órbita e a linha dos cílios
  for (const n of ['EyeLeft', 'EyeRight']) {
    const eye = scene.getObjectByName(n);
    if (!eye) continue;
    eye.geometry.computeBoundingBox();
    const b = eye.geometry.boundingBox;
    const c = b.getCenter(new THREE.Vector3());
    const R = (b.max.y - b.min.y) / 2;
    c.z = b.max.z - R;
    // cor: a pele da bochecha, longe dos cílios e da sobrancelha
    let best = 1e9;
    let uv = [0.5, 0.5];
    for (let i = 0; i < P.count; i++) {
      const d = Math.hypot(P.getX(i) - c.x, P.getY(i) - (c.y - R * 1.7), P.getZ(i) - (c.z + R * 0.9));
      if (d < best) (best = d), (uv = [UV.getX(i), UV.getY(i)]);
    }
    const g = new THREE.SphereGeometry(R * 1.035, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2);
    const col = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < col.length / 3; i++) {
      const h = g.attributes.position.getY(i) / R; // 0 = borda da pálpebra
      col.set(h < 0.07 ? [0.16, 0.1, 0.09] : [0.7 + h * 0.12, 0.55 + h * 0.16, 0.5 + h * 0.18], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.rotateX(0.42);
    const u = g.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, uv[0], uv[1]);
    const lid = new THREE.Mesh(g, mat);
    lid.userData.eyelid = -1.02;
    lid.rotation.x = -1.02;
    lid.position.copy(head.worldToLocal(eye.localToWorld(c)));
    head.add(lid);
  }
}

/** Completa o rosto do modelo `key` (no molde, uma vez). */
export function addFaceMorphs(key, scene) {
  if (key === 'michelle') michelle(scene);
  else if (key === 'rpm') rpm(scene);
}
