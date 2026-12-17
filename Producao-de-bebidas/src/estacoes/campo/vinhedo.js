// Videira (Vitis vinifera L.) e vinhedo em espaldeira (VSP):
// anatomia fiel sem nenhuma peça flutuante (folhas lobadas 3D em pecíolos reais, cachos suspensos por pedúnculo curvo,
// gavinhas espirais presas nos arames, muda enxertada tutorada com fitilhos), 4 cultivares, fases BBCH completas com
// pintor (véraison) baga-a-baga, podridão Botrytis e balanço suave ao vento.
import * as THREE from '../../../vendor/three.module.js';
import { malha, material } from '../../render/temas.js';
import { grupo, aoAtualizar, clicavel, cilindro, esfera, tubo, rotulo, V } from '../../render/kit.js';
import { lerpCor, vento, geoFolhaVideira, torraoSolo, canteiroSolo } from './comum.js';
import { adubosVinhedo } from './adubos.js';

import { bagaNatural, troncoAfila } from './detalhes_botanicos.js';

const TAU = Math.PI * 2;
const GEO_FOLHA_UVA = geoFolhaVideira(0.118, 5);
const GEO_BAGA = bagaNatural(0.032, 10, 8, {irregular:.053,umbigo:.069,ombro:.13});
GEO_BAGA.scale(0.95, 1.08, 0.95);
const GEO_BAGA_MAPA = bagaNatural(.032,8,6,{umbigo:.04,ombro:.10}).scale(.95,1.08,.95);
const GEO_TRONCOS_FILA = [false,true].map(velha => troncoAfila(new THREE.CatmullRomCurve3([V(0,.004,0), V(velha?.072:.022,.26,.018), V(velha?-.051:-.017,.59,-.012), V(0,.863,0)]),6,velha?.062:.038,7,.55));
const TOM_BAGA = [0xd1cfda,0xf6dae1,0xffffff,0xddeaf9,0xeedfe8].map(hex => new THREE.Color(hex));

const CULTIVARES_UVA = {
  merlot: { corMadura: 0x321245, matChave: 'uvaTinta', folhaJovem: 0x62b840, folhaMadura: 0x357c30, folhaOutono: 0x8a4826 },
  chardonnay: { corMadura: 0xc8d256, matChave: 'uvaBranca', folhaJovem: 0x74c648, folhaMadura: 0x489436, folhaOutono: 0xb6a234 },
  rose: { corMadura: 0xb55365, matChave: 'uvaTinta', folhaJovem: 0x68bc44, folhaMadura: 0x3e8834, folhaOutono: 0xa46230 },
  niagara: { corMadura: 0xc24882, matChave: 'uvaTinta', folhaJovem: 0x5eb442, folhaMadura: 0x368232, folhaOutono: 0x985038 },
};

function obterCultivar(getCultivar, getTinta) {
  const c = getCultivar?.();
  if (c && CULTIVARES_UVA[c]) return CULTIVARES_UVA[c];
  return getTinta() ? CULTIVARES_UVA.merlot : CULTIVARES_UVA.chardonnay;
}

/** Cria folha lobada 3D de videira presa a um pecíolo real nascendo em (0, 0, 0) — ZERO folhas flutuando! */
function criarFolhaComPeciolo(compPec = 0.048, escalaF = 1) {
  const g = new THREE.Group();
  const pec = tubo([V(0, 0, 0), V(0, 0.012 * escalaF, compPec * 0.55), V(0, 0.008 * escalaF, compPec)], {
    raio: 0.0036 * escalaF, chave: 'colmo', cor: 0x5e8c34, flanges: false,
  });
  g.add(pec);
  const fl = malha(GEO_FOLHA_UVA, 'folhaPalmada');
  fl.position.set(0, 0.008 * escalaF, compPec);
  fl.scale.setScalar(escalaF);
  g.add(fl);
  g.userData.folha = fl;
  return g;
}

/** Gavinha helicoidal (tendril) que emerge do sarmento e se enrola no arame da espaldeira. */
function criarGavinha(lado = 1) {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const a = u * TAU * 2.2;
    const r = u < 0.25 ? 0.004 : 0.014 * Math.sin(u * Math.PI);
    pts.push(V(lado * (u * 0.075 + Math.cos(a) * r), Math.sin(a) * r + u * 0.025, Math.sin(a * 0.8) * r));
  }
  return tubo(pts, { raio: 0.0024, chave: 'colmo', cor: 0x6ba83e, flanges: false });
}

/** Panícula floral (inflorescência BBCH 53–65) suspensa por pedúnculo curvo real a partir de (0, 0, 0). */
function criarInflorescencia() {
  const g = new THREE.Group();
  g.add(tubo([V(0, 0, 0), V(0.01, 0.012, 0.045), V(0.012, -0.022, 0.068)], { raio: 0.0034, chave: 'colmo', cor: 0x6aa63c, flanges: false }));
  const eixo = cilindro(0.0035, 0.002, 0.11, 'colmo', 0x76b442, 6);
  eixo.position.set(0.012, -0.072, 0.068);
  g.add(eixo);
  const pedicelos = new THREE.InstancedMesh(new THREE.CylinderGeometry(.0016,.0016,1,4),material('colmo',undefined,0x839c46),16);
  pedicelos.userData.matKey='colmo';
  pedicelos.userData.cor=0x839c46;
  const pose = new THREE.Object3D(), origem = new THREE.Vector3(), segmento = new THREE.Vector3(), vertical=V(0,1,0);
  for (let i = 0; i < 16; i++) {
    const u = i / 15;
    const a = i * 2.39996;
    const rad = (1 - u * 0.72) * 0.026;
    const botao = esfera(i%3===0?.011:.008, 'flor', i % 3 === 0 ? 0xe6f19b : 0xb3d670);
    const y = -.028-u*.095;
    botao.position.set(.012+Math.cos(a)*rad,y,.068+Math.sin(a)*rad);
    origem.set(.012,y+.007,.068);
    segmento.subVectors(botao.position,origem);
    pose.position.copy(origem).lerp(botao.position,.5);
    pose.scale.set(1,segmento.length(),1);
    pose.quaternion.setFromUnitVectors(vertical,segmento.normalize());
    pose.updateMatrix();
    pedicelos.setMatrixAt(i,pose.matrix);
    g.add(botao);
  }
  pedicelos.computeBoundingSphere();
  g.add(pedicelos);
  return g;
}

/** Cacho cônico detalhado preso por pedúnculo curvo real a partir de (0, 0, 0) + engaço ramificado + 24 bagas ovoides. */
function criarCacho(corInicial = 0x321245, zOff = 0.075, mapa = false) {
  const c = new THREE.Group();
  // Pedúnculo curvo que conecta fisicamente o sarmento/cordão (0, 0, 0) ao topo do engaço!
  c.add(tubo([V(0, 0, 0), V(0, 0.014, zOff * 0.55), V(0, -0.015, zOff)], {
    raio: 0.0052, chave: 'casca', cor: 0x627c32, flanges: false, ...(mapa ? {segmentos:10,lados:6} : {}),
  }));
  const eng = cilindro(0.0055, 0.0028, 0.22, 'colmo', 0x627c32, 7);
  eng.position.set(0, -0.115, zOff);
  c.add(eng);

  const bagas = [];
  // Ombros largos no topo afinando em cone compacto sem frestas
  const camadas = [
    [0.052, -0.04, 7, 1.02],
    [0.044, -0.088, 6, 1.0],
    [0.036, -0.132, 5, 0.96],
    [0.024, -0.172, 4, 0.92],
    [0.011, -0.205, 2, 0.88],
    [0.0, -0.228, 1, 0.86],
  ];
  let idxB = 0;
  // No jogo a cor já é comum ao cacho inteiro. Um lote por cacho mantém
  // as mesmas posições e o balanço independente, sem desenhar baga por baga.
  const lote = mapa ? new THREE.InstancedMesh(GEO_BAGA_MAPA,material('uvaTinta',undefined,corInicial),
    camadas.reduce((total,[,,qtd])=>total+qtd,0)) : null;
  const pose = lote ? new THREE.Object3D() : null;
  camadas.forEach(([r, y, n, sc], li) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + li * 0.55;
      const u = pose ?? malha(GEO_BAGA, 'uvaTinta', corInicial);
      const jitter = 0.9 + ((idxB * 17) % 5) * 0.05;
      u.scale.set(sc*jitter*(.98+(idxB%3)*.035),sc*jitter*(.92+(idxB%4)*.05),sc*jitter);
      u.rotation.y = idxB*2.39996;
      u.position.set(Math.cos(a) * r, y, zOff + Math.sin(a) * r);
      if (lote) {
        u.updateMatrix();
        lote.setMatrixAt(idxB,u.matrix);
        lote.setColorAt(idxB,TOM_BAGA[(idxB*7+li*3)%TOM_BAGA.length]);
      } else {
        u.userData.limiarVeraison = ((idxB * 29 + li * 13) % 100) / 100;
        c.add(u);
        bagas.push(u);
      }
      idxB++;
    }
  });
  if (lote) {
    lote.castShadow = lote.receiveShadow = true;
    lote.computeBoundingSphere();
    lote.userData.matKey = 'uvaTinta'; lote.userData.cor = corInicial;
    c.add(lote);
    bagas.push(lote);
  }
  c.userData.bagas = bagas;
  return c;
}

/** Planta individual de videira em espaldeira com progressão BBCH completa (0 = muda enxertada tutorada .. 1 = colheita),
 *  4 cultivares, pintor baga-a-baga, gavinhas espirais e balanço orgânico ao vento. */
export function videira({
  getFase = () => 0.9,
  getTinta = () => true,
  getCultivar = null,
  getPodridao = () => 0,
  getColhido = () => false,
  getVento = () => 1,
  velha = false,
  nome = 'Videira (Vitis vinifera)',
} = {}) {
  const g = grupo(nome);
  const rBase = velha ? 0.072 : 0.042;

  // Torrão orgânico com raízes lenhosas
  g.add(torraoSolo({ raio: 0.34, alt: 0.08, corSolo: 0x5c3e26, comRaizes: true }));

  // Tronco lenhoso tortuoso ancorado no solo (mais retorcido e nodoso na vinha velha de 35 anos)
  const ptsT = velha
    ? [V(0, 0.05, 0), V(0.05, 0.28, 0.03), V(-0.04, 0.56, -0.025), V(0.015, 0.74, 0.01), V(0, 0.87, 0)]
    : [V(0, 0.05, 0), V(0.016, 0.45, 0.008), V(0, 0.87, 0)];
  const curvaT = new THREE.CatmullRomCurve3(ptsT);
  const tronco = malha(troncoAfila(curvaT, 16, rBase, 10, .68), 'casca');
  g.add(tronco);

  // Calo de enxertia (ponto de união porta-enxerto + copa) na base do tronco
  const caloEnx = esfera(rBase * 1.32, 'casca', 0x6d4b30);
  caloEnx.scale.set(1.1, 0.75, 1.1);
  caloEnx.position.y = 0.16;
  g.add(caloEnx);

  // Muda enxertada tutorada (visível em BBCH 09–15, fase < 0.24): estaca + fitilhos + 2 brotos reais nascendo DO TRONCO!
  const mudaG = new THREE.Group();
  const tutor = cilindro(0.016, 0.018, 0.88, 'madeiraClara', null, 8);
  tutor.position.set(-0.055, 0.46, 0);
  mudaG.add(tutor);
  // Fitilhos verdes prendendo fisicamente o caule da muda ao tutor
  for (const yf of [0.22, 0.38]) {
    const fita = malha(new THREE.TorusGeometry(0.036, 0.005, 6, 16), 'pinturaVerde', 0x16a34a);
    fita.rotation.x = Math.PI / 2;
    fita.scale.set(1.55, 0.85, 1);
    fita.position.set(-0.028, yf, 0);
    mudaG.add(fita);
  }
  const folhasMuda = [];
  for (const [si, dirX] of [-1, 1].entries()) {
    const brotoRamo = new THREE.Group();
    // Nasce exatamente no topo do tronco escalado da muda (y = 0.47)!
    brotoRamo.position.set(0, 0.45, 0);
    const hasteM = tubo([V(0, 0, 0), V(dirX * 0.06, 0.09, si ? 0.03 : -0.02), V(dirX * 0.11, 0.19, si ? 0.05 : -0.04)], {
      raio: 0.007, chave: 'colmo', cor: 0x6cb842, flanges: false,
    });
    brotoRamo.add(hasteM);
    for (let k = 0; k < 3; k++) {
      const fM = criarFolhaComPeciolo(0.032, 0.52 + k * 0.08);
      const u = (k + 1) / 3;
      fM.position.set(dirX * u * 0.1, u * 0.18, (si ? 0.045 : -0.035) * u);
      fM.rotation.set(-0.18, dirX * (0.7 + k * 0.85), 0);
      brotoRamo.add(fM);
      folhasMuda.push(fM);
    }
    mudaG.add(brotoRamo);
  }
  g.add(mudaG);

  // Espaldeira contínua (2 mourões tratados + 3 fios galvanizados + esticadores) para a videira adulta
  const espaldeira = new THREE.Group();
  for (const sx of [-0.56, 0.56]) {
    const mourao = cilindro(0.034, 0.04, 1.66, 'madeira', null, 8);
    mourao.position.set(sx, 0.83, 0);
    espaldeira.add(mourao);
  }
  for (const wy of [0.86, 1.18, 1.5]) {
    const fio = cilindro(0.0045, 0.0045, 1.14, 'inoxEscuro', null, 6);
    fio.rotation.z = Math.PI / 2;
    fio.position.set(0, wy, 0);
    espaldeira.add(fio);
  }
  g.add(espaldeira);

  // Cordões bilaterais lenhosos sinuosos apoiados sobre o 1º arame (y = 0.86)
  const cordoes = new THREE.Group();
  cordoes.position.y = 0.86;
  g.add(cordoes);
  for (const sx of [-1, 1]) {
    const crvC = new THREE.CatmullRomCurve3([
      V(0, 0, 0),
      V(sx * 0.16, 0.015, sx * 0.012),
      V(sx * 0.34, -0.008, -sx * 0.01),
      V(sx * 0.48, 0.005, 0),
    ]);
    cordoes.add(malha(troncoAfila(crvC, 12, rBase * .64, 8, .49), 'casca'));
  }

  // 6 sarmentos verticais (VSP) com folhas em pecíolos reais, gavinhas, inflorescências e cachos com pedúnculo!
  const sarmentos = new THREE.Group();
  sarmentos.position.y = 0.86;
  g.add(sarmentos);
  const ramosDados = [];
  const folhas = [];
  const flores = [];
  const cachos = [];

  for (let i = 0; i < 6; i++) {
    const x = -0.39 + i * 0.156;
    const sg = new THREE.Group();
    sg.position.set(x, 0, 0);
    sarmentos.add(sg);

    // Sarmento verde levemente sinuoso subindo entre os fios
    const crvR = new THREE.CatmullRomCurve3([
      V(0, 0, 0),
      V(Math.sin(i * 1.7) * 0.015, 0.24, Math.cos(i * 1.3) * 0.012),
      V(-Math.sin(i * 1.4) * 0.012, 0.52, -Math.cos(i * 1.1) * 0.01),
      V(Math.sin(i * 2.0) * 0.018, 0.72, 0.008),
    ]);
    sg.add(malha(new THREE.TubeGeometry(crvR, 10, 0.0095, 7, false), 'colmo', 0x5d8c34));

    // 5 folhas lobadas 3D com PECÍOLOS REAIS ancorados exatamente no sarmento (ZERO folhas soltas!)
    const folhasRamo = [];
    for (let f = 0; f < 5; f++) {
      const u = 0.18 + f * 0.18;
      const pt = crvR.getPoint(u);
      const flG = criarFolhaComPeciolo(0.045, 0.85 + (f === 2 ? 0.18 : 0));
      flG.position.copy(pt);
      const ladoZ = (f + i) % 2 === 0 ? 1 : -1;
      const yaw = (ladoZ > 0 ? 0 : Math.PI) + ((f % 3) - 1) * 0.58;
      flG.rotation.set(0.24 + (f % 2) * 0.14, yaw, 0);
      sg.add(flG);
      folhas.push(flG.userData.folha);
      folhasRamo.push({ flG, baseRx: flG.rotation.x, f });
    }

    // Gavinhas espirais enrolando-se na altura do 2º e 3º arames (y = 0.32 e 0.62)
    const gav = criarGavinha(i % 2 ? 1 : -1);
    gav.position.copy(crvR.getPoint(0.46));
    sg.add(gav);

    // Inflorescência (BBCH 53–65) e cacho de uva suspensos por pedúnculos reais nos sarmentos 0, 2, 4 (e 1 se velha)
    let cacRef = null;
    if (i % 2 === 0 || (velha && i === 3)) {
      const ptFruto = crvR.getPoint(0.14);
      const inf = criarInflorescencia();
      inf.position.copy(ptFruto);
      sg.add(inf);
      flores.push(inf);

      const cac = criarCacho(0x321245, 0.072);
      cac.position.copy(ptFruto);
      sg.add(cac);
      cachos.push(cac);
      cacRef = cac;
    }

    ramosDados.push({ sg, folhasRamo, cacRef, i });
  }

  aoAtualizar(g, (anim) => {
    const t = anim?.t ?? 0;
    const fase = Math.max(0, Math.min(1, getFase()));
    const cult = obterCultivar(getCultivar, getTinta);
    const pod = Math.max(0, Math.min(1, getPodridao()));
    const col = !!getColhido();
    const ampV = Math.max(0, getVento());

    const ehMuda = fase < 0.24;
    mudaG.visible = ehMuda;
    espaldeira.visible = !ehMuda;
    const scTr = ehMuda ? 0.54 : 1;
    tronco.scale.set(scTr, scTr, scTr);
    caloEnx.scale.set(scTr * 1.1, scTr * 0.75, scTr * 1.1);
    caloEnx.position.y = ehMuda ? 0.11 : 0.16;
    cordoes.visible = !ehMuda;
    sarmentos.visible = !ehMuda;

    if (ehMuda) {
      const pM = Math.max(0.25, fase / 0.24);
      folhasMuda.forEach((fM, idx) => {
        fM.scale.setScalar(0.45 + 0.65 * pM);
        fM.rotation.z = vento(t, idx * 1.2, 0.06 * ampV);
      });
    }

    const cresSarm = Math.max(0.22, Math.min(1, (fase - 0.2) / 0.36));
    sarmentos.scale.set(1, cresSarm, 1);

    // Cor da folhagem evolui do verde-tenro da brotação → verde-escuro → tons de outono/dourado na colheita
    const corF = fase > 0.78
      ? lerpCor(cult.folhaMadura, cult.folhaOutono, (fase - 0.78) / 0.22)
      : lerpCor(cult.folhaJovem, cult.folhaMadura, fase / 0.78);
    const matF = material('folhaPalmada', undefined, corF);
    folhas.forEach((fl) => { fl.material = matF; fl.userData.cor = corF; });

    // Animação suave da brisa nos sarmentos, folhas e cachos pendurados
    ramosDados.forEach(({ sg, folhasRamo, cacRef, i }) => {
      sg.rotation.z = vento(t, i * 1.1, 0.028 * ampV);
      folhasRamo.forEach(({ flG, baseRx, f }) => {
        flG.rotation.x = baseRx + vento(t, i * 0.9 + f * 1.3, 0.055 * ampV);
      });
      if (cacRef) {
        cacRef.rotation.z = vento(t, i * 1.5 + 0.4, 0.04 * ampV);
      }
    });

    // Floração (BBCH 53–65)
    flores.forEach((fl) => { fl.visible = !ehMuda && fase >= 0.24 && fase < 0.5; });

    // Cachos surgem em 0.46 (bagas ervilha) e passam pelo pintor (véraison) baga-a-baga entre 0.65 e 0.96!
    const progUva = Math.max(0, Math.min(1, (fase - 0.46) / 0.54));
    const veraison = Math.max(0, Math.min(1, (fase - 0.62) / 0.36));
    const corVerde = 0x6eb046;

    cachos.forEach((c, idx) => {
      c.visible = !ehMuda && !col && fase >= 0.46;
      if (!c.visible) return;
      const scUva = 0.36 + 0.68 * progUva;
      c.scale.setScalar(scUva);
      const cachoPodre = idx < Math.round(pod * cachos.length);
      c.userData.bagas.forEach((u, bi) => {
        const bagaPodre = cachoPodre && ((bi * 17) % 10) < 7;
        // Pintor realista: cada baga vira de cor no seu próprio limiar durante o véraison!
        const tBaga = Math.max(0, Math.min(1, (veraison * 1.35 - u.userData.limiarVeraison * 0.45) / 0.6));
        const corB = bagaPodre ? 0x767066 : lerpCor(corVerde, cult.corMadura, tBaga);
        const mk = bagaPodre ? 'podridao' : cult.matChave;
        u.material = material(mk, undefined, corB);
        u.userData.matKey = mk;
        u.userData.cor = corB;
      });
    });
  });

  return g;
}

/** Vinhedo em 3 parcelas clicáveis (vinha velha 35 anos, jovem 6 anos, baixada úmida)
 *  com sarmentos verticais REAIS em todas as fileiras (ZERO nuvens de folhas flutuando!) + viveiro BBCH. */
export function vinhedo({
  parcelas = 3,
  mapa = false,
  getMaturacao,
  getTinta = () => true,
  getCultivar = null,
  getPodridao = () => 0,
  getColhido = () => false,
  getAdubo = () => 'granulado',
}) {
  const g = grupo('Vinhedo');
  const OBJ = new THREE.Object3D();
  const tonsFolha = [0xf9ffee,0xe4ffc9,0xcedfa7,0xbacf95,0xf7ebad,0xd1eabf].map(c=>new THREE.Color(c));

  for (let p = 0; p < parcelas; p++) {
    const pg = grupo(`Parcela ${p + 1}`, `parcela:${p}`);
    pg.position.set(-6 + p * 6, 0, -1);
    const umida = p === 2;
    const velha = p === 0;
    pg.add(canteiroSolo(5.2, 6.2, { sulcos: 4, corSolo: umida ? 0x432f1e : 0x62442a, estacas: false }));

    const cachos = [];
    const nSarmentos = 4 * 6 * 4;
    const sarmsInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.007, 0.0095, 0.72, 6), material('colmo', undefined, 0x5c8a34), nSarmentos);
    const folhas = new THREE.InstancedMesh(GEO_FOLHA_UVA, material('folhaPalmada'), nSarmentos * 3);
    sarmsInst.userData.matKey = 'colmo';
    sarmsInst.userData.cor = 0x5c8a34;
    folhas.userData.matKey = 'folhaPalmada';
    const troncos = new THREE.InstancedMesh(GEO_TRONCOS_FILA[+velha],material('casca'),24);
    troncos.userData.matKey = 'casca';
    troncos.castShadow = troncos.receiveShadow = true;
    let si=0,fi=0,ti=0,pi=0,wi=0,ai=0,li=0,ci=0;
    const lote=(nome,geo,chave,cor,n)=>{
      const m=new THREE.InstancedMesh(geo,material(chave,undefined,cor),n);
      m.name=nome;Object.assign(m.userData,{matKey:chave,cor,ignorarRaio:true});pg.add(m);return m;
    };
    const caixaLote=(...a)=>lote(a[0],new THREE.BoxGeometry(1,1,1),...a.slice(1));
    const postes=caixaLote('Mouroes da espaldeira','madeiraPoste',0xd3b084,12);
    const topos=caixaLote('Cortes de topo da espaldeira','madeiraTopoRural',0xdcbf9b,12);
    const ferragens=caixaLote('Chapas e chumbadores da espaldeira','ferro',0x818984,32);
    const fios=lote('Arames e estais',new THREE.CylinderGeometry(1,1,1,5),'inoxEscuro',0x596564,20);
    const ligas=lote('Fitilhos nos cordoes',new THREE.TorusGeometry(1,.13,4,8),'plastico',0x536b3b,48);
    const cordoes=lote('Cordoes lenhosos',new THREE.CylinderGeometry(.79,1,1,6),'casca',null,48);
    const v=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
    const colocar=(l,i,x,y,z,sx,sy,sz,ry=0,rz=0)=>{
      OBJ.position.set(x,y,z);OBJ.rotation.set(0,ry,rz);OBJ.scale.set(sx,sy,sz);OBJ.updateMatrix();l.setMatrixAt(i,OBJ.matrix);
    };
    const segmento=(l,i,a,b,raio)=>{
      v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      OBJ.position.set((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5);
      OBJ.scale.set(raio,v.length(),raio);OBJ.quaternion.setFromUnitVectors(up,v.normalize());
      OBJ.updateMatrix();l.setMatrixAt(i,OBJ.matrix);
    };

    for (let fila = 0; fila < 4; fila++) {
      const z = -2.2 + fila * 1.46;
      for (const x of [-2.31,0,2.31]) {
        const ponta=x!==0,h=ponta?1.77:1.69,r=ponta?.1:.075;
        colocar(postes,pi,x,h*.5-.009,z,r,h+.022,r*.96);
        colocar(topos,pi++,x,h-.006,z,r*.98,.015,r*.94);
        if(ponta){
          for(const y of [.85,1.20,1.55]) colocar(ferragens,ai++,x,y,z+.043,.069,.039,.019);
          const base=x+Math.sign(x)*.197;
          colocar(ferragens,ai++,base,.157,z,.035,.203,.023,0,Math.sign(x)*.18);
          segmento(fios,wi++,[x,1.47,z],[base,.24,z],.0032);
        }
      }
      for (const y of [.85,1.20,1.55]) segmento(fios,wi++,[-2.352,y,z],[2.352,y,z],.0042);

      for (let k = 0; k < 6; k++) {
        const x = -1.9 + k * 0.76;
        const rT = velha ? 0.058 : 0.034;
        OBJ.position.set(x,0,z);
        OBJ.rotation.set(0,(k*2.399+fila*.91),0);
        OBJ.scale.setScalar(1);
        OBJ.updateMatrix();
        troncos.setMatrixAt(ti++,OBJ.matrix);
        const noY=.855+Math.sin(k*1.8+fila)*.011;
        segmento(cordoes,ci++,[x,noY,z],[x-.32,.862,z-.017],rT*.49);
        segmento(cordoes,ci++,[x,noY,z],[x+.32,.872,z+.015],rT*.52);
        for(const off of [-.19,.19]) colocar(ligas,li++,x+off,.853,z,.024,.024,.023,Math.PI*.5,.13*Math.sign(off));

        // 4 sarmentos verticais reais subindo do cordão até o arame superior + 3 folhas presas DIRETAMENTE em cada sarmento!
        for (let s = 0; s < 4; s++) {
          const sx = x - 0.24 + s * 0.16;
          OBJ.position.set(sx, 1.22, z);
          OBJ.rotation.set(0, 0, 0);
          OBJ.scale.set(1, 1, 1);
          OBJ.updateMatrix();
          sarmsInst.setMatrixAt(si++, OBJ.matrix);

          for (let f = 0; f < 3; f++) {
            const lado = (f + s) % 2 ? 1 : -1;
            const variacao = Math.sin(k*2.713+s*1.7+fila*1.27+f*2.5);
            OBJ.position.set(sx,.99+f*.22+variacao*.052,z);
            OBJ.rotation.set(.12+variacao*.37,(lado>0?0:Math.PI)+variacao*.86,Math.cos(k+f*2.4)*.27);
            const tam=(f===0?1.12:f===1?1.43:.94)+variacao*.22;
            OBJ.scale.set(tam,tam*(1+variacao*.13),tam*(1.12-variacao*.16));
            OBJ.updateMatrix();
            folhas.setMatrixAt(fi, OBJ.matrix);
            folhas.setColorAt(fi++, tonsFolha[(k*7+s*13+f*3+fila*5)%tonsFolha.length]);
          }
        }

        // Cacho preso diretamente no nó do cordão via pedúnculo curvo (ZERO flutuação!)
        const cacho = criarCacho(0x321245, 0.093+(k%3)*.021, mapa);
        cacho.position.set(x+.12,.862,z);
        cacho.rotation.y=(k+fila)%2?Math.PI+.33:-.22;
        cacho.userData.comprimento=.82+((k*7+fila*11+p*13)%8)*.047;
        pg.add(cacho);
        cachos.push(cacho);
      }
    }
    for(const l of [postes,topos,fios,ferragens,ligas,cordoes]) l.computeBoundingSphere();
    pg.add(sarmsInst, folhas, troncos);

    const sub = velha ? 'Parcela 1 (velha 35a)' : umida ? 'Parcela 3 (baixada úmida)' : 'Parcela 2 (jovem 6a)';
    const r = rotulo(sub, { escala: 0.3 });
    r.position.set(0, 2.35, 0);
    pg.add(r);

    aoAtualizar(pg, (anim) => {
      const t = anim?.t ?? 0;
      const m = getMaturacao(p), pod = getPodridao(p), col = getColhido(p);
      const cult = obterCultivar(getCultivar, getTinta);
      const corF = lerpCor(cult.folhaMadura, cult.folhaOutono, Math.max(0, (m - 0.65) / 0.35));
      folhas.material = material('folhaPalmada', undefined, corF);
      folhas.userData.cor = corF;

      cachos.forEach((c, i) => {
        c.visible = !col;
        if (!c.visible) return;
        c.rotation.z = vento(t, i * 0.7 + p, 0.032);
        c.scale.set(.85+m*.15,c.userData.comprimento*(.84+m*.16),.85+m*.15);
        const podre = ((i * 37) % 100) < pod * 100;
        const cor = podre ? 0x767066 : lerpCor(0x6eb046, cult.corMadura, m);
        const mk = podre ? 'podridao' : cult.matChave;
        const mat = material(mk, undefined, cor);
        c.userData.bagas.forEach((u) => {
          u.material = mat;
          u.userData.matKey = mk;
          u.userData.cor = cor;
        });
      });
    });

    clicavel(pg, `parcela:${p}`, null, `Parcela ${p + 1}`);
    (g.userData.parcelas ??= []).push(pg);
    g.add(pg);
  }

  // Canteiro frontal de fases fenológicas BBCH da videira (Muda enxertada → Floração → Bagas verdes → Maturação)
  const viv = grupo('Fases fenológicas BBCH');
  viv.position.set(0, 0, 3.55);
  viv.add(canteiroSolo(6.2, 1.2, { sulcos: 2, corSolo: 0x5c3e26, estacas: false }));
  [['Muda (BBCH 12)', 0.16], ['Floração (BBCH 65)', 0.38], ['Bagas verdes', 0.62], ['Maturação (BBCH 89)', 0.98]].forEach(([tit, f], i) => {
    const v = videira({ getFase: () => f, getTinta, getCultivar, nome: tit });
    v.scale.setScalar(0.74);
    v.position.set(-2.2 + i * 1.48, 0.04, 0);
    viv.add(v);
    const rr = rotulo(tit, { escala: 0.16 });
    rr.position.set(-2.2 + i * 1.48, 1.38, 0.25);
    viv.add(rr);
  });
  g.add(viv);

  const insumos = adubosVinhedo(getAdubo);
  g.userData.adubos = insumos;
  g.add(insumos);

  return g;
}
