// Formas orgânicas e materiais dos personagens. Todas as formas cabem num cubo de lado 1 centrado na origem,
// então cada peça do boneco continua definida só por posição, tamanho e giro.
import * as THREE from '../../vendor/three.module.js';
import { aplicarRelevo } from '../render/refino.js';

const TAU = Math.PI * 2;

/** Cubo projetado num superelipsoide: 2 = elipse, 4 = bloco bem arredondado. */
function superelipsoide(exp, div) {
  const g = new THREE.BoxGeometry(2, 2, 2, div, div, div), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), f = 1 / exp;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // Aproxima os pontos das quinas para a malha não esticar nos polos.
    v.set(Math.tan(v.x * .72) / Math.tan(.72), Math.tan(v.y * .72) / Math.tan(.72), Math.tan(v.z * .72) / Math.tan(.72));
    const r = (Math.abs(v.x) ** exp + Math.abs(v.y) ** exp + Math.abs(v.z) ** exp) ** f;
    v.multiplyScalar(1 / r);
    p.setXYZ(i, v.x / 2, v.y / 2, v.z / 2);
    n.setXYZ(i, ...new THREE.Vector3(Math.sign(v.x) * Math.abs(v.x) ** (exp - 1), Math.sign(v.y) * Math.abs(v.y) ** (exp - 1), Math.sign(v.z) * Math.abs(v.z) ** (exp - 1)).normalize().toArray());
  }
  g.clearGroups();
  return g;
}

/** Chapa de cantos redondos, fina em z: bolsos, lapelas, coletes e fivelas. */
function chapa(div) {
  const g = superelipsoide(2, div), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), a = 5.5, b = 2.6;
  const f = (x, y, z) => (Math.abs(x) ** a + Math.abs(y) ** a) ** (b / a) + Math.abs(z) ** b;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).multiplyScalar(2);
    const r = f(v.x, v.y, v.z) ** (1 / b);
    v.multiplyScalar(1 / r);
    p.setXYZ(i, v.x / 2, v.y / 2, v.z / 2);
    // No centro da chapa a base é zero, e zero com expoente negativo daria uma normal inválida (face preta).
    const base = Math.abs(v.x) ** a + Math.abs(v.y) ** a, xy = base > 1e-9 ? base ** (b / a - 1) : 0, d = new THREE.Vector3(Math.sign(v.x) * Math.abs(v.x) ** (a - 1) * xy, Math.sign(v.y) * Math.abs(v.y) ** (a - 1) * xy, Math.sign(v.z) * Math.abs(v.z) ** (b - 1)).normalize();
    n.setXYZ(i, d.x, d.y, d.z);
  }
  return g;
}

/** Sólido por seções [y, meia largura, meia profundidade, recuo em z], fechado nas pontas. */
function porSecoes(secoes, { lados = 18, exp = 2.5, divisoes = 3 } = {}) {
  const pos = [], uv = [], ind = [], curva = secoes.map((s) => new THREE.Vector4(...s)), aneis = [], q = new THREE.Vector4();
  const catmull = (a, b, c, d, t, k) => { const x = [a, b, c, d].map((w) => w.getComponent(k)); return .5 * (2 * x[1] + (x[2] - x[0]) * t + (2 * x[0] - 5 * x[1] + 4 * x[2] - x[3]) * t * t + (3 * x[1] - x[0] - 3 * x[2] + x[3]) * t * t * t); };
  for (let i = 0; i < curva.length - 1; i++) for (let s = 0; s < divisoes; s++) {
    const a = curva[Math.max(0, i - 1)], b = curva[i], c = curva[i + 1], d = curva[Math.min(curva.length - 1, i + 2)], t = s / divisoes;
    aneis.push([0, 1, 2, 3].map((k) => catmull(a, b, c, d, t, k)));
  }
  aneis.push(q.copy(curva.at(-1)).toArray());
  for (const [k, [y, w, z, o]] of aneis.entries()) for (let i = 0; i <= lados; i++) {
    const a = i / lados * TAU, c = Math.cos(a), s = Math.sin(a), r = (Math.abs(c) ** exp + Math.abs(s) ** exp) ** (-1 / exp);
    pos.push(c * r * Math.max(.001, w), y, s * r * Math.max(.001, z) + o);
    uv.push(i / lados, k / (aneis.length - 1));
  }
  const l = lados + 1;
  for (let k = 0; k < aneis.length - 1; k++) for (let i = 0; i < lados; i++) { const a = k * l + i, b = a + l; ind.push(a, b, a + 1, b, b + 1, a + 1); }
  for (const [k, sentido] of [[0, 1], [aneis.length - 1, -1]]) {
    const c = pos.length / 3; pos.push(0, aneis[k][0], aneis[k][3]); uv.push(.5, k ? 1 : 0);
    for (let i = 0; i < lados; i++) { const a = k * l + i; if (sentido > 0) ind.push(c, a, a + 1); else ind.push(c, a + 1, a); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ind);
  g.computeVertexNormals();
  // A emenda das UVs repete a coluna: iguala as normais para não marcar uma linha.
  const n = g.attributes.normal;
  for (let k = 0; k < aneis.length; k++) { const a = k * l, b = a + lados, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), m = Math.hypot(x, y, z) || 1; for (const i of [a, b]) n.setXYZ(i, x / m, y / m, z / m); }
  return g;
}

export const FORMAS = {
  /** Volume arredondado: tecido, cabelo em massa, acessórios. */
  macia: superelipsoide(3.1, 5),
  maciaP: superelipsoide(3, 3),
  chapa: chapa(4),
  chapaP: chapa(3),
  /** Elipsoide liso: olhos, nariz, orelhas, dedos. */
  oval: superelipsoide(2, 4),
  ovalP: superelipsoide(2, 3),
  /** Crânio com têmporas, maçãs do rosto e queixo; o rosto olha para -z. */
  cabeca: porSecoes([[-.5, .2, .2, -.13], [-.44, .3, .31, -.08], [-.3, .4, .42, -.035], [-.1, .465, .47, -.01], [.12, .497, .497, 0], [.3, .47, .475, .01], [.43, .33, .345, .015], [.5, .04, .05, .015]], { lados: 26, exp: 2.7 }),
  /** Tronco com ombros caídos, peito e cintura. */
  tronco: porSecoes([[-.5, .44, .43, 0], [-.42, .46, .46, 0], [-.18, .415, .42, 0], [.08, .465, .47, -.01], [.28, .5, .49, -.012], [.41, .455, .42, 0], [.47, .32, .32, .01], [.5, .16, .22, .015]], { lados: 26, exp: 2.7 }),
  /** Jaleco: ombro justo, frente reta e barra que abre. */
  jaleco: porSecoes([[-.5, .49, .49, 0], [-.47, .525, .53, 0], [-.2, .49, .485, 0], [.12, .458, .476, 0], [.32, .492, .49, 0], [.42, .44, .43, 0], [.475, .3, .32, .01], [.5, .16, .22, .015]], { lados: 28, exp: 3.4 }),
  /** Segmento de braço ou perna: afina para baixo e fecha arredondado. */
  membro: porSecoes([[-.5, .13, .13, 0], [-.46, .33, .33, 0], [-.36, .41, .41, 0], [-.05, .445, .45, 0], [.22, .49, .49, 0], [.38, .47, .47, 0], [.47, .32, .32, 0], [.5, .1, .1, 0]], { lados: 14, exp: 2.2, divisoes: 2 }),
  /** Barra roliça: lábios, alças, cordões. */
  barra: porSecoes([[-.5, .16, .16, 0], [-.44, .42, .42, 0], [-.3, .5, .5, 0], [.3, .5, .5, 0], [.44, .42, .42, 0], [.5, .16, .16, 0]], { lados: 8, exp: 2.1, divisoes: 1 }),
  /** Mecha de cabelo: cheia na raiz, com ponta fina e curvada. */
  mecha: porSecoes([[-.5, .03, .04, -.2], [-.36, .2, .2, -.12], [-.1, .4, .38, -.02], [.18, .5, .48, .03], [.4, .42, .42, .02], [.5, .12, .14, 0]], { lados: 10, exp: 2.2, divisoes: 2 }),
  /** Calçado: calcanhar alto atrás, bico baixo e redondo na frente. */
  sapato: (() => { const g = superelipsoide(2.8, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); if (y > -.35 && z < .12) p.setY(i, -.35 + (y + .35) * (1 - .42 * THREE.MathUtils.smoothstep(-z, -.12, .5))); } g.computeVertexNormals(); return g; })(),
};

/** Parte de uma forma: os mesmos vértices, só com os triângulos cujo centro passa no teste. */
function recorte(g, manter) {
  const p = g.attributes.position, de = g.index.array, ind = [], r = new THREE.BufferGeometry();
  for (let i = 0; i < de.length; i += 3) { const [a, b, c] = [de[i], de[i + 1], de[i + 2]]; if (manter((p.getY(a) + p.getY(b) + p.getY(c)) / 3, (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3)) ind.push(a, b, c); }
  for (const k in g.attributes) r.setAttribute(k, g.attributes[k]);
  r.setIndex(ind);
  return r;
}
/** O jaleco abaixo do quadril são duas abas, na frente e atrás, que se abrem com as pernas. */
export const CORTE_JALECO = -.2;
FORMAS.jalecoCorpo = recorte(FORMAS.jaleco, (y) => y > CORTE_JALECO);
FORMAS.jalecoFrente = recorte(FORMAS.jaleco, (y, z) => y < CORTE_JALECO && z < 0);
FORMAS.jalecoCostas = recorte(FORMAS.jaleco, (y, z) => y < CORTE_JALECO && z >= 0);

// ---------------- materiais ----------------
/** Tipo da superfície: muda brilho, trama e reflexo sem trocar de material (e sem quebrar o lote). */
export const TIPO = { pele: 0, tecido: 1, cabelo: 2, couro: 3, brilho: 4, metal: 5 };

const FRAG_TIPO = `
  float tP = 1.0 - min(1.0, abs(vTipo - 0.0)), tT = 1.0 - min(1.0, abs(vTipo - 1.0)), tC = 1.0 - min(1.0, abs(vTipo - 2.0));
  float tL = 1.0 - min(1.0, abs(vTipo - 3.0)), tB = 1.0 - min(1.0, abs(vTipo - 4.0)), tM = 1.0 - min(1.0, abs(vTipo - 5.0));
  roughnessFactor = tP * 0.56 + tT * 0.9 + tC * 0.46 + tL * 0.44 + tB * 0.06 + tM * 0.28;
  float fiosCabelo = 0.5 + 0.5 * sin(vRelevoP.x * 210.0 + vRelevoP.z * 170.0 + sin(vRelevoP.y * 26.0) * 2.4);
  diffuseColor.rgb *= 1.0 - tC * (0.34 * fiosCabelo) + tC * 0.12;
`;
const FRAG_TRAMA = `
  relevoForcaTipo = tT * 1.0 + tL * 0.45 + tP * 0.10;
  diffuseColor.rgb *= mix(1.0, relevo.a * 2.0, tT * 0.9 + tL * 0.5);
`;
const FRAG_LUZ = `
  {
    float facear = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), borda = pow(1.0 - facear, 3.0);
    // Pele deixa passar um pouco de luz nas bordas; cabelo tem um anel de brilho; tecido, uma penugem clara.
    vec3 nMundo = inverseTransformDirection(normal, viewMatrix);
    float anel = smoothstep(0.32, 0.5, nMundo.y) * (1.0 - smoothstep(0.58, 0.84, nMundo.y));
    totalEmissiveRadiance += diffuseColor.rgb * (tP * borda * vec3(0.55, 0.2, 0.12) + tP * 0.05 * vec3(1.0, 0.5, 0.38) + tC * anel * (0.55 - 0.3 * fiosCabelo) + tT * borda * 0.16);
  }
`;

export function materialCorpo(cor, tipo = TIPO.tecido, lote = false) {
  const m = new THREE.MeshStandardMaterial({ color: cor, roughness: .8, metalness: tipo === TIPO.metal ? .75 : 0, envMapIntensity: .75 });
  aplicarRelevo(m, 'trama', 11, .55, 0, 0);
  const antes = m.onBeforeCompile;
  m.onBeforeCompile = function (s, r) {
    antes.call(this, s, r);
    s.uniforms.tipoCorpo = { value: tipo };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${lote ? 'attribute float aTipo;' : 'uniform float tipoCorpo;'}\nvarying float vTipo;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvTipo = ${lote ? 'aTipo' : 'tipoCorpo'};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTipo;')
      .replace('  vec4 relevo = texture2D(relevoMapa, relevoUv);', `  vec4 relevo = texture2D(relevoMapa, relevoUv);\n  float relevoForcaTipo;\n${FRAG_TIPO}${FRAG_TRAMA}`)
      .replace('* relevoCfg.y * 2.4;', '* relevoCfg.y * 2.4 * relevoForcaTipo;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${FRAG_LUZ}`);
  };
  m.customProgramCacheKey = () => `corpo|${lote ? 'lote' : 'peca'}`;
  m.userData.corpo = tipo;
  return m;
}
