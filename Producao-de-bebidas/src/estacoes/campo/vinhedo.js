// Videira (Vitis vinifera L.) e vinhedo em espaldeira (VSP): dossel denso com folhas lobadas nos dois lados da fila,
// cachos com ombros e pruína, pintor (véraison) baga a baga, podridão, floração, gavinhas e madeira retorcida.
// Folhas, ramos e bagas são lotes de instâncias: o vento é da placa de vídeo e a planta inteira custa poucos desenhos.
import * as THREE from '../../../vendor/three.module.js';
import { malha, geometriaLeve } from '../../render/temas.js';
import { BRISA } from '../../render/refino.js';
import { grupo, aoAtualizar, clicavel, cilindro, tubo, rotulo, V } from '../../render/kit.js';
import { torraoSolo, canteiroSolo } from './comum.js';
import { adubosVinhedo } from './adubos.js';
import { troncoAfila } from './detalhes_botanicos.js';
import { Lote, acaso, entre, folhaLobada, geoHaste, quantos, suave } from './lotes_botanicos.js';

const TAU = Math.PI * 2;
const FOLHA = { perto: folhaLobada(.118, 5, 'perto'), meio: folhaLobada(.118, 5, 'meio'), longe: folhaLobada(.122, 5, 'longe') };
const HASTE = geoHaste(7), HASTE_LEVE = geoHaste(5);
const BAGA = new THREE.SphereGeometry(1, 11, 8), BAGA_LEVE = new THREE.SphereGeometry(1, 6, 4), BOTAO = new THREE.IcosahedronGeometry(1, 0);
const GEO_TRONCOS_FILA = [false, true].map((velha) => troncoAfila(new THREE.CatmullRomCurve3([V(0, .004, 0), V(velha ? .072 : .022, .26, .018), V(velha ? -.051 : -.017, .59, -.012), V(0, .863, 0)]), 8, velha ? .066 : .04, 9, .55));
const c1 = new THREE.Color(), c2 = new THREE.Color(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), n3 = new THREE.Vector3(), t3 = new THREE.Vector3();

const CULTIVARES_UVA = {
  merlot: { corMadura: 0x36164a, matChave: 'uvaTinta', folhaJovem: 0x8cc455, folhaMadura: 0x3f7a34, folhaOutono: [0x9a3a26, 0xb5622c, 0x7d2a2a] },
  chardonnay: { corMadura: 0xccd268, matChave: 'uvaBranca', folhaJovem: 0x9acb5c, folhaMadura: 0x55923c, folhaOutono: [0xd2ae3a, 0xb99433, 0xe0c25a] },
  rose: { corMadura: 0xb75a6c, matChave: 'uvaTinta', folhaJovem: 0x90c658, folhaMadura: 0x4a8538, folhaOutono: [0xb8722f, 0xc8953a, 0xa04a30] },
  niagara: { corMadura: 0xbd4d7e, matChave: 'uvaTinta', folhaJovem: 0x88c054, folhaMadura: 0x427f36, folhaOutono: [0xa85a36, 0xc08a3a, 0x8e3f35] },
};
function obterCultivar(getCultivar, getTinta) {
  const c = getCultivar?.();
  return CULTIVARES_UVA[c] ?? (getTinta() ? CULTIVARES_UVA.merlot : CULTIVARES_UVA.chardonnay);
}

/** Tom de uma folha: do verde-tenro ao maduro; no outono cada uma vira no próprio tempo, começando pela margem baixa. */
function tomFolha(cult, fase, idade, i, destino = c1) {
  const maduro = Math.min(1, fase / .78);
  destino.setHex(cult.folhaJovem).lerp(c2.setHex(cult.folhaMadura), Math.min(1, maduro * (.55 + idade * .6)));
  const outono = suave(fase, .8 + acaso(i, 11) * .16 + (1 - idade) * .06, 1.06);
  if (outono > 0) destino.lerp(c2.setHex(cult.folhaOutono[i % 3]), outono * .85);
  return destino.multiplyScalar(.86 + acaso(i, 12) * .3);
}

/** Pontos das bagas de um cacho cônico com ombro lateral ("asa"). Unidade: comprimento do cacho = 1, para baixo em -y. */
const moldesCacho = new Map();
function bagasDoCacho(n) {
  if (moldesCacho.has(n)) return moldesCacho.get(n);
  const pts = [], asa = Math.round(n * .16), corpo = n - asa;
  for (let i = 0; i < corpo; i++) {
    const u = (i + .5) / corpo, y = -(1 - Math.sqrt(1 - u * .985)) * 1.02, r = .285 * (1 - (-y) ** 1.5) ** .75 * (.86 + acaso(i, 21) * .2) + .02;
    pts.push([Math.cos(i * 2.39996) * r, y - .06, Math.sin(i * 2.39996) * r, .1 * (1.06 + y * .24) * (.9 + acaso(i, 22) * .2)]);
  }
  for (let i = 0; i < asa; i++) { const a = i * 2.39996, r = .1 * Math.sqrt((i + 1) / asa); pts.push([.33 + Math.cos(a) * r, -.1 - .055 * (i % 4) - r * .4, Math.sin(a) * r, .088 * (.9 + acaso(i, 23) * .2)]); }
  moldesCacho.set(n, pts);
  return pts;
}

/** Semeia um cacho: engaço, pedúnculo e bagas. `limiar` faz cada baga pintar no seu momento. */
function semearCacho({ bagas, talos }, no, comp, giro, idx, { n, cult, veraison, podre, verde = 0x7fb04c }) {
  const fora = n3.set(Math.sin(giro), 0, Math.cos(giro)), topo = a3.copy(no).addScaledVector(fora, .05 + .02 * acaso(idx, 31));
  topo.y -= .035;
  talos.haste(no, topo, .0042, 0x7d8a45); talos.haste(topo, b3.copy(topo).setY(topo.y - comp * .82), .0034, 0x86944c);
  const s = Math.sin(giro * 3.1 + idx), c = Math.cos(giro * 3.1 + idx);
  for (const [i, [x, y, z, r]] of bagasDoCacho(n).entries()) {
    const limiar = acaso(i * 3 + idx * 17, 41), pinta = Math.max(0, Math.min(1, (veraison * 1.4 - limiar * .5) / .55)), estragada = podre && acaso(i + idx * 7, 42) < .68;
    c1.setHex(verde).lerp(c2.setHex(cult.corMadura), pinta);
    if (estragada) c1.setHex(i % 3 ? 0x86796a : 0xa9a498);
    const k = comp * r * (estragada ? .82 : 1), px = (x * c - z * s) * comp, pz = (x * s + z * c) * comp;
    // Bagas de dentro e de baixo recebem menos luz; as de fora têm a pruína clara
    bagas.por(topo.x + px, topo.y + y * comp, topo.z + pz, i, i * 1.7, 0, k, k * 1.12, k, c1, estragada ? .95 : .74 + .34 * acaso(i, 43) + .12 * Math.min(1, Math.hypot(x, z) * 3));
  }
}

/** Gavinha em mola que agarra o arame. */
function geoGavinha() {
  const pts = [];
  for (let i = 0; i <= 26; i++) { const u = i / 26, a = u * TAU * 3.1, r = u < .3 ? .002 : .0115 * Math.sin((u - .3) / .7 * Math.PI) + .003; pts.push(V(u * .085 + Math.cos(a) * r * .4, Math.sin(a) * r + u * .03, Math.cos(a) * r)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .0021, 5, false);
}
let gavinha = null;

/** Videira individual em espaldeira, da muda enxertada (0) à colheita (1), com quatro cultivares e pintor baga a baga. */
export function videira({
  getFase = () => .9, getTinta = () => true, getCultivar = null, getPodridao = () => 0, getColhido = () => false, getVento = () => 1,
  velha = false, detalhe = 'perto', nome = 'Videira (Vitis vinifera)',
} = {}) {
  const g = grupo(nome), rBase = velha ? .074 : .045, perto = detalhe === 'perto', limite = [0, 1.1, 0, 1.6];
  g.add(torraoSolo({ raio: .34, alt: .08, corSolo: 0x5c3e26, comRaizes: true }));

  // Tronco: curvas de poda antiga, casca em tiras e o calo do enxerto
  const madeira = new THREE.Group(); g.add(madeira);
  const curva = new THREE.CatmullRomCurve3(velha
    ? [V(0, .05, 0), V(.058, .26, .034), V(-.046, .5, -.03), V(.03, .7, .016), V(0, .87, 0)]
    : [V(0, .05, 0), V(.024, .28, .012), V(-.014, .58, -.01), V(0, .87, 0)]);
  madeira.add(malha(troncoAfila(curva, 22, rBase, 13, .66), 'casca'));
  const calo = malha(new THREE.SphereGeometry(rBase * 1.26, 14, 10), 'casca', 0x6d4b30); calo.scale.set(1.1, .7, 1.05); calo.position.y = .16; madeira.add(calo);
  for (let i = 0; i < (velha ? 12 : 7); i++) {
    const u = .1 + i / (velha ? 12 : 7) * .82, p = curva.getPoint(u), a = i * 2.4, r = rBase * (1 - u * .3);
    const tira = tubo([V(p.x + Math.cos(a) * r, p.y - .05, p.z + Math.sin(a) * r), V(p.x + Math.cos(a + .2) * r * 1.13, p.y, p.z + Math.sin(a + .2) * r * 1.13), V(p.x + Math.cos(a + .3) * r * 1.02, p.y + .07, p.z + Math.sin(a + .3) * r * 1.02)], { raio: .0052, chave: 'casca', cor: i % 2 ? 0x8a6a4c : 0x5a402b, flanges: false, segmentos: 6, lados: 5 });
    madeira.add(tira);
  }

  // Muda enxertada tutorada
  const muda = new THREE.Group(); g.add(muda);
  const tutor = cilindro(.013, .015, .88, 'madeiraClara', null, 10); tutor.position.set(-.055, .46, 0); muda.add(tutor);
  for (const y of [.2, .36]) { const fita = malha(new THREE.TorusGeometry(.036, .005, 8, 20), 'pinturaVerde', 0x2c8a4a); fita.rotation.x = Math.PI / 2; fita.scale.set(1.55, .85, 1); fita.position.set(-.028, y, 0); muda.add(fita); }
  const mudaFolhas = new Lote(muda, 'Folhas da muda', FOLHA.perto, 'folhaPalmada', 16, { raio: limite }), mudaRamos = new Lote(muda, 'Brotos da muda', HASTE, 'sarmento', 40, { raio: limite });

  // Espaldeira
  const espaldeira = new THREE.Group(); g.add(espaldeira);
  for (const x of [-.6, .6]) {
    const m = cilindro(.036, .043, 1.84, 'madeira', null, 12); m.position.set(x, .92, 0); espaldeira.add(m);
    const topo = cilindro(.03, .037, .018, 'madeiraClara', 0xcaa67c, 12); topo.position.set(x, 1.849, 0); espaldeira.add(topo);
  }
  for (const y of [.86, 1.18, 1.5, 1.74]) for (const z of y === .86 ? [0] : [-.034, .034]) { const fio = cilindro(.0032, .0032, 1.22, 'inoxEscuro', 0x98a2a4, 6); fio.rotation.z = Math.PI / 2; fio.position.set(0, y, z); espaldeira.add(fio); }

  // Cordões bilaterais com esporões de poda
  const cordoes = new THREE.Group(); g.add(cordoes);
  for (const s of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([V(0, .855, 0), V(s * .14, .885, s * .014), V(s * .33, .866, -s * .012), V(s * .52, .872, 0)]);
    cordoes.add(malha(troncoAfila(c, 14, rBase * .66, 10, .5), 'casca'));
    for (let i = 0; i < 4; i++) { const p = c.getPoint(.24 + i * .23), e = cilindro(.008, .014, .055, 'casca', 0x73543a, 8); e.position.set(p.x, p.y + .03, p.z); e.rotation.z = (i % 2 ? -1 : 1) * .35; cordoes.add(e); }
  }

  const N = 8, nos = perto ? 13 : 10, copa = new THREE.Group(); g.add(copa);
  const folhas = new Lote(copa, 'Folhas da videira', perto ? FOLHA.perto : FOLHA.meio, 'folhaPalmada', N * nos * 2 + 40, { raio: limite });
  const ramos = new Lote(copa, 'Sarmentos', HASTE, 'sarmento', N * nos * 3 + 40, { raio: limite });
  gavinha ??= geoGavinha();
  const molas = new Lote(copa, 'Gavinhas', gavinha, 'sarmento', N * 4, { sombra: false, raio: limite });
  const talos = new Lote(copa, 'Engaços', HASTE, 'sarmento', 40, { sombra: false, raio: limite });
  const flores = new Lote(copa, 'Floração', BOTAO, 'flor', 460, { sombra: false, raio: limite });
  const lotesUva = Object.fromEntries(['uvaTinta', 'uvaBranca'].map((k) => [k, new Lote(copa, 'Bagas', perto ? BAGA : BAGA_LEVE, k, 6 * 66, { raio: limite })]));

  let marca = '';
  const refazer = (fase, cult, pod, col) => {
    for (const l of [folhas, ramos, molas, talos, flores, lotesUva.uvaTinta, lotesUva.uvaBranca, mudaFolhas, mudaRamos]) l.limpar();
    if (fase < .24) {
      const k = .45 + .6 * Math.max(.25, fase / .24);
      for (const s of [-1, 1]) {
        let antes = V(0, .44, 0);
        for (let i = 1; i <= 5; i++) {
          const u = i / 5, p = V(s * (.02 + u * .1) * k, .44 + u * .24 * k, (s > 0 ? .05 : -.045) * u);
          mudaRamos.haste(antes, p, .0062 * (1.2 - u * .5), 0x8fb653); antes = p;
          const lado = i % 2 ? 1 : -1, pec = V(p.x + s * .035 * k, p.y + .012, p.z + lado * .042 * k); mudaRamos.haste(p, pec, .0026, 0xa8a05a);
          mudaFolhas.folha(pec, t3.set(s * .7, -.35 + u * .3, lado * .8), n3.set(s * .25, 1, lado * .35), k * (.82 - u * .36), tomFolha(cult, .1, 1 - u, i + (s > 0 ? 7 : 0)));
        }
      }
    } else {
      const cresce = Math.max(.24, Math.min(1, (fase - .2) / .36)), alt = .86 * cresce, lenho = suave(fase, .6, 1);
      for (let i = 0; i < N; i++) {
        const x0 = -.48 + i * .137, f1 = i * 1.7, ponto = (u, d) => d.set(x0 + Math.sin(f1 + u * 4.2) * .024 + (acaso(i, 51) - .5) * .11 * u, .885 + u * alt, Math.sin(f1 * 1.9 + u * 3.4) * .03);
        const antes = ponto(0, V(0, 0, 0)), p = V(0, 0, 0), k0 = i * 100;
        for (let j = 1; j <= nos; j++) {
          const u = j / nos; ponto(u, p);
          c1.setHex(0x8bb04e).lerp(c2.setHex(0x9a6238), lenho * (1.15 - u)); ramos.haste(antes, p, .0085 * (1.12 - u * .72), c1);
          antes.copy(p);
          const lado = (j + i) % 2 ? 1 : -1, idade = 1 - u, id = k0 + j;
          const tam = (.62 + .78 * Math.sin(Math.min(1, idade * 1.5) * Math.PI * .5)) * (.45 + .55 * Math.min(1, cresce * 1.3)) * (.88 + acaso(id, 52) * .26) * (fase < .5 ? .72 + fase * .56 : 1);
          const dirx = (acaso(id, 53) - .5) * 1.5, pec = .05 + .035 * idade, base = V(p.x + dirx * pec * .8, p.y + .014, p.z + lado * pec);
          ramos.haste(p, base, .0025, lenho > .5 ? 0xb07a52 : 0x9fae5c);
          folhas.folha(base, t3.set(dirx * .7, -.62 - idade * .3 + (u > .86 ? 1.0 : 0), lado * (.5 + acaso(id, 54) * .5)), n3.set((acaso(id, 55) - .5) * .7, .85, lado * .72), tam, tomFolha(cult, fase, idade, id));
          // Netos: folhas pequenas que fecham o dossel no meio do ramo
          if (perto && cresce > .7 && j > 2 && j < nos - 1 && acaso(id, 56) > .32) {
            const b = V(p.x - dirx * .07, p.y + .03, p.z - lado * .06); ramos.haste(p, b, .0022, 0x9fae5c);
            folhas.folha(b, t3.set(-dirx, -.45, -lado * .7), n3.set(.3 * dirx, .8, -lado * .7), tam * .58, tomFolha(cult, fase * .92, idade * .6, id + 31));
          }
          if (cresce > .6 && (j === 5 || j === 9)) molas.por(p.x, p.y, p.z, 0, i % 2 ? 0 : Math.PI, 0, 1, 1, 1, lenho > .5 ? 0x9c7a4a : 0xa2bd62);
        }
        const fruta = i % 2 === 0 || (velha && i === 3);
        if (fruta) {
          ponto(.14, p); const giro = (i % 4 ? Math.PI : 0) + (acaso(i, 57) - .5) * .8, idx = i;
          if (fase < .5) {
            // Inflorescência em panícula
            const d = n3.set(Math.sin(giro), 0, Math.cos(giro)), comp = .13 * Math.min(1, (fase - .2) / .14); a3.copy(p).addScaledVector(d, .05); talos.haste(p, a3, .003, 0x9ab556); b3.copy(a3).setY(a3.y - comp); talos.haste(a3, b3, .0024, 0xa6bd60);
            const aberta = suave(fase, .32, .4), queda = suave(fase, .44, .5);
            for (let q = 0; q < 84; q++) { const u = q / 84, r = .03 * (1 - u * .8) * Math.sqrt(.25 + acaso(q, 61)), a = q * 2.39996; if (acaso(q + i, 62) < queda * .8) continue; const s = .0046 * (.8 + acaso(q, 63) * .6) * (1 + aberta * .5); flores.por(a3.x + Math.cos(a) * r, a3.y - u * comp - r * .3, a3.z + Math.sin(a) * r, q, a, 0, s, s, s, aberta > acaso(q, 64) ? 0xf0f0c4 : 0xb6cf72); }
          } else if (!col) {
            const prog = Math.min(1, (fase - .46) / .5), veraison = Math.max(0, Math.min(1, (fase - .62) / .34)), nc = velha ? 5 : 4;
            semearCacho({ bagas: lotesUva[cult.matChave], talos }, p, (.11 + .15 * prog) * (.92 + acaso(i, 58) * .2), giro, idx, { n: perto ? 62 : 40, cult, veraison, podre: idx / 2 < Math.round(pod * nc) });
          }
        }
      }
    }
    for (const l of [folhas, ramos, molas, talos, flores, lotesUva.uvaTinta, lotesUva.uvaBranca, mudaFolhas, mudaRamos]) l.fechar();
  };

  aoAtualizar(g, () => {
    const fase = Math.max(0, Math.min(1, getFase())), cult = obterCultivar(getCultivar, getTinta), pod = Math.max(0, Math.min(1, getPodridao())), col = !!getColhido(), ehMuda = fase < .24;
    BRISA.value = Math.max(0, getVento());
    muda.visible = ehMuda; espaldeira.visible = cordoes.visible = copa.visible = !ehMuda;
    madeira.scale.setScalar(ehMuda ? .54 : 1);
    const nova = [Math.round(fase * 200), cult.corMadura, Math.round(pod * 5), col].join();
    if (nova !== marca) { marca = nova; refazer(fase, cult, pod, col); }
  });
  return g;
}

/** Vinhedo em parcelas clicáveis (vinha velha, jovem e baixada úmida), com dossel contínuo, e o canteiro das fases BBCH. */
export function vinhedo({
  parcelas = 3, mapa = false, getMaturacao, getTinta = () => true, getCultivar = null, getPodridao = () => 0, getColhido = () => false, getAdubo = () => 'granulado',
}) {
  const g = grupo('Vinhedo'), limite = [0, 1, 0, 4.4];
  for (let p = 0; p < parcelas; p++) {
    const pg = grupo(`Parcela ${p + 1}`, `parcela:${p}`), umida = p === 2, velha = p === 0;
    pg.position.set(-6 + p * 6, 0, -1);
    pg.add(canteiroSolo(5.2, 6.2, { sulcos: 4, corSolo: umida ? 0x432f1e : 0x62442a, estacas: false }));
    const porFila = quantos(mapa ? 250 : 330, .82), nBagas = mapa ? 24 : quantos(34, .76), cachosPorPe = mapa ? 1.5 : 2;
    const caixa = new THREE.BoxGeometry(1, 1, 1), op = { raio: limite }, semSombra = { raio: limite, sombra: false };
    const postes = new Lote(pg, 'Mourões da espaldeira', caixa, 'madeiraPoste', 12, { cor: 0xd3b084, ...op }), topos = new Lote(pg, 'Cortes de topo da espaldeira', caixa, 'madeiraTopoRural', 12, { cor: 0xdcbf9b, ...op });
    const ferragens = new Lote(pg, 'Chapas e chumbadores', caixa, 'ferro', 32, { cor: 0x818984, ...semSombra }), fios = new Lote(pg, 'Arames e estais', HASTE_LEVE, 'inoxEscuro', 28, { cor: 0x8a9496, ...semSombra });
    const troncos = new Lote(pg, 'Troncos', GEO_TRONCOS_FILA[+velha], 'casca', 24, { cor: 0x7d6047, ...op }), cordoes = new Lote(pg, 'Cordões lenhosos', HASTE, 'casca', 48, { cor: 0x77593f, ...op });
    const sarmentos = new Lote(pg, 'Sarmentos', HASTE_LEVE, 'sarmento', 24 * 6 + 8, { sombra: false, raio: limite }), talos = new Lote(pg, 'Engaços', HASTE_LEVE, 'sarmento', 110, semSombra);
    const folhas = new Lote(pg, 'Dossel de folhas', mapa || geometriaLeve() ? FOLHA.longe : FOLHA.meio, 'folhaPalmada', porFila * 4, op);
    const uva = Object.fromEntries(['uvaTinta', 'uvaBranca'].map((k) => [k, new Lote(pg, 'Bagas', BAGA_LEVE, k, Math.ceil(24 * cachosPorPe) * nBagas, op)]));

    const cachos = [];
    for (let fila = 0; fila < 4; fila++) {
      const z = -2.2 + fila * 1.46;
      for (const x of [-2.31, 0, 2.31]) {
        const ponta = x !== 0, h = ponta ? 1.9 : 1.82, r = ponta ? .1 : .075;
        postes.por(x, h * .5 - .009, z, 0, 0, 0, r, h + .022, r * .96, 0xffffff, .9 + acaso(fila, 71) * .2); topos.por(x, h - .006, z, 0, 0, 0, r * .98, .015, r * .94);
        if (ponta) {
          for (const y of [.85, 1.2, 1.55]) ferragens.por(x, y, z + .043, 0, 0, 0, .069, .039, .019);
          const s = Math.sign(x), base = x + s * .197; ferragens.por(base, .157, z, 0, 0, s * .18, .035, .203, .023); fios.haste(V(x, 1.6, z), V(base, .24, z), .0032);
        }
      }
      for (const y of [.86, 1.2, 1.55, 1.78]) fios.haste(V(-2.352, y, z), V(2.352, y, z), .0038);
      for (let k = 0; k < 6; k++) {
        const x = -1.9 + k * .76, no = .858 + Math.sin(k * 1.8 + fila) * .011, i = fila * 6 + k, rT = velha ? .058 : .036;
        troncos.por(x, 0, z, 0, k * 2.399 + fila * .91, 0, 1, 1, 1, 0xffffff, .82 + acaso(i, 72) * .3);
        cordoes.haste(V(x, no, z), V(x - .38, .872, z - .017), rT * .52); cordoes.haste(V(x, no, z), V(x + .38, .88, z + .015), rT * .54);
        for (let s = 0; s < 6; s++) { const sx = x - .33 + s * .132, q = i * 6 + s, dx = (acaso(q, 73) - .5) * .12, dz = (acaso(q, 74) - .5) * .1; sarmentos.haste(V(sx, .88, z), V(sx + dx, entre(q, 75, 1.6, 1.86), z + dz), .0075, acaso(q, 76) > .5 ? 0xb6c987 : 0xc09a6c); }
        const nc = Math.floor(cachosPorPe * (i + 1)) - Math.floor(cachosPorPe * i);
        for (let c = 0; c < nc; c++) cachos.push({ no: V(x + (c ? -.2 : .14) + (acaso(i, 77 + c) - .5) * .1, .885, z), giro: ((k + fila + c) % 2 ? Math.PI : 0) + (acaso(i, 79 + c) - .5) * .7, comp: entre(i, 81 + c, .2, .27), i: i * 2 + c });
      }
    }
    for (const l of [postes, topos, ferragens, fios, troncos, cordoes, sarmentos]) l.fechar();

    const r = rotulo(velha ? 'Parcela 1 (velha 35a)' : umida ? 'Parcela 3 (baixada úmida)' : 'Parcela 2 (jovem 6a)', { escala: .3 }); r.position.set(0, 2.42, 0); pg.add(r);

    let marca = '';
    const semear = (m, cult, pod, col) => {
      folhas.limpar(); talos.limpar(); uva.uvaTinta.limpar(); uva.uvaBranca.limpar();
      const vigor = velha ? .93 : umida ? 1.1 : 1, fase = .58 + m * .42;
      for (let fila = 0; fila < 4; fila++) for (let i = 0; i < porFila; i++) {
        const id = p * 9001 + fila * 2003 + i, z = -2.2 + fila * 1.46, lado = i % 2 ? 1 : -1, h = acaso(id, 91) ** .86, y = .93 + h * .93;
        // Parede de folhas: mais funda no meio, com pontas soltas acima do último arame
        const prof = (.05 + .19 * Math.sin(Math.min(1, .25 + h * .85) * Math.PI)) * vigor * (.45 + acaso(id, 92) * .75), x = -2.28 + (i + acaso(id, 93)) / porFila * 4.56, idade = 1 - h;
        const tam = (.82 + .62 * Math.sin((.2 + idade * .7) * Math.PI)) * vigor * (.82 + acaso(id, 94) * .36);
        folhas.folha(a3.set(x, y + (acaso(id, 95) - .5) * .1, z + lado * prof), t3.set((acaso(id, 96) - .5) * 1.3, -.78 + (h > .92 ? 1.3 : 0), lado * (.28 + acaso(id, 97) * .5)), n3.set((acaso(id, 98) - .5) * .8, .5 + acaso(id, 99) * .5, lado), tam, tomFolha(cult, fase, idade, id), .58 + .5 * Math.min(1, prof / .2));
      }
      if (!col) for (const c of cachos) semearCacho({ bagas: uva[cult.matChave], talos }, c.no, c.comp * (.62 + m * .38), c.giro, c.i, { n: nBagas, cult, veraison: suave(m, .02, .78), podre: (c.i * 37) % 100 < pod * 100 });
      for (const l of [folhas, talos, uva.uvaTinta, uva.uvaBranca]) l.fechar();
    };
    aoAtualizar(pg, () => {
      const m = getMaturacao(p), pod = getPodridao(p), col = !!getColhido(p), cult = obterCultivar(getCultivar, getTinta), nova = [Math.round(m * 40), Math.round(pod * 25), col, cult.corMadura].join();
      BRISA.value = 1;
      if (nova !== marca) { marca = nova; semear(m, cult, pod, col); }
    });
    clicavel(pg, `parcela:${p}`, null, `Parcela ${p + 1}`);
    (g.userData.parcelas ??= []).push(pg);
    g.add(pg);
  }

  // Canteiro frontal com as fases fenológicas (muda enxertada → floração → bagas verdes → maturação)
  const viv = grupo('Fases fenológicas BBCH');
  viv.position.set(0, 0, 3.55);
  viv.add(canteiroSolo(6.2, 1.2, { sulcos: 2, corSolo: 0x5c3e26, estacas: false }));
  [['Muda (BBCH 12)', .16], ['Floração (BBCH 65)', .38], ['Bagas verdes', .62], ['Maturação (BBCH 89)', .98]].forEach(([tit, f], i) => {
    const v = videira({ getFase: () => f, getTinta, getCultivar, nome: tit, detalhe: 'meio' });
    v.scale.setScalar(.74); v.position.set(-2.2 + i * 1.48, .04, 0); viv.add(v);
    const rr = rotulo(tit, { escala: .16 }); rr.position.set(-2.2 + i * 1.48, 1.52, .25); viv.add(rr);
  });
  g.add(viv);

  const insumos = adubosVinhedo(getAdubo);
  g.userData.adubos = insumos;
  g.add(insumos);

  return g;
}
