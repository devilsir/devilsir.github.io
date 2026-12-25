// Apiário (colmeias Langstroth + abelhas com asas batendo + prado melífero de 4 espécies)
// e Zimbral (Juniperus communis: arquitetura conífera ramificada com ramos aciculares 3D, bagas presas
// diretamente nos galhos sem flutuar, muda juvenil diferenciada e 3 variedades de cor).
import * as THREE from '../../../vendor/three.module.js';
import { malha, material } from '../../render/temas.js';
import { BRISA } from '../../render/refino.js';
import { Lote, acaso, entre, geoHaste, suave } from './lotes_botanicos.js';
import { grupo, aoAtualizar, clicavel, caixa, cilindro, esfera, rotulo, V } from '../../render/kit.js';
import { lerpCor, vento, geoFolhaOval3D, geoPetalaCurva, torraoSolo } from './comum.js';

const TAU = Math.PI * 2;
const OBJ = new THREE.Object3D();

// Silhuetas diferentes em quatro lotes, sem uma malha para cada flor.
function corolaPrado(tipo) {
  const pos=[],uv=[],idx=[];
  if(tipo===2){
    for(let camada=0;camada<5;camada++){
      const y=-.018+camada*.032, r=.030-camada*.0037,start=pos.length/3;
      for(let i=0;i<6;i++){
        const a=i*TAU/6+camada*.36,b=a+.21;
        pos.push(Math.cos(a)*r*.58,y,Math.sin(a)*r*.58,
          Math.cos(b)*r,y+.024,Math.sin(b)*r,
          Math.cos(a+.53)*r*.53,y+.008,Math.sin(a+.53)*r*.53);
        uv.push(0,0,.5,1,1,0);idx.push(start+i*3,start+i*3+1,start+i*3+2);
      }
    }
  }else{
    const n=[11,14,6,5][tipo], R=[.078,.102,.063,.077][tipo];
    for(let i=0;i<n;i++){
      const a=i*TAU/n, dx=Math.cos(a),dz=Math.sin(a), base=pos.length/3;
      const w=tipo===1?.015:tipo===3?.020:.012;
      pos.push(dx*.013,0,dz*.013, dx*R*.57+dz*w,.009,dz*R*.57-dx*w,
        dx*R,.005+tipo*.004,dz*R, dx*R*.58-dz*w,.014,dz*R*.58+dx*w);
      uv.push(.5,0,0,.55,.5,1,1,.55);idx.push(base,base+1,base+2,base,base+2,base+3);
    }
  }
  const out=new THREE.BufferGeometry();
  out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  out.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  out.setIndex(idx);out.computeVertexNormals();
  return out;
}
const COROLAS_PRADO=[0,1,2,3].map(corolaPrado);

const GEO_FOLHA_FLOR = geoFolhaOval3D(0.036, 0.135, 0.025, 6);
const GEO_FOLHA_LAR = geoFolhaOval3D(0.044, 0.125, 0.022, 6);
const GEO_FOLHA_ESTREITA = geoFolhaOval3D(0.015, 0.11, 0.014, 5);
const GEO_PETALA_CAM = geoPetalaCurva(0.018, 0.088, 0.01, 6);
const GEO_PETALA_GIR = geoPetalaCurva(0.025, 0.115, 0.014, 6);
const GEO_PETALA_LAR = geoPetalaCurva(0.026, 0.072, 0.014, 6);
const GEO_SEPALA = geoPetalaCurva(0.012, 0.048, 0.008, 4);

const PALETAS_ZIMBRO = {
  comum: { interno: 0x265239, externo: 0x3f7b52, muda: 0x569a52, bagaVerde: 0x6ca854, bagaMadura: 0x26345c },
  alpino: { interno: 0x2a5458, externo: 0x568e96, muda: 0x6ca8aa, bagaVerde: 0x72b098, bagaMadura: 0x1e2c52 },
  dourado: { interno: 0x356434, externo: 0x8fb038, muda: 0xa4c442, bagaVerde: 0x84b648, bagaMadura: 0x2c3658 },
};

/** Abelhas operárias listradas (amarelo/preto com cabeça, antenas e asas translúcidas batendo rapidamente!). */
function enxameAbelhas({ getFlorada, n = 18 }) {
  const g = grupo('Abelhas');
  const abelhas = [];
  for (let i = 0; i < n; i++) {
    const ab = new THREE.Group();
    const corpo = malha(new THREE.SphereGeometry(0.021, 8, 6), 'pinturaAmarela', 0xf0be26);
    corpo.scale.set(0.78, 0.72, 1.55);
    ab.add(corpo);
    for (const dz of [-0.012, 0.008]) {
      const faixa = malha(new THREE.CylinderGeometry(0.0165, 0.0165, 0.009, 8), 'plasticoEscuro');
      faixa.rotation.x = Math.PI / 2;
      faixa.position.z = dz;
      ab.add(faixa);
    }
    const cab = esfera(0.012, 'plasticoEscuro', 0x16191f);
    cab.position.z = 0.032;
    ab.add(cab);

    const asas = [];
    for (const sx of [-1, 1]) {
      const pivAsa = new THREE.Group();
      pivAsa.position.set(sx * 0.008, 0.013, 0.004);
      ab.add(pivAsa);
      const asa = malha(new THREE.SphereGeometry(0.015, 6, 4), 'vidro', 0xffffff);
      asa.scale.set(1.55, 0.1, 0.72);
      asa.position.set(sx * 0.016, 0, -0.002);
      pivAsa.add(asa);
      asas.push({ piv: pivAsa, sx });
    }
    g.add(ab);
    abelhas.push({ ab, asas, fase: i * 1.37, r: 0.36 + (i % 5) * 0.15, h: 0.44 + (i % 4) * 0.22, vel: 1.35 + (i % 3) * 0.45 });
  }
  aoAtualizar(g, (anim) => {
    const on = !!getFlorada();
    const t = anim?.t ?? 0;
    abelhas.forEach(({ ab, asas, fase, r, h, vel }, i) => {
      ab.visible = on || i < 4;
      const spd = on ? vel : 0.28;
      const a = fase + t * spd;
      const x = Math.cos(a) * r;
      const z = 0.28 + Math.sin(a * 1.2) * r * 0.85;
      const y = h + Math.sin(t * 4.2 + fase) * 0.12;
      ab.position.set(x, y, z);
      ab.rotation.y = -a + Math.PI / 2;
      const flap = Math.sin(t * 52 + fase * 3) * 0.68;
      for (const { piv, sx } of asas) piv.rotation.z = sx * (0.28 + flap);
    });
  });
  return g;
}

/** Colmeia Langstroth detalhada: cavalete, assoalho com alvado, ninho, melgueiras com quadros de favo internos e tampa metálica. */
export function colmeiaLangstroth({ getFlorada = () => true, getMelgueiraCheia = () => false, nome = 'Colmeia Langstroth' } = {}) {
  const g = grupo(nome, 'apiario');

  for (const x of [-0.24, 0.24]) for (const z of [-0.21, 0.21]) {
    const pe = caixa(0.055, 0.32, 0.055, 'madeira');
    pe.position.set(x, 0.16, z);
    g.add(pe);
  }
  const trav = caixa(0.56, 0.04, 0.5, 'madeira');
  trav.position.y = 0.31;
  g.add(trav);

  const fundo = caixa(0.58, 0.045, 0.64, 'madeiraClara');
  fundo.position.set(0, 0.35, 0.06);
  g.add(fundo);
  const fenda = caixa(0.36, 0.025, 0.04, 'plasticoEscuro');
  fenda.position.set(0, 0.38, 0.27);
  g.add(fenda);

  const ninho = caixa(0.56, 0.32, 0.52, 'pinturaAmarela', 0xebd384);
  ninho.position.y = 0.54;
  ninho.userData.casca = true;
  g.add(ninho);
  for (const sx of [-1, 1]) {
    const alca = caixa(0.025, 0.045, 0.16, 'madeira');
    alca.position.set(sx * 0.285, 0.62, 0);
    g.add(alca);
  }

  const melg1 = caixa(0.56, 0.18, 0.52, 'madeiraClara');
  melg1.position.y = 0.795;
  melg1.userData.casca = true;
  g.add(melg1);

  const favos = new THREE.Group();
  favos.position.y = 0.795;
  for (let q = -3; q <= 3; q++) {
    const qdr = caixa(0.032, 0.15, 0.44, 'mel', 0xe5a424);
    qdr.position.x = q * 0.068;
    favos.add(qdr);
    const barra = caixa(0.036, 0.016, 0.48, 'madeira');
    barra.position.set(q * 0.068, 0.078, 0);
    favos.add(barra);
  }
  g.add(favos);

  const melg2 = new THREE.Group();
  const cx2 = caixa(0.56, 0.18, 0.52, 'pinturaAmarela', 0xf2de98);
  cx2.userData.casca = true;
  melg2.add(cx2);
  for (let q = -3; q <= 3; q++) {
    const qdr = caixa(0.032, 0.15, 0.44, 'mel', 0xf0b830);
    qdr.position.x = q * 0.068;
    melg2.add(qdr);
  }
  melg2.position.y = 0.98;
  g.add(melg2);

  const tampa = new THREE.Group();
  const bordaT = caixa(0.62, 0.06, 0.58, 'inox');
  const topoT = caixa(0.63, 0.02, 0.59, 'inoxEscuro');
  topoT.position.y = 0.032;
  tampa.add(bordaT, topoT);
  g.add(tampa);

  g.add(enxameAbelhas({ getFlorada, n: 18 }));

  aoAtualizar(g, () => {
    const cheia = !!getMelgueiraCheia();
    melg2.visible = cheia;
    tampa.position.y = cheia ? 1.1 : 0.915;
  });
  return g;
}

/** Cria uma corola com cálice verde + pétalas articuladas EXATAMENTE pela base (0, 0, 0) para abrir como botão real! */
function criarCorolaRadial({ nPetalas, geoPetala, corPetala, rMiolo, corMiolo, dupla = false, estames = false }) {
  const g = new THREE.Group();
  // Receptáculo / cálice verde na base da flor
  const rec = cilindro(rMiolo * 0.95, 0.011, 0.026, 'folha', 0x3b8434, 12);
  rec.position.y = -0.012;
  g.add(rec);
  const sepalas = [];
  for (let s = 0; s < 6; s++) {
    const spPiv = new THREE.Group();
    const a = (s / 6) * TAU;
    spPiv.position.set(Math.cos(a) * rMiolo * 0.65, -0.008, Math.sin(a) * rMiolo * 0.65);
    spPiv.rotation.y = -a + Math.PI / 2;
    const sp = malha(GEO_SEPALA, 'folha', 0x357a30);
    spPiv.add(sp);
    g.add(spPiv);
    sepalas.push(spPiv);
  }

  // Miolo / disco de pólen central
  const miolo = esfera(rMiolo, 'pinturaAmarela', corMiolo);
  miolo.scale.set(1, 0.52, 1);
  miolo.position.y = 0.006;
  g.add(miolo);

  if (estames) {
    for (let e = 0; e < 8; e++) {
      const a = (e / 8) * TAU;
      const fil = cilindro(0.0018, 0.0018, 0.026, 'papel', 0xfefce8, 5);
      fil.position.set(Math.cos(a) * rMiolo * 0.58, 0.018, Math.sin(a) * rMiolo * 0.58);
      fil.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
      g.add(fil);
      const ant = esfera(0.0048, 'pinturaAmarela', 0xf59e0b);
      ant.position.set(Math.cos(a) * rMiolo * 0.68, 0.031, Math.sin(a) * rMiolo * 0.68);
      g.add(ant);
    }
  }

  // Pétalas articuladas na borda do receptáculo (giram em torno da base real ao desabrochar!)
  const pivPetalas = [];
  const camadas = dupla ? [0, 1] : [0];
  for (const cam of camadas) {
    const n = dupla && cam === 1 ? nPetalas : nPetalas;
    for (let p = 0; p < n; p++) {
      const a = (p / n) * TAU + (cam ? Math.PI / n : 0);
      const piv = new THREE.Group();
      piv.position.set(Math.cos(a) * rMiolo * (cam ? 0.72 : 0.85), cam ? 0.005 : 0.0, Math.sin(a) * rMiolo * (cam ? 0.72 : 0.85));
      piv.rotation.y = -a + Math.PI / 2;
      const pt = malha(geoPetala, 'flor', cam ? lerpCor(corPetala, 0xfbbf24, 0.22) : corPetala);
      if (cam) pt.scale.setScalar(0.86);
      piv.add(pt);
      g.add(piv);
      pivPetalas.push({ piv, cam });
    }
  }
  g.userData.pivPetalas = pivPetalas;
  g.userData.sepalas = sepalas;
  return g;
}

/** Cria espiga floral verticilada de Lavanda / Alecrim-do-campo (flores presas diretamente ao eixo!). */
function criarEspigaLavanda() {
  const g = new THREE.Group();
  const eixo = cilindro(0.004, 0.007, 0.18, 'folha', 0x5c8b68, 6);
  eixo.position.y = 0.08;
  g.add(eixo);
  const floretes = [];
  for (let tier = 0; tier < 6; tier++) {
    const y = 0.015 + tier * 0.028;
    const n = tier === 5 ? 4 : 7;
    const sc = 1 - tier * 0.09;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + tier * 0.5;
      const f = esfera(0.014 * sc, 'flor', tier % 2 === 0 ? 0x8b5cf6 : 0xa78bfa);
      f.scale.set(0.8, 1.3, 0.8);
      f.position.set(Math.cos(a) * 0.016 * sc, y, Math.sin(a) * 0.016 * sc);
      g.add(f);
      floretes.push({ f, tier });
    }
  }
  g.userData.floretes = floretes;
  return g;
}

/** Planta melífera individual com 4 espécies (Camomila, Girassol, Lavanda, Flor de Laranjeira),
 *  folhas em pecíolos ancorados no caule curvo, cálice verde, abertura real do botão e balanço ao vento! */
export function florCampo({
  getCrescimento = () => 1,
  getEspecie = () => 'camomila',
  getVento = () => 1,
  corPetala = null,
  nome = 'Flor melífera',
} = {}) {
  const g = grupo(nome);
  g.add(torraoSolo({ raio: 0.16, alt: 0.045, corSolo: 0x5a3e28, comRaizes: false }));

  // Pivô principal no solo para balanço suave da planta inteira
  const hastePiv = new THREE.Group();
  hastePiv.position.y = 0.04;
  g.add(hastePiv);

  const crvCaule = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.012, 0.15, 0.008), V(-0.008, 0.3, -0.006), V(0, 0.42, 0)]);
  const caule = malha(new THREE.TubeGeometry(crvCaule, 12, 0.0095, 8, false), 'folha', 0x3b8634);
  hastePiv.add(caule);

  // 4 folhas 3D ancoradas DIRETAMENTE no caule curvo (ZERO folhas flutuando!)
  const folhas = [];
  for (let i = 0; i < 4; i++) {
    const u = 0.18 + i * 0.18;
    const pt = crvCaule.getPoint(u);
    const fg = new THREE.Group();
    fg.position.copy(pt);
    fg.rotation.y = (i * 2.15) % TAU;
    const fl = malha(GEO_FOLHA_FLOR, 'folha', i < 2 ? 0x388432 : 0x4b9a3c);
    fl.rotation.x = 0.15 - (i % 2) * 0.12;
    fg.add(fl);
    hastePiv.add(fg);
    folhas.push({ fg, u });
  }

  // 4 cabeças florais específicas ancoradas exatamente no topo do caule (y = 0.42)
  const cab = new THREE.Group();
  cab.position.y = 0.42;
  hastePiv.add(cab);

  const corolas = {
    camomila: criarCorolaRadial({ nPetalas: 12, geoPetala: GEO_PETALA_CAM, corPetala: corPetala ?? 0xfcfbf4, rMiolo: 0.032, corMiolo: 0xeab308 }),
    girassol: criarCorolaRadial({ nPetalas: 14, geoPetala: GEO_PETALA_GIR, corPetala: corPetala ?? 0xf5c418, rMiolo: 0.048, corMiolo: 0x4a2c12, dupla: true }),
    lavanda: criarEspigaLavanda(),
    laranjeira: criarCorolaRadial({ nPetalas: 5, geoPetala: GEO_PETALA_LAR, corPetala: corPetala ?? 0xffffff, rMiolo: 0.022, corMiolo: 0x84cc16, estames: true }),
  };
  corolas.girassol.rotation.x = 0.35; // girassol inclinado suavemente para o sol!
  corolas.camomila.rotation.x = 0.14;
  corolas.laranjeira.rotation.x = 0.18;
  cab.add(corolas.camomila, corolas.girassol, corolas.lavanda, corolas.laranjeira);

  aoAtualizar(g, (anim) => {
    const t = anim?.t ?? 0;
    const cr = Math.max(0.08, Math.min(1, getCrescimento()));
    const esp = corolas[getEspecie()] ? getEspecie() : 'camomila';
    const ampV = Math.max(0, getVento());

    const h = 0.24 + 0.76 * cr;
    hastePiv.rotation.z = vento(t, 0.5, 0.075 * ampV * h);
    hastePiv.rotation.x = vento(t, 1.8, 0.045 * ampV * h);
    caule.scale.set(1, h, 1);

    const corFolha = esp === 'lavanda' ? 0x628c74 : esp === 'laranjeira' ? 0x286e30 : 0x3b8834;
    const matF = material('folha', undefined, corFolha);
    caule.material = matF;
    folhas.forEach(({ fg, u }, idx) => {
      const pt = crvCaule.getPoint(u);
      fg.position.set(pt.x, pt.y * h, pt.z);
      const scF = Math.min(1, cr * 1.45) * (esp === 'lavanda' ? 0.72 : 1.0);
      fg.scale.set(esp === 'lavanda' ? scF * 0.45 : scF, scF, scF);
      fg.children[0].material = matF;
      fg.children[0].rotation.x = 0.15 + vento(t, idx * 1.3, 0.06 * ampV);
    });

    cab.visible = cr > 0.32;
    cab.position.y = 0.42 * h;
    const aberto = Math.max(0, Math.min(1, (cr - 0.38) / 0.58));
    cab.scale.setScalar(0.32 + 0.72 * aberto);

    for (const [k, obj] of Object.entries(corolas)) {
      obj.visible = k === esp;
      if (k !== esp) continue;
      if (obj.userData.pivPetalas) {
        // Desabrochar real: botão fechado (-1.35 rad erguido em taça) → aberto plano (+0.08 rad)!
        const angAbertura = -1.32 * (1 - aberto) + 0.08 * aberto;
        obj.userData.pivPetalas.forEach(({ piv, cam }) => {
          piv.rotation.x = angAbertura - cam * 0.16;
        });
        obj.userData.sepalas.forEach((sp) => {
          sp.rotation.x = -0.85 * (1 - aberto) + 0.35 * aberto;
        });
      } else if (obj.userData.floretes) {
        obj.userData.floretes.forEach(({ f, tier }) => {
          const flProg = Math.max(0.2, Math.min(1, (aberto * 1.35 - tier * 0.12)));
          f.scale.set(0.8 * flProg, 1.3 * flProg, 0.8 * flProg);
        });
      }
    }
  });
  return g;
}

/** Apiário completo: 4 colmeias Langstroth em semi-arco + prado melífero diversificado (4 espécies com brisa!). */
export function apiario({ getFlorada = () => true, getMelgueiraCheia = () => false } = {}) {
  const g = grupo('Apiário', 'apiario');
  for (let i = 0; i < 4; i++) {
    const h = colmeiaLangstroth({ getFlorada, getMelgueiraCheia, nome: `Colmeia ${i + 1}` });
    h.position.set(-3.1 + i * 2.05, 0, -1.1 + Math.abs(i - 1.5) * 0.25);
    h.rotation.y = (1.5 - i) * 0.14;
    g.add(h);
  }

  // Prado melífero com 112 flores ancoradas aos caules + 8 flores-destaque detalhadas das 4 espécies!
  const cores = [0xfcfbf4, 0xf5c418, 0x9b6cf6, 0xfff1dc];
  const N = 112;
  const caules = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.009, 0.34, 6), material('folha'), N);
  const folhas = new THREE.InstancedMesh(GEO_FOLHA_ESTREITA, material('folha'), N * 2);
  const floresPorCor = cores.map((c,idx) => {
    const im = new THREE.InstancedMesh(COROLAS_PRADO[idx], material('flor', undefined, c), N / 4);
    im.userData.matKey = 'flor';
    im.userData.cor = c;
    return im;
  });
  const miolos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.024, 7, 5), material('flor', undefined, 0xffffff), N);
  const corMiolo=new THREE.Color();
  const centros=[0xe3ab2f,0x694122,0x684e9b,0xe5bd60];
  caules.userData.matKey = 'folha';
  folhas.userData.matKey = 'folha';
  miolos.userData.matKey = 'flor';
  miolos.userData.cor = 0xffffff;

  const idxCor = [0, 0, 0, 0];
  let fi = 0;
  for (let i = 0; i < N; i++) {
    const x = -5.6 + (i % 16) * 0.74 + Math.sin(i * 4.3) * 0.22;
    const z = 0.85 + Math.floor(i / 16) * 0.52 + Math.cos(i * 2.7) * 0.16;
    const hF = 0.72 + ((i * 19) % 10) * 0.055;
    const topoY = 0.34 * hF;

    OBJ.position.set(x, topoY / 2, z);
    OBJ.rotation.set(0, i, 0);
    OBJ.scale.set(1, hF, 1);
    OBJ.updateMatrix();
    caules.setMatrixAt(i, OBJ.matrix);

    for (let lf = 0; lf < 2; lf++) {
      OBJ.position.set(x, topoY * (0.28 + lf * 0.2), z);
      OBJ.rotation.set(0.22, i * 1.4 + lf * Math.PI, 0);
      OBJ.scale.setScalar(0.95);
      OBJ.updateMatrix();
      folhas.setMatrixAt(fi++, OBJ.matrix);
    }

    const ci = i % 4;
    OBJ.position.set(x, topoY, z);
    OBJ.rotation.set(0.14, i * 0.9, 0);
    OBJ.scale.setScalar(0.82 + (i % 3) * 0.16);
    OBJ.updateMatrix();
    floresPorCor[ci].setMatrixAt(idxCor[ci]++, OBJ.matrix);

    OBJ.position.set(x, topoY + 0.012, z);
    const diam=[.92,1.46,.45,.63][ci]*(.82+(i%3)*.16);
    OBJ.scale.set(diam,ci===2?.96:.65,diam);
    OBJ.updateMatrix();
    miolos.setMatrixAt(i, OBJ.matrix);
    miolos.setColorAt(i,corMiolo.setHex(centros[ci]));
  }
  g.add(caules, folhas, miolos, ...floresPorCor);
  aoAtualizar(g,()=>{
    const aberto=!!getFlorada();
    for(const corola of floresPorCor) corola.visible=aberto;
    miolos.visible=aberto;
  });

  // 8 flores heroicas detalhadas em primeiro plano (2 de cada espécie: Camomila, Girassol, Lavanda, Laranjeira)
  const especiesHero = ['camomila', 'girassol', 'lavanda', 'laranjeira'];
  for (let k = 0; k < 8; k++) {
    const fh = florCampo({ getCrescimento: () => getFlorada() ? 0.95 : 0.49, getEspecie: () => especiesHero[k % 4] });
    fh.scale.setScalar(1.15);
    fh.position.set(-4.2 + k * 1.2, 0, 2.35 + (k % 2) * 0.45);
    g.add(fh);
  }

  const r = rotulo('Apiário Langstroth (origem do mel)', { escala: 0.38 });
  r.position.set(0, 2.2, -1);
  g.add(r);
  clicavel(g, 'apiario', null, 'Apiário');
  return g;
}

/** Raminho de zimbro: agulhas finas em verticilos de três, em volta do eixo +z. Comprimento 1. */
function geoAgulhas(verticilos = 9, w = .014) {
  const pos = [], uv = [], idx = [];
  for (let v = 0; v < verticilos; v++) for (let k = 0; k < 3; k++) {
    const z0 = v / verticilos * .86, a = k / 3 * TAU + v * 1.05, c = Math.cos(a), s = Math.sin(a), l = .26 * (1 - v / verticilos * .45), i = pos.length / 3;
    pos.push(-s * w, c * w, z0, s * w, -c * w, z0, c * l * .82, s * l * .82, z0 + l * .72, c * l * .3, s * l * .3, z0 + l * .1); uv.push(0, 0, 1, 0, .5, 1, .5, .4); idx.push(i, 1 + i, 2 + i, i, 2 + i, 3 + i, 1 + i, 3 + i, 2 + i);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const AGULHAS = geoAgulhas(9), AGULHAS_LEVE = geoAgulhas(7, .034), HASTE_Z = geoHaste(6, .8), GALBULA = new THREE.SphereGeometry(1, 12, 9);

/** Zimbro (Juniperus communis): arbusto denso de ramos ascendentes, agulhas em verticilos de três e gálbulas azuis com pruína. */
export function arbustoZimbro({
  getCrescimento = () => 1, getColhido = () => false, getVariedade = () => 'comum', getVento = () => 1, detalhe = 'perto', nome = 'Zimbro (Juniperus communis)',
} = {}) {
  const g = grupo(nome), op = { raio: [0, .8, 0, 1.5] }, perto = detalhe === 'perto', ramosN = perto ? 15 : 14, subs = perto ? 13 : 11;
  g.add(torraoSolo({ raio: .42, alt: .075, corSolo: 0x5c4734, comRaizes: true }));
  const corpo = new THREE.Group(); corpo.position.y = .06; g.add(corpo);
  // Volume que só o ponteiro enxerga: clicar em qualquer ponto da folhagem vale como clicar no arbusto.
  const toque = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ visible: false })); toque.name = 'Área de toque'; corpo.add(toque);
  const lenho = new Lote(corpo, 'Ramos do zimbro', HASTE_Z, 'casca', ramosN * (subs + 6) + 20, { cor: 0x7d5f48, ...op }), agulhas = new Lote(corpo, 'Agulhas', perto ? AGULHAS : AGULHAS_LEVE, 'folha', ramosN * subs * 3 + 30, op), bagas = new Lote(corpo, 'Gálbulas', GALBULA, 'zimbro', ramosN * subs, op), lotes = [lenho, agulhas, bagas];
  const a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), d3 = new THREE.Vector3(), t3 = new THREE.Vector3(), cor = new THREE.Color(), cor2 = new THREE.Color();
  let marca = '';
  const refazer = (cr, vari, col) => {
    lotes.forEach((l) => l.limpar());
    const p = PALETAS_ZIMBRO[vari] ?? PALETAS_ZIMBRO.comum, adulto = suave(cr, .18, .95), n = Math.round(3 + (ramosN - 3) * adulto), H = .34 + 1.12 * adulto;
    toque.position.y = H * .5; toque.scale.set(H * .6, H * .56, H * .6);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, abre = i ? .16 + .42 * Math.sqrt(i / ramosN) : 0, alt = H * (1 - .34 * (i / ramosN)) * entre(i, 71, .9, 1.08), pt = (u, d) => d.set(Math.cos(a) * abre * H * (u ** .8) * .92, u * alt, Math.sin(a) * abre * H * (u ** .8) * .92);
      const antes = pt(0, V(0, 0, 0)), q = V(0, 0, 0);
      for (let k = 1; k <= 5; k++) { pt(k / 5, q); lenho.haste(antes, q, (i ? .015 : .026) * (.35 + .65 * adulto) * (1.12 - k * .17), 0xffffff, .8 + k * .05); antes.copy(q); }
      for (let j = 0; j < subs; j++) {
        const u = .14 + j / subs * .88, id = i * 40 + j, af = j * 2.39996 + i, l = (.24 - u * .1) * (.45 + .6 * adulto) * entre(id, 72, .85, 1.2); pt(Math.min(1, u), a3); d3.set(Math.cos(af), .72 + u * .5, Math.sin(af)).addScaledVector(t3.set(Math.cos(a), 0, Math.sin(a)), .55).normalize(); b3.copy(a3).addScaledVector(d3, l); lenho.haste(a3, b3, .0042, 0xffffff, .9); const no = a3.clone(), eixo = d3.clone(), ponta = b3.clone();
        for (let r = 0; r < 3; r++) { const w = r === 0 ? 0 : (r === 1 ? 1 : -1), base = r === 0 ? a3.copy(no).lerp(ponta, .35) : a3.copy(no).lerp(ponta, .3 + r * .22); t3.copy(eixo); t3.x += w * Math.sin(af) * .85; t3.z -= w * Math.cos(af) * .85; t3.y += .1; cor.setHex(p.interno).lerp(cor2.setHex(p.externo), Math.min(1, .25 + u * .55 + (r === 0 ? .25 : 0) + acaso(id + r, 73) * .2)); agulhas.folha(base, t3, d3.set(-eixo.x, 1, -eixo.z), l * (r === 0 ? 1.12 : .8), cor, .72 + u * .3 + acaso(id + r, 74) * .14); }
        if (cr > .58 && acaso(id, 75) > .34) { const madura = cr > .78 && acaso(id, 76) > .3; if (!(madura && col)) { b3.copy(no).lerp(ponta, entre(id, 77, .35, .75)); const k = (madura ? .0165 : .0125) * entre(id, 78, .88, 1.14); b3.y -= k * .8; bagas.por(b3.x + Math.cos(af + 1) * .012, b3.y, b3.z + Math.sin(af + 1) * .012, 0, id, 0, k, k, k, madura ? (acaso(id, 79) > .5 ? 0x5a688f : 0x44507c) : 0x9ec07a); } }
      }
      pt(1, a3); pt(.86, b3); agulhas.folha(b3, d3.subVectors(a3, b3).normalize(), CIMA_Z, .3 * (.5 + .5 * adulto), p.externo, 1.08);
    }
    lotes.forEach((l) => l.fechar());
  };
  aoAtualizar(g, () => {
    const cr = Math.max(.15, Math.min(1, getCrescimento())), nova = [Math.round(cr * 80), getVariedade(), !!getColhido()];
    BRISA.value = Math.max(0, getVento());
    if (nova.join() !== marca) { marca = nova.join(); refazer(cr, nova[1], nova[2]); }
  });
  return g;
}
const CIMA_Z = new THREE.Vector3(.2, 1, .1);

/** Zimbral: 6 arbustos adultos variados de Juniperus communis + 3 mudas em diferentes fases à frente! */
export function zimbral({ getColhido }) {
  const g = grupo('Zimbro', 'zimbro');
  const vars = ['comum', 'alpino', 'comum', 'dourado', 'comum', 'alpino'];
  for (let i = 0; i < 6; i++) {
    const a = arbustoZimbro({ getCrescimento: () => 0.9 + (i % 3) * 0.05, getColhido, getVariedade: () => vars[i], nome: `Zimbro ${i + 1}`, detalhe: 'longe' });
    a.position.set(-4.1 + (i % 3) * 4.1, 0, -1.6 + Math.floor(i / 3) * 3.1);
    a.rotation.y = i * 1.1;
    g.add(a);
  }
  // 3 mudas jovens demonstrativas à frente (muda inicial → ramificando → jovem com bagas verdes)
  const mudas = [
    ['Muda jovem', 0.22, 'comum'],
    ['Arbusto jovem', 0.48, 'alpino'],
    ['1º ano (bagas verdes)', 0.68, 'dourado'],
  ];
  mudas.forEach(([tit, f, v], j) => {
    const muda = arbustoZimbro({ getCrescimento: () => f, getColhido: () => true, getVariedade: () => v, nome: tit, detalhe: 'longe' });
    muda.position.set(-2.6 + j * 2.6, 0, 2.7);
    g.add(muda);
  });
  const r = rotulo('Zimbral (Juniperus communis)', { escala: 0.38 });
  r.position.set(0, 2.35, -1.6);
  g.add(r);
  clicavel(g, 'zimbro', null, 'Zimbro');
  return g;
}
