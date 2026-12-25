// =============================================================================
// engine/postprocessing.js — Da cena à tela, com o mínimo de passes:
//   1. cena em HDR (HalfFloat, com MSAA na qualidade alta; é o único alvo com MSAA)
//   2. oclusão ambiente em meia resolução (engine/ao.js; só na alta)
//   3. brilho das lâmpadas: cadeia de reduções e ampliações (Bloom)
//   4. um passe final faz o resto de uma vez: oclusão, brilho, suavização de
//      bordas (FXAA quando não há MSAA), ACES, sRGB e o visual "Found Footage"
//      (vinheta, granulação, aberração cromática, VHS e interferência).
// Antes cada efeito era um passe inteiro num alvo com MSAA, e a placa resolvia as
// amostras de novo a cada um.
// =============================================================================
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { AmbientOcclusion } from './ao.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

/** Passe final. defines: AO, BLOOM, FXAA. */
export const FoundFootageShader = {
  name: 'FoundFootageShader',
  uniforms: {
    tDiffuse: { value: null },
    tAO: { value: null }, // r = oclusão, g = profundidade em metros
    tBloom: { value: null },
    uBloom: { value: 0.19 },
    uFog: { value: 0 },
    toneMappingExposure: { value: 1 },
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
    uFlash: { value: 1 }, // 0 = sem clarões, inversão de cor e pulsos fortes (Opções)
    uFilm: { value: 0 }, // película dos anos 30: sépia, riscos, quadro que dança (Nível 94)
  },
  vertexShader: VERT,
  fragmentShader: /* glsl */ `
    #include <tonemapping_pars_fragment>
    uniform sampler2D tDiffuse;
    uniform sampler2D tAO;
    uniform sampler2D tBloom;
    uniform float uBloom;
    uniform float uFog;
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
    uniform float uFlash;
    uniform float uFilm;
    varying vec2 vUv;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

    vec3 toScreen(vec3 c) { return sRGBTransferOETF(vec4(ACESFilmicToneMapping(c), 1.0)).rgb; }

    #ifdef FXAA
      vec3 sq(vec2 uv) { vec3 c = min(texture2D(tDiffuse, uv).rgb, vec3(40.0)); return c / (1.0 + luma(c)); }
      /** Suaviza a borda ao longo da direção dela (a versão curta do FXAA). */
      vec3 smoothEdge(vec2 uv) {
        vec2 px = 1.0 / uResolution;
        vec3 m = sq(uv);
        float lm = luma(m);
        float nw = luma(sq(uv + vec2(-0.5, -0.5) * px));
        float ne = luma(sq(uv + vec2(0.5, -0.5) * px));
        float sw = luma(sq(uv + vec2(-0.5, 0.5) * px));
        float se = luma(sq(uv + vec2(0.5, 0.5) * px));
        float lo = min(lm, min(min(nw, ne), min(sw, se)));
        float hi = max(lm, max(max(nw, ne), max(sw, se)));
        if (hi - lo < max(0.012, hi * 0.1)) return m / max(1.0 - lm, 0.02);
        vec2 d = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se));
        d = clamp(d / (min(abs(d.x), abs(d.y)) + (nw + ne + sw + se) * 0.03 + 0.002), -7.0, 7.0) * px;
        vec3 a = 0.5 * (sq(uv - d * 0.1667) + sq(uv + d * 0.1667));
        vec3 b = a * 0.5 + 0.25 * (sq(uv - d * 0.5) + sq(uv + d * 0.5));
        float lb = luma(b);
        vec3 r = lb < lo || lb > hi ? a : b;
        return r / max(1.0 - luma(r), 0.02);
      }
    #endif

    void main() {
      vec2 uv = vUv;
      float t = uTime;
      if (uFilm > 0.01) {
        // a película dança na janela do projetor, 12 vezes por segundo
        float q = floor(t * 12.0);
        uv += (vec2(hash(vec2(q, 1.0)), hash(vec2(q, 2.0))) - 0.5) * 0.0026 * uFilm;
      }

      // ---- Glitch de noclip: distorção de lente pulsante + blocos ----------
      if (uGlitch > 0.001) {
        vec2 c = uv - 0.5;
        float k = uGlitch * (0.35 * uFlash * sin(t * 23.0) + 0.25);
        uv = 0.5 + c * (1.0 + k * dot(c, c) * 2.0);
        float gb = hash(vec2(floor(uv.y * 18.0), floor(t * 25.0)));
        uv.x += step(1.0 - 0.5 * uGlitch, gb) * (gb - 0.5) * 0.25 * uGlitch * mix(0.2, 1.0, uFlash);
        uv.y += step(0.97, hash(vec2(floor(t * 30.0), 3.0))) * 0.05 * uGlitch * uFlash;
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

      // ---- Cena: oclusão nos cantos e brilho das lâmpadas -------------------
      #ifdef FXAA
        vec3 hdr = smoothEdge(uv);
      #else
        vec3 hdr = texture2D(tDiffuse, uv).rgb;
      #endif
      float ao = 1.0;
      #ifdef AO
        vec2 ap = 1.0 / uResolution;                  // 4 leituras lineares cobrem o ruído de 4×4
        vec2 a0 = texture2D(tAO, uv + ap * vec2(-1.0, -1.0) * 1.5).xy;
        vec2 a1 = texture2D(tAO, uv + ap * vec2(1.0, -1.0) * 1.5).xy;
        vec2 a2 = texture2D(tAO, uv + ap * vec2(-1.0, 1.0) * 1.5).xy;
        vec2 a3 = texture2D(tAO, uv + ap * vec2(1.0, 1.0) * 1.5).xy;
        float az = min(min(a0.y, a1.y), min(a2.y, a3.y));
        ao = (a0.x + a1.x + a2.x + a3.x) * 0.25;
        ao = mix(1.0, ao, exp(-uFog * uFog * az * az) * (1.0 - smoothstep(0.7, 1.5, max(hdr.r, max(hdr.g, hdr.b))))); // some na névoa e nas lâmpadas
      #endif
      vec3 lens = vec3(0.0);
      #ifdef BLOOM
        lens = texture2D(tBloom, uv).rgb * uBloom;
      #endif

      // ---- Aberração cromática radial (+ deslocamento horizontal no VHS) ---
      vec2 dir = uv - 0.5;
      float ca = 0.0011 + 0.0028 * uVHS + 0.014 * uInterference + 0.03 * uGlitch + 0.004 * uSanity;
      vec2 off = dir * ca * 2.0 + vec2(ca * 0.7 * uVHS, 0.0);
      vec3 col = toScreen(hdr * ao + lens);
      vec2 offPx = off * uResolution;
      if (dot(offPx, offPx) > 0.5) { // no meio da tela o desvio é menor que um pixel
        col.r = toScreen(texture2D(tDiffuse, uv + off).rgb * ao + lens).r;
        col.b = toScreen(texture2D(tDiffuse, uv - off).rgb * ao + lens).b;
      }

      // ---- Look VHS: vazamento de croma, saturação reduzida, scanlines -----
      if (uVHS > 0.001) {
        vec2 px = vec2(1.0 / uResolution.x, 0.0);
        vec3 blur = texture2D(tDiffuse, uv + px * 3.0).rgb
                  + texture2D(tDiffuse, uv - px * 3.0).rgb
                  + texture2D(tDiffuse, uv + px * 7.0).rgb
                  + texture2D(tDiffuse, uv - px * 5.0).rgb;
        blur = toScreen(min(blur * 0.25, vec3(8.0)) * ao + lens);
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
      float flick = 0.65 + 0.35 * uFlash * sin(t * 45.0 + vUv.y * 320.0);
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
      if (uFilm > 0.01) {
        float q = floor(t * 12.0);
        vec3 sep = vec3(1.09, 1.0, 0.82) * smoothstep(0.02, 0.95, lum);
        sep *= 0.94 + 0.09 * hash(vec2(q, 5.0));
        float sx = hash(vec2(q, 9.0));
        sep += (1.0 - smoothstep(0.0, 0.0016, abs(vUv.x - sx))) * 0.22 * step(0.45, hash(vec2(floor(t * 3.0), 4.0)));
        vec2 sp = vec2(hash(vec2(q, 21.0)), hash(vec2(q, 22.0)));
        sep -= (1.0 - smoothstep(0.004, 0.009, length((vUv - sp) * vec2(1.7, 1.0)))) * 0.5;
        sep += (hash(vUv * uResolution * 0.6 + q) - 0.5) * 0.07;
        sep *= smoothstep(1.02, 0.42, length((vUv - 0.5) * vec2(1.05, 1.15)));
        col = mix(col, sep, uFilm);
      }
      col = mix(col, 1.0 - col, step(0.985, hash(vec2(floor(t * 20.0), 7.0))) * uGlitch * uFlash);

      // ---- Eventos de tela --------------------------------------------------
      col = mix(col, vec3(col.r * 1.3 + 0.3, col.g * 0.12, col.b * 0.12), uDamage);
      col = mix(col, vec3(1.0, 0.98, 0.92), uWhite * mix(0.4, 1.0, uFlash));
      col *= 1.0 - uFade;

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};

const quadMat = (uniforms, fragmentShader, extra = {}) =>
  new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, ...extra });

/** Brilho: 5 reduções (a primeira separa o que é lâmpada) e a volta, somando. */
class Bloom {
  constructor(levels = 5) {
    this.rts = Array.from({ length: levels }, () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));
    const u = () => ({ t: { value: null }, px: { value: new THREE.Vector2() } });
    const head = 'varying vec2 vUv; uniform sampler2D t; uniform vec2 px;\n';
    const down = `vec3 c = texture2D(t, vUv).rgb * 4.0;
      c += texture2D(t, vUv + px * vec2(-1.0, -1.0)).rgb + texture2D(t, vUv + px * vec2(1.0, -1.0)).rgb + texture2D(t, vUv + px * vec2(-1.0, 1.0)).rgb + texture2D(t, vUv + px).rgb;
      c *= 0.125;`;
    // limiar alto: só as luminárias HDR, a placa EXIT e os olhos "estouram"
    this.first = quadMat(u(), `${head}void main(){ ${down} c = min(c, vec3(14.0)); float l = dot(c, vec3(0.299, 0.587, 0.114)); gl_FragColor = vec4(c * smoothstep(0.92, 1.3, l), 1.0); }`);
    this.down = quadMat(u(), `${head}void main(){ ${down} gl_FragColor = vec4(c, 1.0); }`);
    this.up = quadMat(u(), `${head}void main(){
      vec3 c = texture2D(t, vUv + px * vec2(-2.0, 0.0)).rgb + texture2D(t, vUv + px * vec2(2.0, 0.0)).rgb + texture2D(t, vUv + px * vec2(0.0, -2.0)).rgb + texture2D(t, vUv + px * vec2(0.0, 2.0)).rgb;
      c += 2.0 * (texture2D(t, vUv + px * vec2(-1.0, 1.0)).rgb + texture2D(t, vUv + px).rgb + texture2D(t, vUv + px * vec2(1.0, -1.0)).rgb + texture2D(t, vUv - px).rgb);
      gl_FragColor = vec4(c / 12.0, 1.0); }`, { blending: THREE.AdditiveBlending, transparent: true });
    this.quad = new FullScreenQuad(this.first);
  }

  setSize(w, h) {
    this.rts.forEach((r, i) => r.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
  }

  _pass(renderer, mat, from, w, h, to) {
    mat.uniforms.t.value = from;
    mat.uniforms.px.value.set(0.5 / w, 0.5 / h);
    this.quad.material = mat;
    renderer.setRenderTarget(to);
    this.quad.render(renderer);
  }

  /** Devolve a textura do brilho (meia resolução). */
  render(renderer, src) {
    const { rts } = this;
    let from = src;
    rts.forEach((r, i) => {
      this._pass(renderer, i ? this.down : this.first, from.texture, r.width, r.height, r);
      from = r;
    });
    const clear = renderer.autoClear;
    renderer.autoClear = false;
    for (let i = rts.length - 1; i > 0; i--) this._pass(renderer, this.up, rts[i].texture, rts[i].width, rts[i].height, rts[i - 1]);
    renderer.autoClear = clear;
    return rts[0].texture;
  }

  dispose() {
    this.rts.forEach((r) => r.dispose());
    for (const m of [this.first, this.down, this.up]) m.dispose();
    this.quad.dispose();
  }
}

/**
 * Cria o pós-processamento.
 * @param {THREE.WebGLRenderer} renderer
 * @param {THREE.Scene} scene
 * @param {THREE.Camera} camera
 * @param {{bloom:boolean, ao:boolean, msaa:number, fxaa?:boolean}} quality
 */
export function createPostFX(renderer, scene, camera, quality) {
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: quality.msaa, depthTexture: quality.ao ? new THREE.DepthTexture(4, 4) : null });
  const ao = quality.ao ? new AmbientOcclusion(camera) : null;
  const bloom = quality.bloom ? new Bloom() : null;
  const defines = {};
  if (ao) defines.AO = 1;
  if (bloom) defines.BLOOM = 1;
  if (quality.fxaa) defines.FXAA = 1;
  const u = THREE.UniformsUtils.clone(FoundFootageShader.uniforms);
  const final = quadMat(u, FoundFootageShader.fragmentShader, { defines });
  const quad = new FullScreenQuad(final);
  let vhsTarget = 1;

  const fx = {
    ao,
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
      const p = renderer.getPixelRatio();
      const W = Math.max(2, Math.floor(w * p));
      const H = Math.max(2, Math.floor(h * p));
      target.setSize(W, H);
      ao?.setSize(W, H);
      bloom?.setSize(W, H);
      u.uResolution.value.set(W, H);
    },
    render(dt, time) {
      u.uTime.value = time;
      // transição suave do filtro VHS
      u.uVHS.value += (vhsTarget - u.uVHS.value) * Math.min(1, dt * 6);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      u.tDiffuse.value = target.texture;
      if (ao) u.tAO.value = ao.render(renderer, target.depthTexture);
      if (bloom) u.tBloom.value = bloom.render(renderer, target);
      u.uFog.value = scene.fog?.density || 0;
      u.toneMappingExposure.value = renderer.toneMappingExposure;
      renderer.setRenderTarget(null);
      quad.render(renderer);
    },
    dispose() {
      target.depthTexture?.dispose();
      target.dispose();
      bloom?.dispose();
      ao?.dispose();
      final.dispose();
      quad.dispose();
    },
  };
  const size = renderer.getSize(new THREE.Vector2());
  fx.setSize(size.x, size.y);
  return fx;
}
