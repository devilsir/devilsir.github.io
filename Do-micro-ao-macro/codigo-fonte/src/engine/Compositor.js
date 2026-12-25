import * as THREE from 'three';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { CinematicShader } from './shaders.js';

// Compõe cada quadro. Numa passagem de escala as duas cenas são desenhadas em
// camadas separadas que dividem a mesma profundidade: a que surge (ou some) é
// fundida inteira, como um filme, sem deixar ver o avesso dos objetos.
export class Compositor {
  constructor(renderer, scene, camera) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;

    this.profundidade = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    const opcoes = { type: THREE.HalfFloatType, depthTexture: this.profundidade };
    this.base = new THREE.WebGLRenderTarget(4, 4, opcoes);
    this.camada = new THREE.WebGLRenderTarget(4, 4, opcoes);

    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.6, 0.5, 0.62);

    this.fusao = new THREE.ShaderMaterial({
      uniforms: {
        tCamada: { value: this.camada.texture },
        uQuanto: { value: 0 },
        uFoco: { value: new THREE.Vector2(0.5, 0.5) },
        uAspecto: { value: 1 }
      },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform sampler2D tCamada;
        uniform float uQuanto;
        uniform vec2 uFoco;
        uniform float uAspecto;
        varying vec2 vUv;
        void main() {
          // A luz se espalha a partir do objeto de onde a câmera se afasta.
          vec2 d = (vUv - uFoco) * vec2(uAspecto, 1.0);
          float atraso = clamp(length(d) / 1.15, 0.0, 1.0) * 0.55;
          float m = clamp((uQuanto * 1.55 - atraso), 0.0, 1.0);
          m = m * m * (3.0 - 2.0 * m);
          gl_FragColor = texture2D(tCamada, vUv) * m;
        }
      `,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor
    });
    this.quadFusao = new FullScreenQuad(this.fusao);

    this.final = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.clone(CinematicShader.uniforms),
      vertexShader: CinematicShader.vertexShader,
      fragmentShader: CinematicShader.fragmentShader,
      depthTest: false,
      depthWrite: false
    });
    this.final.uniforms.tDiffuse.value = this.base.texture;
    this.quadFinal = new FullScreenQuad(this.final);
    renderer.autoClear = false;
    renderer.setClearColor(0x000000, 0);
  }

  setSize(w, h) {
    this.base.setSize(w, h);
    this.camada.setSize(w, h);
    this.bloom.setSize(Math.round(w / 2), Math.round(h / 2));
    this.final.uniforms.uTexel.value.set(1 / w, 1 / h);
    this.fusao.uniforms.uAspecto.value = w / h;
  }

  // base e camada são grupos; ambiente são os objetos que só entram na base.
  render(base, camada, quanto, ambiente) {
    const r = this.renderer;
    const visiveis = ambiente.map(o => o.visible);
    base.visible = true;
    if (camada) camada.visible = false;
    r.setRenderTarget(this.base);
    r.clear(true, true, false);
    r.render(this.scene, this.camera);

    if (camada && quanto > 0.002) {
      base.visible = false;
      camada.visible = true;
      ambiente.forEach(o => { o.visible = false; });
      r.setRenderTarget(this.camada);
      r.clear(true, false, false);
      r.render(this.scene, this.camera);
      ambiente.forEach((o, i) => { o.visible = visiveis[i]; });

      this.fusao.uniforms.uQuanto.value = quanto;
      r.setRenderTarget(this.base);
      this.quadFusao.render(r);
      camada.visible = false;
    }
    base.visible = false;

    this.bloom.render(r, null, this.base, 0, false);
    r.setRenderTarget(null);
    this.quadFinal.render(r);
  }
}
