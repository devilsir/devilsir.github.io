// Semeadura em lote: folhas, ramos, grãos e bagas entram como instâncias, com cor própria, e o vento é da placa de vídeo.
// Uma planta inteira custa meia dúzia de desenhos, por mais folhas que tenha.
import * as THREE from '../../../vendor/three.module.js';
import { material, geometriaLeve } from '../../render/temas.js';
import { folhaComUV } from './detalhes_botanicos.js';

const Y = new THREE.Vector3(0, 1, 0), BRANCO = 0xffffff;
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _m = new THREE.Matrix4(), _c = new THREE.Color();

/** Sorteio determinístico por índice: a mesma planta nasce igual em toda visita. */
export const acaso = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453; return v - Math.floor(v); };
export const entre = (i, k, a, b) => a + acaso(i, k) * (b - a);
export const suave = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Lote de instâncias. `limpar` recomeça a contagem; os métodos `por…` acrescentam uma peça e devolvem o índice dela. */
export class Lote {
  constructor(pai, nome, geo, chave, max, { cor = BRANCO, sombra = true, raio = null } = {}) {
    const m = this.malha = new THREE.InstancedMesh(geo, material(chave, undefined, cor), max);
    m.name = nome; Object.assign(m.userData, { matKey: chave, cor, ignorarRaio: true });
    m.castShadow = sombra; m.receiveShadow = true; m.count = 0;
    m.setColorAt(0, _c.setHex(BRANCO));
    // Esfera folgada: o vento desloca pontas e a planta cresce sem recalcular limites.
    if (raio) { m.boundingSphere = new THREE.Sphere(new THREE.Vector3(...raio.slice(0, 3)), raio[3]); m.computeBoundingSphere = () => {}; }
    this.max = max; pai.add(m);
  }
  limpar() { this.malha.count = 0; return this; }
  fechar() { const m = this.malha; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; return this; }
  _gravar(cor, tom) {
    const m = this.malha, i = m.count; if (i >= this.max) return -1;
    m.setMatrixAt(i, _m); m.setColorAt(i, (cor?.isColor ? _c.copy(cor) : _c.setHex(cor ?? BRANCO)).multiplyScalar(tom)); m.count = i + 1;
    return i;
  }
  /** Posição, rotação de Euler (YXZ) e escala. */
  por(x, y, z, rx, ry, rz, sx, sy, sz, cor, tom = 1) { _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')); _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz)); return this._gravar(cor, tom); }
  /** Haste de altura 1 (centrada) esticada entre dois pontos. */
  haste(a, b, raio, cor, tom = 1) { _y.subVectors(b, a); const l = _y.length() || 1e-6; _q.setFromUnitVectors(Y, _y.multiplyScalar(1 / l)); _m.compose(_p.addVectors(a, b).multiplyScalar(.5), _q, _s.set(raio, l, raio)); return this._gravar(cor, tom); }
  /** Folha: nasce em `base`, a ponta segue `ponta` e a face olha para `face`. */
  folha(base, ponta, face, tam, cor, tom = 1, larg = 1) {
    _z.copy(ponta).normalize(); _y.copy(face).addScaledVector(_z, -face.dot(_z)); if (_y.lengthSq() < 1e-6) _y.set(0, 1, .01); _y.normalize(); _x.crossVectors(_y, _z);
    _m.makeBasis(_x.multiplyScalar(tam * larg), _y.multiplyScalar(tam), _z.multiplyScalar(tam)).setPosition(base);
    return this._gravar(cor, tom);
  }
  /** Peça que nasce em `base` e cresce em +y na direção `dir`. */
  erguer(base, dir, sx, sy, sz, cor, tom = 1, giro = 0) { _q.setFromUnitVectors(Y, _y.copy(dir).normalize()); if (giro) _q.multiply(_q2.setFromAxisAngle(Y, giro)); _m.compose(base, _q, _s.set(sx, sy, sz)); return this._gravar(cor, tom); }
}
const _e = new THREE.Euler(), _q2 = new THREE.Quaternion();

/** Contorno de folha palmada: [ângulo em graus, raio]. Lobos separados por seios, como na videira. */
const CONTORNO = {
  5: [[0, 1], [13, .88], [27, .58], [40, .8], [54, .95], [67, .78], [82, .5], [96, .63], [112, .74], [130, .62], [150, .42], [166, .24]],
  3: [[0, 1], [16, .84], [33, .55], [48, .74], [62, .86], [80, .72], [100, .62], [122, .56], [146, .42], [166, .24]],
};
function raioContorno(lobos, graus) {
  const c = CONTORNO[lobos], a = Math.min(Math.abs(graus), c.at(-1)[0]);
  for (let i = 1; i < c.length; i++) if (a <= c[i][0]) { const t = (a - c[i - 1][0]) / (c[i][0] - c[i - 1][0]), s = t * t * (3 - 2 * t); return c[i - 1][1] + (c[i][1] - c[i - 1][1]) * s; }
  return c.at(-1)[1];
}
/**
 * Folha de videira ou lúpulo com lobos, seio do pecíolo, dentes e nervuras em relevo. Nasce no pecíolo e cresce em +z.
 * `detalhe`: 'perto' (dentes e dois anéis), 'meio' (um anel) ou 'longe' (leque de poucos lados).
 */
export function folhaLobada(raio = .118, lobos = 5, detalhe = 'perto') {
  const pos = [0, .016 * raio / .118, 0], idx = [], fim = 166;
  const n = detalhe === 'perto' ? 44 : detalhe === 'meio' ? 22 : 12, aneis = detalhe === 'longe' ? [1] : [.5, 1];
  const angulos = detalhe === 'longe' ? (lobos === 5 ? [-150, -112, -82, -54, -27, 0, 27, 54, 82, 112, 150] : [-146, -100, -62, -33, 0, 33, 62, 100, 146]) : Array.from({ length: n + 1 }, (_, i) => -fim + i / n * fim * 2);
  for (const [k, f] of aneis.entries()) angulos.forEach((g, i) => {
    const a = g * Math.PI / 180, dente = detalhe === 'perto' && f === 1 ? (i % 2 ? .955 : 1.045) : 1, r = raio * f * raioContorno(lobos, g) * dente;
    // Nervuras altas no eixo de cada lobo, margem caída e leve concha
    const nerv = Math.cos(a * (lobos === 5 ? 6.6 : 5.6)) * .5 + .5, y = raio * (.12 * (1 - f * f) + .05 * nerv * f * (1.4 - f) - .13 * f * f * (r / raio) + .03 * Math.sin(a * 3) * f);
    pos.push(Math.sin(a) * r, y, Math.cos(a) * r);
  });
  const m = angulos.length;
  for (let i = 0; i < m - 1; i++) { idx.push(0, 1 + i, 2 + i); if (aneis.length > 1) idx.push(1 + i, 1 + m + i, 2 + i, 2 + i, 1 + m + i, 2 + m + i); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return folhaComUV(g, true);
}

/** Lâmina de gramínea com calha central, arqueada; nasce na origem e cresce em +z. Poucos segmentos bastam no campo. */
export function laminaGraminea(larg, comp, queda, segs = 5) {
  const pos = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, w = larg * (i === segs ? 0 : (.42 + .58 * Math.sin(Math.min(1, u * 2.3) * Math.PI / 2)) * (1 - u ** 2.6 * .82));
    const z = comp * (u - u * u * .16), y = Math.sin(u * Math.PI * .72) * comp * .27 - u ** 2.1 * queda;
    pos.push(-w, y + w * .34, z, 0, y, z, w, y + w * .34, z);
    if (i < segs) { const a = i * 3, b = a + 3; idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return folhaComUV(g);
}

/** Folha larga de hortaliça, com nervura funda e margem ondulada. Nasce na origem e cresce em +z. */
export function folhaCrespa(larg, comp, onda = 1, colunas = 6, linhas = 6) {
  const pos = [], idx = [];
  for (let i = 0; i <= linhas; i++) for (let j = 0; j <= colunas; j++) {
    const u = i / linhas, v = j / colunas * 2 - 1, w = larg * (.2 + .95 * Math.sin(Math.min(1, u * 1.18 + .04) * Math.PI * .78) ** .85) * (u > .92 ? .8 : 1), borda = Math.abs(v) ** 2.2;
    const z = comp * (u - .1 * borda * u + (u === 1 ? -.05 * v * v : 0)), y = comp * (.3 * Math.sin(u * Math.PI * .55) - .08 * u * u) + borda * larg * (.34 + .16 * onda * Math.sin(u * 17 + v * 3 + 1)) - (1 - Math.min(1, Math.abs(v) * 5)) * larg * .06;
    pos.push(v * w * (1 + .05 * onda * Math.sin(u * 21)), y, z);
  }
  for (let i = 0; i < linhas; i++) for (let j = 0; j < colunas; j++) { const a = i * (colunas + 1) + j, b = a + colunas + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return folhaComUV(g);
}

/** Haste cilíndrica de raio e altura 1, centrada. */
export const geoHaste = (lados = 6, topo = .82) => new THREE.CylinderGeometry(topo, 1, 1, lados, 1, true);

/** Une geometrias simples (posição, normal, uv) já posicionadas numa só. */
export function juntar(partes) {
  const pos = [], nor = [], uv = [], idx = [];
  for (const g of partes) {
    const { position: p, normal: n, uv: t } = g.attributes, ini = pos.length / 3;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); uv.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0); }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(ini + g.index.getX(i)); else for (let i = 0; i < p.count; i++) idx.push(ini + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

/** Copa de árvore: tufos de folhas voltados para fora sobre um miolo escuro. Raio 1, com luz de esfera (sem facetas). */
export function geoCopa(tufos = 70, semente = 1, tamanho = .34, pontas = 10, miolos = 1) {
  const pos = [], nor = [], uv = [], idx = [], n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const vert = (p, q, u, v) => { pos.push(p.x, p.y, p.z); nor.push(q.x, q.y, q.z); uv.push(u, v); };
  const miolo = new THREE.IcosahedronGeometry(.74, miolos);
  { const p = miolo.attributes.position; for (let i = 0; i < p.count; i++) { c.fromBufferAttribute(p, i); vert(c, n.copy(c).normalize(), .5, .5); idx.push(i); } }
  for (let i = 0; i < tufos; i++) {
    const y = 1 - 1.86 * (i + .5) / tufos, a = i * 2.39996 + semente, r = Math.sqrt(Math.max(0, 1 - y * y)), k = .76 + acaso(i, semente) * .26;
    n.set(Math.cos(a) * r, y, Math.sin(a) * r); c.copy(n).multiplyScalar(k);
    t.set(-n.z, .25, n.x).normalize(); b.crossVectors(n, t).normalize(); t.crossVectors(b, n);
    const giro = acaso(i, semente + 3) * 6.28, s = tamanho * (.75 + acaso(i, semente + 5) * .55), ini = pos.length / 3, inc = (acaso(i, semente + 7) - .3) * .9;
    vert(_p.copy(c).addScaledVector(n, s * .3), n, .5, .5);
    for (let j = 0; j < pontas; j++) { const g = giro + j / pontas * Math.PI * 2, l = s * (j % 2 ? .52 : 1); _p.copy(c).addScaledVector(t, Math.cos(g) * l).addScaledVector(b, Math.sin(g) * l).addScaledVector(n, -s * .22 * (j % 2 ? .4 : 1) + Math.cos(g) * l * inc); vert(_p, n, .5 + Math.cos(g) * .5, .5 + Math.sin(g) * .5); }
    for (let j = 0; j < pontas; j++) idx.push(ini, ini + 1 + j, ini + 1 + (j + 1) % pontas);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

/** Saia de conífera em andares de galhos caídos; altura total 1, base em y = 0. */
export function geoConifera(andares = 6, pontas = 9) {
  const pos = [], nor = [], uv = [], idx = [], n = new THREE.Vector3();
  for (let k = 0; k < andares; k++) {
    const u = k / andares, y1 = u * .86 + .24 - u * .06, r = .29 * (1 - u) ** .82 + .035, y0 = u * .86, ini = pos.length / 3;
    pos.push(0, Math.min(1, y1 + .05), 0); nor.push(0, 1, 0); uv.push(.5, 1);
    for (let j = 0; j < pontas * 2; j++) {
      const a = (j / (pontas * 2) + k * .137) * Math.PI * 2, ponta = j % 2 === 0, rr = r * (ponta ? 1 + .12 * Math.sin(j * 2.3 + k) : .62), y = y0 + (ponta ? 0 : .05);
      pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr); n.set(Math.cos(a), .75, Math.sin(a)).normalize(); nor.push(n.x, n.y, n.z); uv.push(j / (pontas * 2) * 3, ponta ? 0 : .4);
    }
    for (let j = 0; j < pontas * 2; j++) idx.push(ini, ini + 1 + (j + 1) % (pontas * 2), ini + 1 + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

/** Quantidade ajustada à qualidade: no perfil baixo o campo usa menos exemplares. */
export const quantos = (n, leve = .72) => Math.round(geometriaLeve() ? n * leve : n);
