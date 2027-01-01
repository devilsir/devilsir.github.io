// Pós-processamento: brilho (bloom), oclusão ambiente em espaço de tela e reflexo planar do piso.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { U } from './materiais.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
/** SSAO em meia resolução a partir da profundidade, seguido de composição com desfoque que respeita bordas */
class Oclusao extends Pass {
  constructor(camera, am) {
    super(); this.camera = camera; this.rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: THREE.LinearFilter });
    this.calc = new THREE.ShaderMaterial({ defines: { AM: am }, uniforms: { tD: { value: null }, uP: { value: new THREE.Matrix4() }, uI: { value: new THREE.Matrix4() }, uT: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: `
      uniform sampler2D tD; uniform mat4 uP, uI; uniform vec2 uT; varying vec2 vUv;
      vec3 pos(vec2 u){ vec4 p = uI * vec4(vec3(u, textureLod(tD, u, 0.).x) * 2. - 1., 1.); return p.xyz / p.w; }
      void main(){ vec3 p = pos(vUv); if (-p.z > 150.) { gl_FragColor = vec4(1.); return; }
        vec3 dx1 = pos(vUv + vec2(uT.x, 0.)) - p, dx2 = p - pos(vUv - vec2(uT.x, 0.)), dy1 = pos(vUv + vec2(0., uT.y)) - p, dy2 = p - pos(vUv - vec2(0., uT.y));
        vec3 n = normalize(cross(abs(dx1.z) < abs(dx2.z) ? dx1 : dx2, abs(dy1.z) < abs(dy2.z) ? dy1 : dy2));
        float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, R = .55, o = 0.; float esc = R * uP[1][1] * .5 / -p.z;
        for (int i = 0; i < AM; i++) { float k = (float(i) + .5) / float(AM), a = g + float(i) * 2.39996; vec2 u = vUv + vec2(cos(a) * uP[0][0] / uP[1][1], sin(a)) * sqrt(k) * esc; vec3 v = pos(u) - p; float d2 = dot(v, v); o += max(0., dot(v, n) - .02 - -p.z * .0006) / (d2 + .02) * smoothstep(R * R * 1.6, 0., d2); }
        gl_FragColor = vec4(vec3(pow(clamp(1. - o * .62 / float(AM), 0., 1.), 1.5)), 1.); }` });
    this.junta = new THREE.ShaderMaterial({ uniforms: { tC: { value: null }, tA: { value: this.rt.texture }, tD: { value: null }, uT: { value: new THREE.Vector2() }, uNF: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: `
      uniform sampler2D tC, tA, tD; uniform vec2 uT, uNF; varying vec2 vUv; float lin(vec2 u){ float z = textureLod(tD, u, 0.).x; return uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)); }
      void main(){ float z = lin(vUv), s = 0., w = 0.; for (int i = -2; i < 2; i++) for (int j = -2; j < 2; j++) { vec2 u = vUv + (vec2(float(i), float(j)) + .5) * uT; float k = 1. / (.02 + abs(lin(u) - z)); s += textureLod(tA, u, 0.).r * k; w += k; }
        vec4 c = texture2D(tC, vUv); float ao = mix(s / w, 1., smoothstep(1.2, 3., dot(c.rgb, vec3(.333)))); gl_FragColor = vec4(c.rgb * ao, c.a); }` });
    this.q = new FullScreenQuad();
  }
  setSize(w, h) { this.rt.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.calc.uniforms.uT.value.set(2 / w, 2 / h); this.junta.uniforms.uT.value.set(2 / w, 2 / h); }
  render(r, saida, entrada) {
    const c = this.calc.uniforms, j = this.junta.uniforms; c.tD.value = j.tD.value = entrada.depthTexture; c.uP.value.copy(this.camera.projectionMatrix); c.uI.value.copy(this.camera.projectionMatrixInverse); j.uNF.value.set(this.camera.near, this.camera.far); j.tC.value = entrada.texture;
    this.q.material = this.calc; r.setRenderTarget(this.rt); this.q.render(r); this.q.material = this.junta; r.setRenderTarget(this.renderToScreen ? null : saida); this.q.render(r);
  }
  dispose() { this.rt.dispose(); this.calc.dispose(); this.junta.dispose(); this.q.dispose(); }
}

/** Monta a cadeia para uma qualidade; devolve null quando ela não usa pós-processamento */
export function criarPos(renderer, scene, camera, Q) {
  if (!Q.bloom) return null; const s = renderer.getDrawingBufferSize(new THREE.Vector2()), rt = new THREE.WebGLRenderTarget(s.x, s.y, { type: THREE.HalfFloatType, samples: Q.msaa }); if (Q.ao) rt.depthTexture = new THREE.DepthTexture(s.x, s.y, THREE.UnsignedIntType);
  const c = new EffectComposer(renderer, rt); c.addPass(new RenderPass(scene, camera)); if (Q.ao) c.addPass(new Oclusao(camera, Q.ao));
  const b = new UnrealBloomPass(new THREE.Vector2(256, 256), .34, .55, 1), tam = b.setSize.bind(b); if (Q.bloom < 1) b.setSize = (w, h) => tam(w * Q.bloom, h * Q.bloom); c.addPass(b); c.addPass(new OutputPass());
  return { render: () => c.render(), tamanho(w, h, px) { c.setPixelRatio(px); c.setSize(w, h); }, dispose() { for (const p of c.passes) p.dispose?.(); c.dispose(); rt.depthTexture?.dispose(); } };
}

/** Reflexo planar do piso: cena vista de baixo, com corte no plano y = 0 e mipmaps servindo de desfoque */
export function criarReflexo(renderer, scene) {
  const rt = new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cam = new THREE.PerspectiveCamera(), pl = new THREE.Plane(), v = new THREE.Vector4(), q = new THREE.Vector4(), dir = new THREE.Vector3(), alvo = new THREE.Vector3(), up = new THREE.Vector3();
  return {
    tamanho(w, h) { rt.setSize(Math.max(64, Math.round(w)), Math.max(64, Math.round(h))); },
    render(camera, esconder) {
      camera.updateMatrixWorld(); cam.position.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(dir); alvo.copy(cam.position).add(dir); cam.position.y *= -1; alvo.y *= -1; up.set(0, 1, 0).applyQuaternion(camera.quaternion); up.y *= -1; cam.up.copy(up); cam.lookAt(alvo); cam.near = camera.near; cam.far = camera.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix);
      U.uRefM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      pl.setComponents(0, 1, 0, -.004).applyMatrix4(cam.matrixWorldInverse); v.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const m = cam.projectionMatrix.elements; q.set((Math.sign(v.x) + m[8]) / m[0], (Math.sign(v.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]); v.multiplyScalar(2 / v.dot(q)); m[2] = v.x; m[6] = v.y; m[10] = v.z + 1; m[14] = v.w;
      const vis = esconder.map(o => o.visible), auto = renderer.shadowMap.autoUpdate; esconder.forEach(o => { o.visible = false; }); renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = auto; esconder.forEach((o, i) => { o.visible = vis[i]; }); U.tRef.value = rt.texture;
    },
    dispose() { rt.dispose(); },
  };
}
