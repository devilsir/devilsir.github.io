// =============================================================================
// game/gear/fire.js — Fogo de partículas + luz que tremula.
//   createFire(game, { size, color, light, smoke }) → { group, light, update(dt, k), dispose() }
//   k (0..1) = força do fogo (0 apaga). Usado pela fogueira, forja (building/
//   crafting.js), molotov e sinalizador (gear/throw.js).
// =============================================================================
import * as THREE from 'three';

const N = 46;

export function createFire(game, o = {}) {
  const size = o.size ?? 1;
  const color = o.color ?? new THREE.Color(3.2, 1.35, 0.32);
  const group = new THREE.Group();
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3);
  const parts = [];
  for (let i = 0; i < N; i++) parts.push({ x: 0, y: Math.random(), z: 0, vx: 0, vz: 0, life: Math.random(), max: 0.5 + Math.random() * 0.5 });
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: game.sprite, color, size: 0.42 * size, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  group.add(pts);
  // brasa no centro (sempre visível enquanto acesa)
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: game.sprite, color: color.clone().multiplyScalar(0.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  core.scale.setScalar(0.5 * size);
  core.position.y = 0.08 * size;
  group.add(core);
  let light = null;
  if (o.light !== false) {
    light = new THREE.PointLight(o.lightColor ?? 0xff8a3a, 0, o.distance ?? 7 * size, 1.6);
    light.position.y = 0.4 * size;
    group.add(light);
  }
  let t = Math.random() * 10;
  function update(dt, k = 1) {
    t += dt;
    const on = k > 0.01;
    pts.visible = core.visible = on;
    if (light) light.intensity = on ? (o.intensity ?? 2.6) * k * (0.75 + Math.sin(t * 17) * 0.1 + Math.sin(t * 7.3) * 0.12 + Math.random() * 0.08) : 0;
    if (!on) return;
    core.material.opacity = 0.55 + Math.sin(t * 13) * 0.15;
    for (let i = 0; i < N; i++) {
      const p = parts[i];
      p.life += dt / p.max;
      if (p.life >= 1) {
        p.life = 0;
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * 0.16 * size * k;
        p.x = Math.cos(a) * r;
        p.z = Math.sin(a) * r;
        p.vx = (Math.random() - 0.5) * 0.15;
        p.vz = (Math.random() - 0.5) * 0.15;
        p.y = 0.02;
      }
      p.x += p.vx * dt - p.x * dt * 1.6; // afunila para cima
      p.z += p.vz * dt - p.z * dt * 1.6;
      p.y += dt * (0.55 + 0.4 * k) * size;
      pos[i * 3] = p.x;
      pos[i * 3 + 1] = p.y * (1 - p.life * 0.1);
      pos[i * 3 + 2] = p.z;
    }
    geo.attributes.position.needsUpdate = true;
    mat.size = 0.42 * size * (0.6 + 0.4 * k);
  }
  function dispose() {
    geo.dispose();
    mat.dispose();
    core.material.dispose();
    light?.dispose?.();
    group.parent?.remove(group);
  }
  update(0, 0);
  return { group, light, update, dispose };
}
