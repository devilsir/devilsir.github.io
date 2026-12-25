// Cana-de-açúcar (Saccharum): touceiras com colmos em gomos, bainhas, folhas em leque que arqueiam pelo próprio peso,
// palha seca, pendão sedoso, soqueira e três variedades. O canavial usa a mesma planta em lotes.
import * as THREE from '../../../vendor/three.module.js';
import { BRISA } from '../../render/refino.js';
import { grupo, aoAtualizar, clicavel, rotulo, V } from '../../render/kit.js';
import { lerpCor, torraoSolo, canteiroSolo } from './comum.js';
import { Lote, acaso, entre, laminaGraminea, quantos, suave } from './lotes_botanicos.js';

const TAU = Math.PI * 2, H_GOMO = .262, R = .034;
const torno = (pts, n) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
// Gomo de altura 1 e raio 1: cintura fina, ombro no nó e cicatriz da folha
const gomo = (n) => torno([[1.02, 0], [.98, .05], [.9, .2], [.87, .5], [.92, .82], [1.04, .95], [1.06, 1]], n);
const GOMO = gomo(14), GOMO_LEVE = torno([[1.02, 0], [.86, .3], [.9, .8], [1.06, 1]], 6);
const ANEL = torno([[1.02, -.5], [1.12, -.2], [1.1, .3], [1, .5]], 14), ANEL_LEVE = torno([[1.04, -.5], [1.12, .1], [1.02, .5]], 6);
const BAINHA = torno([[1.04, 0], [1.22, .2], [1.26, .8], [1.5, 1]], 12);
const GEMA = new THREE.SphereGeometry(1, 8, 6);
const FOLHA = laminaGraminea(.034, 1.28, .82, 9), FOLHA_LEVE = laminaGraminea(.042, 1.22, .8, 4), PALHA = laminaGraminea(.028, .86, .95, 6), PALHA_LEVE = laminaGraminea(.034, .84, .95, 3);
const FIO = laminaGraminea(.0045, .2, .13, 4), CORTE = new THREE.CylinderGeometry(1, 1, 1, 14), TOCO = new THREE.LatheGeometry([[.032, -.085], [.038, -.075], [.034, .069], [.034, .079], [.022, .083], [0, .075]].map(([x, y]) => new THREE.Vector2(x, y)), 9);
const c1 = new THREE.Color(), c2 = new THREE.Color(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), d3 = new THREE.Vector3(), t3 = new THREE.Vector3(), n3 = new THREE.Vector3(), CIMA = new THREE.Vector3(0, 1, 0);

// Paletas de três variedades brasileiras de cana-de-açúcar
const PALETAS_CANA = {
  media: { // RB 867515 (Clássica verde-oliva → amarelo-dourada)
    jovem: 0x6ea83b,
    maduroA: 0xc2aa42,
    maduroB: 0xb29a3a,
    no: 0xe8ebd8,
    folhaJovem: 0x56b23e,
    folhaMadura: 0x6e9436,
  },
  precoce: { // Cana Roxa / SP 81-3250 (colmo roxo-vinho com banda cerosa lilás)
    jovem: 0x6f5a44,
    maduroA: 0x5c2742,
    maduroB: 0x471d33,
    no: 0xd8ccd8,
    folhaJovem: 0x4aa446,
    folhaMadura: 0x3b7a38,
  },
  tardia: { // Cana Caiana / RB 72-454 (gomos alternados amarelo-ouro e verde-esmeralda)
    jovem: 0x7cb844,
    maduroA: 0xd8bc38,
    maduroB: 0x6c9e38,
    no: 0xf0edd2,
    folhaJovem: 0x5eb842,
    folhaMadura: 0x7ca036,
  },
};

function paletaCana(v) {
  if (v === 'roxa' || v === 'precoce') return PALETAS_CANA.precoce;
  if (v === 'caiana' || v === 'tardia') return PALETAS_CANA.tardia;
  return PALETAS_CANA.media;
}


/** Copa de um colmo: folhas em dois lados, as novas em pé e as velhas arqueadas. */
function semearCopa(lote, topo, eixo, plano, n, tam, cor, id, { velha = 0, larg = 1 } = {}) {
  for (let f = 0; f < n; f++) {
    const u = f / Math.max(1, n - 1), lado = f % 2 ? Math.PI : 0, a = plano + lado + (acaso(id + f, 1) - .5) * 1.1, elev = 1.46 - u * 1.06 + (acaso(id + f, 2) - .5) * .24;
    d3.set(Math.cos(a), 0, Math.sin(a)); a3.copy(topo).addScaledVector(eixo, -u * .46 * tam).addScaledVector(d3, .03);
    t3.copy(d3).multiplyScalar(Math.cos(elev)).addScaledVector(CIMA, Math.sin(elev)); n3.copy(CIMA).addScaledVector(d3, -Math.tan(Math.min(1.2, elev)) * .6);
    c1.setHex(cor).multiplyScalar(1.12 - u * .34 + (acaso(id + f, 3) - .5) * .18); if (velha) c1.lerp(c2.setHex(0xb8a25c), velha * suave(u, .55, 1) * .8);
    lote.folha(a3, t3, n3, tam * (.62 + .46 * Math.sin((.18 + u * .74) * Math.PI)) * (.9 + acaso(id + f, 4) * .2), c1, 1, larg);
  }
}

/** Touceira individual com crescimento contínuo, do tolete à maturação, corte, queima e pendão. */
export function plantaCana({
  getFase = () => .9, getCortado = () => false, getQueimada = () => false, getVariedade = () => 'media', getPendao = () => false, getVento = () => 1,
  nome = 'Cana-de-açúcar (touceira)',
} = {}) {
  const g = grupo(nome), op = { raio: [0, 1.6, 0, 2.6] }, N = 9;
  g.add(torraoSolo({ raio: .38, alt: .09, corSolo: 0x5c3e26, comRaizes: true }));
  const gomos = new Lote(g, 'Gomos', GOMO, 'colmo', N * 10 + 3, op), aneis = new Lote(g, 'Nós cerosos', ANEL, 'ceraCana', N * 10 + 3, op), gemas = new Lote(g, 'Gemas', GEMA, 'folhaJovem', N * 9 + 4, op);
  const bainhas = new Lote(g, 'Bainhas', BAINHA, 'folhaLonga', N * 6, op), folhas = new Lote(g, 'Folhas da cana', FOLHA, 'folhaLonga', N * 14, op), palhas = new Lote(g, 'Palha seca', PALHA, 'folhaSeca', N * 5, op);
  const miolos = new Lote(g, 'Corte claro', CORTE, 'papel', N, op), fios = new Lote(g, 'Pendão', FIO, 'palha', 330, op);
  const lotes = [gomos, aneis, gemas, bainhas, folhas, palhas, miolos, fios];
  let marca = '';
  const refazer = (fase, corte, queima, variedade, pendao) => {
    lotes.forEach((l) => l.limpar());
    const p = paletaCana(variedade), maduro = Math.max(0, (fase - .42) / .58), corA = queima ? 0x2a221d : lerpCor(p.jovem, p.maduroA, maduro), corB = queima ? 0x211b17 : lerpCor(p.jovem, p.maduroB, maduro), corNo = queima ? 0x463c35 : p.no, corF = lerpCor(p.folhaJovem, p.folhaMadura, Math.max(0, (fase - .55) / .45));
    if (fase < .42 && !corte) {
      // Tolete plantado: três nós com gemas, some na terra conforme a touceira fecha
      const y = .1 - Math.max(0, (fase - .18) / .24) * .07;
      for (const [i, x] of [-.12, 0, .12].entries()) { gomos.por(x - .06, y, 0, 0, 0, -Math.PI / 2, R, .12, R, 0xb0a058, .95 + i * .05); aneis.por(x + .06, y, 0, 0, 0, -Math.PI / 2, R, .02, R, 0xe4e2c8); gemas.por(x, y + .034, i % 2 ? .012 : -.012, 0, 0, 0, .008, .012, .008, 0x9cc75c); }
    }
    for (let i = 0; i < N; i++) {
      const limiar = i ? .12 + i * .035 : 0; if (fase < limiar) continue;
      const a = i * 2.39996, r = i ? .05 + .032 * Math.sqrt(i) : 0, alt = 1 - i * .026 - acaso(i, 5) * .07, prog = Math.min(1, (fase - limiar) / Math.max(.12, 1 - limiar));
      const base = V(Math.cos(a) * r, .085, Math.sin(a) * r), eixo = V(Math.cos(a) * (.035 + r * .62), 1, Math.sin(a) * (.035 + r * .62)).normalize(), curva = .05 + r * .28, plano = acaso(i, 6) * TAU;
      const ponto = (h, d) => d.copy(base).addScaledVector(eixo, h).add(t3.set(Math.cos(a), 0, Math.sin(a)).multiplyScalar(curva * (h / 2.2) ** 2));
      if (corte) { const h = .13 + acaso(i, 7) * .04; ponto(h, b3); gomos.erguer(base, eixo, R, h, R, 0xc9b878, .85 + acaso(i, 8) * .2); miolos.erguer(b3, eixo, R * .92, .006, R * .92, 0xf1e7c4); aneis.erguer(ponto(h * .35, a3), eixo, R, .018, R, corNo); continue; }
      const cont = Math.max(0, (prog - .13) / .87) * 8.6 * alt, inteiros = Math.floor(cont), n = inteiros + (cont - inteiros > .06 ? 1 : 0);
      for (let k = 0; k < n; k++) {
        const h0 = k * H_GOMO, frac = k < inteiros ? 1 : cont - inteiros, fino = 1 - k * .028;
        ponto(h0, a3); ponto(h0 + H_GOMO * frac, b3); d3.subVectors(b3, a3);
        gomos.erguer(a3, d3, R * fino, d3.length(), R * fino, k % 2 ? corB : corA, (.84 + k * .02) * (.92 + acaso(i * 9 + k, 9) * .16));
        if (frac === 1) { aneis.erguer(b3, d3, R * fino, .016, R * fino, corNo); if (!queima) { const g2 = plano + (k % 2 ? 0 : Math.PI); gemas.por(b3.x + Math.cos(g2) * R * 1.02, b3.y + .014, b3.z + Math.sin(g2) * R * 1.02, 0, 0, 0, .0075, .012, .0075, 0xa9c46a, .9); } }
        // Bainha verde nos gomos de cima; palha seca pendurada nos de baixo
        if (!queima && k >= n - 4) bainhas.erguer(a3, d3, R * fino, d3.length() * 1.06, R * fino, corF, .82 + (k - n + 4) * .08);
        else if (!queima && fase > .6 && k > 0 && k >= n - 7) { const g2 = plano + (k % 2 ? 0 : Math.PI) + .3; d3.set(Math.cos(g2), 0, Math.sin(g2)); palhas.folha(b3.addScaledVector(d3, R), t3.copy(d3).multiplyScalar(.75).addScaledVector(CIMA, -.45), n3.copy(d3).addScaledVector(CIMA, .8), .72 + acaso(i * 7 + k, 10) * .4, k % 2 ? 0xc9b17a : 0xb0935c, .85 + acaso(k, 11) * .2); }
      }
      const topo = ponto(cont * H_GOMO, V(0, 0, 0)), florido = pendao && fase > .85 && i % 4 === 0;
      if (!queima) semearCopa(folhas, topo.addScaledVector(eixo, .1 * Math.min(1, prog * 2)), eixo, plano, Math.round(5 + 7 * Math.min(1, prog * 1.3)) - (florido ? 1 : 0), .34 + .62 * Math.min(1, prog * 1.25), corF, i * 40, { velha: maduro });
      if (florido && !queima) {
        const k = Math.min(1, (fase - .85) / .13), h = .74 * k;
        gomos.erguer(topo, eixo, .0075, h * 1.05, .0075, 0xd9d0b0);
        for (let q = 0; q < 105; q++) { const u = q / 105, g2 = q * 2.39996; d3.set(Math.cos(g2), .85 + u * .5, Math.sin(g2)); a3.copy(topo).addScaledVector(eixo, h * (.22 + u * .8)); fios.folha(a3, d3, CIMA, (1.15 - Math.abs(u - .3) * 1.1) * k, q % 3 ? 0xe9dfd2 : 0xd8c2bc, .95 + acaso(q, 12) * .12); }
      }
    }
    lotes.forEach((l) => l.fechar());
  };
  aoAtualizar(g, () => {
    const fase = Math.max(0, Math.min(1, getFase())), nova = [Math.round(fase * 160), !!getCortado(), !!getQueimada(), getVariedade(), !!getPendao()];
    BRISA.value = Math.max(0, getVento());
    if (nova.join() !== marca) { marca = nova.join(); refazer(fase, nova[1], nova[2], nova[3], nova[4]); }
  });
  return g;
}

/** Canavial: três talhões clicáveis em sulcos, com touceiras cheias, corte, queima e viveiro das quatro fases. */
export function canavial({ parcelas = 3, getMaturacao, getCortado = () => false, getQueimada = () => false, getVariedade = () => 'media' }) {
  const g = grupo('Canavial'), limite = { raio: [0, 1.6, 0, 4.9] };
  for (let p = 0; p < parcelas; p++) {
    const pg = grupo(`Talhão ${p + 1}`, `talhao:${p}`); pg.position.set(-6 + p * 6, 0, -1);
    pg.add(canteiroSolo(5.2, 6.2, { sulcos: 6, corSolo: 0x5c3e26 }));
    const porFila = quantos(39, .74), N = porFila * 6, nos = 7, nf = 7;
    const gomos = new Lote(pg, 'Colmos', GOMO_LEVE, 'colmo', N * nos, limite), aneis = new Lote(pg, 'Nós cerosos', ANEL_LEVE, 'ceraCana', N * 4, { sombra: false, ...limite });
    const folhas = new Lote(pg, 'Folhas do canavial', FOLHA_LEVE, 'folhaLonga', N * nf, limite), palhas = new Lote(pg, 'Palha seca', PALHA_LEVE, 'folhaSeca', N * 2, { sombra: false, ...limite }), tocos = new Lote(pg, 'Soqueira', TOCO, 'colmo', N, limite);
    const pes = [];
    for (let i = 0; i < N; i++) { const fila = Math.floor(i / porFila), k = i % porFila, t = Math.floor(k / 3), a = acaso(i, 21) * TAU, x = -2.3 + (t + .5) / Math.ceil(porFila / 3) * 4.6, z = -2.604 + fila * 5.208 / 5; pes.push({ base: V(x + Math.cos(a) * .075, .068, z + Math.sin(a) * .06), eixo: V(Math.cos(a) * entre(i, 22, .03, .14), 1, Math.sin(a) * entre(i, 23, .03, .12)).normalize(), h: entre(i, 24, .84, 1.12) * (1 + .06 * Math.sin(x * 1.3 + fila + p)), plano: acaso(i, 25) * TAU, tom: entre(i, 26, .8, 1.1) }); }
    let marca = '';
    const semear = (m, corte, queima, variedade) => {
      const lotes = [gomos, aneis, folhas, palhas, tocos]; lotes.forEach((l) => l.limpar());
      const q = paletaCana(variedade), cA = queima ? 0x2a221d : lerpCor(q.jovem, q.maduroA, m), cB = queima ? 0x211b17 : lerpCor(q.jovem, q.maduroB, m), cF = lerpCor(q.folhaJovem, q.folhaMadura, m), cN = queima ? 0x463c35 : q.no, H = (1.72 + m * .42) / nos;
      pes.forEach(({ base, eixo, h, plano, tom }, i) => {
        if (corte) { tocos.erguer(a3.copy(base).setY(.155), eixo, 1, 1, 1, 0xcab874, tom); return; }
        for (let k = 0; k < nos; k++) { const r = R * (1.06 - k * .055); a3.copy(base).addScaledVector(eixo, k * H * h); gomos.erguer(a3, eixo, r, H * h, r, k > nos - 3 && !queima ? cF : k % 2 ? cB : cA, tom * (.72 + k * .05)); if (k < 4) aneis.erguer(a3.addScaledVector(eixo, H * h), eixo, r, .017, r, cN, .9); }
        if (queima) return;
        b3.copy(base).addScaledVector(eixo, nos * H * h + .06); const topo = b3.clone();
        semearCopa(folhas, topo, eixo, plano, nf, .98 * h, cF, i * 11 + p * 5003, { velha: m * .7, larg: 1.1 });
        for (let k = 0; k < 2; k++) { const a = plano + k * Math.PI + .4; d3.set(Math.cos(a), 0, Math.sin(a)); a3.copy(base).addScaledVector(eixo, H * h * (2.4 + k * 1.1)); if (m > .15) palhas.folha(a3, t3.copy(d3).multiplyScalar(.7).addScaledVector(CIMA, -.5), n3.copy(d3).addScaledVector(CIMA, .8), .8 + acaso(i, 27 + k) * .35, k ? 0xbfa56c : 0xa98c56, tom); }
      });
      lotes.forEach((l) => l.fechar());
    };
    const r = rotulo(`Talhão ${p + 1}`, { escala: .36 }); r.position.set(0, 3.55, 0); pg.add(r);
    aoAtualizar(pg, () => {
      const nova = [Math.round(getMaturacao(p) * 40) / 40, !!getCortado(p), !!getQueimada(p), getVariedade()];
      BRISA.value = 1;
      if (nova.join() !== marca) { marca = nova.join(); semear(...nova); }
    });
    clicavel(pg, `talhao:${p}`, null, `Talhão ${p + 1}`);
    g.add(pg);
  }

  const viv = grupo('Viveiro de fases fenológicas'); viv.position.set(0, 0, 3.55);
  viv.add(canteiroSolo(6.4, 1.35, { sulcos: 2, corSolo: 0x563921, estacas: false }));
  [['Muda (tolete)', .14], ['Perfilhamento', .36], ['Crescimento', .65], ['Maturação', .96]].forEach(([tit, val], i) => {
    const pl = plantaCana({ getFase: () => val, getVariedade, getPendao: () => i === 3, nome: tit }); pl.scale.setScalar(.62); pl.position.set(-2.25 + i * 1.5, .04, 0); viv.add(pl);
    const rr = rotulo(tit, { escala: .17 }); rr.position.set(-2.25 + i * 1.5, .62 + val * 1.45, .4); viv.add(rr);
  });
  g.add(viv);
  return g;
}
