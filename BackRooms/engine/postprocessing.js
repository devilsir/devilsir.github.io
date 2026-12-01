// =============================================================================
// engine/postprocessing.js — Pipeline de pós-processamento:
//   RenderPass (HDR, HalfFloat) → UnrealBloomPass (só qualidade alta)
//   → OutputPass (ACES Filmic + conversão sRGB) → ShaderPass "Found Footage"
//   (vinheta, granulação, aberração cromática, VHS e interferência).
// =============================================================================
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/** Shader final aplicado sobre a imagem já tonemapeada (espaço de exibição). */
export const FoundFootageShader = {
  name: 'FoundFootageShader',
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uVHS: { value: 1 }, // 0..1 (transição suave ao alternar com V)
    uInterference: { value: 0 }, // proximidade da entidade
    uGrain: { value: 0.045 },
    uVignette: { value: 0.75 },
    uDamage: { value: 0 }, // flash vermelho do game over
    uWhite: { value: 0 }, // clarão branco da fuga
    uFade: { value: 0 }, // fade para preto
    uGlitch: { value: 0 }, // distorção forte de noclip / tropeço
    uSanity: { value: 0 }, // 0..1 efeitos de sanidade baixa (ondulação, dessaturação)
    uGrade: { value: new THREE.Vector3(1, 1, 1) }, // gradação de cor por bioma
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec2 uResolution;
    uniform float uVHS;
    uniform float uInterference;
    uniform float uGrain;
    uniform float uVignette;
    uniform float uDamage;
    uniform float uWhite;
    uniform float uFade;
    uniform float uGlitch;
    uniform float uSanity;
    uniform vec3 uGrade;
    varying vec2 vUv;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

    void main() {
      vec2 uv = vUv;
      float t = uTime;

      // ---- Glitch de noclip: distorção de lente pulsante + blocos ----------
      if (uGlitch > 0.001) {
        vec2 c = uv - 0.5;
        float k = uGlitch * (0.35 * sin(t * 23.0) + 0.25);
        uv = 0.5 + c * (1.0 + k * dot(c, c) * 2.0);
        float gb = hash(vec2(floor(uv.y * 18.0), floor(t * 25.0)));
        uv.x += step(1.0 - 0.5 * uGlitch, gb) * (gb - 0.5) * 0.25 * uGlitch;
        uv.y += step(0.97, hash(vec2(floor(t * 30.0), 3.0))) * 0.05 * uGlitch;
      }
      // ---- Sanidade baixa: a sala "respira" e ondula --------------------------
      if (uSanity > 0.001) {
        uv = 0.5 + (uv - 0.5) * (1.0 - 0.012 * uSanity * (0.5 + 0.5 * sin(t * 0.9)));
        uv.x += sin(uv.y * 18.0 + t * 1.7) * 0.0035 * uSanity;
        uv.y += cos(uv.x * 14.0 + t * 1.3) * 0.0025 * uSanity;
      }

      // ---- Instabilidade de tracking (VHS) ---------------------------------
      float line = floor(uv.y * uResolution.y * 0.5);
      float lineRnd = hash(vec2(line, floor(t * 24.0)));
      float wobble = (sin(uv.y * 14.0 + t * 1.7) * 0.0007 + (lineRnd - 0.5) * 0.0011) * uVHS;

      // faixa de tracking rolando pela tela
      float bandY = 1.0 - fract(t * 0.043);
      float band = 1.0 - smoothstep(0.0, 0.035, abs(uv.y - bandY));
      float tear = band * (lineRnd - 0.5) * 0.025 * uVHS;

      // borda inferior "mastigada" típica de fita
      float bottomNoise = (1.0 - smoothstep(0.0, 0.025, uv.y)) * (lineRnd - 0.5) * 0.03 * uVHS;

      // ---- Interferência da entidade: blocos horizontais deslocados --------
      float blk = hash(vec2(floor(uv.y * 26.0), floor(t * 14.0)));
      float shift = step(1.0 - 0.45 * uInterference, blk) * (hash(vec2(blk, floor(t * 30.0))) - 0.5) * 0.09 * uInterference;
      uv.x += wobble + tear + bottomNoise + shift;

      // ---- Aberração cromática radial (+ deslocamento horizontal no VHS) ---
      vec2 dir = uv - 0.5;
      float ca = 0.0011 + 0.0028 * uVHS + 0.014 * uInterference + 0.03 * uGlitch + 0.004 * uSanity;
      vec2 off = dir * ca * 2.0 + vec2(ca * 0.7 * uVHS, 0.0);
      vec3 col;
      col.r = texture2D(tDiffuse, uv + off).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - off).b;

      // ---- Look VHS: vazamento de croma, saturação reduzida, scanlines -----
      if (uVHS > 0.001) {
        vec2 px = vec2(1.0 / uResolution.x, 0.0);
        vec3 blur = texture2D(tDiffuse, uv + px * 3.0).rgb
                  + texture2D(tDiffuse, uv - px * 3.0).rgb
                  + texture2D(tDiffuse, uv + px * 7.0).rgb
                  + texture2D(tDiffuse, uv - px * 5.0).rgb;
        blur *= 0.25;
        float l = luma(col);
        vec3 chroma = blur - vec3(luma(blur));
        vec3 vhs = vec3(l) + chroma * 0.8;
        vhs *= vec3(1.04, 1.0, 0.9);                                  // fita amarelada
        vhs = mix(vhs, smoothstep(0.02, 1.02, vhs), 0.5);             // contraste levemente esmagado
        float scan = 0.9 + 0.1 * sin(vUv.y * uResolution.y * 1.5708);
        vhs *= scan;
        vhs += band * 0.09 * hash(uv * 400.0 + t);                    // ruído na faixa de tracking
        col = mix(col, vhs, uVHS);
      }

      // ---- Estática da interferência ---------------------------------------
      float n = hash(vUv * uResolution + fract(t * 61.0) * 100.0);
      float flick = 0.65 + 0.35 * sin(t * 45.0 + vUv.y * 320.0);
      col = mix(col, vec3(n), uInterference * 0.3 * flick);
      // linhas brancas esporádicas
      float spark = step(0.996 - 0.01 * uInterference, hash(vec2(floor(vUv.y * 180.0), floor(t * 20.0))));
      col += spark * (uInterference * 0.6 + uVHS * 0.08) * n;

      // ---- Granulação de filme ----------------------------------------------
      float g = hash(vUv * uResolution * 0.73 + fract(t * 37.0) * 311.0) - 0.5;
      col += g * (uGrain + 0.035 * uVHS + 0.06 * uInterference);

      // ---- Vinheta ----------------------------------------------------------
      float vig = smoothstep(0.95, 0.28, length(dir * vec2(1.0, 0.82)));
      col *= mix(1.0, vig, uVignette + 0.25 * uInterference + uSanity * (0.3 + 0.2 * sin(t * 2.2)));

      // ---- Gradação do bioma e sanidade ----------------------------------------
      col *= uGrade;
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col, vec3(lum) * vec3(1.05, 0.95, 0.9), uSanity * 0.55);
      col = mix(col, 1.0 - col, step(0.985, hash(vec2(floor(t * 20.0), 7.0))) * uGlitch);

      // ---- Eventos de tela --------------------------------------------------
      col = mix(col, vec3(col.r * 1.3 + 0.3, col.g * 0.12, col.b * 0.12), uDamage);
      col = mix(col, vec3(1.0, 0.98, 0.92), uWhite);
      col *= 1.0 - uFade;

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};

/**
 * Cria o compositor.
 * @param {THREE.WebGLRenderer} renderer
 * @param {THREE.Scene} scene
 * @param {THREE.Camera} camera
 * @param {{bloom:boolean, msaa:number}} quality
 */
export function createPostFX(renderer, scene, camera, quality) {
  const size = renderer.getSize(new THREE.Vector2());
  const pr = renderer.getPixelRatio();
  const target = new THREE.WebGLRenderTarget(size.x * pr, size.y * pr, {
    type: THREE.HalfFloatType,
    samples: quality.msaa,
  });
  const composer = new EffectComposer(renderer, target);
  composer.setPixelRatio(pr);
  composer.setSize(size.x, size.y);

  composer.addPass(new RenderPass(scene, camera));

  let bloom = null;
  if (quality.bloom) {
    // limiar alto: só as luminárias HDR, a placa EXIT e os olhos "estouram"
    bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.32, 0.5, 1.05);
    composer.addPass(bloom);
  }

  composer.addPass(new OutputPass()); // ACES + sRGB (usa renderer.toneMapping/Exposure)

  const ff = new ShaderPass(FoundFootageShader);
  composer.addPass(ff);
  const u = ff.uniforms;
  u.uResolution.value.set(size.x * pr, size.y * pr);

  let vhsTarget = 1;

  return {
    composer,
    bloom,
    uniforms: u,
    get vhsEnabled() {
      return vhsTarget > 0.05;
    },
    /** on: true/false ou intensidade 0..1 (câmera ligada sem gravar = leve). */
    setVHS(on) {
      vhsTarget = typeof on === 'number' ? on : on ? 1 : 0;
    },
    setSize(w, h) {
      composer.setSize(w, h);
      const p = renderer.getPixelRatio();
      u.uResolution.value.set(w * p, h * p);
    },
    render(dt, time) {
      u.uTime.value = time;
      // transição suave do filtro VHS
      u.uVHS.value += (vhsTarget - u.uVHS.value) * Math.min(1, dt * 6);
      composer.render(dt);
    },
    dispose() {
      composer.dispose();
      target.dispose();
      if (bloom) bloom.dispose();
      ff.dispose?.();
    },
  };
}
