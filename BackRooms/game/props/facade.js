// =============================================================================
// game/props/facade.js — Fachadas e vitrines com salas de verdade atrás do vidro
// ("interior mapping"): o shader lança um raio do seu olho para dentro da janela e
// acha a parede, o chão, o teto ou o móvel que ele tocaria. É uma sala inteira por
// janela, com paralaxe, sem um triângulo a mais.
//   facadeMaterial(kind)   brick | concrete | plaster | glass  (uv = vãos × andares)
//   tower(batch, mat, …)   prédio com essas fachadas, cantos e cornijas
//   shopMaterial()         vitrine: loja com prateleiras, balcão e luz fria
// =============================================================================
import * as THREE from 'three';
import { createSurface } from '../../engine/textures/index.js';
import { UNIT, xf } from './core.js';

export const FLOOR_H = 3.1;

const COMMON = /* glsl */ `
  varying vec3 vFP;   // posição no mundo
  varying vec3 vFN;   // normal no mundo
  varying vec2 vFU;   // vão e andar
  flat varying vec3 vFB; // semente, largura do vão, altura do andar (sem interpolar: o sorteio de cada sala depende dela)
  uniform float uFT;
  uniform float uDay;
  float fh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float boxIn(vec2 p, vec2 a, vec2 b){ vec2 s = step(a, p) * step(p, b); return s.x * s.y; }

  /** Cor da sala vista por um raio que entra em o (metros, no plano do vidro) na direção v. */
  vec3 room(vec3 o, vec3 v, vec3 size, vec2 id, out float glow) {
    float h1 = fh(id + 3.1);
    float h2 = fh(id * 1.7 + 9.7);
    float h3 = fh(id.yx + 21.3);
    vec3 inv = 1.0 / (abs(v) + 1e-4) * sign(v + 1e-6);
    float tx = ((v.x > 0.0 ? size.x : 0.0) - o.x) * inv.x;
    float ty = ((v.y > 0.0 ? size.y : 0.0) - o.y) * inv.y;
    float tz = size.z * inv.z;
    bool back = tz <= tx && tz <= ty;   // (nada de comparar t == tz: a placa arredonda diferente)
    bool flat_ = !back && ty <= tx;
    float t = back ? tz : flat_ ? ty : tx;
    vec3 p = o + v * t;
    vec3 wall = mix(vec3(0.72, 0.6, 0.44), h2 < 0.33 ? vec3(0.5, 0.58, 0.55) : h2 < 0.66 ? vec3(0.66, 0.46, 0.4) : vec3(0.62, 0.62, 0.66), h1);
    vec3 c;
    if (back) {
      c = wall;
      // na parede do fundo: porta, quadro ou estante
      vec2 q = p.xy / size.xy;
      if (h3 < 0.3) c = mix(c, vec3(0.22, 0.14, 0.09), boxIn(q, vec2(0.58, 0.0), vec2(0.86, 0.72)));
      else if (h3 < 0.65) { c = mix(c, vec3(0.16, 0.1, 0.06), boxIn(q, vec2(0.3, 0.45), vec2(0.66, 0.76))); c = mix(c, vec3(h1, h2, 0.5) * 0.7 + 0.1, boxIn(q, vec2(0.33, 0.49), vec2(0.63, 0.72))); }
      else { float s = boxIn(q, vec2(0.12, 0.0), vec2(0.62, 0.78)); vec2 b = floor(q * vec2(34.0, 7.0)); c = mix(c, (vec3(0.5, 0.26, 0.2) + (fh(b + id) - 0.5) * 0.5) * step(0.16, fract(q.y * 7.0)), s); }
    } else if (flat_) c = v.y > 0.0 ? vec3(0.8, 0.78, 0.72) : mix(vec3(0.3, 0.19, 0.11), vec3(0.32, 0.3, 0.3), step(0.6, h1)) * (0.85 + 0.15 * step(0.08, fract(p.x * 4.0)));
    else c = wall * 0.86;
    // sofá, mesa ou cama a meio caminho
    float tf = size.z * 0.62 * inv.z;
    vec3 f = o + v * tf;
    if (tf < t && f.y < 0.85 && f.x > size.x * (0.1 + h2 * 0.3) && f.x < size.x * (0.6 + h2 * 0.35)) { c = vec3(0.28 + h3 * 0.3, 0.2 + h1 * 0.2, 0.2) * (0.7 + 0.3 * smoothstep(0.85, 0.4, f.y)); p = f; }
    // luz: lâmpada no teto, às vezes um abajur, às vezes só a TV
    vec3 L = vec3(size.x * 0.5, size.y - 0.35, size.z * 0.45);
    vec3 tint = h1 < 0.72 ? vec3(1.0, 0.76, 0.46) : vec3(0.82, 0.92, 1.0);
    float d2 = dot(p - L, p - L);
    float e = 2.1 / (1.0 + d2 * 0.42);
    if (h3 > 0.84) { tint = vec3(0.35, 0.55, 1.0); e = (0.5 + 0.5 * fh(vec2(floor(uFT * 9.0), h1))) * 1.3 / (1.0 + dot(p - vec3(size.x, 0.8, size.z * 0.5), p - vec3(size.x, 0.8, size.z * 0.5)) * 0.3); }
    c *= tint * e;
    // alguém parado, olhando para fora
    if (h2 > 0.8 && h3 < 0.84) {
      float tp = 1.1 * inv.z;
      vec2 b = (o + v * tp).xy - vec2(size.x * (0.35 + h1 * 0.3) + sin(uFT * 0.3 + h1 * 40.0) * 0.03, 0.0);
      float who = max(boxIn(b, vec2(-0.2, 0.0), vec2(0.2, 1.42)), step(length((b - vec2(0.0, 1.6)) / vec2(0.115, 0.15)), 1.0));
      if (tp < t) c = mix(c, c * 0.06 + vec3(0.012, 0.01, 0.014), who);
    }
    glow = e;
    return c;
  }
`;

const VERT_PARS = /* glsl */ `
  varying vec3 vFP; varying vec3 vFN; varying vec2 vFU; flat varying vec3 vFB;
  attribute vec3 aFacade;
`;
const VERT = /* glsl */ `#include <begin_vertex>
  vFP = (modelMatrix * vec4(position, 1.0)).xyz;
  vFN = normalize(mat3(modelMatrix) * normal);
  vFU = uv;
  vFB = aFacade;
`;

function patch(mat, uTime, body, key) {
  const uDay = { value: 0 };
  mat.userData.uDay = uDay;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uFT = uTime;
    sh.uniforms.uDay = uDay;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${VERT_PARS}`).replace('#include <begin_vertex>', VERT);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${COMMON}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${body}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif (fGlass > 0.5) roughnessFactor = 0.08;')
      .replace('#include <normal_fragment_maps>', 'vec3 fFlat = normal;\n#include <normal_fragment_maps>\nif (fGlass > 0.5) normal = fFlat;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += fEm;');
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

const RAY = /* glsl */ `
  float fGlass = 0.0;
  vec3 fEm = vec3(0.0);
  vec3 fV = normalize(vFP - cameraPosition);
  vec3 fv = vec3(fV.x * vFN.z - fV.z * vFN.x, fV.y, -dot(fV, vFN)); // direita, cima, para dentro
`;

const KINDS = {
  // [janela: x0, y0, x1, y1 (fração do vão)], caixilho, acesas
  brick: { win: [0.22, 0.24, 0.78, 0.84], trim: [0.42, 0.37, 0.3], lit: 0.36, surface: ['brick', { base: [142, 88, 70], mortar: '#857b6e', rows: 30, perRow: 12 }], tint: 0xffffff },
  concrete: { win: [0.1, 0.3, 0.9, 0.84], trim: [0.3, 0.3, 0.3], lit: 0.34, surface: ['concrete', { base: '#8f8b82' }], tint: 0xffffff },
  plaster: { win: [0.2, 0.2, 0.8, 0.86], trim: [0.5, 0.46, 0.38], lit: 0.4, surface: ['paint', { base: '#8b7a5f', wrapY: true, damp: 0.3 }], tint: 0xffffff },
  glass: { win: [0.03, 0.04, 0.97, 0.96], trim: [0.09, 0.1, 0.12], lit: 0.42, surface: ['concrete', { base: '#4a5158' }], tint: 0xffffff },
};

/** Material de fachada. uTime: uniform do nível (TV piscando, gente balançando). */
export function facadeMaterial(kind, size, uTime) {
  const K = KINDS[kind];
  const tex = createSurface(K.surface[0], K.surface[1], Math.min(size, 512), 7, 4);
  const mat = new THREE.MeshStandardMaterial({ color: K.tint, map: tex.map, normalMap: tex.normalMap, roughnessMap: tex.roughnessMap, roughness: 1, metalness: 0 });
  const w = K.win.map((n) => n.toFixed(3));
  patch(
    mat,
    uTime,
    /* glsl */ `${RAY}
    {
      vec2 cell = floor(vFU);
      vec2 f = fract(vFU);
      vec2 M = vFB.yz;
      vec2 a = vec2(${w[0]}, ${w[1]}) * M;
      vec2 b = vec2(${w[2]}, ${w[3]}) * M;
      vec2 q = f * M;
      vec2 id = cell + vFB.x * 17.0;
      // linhas entre andares e escorrido da chuva embaixo das janelas
      diffuseColor.rgb *= 1.0 - 0.45 * smoothstep(0.045, 0.0, abs(f.y - 0.02)) ;
      float under = (1.0 - smoothstep(0.0, a.y, a.y - q.y)) * step(q.y, a.y) * step(a.x, q.x) * step(q.x, b.x) * step(0.5, cell.y);
      diffuseColor.rgb *= 1.0 - under * (0.18 + 0.25 * fh(vec2(floor(q.x * 14.0), id.x)));
      // peitoril e verga
      float sill = boxIn(q, a - vec2(0.09, 0.12), vec2(b.x + 0.09, a.y)) + boxIn(q, vec2(a.x - 0.06, b.y), b + vec2(0.06, 0.1));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${K.trim.map((n) => n.toFixed(2)).join(', ')}), min(1.0, sill) * 0.85 * step(0.5, cell.y)); // térreo: liso, a loja vem por cima
      if (cell.y > 0.5 && fv.z > 0.02 && boxIn(q, a, b) > 0.5) {
        const float REC = 0.17;                       // o vidro fica recuado na parede
        vec2 g = q + fv.xy / fv.z * REC;
        if (boxIn(g, a, b) < 0.5) diffuseColor.rgb *= 0.42;
        else {
          fGlass = 1.0;
          float r = fh(id * 1.31 + 5.0);
          vec2 mid = (a + b) * 0.5;
          float bar = step(abs(g.x - mid.x), 0.022) + step(abs(g.y - mix(a.y, b.y, 0.62)), 0.02) + (1.0 - boxIn(g, a + 0.05, b - 0.05));
          if (bar > 0.5) { fGlass = 0.0; diffuseColor.rgb = vec3(${K.trim.map((n) => (n * 0.8).toFixed(2)).join(', ')}); }
          else {
            diffuseColor.rgb = vec3(0.018, 0.022, 0.028);
            float open = 0.5 + 0.5 * fh(id + 41.0);        // cortinas
            float side = abs(g.x - mid.x) / ((b.x - a.x) * 0.5);
            bool on = r < ${K.lit.toFixed(2)} * (1.0 - uDay);
            if (r * 7.0 - floor(r * 7.0) < 0.62 && side > open) {
              vec3 cloth = mix(vec3(0.6, 0.5, 0.36), vec3(0.45, 0.2, 0.18), step(0.6, fh(id + 8.0))) * (0.7 + 0.3 * sin(g.x * 46.0));
              fEm = on ? cloth * 0.55 : vec3(0.0);
              diffuseColor.rgb = cloth * 0.12;
            } else if (on) {
              float glow;
              fEm = room(vec3(g, 0.0), fv, vec3(M.x, M.y, 4.2), id, glow) * 0.95;
            }
          }
        }
      }
    }`,
    `facade-${kind}`
  );
  mat.userData.textures = tex;
  return mat;
}

/** Vitrine: loja funda, prateleiras coloridas, balcão, tubos no teto. uv.x inteiro = semente. */
export function shopMaterial(uTime) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x0a0c0e, roughness: 0.08, metalness: 0 });
  return patch(
    mat,
    uTime,
    /* glsl */ `${RAY}
    fGlass = 1.0;
    if (fv.z > 0.02) {
      vec3 size = vec3(vFB.y, vFB.z, 5.0);
      vec2 id = vec2(vFB.x * 31.0, 4.0);
      vec3 o = vec3(vFU * size.xy, 0.0);
      vec3 inv = 1.0 / (abs(fv) + 1e-4) * sign(fv + 1e-6);
      float tx = ((fv.x > 0.0 ? size.x + 0.6 : -0.6) - o.x) * inv.x;
      float ty = ((fv.y > 0.0 ? size.y + 0.25 : -0.12) - o.y) * inv.y;
      float tz = size.z * inv.z;
      bool back = tz <= tx && tz <= ty;
      bool flat_ = !back && ty <= tx;
      float t = back ? tz : flat_ ? ty : tx;
      vec3 p = o + fv * t;
      float h = fh(id);
      vec3 base = mix(vec3(0.75, 0.7, 0.58), vec3(0.55, 0.66, 0.68), h);
      vec3 c = base;
      float lum = 1.0;
      if (flat_) {
        if (fv.y > 0.0) { float s = step(abs(fract(p.z * 0.6) - 0.5), 0.09) * step(abs(p.x - size.x * 0.5), size.x * 0.34); c = vec3(0.62); lum += s * 2.4; }
        else c = mix(vec3(0.5, 0.48, 0.44), vec3(0.2, 0.2, 0.22), mod(floor(p.x * 2.6) + floor(p.z * 2.6), 2.0));
      } else {
        // prateleiras: caixas e potes, cada um de uma cor
        vec2 s = back ? p.xy : p.zy;
        vec2 k = floor(s * vec2(7.0, 2.7));
        vec2 e = fract(s * vec2(7.0, 2.7));
        float r = fh(k + id * 3.0);
        vec3 it = 0.5 + 0.45 * cos(6.283 * (r + vec3(0.0, 0.33, 0.67)));
        it = mix(vec3(dot(it, vec3(0.33))), it, 0.42) * vec3(0.95, 0.86, 0.74);
        c = mix(base * 0.5, it * (0.55 + 0.45 * e.y), step(0.1, e.x) * step(e.y, 0.35 + 0.5 * fh(k + 7.0)) * step(0.12, e.y) * step(0.1, r));
        c = mix(c, vec3(0.4, 0.34, 0.26), step(e.y, 0.1));
        c *= back ? 1.0 : 0.72;
      }
      // balcão
      float tc = 2.3 * inv.z;
      vec3 b = o + fv * tc;
      if (tc < t && b.y < 0.92 && b.x > size.x * 0.32) { c = mix(vec3(0.34, 0.2, 0.12), vec3(0.7), step(0.86, b.y)); p = b; lum = 1.0; }
      fEm = c * lum * (0.62 + 0.42 * smoothstep(5.0, 0.0, p.z)) * vec3(1.0, 0.97, 0.88);
      fEm *= 1.0 - 0.75 * uDay;
    }`,
    'shopfront'
  );
}

/** Uma janela só (casas, quartos): sala com luz acesa, uv 0..1. */
export function homePaneMaterial(uTime) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x0a0c0e, roughness: 0.08, metalness: 0 });
  return patch(
    mat,
    uTime,
    /* glsl */ `${RAY}
    fGlass = 1.0;
    if (fv.z > 0.02) {
      vec2 id = vec2(floor(vFB.x + 0.5), 11.0);
      vec3 size = vec3(3.4, 2.6, 4.0);
      float glow;
      vec2 at = vec2((size.x - vFB.y) * 0.5, 0.75) + vFU * vFB.yz;
      float side = abs(vFU.x - 0.5) * 2.0;
      if (side > 0.45 + 0.5 * fh(id + 2.0)) fEm = mix(vec3(0.62, 0.5, 0.36), vec3(0.5, 0.24, 0.2), fh(id + 5.0)) * (0.5 + 0.18 * sin(vFU.x * 70.0));
      else fEm = room(vec3(at, 0.0), fv, size, id, glow);
      fEm *= 1.0 - uDay;
    }`,
    'homepane'
  );
}

const _q = new THREE.PlaneGeometry(1, 1);
/** Face plana com vãos e andares inteiros. */
function face(batch, mat, x, z, len, h, ry, seed) {
  const bays = Math.max(1, Math.round(len / 2.9));
  const floors = Math.max(1, Math.round(h / FLOOR_H));
  const g = _q.clone();
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * bays, uv.getY(i) * floors);
  const a = new Float32Array(12);
  for (let i = 0; i < 4; i++) a.set([seed, len / bays, h / floors], i * 3);
  g.setAttribute('aFacade', new THREE.BufferAttribute(a, 3));
  batch.add(g, mat, xf(x, h / 2, z, ry, len, h, 1));
  g.dispose();
}

/** Prédio: quatro fachadas, pilastras nos cantos, faixas de pedra e cornija. trim = material da pedra. */
export function tower(batch, mat, trim, x, z, w, d, h, seed) {
  const H = Math.max(2, Math.round(h / FLOOR_H)) * FLOOR_H;
  face(batch, mat, x, z + d / 2, w, H, 0, seed);
  face(batch, mat, x, z - d / 2, w, H, Math.PI, seed + 0.13);
  face(batch, mat, x + w / 2, z, d, H, Math.PI / 2, seed + 0.29);
  face(batch, mat, x - w / 2, z, d, H, -Math.PI / 2, seed + 0.41);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) batch.add(UNIT.box, trim, xf(x + (sx * w) / 2, H / 2, z + (sz * d) / 2, 0, 0.34, H, 0.34));
  const band = (y, e, t) => batch.add(UNIT.box, trim, xf(x, y, z, 0, w + e, t, d + e));
  band(FLOOR_H, 0.24, 0.2);
  band(H - 0.05, 0.75, 0.28);
  band(H - 0.42, 0.38, 0.16);
  // platibanda e laje
  for (const [dx, dz, lx, lz] of [[0, 1, w + 0.3, 0.2], [0, -1, w + 0.3, 0.2], [1, 0, 0.2, d + 0.3], [-1, 0, 0.2, d + 0.3]]) batch.add(UNIT.box, trim, xf(x + (dx * w) / 2, H + 0.4, z + (dz * d) / 2, 0, lx, 0.8, lz));
  return H;
}

/** Vidraça de loja w×h (em metros) no referencial de `p` (batch.at). */
export function shopPane(p, mat, x, y, z, w, h, seed, ry = 0) {
  const g = _q.clone();
  const a = new Float32Array(12);
  for (let i = 0; i < 4; i++) a.set([seed, w, h], i * 3);
  g.setAttribute('aFacade', new THREE.BufferAttribute(a, 3));
  p.part(g, mat, x, y, z, w, h, 1, ry);
  g.dispose();
}
