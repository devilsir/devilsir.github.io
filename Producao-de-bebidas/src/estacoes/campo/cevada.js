// Cevada (Hordeum vulgare) de 2 e 6 fileiras e trigo (Triticum aestivum): touceira da plântula à maturação (escala Zadoks),
// espigas grão a grão com aristas, que pendem com o peso, e lavoura densa em lotes com onda de vento.
import * as THREE from '../../../vendor/three.module.js';
import { BRISA } from '../../render/refino.js';
import { grupo, aoAtualizar, clicavel, rotulo, V } from '../../render/kit.js';
import { lerpCor, torraoSolo, canteiroSolo } from './comum.js';
import { Lote, acaso, entre, geoHaste, juntar, laminaGraminea, quantos } from './lotes_botanicos.js';

const TAU = Math.PI * 2, CIMA = new THREE.Vector3(0, 1, 0);
const HASTE = geoHaste(8, .86), HASTE_LEVE = geoHaste(3, .8);
const FOLHA = laminaGraminea(.0105, .34, .24, 8), FOLHA_LEVE = laminaGraminea(.0135, .33, .24, 3);
const GRAO = new THREE.LatheGeometry([[0, 0], [.42, .08], [.86, .28], [1, .5], [.82, .76], [.36, .94], [0, 1]].map(([r, y]) => new THREE.Vector2(r, y)), 9);
const ARISTA = new THREE.ConeGeometry(1, 1, 4, 1, true).translate(0, .5, 0);
const c1 = new THREE.Color(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), d3 = new THREE.Vector3(), t3 = new THREE.Vector3(), n3 = new THREE.Vector3(), e3 = new THREE.Vector3();
/** Espécie → fileiras de grãos, andares, grão [raio, altura], arista, curvatura madura. */
const ESPIGA = { cevada2: [2, 13, .0064, .0165, .125, 1.15], cevada6: [6, 9, .0062, .0155, .115, .95], trigo: [4, 9, .0076, .0145, .022, .5] };

const PALETAS_CEREAL = {
  cevada2: { verde: 0x4f9c38, maduro: 0xdab856, espVerde: 0x74b644, espMaduro: 0xeccf68 },
  cevada6: { verde: 0x489634, maduro: 0xcfaa4c, espVerde: 0x6aae3e, espMaduro: 0xe2c05c },
  trigo: { verde: 0x529e40, maduro: 0xd49b40, espVerde: 0x7ab44e, espMaduro: 0xdfa244 },
};


/** Espiga curva: devolve o ponto e a direção na fração u do eixo. */
function eixoEspiga(base, inicio, lado, comp, curva, u, p, d) {
  // Arco no plano (cima, lado): o ângulo com a vertical cresce ao longo da espiga
  let x = 0, y = 0; const passos = Math.max(1, Math.ceil(u * 8));
  for (let i = 0; i < passos; i++) { const a = inicio + curva * u * (i + .5) / passos; x += Math.sin(a) * comp * u / passos; y += Math.cos(a) * comp * u / passos; }
  const a = inicio + curva * u; p.copy(base).addScaledVector(lado, x).addScaledVector(CIMA, y); d.copy(lado).multiplyScalar(Math.sin(a)).addScaledVector(CIMA, Math.cos(a));
}
function semearEspiga({ graos, aristas, hastes }, especie, base, inicio, lado, tam, maduro, cor, id) {
  const [fileiras, andares, r, h, ar, curvaMax] = ESPIGA[especie], comp = andares * h * .62 * tam, curva = curvaMax * maduro * (.8 + acaso(id, 31) * .4), trans = b3.crossVectors(CIMA, lado).normalize().clone();
  eixoEspiga(base, inicio, lado, comp, curva, 1, a3, d3); const meio = V(0, 0, 0); eixoEspiga(base, inicio, lado, comp, curva, .5, meio, d3); hastes.haste(base, meio, .0022 * tam, cor, .8); hastes.haste(meio, a3, .0018 * tam, cor, .8);
  for (let k = 0; k < andares; k++) {
    const u = (k + .3) / andares, afina = 1 - Math.abs(u - .42) * .5; eixoEspiga(base, inicio, lado, comp, curva, u, a3, d3); n3.crossVectors(trans, d3).normalize(); const p0 = a3.clone(), eixo = d3.clone(), nor = n3.clone();
    for (let f = 0; f < fileiras; f++) {
      const a = f / fileiras * TAU + (fileiras === 2 ? 0 : (k % 2) * Math.PI / fileiras), rr = r * (fileiras > 2 ? .85 : .62) * tam; e3.copy(trans).multiplyScalar(Math.cos(a)).addScaledVector(nor, Math.sin(a));
      const b = a3.copy(p0).addScaledVector(e3, rr), dir = t3.copy(eixo).addScaledVector(e3, .34), tom = .86 + acaso(id * 5 + k * 7 + f, 32) * .28;
      graos.erguer(b, dir, r * tam * afina, h * 1.16 * tam * afina, r * tam * afina * .8, cor, tom, a);
      if (ar) { b.addScaledVector(dir.normalize(), h * 1.02 * tam * afina); aristas.erguer(b, dir.addScaledVector(eixo, .9), .0011 * tam, ar * tam * (.8 + acaso(id + k * 3 + f, 33) * .35), .0011 * tam, cor, tom * 1.08); }
    }
  }
}

/** Touceira de cevada ou trigo com todas as fases Zadoks e três espécies. */
export function plantaCevada({
  getCrescimento = () => .95, getColhido = () => false, getEspecie = () => 'cevada2', getVento = () => 1, nome = 'Cevada 2 fileiras (Hordeum vulgare)',
} = {}) {
  const g = grupo(nome), N = 11, op = { raio: [0, .55, 0, 1.1] }, sem = { sombra: false, ...op };
  g.add(torraoSolo({ raio: .25, alt: .065, corSolo: 0x5c3e26, comRaizes: true }));
  const hastes = new Lote(g, 'Colmos', HASTE, 'colmo', N * 16, op), nos = new Lote(g, 'Nós', new THREE.SphereGeometry(1, 10, 6), 'colmo', N * 4, sem), folhas = new Lote(g, 'Folhas', FOLHA, 'folhaLonga', N * 7, op);
  const graos = new Lote(g, 'Grãos', GRAO, 'palha', N * 56, op), aristas = new Lote(g, 'Aristas', ARISTA, 'palha', N * 56, sem), lotes = [hastes, nos, folhas, graos, aristas];
  let marca = '';
  const refazer = (cr, col, especie) => {
    lotes.forEach((l) => l.limpar());
    const p = PALETAS_CEREAL[especie], maduro = Math.max(0, Math.min(1, (cr - .56) / .44)), cC = lerpCor(p.verde, p.maduro, maduro), cF = lerpCor(p.verde, lerpCor(p.maduro, 0xb89642, .35), maduro), cE = lerpCor(p.espVerde, p.espMaduro, maduro);
    for (let i = 0; i < N; i++) {
      const lim = i ? .1 + i * .028 : 0; if (cr < lim) continue;
      const a = i * 2.39996 + .4, r = i ? .018 + .017 * Math.sqrt(i) : 0, prog = Math.min(1, (cr - lim) / Math.max(.12, 1 - lim)), lado = V(Math.cos(a), 0, Math.sin(a)), base = V(lado.x * r, .058, lado.z * r), abre = .05 + r * 2.4 + acaso(i, 41) * .06, id = i * 60;
      if (col) { b3.copy(base).addScaledVector(lado, .012).setY(base.y + .13 + acaso(i, 42) * .03); hastes.haste(base, b3, .0058, 0xd6ba6e, .85 + acaso(i, 43) * .25); continue; }
      const alt = (.05 + .84 * Math.max(0, Math.min(1, (cr - .14) / .58))) * (1 - i * .018) * (.94 + acaso(i, 44) * .1), pt = (u, d) => d.copy(base).addScaledVector(CIMA, alt * u).addScaledVector(lado, abre * alt * (u * .5 + u * u * .5));
      const antes = pt(0, V(0, 0, 0)), q = V(0, 0, 0);
      for (let k = 1; k <= 5; k++) { pt(k / 5, q); hastes.haste(antes, q, .0058 * (1.1 - k * .09), cC, .9 + k * .03); if (k < 5 && alt > .2) nos.erguer(q, CIMA, .0072 * (1.1 - k * .09), .006, .0072 * (1.1 - k * .09), cC, .72); antes.copy(q); }
      const nf = cr < .28 ? 3 : 5;
      for (let f = 0; f < nf; f++) {
        const u = cr < .28 ? .3 + f * .3 : .12 + f * .185, af = a + f * 2.55 + acaso(id + f, 45), elev = cr < .28 ? 1.15 - f * .12 : (f === nf - 1 ? .95 : .62 + acaso(id + f, 46) * .3) - maduro * .35; if (f > 1 && cr < .2 + f * .07) continue;
        pt(Math.min(1, u), a3); d3.set(Math.cos(af), 0, Math.sin(af)); t3.copy(d3).multiplyScalar(Math.cos(elev)).addScaledVector(CIMA, Math.sin(elev)); n3.copy(CIMA).addScaledVector(d3, -.5);
        folhas.folha(a3, t3, n3, (.42 + .62 * Math.min(1, cr * 1.5)) * (f === nf - 1 ? .74 : 1) * (.88 + acaso(id + f, 47) * .24), cF, (.86 + acaso(id + f, 48) * .26) * (f < 2 && maduro > .5 ? .8 : 1));
      }
      if (cr >= .46) { pt(1, q); semearEspiga({ graos, aristas, hastes }, especie, q, Math.atan(abre * 1.1) + maduro * .18, lado, .55 + .5 * Math.min(1, (cr - .46) / .24), maduro, cE, id); }
    }
    lotes.forEach((l) => l.fechar());
  };
  aoAtualizar(g, () => {
    const cr = Math.max(0, Math.min(1, getCrescimento())), especie = PALETAS_CEREAL[getEspecie()] ? getEspecie() : 'cevada2', col = !!getColhido(), nova = [Math.round(cr * 160), col, especie].join();
    BRISA.value = Math.max(0, getVento());
    if (nova !== marca) { marca = nova; refazer(cr, col, especie); }
  });
  return g;
}

// Espigas prontas para a lavoura: um corpo canelado e um leque de aristas, já com a curva da maturação.
export const MODELOS_CAMPO = Object.fromEntries(Object.entries(ESPIGA).map(([id, [fil, , , , ar]]) => {
  const w = fil === 2 ? .0095 : .013, alt = .15, corpo = [], fios = [];
  const dobrar = (geo) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = y * 3.4; p.setXYZ(i, p.getX(i) + Math.sin(a) * y * .5, y * Math.cos(a * .42), p.getZ(i)); } geo.computeVertexNormals(); return geo; };
  const g = new THREE.CylinderGeometry(w * .35, w * .6, alt, 5, 5, true).translate(0, alt / 2, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getY(i) / alt, k = (1 + .22 * Math.cos(u * 31)) * (1.5 * Math.sin(Math.min(1, u * 1.5 + .18) * Math.PI * .62)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * (fil === 2 ? .62 : 1)); }
  corpo.push(dobrar(g));
  for (let k = 0; k < (ar > .05 ? 7 : 4); k++) { const y = .025 + k * .019, s = k % 2 ? 1 : -1, l = Math.max(.03, ar) * .95, f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute([s * w * .7, y, .0011, s * w * .7, y + .001, -.0011, s * (w + l * .3), y + l, (acaso(k, 51) - .5) * .05], 3)); f.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, .5, 1], 2)); f.computeVertexNormals(); f.setIndex([0, 1, 2]); fios.push(dobrar(f)); }
  return [id, { corpo: juntar(corpo), aristas: juntar(fios) }];
}));

/** Lavoura de cereal densa, com onda de vento, e o canteiro comparativo da escala Zadoks. */
export function cevada({ getMaturacao, getCrescimento = null, getColhido = () => false, getEspecie = () => 'cevada2' }) {
  const g = grupo('Campo de cevada', 'campo'), W = 13.8, D = 7.6, linhas = 14, porLinha = quantos(142, .7), N = linhas * porLinha, op = { raio: [0, .6, 0, 8.6] }, sem = { sombra: false, ...op };
  g.add(canteiroSolo(W, D, { sulcos: linhas, corSolo: 0x5c3e26 }));
  const colmos = new Lote(g, 'Colmos', HASTE_LEVE, 'colmo', N, sem), folhas = new Lote(g, 'Folhas', FOLHA_LEVE, 'folhaLonga', N * 2, op), espigas = new Lote(g, 'Espigas', MODELOS_CAMPO.cevada2.corpo, 'palha', N, op), aristas = new Lote(g, 'Aristas', MODELOS_CAMPO.cevada2.aristas, 'palha', N, sem), restolho = new Lote(g, 'Restolho', HASTE_LEVE, 'palha', N, sem);
  const pes = Array.from({ length: N }, (_, i) => { const l = Math.floor(i / porLinha), x = -W / 2 + .3 + (i % porLinha + acaso(i, 61)) / porLinha * (W - .6), z = -D * .42 + l * D * .84 / (linhas - 1) + (acaso(i, 62) - .5) * .17; return { x, z, h: entre(i, 63, .82, 1.1) + .05 * Math.sin(x * .7 + l * .9), a: acaso(i, 64) * TAU, abre: entre(i, 65, .02, .13), tom: entre(i, 66, .8, 1.14) + .07 * Math.sin(x * .9 - z * .6) }; });
  let marca = '';
  const semear = (cr, m, col, especie) => {
    const lotes = [colmos, folhas, espigas, aristas, restolho]; lotes.forEach((l) => l.limpar());
    const p = PALETAS_CEREAL[especie], cC = lerpCor(p.verde, p.maduro, m), cF = lerpCor(p.verde, lerpCor(p.maduro, 0xb69a46, .3), m), cE = lerpCor(p.espVerde, p.espMaduro, m), H = .86 * Math.max(.13, Math.min(1, .1 + cr * .92)), te = Math.max(.25, Math.min(1, (cr - .45) / .25));
    espigas.malha.geometry = MODELOS_CAMPO[especie].corpo; aristas.malha.geometry = MODELOS_CAMPO[especie].aristas;
    for (const [i, { x, z, h, a, abre, tom }] of pes.entries()) {
      if (col) { restolho.haste(a3.set(x, .1, z), b3.set(x + Math.cos(a) * .012, .25 + h * .04, z + Math.sin(a) * .012), .0062, 0xd4ba72, tom); continue; }
      const alt = H * h; d3.set(Math.cos(a), 0, Math.sin(a)); a3.set(x, .155, z); b3.copy(a3).addScaledVector(CIMA, alt).addScaledVector(d3, abre * alt); if (cr > .12) colmos.haste(a3, b3, .0052, cC, tom * .92);
      for (let f = 0; f < 2; f++) { const af = a + 1.3 + f * 2.7, u = .34 + f * .3, elev = .95 - m * .45 - f * .1; t3.set(Math.cos(af) * Math.cos(elev), Math.sin(elev), Math.sin(af) * Math.cos(elev)); folhas.folha(n3.lerpVectors(a3, b3, cr > .2 ? u : .1), t3.clone(), CIMA, (.5 + cr * .67) * h, cF, tom * (.84 + f * .16)); }
      if (cr >= .45) { t3.copy(CIMA).addScaledVector(d3, abre + .1 + m * .42); const k = te * 1.22; for (const l of [espigas, aristas]) l.erguer(b3, t3, k, k, k, cE, tom, -a); }
    }
    lotes.forEach((l) => l.fechar());
  };
  aoAtualizar(g, () => {
    const m = Math.max(0, Math.min(1, getMaturacao())), cr = getCrescimento ? Math.max(0, Math.min(1, getCrescimento())) : Math.max(.35, .5 + m * .5), col = !!getColhido(), especie = MODELOS_CAMPO[getEspecie()] ? getEspecie() : 'cevada2', nova = [Math.round(cr * 50), Math.round(m * 40), col, especie].join();
    BRISA.value = 1;
    if (nova !== marca) { marca = nova; semear(cr, m, col, especie); }
  });

  const viv = grupo('Escala Zadoks (Cevada)'); viv.position.set(0, 0, 4.75);
  viv.add(canteiroSolo(5.8, 1.15, { sulcos: 2, corSolo: 0x563921, estacas: false }));
  [['Plântula (GS 12)', .16], ['Perfilhamento (GS 25)', .38], ['Espigamento (GS 58)', .64], ['Maturação (GS 92)', .98]].forEach(([tit, x], i) => {
    const pl = plantaCevada({ getCrescimento: () => x, getEspecie, nome: tit }); pl.scale.setScalar(.85); pl.position.set(-2.05 + i * 1.38, .04, 0); viv.add(pl);
    const rr = rotulo(tit, { escala: .15 }); rr.position.set(-2.05 + i * 1.38, .35 + x * .9, .28); viv.add(rr);
  });
  g.add(viv);
  const r = rotulo('Cevada cervejeira (2 fileiras)', { escala: .36 }); r.position.set(0, 2, -3.5); g.add(r);
  clicavel(g, 'campo', null, 'Campo de cevada');
  return g;
}
