// Cereais cervejeiros — Cevada 2 fileiras (Hordeum vulgare distichum), Cevada 6 fileiras (hexastichum) e Trigo (Triticum aestivum):
// fases completas da escala Zadoks (plântula/muda com coleóptilo GS 10 → perfilhamento GS 22 → elongação com nós e
// folha bandeira GS 35 → espigamento com ráquis central + grãos + aristas presas na ponta GS 55 → maturação dourada
// inclinada GS 92), onda de vento animada pelo campo de 840 plantas e canteiro comparativo frontal.
import * as THREE from '../../../vendor/three.module.js';
import { malha, material } from '../../render/temas.js';
import { grupo, aoAtualizar, clicavel, cilindro, rotulo } from '../../render/kit.js';
import { lerpCor, vento, geoFolhaGraminea, torraoSolo, canteiroSolo } from './comum.js';

const TAU = Math.PI * 2;
const GEO_FOLHA_CEV = geoFolhaGraminea(0.022, 0.36, 0.14, 7);
const GEO_FOLHA_MUDA = geoFolhaGraminea(0.015, 0.2, 0.05, 5);
const GEO_GRAO = new THREE.SphereGeometry(0.0115, 8, 6);
GEO_GRAO.scale(0.78, 1.55, 0.68);
const GEO_GRAO_TRIGO = new THREE.SphereGeometry(0.013, 8, 6);
GEO_GRAO_TRIGO.scale(0.92, 1.32, 0.86);
const GEO_ARISTA_LONGA = new THREE.CylinderGeometry(0.0009, 0.0022, 0.175, 5);
const GEO_ARISTA_CURTA = new THREE.CylinderGeometry(0.0008, 0.0018, 0.055, 4);
const GEO_NO_CEV = new THREE.TorusGeometry(0.0105, 0.0028, 6, 10);
GEO_NO_CEV.rotateX(Math.PI / 2);

// Silhuetas diferentes de espiga sem criar objetos individuais em campo.
const MODELOS_CAMPO = Object.fromEntries([
  ['cevada2',.016,2,.15], ['cevada6',.022,6,.13], ['trigo',.022,4,.043],
].map(([id,w,fileiras,arista]) => {
  const corpo = new THREE.LatheGeometry([
    [0,-.085],[.54*w,-.071],[w,-.041],[.86*w,-.017],[w,.014],
    [.91*w,.036],[.61*w,.065],[.10*w,.085],
  ].map(([x,y])=>new THREE.Vector2(x,y)), 5);
  const pos=[], uv=[];
  for(let i=0;i<8;i++){
    const a=(i%fileiras)*TAU/fileiras+(Math.floor(i/fileiras)%2)*.27;
    const dx=Math.cos(a), dz=Math.sin(a), y=-.042+i*.015, r=w*(.93-.31*i/7);
    const x=r*dx,z=r*dz,e=.0024,fim=r+arista*.29;
    pos.push(x+dz*e,y,z-dx*e,x-dz*e,y,z+dx*e,dx*fim,y+arista*(.84+.16*i/7),dz*fim);
    uv.push(0,0,1,0,.5,1);
  }
  const aristas = new THREE.BufferGeometry();
  aristas.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  aristas.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  aristas.computeVertexNormals();
  return [id,{corpo,aristas}];
}));

const PALETAS_CEREAL = {
  cevada2: { verde: 0x4f9c38, maduro: 0xdab856, espVerde: 0x74b644, espMaduro: 0xeccf68 },
  cevada6: { verde: 0x489634, maduro: 0xcfaa4c, espVerde: 0x6aae3e, espMaduro: 0xe2c05c },
  trigo: { verde: 0x529e40, maduro: 0xd49b40, espVerde: 0x7ab44e, espMaduro: 0xdfa244 },
};

/** Espiga detalhada com RÁQUIS CENTRAL real + grãos encaixados sem folga + aristas saindo da ponta de cada grão! */
function criarEspiga(especie = 'cevada2') {
  const e = new THREE.Group();
  const partes = [];
  const ehTrigo = especie === 'trigo';
  const eh6 = especie === 'cevada6';
  const nAndares = eh6 ? 6 : ehTrigo ? 7 : 8;
  const passoY = ehTrigo ? 0.021 : 0.022;
  const hRaquis = nAndares * passoY + 0.015;

  // Ráquis central (eixo estrutural que conecta todos os grãos — ZERO grãos flutuando!)
  const raquis = cilindro(0.0032, 0.0048, hRaquis, 'palha', null, 6);
  raquis.position.y = hRaquis / 2;
  e.add(raquis);
  partes.push(raquis);

  const geoG = ehTrigo ? GEO_GRAO_TRIGO : GEO_GRAO;
  const geoA = ehTrigo ? GEO_ARISTA_CURTA : GEO_ARISTA_LONGA;
  const lenA = ehTrigo ? 0.055 : 0.175;
  const fileiras = eh6 ? 6 : ehTrigo ? 4 : 2;

  for (let k = 0; k < nAndares; k++) {
    const yG = 0.014 + k * passoY;
    const afina = 1 - Math.abs(k / (nAndares - 1) - 0.42) * 0.26;
    for (let f = 0; f < fileiras; f++) {
      const ang = (f / fileiras) * TAU + (ehTrigo ? (k % 2) * (Math.PI / 4) : eh6 ? (k % 2) * (Math.PI / 6) : 0);
      const rOff = (ehTrigo ? 0.01 : eh6 ? 0.0115 : 0.0095) * afina;
      // Pivô na inserção do grão sobre o ráquis
      const grPiv = new THREE.Group();
      grPiv.position.set(Math.cos(ang) * rOff, yG, Math.sin(ang) * rOff);
      grPiv.rotation.y = -ang;
      grPiv.rotation.z = -0.22; // levemente aberto para fora, encostado no ráquis!
      e.add(grPiv);

      const gr = malha(geoG, 'palha');
      gr.scale.setScalar(afina);
      gr.position.y = 0.008;
      grPiv.add(gr);
      partes.push(gr);

      // Arista nascendo EXATAMENTE na ponta apical do grão!
      const ar = malha(geoA, 'palha');
      ar.position.set(0.002, 0.016 * afina + lenA / 2, 0);
      ar.rotation.z = 0.14;
      grPiv.add(ar);
      partes.push(ar);
    }
  }
  e.userData.partes = partes;
  return e;
}

/** Touceira individual de cevada/trigo com todas as fases Zadoks (plântula com coleóptilo → perfilhamento →
 *  elongação com nós e folha bandeira → espigamento → maturação dourada), 3 espécies e balanço ao vento. */
export function plantaCevada({
  getCrescimento = () => 0.95,
  getColhido = () => false,
  getEspecie = () => 'cevada2',
  getVento = () => 1,
  nome = 'Cevada 2 fileiras (Hordeum vulgare)',
} = {}) {
  const g = grupo(nome);
  g.add(torraoSolo({ raio: 0.25, alt: 0.065, corSolo: 0x5c3e26, comRaizes: true }));

  const perfilhos = [];
  const pts = [
    [0, 0, 1.0, 0],
    [0.068, 0.038, 0.95, 0.07],
    [-0.062, 0.048, 0.93, -0.08],
    [0.052, -0.06, 0.9, 0.06],
    [-0.066, -0.044, 0.88, -0.07],
    [0.012, 0.076, 0.86, 0.05],
    [-0.018, -0.075, 0.85, -0.05],
  ];

  pts.forEach(([ox, oz, hRel, inclBase], i) => {
    const pg = new THREE.Group();
    pg.position.set(ox, 0.058, oz);
    g.add(pg);

    // Coleóptilo/bainha basal ancorado no solo (garante que mudas/plântulas GS 10 nunca tenham folhas flutuando!)
    const coleoptilo = cilindro(0.0075, 0.011, 0.085, 'folhaJovem', 0x62b440, 7);
    coleoptilo.position.y = 0.04;
    pg.add(coleoptilo);

    // Folhinhas juvenis da plântula brotando direto do coleóptilo
    const mudaFolhas = [];
    for (let m = 0; m < 2; m++) {
      const fm = malha(GEO_FOLHA_MUDA, 'folhaLonga', 0x67b642);
      fm.position.y = 0.065;
      fm.rotation.y = m * Math.PI + i * 1.3;
      fm.rotation.x = -0.68;
      pg.add(fm);
      mudaFolhas.push(fm);
    }

    // Colmo oco com 3 nós salientes
    const colmoG = new THREE.Group();
    pg.add(colmoG);
    const colmo = cilindro(0.0072, 0.0105, 0.84 * hRel, 'colmo', null, 8);
    colmo.position.y = 0.42 * hRel;
    colmoG.add(colmo);
    const nos = [];
    for (let n = 0; n < 3; n++) {
      const an = malha(GEO_NO_CEV, 'colmo');
      an.position.y = (0.18 + n * 0.22) * hRel;
      colmoG.add(an);
      nos.push(an);
    }

    // 4 folhas (incluindo a folha bandeira superior abaixo da espiga) presas exatamente aos nós do colmo!
    const folhas = [];
    for (let f = 0; f < 4; f++) {
      const fl = malha(GEO_FOLHA_CEV, 'folhaLonga');
      fl.position.y = (0.12 + f * 0.2) * hRel;
      fl.rotation.y = (f * 2.15 + i * 1.15) % TAU;
      fl.rotation.x = f === 3 ? -0.52 : -0.34;
      pg.add(fl);
      folhas.push({ fl, baseRx: fl.rotation.x, f });
    }

    // 3 variantes de espiga prontas (Cevada 2 fileiras, Cevada 6 fileiras, Trigo) encaixadas no topo exato do colmo!
    const espHolder = new THREE.Group();
    pg.add(espHolder);
    const espigas = {
      cevada2: criarEspiga('cevada2'),
      cevada6: criarEspiga('cevada6'),
      trigo: criarEspiga('trigo'),
    };
    espHolder.add(espigas.cevada2, espigas.cevada6, espigas.trigo);

    const toco = cilindro(0.0085, 0.0105, 0.14, 'palha', 0xd6ba6e, 7);
    toco.position.y = 0.07;
    pg.add(toco);

    perfilhos.push({ pg, coleoptilo, mudaFolhas, colmoG, colmo, nos, folhas, espHolder, espigas, toco, i, hRel, inclBase });
  });

  aoAtualizar(g, (anim) => {
    const t = anim?.t ?? 0;
    const cr = Math.max(0, Math.min(1, getCrescimento()));
    const col = !!getColhido();
    const espKey = PALETAS_CEREAL[getEspecie()] ? getEspecie() : 'cevada2';
    const pal = PALETAS_CEREAL[espKey];
    const ampV = Math.max(0, getVento());

    const matu = Math.max(0, Math.min(1, (cr - 0.56) / 0.44));
    const corColmo = lerpCor(pal.verde, pal.maduro, matu);
    const corFolha = lerpCor(pal.verde, lerpCor(pal.maduro, 0xb89642, 0.35), matu);
    const corEsp = lerpCor(pal.espVerde, pal.espMaduro, matu);
    const matC = material('colmo', undefined, corColmo);
    const matF = material('folhaLonga', undefined, corFolha);
    const matE = material('palha', undefined, corEsp);

    perfilhos.forEach(({ pg, coleoptilo, mudaFolhas, colmoG, colmo, nos, folhas, espHolder, espigas, toco, i, hRel, inclBase }) => {
      const lim = i === 0 ? 0 : 0.1 + i * 0.04;
      pg.visible = cr >= lim;
      if (!pg.visible) return;

      const prog = Math.max(0, Math.min(1, (cr - lim) / Math.max(0.12, 1 - lim)));
      const sw = col ? 0 : vento(t, i * 1.15, 0.055 * ampV * (0.3 + prog * 0.7));
      pg.rotation.z = inclBase + sw;
      pg.rotation.x = vento(t, i * 1.7 + 0.9, 0.032 * ampV * prog);

      toco.visible = col;
      coleoptilo.visible = !col;
      coleoptilo.material = matC;

      const ehMuda = cr < 0.28;
      mudaFolhas.forEach((fm, mi) => {
        fm.visible = !col && cr < 0.42;
        fm.scale.setScalar(0.35 + Math.min(1, prog * 3.2) * 0.85);
        fm.material = matF;
        fm.rotation.x = -0.68 + vento(t, i + mi, 0.06 * ampV);
      });

      const hFrac = Math.max(0.06, Math.min(1, (cr - 0.16) / 0.58));
      colmoG.visible = !col && !ehMuda;
      colmoG.scale.set(1, hFrac, 1);
      colmo.material = matC;
      colmo.userData.cor = corColmo;
      nos.forEach((an) => { an.material = matC; an.userData.cor = corColmo; });

      folhas.forEach(({ fl, baseRx, f }) => {
        fl.visible = !col && !ehMuda && cr > 0.24 + f * 0.11;
        fl.position.y = (0.12 + f * 0.2) * hRel * hFrac;
        fl.scale.setScalar(0.45 + 0.62 * Math.min(1, cr * 1.4));
        fl.material = matF;
        fl.userData.cor = corFolha;
        fl.rotation.x = baseRx + vento(t, f * 1.1 + i, 0.065 * ampV);
      });

      // Espigamento (GS 50+) ancorado exatamente no topo do colmo (0.84 * hRel * hFrac) + inclinação dourada na maturação (GS 92)
      const visEsp = !col && cr >= 0.48;
      espHolder.visible = visEsp;
      if (visEsp) {
        const scE = Math.min(1, (cr - 0.48) / 0.24);
        espHolder.position.y = 0.84 * hRel * hFrac - 0.008;
        espHolder.scale.setScalar(Math.max(0.22, scE));
        // Espiga madura curva suavemente pelo peso dos grãos (mais intenso na cevada de 2/6 fileiras)
        const curvaPeso = (espKey === 'trigo' ? 0.26 : 0.52) * matu;
        espHolder.rotation.z = (0.1 + curvaPeso) * (i % 2 ? 1 : -1) + sw * 0.9;
        for (const [k, objE] of Object.entries(espigas)) {
          objE.visible = k === espKey;
          if (k === espKey) {
            objE.userData.partes.forEach((m) => { m.material = matE; m.userData.cor = corEsp; });
          }
        }
      }
    });
  });

  return g;
}

/** Campo de cevada (10 m²) com 840 plantas, acoplamento exato colmo→espiga→aristas (ZERO flutuação!),
 *  onda orgânica de vento varrendo a lavoura e canteiro comparativo frontal da escala Zadoks. */
export function cevada({
  getMaturacao,
  getCrescimento = null,
  getColhido = () => false,
  getEspecie = () => 'cevada2',
}) {
  const g = grupo('Campo de cevada', 'campo');
  g.add(canteiroSolo(13.8, 7.6, { sulcos: 10, corSolo: 0x5c3e26 }));

  const N = 840;
  const linhas = 10, porLinha = N / linhas;
  const corPlanta = new THREE.Color();
  const hColmoBase = 0.86;
  const colmos = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.009, 0.013, hColmoBase, 6), material('colmo'), N);
  const folhas = new THREE.InstancedMesh(GEO_FOLHA_CEV, material('folhaLonga'), N);
  const espigas = new THREE.InstancedMesh(MODELOS_CAMPO.cevada2.corpo, material('palha'), N);
  const aristas = new THREE.InstancedMesh(MODELOS_CAMPO.cevada2.aristas, material('palha'), N);
  const restolho = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.011, 0.013, 0.14, 6), material('palha', undefined, 0xd4ba72), N);
  colmos.userData.matKey = 'colmo';
  folhas.userData.matKey = 'folhaLonga';
  espigas.userData.matKey = 'palha';
  aristas.userData.matKey = 'palha';
  restolho.userData.matKey = 'palha';
  restolho.userData.cor = 0xd4ba72;

  const sementes = [];
  const OBJ = new THREE.Object3D();
  const EUL = new THREE.Euler();
  const EUL_ESP = new THREE.Euler();
  const VEC = new THREE.Vector3();
  const VEC2 = new THREE.Vector3();

  for (let i = 0; i < N; i++) {
    const linha = Math.floor(i / porLinha), pos = i % porLinha;
    const x = -6.35 + Math.floor(pos / 2)*.307 + (pos%2)*.14 + Math.sin(i*7.1)*.084;
    const z = -7.6*.42 + linha*(7.6*.84)/(linhas-1) + (pos%2 ? -.074 : .074) + Math.cos(i*5.3)*.056;
    const hF = .79 + ((i*13)%11)*.025 + Math.sin(linha*1.81+x*.64)*.058;
    const v = .76 + ((i*17)%29)*.009;
    corPlanta.setRGB(v,v*(.96+(linha%3)*.025),v*(.83+(i%5)*.04));
    for(const lote of [colmos,folhas,espigas,aristas,restolho]) lote.setColorAt(i,corPlanta);
    const ang = (i * 1.7) % TAU;
    sementes.push({ x, z, hF, ang });

    OBJ.position.set(x, .17, z);
    OBJ.rotation.set(0, ang, 0);
    OBJ.scale.set(1, 1, 1);
    OBJ.updateMatrix();
    restolho.setMatrixAt(i, OBJ.matrix);
  }
  g.add(colmos, folhas, espigas, aristas, restolho);

  const atualizarCampo = (cr, m, t) => {
    const hFrac = Math.max(0.14, Math.min(1, 0.1 + cr * 0.92));
    const scFolha = Math.max(0.35, Math.min(1.05, 0.35 + cr * 0.76));
    const scEsp = Math.max(0.22, Math.min(1, (cr - 0.45) / 0.25));
    const inclBase = 0.08 + m * 0.44;
    const baseY = .067;

    for (let i = 0; i < N; i++) {
      const { x, z, hF, ang } = sementes[i];
      const h = hColmoBase * hF * hFrac;
      // Onda de vento contínua viajando suavemente pelo campo de cevada!
      const ondaV = Math.sin(t * 2.1 + x * 0.55 + z * 0.35) * 0.065 + Math.sin(t * 3.8 + x * 1.1) * 0.022;
      const tiltZ = Math.sin(ang) * 0.05 + ondaV;
      const tiltX = Math.cos(ang) * 0.04 + ondaV * 0.4;

      EUL.set(tiltX, ang, tiltZ, 'XYZ');
      // Centro do colmo exatamente acima da base no solo (y = 0.06)
      VEC.set(0, h * 0.5, 0).applyEuler(EUL);
      OBJ.position.set(x + VEC.x, baseY + VEC.y, z + VEC.z);
      OBJ.rotation.copy(EUL);
      OBJ.scale.set(1, hF * hFrac, 1);
      OBJ.updateMatrix();
      colmos.setMatrixAt(i, OBJ.matrix);

      // Folha acoplada diretamente a 58% da altura inclinada do colmo
      VEC.set(0, h * 0.58, 0).applyEuler(EUL);
      OBJ.position.set(x+VEC.x, Math.max(.145,baseY+VEC.y), z+VEC.z);
      OBJ.rotation.set(-.46+ondaV*.75,ang,tiltZ*.5);
      OBJ.scale.setScalar(scFolha);
      OBJ.updateMatrix();
      folhas.setMatrixAt(i, OBJ.matrix);

      // Ponto EXATO do topo do colmo — base da espiga!
      VEC.set(0, h - 0.01, 0).applyEuler(EUL);
      const topX = x + VEC.x, topY = baseY + VEC.y, topZ = z + VEC.z;

      const inclEsp = inclBase + ondaV * 0.85;
      EUL_ESP.set(tiltX + inclEsp * Math.cos(ang), ang, tiltZ + inclEsp * Math.sin(ang), 'XYZ');

      // Espiga parte do topo exato do colmo (0.085 * scEsp ao longo do eixo da espiga)
      VEC2.set(0, 0.085 * scEsp, 0).applyEuler(EUL_ESP);
      OBJ.position.set(topX + VEC2.x, topY + VEC2.y, topZ + VEC2.z);
      OBJ.rotation.copy(EUL_ESP);
      OBJ.scale.set(1.22 * scEsp, scEsp, 0.74 * scEsp);
      OBJ.updateMatrix();
      espigas.setMatrixAt(i, OBJ.matrix);

      // As aristas nascem em vários pontos da espiga e compartilham a matriz.
      aristas.setMatrixAt(i, OBJ.matrix);
    }
    colmos.instanceMatrix.needsUpdate = true;
    folhas.instanceMatrix.needsUpdate = true;
    espigas.instanceMatrix.needsUpdate = true;
    aristas.instanceMatrix.needsUpdate = true;
  };
  atualizarCampo(0.95, 0.9, 0);

  let crAnt = -1, colAnt = null, tAnt = -1;
  aoAtualizar(g, (anim) => {
    const t = anim?.t ?? 0;
    const m = Math.max(0, Math.min(1, getMaturacao()));
    const cr = getCrescimento ? Math.max(0, Math.min(1, getCrescimento())) : Math.max(0.35, 0.5 + m * 0.5);
    const col = !!getColhido();
    const especie = getEspecie();
    const pal = PALETAS_CEREAL[especie] || PALETAS_CEREAL.cevada2;
    const forma = MODELOS_CAMPO[especie] || MODELOS_CAMPO.cevada2;
    espigas.geometry = forma.corpo;
    aristas.geometry = forma.aristas;

    colmos.visible = !col && cr > 0.12;
    folhas.visible = !col;
    espigas.visible = aristas.visible = !col && cr >= 0.45;
    restolho.visible = col;

    const c1 = lerpCor(pal.verde, pal.maduro, m);
    const cf = lerpCor(pal.verde, lerpCor(pal.maduro, 0xb69a46, 0.3), m);
    const c2 = lerpCor(pal.espVerde, pal.espMaduro, m);
    colmos.material = material('colmo', undefined, c1); colmos.userData.cor = c1;
    folhas.material = material('folhaLonga', undefined, cf); folhas.userData.cor = cf;
    espigas.material = material('palha', undefined, c2); espigas.userData.cor = c2;
    aristas.material = material('palha', undefined, c2); aristas.userData.cor = c2;

    if (Math.abs(cr - crAnt) > 0.012 || col !== colAnt || (!col && Math.abs(t - tAnt) > 0.032)) {
      crAnt = cr;
      colAnt = col;
      tAnt = t;
      atualizarCampo(cr, m, t);
    }
  });

  // Canteiro comparativo frontal da escala Zadoks (Plântula → Perfilhamento → Espigamento → Maturação)
  const viv = grupo('Escala Zadoks (Cevada)');
  viv.position.set(0, 0, 4.75);
  viv.add(canteiroSolo(5.8, 1.15, { sulcos: 2, corSolo: 0x563921, estacas: false }));
  [['Plântula (GS 12)', 0.16], ['Perfilhamento (GS 25)', 0.38], ['Espigamento (GS 58)', 0.64], ['Maturação (GS 92)', 0.98]].forEach(([tit, v], idx) => {
    const p = plantaCevada({ getCrescimento: () => v, getEspecie, nome: tit });
    p.scale.setScalar(0.85);
    p.position.set(-2.05 + idx * 1.38, 0.04, 0);
    viv.add(p);
    const rr = rotulo(tit, { escala: 0.15 });
    rr.position.set(-2.05 + idx * 1.38, 0.35 + v * 0.9, 0.28);
    viv.add(rr);
  });
  g.add(viv);

  const r = rotulo('Cevada cervejeira (2 fileiras)', { escala: 0.36 });
  r.position.set(0, 2.0, -3.5);
  g.add(r);
  clicavel(g, 'campo', null, 'Campo de cevada');
  return g;
}
