import * as THREE from 'three';
import { TERRAS, GROENLANDIA, AGUAS, SERRAS, ARIDO, LUZES } from '../data/mundo.js';
import { GLSL_NOISE } from './shaders.js';

const L = 2048;
const A = 1024;

// Rascunho do mapa. Vermelho: terra. Verde: relevo. Azul: aridez.
// No segundo desenho, vermelho: população.
function desenharMapa() {
  const novo = () => {
    const c = document.createElement('canvas');
    c.width = L / 2;
    c.height = A / 2;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, c.width, c.height);
    g.setTransform(c.width / 360, 0, 0, -c.height / 180, c.width / 2, c.height / 2);
    return [c, g];
  };
  const [c1, g] = novo();
  const caminho = p => {
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
  };
  g.fillStyle = '#f00';
  TERRAS.forEach(p => { caminho(p); g.fill(); });
  g.fillStyle = '#ff0';
  caminho(GROENLANDIA);
  g.fill();
  g.fillStyle = '#000';
  AGUAS.forEach(p => { caminho(p); g.fill(); });
  g.globalCompositeOperation = 'lighter';
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = '#005500';
  SERRAS.forEach(([w, ...p]) => {
    (w > 0 ? [2, 1.3, 0.6] : [1.6]).forEach(k => {
      g.lineWidth = Math.abs(w) * k;
      caminho(p);
      g.stroke();
    });
  });
  const manchas = (ctx, lista, rgb) => lista.forEach(([x, y, rx, ry, f]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx * 1.35, ry * 1.35);
    const d = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    d.addColorStop(0, `rgba(${rgb},${f})`);
    d.addColorStop(0.5, `rgba(${rgb},${f * 0.8})`);
    d.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = d;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  });
  manchas(g, ARIDO, '0,0,255');
  const [c2, g2] = novo();
  g2.globalCompositeOperation = 'lighter';
  manchas(g2, LUZES, '255,0,0');
  return [c1, c2].map(c => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    return t;
  });
}

// As texturas da Terra são pintadas pela placa de vídeo: continentes reais,
// litoral recortado, climas por latitude, relevo, nuvens e cidades.
export function criarTerra(renderer) {
  const [mapa, gente] = desenharMapa();
  const alvo = cor => new THREE.WebGLRenderTarget(L, A, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    wrapS: THREE.RepeatWrapping,
    colorSpace: cor ? THREE.SRGBColorSpace : THREE.NoColorSpace,
    anisotropy: 4
  });
  const dia = alvo(true);
  const aux = alvo(false);

  const mat = new THREE.ShaderMaterial({
    uniforms: { tMapa: { value: mapa }, tGente: { value: gente }, uSaida: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D tMapa, tGente;
      uniform float uSaida;
      varying vec2 vUv;
      ${GLSL_NOISE}
      const float PI = 3.14159265;
      vec3 borrado(float r) {
        vec3 s = texture2D(tMapa, vUv).rgb * 2.0;
        float largo = 1.0 / max(0.15, sin(vUv.y * PI));
        for (int i = 0; i < 12; i++) {
          float a = float(i) * 2.399963;
          float d = sqrt((float(i) + 0.5) / 12.0) * r;
          s += texture2D(tMapa, vUv + vec2(cos(a) * largo, sin(a)) * d * vec2(1.0 / ${L}.0, 1.0 / ${A}.0)).rgb;
        }
        return s / 14.0;
      }
      void main() {
        float fi = vUv.x * 2.0 * PI;
        float te = (1.0 - vUv.y) * PI;
        vec3 d = vec3(-cos(fi) * sin(te), cos(te), sin(fi) * sin(te));
        float al = abs(vUv.y - 0.5) * 2.0;

        vec3 m = borrado(7.0);
        float perto = borrado(30.0).r;
        float n1 = fbm(d * 13.0 + 3.0) - 0.47;
        float n2 = fbm(d * 47.0 - 5.0) - 0.47;
        float terra = smoothstep(0.47, 0.53, m.r + n1 * 0.42 + n2 * 0.34);
        float umid = fbm(d * 6.0 + 21.0) - 0.47;
        float crista = 1.0 - abs(fbm(d * 26.0 + n1 * 2.0) * 2.0 - 0.94) * 2.4;
        float serra = clamp(m.g * 1.25, 0.0, 1.0) * (0.45 + 0.65 * clamp(crista, 0.0, 1.0));
        float gelo = smoothstep(0.84, 0.88, al + n1 * 0.16) + step(0.6, al) * smoothstep(0.35, 0.6, m.g) * smoothstep(0.62, 0.66, al);
        gelo = clamp(gelo, 0.0, 1.0);

        if (uSaida < 0.5) {
          vec3 c = mix(vec3(0.075, 0.20, 0.07), vec3(0.40, 0.38, 0.18), smoothstep(0.10, 0.24, al + umid * 0.45));
          c = mix(c, vec3(0.20, 0.29, 0.12), smoothstep(0.31, 0.42, al + umid * 0.2));
          c = mix(c, vec3(0.13, 0.21, 0.12), smoothstep(0.53, 0.62, al + umid * 0.15));
          c = mix(c, vec3(0.40, 0.38, 0.31), smoothstep(0.70, 0.78, al + umid * 0.15));
          float seco = smoothstep(0.24, 0.62, m.b + umid * 0.7);
          float ferro = clamp(0.5 + n1 * 2.4 + step(vUv.y, 0.42) * step(0.8, vUv.x) * 0.5, 0.0, 1.0);
          c = mix(c, mix(vec3(0.80, 0.63, 0.41), vec3(0.66, 0.43, 0.25), ferro), seco);
          c = mix(c, vec3(0.38, 0.32, 0.26), serra * 0.75);
          c *= 1.0 + n2 * 0.75;
          c = mix(c, vec3(0.92, 0.95, 0.99), smoothstep(0.80, 1.02, serra * 0.8 + al * 0.62 + n2 * 0.5) * (1.0 - seco * 0.6));
          vec3 mar = mix(vec3(0.015, 0.085, 0.24), vec3(0.02, 0.07, 0.17), smoothstep(0.2, 0.7, al));
          mar = mix(mar, vec3(0.06, 0.37, 0.46), smoothstep(0.14, 0.6, perto + n1 * 0.18) * (1.0 - al * 0.5) * 0.8);
          vec3 cor = mix(mar, c, terra);
          float banquisa = smoothstep(0.88, 0.92, al + n1 * 0.2);
          cor = mix(cor, vec3(0.90, 0.94, 0.985) * (1.0 + n2 * 0.2), gelo * max(terra, banquisa));
          gl_FragColor = vec4(pow(max(cor, 0.0), vec3(2.2)), (1.0 - terra) * (1.0 - gelo * banquisa));
        } else {
          float g = texture2D(tGente, vUv).r;
          float pontos = smoothstep(0.52, 0.8, vnoise(d * 85.0) * 0.55 + vnoise(d * 210.0) * 0.45);
          float cidade = pontos * (g * 1.25 + 0.05) * (0.55 + 0.6 * vnoise(d * 24.0)) * terra * (1.0 - smoothstep(0.7, 0.8, al));
          vec3 p = d * vec3(2.7, 4.4, 2.7);
          float giro = fbm(p + 8.3);
          float grande = fbm(p * 1.5 + vec3(giro, -giro * 0.6, giro) * 2.6);
          float fino = fbm(d * 21.0 + grande * 3.0);
          // Equador e latitudes médias carregados, desertos limpos
          float faixa = 0.075 * cos(al * PI * 3.4) - 0.09 * m.b;
          float nuvem = smoothstep(0.52, 0.78, grande + faixa + (fino - 0.47) * 0.42);
          gl_FragColor = vec4(terra * (0.12 + serra * 0.8 + (n2 + 0.3) * 0.16), cidade, nuvem, 1.0);
        }
      }
    `,
    depthTest: false,
    depthWrite: false
  });
  // O shader demora a compilar, então a pintura acontece durante o começo da viagem
  const pintar = async () => {
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    tela.frustumCulled = false;
    const cena = new THREE.Scene().add(tela);
    const olho = new THREE.Camera();
    renderer.setRenderTarget(dia);
    const pronto = renderer.compileAsync(cena, olho);
    renderer.setRenderTarget(null);
    await pronto;
    [dia, aux].forEach((rt, i) => {
      mat.uniforms.uSaida.value = i;
      renderer.setRenderTarget(rt);
      renderer.render(cena, olho);
    });
    renderer.setRenderTarget(null);
    tela.geometry.dispose();
    mat.dispose();
    mapa.dispose();
    gente.dispose();
  };
  return { dia: dia.texture, aux: aux.texture, pintar };
}

// Longitude `lon` (graus) voltada para a câmera, que olha do eixo +z
export const giroPara = lon => -THREE.MathUtils.degToRad(lon + 90);
// Mesma inclinação em todas as cenas: o globo não muda de posição ao trocar de escala
export const INCLINACAO = new THREE.Euler(-0.2, 0, 0.3);
