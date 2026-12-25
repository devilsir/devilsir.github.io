// Lúpulo (Humulus lupulus), agave (Agave tequilana e parentes) e frutíferas jovens (macieira, laranjeira, limoeiro).
// Folhas, brácteas, flores e frutos em lotes; o vento é da placa de vídeo.
import * as THREE from '../../../vendor/three.module.js';
import { malha } from '../../render/temas.js';
import { BRISA } from '../../render/refino.js';
import { grupo, aoAtualizar, cilindro, V } from '../../render/kit.js';
import { lerpCor, geoFolhaOval3D, geoPetalaCurva, torraoSolo } from './comum.js';
import { bagaNatural, troncoAfila } from './detalhes_botanicos.js';
import { Lote, acaso, entre, folhaLobada, geoHaste, suave } from './lotes_botanicos.js';

const TAU = Math.PI * 2, CIMA = new THREE.Vector3(0, 1, 0), HASTE = geoHaste(7, .84);
const c1 = new THREE.Color(), c2 = new THREE.Color(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), d3 = new THREE.Vector3(), t3 = new THREE.Vector3(), n3 = new THREE.Vector3();
const torno = (pts, n) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);

// ============================================================================
// 1) LÚPULO
// ============================================================================
const PALETAS_LUPULO = {
  cascade: { folha: 0x3b8e36, cone: 0x8ac444, lupulina: 0xeab308 },
  hallertau: { folha: 0x4e9c46, cone: 0x9cd062, lupulina: 0xfacc15 },
  citra: { folha: 0x388432, cone: 0xa4cc3a, lupulina: 0xf59e0b },
};


const FOLHA_LUP = folhaLobada(.1, 3, 'perto'), BRACTEA = geoPetalaCurva(.0105, .021, .0062, 4), BURR = new THREE.IcosahedronGeometry(1, 1);

/** Lúpulo trepando em corda: rizoma → haste helicoidal → floração → cones de brácteas imbricadas. */
export function plantaLupulo({
  getFase = () => .94, getVariedade = () => 'cascade', getColhido = () => false, getVento = () => 1, nome = 'Lúpulo (Humulus lupulus)',
} = {}) {
  const g = grupo(nome), op = { raio: [0, 1.2, 0, 1.6] }, sem = { sombra: false, ...op };
  g.add(torraoSolo({ raio: .34, alt: .085, corSolo: 0x553922, comRaizes: true }));
  const poste = cilindro(.032, .04, 2.42, 'madeira', null, 12); poste.position.set(-.36, 1.21, 0); g.add(poste);
  const topo = cilindro(.026, .033, .02, 'madeiraClara', 0xcaa67c, 12); topo.position.set(-.36, 2.43, 0); g.add(topo);
  const braco = cilindro(.02, .023, .5, 'madeira', null, 10); braco.rotation.z = Math.PI / 2; braco.position.set(-.15, 2.33, 0); g.add(braco);
  const escora = cilindro(.012, .014, .3, 'madeira', null, 8); escora.position.set(-.27, 2.22, 0); escora.rotation.z = -.78; g.add(escora);
  const corda = cilindro(.0055, .0055, 2.26, 'palha', 0xb89660, 7); corda.position.set(0, 1.19, 0); g.add(corda);
  const hastes = new Lote(g, 'Hastes do lúpulo', HASTE, 'sarmento', 420, op), folhas = new Lote(g, 'Folhas do lúpulo', FOLHA_LUP, 'folhaPalmada', 130, op), burrs = new Lote(g, 'Flores', BURR, 'folhaJovem', 60, sem), cones = new Lote(g, 'Brácteas dos cones', BRACTEA, 'folhaOval', 74 * 26, op), lotes = [hastes, folhas, burrs, cones];
  const H = 2.12, hel = (u, d) => { const a = u * TAU * 5.2, r = .02 + Math.sin(u * Math.PI) * .02; return d.set(Math.cos(a) * r, .08 + u * H, Math.sin(a) * r); };
  const cone = (no, dir, tam, cor, lup, id) => {
    a3.copy(no).addScaledVector(dir, .035 * tam); a3.y -= .012; hastes.haste(no, a3, .0016, 0x86a552); const topoC = a3.clone();
    for (let i = 0; i < 24; i++) { const u = i / 24, r = .0125 * Math.sin((.16 + u * .8) * Math.PI) ** .7 * tam, a = i * 2.39996; d3.set(Math.cos(a), 0, Math.sin(a)); b3.copy(topoC).addScaledVector(d3, r * .6); b3.y -= u * .052 * tam; c1.setHex(cor); if (acaso(id + i, 1) > .78) c1.lerp(c2.setHex(lup), .5); cones.folha(b3, t3.copy(d3).multiplyScalar(.42).addScaledVector(CIMA, -1), n3.copy(d3).addScaledVector(CIMA, .3), tam * (1.05 - u * .3), c1, .84 + acaso(id + i, 2) * .3); }
  };
  let marca = '';
  const refazer = (fase, vari, col) => {
    lotes.forEach((l) => l.limpar());
    const p = PALETAS_LUPULO[vari] ?? PALETAS_LUPULO.cascade, sobe = Math.max(.06, Math.min(1, (fase - .04) / .62)), jovem = 0x86bf52;
    if (fase < .36) for (let i = 0; i < 6; i++) { const a = i * 2.39996, k = .5 + fase; d3.set(Math.cos(a), 0, Math.sin(a)); b3.copy(d3).multiplyScalar(.045 * k); b3.y = .12 + i * .012; hastes.haste(a3.set(0, .08, 0), b3, .003, 0x9ab85a); folhas.folha(b3, t3.copy(d3).setY(-.1), CIMA, k * (.75 - i * .06), jovem, .9 + acaso(i, 3) * .2); }
    const passos = Math.round(110 * sobe), antes = hel(0, V(0, 0, 0)), q = V(0, 0, 0);
    if (fase > .1) for (let i = 1; i <= passos; i++) { hel(i / 110, q); hastes.haste(antes, q, .0066 * (1.15 - i / 110 * .5), i > passos - 14 ? 0x9cc260 : 0x6f9440); antes.copy(q); }
    if (fase > .1) for (let i = 0; i < 27; i++) {
      const u = .06 + i / 27 * .93; if (u > sobe) break;
      const cheio = Math.min(1, (sobe - u) / .2 + .3), a0 = i * 1.9 + .4; hel(u, q); const no = q.clone();
      for (const s of [0, 1]) {
        const a = a0 + s * Math.PI, pec = .06 + .03 * cheio, id = i * 2 + s; d3.set(Math.cos(a), .25, Math.sin(a)); b3.copy(no).addScaledVector(d3, pec); hastes.haste(no, b3, .0024, 0xa3a85a);
        c1.setHex(jovem).lerp(c2.setHex(p.folha), Math.min(1, (sobe - u) * 4)); folhas.folha(b3, t3.set(Math.cos(a), -.62, Math.sin(a)), n3.set(Math.cos(a) * .5, 1, Math.sin(a) * .5), (.55 + .62 * cheio) * (1.12 - Math.abs(u - .45) * .55) * entre(id, 4, .85, 1.15), c1, entre(id, 5, .84, 1.14));
        // Ramo lateral florífero, com folhas menores e cones pendentes
        if (u > .3 && cheio > .55) {
          const comp = (.12 + .13 * Math.sin((u - .3) / .7 * Math.PI)) * cheio, ponta = V(no.x + Math.cos(a + .5) * comp, no.y - comp * .35, no.z + Math.sin(a + .5) * comp); hastes.haste(no, ponta, .0026, 0x86a552);
          folhas.folha(ponta, t3.set(Math.cos(a + .5), -.5, Math.sin(a + .5)), n3.set(Math.cos(a) * .3, 1, Math.sin(a) * .3), .42 + .22 * acaso(id, 6), c1, 1.05);
          if (!col && fase >= .48 && fase < .7) burrs.por(ponta.x, ponta.y - .02, ponta.z, 0, 0, 0, .013, .015, .013, 0xdcef9c);
          if (!col && fase >= .66) { const k = .35 + .72 * Math.min(1, (fase - .66) / .28); for (let c = 0; c < 2; c++) { const af = a + .5 + (c ? 1.4 : -1.2); cone(c3.lerpVectors(no, ponta, c ? .96 : .58), d2.set(Math.cos(af), 0, Math.sin(af)), k * entre(id * 3 + c, 7, 1.15, 1.6), p.cone, p.lupulina, id * 60 + c * 30); } }
        }
      }
    }
    lotes.forEach((l) => l.fechar());
  };
  aoAtualizar(g, () => {
    const fase = Math.max(.05, Math.min(1, getFase())), nova = [Math.round(fase * 120), getVariedade(), !!getColhido()];
    BRISA.value = Math.max(0, getVento());
    if (nova.join() !== marca) { marca = nova.join(); refazer(fase, nova[1], nova[2]); }
  });
  return g;
}
const c3 = new THREE.Vector3(), d2 = new THREE.Vector3();

// ============================================================================
// 2) AGAVE
// ============================================================================
const PALETAS_AGAVE = {
  azul: { interna: 0x5c9db0, externa: 0x457f94, jovem: 0x6eaeb8, pina: 0xc8c09c },
  espadin: { interna: 0x5d9454, externa: 0x43743e, jovem: 0x74aa62, pina: 0xc2b890 },
  variegata: { interna: 0x4c8a72, externa: 0xc8b44c, jovem: 0x6ea684, pina: 0xd0c69c },
};


/** Folha suculenta: calha funda, dorso carnudo, margem com dentes e espinho terminal. Cresce em +z; comprimento 1. */
function geoAgave() {
  const pos = [], cor = [], idx = [], S = 14, sec = 6;
  for (let i = 0; i <= S; i++) {
    const u = i / S, w = .115 * (i === S ? .02 : (.62 + .72 * Math.sin(Math.min(1, u * 1.5) * Math.PI * .5) - .3 * Math.max(0, .12 - u) * 8) * (1 - u ** 2.4) ** .8), e = .045 * (1 - u * .9), y = .16 * Math.sin(u * Math.PI * .62) - .1 * u * u;
    for (const [x, h] of [[-1, .3], [-.5, -.5], [0, -.9], [.5, -.5], [1, .3], [0, -.12]]) { pos.push(x * w, y + h * e + Math.abs(x) * w * .34, u); const claro = Math.abs(x) === 1 ? 1.25 : u < .1 ? 1.35 : 1; cor.push(claro, claro, claro * (u < .1 ? .85 : 1)); }
    if (i < S) for (let s = 0; s < sec; s++) { const a = i * sec + s, b = i * sec + (s + 1) % sec; idx.push(a, a + sec, b, b, a + sec, b + sec); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(pos.filter((_, i) => i % 3 !== 1).map((v, i) => (i % 2 ? v : .5 + v * 4)), 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const AGAVE = geoAgave(), ESPINHO = new THREE.ConeGeometry(1, 1, 7).rotateX(Math.PI / 2).translate(0, 0, .5), DENTE = new THREE.ConeGeometry(1, 1, 4).translate(0, .5, 0);

/** Agave: roseta espiralada carnuda, corte "jimado" que revela a pinha e haste floral opcional. */
export function plantaAgave({
  getFase = () => .95, getVariedade = () => 'azul', getJimado = () => false, getQuiote = () => false, getVento = () => 1, nome = 'Agave Azul (Agave tequilana)',
} = {}) {
  const g = grupo(nome), N = 46, op = { raio: [0, .6, 0, 1.5] };
  g.add(torraoSolo({ raio: .48, alt: .09, corSolo: 0x865734, comRaizes: true }));
  const roseta = new THREE.Group(); roseta.position.y = .085; g.add(roseta);
  const pina = malha(torno([[0, 0], [.12, 0], [.19, .06], [.215, .16], [.2, .27], [.13, .36], [.05, .4], [0, .405]], 34), 'papel', 0xc8c09c); roseta.add(pina);
  const folhas = new Lote(roseta, 'Folhas do agave', AGAVE, 'ceraCana', N, op), espinhos = new Lote(roseta, 'Espinhos terminais', ESPINHO, 'casca', N, { cor: 0xffffff, ...op }), dentes = new Lote(roseta, 'Dentes da margem', DENTE, 'casca', N * 16, { sombra: false, ...op });
  const cortes = new Lote(roseta, 'Bases cortadas', new THREE.CylinderGeometry(1, 1, 1, 6), 'papel', 110, op), hasteQ = new Lote(roseta, 'Quiote', HASTE, 'colmo', 60, { raio: [0, 1.4, 0, 1.6] }), flores = new Lote(roseta, 'Flores do quiote', new THREE.IcosahedronGeometry(1, 0), 'flor', 420, { sombra: false, raio: [0, 1.4, 0, 1.6] }), lotes = [folhas, espinhos, dentes, cortes, hasteQ, flores];
  let marca = '';
  const refazer = (fase, vari, jim, quiote) => {
    lotes.forEach((l) => l.limpar());
    const p = PALETAS_AGAVE[vari] ?? PALETAS_AGAVE.azul, n = Math.round(12 + fase * 34);
    pina.scale.setScalar(jim ? 1.12 : 1);
    if (jim) for (let i = 0; i < 100; i++) { const y = 1 - 1.72 * (i + .5) / 100, a = i * 2.39996, r = Math.sqrt(1 - y * y); d3.set(Math.cos(a) * r, y * .8, Math.sin(a) * r).normalize(); a3.set(d3.x * .222, .2 + y * .205, d3.z * .222); cortes.erguer(a3, d3, .021, .02, .013, i % 4 ? 0xf0ead0 : 0xb9c79c, .9 + acaso(i, 11) * .16, a); }
    else for (let i = 0; i < n; i++) {
      const u = i / (N - 1), a = i * 2.39996, elev = 1.5 - u ** .8 * 1.32 + (acaso(i, 12) - .5) * .1, r = .02 + u * .16, id = i * 20, comp = (.4 + .52 * Math.sin((.2 + u * .72) * Math.PI)) * Math.min(1, (n - i) / 6 + .35) * entre(i, 13, .93, 1.07);
      d3.set(Math.cos(a), 0, Math.sin(a)); a3.set(d3.x * r, .36 - u * .3, d3.z * r); t3.copy(d3).multiplyScalar(Math.cos(elev)).addScaledVector(CIMA, Math.sin(elev)); n3.copy(CIMA).multiplyScalar(Math.cos(elev) + .05).addScaledVector(d3, -Math.sin(elev));
      c1.setHex(fase < .3 ? p.jovem : lerpCor(p.interna, p.externa, u)); const larg = 1 + .25 * u, base = a3.clone(), dir = t3.clone(), nor = n3.clone(), lat = V(0, 0, 0).crossVectors(nor, dir).normalize();
      folhas.folha(base, dir, nor, comp, c1, .82 + u * .24 + (acaso(i, 14) - .5) * .1, larg);
      const pt = (v, x, d) => d.copy(base).addScaledVector(dir, v * comp).addScaledVector(nor, (.16 * Math.sin(v * Math.PI * .62) - .1 * v * v) * comp + .02 * comp).addScaledVector(lat, x * comp * larg);
      pt(.985, 0, b3); espinhos.folha(b3, dir, nor, 1, 0x3d2318, 1, 1); { const m = espinhos.malha, k = m.count - 1; m.getMatrixAt(k, M4); M4.scale(b3.set(.0065, .0065, .05 * comp + .012)); m.setMatrixAt(k, M4); }
      if (u > .1) for (let j = 0; j < 8; j++) for (const s of [-1, 1]) { const v = .16 + j * .098, w = .115 * (.62 + .72 * Math.sin(Math.min(1, v * 1.5) * Math.PI * .5)) * (1 - v ** 2.4) ** .8; pt(v, s * w * .98, b3); dentes.erguer(b3, t3.copy(lat).multiplyScalar(s).addScaledVector(dir, .5), .0028, .013, .0028, 0x5b3420); }
    }
    if (quiote && !jim && fase > .75) {
      hasteQ.haste(a3.set(0, .3, 0), b3.set(.01, 1.2, 0), .034, 0x86a468); hasteQ.haste(b3, a3.set(0, 2.2, .01), .024, 0x9ab37a);
      for (let k = 0; k < 11; k++) { const a = k * 2.39996, y = 1.22 + k * .092, comp = .34 * (1 - k * .055); d3.set(Math.cos(a), .42, Math.sin(a)); a3.set(0, y, 0); b3.copy(a3).addScaledVector(d3, comp); hasteQ.haste(a3, b3, .0085, 0xa0b57e); for (let f = 0; f < 34; f++) { const af = f * 2.39996, rr = .062 * Math.sqrt((f + 1) / 34); flores.por(b3.x + Math.cos(af) * rr, b3.y + .028 - rr * .25 + acaso(f + k * 9, 15) * .02, b3.z + Math.sin(af) * rr, f, af, 0, .0085, .019, .0085, f % 4 ? 0xeed45a : 0xf6e89a, .9 + acaso(f, 16) * .2); } }
    }
    lotes.forEach((l) => l.fechar());
  };
  aoAtualizar(g, () => {
    const fase = Math.max(.06, Math.min(1, getFase())), nova = [Math.round(fase * 90), getVariedade(), !!getJimado(), !!getQuiote()];
    BRISA.value = Math.max(0, getVento()); roseta.scale.setScalar(.28 + .72 * fase);
    if (nova.join() !== marca) { marca = nova.join(); refazer(fase, nova[1], nova[2], nova[3]); }
  });
  return g;
}
const M4 = new THREE.Matrix4();

// ============================================================================
// 3) FRUTÍFERAS
// ============================================================================
const FOLHA_FRUT = geoFolhaOval3D(.03, .1, .016, 6), PETALA = geoPetalaCurva(.0135, .034, .007, 5), MIOLO = new THREE.SphereGeometry(1, 10, 7), FIO = new THREE.CylinderGeometry(1, 1, 1, 5);
const MACA = torno([[0, -.062], [.02, -.068], [.036, -.058], [.043, -.034], [.041, -.012], [.03, .002], [.016, .002], [.006, -.007], [0, -.01]], 22), LARANJA = bagaNatural(.04, 20, 14, { achatamento: .07, irregular: .016 }).translate(0, -.04, 0), LIMAO = torno([[0, -.1], [.006, -.095], [.011, -.086], [.026, -.068], [.032, -.045], [.027, -.02], [.014, -.004], [0, 0]], 20);
const SPECS_FRUT = {
  maca: { folha: 0x4a8a3c, folhaJov: 0x86bd58, petala: 0xffe6ee, frutoMad: 0xc23028, frutoVer: 0x8cb84e, geo: MACA, pele: 'frutaMaca', copa: [1.14, .9, 1.08], corada: 0xe0a13c },
  laranja: { folha: 0x35743a, folhaJov: 0x6fae4c, petala: 0xffffff, frutoMad: 0xef7f1a, frutoVer: 0x6a9a3e, geo: LARANJA, pele: 'frutaCitrica', copa: [.96, 1.02, .96], corada: 0xf5a53c },
  limao: { folha: 0x3f8240, folhaJov: 0x7ab852, petala: 0xfffbef, frutoMad: 0xf2cb2e, frutoVer: 0x7db045, geo: LIMAO, pele: 'frutaCitrica', copa: [.88, 1.14, .9], corada: 0xf7e06a },
};
/** Frutífera da muda tutorada à colheita: galhos ramificados, copa cheia, florada e frutos pendentes. */
export function mudaFrutifera({
  getFase = () => .95, getEspecie = () => 'maca', getColhido = () => false, getVento = () => 1, nome = 'Frutífera (Macieira / Laranjeira / Limoeiro)',
} = {}) {
  const g = grupo(nome), op = { raio: [0, 1.3, 0, 1.6] }, sem = { sombra: false, ...op };
  g.add(torraoSolo({ raio: .42, alt: .09, corSolo: 0x583c24, comRaizes: true }));
  const tutorG = new THREE.Group(); g.add(tutorG);
  const bambu = cilindro(.013, .016, 1.05, 'palha', 0xb8a258, 10); bambu.position.set(-.07, .54, 0); tutorG.add(bambu);
  for (const y of [.26, .5]) { const fita = malha(new THREE.TorusGeometry(.036, .005, 8, 20), 'pinturaVerde', 0x2c8a4a); fita.rotation.x = Math.PI / 2; fita.scale.set(1.5, .8, 1); fita.position.set(-.035, y, 0); tutorG.add(fita); }
  const arvore = new THREE.Group(); arvore.position.y = .075; g.add(arvore);
  const curva = new THREE.CatmullRomCurve3([V(0, 0, 0), V(.03, .3, .018), V(-.02, .6, -.012), V(.005, .84, .004)]);
  arvore.add(malha(troncoAfila(curva, 18, .058, 14, .64), 'casca'));
  for (let i = 0; i < 5; i++) { const a = i * 2.399; arvore.add(malha(troncoAfila(new THREE.CatmullRomCurve3([V(0, .11, 0), V(Math.sin(a) * .066, .034, Math.cos(a) * .066), V(Math.sin(a) * .17, -.028, Math.cos(a) * .17)]), 7, .024, 8, .14), 'casca', 0x6a4830)); }

  // Esqueleto fixo: galhos → ramos → raminhos. A copa nasce dele em qualquer fase.
  const galhos = [], raminhos = [];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39996 + .3, sobe = i > 6 ? 2.1 : .5 + acaso(i, 21) * .55, comp = i > 6 ? .56 : .46 + acaso(i, 22) * .13, p0 = curva.getPoint(.7 + i * .034), d = V(Math.cos(a), sobe, Math.sin(a)).normalize(), lim = i * .035;
    const p1 = p0.clone().addScaledVector(d, comp * .5).add(V(0, .03, 0)), p2 = p0.clone().addScaledVector(d, comp).add(V(0, -.02 + .1 * sobe, 0)); galhos.push([p0, p1, .021, lim], [p1, p2, .014, lim]);
    for (let j = 0; j < 6; j++) {
      const u = .3 + j * .14, b = u < .5 ? p0.clone().lerp(p1, u * 2) : p1.clone().lerp(p2, u * 2 - 1), af = a + (j % 2 ? 1 : -1) * (1.1 - u * .4) + acaso(i * 7 + j, 23) * .5, l = (.3 - u * .1) * entre(i * 7 + j, 24, .85, 1.2), f = b.clone().add(V(Math.cos(af) * l, l * entre(i * 7 + j, 25, .15, .75), Math.sin(af) * l)); galhos.push([b, f, .0068, lim + .05]); raminhos.push({ b, f, lim: lim + .06, id: i * 7 + j });
    }
    raminhos.push({ b: p1, f: p2.clone().addScaledVector(d, .08), lim: lim + .04, id: 90 + i });
  }
  const ramos = new Lote(arvore, 'Galhos', HASTE, 'casca', galhos.length + 4, { cor: 0x7d6047, ...op }), folhas = new Lote(arvore, 'Copa', FOLHA_FRUT, 'folhaOval', raminhos.length * 19, op), talos = new Lote(arvore, 'Pedúnculos', FIO, 'sarmento', 150, sem);
  const petalas = new Lote(arvore, 'Pétalas', PETALA, 'flor', 130 * 5, sem), miolos = new Lote(arvore, 'Miolos', MIOLO, 'flor', 130, sem), frutos = Object.fromEntries(Object.entries(SPECS_FRUT).map(([k, s]) => [k, new Lote(arvore, 'Frutos', s.geo, s.pele, 44, op)])), lotes = [ramos, folhas, talos, petalas, miolos, ...Object.values(frutos)];
  let marca = '';
  const refazer = (fase, esp, col) => {
    lotes.forEach((l) => l.limpar());
    const s = SPECS_FRUT[esp], [sx, sy, sz] = s.copa, k = .4 + .6 * suave(fase, .1, .7), py = .72, pt = (v, d) => d.set(v.x * sx * k, py + (v.y - py) * sy * k, v.z * sz * k);
    for (const [a, b, r, lim] of galhos) if (fase > lim) ramos.haste(pt(a, a3), pt(b, b3), r * (.5 + .5 * k), 0xffffff, .82 + r * 9);
    const florada = suave(fase, .38, .5) * (1 - suave(fase, .62, .73)), pf = Math.max(0, Math.min(1, (fase - .64) / .32));
    raminhos.forEach(({ b, f, lim, id }, r) => {
      if (fase < lim) return;
      pt(b, a3); pt(f, b3); const de = a3.clone(), ate = b3.clone(), eixo = d3.subVectors(ate, de).normalize().clone(), n = Math.round(7 + 11 * suave(fase, .15, .75));
      for (let i = 0; i < n; i++) {
        const u = .22 + i / n * .84, a = i * 2.39996 + id, q = id * 20 + i; n3.set(Math.cos(a), .35, Math.sin(a)); a3.copy(de).lerp(ate, Math.min(1, u)); t3.copy(n3).addScaledVector(eixo, .75).setY(n3.y * .4 - .12 + eixo.y * .4);
        const altura = Math.max(0, Math.min(1, (a3.y - .7) / .9)); c1.setHex(s.folhaJov).lerp(c2.setHex(s.folha), Math.min(1, fase * 1.3) * (.6 + acaso(q, 26) * .5)); folhas.folha(a3, t3, V(n3.x * .35, 1, n3.z * .35), entre(q, 27, .95, 1.42) * (.75 + .35 * k), c1, .66 + altura * .4 + acaso(q, 28) * .14);
      }
      if (florada > .05) for (let i = 0; i < 2; i++) { if (acaso(id + i * 50, 29) > florada + .1) continue; a3.copy(de).lerp(ate, i ? 1 : .55); a3.y += .012; const incl = V(acaso(id + i, 30) - .5, 1.1, acaso(id + i, 31) - .5).normalize(); miolos.erguer(a3, incl, .0068, .0052, .0068, 0xe8b93a); for (let p = 0; p < 5; p++) { const a = p / 5 * TAU + id; petalas.folha(a3, t3.set(Math.cos(a), .25, Math.sin(a)), incl, .6 + florada * .45, s.petala, .93 + acaso(p + id, 32) * .1); } }
      if (!col && fase >= .64 && r % 2 === 0) { a3.copy(de).lerp(ate, .7); const y = a3.y; b3.copy(a3).setY(y - .032); talos.haste(a3, b3, .0021, 0x6f5236); const t = (.4 + .66 * pf) * entre(id, 33, .9, 1.12), mad = Math.max(0, (pf - .2 - acaso(id, 34) * .15) / .7); c1.setHex(s.frutoVer).lerp(c2.setHex(s.corada), Math.min(1, mad * 1.6)).lerp(c2.setHex(s.frutoMad), Math.max(0, mad * 1.7 - .7)); frutos[esp].por(b3.x, b3.y + .006, b3.z, entre(id, 35, -.12, .12), id, entre(id, 36, -.12, .12), t, t, t, c1); }
    });
    lotes.forEach((l) => l.fechar());
  };
  aoAtualizar(g, () => {
    const fase = Math.max(.08, Math.min(1, getFase())), esp = SPECS_FRUT[getEspecie()] ? getEspecie() : 'maca', nova = [Math.round(fase * 120), esp, !!getColhido()];
    BRISA.value = Math.max(0, getVento()); tutorG.visible = fase < .34; arvore.scale.setScalar(.4 + .6 * Math.min(1, fase / .85));
    if (nova.join() !== marca) { marca = nova.join(); refazer(fase, esp, nova[2]); }
  });
  return g;
}
