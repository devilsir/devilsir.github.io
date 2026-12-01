// =============================================================================
// game/props/surfaces.js — decalques, quadros, material do vazio, janelas
// (extraído de game/props.js)
// =============================================================================
import * as THREE from 'three';
import { crateTexture, noticeBoardTexture, screenTexture, paperTexture, doorTexture, markTexture, paintingTexture, signTexture } from '../../engine/textures/index.js';
import { UNIT } from './core.js';

/** Decalque plano numa parede (setas, marcas). */
export function wallDecal(group, tex, mount, y, w, h, flip = false, disposables) {
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  const m = new THREE.Mesh(UNIT.plane, mat);
  m.scale.set(w, h, 1);
  m.position.set(mount.x + mount.nx * 0.01, y, mount.z + mount.nz * 0.01);
  m.rotation.set(0, Math.atan2(mount.nx, mount.nz), flip ? Math.PI : 0);
  group.add(m);
  disposables?.push(mat);
  return m;
}

export function painting(group, mount, y, seed, disposables) {
  const mat = new THREE.MeshStandardMaterial({ map: paintingTexture(seed), roughness: 0.7 });
  const m = new THREE.Mesh(UNIT.plane, mat);
  m.scale.set(0.9, 0.6, 1);
  m.position.set(mount.x + mount.nx * 0.02, y, mount.z + mount.nz * 0.02);
  m.rotation.y = Math.atan2(mount.nx, mount.nz);
  group.add(m);
  disposables?.push(mat, mat.map);
  return m;
}

// ---------------------------------------------------------------------------
// Shaders compartilhados: vazio do noclip e janelas falsas
// ---------------------------------------------------------------------------
export function createVoidMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uTint: { value: new THREE.Color(1, 0.95, 0.75) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uTint; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec2 c = vUv - 0.5;
        float r = length(c);
        float a = atan(c.y, c.x);
        float swirl = sin(a * 6.0 + r * 30.0 - uTime * 5.0) * 0.5 + 0.5;
        float n = h(floor(vUv * vec2(80.0, 160.0)) + floor(uTime * 24.0));
        float glow = smoothstep(0.75, 0.0, r);
        vec3 col = uTint * (1.5 + swirl * 2.5) * glow + vec3(n) * 0.6;
        gl_FragColor = vec4(col, 1.0);
      }`,
    fog: false,
  });
}

export function createWindowMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec3 sky = mix(vec3(0.02,0.025,0.04), vec3(0.08,0.09,0.12), vUv.y);
        // chuva: riscos diagonais rolando
        vec2 p = vec2(vUv.x * 40.0 + vUv.y * 6.0, vUv.y * 4.0 + uTime * 3.0);
        float streak = step(0.93, h(floor(p))) * smoothstep(0.0, 1.0, fract(p.y));
        // estática ocasional (a "TV" do lado de fora)
        float stat = step(0.82, sin(uTime * 0.7) * 0.5 + 0.5) * h(vUv * 300.0 + uTime);
        vec3 col = sky + vec3(0.25,0.28,0.32) * streak + vec3(stat) * 0.25;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

/** Janela falsa com moldura na parede. */
export function windowModel(batch, M, group, mount, winMat, w = 1.4, h = 1.1, y = 1.5) {
  const ry = Math.atan2(mount.nx, mount.nz);
  const x = mount.x + mount.nx * 0.015;
  const z = mount.z + mount.nz * 0.015;
  const glass = new THREE.Mesh(UNIT.plane, winMat);
  glass.scale.set(w, h, 1);
  glass.position.set(x, y, z);
  glass.rotation.y = ry;
  group.add(glass);
  const p = batch.at(x, y, z, ry);
  p.part(UNIT.box, M.plastic, 0, h / 2, 0.02, w + 0.1, 0.06, 0.06);
  p.part(UNIT.box, M.plastic, 0, -h / 2, 0.04, w + 0.1, 0.06, 0.1);
  p.part(UNIT.box, M.plastic, -w / 2, 0, 0.02, 0.06, h, 0.06);
  p.part(UNIT.box, M.plastic, w / 2, 0, 0.02, 0.06, h, 0.06);
  p.part(UNIT.box, M.plastic, 0, 0, 0.02, 0.04, h, 0.04);
}
