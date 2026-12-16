// Espécies botânicas adicionais da produção de bebidas (com mudas, fases fenológicas, variedades e balanço ao vento):
// 1) Lúpulo (Humulus lupulus): trepadeira helicoidal em corda de condução, folhas 3-lobadas em pecíolos e cones com lupulina;
// 2) Agave (Agave tequilana / angustifolia / americana): roseta suculenta em espiral Fibonacci, piña jimada e quiote;
// 3) Mudas & Árvores Frutíferas (Macieira Gala para sidra, Laranjeira Pêra para licores, Limoeiro Siciliano para gim/refri).
import * as THREE from '../../../vendor/three.module.js';
import { malha, material } from '../../render/temas.js';
import { grupo, aoAtualizar, cilindro, esfera, torno, tubo, V } from '../../render/kit.js';
import { lerpCor, vento, geoFolhaVideira, geoFolhaOval3D, geoPetalaCurva, geoFolhaSuculenta, torraoSolo } from './comum.js';

import { bagaNatural, troncoAfila } from './detalhes_botanicos.js';

const TAU = Math.PI * 2;

const GEO_FOLHA_LUP = geoFolhaVideira(0.095, 3);
const GEO_FOLHA_FRUT = geoFolhaOval3D(0.044, 0.135, 0.022, 6);
const PERFIS_COPA = { maca:[1.21,.92,1.05], laranja:[.92,1.02,.9], limao:[.79,1.15,1.16] };
const TONS_COPA = [0xffffff,0xd1f0bc,0xedffd6,0xf5ffc6,0xa0c88e].map(hex => new THREE.Color(hex));
const GEO_PEDICELO_FRUT = new THREE.CylinderGeometry(.0026,.0022,.038,5);
const GEO_PETALA_FRUT = geoPetalaCurva(0.018, 0.048, 0.009, 5);
const GEO_AGAVE = geoFolhaSuculenta(0.088, 0.032, 0.78, 0.14, 10);

// Silhuetas realistas por torno para maçã (com reentrância), laranja e limão siciliano (com bico apical)
const GEO_MACA = new THREE.LatheGeometry(
  [[0, 0.006], [0.02, 0], [0.038, 0.015], [0.044, 0.042], [0.036, 0.068], [0.018, 0.078], [0, 0.068]].map(([r, y]) => new THREE.Vector2(r, y - 0.072)),
  14,
);
const GEO_LARANJA = bagaNatural(.042,14,11,{achatamento:.07,irregular:.024});
GEO_LARANJA.translate(0, -0.042, 0);
const GEO_LIMAO = new THREE.LatheGeometry(
  [[0, 0], [0.008, 0.006], [0.012, 0.016], [0.029, 0.036], [0.033, 0.056], [0.026, 0.078], [0.012, 0.09], [0, 0.096]].map(([r, y]) => new THREE.Vector2(r, y - 0.096)),
  14,
);

// ============================================================================
// 1) LÚPULO (Humulus lupulus) — Cerveja artesanal
// ============================================================================
const PALETAS_LUPULO = {
  cascade: { folha: 0x3b8e36, cone: 0x8ac444, lupulina: 0xeab308 },
  hallertau: { folha: 0x4e9c46, cone: 0x9cd062, lupulina: 0xfacc15 },
  citra: { folha: 0x388432, cone: 0xa4cc3a, lupulina: 0xf59e0b },
};

/** Cone / estróbilo aromático de lúpulo em escamas imbricadas suspenso por pedicelo real em (0, 0, 0). */
function criarConeLupulo() {
  const c = new THREE.Group();
  c.add(tubo([V(0, 0, 0), V(0, 0.006, 0.028), V(0, -0.014, 0.04)], { raio: 0.0026, chave: 'colmo', cor: 0x5c8c36, flanges: false }));
  const bracteas = [];
  // 4 camadas sobrepostas de brácteas papiráceas formando o estróbilo cônico do lúpulo!
  for (let k = 0; k < 4; k++) {
    const r = 0.022 - k * 0.0032;
    const cam = malha(new THREE.ConeGeometry(r, 0.028, 6), 'folhaJovem', 0x8ac444);
    cam.position.set(0, -0.026 - k * 0.016, 0.04);
    cam.rotation.y = k * 0.52;
    c.add(cam);
    bracteas.push(cam);
  }
  // Glândulas douradas de lupulina visíveis na ponta
  const lup = esfera(0.007, 'pinturaAmarela', 0xfacc15);
  lup.position.set(0, -0.088, 0.04);
  c.add(lup);
  c.userData.bracteas = bracteas;
  c.userData.lup = lup;
  return c;
}

/** Planta de Lúpulo (Humulus lupulus) em espaldeira vertical com corda de coco:
 *  rizoma/muda (0.05–0.25) → trepadeira helicoidal (0.25–0.55) → floração "burr" (0.55–0.72) → cones maduros (0.72–1.0). */
export function plantaLupulo({
  getFase = () => 0.94,
  getVariedade = () => 'cascade',
  getColhido = () => false,
  getVento = () => 1,
  nome = 'Lúpulo (Humulus lupulus)',
} = {}) {
  const g = grupo(nome);
  g.add(torraoSolo({ raio: 0.34, alt: 0.085, corSolo: 0x553922, comRaizes: true }));

  // Poste de sustentação lateral + braço superior + corda vertical de fibra de coco ancorada no solo
  const poste = cilindro(0.032, 0.038, 2.25, 'madeira', null, 8);
  poste.position.set(-0.32, 1.12, 0);
  g.add(poste);
  const braco = cilindro(0.022, 0.024, 0.42, 'madeira', null, 7);
  braco.rotation.z = Math.PI / 2;
  braco.position.set(-0.14, 2.18, 0);
  g.add(braco);
  const corda = cilindro(0.0055, 0.0055, 2.14, 'palha', 0xb89660, 6);
  corda.position.set(0, 1.11, 0);
  g.add(corda);

  // Muda / broto inicial de rizoma no pé da corda
  const mudaG = new THREE.Group();
  mudaG.position.y = 0.08;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.3;
    const fM = new THREE.Group();
    fM.rotation.y = a;
    fM.add(tubo([V(0, 0, 0), V(0, 0.035, 0.035)], { raio: 0.0032, chave: 'colmo', cor: 0x62a83c, flanges: false }));
    const lf = malha(GEO_FOLHA_LUP, 'folhaPalmada',0x67b642);
    lf.scale.setScalar(0.55);
    lf.position.set(0, 0.035, 0.035);
    fM.add(lf);
    mudaG.add(fM);
  }
  g.add(mudaG);

  // Ramo trepador helicoidal subindo no sentido horário ao redor da corda!
  const trepG = new THREE.Group();
  trepG.position.y = 0.08;
  g.add(trepG);
  const hMax = 2.02;
  const ptsHel = [];
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    const a = u * TAU * 4.5;
    const r = 0.024 + Math.sin(u * Math.PI) * 0.012;
    ptsHel.push(V(Math.cos(a) * r, u * hMax, Math.sin(a) * r));
  }
  const crvHel = new THREE.CatmullRomCurve3(ptsHel);
  const ramoHel = malha(new THREE.TubeGeometry(crvHel, 64, 0.009, 7, false), 'colmo', 0x4f8e34);
  trepG.add(ramoHel);

  // 14 nós ao longo da trepadeira com folhas opostas em pecíolos, "burrs" florais e cachos de cones de lúpulo!
  const nosDados = [];
  for (let i = 0; i < 14; i++) {
    const u = 0.1 + (i / 13) * 0.86;
    const pt = crvHel.getPoint(u);
    const ng = new THREE.Group();
    ng.position.copy(pt);
    trepG.add(ng);

    const folhasNo = [];
    for (const lado of [-1, 1]) {
      const yaw = i * 1.45 + (lado > 0 ? 0 : Math.PI);
      const fg = new THREE.Group();
      fg.rotation.y = yaw;
      fg.add(tubo([V(0, 0, 0), V(0, 0.012, 0.045)], { raio: 0.0032, chave: 'colmo', cor: 0x569238, flanges: false }));
      const fl = malha(GEO_FOLHA_LUP, 'folhaPalmada');
      fl.position.set(0, 0.012, 0.045);
      fl.rotation.x = 0.28;
      fl.scale.setScalar(0.72 + (1 - Math.abs(u - 0.52)) * 0.45);
      fg.add(fl);
      ng.add(fg);
      folhasNo.push({ fg, fl });
    }

    // "Burr" floral (tufo plumoso verde-claro na floração) + 2 cones aromáticos pendurados nos nós médios/superiores!
    let burr = null;
    const conesNo = [];
    if (i >= 4) {
      burr = esfera(0.018, 'folhaJovem', 0xd8f084);
      burr.position.set(0.025, 0.01, 0.02);
      ng.add(burr);
      for (const ci of [0, 1]) {
        const cn = criarConeLupulo();
        cn.rotation.y = i * 1.6 + ci * 2.4;
        cn.position.set(0, -0.005, 0);
        ng.add(cn);
        conesNo.push(cn);
      }
    }
    nosDados.push({ ng, u, folhasNo, burr, conesNo, i });
  }

  aoAtualizar(g, (anim) => {
    const t = anim?.t ?? 0;
    const fase = Math.max(0.05, Math.min(1, getFase()));
    const pal = PALETAS_LUPULO[getVariedade()] || PALETAS_LUPULO.cascade;
    const col = !!getColhido();
    const ampV = Math.max(0, getVento());

    const matF = material('folhaPalmada', undefined, pal.folha);
    const matC = material('folhaJovem', undefined, pal.cone);
    const matL = material('pinturaAmarela', undefined, pal.lupulina);

    const hProg = Math.max(0.08, Math.min(1, (fase - 0.04) / 0.62));
    mudaG.visible = fase < 0.36;
    mudaG.scale.setScalar(0.5 + Math.min(1, fase * 3) * 0.65);

    trepG.visible = fase > 0.1;
    ramoHel.scale.set(1, hProg, 1);

    nosDados.forEach(({ ng, u, folhasNo, burr, conesNo, i }) => {
      const ativo = u <= Math.min(1, hProg * 1.15);
      ng.visible = ativo;
      if (!ativo) return;
      const pt = crvHel.getPoint(u);
      ng.position.set(pt.x, pt.y * hProg, pt.z);
      const pNo = Math.min(1, (hProg * 1.15 - u) / 0.22 + 0.25);
      ng.rotation.z = vento(t, i * 0.8, 0.045 * ampV);

      folhasNo.forEach(({ fg, fl }, fi) => {
        fg.scale.setScalar(0.4 + 0.6 * pNo);
        fg.rotation.x = vento(t, i + fi * 1.4, 0.06 * ampV);
        fl.material = matF;
        fl.userData.cor = pal.folha;
      });
      if (burr) burr.visible = !col && fase >= 0.48 && fase < 0.7;
      conesNo.forEach((cn, ci) => {
        cn.visible = !col && fase >= 0.66;
        if (cn.visible) {
          const pCone = Math.min(1, (fase - 0.66) / 0.28);
          cn.scale.setScalar(0.35 + 0.72 * pCone);
          cn.rotation.z = vento(t, i * 1.1 + ci * 1.7, 0.07 * ampV);
          cn.userData.bracteas.forEach((b) => { b.material = matC; b.userData.cor = pal.cone; });
          cn.userData.lup.material = matL;
        }
      });
    });
  });

  return g;
}

// ============================================================================
// 2) AGAVE AZUL / ESPADÍN / VARIEGATA (Agave tequilana & Destilados)
// ============================================================================
const PALETAS_AGAVE = {
  azul: { interna: 0x5c9db0, externa: 0x457f94, jovem: 0x6eaeb8, pina: 0xc8c09c },
  espadin: { interna: 0x5d9454, externa: 0x43743e, jovem: 0x74aa62, pina: 0xc2b890 },
  variegata: { interna: 0x4c8a72, externa: 0xc8b44c, jovem: 0x6ea684, pina: 0xd0c69c },
};

/** Planta suculenta de Agave com roseta Fibonacci de 26 folhas côncavas carnudas com espinho apical,
 *  coração (piña), modo "jimado" (colheita da piña) e haste floral (quiote) opcional. */
export function plantaAgave({
  getFase = () => 0.95,
  getVariedade = () => 'azul',
  getJimado = () => false,
  getQuiote = () => false,
  getVento = () => 1,
  nome = 'Agave Azul (Agave tequilana)',
} = {}) {
  const g = grupo(nome);
  g.add(torraoSolo({ raio: 0.48, alt: 0.09, corSolo: 0x865734, comRaizes: true }));

  const roseta = new THREE.Group();
  roseta.position.y = 0.085;
  g.add(roseta);

  // Coração central ("Piña" — rica em inulina/frutanos para tequila e mezcal!)
  const pina = torno(
    [[0, 0], [0.11, 0], [0.19, 0.09], [0.21, 0.21], [0.16, 0.34], [0.06, 0.41], [0, 0.42]],
    'papel',
    0xc8c09c,
    20,
  );
  roseta.add(pina);

  // 26 folhas suculentas em espiral Fibonacci ancoradas DIRETAMENTE na superfície da piña!
  const folhas = [];
  for (let i = 0; i < 26; i++) {
    const u = i / 25; // 0 = centro vertical (mais jovem), 1 = borda externa aberta (mais velha)
    const ang = i * 2.39996;
    const piv = new THREE.Group();
    const rAnex = 0.025 + u * 0.14;
    const yAnex = 0.34 - u * 0.26;
    piv.position.set(Math.cos(ang) * rAnex, yAnex, Math.sin(ang) * rAnex);
    piv.rotation.y = -ang + Math.PI / 2;
    roseta.add(piv);

    const lf = malha(GEO_AGAVE, 'folhaLonga', 0x4c8ca0);
    // Espinho terminal castanho-escuro soldado exatamente na ponta da folha suculenta (u=1 → y=0.031, z=0.78)!
    const esp = malha(new THREE.ConeGeometry(0.0085, 0.052, 6), 'casca', 0x3b2214);
    esp.rotation.x = Math.PI / 2 + 0.36;
    esp.position.set(0, 0.024, 0.794);
    lf.add(esp);
    piv.add(lf);

    // Inclinação natural da roseta: internas quase verticais (-1.38 rad) → externas abertas (-0.18 rad)
    const baseRx = -1.4 + u * 1.24;
    piv.rotation.x = baseRx;
    folhas.push({ piv, lf, u, baseRx, i });
  }

  // Haste floral alta (Quiote) opcional emergindo do centro exato da piña
  const quiote = new THREE.Group();
  quiote.position.y = 0.38;
  const hasteQ = cilindro(0.018, 0.036, 1.45, 'colmo', 0x6f9458, 10);
  hasteQ.position.y = 0.725;
  quiote.add(hasteQ);
  for (let k = 0; k < 5; k++) {
    const a = k * 1.45;
    const br = tubo([V(0, 0.95 + k * 0.11, 0), V(Math.cos(a) * 0.18, 1.02 + k * 0.11, Math.sin(a) * 0.18)], { raio: 0.007, chave: 'colmo', cor: 0x7aa05e, flanges: false });
    quiote.add(br);
    const umb = esfera(0.048, 'flor', 0xe8d048);
    umb.scale.set(1.25, 0.45, 1.25);
    umb.position.set(Math.cos(a) * 0.19, 1.04 + k * 0.11, Math.sin(a) * 0.19);
    quiote.add(umb);
  }
  roseta.add(quiote);

  aoAtualizar(g, (anim) => {
    const t = anim?.t ?? 0;
    const fase = Math.max(0.06, Math.min(1, getFase()));
    const pal = PALETAS_AGAVE[getVariedade()] || PALETAS_AGAVE.azul;
    const jim = !!getJimado();
    const ampV = Math.max(0, getVento());

    const scRos = 0.26 + 0.74 * fase;
    roseta.scale.setScalar(scRos);
    pina.material = material('papel', undefined, pal.pina);

    // Em fase de muda (hijuelo), só aparecem as folhas centrais menores; jimado apara as folhas rente à piña!
    const maxFolhas = Math.round(7 + fase * 19);
    folhas.forEach(({ piv, lf, u, baseRx, i }) => {
      const vis = i < maxFolhas && !jim;
      piv.visible = vis;
      if (!vis) return;
      const scF = (0.52 + u * 0.56) * Math.min(1, (maxFolhas - i) / 5 + 0.28);
      lf.scale.setScalar(scF);
      const corF = fase < 0.3 ? pal.jovem : lerpCor(pal.interna, pal.externa, u);
      lf.material = material('folhaLonga', undefined, corF);
      lf.userData.cor = corF;
      piv.rotation.x = baseRx + vento(t, i * 0.7, 0.018 * ampV);
    });

    quiote.visible = !jim && !!getQuiote() && fase > 0.75;
    if (quiote.visible) {
      quiote.rotation.z = vento(t, 0.5, 0.03 * ampV);
    }
  });

  return g;
}

// ============================================================================
// 3) MUDAS & ÁRVORES FRUTÍFERAS (Macieira / Laranjeira / Limoeiro)
// ============================================================================
const SPECS_FRUT = {
  maca: { folha: 0x3b8634, folhaJov: 0x62b440, petala: 0xffeef4, frutoMad: 0xc92626, frutoVer: 0x76b446, geo: GEO_MACA },
  laranja: { folha: 0x266a2e, folhaJov: 0x4ca03c, petala: 0xffffff, frutoMad: 0xf97316, frutoVer: 0x5c9e3a, geo: GEO_LARANJA },
  limao: { folha: 0x2f7832, folhaJov: 0x58aa40, petala: 0xfefce8, frutoMad: 0xfacc15, frutoVer: 0x6ca83e, geo: GEO_LIMAO },
};

/** Flor frutífera de 5 pétalas com cálice e estames ancorada na base (0, 0, 0). */
function criarFlorFrutifera(corPet = 0xffffff) {
  const f = new THREE.Group();
  const calice = cilindro(.013,.004,.018,'colmo',0x7b9742,5);
  calice.position.y=-.007;
  f.add(calice);
  const miolo = esfera(0.0085, 'pinturaAmarela', 0xf59e0b);
  miolo.position.y=.004;
  miolo.scale.set(1,.66,1);
  f.add(miolo);
  const pets = [];
  for (let i = 0; i < 5; i++) {
    const piv = new THREE.Group();
    piv.rotation.y = (i / 5) * TAU;
    const p = malha(GEO_PETALA_FRUT, 'flor', corPet);
    p.rotation.x = -0.18;
    piv.add(p);
    f.add(piv);
    pets.push(p);
  }
  f.userData.pets = pets;
  return f;
}

/** Muda e árvore frutífera jovem (Macieira Gala para sidra, Laranjeira Pêra para licores, Limoeiro Siciliano para gim):
 *  muda tutorada com fitilhos (0.08–0.30) → copa em formação → floração abundante → frutificação madura
 *  com frutos pendurados por pedúnculos reais nos galhos (ZERO peças soltas!) e balanço ao vento. */
export function mudaFrutifera({
  getFase = () => 0.95,
  getEspecie = () => 'maca',
  getColhido = () => false,
  getVento = () => 1,
  nome = 'Frutífera (Macieira / Laranjeira / Limoeiro)',
} = {}) {
  const g = grupo(nome);
  g.add(torraoSolo({ raio: 0.42, alt: 0.09, corSolo: 0x583c24, comRaizes: true }));

  // Tutor de bambu + fitilhos verdes para a fase de muda jovem (fase < 0.32)
  const tutorG = new THREE.Group();
  const bambu = cilindro(0.014, 0.017, 1.05, 'palha', 0xb8a258, 7);
  bambu.position.set(-0.06, 0.54, 0);
  tutorG.add(bambu);
  for (const yf of [0.28, 0.55]) {
    const fita = malha(new THREE.TorusGeometry(0.036, 0.005, 6, 14), 'pinturaVerde', 0x16a34a);
    fita.rotation.x = Math.PI / 2;
    fita.scale.set(1.5, 0.8, 1);
    fita.position.set(-0.03, yf, 0);
    tutorG.add(fita);
  }
  g.add(tutorG);

  const arvore = new THREE.Group();
  arvore.position.y = 0.075;
  g.add(arvore);

  // Tronco orgânico principal até a bifurcação da copa (y = 0.88)
  const crvTr = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.025, 0.34, 0.015), V(-0.015, 0.68, -0.01), V(0, 0.9, 0)]);
  arvore.add(malha(troncoAfila(crvTr, 14, .055, 10, .61), 'casca'));
  for(let i=0;i<4;i++){
    const an=i*2.399;
    const raiz=new THREE.CatmullRomCurve3([V(0,.105,0),V(Math.sin(an)*.061,.032,Math.cos(an)*.061),V(Math.sin(an)*.15,-.025,Math.cos(an)*.15)]);
    arvore.add(malha(troncoAfila(raiz,5,.022,6,.16),'casca',0x6a4830));
  }

  const galhosDados = [];
  const todasFolhas = [];
  const todasFlores = [];
  const todosFrutos = [];

  const specsGalhos = [
    { dir: V(0.55, 0.82, 0.35), y0: 0.82, len: 0.72, lim: 0.14 },
    { dir: V(-0.58, 0.8, 0.28), y0: 0.85, len: 0.74, lim: 0.18 },
    { dir: V(0.32, 0.86, -0.58), y0: 0.87, len: 0.7, lim: 0.24 },
    { dir: V(-0.35, 0.84, -0.54), y0: 0.84, len: 0.68, lim: 0.28 },
    { dir: V(0.05, 1.0, 0.08), y0: 0.89, len: 0.76, lim: 0.08 },
  ];

  specsGalhos.forEach((sp, gi) => {
    const dN = sp.dir.clone().normalize();
    const p0 = crvTr.getPoint(sp.y0 / 0.9);
    const gg = new THREE.Group();
    gg.position.copy(p0);
    arvore.add(gg);

    const p1 = dN.clone().multiplyScalar(sp.len * 0.55).add(V(0, 0.05, 0));
    const p2 = dN.clone().multiplyScalar(sp.len);
    const crvG = new THREE.CatmullRomCurve3([V(0, 0, 0), p1, p2]);
    gg.add(malha(troncoAfila(crvG, 10, .024, 8, .32), 'casca'));

    // 2 sub-galhos bifurcados por ramo principal + folhas ancoradas em pecíolos + flores + frutos pendurados!
    for (let sb = 0; sb < 2; sb++) {
      const ptS = crvG.getPoint(0.48 + sb * 0.34);
      const angS = gi * 1.7 + sb * 2.5;
      const pFimS = ptS.clone().add(V(Math.cos(angS) * 0.28, 0.16, Math.sin(angS) * 0.28));
      const crvS = new THREE.CatmullRomCurve3([ptS, ptS.clone().lerp(pFimS, 0.5).add(V(0, 0.04, 0)), pFimS]);
      gg.add(malha(troncoAfila(crvS, 7, .011, 6, .38), 'casca'));

      // 5 folhas em pecíolos reais ao longo de cada sub-galho
      for (let f = 0; f < 5; f++) {
        const pf = crvS.getPoint(0.25 + (f / 4) * 0.72);
        const fg = new THREE.Group();
        fg.position.copy(pf);
        const espiral = f*Math.PI*.87+gi*.19+sb*.6;
        fg.rotation.set(.2+Math.sin(espiral)*.26,angS+espiral,Math.cos(espiral)*.25);
        fg.add(tubo([V(0, 0, 0), V(0, 0.005, 0.022)], { raio: 0.0024, chave: 'colmo', cor: 0x4f8434, flanges: false }));
        const lf = malha(GEO_FOLHA_FRUT, 'folhaOval');
        lf.position.set(0, 0.005, 0.022);
        lf.scale.setScalar((1.22-f*.087)*(1+Math.sin(espiral)*.14));
        fg.add(lf);
        gg.add(fg);
        todasFolhas.push(lf);
      }

      // 2 flores ancoradas na ponta/meio do sub-galho
      for (const uf of [0.55, 0.92]) {
        const fl = criarFlorFrutifera();
        fl.position.copy(crvS.getPoint(uf));
        fl.rotation.set(0.45, angS + uf * 3, 0.2);
        gg.add(fl);
        todasFlores.push(fl);
      }

      // 1 fruto pendurado verticalmente por pedúnculo lenhoso real em cada sub-galho (ZERO frutos flutuando!)
      const pFr = crvS.getPoint(0.72);
      const frG = new THREE.Group();
      frG.position.copy(pFr);
      frG.add(malha(GEO_PEDICELO_FRUT,'casca',0x5c3c20));
      frG.children[0].position.y = -.019;
      const variantesFr = {
        maca: malha(GEO_MACA, 'frutaMaca', 0xc92626),
        laranja: malha(GEO_LARANJA, 'frutaCitrica', 0xf97316),
        limao: malha(GEO_LIMAO, 'frutaCitrica', 0xfacc15),
      };
      for (const [tipo,vf] of Object.entries(variantesFr)) {
        const volume=.86+((gi*7+sb*3)%6)*.061;
        vf.scale.set(volume,volume*(tipo==='limao'?1.05:1),volume);
        vf.rotation.y=(gi*5+sb)*.85;
        vf.position.y = tipo==='maca'?-.042:-.035;
        frG.add(vf);
      }
      gg.add(frG);
      todosFrutos.push({ frG, variantesFr, gi, sb });
    }

    // Tufo apical de folhas na ponta do ramo principal
    for (let a = 0; a < 3; a++) {
      const fg = new THREE.Group();
      fg.position.copy(p2);
      fg.rotation.set(0.15, a * 2.1 + gi, 0);
      const lf = malha(GEO_FOLHA_FRUT, 'folhaOval');
      lf.scale.setScalar(0.95);
      fg.add(lf);
      gg.add(fg);
      todasFolhas.push(lf);
    }

    galhosDados.push({ gg, lim: sp.lim, gi });
  });

  aoAtualizar(g, (anim) => {
    const t = anim?.t ?? 0;
    const fase = Math.max(0.08, Math.min(1, getFase()));
    const esp = SPECS_FRUT[getEspecie()] ? getEspecie() : 'maca';
    const spec = SPECS_FRUT[esp];
    const col = !!getColhido();
    const ampV = Math.max(0, getVento());

    tutorG.visible = fase < 0.34;
    const scArv = 0.38 + 0.62 * Math.min(1, fase / 0.85);
    arvore.scale.setScalar(scArv);
    const perfil = PERFIS_COPA[esp];

    const corF = lerpCor(spec.folhaJov, spec.folha, Math.min(1, fase * 1.4));
    const base = new THREE.Color(corF);
    const matF = TONS_COPA.map(tom=>{const cor=base.clone().multiply(tom).getHex(); return [material('folhaOval',undefined,cor),cor];});
    todasFolhas.forEach((lf,i) => { const [mat,cor]=matF[(i*7+Math.floor(i/7))%matF.length]; lf.material=mat; lf.userData.cor=cor; });

    galhosDados.forEach(({ gg, lim, gi }) => {
      const ativo = fase >= lim;
      gg.visible = ativo;
      if (!ativo) return;
      const pG = Math.min(1, (fase - lim) / 0.35);
      const volume=.32+.68*pG;
      gg.scale.set(volume*perfil[0],volume*perfil[1],volume*perfil[2]);
      gg.rotation.z = vento(t, gi * 1.2, 0.036 * ampV);
      gg.rotation.x = vento(t, gi * 1.7 + 0.8, 0.024 * ampV);
    });

    // Floração (fase 0.40..0.70)
    const florVis = fase >= 0.4 && fase < 0.72;
    const matPet = material('flor', undefined, spec.petala);
    todasFlores.forEach((fl) => {
      fl.visible = florVis;
      if (florVis) {
        const scFl = Math.sin(Math.min(1, (fase - 0.4) / 0.32) * Math.PI);
        fl.scale.setScalar(0.35 + 0.75 * scFl);
        fl.userData.pets.forEach((p) => { p.material = matPet; p.userData.cor = spec.petala; });
      }
    });

    // Frutificação (fase 0.64..1.0): cresce de frutinho verde até maduro!
    const frutVis = !col && fase >= 0.64;
    const progFr = Math.max(0, Math.min(1, (fase - 0.64) / 0.36));
    const corFr = lerpCor(spec.frutoVer, spec.frutoMad, Math.max(0, (progFr - 0.25) / 0.75));
    const matFr = material(esp==='maca'?'frutaMaca':'frutaCitrica', undefined, corFr);
    todosFrutos.forEach(({ frG, variantesFr, gi, sb }) => {
      frG.visible = frutVis;
      if (!frutVis) return;
      frG.scale.setScalar(0.34 + 0.72 * progFr);
      frG.rotation.z = vento(t, gi * 1.5 + sb * 2.1, 0.055 * ampV);
      for (const [k, m] of Object.entries(variantesFr)) {
        m.visible = k === esp;
        if (k === esp) { m.material = matFr; m.userData.cor = corFr; }
      }
    });
  });

  return g;
}
