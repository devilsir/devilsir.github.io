// Chama, bolhas, flocos, vapor, faíscas e as manchas de luz que os tubos projetam na bancada.
import * as THREE from 'three';
import { CAMADA, LUZ_DIR } from './estudio.js';
import { TUBO } from './vidro.js';

/** Muitas partículas num desenho só. Cada uma guarda posição, tamanho, opacidade e semente na própria matriz. */
export class Enxame extends THREE.InstancedMesh {
    constructor(quantas, material, camada, ordem) {
        super(new THREE.PlaneGeometry(1, 1), material, quantas);
        this.frustumCulled = false;
        this.renderOrder = ordem;
        this.layers.set(camada);
        this.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.instanceMatrix.array.fill(0);
        this.vivas = 0;
        this.count = 0;
    }
    comecar() { this.vivas = 0; }
    por(x, y, z, tamanho, opacidade = 1, semente = 0) {
        const m = this.instanceMatrix.array, o = this.vivas++ * 16;
        m[o] = tamanho;
        m[o + 5] = opacidade;
        m[o + 10] = semente;
        m[o + 12] = x;
        m[o + 13] = y;
        m[o + 14] = z;
        m[o + 15] = 1;
    }
    terminar() {
        this.count = this.vivas;
        this.visible = this.vivas > 0;
        if (this.visible) this.instanceMatrix.needsUpdate = true;
    }
}

// Quadrado sempre de frente para a câmera. Dentro do tubo, o líquido alarga o que se vê (lente cilíndrica).
const VERT = /* glsl */ `
uniform vec2 uEixo; uniform float uLente, uAvanco, uEstica;
varying vec2 vQ; varying float vA, vS; varying vec3 vW;
void main() {
  vec4 c = modelMatrix * vec4(instanceMatrix[3].xyz, 1.0);
  vec4 mv = viewMatrix * c, centro = mv;
  if (uLente > 0.0) {
    vec4 eixo = viewMatrix * vec4(uEixo.x, c.y, uEixo.y, 1.0);
    float dx = clamp((mv.x - eixo.x) * (1.0 + uLente), -0.375, 0.375);
    mv.x = eixo.x + dx;
    centro = vec4(mv.xy, eixo.z + sqrt(0.1936 - dx * dx) + 0.012, 1.0);
  }
  mv.xy += position.xy * vec2(1.0, uEstica) * instanceMatrix[0][0];
  vQ = position.xy * 2.0; vA = instanceMatrix[1][1]; vS = instanceMatrix[2][2]; vW = c.xyz;
  gl_Position = projectionMatrix * mv;
  if (uAvanco > 0.0) { vec4 f = projectionMatrix * vec4(centro.xyz, 1.0); gl_Position.z = f.z / f.w * gl_Position.w; }
}`;

function materialEnxame(uniforms, fragmentShader, extra = {}) {
    return new THREE.ShaderMaterial({
        uniforms: { uEixo: { value: new THREE.Vector2() }, uLente: { value: 0 }, uAvanco: { value: 0 }, uEstica: { value: 1 }, ...uniforms },
        vertexShader: VERT,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        ...extra,
    });
}

export function criarBolhas(comuns, quantas) {
    const mat = materialEnxame({ tAmb: comuns.tAmb, uCor: { value: new THREE.Color(1, 1, 1) }, uAmbiente: comuns.uAmbiente, uLente: { value: 0.28 }, uAvanco: { value: 1 } }, /* glsl */ `
    uniform samplerCube tAmb; uniform vec3 uCor, uAmbiente; varying vec2 vQ; varying float vA;
    void main() {
      float r2 = dot(vQ, vQ); if (r2 > 1.0) discard;
      vec3 n = vec3(vQ, sqrt(1.0 - r2));
      vec3 N = (vec4(n, 0.0) * viewMatrix).xyz, V = (vec4(0.0, 0.0, 1.0, 0.0) * viewMatrix).xyz;
      float k = 1.0 - n.z, F = 0.04 + 0.96 * pow(k, 2.6);
      vec3 e = textureLod(tAmb, reflect(-V, N), 1.0).rgb;
      // bolha dentro da água: miolo limpo, anel escuro e aro claro
      float anel = smoothstep(0.42, 0.80, r2) * smoothstep(1.0, 0.86, r2);
      float aro = smoothstep(0.80, 0.92, r2) * smoothstep(1.0, 0.95, r2);
      float luz = smoothstep(0.35, 0.05, length(vQ - vec2(-0.28, 0.42)));
      vec3 c = e * F * 0.85 + uCor * (uAmbiente * aro * 1.5 + luz * 0.55);
      float a = (0.05 + anel * 0.38 + aro * 0.35) * smoothstep(1.0, 0.93, r2);
      gl_FragColor = vec4(c * vA * smoothstep(1.0, 0.93, r2), a * vA);
    }`);
    return new Enxame(quantas, mat, CAMADA.VIDRO, 10);
}

/** Flocos do precipitado caindo: contorno irregular e luz de cima. */
export function criarFlocos(comuns, quantos) {
    const mat = materialEnxame({
        tRuido: comuns.tRuido, uCorA: { value: new THREE.Color() }, uCorB: { value: new THREE.Color() }, uLuzCor: comuns.uLuzCor, uAmbiente: comuns.uAmbiente,
        uTempo: comuns.uTempo, uFaisca: { value: 0 }, uLente: { value: 0.26 }, uAvanco: { value: 1 },
    }, /* glsl */ `
    precision highp sampler3D; uniform sampler3D tRuido; uniform vec3 uCorA, uCorB, uLuzCor, uAmbiente; uniform float uTempo, uFaisca;
    varying vec2 vQ; varying float vA, vS;
    void main() {
      vec4 n = texture(tRuido, vec3(vQ * 0.17 + vS * 3.7, vS * 7.1));
      float d = length(vQ) + (n.r - 0.5) * 0.9 + (n.b - 0.5) * 0.5;
      float a = smoothstep(0.86, 0.52, d) * vA; if (a < 0.01) discard;
      vec3 alb = mix(uCorA, uCorB, step(0.66, fract(vS * 13.7)));
      float luz = 0.45 + 0.55 * smoothstep(-0.8, 0.8, vQ.y + vQ.x * 0.4 + (n.g - 0.5));
      float pisca = uFaisca * pow(max(sin(uTempo * 2.3 + vS * 91.0), 0.0), 24.0);
      gl_FragColor = vec4((alb * (uAmbiente + uLuzCor * luz * 0.75) + uLuzCor * pisca * 2.5) * a, a);
    }`);
    return new Enxame(quantos, mat, CAMADA.VIDRO, 9);
}

/** Vapor e fumaça: rolos macios recortados pelo ruído 3D, iluminados pelo lado da lâmpada. */
export function criarVapor(comuns, quantos) {
    const mat = materialEnxame({ tRuido: comuns.tRuido, uCor: { value: new THREE.Color(1, 1, 1) }, uLuzCor: comuns.uLuzCor, uAmbiente: comuns.uAmbiente, uTempo: comuns.uTempo, uEstica: { value: 1.25 } }, /* glsl */ `
    precision highp sampler3D; uniform sampler3D tRuido; uniform vec3 uCor, uLuzCor, uAmbiente; uniform float uTempo;
    varying vec2 vQ; varying float vA, vS;
    void main() {
      float r = length(vQ); if (r > 1.0) discard;
      vec3 q = vec3(vQ * 0.24 + vS * 5.3, vS * 3.1 + uTempo * 0.05);
      vec4 w = texture(tRuido, q * 0.7 + vec3(0.0, -uTempo * 0.03, 0.0));
      vec4 n = texture(tRuido, q * 1.5 + w.rgb * 0.35);
      float d = smoothstep(1.0, 0.10, r + (w.g - 0.5) * 0.7) * smoothstep(0.30, 0.80, n.r * 0.6 + w.r * 0.55);
      float a = d * vA;
      float luz = 0.40 + 0.60 * smoothstep(-0.9, 0.9, vQ.x * 0.5 + vQ.y * 0.7 + (n.g - 0.5) * 1.4);
      gl_FragColor = vec4(uCor * (uAmbiente * 0.9 + uLuzCor * luz * 0.55) * a, a);
    }`);
    return new Enxame(quantos, mat, CAMADA.VIDRO, 16);
}

export function criarFaiscas(quantas) {
    const mat = materialEnxame({ uCor: { value: new THREE.Color(1, 0.8, 0.3) }, uEstica: { value: 2.6 } }, /* glsl */ `
    uniform vec3 uCor; varying vec2 vQ; varying float vA;
    void main() { float g = exp(-dot(vQ, vQ) * 4.5) - 0.011; if (g <= 0.0) discard; gl_FragColor = vec4((uCor * 5.0 + vec3(1.2)) * g * vA, 0.0); }`);
    return new Enxame(quantas, mat, CAMADA.VIDRO, 22);
}

/** Bico de Bunsen: cone azul fino, manto quase transparente e a cor do sal subindo a partir da alça. */
export function criarChama(comuns) {
    const L = 1.9, A = 3.3;
    const geo = new THREE.PlaneGeometry(L, A);
    geo.translate(0, A / 2, 0);
    const uniforms = {
        tRuido: comuns.tRuido, uTempo: comuns.uTempo,
        uSal: { value: 0 }, uCorSal: { value: new THREE.Color(1, 0.6, 0.1) },
        uSodio: { value: 0 }, uAlcaY: { value: 0.76 }, uAlcaX: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: /* glsl */ `
      varying vec2 vQ;
      void main() {
        vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 olho = cameraPosition - c; olho.y = 0.0;
        vec3 dir = normalize(cross(vec3(0.0, 1.0, 0.0), normalize(olho)));
        vQ = position.xy;
        gl_Position = projectionMatrix * viewMatrix * vec4(c + dir * position.x + vec3(0.0, position.y, 0.0), 1.0);
      }`,
        fragmentShader: /* glsl */ `
      precision highp sampler3D; uniform sampler3D tRuido;
      uniform float uTempo, uSal, uSodio, uAlcaY, uAlcaX; uniform vec3 uCorSal;
      varying vec2 vQ;
      // quanto de uma casca de raio r e espessura e o olhar atravessa: a borda brilha mais, como na chama real
      float casca(float x, float r, float e) { float i = max(r - e, 0.0); return sqrt(max(r * r - x * x, 0.0)) - sqrt(max(i * i - x * x, 0.0)); }
      void main() {
        float y = vQ.y, t = uTempo;
        float balanca = (sin(t * 6.1 - y * 2.7) * 0.026 + sin(t * 11.3 - y * 4.9) * 0.012) * smoothstep(0.3, 2.4, y);
        float x = vQ.x - balanca;
        x += (texture(tRuido, vec3(x * 0.8, y * 0.55 - t * 1.25, t * 0.17)).g - 0.5) * 0.16 * smoothstep(0.5, 2.3, y);
        vec4 n = texture(tRuido, vec3(x * 0.55, y * 0.30 - t * 0.95, t * 0.13));
        vec4 m = texture(tRuido, vec3(x * 1.7 + 0.3, y * 0.62 - t * 1.7, t * 0.21));
        // cone interno
        float hc = 0.64 + sin(t * 17.0) * 0.008, fc = clamp(y / hc, 0.0, 1.0);
        float rc = 0.158 * pow(1.0 - fc, 0.72);
        float cone = casca(x, rc, 0.020) * step(y, hc) * smoothstep(0.0, 0.03, y);
        float ponta = exp(-(x * x / 0.0016 + pow(y - hc + 0.02, 2.0) / 0.0030));
        // manto externo
        float H = 1.72 + uSal * 0.75 + (n.r - 0.5) * 0.55 + sin(t * 8.3) * 0.04;
        float g = clamp(y / H, 0.0, 1.0);
        float ro = (0.160 * (1.0 - g * g) + (0.20 + 0.13 * uSal) * pow(g, 0.72) * pow(1.0 - g, 0.66)) * (1.0 + (m.g - 0.5) * 0.40 * g);
        float manto = casca(x, ro, 0.075 + 0.10 * g) * smoothstep(0.0, 0.10, y);
        float miolo = sqrt(max(ro * ro - x * x, 0.0));
        vec3 c = vec3(0.13, 0.62, 1.0) * (cone * 26.0 + ponta * 0.8) + vec3(0.13, 0.24, 0.95) * manto * 2.6 + vec3(0.05, 0.10, 0.42) * miolo * 0.8;
        // sal: a cor só existe da alça para cima, e abre em leque dentro do manto
        float ys = y - uAlcaY + 0.03, xs = x - uAlcaX * smoothstep(0.7, 0.0, ys);
        float sobe = smoothstep(-0.05, 0.08, ys);
        float rs = ro * (1.0 - exp(-(0.050 + max(ys, 0.0) * 0.55) / max(ro, 0.02)));
        float pluma = sqrt(max(rs * rs - xs * xs, 0.0)) * sobe;
        float veu = miolo * smoothstep(-0.25, 0.5, ys);
        float fio = 0.55 + 1.10 * smoothstep(0.35, 0.75, m.r * 0.6 + n.b * 0.5);
        float brasa = exp(-(xs * xs + ys * ys * 0.7) / 0.007);
        vec3 emite = uCorSal * uSal + vec3(1.0, 0.56, 0.02) * uSodio;
        c *= 1.0 - 0.75 * min(uSal + uSodio, 1.0) * smoothstep(-0.05, 0.35, ys);
        c += emite * (pluma * fio * 6.2 + veu * 2.1 + brasa * 4.0) + 0.30 * min(uSal + uSodio, 1.0) * brasa;
        if (max(c.r, max(c.g, c.b)) < 0.012) discard;
        gl_FragColor = vec4(c, 1.0);
      }`,
        transparent: true,
        depthWrite: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
    });
    const malha = new THREE.Mesh(geo, mat);
    malha.frustumCulled = false;
    malha.renderOrder = 20;
    malha.layers.set(CAMADA.VIDRO);
    return { malha, uniforms };
}

/** Sombra e luz concentrada que cada tubo joga na base e na bancada: a cor da mancha é a cor da solução. */
export function criarManchas(posicoesX) {
    const uniforms = {
        uCor: { value: posicoesX.map(() => new THREE.Vector3(1, 1, 1)) },
        uTurvo: { value: posicoesX.map(() => 0) },
        uLeito: { value: posicoesX.map(() => 0) },
        uLuzCor: { value: new THREE.Color(1, 0.9, 0.75) },
    };
    const mat = new THREE.ShaderMaterial({
        uniforms,
        vertexShader: 'attribute vec3 aM; varying vec2 vQ; varying float vI; void main(){ vQ = aM.xy; vI = aM.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `
      uniform vec3 uCor[5], uLuzCor; uniform float uTurvo[5], uLeito[5]; varying vec2 vQ; varying float vI;
      void main() {
        int i = int(vI + 0.5); vec3 cor = uCor[i]; float tv = uTurvo[i], lt = uLeito[i];
        float y = vQ.y, x = abs(vQ.x), pen = 0.05 + y * 0.045;
        float r = y < 0.44 ? sqrt(max(0.1936 - (0.44 - y) * (0.44 - y), 0.0)) : 0.44;
        float dentro = smoothstep(r + pen, r - pen, x);
        float liq = smoothstep(1.88 + pen, 1.88 - pen, y);
        float borda = smoothstep(r - 0.17, r - 0.01, x);
        float solido = smoothstep(lt + pen, lt - pen * 0.5, y);
        float esc = dentro * mix(0.10 + 0.40 * borda, mix(0.52, 0.80, tv), liq);
        esc = mix(esc, dentro * 0.85, solido);
        float foco = exp(-pow(vQ.x / (0.055 + 0.035 * y), 2.0)) * 1.35 + exp(-pow(vQ.x / 0.19, 2.0)) * 0.30;
        float fim = smoothstep(2.95, 2.6, y);
        vec3 luz = cor * uLuzCor * foco * liq * dentro * (1.0 - tv) * (1.0 - solido) * smoothstep(0.02, 0.35, y);
        luz += uLuzCor * 0.10 * smoothstep(r - 0.09, r - 0.03, x) * dentro * (1.0 - liq);
        gl_FragColor = vec4(luz * 0.24 * fim, esc * fim * 0.8);
      }`,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    const hx = -LUZ_DIR.x / LUZ_DIR.y, hz = -LUZ_DIR.z / LUZ_DIR.y, m = Math.hypot(hx, hz);
    const px = -hz / m, pz = hx / m;
    const montar = (altura, vMax) => {
        const pos = [], a = [], idx = [];
        posicoesX.forEach((x, i) => {
            const n = pos.length / 3;
            for (const [u, v] of [[-0.62, 0], [0.62, 0], [0.62, vMax], [-0.62, vMax]]) {
                const k = TUBO.base - altura + v;
                pos.push(x + hx * k + px * u, altura, hz * k + pz * u);
                a.push(u, v, i);
            }
            idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
        });
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute('aM', new THREE.Float32BufferAttribute(a, 3));
        geo.setIndex(idx);
        const malha = new THREE.Mesh(geo, mat);
        mat.side = THREE.DoubleSide;
        malha.frustumCulled = false;
        malha.layers.set(CAMADA.OPACO_SEM_REFLEXO);
        return malha;
    };
    return { bancada: montar(0.006, 2.94), base: montar(0.284, 1.36), uniforms };
}
