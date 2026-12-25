// =============================================================================
// engine/ao.js — Oclusão ambiente: escurece cantos, rodapés e o encontro de
// móveis e pés com o chão, onde a luz do ambiente chega menos.
// Um passe em meia resolução lê só a profundidade da cena (sem renderizar de
// novo) e guarda oclusão + profundidade; o passe final (engine/postprocessing.js)
// suaviza e aplica, poupando as lâmpadas e o que a névoa já cobriu.
// Só na qualidade alta.
// =============================================================================
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const SHADER = {
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: /* glsl */ `
    #include <packing>
    varying vec2 vUv;
    uniform sampler2D tDepth;
    uniform vec2 uTan;   // tan(fov/2) × (proporção, 1)
    uniform vec2 uClip;  // near, far
    uniform vec2 uPx;
    uniform float uRadius;
    uniform float uPower;
    const int N = 9;
    float viewZ(vec2 uv) { return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uClip.x, uClip.y); }
    vec3 viewPos(vec2 uv, float z) { return vec3((uv * 2.0 - 1.0) * uTan * z, -z); }
    void main() {
      float z = viewZ(vUv);
      if (z > 30.0) { gl_FragColor = vec4(1.0, z, 0.0, 1.0); return; }
      vec3 C = viewPos(vUv, z);
      // normal pelos vizinhos mais próximos em profundidade (não vaza nas silhuetas)
      vec2 dx = vec2(uPx.x, 0.0);
      vec2 dy = vec2(0.0, uPx.y);
      vec3 l = C - viewPos(vUv - dx, viewZ(vUv - dx));
      vec3 r = viewPos(vUv + dx, viewZ(vUv + dx)) - C;
      vec3 d = C - viewPos(vUv - dy, viewZ(vUv - dy));
      vec3 u = viewPos(vUv + dy, viewZ(vUv + dy)) - C;
      vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u));
      float ang = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      float rad = uRadius * min(1.0, 0.35 + z * 0.25);
      float r2 = rad * rad;
      vec2 scr = min(rad / (z * uTan) * 0.5, vec2(0.22));
      float sum = 0.0;
      for (int i = 0; i < N; i++) {
        float t = (float(i) + 0.5) / float(N);
        float a = ang + float(i) * 2.399963;
        vec2 uv = vUv + vec2(cos(a), sin(a)) * scr * t;
        if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) continue;
        vec3 v = viewPos(uv, viewZ(uv)) - C;
        float vv = dot(v, v);
        float vn = dot(v, n) - 0.012 - z * 0.0022;
        sum += max(r2 - vv, 0.0) / r2 * max(vn / (sqrt(vv) + 0.02), 0.0);
      }
      gl_FragColor = vec4(max(0.12, 1.0 - sum * uPower / float(N)), z, 0.0, 1.0);
    }`,
};

export class AmbientOcclusion {
  constructor(camera) {
    this.camera = camera;
    this.mat = new THREE.ShaderMaterial({
      ...SHADER,
      uniforms: { tDepth: { value: null }, uTan: { value: new THREE.Vector2() }, uClip: { value: new THREE.Vector2() }, uPx: { value: new THREE.Vector2() }, uRadius: { value: 0.95 }, uPower: { value: 4.6 } },
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    this.quad = new FullScreenQuad(this.mat);
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false });
  }

  setSize(w, h) {
    this.rt.setSize(Math.max(2, Math.ceil(w / 2)), Math.max(2, Math.ceil(h / 2)));
  }

  /** Devolve a textura { r: oclusão, g: profundidade em metros }. */
  render(renderer, depth) {
    const cam = this.camera;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) / cam.zoom;
    const u = this.mat.uniforms;
    u.tDepth.value = depth;
    u.uTan.value.set(tan * cam.aspect, tan);
    u.uClip.value.set(cam.near, cam.far);
    u.uPx.value.set(1 / this.rt.width, 1 / this.rt.height);
    renderer.setRenderTarget(this.rt);
    this.quad.render(renderer);
    return this.rt.texture;
  }

  dispose() {
    this.rt.dispose();
    this.mat.dispose();
    this.quad.dispose();
  }
}
