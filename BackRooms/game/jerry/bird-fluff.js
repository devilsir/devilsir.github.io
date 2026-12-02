// =============================================================================
// game/jerry/bird-fluff.js — Penugem volumétrica do Jerry ("shell fur / down").
//   5 cascas graduadas sobre a malha do corpo/pescoço/cabeça, deslocadas ao
//   longo da normal + direção natural de caimento das penas (penteadas para
//   baixo e para trás), moduladas por região anatômica (`aFluff`: densas e
//   aveludadas no peito/nuca/flancos/uropígio, curtas e sedosas na coroa,
//   zeradas na pele nua do rosto).
//   Inclui oclusão interna de raiz → pontas luminosas com brilho Fresnel e
//   arrepio dinâmico (`uRuffle`) quando Jerry sacode as penas.
// =============================================================================
import * as THREE from 'three';
import { makeCanvas, ctx2d, toTexture, mulberry32, wrapXY } from '../../engine/textures/util.js';
import { withBareCheek } from './bird-parts.js';

let STRANDS = null;

/**
 * Mapa alfa 512×512 de penugem penteada: tufos sobrepostos de bárbulas finas
 * voltadas para baixo no UV, com brilho proporcional ao comprimento do fio
 * (o alphaTest crescente nas cascas externas recorta só as pontas mais macias).
 */
function strandTexture() {
  if (STRANDS) return STRANDS;
  const S = 512;
  const c = makeCanvas(S, S);
  const x = ctx2d(c);
  const rng = mulberry32(29);

  x.fillStyle = '#000';
  x.fillRect(0, 0, S, S);
  x.lineCap = 'round';

  // Camada 1: tufos macios de sub-penugem (dão volume contínuo nas cascas internas)
  for (let i = 0; i < 3400; i++) {
    const px = rng() * S;
    const py = rng() * S;
    const len = 5 + rng() * 11;
    const dx = (rng() - 0.5) * 3.4;
    const v = 78 + Math.floor(rng() * 115);
    x.strokeStyle = `rgb(${v},${v},${v})`;
    x.lineWidth = 1.4 + rng() * 1.5;
    wrapXY(S, S, (ox, oy) => {
      if (px + ox < -16 || px + ox > S + 16 || py + oy < -16 || py + oy > S + 16) return;
      x.beginPath();
      x.moveTo(px + ox, py + oy);
      x.quadraticCurveTo(px + ox + dx * 0.45, py + oy + len * 0.55, px + ox + dx, py + oy + len);
      x.stroke();
    });
  }

  // Camada 2: fios longos e finos em feixes (bárbulas sedosas visíveis nas cascas externas)
  for (let i = 0; i < 5200; i++) {
    const cx = rng() * S;
    const cy = rng() * S;
    const rays = 2 + (rng() < 0.45 ? 1 : 0);
    const baseLen = 5 + rng() * 10;
    const baseVal = 135 + rng() * 120;
    for (let r = 0; r < rays; r++) {
      const spread = (r - (rays - 1) * 0.5) * (1.5 + rng() * 1.6);
      const len = baseLen * (0.8 + rng() * 0.35);
      const v = Math.min(255, Math.floor(baseVal * (0.86 + rng() * 0.2)));
      x.strokeStyle = `rgb(${v},${v},${v})`;
      x.lineWidth = 0.65 + rng() * 0.85;
      wrapXY(S, S, (ox, oy) => {
        if (cx + ox < -18 || cx + ox > S + 18 || cy + oy < -18 || cy + oy > S + 18) return;
        x.beginPath();
        x.moveTo(cx + ox, cy + oy);
        x.quadraticCurveTo(cx + ox + spread * 0.55, cy + oy + len * 0.5, cx + ox + spread, cy + oy + len);
        x.stroke();
      });
    }
  }

  STRANDS = toTexture(c);
  STRANDS.userData.keep = true;
  return STRANDS;
}

const GEO = new WeakMap();
const MAT = new WeakMap();
const RUFFLE_UNIFORM = { value: 0 };

function ensureFluffAttr(geo) {
  if (geo.attributes.aFluff) return geo.attributes.aFluff;
  const arr = new Float32Array(geo.attributes.position.count).fill(1);
  const attr = new THREE.BufferAttribute(arr, 1);
  geo.setAttribute('aFluff', attr);
  return attr;
}

function shellGeometries(geo, shells, depth) {
  let list = GEO.get(geo);
  if (list) return list;
  list = [];
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const flf = ensureFluffAttr(geo);
  // Direção geral de caimento da plumagem (para baixo e suavemente para trás)
  const layDir = new THREE.Vector3(0, -0.87, -0.49).normalize();
  const n = new THREE.Vector3();
  const tangent = new THREE.Vector3();

  for (let s = 1; s <= shells; s++) {
    const g = geo.clone();
    const p = g.attributes.position;
    const k = s / shells;
    const lift = depth * Math.pow(k, 0.90);
    const droop = depth * 0.54 * k * k;
    for (let i = 0; i < p.count; i++) {
      const f = flf.getX(i);
      if (f <= 0.001) continue;
      n.set(nrm.getX(i), nrm.getY(i), nrm.getZ(i)).normalize();
      // Projeta a direção de caimento no plano tangente da superfície (penteado suave)
      tangent.copy(layDir).addScaledVector(n, -layDir.dot(n));
      const tLen = tangent.length();
      if (tLen > 0.05) tangent.multiplyScalar(1 / tLen);
      else tangent.set(0, 0, 0);
      const dl = lift * f;
      const dt = droop * f * Math.min(1, tLen * 1.4);
      p.setXYZ(
        i,
        pos.getX(i) + n.x * dl + tangent.x * dt,
        pos.getY(i) + n.y * dl + tangent.y * dt,
        pos.getZ(i) + n.z * dl + tangent.z * dt,
      );
    }
    g.userData.keep = true;
    list.push(g);
  }
  GEO.set(geo, list);
  return list;
}

function shellMaterials(base, shells, repeat) {
  let list = MAT.get(base);
  if (list) return list;
  list = [];
  for (let s = 1; s <= shells; s++) {
    const k = s / shells;
    const alpha = strandTexture().clone();
    alpha.repeat.set(...repeat);
    alpha.needsUpdate = true;

    // Oclusão suave nas cascas internas → pontas macias e aveludadas sem ruído claro excessivo
    const shade = 0.88 + k * 0.18;
    const tint = new THREE.Color(shade * (0.98 + k * 0.03), shade * (0.99 + k * 0.03), shade * (1.01 + k * 0.05));
    const m = new THREE.MeshPhysicalMaterial({
      map: base.map,
      alphaMap: alpha,
      alphaTest: 0.26 + Math.pow(k, 1.08) * 0.56,
      color: tint,
      vertexColors: base.vertexColors,
      alphaToCoverage: true,
      side: THREE.DoubleSide,
      roughness: 0.82 - k * 0.10,
      sheen: 0.32 + k * 0.22,
      sheenRoughness: 0.52,
      sheenColor: new THREE.Color(0x4692f5),
    });
    m.userData.keep = true;

    // Compõe a máscara da bochecha nua + arrepiado dinâmico (uJerryRuffle) + rim aveludado
    withBareCheek(m, true);
    const prevCompile = m.onBeforeCompile;
    const puffAmt = (0.0040 * k).toFixed(5);
    const rimAmt = (0.08 + k * 0.18).toFixed(3);
    m.onBeforeCompile = (shader, renderer) => {
      prevCompile(shader, renderer);
      shader.uniforms.uJerryRuffle = RUFFLE_UNIFORM;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\n attribute float aFluff;\n uniform float uJerryRuffle;')
        .replace('#include <begin_vertex>', /* glsl */ `
          #include <begin_vertex>
          transformed += objectNormal * (uJerryRuffle * aFluff * ${puffAmt});
        `);
      shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', /* glsl */ `
        #include <lights_fragment_end>
        {
          float fres = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.6);
          reflectedLight.indirectSpecular += vec3(0.09, 0.40, 0.95) * fres * ${rimAmt};
        }
      `);
    };
    m.customProgramCacheKey = () => `jerry-fluff-shell-v3-${s}`;
    list.push(m);
  }
  MAT.set(base, list);
  return list;
}

/** Põe a penugem volumétrica em volta de uma malha de plumagem. */
export function addFluff(mesh, base, { shells = 5, depth = 0.0046, repeat = [11, 9] } = {}) {
  const geos = shellGeometries(mesh.geometry, shells, depth);
  const mats = shellMaterials(base, shells, repeat);
  for (let i = 0; i < shells; i++) {
    const m = new THREE.SkinnedMesh(geos[i], mats[i]);
    m.bind(mesh.skeleton, mesh.bindMatrix);
    m.frustumCulled = false;
    m.castShadow = false;
    m.receiveShadow = false;
    mesh.add(m);
  }
  return {
    setRuffle(value) {
      RUFFLE_UNIFORM.value = value;
    },
  };
}
