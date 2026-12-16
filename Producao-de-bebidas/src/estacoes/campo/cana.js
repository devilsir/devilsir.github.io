// Cana-de-açúcar (Saccharum spp.): touceira individual com 3 variedades (RB 867515, Cana Roxa, Caiana listrada),
// 5 estágios fenológicos contínuos (tolete enraizado → muda/brotação → perfilhamento → grande crescimento →
// maturação + pendão floral opcional), balanço orgânico ao vento e canavial em 3 talhões com encaixe geométrico exato.
import * as THREE from '../../../vendor/three.module.js';
import { malha, material } from '../../render/temas.js';
import { grupo, aoAtualizar, clicavel, cilindro, esfera, torno, tubo, rotulo, V } from '../../render/kit.js';
import { lerpCor, vento, geoFolhaGraminea, torraoSolo, canteiroSolo } from './comum.js';

const TAU = Math.PI * 2;
const H_GOMO = 0.275;

const GEO_FOLHA = geoFolhaGraminea(0.068, 0.98, 0.36, 9);
const GEO_FOLHA_MUDA = geoFolhaGraminea(0.036, 0.48, 0.14, 7);
const GEO_FOLHA_PALHA = geoFolhaGraminea(0.052, 0.62, 0.42, 7);

// Gomo esculpido com cintura suave e leve alargamento junto aos nós (realismo botânico!)
const GEO_GOMO = new THREE.LatheGeometry(
  [
    new THREE.Vector2(0.036, 0),
    new THREE.Vector2(0.0335, 0.04),
    new THREE.Vector2(0.031, H_GOMO * 0.5),
    new THREE.Vector2(0.033, H_GOMO - 0.035),
    new THREE.Vector2(0.036, H_GOMO),
  ],
  12,
);
const GEO_NO = new THREE.TorusGeometry(0.0365, 0.0055, 7, 14);
GEO_NO.rotateX(Math.PI / 2);
const GEO_BAINHA = new THREE.CylinderGeometry(0.0375, 0.039, 0.13, 12, 1, true);
const GEO_GEMA = new THREE.SphereGeometry(0.0075, 7, 6);
GEO_GEMA.scale(0.85, 1.3, 0.6);

// Paletas autênticas de 3 variedades brasileiras de cana-de-açúcar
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

/** Inflorescência plumosa terminal (pendão / flecha da cana madura) com eixo central e ramificações sedosas. */
function criarPendaoCana() {
  const p = new THREE.Group();
  const eixo = cilindro(0.004, 0.009, 0.62, 'palha', 0xdcd2b4, 7);
  eixo.position.y = 0.31;
  p.add(eixo);
  for (let i = 0; i < 18; i++) {
    const u = i / 17;
    const y = 0.12 + u * 0.48;
    const comp = (1 - Math.abs(u - 0.35) * 1.15) * 0.22 + 0.05;
    const ang = i * 2.39996;
    const ramo = malha(new THREE.ConeGeometry(0.018 * (1 - u * 0.4), comp, 5), 'espuma', lerpCor(0xeae2cc, 0xd8c9b8, u));
    ramo.position.set(Math.cos(ang) * comp * 0.28, y, Math.sin(ang) * comp * 0.28);
    ramo.rotation.set(Math.sin(ang) * 0.72, ang, -Math.cos(ang) * 0.72);
    p.add(ramo);
  }
  return p;
}

/** Touceira individual de cana-de-açúcar com 3 variedades, crescimento contínuo (sem saltos nem peças soltas),
 *  raízes no tolete, bainhas foliares abraçadas ao colmo, pendão floral opcional e balanço orgânico ao vento. */
export function plantaCana({
  getFase = () => 0.9,
  getCortado = () => false,
  getQueimada = () => false,
  getVariedade = () => 'media',
  getPendao = () => false,
  getVento = () => 1,
  nome = 'Cana-de-açúcar (touceira)',
} = {}) {
  const g = grupo(nome);

  // Torrão orgânico de solo úmido com raízes superficiais
  const solo = torraoSolo({ raio: 0.38, alt: 0.09, corSolo: 0x5c3e26, comRaizes: true });
  g.add(solo);

  // Tolete-semente de propagação vegetativa com 3 nós cerosos, gemas inchadas e raízes fibrosas ancoradas no solo
  const tolete = new THREE.Group();
  tolete.position.y = 0.1;
  const tolCorpo = cilindro(0.035, 0.035, 0.36, 'colmo', 0xa6984e, 12);
  tolCorpo.rotation.z = Math.PI / 2;
  tolete.add(tolCorpo);
  for (const [ni, x] of [-0.11, 0, 0.11].entries()) {
    const anel = malha(GEO_NO, 'ceraCana');
    anel.rotation.z = Math.PI / 2;
    anel.position.x = x;
    tolete.add(anel);
    // Gema axilar inchada (broto nasce direto da gema central!)
    const gema = malha(GEO_GEMA, 'folhaJovem', 0x8cc852);
    gema.position.set(x, 0.036, ni % 2 ? 0.012 : -0.012);
    tolete.add(gema);
    // Radículas finas descendo do anel radicular do tolete para dentro do solo
    for (const rz of [-0.025, 0.025]) {
      const rad = tubo([V(x, -0.025, rz * 0.5), V(x + rz * 0.8, -0.055, rz * 1.6), V(x + rz * 1.4, -0.09, rz * 2.4)], {
        raio: 0.0032, chave: 'papel', cor: 0xd8cca8, flanges: false,
      });
      tolete.add(rad);
    }
  }
  g.add(tolete);

  // 5 colmos na touceira (1 primário central nascendo do tolete + 4 perfilhos laterais)
  const colmos = [];
  const offsets = [
    [0, 0, 0, 0, 1.0],
    [0.105, 0.06, 0.075, -0.05, 0.94],
    [-0.1, 0.075, -0.068, -0.055, 0.91],
    [0.065, -0.095, 0.055, 0.068, 0.88],
    [-0.085, -0.082, -0.065, 0.06, 0.85],
  ];

  offsets.forEach(([ox, oz, inclZ, inclX, altF], idx) => {
    const cg = new THREE.Group();
    cg.position.set(ox, 0.085, oz);
    g.add(cg);

    const gomos = [];
    const nos = [];
    const gemas = [];
    for (let k = 0; k < 8; k++) {
      const gm = malha(GEO_GOMO, 'colmo');
      gm.position.y = k * H_GOMO;
      cg.add(gm);
      gomos.push(gm);

      const an = malha(GEO_NO, 'ceraCana');
      an.position.y = (k + 1) * H_GOMO;
      cg.add(an);
      nos.push(an);

      const ge = malha(GEO_GEMA, 'folhaJovem', 0x99cc55);
      const aG = (k % 2 ? 0 : Math.PI) + idx * 0.9;
      ge.position.set(Math.cos(aG) * 0.036, (k + 1) * H_GOMO + 0.012, Math.sin(aG) * 0.036);
      cg.add(ge);
      gemas.push(ge);
    }

    // Copa foliar (palmito) com bainhas foliares abraçando o topo do colmo — ZERO folhas soltas!
    const copa = new THREE.Group();
    cg.add(copa);
    const bainhaTopo = malha(GEO_BAINHA, 'folhaLonga', 0x5aa63c);
    bainhaTopo.position.y = -0.02;
    copa.add(bainhaTopo);
    const folhas = [];
    for (let f = 0; f < 8; f++) {
      const pivoF = new THREE.Group();
      const camada = Math.floor(f / 3);
      pivoF.position.y = -0.08 + camada * 0.07;
      pivoF.rotation.y = (f * 2.39996) + idx * 0.8;
      copa.add(pivoF);
      const fl = malha(GEO_FOLHA, 'folhaLonga');
      fl.position.z = 0.026; // emerge exatamente da bainha do colmo!
      fl.rotation.x = -0.22 - camada * 0.22;
      pivoF.add(fl);
      folhas.push({ fl, pivoF, baseRx: -0.22 - camada * 0.22, f });
    }
    // Folha cartucho central vertical (ponteiro novo)
    const cartucho = malha(GEO_FOLHA_MUDA, 'folhaLonga', 0x67b642);
    cartucho.rotation.x = -1.28;
    cartucho.position.y = 0.08;
    copa.add(cartucho);

    // Pendão floral opcional no colmo primário (idx === 0)
    const pendao = idx === 0 ? criarPendaoCana() : null;
    if (pendao) {
      pendao.position.y = 0.08;
      copa.add(pendao);
    }

    // Palhas secas inferiores (bainhas senescentes presas firmemente nos nós de baixo)
    const palhas = [];
    for (let p = 0; p < 3; p++) {
      const pgP = new THREE.Group();
      pgP.position.y = (p + 1) * H_GOMO;
      pgP.rotation.y = p * 2.25 + idx * 1.1;
      const baiP = malha(GEO_BAINHA, 'folhaSeca');
      baiP.scale.set(1.03, 0.72, 1.03);
      pgP.add(baiP);
      const pl = malha(GEO_FOLHA_PALHA, 'folhaSeca');
      pl.position.set(0, 0.02, 0.032);
      pl.rotation.x = 0.42 + p * 0.08;
      pgP.add(pl);
      cg.add(pgP);
      palhas.push(pgP);
    }

    // Broto/muda jovem ancorado diretamente na base (sem folga!)
    const broto = new THREE.Group();
    const bainhaBroto = cilindro(0.015, 0.022, 0.14, 'folhaJovem', 0x72c248, 8);
    bainhaBroto.position.y = 0.07;
    broto.add(bainhaBroto);
    for (let b = 0; b < 5; b++) {
      const bf = malha(GEO_FOLHA_MUDA, 'folhaLonga', 0x67b642);
      bf.rotation.y = (b / 5) * TAU + idx * 0.9;
      bf.rotation.x = -0.88 + (b % 2) * 0.2;
      bf.position.y = 0.07 + (b % 2) * 0.035;
      broto.add(bf);
    }
    cg.add(broto);

    // Soqueira (toco cortado com topo interno claro visível)
    const toco = new THREE.Group();
    const tocoCasca = cilindro(0.035, 0.04, 0.14, 'colmo', 0xc8b976, 10);
    tocoCasca.position.y = 0.07;
    const tocoMiolo = cilindro(0.031, 0.031, 0.006, 'papel', 0xf3ecd2, 10);
    tocoMiolo.position.y = 0.141;
    toco.add(tocoCasca, tocoMiolo);
    cg.add(toco);

    colmos.push({ cg, gomos, nos, gemas, copa, bainhaTopo, folhas, cartucho, pendao, palhas, broto, toco, idx, inclZ, inclX, altF });
  });

  aoAtualizar(g, (anim) => {
    const t = anim?.t ?? 0;
    const fase = Math.max(0, Math.min(1, getFase()));
    const corte = !!getCortado();
    const queim = !!getQueimada();
    const ampVento = Math.max(0, getVento());
    const pal = paletaCana(getVariedade());

    // Tolete submerge suavemente conforme a touceira fecha e engrossa
    tolete.visible = fase < 0.42 && !corte;
    tolete.position.y = 0.1 - Math.max(0, (fase - 0.18) / 0.24) * 0.065;

    const mMat = Math.max(0, (fase - 0.42) / 0.58);
    const corA = queim ? 0x221c18 : lerpCor(pal.jovem, pal.maduroA, mMat);
    const corB = queim ? 0x1b1714 : lerpCor(pal.jovem, pal.maduroB, mMat);
    const corNo = queim ? 0x3b332e : pal.no;
    const corFolha = queim ? 0x1d1916 : lerpCor(pal.folhaJovem, pal.folhaMadura, Math.max(0, (fase - 0.55) / 0.45));

    const matA = material('colmo', undefined, corA);
    const matB = material('colmo', undefined, corB);
    const matNo = material('ceraCana', undefined, corNo);
    const matFolha = material('folhaLonga', undefined, corFolha);

    colmos.forEach(({ cg, gomos, nos, gemas, copa, bainhaTopo, folhas, cartucho, pendao, palhas, broto, toco, idx, inclZ, inclX, altF }) => {
      const limiar = idx === 0 ? 0 : 0.14 + idx * 0.065;
      const ativo = fase >= limiar;
      cg.visible = ativo;
      if (!ativo) return;

      const prog = Math.max(0, Math.min(1, (fase - limiar) / Math.max(0.12, 1 - limiar)));
      // Balanço orgânico ao vento proporcional à altura da planta
      const sw = corte ? 0 : vento(t, idx * 1.4, 0.042 * ampVento * (0.35 + prog * 0.65));
      cg.rotation.z = inclZ + sw;
      cg.rotation.x = inclX + vento(t, idx * 2.1 + 1.2, 0.025 * ampVento * prog);

      toco.visible = corte;
      // Crescimento CONTÍNUO (sem saltos discretos!): gomos inteiros + fração suave do gomo apical
      const gomosCont = corte ? 0 : Math.max(0, (prog - 0.15) / 0.85) * 8 * altF;
      const nInt = Math.floor(gomosCont);
      const fracTopo = gomosCont - nInt;

      gomos.forEach((gm, k) => {
        const vis = k < nInt || (k === nInt && fracTopo > 0.04);
        gm.visible = vis;
        if (vis) {
          gm.scale.set(1, k < nInt ? 1 : fracTopo, 1);
          const mC = k % 2 === 0 ? matA : matB;
          gm.material = mC;
          gm.userData.cor = k % 2 === 0 ? corA : corB;
        }
      });
      nos.forEach((an, k) => {
        an.visible = k < nInt;
        an.material = matNo;
        an.userData.cor = corNo;
      });
      gemas.forEach((ge, k) => {
        ge.visible = k < nInt && !queim;
      });

      const hTopo = gomosCont * H_GOMO;
      // Broto juvenil ativo no início e recolhido suavemente conforme o colmo sobe
      const fBroto = Math.max(0, Math.min(1, 1 - (gomosCont - 0.8) / 1.1));
      broto.visible = !corte && fBroto > 0.05;
      broto.scale.setScalar(0.35 + Math.min(1, prog * 2.8) * 0.72 * Math.max(0.45, fBroto));

      // Copa foliar posicionada EXATAMENTE no topo contínuo do colmo (hTopo)!
      copa.visible = !corte && gomosCont > 0.55 && !queim;
      copa.position.y = hTopo;
      const scCopa = 0.42 + 0.64 * Math.min(1, prog * 1.15);
      copa.scale.setScalar(scCopa);
      bainhaTopo.material = matFolha;
      bainhaTopo.userData.cor = corFolha;
      cartucho.visible = !pendao || !(getPendao() && fase > 0.88);
      folhas.forEach(({ fl, baseRx, f }) => {
        fl.material = matFolha;
        fl.userData.cor = corFolha;
        fl.rotation.x = baseRx + vento(t, f * 0.9 + idx, 0.055 * ampVento);
      });

      if (pendao) {
        const showP = !corte && !queim && getPendao() && fase > 0.85;
        pendao.visible = showP;
        if (showP) {
          const pSc = Math.min(1, (fase - 0.85) / 0.14);
          pendao.scale.setScalar(0.35 + 0.65 * pSc);
          pendao.rotation.z = vento(t, 0.6, 0.08 * ampVento);
        }
      }

      palhas.forEach((pl, p) => {
        pl.visible = !corte && !queim && fase > 0.64 && p < nInt - 2;
      });
    });
  });

  return g;
}

/** Canavial completo: 3 talhões clicáveis em sulcos com encaixe geométrico EXATO (applyEuler — zero anéis/folhas flutuando!),
 *  suporte a variedades de cor, brisa animada e viveiro didático das 4 fases fenológicas. */
// Lotes instanciados com gomos perfilados, bandas e corte arredondado no toco.
const gomosCampoCana = 6;
function perfilColmoCampo(h) {
  const pts = [new THREE.Vector2(0,-h*.5)];
  for(let j=0;j<=gomosCampoCana;j++){
    const y=-h*.5+h*j/gomosCampoCana, r=.039-.010*j/gomosCampoCana;
    pts.push(new THREE.Vector2(r,y));
    if(j<gomosCampoCana) pts.push(new THREE.Vector2(r*.81,y+.16*h/gomosCampoCana));
    else pts.push(new THREE.Vector2(0,y));
  }
  return new THREE.LatheGeometry(pts,8);
}
const NO_CAMPO = new THREE.TorusGeometry(.035,.004,4,8).rotateX(Math.PI/2);
const TOCO_CAMPO = new THREE.LatheGeometry([
  [.032,-.085],[.038,-.075],[.034,.069],[.034,.079],[.022,.083],[0,.075],
].map(([x,y])=>new THREE.Vector2(x,y)),8);

export function canavial({
  parcelas = 3,
  getMaturacao,
  getCortado = () => false,
  getQueimada = () => false,
  getVariedade = () => 'media',
}) {
  const g = grupo('Canavial');
  const OBJ = new THREE.Object3D();
  const EUL = new THREE.Euler();
  const VEC = new THREE.Vector3();

  for (let p = 0; p < parcelas; p++) {
    const pg = grupo(`Talhão ${p + 1}`, `talhao:${p}`);
    pg.position.set(-6 + p * 6, 0, -1);
    pg.add(canteiroSolo(5.2, 6.2, { sulcos: 6, corSolo: 0x5c3e26 }));

    const N = 72;
    const hBase = 2.32;
    const gomos = gomosCampoCana;
    const corPlanta = new THREE.Color();
    const colmosInst = new THREE.InstancedMesh(perfilColmoCampo(hBase), material('colmo'), N);
    const nosInst = new THREE.InstancedMesh(NO_CAMPO, material('ceraCana'), N * (gomos - 1));
    const folhasInst = new THREE.InstancedMesh(GEO_FOLHA, material('folhaLonga'), N * 4);
    const tocosInst = new THREE.InstancedMesh(TOCO_CAMPO, material('colmo', undefined, 0xcab874), N);
    colmosInst.userData.matKey = 'colmo';
    nosInst.userData.matKey = 'ceraCana';
    folhasInst.userData.matKey = 'folhaLonga';
    tocosInst.userData.matKey = 'colmo';
    tocosInst.userData.cor = 0xcab874;

    const dadosColmos = [];
    for (let i = 0; i < N; i++) {
      const fila = Math.floor(i / 12);
      const col = i % 12;
      const x = -2.2 + col * 0.4 + Math.sin(i * 5.3 + p) * 0.075;
      const z = -6.2*.42 + fila*(6.2*.84)/5 + Math.cos(i*3.7+p)*.086;
      const hF = .80 + ((i*17+p*7)%12)*.029 + Math.sin(col*.77+fila*1.51+p)*.065;
      const cor=.76+((i*17+p*3)%29)*.009;
      corPlanta.setRGB(cor*(.93+(i%4)*.033),cor,cor*(.83+(i%5)*.042));
      colmosInst.setColorAt(i,corPlanta);
      tocosInst.setColorAt(i,corPlanta);
      for(let f=0;f<4;f++) folhasInst.setColorAt(i*4+f,corPlanta);
      const inclX = Math.sin(i * 2.1 + p) * 0.065;
      const inclZ = Math.cos(i * 1.9 + p) * 0.065;
      const yaw = (i * 0.7) % TAU;
      dadosColmos.push({ x, z, hF, inclX, inclZ, yaw });

      OBJ.position.set(x, .168, z);
      OBJ.rotation.set(0, 0, 0);
      OBJ.scale.set(1, 1, 1);
      OBJ.updateMatrix();
      tocosInst.setMatrixAt(i, OBJ.matrix);
    }

    const posicionarTalhao = (t) => {
      const baseY = .068;
      let ni = 0, fi = 0;
      for (let i = 0; i < N; i++) {
        const { x, z, hF, inclX, inclZ, yaw } = dadosColmos[i];
        const sw = vento(t, x * 0.65 + z * 0.55 + p * 1.4, 0.035);
        const rx = inclX + sw * 0.55;
        const rz = inclZ + sw;
        EUL.set(rx, yaw, rz, 'XYZ');

        // Centro do colmo posicionado via rotação exata a partir da base (x, 0.06, z)!
        VEC.set(0, (hBase * hF) / 2, 0).applyEuler(EUL);
        OBJ.position.set(x + VEC.x, baseY + VEC.y, z + VEC.z);
        OBJ.rotation.copy(EUL);
        OBJ.scale.set(1, hF, 1);
        OBJ.updateMatrix();
        colmosInst.setMatrixAt(i, OBJ.matrix);

        // 5 anéis cerosos EXATAMENTE alinhados ao eixo inclinado de cada colmo (zero anéis fora do colmo!)
        for (let k = 1; k < gomos; k++) {
          const yLoc = hBase*k/gomos*hF;
          VEC.set(0, yLoc, 0).applyEuler(EUL);
          OBJ.position.set(x + VEC.x, baseY + VEC.y, z + VEC.z);
          OBJ.rotation.copy(EUL);
          const raio = (.039 - .010*k/gomos)/.035;
          OBJ.scale.set(raio,.86,raio);
          OBJ.updateMatrix();
          nosInst.setMatrixAt(ni++, OBJ.matrix);
        }

        // 4 folhas arqueadas nascendo EXATAMENTE do topo real do colmo inclinado!
        for (let k = 0; k < 4; k++) {
          const yLoc = (hBase - 0.04 - k * 0.11) * hF;
          VEC.set(0, yLoc, 0).applyEuler(EUL);
          OBJ.position.set(x + VEC.x, baseY + VEC.y, z + VEC.z);
          OBJ.rotation.set(-0.22 - (k % 2) * 0.14 + sw * 0.8, (k / 4) * TAU + i * 1.3, 0);
          const escala=.79+(k===0?.18:0)+((i*7+k*13)%11)*.029;
          OBJ.scale.set(escala*1.18,escala,escala);
          OBJ.updateMatrix();
          folhasInst.setMatrixAt(fi++, OBJ.matrix);
        }
      }
      colmosInst.instanceMatrix.needsUpdate = true;
      nosInst.instanceMatrix.needsUpdate = true;
      folhasInst.instanceMatrix.needsUpdate = true;
    };
    posicionarTalhao(0);
    pg.add(colmosInst, nosInst, folhasInst, tocosInst);

    const r = rotulo(`Talhão ${p + 1}`, { escala: 0.36 });
    r.position.set(0, 3.45, 0);
    pg.add(r);

    let tAnt = -1;
    aoAtualizar(pg, (anim) => {
      const t = anim?.t ?? 0;
      const m = getMaturacao(p);
      const corte = getCortado(p);
      const q = getQueimada(p);
      const pal = paletaCana(getVariedade());
      const cc = q ? 0x241f1c : lerpCor(pal.jovem, pal.maduroA, m);
      const cf = q ? 0x1e1a18 : lerpCor(pal.folhaJovem, pal.folhaMadura, m);
      const cn = q ? 0x3b3530 : pal.no;
      colmosInst.visible = nosInst.visible = !corte;
      folhasInst.visible = !corte && !q;
      tocosInst.visible = corte;
      colmosInst.material = material('colmo', undefined, cc); colmosInst.userData.cor = cc;
      folhasInst.material = material('folhaLonga', undefined, cf); folhasInst.userData.cor = cf;
      nosInst.material = material('ceraCana', undefined, cn); nosInst.userData.cor = cn;

      if (!corte && Math.abs(t - tAnt) > 0.032) {
        tAnt = t;
        posicionarTalhao(t);
      }
    });

    clicavel(pg, `talhao:${p}`, null, `Talhão ${p + 1}`);
    g.add(pg);
  }

  // Viveiro didático frontal exibindo as 4 fases fenológicas da cana (Muda → Perfilhamento → Crescimento → Maturação)
  const viv = grupo('Viveiro de fases fenológicas');
  viv.position.set(0, 0, 3.55);
  viv.add(canteiroSolo(6.4, 1.35, { sulcos: 2, corSolo: 0x563921, estacas: false }));
  const fases = [
    ['Muda (tolete)', 0.14],
    ['Perfilhamento', 0.36],
    ['Crescimento', 0.65],
    ['Maturação', 0.96],
  ];
  fases.forEach(([tit, val], idx) => {
    const pl = plantaCana({ getFase: () => val, getVariedade, getPendao: () => idx === 3, nome: tit });
    pl.scale.setScalar(0.68);
    pl.position.set(-2.25 + idx * 1.5, 0.04, 0);
    viv.add(pl);
    const rr = rotulo(tit, { escala: 0.17 });
    rr.position.set(-2.25 + idx * 1.5, 0.65 + val * 1.45, 0.35);
    viv.add(rr);
  });
  g.add(viv);

  return g;
}
