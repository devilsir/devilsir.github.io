// Vidros e líquidos. O tubo de ensaio é traçado raio a raio: entra no vidro, desvia no líquido,
// atravessa turvação e precipitado, e sai enxergando o que há atrás (invertido, como numa lente cilíndrica).
import * as THREE from 'three';
import { CAMADA, LUZ_DIR } from './estudio.js';

export const TUBO = { raio: 0.44, interno: 0.395, altura: 2.9, nivel: 1.88, base: 0.34 };

/** Uniforms comuns aos vidros; a cena atualiza os valores uma vez por quadro. */
export function criarComuns(ambiente, ruido) {
    return {
        tFundo: { value: null },
        tAmb: { value: ambiente.nitido },
        tRuido: { value: ruido },
        uVP: { value: new THREE.Matrix4() },
        uEspelho: { value: 0 },
        uTempo: { value: 0 },
        uLuzDir: { value: LUZ_DIR.clone() },
        uLuzCor: { value: new THREE.Color(1, 0.9, 0.75) },
        uAmbiente: { value: new THREE.Color(0.2, 0.2, 0.2) },
        uPainel: { value: new THREE.Vector4(0, 0.5, 0, 0) }, // foco em x, força, plano z e meia largura do painel aceso
    };
}

/** Antes de cada desenho: matriz da câmera em uso (principal ou espelhada). */
export function ligarCamera(malha, comuns, cameraEspelho) {
    malha.onBeforeRender = (_r, _c, camera) => {
        comuns.uVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        comuns.uEspelho.value = camera === cameraEspelho ? 1 : 0;
        malha.material.uniformsNeedUpdate = true;
    };
}

const FUNDO_GLSL = /* glsl */ `
uniform sampler2D tFundo; uniform samplerCube tAmb; uniform mat4 uVP; uniform float uEspelho; uniform vec4 uPainel;
// o que se vê atrás, seguindo o raio até um plano logo depois do objeto (ou até a bancada)
vec3 fundo(vec3 w, vec3 d) {
  vec3 amb = textureLod(tAmb, d, 3.0).rgb * 0.7;
  // fora da tela (ou no reflexo) o painel aceso continua lá
  if (d.z < -0.02) {
    vec3 q = w + d * ((uPainel.z - w.z) / d.z);
    float dx = (q.x - uPainel.x) / 2.3;
    float ha = smoothstep(0.0, 0.5, uPainel.w - abs(q.x)) * smoothstep(0.50, 0.75, q.y) * smoothstep(3.20, 3.0, q.y);
    amb = mix(amb, vec3(1.0, 0.95, 0.88) * uPainel.y * (0.34 + 0.62 * exp(-dx * dx)) * mix(0.25, 1.0, smoothstep(0.5, 2.9, q.y)), ha);
  }
  if (uEspelho > 0.5) return amb;
  float t = d.z < -0.02 ? min((-3.2 - w.z) / d.z, 9.0) : 5.0;
  if (d.y < -0.02) t = min(t, w.y / -d.y);
  vec4 c = uVP * vec4(w + d * max(t, 0.15), 1.0);
  vec2 uv = c.xy / c.w * 0.5 + 0.5;
  vec2 b = smoothstep(vec2(-0.01), vec2(0.05), uv) * smoothstep(vec2(1.01), vec2(0.95), uv);
  return mix(amb, textureLod(tFundo, clamp(uv, 0.002, 0.998), 0.0).rgb, c.w > 0.0 ? b.x * b.y : 0.0);
}
float fresnel(float c) { float k = 1.0 - clamp(c, 0.0, 1.0); return 0.04 + 0.96 * k * k * k * k * k; }
`;

const TUBO_GLSL = /* glsl */ `
const float RE = 0.44, RI = 0.395, YC = 0.44, ALT = 2.94;
vec3 nTubo(vec3 p) { return p.y > YC ? vec3(p.x, 0.0, p.z) / max(length(p.xz), 1e-4) : normalize(p - vec3(0.0, YC, 0.0)); }
// saída de uma cápsula de raio r, partindo de dentro
float saida(vec3 o, vec3 d, float r) {
  float a = max(dot(d.xz, d.xz), 1e-5), b = dot(o.xz, d.xz), c = dot(o.xz, o.xz) - r * r;
  float t = (-b + sqrt(max(b * b - a * c, 0.0))) / a;
  if (o.y + d.y * t < YC) {
    vec3 q = o - vec3(0.0, YC, 0.0);
    b = dot(q, d); c = dot(q, q) - r * r;
    t = -b + sqrt(max(b * b - c, 0.0));
  }
  return t;
}
// entrada na parede interna, vindo do vidro; -1 se o raio só corta a parede
float entrada(vec3 o, vec3 d) {
  float a = max(dot(d.xz, d.xz), 1e-5), b = dot(o.xz, d.xz), c = dot(o.xz, o.xz) - RI * RI, D = b * b - a * c;
  if (D > 0.0) { float t = (-b - sqrt(D)) / a; if (t > 0.0 && o.y + d.y * t >= YC) return t; }
  vec3 q = o - vec3(0.0, YC, 0.0);
  b = dot(q, d); c = dot(q, q) - RI * RI; D = b * b - c;
  if (D > 0.0) { float t = -b - sqrt(D); if (t > 0.0 && o.y + d.y * t < YC) return t; }
  return -1.0;
}
`;

function geometriaTubo() {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * (Math.PI / 2);
        pts.push(new THREE.Vector2(Math.sin(a) * TUBO.raio, (1 - Math.cos(a)) * TUBO.raio));
    }
    pts.push(new THREE.Vector2(TUBO.raio, TUBO.altura + 0.04));
    const parede = new THREE.LatheGeometry(pts, 48);
    // o topo aberto também é uma entrada para o raio
    const boca = new THREE.CircleGeometry(TUBO.raio, 48);
    boca.rotateX(-Math.PI / 2);
    boca.translate(0, TUBO.altura + 0.04, 0);
    const junta = (a, b, nome, tam) => {
        const r = new Float32Array(a.attributes[nome].count * tam + b.attributes[nome].count * tam);
        r.set(a.attributes[nome].array, 0);
        r.set(b.attributes[nome].array, a.attributes[nome].array.length);
        return new THREE.BufferAttribute(r, tam);
    };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', junta(parede, boca, 'position', 3));
    const n = parede.attributes.position.count, m = boca.attributes.position.count;
    const tampa = new Float32Array(n + m);
    tampa.fill(1, n);
    geo.setAttribute('aTampa', new THREE.BufferAttribute(tampa, 1));
    geo.setIndex([...parede.index.array, ...Array.from(boca.index.array, (i) => i + n)]);
    return geo;
}

const VERT_TUBO = /* glsl */ `
attribute float aTampa; uniform vec3 uBase; varying vec3 vP; varying float vTampa;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz - uBase; vTampa = aTampa; gl_Position = projectionMatrix * viewMatrix * w; }`;

/** Cria os cinco tubos: corpo (refração, líquido, turvação, leito) e brilho (reflexos e graduação por cima de tudo). */
export function criarTubos(comuns, posicoesX, texturasMarca, passos, cameraEspelho) {
    const geo = geometriaTubo();
    const fragCorpo = /* glsl */ `
    precision highp sampler3D;
    ${FUNDO_GLSL}
    uniform sampler3D tRuido; uniform vec3 uBase, uAbs, uCorA, uCorB, uLuzDir, uLuzCor, uAmbiente;
    uniform float uTempo, uNivel, uLeito, uTurvo, uClarear, uDens, uPinta, uMistura, uFloco, uEscala, uGrao, uOndaT, uOndaF, uAgita;
    varying vec3 vP; varying float vTampa;
    ${TUBO_GLSL}
    // superfície do líquido: anéis da gota, agitação das bolhas e o menisco que sobe na parede
    vec3 nSup(vec2 q) {
      float r = length(q) + 1e-4;
      float anel = uOndaF * exp(-uOndaT * 2.6) * sin(r * 52.0 - uOndaT * 24.0) * smoothstep(uOndaT * 1.3 + 0.10, uOndaT * 1.3 - 0.06, r) * 0.34;
      float men = exp((r - RI) / 0.028) * 1.1;
      vec2 ag = (texture(tRuido, vec3(q * 1.7, uTempo * 0.6)).rg - 0.5) * uAgita * 0.8;
      vec2 g = q / r * (anel + men) + ag;
      return normalize(vec3(-g.x, 1.0, -g.y));
    }
    float alturaLeito(vec2 q) { return uLeito + (texture(tRuido, vec3(q * 0.85, 0.21 + uBase.x)).r - 0.5) * 0.10 * smoothstep(0.0, 0.12, uLeito); }
    // densidade do precipitado em suspensão
    float suspensao(vec3 p, out float mist) {
      float h = p.y / uNivel;
      vec3 q = p * uEscala + vec3(uBase.x * 0.37, uTempo * 0.055, 0.0);
      vec4 n = texture(tRuido, q * 0.62 + vec3(0.0, 0.0, uTempo * 0.02));
      vec4 m = texture(tRuido, q * 1.9 + n.rgb * 0.22);
      mist = m.g * 0.55 + m.a * 0.45;
      float fino = 0.62 + 0.62 * n.r * m.r + 0.08 * m.a;
      float grumo = smoothstep(0.34, 0.74, m.b * 0.55 + n.r * 0.50) * 1.35 + 0.34;
      float corpo = mix(fino, grumo, uFloco * smoothstep(0.25, 1.0, uTurvo));
      // a nuvem nasce no impacto da gota e desce em véus
      float desce = mix(1.10, -0.35, uTurvo) + (n.g - 0.5) * 0.75 * (1.0 - uTurvo * 0.6);
      float frente = smoothstep(desce - 0.10, desce + 0.16, h);
      // decantação: a frente limpa desce e deixa o sobrenadante transparente
      float topo = mix(1.25, uLeito / uNivel - 0.02, uClarear) + (n.r - 0.5) * 0.20;
      float cai = 1.0 - smoothstep(topo - 0.16, topo + 0.05, h);
      float sobra = 0.05 * (1.0 - uClarear) * (1.0 - uClarear);
      return uDens * uTurvo * frente * max(cai * mix(1.0, 1.5, uClarear), sobra) * corpo;
    }
    vec3 sombrear(vec3 alb, vec3 n, float luz) {
      return alb * (uAmbiente * (1.25 + 0.5 * n.y) + uLuzCor * (max(dot(n, uLuzDir), 0.0) * 1.30 + 0.18) * luz);
    }
    void main() {
      vec3 ro = cameraPosition - uBase, rd = normalize(vP - ro), p = vP, d;
      vec3 cor = vec3(0.0), antes = vec3(0.0), T = vec3(1.0), depois = vec3(0.0);
      vec3 so = vec3(0.0), sd = vec3(0.0); float sl = 0.0, lTot = 0.0;
      bool fim = false, dentro = false;
      if (vTampa > 0.5) { d = rd; }
      else {
        vec3 N = nTubo(p), g = refract(rd, N, 1.0 / 1.47);
        float t = entrada(p, g);
        if (t < 0.0) {
          p += g * saida(p, g, RE);
          vec3 n = nTubo(p), o = refract(g, -n, 1.47);
          if (dot(o, o) < 0.01) o = reflect(g, -n);
          depois = fundo(p + uBase, o) * vec3(0.74, 0.82, 0.80) + textureLod(tAmb, o, 2.5).rgb * 0.22;
          fim = true;
        } else {
          p += g * t;
          vec3 n = nTubo(p);
          dentro = p.y < uNivel;
          d = refract(g, n, dentro ? 1.47 / 1.333 : 1.47);
          if (dot(d, d) < 0.01) {
            d = reflect(g, n);
            vec3 s = p + d * saida(p, d, RE), n2 = nTubo(s), o = refract(d, -n2, 1.47);
            if (dot(o, o) < 0.01) o = reflect(d, -n2);
            depois = fundo(s + uBase, o) * vec3(0.76, 0.84, 0.82) + textureLod(tAmb, o, 2.0).rgb * 0.18;
            fim = true;
          }
          // filme de líquido que sobe pela parede
          float men = smoothstep(0.050, 0.0, p.y - uNivel) * step(uNivel, p.y);
          T *= 1.0 - men * 0.42;
          antes += men * smoothstep(0.02, 0.045, p.y - uNivel) * uLuzCor * 0.10;
          p -= n * 0.0008;
        }
      }
      for (int i = 0; i < 3 && !fim; i++) {
        float tf = saida(p, d, RI), ts = abs(d.y) > 1e-4 ? (uNivel - p.y) / d.y : -1.0;
        bool cruza = ts > 1e-3 && ts < tf;
        float L = cruza ? ts : tf;
        if (!dentro && d.y > 0.0 && (ALT - p.y) / d.y < L) { p += d * ((ALT - p.y) / d.y); depois += T * fundo(p + uBase, d); fim = true; break; }
        if (dentro) { lTot += L; if (L > sl) { so = p; sd = d; sl = L; } }
        p += d * L;
        if (cruza) {
          vec3 ns = nSup(p.xz);
          if (dentro) ns = -ns;
          vec3 o = refract(d, ns, dentro ? 1.333 : 1.0 / 1.333);
          vec3 rf = reflect(d, ns);
          if (dot(o, o) < 0.01) { d = rf; p += d * 0.002; continue; }
          float F = fresnel(max(dot(-d, ns), 0.0));
          vec3 e = textureLod(tAmb, dentro ? -rf : rf, 0.5).rgb * F;
          if (dentro) depois += T * e * 0.4; else antes += T * e;
          T *= 1.0 - F;
          d = o; dentro = !dentro; p += d * 0.002;
          continue;
        }
        vec3 n = nTubo(p), o = refract(d, -n, dentro ? 1.333 : 1.0);
        depois += T * 0.05 * textureLod(tAmb, reflect(d, -n), 1.0).rgb;
        if (dot(o, o) < 0.01) depois += T * textureLod(tAmb, reflect(d, -n), 2.5).rgb * 0.45;
        else depois += T * fundo(p + uBase, o) * vec3(0.93, 0.955, 0.95);
        fim = true;
      }
      // meio líquido: um trecho só é marchado, o resto entra pela absorção
      if (sl > 0.0) {
        vec3 S = vec3(0.0); float tr = 1.0, L = sl; bool chao = false; vec3 b = so;
        if (uLeito > 0.004) {
          float hb = alturaLeito(so.xz);
          if (so.y < hb) { chao = true; L = 0.0; }
          else {
            float ta = 0.0, ha = so.y - hb;
            for (int i = 1; i <= 7; i++) {
              float t = sl * float(i) / 7.0; vec3 q = so + sd * t;
              float h = q.y - alturaLeito(q.xz);
              if (h < 0.0) { chao = true; L = mix(ta, t, ha / (ha - h)); break; }
              ta = t; ha = h;
            }
          }
          b = so + sd * L;
        }
        if (uTurvo > 0.004 && L > 0.0) {
          float j = fract(sin(dot(gl_FragCoord.xy + fract(uTempo) * 61.0, vec2(12.9898, 78.233))) * 43758.5453);
          for (int i = 0; i < PASSOS; i++) {
            float a0 = float(i) / float(PASSOS), a1 = float(i + 1) / float(PASSOS);
            float t0 = L * a0 * (0.35 + 0.65 * a0), dt = L * a1 * (0.35 + 0.65 * a1) - t0;
            float t = t0 + dt * (0.25 + 0.5 * j); vec3 q = so + sd * t; float mist;
            float s = suspensao(q, mist);
            if (s > 0.01) {
              float a = exp(-s * dt);
              float ls = max(RI - dot(q.xz, uLuzDir.xz), 0.0);
              float luz = exp(-ls * s * 0.55) + 0.18 * exp(-ls * s * 0.12);
              float pinta = smoothstep(uPinta, uPinta + 0.14, mist) * uMistura;
              vec3 alb = mix(uCorA, uCorB, pinta);
              S += tr * (1.0 - a) * alb * (uAmbiente * 1.5 + uLuzCor * luz * 1.10) * exp(-uAbs * t);
              tr *= a;
              if (tr < 0.02) break;
            }
          }
        }
        vec3 agua = exp(-uAbs * (chao ? L : lTot));
        if (chao) {
          vec3 q = b * 1.6 + uBase.x * 0.31;
          vec4 n1 = texture(tRuido, q), n2 = texture(tRuido, q * 3.3 + 0.17);
          vec3 inc = vec3(n1.r - 0.5, 0.0, n1.g - 0.5) * 1.3 + vec3(n2.b - 0.5, 0.0, n2.r - 0.5) * 1.5;
          bool naParede = L < 0.004;
          vec3 n = naParede ? normalize(nTubo(b) + inc * 0.35) : normalize(vec3(0.0, 1.0, 0.0) + inc);
          float gr = n2.a * 0.5 + n2.b * 0.5;
          vec4 n3 = texture(tRuido, q * 7.3 + n1.rgb * 0.3);
          vec3 alb = mix(uCorA, uCorB, smoothstep(uPinta, uPinta + 0.12, n3.g * 0.65 + n2.b * 0.35) * uMistura);
          alb *= 0.80 + 0.36 * gr;
          float fundoSomb = smoothstep(-0.05, 0.30, b.y / max(uLeito, 0.05));
          vec3 c = sombrear(alb, n, mix(0.62, 1.0, fundoSomb));
          c += uLuzCor * uGrao * smoothstep(0.90, 0.985, texture(tRuido, q * 5.1).a) * 1.6 * max(dot(n, uLuzDir), 0.1);
          float cobre = smoothstep(0.0, 0.05, uLeito);
          cor = antes + S + tr * agua * mix(depois, c, cobre);
        } else cor = antes + S + tr * agua * depois;
      } else cor = antes + depois;
      gl_FragColor = vec4(min(cor, vec3(40.0)), 1.0);
    }`;
    const fragBrilho = /* glsl */ `
    uniform samplerCube tAmb; uniform sampler2D tMarca; uniform vec3 uBase, uLuzCor, uAmbiente;
    varying vec3 vP; varying float vTampa;
    ${TUBO_GLSL}
    void main() {
      if (vTampa > 0.5) discard;
      vec3 V = normalize(cameraPosition - uBase - vP), N = nTubo(vP);
      float c = clamp(dot(N, V), 0.0, 1.0), k = 1.0 - c, F = 0.045 + 0.90 * k * k * k * k * k;
      vec3 e = textureLod(tAmb, reflect(-V, N), 0.0).rgb;
      // segundo reflexo, na face de dentro: chega um pouco deslocado
      vec3 N2 = normalize(N + (N - V * c) * 0.10);
      e += textureLod(tAmb, reflect(-V, N2), 1.0).rgb * 0.45;
      float a = atan(vP.x, vP.z);
      vec2 uv = vec2(a / (3.14159265 * 0.64) + 0.5, (vP.y - 0.60) / 2.1);
      float m = (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) ? texture2D(tMarca, uv).a : 0.0;
      vec3 esmalte = vec3(0.86, 0.85, 0.80) * (uAmbiente * 1.1 + uLuzCor * 0.35);
      gl_FragColor = vec4(e * F * (1.0 - m) + esmalte * m, m * 0.92 + F * 0.35 * (1.0 - m));
    }`;
    return posicoesX.map((x, i) => {
        const base = new THREE.Vector3(x, TUBO.base, 0);
        const u = {
            ...comuns,
            uBase: { value: base },
            uNivel: { value: TUBO.nivel },
            uLeito: { value: 0 },
            uAbs: { value: new THREE.Vector3() },
            uCorA: { value: new THREE.Color(1, 1, 1) },
            uCorB: { value: new THREE.Color(1, 1, 1) },
            uTurvo: { value: 0 },
            uClarear: { value: 0 },
            uDens: { value: 10 },
            uPinta: { value: 0.56 },
            uMistura: { value: 1 },
            uFloco: { value: 0.5 },
            uEscala: { value: 1 },
            uGrao: { value: 0 },
            uOndaT: { value: 9 },
            uOndaF: { value: 0 },
            uAgita: { value: 0 },
        };
        const corpo = new THREE.Mesh(geo, new THREE.ShaderMaterial({ defines: { PASSOS: passos }, uniforms: u, vertexShader: VERT_TUBO, fragmentShader: fragCorpo }));
        const brilho = new THREE.Mesh(geo, new THREE.ShaderMaterial({
            uniforms: { tAmb: comuns.tAmb, uLuzCor: comuns.uLuzCor, uAmbiente: comuns.uAmbiente, uBase: { value: base }, tMarca: { value: texturasMarca[i] } },
            vertexShader: VERT_TUBO,
            fragmentShader: fragBrilho,
            transparent: true,
            depthWrite: false,
            blending: THREE.CustomBlending,
            blendSrc: THREE.OneFactor,
            blendDst: THREE.OneMinusSrcAlphaFactor,
        }));
        const grupo = new THREE.Group();
        grupo.position.copy(base);
        brilho.scale.setScalar(1.0008);
        corpo.layers.set(CAMADA.VIDRO);
        brilho.layers.set(CAMADA.VIDRO);
        corpo.renderOrder = 2;
        brilho.renderOrder = 14;
        ligarCamera(corpo, comuns, cameraEspelho);
        grupo.add(corpo, brilho);
        return { grupo, corpo, brilho, u };
    });
}

/** Vidro fino (pipeta, bordas, vidro de relógio, borbulhador): reflexo e contorno, sem refração própria. */
export function criarVidroFino(comuns, { tinta = 0xe9f4f1, avanco = 0, dupla = false, corpo = 0.06 } = {}) {
    return new THREE.ShaderMaterial({
        uniforms: { tAmb: comuns.tAmb, uTinta: { value: new THREE.Color(tinta) }, uAvanco: { value: avanco }, uCorpo: { value: corpo }, uAmbiente: comuns.uAmbiente },
        vertexShader: /* glsl */ `
      uniform float uAvanco; varying vec3 vN, vV;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vN = mat3(modelMatrix) * normal; vV = cameraPosition - w.xyz;
        vec4 mv = viewMatrix * w; gl_Position = projectionMatrix * mv;
        // dentro do tubo: usa a profundidade da parede da frente
        if (uAvanco > 0.0) { vec4 f = projectionMatrix * vec4(mv.xy, mv.z + uAvanco, 1.0); gl_Position.z = f.z / f.w * gl_Position.w; }
      }`,
        fragmentShader: /* glsl */ `
      uniform samplerCube tAmb; uniform vec3 uTinta, uAmbiente; uniform float uCorpo; varying vec3 vN, vV;
      void main() {
        vec3 N = normalize(vN), V = normalize(vV); if (dot(N, V) < 0.0) N = -N;
        float k = 1.0 - clamp(dot(N, V), 0.0, 1.0), F = 0.05 + 0.90 * k * k * k * k;
        vec3 e = textureLod(tAmb, reflect(-V, N), 0.0).rgb;
        vec3 o = textureLod(tAmb, refract(-V, N, 0.72), 3.0).rgb;
        float borda = smoothstep(0.45, 0.95, k);
        float a = clamp(uCorpo + borda * 0.55, 0.0, 1.0);
        gl_FragColor = vec4(e * F + uTinta * (o * 0.55 + uAmbiente * 0.18) * a, a);
      }`,
        transparent: true,
        depthWrite: false,
        side: dupla ? THREE.DoubleSide : THREE.FrontSide,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
    });
}

/** Frasco âmbar: absorção que cresce com a espessura, nível do líquido e o fundo visto através do vidro. */
export function criarVidroAmbar(comuns) {
    return new THREE.ShaderMaterial({
        uniforms: { ...comuns, uNivel: { value: 1.72 } },
        vertexShader: /* glsl */ `
      varying vec3 vN, vW, vL, vC;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * normal; vW = w.xyz; vL = position; vC = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: /* glsl */ `
      ${FUNDO_GLSL}
      uniform vec3 uLuzDir, uLuzCor, uAmbiente; uniform float uNivel;
      varying vec3 vN, vW, vL, vC;
      void main() {
        vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
        float c = clamp(dot(N, V), 0.0, 1.0);
        vec3 g = refract(-V, N, 1.0 / 1.42);
        float raio = length(vL.xz), cheio = smoothstep(uNivel + 0.006, uNivel - 0.006, vL.y);
        vec3 p2 = vW + g * 2.0 * raio * max(-dot(g, N), 0.05);
        vec3 n2 = normalize(vec3(p2.x - vC.x, 0.0, p2.z - vC.z) + 1e-4);
        vec3 o = refract(g, -n2, 1.38);
        if (dot(o, o) < 0.01) o = reflect(g, -n2);
        vec3 b = fundo(p2, normalize(mix(-V, o, cheio)));
        float esp = 0.075 / max(c, 0.16) + 0.075 + cheio * raio * 0.16 * c + smoothstep(0.16, 0.0, vL.y) * 0.25;
        vec3 T = exp(-vec3(2.0, 6.4, 24.0) * esp);
        // brilho de dentro: a luz que entrou pelo lado oposto e se espalhou no âmbar
        float contra = pow(max(dot(-V, normalize(vec3(uLuzDir.x, 0.15, uLuzDir.z))), 0.0), 2.0) * 0.4 + 0.30 * (1.0 - c) + 0.10;
        vec3 cor = b * T * 1.15 + vec3(0.42, 0.135, 0.018) * (uLuzCor * 0.20 * contra + uAmbiente * 0.20) * (0.5 + 0.5 * cheio) * smoothstep(0.02, 0.35, c);
        float linha = exp(-pow((vL.y - uNivel) / 0.011, 2.0));
        cor = mix(cor, cor * 0.22, linha * 0.8) + vec3(0.55, 0.26, 0.07) * exp(-pow((vL.y - uNivel + 0.026) / 0.010, 2.0)) * 0.22 * c;
        float k = 1.0 - c, F = 0.045 + 0.90 * k * k * k * k * k;
        vec3 e = textureLod(tAmb, reflect(-V, N), 0.0).rgb;
        vec3 N2 = normalize(N + (N - V * c) * 0.12);
        cor = cor * (1.0 - F) + e * F + textureLod(tAmb, reflect(-V, N2), 1.0).rgb * F * 0.35 * vec3(1.0, 0.72, 0.40);
        gl_FragColor = vec4(cor, 1.0);
      }`,
    });
}

/** Vidro de cobalto: multiplica a luz que vem de trás. O amarelo do sódio some, o violeta do potássio passa. */
export function criarCobalto(comuns, largura, altura) {
    const grupo = new THREE.Group();
    const geo = new THREE.PlaneGeometry(largura, altura);
    const filtro = new THREE.Mesh(geo, new THREE.ShaderMaterial({
        vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * normal; vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: /* glsl */ `
      varying vec2 vU; varying vec3 vN, vV;
      void main() {
        float esp = 1.0 / max(abs(dot(normalize(vN), normalize(vV))), 0.25);
        vec2 b = min(vU, 1.0 - vU);
        esp *= 1.0 + 0.5 * exp(-min(b.x, b.y) * 40.0);
        gl_FragColor = vec4(exp(-vec3(2.5, 3.9, 0.08) * esp), 1.0);
      }`,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.CustomBlending,
        blendSrc: THREE.ZeroFactor,
        blendDst: THREE.SrcColorFactor,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.OneFactor,
    }));
    const uBrilho = { value: 0 };
    const face = new THREE.Mesh(geo, new THREE.ShaderMaterial({
        uniforms: { tAmb: comuns.tAmb, uBrilho },
        vertexShader: 'varying vec3 vN, vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * normal; vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: /* glsl */ `
      uniform samplerCube tAmb; uniform float uBrilho; varying vec3 vN, vV;
      void main() {
        vec3 N = normalize(vN), V = normalize(vV); if (dot(N, V) < 0.0) N = -N;
        float k = 1.0 - dot(N, V), F = 0.045 + 0.9 * k * k * k * k * k;
        gl_FragColor = vec4(textureLod(tAmb, reflect(-V, N), 0.0).rgb * F + vec3(0.004, 0.014, 0.075) * (0.6 + uBrilho), 1.0);
      }`,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
    }));
    filtro.renderOrder = 24;
    face.renderOrder = 25;
    face.position.z = 0.026;
    filtro.layers.set(CAMADA.VIDRO);
    face.layers.set(CAMADA.VIDRO);
    grupo.add(filtro, face);
    return { grupo, uBrilho };
}
