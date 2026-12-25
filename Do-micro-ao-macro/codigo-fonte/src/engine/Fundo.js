import * as THREE from 'three';

// Ar de cada escala: [alto, horizonte, baixo, véu, força do véu, faixa da Via Láctea, altura do horizonte]
const AR = {
  quark:           ['#0b0410', '#1f0b0c', '#0a0409', '#5a2212', 0.55, 0, 0],
  proton:          ['#0a0712', '#1b0f16', '#070610', '#4a2418', 0.5, 0, 0],
  nucleus:         ['#070a18', '#101a30', '#06060f', '#2b3f78', 0.45, 0, 0],
  atom:            ['#050b18', '#0a1c30', '#050813', '#1d5676', 0.45, 0, 0],
  nucleotide:      ['#04101a', '#08222b', '#040a12', '#176060', 0.45, 0, 0],
  dna:             ['#04111a', '#082428', '#030a10', '#1c6a5c', 0.45, 0, 0],
  chromatin:       ['#0b0918', '#1b1530', '#080612', '#5a3a86', 0.5, 0, 0],
  cell:            ['#06121f', '#0c2436', '#050c16', '#1d587c', 0.55, 0, 0],
  bloodstream:     ['#1c060a', '#34090f', '#150407', '#7a1c22', 0.6, 0, 0],
  vascular_hand:   ['#100812', '#241019', '#0b060c', '#5c2230', 0.5, 0, 0],
  human:           ['#03060f', '#2a2f4c', '#141829', '#3a4878', 0.2, 0.28, 1],
  mountain_valley: ['#0a1a38', '#5c7da6', '#142036', '#9db4d6', 0.25, 0.35, 1],
  low_orbit:       ['#02040b', '#050c18', '#02040a', '#123a3c', 0.25, 0.15, 0],
  earth:           ['#010208', '#030816', '#010208', '#10254a', 0.25, 0.14, 0],
  earth_moon:      ['#010208', '#040814', '#010208', '#1a2748', 0.25, 0.16, 0],
  solar_system:    ['#020208', '#0a0710', '#020208', '#3a2014', 0.3, 0.16, 0],
  interstellar:    ['#04030e', '#0b0a20', '#04030c', '#382a66', 0.5, 0.2, 0],
  nebula:          ['#0a0416', '#1c0a28', '#07030f', '#6a2a62', 0.7, 0, 0],
  milky_way:       ['#020208', '#070816', '#020208', '#1d2148', 0.35, 0, 0],
  local_group:     ['#010207', '#050713', '#010207', '#191f42', 0.35, 0, 0],
  laniakea:        ['#020208', '#090714', '#020207', '#33204a', 0.35, 0, 0],
  cosmic_web:      ['#020209', '#090718', '#020208', '#2f2358', 0.45, 0, 0]
};
const CHAVES = ['uAlto', 'uHorizonte', 'uBaixo', 'uVeu'];

// Cúpula que acompanha a câmera. O ruído é calculado por vértice: véus são
// largos e suaves, então a tela inteira sai quase de graça.
export class Fundo {
  constructor(ids) {
    this.ar = ids.map(id => {
      const a = AR[id];
      return { cores: a.slice(0, 4).map(c => new THREE.Color(c)), num: a.slice(4) };
    });
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAlto: { value: new THREE.Color() },
        uHorizonte: { value: new THREE.Color() },
        uBaixo: { value: new THREE.Color() },
        uVeu: { value: new THREE.Color() },
        uNum: { value: new THREE.Vector3() }
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uAlto, uHorizonte, uBaixo, uVeu, uNum;
        varying vec3 vCor;
        float h(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float n(vec3 x) {
          vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z);
        }
        float fbm(vec3 p) { return n(p) * 0.5 + n(p * 2.1 + 3.7) * 0.27 + n(p * 4.3 - 1.9) * 0.15 + n(p * 8.9 + 5.1) * 0.08; }
        void main() {
          vec3 d = normalize(position);
          float y = d.y;
          // Céu aberto tem horizonte marcado; dentro da matéria o tom só respira.
          float largura = mix(1.1, 0.34, uNum.z);
          float alto = smoothstep(0.0, largura, y);
          float baixo = smoothstep(0.0, mix(1.1, 0.2, uNum.z), -y);
          vec3 cor = mix(uHorizonte, uAlto, alto);
          cor = mix(cor, uBaixo, baixo);
          float v = fbm(d * 2.3 + vec3(uTime * 0.012, 0.0, -uTime * 0.009));
          float v2 = fbm(d * 3.1 + v * 1.4 + 7.0);
          cor += uVeu * uNum.x * 0.5 * smoothstep(0.42, 0.86, v * 0.55 + v2 * 0.55);
          float eixo = dot(d, normalize(vec3(0.27, -0.92, -0.27)));
          float nuvem = fbm(d * 7.0 + 11.0);
          float faixa = exp(-eixo * eixo * 34.0) * (0.2 + 2.2 * nuvem * nuvem);
          float fenda = exp(-pow(abs(eixo + (nuvem - 0.5) * 0.12), 2.0) * 420.0) * 0.6;
          cor += (vec3(0.07, 0.085, 0.15) + vec3(0.17, 0.11, 0.08) * nuvem) * faixa * (1.0 - fenda) * uNum.y * smoothstep(-0.05, 0.25, y + 1.0 - uNum.z);
          vCor = cor;
          vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * d, 1.0);
          gl_Position = p.xyww;
        }
      `,
      fragmentShader: 'varying vec3 vCor; void main() { gl_FragColor = vec4(vCor, 1.0); }',
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 80), this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1000;
    this.neblina = new THREE.Color();
  }

  // Mistura o ar da escala i com o da seguinte.
  update(tempo, i, j, tr) {
    const a = this.ar[i];
    const b = this.ar[j];
    const u = this.mat.uniforms;
    u.uTime.value = tempo;
    CHAVES.forEach((k, c) => u[k].value.copy(a.cores[c]).lerp(b.cores[c], tr));
    u.uNum.value.set(...a.num.map((v, c) => v + (b.num[c] - v) * tr));
    this.neblina.copy(u.uHorizonte.value);
  }
}
