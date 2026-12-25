// Modelos 3D de Microbiologia & Espectrometria:
// 1) microscopioOptico3D(): Microscópio Óptico Binocular Zeiss/Leica portado fielmente de Células/js/modules/microscope3d.js;
// 2) espectrometroEDX(): Espectrômetro Shimadzu Rayny EDX-720 + monitor EDS/UV-Vis portado de Células/js/modules/electronMicroscopeModel.js;
// 3) pacoteLevedura3D() & estacaoLevedura3D(): Embalagens comerciais 3D (CA-11, Fermoale AY3, EC-1118, Lalvin 71B, Red Star, Levulia, Viniferm, Pão, Caipira, Modificada), ativação/reidratação com espuma e cone de decantação da "lama" em 3 camadas;
// 4) celulasLevedura3D(): Diorama macro 3D interativo das células de leveduras (brotamento, vacúolos, cicatrizes G1–G6, variação intra/inter-cepas) e contaminantes!
import * as THREE from '../../vendor/three.module.js';
import { geometriaEtiquetaCurva } from './etiqueta3d.js';
import { grupo, aoAtualizar, botao3d, caixa, cilindro, esfera, torno, tubo, bolhas, V } from '../render/kit.js';
import { malha, material, refracao } from '../render/temas.js';
import { detalharLab } from './detalhes_lab.js';
import { obterCepa, CONTAMINANTES, elementosEDXParaAmostra } from '../sim/leveduras.js';
import { OBJETIVAS_MICRO } from '../sim/instrumentos/microbiologia.js';
import { CAMPOS_NEUBAUER, desenharGradeNeubauer } from '../render/kit/neubauer.js';
import { PROFUNDIDADE_NEUBAUER_MM } from '../sim/neubauer.js';

const TAU = Math.PI * 2;
export const ESCALA_NEUBAUER_MM = 0.02;

/** Laje chanfrada com cantos arredondados (idêntica ao helper roundedSlab do projeto Células). */
function lajeArred(w, d, h, r, bevel, chave, cor = null) {
  const hw = w / 2, hd = d / 2, cr = Math.min(r, hw * 0.48, hd * 0.48);
  const s = new THREE.Shape();
  s.moveTo(-hw + cr, -hd);
  s.lineTo(hw - cr, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + cr);
  s.lineTo(hw, hd - cr);
  s.quadraticCurveTo(hw, hd, hw - cr, hd);
  s.lineTo(-hw + cr, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - cr);
  s.lineTo(-hw, -hd + cr);
  s.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.002, h - bevel * 2),
    bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 12,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -h / 2 + bevel, 0);
  geo.computeVertexNormals();
  return malha(geo, chave, cor);
}

// ============================================================================
// 1) MICROSCÓPIO ÓPTICO BINOCULAR ZEISS/LEICA 3D (portado de Células/microscope3d.js)
// ============================================================================
export function camaraNeubauer3D({ getCorada = () => true, getGrade = () => true, getOleo = () => false, getLaminula = () => true } = {}) {
  const g = grupo('Câmara de Neubauer');
  const base = lajeArred(1.43, 0.61, 0.061, 0.055, 0.009, 'vidro', 0xaad2dc);
  base.position.y = 0.034;
  g.add(base);
  for (const x of [-0.5, 0.5]) {
    const fosco = lajeArred(0.34, 0.48, 0.022, 0.025, 0.004, 'vidroFosco', 0xb1c9ce);
    fosco.position.set(x, 0.075, 0);
    g.add(fosco);
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const ctx = c.getContext('2d');
      ctx.textAlign = 'center';
      ctx.fillStyle = '#173759';
      ctx.font = '700 28px sans-serif';
      const marcas = x < 0 ? ['NEUBAUER', 'MELHORADA'] : ['0,100 mm', '0,0025 mm²'];
      marcas.forEach((texto, i) => ctx.fillText(texto, 128, 116 + i * 38, 220));
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const inscricao = new THREE.Mesh(new THREE.PlaneGeometry(.33, .36), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
      inscricao.rotation.x = -Math.PI / 2;
      inscricao.position.set(x, .089, 0);
      inscricao.renderOrder = 5;
      inscricao.userData.ignorarRaio = true;
      g.add(inscricao);
    }
  }
  const pisoReticulo = 0.075 + 0.013 / 2;
  const alturaApoios = pisoReticulo + PROFUNDIDADE_NEUBAUER_MM * ESCALA_NEUBAUER_MM;
  for (const z of [-0.195, 0.195]) {
    const apoio = lajeArred(0.65, 0.096, 0.024, 0.022, 0.004, 'vidro', 0x9bb8ca);
    apoio.position.set(0, alturaApoios - 0.012, z);
    g.add(apoio);
  }
  const liquido = new THREE.MeshBasicMaterial({ color: 0x42629c, transparent: true, opacity: 0.35, depthWrite: false });
  const reticulos = [];
  let texGrade = null;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    desenharGradeNeubauer(canvas.getContext('2d'), 256, 256, 146, '#15334f');
    texGrade = new THREE.CanvasTexture(canvas);
    texGrade.colorSpace = THREE.SRGBColorSpace;
    texGrade.anisotropy = 8;
  }
  const grade = new THREE.MeshBasicMaterial({ map: texGrade, transparent: true, opacity: 0.9, depthWrite: false });
  for (const x of [-0.159, 0.159]) {
    const plat = caixa(0.275, 0.013, 0.255, 'vidroFosco', 0xc6d8da);
    plat.position.set(x, 0.075, 0);
    g.add(plat);
    const amostra = new THREE.Mesh(new THREE.PlaneGeometry(0.268, 0.244), liquido);
    amostra.rotation.x = -Math.PI / 2;
    amostra.position.set(x, pisoReticulo + 0.0005, 0);
    amostra.renderOrder = 3;
    g.add(amostra);
    if (texGrade) {
      const ladoTextura = ESCALA_NEUBAUER_MM * 512 / 146;
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(ladoTextura, ladoTextura), grade);
      quad.rotation.x = -Math.PI / 2;
      quad.position.set(x, pisoReticulo + 0.001, 0);
      quad.renderOrder = 4;
      quad.userData.ignorarRaio = true;
      g.add(quad);
      reticulos.push(quad);
    }
  }
  const laminula = lajeArred(0.665, 0.47, 0.008, 0.03, 0.002, 'vidro', 0xb5d9e6);
  laminula.position.y = alturaApoios + 0.004;
  g.add(laminula);
  const oleo = esfera(0.083, 'liquido', 0xdef6ff);
  oleo.scale.y = 0.32;
  oleo.position.y = alturaApoios + 0.014;
  g.add(oleo);
  aoAtualizar(g, () => {
    const corada = getCorada();
    liquido.color.setHex(corada ? 0x5379bf : 0xadd5df);
    liquido.opacity = corada ? 0.35 : 0.14;
    laminula.visible = getLaminula();
    oleo.visible = laminula.visible && getOleo();
    for (const quad of reticulos) quad.visible = getGrade();
  });
  return g;
}

export function microscopioOptico3D({
  escala = 1,
  getObjetiva = () => 2,      // 0..3 (4×, 10×, 40×, 100× óleo)
  getMacro = () => 0.5,       // 0..1 altura da platina
  getMicro = () => 0.5,       // 0..1 foco fino
  getLuz = () => 0.82,        // 0..1 intensidade Köhler
  getDiafragma = () => 0.7,   // 0..1 abertura do condensador Abbe
  getAzulMetileno = () => true,
  getOleo = () => false,
  getGrade = () => true,
  getMontada = () => true,
  getCampo = () => CAMPOS_NEUBAUER[4],
  nome = 'Microscópio Óptico Binocular',
} = {}) {
  const g = grupo(nome);
  // No projeto Células o microscópio tem ~5,4 unidades de altura; escalamos para ~0,40 m reais na bancada (u = 0.075 * escala)!
  const u = 0.075 * escala;
  const raiz = new THREE.Group();
  raiz.scale.setScalar(u);
  g.add(raiz);

  // 1) Base ergonômica fundida em 2 níveis + pés de borracha + aletas de dissipação + iluminador de Köhler
  const bInf = lajeArred(3.36, 3.74, 0.28, 0.42, 0.05, 'plasticoEscuro', 0x1d2530);
  bInf.position.set(0, 0.17, 0.36); raiz.add(bInf);
  const bSup = lajeArred(3.06, 3.44, 0.24, 0.36, 0.055, 'plastico', 0xe1e6ea);
  bSup.position.set(0, 0.41, 0.34); raiz.add(bSup);
  const frisoF = lajeArred(2.55, 0.14, 0.075, 0.04, 0.015, 'inox');
  frisoF.position.set(0, 0.42, 2.04); raiz.add(frisoF);
  const barraLed = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.028, 0.032), new THREE.MeshBasicMaterial({ color: 0x52e0f0 }));
  barraLed.position.set(-0.82, 0.435, 2.09); raiz.add(barraLed);
  const chavPwr = lajeArred(0.26, 0.14, 0.11, 0.03, 0.014, 'plasticoEscuro', 0x10161e);
  chavPwr.position.set(-1.16, 0.42, 1.98); raiz.add(chavPwr);
  for (const fx of [-1.36, 1.36]) for (const fz of [-1.18, 1.88]) {
    const pe = torno([[0.01, 0], [0.16, 0], [0.17, 0.04], [0.14, 0.08]], 'borracha', null, 14);
    pe.position.set(fx, 0, fz); raiz.add(pe);
  }
  for (let i = 0; i < 6; i++) {
    const al = caixa(0.82, 0.028, 0.18, 'plasticoEscuro', 0x1d2530);
    al.position.set(0, 0.22 + i * 0.065, -1.52); raiz.add(al);
  }

  // Coletor de campo Köhler na frente da base
  const coletor = torno([[0.24, 0.50], [0.49, 0.50], [0.51, 0.58], [0.44, 0.65], [0.32, 0.65], [0.30, 0.57]], 'plasticoEscuro', 0x1d2530, 24);
  coletor.position.set(0, 0, 0.87); raiz.add(coletor);
  const aroCol = malha(new THREE.TorusGeometry(0.36, 0.022, 8, 24), 'inox');
  aroCol.rotation.x = Math.PI / 2; aroCol.position.set(0, 0.655, 0.87); raiz.add(aroCol);
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xffe7b0, emissive: 0xffe7b0, emissiveIntensity: 1.4, roughness: 0.2 });
  const discoLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.06, 22), lampMat);
  discoLamp.position.set(0, 0.6, 0.87); raiz.add(discoLamp);
  const filtroAz = cilindro(0.325, 0.325, 0.018, 'vidro', 0x4ea4f0, 22);
  filtroAz.position.set(0, 0.642, 0.87); raiz.add(filtroAz);

  // 2) Braço curvo em C (Zeiss/Leica ExtrudeGeometry) + cremalheira de latão com 18 dentes + eixo de foco!
  const arm = new THREE.Group();
  arm.position.set(0, 0.5, -0.78);
  raiz.add(arm);
  const armShape = new THREE.Shape();
  armShape.moveTo(-0.56, 0.0);
  armShape.lineTo(0.24, 0.0);
  armShape.bezierCurveTo(0.16, 0.9, 0.04, 2.25, 0.28, 2.98);
  armShape.bezierCurveTo(0.48, 3.42, 0.86, 3.52, 1.44, 3.52);
  armShape.lineTo(1.44, 4.02);
  armShape.bezierCurveTo(0.56, 4.06, -0.18, 3.85, -0.56, 3.22);
  armShape.bezierCurveTo(-0.96, 2.52, -0.98, 1.05, -0.56, 0.0);
  const armGeo = new THREE.ExtrudeGeometry(armShape, { depth: 0.72, bevelEnabled: true, bevelThickness: 0.11, bevelSize: 0.09, bevelSegments: 4, curveSegments: 20 });
  armGeo.rotateY(-Math.PI / 2);
  armGeo.translate(0.36, 0, 0);
  armGeo.computeVertexNormals();
  arm.add(malha(armGeo, 'plastico', 0xe1e6ea));

  for (const sx of [-0.475, 0.475]) {
    arm.add(tubo([V(sx, 0.62, -0.44), V(sx, 1.55, -0.66), V(sx, 2.6, -0.56), V(sx, 3.38, 0.05)], { raio: 0.055, chave: 'plasticoEscuro', flanges: false }));
  }
  const trilho = lajeArred(0.62, 0.24, 2.35, 0.05, 0.02, 'plasticoEscuro', 0x1d2530);
  trilho.position.set(0, 1.85, 0.18); arm.add(trilho);
  for (const gx of [-0.19, 0.19]) {
    const guia = caixa(0.1, 2.18, 0.08, 'inox'); guia.position.set(gx, 1.85, 0.31); arm.add(guia);
  }
  for (let i = 0; i < 18; i++) {
    const dnt = caixa(0.12, 0.042, 0.06, 'latao'); dnt.position.set(0, 0.9 + i * 0.11, 0.31); arm.add(dnt);
  }
  const tamborEixo = cilindro(0.36, 0.36, 1.66, 'plasticoEscuro', 0x1d2530, 22);
  tamborEixo.rotation.z = Math.PI / 2; tamborEixo.position.set(0, 0.99, -0.32); arm.add(tamborEixo);

  // 3) Cabeçote binocular Siedentopf + duas oculares widefield 10× inclinadas com anéis cromados e lentes!
  const head = new THREE.Group();
  head.position.set(0, 4.46, 0.24);
  raiz.add(head);
  head.add(torno([[0.46, -0.26], [0.60, -0.22], [0.62, -0.02], [0.56, 0.08]], 'plasticoEscuro', 0x1d2530, 24));
  const cHead1 = lajeArred(1.62, 1.32, 0.52, 0.28, 0.08, 'plastico', 0xe1e6ea); cHead1.position.set(0, 0.28, 0.14); head.add(cHead1);
  const cHead2 = lajeArred(1.32, 0.96, 0.32, 0.24, 0.07, 'plastico', 0xc5ced6); cHead2.position.set(0, 0.56, 0.18); head.add(cHead2);
  const ipd = cilindro(0.22, 0.22, 0.18, 'inox', null, 20); ipd.rotation.x = Math.PI / 2; ipd.position.set(0, 0.58, 0.54); head.add(ipd);

  const eyecupProf = [[0.245, 0], [0.265, 0.08], [0.27, 0.42], [0.285, 0.46], [0.285, 0.54], [0.265, 0.58]];
  const eyecupRub = [[0.265, 0.58], [0.275, 0.72], [0.335, 0.86], [0.305, 0.90], [0.235, 0.82], [0.22, 0.72]];
  for (const x of [-0.46, 0.46]) {
    const barrel = new THREE.Group();
    barrel.position.set(x, 0.62, 0.32);
    barrel.rotation.x = 0.64;
    head.add(barrel);
    barrel.add(torno(eyecupProf, 'plasticoEscuro', 0x1d2530, 20));
    const colD = cilindro(0.282, 0.282, 0.075, 'inox', null, 20); colD.position.y = 0.5; barrel.add(colD);
    barrel.add(torno(eyecupRub, 'borracha', null, 20));
    const lenteO = cilindro(0.225, 0.215, 0.03, 'vidro', 0x58b4d4, 20); lenteO.position.y = 0.77; barrel.add(lenteO);
  }

  // 4) Ponte óptica + Revólver giratório com 4 objetivas DIN coloridas (4× vermelha, 10× amarela, 40× azul, 100× óleo branca/preta!)
  const ponte1 = lajeArred(1.06, 1.18, 0.34, 0.16, 0.05, 'plastico', 0xc5ced6); ponte1.position.set(0, 4.16, 0.26); raiz.add(ponte1);
  const ponte2 = lajeArred(0.96, 1.04, 0.14, 0.14, 0.03, 'plasticoEscuro', 0x1d2530); ponte2.position.set(0, 3.99, 0.30); raiz.add(ponte2);
  const buchaTur = torno([[0.38, 3.84], [0.62, 3.88], [0.64, 4.02], [0.56, 4.18], [0.46, 4.24]], 'plasticoEscuro', 0x1d2530, 26);
  buchaTur.position.set(0, 0, 0.34); raiz.add(buchaTur);

  const nosePivot = new THREE.Group();
  nosePivot.position.set(0, 3.74, 0.34);
  nosePivot.rotation.x = 0.06;
  raiz.add(nosePivot);
  const turret = new THREE.Group();
  nosePivot.add(turret);
  turret.add(torno([[0.01, -0.06], [0.84, -0.04], [0.95, 0.04], [0.97, 0.16], [0.91, 0.25], [0.64, 0.33], [0.54, 0.38], [0.01, 0.38]], 'plasticoEscuro', 0x1d2530, 30));
  const aroTur = malha(new THREE.TorusGeometry(0.96, 0.022, 8, 28), 'inox');
  aroTur.rotation.x = Math.PI / 2; aroTur.position.y = 0.2; turret.add(aroTur);

  const lensStep = TAU / OBJETIVAS_MICRO.length;
  OBJETIVAS_MICRO.forEach((lens, idx) => {
    const angle = idx * lensStep;
    const x = Math.sin(angle) * 0.56, z = Math.cos(angle) * 0.56;
    const objG = new THREE.Group();
    objG.position.set(x, -0.04, z);
    objG.rotation.set(-z * 0.2, 0, -x * 0.22);
    turret.add(objG);
    const len = [0.50, 0.68, 0.86, 1.02][idx];
    objG.add(torno([[0.195, 0.04], [0.195, -0.11], [0.172, -0.13]], 'plasticoEscuro', 0x10161e, 18));
    objG.add(torno([[0.172, -0.13], [0.168, -0.14 - len * 0.65], [0.14, -0.14 - len * 0.82], [0.122, -0.15 - len], [0.086, -0.24 - len], [0.066, -0.27 - len]], 'inox', null, 20));
    const faixaCor = cilindro(0.175, 0.175, 0.095, 'plastico', new THREE.Color(lens.cor).getHex(), 20);
    faixaCor.position.y = -0.15 - len * 0.26; objG.add(faixaCor);
    if (lens.oleo) {
      const fxOl = cilindro(0.171, 0.171, 0.058, 'plasticoEscuro', 0x10161e, 20);
      fxOl.position.y = -0.26 - len * 0.34; objG.add(fxOl);
    }
    const frontL = cilindro(0.06, 0.06, 0.024, 'vidro', 0x58b4d4, 16);
    frontL.position.y = -0.285 - len; objG.add(frontL);
  });

  // 5) Condensador de Abbe (AN 1,25) + diafragma íris de 10 lâminas + cone luminoso volumétrico Köhler!
  const condG = new THREE.Group();
  condG.position.set(0, 1.06, 0.87);
  raiz.add(condG);
  condG.add(torno([[0.28, -0.30], [0.47, -0.28], [0.50, -0.12], [0.45, 0.04], [0.35, 0.14], [0.27, 0.14]], 'plasticoEscuro', 0x10161e, 22));
  const condSup = lajeArred(0.56, 0.85, 0.14, 0.06, 0.02, 'plasticoEscuro', 0x1d2530);
  condSup.position.set(0, -0.14, -0.62); condG.add(condSup);
  const irisLever = new THREE.Group();
  irisLever.position.set(0, -0.08, 0);
  condG.add(irisLever);
  const hasteIr = cilindro(0.022, 0.022, 0.34, 'inox', null, 8);
  hasteIr.rotation.z = Math.PI / 2; hasteIr.position.set(0.6, 0, 0.08); irisLever.add(hasteIr);
  const bolaIr = esfera(0.05, 'plasticoEscuro', 0x10161e); bolaIr.position.set(0.76, 0, 0.08); irisLever.add(bolaIr);

  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffefbf, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const lowerBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.31, 0.36, 20, 1, true), beamMat);
  lowerBeam.position.set(0, 0.82, 0.87); lowerBeam.userData.ignorarRaio = true; raiz.add(lowerBeam);
  const upperBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.25, 1.25, 20, 1, true), beamMat);
  upperBeam.position.set(0, 1.76, 0.87); upperBeam.userData.ignorarRaio = true; raiz.add(upperBeam);

  // 6) Platina mecânica X/Y (sobe/desce com Macrométrico!) + Charriot + Lâmina Câmara de Neubauer + gota de óleo
  const stage = new THREE.Group();
  stage.position.set(0, 2.24, 0.86);
  raiz.add(stage);
  const brPl = lajeArred(0.76, 0.66, 0.44, 0.06, 0.025, 'plasticoEscuro', 0x1d2530);
  brPl.position.set(0, -0.16, -1.14); stage.add(brPl);
  const plBase = lajeArred(2.66, 1.98, 0.175, 0.14, 0.028, 'plasticoEscuro', 0x10161e); stage.add(plBase);
  const plTrim = lajeArred(2.68, 2.0, 0.026, 0.14, 0.008, 'inox'); plTrim.position.y = 0.095; stage.add(plTrim);
  const aroPl = malha(new THREE.TorusGeometry(0.26, 0.026, 8, 22), 'inox');
  aroPl.rotation.x = Math.PI / 2; aroPl.position.y = 0.125; stage.add(aroPl);

  const camara = camaraNeubauer3D({ getCorada: getAzulMetileno, getGrade, getOleo });
  camara.position.set(-0.159, 0.123, 0);
  stage.add(camara);

  // 7) Botões coaxiais recartilhados Macrométrico + Micrométrico (ambos os lados) + Charriot + Reostato
  const criarDial = (r, w, x, y, z, eixo, chave, cor, aroCor) => {
    const dG = new THREE.Group();
    dG.position.set(x, y, z);
    const body = cilindro(r, r, w, chave, cor, 22);
    if (eixo === 'x') body.rotation.z = Math.PI / 2;
    else if (eixo === 'z') body.rotation.x = Math.PI / 2;
    dG.add(body);
    const aroD = malha(new THREE.TorusGeometry(r * 0.94, 0.018, 6, 22), 'plastico', aroCor);
    if (eixo === 'x') aroD.rotation.y = Math.PI / 2;
    else if (eixo === 'y') aroD.rotation.x = Math.PI / 2;
    dG.add(aroD);
    return dG;
  };
  const macroD = criarDial(0.42, 0.21, 0.98, 1.49, -1.10, 'x', 'plasticoEscuro', 0x1d2530, 0x52e0f0); raiz.add(macroD);
  const microD = criarDial(0.23, 0.16, 1.18, 1.49, -1.10, 'x', 'inox', null, 0x58d8a2); raiz.add(microD);
  const macroE = criarDial(0.42, 0.21, -0.98, 1.49, -1.10, 'x', 'plasticoEscuro', 0x1d2530, 0x52e0f0); raiz.add(macroE);
  const microE = criarDial(0.23, 0.16, -1.18, 1.49, -1.10, 'x', 'inox', null, 0x58d8a2); raiz.add(microE);
  const reostato = criarDial(0.155, 0.13, 1.08, 0.42, 2.02, 'z', 'plasticoEscuro', 0x1d2530, 0xffe49e); raiz.add(reostato);

  let angTur = -getObjetiva() * lensStep;
  aoAtualizar(g, (anim) => {
    const dt = Math.min(0.06, anim?.dt ?? 0.016);
    const objIdx = Math.max(0, Math.min(3, Math.round(getObjetiva() ?? 2)));
    const alvoAng = -objIdx * lensStep;
    const diff = Math.atan2(Math.sin(alvoAng - angTur), Math.cos(alvoAng - angTur));
    angTur += diff * Math.min(1, dt * 8);
    turret.rotation.y = angTur;

    const mac = Math.max(0, Math.min(1, getMacro() ?? 0.5));
    const mic = Math.max(0, Math.min(1, getMicro() ?? 0.5));
    stage.position.y = 2.02 + mac * 0.44;
    macroD.rotation.x = mac * TAU * 1.5;
    macroE.rotation.x = mac * TAU * 1.5;
    microD.rotation.x = mic * TAU * 3.0;
    microE.rotation.x = mic * TAU * 3.0;

    const luz = Math.max(0, Math.min(1, getLuz() ?? 0.82));
    const diaf = Math.max(0.15, Math.min(1, getDiafragma() ?? 0.7));
    lampMat.emissiveIntensity = luz > 0 ? 0.2 + luz * 1.6 : 0;
    beamMat.opacity = luz * diaf * 0.24;
    irisLever.rotation.y = (diaf - 0.5) * 0.85;
    reostato.rotation.z = -luz * 4.2;

    const [, x, z] = getCampo();
    camara.position.x = -0.159 - x * ESCALA_NEUBAUER_MM;
    camara.position.z = -z * ESCALA_NEUBAUER_MM;
    camara.visible = getMontada();
  });

  g.userData.partes = { revolver: turret, platina: stage, camara, oculares: head, macro: macroD, micro: microD, reostato };
  return g;
}

// ============================================================================
// 2) ESPECTRÔMETRO SHIMADZU RAYNY EDX-720 + MONITOR EDS/UV-VIS (portado de Células)
// ============================================================================
function texLogoRayny() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ebeae4';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#3362b8';
  ctx.font = '800 68px system-ui, sans-serif';
  ctx.fillText('Ray', 38, 112);
  ctx.strokeStyle = '#3362b8';
  ctx.lineWidth = 5;
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.strokeText('ny', 118, 166);
  ctx.fillStyle = '#3b424c';
  ctx.font = '700 17px monospace';
  ctx.fillText('EDX-720', 42, 150);
  ctx.fillStyle = '#b6353a';
  ctx.fillRect(42, 180, 18, 12);
  ctx.fillStyle = '#404854';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('SHIMADZU · EDS', 66, 191);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function texPainelRayny() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d8dad5';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#9aa09a';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 496, 176);
  const inds = ['POWER', 'X-RAY', 'SHUTTER', 'READY', 'LOCK', 'EDX ON'];
  ctx.textAlign = 'center';
  for (let i = 0; i < inds.length; i++) {
    const lx = 48 + i * 82;
    ctx.fillStyle = '#343e44';
    ctx.beginPath(); ctx.arc(lx, 34, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#31363c';
    ctx.font = '700 11px monospace';
    ctx.fillText(inds[i], lx, 56);
  }
  for (const [bx, lbl] of [[116, 'START'], [208, 'CLOSE'], [304, 'OPEN'], [396, 'STOP']]) {
    ctx.fillStyle = '#28333d';
    ctx.beginPath(); ctx.arc(bx, 126, 26, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#252a30'; ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(lbl, bx, 90);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Desenha espectro EDS (portado de Células/edsSpectrum.js) ou espectro UV-Vis OD600/Cor num contexto 2D! */
export function desenharEspectroEDS(ctx, { elementos = [], ativo = true, modo = 'edx', od600 = 1.15, abs420 = 0.42, abs520 = 0.24, w = 480, h = 280 } = {}) {
  ctx.save();
  ctx.fillStyle = '#0b1726';
  ctx.fillRect(0, 0, w, h);
  const left = 44, right = w - 16, top = 46, bottom = h - 38;
  ctx.fillStyle = '#7ce4f5';
  ctx.font = '700 13px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(modo === 'edx' ? 'SHIMADZU RAYNY EDX-720 · FLUORESCÊNCIA DE RAIOS X (keV)' : 'ESPECTROFOTÔMETRO UV-VIS · OD600 BIOMASSA & COR (420–600 nm)', 12, 20);

  // Grade
  for (let i = 0; i <= 4; i++) {
    const gy = bottom - (i / 4) * (bottom - top);
    ctx.strokeStyle = i === 0 ? '#688297' : '#22364a';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(left, gy); ctx.lineTo(right, gy); ctx.stroke();
  }

  if (modo === 'uvvis') {
    // Espectro de absorbância UV-Vis (350..700 nm) destacando 420 nm (Cor EBC), 520 nm (Antocianinas) e 600 nm (OD600 Leveduras!)
    const lMin = 350, lMax = 700;
    const gx = (nm) => left + ((nm - lMin) / (lMax - lMin)) * (right - left);
    const sig = (nm) => {
      const base = Math.max(0.04, od600 * 0.65 * Math.pow(600 / nm, 0.7));
      const p420 = abs420 * Math.exp(-0.5 * ((nm - 420) / 36) ** 2);
      const p520 = abs520 * Math.exp(-0.5 * ((nm - 520) / 34) ** 2);
      return base + p420 + p520;
    };
    const maxA = Math.max(1.5, sig(420), sig(520), od600) * 1.15;
    const gy = (a) => bottom - (a / maxA) * (bottom - top);

    ctx.beginPath();
    for (let nm = lMin; nm <= lMax; nm += 4) {
      const x = gx(nm), y = gy(sig(nm));
      if (nm === lMin) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.lineTo(right, bottom); ctx.lineTo(left, bottom); ctx.closePath();
    const gr = ctx.createLinearGradient(0, top, 0, bottom);
    gr.addColorStop(0, 'rgba(56,189,248,0.42)');
    gr.addColorStop(1, 'rgba(56,189,248,0.04)');
    ctx.fillStyle = gr; ctx.fill();

    ctx.beginPath();
    for (let nm = lMin; nm <= lMax; nm += 4) {
      const x = gx(nm), y = gy(sig(nm));
      if (nm === lMin) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2; ctx.stroke();

    // Marcadores 420 nm, 520 nm e 600 nm (OD600)
    for (const [nm, lbl, cor, val] of [
      [420, `420nm (${abs420.toFixed(2)})`, '#fbbf24', abs420],
      [520, `520nm (${abs520.toFixed(2)})`, '#f472b6', abs520],
      [600, `OD600 = ${od600.toFixed(2)}`, '#4ade80', od600],
    ]) {
      const x = gx(nm), y = gy(sig(nm));
      ctx.strokeStyle = cor; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(x, top + 12); ctx.lineTo(x, bottom); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill();
      ctx.font = '700 11px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(lbl, Math.min(right - 46, Math.max(left + 46, x)), top + 10);
    }
    ctx.fillStyle = '#b4c7d9'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
    for (let nm = 350; nm <= 700; nm += 50) ctx.fillText(`${nm}`, gx(nm), bottom + 14);
    ctx.fillText('Comprimento de onda (nm) · Biomassa & Cor', (left + right) / 2, bottom + 29);
    ctx.restore();
    return;
  }

  // Modo EDS / XRF (portado de Células/js/modules/edsSpectrum.js!)
  const maxKev = 10;
  const graphX = (kev) => left + (kev / maxKev) * (right - left);
  const peaks = elementos.filter((e) => Number.isFinite(e.kev) && e.kev >= 0);
  const signal = (kev) => 0.105 * (1 - Math.exp(-kev * 5)) * Math.exp(-kev * 0.48)
    + peaks.reduce((sum, e) => sum + (Math.max(0, e.wt) / 55) * Math.exp(-0.5 * ((kev - e.kev) / 0.11) ** 2), 0);
  const steps = 260;
  const vals = ativo ? Array.from({ length: steps + 1 }, (_, i) => signal((i / steps) * maxKev)) : [];
  const ceil = 1.15 * Math.max(0.08, ...vals, ...peaks.map((e) => (ativo ? signal(e.kev) : 0)));
  const graphY = (v) => bottom - (v / ceil) * (bottom - top);

  ctx.fillStyle = '#b4c7d9'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
  for (let kev = 0; kev <= maxKev; kev += 2) {
    const gx = graphX(kev);
    ctx.strokeStyle = kev ? '#22364a' : '#688297';
    ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(gx, bottom + 3); ctx.stroke();
    ctx.fillText(String(kev), gx, bottom + 14);
  }
  ctx.fillText('Energia de Raios X (keV)', (left + right) / 2, bottom + 29);

  if (!ativo) {
    ctx.fillStyle = '#fbbf24'; ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText('Câmara aberta · feche (CLOSE) e pressione START', (left + right) / 2, (top + bottom) / 2);
    ctx.restore();
    return;
  }
  ctx.beginPath();
  vals.forEach((v, i) => {
    const px = left + (i / steps) * (right - left), py = graphY(v);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.lineTo(right, bottom); ctx.lineTo(left, bottom); ctx.closePath();
  const gr = ctx.createLinearGradient(0, top, 0, bottom);
  gr.addColorStop(0, 'rgba(60,218,244,0.38)');
  gr.addColorStop(1, 'rgba(60,218,244,0.03)');
  ctx.fillStyle = gr; ctx.fill();

  ctx.beginPath();
  vals.forEach((v, i) => {
    const px = left + (i / steps) * (right - left), py = graphY(v);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = '#65e6fa'; ctx.lineWidth = 1.8; ctx.stroke();

  const lanes = [left - 40, left - 40];
  for (const e of [...peaks].sort((a, b) => a.kev - b.kev)) {
    const px = graphX(e.kev), py = graphY(signal(e.kev));
    const lane = px - lanes[0] >= 36 || lanes[0] <= lanes[1] ? 0 : 1;
    const lx = Math.min(right - 16, Math.max(px, lanes[lane] + 36, left + 14));
    lanes[lane] = lx;
    const ly = 35 + lane * 18;
    ctx.strokeStyle = e.color; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, ly + 8); ctx.lineTo(lx, ly + 4); ctx.stroke();
    ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(px, py, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#152438'; ctx.fillRect(lx - 14, ly - 8, 28, 15);
    ctx.fillStyle = '#eef7ff'; ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText(e.symbol, lx, ly + 3);
  }
  ctx.restore();
}

export function espectrometroEDX({
  getEnergia = () => true,
  escala = 1,
  getFechada = () => true,
  getLendo = () => true,
  getModo = () => 'edx', // 'edx' | 'uvvis'
  getDados = null,
  comMonitor = true,
  nome = 'Espectrômetro Shimadzu Rayny EDX-720',
} = {}) {
  const g = grupo(nome);
  const u = 0.175 * escala; // ~0,42 m largura na bancada
  const raiz = new THREE.Group();
  raiz.scale.setScalar(u);
  g.add(raiz);

  // 1) Carcaça em U contínua (idêntica ao Rayny EDX-720 de Células/electronMicroscopeModel.js!)
  const shpU = new THREE.Shape();
  [[-1.18, -1.105], [1.18, -1.105], [1.18, 0.69], [0.915, 0.69], [0.915, -0.81], [-0.915, -0.81], [-0.915, 0.69], [-1.18, 0.69]]
    .forEach(([x, z], i) => (i === 0 ? shpU.moveTo(x, -z) : shpU.lineTo(x, -z)));
  shpU.closePath();
  const geoU = new THREE.ExtrudeGeometry(shpU, { depth: 1.54, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 3 });
  geoU.rotateX(-Math.PI / 2);
  geoU.computeVertexNormals();
  const shellU = malha(geoU, 'plastico', 0xebeae4);
  shellU.position.y = 0.03;
  raiz.add(shellU);

  // Pedestal frontal semicircular + painel inclinado trapezoidal de 4 botões (START, CLOSE, OPEN, STOP + 6 LEDs!)
  const pedF = cilindro(0.86, 0.88, 0.66, 'plastico', 0xebeae4, 28);
  pedF.position.set(0, 0.33, 0.14); raiz.add(pedF);
  const panelMount = new THREE.Group();
  panelMount.position.set(0, 0.69, 1.005);
  panelMount.rotation.x = -0.68;
  raiz.add(panelMount);
  const cxP = caixa(0.97, 0.37, 0.18, 'plastico', 0xebeae4); cxP.position.z = -0.09; panelMount.add(cxP);
  const texP = texPainelRayny();
  if (texP) {
    const faceP = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.34), new THREE.MeshStandardMaterial({ map: texP, roughness: 0.34 }));
    faceP.position.z = 0.004; panelMount.add(faceP);
  }
  const pX = (x) => (x / 512 - 0.5) * 0.92;
  const pY = (y) => (0.5 - y / 192) * 0.34;
  const leds = [];
  for (let i = 0; i < 6; i++) {
    const ld = esfera(0.014, i === 0 ? 'led' : 'ledOff');
    ld.position.set(pX(48 + i * 82), pY(34), 0.01);
    panelMount.add(ld);
    leds.push(ld);
  }
  const bts = {};
  for (const [bx, cor, k] of [[116, 0x2bb673, 'btStart'], [208, 0x3b74c8, 'btClose'], [304, 0x3b74c8, 'btOpen'], [396, 0xd94854, 'btStop']]) {
    const cap = cilindro(0.042, 0.045, 0.018, 'plastico', cor, 18);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(pX(bx), pY(126), 0.016);
    panelMount.add(cap);
    bts[k] = cap;
  }

  // 2) Cuba interna inox + carrossel giratório de 12 posições de amostra + feixes fluorescentes de raios X!
  const bowlExt = cilindro(0.76, 0.76, 0.24, 'inox', null, 28); bowlExt.position.set(0, 0.66, 0.08); raiz.add(bowlExt);
  const bowlInt = cilindro(0.70, 0.70, 0.22, 'plasticoEscuro', 0x1d2530, 26); bowlInt.position.set(0, 0.68, 0.08); raiz.add(bowlInt);

  const turret = new THREE.Group();
  turret.position.set(0, 0.80, 0.08);
  raiz.add(turret);
  turret.add(cilindro(0.60, 0.60, 0.055, 'plastico', 0xf8fafc, 28));
  const hubC = cilindro(0.15, 0.15, 0.09, 'inox', null, 18); hubC.position.y = 0.03; turret.add(hubC);
  const coresCup = [0xef4444, 0x22c55e, 0xfbbf24, 0x3b82f6, 0xd946ef, 0xf97316];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const wx = Math.cos(a) * 0.42, wz = Math.sin(a) * 0.42;
    const poco = cilindro(0.072, 0.072, 0.062, 'plasticoEscuro', 0x111827, 12); poco.position.set(wx, 0.008, wz); turret.add(poco);
    const cup = cilindro(0.05, 0.05, 0.024, 'plastico', coresCup[i % 6], 12); cup.position.set(wx, 0.04, wz); turret.add(cup);
  }

  const xrayRays = new THREE.Group();
  xrayRays.position.set(0, 0.85, 0.08);
  xrayRays.visible = false;
  raiz.add(xrayRays);
  const rPrim = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.048, 0.56, 10), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.75 }));
  rPrim.position.y = 0.30; xrayRays.add(rPrim);
  for (const [ex, ey, ez, hex] of [[-0.24, 0.36, 0.12, 0xec4899], [-0.14, 0.44, -0.14, 0x84cc16], [0.18, 0.42, 0.10, 0x0ea5e9], [0.26, 0.34, -0.12, 0xa855f7]]) {
    const tv = V(ex, ey, ez);
    const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.008, tv.length(), 8), new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.82 }));
    bm.position.copy(tv).multiplyScalar(0.5);
    bm.quaternion.setFromUnitVectors(V(0, 1, 0), tv.clone().normalize());
    xrayRays.add(bm);
  }

  // 3) Cúpula cilíndrica motorizada branca com aro cromado e logo azul "Rayny EDX-720 · SHIMADZU"!
  const dome = new THREE.Group();
  dome.position.set(0, 0.66, 0.08);
  raiz.add(dome);
  const dCil = cilindro(0.68, 0.71, 1.06, 'plastico', 0xebeae4, 28); dCil.position.y = 0.56; dome.add(dCil);
  const dTop = esfera(0.68, 'plastico', 0xebeae4); dTop.scale.set(1, 0.24, 1); dTop.position.y = 1.09; dome.add(dTop);
  const dAro = cilindro(0.725, 0.725, 0.08, 'inox', null, 28); dAro.position.y = 0.04; dome.add(dAro);
  const texLogo = texLogoRayny();
  if (texLogo) {
    const logoM = new THREE.Mesh(
      new THREE.CylinderGeometry(0.708, 0.716, 0.44, 18, 1, true, -0.34, 0.68),
      new THREE.MeshStandardMaterial({ map: texLogo, roughness: 0.32 }),
    );
    logoM.position.y = 0.62;
    dome.add(logoM);
  }

  // 4) Monitor compacto ao lado exibindo ao vivo o espectro EDS (keV) ou UV-Vis (OD600 / Cor)!
  let cvMon = null, ctxMon = null, texMon = null, monG = null;
  if (comMonitor) {
    monG = new THREE.Group();
    monG.position.set(1.98, 0, -0.08);
    monG.rotation.y = -0.22;
    raiz.add(monG);
    const bm = caixa(0.88, 0.06, 0.62, 'plasticoEscuro', 0x111827); bm.position.y = 0.03; monG.add(bm);
    const hm = caixa(0.16, 0.56, 0.1, 'plasticoEscuro', 0x1f2937); hm.position.set(0, 0.32, -0.1); monG.add(hm);
    const mm = caixa(1.48, 0.96, 0.1, 'plasticoEscuro', 0x0f172a); mm.position.set(0, 0.96, 0); monG.add(mm);
    if (typeof document !== 'undefined') {
      cvMon = document.createElement('canvas');
      cvMon.width = 480; cvMon.height = 290;
      ctxMon = cvMon.getContext('2d');
      texMon = new THREE.CanvasTexture(cvMon);
      texMon.colorSpace = THREE.SRGBColorSpace;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.85), new THREE.MeshBasicMaterial({ map: texMon }));
      scr.position.set(0, 0.96, 0.056);
      monG.add(scr);
      aoAtualizar(scr, () => { scr.visible = getEnergia(); });
    }
  }

  let lift = getFechada() ? 0 : 1;
  let lastDraw = -1;
  aoAtualizar(g, (anim) => {
    const dt = Math.min(0.06, anim?.dt ?? 0.016);
    const t = anim?.t ?? 0;
    const fech = !!getFechada();
    const lend = !!getLendo() && fech;
    const modo = getModo?.() || 'edx';

    lift += ((fech ? 0 : 1) - lift) * Math.min(1, dt * 6);
    dome.position.y = 0.66 + lift * 0.92;
    if (getEnergia() && (lend || !fech)) turret.rotation.y += dt * (lend ? 0.85 : 0.25);
    xrayRays.visible = lend && lift < 0.25;
    if (xrayRays.visible) xrayRays.rotation.y = t * 1.4;

    const states = ['led', lend ? 'ledAmarelo' : 'ledOff', lend ? 'ledAmarelo' : 'ledOff', fech ? 'led' : 'ledOff', fech ? 'led' : 'ledOff', lend ? 'led' : 'ledOff'];
    leds.forEach((ld, i) => {
      const chave = getEnergia() ? states[i] : 'ledOff';
      if (ld.userData.matKey !== chave) { ld.material = material(chave); ld.userData.matKey = chave; }
    });

    if (getEnergia() && ctxMon && texMon && (Math.abs(t - lastDraw) > 0.2 || anim?.frameFixo != null)) {
      lastDraw = t;
      const d = getDados ? getDados() : { od600: 1.18, abs420: 0.44, abs520: 0.26, elementos: elementosEDXParaAmostra({}, 'cachaca') };
      desenharEspectroEDS(ctxMon, {
        elementos: d.elementos,
        ativo: fech,
        modo,
        od600: d.od600,
        abs420: d.abs420,
        abs520: d.abs520,
        w: 480,
        h: 290,
      });
      texMon.needsUpdate = true;
    }
  });

  detalharLab('edx', raiz, 1, { cupula: dome, monitor: monG });
  g.userData.partes = { ...bts, cupula: dome, carrossel: turret, monitor: monG };
  return g;
}

// ============================================================================
// 3) Embalagens de levedura e estação de reidratação e sedimentação
// ============================================================================
const ROTULOS_LEVEDURA = {
  ca11: ['CA-11', 'Levedura seca', 'Cachaça', '#1d5144', '#ecece0'],
  fermoale_ay3: ['FERMOALE\nAY3', 'AEB BREWING', 'Cerveja ale', '#8f2038', '#faf3e6'],
  ec1118: ['EC-1118', 'LALVIN', 'Vinho', '#922b32', '#e5e8ec'],
  lalvin_71b: ['71B', 'LALVIN', 'Vinho', '#643451', '#e9e7ea'],
  redstar: ['PREMIER\nCUVÉE', 'RED STAR', 'Vinho', '#204274', '#e6ebf2'],
  levulia: ['LEVULIA\nALCOMENO', 'AEB', 'Cultura enológica', '#4e376d', '#f3edf5'],
  viniferm: ['VINIFERM\nELITE', 'AGROVIN', 'Vinho', '#353c48', '#f5eee1'],
  pao: ['FERMENTO\nDE PÃO', 'Panificação', 'Levedura', '#24447e', '#f7edd1'],
  modificada: ['MODIFICADA', 'Levedura', 'Modelo didático', '#176073', '#e5f0ee'],
  caipira: ['PÉ-DE-CUBA\nCAIPIRA', 'Fermento artesanal', 'Cachaça', '#825017', '#faedcb'],
};

// Gera a arte na proporção física da etiqueta. Nas peças redondas, a largura é o comprimento do arco.
function imprimirRotulo(geo, largura, altura, [titulo, topo, rodape, tinta, papel]) {
  const mat = new THREE.MeshBasicMaterial({ color: papel, toneMapped: false });
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    const w = c.width = 512;
    const h = c.height = Math.round(w * altura / largura);
    const ctx = c.getContext('2d');
    ctx.fillStyle = papel;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = tinta;
    ctx.fillRect(0, 0, w, h * 0.24);
    ctx.fillRect(0, h * 0.95, w, h * 0.05);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 42px system-ui, sans-serif';
    ctx.fillText(topo.toUpperCase(), w / 2, h * 0.12, w * 0.88);
    const linhas = titulo.split('\n');
    for (const [i, linha] of linhas.entries()) {
      ctx.fillStyle = tinta;
      let tamanho = Math.min(h * 0.26, 106);
      do {
        ctx.font = `900 ${tamanho}px system-ui, sans-serif`;
        if (ctx.measureText(linha).width <= w * 0.88) break;
        tamanho -= 2;
      } while (tamanho > 24);
      ctx.fillText(linha, w / 2, h * (linhas.length === 1 ? 0.53 : 0.43 + i * 0.22));
    }
    ctx.font = '600 34px system-ui, sans-serif';
    ctx.fillText(rodape, w / 2, h * 0.85, w * 0.85);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    mat.color.set(0xffffff);
    mat.map = tex;
  }
  const m = new THREE.Mesh(geo, mat);
  m.userData.rotulo = true;
  return m;
}

function etiquetaCurva(raio, altura, arco, dados) {
  const geo=geometriaEtiquetaCurva({perfil:[[raio,-altura/2],[raio,altura/2]],
    yMin:-altura/2,yMax:altura/2,segmentos:48,angulo:arco});
  const o=imprimirRotulo(geo,geo.userData.etiquetaCurva.largura,altura,dados);
  o.userData.rotuloCurvo=true;
  return o;
}

function anel(raio, espessura, chave, altura) {
  const m = malha(new THREE.TorusGeometry(raio, espessura, 8, 48), chave);
  m.rotation.x = -Math.PI / 2;
  m.position.y = altura;
  return m;
}

export function pacoteLevedura3D(cepaId = 'ca11', { escala = 1 } = {}) {
  const cepa = obterCepa(cepaId);
  const dados = ROTULOS_LEVEDURA[cepa.id];
  const g = grupo(`Levedura ${cepa.nome}`);
  g.scale.setScalar(escala);

  if (cepa.embalagem === 'pote_caipira') {
    const vidro = torno([[0, 0.002], [0.036, 0.002], [0.043, 0.009], [0.046, 0.017], [0.046, 0.082], [0.041, 0.091], [0.038, 0.101]], 'vidro', null, 48);
    const calda = cilindro(0.043, 0.041, 0.062, 'liquido', 0xb28337, 48);
    calda.position.y = 0.043;
    const espuma = cilindro(0.041, 0.043, 0.006, 'espuma', 0xf3dcaa, 48);
    espuma.position.y = 0.074;
    const tampa = cilindro(0.043, 0.043, 0.012, 'aluminio', 0xa27636, 48);
    tampa.position.y = 0.101;
    const papel = etiquetaCurva(0.046, 0.055, 2.02, dados);
    papel.position.y = 0.051;
    const verso = papel.clone();
    verso.rotation.y = Math.PI;
    g.add(vidro, calda, espuma, tampa, papel, verso,
      anel(0.038, 0.0015, 'vidro', 0.09), anel(0.0425, 0.001, 'aluminio', 0.096));
    return g;
  }

  const sache = cepa.embalagem === 'sache';
  const w = sache ? 0.08 : 0.088;
  const h = sache ? 0.102 : 0.114;
  const d = sache ? 0.012 : 0.038;
  const chave = cepa.id === 'pao' ? 'papel' : sache ? 'plastico' : 'aluminio';
  const cor = new THREE.Color(cepa.corEmbalagem).getHex();
  const corpo = lajeArred(w, d, h, 0.005, 0.003, chave, cor);
  corpo.position.y = h / 2;
  g.add(corpo);
  for (const y of [0.004, h - 0.004]) {
    const selo = lajeArred(w * 0.98, d * 0.94, 0.007, 0.002, 0.001, chave, cor);
    selo.position.y = y;
    g.add(selo);
  }
  const lw = w * 0.9, lh = h * 0.82;
  const face = imprimirRotulo(new THREE.PlaneGeometry(lw, lh), lw, lh, dados);
  // A extrusão chanfrada se estende além da espessura nominal do corpo.
  face.position.set(0, h / 2, d / 2 + 0.0032);
  const verso = face.clone();
  verso.position.z *= -1;
  verso.rotation.y = Math.PI;
  g.add(face, verso);
  return g;
}

export function estacaoLevedura3D({
  escala = 1,
  getCepa = () => 'ca11',
  getAtiva = () => true,
  getLama = () => true,
  getContaminada = () => false,
  nome = 'Estação de Leveduras, Ativação & Lama',
} = {}) {
  const g = grupo(nome);
  g.scale.setScalar(escala);
  const bandeja = lajeArred(0.67, 0.40, 0.014, 0.022, 0.004, 'inoxEscovado', 0x9daad5);
  bandeja.position.y = 0.012;
  const tapete = lajeArred(0.642, 0.373, 0.005, 0.017, 0.001, 'plasticoEscuro', 0x243b3e);
  tapete.position.y = 0.02;
  g.add(bandeja, tapete);

  const fileiras = [
    { y: 0.129, z: -0.039, ids: ['ca11', 'fermoale_ay3', 'lalvin_71b', 'redstar', 'pao'] },
    { y: 0.195, z: -0.145, ids: ['ec1118', 'levulia', 'viniferm', 'modificada'] },
  ];
  for (const { y, z, ids } of fileiras) {
    const prateleira = lajeArred(0.60, 0.083, 0.011, 0.008, 0.002, 'plasticoEscuro', 0x344c50);
    prateleira.position.set(0, y - 0.0055, z);
    g.add(prateleira);
    for (const x of [-0.288, 0.288]) {
      const suporte = caixa(0.014, y - 0.023, 0.067, 'inoxEscuro');
      suporte.position.set(x, 0.023 + (y - 0.023) / 2, z);
      g.add(suporte);
    }
    for (const [i, id] of ids.entries()) {
      const pk = pacoteLevedura3D(id, { escala: 0.88 });
      pk.position.set((i - (ids.length - 1) / 2) * 0.117, y, z);
      g.add(pk);
    }
  }

  const bequer = grupo('Reidratação');
  bequer.position.set(-0.214, 0.023, 0.108);
  g.add(bequer);
  const base = lajeArred(0.131, 0.114, 0.019, 0.012, 0.003, 'plasticoEscuro', 0x182d31);
  base.position.y = 0.01;
  const disco = cilindro(0.049, 0.049, 0.005, 'inoxEscovado', null, 48);
  disco.position.y = 0.021;
  const vidro = torno([[0, 0.024], [0.041, 0.024], [0.046, 0.029], [0.049, 0.122], [0.051, 0.126]], 'vidro', null, 48);
  const cultura = cilindro(0.0443, 0.0418, 0.05, 'liquido', 0xcaa76e, 48);
  cultura.position.y = 0.053;
  const bol = bolhas({ raio: 0.038, altura: 0.046, getTaxa: () => getAtiva() ? 0.75 : 0, n: 22, chave: 'vapor', tam: 0.0019 });
  bol.position.y = 0.03;
  const espuma = grupo('Espuma fina de reidratação');
  espuma.position.y = 0.078;
  const mao = new THREE.Object3D();
  const bolhasFinas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0035, 10, 7), material('espuma', undefined, 0xfce9bb), 60);
  for (let i = 0; i < bolhasFinas.count; i++) {
    const a = i * 2.4;
    const r = Math.sqrt(i / bolhasFinas.count) * 0.041;
    mao.position.set(Math.cos(a) * r, 0.001 + (i % 5) * 0.0009, Math.sin(a) * r);
    mao.scale.setScalar(0.66 + (i % 7) * 0.13);
    mao.updateMatrix();
    bolhasFinas.setMatrixAt(i, mao.matrix);
  }
  const manta = cilindro(0.043, 0.044, 0.006, 'espuma', 0xf4deb1, 48);
  espuma.add(manta, bolhasFinas);
  const visor = imprimirRotulo(new THREE.PlaneGeometry(0.073, 0.022), 0.073, 0.022, ['35 °C', 'HIDRATAÇÃO', '', '#284d50', '#ecf5e8']);
  visor.position.set(0, 0.013, 0.062);
  bequer.add(base, disco, vidro, cultura, bol, espuma, visor, anel(0.0505, 0.0013, 'vidro', 0.126));

  const nutrientes = grupo('Nutriente YAN');
  nutrientes.position.set(-0.066, 0.023, 0.11);
  const frasco = torno([[0, 0.001], [0.024, 0.001], [0.027, 0.007], [0.027, 0.075], [0.021, 0.084], [0.018, 0.09]], 'plastico', 0xf0f2e9, 48);
  const tampa = cilindro(0.021, 0.021, 0.015, 'plasticoAzul', 0x1d5677, 40);
  tampa.position.y = 0.093;
  const rotulo = etiquetaCurva(0.027, 0.053, 2.35, ['YAN', 'NUTRIENTE', 'Levedura', '#215c75', '#edf5f4']);
  rotulo.position.y = 0.042;
  nutrientes.add(frasco, tampa, rotulo, anel(0.0205, 0.0012, 'plasticoAzul', 0.087));
  const caipira = pacoteLevedura3D('caipira', { escala: 0.93 });
  caipira.position.set(0.052, 0.023, 0.112);
  g.add(nutrientes, caipira);

  const cone = grupo('Cone Imhoff');
  cone.position.set(0.211, 0.023, 0.099);
  g.add(cone);
  const pe = lajeArred(0.111, 0.113, 0.008, 0.009, 0.002, 'inoxEscuro');
  pe.position.y = 0.004;
  cone.add(pe, anel(0.044, 0.0024, 'inoxEscovado', 0.125));
  for (let i = 0; i < 3; i++) {
    const a = i * TAU / 3 + 0.42;
    const haste = cilindro(0.0023, 0.0028, 0.12, 'inox', null, 12);
    haste.position.set(Math.cos(a) * 0.044, 0.066, Math.sin(a) * 0.044);
    cone.add(haste);
  }
  const raioCone = (y) => 0.005 + (0.05 - 0.005) * (y - 0.02) / 0.153;
  const boca = raioCone(0.173);
  const coneVidro = torno([[0, 0.018], [0.005, 0.02], [boca, 0.173], [boca + 0.002, 0.176]], 'vidro', null, 64);
  cone.add(coneVidro, anel(boca + 0.001, 0.0012, 'vidro', 0.176));
  const camada = (baseY, topoY, chave, cor) => {
    const m = cilindro(raioCone(topoY) - 0.001, raioCone(baseY) - 0.001, topoY - baseY, chave, cor, 64);
    m.position.y = (baseY + topoY) / 2;
    cone.add(m);
    return m;
  };
  const trub = camada(0.022, 0.055, 'papel', 0x69412a);
  const lama = camada(0.055, 0.105, 'espuma', 0xe8d2a5);
  const sobrenadante = camada(0.105, 0.152, 'liquido', 0xe5b351);
  const suspensao = camada(0.022, 0.152, 'liquido', 0xc5a06b);
  const pelicula = camada(0.152, 0.154, 'papel', 0xf1ead4);
  const idCone = imprimirRotulo(new THREE.PlaneGeometry(0.102, 0.024), 0.102, 0.024, ['IMHOFF', 'SEDIMENTAÇÃO', '', '#2d4b4f', '#eef0e7']);
  idCone.position.set(0, 0.013, 0.060);
  cone.add(idCone);

  aoAtualizar(g, (anim) => {
    espuma.visible = !!getAtiva();
    espuma.scale.y = 1 + 0.11 * Math.sin((anim?.t ?? 0) * 2.5);
    visor.visible = !!getAtiva();
    trub.visible = lama.visible = sobrenadante.visible = !!getLama();
    suspensao.visible = !trub.visible;
    pelicula.visible = !!getContaminada();
    caipira.rotation.y = getCepa() === 'caipira' ? 0 : -0.06;
  });
  return g;
}



// ============================================================================
// 4) DIORAMA MACRO 3D DE CÉLULAS DE LEVEDURA & CONTAMINANTES (variações intra/inter-cepas!)
// ============================================================================
export function celulasLevedura3D({
  escala = 1,
  getCepa = () => 'ca11',
  getContaminante = () => 'nenhum',
  getAzulMetileno = () => true,
  getGeracao = () => 1,
  nome = 'Morfologia Microscópica 3D (Leveduras & Contaminantes)',
} = {}) {
  const g = grupo(nome);
  const s = escala;

  // Lâmina circular iluminada tipo campo microscópico 3D
  const disco = cilindro(0.46 * s, 0.48 * s, 0.025 * s, 'plasticoEscuro', 0x0f172a, 36);
  disco.position.y = 0.0125 * s; g.add(disco);
  const lamVid = cilindro(0.44 * s, 0.44 * s, 0.01 * s, 'vidro', 0xdbf4ff, 36);
  lamVid.position.y = 0.03 * s; g.add(lamVid);

  const celGroup = new THREE.Group();
  celGroup.position.y = 0.14 * s;
  g.add(celGroup);

  // 18 células de levedura 3D individuais com parede celular translúcida, vacúolo, núcleo, broto e cicatrizes de brotamento!
  const matParedeViva = new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.18, ...refracao(0.45), transparent: true, opacity: 0.85, clearcoat: 0.8 });
  const matParedeMorta = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.32, transparent: true, opacity: 0.88 });
  const matNucleo = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 });
  const matVacuolo = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.08, transparent: true, opacity: 0.55 });
  const matCicatriz = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5 });

  const celulas = [];
  for (let i = 0; i < 18; i++) {
    const cg = new THREE.Group();
    const ang = i * 2.39996;
    const rad = Math.sqrt((i + 0.4) / 18) * 0.34 * s;
    const y0 = (((i * 37) % 100) / 100 - 0.5) * 0.09 * s;
    cg.position.set(Math.cos(ang) * rad, y0, Math.sin(ang) * rad);
    cg.rotation.set(i * 0.5, i * 1.1, i * 0.7);
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.036 * s, 18, 14), matParedeViva);
    cg.add(corpo);
    const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.011 * s, 10, 8), matNucleo);
    nuc.position.set(-0.008 * s, 0.004 * s, 0.004 * s); cg.add(nuc);
    const vac = new THREE.Mesh(new THREE.SphereGeometry(0.014 * s, 12, 10), matVacuolo);
    vac.position.set(0.009 * s, -0.004 * s, -0.003 * s); cg.add(vac);
    // Broto filho (budding) acoplado no polo
    const broto = new THREE.Mesh(new THREE.SphereGeometry(0.02 * s, 14, 10), matParedeViva);
    broto.position.set(0.044 * s, 0.006 * s, 0); cg.add(broto);
    // 4 cicatrizes de brotamento (visíveis conforme avança a geração da lama G2..G6!)
    const cics = [];
    for (let k = 0; k < 4; k++) {
      const ca = (k / 4) * TAU + 0.7;
      const cc = new THREE.Mesh(new THREE.TorusGeometry(0.0065 * s, 0.0018 * s, 6, 12), matCicatriz);
      cc.position.set(Math.cos(ca) * 0.033 * s, Math.sin(ca) * 0.018 * s, Math.sin(ca * 2) * 0.02 * s);
      cc.lookAt(0, 0, 0);
      cc.visible = false;
      cg.add(cc);
      cics.push(cc);
    }
    cg.userData = {
      x0: cg.position.x, y0, z0: cg.position.z,
      seed: ((i * 73 + 17) % 100) / 100,
      corpo, vac, broto, cics, mortaBase: i >= 15,
    };
    celGroup.add(cg);
    celulas.push(cg);
  }

  // Contaminantes 3D (bastonetes Lactobacillus/Acetobacter, tétrades Pediococcus, células ogivais Brettanomyces, hifas Mofo!)
  const contGroup = new THREE.Group();
  contGroup.position.y = 0.14 * s;
  g.add(contGroup);
  const contMeshes = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Group();
    const a = i * 1.9 + 0.4;
    const rr = (0.1 + ((i * 41) % 100) / 100 * 0.28) * s;
    m.position.set(Math.cos(a) * rr, (((i * 29) % 100) / 100 - 0.5) * 0.07 * s, Math.sin(a) * rr);
    m.rotation.set(i * 0.4, i * 0.9, i * 0.6);
    const bast = cilindro(0.006 * s, 0.006 * s, 0.058 * s, 'plastico', 0xa855f7, 10);
    bast.rotation.z = Math.PI / 2;
    m.add(bast);
    m.userData = { x0: m.position.x, y0: m.position.y, z0: m.position.z, bast };
    contGroup.add(m);
    contMeshes.push(m);
  }

  aoAtualizar(g, (anim) => {
    const t = anim?.t ?? 0;
    const cepa = obterCepa(getCepa());
    const morf = cepa.morfologia;
    const azul = !!getAzulMetileno();
    const gen = Math.max(1, Math.round(getGeracao() ?? 1));
    const cont = CONTAMINANTES[getContaminante() || 'nenhum'] || CONTAMINANTES.nenhum;

    celulas.forEach((cg, i) => {
      const u = cg.userData;
      // Variação biológica real intra-cepa e inter-cepa!
      const varEsc = 1 + (u.seed - 0.5) * 2 * morf.variacaoIntra;
      const baseR = ((morf.tamMinUm + morf.tamMaxUm) * 0.5) / 6.2;
      const sx = baseR * varEsc * morf.alongamento * (morf.forma === 'mista_selvagem' && i % 3 === 0 ? 1.45 : 1);
      const sy = baseR * varEsc * (morf.forma === 'esferica_grande' ? 1.15 : 0.95);
      cg.scale.set(sx, sy, sy);

      // Movimento browniano sutil + pulso de brotamento!
      cg.position.set(
        u.x0 + Math.sin(t * 1.4 + i) * 0.008 * s,
        u.y0 + Math.cos(t * 1.1 + i * 1.3) * 0.006 * s,
        u.z0 + Math.sin(t * 1.2 + i * 0.7) * 0.008 * s,
      );
      const morta = u.mortaBase || (gen >= 5 && i >= 12);
      const matC = (morta && azul) ? matParedeMorta : matParedeViva;
      u.corpo.material = matC;
      u.broto.material = matC;
      u.vac.scale.setScalar(0.65 + morf.vacuoloBase * 1.4 + (gen - 1) * 0.12);

      const temBroto = !morta && (i / 18) < (morf.brotamentoBase * 1.9);
      u.broto.visible = temBroto;
      if (temBroto) {
        const bPulse = 0.55 + 0.45 * ((t * 0.35 + u.seed) % 1);
        u.broto.scale.setScalar(bPulse);
        u.broto.position.x = (0.032 + bPulse * 0.016) * s;
      }
      u.cics.forEach((cc, k) => { cc.visible = k < Math.max(0, gen - 1); });
    });

    contGroup.visible = cont.id !== 'nenhum';
    if (contGroup.visible) {
      contMeshes.forEach((m, i) => {
        const b = m.userData.bast;
        if (cont.forma === 'bastonete_longo') b.scale.set(0.9, 1.45, 0.9);
        else if (cont.forma === 'bastonete_curto') b.scale.set(1.1, 0.55, 1.1);
        else if (cont.forma === 'tetrade') b.scale.set(2.2, 0.25, 2.2);
        else if (cont.forma === 'ogival') b.scale.set(2.6, 0.65, 2.0);
        else b.scale.set(0.8, 2.4, 0.8);
        m.position.x = m.userData.x0 + Math.sin(t * 2.6 + i) * 0.012 * s;
        m.rotation.y = i + t * (cont.forma === 'bastonete_curto' ? 1.8 : 0.4);
      });
    }
  });
  return g;
}
