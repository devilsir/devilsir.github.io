import * as THREE from 'three';

const GLSL_NOISE = /* glsl */ `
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
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.3);

        vec3 p = vPos * 2.6 + vec3(uTime * 0.45 + uSeed, uTime * 0.25, -uTime * 0.35);
        float n1 = fbm(p);
        float n2 = fbm(p * 1.9 + vec3(n1 * 2.1));
        float veins = smoothstep(0.46, 0.72, abs(n2 - 0.5) * 2.2);

        vec3 col = mix(uCore, uVein, veins * 0.85);
        col += uRim * fresnel * 1.55;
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
        float glow = pow(centerFactor, uPower) * (uIntensity + uPulse * 0.6);
        gl_FragColor = vec4(uColor * (1.2 + uPulse * 0.5), glow * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide
  });
}

// 1c. Backlit JWST Nebula Dust Pillar Ionization Shader (dark dusty interior + blazing ionized silhouette rims!)
export function createNebulaPillarMaterial(darkHex = '#140b1f', rimA = '#ffae5c', rimB = '#54d8ff') {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uOpacity: { value: 1 },
      uDark: { value: new THREE.Color(darkHex) },
      uRimA: { value: new THREE.Color(rimA) },
      uRimB: { value: new THREE.Color(rimB) }
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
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
      uniform float uPulse;
      uniform float uOpacity;
      uniform vec3 uDark;
      uniform vec3 uRimA;
      uniform vec3 uRimB;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec3 vPos;
      ${GLSL_NOISE}
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float ndv = max(dot(N, V), 0.0);
        float fresnel = pow(1.0 - ndv, 2.0);
        float n1 = fbm(vPos * 1.85 + vec3(0.0, uTime * 0.05, 0.0));
        float n2 = fbm(vPos * 3.6 - vec3(uTime * 0.03, 0.0, n1 * 1.4));
        float wisp = smoothstep(0.24, 0.84, n1 * 0.65 + n2 * 0.35);

        // Soft gaseous JWST ionization rim without harsh white blowout or hard rock edges!
        vec3 rimCol = mix(uRimA, uRimB, smoothstep(-1.4, 1.6, vPos.y) * 0.6 + n1 * 0.4);
        vec3 col = mix(uDark, uDark * 1.6 + uRimA * 0.22, wisp * 0.65);
        col += rimCol * fresnel * (0.62 + wisp * 0.45 + uPulse * 0.38);

        // Feather outer silhouette softly into surrounding nebula gas so it feels 100% volumetric & cloudy!
        float edgeFeather = smoothstep(0.02, 0.42, ndv);
        float alpha = clamp((0.35 + wisp * 0.48) * edgeFeather + fresnel * 0.24 * edgeFeather, 0.0, 0.84) * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true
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
        float fresnel = pow(1.0 - abs(dot(N, V)), uPower);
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

// 4. Photorealistic Earth Shader (Day albedo + Mountain bump + Cloud shadows + Ocean specular + Sunset terminator + Night City Lights)
export function createEarthShaderMaterial(dayTex, nightTex, bumpTex, cloudTex, lightDir = new THREE.Vector3(1.0, 0.3, 0.7)) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uDayMap: { value: dayTex },
      uNightMap: { value: nightTex },
      uBumpMap: { value: bumpTex },
      uCloudMap: { value: cloudTex },
      uCloudOffset: { value: 0.0 },
      uLightDir: { value: lightDir.clone().normalize() },
      uOpacity: { value: 1.0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uDayMap;
      uniform sampler2D uNightMap;
      uniform sampler2D uBumpMap;
      uniform sampler2D uCloudMap;
      uniform float uCloudOffset;
      uniform vec3 uLightDir;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 L = normalize(uLightDir);
        vec3 V = normalize(vViewDir);

        vec2 texel = vec2(1.0 / 1024.0, 1.0 / 512.0);
        float hL = texture2D(uBumpMap, vUv - vec2(texel.x, 0.0)).r;
        float hR = texture2D(uBumpMap, vUv + vec2(texel.x, 0.0)).r;
        float hD = texture2D(uBumpMap, vUv - vec2(0.0, texel.y)).r;
        float hU = texture2D(uBumpMap, vUv + vec2(0.0, texel.y)).r;
        float bumpSlope = (hL - hR) * 1.65 + (hD - hU) * 1.05;

        vec4 daySample = texture2D(uDayMap, vUv);
        vec3 nightSample = texture2D(uNightMap, vUv).rgb;
        float oceanSpec = daySample.a;

        // Projected subtle cloud shadow on Earth's surface!
        vec2 shadowUv = vec2(fract(vUv.x + uCloudOffset - 0.0045), clamp(vUv.y - 0.0025, 0.0, 1.0));
        float cloudShadow = 1.0 - texture2D(uCloudMap, shadowUv).a * 0.42;

        float ndl = dot(N, L);
        float dayFactor = smoothstep(-0.14, 0.22, ndl);
        float diffuse = max(ndl + bumpSlope * 0.34 * (1.0 - oceanSpec), 0.0) * cloudShadow;

        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 54.0) * oceanSpec * 0.82 * dayFactor * cloudShadow;

        float terminator = exp(-pow((ndl + 0.02) * 8.5, 2.0));
        vec3 sunsetGlow = vec3(0.92, 0.38, 0.14) * terminator * 0.34;

        float rim = pow(1.0 - max(dot(N, V), 0.0), 3.2);
        vec3 scatter = vec3(0.28, 0.65, 1.0) * rim * (0.24 + 0.76 * dayFactor);

        vec3 dayCol = daySample.rgb * (0.065 + diffuse * 1.18) + vec3(1.0, 0.96, 0.9) * spec;
        vec3 nightCol = daySample.rgb * 0.03 + nightSample * (1.0 - dayFactor) * 1.85;

        vec3 finalCol = mix(nightCol, dayCol, dayFactor) + sunsetGlow + scatter;
        gl_FragColor = vec4(finalCol, uOpacity);
      }
    `,
    transparent: false,
    depthWrite: true
  });
  mat.userData.solidShader = true;
  return mat;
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

        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        float distCenter = length(vUv - 0.5) * 2.0;

        vec3 deepCol = vec3(0.04, 0.14, 0.26);
        vec3 shallowCol = vec3(0.08, 0.34, 0.44);
        vec3 skyRefl = vec3(0.36, 0.54, 0.78);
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

// 5. Rayleigh Atmosphere Halo Shader
export function createAtmosphereMaterial(colorHex = '#4ba6ff') {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: 1.0 }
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
        float intensity = pow(clamp(0.68 - dot(N, V), 0.0, 1.0), 3.2);
        gl_FragColor = vec4(uColor * 1.35, intensity * 0.85 * uOpacity);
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
      void main() {
        // High-frequency vertical magnetic-field rays shimmering laterally along the curtain!
        float xCoord = vUv.x * 26.0 + uPhase * 3.1;
        float fineRays = fbm(vec3(xCoord + uTime * 0.18, vUv.y * 0.8, uTime * 0.24));
        float sharpStreaks = pow(smoothstep(0.28, 0.86, fbm(vec3(xCoord * 2.4 - uTime * 0.32, vUv.y * 0.45, uTime * 0.18))), 1.75);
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
        float lowerLip = exp(-pow((vUv.y - 0.15) * 11.0, 2.0)) * 0.85;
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
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.0);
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
export function createGalaxyPointsMaterial(spriteTex, sizeScale = 1.0) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1.0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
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
      uniform float uPixelRatio;
      uniform float uSizeScale;
      void main() {
        vColor = color;
        float angle = uTime * aSpeed;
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
      varying vec3 vPos;
      void main() {
        vPos = normalize(position);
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
      varying vec3 vPos;
      ${GLSL_NOISE}
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float rim = pow(1.0 - abs(dot(N, V)), 2.5);
        float n = fbm(vPos * 6.5 + vec3(uTime * 0.02));
        vec3 cold = vec3(0.18, 0.36, 0.85);
        vec3 warm = vec3(0.95, 0.56, 0.28);
        vec3 col = mix(cold, warm, smoothstep(0.32, 0.68, n));
        float alpha = (0.07 + rim * 0.44) * uOpacity;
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
        float rim = pow(1.0 - abs(dot(N, V)), 2.4);
        gl_FragColor = vec4(uColor * 1.5, rim * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
}

// 11. Cinematic Radial Zoom-Blur + Peripheral Optical DOF + Chromatic Aberration + Vignette + Film Grain
export const CinematicShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uTransition: { value: 0 },
    uAberration: { value: 0.0012 },
    uVignette: { value: 0.36 },
    uGrain: { value: 0.018 }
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
    uniform float uTransition;
    uniform float uAberration;
    uniform float uVignette;
    uniform float uGrain;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);

      // Subtle optical radial zoom blur during transitions (stronger toward edges, crisp at focal center!)
      float zoomBlur = uTransition * 0.022 * smoothstep(0.08, 0.72, dist);
      vec3 accum = vec3(0.0);
      if (zoomBlur > 0.0004) {
        vec2 dir = centered * zoomBlur;
        for (int i = 0; i < 6; i++) {
          float fi = (float(i) / 5.0 - 0.5);
          vec2 sampleUv = vUv + dir * fi;
          accum += texture2D(tDiffuse, sampleUv).rgb;
        }
        accum /= 6.0;
      } else {
        accum = texture2D(tDiffuse, vUv).rgb;
      }

      // Micro chromatic aberration subtly boosted at transition peaks
      float ab = uAberration * (1.0 + uTransition * 2.2);
      vec2 offset = centered * dist * ab * 2.2;
      float r = texture2D(tDiffuse, vUv + offset).r;
      float b = texture2D(tDiffuse, vUv - offset).b;
      vec3 col = mix(vec3(r, accum.g, b), accum, 0.45);

      // Gentle optical exposure breath during scale transitions
      col *= (1.0 + uTransition * 0.06);

      // Subtle cinema vignette
      float vig = smoothstep(0.96, 0.24, dist * (1.0 + uVignette));
      col *= mix(1.0 - uVignette, 1.0, vig);

      float grain = (rand(vUv + fract(uTime * 0.17)) - 0.5) * uGrain;
      col += grain;

      gl_FragColor = vec4(col, 1.0);
    }
  `
};
