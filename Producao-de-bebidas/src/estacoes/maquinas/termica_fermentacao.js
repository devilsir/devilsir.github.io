// Máquinas 3D térmicas, de maltagem, fermentação e envelhecimento:
// trocador de placas, airlock, tonéis de carvalho, tambor de germinação e estufa (kilning).
import * as THREE from '../../../vendor/three.module.js';
import { grupo, aoAtualizar, clicavel, caixa, cilindro, esfera, torno, liquidoTorno, bolhas, vaporPluma, visorTexto, manometro, queimador, comInercia } from '../../render/kit.js';
import { fundirPorMaterial } from '../../render/refino.js';
import { malha, material, temaAtual } from '../../render/temas.js';
import { round } from '../../sim/chem.js';

const TAU = Math.PI * 2;

/** Trocador de calor a placas sanitário com 18 placas corrugadas, tirantes roscados e 4 bocais flangeados. */
export function trocador({ getAtivo, getTq = () => 0, getTs = () => 0, maquina = 'trocador', titulo = 'Trocador de placas' }) {
  const g = grupo(titulo, maquina);
  // Base de apoio com pés niveladores
  const base = caixa(0.95, 0.08, 0.64, 'ferro'); base.position.y = 0.04; g.add(base);
  // Pacote compacto de 18 placas inox corrugadas
  for (let i = 0; i < 18; i++) {
    const p = caixa(0.024, 0.86, 0.48, i % 2 ? 'inox' : 'inoxEscuro');
    p.position.set(-0.29 + i * 0.034, 0.78, 0);
    g.add(p);
  }
  // Placas de pressão dianteira e traseira (azul industrial) ancoradas até a base + 4 tirantes com porcas de latão
  for (const x of [-0.36, 0.36]) {
    const f = caixa(0.07, 1.24, 0.58, 'pintura', 0x245a8c);
    f.position.set(x, 0.7, 0);
    g.add(f);
  }
  for (const y of [0.34, 1.22]) for (const z of [-0.24, 0.24]) {
    const tir = cilindro(0.016, 0.016, 0.86, 'inoxEscuro', null, 8);
    tir.rotation.z = Math.PI / 2;
    tir.position.set(0, y, z);
    g.add(tir);
    for (const x of [-0.41, 0.41]) {
      const porca = cilindro(0.028, 0.028, 0.028, 'latao', null, 6);
      porca.rotation.z = Math.PI / 2;
      porca.position.set(x, y, z);
      g.add(porca);
    }
  }
  // 4 bocais flangeados (mosto quente vermelho/âmbar e água fria azul/ciano)
  const tp = (y, z, cor) => {
    const t = cilindro(0.038, 0.038, 0.28, 'pintura', cor, 12);
    t.rotation.z = Math.PI / 2; t.position.set(-0.52, y, z); g.add(t);
    const fl = cilindro(0.062, 0.062, 0.02, 'inoxEscuro', null, 12);
    fl.rotation.z = Math.PI / 2; fl.position.set(-0.65, y, z); g.add(fl);
  };
  tp(1.12, 0.16, 0xc0392b); tp(0.46, 0.16, 0xe08a3a); tp(1.12, -0.16, 0x2b7bd0); tp(0.46, -0.16, 0x58b8ff);

  const postVisT = cilindro(0.018, 0.02, 0.24, 'inoxEscuro', null, 10);
  postVisT.position.set(0, 1.32, 0.22); g.add(postVisT);
  const cxVisT = caixa(0.6, 0.34, 0.04, 'plasticoEscuro');
  cxVisT.position.set(0, 1.48, 0.225); g.add(cxVisT);
  const vis = visorTexto({ w: 0.56, h: 0.3, linhas: () => ['Entrada / saída', `${round(getTq(), 1)} °C → ${round(getTs(), 1)} °C`] });
  vis.position.set(0, 1.48, 0.25); g.add(vis);
  const b = bolhas({ raio: 0.16, altura: 0.65, getTaxa: () => (getAtivo() ? 0.65 : 0), n: 18, chave: 'co2', tam: 0.016 });
  b.position.set(0, 0.45, 0);
  g.add(b);
  clicavel(g, maquina, null, titulo);
  return g;
}

/** Airlock (válvula hidráulica de 3 peças) VERDADEIRAMENTE OCO com rolha perfurada, tubo interno de subida de CO₂,
 *  selo de água com menisco côncavo, sino flutuante oco denteado pulsante, tampa vermelha perfurada real e jatos de bolhas! */
export function airlock({ getTaxa }) {
  const g = grupo('Airlock');

  // 1) Rolha cônica de silicone cinza com furo central real
  const rolha = torno([[0.012, 0], [0.022, 0], [0.031, 0.046], [0.014, 0.046], [0.012, 0.004]], 'borracha', 0x4b5563, 24);
  g.add(rolha);

  // 2) Haste inferior oca + tubo interno central de passagem de CO₂ subindo acima do nível da água!
  const haste = malha(new THREE.CylinderGeometry(0.012, 0.011, 0.165, 18, 1, true), 'vidro');
  haste.position.y = 0.095;
  g.add(haste);
  const anelBocal = malha(new THREE.TorusGeometry(0.012, 0.002, 8, 18), 'vidro');
  anelBocal.rotation.x = Math.PI / 2;
  anelBocal.position.y = 0.178;
  g.add(anelBocal);

  // 3) Copo externo cristalino VERDADEIRAMENTE OCO com fundo côncavo, linha MAX FILL e borda superior
  const perfilCopo = [
    [0.012, 0.072],
    [0.045, 0.076],
    [0.049, 0.088],
    [0.053, 0.238],
    [0.056, 0.244],
    [0.05, 0.244],
    [0.047, 0.088],
  ];
  g.add(torno(perfilCopo, 'vidro', null, 32));
  const linhaMax = malha(new THREE.TorusGeometry(0.0518, 0.0012, 6, 28), 'papel', 0xffffff);
  linhaMax.rotation.x = Math.PI / 2;
  linhaMax.position.y = 0.162;
  g.add(linhaMax);

  // 4) Selo hidráulico de água sanitizante translúcida com menisco côncavo real!
  const agua = liquidoTorno(
    [[0.044, 0.078], [0.047, 0.088], [0.049, 0.22]],
    () => 0.158,
    () => 0xbfe6ff,
    28,
    { folga: 0.96, menisco: true, getAgita: () => getTaxa() > 0.15 },
  );
  g.add(agua);

  // 5) Sino flutuante INTERNO VERDADEIRAMENTE OCO com 6 recortes/dentes na base para escapamento de bolhas!
  const sinoG = new THREE.Group();
  sinoG.position.y = 0.12;
  g.add(sinoG);
  const sinoCorpo = torno([
    [0.026, 0],
    [0.028, 0],
    [0.028, 0.084],
    [0.024, 0.092],
    [0, 0.094],
  ], 'plasticoTranslucido', 0xe6f2ff, 24);
  sinoG.add(sinoCorpo);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const dente = caixa(0.008, 0.01, 0.003, 'plasticoTranslucido', 0xdbeafe);
    dente.position.set(Math.cos(a) * 0.027, -0.004, Math.sin(a) * 0.027);
    dente.rotation.y = -a + Math.PI / 2;
    sinoG.add(dente);
  }

  // 6) Tampa vermelha encaixada COM 6 FUROS DE EXAUSTÃO REAIS (ExtrudeGeometry vazada!)
  const shpT = new THREE.Shape();
  shpT.absarc(0, 0, 0.055, 0, TAU, false);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const f = new THREE.Path();
    f.absarc(Math.cos(a) * 0.032, Math.sin(a) * 0.032, 0.0052, 0, TAU, true);
    shpT.holes.push(f);
  }
  const geoTampa = new THREE.ExtrudeGeometry(shpT, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 24 });
  geoTampa.rotateX(-Math.PI / 2);
  const tampaTop = malha(geoTampa, 'plasticoVermelho', 0xd63228);
  tampaTop.position.y = 0.244;
  g.add(tampaTop);
  const saiaTampa = malha(new THREE.CylinderGeometry(0.0565, 0.0565, 0.018, 28, 1, true), 'plasticoVermelho', 0xd63228);
  saiaTampa.position.y = 0.24;
  g.add(saiaTampa);

  // 7) Bolhas de CO₂ saindo da borda inferior do sino (anel radial entre r=0.028..0.044!) + névoa de escape no topo
  const nBol = 14;
  const instBol = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0068, 8, 6), material('co2', undefined, 0xe8f8ff), nBol);
  instBol.frustumCulled = false;
  instBol.userData.ignorarRaio = true;
  g.add(instBol);
  const dBol = new THREE.Object3D();

  aoAtualizar(g, (anim) => {
    const taxa = Math.max(0, Math.min(1, getTaxa()));
    const t = anim?.t ?? 0;
    const freq = 2.2 + taxa * 4.5;
    // Sino sobe, inclina sutilmente e libera rajada de CO₂ quando a pressão vence o selo d'água!
    const pulso = taxa > 0.04 ? Math.pow(Math.max(0, Math.sin(t * freq)), 1.6) : 0;
    sinoG.position.y = 0.114 + pulso * 0.024 * taxa;
    sinoG.rotation.z = Math.sin(t * freq * 0.5) * 0.055 * pulso * taxa;

    const ativos = Math.round(nBol * taxa);
    instBol.count = ativos;
    if (ativos > 0) {
      for (let i = 0; i < ativos; i++) {
        const u = (t * (0.9 + taxa * 0.9) + i / ativos) % 1;
        const a = (i / ativos) * TAU + t * 0.7;
        const rad = 0.03 + 0.011 * u + Math.sin(t * 7 + i) * 0.002;
        const py = 0.106 + u * 0.068;
        const sc = (0.45 + 0.75 * u) * (u > 0.88 ? (1 - u) / 0.12 : 1);
        dBol.position.set(Math.cos(a) * rad, py, Math.sin(a) * rad);
        dBol.scale.setScalar(Math.max(0.01, sc));
        dBol.updateMatrix();
        instBol.setMatrixAt(i, dBol.matrix);
      }
      instBol.instanceMatrix.needsUpdate = true;
    }
  });
  return g;
}

/** Tonéis / barris de carvalho com bojo arqueado, 6 arcos de ferro rebitados, batoque e berço de madeira. */
export function barris({ n = 3, getNivel = () => 1, getCor = null, chave = 'madeira', maquina = 'barris' }) {
  const g = grupo('Tonéis', maquina);
  const madeira = [];
  const perfil = [];
  for (let i = 0; i <= 14; i++) {
    const y = i / 14;
    perfil.push([0.4 + 0.095 * Math.sin(Math.PI * y), y * 1.12 - 0.56]);
  }
  for (let i = 0; i < n; i++) {
    const bx = -1.25 + i * 1.25;
    const bg = new THREE.Group();
    bg.position.set(bx, 0.78, 0);
    g.add(bg);

    const b = torno(perfil, chave, null, 28);
    b.rotation.z = Math.PI / 2;
    b.userData.casca = true;
    bg.add(b);
    madeira.push(b);
    // Tampos dianteiro e traseiro rebaixados
    for (const sx of [-0.54, 0.54]) {
      const tampo = cilindro(0.39, 0.39, 0.03, 'madeiraClara', null, 24);
      tampo.rotation.z = Math.PI / 2;
      tampo.position.x = sx;
      bg.add(tampo);
      madeira.push(tampo);
    }
    // 6 arcos metálicos de cintamento
    for (const [s, rArco] of [[-0.5, 0.425], [-0.32, 0.472], [-0.12, 0.495], [0.12, 0.495], [0.32, 0.472], [0.5, 0.425]]) {
      const a = malha(new THREE.TorusGeometry(rArco, 0.014, 7, 28), 'ferro');
      a.rotation.y = Math.PI / 2;
      a.position.x = s;
      bg.add(a);
    }
    // Batoque de madeira no topo e torneirinha frontal de prova
    const bat = cilindro(0.032, 0.025, 0.055, 'cortica', null, 10);
    bat.position.y = 0.505;
    bg.add(bat);
    const torn = cilindro(0.018, 0.014, 0.09, 'latao', null, 8);
    torn.rotation.z = Math.PI / 2;
    torn.position.set(0.58, -0.18, 0);
    bg.add(torn);

    const liq = cilindro(0.38, 0.38, 1.0, 'liquido', 0xc98a2c, 22);
    liq.rotation.z = Math.PI / 2;
    bg.add(liq);
    aoAtualizar(bg, () => { liq.visible = getNivel() > 0.01; });
  }
  // Cavalete/berço de madeira com calços curvos
  const suporte = caixa(Math.max(1.6, n * 1.3), 0.16, 0.92, 'madeira'); suporte.position.y = 0.2; g.add(suporte);
  for (let i = 0; i < n; i++) {
    const bx = -1.25 + i * 1.25;
    for (const sz of [-0.34, 0.34]) {
      const calco = caixa(0.95, 0.14, 0.12, 'madeira');
      calco.position.set(bx, 0.34, sz);
      g.add(calco);
    }
  }
  if (getCor) {
    let anterior;
    aoAtualizar(g,() => {
      const cor = getCor();
      if (cor === anterior) return;
      anterior = cor;
      for (const peca of madeira) {
        peca.userData.cor = cor;
        peca.material = material(peca.userData.matKey,temaAtual(),cor);
      }
    });
  }
  clicavel(g, maquina, null, 'Tonéis');
  return g;
}

/** Tambor rotativo industrial de germinação de cevada sobre roletes trunnion tangentes exatos, coroa dentada + pinhão,
 *  porta de inspeção com visor, duto de ar umidificado e 96 grãos germinando em cascata nas aletas internas! */
export function tambor({ getGirando, maquina = 'tambor' }) {
  const g = grupo('Tambor de germinação', maquina);
  const yEixo = 1.04, rTambor = 0.72, rAnel = 0.745, rRol = 0.11;

  // 1) Corpo rotativo do tambor (cilindro inox com nervuras, coroa dentada, tampa perfurada, porta de visita e 8 aletas!)
  const t = new THREE.Group(); t.position.y = yEixo; g.add(t);
  const c = malha(new THREE.CylinderGeometry(rTambor, rTambor, 2.28, 34, 1, true), 'inoxEscovado');
  c.rotation.z = Math.PI / 2; c.userData.casca = true; t.add(c);
  // Tampos perfurados (anel frontal e traseiro com abertura axial central de ventilação!)
  for (const sx of [-1.14, 1.14]) {
    const shpEnd = new THREE.Shape();
    shpEnd.absarc(0, 0, rTambor, 0, TAU, false);
    const holeAx = new THREE.Path();
    holeAx.absarc(0, 0, 0.22, 0, TAU, true);
    shpEnd.holes.push(holeAx);
    const geoEnd = new THREE.ExtrudeGeometry(shpEnd, { depth: 0.03, bevelEnabled: false, curveSegments: 28 });
    geoEnd.rotateY(Math.PI / 2);
    const endM = malha(geoEnd, 'inoxEscuro');
    endM.position.x = sx - 0.015;
    t.add(endM);
  }
  // 2 anéis de rolamento (pistas trunnion) em aço usinado + 2 nervuras estruturais de rigidez
  for (const x of [-0.88, 0.88]) {
    const anel = malha(new THREE.TorusGeometry(rAnel, 0.032, 10, 36), 'ferro');
    anel.rotation.y = Math.PI / 2; anel.position.x = x; t.add(anel);
  }
  for (const x of [-0.46, 0.18]) {
    const nerv = malha(new THREE.TorusGeometry(rTambor + 0.012, 0.014, 8, 34), 'inoxEscuro');
    nerv.rotation.y = Math.PI / 2; nerv.position.x = x; t.add(nerv);
  }
  // Coroa dentada (24 dentes) acoplada à extremidade direita para acionamento mecânico real pelo motor!
  const coroaBase = malha(new THREE.TorusGeometry(rAnel + 0.015, 0.025, 8, 32), 'inoxEscuro');
  coroaBase.rotation.y = Math.PI / 2; coroaBase.position.x = 0.56; t.add(coroaBase);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    const dente = caixa(0.065, 0.038, 0.032, 'ferro');
    dente.position.set(0.56, Math.cos(a) * (rAnel + 0.042), Math.sin(a) * (rAnel + 0.042));
    dente.rotation.x = -a;
    t.add(dente);
  }
  // Escotilha de inspeção aparafusada (8 parafusos sextavados + dobradiça + fecho alavanca) com visor de vidro
  const escot = new THREE.Group();
  escot.position.set(-0.18, 0, rTambor + 0.01);
  t.add(escot);
  const moldEsc = malha(new THREE.TorusGeometry(0.2, 0.026, 10, 26), 'inoxEscuro');
  escot.add(moldEsc);
  const vidEsc = cilindro(0.184, 0.184, 0.014, 'vidro', null, 22);
  vidEsc.rotation.x = Math.PI / 2;
  escot.add(vidEsc);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const bolt = cilindro(0.009, 0.009, 0.018, 'inox', null, 6);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.022);
    escot.add(bolt);
  }
  const fechoEsc = caixa(0.028, 0.095, 0.024, 'latao');
  fechoEsc.position.set(0.23, 0, 0.018);
  escot.add(fechoEsc);

  // 8 aletas internas curvas de revolvimento da cevada
  for (let i = 0; i < 8; i++) {
    const f = caixa(2.16, 0.024, 0.095, 'inox');
    const a = (i / 8) * TAU;
    f.position.set(0, Math.cos(a) * 0.65, Math.sin(a) * 0.65);
    f.rotation.x = -a + 0.25;
    t.add(f);
  }

  // 2) Leito dinâmico de cevada germinando em segmento circular ESTRITAMENTE contido no raio interno (rLeito=0.655 < rTambor=0.72!)
  const leitoG = new THREE.Group();
  leitoG.position.set(0, yEixo, 0);
  g.add(leitoG);
  const rLeito = 0.655;
  const angLeito = 1.02;
  const shpLeito = new THREE.Shape();
  shpLeito.absarc(0, 0, rLeito, -Math.PI / 2 - angLeito, -Math.PI / 2 + angLeito, false);
  shpLeito.closePath();
  const geoLeito = new THREE.ExtrudeGeometry(shpLeito, { depth: 2.08, bevelEnabled: false, curveSegments: 24 });
  geoLeito.translate(0, 0, -1.04);
  geoLeito.rotateY(Math.PI / 2);
  const grao = malha(geoLeito, 'palha', 0xd8be6e);
  leitoG.add(grao);

  const nGr = 96;
  const geoGr = new THREE.SphereGeometry(0.022, 7, 5);
  geoGr.scale(1.65, 0.65, 0.75);
  const instGr = new THREE.InstancedMesh(geoGr, material('palha', undefined, 0xe4cc7a), nGr);
  instGr.frustumCulled = false;
  instGr.userData.ignorarRaio = true;
  g.add(instGr);
  const dGr = new THREE.Object3D();

  // 3) Cavaletes estruturais com 4 ROLETES TRUNNION TANGENTES EXATOS (rAnel + rRol = 0.855 a ±38°!)
  const angRol = 0.66; // ~38°
  const distCent = rAnel + rRol + 0.008;
  const zRol = Math.sin(angRol) * distCent;
  const yRol = yEixo - Math.cos(angRol) * distCent;
  const roletes = [];
  for (const x of [-0.88, 0.88]) {
    const baseC = caixa(0.24, 0.14, 1.38, 'ferro'); baseC.position.set(x, 0.07, 0); g.add(baseC);
    for (const sgn of [-1, 1]) {
      const manc = caixa(0.2, yRol, 0.18, 'ferro'); manc.position.set(x, yRol / 2, sgn * zRol); g.add(manc);
      const rolG = new THREE.Group();
      rolG.position.set(x, yRol, sgn * zRol);
      g.add(rolG);
      const rol = cilindro(rRol, rRol, 0.14, 'inox', null, 18);
      rol.rotation.z = Math.PI / 2;
      rolG.add(rol);
      const cuboR = cilindro(0.036, 0.036, 0.22, 'inoxEscuro', null, 10);
      cuboR.rotation.z = Math.PI / 2;
      rolG.add(cuboR);
      roletes.push(rolG);
    }
  }

  // 4) Trem de força COAXIAL (pedestal soldado ao piso + motor aletado + caixa de ligação + redutor + mancal + PINHÃO 12 DENTES engrenado!)
  const angPin = 0.98;
  const distPin = (rAnel + 0.036) + 0.115; // 0.896 m (distância exata de engrenamento coroa ↔ pinhão!)
  const yPin = yEixo - Math.cos(angPin) * distPin; // ~0.541 m
  const zPin = Math.sin(angPin) * distPin;         // ~0.744 m

  const pedMot = caixa(0.76, yPin - 0.135, 0.36, 'ferro');
  pedMot.position.set(0.84, (yPin - 0.135) / 2, zPin);
  g.add(pedMot);
  const sapataMot = caixa(0.84, 0.04, 0.44, 'inoxEscuro');
  sapataMot.position.set(0.84, 0.02, zPin);
  g.add(sapataMot);

  // Motor elétrico trifásico com 8 aletas de refrigeração, ventoinha traseira e caixa de ligação superior
  const motor = cilindro(0.145, 0.145, 0.36, 'pintura', 0x1e5686, 20);
  motor.rotation.z = Math.PI / 2;
  motor.position.set(1.04, yPin, zPin);
  g.add(motor);
  for (let i = 0; i < 8; i++) {
    const alM = malha(new THREE.TorusGeometry(0.15, 0.008, 6, 22), 'pintura', 0x164268);
    alM.rotation.y = Math.PI / 2;
    alM.position.set(0.90 + i * 0.038, yPin, zPin);
    g.add(alM);
  }
  const calotaMot = esfera(0.142, 'pintura', 0x164268);
  calotaMot.scale.set(0.45, 1, 1);
  calotaMot.position.set(1.22, yPin, zPin);
  g.add(calotaMot);
  const caixaLig = caixa(0.12, 0.075, 0.11, 'inoxEscuro');
  caixaLig.position.set(1.02, yPin + 0.165, zPin);
  g.add(caixaLig);

  // Redutor de engrenagens coaxial ao eixo do pinhão + mancal frontal de apoio no piso!
  const redutor = caixa(0.24, 0.27, 0.27, 'ferro');
  redutor.position.set(0.75, yPin, zPin);
  g.add(redutor);
  const flangeRed = cilindro(0.11, 0.11, 0.03, 'inoxEscuro', null, 18);
  flangeRed.rotation.z = Math.PI / 2;
  flangeRed.position.set(0.625, yPin, zPin);
  g.add(flangeRed);
  const pedMancPin = caixa(0.11, yPin - 0.03, 0.16, 'ferro');
  pedMancPin.position.set(0.44, (yPin - 0.03) / 2, zPin);
  g.add(pedMancPin);
  const mancPin = cilindro(0.056, 0.056, 0.08, 'inoxEscuro', null, 16);
  mancPin.rotation.z = Math.PI / 2;
  mancPin.position.set(0.44, yPin, zPin);
  g.add(mancPin);

  // Pinhão real com 12 dentes usinados + eixo passante acoplando mancal ↔ pinhão ↔ redutor (ZERO peça flutuando!)
  const pinhaoG = new THREE.Group();
  pinhaoG.position.set(0.56, yPin, zPin);
  g.add(pinhaoG);
  const pinhao = cilindro(0.094, 0.094, 0.075, 'inoxEscuro', null, 18);
  pinhao.rotation.z = Math.PI / 2;
  pinhaoG.add(pinhao);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const dp = caixa(0.07, 0.032, 0.026, 'ferro');
    dp.position.set(0, Math.cos(a) * 0.108, Math.sin(a) * 0.108);
    dp.rotation.x = -a;
    pinhaoG.add(dp);
  }
  const eixoPin = cilindro(0.026, 0.026, 0.34, 'inox', null, 12);
  eixoPin.rotation.z = Math.PI / 2;
  eixoPin.position.x = 0.03;
  pinhaoG.add(eixoPin);

  // 5) Duto axial de ar umidificado + manômetro animado + registro borboleta + junta rotativa + gabinete de controle no piso!
  const duto = cilindro(0.2, 0.2, 0.56, 'inox', null, 20); duto.rotation.z = Math.PI / 2; duto.position.set(-1.38, yEixo, 0); g.add(duto);
  const flangeDuto = cilindro(0.245, 0.245, 0.032, 'inoxEscuro', null, 20); flangeDuto.rotation.z = Math.PI / 2; flangeDuto.position.set(-1.64, yEixo, 0); g.add(flangeDuto);
  const juntaRot = cilindro(0.24, 0.24, 0.08, 'latao', null, 20); juntaRot.rotation.z = Math.PI / 2; juntaRot.position.set(-1.16, yEixo, 0); g.add(juntaRot);
  const colDuto = cilindro(0.055, 0.068, yEixo, 'inoxEscuro', null, 14); colDuto.position.set(-1.56, yEixo / 2, 0); g.add(colDuto);
  const baseColDuto = caixa(0.28, 0.05, 0.28, 'ferro'); baseColDuto.position.set(-1.56, 0.025, 0); g.add(baseColDuto);
  // Manômetro analógico animado no duto de ar umidificado (0..2.5 bar) + haste de tomada
  const hasteMan = cilindro(0.012, 0.012, 0.12, 'latao', null, 10);
  hasteMan.position.set(-1.42, yEixo + 0.24, 0);
  g.add(hasteMan);
  const manAr = manometro({
    get: () => (getGirando() ? 1.45 : 0.15),
    min: 0, max: 2.5, unidade: 'bar', titulo: 'AR ÚMIDO', raio: 0.075,
  });
  manAr.position.set(-1.42, yEixo + 0.34, 0.02);
  g.add(manAr);
  const nevoaAr = vaporPluma({ raio: 0.22, altura: 0.6, getTaxa: () => (getGirando() ? 0.55 : 0), n: 14, chave: 'vapor', tam: 0.05 });
  nevoaAr.position.set(-1.02, yEixo, 0);
  nevoaAr.rotation.z = -Math.PI / 2;
  g.add(nevoaAr);

  // Painel elétrico inox no piso (IHM de velocidade RPM, umidade 44%, temperatura 18,5°C e botão de emergência)
  const painelG = new THREE.Group();
  painelG.position.set(-1.42, 0, 0.68);
  painelG.rotation.y = 0.35;
  g.add(painelG);
  const pedPainel = cilindro(0.04, 0.045, 0.92, 'inoxEscuro', null, 12); pedPainel.position.y = 0.46; painelG.add(pedPainel);
  const sapPainel = caixa(0.28, 0.04, 0.28, 'ferro'); sapPainel.position.y = 0.02; painelG.add(sapPainel);
  const cxPainel = caixa(0.38, 0.44, 0.22, 'inox'); cxPainel.position.y = 1.12; painelG.add(cxPainel);
  const ihm = visorTexto({
    w: 0.3, h: 0.18, px: 300, fundo: '#091d2b', cor: '#7dd3fc',
    linhas: () => [
      { t: getGirando() ? 'GERMINANDO · 2.4 RPM' : 'TAMBOR PARADO', big: true, cor: getGirando() ? '#6ee7b7' : '#fbbf24' },
      { t: 'UR 44% · AR 18.5 °C', cor: '#bae6fd' },
    ],
  });
  ihm.position.set(0, 1.2, 0.114);
  painelG.add(ihm);
  const ledTamb = esfera(0.016, 'led'); ledTamb.position.set(-0.1, 1.02, 0.115); painelG.add(ledTamb);
  const btEmerg = cilindro(0.028, 0.024, 0.026, 'plasticoVermelho', 0xdc2626, 14);
  btEmerg.rotation.x = Math.PI / 2; btEmerg.position.set(0.09, 1.02, 0.12); painelG.add(btEmerg);

  const girarTambor = comInercia(2, 3.6);
  let fase = 0;
  let tiltLeito = 0;
  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const tim = anim?.t ?? 0;
    const on = !!getGirando();
    fase = girarTambor(on ? .65 : 0, anim);
    if (anim?.frameFixo != null && on) fase = tim * 0.65;
    t.rotation.x = fase;
    // Roletes trunnion e pinhão giram em sentido inverso proporcional à relação de raios!
    for (const rl of roletes) rl.rotation.x = -fase * (rAnel / rRol);
    pinhaoG.rotation.x = -fase * (rAnel / 0.115);
    const kLed = on ? 'led' : 'ledAmarelo';
    if (ledTamb.userData.matKey !== kLed) { ledTamb.material = material(kLed); ledTamb.userData.matKey = kLed; }
    tiltLeito += ((on ? 0.28 : 0) - tiltLeito) * Math.min(1, dt * 4);
    leitoG.rotation.x = tiltLeito;

    // 96 grãos de cevada acompanhando a cascata interna quando o tambor gira!
    for (let i = 0; i < nGr; i++) {
      const gx = -0.98 + ((i * 37) % 100) / 100 * 1.96;
      const aBase = (i * 0.618 * TAU + (on ? fase * 1.8 : 0)) % TAU;
      let py, pz;
      if (i < 58) {
        // Superfície dinâmica do leito circular inclinado (estritamente dentro da corda superior de grao!)
        const fracZ = (((i * 23) % 100) / 100 - 0.5) * 0.92;
        const zLoc = fracZ * 0.96;
        const yLoc = -0.335 + Math.sin(tim * 3 + i) * (on ? 0.01 : 0);
        const cT = Math.cos(tiltLeito), sT = Math.sin(tiltLeito);
        py = yEixo + (yLoc * cT - zLoc * sT);
        pz = yLoc * sT + zLoc * cT;
      } else {
        // Grãos erguidos pelas aletas caindo em cascata sobre o leito!
        const pQueda = on ? ((tim * 0.55 + (i - 58) / 38) % 1) : 0.85;
        pz = 0.44 - pQueda * 0.52;
        py = yEixo + 0.28 - pQueda * pQueda * 0.54;
      }
      dGr.position.set(gx, py, pz);
      dGr.rotation.set(aBase, i * 0.9, aBase * 0.5);
      dGr.scale.setScalar(0.75 + (i % 4) * 0.12);
      dGr.updateMatrix();
      instGr.setMatrixAt(i, dGr.matrix);
    }
    instGr.instanceMatrix.needsUpdate = true;
  });
  clicavel(g, maquina, null, 'Tambor');
  return g;
}

/** Estufa de secagem de malte (kilning) com chaminé de exaustão, piso perfurado, queimador e pluma de ar quente. */
export function estufa({ getAquecendo, getTemp, maquina = 'estufa' }) {
  const g = grupo('Estufa de secagem (kilning)', maquina);
  // Corpo de alvenaria com base de pedra, cunhais, cimalha e cintas de ferro
  const obra = new THREE.Group(); g.add(obra);
  const corpo = caixa(1.6, 1.62, 1.4, 'tijolo'); corpo.position.y = 1; corpo.userData.casca = true; g.add(corpo);
  const pecas = (w, h, d, x, y, z, chave, cor = null) => { const m = caixa(w, h, d, chave, cor); m.position.set(x, y, z); obra.add(m); return m; };
  pecas(1.78, .2, 1.58, 0, .1, 0, 'pedraSalao');
  for (const x of [-.8, .8]) for (const z of [-.7, .7]) for (let k = 0; k < 5; k++) pecas(k % 2 ? .2 : .13, .3, k % 2 ? .13 : .2, x, .36 + k * .32, z, 'pedraSalao');
  for (const [w, y, h] of [[1.72, 1.84, .07], [1.84, 1.905, .06]]) pecas(w, h, w - .2, 0, y, 0, 'pedraSalao');
  for (const y of [.52, 1.5]) pecas(1.635, .05, 1.435, 0, y, 0, 'ferro', 0x3a3d43);
  // Porta de ferro em arco com dobradiças, ferrolho e visor
  const forma = new THREE.Shape(); forma.moveTo(-.29, 0); forma.lineTo(.29, 0); forma.lineTo(.29, .42); forma.absarc(0, .42, .29, 0, Math.PI, false); forma.closePath();
  const folha = malha(new THREE.ExtrudeGeometry(forma, { depth: .045, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 2, curveSegments: 18 }), 'ferro', 0x34373d); folha.position.set(0, .3, .705); obra.add(folha);
  for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI, p = pecas(.12, .14, .12, Math.cos(a) * .39, .72 + Math.sin(a) * .39, .72, 'pedraSalao'); p.rotation.z = a; }
  for (const y of [.44, .84]) { const d = pecas(.34, .035, .02, -.13, y, .772, 'ferro', 0x202226); d.castShadow = false; }
  const visorP = cilindro(.075, .075, .03, 'latao', null, 24); visorP.rotation.x = Math.PI / 2; visorP.position.set(0, .8, .77); obra.add(visorP);
  const brasaP = cilindro(.055, .055, .034, 'brasa', 0xffa24a, 20); brasaP.rotation.x = Math.PI / 2; brasaP.position.set(0, .8, .772); g.add(brasaP);
  const macaneta = torno([[0, 0], [.012, 0], [.012, .06], [.028, .075], [.03, .1], [0, .115]], 'latao', null, 18); macaneta.rotation.x = Math.PI / 2; macaneta.position.set(.2, .62, .76); obra.add(macaneta);
  // Capela de cobre com anéis, registro e chapéu
  const capela = torno([[.76, 0], [.78, .03], [.7, .07], [.52, .2], [.36, .4], [.27, .56], [.24, .72], [.26, .74], [.26, .78], [.235, .8], [.235, 1.02], [.25, 1.04], [.25, 1.07], [.23, 1.08]], 'cobre', null, 48); capela.position.y = 1.93; obra.add(capela);
  const chapeu = torno([[.02, .16], [.12, .12], [.26, .03], [.31, 0], [.3, -.012], [.1, .08], [0, .1]], 'cobre', null, 40); chapeu.position.y = 3.12; obra.add(chapeu);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .4, h = pecas(.018, .16, .018, Math.cos(a) * .21, 3.07, Math.sin(a) * .21, 'ferro', 0x202226); h.castShadow = false; }
  const damper = pecas(.3, .022, .05, .34, 2.78, 0, 'latao'); damper.rotation.z = .3;
  fundirPorMaterial(obra);
  aoAtualizar(g, (anim) => { const on = getAquecendo(); brasaP.visible = on; if (on) brasaP.scale.setScalar(1 + Math.sin((anim?.t ?? 0) * 9) * .03); });
  // Piso perfurado + camada de malte verde/dourado
  const grade = caixa(1.42, 0.05, 1.24, 'inoxEscuro'); grade.position.y = 1.2; g.add(grade);
  const cama = caixa(1.36, 0.16, 1.18, 'palha', 0xdeb962); cama.position.y = 1.3; g.add(cama);
  const ar = vaporPluma({ raio: 0.55, altura: 1.45, getTaxa: () => (getAquecendo() ? 0.8 : 0), n: 24, tam: 0.075 });
  ar.position.y = 0.32; g.add(ar);
  const vapTop = vaporPluma({ raio: 0.2, altura: 0.7, getTaxa: () => (getAquecendo() ? 0.75 : 0), n: 14, tam: 0.07 });
  vapTop.position.y = 3.2; g.add(vapTop);
  const fogo = queimador({ getPotencia: () => (getAquecendo() ? 0.75 : 0), raio: 0.42 }); fogo.position.y = 0.2; g.add(fogo);
  const vis = visorTexto({ w: 0.56, h: 0.28, linhas: () => ['Ar quente', `${round(getTemp(), 1)} °C`] });
  vis.position.set(0, 1.56, 0.76); g.add(vis);
  clicavel(g, maquina, null, 'Estufa');
  return g;
}
