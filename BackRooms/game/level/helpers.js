// =============================================================================
// game/level/helpers.js — constantes e utilitários da geração (UV de parede, parede instável, layouts, luminárias, variação de piso)
// (extraído de game/levelgen.js)
// =============================================================================
import * as THREE from 'three';
import { generateMaze, openGrid, buildSegments, CollisionWorld, cellCenter, wallMount, passable, getEdge, FULL, DIRS, DIR_YAW, bfs, findPath, fullSides, worldToCell, deadEnds } from '../../engine/maze.js';
import { createSurface, lightPanelTexture, mulberry32, markTexture, signTexture, PANEL_OFFSET, disposeTextures } from '../../engine/textures/index.js';
import * as P from '../props/index.js';

/** Alcance das luzes do cenário (a lanterna não muda). */
export const LIGHT_RANGE = 0.5;

/** Intensidade das luzes do cenário (a lanterna não muda). */
export const LIGHT_POWER = 0.6;

/** Brilho máximo das luminárias (HDR). Acima disso o bloom "estoura" a lâmpada. */
export const EMISSIVE_MAX = 2.4;
/** Doma cores emissivas muito fortes (mantém o tom, limita o canal mais alto). */
export function tameEmissive(c) {
  const m = Math.max(c.r, c.g, c.b);
  if (m > EMISSIVE_MAX) c.multiplyScalar(EMISSIVE_MAX / m);
  return c;
}

/** Pé-direito: um pouco mais alto que o original em todos os biomas internos. */
export const CEILING_MUL = 1.15;

export const SHARED_GEOS = new Set(Object.values(P.UNIT));

export const tmpV = new THREE.Vector3();

export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Projeção de UV em caixa: 1 repetição a cada `uMeters`, V cobre o pé-direito.
 * `y0` = altura (no mundo) do centro da geometria (paredes que descem até o fundo das piscinas).
 */
export function projectWallUVs(geo, uMeters, height, y0 = height / 2) {
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    if (Math.abs(nrm.getY(i)) > 0.5) uv.setXY(i, px / uMeters, pz / uMeters);
    else if (Math.abs(nrm.getX(i)) > 0.5) uv.setXY(i, pz / uMeters, (py + y0) / height);
    else uv.setXY(i, px / uMeters, (py + y0) / height);
  }
  uv.needsUpdate = true;
  return geo;
}

/** Material da parede instável: textura desalinhada que treme. */
export function falseWallMaterial(base, uTime) {
  const m = base.clone();
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        transformed.x += sin(uTime * 17.0 + position.y * 9.0) * 0.006;
        transformed.z += cos(uTime * 13.0 + position.x * 7.0) * 0.006;`
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
        #ifdef USE_MAP
          vMapUv += vec2(0.035 + sin(uTime * 2.3 + position.y * 4.0) * 0.012, step(0.85, fract(uTime * 0.9)) * 0.02);
        #endif`
      );
  };
  m.customProgramCacheKey = () => 'falsewall';
  return m;
}

// ---------------------------------------------------------------------------
// Layouts
// ---------------------------------------------------------------------------
/** Seções dos níveis sem fim são maiores que a grade base (mais área antes da costura). */
export const SECTION_SCALE = 1.45;

export function makeLayout(biome, seed, rng) {
  let L = biome.layout;
  // labirintos sem fim: grade maior (cidade fica igual — os quarteirões dependem de múltiplos de 3)
  if (L.type === 'maze' && !biome.finite) L = { ...L, W: Math.round(L.W * SECTION_SCALE), H: Math.round(L.H * SECTION_SCALE) };
  const opts = { cell: L.cell, height: L.type === 'city' ? L.height : +(L.height * CEILING_MUL).toFixed(2), ...(L.opts || {}) };
  if (L.type === 'maze') return generateMaze(seed, L.W, L.H, opts);
  const maze = openGrid(L.W, L.H, opts);
  if (L.type === 'city') {
    // quarteirões 2x2 entre ruas (linhas/colunas múltiplas de 3); alguns viram praças
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) {
      if (x % 3 === 0 || y % 3 === 0) continue;
      const bx = Math.floor(x / 3);
      const by = Math.floor(y / 3);
      const plaza = mulberry32(seed + bx * 31 + by * 977)() < 0.15;
      if (!plaza) maze.solid[y * L.W + x] = 1;
    }
  }
  maze.seed = seed;
  return maze;
}

// ---------------------------------------------------------------------------
// Luminárias
// ---------------------------------------------------------------------------
export function fixtureGeometry(style, cell) {
  switch (style) {
    case 'panel':
      return new THREE.PlaneGeometry(cell / 5 - 0.04, (2 * cell) / 5 - 0.04).rotateX(Math.PI / 2);
    case 'skylight':
      return new THREE.PlaneGeometry(cell * 0.45, cell * 0.45).rotateX(Math.PI / 2);
    case 'cage':
      return new THREE.SphereGeometry(0.09, 10, 8);
    case 'bulb':
      return new THREE.SphereGeometry(0.07, 10, 8);
    case 'emergency':
      return new THREE.SphereGeometry(0.14, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI);
    case 'streetlamp':
      return new THREE.BoxGeometry(0.45, 0.05, 0.26);
    case 'chandelier': {
      const parts = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        parts.push(new THREE.SphereGeometry(0.05, 8, 6).translate(Math.cos(a) * 0.45, 0.05, Math.sin(a) * 0.45));
      }
      parts.push(new THREE.SphereGeometry(0.07, 8, 6).translate(0, -0.12, 0));
      const g = P.UNIT && parts.length ? mergeSimple(parts) : parts[0];
      return g;
    }
    default:
      return null;
  }
}

export function mergeSimple(list) {
  // mescla esferas não indexadas/indexadas de mesmo layout
  const b = new P.PropBatch();
  const dummy = new THREE.MeshBasicMaterial();
  for (const g of list) b.add(g, dummy, new THREE.Matrix4());
  const group = new THREE.Group();
  const [mesh] = b.build(group);
  dummy.dispose();
  list.forEach((g) => g.dispose());
  return mesh.geometry;
}

export const tmpColor = new THREE.Color();

/**
 * Piso e teto são um plano por célula. Quando a textura não se repete um número
 * inteiro de vezes na célula, desloca a de cada uma para continuar a da vizinha.
 */
export function alignTiles(mat, rep, cell, zSign) {
  if (Math.abs(rep - Math.round(rep)) < 0.001) return;
  const prev = mat.onBeforeCompile;
  const key = mat.customProgramCacheKey();
  const k = (rep / cell).toFixed(5);
  mat.onBeforeCompile = (shader, r) => {
    prev.call(mat, shader, r);
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `#include <uv_vertex>
      #ifdef USE_INSTANCING
        vec2 cellUv = fract(vec2(instanceMatrix[3].x, instanceMatrix[3].z * ${zSign.toFixed(1)}) * ${k});
        vMapUv += cellUv;
        vNormalMapUv += cellUv;
        vRoughnessMapUv += cellUv;
      #endif`
    );
  };
  mat.customProgramCacheKey = () => `${key}|align${k}${zSign}`;
}
/**
 * Variação em escala de mundo no piso (quebra a repetição da textura):
 * manchas claras/escuras amplas, áreas úmidas mais escuras e brilhantes e
 * sujeira acumulada junto às paredes (via ruído de baixa frequência).
 */
export function addMacroVariation(mat, { tone = 0.16, wet = 0.25, wetGloss = 0.5 } = {}) {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vMacroXZ;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 macroP = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          macroP = instanceMatrix * macroP;
        #endif
        vMacroXZ = (modelMatrix * macroP).xz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec2 vMacroXZ;
        float mHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float mNoise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mHash(i), mHash(i + vec2(1, 0)), f.x), mix(mHash(i + vec2(0, 1)), mHash(i + vec2(1, 1)), f.x), f.y);
        }`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float mTone = mNoise(vMacroXZ * 0.31) * 0.55 + mNoise(vMacroXZ * 1.1 + 3.7) * 0.3 + mNoise(vMacroXZ * 3.3 + 9.1) * 0.15;
        float mWet = smoothstep(0.6, 0.8, mNoise(vMacroXZ * 0.13 + 21.0) * 0.75 + mNoise(vMacroXZ * 0.9) * 0.25) * ${wet.toFixed(3)};
        diffuseColor.rgb *= (1.0 - ${tone.toFixed(3)} + mTone * ${(tone * 2).toFixed(3)}) * (1.0 - mWet * 0.9);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.92, 0.95, 1.05), mWet);`
      )
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor *= 1.0 - mWet * ${wetGloss.toFixed(3)} * 4.0;`);
  };
}

/** Quantas células dá para andar em linha reta a partir de (x,y) na direção d. */
export function straightRun(maze, x, y, d) {
  let run = 0;
  while (passable(maze, x, y, d) && run < 30) {
    x += DIRS[d].dx;
    y += DIRS[d].dy;
    run++;
  }
  return run;
}

export function edgeKeyFor(maze, x, y, d) {
  switch (d) {
    case 0: return `h:${y * maze.W + x}`;
    case 1: return `h:${(y + 1) * maze.W + x}`;
    case 2: return `v:${y * (maze.W + 1) + x}`;
    default: return `v:${y * (maze.W + 1) + x + 1}`;
  }
}

/** Célula aberta distante do spawn (fração da distância máxima). */
export function farCell(openCells, dist, maze, reserved, rng, frac) {
  let max = 0;
  for (const c of openCells) max = Math.max(max, dist[c.y * maze.W + c.x]);
  const pool = openCells.filter((c) => dist[c.y * maze.W + c.x] >= max * frac && !reserved.has(`${c.x},${c.y}`));
  const list = pool.length ? pool : openCells;
  return list[Math.floor(rng() * list.length)];
}

export { worldToCell, getEdge, FULL };
