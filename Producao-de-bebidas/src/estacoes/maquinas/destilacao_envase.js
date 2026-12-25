// Máquinas 3D de destilação, carbonatação e envase:
// - Alambiques em 5 materiais/estilos (Cobre Martelado Brasileiro, Aço Inox 316L, Híbrido Cobre + Coluna,
//   Pot Still Escocês com Worm Tub de carvalho, e Alambique Piloto de Vidro Borossilicato + Cobre);
// - Coluna de retificação com pés, suportes estruturais do condensador, pratos borbulhadores e manômetros;
// - Carbonatador com haste de manômetro, válvula de alívio e cilindro de CO2; Envasadora linear.
import * as THREE from '../../../vendor/three.module.js';
import { grupo, aoAtualizar, clicavel, caixa, cilindro, esfera, torno, liquidoTorno, gotejamento, bolhas, vaporPluma, tubo, valvula, manometro, visorTexto, rotulo, queimador, V } from '../../render/kit.js';
import { malha, material, temaAtual } from '../../render/temas.js';
import { round } from '../../sim/chem.js';
import { graduacoes } from '../vidrarias.js';
import { cilindroGas } from '../reagentes.js';
import { COR_VINHO_ROSE, geometriaFechoVinho, geometriaGarrafaVinho, materialGarrafa, materialLiquidoApresentacao } from '../vinho_apresentacao.js';
import { FECHAMENTOS_VINHO, GARRAFAS_VINHO } from '../../sim/vinho_perfis.js';

const TAU = Math.PI * 2;

export const ESTILOS_ALAMBIQUE = [
  ['cobre', 'Cobre martelado (tradicional)'],
  ['inox', 'Aço inox 316L (sanitário)'],
  ['hibrido', 'Híbrido (cobre + coluna de pratos)'],
  ['escoces', 'Pot Still escocês (cobre + worm tub)'],
  ['vidro', 'Piloto de vidro borossilicato + cobre'],
];

/** Alambique detalhado em cobre martelado, aço inox 316L, híbrido com coluna, pot still escocês ou vidro borossilicato.
 *  Zero peças flutuando: fornalha/pés, flanges parafusados, termômetro + manômetro em hastes de latão,
 *  mesa metálica sob o parroquet e manifold conectado aos 3 receptores graduados. */
export function alambique({
  getNivel = () => 0.7,
  getCor = () => 0xd0b052,
  getPotencia = () => 0.6,
  getFervendo = () => false,
  getVazao = () => 0,
  getDestino = () => null,
  getTemp = () => 25,
  getAbvSaida = () => 0,
  getAguaCond = () => true,
  deflegmador = false,
  estilo = 'cobre',
  receptores = [],
  maquina = 'alambique',
} = {}) {
  const isInox = estilo === 'inox';
  const isHibrido = estilo === 'hibrido';
  const isEscoces = estilo === 'escoces';
  const isVidro = estilo === 'vidro';

  const matCald = isInox ? 'inoxEscovado' : isVidro ? 'vidro' : isEscoces ? 'cobrePolido' : 'cobreMartelado';
  const matCap = isInox ? 'inox' : 'cobrePolido';
  const matFlange = isInox ? 'inoxEscuro' : 'latao';
  const matCond = isEscoces ? 'madeira' : isVidro ? 'vidro' : 'inoxEscovado';
  const matSerp = isEscoces || isHibrido ? 'cobrePolido' : isVidro ? 'vidro' : 'inox';

  const nomeEstilo = ESTILOS_ALAMBIQUE.find(([k]) => k === estilo)?.[1] || 'Alambique';
  const g = grupo(`Alambique · ${nomeEstilo}`, maquina);

  // --- 1) Base térmica: fornalha de tijolinho (cobre/híbrido/escocês), jaqueta sanitária sobre 4 pernas (inox) ou manta industrial (vidro) ---
  let brasa = null;
  if (isInox) {
    // Base sanitária sobre 4 pernas tubulares + jaqueta de vapor isolada
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4;
      const pe = cilindro(0.045, 0.05, 0.58, 'inoxEscuro', null, 12);
      pe.position.set(Math.cos(a) * 0.64, 0.29, Math.sin(a) * 0.64);
      g.add(pe);
      const sap = cilindro(0.08, 0.085, 0.035, 'ferro', null, 12);
      sap.position.set(Math.cos(a) * 0.64, 0.0175, Math.sin(a) * 0.64);
      g.add(sap);
    }
    const aroRef = malha(new THREE.TorusGeometry(0.64, 0.02, 8, 28), 'inoxEscuro');
    aroRef.rotation.x = Math.PI / 2; aroRef.position.y = 0.22; g.add(aroRef);
    const camisa = cilindro(0.84, 0.84, 0.55, 'inox', null, 32);
    camisa.position.y = 0.78; camisa.userData.casca = true; g.add(camisa);
    const valVap = valvula({ getAberta: () => getPotencia() > 0.05, maquina, controle: 'fogo', nome: 'Válvula de vapor', escala: 0.72 });
    valVap.position.set(-0.96, 0.72, 0.25);
    g.add(valVap);
    g.add(tubo([V(-0.96, 0.72, 0.25), V(-0.82, 0.72, 0.16)], { raio: 0.028, chave: 'inoxEscuro', flanges: false }));
  } else if (isVidro) {
    // Pedestal + manta aquecedora de grande porte para balão piloto de vidro borossilicato
    const pedV = caixa(1.36, 0.12, 1.24, 'ferro'); pedV.position.y = 0.06; g.add(pedV);
    const mantaExt = malha(new THREE.CylinderGeometry(0.76, 0.82, 0.52, 28, 1, true), 'pintura', 0x245885);
    mantaExt.position.y = 0.38; g.add(mantaExt);
    const bordaM = malha(new THREE.TorusGeometry(0.74, 0.045, 10, 28), 'inoxEscuro');
    bordaM.rotation.x = Math.PI / 2; bordaM.position.y = 0.64; g.add(bordaM);
    const painelM = caixa(0.54, 0.24, 0.12, 'plasticoEscuro'); painelM.position.set(0, 0.34, 0.8); g.add(painelM);
    const dialM = cilindro(0.065, 0.072, 0.06, 'plasticoVermelho', 0xd97706, 16);
    dialM.rotation.x = Math.PI / 2; dialM.position.set(-0.12, 0.34, 0.88); g.add(dialM);
    const ledM = esfera(0.032, 'brasa'); ledM.position.set(0.14, 0.34, 0.87); g.add(ledM);
    brasa = ledM;
  } else {
    // Fornalha cilíndrica em alvenaria de tijolinho à vista + porta de ferro fundido + chaminé traseira
    const baseF = cilindro(0.96, 1.0, 0.09, 'cimento', null, 30); baseF.position.y = 0.045; g.add(baseF);
    const forno = cilindro(0.89, 0.93, 0.58, 'tijolo', null, 30); forno.position.y = 0.38; forno.userData.casca = true; g.add(forno);
    const cintaF = malha(new THREE.TorusGeometry(0.91, 0.022, 8, 30), 'ferro');
    cintaF.rotation.x = Math.PI / 2; cintaF.position.y = 0.65; g.add(cintaF);
    // Boca da fornalha: moldura em arco, braseiro ao fundo e porta de ferro entreaberta
    const boca = new THREE.Group(); boca.position.set(0, .1, .86); g.add(boca);
    const arcoF = (l, al, prof, chave, cor) => { const f = new THREE.Shape(); f.moveTo(-l / 2, 0); f.lineTo(l / 2, 0); f.lineTo(l / 2, al - l / 2); f.absarc(0, al - l / 2, l / 2, 0, Math.PI, false); f.closePath(); return malha(new THREE.ExtrudeGeometry(f, { depth: prof, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 16 }), chave, cor); };
    const moldBoca = arcoF(.5, .46, .1, 'ferro', 0x2b2d32); boca.add(moldBoca);
    brasa = arcoF(.36, .36, .012, 'brasa'); brasa.position.set(0, .04, .108); boca.add(brasa);
    for (let k = -2; k <= 2; k++) { const gr = caixa(.014, .3, .014, 'ferro', 0x1d1f23); gr.position.set(k * .066, .2, .135); boca.add(gr); }
    const portaF = new THREE.Group(); portaF.position.set(-.21, .03, .12); portaF.rotation.y = -1.9; boca.add(portaF);
    const folhaF = arcoF(.38, .37, .022, 'ferro', 0x34373d); folhaF.position.x = .2; portaF.add(folhaF);
    const puxF = torno([[0, 0], [.01, 0], [.01, .04], [.022, .05], [.022, .07], [0, .08]], 'latao', null, 16); puxF.rotation.x = Math.PI / 2; puxF.position.set(.34, .17, .02); portaF.add(puxF);
    boca.userData.controle3D = { maquina, controle: 'fogo' };
    // Duto traseiro de chaminé da fornalha (conectado firmemente!)
    g.add(tubo([V(0, 0.45, -0.88), V(0, 0.45, -1.16), V(0, 2.55, -1.16)], { raio: 0.095, chave: 'ferro', flanges: false }));
    const chapCham = malha(new THREE.ConeGeometry(0.18, 0.11, 16), 'ferro');
    chapCham.position.set(0, 2.66, -1.16); g.add(chapCham);
  }

  const fogo = queimador({ getPotencia, raio: 0.54 }); fogo.position.y = isInox ? 0.5 : 0.46; g.add(fogo);

  // --- 2) Caldeira (cebola tradicional, pot still escocês alto, cilíndrica sanitária inox ou balão de vidro) ---
  const perfil = isInox
    ? [[0.06, 0], [0.76, 0.04], [0.82, 0.18], [0.82, 0.96], [0.68, 1.15], [0.24, 1.3]]
    : isEscoces
      ? [[0.06, 0], [0.62, 0.04], [0.86, 0.28], [0.82, 0.62], [0.54, 0.98], [0.42, 1.22], [0.24, 1.48]]
      : isVidro
        ? [[0.04, 0], [0.42, 0.08], [0.66, 0.36], [0.7, 0.64], [0.54, 0.96], [0.22, 1.18], [0.2, 1.32]]
        : [[0.06, 0], [0.6, 0.05], [0.85, 0.32], [0.87, 0.58], [0.69, 0.94], [0.31, 1.18], [0.23, 1.3]];

  const yCald = isVidro ? 0.52 : 0.54;
  const cald = torno(perfil, matCald, null, 36);
  cald.position.y = yCald;
  cald.userData.casca = !isVidro;
  g.add(cald);
  const liq = liquidoTorno(perfil, () => 0.05 + getNivel() * 0.85, getCor);
  liq.position.y = yCald;
  g.add(liq);

  // Rebites de cobre / cinta decorativa na caldeira de cobre ou escocês
  if (!isInox && !isVidro) {
    const anelCint = malha(new THREE.TorusGeometry(0.855, 0.015, 8, 36), 'latao');
    anelCint.rotation.x = Math.PI / 2; anelCint.position.y = yCald + 0.52; g.add(anelCint);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const reb = esfera(0.016, 'latao');
      reb.position.set(Math.cos(a) * 0.865, yCald + 0.52, Math.sin(a) * 0.865);
      g.add(reb);
    }
  }

  // Escotilha lateral de carregamento com flange, tampa e volante em cruz (exceto balão de vidro)
  if (!isVidro) {
    const esc = new THREE.Group();
    esc.position.set(-0.56, yCald + 0.88, 0.38);
    esc.rotation.set(0.35, -0.5, 0.65);
    esc.add(cilindro(0.18, 0.19, 0.14, isInox ? 'inoxEscuro' : 'cobre', null, 18));
    const tampaE = cilindro(0.21, 0.21, 0.032, matCap, null, 18); tampaE.position.y = 0.08; esc.add(tampaE);
    const fecho = caixa(0.38, 0.03, 0.04, matFlange); fecho.position.y = 0.11; esc.add(fecho);
    const volE = malha(new THREE.TorusGeometry(0.065, 0.012, 8, 16), 'ferro');
    volE.rotation.x = Math.PI / 2; volE.position.y = 0.145; esc.add(volE);
    g.add(esc);
  }

  // --- 3) Flange principal parafusado + Coluna/Capitel (ou mini coluna de pratos no Híbrido) + Termômetro & Manômetro analógicos! ---
  const yFlange = yCald + (isEscoces ? 1.48 : 1.3);
  const flBase = cilindro(0.29, 0.29, 0.046, matFlange, null, 24); flBase.position.y = yFlange; g.add(flBase);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const prf = cilindro(0.014, 0.014, 0.065, 'ferro', null, 6);
    prf.position.set(Math.cos(a) * 0.245, yFlange, Math.sin(a) * 0.245);
    g.add(prf);
  }

  let yTopoCap = yFlange + 0.64;
  if (isHibrido) {
    // Coluna retificadora híbrida de 4 pratos borbulhadores com visores de vidro borossilicato + deflegmador no topo!
    const hColH = 1.05;
    const colH = cilindro(0.18, 0.19, hColH, 'cobrePolido', null, 24);
    colH.position.y = yFlange + hColH / 2 + 0.02; colH.userData.casca = true; g.add(colH);
    for (let i = 0; i < 4; i++) {
      const yp = yFlange + 0.18 + i * 0.23;
      const anelP = malha(new THREE.TorusGeometry(0.195, 0.015, 8, 24), 'latao');
      anelP.rotation.x = Math.PI / 2; anelP.position.y = yp; g.add(anelP);
      // Visor circular de inspeção de vidro em cada prato borbulhador!
      const aroVis = cilindro(0.062, 0.062, 0.06, 'latao', null, 16);
      aroVis.rotation.x = Math.PI / 2; aroVis.position.set(0, yp + 0.08, 0.185); g.add(aroVis);
      const vidVis = cilindro(0.048, 0.048, 0.065, 'vidro', null, 16);
      vidVis.rotation.x = Math.PI / 2; vidVis.position.set(0, yp + 0.08, 0.19); g.add(vidVis);
    }
    const deflH = cilindro(0.22, 0.22, 0.34, 'cobre', null, 22);
    deflH.position.y = yFlange + hColH + 0.18; g.add(deflH);
    yTopoCap = yFlange + hColH + 0.38;
  } else {
    const hPesc = isEscoces ? 0.88 : 0.52;
    const pesc = cilindro(isEscoces ? 0.13 : 0.16, 0.21, hPesc, isVidro ? 'vidro' : matCap, null, 24);
    pesc.position.y = yFlange + hPesc / 2 + 0.02; pesc.userData.casca = !isVidro; g.add(pesc);
    const capitel = esfera(isEscoces ? 0.29 : 0.26, matCap);
    capitel.scale.y = isEscoces ? 0.92 : 0.78;
    capitel.position.y = yFlange + hPesc + 0.12;
    capitel.userData.casca = true;
    g.add(capitel);
    yTopoCap = yFlange + hPesc + 0.14;
  }

  // Termômetro analógico 0–120 °C + Manômetro de segurança 0–2 bar em hastes de latão acopladas diretamente ao capitel!
  const termoDial = manometro({
    get: () => getTemp(),
    min: 0,
    max: 120,
    inicio: 22,
    unidade: '°C',
    rotulo: 'TEMP',
    raio: 0.115,
    haste: true,
    zonas: [[0, 0.64, '#38bdf8'], [0.64, 0.84, '#16a34a'], [0.84, 1.0, '#dc2626']],
    getAtivo: () => getFervendo() || getPotencia() > 0.05,
    oscilacao: () => (getFervendo() ? 2.6 : getPotencia() * 1.1),
    freq: 2.9,
    rigidez: 22,
    amort: 4.5,
  });
  termoDial.position.set(-0.18, yTopoCap + 0.32, 0.08);
  g.add(termoDial);
  g.add(tubo([V(-0.18, yTopoCap + 0.16, 0.08), V(-0.1, yTopoCap + 0.06, 0.04)], { raio: 0.015, chave: 'latao', flanges: false }));

  const pressDial = manometro({
    get: () => (getFervendo() ? 0.24 + getPotencia() * 0.58 : getPotencia() * 0.12),
    min: 0,
    max: 2,
    inicio: 0,
    unidade: 'bar',
    rotulo: 'VAPOR',
    raio: 0.115,
    haste: true,
    getAtivo: () => getFervendo() || getPotencia() > 0.05,
    oscilacao: () => (getFervendo() ? 0.12 : 0.025),
    freq: 5.8,
    rigidez: 28,
    amort: 4.6,
  });
  pressDial.position.set(0.18, yTopoCap + 0.32, 0.08);
  g.add(pressDial);
  g.add(tubo([V(0.18, yTopoCap + 0.16, 0.08), V(0.1, yTopoCap + 0.06, 0.04)], { raio: 0.015, chave: 'latao', flanges: false }));

  // Placa digital de temperatura encaixada sobre haste fixa no topo (sem flutuar!)
  const hasteVisT = cilindro(0.012, 0.012, 0.18, 'inoxEscuro', null, 8);
  hasteVisT.position.set(0, yTopoCap + 0.5, 0.06);
  g.add(hasteVisT);
  const termo = visorTexto({ w: 0.44, h: 0.18, linhas: () => [`${round(getTemp(), 1)} °C`] });
  termo.position.set(0, yTopoCap + 0.62, 0.07);
  g.add(termo);

  const vapCald = vaporPluma({ raio: 0.22, altura: 0.9, getTaxa: () => (getFervendo() ? 0.85 : 0), n: 18, tam: 0.06 });
  vapCald.position.y = yCald + 0.88; g.add(vapCald);

  // --- 4) Pescoço de cisne ascendente/lyne arm flangeado ligando ao condensador ---
  const xCond = deflegmador || isHibrido ? 2.95 : 2.55;
  const cisne = [
    V(0.18, yTopoCap + 0.02, 0),
    V(0.85, yTopoCap + (isEscoces ? 0.34 : 0.18), 0),
    V(1.65, yTopoCap - 0.06, 0),
    V(xCond - 0.32, 1.98, 0),
    V(xCond - 0.14, 1.88, 0),
  ];
  g.add(tubo(cisne, { raio: 0.056, chave: matCap, getFluxo: () => (getFervendo() ? 1 : 0), getCor: () => 0xffffff, nParticulas: 26 }));

  if (deflegmador && !isHibrido) {
    const d = cilindro(0.22, 0.22, 0.56, matCap, null, 22); d.position.set(1.42, yTopoCap + 0.02, 0); d.userData.casca = true; g.add(d);
    const rd = rotulo('Deflegmador', { escala: 0.16 }); rd.position.set(1.42, yTopoCap + 0.45, 0); g.add(rd);
  }

  // --- 5) Tanque condensador (inox, worm tub de carvalho cintado no escocês, ou camisa de vidro no piloto) com válvulas de água ---
  const pedCond = isInox || isVidro
    ? caixa(1.18, 0.34, 1.18, 'inoxEscuro')
    : cilindro(0.6, 0.64, 0.34, 'tijolo', null, 24);
  pedCond.position.set(xCond, 0.17, 0); g.add(pedCond);

  const tq = cilindro(0.56, 0.56, 1.44, matCond, null, 32);
  tq.position.set(xCond, 1.06, 0); tq.userData.casca = !isVidro; g.add(tq);
  if (isEscoces) {
    for (const ya of [0.55, 1.05, 1.55]) {
      const arcoW = malha(new THREE.TorusGeometry(0.57, 0.02, 8, 32), 'ferro');
      arcoW.rotation.x = Math.PI / 2; arcoW.position.set(xCond, ya, 0); g.add(arcoW);
    }
  }
  const bordaTq = malha(new THREE.TorusGeometry(0.56, 0.024, 8, 32), isEscoces ? 'ferro' : 'inoxEscuro');
  bordaTq.rotation.x = Math.PI / 2; bordaTq.position.set(xCond, 1.78, 0); g.add(bordaTq);
  const agua = cilindro(0.525, 0.525, 1.28, 'liquido', 0x7ac4f2, 26); agua.position.set(xCond, 1.02, 0); g.add(agua);

  // Válvula clicável de água de resfriamento ligada na base do tanque condensador!
  const valAgua = valvula({ getAberta: getAguaCond, maquina, controle: 'agua', nome: 'Água do condensador', escala: 0.68 });
  valAgua.position.set(xCond - 0.72, 0.54, 0.24);
  g.add(valAgua);
  g.add(tubo([V(xCond - 0.72, 0.54, 0.24), V(xCond - 0.54, 0.54, 0.12)], { raio: 0.024, chave: 'inoxEscuro', flanges: false }));
  // Dreno superior de saída de água morna
  g.add(tubo([V(xCond - 0.54, 1.62, -0.1), V(xCond - 0.76, 1.62, -0.22), V(xCond - 0.76, 0.04, -0.22)], { raio: 0.022, chave: 'inoxEscuro', flanges: false }));

  // Serpentina helicoidal conectada ao pescoço de cisne e saindo até o parroquet
  const pts = [];
  for (let i = 0; i <= 68; i++) {
    const a = i * 0.44;
    pts.push(V(xCond + Math.cos(a) * 0.38, 1.66 - i * 0.0165, Math.sin(a) * 0.38));
  }
  pts.unshift(V(xCond - 0.14, 1.88, 0));
  pts.push(V(xCond + 0.66, 0.62, 0));
  g.add(tubo(pts, { raio: 0.03, chave: matSerp, getFluxo: () => (getFervendo() ? 1 : 0), getCor: () => 0xeaf6ff, nParticulas: 42, flanges: false }));

  // --- 6) Mesa/tripé metálico firme sob o Parroquet + Seletor de Frações + Manifold sobre os 3 receptores (ZERO peças flutuando!) ---
  const xParr = xCond + 0.68;
  const mesaParr = caixa(0.46, 0.04, 0.34, 'ferro'); mesaParr.position.set(xParr + 0.08, 0.48, 0); g.add(mesaParr);
  for (const dx of [-0.18, 0.18]) for (const dz of [-0.12, 0.12]) {
    const peP = cilindro(0.018, 0.02, 0.48, 'ferro', null, 8);
    peP.position.set(xParr + 0.08 + dx, 0.24, dz); g.add(peP);
  }
  const parroquet = cilindro(0.036, 0.042, 0.34, matCap, null, 16);
  parroquet.position.set(xParr, 0.66, 0); g.add(parroquet);
  const alcoFlut = cilindro(0.012, 0.012, 0.16, 'vidro', null, 10);
  alcoFlut.position.set(xParr, 0.85, 0); g.add(alcoFlut);

  const saida = V(xParr + 0.18, 0.68, 0);
  g.add(tubo([V(xParr, 0.72, 0), saida], { raio: 0.018, chave: matCap, flanges: false }));
  const sel = valvula({ getAberta: () => !!getDestino(), maquina, controle: 'destino', nome: 'Seletor de frações', escala: 0.8 });
  sel.position.copy(saida); g.add(sel);

  // Haste do visor de saída presa à mesa do parroquet (sem flutuar!)
  const postVis = cilindro(0.016, 0.018, 0.78, 'inoxEscuro', null, 10);
  postVis.position.set(xParr + 0.22, 0.88, -0.12); g.add(postVis);
  const vis = visorTexto({ w: 0.62, h: 0.3, linhas: () => ['Saída do condensador', `${round(getAbvSaida(), 1)} % v/v`, `→ ${getDestino() || 'fechado'}`] });
  vis.position.set(xParr + 0.22, 1.28, -0.09); g.add(vis);

  // Manifold metálico distribuindo a saída para cima das 3 provetas receptoras
  if (receptores.length > 0) {
    const xRec0 = xCond + 0.5;
    const xRecEnd = xCond + 0.5 + (receptores.length - 1) * 0.48;
    g.add(tubo([saida, V(saida.x, 0.74, 0.74), V(xRec0, 0.74, 0.74)], { raio: 0.016, chave: matCap, flanges: false }));
    g.add(tubo([V(xRec0, 0.74, 0.74), V(xRecEnd, 0.74, 0.74)], { raio: 0.014, chave: matCap, flanges: false }));
  }

  const rec = receptores.map((r, i) => {
    const rx = xCond + 0.5 + i * 0.48;
    const gg = new THREE.Group(); gg.position.set(rx, 0, 0.74); g.add(gg); (g.userData.provetas ??= []).push(gg);
    // Bico gotejador descendo do manifold exatamente sobre o centro de cada proveta
    const bicoM = cilindro(0.01, 0.008, 0.12, matCap, null, 10);
    bicoM.position.set(0, 0.68, 0); gg.add(bicoM);
    const baseRec = cilindro(0.18, 0.19, 0.025, 'inoxEscuro', null, 6); baseRec.position.y = 0.0125; gg.add(baseRec);
    const prov = malha(new THREE.CylinderGeometry(0.15, 0.15, 0.6, 24, 1, true), 'vidro'); prov.position.y = 0.325; gg.add(prov);
    const bordaP = malha(new THREE.TorusGeometry(0.15, 0.008, 8, 24), 'vidro');
    bordaP.rotation.x = Math.PI / 2; bordaP.position.y = 0.625; gg.add(bordaP);
    gg.add(graduacoes({ raio: 0.15, altura: 0.48, y0: 0.08, n: 8 }));
    const l = cilindro(0.138, 0.138, 1, 'liquido', 0xf0f4f8, 20); gg.add(l);
    const rr = rotulo(r.nome, { escala: 0.15 }); rr.position.y = 0.88; gg.add(rr);
    const visR = visorTexto({ w: 0.36, h: 0.15, linhas: () => [`${round(r.get().volL * 1000, 0)} mL`] }); visR.position.set(0, 0.14, 0.18); gg.add(visR);
    aoAtualizar(gg, () => {
      const f = Math.min(1, r.get().volL / Math.max(1e-6, r.cap));
      l.visible = f > 0.001;
      l.scale.y = Math.max(0.001, f * 0.56);
      l.position.y = 0.025 + (f * 0.56) / 2;
    });
    return gg;
  });

  g.add(gotejamento({ de: V(xCond + 0.98, 0.62, 0.74), ate: V(xCond + 0.98, 0.12, 0.74), getAtivo: () => getVazao() > 0.001, getCor: () => 0xeaf6ff }));

  aoAtualizar(g, () => {
    agua.visible = getAguaCond();
    if (brasa) brasa.visible = getPotencia() > 0.02;
  });
  clicavel(g, maquina, null, `Alambique (${nomeEstilo})`);
  g.userData.receptores = rec;
  return g;
}

/** Coluna de retificação com caldeira inox sobre 4 pés, coluna borossilicato + pratos borbulhadores de cobre,
 *  manômetro/termômetro no topo, condensador com suporte estrutural firme e cesto de botânicos opcional. */
export function coluna({ getNivel, getCor, getPotencia, getFervendo, getTempTopo, getAbvSaida, getVazao, cesto = false, getCesto = () => 0, pratos = 6, maquina = 'coluna' }) {
  const g = grupo('Coluna de retificação', maquina);

  // Caldeira cilíndrica inox apoiada firmemente sobre 4 pés tubulares + base nivelada (zero flutuação!)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    const pe = cilindro(0.034, 0.038, 0.44, 'inoxEscuro', null, 10);
    pe.position.set(Math.cos(a) * 0.44, 0.22, Math.sin(a) * 0.44);
    g.add(pe);
    const sap = cilindro(0.06, 0.065, 0.028, 'ferro', null, 10);
    sap.position.set(Math.cos(a) * 0.44, 0.014, Math.sin(a) * 0.44);
    g.add(sap);
  }
  const perfil = [[0.06, 0], [0.5, 0.05], [0.58, 0.35], [0.56, 0.82], [0.22, 1.05]];
  const cald = torno(perfil, 'inoxEscovado'); cald.position.y = 0.38; cald.userData.casca = true; g.add(cald);
  const liq = liquidoTorno(perfil, () => 0.05 + getNivel() * 0.72, getCor); liq.position.y = 0.38; g.add(liq);
  const fogo = queimador({ getPotencia, raio: 0.42 }); fogo.position.y = 0.24; g.add(fogo);

  // Coluna em vidro borossilicato com 4 tirantes inox + flanges superior/inferior
  const hCol = 2.4;
  const flInf = cilindro(0.24, 0.24, 0.045, 'inoxEscuro', null, 24); flInf.position.y = 1.43; g.add(flInf);
  const flSup = cilindro(0.24, 0.24, 0.045, 'inoxEscuro', null, 24); flSup.position.y = 3.83; g.add(flSup);
  const colVid = malha(new THREE.CylinderGeometry(0.17, 0.17, hCol, 24, 1, true), 'vidro'); colVid.position.y = 2.63; g.add(colVid);
  for (let t = 0; t < 4; t++) {
    const a = (t / 4) * TAU + Math.PI / 4;
    const tir = cilindro(0.01, 0.01, hCol + 0.06, 'inox', null, 8);
    tir.position.set(Math.cos(a) * 0.21, 2.63, Math.sin(a) * 0.21);
    g.add(tir);
  }
  for (let i = 0; i < pratos; i++) {
    const yp = 1.62 + i * (2.0 / pratos);
    const prato = cilindro(0.16, 0.16, 0.018, 'cobrePolido', null, 20); prato.position.y = yp; g.add(prato);
    const gax = malha(new THREE.TorusGeometry(0.178, 0.012, 6, 22), 'plasticoAzul');
    gax.rotation.x = Math.PI / 2; gax.position.y = yp; g.add(gax);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + i;
      const cap = cilindro(0.032, 0.036, 0.045, 'cobre', null, 10);
      cap.position.set(Math.cos(a) * 0.075, yp + 0.03, Math.sin(a) * 0.075);
      g.add(cap);
    }
    const down = cilindro(0.014, 0.014, (2.0 / pratos) * 0.85, 'cobre', null, 8);
    down.position.set(i % 2 ? 0.1 : -0.1, yp - (1.0 / pratos) * 0.85, 0);
    g.add(down);
  }
  const vap = bolhas({ raio: 0.13, altura: 2.32, getTaxa: () => (getFervendo() ? 0.85 : 0), n: 44, chave: 'vapor', tam: 0.028 });
  vap.position.y = 1.44; g.add(vap);

  if (cesto) {
    const c = malha(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 18, 1, true), 'vidro'); c.position.y = 3.48; g.add(c);
    const cesta = cilindro(0.13, 0.13, 0.36, 'inoxEscuro', null, 12); cesta.position.y = 3.48; cesta.userData.casca = true; g.add(cesta);
    const bot = new THREE.Group(); bot.position.y = 3.34; g.add(bot);
    for (let i = 0; i < 20; i++) {
      const cor = i % 4 === 0 ? 0xc29e5a : i % 5 === 0 ? 0xe08a24 : 0x263158;
      const b = esfera(0.028, 'zimbro', cor);
      b.position.set(Math.cos(i * 2.1) * 0.075, (i % 5) * 0.055, Math.sin(i * 2.1) * 0.075);
      bot.add(b);
    }
    aoAtualizar(g, () => { bot.visible = getCesto() > 0; });
    const rc = rotulo('Cesto de botânicos', { escala: 0.17 }); rc.position.set(0.55, 3.48, 0); g.add(rc);
  }

  // Deflegmador multitubular no topo + termômetro analógico em haste
  const defl = cilindro(0.24, 0.24, 0.48, 'inoxEscovado', null, 24); defl.position.y = 4.08; defl.userData.casca = true; g.add(defl);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const tb = cilindro(0.028, 0.028, 0.44, 'cobrePolido', null, 10);
    tb.position.set(Math.cos(a) * 0.11, 4.08, Math.sin(a) * 0.11);
    g.add(tb);
  }
  const termTop = manometro({
    get: getTempTopo,
    min: 0,
    max: 110,
    inicio: 22,
    unidade: '°C',
    rotulo: 'TOPO',
    raio: 0.11,
    haste: true,
    getAtivo: () => getFervendo() || getPotencia() > 0.05,
    oscilacao: () => (getFervendo() ? 2.2 : 0.8),
    freq: 2.7,
    rigidez: 22,
    amort: 4.5,
  });
  termTop.position.set(-0.18, 4.5, 0.12); g.add(termTop);
  // Manômetro de pressão de vapor acoplado no ombro da caldeira da coluna!
  g.add(tubo([V(-0.34, 1.24, 0.12), V(-0.42, 1.32, 0.22), V(-0.42, 1.44, 0.22)], { raio: 0.016, chave: 'latao', flanges: false }));
  const pressCol = manometro({
    get: () => (getFervendo() ? 0.32 + getPotencia() * 0.68 : getPotencia() * 0.14),
    min: 0,
    max: 2,
    inicio: 0,
    unidade: 'bar',
    rotulo: 'CALD.',
    raio: 0.11,
    haste: true,
    getAtivo: () => getFervendo() || getPotencia() > 0.05,
    oscilacao: () => (getFervendo() ? 0.11 : 0.025),
    freq: 6.1,
    rigidez: 28,
    amort: 4.6,
  });
  pressCol.position.set(-0.42, 1.58, 0.22); g.add(pressCol);
  const t = visorTexto({ w: 0.48, h: 0.22, linhas: () => ['Topo', `${round(getTempTopo(), 1)} °C`] }); t.position.set(0.16, 4.56, 0.12); g.add(t);
  const supVisT = cilindro(0.012, 0.012, 0.18, 'inoxEscuro', null, 8); supVisT.position.set(0.16, 4.38, 0.12); g.add(supVisT);

  // Condensador lateral com suporte estrutural ao piso e 2 abraçadeiras ligadas à coluna (ZERO flutuação!)
  g.add(tubo([V(0.22, 4.22, 0), V(1.0, 4.22, 0), V(1.42, 3.45, 0), V(1.42, 1.0, 0), V(1.65, 0.72, 0)], { raio: 0.038, chave: 'inox', getFluxo: getVazao, getCor: () => 0xeaf6ff }));
  const cond = cilindro(0.13, 0.13, 1.66, 'inoxEscovado', null, 22); cond.position.set(1.42, 2.42, 0); cond.userData.casca = true; g.add(cond);
  const peCond = cilindro(0.032, 0.036, 1.6, 'inoxEscuro', null, 10); peCond.position.set(1.42, 0.8, 0); g.add(peCond);
  const baseCond = cilindro(0.18, 0.2, 0.04, 'ferro', null, 16); baseCond.position.set(1.42, 0.02, 0); g.add(baseCond);
  for (const yb of [1.85, 3.05]) {
    const trav = caixa(1.25, 0.035, 0.04, 'inoxEscuro');
    trav.position.set(0.76, yb, 0); g.add(trav);
  }
  const brVis = caixa(0.28, 0.03, 0.03, 'inoxEscuro'); brVis.position.set(1.62, 1.42, 0.1); g.add(brVis);
  const vis = visorTexto({ w: 0.58, h: 0.28, linhas: () => ['Saída', `${round(getAbvSaida(), 1)} % v/v`] }); vis.position.set(1.78, 1.42, 0.14); g.add(vis);
  clicavel(g, maquina, null, 'Coluna de retificação');
  return g;
}

/** Carbonatador pressurizado com camisa fria, pedra difusora de CO₂, manômetro em haste soldada e junção estanque ao cilindro de gás. */
export function carbonatador({ getPressao, getTemp, getCO2On, getNivel, getCor, maquina = 'carbonatador' }) {
  const g = grupo('Carbonatador', maquina);
  const corpo = cilindro(0.46, 0.46, 1.52, 'inoxEscovado', null, 34); corpo.position.y = 1.22; corpo.userData.casca = true; g.add(corpo);
  const tampa = esfera(0.46, 'inox'); tampa.scale.y = 0.42; tampa.position.y = 1.98; g.add(tampa);
  const fundo = esfera(0.46, 'inox'); fundo.scale.y = 0.42; fundo.position.y = 0.46; g.add(fundo);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    const p = cilindro(0.032, 0.036, 0.56, 'inoxEscuro', null, 10);
    p.position.set(Math.cos(a) * 0.36, 0.28, Math.sin(a) * 0.36); g.add(p);
    const sap = cilindro(0.055, 0.06, 0.025, 'ferro', null, 10);
    sap.position.set(Math.cos(a) * 0.36, 0.0125, Math.sin(a) * 0.36); g.add(sap);
  }
  const liq = cilindro(0.43, 0.43, 1, 'liquido', null, 28); g.add(liq);
  const pedra = cilindro(0.06, 0.06, 0.14, 'ceramica', 0xe2e8f0, 14); pedra.position.y = 0.58; g.add(pedra);
  const bb = bolhas({ raio: 0.38, altura: 1.32, getTaxa: () => (getCO2On() ? 0.95 : 0), n: 56, tam: 0.018 }); bb.position.y = 0.58; g.add(bb);

  // Cilindro de CO₂ + berço/abraçadeira de segurança unindo mecanicamente o cilindro à estrutura do carbonatador
  const cil = cilindroGas({ gas: 'CO₂', getPressao, getAtivo: getCO2On, escala: 1.0 });
  cil.position.set(-1.12, 0, 0); g.add(cil);
  const rco2 = rotulo('Cilindro de CO₂', { escala: 0.17 }); rco2.position.set(-1.12, 1.9, 0); g.add(rco2);
  const bracCil = malha(new THREE.TorusGeometry(0.155, 0.014, 8, 24), 'inoxEscuro');
  bracCil.rotation.x = Math.PI / 2; bracCil.position.set(-1.12, 0.86, 0); g.add(bracCil);
  const hasteBrac = caixa(0.54, 0.032, 0.036, 'inoxEscuro');
  hasteBrac.position.set(-0.71, 0.86, 0); g.add(hasteBrac);
  const sapTanque = caixa(0.04, 0.09, 0.1, 'inox');
  sapTanque.position.set(-0.46, 0.86, 0); g.add(sapTanque);

  // Manômetro montado em haste/tubo de latão conectado diretamente ao domo superior (zero flutuação!)
  g.add(tubo([V(0, 2.15, 0), V(0, 2.24, 0), V(0, 2.24, 0.28)], { raio: 0.02, chave: 'latao', flanges: false }));
  const man = manometro({
    get: getPressao,
    min: 0,
    max: 6,
    inicio: 0,
    unidade: 'atm',
    rotulo: 'TANQUE',
    raio: 0.13,
    haste: true,
    getAtivo: () => getCO2On() || getPressao() > 0.1,
    oscilacao: () => (getCO2On() ? 0.24 : 0.06),
    freq: 6.8,
    rigidez: 28,
    amort: 4.8,
  });
  man.position.set(0, 2.4, 0.28); g.add(man);
  // Válvula de alívio PRV em latão no topo
  const prv = cilindro(0.026, 0.032, 0.14, 'latao', null, 12); prv.position.set(0.18, 2.19, 0); g.add(prv);
  const argPrv = malha(new THREE.TorusGeometry(0.032, 0.006, 8, 16), 'inox'); argPrv.position.set(0.18, 2.28, 0); g.add(argPrv);

  // JUNÇÃO ESTANQUE CILINDRO CO₂ ↔ CARBONATADOR:
  // 1) União giratória em latão encaixada diretamente na ponta cil.userData.saidaGas (-0.875, 1.46, 0)
  const pOut = cil.position.clone().add(cil.userData.saidaGas);
  const uniaoReg = cilindro(0.021, 0.021, 0.036, 'latao', null, 6);
  uniaoReg.rotation.z = Math.PI / 2;
  uniaoReg.position.copy(pOut);
  g.add(uniaoReg);
  // 2) Flange sanitário Tri-Clamp + válvula de retenção + válvula esfera azul soldados na parede esquerda do tanque (x = -0.46, y = 0.62)
  const yEnt = 0.62;
  const flangeTq = cilindro(0.056, 0.056, 0.028, 'inox', null, 20);
  flangeTq.rotation.z = Math.PI / 2;
  flangeTq.position.set(-0.46, yEnt, 0);
  g.add(flangeTq);
  const bracTC = malha(new THREE.TorusGeometry(0.058, 0.01, 8, 20), 'inoxEscuro');
  bracTC.rotation.y = Math.PI / 2;
  bracTC.position.set(-0.478, yEnt, 0);
  g.add(bracTC);
  const corpoRet = cilindro(0.028, 0.028, 0.088, 'latao', null, 14);
  corpoRet.rotation.z = Math.PI / 2;
  corpoRet.position.set(-0.525, yEnt, 0);
  g.add(corpoRet);
  const alavTq = caixa(0.085, 0.016, 0.016, 'plasticoAzul', 0x1d4ed8);
  alavTq.position.set(-0.525, yEnt + 0.04, 0.018);
  g.add(alavTq);
  // 3) Válvula solenoide em linha fixada na abraçadeira (x = -0.71, y = 1.02) com LED indicador de injeção de CO₂
  const solCO2 = caixa(0.095, 0.11, 0.085, 'plasticoEscuro', 0x1e293b);
  solCO2.position.set(-0.71, 1.02, 0);
  g.add(solCO2);
  const ledCO2 = esfera(0.013, 'ledOff');
  ledCO2.position.set(-0.71, 1.03, 0.045);
  g.add(ledCO2);
  const supSol = cilindro(0.012, 0.012, 0.16, 'inoxEscuro', null, 8);
  supSol.position.set(-0.71, 0.94, 0);
  g.add(supSol);
  // 4) Linha de alta pressão CO₂ contínua ponto-a-ponto (saída exata do regulador → solenoide → flange Tri-Clamp → pedra difusora)
  g.add(tubo([
    pOut,
    V(-0.78, pOut.y, 0),
    V(-0.72, pOut.y - 0.05, 0),
    V(-0.71, 1.24, 0),
    V(-0.71, 0.72, 0),
    V(-0.67, yEnt + 0.01, 0),
    V(-0.56, yEnt, 0),
    V(-0.46, yEnt, 0),
  ], { raio: 0.018, chave: 'inoxEscuro', flanges: false, getFluxo: () => (getCO2On() ? 1 : 0), getCor: () => 0xdcf4ff }));
  // Duto interno ligando o flange da parede até a base da pedra difusora cerâmica no centro do fundo
  g.add(tubo([
    V(-0.44, yEnt, 0),
    V(-0.22, yEnt - 0.02, 0),
    V(0, 0.56, 0),
  ], { raio: 0.016, chave: 'inox', flanges: false }));

  const cxT = caixa(0.56, 0.3, 0.04, 'plasticoEscuro'); cxT.position.set(0, 1.06, 0.475); g.add(cxT);
  const t = visorTexto({ w: 0.52, h: 0.26, linhas: () => [`${round(getTemp(), 1)} °C`, `${round(getPressao(), 2)} atm`] }); t.position.set(0, 1.06, 0.5); g.add(t);

  aoAtualizar(g, () => {
    const n = Math.max(0, Math.min(1, getNivel()));
    liq.visible = n > 0.01;
    liq.scale.y = Math.max(0.001, n * 1.42);
    liq.position.y = 0.5 + (n * 1.42) / 2;
    const c = getCor(); liq.material = material('liquido', undefined, c); liq.userData.cor = c;
    const on = !!getCO2On();
    ledCO2.material = material(on ? 'led' : 'ledOff');
    ledCO2.userData.matKey = on ? 'led' : 'ledOff';
  });
  clicavel(g, maquina, null, 'Carbonatador');
  return g;
}

/** Envasadora linear industrial inox com esteira de taliscas indexada, tanque pulmão, bico enchedor pneumático,
 *  tampador rotativo com calha de tampinhas, rotuladora e ciclo síncrono de 4 fases (avança → desce → enche/tampa → sobe). */
export function envasadora({ getLigada, getCor, getContagem, getRotulo = () => null, getEmbalagem = null, getRose = () => false, maquina = 'envasadora' }) {
  const g = grupo('Envasadora', maquina);

  const PITCH = 0.48;
  const N_SLOTS = 11;
  const X0 = -2.4;
  const SLOT_ENCHE = 4;  // X0 + 4*0.48 = -0.48
  const SLOT_TAMPA = 6;  // X0 + 6*0.48 = +0.48
  const SLOT_ROTULO = 7; // X0 + 7*0.48 = +0.96
  const X_ENCHE = X0 + SLOT_ENCHE * PITCH;
  const X_TAMPA = X0 + SLOT_TAMPA * PITCH;
  const X_ROTULO = X0 + SLOT_ROTULO * PITCH;
  const Y_ESTEIRA = 0.94;

  // 1) Estrutura tubular inox aberta com 6 pés niveladores + longarinas laterais + roletes de acionamento
  for (const x of [-2.02, 0, 2.02]) for (const z of [-0.24, 0.24]) {
    const pe = cilindro(0.028, 0.03, 0.84, 'inoxEscovado', null, 12);
    pe.position.set(x, 0.44, z); g.add(pe);
    const sap = cilindro(0.052, 0.058, 0.035, 'borracha', null, 12);
    sap.position.set(x, 0.018, z); g.add(sap);
  }
  for (const z of [-0.24, 0.24]) {
    const longInf = caixa(4.12, 0.045, 0.045, 'inoxEscuro'); longInf.position.set(0, 0.22, z); g.add(longInf);
    const longSup = caixa(4.32, 0.12, 0.05, 'inoxEscovado'); longSup.position.set(0, 0.87, z); g.add(longSup);
  }
  for (const x of [-2.02, 0, 2.02]) {
    const trav = caixa(0.045, 0.045, 0.48, 'inoxEscuro'); trav.position.set(x, 0.22, 0); g.add(trav);
  }
  // Leito da esteira + roletes giratórios nas extremidades + 24 taliscas móveis sincronizadas
  const leito = caixa(4.2, 0.05, 0.42, 'borracha', 0x1f2937); leito.position.y = 0.905; g.add(leito);
  const roletes = [];
  for (const xr of [-2.12, 2.12]) {
    const rol = cilindro(0.055, 0.055, 0.44, 'inox', null, 18);
    rol.rotation.x = Math.PI / 2;
    rol.position.set(xr, 0.885, 0);
    g.add(rol);
    roletes.push(rol);
  }
  const nTal = 24;
  const taliscas = [];
  for (let i = 0; i < nTal; i++) {
    const tl = caixa(0.09, 0.012, 0.36, 'plasticoEscuro', 0x334155);
    tl.position.set(-2.08 + (i / nTal) * 4.16, 0.935, 0);
    g.add(tl);
    taliscas.push(tl);
  }
  // Guias laterais duplas inox com manípulos azuis de ajuste de largura
  for (const sz of [-0.125, 0.125]) {
    const guia = cilindro(0.009, 0.009, 4.24, 'inox', null, 10);
    guia.rotation.z = Math.PI / 2; guia.position.set(0, 1.13, sz); g.add(guia);
    for (const gx of [-1.8, -0.96, 0, 0.96, 1.8]) {
      const supG = cilindro(0.008, 0.008, 0.22, 'inoxEscuro', null, 8);
      supG.position.set(gx, 1.02, sz * 1.65); g.add(supG);
      const hasteG = cilindro(0.006, 0.006, 0.09, 'inox', null, 8);
      hasteG.rotation.x = Math.PI / 2; hasteG.position.set(gx, 1.13, sz * 1.32); g.add(hasteG);
      const knobG = cilindro(0.018, 0.018, 0.016, 'plasticoAzul', 0x1d4ed8, 10);
      knobG.rotation.x = Math.PI / 2; knobG.position.set(gx, 1.13, sz * 1.82); g.add(knobG);
    }
  }

  // 2) Pórtico traseiro inox + TANQUE PULMÃO superior com visor de nível + alimentação sanitária
  for (const x of [X_ENCHE, X_TAMPA]) {
    const col = caixa(0.1, 1.38, 0.1, 'inoxEscovado'); col.position.set(x, 1.56, -0.32); g.add(col);
    const braco = caixa(0.11, 0.085, 0.42, 'inoxEscuro'); braco.position.set(x, 2.18, -0.13); g.add(braco);
    // Cilindro pneumático superior vertical
    const pneu = cilindro(0.042, 0.042, 0.34, 'aluminio', null, 16);
    pneu.position.set(x, 2.38, 0); g.add(pneu);
    const tampaP = cilindro(0.048, 0.048, 0.026, 'inoxEscuro', null, 16);
    tampaP.position.set(x, 2.55, 0); g.add(tampaP);
  }
  const vigaSup = caixa(1.24, 0.06, 0.07, 'inoxEscuro'); vigaSup.position.set(0, 2.18, -0.32); g.add(vigaSup);

  // Tanque pulmão inox à esquerda-trás do enchedor com tubo visor de vidro + manômetro de contrapressão animado!
  const tqPulm = cilindro(0.18, 0.18, 0.48, 'inoxEscovado', null, 24);
  tqPulm.position.set(X_ENCHE - 0.38, 2.24, -0.26); g.add(tqPulm);
  const tampaTqP = esfera(0.18, 'inox'); tampaTqP.scale.y = 0.35; tampaTqP.position.set(X_ENCHE - 0.38, 2.48, -0.26); g.add(tampaTqP);
  const manPulm = manometro({
    get: () => (getLigada() ? 2.45 : 0.2),
    min: 0,
    max: 4,
    inicio: 0,
    unidade: 'bar',
    rotulo: 'ENVASE',
    raio: 0.095,
    haste: true,
    getAtivo: getLigada,
    oscilacao: 0.22,
    freq: 4.8,
    rigidez: 30,
    amort: 4.6,
  });
  manPulm.position.set(X_ENCHE - 0.38, 2.66, -0.2); g.add(manPulm);
  const supTqP = caixa(0.32, 0.05, 0.06, 'inoxEscuro'); supTqP.position.set(X_ENCHE - 0.2, 2.02, -0.3); g.add(supTqP);
  const visorVid = malha(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 12, 1, true), 'vidro');
  visorVid.position.set(X_ENCHE - 0.38, 2.24, -0.065); g.add(visorVid);
  const visorLiq = cilindro(0.014, 0.014, 0.26, 'liquido', getCor(), 12);
  visorLiq.position.set(X_ENCHE - 0.38, 2.21, -0.065); g.add(visorLiq);
  g.add(tubo([V(X_ENCHE - 0.38, 2.0, -0.26), V(X_ENCHE - 0.38, 1.88, -0.26), V(X_ENCHE, 1.88, -0.14), V(X_ENCHE, 1.88, 0)], { raio: 0.022, chave: 'inox', flanges: false }));

  // 3) Cabeçote ENCHEDOR (X_ENCHE = -0.48) com haste pneumática, sino de vedação, lança fina + JATO LÍQUIDO VISÍVEL!
  const bico = new THREE.Group(); bico.position.set(X_ENCHE, 1.9, 0); g.add(bico);
  const hastePneuB = cilindro(0.015, 0.015, 0.5, 'inox', null, 12); hastePneuB.position.y = 0.3; bico.add(hastePneuB);
  bico.add(cilindro(0.068, 0.056, 0.22, 'inox', null, 18));
  const valvulaB = caixa(0.11, 0.08, 0.09, 'plasticoAzul', 0x1d4ed8); valvulaB.position.set(0, 0.04, -0.06); bico.add(valvulaB);
  const sinoVed = cilindro(0.026, 0.042, 0.048, 'borracha', 0x1e293b, 16); sinoVed.position.y = -0.115; bico.add(sinoVed);
  const lancaB = cilindro(0.011, 0.009, 0.2, 'inox', null, 12); lancaB.position.y = -0.225; bico.add(lancaB);
  const ledEnche = esfera(0.014, 'ledOff'); ledEnche.position.set(0, 0.04, 0.072); bico.add(ledEnche);

  // Jato de líquido fluindo da lança para dentro da garrafa estritamente durante a Fase C!
  const jatoMat = new THREE.MeshStandardMaterial({ color: getCor(), emissive: getCor(), emissiveIntensity: 0.22, roughness: 0.15, transparent: true, opacity: 0.85 });
  const jatoEnche = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.006, 0.34, 10), jatoMat);
  jatoEnche.position.set(X_ENCHE, 1.15, 0);
  jatoEnche.visible = false;
  jatoEnche.userData.ignorarRaio = true;
  g.add(jatoEnche);

  // 4) Cabeçote TAMPADOR (X_TAMPA = +0.48) + calha inclinada carregada de tampinhas douradas + mandril giratório!
  const tampador = new THREE.Group(); tampador.position.set(X_TAMPA, 1.9, 0); g.add(tampador);
  const hastePneuT = cilindro(0.015, 0.015, 0.5, 'inox', null, 12); hastePneuT.position.y = 0.3; tampador.add(hastePneuT);
  tampador.add(cilindro(0.095, 0.095, 0.28, 'pinturaVermelha', 0xb83028, 18));
  const mandrilG = new THREE.Group(); mandrilG.position.y = -0.19; tampador.add(mandrilG);
  mandrilG.add(cilindro(0.046, 0.056, 0.12, 'inox', null, 16));
  // Frisos visíveis no mandril para evidenciar sua rotação ao recravar a tampinha!
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const frM = caixa(0.008, 0.09, 0.012, 'inoxEscuro');
    frM.position.set(Math.cos(a) * 0.052, 0, Math.sin(a) * 0.052);
    frM.rotation.y = -a;
    mandrilG.add(frM);
  }
  const tampEspera = cilindro(0.032, 0.034, 0.022, 'latao', 0xd6aa28, 16);
  tampEspera.position.y = -0.068;
  mandrilG.add(tampEspera);
  const ledTampa = esfera(0.014, 'ledOff'); ledTampa.position.set(0, 0.04, 0.098); tampador.add(ledTampa);

  // Calha inclinada de alimentação de tampinhas metálicas entrando no cabeçote tampador
  const calhaT = caixa(0.58, 0.022, 0.075, 'inoxEscuro');
  calhaT.position.set(X_TAMPA + 0.34, 1.98, -0.06);
  calhaT.rotation.z = 0.42;
  g.add(calhaT);
  for (let i = 0; i < 7; i++) {
    const tc = cilindro(0.028, 0.03, 0.018, 'latao', 0xd6aa28, 12);
    const fx = 0.12 + i * 0.072;
    tc.position.set(X_TAMPA + fx, 1.88 + fx * 0.44, -0.06);
    tc.rotation.z = 0.42;
    g.add(tc);
  }

  // 5) Estação ROTULADORA compacta (X_ROTULO = +0.96) com bobina de rótulos giratória + rolo aplicador
  const supRot = cilindro(0.02, 0.022, 0.46, 'inoxEscuro', null, 10);
  supRot.position.set(X_ROTULO + 0.18, 1.15, -0.26); g.add(supRot);
  const bobinaRot = new THREE.Group();
  bobinaRot.position.set(X_ROTULO + 0.18, 1.24, -0.26); g.add(bobinaRot);
  bobinaRot.add(cilindro(0.12, 0.12, 0.12, 'papel', 0xf6f0dc, 22));
  bobinaRot.add(cilindro(0.045, 0.045, 0.135, 'plasticoEscuro', 0x334155, 14));
  const roloAp = cilindro(0.028, 0.028, 0.14, 'borracha', 0x1e293b, 14);
  roloAp.position.set(X_ROTULO, 1.13, -0.145); g.add(roloAp);

  // 6) Garrafas de vidro com líquido contornado fiel ao perfil interno (zero vazamento no ombro!), espuma, rótulo e tampinha!
  const perfilG = [[0.0, 0], [0.082, 0], [0.084, 0.275], [0.074, 0.325], [0.042, 0.405], [0.026, 0.535], [0.031, 0.558], [0.025, 0.56]];
  const geoGarrafa = new THREE.LatheGeometry(perfilG.map(([r, y]) => new THREE.Vector2(r, y)), 22);
  // Líquido interno pré-contornado com ombro curvo (escala y de 0..1 dentro de y=0.01..0.37 sem nunca vazar do vidro!)
  const perfilLiqG = [[0, 0], [0.076, 0], [0.077, 0.72], [0.068, 0.86], [0.048, 1.0], [0, 1.0]];
  const geoLiqG = new THREE.LatheGeometry(perfilLiqG.map(([r, y]) => new THREE.Vector2(r, y)), 20);
  const arcoRotulo = 2.19;
  const geoRotG = new THREE.CylinderGeometry(0.0855, 0.0855, 0.172, 36, 1, true, -arcoRotulo / 2, arcoRotulo);
  const papelRotulo = new THREE.MeshBasicMaterial({ color: 0xf6f0dc, toneMapped: false });
  let arteRotulo = null;

  const garrafas = [];
  for (let i = 0; i < N_SLOTS; i++) {
    const gr = new THREE.Group(); g.add(gr);
    const vidro = malha(geoGarrafa, 'vidro');
    gr.add(vidro);
    const lq = malha(geoLiqG, 'liquido', getCor());
    lq.position.y = 0.01;
    gr.add(lq);
    const espuma = cilindro(0.052, 0.066, 0.018, 'espuma', 0xfef9e7, 14);
    espuma.visible = false;
    gr.add(espuma);
    const rot = new THREE.Mesh(geoRotG, papelRotulo);
    rot.position.y = 0.177;
    rot.visible = false;
    gr.add(rot);
    const tp = cilindro(0.032, 0.034, 0.028, 'latao', 0xd6aa28, 16);
    tp.position.y = 0.57;
    gr.add(tp);
    garrafas.push({ gr, vidro, lq, espuma, rot, tp });
  }

  const variantesGarrafa = new Map(), variantesFecho = new Map();
  let embalagemAtual = '';
  let larguraGarrafa = 1, alturaGarrafa = 1, lateralGarrafa = 1;
  if (getEmbalagem) aoAtualizar(g, () => {
    const { garrafa, fecho } = getEmbalagem();
    const chave = `${garrafa}:${fecho}`;
    if (chave === embalagemAtual) return;
    embalagemAtual = chave;
    if (!variantesGarrafa.has(garrafa)) variantesGarrafa.set(garrafa, geometriaGarrafaVinho(garrafa));
    if (!variantesFecho.has(fecho)) variantesFecho.set(fecho, geometriaFechoVinho(fecho));
    const vidro = GARRAFAS_VINHO[garrafa], tampa = FECHAMENTOS_VINHO[fecho];
    larguraGarrafa = vidro.largura;
    alturaGarrafa = vidro.altura ?? 1;
    lateralGarrafa = vidro.lateral ?? 1;
    const matFecho = { vidro:'vidro', rosca:'aluminio', polimero:'plastico' }[tampa.tipo] ?? 'cortica';
    for (const b of garrafas) {
      b.vidro.geometry = variantesGarrafa.get(garrafa);
      b.vidro.material = material('vidro',temaAtual(),vidro.cor);
      b.vidro.userData.cor = vidro.cor;
      b.tp.geometry = variantesFecho.get(fecho);
      b.tp.material = material(matFecho,temaAtual(),tampa.cor);
      b.tp.userData.matKey = matFecho;
      b.tp.userData.cor = tampa.cor;
      b.tp.position.y = .553*alturaGarrafa;
      b.tp.scale.z = lateralGarrafa;
      b.rot.position.y = .177*alturaGarrafa;
    }
  });

  // 7) Painel de controle inox com contador digital + botão verde + botão de emergência vermelho + sensor fotoelétrico
  const supVisE = cilindro(0.022, 0.025, 0.62, 'inoxEscuro', null, 10); supVisE.position.set(1.76, 1.15, 0.28); g.add(supVisE);
  const cxVisE = caixa(0.68, 0.36, 0.06, 'plasticoEscuro'); cxVisE.position.set(1.76, 1.5, 0.28); g.add(cxVisE);
  const vis = visorTexto({ w: 0.62, h: 0.26, linhas: () => ['Envasadas', `${getContagem()} un.`] }); vis.position.set(1.76, 1.53, 0.312); g.add(vis);
  const btEmerg = cilindro(0.026, 0.022, 0.024, 'plasticoVermelho', 0xdc2626, 14);
  btEmerg.rotation.x = Math.PI / 2; btEmerg.position.set(2.02, 1.38, 0.32); g.add(btEmerg);
  const ledCiclo = esfera(0.014, 'ledOff'); ledCiclo.position.set(1.52, 1.38, 0.315); g.add(ledCiclo);

  const smoothstep = (x) => {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  };

  let tCiclo = 0;
  let corAnt = null, roseAnt = null, embalagemAnt = null;
  let liquidoRose = null, vidroRose = null;
  const T_PER = 1.85; // 1 ciclo completo preciso a cada 1,85 s

  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const on = !!getLigada();
    const arte = getRotulo()?.arte ?? null;
    if (arte !== arteRotulo) {
      arteRotulo = arte;
      papelRotulo.map?.dispose();
      papelRotulo.map = arte ? new THREE.CanvasTexture(arte) : null;
      if (papelRotulo.map) {
        papelRotulo.map.colorSpace = THREE.SRGBColorSpace;
        papelRotulo.map.anisotropy = 8;
      }
      papelRotulo.color.set(arte ? 0xffffff : 0xf6f0dc);
      papelRotulo.needsUpdate = true;
    }
    if (anim?.frameFixo != null) {
      tCiclo = on ? anim.t : 0;
    } else if (on) {
      tCiclo += dt;
    }

    const cor = getCor ? getCor() : 0xd99b2e;
    const rose = !!getRose();
    if (cor !== corAnt || rose !== roseAnt || embalagemAtual !== embalagemAnt) {
      corAnt = cor;
      roseAnt = rose;
      embalagemAnt = embalagemAtual;
      const idVidro = getEmbalagem?.().garrafa;
      const corVidro = GARRAFAS_VINHO[idVidro]?.cor;
      if (rose) {
        liquidoRose ??= materialLiquidoApresentacao(cor,{rose:true,frasco:true});
        liquidoRose.color.setHex(cor);
        vidroRose ??= materialGarrafa(idVidro??'transparente',{rose:true});
        vidroRose.color.setHex(corVidro??0xc5dadd).lerp(new THREE.Color(0xe7ebdf),.38);
      }
      const materialLiq = rose ? liquidoRose : material('liquido', undefined, cor);
      visorLiq.material = material('liquido', undefined, cor);
      visorLiq.userData.cor = cor;
      jatoMat.color.setHex(cor);
      jatoMat.emissive.setHex(cor);
      for (const b of garrafas) {
        b.lq.material = materialLiq;
        b.lq.userData.cor = cor;
        b.vidro.material = rose ? vidroRose : material('vidro',temaAtual(),corVidro);
        b.vidro.renderOrder = rose ? 1 : 0;
        if (rose) {
          delete b.lq.userData.matKey;
          delete b.vidro.userData.matKey;
        } else {
          b.lq.userData.matKey = 'liquido';
          b.vidro.userData.matKey = 'vidro';
        }
      }
    }

    const stepIdx = Math.floor(tCiclo / T_PER);
    const u = (tCiclo % T_PER) / T_PER;

    // 4 FASES PRECISAS SINCRONIZADAS:
    // Fase A (0.00..0.34): esteira avança EXATAMENTE 1 passo (0.48 m) com cabeçotes 100% recuados!
    // Fase B (0.34..0.46): esteira PARADA, bico e tampador descem centrados nos gargalos!
    // Fase C (0.46..0.84): esteira PARADA, enche com jato real + recrava tampinha + aplica rótulo!
    // Fase D (0.84..1.00): jato corta, bico e tampador sobem livres antes do próximo avanço!
    const avanco = u < 0.34 ? smoothstep(u / 0.34) : 1.0;
    let descida = 0;
    if (u >= 0.34 && u < 0.46) descida = smoothstep((u - 0.34) / 0.12);
    else if (u >= 0.46 && u < 0.84) descida = 1.0;
    else if (u >= 0.84) descida = 1.0 - smoothstep((u - 0.84) / 0.16);

    const enchendo = on && u >= 0.46 && u < 0.84;
    const fillProg = u < 0.46 ? 0 : u < 0.84 ? (u - 0.46) / 0.38 : 1.0;
    const capAplicada = u >= 0.62;
    const rotProg = u < 0.48 ? 0 : u < 0.82 ? smoothstep((u - 0.48) / 0.34) : 1.0;

    // Movimenta cabeçotes verticalmente com folga exata acima dos gargalos (1.50 m) durante avanço
    // e encaixe milimétrico no bocal durante enchimento (bico: 1.90→1.62) e recravamento (tampador: 1.90→1.768)!
    bico.position.y = 1.9 - descida * 0.28;
    tampador.position.y = 1.9 - descida * 0.132;
    if (enchendo) {
      mandrilG.rotation.y += dt * 14;
      bobinaRot.rotation.y -= dt * 3.5;
      roloAp.rotation.y += dt * 6;
    }
    tampEspera.visible = on ? !capAplicada : true;

    // Jato líquido visível apenas quando o bico está dentro do gargalo enchendo!
    jatoEnche.visible = enchendo;
    if (enchendo) {
      const hLiqAt = fillProg * 0.36;
      const yTopo = Y_ESTEIRA + 0.01 + hLiqAt;
      const yLanca = bico.position.y - 0.32;
      const compJ = Math.max(0.02, yLanca - yTopo);
      jatoEnche.scale.set(1, compJ / 0.34, 1);
      jatoEnche.position.y = yTopo + compJ / 2;
    }

    // LEDs de status sincronizados com cada estação
    ledEnche.material = material(enchendo ? 'led' : 'ledOff');
    ledTampa.material = material(enchendo ? 'led' : 'ledOff');
    ledCiclo.material = material(on ? 'led' : 'ledOff');

    // Roletes e taliscas da esteira avançam ESTRITAMENTE durante a Fase A!
    const deslocCont = (stepIdx + avanco) * PITCH;
    for (const rl of roletes) rl.rotation.z = -deslocCont / 0.055;
    for (let i = 0; i < nTal; i++) {
      const xt = -2.08 + (((i / nTal) * 4.16 + deslocCont) % 4.16);
      taliscas[i].position.x = xt;
    }

    // Posiciona as 11 garrafas nos slots indexados (slot 4 = X_ENCHE, slot 6 = X_TAMPA, slot 7 = X_ROTULO)
    const temProd = on || getContagem() > 0;
    for (let i = 0; i < N_SLOTS; i++) {
      const b = garrafas[i];
      // Durante Fase A anda suavemente de (sBase - 1) → sBase; nas Fases B/C/D fica travada exata no inteiro sBase!
      const sBase = ((i + stepIdx) % N_SLOTS);
      const slotCont = sBase - (1 - avanco);
      const x = X0 + slotCont * PITCH;
      b.gr.position.set(x, Y_ESTEIRA, 0);

      // Suaviza entrada na ponta esquerda e saída na ponta direita (zero teleporte visível!)
      const edgeScale = x < -1.96 ? Math.max(0, (x + 2.34) / 0.38) : x > 1.96 ? Math.max(0, (2.34 - x) / 0.38) : 1;
      b.gr.scale.setScalar(Math.max(0.001, edgeScale));
      b.gr.visible = edgeScale > 0.04;

      // Estado exato da garrafa conforme o estágio que já atravessou!
      let nivel = 0;
      if (sBase > SLOT_ENCHE) nivel = 1;
      else if (sBase === SLOT_ENCHE && u >= 0.34) nivel = fillProg;
      else nivel = 0;

      b.lq.visible = temProd && nivel > 0.015;
      if (b.lq.visible) {
        const hL = nivel * 0.36;
        b.lq.scale.set(larguraGarrafa, Math.max(0.01, hL)*alturaGarrafa, larguraGarrafa*lateralGarrafa);
      }
      b.espuma.visible = sBase === SLOT_ENCHE && enchendo && nivel > 0.15;
      if (b.espuma.visible) b.espuma.position.y = 0.015 + nivel * 0.36;

      b.tp.visible = temProd && (sBase > SLOT_TAMPA || (sBase === SLOT_TAMPA && u >= 0.34 && capAplicada));
      if (sBase > SLOT_ROTULO) {
        b.rot.visible = temProd || !!arte;
        b.rot.scale.set(larguraGarrafa, alturaGarrafa, larguraGarrafa*lateralGarrafa);
      } else if (sBase === SLOT_ROTULO && u >= 0.34) {
        b.rot.visible = temProd && rotProg > 0.05;
        b.rot.scale.set(larguraGarrafa, Math.max(0.05, rotProg)*alturaGarrafa, larguraGarrafa*lateralGarrafa);
      } else {
        b.rot.visible = false;
      }
    }
  });
  clicavel(g, maquina, null, 'Envasadora');
  return g;
}

/** A instalação da cantina do modo jogo, também usada na prévia do catálogo. */
export function montarEnvasadoraCantina({getLigada,getContagem,getRotulo,getRose=()=>false}) {
  const posto=envasadora({getLigada,getContagem,getRotulo,getRose,getCor:()=>getRose()?COR_VINHO_ROSE:0x78394e});
  posto.name='Envasadora da cantina';
  posto.scale.setScalar(.83);
  return posto;
}
