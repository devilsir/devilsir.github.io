// Do desenho à tela: imagem em alta faixa de luz, reflexo da bancada, foco da lente, brilho e revelação.
import * as THREE from 'three';
import { CAMADA } from './estudio.js';

const VERT = 'varying vec2 vU; void main(){ vU = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const REDUZIR = /* glsl */ `
uniform sampler2D tCena; uniform highp sampler2D tZ; uniform vec2 uPx, uCam; uniform vec3 uFoco; varying vec2 vU;
float coc(vec2 u) {
  float z = texture2D(tZ, u).r * 2.0 - 1.0;
  float d = 2.0 * uCam.x * uCam.y / (uCam.y + uCam.x - z * (uCam.y - uCam.x));
  float k = (1.0 / uFoco.x - 1.0 / d) * uFoco.y;
  return clamp(k < 0.0 ? k * 0.45 : k, -1.0, 1.0);
}
void main() {
  vec3 c = vec3(0.0); float s = 0.0, k = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 u = vU + (vec2(float(i & 1), float(i >> 1)) - 0.5) * uPx;
    vec3 a = min(texture2D(tCena, u).rgb, vec3(30.0));
    float w = 1.0 / (1.0 + max(a.r, max(a.g, a.b)));
    c += a * w; s += w; k += coc(u) * 0.25;
  }
  gl_FragColor = vec4(c / s, k);
}`;

const DESFOCAR = /* glsl */ `
uniform sampler2D tMeia; uniform vec2 uPx; uniform float uRaio; varying vec2 vU;
void main() {
  vec4 c0 = texture2D(tMeia, vU);
  float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
  vec3 c = c0.rgb; float s = 1.0;
  float maior = abs(c0.a);
  for (int i = 1; i < 13; i++) {
    float r = sqrt(float(i) / 12.5) * uRaio, a = float(i) * 2.3999632 + g;
    vec4 v = texture2D(tMeia, vU + vec2(cos(a), sin(a)) * r * uPx);
    // o que está atrás não pode vazar para cima de quem está em foco
    float k = v.a > c0.a ? min(abs(v.a), abs(c0.a) + 0.02) : abs(v.a);
    float w = clamp(k * uRaio - r + 1.0, 0.0, 1.0);
    c += v.rgb * w; s += w;
  }
  gl_FragColor = vec4(c / s, maior);
}`;

const DESCER = /* glsl */ `
uniform sampler2D tA; uniform vec2 uPx; uniform float uCorte; varying vec2 vU;
vec3 f(vec2 u) { vec3 c = texture2D(tA, u).rgb; float m = max(c.r, max(c.g, c.b)); return uCorte > 0.0 ? c * smoothstep(uCorte, uCorte * 3.0, m) : c; }
void main() {
  vec2 p = uPx;
  gl_FragColor = vec4(f(vU) * 0.25 + (f(vU + p) + f(vU - p) + f(vU + vec2(p.x, -p.y)) + f(vU + vec2(-p.x, p.y))) * 0.125
    + (f(vU + vec2(p.x * 2.0, 0.0)) + f(vU - vec2(p.x * 2.0, 0.0)) + f(vU + vec2(0.0, p.y * 2.0)) + f(vU - vec2(0.0, p.y * 2.0))) * 0.0625, 1.0);
}`;

const SUBIR = /* glsl */ `
uniform sampler2D tA, tB; uniform vec2 uPx; varying vec2 vU;
void main() {
  vec2 p = uPx; vec3 b = vec3(0.0);
  b += texture2D(tB, vU + p).rgb + texture2D(tB, vU - p).rgb + texture2D(tB, vU + vec2(p.x, -p.y)).rgb + texture2D(tB, vU + vec2(-p.x, p.y)).rgb;
  gl_FragColor = vec4(texture2D(tA, vU).rgb + b * 0.25 * 0.85, 1.0);
}`;

const REVELAR = /* glsl */ `
uniform sampler2D tCena, tFoco, tBrilho; uniform highp sampler2D tZ; uniform vec2 uCam; uniform vec3 uFoco;
uniform float uExpo, uTemFoco, uTemBrilho, uGrao; uniform vec2 uPx; varying vec2 vU;
float coc(vec2 u) {
  float z = texture2D(tZ, u).r * 2.0 - 1.0;
  float d = 2.0 * uCam.x * uCam.y / (uCam.y + uCam.x - z * (uCam.y - uCam.x));
  float k = (1.0 / uFoco.x - 1.0 / d) * uFoco.y;
  return clamp(k < 0.0 ? k * 0.45 : k, -1.0, 1.0);
}
// bordas: acha a direção do degrau pela luminância e mistura ao longo dela
float tom(vec3 c) { float l = dot(c, vec3(0.30, 0.59, 0.11)); return l / (0.35 + l); }
vec3 suavizar(vec2 u) {
  vec3 m = texture2D(tCena, u).rgb;
  float a = tom(texture2D(tCena, u + vec2(-0.5, -0.5) * uPx).rgb), b = tom(texture2D(tCena, u + vec2(0.5, -0.5) * uPx).rgb);
  float c = tom(texture2D(tCena, u + vec2(-0.5, 0.5) * uPx).rgb), d = tom(texture2D(tCena, u + vec2(0.5, 0.5) * uPx).rgb), e = tom(m);
  float lo = min(e, min(min(a, b), min(c, d))), hi = max(e, max(max(a, b), max(c, d)));
  if (hi - lo < max(0.025, hi * 0.07)) return m;
  vec2 dir = vec2(-((a + b) - (c + d)), (a + c) - (b + d));
  float r = max((a + b + c + d) * 0.03, 0.004);
  dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + r), -7.0, 7.0) * uPx;
  vec3 p = 0.5 * (texture2D(tCena, u - dir * 0.1667).rgb + texture2D(tCena, u + dir * 0.1667).rgb);
  vec3 q = p * 0.5 + 0.25 * (texture2D(tCena, u - dir * 0.5).rgb + texture2D(tCena, u + dir * 0.5).rgb);
  float l = tom(q);
  return l < lo || l > hi ? p : q;
}
// curva neutra: segura as altas luzes sem lavar a cor das soluções
vec3 revelar(vec3 c) {
  float x = min(c.r, min(c.g, c.b)), o = x < 0.08 ? x - 6.25 * x * x : 0.04;
  c -= o;
  float p = max(c.r, max(c.g, c.b)), ini = 0.70;
  if (p > ini) {
    float d = 1.0 - ini, np = 1.0 - d * d / (p + d - ini);
    c *= np / p;
    float g = 1.0 - 1.0 / (0.07 * (p - np) + 1.0);
    c = mix(c, vec3(np), g);
  }
  return c;
}
void main() {
  vec3 c = suavizar(vU);
  if (uTemFoco > 0.5) {
    vec4 b = texture2D(tFoco, vU);
    c = mix(c, b.rgb, smoothstep(0.10, 0.38, max(abs(coc(vU)), b.a * 0.6)));
  }
  if (uTemBrilho > 0.5) c += texture2D(tBrilho, vU).rgb * 0.055;
  vec2 q = vU - 0.5;
  c *= uExpo * (1.0 - 0.42 * smoothstep(0.25, 0.85, dot(q, q) * 1.6));
  c = revelar(c);
  // sombras levemente frias, meio-tom com mais contraste
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
  c += vec3(0.0008, 0.0020, 0.0034);
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  float r = fract(sin(dot(gl_FragCoord.xy + uGrao, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(c + (r - 0.5) * 0.014, 1.0);
}`;

/** Cuida dos alvos de desenho e da sequência: reflexo, opacos, vidros, foco, brilho e tela. */
export class Filme {
    constructor(renderer, { reflexo = true, foco = true, brilho = true, escala = 1.2 } = {}) {
        this.r = renderer;
        this.op = { reflexo, foco, brilho };
        // a imagem é montada um pouco maior que a tela e as bordas são suavizadas na revelação:
        // numa placa simples sai mais nítido e mais barato que a suavização por hardware
        this.escala = escala;
        this.exposicao = 1;
        const cor = { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
        const zCena = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
        this.cena = new THREE.WebGLRenderTarget(4, 4, { ...cor, depthBuffer: true, depthTexture: zCena });
        if (reflexo) {
            const z = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
            this.espelho = new THREE.WebGLRenderTarget(4, 4, { ...cor, depthBuffer: true, depthTexture: z, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
        }
        const meia = { ...cor, type: THREE.HalfFloatType, format: THREE.RGBAFormat };
        this.meia = new THREE.WebGLRenderTarget(4, 4, meia);
        this.foco = new THREE.WebGLRenderTarget(4, 4, meia);
        this.desce = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, cor));
        this.sobe = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(4, 4, cor));
        this.fundo = new THREE.WebGLRenderTarget(4, 4, cor);
        this.olho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        this.palco = new THREE.Scene();
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
        this.tri = new THREE.Mesh(geo);
        this.tri.frustumCulled = false;
        this.palco.add(this.tri);
        const passe = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
        const v2 = () => ({ value: new THREE.Vector2() });
        this.uCam = { value: new THREE.Vector2(0.1, 120) };
        this.uFoco = { value: new THREE.Vector3(12, 1, 0) };
        this.pReduzir = passe(REDUZIR, { tCena: { value: this.cena.texture }, tZ: { value: zCena }, uPx: v2(), uCam: this.uCam, uFoco: this.uFoco });
        this.pDesfocar = passe(DESFOCAR, { tMeia: { value: this.meia.texture }, uPx: v2(), uRaio: { value: 9 } });
        this.pDescer = passe(DESCER, { tA: { value: null }, uPx: v2(), uCorte: { value: 0 } });
        this.pSubir = passe(SUBIR, { tA: { value: null }, tB: { value: null }, uPx: v2() });
        this.pCopiar = passe('uniform sampler2D tA; varying vec2 vU; void main(){ gl_FragColor = vec4(texture2D(tA, vU).rgb, 1.0); }', { tA: { value: null } });
        this.pRevelar = passe(REVELAR, {
            tCena: { value: this.cena.texture }, tZ: { value: zCena }, tFoco: { value: this.foco.texture }, tBrilho: { value: this.sobe[0].texture },
            uCam: this.uCam, uFoco: this.uFoco, uExpo: { value: 1 }, uTemFoco: { value: 0 }, uTemBrilho: { value: brilho ? 1 : 0 }, uGrao: { value: 0 },
            uPx: v2(),
        });
        this.camEspelho = new THREE.PerspectiveCamera();
        this.camEspelho.layers.mask = (1 << CAMADA.OPACO) | (1 << CAMADA.VIDRO);
        this._m = new THREE.Matrix4();
        this._a = new THREE.Vector3();
        this._b = new THREE.Vector3();
        this._tam = new THREE.Vector2();
    }
    get materiais() { return [this.pReduzir, this.pDesfocar, this.pDescer, this.pSubir, this.pCopiar, this.pRevelar]; }
    ajustar() {
        const t = this.r.getDrawingBufferSize(this._tam);
        const w = Math.max(16, Math.round(t.x * this.escala)), h = Math.max(16, Math.round(t.y * this.escala));
        if (w === this.w && h === this.h) return;
        this.w = w;
        this.h = h;
        this.vez = false; // tamanho novo: o reflexo precisa ser refeito já neste quadro
        const s = (rt, d) => rt.setSize(Math.max(2, Math.ceil(w / d)), Math.max(2, Math.ceil(h / d)));
        this.cena.setSize(w, h);
        if (this.espelho) s(this.espelho, 2.5);
        s(this.fundo, 1.5);
        s(this.meia, 2);
        s(this.foco, 2);
        this.desce.forEach((rt, i) => s(rt, 4 * 2 ** i));
        this.sobe.forEach((rt, i) => s(rt, 4 * 2 ** i));
    }
    passar(mat, destino) {
        this.tri.material = mat;
        this.r.setRenderTarget(destino);
        this.r.render(this.palco, this.olho);
    }
    refletir(cena, camera, bancada) {
        const c = this.camEspelho;
        // câmera refletida no plano y = 0
        camera.getWorldPosition(this._a);
        camera.getWorldDirection(this._b);
        c.position.set(this._a.x, -this._a.y, this._a.z);
        c.up.set(0, -1, 0);
        c.lookAt(this._a.x + this._b.x, -this._a.y - this._b.y, this._a.z + this._b.z);
        c.projectionMatrix.copy(camera.projectionMatrix);
        c.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
        c.near = camera.near;
        c.far = camera.far;
        c.updateMatrixWorld();
        this.r.setRenderTarget(this.espelho);
        this.r.clear();
        this.r.render(cena, c);
        const u = bancada.uniforms;
        this._m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
        u.uInvEspelho.value.copy(this._m).invert();
        u.uMatEspelho.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(this._m);
        u.tEspelho.value = this.espelho.texture;
        u.tEspelhoZ.value = this.espelho.depthTexture;
        u.uTemEspelho.value = 1;
    }
    desenhar(cena, camera, bancada, comFoco) {
        const r = this.r;
        this.ajustar();
        this.uCam.value.set(camera.near, camera.far);
        // reflexo e sombra se renovam em quadros alternados: a cena é lenta e a diferença não aparece
        this.vez = !this.vez;
        if (this.espelho && this.vez) {
            r.shadowMap.needsUpdate = true;
            this.refletir(cena, camera, bancada);
        }
        camera.layers.mask = (1 << CAMADA.OPACO) | (1 << CAMADA.OPACO_SEM_REFLEXO);
        if (!this.espelho) r.shadowMap.needsUpdate = this.vez;
        r.setRenderTarget(this.cena);
        r.clear();
        r.render(cena, camera);
        // os vidros enxergam os opacos por esta cópia
        this.pCopiar.uniforms.tA.value = this.cena.texture;
        this.passar(this.pCopiar, this.fundo);
        camera.layers.mask = (1 << CAMADA.VIDRO) | (1 << CAMADA.VIDRO_SEM_REFLEXO);
        r.setRenderTarget(this.cena);
        r.render(cena, camera);
        const foco = comFoco && this.op.foco;
        if (foco || this.op.brilho) {
            this.pReduzir.uniforms.uPx.value.set(1 / this.w, 1 / this.h);
            this.passar(this.pReduzir, this.meia);
        }
        if (foco) {
            this.pDesfocar.uniforms.uPx.value.set(1 / this.meia.width, 1 / this.meia.height);
            this.pDesfocar.uniforms.uRaio.value = this.meia.height * 0.017;
            this.passar(this.pDesfocar, this.foco);
        }
        if (this.op.brilho) {
            let ant = this.meia;
            this.desce.forEach((rt, i) => {
                this.pDescer.uniforms.tA.value = ant.texture;
                this.pDescer.uniforms.uPx.value.set(1 / ant.width, 1 / ant.height);
                this.pDescer.uniforms.uCorte.value = i === 0 ? 0.55 : 0;
                this.passar(this.pDescer, rt);
                ant = rt;
            });
            for (let i = 2; i >= 0; i--) {
                this.pSubir.uniforms.tA.value = this.desce[i].texture;
                this.pSubir.uniforms.tB.value = ant.texture;
                this.pSubir.uniforms.uPx.value.set(0.7 / ant.width, 0.7 / ant.height);
                this.passar(this.pSubir, this.sobe[i]);
                ant = this.sobe[i];
            }
        }
        const u = this.pRevelar.uniforms;
        u.uTemFoco.value = foco ? 1 : 0;
        u.uExpo.value = this.exposicao;
        u.uPx.value.set(1 / this.w, 1 / this.h);
        u.uGrao.value = (u.uGrao.value + 7.13) % 61;
        this.passar(this.pRevelar, null);
    }
    descartar() {
        [this.cena, this.espelho, this.meia, this.foco, this.fundo, ...this.desce, ...this.sobe].forEach((t) => t?.dispose());
        this.materiais.forEach((m) => m.dispose());
        this.tri.geometry.dispose();
    }
}
