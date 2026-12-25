import * as THREE from 'three';

export const GLSL_NOISE = /* glsl */ `
float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float vnoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.05 + vec3(1.7, 9.2, 3.4);
    a *= 0.5;
  }
  return v;
}
`;

// 1. Quark & Nucleon glowing veined plasma material
export function createPlasmaMaterial(coreHex, rimHex, veinHex, seed = 0) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uOpacity: { value: 1 },
      uSeed: { value: seed },
      uCore: { value: new THREE.Color(coreHex) },
      uRim: { value: new THREE.Color(rimHex) },
      uVein: { value: new THREE.Color(veinHex) }
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uSeed;
      uniform float uPulse;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      ${GLSL_NOISE}
      void main() {
        vPos = position;
        float n = fbm(position * 2.4 + vec3(uTime * 0.55 + uSeed, -uTime * 0.4, uSeed));
        float disp = (n - 0.5) * 0.065 + uPulse * 0.06 * sin(uTime * 12.0 + length(position) * 4.0);
        vec3 displaced = position + normal * disp;
        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uSeed;
      uniform float uPulse;
      uniform float uOpacity;
      uniform vec3 uCore;
      uniform vec3 uRim;
      uniform vec3 uVein;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      ${GLSL_NOISE}
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 2.3);

        vec3 p = vPos * 2.6 + vec3(uTime * 0.45 + uSeed, uTime * 0.25, -uTime * 0.35);
        float n1 = fbm(p);
        float n2 = fbm(p * 1.9 + vec3(n1 * 2.1));
        float crista = 1.0 - clamp(abs(n2 - 0.47) * 7.5, 0.0, 1.0);
        float veins = crista * crista * (0.55 + n1);
        float relevo = 0.45 + 0.75 * clamp(dot(N, normalize(vec3(0.45, 0.6, 0.65))), 0.0, 1.0);

        vec3 col = uCore * (0.35 + n1 * 0.9) * relevo + uVein * veins * 0.4;
        col += uRim * fresnel * 0.85;
        col += vec3(1.0, 0.92, 0.82) * uPulse * (0.45 + fresnel * 0.85);
        gl_FragColor = vec4(col, uOpacity);
      }
    `,
    transparent: false,
    depthWrite: true
  });
  mat.userData.solidShader = true;
  return mat;
}

// 1b. Volumetric 3D BackSide Corona Halo Shader (never clips/slices spheres at any zoom!)
export function createBacksideCoronaMaterial(colorHex = '#ff8c42', power = 3.2, intensity = 0.9) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uOpacity: { value: 1 },
      uColor: { value: new THREE.Color(colorHex) },
      uPower: { value: power },
      uIntensity: { value: intensity }
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uPulse;
      uniform float uOpacity;
      uniform vec3 uColor;
      uniform float uPower;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        // BackSide normal faces away from viewer -> dot(N, V) is negative at center, 0 at silhouette rim
        float centerFactor = clamp(-dot(N, V), 0.0, 1.0);
        float glow = pow(centerFactor, uPower * 1.9) * (uIntensity + uPulse * 0.6) * 0.8;
        gl_FragColor = vec4(uColor * (1.2 + uPulse * 0.5), glow * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide
  });
}

// 2. Flowing additive gluon flux filament material with live organic wave undulation!
export function createGluonMaterial(colorA, colorB) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uOpacity: { value: 1 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) }
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPulse;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        float endPin = sin(uv.x * 3.14159265);
        vec3 p = position;
        p.x += sin(uv.x * 10.0 - uTime * 3.6) * 0.085 * endPin * (1.0 + uPulse);
        p.y += cos(uv.x * 12.0 + uTime * 3.1) * 0.085 * endPin * (1.0 + uPulse);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uPulse;
      uniform float uOpacity;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float core = pow(max(dot(N, V), 0.0), 1.4);
        float flow1 = sin(vUv.x * 26.0 - uTime * 6.0) * 0.5 + 0.5;
        float flow2 = sin(vUv.x * 13.0 + uTime * 3.8) * 0.5 + 0.5;
        float energy = 0.45 + 0.55 * (flow1 * 0.65 + flow2 * 0.35);
        float edgeFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
        vec3 col = mix(uColorA, uColorB, flow2) * (1.15 + uPulse * 1.3);
        float alpha = (0.35 + core * 0.65) * energy * edgeFade * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
}

// 3. Silky Fresnel membrane / quantum orbital shell material
export function createFresnelShellMaterial(colorHex, rimHex, power = 2.6, baseAlpha = 0.14) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uOpacity: { value: 1 },
      uColor: { value: new THREE.Color(colorHex) },
      uRim: { value: new THREE.Color(rimHex) },
      uPower: { value: power },
      uBaseAlpha: { value: baseAlpha }
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      void main() {
        vPos = position;
        float ripple = sin(position.x * 3.0 + uTime * 1.4) * cos(position.y * 3.0 - uTime * 1.1) * 0.03;
        vec3 p = position + normal * ripple;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uPulse;
      uniform float uOpacity;
      uniform vec3 uColor;
      uniform vec3 uRim;
      uniform float uPower;
      uniform float uBaseAlpha;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), uPower);
        vec3 col = mix(uColor, uRim, fresnel) + vec3(0.4, 0.85, 1.0) * uPulse * 0.55;
        float alpha = clamp(uBaseAlpha + fresnel * 0.72, 0.0, 0.92) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
}

// 4. Terra: relevo, oceano espelhado, nuvens com sombra, crepúsculo e cidades à noite
export function createEarthShaderMaterial(terra, lightDir, detalhe = 0) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDia: { value: terra.dia },
      uAux: { value: terra.aux },
      uNuvens: { value: 0 },
      uDetalhe: { value: detalhe },
      uLightDir: { value: lightDir.clone().normalize() }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vLeste;
      varying vec3 vV;
      varying vec3 vPos;
      void main() {
        vUv = uv;
        vPos = normalize(position);
        vec4 w = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vLeste = mat3(modelMatrix) * vec3(position.z, 0.0, -position.x);
        vV = cameraPosition - w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uDia, uAux;
      uniform float uNuvens, uDetalhe;
      uniform vec3 uLightDir;
      varying vec2 vUv;
      varying vec3 vN, vLeste, vV, vPos;
      ${GLSL_NOISE}
      void main() {
        vec3 N = normalize(vN);
        vec3 E = normalize(vLeste + vec3(1e-5, 0.0, 0.0));
        vec3 P = cross(N, E);
        vec3 V = normalize(vV);
        vec3 L = uLightDir;
        vec4 dia = texture2D(uDia, vUv);
        vec4 aux = texture2D(uAux, vUv);
        float hx = texture2D(uAux, vUv + vec2(0.0007, 0.0)).r - aux.r;
        float hy = texture2D(uAux, vUv + vec2(0.0, 0.0014)).r - aux.r;
        vec3 R = normalize(N - (E * hx + P * hy) * 1.7);

        float sol = dot(N, L);
        float claro = smoothstep(-0.12, 0.22, sol);
        vec2 uvN = vec2(vUv.x + uNuvens, vUv.y);
        float nuvem = texture2D(uAux, uvN).b;
        float sombra = texture2D(uAux, uvN + vec2(0.0028, 0.0016)).b;
        if (uDetalhe > 0.0) {
          float fino = vnoise(vPos * 130.0) * 0.6 + vnoise(vPos * 310.0) * 0.4;
          nuvem = clamp(nuvem + (fino - 0.5) * uDetalhe * smoothstep(0.02, 0.5, nuvem), 0.0, 1.0);
          dia.rgb *= 0.8 + fino * 0.4;
        }

        vec3 cor = dia.rgb * (0.03 + max(dot(R, L), 0.0) * 1.75 * claro) * (1.0 - sombra * 0.5);
        vec3 H = normalize(L + V);
        float nh = max(dot(N, H), 0.0);
        float espelho = (pow(nh, 160.0) * 1.1 + pow(nh, 22.0) * 0.12) * dia.a * claro * (1.0 - nuvem);
        cor += vec3(1.0, 0.86, 0.66) * espelho;
        cor = mix(cor, vec3(0.92, 0.95, 1.0) * (0.02 + max(sol + 0.08, 0.0) * 1.05), nuvem * 0.9);

        // Luz rasante: laranja só na faixa do crepúsculo
        float faixa = exp(-(sol - 0.03) * (sol - 0.03) * 90.0);
        cor *= mix(vec3(1.0), vec3(1.5, 0.72, 0.42), faixa * 0.75);
        cor += vec3(1.0, 0.62, 0.26) * aux.g * (1.0 - claro) * (1.0 - nuvem * 0.75) * 1.7;

        float borda = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 3.0);
        cor += mix(vec3(0.02, 0.05, 0.12), vec3(0.16, 0.42, 0.95), claro) * borda * 0.85;
        gl_FragColor = vec4(cor, 1.0);
      }
    `
  });
}

// 4b. Animated Reflective Alpine Lake Water Shader (for Vale & Cordilheira!)
export function createWaterShaderMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1.0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vViewDir;
      ${GLSL_NOISE}
      void main() {
        vec2 p = vWorldPos.xz * 0.85;
        float w1 = vnoise(vec3(p * 2.2, uTime * 0.45));
        float w2 = vnoise(vec3(p * 4.5 + vec2(3.1, -1.7), -uTime * 0.62));
        vec3 N = normalize(vec3((w1 - 0.5) * 0.22 + (w2 - 0.5) * 0.14, 1.0, (w2 - 0.5) * 0.22));
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(vec3(0.6, 0.45, -0.65));

        float fresnel = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 3.0);
        float distCenter = length(vUv - 0.5) * 2.0;

        vec3 deepCol = vec3(0.008, 0.04, 0.085);
        vec3 shallowCol = vec3(0.02, 0.12, 0.16);
        vec3 skyRefl = vec3(0.16, 0.27, 0.45);
        vec3 base = mix(deepCol, shallowCol, smoothstep(0.45, 0.96, distCenter));
        vec3 col = mix(base, skyRefl, fresnel * 0.78);

        vec3 H = normalize(L + V);
        float glint = pow(max(dot(N, H), 0.0), 90.0);
        col += vec3(1.0, 0.88, 0.68) * glint * 1.15;

        gl_FragColor = vec4(col, 0.92 * uOpacity);
      }
    `,
    transparent: true
  });
}

// 5. Atmosfera: véu que nasce na borda do planeta e se apaga para fora e para a noite
export function createAtmosphereMaterial(razao, lightDir, colorHex = '#5aa8ff') {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uCorte: { value: Math.sqrt(1 - razao * razao) },
      uLightDir: { value: lightDir.clone().normalize() }
    },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vN = mat3(modelMatrix) * normal;
        vV = cameraPosition - w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uLightDir;
      uniform float uCorte;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec3 N = normalize(vN);
        float altura = clamp(-dot(N, normalize(vV)) / uCorte, 0.0, 1.0);
        float sol = dot(N, uLightDir);
        float claro = smoothstep(-0.35, 0.45, sol);
        vec3 cor = mix(vec3(1.0, 0.42, 0.16), uColor, smoothstep(-0.12, 0.3, sol));
        gl_FragColor = vec4(cor * 1.25, altura * altura * altura * claro * 0.9);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide
  });
}

// 6. Photorealistic Shimmering 3D Aurora Borealis Curtain Shader
// Authentic magnetic-field-aligned vertical rays + bright emerald-green lower edge (557.7nm)
// rising through turquoise into ethereal violet-magenta upper tips (630nm)!
export function createAuroraMaterial(phaseOffset = 0.0) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1.0 },
      uPhase: { value: phaseOffset }
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPhase;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float sway = sin(uv.x * 11.0 + uTime * 0.65 + uPhase) * 0.42
                   + cos(uv.x * 21.0 - uTime * 0.45 + uPhase * 1.7) * 0.2;
        float heightFactor = smoothstep(0.0, 0.85, uv.y);
        p.z += sway * (0.45 + heightFactor * 0.75);
        p.x += cos(uv.x * 7.0 + uTime * 0.35 + uPhase) * 0.18 * heightFactor;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      uniform float uPhase;
      varying vec2 vUv;
      ${GLSL_NOISE}
      float raios(vec3 p) { return vnoise(p) * 0.6 + vnoise(p * 2.05 + 3.1) * 0.34; }
      void main() {
        // High-frequency vertical magnetic-field rays shimmering laterally along the curtain!
        float xCoord = vUv.x * 26.0 + uPhase * 3.1;
        float fineRays = raios(vec3(xCoord + uTime * 0.18, vUv.y * 0.8, uTime * 0.24));
        float sharpStreaks = pow(smoothstep(0.28, 0.86, raios(vec3(xCoord * 2.4 - uTime * 0.32, vUv.y * 0.45, uTime * 0.18))), 1.75);
        float driftWaves = 0.55 + 0.45 * sin(vUv.x * 38.0 + uTime * 1.35 + fineRays * 6.0);

        // Iconic sharp glowing lower ionization edge fading upward into tall flame rays!
        float bottomEdge = smoothstep(0.0, 0.14, vUv.y);
        float topFade = pow(max(0.0, 1.0 - vUv.y), 1.45);
        float rayReach = smoothstep(0.98, 0.18, vUv.y - sharpStreaks * 0.35);
        float hMask = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);

        // Authentic atmospheric emission altitude spectrum:
        // Intense neon emerald green (557.7nm O) at bottom -> electric cyan -> royal violet -> magenta tips (630nm O/N2)
        vec3 colBottom = vec3(0.14, 1.0, 0.52);
        vec3 colMid = vec3(0.12, 0.86, 0.96);
        vec3 colUpper = vec3(0.58, 0.28, 1.0);
        vec3 colTop = vec3(0.95, 0.22, 0.62);

        vec3 col = mix(colBottom, colMid, smoothstep(0.14, 0.45, vUv.y));
        col = mix(col, colUpper, smoothstep(0.42, 0.74, vUv.y));
        col = mix(col, colTop, smoothstep(0.7, 0.96, vUv.y));

        // Brighten the crisp lower ribbon lip
        float lowerLip = exp(-(vUv.y - 0.15) * (vUv.y - 0.15) * 121.0) * 0.85;
        float intensity = (0.35 * fineRays + 0.85 * sharpStreaks) * driftWaves + lowerLip;

        float alpha = clamp(intensity * bottomEdge * topFade * rayReach * hMask * 0.88, 0.0, 0.92) * uOpacity;
        gl_FragColor = vec4(col * (1.25 + lowerLip * 0.7), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
}

// 7. Animated turbulent coronal Sun Shader
export function createSunMaterial() {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1.0 }
    },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vPos = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      ${GLSL_NOISE}
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 2.0);
        vec3 p = normalize(vPos) * 4.5 + vec3(uTime * 0.16, -uTime * 0.12, uTime * 0.1);
        float n = fbm(p + fbm(p * 1.8) * 1.2);
        vec3 hot = vec3(1.0, 0.96, 0.78);
        vec3 mid = vec3(1.0, 0.56, 0.14);
        vec3 dark = vec3(0.76, 0.18, 0.04);
        vec3 col = mix(dark, mid, smoothstep(0.25, 0.6, n));
        col = mix(col, hot, smoothstep(0.55, 0.88, n));
        col += vec3(1.0, 0.74, 0.32) * fresnel * 0.95;
        gl_FragColor = vec4(col * 1.3, uOpacity);
      }
    `,
    transparent: false,
    depthWrite: true
  });
  mat.userData.solidShader = true;
  return mat;
}

// 8. GPU-animated Spiral Galaxy Point Shader (crisp arms, balanced bloom)
export const ESCALA_PX = { value: 1 }; // pixels por ponto, igual para todos os materiais
export function createGalaxyPointsMaterial(spriteTex, sizeScale = 1.0, giro = 0) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1.0 },
      uPixelRatio: ESCALA_PX,
      uGiro: { value: giro },
      uSizeScale: { value: sizeScale },
      uSprite: { value: spriteTex }
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aSpeed;
      attribute float aPhase;
      varying vec3 vColor;
      varying float vTwinkle;
      uniform float uTime;
      uniform float uGiro;
      uniform float uPixelRatio;
      uniform float uSizeScale;
      void main() {
        vColor = color;
        // Os braços giram inteiros; o cisalhamento vai e volta, senão se enrolariam com o tempo
        float angle = uTime * uGiro + aSpeed * 1.5 * sin(uTime * 0.06);
        float c = cos(angle);
        float s = sin(angle);
        vec3 pos = position;
        pos.x = position.x * c - position.z * s;
        pos.z = position.x * s + position.z * c;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        vTwinkle = 0.82 + 0.18 * sin(uTime * 2.2 + aPhase);
        float dist = max(1.2, -mvPosition.z);
        gl_PointSize = clamp((aSize * uSizeScale * uPixelRatio * 95.0) / dist, 1.2, 46.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSprite;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vec4 tex = texture2D(uSprite, gl_PointCoord);
        float alpha = tex.a * uOpacity * vTwinkle * 0.44;
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(vColor * (0.95 + tex.a * 0.25), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true
  });
}

// 9. Observable Universe CMB Cosmic Horizon Sphere Shader
export function createCmbHorizonMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1.0 }
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying float vRuido;
      uniform float uTime;
      ${GLSL_NOISE}
      void main() {
        vRuido = fbm(normalize(position) * 6.5 + vec3(uTime * 0.02));
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying float vRuido;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 2.5);
        float n = vRuido;
        vec3 cold = vec3(0.18, 0.36, 0.85);
        vec3 warm = vec3(0.95, 0.56, 0.28);
        vec3 col = mix(cold, warm, smoothstep(0.32, 0.68, n));
        float alpha = (0.012 + rim * (0.25 + n * 0.55)) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
}

// 10. Expanding Energy Pulse Shockwave Material
export function createPulseSphereMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color('#ffd29c') },
      uOpacity: { value: 0.0 }
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float rim = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 2.4);
        gl_FragColor = vec4(uColor * 1.5, rim * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
}

// 11. Acabamento: borrão radial da viagem, suavização de serrilhado, exposição filmica e grão
export const CinematicShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTexel: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uTransition: { value: 0 },
    uExposicao: { value: 1 },
    uVignette: { value: 0.34 },
    uGrain: { value: 0.02 }
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uTexel;
    uniform float uTime;
    uniform float uTransition;
    uniform float uExposicao;
    uniform float uVignette;
    uniform float uGrain;
    varying vec2 vUv;

    float rand(vec2 co) { return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453); }
    float brilho(vec3 c) { float l = dot(c, vec3(0.299, 0.587, 0.114)); return sqrt(l / (1.0 + l)); }
    vec3 filme(vec3 x) {
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }

    // Suaviza só onde há borda (FXAA enxuto)
    vec3 suave(vec2 uv) {
      vec3 cM = texture2D(tDiffuse, uv).rgb;
      float m = brilho(cM);
      float nw = brilho(texture2D(tDiffuse, uv + vec2(-1.0, 1.0) * uTexel).rgb);
      float ne = brilho(texture2D(tDiffuse, uv + vec2(1.0, 1.0) * uTexel).rgb);
      float sw = brilho(texture2D(tDiffuse, uv + vec2(-1.0, -1.0) * uTexel).rgb);
      float se = brilho(texture2D(tDiffuse, uv + vec2(1.0, -1.0) * uTexel).rgb);
      float lo = min(m, min(min(nw, ne), min(sw, se)));
      float hi = max(m, max(max(nw, ne), max(sw, se)));
      if (hi - lo < max(0.03, hi * 0.11)) return cM;
      // Ponto isolado (estrela) não é serrilhado: fica como está
      if (max(max(nw, ne), max(sw, se)) - min(min(nw, ne), min(sw, se)) < (hi - lo) * 0.3) return cM;
      vec2 dir = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se));
      float corte = 1.0 / (min(abs(dir.x), abs(dir.y)) + max((nw + ne + sw + se) * 0.03, 0.0078));
      dir = clamp(dir * corte, -6.0, 6.0) * uTexel;
      vec3 a = 0.5 * (texture2D(tDiffuse, uv - dir * 0.1667).rgb + texture2D(tDiffuse, uv + dir * 0.1667).rgb);
      vec3 b = a * 0.5 + 0.25 * (texture2D(tDiffuse, uv - dir * 0.5).rgb + texture2D(tDiffuse, uv + dir * 0.5).rgb);
      float lb = brilho(b);
      return (lb < lo || lb > hi) ? a : b;
    }

    void main() {
      vec2 c = vUv - 0.5;
      float dist = length(c);
      vec3 col;
      float borrao = uTransition * smoothstep(0.1, 0.75, dist);
      if (borrao > 0.02) {
        // Rastro da viagem: cresce para as bordas e varia por pixel para não formar degraus
        float passo = borrao * 0.05;
        float ruido = rand(vUv + fract(uTime)) / 6.0;
        col = vec3(0.0);
        float peso = 0.0;
        for (int i = 0; i < 6; i++) {
          float k = float(i) / 6.0 + ruido;
          float p = 1.0 - k * 0.55;
          vec2 q = vUv - c * passo * k;
          vec3 s = texture2D(tDiffuse, q).rgb;
          s.r = mix(s.r, texture2D(tDiffuse, q + c * passo * 0.22).r, step(float(i), 1.0));
          col += s * p;
          peso += p;
        }
        col /= peso;
      } else {
        col = suave(vUv);
      }

      col *= mix(1.0 - uVignette, 1.0, smoothstep(1.0, 0.25, dist * (1.0 + uVignette)));
      col = filme(max(col, 0.0) * uExposicao);
      // Sombras levemente frias, luzes levemente quentes
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col *= mix(vec3(0.95, 0.99, 1.07), vec3(1.03, 1.0, 0.96), smoothstep(0.0, 0.6, l));
      col = mix(col * 12.92, 1.055 * pow(max(col, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, col));
      col += (rand(vUv + fract(uTime * 0.17)) - 0.5) * uGrain;
      gl_FragColor = vec4(col, 1.0);
    }
  `
};