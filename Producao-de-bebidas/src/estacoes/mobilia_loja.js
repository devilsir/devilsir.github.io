// Marcenaria e equipamentos da loja: molduras, pés torneados, vitrine refrigerada, climatizador, folhagens e serviço de mesa.
// Tudo aqui é cenário parado; as medidas externas repetem as dos móveis originais, então colisão e organização não mudam.
import * as THREE from '../../vendor/three.module.js';
import { malha } from '../render/temas.js';
import { fundirPorMaterial } from '../render/refino.js';
import { tuboDobrado } from './acabamento_maquinas.js';
import { bloco as peca, solido, torno, grade, manometro, alca, dobradica, ventilador, linha, placaInox, comandos, parafusosFace } from './pecas_industriais.js';

const H = Math.PI / 2, TAU = Math.PI * 2;
const por = (g, o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
const cx = (w, h, d, chave, cor = null) => malha(new THREE.BoxGeometry(w, h, d), chave, cor);
const giro = (perfil, chave, cor = null, n = 32) => malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), n), chave, cor);

/** Moldura de marcenaria: `perfil` = [saída, altura]; corre no comprimento `l` (eixo x), saindo para +z. */
export function moldura(l, perfil, chave = 'madeiraClara', cor = null) {
  const f = new THREE.Shape(perfil.map(([z, y]) => new THREE.Vector2(z, y)));
  const geo = new THREE.ExtrudeGeometry(f, { depth: l, bevelEnabled: false, curveSegments: 6 });
  geo.rotateY(-H).translate(l / 2, 0, 0);
  return malha(geo, chave, cor);
}
const CORNIJA = [[0, 0], [.012, 0], [.016, .012], [.03, .02], [.042, .038], [.046, .05], [.058, .054], [.058, .07], [0, .07]];
const RODAPE = [[0, 0], [.03, 0], [.03, .07], [.024, .084], [.014, .09], [.01, .104], [0, .108]];

/** Pé torneado de altura h, com base quadrada no topo. */
export function peTorneado(h, r = .043, chave = 'madeira', cor = null) {
  const g = new THREE.Group(), e = r;
  por(g, giro([[0, 0], [.62, 0], [.78, .012], [.8, .03], [.62, .055], [.5, .075], [.66, .1], [.7, .12], [.56, .145], [.52, .2], [.74, .42], [.92, .6], [.98, .68], [.8, .735], [.62, .75], [.84, .772], [.84, .79], [.6, .8], [0, .8]].map(([a, y]) => [a * e, y * h]), chave, cor));
  por(g, cx(r * 2, h * .2, r * 2, chave, cor), 0, h * .9, 0);
  por(g, giro([[0, 0], [.84, 0], [.84, .026], [.7, .036], [0, .036]].map(([a, y]) => [a * e, y * h]), 'latao', 0xb89454));
  return g;
}

/** Cornija, rodapé, colunas e corrimões de latão da estante de vinhos de largura l. */
export function acabamentoEstante(movel, l, cor = 0x7e5238) {
  por(movel, moldura(l + .06, CORNIJA, 'madeiraClara', cor), 0, 1.545, .292); por(movel, moldura(l + .02, RODAPE, 'madeira', 0x57392a), 0, 0, .276);
  for (const s of [-1, 1]) {
    const x = s * l * .486;
    por(movel, cx(.05, 1.2, .012, 'madeiraClara', cor), x, .84, .299); for (const d of [-.012, 0, .012]) por(movel, giro([[0, 0], [.0042, .01], [.0042, 1.09], [0, 1.1]], 'madeira', 0x5b3b2a, 8), x + d, .29, .304);
    por(movel, cx(.082, .05, .034, 'madeiraClara', 0xcba878), x, 1.47, .3); por(movel, cx(.082, .044, .034, 'madeiraClara', 0xcba878), x, .222, .3);
    por(movel, giro([[0, 0], [.02, .002], [.024, .008], [.018, .012], [.012, .013], [.008, .018], [0, .02]], 'latao', 0xb48a4c, 22), x, 1.47, .316, H);
  }
  // Guarda de latão na frente de cada prateleira
  const n = Math.max(2, Math.round(l / .75));
  for (const y of [.14, .6, 1.06]) { por(movel, giro([[0, 0], [.0045, .002], [.0045, l - .2], [0, l - .198]], 'latao', 0xb48a4c, 10), -(l - .2) / 2, y + .066, .258, 0, 0, -H); for (let i = 0; i <= n; i++) por(movel, giro([[0, 0], [.009, 0], [.004, .01], [.004, .03], [.007, .036], [.007, .044], [0, .046]], 'latao', 0xb48a4c, 12), (i / n - .5) * (l - .22), y + .028, .258); }
  return movel;
}

// ---------------- garrafas ----------------
const PERFIL_GARRAFA = [[0, .012], [.024, .006], [.0365, 0], [.0385, .006], [.0385, .19], [.036, .206], [.022, .226], [.0155, .24], [.0145, .288], [.0172, .29], [.0172, .302], [0, .302]];
/** Garrafas em lote: `lugares` = [x, y, z, rx, ry, rz, corDoVidro, corDaCápsula]. */
export function garrafas(lugares) {
  const g = new THREE.Group(), o = new THREE.Object3D(), c = new THREE.Color(); g.name = 'Garrafas cenográficas';
  const partes = [
    [new THREE.LatheGeometry(PERFIL_GARRAFA.map(([r, y]) => new THREE.Vector2(r, y)), 22), new THREE.MeshStandardMaterial({ roughness: .1, metalness: .15, envMapIntensity: 1.3 }), 6],
    [new THREE.LatheGeometry([[0, .305], [.0178, .305], [.0186, .3], [.0166, .282], [.0166, .246], [.0152, .244]].map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 18), new THREE.MeshStandardMaterial({ roughness: .34, metalness: .5 }), 7],
    [new THREE.CylinderGeometry(.0389, .0389, .092, 22, 1, true, -1.9, 3.8), new THREE.MeshStandardMaterial({ roughness: .8, color: 0xf0e6cc }), -1],
  ];
  for (const [geo, mat, i] of partes) {
    if (i < 0) geo.translate(0, .105, 0);
    const m = new THREE.InstancedMesh(geo, mat, lugares.length); m.userData.ignorarRaio = true;
    lugares.forEach((p, k) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[3] ?? 0, p[4] ?? 0, p[5] ?? 0, 'YXZ'); o.updateMatrix(); m.setMatrixAt(k, o.matrix); m.setColorAt(k, c.setHex(i < 0 ? [0xf0e6cc, 0xe8d8b2, 0xf5f0e2][k % 3] : p[i])); });
    m.computeBoundingSphere(); g.add(m);
  }
  return g;
}

/** Adega refrigerada de duas portas: 1,94 × 1,02 × 0,62 m, base no chão, frente em +z. */
export function vitrineClimatizada() {
  const g = new THREE.Group(), fixo = new THREE.Group(); g.name = 'Adega refrigerada';
  const preto = 0x20272a, W = 1.94, A = 1.015, D = .62;
  por(fixo, cx(W, .09, D - .03, 'plasticoEscuro', 0x14191b), 0, .055, -.01); por(fixo, cx(W, .035, D, 'inoxEscuro', preto), 0, A - .0175, 0); por(fixo, cx(W - .03, .012, D - .03, 'madeira', 0x5d3d2a), 0, A + .005, 0);
  por(fixo, cx(W, A - .13, .04, 'inoxEscuro', preto), 0, .54, -D / 2 + .02); for (const s of [-1, 1]) por(fixo, cx(.045, A - .13, D, 'inoxEscuro', preto), s * (W / 2 - .0225), .54, 0); por(fixo, cx(.05, A - .16, D - .08, 'plasticoEscuro', 0x14191b), 0, .54, -.02);
  por(fixo, cx(W - .1, .03, D - .1, 'plasticoEscuro', 0x14191b), 0, .125, -.02);
  for (const s of [-1, 1]) for (const z of [-.24, .24]) por(fixo, giro([[0, 0], [.03, 0], [.03, .006], [.012, .012], [.012, .02], [0, .02]], 'inox'), s * .9, 0, z);
  por(fixo, grade(1.7, .062, 4, 'escuro'), 0, .055, D / 2 - .02);
  const lugares = [], vidros = [0x16241a, 0x24170f, 0x1b2a17, 0x5d6a33], capsulas = [0x6d1f2e, 0xb08a45, 0x20262a, 0x4c6b58];
  for (const s of [-1, 1]) {
    const X = s * .475;
    [.22, .45, .68].forEach((y, l) => {
      por(fixo, cx(.86, .014, .5, 'inoxEscuro', 0x3a4448), X, y, -.02); por(fixo, moldura(.86, [[0, 0], [.022, 0], [.022, .034], [.012, .042], [0, .042]], 'madeiraClara', 0xa8713f), X, y - .012, .23);
      for (let i = 0; i < 8; i++) { const x = X + (i - 3.5) * .104, k = (i * 3 + l * 5 + (s > 0 ? 2 : 0)) % 4; lugares.push([x, y + .048, -.16, H, 0, 0, vidros[k], capsulas[(k + l) % 4]]); if (i < 7) por(fixo, cx(.012, .012, .42, 'madeira', 0x6b442b), x + .052, y + .014, -.02); }
    });
    por(fixo, cx(.8, .008, .02, 'papel', 0xfff0d2), X, .905, .2).material = LUZ(); por(fixo, cx(.008, .72, .014, 'papel', 0xfff0d2), X + s * .425, .5, .245).material = LUZ();
    // Porta: quadro de inox, junta, vidro e puxador vertical
    const Z = D / 2 + .004, w = .935, h = .83, y = .54, x = s * .4845;
    for (const e of [-1, 1]) { por(fixo, cx(w, .042, .03, 'inox', 0xb9c1c4), x, y + e * (h / 2 - .021), Z); por(fixo, cx(.042, h - .08, .03, 'inox', 0xb9c1c4), x + e * (w / 2 - .021), y, Z); por(fixo, dobradica(.06, .008), s * (W / 2 - .008), y + e * .3, Z + .014); }
    por(fixo, alca(.34, .042, .0085), x - s * (w / 2 - .021), y, Z + .015, 0, 0, H);
    const v = por(g, malha(new THREE.PlaneGeometry(w - .08, h - .08), 'vidro', 0xd9efe8), x, y, Z + .004); v.renderOrder = 4; v.material = VIDRO();
  }
  por(fixo, cx(.17, .034, .012, 'plasticoEscuro', 0x0a0f11), 0, .972, D / 2 + .012); por(fixo, cx(.05, .016, .002, 'papel', 0x9fe8ff), -.035, .972, D / 2 + .019).material = LUZ(0x8fe3ff); por(fixo, cx(.05, .016, .002, 'papel', 0x9fe8ff), .035, .972, D / 2 + .019).material = LUZ(0x8fe3ff);
  g.add(fundirPorMaterial(fixo)); g.add(garrafas(lugares));
  return g;
}
const luzes = new Map();
const LUZ = (cor = 0xffe3b4) => { if (!luzes.has(cor)) luzes.set(cor, new THREE.MeshBasicMaterial({ color: cor })); return luzes.get(cor); };
let vidroPorta = null;
const VIDRO = () => vidroPorta ??= new THREE.MeshStandardMaterial({ color: 0xcfe6e0, roughness: .04, metalness: .1, envMapIntensity: 1.5, transparent: true, opacity: .13, depthWrite: false });

/** Climatizador de adega: 1,56 × 0,75 × 0,57 m, centrado, frente em +z. */
export function climatizadorAdega() {
  const g = new THREE.Group(); g.name = 'Gabinete do climatizador';
  por(g, cx(1.56, .75, .52, 'pintura', 0x33474a), 0, 0, -.025); por(g, cx(1.5, .69, .03, 'inoxEscuro', 0x4b575a), 0, 0, .25); por(g, cx(1.6, .03, .6, 'inox', 0xaab4b6), 0, .39, 0);
  por(g, grade(1.4, .24, 8), 0, -.2, .27); por(g, cx(1.36, .06, .06, 'inox', 0xb7c0c2), 0, .335, .27); for (let i = 0; i < 11; i++) por(g, cx(.006, .05, .05, 'inoxEscuro'), -.62 + i * .124, .335, .285, 0, .3);
  for (const s of [-1, 1]) { const v = ventilador(.115); por(g, v, s * .55, .12, .266, H); por(g, peca(.03, .16, .02, 'escuro'), s * .74, -.44, .1); por(g, peca(.03, .16, .02, 'escuro'), s * .74, -.44, -.16); for (const z of [-.2, .2]) por(g, solido(torno([[0, 0], [1, 0], [1.05, .15], [.7, .4], [.4, .5], [.4, 1.3], [0, 1.3]], .03, 22), 'borracha'), s * .68, -.45, z); }
  por(g, manometro(.034, { sub: '°C', haste: .003, valor: .3 }), .33, .16, .272); por(g, manometro(.034, { sub: '%UR', haste: .003, valor: .8 }), -.33, .16, .272); por(g, comandos(.2, .05), 0, .05, .27); por(g, parafusosFace([[-.72, .32, .266], [.72, .32, .266], [-.72, -.32, .266], [.72, -.32, .266]], .008));
  for (const [x, r, m] of [[.5, .014, 'latao'], [.57, .02, 'borracha']]) por(g, linha([[x, .4, -.12], [x, .56, -.12], [x, .56, -.26]], r, m)); por(g, placaInox('ADEGA', 'FRIO E UMIDADE', .2, .05), -.6, -.055, .268);
  return fundirPorMaterial(g);
}

/** Carcaça, grade e suporte do circulador; centro na origem, sopra para -x. */
export function circulador() {
  const g = new THREE.Group(); g.name = 'Grade e carcaça do circulador';
  const eixo = new THREE.Group(); eixo.rotation.z = H; g.add(eixo); // y do conjunto vira -x
  por(eixo, giro([[.235, -.07], [.25, -.06], [.255, .06], [.248, .115], [.236, .12], [.236, -.05]], 'inoxEscuro', 0x39464a, 48)); por(eixo, giro([[0, -.17], [.05, -.168], [.074, -.14], [.078, -.07], [.24, -.066], [.24, -.058], [0, -.058]], 'inoxEscuro', 0x2b3538, 40));
  for (const f of [.045, .085, .125, .165, .205, .232]) por(eixo, malha(new THREE.TorusGeometry(f, .0026, 7, 52), 'inox', 0xc3cbce), 0, .126, 0, H);
  for (let i = 0; i < 8; i++) por(eixo, giro([[0, 0], [.0026, .001], [.0026, .469], [0, .47]], 'inox', 0xc3cbce, 7), -Math.cos(i * TAU / 16) * .235, .13, -Math.sin(i * TAU / 16) * .235, 0, -i * TAU / 16, -H);
  por(eixo, giro([[0, .15], [.03, .148], [.036, .138], [.036, .126], [0, .126]], 'latao', 0xb48a4c, 28));
  por(g, cx(.03, .3, .12, 'inoxEscuro', 0x39464a), .215, 0, 0); por(g, cx(.12, .04, .05, 'inoxEscuro', 0x39464a), .17, 0, 0);
  return fundirPorMaterial(g);
}
/** Pá curva do circulador; nasce no centro e cresce para +y, girando em torno de x. */
export function paCirculador() {
  const f = new THREE.Shape(); f.moveTo(-.018, .02); f.quadraticCurveTo(-.075, .1, -.055, .19); f.quadraticCurveTo(0, .222, .052, .18); f.quadraticCurveTo(.05, .09, .02, .02); f.closePath();
  const geo = new THREE.ExtrudeGeometry(f, { depth: .003, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 1, curveSegments: 10 }), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getX(i) * .45 + p.getX(i) ** 2 * 3); // passo e curvatura
  geo.computeVertexNormals(); geo.rotateY(H);
  return malha(geo, 'aluminio', 0xc9d2d4);
}

// ---------------- estofados e mesa ----------------
/** Assento estofado com vivo e botões; base em y = 0. */
export function almofada(w, h, d, cor) {
  const g = new THREE.Group(), r = .035, b = Math.min(.028, h * .42), f = new THREE.Shape(), a = w / 2 - b, c = d / 2 - b;
  f.moveTo(-a + r, -c); f.lineTo(a - r, -c); f.quadraticCurveTo(a, -c, a, -c + r); f.lineTo(a, c - r); f.quadraticCurveTo(a, c, a - r, c); f.lineTo(-a + r, c); f.quadraticCurveTo(-a, c, -a, c - r); f.lineTo(-a, -c + r); f.quadraticCurveTo(-a, -c, -a + r, -c);
  const geo = new THREE.ExtrudeGeometry(f, { depth: h - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 6 }); geo.rotateX(-H).translate(0, b, 0);
  por(g, malha(geo, 'tecido', cor));
  const vivo = f.getSpacedPoints(40).slice(0, -1).map((p) => new THREE.Vector3(p.x * (1 + b / a * .86), h - b * .55, -p.y * (1 + b / c * .86)));
  por(g, malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vivo, true), 80, .0045, 6, true), 'tecido', 0xd9b98a));
  for (const x of [-w * .22, w * .22]) for (const z of [-d * .22, d * .22]) por(g, giro([[0, .006], [.008, .005], [.012, .001], [.012, 0]], 'latao', 0xb48a4c, 16), x, h - .001, z);
  return g;
}

const TACA = [[0, 0], [.034, 0], [.036, .003], [.012, .008], [.0042, .016], [.0036, .078], [.0075, .086], [.024, .096], [.036, .118], [.039, .142], [.034, .176], [.0305, .196], [.0292, .196], [.0325, .175], [.0374, .142], [.0345, .119], [.022, .098], [0, .092]];
/** Taça de cristal com vinho servido; base em y = 0. */
export function taca(vinho = 0x5c1626, e = 1.16) {
  const g = new THREE.Group();
  const v = por(g, giro(TACA, 'vidro', null, 32)); v.castShadow = false;
  if (vinho != null) por(g, giro([[0, .0935], [.021, .099], [.0335, .119], [.0364, .136], [0, .136]], 'liquido', vinho, 28));
  g.scale.setScalar(e);
  return g;
}
/** Decantador com vinho; base em y = 0. */
export function decantador(vinho = 0x5c1626) {
  const g = new THREE.Group();
  por(g, giro([[0, .002], [.08, .002], [.1, .02], [.104, .04], [.085, .07], [.04, .1], [.02, .14], [.018, .19], [.03, .23], [.0285, .23], [.0165, .19], [.0185, .14], [.038, .098], [.083, .068], [.1, .04], [.096, .022], [.078, .005], [0, .005]], 'vidro', null, 40)).castShadow = false;
  por(g, giro([[0, .006], [.077, .006], [.095, .023], [.0985, .04], [.09, .056], [0, .056]], 'liquido', vinho, 36));
  return g;
}
/** Tábua de queijos com faca; base em y = 0. */
export function tabuaQueijos() {
  const g = new THREE.Group();
  por(g, giro([[0, 0], [.13, 0], [.134, .006], [.13, .014], [0, .014]], 'madeiraClara', 0xb77f4c, 40));
  const cunha = (r, h, a0, a1, cor) => { const f = new THREE.Shape(); f.moveTo(0, 0); f.absarc(0, 0, r, a0, a1, false); f.closePath(); const geo = new THREE.ExtrudeGeometry(f, { depth: h, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 2, curveSegments: 14 }); geo.rotateX(-H); return malha(geo, 'ceramica', cor); };
  por(g, cunha(.075, .034, .3, 1.35, 0xf0c766), -.04, .016, .02); por(g, cunha(.06, .03, 2.2, 5.9, 0xf4ead2), .045, .016, -.02);
  for (let i = 0; i < 9; i++) por(g, malha(new THREE.SphereGeometry(.0105, 14, 10), 'ceramica', i % 3 ? 0x4a1f3a : 0x6e2c50), .02 + (i % 3) * .017, .024 + (i > 5 ? .014 : 0), .072 + Math.floor(i / 3) % 2 * .016);
  por(g, cx(.075, .002, .014, 'inox'), -.02, .02, -.09, 0, .3); por(g, cx(.05, .009, .012, 'madeira', 0x4a2d1e), .038, .021, -.108, 0, .3);
  return fundirPorMaterial(g);
}

// ---------------- plantas ----------------
let folhaGeo = null, petalaGeo = null;
function geoFolha() {
  if (folhaGeo) return folhaGeo;
  // Folha com nervura vincada e ponta caída
  const pos = [], ind = [], perfil = [[0, .02], [.18, .34], [.42, .5], [.68, .38], [.88, .16], [1, 0]];
  perfil.forEach(([t, w]) => { const cai = -.22 * t * t; pos.push(-w * .5, cai + w * .16, t, 0, cai, t, w * .5, cai + w * .16, t); });
  for (let i = 0; i < perfil.length - 1; i++) { const a = i * 3, b = a + 3; ind.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2); }
  folhaGeo = new THREE.BufferGeometry(); folhaGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); folhaGeo.setIndex(ind); folhaGeo.computeVertexNormals();
  return folhaGeo;
}
function geoFlor() {
  if (petalaGeo) return petalaGeo;
  const pos = [], cor = [], ind = [];
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, s = Math.sin(a), c = Math.cos(a), i = pos.length / 3; for (const [r, l, y] of [[.1, 0, .06], [.62, .32, .2], [1, 0, .1], [.62, -.32, .2]]) { pos.push(c * r - s * l, y, s * r + c * l); const v = r < .2 ? 1.25 : 1; cor.push(v, v, v); } ind.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  petalaGeo = new THREE.BufferGeometry(); petalaGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); petalaGeo.setIndex(ind); petalaGeo.computeVertexNormals();
  return petalaGeo;
}
const matFolha = () => new THREE.MeshStandardMaterial({ roughness: .5, side: THREE.DoubleSide, emissive: 0x14240c, emissiveIntensity: .5 });
const sorte = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Copa de folhas soltas num elipsoide [rx, ry, rz]; `cores` alterna os tons. */
export function folhagem(n, [rx, ry, rz], tamanho = .1, cores = [0x35663a, 0x4a8045, 0x5f9450], centro = .35) {
  const m = new THREE.InstancedMesh(geoFolha(), matFolha(), n), o = new THREE.Object3D(), c = new THREE.Color(), fora = new THREE.Vector3(); m.name = 'Folhagem';
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, r = Math.sqrt(1 - y * y), k = centro + (1 - centro) * Math.sqrt(sorte(i, 1));
    fora.set(Math.cos(a) * r, y, Math.sin(a) * r); o.position.set(fora.x * rx * k, fora.y * ry * k, fora.z * rz * k);
    o.lookAt(o.position.x + fora.x, o.position.y + fora.y * .55 + .25, o.position.z + fora.z); o.rotateZ((sorte(i, 2) - .5) * 1.5); o.rotateX((sorte(i, 3) - .4) * .7);
    o.scale.setScalar(tamanho * (.7 + sorte(i, 4) * .6)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHex(cores[i % cores.length]).multiplyScalar(.72 + k * .4));
  }
  m.computeBoundingSphere(); m.userData.ignorarRaio = true;
  return m;
}
/** Cachos de flores: `centros` = [x, y, z, cor]. */
export function floradas(centros, r = .05, porCacho = 11) {
  const m = new THREE.InstancedMesh(geoFlor(), new THREE.MeshStandardMaterial({ roughness: .6, side: THREE.DoubleSide }), centros.length * porCacho), o = new THREE.Object3D(), c = new THREE.Color(); m.name = 'Flores';
  centros.forEach(([x, y, z, cor], j) => { for (let i = 0; i < porCacho; i++) { const h = 1 - 1.3 * (i + .5) / porCacho, a = i * 2.39996 + j, s = Math.sqrt(Math.max(0, 1 - h * h)); o.position.set(x + Math.cos(a) * s * r, y + h * r, z + Math.sin(a) * s * r); o.lookAt(o.position.x * 2 - x, o.position.y * 2 - y, o.position.z * 2 - z); o.rotateX(H); o.scale.setScalar(r * (.52 + sorte(i, j) * .2)); o.updateMatrix(); m.setMatrixAt(j * porCacho + i, o.matrix); m.setColorAt(j * porCacho + i, c.setHex(cor).multiplyScalar(.84 + sorte(i, 7) * .32)); } });
  m.computeBoundingSphere(); m.userData.ignorarRaio = true;
  return m;
}

/** Objetos do balcão: campainha, pote de rolhas, cartões e barra de apoio para os pés. */
export function enfeitesBalcao(largura, frente) {
  const g = new THREE.Group(); g.name = 'Acabamento do balcão';
  por(g, giro([[0, .0], [.045, 0], [.046, .006], [.04, .01], [.038, .012], [.036, .026], [.024, .04], [.008, .046], [.006, .052], [.009, .056], [.006, .061], [0, .062]], 'latao', 0xd0a552, 36), -.02, 1.045, .24);
  por(g, giro([[0, 0], [.05, 0], [.053, .006], [.053, .12], [.047, .13], [.047, .14], [.0455, .14], [.0455, .128], [.0505, .118], [.0505, .006], [0, .005]], 'vidro', null, 32), -.26, 1.045, -.18); { const pote = g.children.at(-1); pote.material = VIDRO(); delete pote.userData.matKey; pote.castShadow = false; }
  for (let i = 0; i < 16; i++) por(g, giro([[0, 0], [.0095, 0], [.0105, .002], [.0105, .036], [.0095, .038], [0, .038]], 'cortica', i % 3 ? 0xc79a63 : 0xa8774a, 14), -.26 + Math.cos(i * 2.4) * .027 * (i % 2 ? 1 : .4), 1.06 + Math.floor(i / 4) * .024, -.18 + Math.sin(i * 2.4) * .027 * (i % 2 ? 1 : .4), i, i * 1.7, .6);
  por(g, cx(.1, .012, .05, 'madeira', 0x4a2f20), -.36, 1.05, .24); por(g, cx(.085, .046, .012, 'papel', 0xf3ead6), -.36, 1.077, .238, -.22); por(g, cx(.085, .046, .004, 'papel', 0xe5d6b4), -.36, 1.079, .249, -.22);
  // Barra de latão para apoiar o pé
  const z = frente + .15, l = largura - .3; por(g, giro([[0, 0], [.018, .004], [.018, l - .004], [0, l]], 'latao', 0xb48a4c, 20), -l / 2, .16, z, 0, 0, -H);
  for (const s of [-1, 1]) por(g, giro([[0, 0], [.024, .002], [.028, .014], [.02, .026], [0, .03]], 'latao', 0xb48a4c, 22), s * l / 2, .16, z, 0, 0, -s * H);
  for (let i = 0; i < 4; i++) { const x = (i / 3 - .5) * (l - .3); por(g, malha(tuboDobrado([[x, .16, z], [x, .16, z - .08], [x, .1, frente + .03]], .009), 'latao', 0xb48a4c)); por(g, giro([[0, -.022], [.024, -.022], [.026, 0], [.024, .022], [0, .022]], 'latao', 0xb48a4c, 20), x, .16, z, 0, 0, H); }
  por(g, moldura(largura - .1, [[0, 0], [.012, 0], [.016, .016], [.03, .026], [.036, .044], [0, .044]], 'madeira', 0x5a3b29), 0, .88, frente + .02);
  return fundirPorMaterial(g);
}
