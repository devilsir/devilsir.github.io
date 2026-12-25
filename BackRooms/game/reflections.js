// =============================================================================
// game/reflections.js — Reflexo das lâmpadas no chão molhado (ou no mar parado).
// Para cada luz, um rastro no chão exatamente onde o espelho mostraria a lâmpada:
// entre você e ela, comprido na direção do olhar e mais forte quanto mais rasante.
// Não renderiza a cena de novo: são poucas faixas instanciadas.
//   addReflections(ctx, { y, wet, power, range, ripple, area })   depois de criar as luminárias
// Usa level.fixtures (acompanha o pisca-pisca) + o que for passado em `extra`.
// =============================================================================
import * as THREE from 'three';

const MAX = 40;

export function addReflections(ctx, { y = 0.02, wet = 0.6, power = 1, range = 46, ripple = 0, extra = [], size = 0.5, area = null } = {}) {
  if (ctx.preview || ctx.game.quality.key === 'low') return;
  const { level, group } = ctx;
  const quad = new THREE.PlaneGeometry(1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = quad.index;
  geo.setAttribute('position', quad.attributes.position);
  geo.setAttribute('uv', quad.attributes.uv);
  const pos = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage); // xyz, tamanho
  const col = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aLight', pos);
  geo.setAttribute('aColor', col);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    uniforms: { uY: { value: y }, uWet: { value: wet }, uPower: { value: power }, uTime: level.uTime, uRipple: { value: ripple }, uFog: { value: 0.02 }, uArea: { value: new THREE.Vector4(...(area || [-1e5, -1e5, 1e5, 1e5])) } },
    vertexShader: /* glsl */ `
      attribute vec4 aLight;
      attribute vec3 aColor;
      uniform float uY;
      varying vec2 vUv;
      varying vec3 vCol;
      varying vec3 vP;
      varying float vLen;
      varying float vEnd;
      void main() {
        vEnd = uv.y;
        vec2 d = aLight.xz - cameraPosition.xz;
        float D = length(d) + 1e-3;
        vec2 dir = d / D;
        float c = max(cameraPosition.y - uY, 0.05);
        float h = max(aLight.y - uY, 0.05);
        // o ponto de espelho e quanto o borrão se espalha para perto e para longe
        float t0 = c / (c + h * 1.75 + 0.7);
        float t1 = c / (c + h * 0.45);
        float t = mix(t0, t1, uv.y);
        float w = aLight.w * (0.35 + t) + D * t * 0.035;
        vec2 p = cameraPosition.xz + dir * D * t + vec2(-dir.y, dir.x) * position.x * 2.0 * w;
        vP = vec3(p.x, uY, p.y);
        vUv = vec2(position.x * 2.0, (t - t0) / (c / (c + h) - t0));
        vLen = D * (t1 - t0);
        vCol = aColor;
        gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uWet;
      uniform float uPower;
      uniform float uTime;
      uniform float uRipple;
      uniform float uFog;
      uniform vec4 uArea; // só dentro deste retângulo do chão (x0, z0, x1, z1)
      varying vec2 vUv;
      varying vec3 vCol;
      varying vec3 vP;
      varying float vLen;
      varying float vEnd;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main() {
        if (vP.x < uArea.x || vP.z < uArea.y || vP.x > uArea.z || vP.z > uArea.w) discard;
        vec3 V = vP - cameraPosition;
        float dist = length(V);
        float cosT = clamp(-V.y / dist, 0.0, 1.0);
        float fres = 0.035 + 0.965 * pow(1.0 - cosT, 4.0);
        float k = vUv.y < 1.0 ? vUv.y : 1.0 / vUv.y;      // 1 = espelho exato
        float x = vUv.x;
        if (uRipple > 0.0) x += (n(vP.xz * vec2(3.0, 9.0) + uTime * 0.7) - 0.5) * uRipple;
        float a = exp(-x * x * 5.0) * smoothstep(0.0, 1.0, k) * smoothstep(1.0, 0.8, abs(vUv.x)) * smoothstep(0.0, 0.2, vEnd) * smoothstep(1.0, 0.6, vEnd);
        // poças: liso onde tem água, quase nada no asfalto áspero
        float puddle = smoothstep(0.5, 0.62, n(vP.xz * 0.55) * 0.7 + n(vP.xz * 1.9 + 4.0) * 0.3);
        a *= mix(0.2 + 0.8 * puddle, 1.0, uWet);
        if (uRipple > 0.0) a *= 0.45 + 0.9 * smoothstep(0.35, 0.75, n(vP.xz * vec2(2.2, 6.0) - uTime * vec2(0.3, 0.9)));
        gl_FragColor = vec4(vCol * a * fres * uPower * exp(-uFog * uFog * dist * dist), 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  group.add(mesh);
  ctx.disposables.push(mat, quad);
  const seen = new Map(); // luz → { v: visível 0..1, t: próxima checagem }
  const c = new THREE.Color();
  const R2 = range * range;
  ctx.onUpdate((dt, game) => {
    const p = game.player.pos;
    let n = 0;
    const list = level.fixtures;
    const put = (o, cur, r, g, b, s) => {
      if (n >= MAX || cur < 0.02) return;
      const d2 = (o.x - p.x) ** 2 + (o.z - p.z) ** 2;
      if (d2 > R2) return;
      let v = seen.get(o);
      if (!v) seen.set(o, (v = { v: 0, on: 0, t: Math.random() * 0.3 }));
      v.t -= dt;
      if (v.t < 0) {
        v.t = 0.35;
        const d = Math.sqrt(d2) || 1; // o prédio no meio do caminho tapa o reflexo (menos o que segura a própria lâmpada)
        const k = Math.max(0, d - 0.9) / d;
        v.on = level.collision.segmentBlocked(p.x, p.z, p.x + (o.x - p.x) * k, p.z + (o.z - p.z) * k) ? 0 : 1;
      }
      v.v += (v.on - v.v) * Math.min(1, dt * 5);
      if (v.v < 0.03) return;
      const e = cur * v.v * (1 - d2 / R2);
      pos.setXYZW(n, o.x, o.ly ?? o.y, o.z, s);
      col.setXYZ(n++, r * e, g * e, b * e);
    };
    for (const f of list) {
      if (f.type === 'dead') continue;
      c.copy(f.color);
      const k = 1.5 * (f.intensityMul || 1);
      put(f, f.cur ?? 1, c.r * k, c.g * k, c.b * k, f.size || size);
    }
    for (const f of extra) put(f, f.cur ?? 1, f.color.r, f.color.g, f.color.b, f.size || size);
    geo.instanceCount = n;
    mesh.visible = n > 0;
    pos.needsUpdate = col.needsUpdate = true;
    mat.uniforms.uFog.value = game.scene.fog.density;
  });
  return mat;
}
