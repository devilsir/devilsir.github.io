// Biblioteca completa de vidrarias, acessórios e equipamentos 3D do catálogo SiMoEns:
// Vidrarias: Kitasato, Funil de Separação (2 fases + torneira), Cristalizador, Vial, Dessecador (tampa móvel + sílica),
// Tubo de Nessler, Coluna de Vigreux, Condensador Allihn (bolas), Cuba Cromatográfica (CCD), Tubo de Cultura.
// Acessórios: Tripé com tela, Cadinho de porcelana, Funil de Büchner (perfurado real), Escova, Pinça metálica/madeira, Filtro, Borracha de vácuo.
// Equipamentos: Bico de Bunsen, Forno Mufla, Estufa de Secagem, Rotaevaporador, Ponto de Fusão, Capela de Exaustão,
// Condutivímetro, Bomba a Vácuo (vacuômetro analógico -1..0 bar) e Centrífuga (tampa + rotor 6 tubos).
import * as THREE from '../../vendor/three.module.js';
import { grupo, grupoOcultavel, aoAtualizar, botao3d, caixa, cilindro, esfera, torno, liquidoTorno, tubo, visorTexto, manometro, bolhas, vaporPluma, redemoinho, V } from '../render/kit.js';
import { malha, material, refracao } from '../render/temas.js';
import { graduacoes } from './vidrarias.js';
import { detalharLab } from './detalhes_lab.js';

const TAU = Math.PI * 2;

// ============================ VIDRARIAS SiMoEns ============================

/** Frasco Kitasato de parede reforçada oco com oliva lateral e líquido cônico exato + menisco (SiMoEns t1-k). */
export function kitasato({ escala = 1, getNivel = () => 0.35, getCor = () => 0xd9c27a, getVacuo = () => false, nome = 'Kitasato' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const perfil = [
    [0, 0],
    [0.06 * s, 0],
    [0.07 * s, 0.008 * s],
    [0.072 * s, 0.018 * s],
    [0.025 * s, 0.145 * s],
    [0.023 * s, 0.2 * s],
    [0.029 * s, 0.208 * s],
  ];
  g.add(torno(perfil, 'vidro', null, 32));
  // Graduações acompanhando exatamente a conicidade do Kitasato (r=0.0683 em y=0.028 → r=0.0350 em y=0.118, zero flutuação!)
  g.add(graduacoes({ raio: 0.0683 * s, raioTopo: 0.035 * s, altura: 0.09 * s, y0: 0.028 * s, n: 5, cor: 0xffffff }));
  // Saída lateral estriada (oliva) para mangueira de vácuo
  const saida = cilindro(0.0065 * s, 0.0075 * s, 0.058 * s, 'vidro', null, 12);
  saida.rotation.z = Math.PI / 2;
  saida.position.set(0.048 * s, 0.168 * s, 0);
  g.add(saida);
  for (const dx of [0.06, 0.07]) {
    const anel = malha(new THREE.TorusGeometry(0.0072 * s, 0.0018 * s, 6, 12), 'vidro');
    anel.rotation.y = Math.PI / 2;
    anel.position.set(dx * s, 0.168 * s, 0);
    g.add(anel);
  }
  const perfilLiq = [
    [0.064 * s, 0.005 * s],
    [0.07 * s, 0.018 * s],
    [0.025 * s, 0.145 * s],
  ];
  const liq = liquidoTorno(
    perfilLiq,
    () => {
      const f = Math.max(0, Math.min(0.88, getNivel()));
      return f <= 0.01 ? 0 : 0.006 * s + f * 0.125 * s;
    },
    getCor,
    28,
    { folga: 0.94, menisco: true, getAgita: getVacuo },
  );
  g.add(liq);
  const bol = bolhas({ raio: 0.036 * s, altura: 0.075 * s, getTaxa: () => (getVacuo() && getNivel() > 0.05 ? 0.9 : 0), n: 14, chave: 'co2', tam: 0.0045 * s });
  bol.position.y = 0.012 * s;
  g.add(bol);

  g.userData.bocaY = 0.208 * s;
  g.userData.oliva = V(0.076 * s, 0.168 * s, 0);
  return g;
}

/** Funil de Separação / Decantação borossilicato periforme oco com duas fases imiscíveis (menisco de interface + micro-emulsão),
 *  rolha ventilada, torneira PTFE detalhada (porca + O-ring + chave giratória) e drenagem sequencial física (SiMoEns wae/Jn). */
export function funilSeparacao({
  escala = 1,
  getNivel = () => 0.78,
  getAberta = () => false,
  getAgita = () => false,
  corFase1 = 0x2b82f6,
  corFase2 = 0xeab308,
  nome = 'Funil de Separação',
} = {}) {
  const g = grupo(nome);
  const s = escala;

  // Pivô central no bulbo (y = 0.24*s) para permitir agitação física real de extração líquido-líquido!
  const corpoPivot = new THREE.Group();
  corpoPivot.position.y = 0.24 * s;
  g.add(corpoPivot);
  const corpo = new THREE.Group();
  corpo.position.y = -0.24 * s;
  corpoPivot.add(corpo);

  // Perfil borossilicato periforme contínuo e oco (bico biselado → haste → alojamento da torneira → cone → ombro esférico → gargalo 24/40)
  const perfil = [
    [0.0046 * s, 0],
    [0.0056 * s, 0.082 * s],
    [0.0085 * s, 0.095 * s],
    [0.0085 * s, 0.11 * s],
    [0.013 * s, 0.122 * s],
    [0.027 * s, 0.156 * s],
    [0.045 * s, 0.198 * s],
    [0.059 * s, 0.238 * s],
    [0.065 * s, 0.268 * s],
    [0.06 * s, 0.295 * s],
    [0.045 * s, 0.317 * s],
    [0.024 * s, 0.334 * s],
    [0.0185 * s, 0.344 * s],
    [0.0185 * s, 0.376 * s],
    [0.0235 * s, 0.384 * s],
  ];
  corpo.add(torno(perfil, 'vidro', null, 36));
  // Lábio superior enrolado + junta esmerilhada fosca 24/40 + marcações de volume na frente
  const labio = malha(new THREE.TorusGeometry(0.022 * s, 0.0026 * s, 10, 28), 'vidro');
  labio.rotation.x = Math.PI / 2;
  labio.position.y = 0.384 * s;
  corpo.add(labio);
  const junta = malha(new THREE.CylinderGeometry(0.0196 * s, 0.019 * s, 0.028 * s, 24, 1, true), 'vidroFosco');
  junta.position.y = 0.362 * s;
  corpo.add(junta);
  corpo.add(graduacoes({ raio: 0.035 * s, raioTopo: 0.0615 * s, altura: 0.075 * s, y0: 0.175 * s, n: 4, cor: 0xf8fafc }));

  // Rolha esmerilhada com puxador ergonômico azul (ergue levemente para aliviar pressão quando a torneira abre!)
  const rolhaG = new THREE.Group();
  rolhaG.position.y = 0.382 * s;
  corpo.add(rolhaG);
  const coneRolha = cilindro(0.0175 * s, 0.014 * s, 0.03 * s, 'vidroFosco', null, 20);
  coneRolha.position.y = -0.008 * s;
  rolhaG.add(coneRolha);
  const colarRolha = cilindro(0.021 * s, 0.019 * s, 0.008 * s, 'plasticoAzul', 0x1d4ed8, 20);
  colarRolha.position.y = 0.01 * s;
  rolhaG.add(colarRolha);
  const cabRolha = caixa(0.036 * s, 0.022 * s, 0.007 * s, 'plasticoAzul', 0x1d4ed8);
  cabRolha.position.y = 0.024 * s;
  rolhaG.add(cabRolha);

  // Conjunto detalhado de torneira PTFE (barril de vidro + núcleo PTFE cônico + O-ring + porca trava + chave vermelha/azul giratória)
  const tornG = new THREE.Group();
  tornG.position.set(0, 0.102 * s, 0);
  corpo.add(tornG);
  const barrilVidro = cilindro(0.0125 * s, 0.011 * s, 0.032 * s, 'vidroFosco', null, 20);
  barrilVidro.rotation.z = Math.PI / 2;
  tornG.add(barrilVidro);
  const nucleoPtfe = cilindro(0.0095 * s, 0.0082 * s, 0.052 * s, 'teflon', null, 18);
  nucleoPtfe.rotation.z = Math.PI / 2;
  tornG.add(nucleoPtfe);
  // O-ring preto + arruela + porca de travamento PTFE no lado esquerdo (-X)
  const oring = malha(new THREE.TorusGeometry(0.0092 * s, 0.002 * s, 8, 16), 'borracha');
  oring.rotation.y = Math.PI / 2;
  oring.position.x = -0.018 * s;
  tornG.add(oring);
  const porca = cilindro(0.0115 * s, 0.0115 * s, 0.009 * s, 'teflon', 0xe2e8f0, 6);
  porca.rotation.z = Math.PI / 2;
  porca.position.x = -0.025 * s;
  tornG.add(porca);
  // Chave ergonômica giratória (+X): horizontal = fechada, vertical = aberta
  const pino = new THREE.Group();
  pino.position.x = 0.026 * s;
  tornG.add(pino);
  const cuboPino = cilindro(0.009 * s, 0.009 * s, 0.01 * s, 'plasticoVermelho', 0xdc2626, 16);
  cuboPino.rotation.z = Math.PI / 2;
  pino.add(cuboPino);
  const aleta = caixa(0.008 * s, 0.048 * s, 0.014 * s, 'plasticoVermelho', 0xdc2626);
  aleta.position.x = 0.003 * s;
  pino.add(aleta);
  const frisoAleta = caixa(0.0095 * s, 0.034 * s, 0.0035 * s, 'papel', 0xffffff);
  frisoAleta.position.x = 0.003 * s;
  pino.add(frisoAleta);

  // Tabela exata de raio interno r(y) e volume acumulado V(y) no bulbo periforme (y = 0.120..0.316 * s)
  const perfilBulbo = [
    [0.0125 * s, 0.12 * s],
    [0.0265 * s, 0.156 * s],
    [0.0445 * s, 0.198 * s],
    [0.0585 * s, 0.238 * s],
    [0.0645 * s, 0.268 * s],
    [0.0595 * s, 0.295 * s],
    [0.0445 * s, 0.317 * s],
  ];
  const yMinB = perfilBulbo[0][1];
  const yMaxB = perfilBulbo[perfilBulbo.length - 1][1];
  const folga = 0.935;
  const interpR = (y) => {
    if (y <= yMinB) return perfilBulbo[0][0] * folga;
    for (let i = 1; i < perfilBulbo.length; i++) {
      const [r0, y0] = perfilBulbo[i - 1], [r1, y1] = perfilBulbo[i];
      if (y <= y1) return (r0 + ((y - y0) / Math.max(1e-6, y1 - y0)) * (r1 - r0)) * folga;
    }
    return perfilBulbo[perfilBulbo.length - 1][0] * folga;
  };
  const N_VOL = 64;
  const volTab = new Float64Array(N_VOL + 1);
  const dyStep = (yMaxB - yMinB) / N_VOL;
  for (let i = 1; i <= N_VOL; i++) {
    const r0 = interpR(yMinB + (i - 1) * dyStep);
    const r1 = interpR(yMinB + i * dyStep);
    volTab[i] = volTab[i - 1] + (Math.PI * dyStep * (r0 * r0 + r0 * r1 + r1 * r1)) / 3;
  }
  const vMax = volTab[N_VOL];
  const yPorVol = (v) => {
    if (v <= 0) return yMinB;
    if (v >= vMax) return yMaxB;
    let lo = 0, hi = N_VOL;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (volTab[mid] < v) lo = mid; else hi = mid;
    }
    const f = (v - volTab[lo]) / Math.max(1e-12, volTab[hi] - volTab[lo]);
    return yMinB + (lo + f) * dyStep;
  };

  const criarFaixaFase = (yBot, yTop, cor, opacidade, comMeniscoTopo, comMeniscoBase = false) => {
    const pts = [new THREE.Vector2(0, yBot)];
    const rB = interpR(yBot);
    if (comMeniscoBase) {
      pts.push(new THREE.Vector2(rB * 0.7, yBot - 0.0008 * s));
      pts.push(new THREE.Vector2(rB, yBot + 0.0012 * s));
    } else {
      pts.push(new THREE.Vector2(rB, yBot));
    }
    for (const [r, y] of perfilBulbo) {
      if (y > yBot + 0.0005 * s && y < yTop - 0.0005 * s) pts.push(new THREE.Vector2(r * folga, y));
    }
    const rT = interpR(yTop);
    pts.push(new THREE.Vector2(rT, yTop));
    if (comMeniscoTopo && rT > 0.004 * s) {
      const mH = Math.min(0.0036 * s, rT * 0.095);
      pts.push(new THREE.Vector2(rT, yTop + mH));
      pts.push(new THREE.Vector2(rT * 0.86, yTop + mH * 0.25));
      pts.push(new THREE.Vector2(rT * 0.45, yTop - mH * 0.15));
    }
    pts.push(new THREE.Vector2(0, yTop));
    const mat = new THREE.MeshPhysicalMaterial({
      color: cor,
      roughness: 0.12,
      metalness: 0.0,
      ...refracao(0.22),
      thickness: 0.35,
      transparent: true,
      opacity: opacidade,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), mat);
    m.renderOrder = 1;
    m.castShadow = false;
    return m;
  };

  const fasesG = new THREE.Group();
  corpo.add(fasesG);
  let meshF1 = null;
  let meshEmul = null;
  let meshF2 = null;

  // Interface luminosa líquido-líquido (dissolve completamente na agitação e reaparece quando óleo e água terminam de decantar!)
  const ifaceG = new THREE.Group();
  ifaceG.visible = false;
  ifaceG.userData.ignorarRaio = true;
  corpo.add(ifaceG);
  const matIfaceAnel = new THREE.MeshBasicMaterial({ color: 0xfff8dc, transparent: true, opacity: 0.72, depthWrite: false });
  const anelIface = new THREE.Mesh(new THREE.TorusGeometry(1, 0.032, 8, 32), matIfaceAnel);
  anelIface.rotation.x = Math.PI / 2;
  anelIface.renderOrder = 3;
  ifaceG.add(anelIface);
  const matIfaceDisco = new THREE.MeshBasicMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide });
  const discoIface = new THREE.Mesh(new THREE.CircleGeometry(0.98, 28), matIfaceDisco);
  discoIface.rotation.x = -Math.PI / 2;
  discoIface.renderOrder = 2;
  ifaceG.add(discoIface);
  const anelTopoMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.62, depthWrite: false });
  const anelTopo = new THREE.Mesh(new THREE.TorusGeometry(1, 0.028, 8, 32), anelTopoMat);
  anelTopo.rotation.x = Math.PI / 2;
  anelTopo.visible = false;
  anelTopo.renderOrder = 3;
  anelTopo.userData.ignorarRaio = true;
  corpo.add(anelTopo);

  // 72 gotículas bicolores de óleo & água (36 douradas flutuantes + 36 azuis densas):
  // durante agitação turbilhonam por TODO o volume; ao parar de agitar, sobem/descem coalescendo gradualmente!
  const nPorFase = 36;
  const matEmul2 = new THREE.MeshStandardMaterial({ color: corFase2, roughness: 0.14, transparent: true, opacity: 0.88, depthWrite: false });
  const instEmul2 = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), matEmul2, nPorFase);
  const matEmul1 = new THREE.MeshStandardMaterial({ color: corFase1, roughness: 0.14, transparent: true, opacity: 0.88, depthWrite: false });
  const instEmul1 = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), matEmul1, nPorFase);
  for (const inst of [instEmul1, instEmul2]) {
    inst.frustumCulled = false;
    inst.castShadow = false;
    inst.renderOrder = 4;
    inst.visible = false;
    inst.userData.ignorarRaio = true;
    corpo.add(inst);
  }
  const semEmul = Array.from({ length: nPorFase }, (_, i) => ({
    a: (i / nPorFase) * TAU + (i % 5) * 0.31,
    rf: 0.16 + 0.76 * Math.sqrt(((i * 37 + 11) % 100) / 100),
    sz: 0.0017 + ((i * 19) % 10) * 0.00028,
    dy: (i % 2 ? 1 : -1) * (0.001 + (i % 4) * 0.0006),
    vel: 3.2 + (i % 6) * 0.78,
    ph: (i * 0.73) % TAU,
    fracY: ((i * 41 + 7) % 100) / 100,
  }));

  // Vórtice interno suave durante a agitação (mostra claramente o turbilhonamento líquido-líquido!)
  const matTurb = new THREE.MeshBasicMaterial({ color: 0xeaf5d8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const coneTurb = new THREE.Mesh(new THREE.CylinderGeometry(0.044 * s, 0.012 * s, 0.11 * s, 18, 1, true), matTurb);
  coneTurb.position.y = 0.22 * s;
  coneTurb.visible = false;
  coneTurb.renderOrder = 3;
  coneTurb.userData.ignorarRaio = true;
  corpo.add(coneTurb);

  // Filete líquido na haste inferior + 4 gotas alongadas caindo do bico (estilo SiMoEns Jn)
  const matFilete = new THREE.MeshStandardMaterial({ color: corFase1, emissive: corFase1, emissiveIntensity: 0.25, roughness: 0.15, transparent: true, opacity: 0.86 });
  const filete = new THREE.Mesh(new THREE.CylinderGeometry(0.0028 * s, 0.0022 * s, 0.098 * s, 10), matFilete);
  filete.position.y = 0.049 * s;
  filete.visible = false;
  filete.userData.ignorarRaio = true;
  corpo.add(filete);
  const gotasG = new THREE.Group();
  gotasG.visible = false;
  gotasG.userData.ignorarRaio = true;
  corpo.add(gotasG);
  const gotaGeo = new THREE.SphereGeometry(0.0036 * s, 10, 8);
  const gotaMat = new THREE.MeshStandardMaterial({ color: corFase1, emissive: corFase1, emissiveIntensity: 0.35, roughness: 0.12, transparent: true, opacity: 0.88 });
  const gotas = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(gotaGeo, gotaMat);
    gotasG.add(m);
    gotas.push(m);
  }

  let ang = Math.PI / 2;
  let rolhaLift = 0;
  let drenado = 0;
  let pausaVazio = 0;
  let nivelAnt = -1;
  let v1Ant = -1;
  let v2Ant = -1;
  let emulAnt = -1;
  let agGain = 0;
  let emulsao = 0;
  const dummy = new THREE.Object3D();
  const c1Orig = new THREE.Color(corFase1);
  const c2Orig = new THREE.Color(corFase2);
  // Cor leitosa-turva característica da emulsão óleo + água batidos!
  const cEmulMix = c1Orig.clone().lerp(c2Orig, 0.54).lerp(new THREE.Color(0xebf2d5), 0.34);

  const limparFases = () => {
    if (meshF1) { fasesG.remove(meshF1); meshF1.geometry.dispose(); meshF1.material.dispose(); meshF1 = null; }
    if (meshEmul) { fasesG.remove(meshEmul); meshEmul.geometry.dispose(); meshEmul.material.dispose(); meshEmul = null; }
    if (meshF2) { fasesG.remove(meshF2); meshF2.geometry.dispose(); meshF2.material.dispose(); meshF2 = null; }
  };

  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;
    const nivel = Math.max(0, Math.min(1, getNivel()));
    const aberta = !!getAberta();
    const agita = !!getAgita() && !aberta;

    // Rampa física: mistura rápido (~0.9 s agitando) e SEPARA AOS POUCOS (~5.5 s decantando óleo e água!)
    if (anim?.frameFixo != null) {
      agGain = agita ? 1 : 0;
      emulsao = agita ? 1 : 0;
    } else {
      agGain += ((agita ? 1 : 0) - agGain) * Math.min(1, dt * 6);
      emulsao = agita ? Math.min(1, emulsao + dt * 1.15) : Math.max(0, emulsao - dt * 0.18);
    }

    // Movimento real de agitação manual de extração líquido-líquido (balanço rítmico + pequeno golpe vertical!)
    if (agGain > 0.005) {
      const osc = Math.sin(t * 9.8);
      const osc2 = Math.cos(t * 19.6);
      corpoPivot.rotation.z = osc * 0.38 * agGain;
      corpoPivot.rotation.x = Math.sin(t * 4.9) * 0.12 * agGain;
      corpoPivot.position.set(osc * 0.016 * s * agGain, 0.24 * s + osc2 * 0.013 * s * agGain, 0);
    } else {
      corpoPivot.rotation.set(0, 0, 0);
      corpoPivot.position.set(0, 0.24 * s, 0);
    }

    // Reseta drenagem quando o usuário fecha a torneira ou altera o volume
    if (!aberta || Math.abs(nivel - nivelAnt) > 0.02) {
      drenado = 0;
      pausaVazio = 0;
      nivelAnt = nivel;
    }

    const vTotal = nivel * vMax * 0.94;
    const v1Init = vTotal * 0.46;
    const v2Init = vTotal * 0.54;

    if (aberta && vTotal > 1e-8) {
      if (anim?.frameFixo != null) {
        drenado = ((t * 0.16) % 1.05) * vTotal;
      } else if (drenado < vTotal) {
        drenado = Math.min(vTotal, drenado + dt * vTotal * 0.16);
      } else {
        pausaVazio += dt;
        if (pausaVazio > 1.1) {
          drenado = 0;
          pausaVazio = 0;
        }
      }
    }

    const v1 = Math.max(0, v1Init - drenado);
    const v2 = Math.max(0, v2Init - Math.max(0, drenado - v1Init));
    const temDuas = v1 > vMax * 0.008 && v2 > vMax * 0.008;
    const emulEf = temDuas ? emulsao : 0;

    // Reconstrói as 3 zonas reais (Fase 1 límpida inferior + Faixa de emulsão turva central + Fase 2 óleo superior)
    // Quando emulEf -> 1: as 2 fases se FUNDEM em 1 único volume turvo misturado!
    // Quando agitação para (emulEf: 1 -> 0): a água azul clarifica de baixo para cima e o óleo dourado sobe clarificando de cima para baixo!
    if (Math.abs(v1 - v1Ant) > vMax * 0.004 || Math.abs(v2 - v2Ant) > vMax * 0.004 || Math.abs(emulEf - emulAnt) > 0.022) {
      v1Ant = v1;
      v2Ant = v2;
      emulAnt = emulEf;
      limparFases();

      const yInt = v1 > vMax * 0.005 ? yPorVol(v1) : yMinB;
      const yTop2 = v1 + v2 > vMax * 0.005 ? yPorVol(v1 + v2) : yInt;

      if (!temDuas) {
        if (v1 > vMax * 0.005) {
          meshF1 = criarFaixaFase(yMinB, yInt, corFase1, 0.78, true, false);
          fasesG.add(meshF1);
        } else if (v2 > vMax * 0.005) {
          meshF2 = criarFaixaFase(yMinB, yTop2, corFase2, 0.74, true, false);
          fasesG.add(meshF2);
        }
      } else if (emulEf > 0.94) {
        // 100% MISTURADO: um único volume emulsionado turvo sem nenhuma linha divisória!
        meshEmul = criarFaixaFase(yMinB, yTop2, cEmulMix.getHex(), 0.9, true, false);
        fasesG.add(meshEmul);
      } else if (emulEf > 0.03) {
        // SEPARAÇÃO GRADUAL ESTILO ÓLEO E ÁGUA:
        // Faixa central de emulsão [yEmBot..yEmTop] encolhe aos poucos enquanto azul cresce por baixo e óleo cresce por cima!
        const yEmBot = yInt - (yInt - yMinB) * emulEf;
        const yEmTop = yInt + (yTop2 - yInt) * emulEf;
        if (yEmBot > yMinB + 0.003 * s) {
          const cF1 = c1Orig.clone().lerp(cEmulMix, emulEf * 0.28).getHex();
          meshF1 = criarFaixaFase(yMinB, yEmBot, cF1, 0.8, false, false);
          fasesG.add(meshF1);
        }
        const yBEm = yEmBot > yMinB + 0.003 * s ? yEmBot + 0.0008 * s : yMinB;
        const yTEm = yTop2 > yEmTop + 0.003 * s ? yEmTop - 0.0008 * s : yTop2;
        if (yTEm > yBEm + 0.002 * s) {
          meshEmul = criarFaixaFase(yBEm, yTEm, cEmulMix.getHex(), 0.82 + emulEf * 0.1, yTop2 <= yEmTop + 0.003 * s, false);
          fasesG.add(meshEmul);
        }
        if (yTop2 > yEmTop + 0.003 * s) {
          const cF2 = c2Orig.clone().lerp(cEmulMix, emulEf * 0.28).getHex();
          meshF2 = criarFaixaFase(yEmTop, yTop2, cF2, 0.76, true, false);
          fasesG.add(meshF2);
        }
      } else {
        // 100% DECANTADO: duas fases nítidas com interface luminosa!
        meshF1 = criarFaixaFase(yMinB, yInt, corFase1, 0.78, false, false);
        fasesG.add(meshF1);
        const yBot2 = yInt + 0.0014 * s;
        if (yTop2 > yBot2 + 0.002 * s) {
          meshF2 = criarFaixaFase(yBot2, yTop2, corFase2, 0.74, true, true);
          fasesG.add(meshF2);
        }
      }

      const nitidez = temDuas ? Math.max(0, 1 - emulEf * 3.5) : 0;
      ifaceG.visible = nitidez > 0.02;
      if (ifaceG.visible) {
        const rI = interpR(yInt);
        ifaceG.position.y = yInt + 0.0008 * s;
        ifaceG.scale.set(rI * 0.985, rI * 0.985, rI * 0.985);
        matIfaceAnel.opacity = 0.72 * nitidez;
        matIfaceDisco.opacity = 0.24 * nitidez;
      }
      const yTopoGeral = v2 > vMax * 0.005 ? yTop2 : v1 > vMax * 0.005 ? yInt : 0;
      anelTopo.visible = yTopoGeral > yMinB + 0.004 * s;
      if (anelTopo.visible) {
        const rT = interpR(yTopoGeral);
        anelTopo.position.y = yTopoGeral + Math.min(0.0028 * s, rT * 0.065);
        anelTopo.scale.set(rT * 0.975, rT * 0.975, rT * 0.975);
        anelTopoMat.color.setHex(emulEf > 0.45 ? 0xeef5d8 : v2 > vMax * 0.005 ? 0xfef3c7 : 0xdbeafe);
      }
    }

    // 72 gotículas de óleo (sobe por empuxo) e água (afunda por densidade) dentro da faixa de emulsão em separação!
    instEmul1.visible = temDuas;
    instEmul2.visible = temDuas;
    coneTurb.visible = temDuas && agGain > 0.04;
    if (temDuas) {
      const yInt = yPorVol(v1);
      const yTop2 = yPorVol(v1 + v2);
      const hSpan = Math.max(0.02 * s, yTop2 - yMinB);
      const yEmBot = yInt - (yInt - yMinB) * emulEf;
      const yEmTop = yInt + (yTop2 - yInt) * emulEf;
      if (coneTurb.visible) {
        coneTurb.position.y = (yMinB + yTop2) * 0.5;
        coneTurb.rotation.y = t * 12;
        const scT = 0.65 + 0.35 * agGain;
        coneTurb.scale.set(scT, (hSpan / (0.11 * s)) * 0.85, scT);
        matTurb.opacity = 0.28 * agGain;
      }
      for (let i = 0; i < nPorFase; i++) {
        const sm = semEmul[i];
        const angD = sm.a + t * (0.35 + agGain * sm.vel * 1.85 + emulEf * 0.65);
        // Durante a agitação (agGain≈1) turbilhonam por todo o bulbo; durante a decantação (agGain=0, emulEf caindo)
        // as gotas douradas de óleo sobem devagar dentro da faixa [yEmBot..yEmTop] rumo à fase superior!
        const yTurb2 = yMinB + 0.008 * s + ((Math.sin(t * sm.vel + sm.ph) * 0.5 + 0.5) * (hSpan - 0.016 * s));
        const yDecant2 = yEmBot + ((sm.fracY + t * 0.16) % 1) * Math.max(0.004 * s, yEmTop - yEmBot);
        const yAlvo2 = yDecant2 * (1 - agGain) + yTurb2 * agGain;
        const py2 = (yInt + Math.abs(sm.dy) * s) * (1 - emulEf) + yAlvo2 * emulEf;
        const rMax2 = Math.max(0.004 * s, interpR(py2) * 0.86);
        const rad2 = rMax2 * sm.rf * (0.55 + 0.45 * emulEf);
        const sc2 = sm.sz * s * (0.7 + emulEf * 1.45);
        dummy.position.set(Math.cos(angD) * rad2, py2, Math.sin(angD) * rad2);
        dummy.rotation.set(0, -angD, 0);
        dummy.scale.set(sc2, sc2 * (1 + agGain * 0.35), sc2);
        dummy.updateMatrix();
        instEmul2.setMatrixAt(i, dummy.matrix);

        // Gotas azuis aquosas descem devagar rumo à fase inferior durante a decantação!
        const ang1 = -angD + 1.57;
        const yTurb1 = yMinB + 0.008 * s + ((Math.cos(t * (sm.vel * 0.92) + sm.ph * 1.3) * 0.5 + 0.5) * (hSpan - 0.016 * s));
        const yDecant1 = yEmTop - ((sm.fracY + t * 0.16) % 1) * Math.max(0.004 * s, yEmTop - yEmBot);
        const yAlvo1 = yDecant1 * (1 - agGain) + yTurb1 * agGain;
        const py1 = (yInt - Math.abs(sm.dy) * s) * (1 - emulEf) + yAlvo1 * emulEf;
        const rMax1 = Math.max(0.004 * s, interpR(py1) * 0.86);
        const rad1 = rMax1 * sm.rf * (0.55 + 0.45 * emulEf);
        const sc1 = sm.sz * s * (0.65 + emulEf * 1.5);
        dummy.position.set(Math.cos(ang1) * rad1, py1, Math.sin(ang1) * rad1);
        dummy.rotation.set(0, -ang1, 0);
        dummy.scale.set(sc1, sc1 * (1 + agGain * 0.35), sc1);
        dummy.updateMatrix();
        instEmul1.setMatrixAt(i, dummy.matrix);
      }
      instEmul2.instanceMatrix.needsUpdate = true;
      instEmul1.instanceMatrix.needsUpdate = true;
    }

    // Rotação suave da chave PTFE + levantamento da rolha (ventilação atmosférica) + gotejamento na cor da fase ativa!
    const alvoAng = aberta ? 0 : Math.PI / 2;
    ang += (alvoAng - ang) * Math.min(1, dt * 12);
    pino.rotation.x = ang;
    const alvoLift = aberta ? 0.018 * s : 0;
    rolhaLift += (alvoLift - rolhaLift) * Math.min(1, dt * 8);
    rolhaG.position.y = 0.382 * s + rolhaLift;

    const escoando = aberta && (v1 + v2) > vMax * 0.005;
    filete.visible = escoando;
    gotasG.visible = escoando;
    if (escoando) {
      const corAtiva = v1 > vMax * 0.005 ? corFase1 : corFase2;
      matFilete.color.setHex(corAtiva);
      matFilete.emissive.setHex(corAtiva);
      gotaMat.color.setHex(corAtiva);
      gotaMat.emissive.setHex(corAtiva);
      for (let i = 0; i < gotas.length; i++) {
        const ph = (t * 1.9 + i * 0.25) % 1;
        gotas[i].position.y = -0.004 * s - 0.145 * s * ph * (0.35 + 0.65 * ph);
        gotas[i].scale.set(0.85, 1.0 + ph * 0.85, 0.85);
      }
    }
  });

  g.userData.partes = { torneira: tornG, rolha: rolhaG };
  return g;
}

/** Cristalizador borossilicato largo e raso com líquido + menisco côncavo e cristais facetados no fundo (SiMoEns t2-r). */
export function cristalizador({ escala = 1, getNivel = () => 0.45, getCor = () => 0x60a5fa, comCristais = true, nome = 'Cristalizador' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const r = 0.082 * s, h = 0.055 * s;
  g.add(torno([[0, 0], [r * 0.92, 0], [r, 0.005 * s], [r, h * 0.92], [r * 1.06, h]], 'vidro', null, 34));
  const liq = liquidoTorno(
    [[r * 0.96, 0.004 * s], [r * 0.98, h * 0.9]],
    () => {
      const f = Math.max(0, Math.min(0.9, getNivel()));
      return f <= 0.01 ? 0 : 0.005 * s + f * h * 0.72;
    },
    getCor,
    28,
    { folga: 0.95, menisco: true },
  );
  g.add(liq);
  if (comCristais) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const rad = (0.018 + (i % 3) * 0.018) * s;
      const cr = malha(new THREE.OctahedronGeometry((0.007 + (i % 2) * 0.003) * s, 0), 'cristal', 0xe0f2fe);
      cr.position.set(Math.cos(a) * rad, 0.008 * s, Math.sin(a) * rad);
      cr.rotation.set(i * 0.5, i * 0.9, 0.3);
      g.add(cr);
    }
  }
  return g;
}

/** Vial de amostra graduado oco com tampa estriada, septo PTFE e líquido com menisco (SiMoEns t2-p). */
export function vialAmostra({ escala = 1, getNivel = () => 0.65, getCor = () => 0xd9a848, ambar = false, nome = 'Vial de Amostra' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const matV = ambar ? 'vidroAmbar' : 'vidro';
  const perfil = [[0, 0], [0.016 * s, 0], [0.019 * s, 0.005 * s], [0.019 * s, 0.056 * s], [0.011 * s, 0.068 * s], [0.011 * s, 0.078 * s]];
  g.add(torno(perfil, matV, null, 24));
  const tampa = cilindro(0.0138 * s, 0.0138 * s, 0.018 * s, 'plasticoAzul', 0x1d4ed8, 18);
  tampa.position.y = 0.08 * s;
  g.add(tampa);
  const septo = cilindro(0.007 * s, 0.007 * s, 0.004 * s, 'borrachaVermelha', null, 12);
  septo.position.y = 0.09 * s;
  g.add(septo);
  const liq = liquidoTorno(
    [[0.018 * s, 0.004 * s], [0.018 * s, 0.056 * s]],
    () => {
      const f = Math.max(0, Math.min(0.92, getNivel()));
      return f <= 0.01 ? 0 : 0.004 * s + f * 0.048 * s;
    },
    getCor,
    20,
    { folga: 0.92, menisco: true },
  );
  g.add(liq);
  return g;
}

/** Dessecador a vácuo de vidro espesso com pé elevado anti-Z-fighting, leito limpo de sílica-gel azul,
 *  disco de porcelana REALMENTE perfurado apoiado em ressalto interno e tampa deslizante (SiMoEns t3-k). */
export function dessecador({ escala = 1, getAberto = () => false, nome = 'Dessecador' } = {}) {
  const g = grupo(nome);
  const s = escala;

  // Base em pedestal pesado de vidro + câmara inferior alargada (sem Z-fighting em y=0 e com ressalto interno para o disco!)
  const perfilBase = [
    [0, 0.006 * s],       // Fundo central levemente côncavo (punt) acima da mesa -> ZERO Z-fighting!
    [0.064 * s, 0.006 * s],
    [0.072 * s, 0.001 * s], // Anel de apoio perimetral que assenta firme na bancada
    [0.08 * s, 0.001 * s],
    [0.084 * s, 0.012 * s],
    [0.078 * s, 0.022 * s],
    [0.082 * s, 0.062 * s], // Parede da câmara de sílica (r >= 0.078*s)
    [0.106 * s, 0.078 * s], // Ressalto inclinado de apoio do disco de porcelana
    [0.116 * s, 0.092 * s],
    [0.12 * s, 0.148 * s],
    [0.134 * s, 0.153 * s],
    [0.134 * s, 0.16 * s],
    [0.116 * s, 0.16 * s],
  ];
  g.add(torno(perfilBase, 'vidro', null, 36));
  const flange = malha(new THREE.TorusGeometry(0.125 * s, 0.0055 * s, 8, 36), 'vidroFosco');
  flange.rotation.x = Math.PI / 2;
  flange.position.y = 0.159 * s;
  g.add(flange);

  // Leito de sílica-gel azul ESTRITAMENTE contido no poço inferior (y = 0.014..0.048*s, r <= 0.068*s < parede 0.078*s!)
  const leitoSilica = cilindro(0.067 * s, 0.063 * s, 0.022 * s, 'plasticoAzul', 0x1d4ed8, 28);
  leitoSilica.position.y = 0.024 * s;
  g.add(leitoSilica);
  // 58 contas cristalinas de sílica-gel azul-cobalto instanciadas sem sobreposição nem penetração nas paredes!
  const nSil = 58;
  const instSil = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.0046 * s, 0), material('plasticoAzul', undefined, 0x3b82f6), nSil);
  instSil.castShadow = false;
  instSil.userData.ignorarRaio = true;
  const dSil = new THREE.Object3D();
  const cSil = new THREE.Color();
  for (let i = 0; i < nSil; i++) {
    const a = i * 2.39996;
    const rad = Math.sqrt((i + 0.4) / nSil) * 0.059 * s;
    const dome = (1 - (rad / (0.064 * s)) ** 2) * 0.008 * s;
    dSil.position.set(Math.cos(a) * rad, 0.036 * s + dome + ((i % 3) - 1) * 0.0014 * s, Math.sin(a) * rad);
    dSil.rotation.set(i * 0.9, i * 1.3, i * 0.5);
    dSil.scale.setScalar(0.82 + (i % 4) * 0.11);
    dSil.updateMatrix();
    instSil.setMatrixAt(i, dSil.matrix);
    cSil.setHex(i % 4 === 0 ? 0x1d4ed8 : i % 4 === 1 ? 0x2563eb : i % 4 === 2 ? 0x3b82f6 : 0x60a5fa);
    instSil.setColorAt(i, cSil);
  }
  instSil.instanceMatrix.needsUpdate = true;
  if (instSil.instanceColor) instSil.instanceColor.needsUpdate = true;
  g.add(instSil);

  // Disco circular de porcelana REALMENTE PERFURADO (ExtrudeGeometry com 7 furos vazados apoiado limpo sobre o ressalto!)
  const shapeD = new THREE.Shape();
  shapeD.absarc(0, 0, 0.098 * s, 0, TAU, false);
  const furos = [[0, 0, 0.013 * s]];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    furos.push([Math.cos(a) * 0.052 * s, Math.sin(a) * 0.052 * s, 0.011 * s]);
  }
  for (const [fx, fz, fr] of furos) {
    const hole = new THREE.Path();
    hole.absarc(fx, fz, fr, 0, TAU, true);
    shapeD.holes.push(hole);
  }
  const geoDisco = new THREE.ExtrudeGeometry(shapeD, { depth: 0.008 * s, bevelEnabled: true, bevelThickness: 0.0012 * s, bevelSize: 0.0012 * s, bevelSegments: 2, curveSegments: 24 });
  geoDisco.rotateX(Math.PI / 2);
  const discoP = malha(geoDisco, 'porcelana');
  discoP.position.y = 0.092 * s;
  g.add(discoP);

  // Tampa cúpula com puxador circular que desliza lateralmente ao abrir (assentada limpa acima do flange!)
  const tampaG = new THREE.Group();
  tampaG.position.y = 0.165 * s;
  g.add(tampaG);
  const perfilTampa = [[0.133 * s, 0], [0.119 * s, 0.012 * s], [0.098 * s, 0.048 * s], [0.048 * s, 0.072 * s], [0.014 * s, 0.078 * s], [0.014 * s, 0.096 * s], [0.026 * s, 0.108 * s], [0, 0.112 * s]];
  tampaG.add(torno(perfilTampa, 'vidro', null, 36));
  const aroT = malha(new THREE.TorusGeometry(0.125 * s, 0.0048 * s, 8, 36), 'vidroFosco');
  aroT.rotation.x = Math.PI / 2;
  tampaG.add(aroT);

  let ab = 0;
  aoAtualizar(g, (anim) => {
    ab += ((getAberto() ? 1 : 0) - ab) * Math.min(1, (anim?.dt ?? 0.016) * 9);
    tampaG.position.x = ab * 0.14 * s;
    tampaG.position.y = (0.165 + ab * 0.012) * s;
  });
  g.userData.partes = { tampa: tampaG };
  return g;
}

/** Tubo de Nessler colorimétrico de fundo chato com líquido + menisco côncavo (SiMoEns t3-p). */
export function tuboNessler({ escala = 1, getNivel = () => 0.72, getCor = () => 0xf59e0b, nome = 'Tubo de Nessler' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const r = 0.017 * s, h = 0.27 * s;
  g.add(torno([[0, 0], [r * 1.15, 0], [r, 0.008 * s], [r, h * 0.96], [r * 1.14, h]], 'vidro', null, 24));
  for (const ym of [h * 0.45, h * 0.82]) {
    const tr = malha(new THREE.TorusGeometry(r * 1.02, 0.0014 * s, 6, 20), 'papel', 0xffffff);
    tr.rotation.x = Math.PI / 2; tr.position.y = ym; g.add(tr);
  }
  const liq = liquidoTorno(
    [[r * 0.95, 0.006 * s], [r * 0.95, h * 0.9]],
    () => {
      const f = Math.max(0, Math.min(0.95, getNivel()));
      return f <= 0.01 ? 0 : 0.007 * s + f * h * 0.84;
    },
    getCor,
    22,
    { folga: 0.93, menisco: true },
  );
  g.add(liq);
  return g;
}

/** Coluna de fracionamento de Vigreux com indentações radiais internas e juntas esmerilhadas (SiMoEns t4-q). */
export function colunaVigreux({ escala = 1, getVapor = () => false, nome = 'Coluna de Vigreux' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const r = 0.018 * s, h = 0.36 * s;
  const corpo = malha(new THREE.CylinderGeometry(r, r, h, 24, 1, true), 'vidro');
  corpo.position.y = h / 2 + 0.03 * s;
  g.add(corpo);
  // Juntas esmerilhadas macho/fêmea 24/40
  const jInf = cilindro(r * 0.88, r * 0.75, 0.032 * s, 'vidroFosco', null, 18); jInf.position.y = 0.016 * s; g.add(jInf);
  const jSup = cilindro(r * 1.15, r * 1.04, 0.034 * s, 'vidroFosco', null, 18); jSup.position.y = h + 0.044 * s; g.add(jSup);
  // 8 níveis de pontas (indentações Vigreux) apontando para o eixo central
  for (let row = 0; row < 8; row++) {
    const y = 0.065 * s + row * 0.038 * s;
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + (row % 2) * (Math.PI / 3);
      const ponta = malha(new THREE.ConeGeometry(0.0045 * s, r * 0.92, 8), 'vidro');
      ponta.position.set(Math.cos(a) * r * 0.52, y, Math.sin(a) * r * 0.52);
      ponta.rotation.z = Math.PI / 2;
      ponta.rotation.y = -a;
      g.add(ponta);
    }
  }
  const vap = bolhas({ raio: r * 0.65, altura: h * 0.9, getTaxa: () => (getVapor() ? 0.8 : 0), n: 16, chave: 'vapor', tam: 0.005 * s });
  vap.position.y = 0.04 * s;
  g.add(vap);
  return g;
}

/** Condensador de Bolas (Allihn) para refluxo com 5 bulbos esféricos internos e camisa de água (SiMoEns t4-b). */
export function condensadorAllihn({ escala = 1, getAgua = () => true, getVapor = () => false, nome = 'Condensador Allihn (bolas)' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const h = 0.42 * s, rCam = 0.028 * s;
  const camisa = malha(new THREE.CylinderGeometry(rCam, rCam, h * 0.78, 24, 1, true), 'vidro');
  camisa.position.y = h / 2; g.add(camisa);
  const tuboInt = malha(new THREE.CylinderGeometry(0.008 * s, 0.008 * s, h * 1.08, 16, 1, true), 'vidro');
  tuboInt.position.y = h / 2; g.add(tuboInt);
  // 5 bolas esféricas internas de condensação!
  for (let i = 0; i < 5; i++) {
    const bola = esfera(0.0175 * s, 'vidro');
    bola.position.y = h * 0.18 + i * (h * 0.16);
    g.add(bola);
  }
  const jInf = cilindro(0.013 * s, 0.01 * s, 0.03 * s, 'vidroFosco', null, 14); jInf.position.y = 0.015 * s; g.add(jInf);
  const jSup = cilindro(0.016 * s, 0.014 * s, 0.03 * s, 'vidroFosco', null, 14); jSup.position.y = h + 0.015 * s; g.add(jSup);
  for (const [f, cor] of [[0.2, 0x60a5fa], [0.8, 0xf97316]]) {
    const bico = cilindro(0.005 * s, 0.005 * s, 0.046 * s, 'vidro', null, 10);
    bico.rotation.z = Math.PI / 2; bico.position.set(rCam + 0.02 * s, h * f, 0); g.add(bico);
    const mang = cilindro(0.006 * s, 0.006 * s, 0.022 * s, 'plasticoTranslucido', cor, 10);
    mang.rotation.z = Math.PI / 2; mang.position.set(rCam + 0.044 * s, h * f, 0); g.add(mang);
  }
  const agua = cilindro(rCam * 0.9, rCam * 0.9, h * 0.74, 'liquido', 0x7ac4f5, 20);
  agua.position.y = h / 2; g.add(agua);
  const vap = bolhas({ raio: 0.01 * s, altura: h * 0.82, getTaxa: () => (getVapor() ? 0.85 : 0), n: 14, chave: 'vapor', tam: 0.004 * s });
  vap.position.y = h * 0.1; g.add(vap);
  aoAtualizar(g, () => { agua.visible = !!getAgua(); });
  return g;
}

/** Helper: retângulo arredondado 2D (Shape ou Path) para cubas de borossilicato moldado sem quinas coplanares. */
function formaRetArred(w, d, r, comoPath = false) {
  const s = comoPath ? new THREE.Path() : new THREE.Shape();
  const hw = w / 2, hd = d / 2, rr = Math.min(r, hw * 0.45, hd * 0.45);
  s.moveTo(-hw + rr, -hd);
  s.lineTo(hw - rr, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + rr);
  s.lineTo(hw, hd - rr);
  s.quadraticCurveTo(hw, hd, hw - rr, hd);
  s.lineTo(-hw + rr, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - rr);
  s.lineTo(-hw, -hd + rr);
  s.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
  return s;
}

/** Cuba Cromatográfica (CCD/TLC) de vidro borossilicato moldado com cantos arredondados, flange esmerilhado fosco,
 *  tampa pesada com puxador gota, papel-filtro saturador em U com frente capilar, eluente com menisco,
 *  placa de sílica Alugram F254 com separação realista de 7 manchas por Rf (cinética √t) e modo UV 254 nm! */
export function cubaCromatografica({
  escala = 1,
  getAberto = () => false,
  getEluindo = () => true,
  getUv = () => false,
  getProgresso = null,
  nome = 'Cuba Cromatográfica (CCD)',
} = {}) {
  const g = grupo(nome);
  const s = escala;
  const w = 0.174 * s, h = 0.194 * s, d = 0.104 * s, esp = 0.007 * s;
  const hBase = 0.011 * s, hPar = h - hBase;

  // 1) Corpo monolítico de borossilicato moldado com cantos arredondados (ZERO quinas sobrepostas / ZERO Z-fighting!)
  const shpBase = formaRetArred(w, d, 0.015 * s);
  const geoBase = new THREE.ExtrudeGeometry(shpBase, { depth: hBase, bevelEnabled: true, bevelThickness: 0.0018 * s, bevelSize: 0.0016 * s, bevelSegments: 2, curveSegments: 16 });
  geoBase.rotateX(-Math.PI / 2);
  const baseVid = malha(geoBase, 'vidro');
  baseVid.position.y = 0.0018 * s;
  g.add(baseVid);

  const shpPar = formaRetArred(w, d, 0.015 * s);
  shpPar.holes.push(formaRetArred(w - esp * 2, d - esp * 2, 0.009 * s, true));
  const geoPar = new THREE.ExtrudeGeometry(shpPar, { depth: hPar, bevelEnabled: true, bevelThickness: 0.0012 * s, bevelSize: 0.001 * s, bevelSegments: 2, curveSegments: 16 });
  geoPar.rotateX(-Math.PI / 2);
  const paredes = malha(geoPar, 'vidro');
  paredes.position.y = hBase + 0.0018 * s;
  g.add(paredes);

  // Flange superior esmerilhado fosco (vedação hermética contra evaporação do eluente)
  const shpBorda = formaRetArred(w + 0.014 * s, d + 0.014 * s, 0.018 * s);
  shpBorda.holes.push(formaRetArred(w - esp * 2, d - esp * 2, 0.009 * s, true));
  const geoBorda = new THREE.ExtrudeGeometry(shpBorda, { depth: 0.0055 * s, bevelEnabled: true, bevelThickness: 0.001 * s, bevelSize: 0.001 * s, bevelSegments: 2, curveSegments: 16 });
  geoBorda.rotateX(-Math.PI / 2);
  const bordaFosca = malha(geoBorda, 'vidroFosco');
  bordaFosca.position.y = h + 0.002 * s;
  g.add(bordaFosca);

  // 2) Papel-filtro saturador de vapor dobrado em U (parede traseira + abas laterais) com frente úmida ascendente!
  const papelW = w - esp * 2 - 0.01 * s, papelH = h * 0.78, papelZ = -d / 2 + esp + 0.004 * s;
  const papelSat = caixa(papelW, papelH, 0.0022 * s, 'papel', 0xf3f4f6);
  papelSat.position.set(0, hBase + papelH / 2 + 0.002 * s, papelZ);
  g.add(papelSat);
  for (const sx of [-1, 1]) {
    const abaPap = caixa(0.0022 * s, papelH, d * 0.38, 'papel', 0xf1f5f9);
    abaPap.position.set(sx * (papelW / 2 - 0.001 * s), hBase + papelH / 2 + 0.002 * s, papelZ + d * 0.19);
    g.add(abaPap);
  }
  const papelUmido = new THREE.Mesh(
    new THREE.PlaneGeometry(papelW - 0.002 * s, 1),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65, transparent: true, opacity: 0.45, depthWrite: false }),
  );
  papelUmido.position.set(0, hBase + 0.03 * s, papelZ + 0.0016 * s);
  g.add(papelUmido);

  // 3) Fase móvel (eluente) moldada ao contorno interno + anel capilar de menisco
  const hElu = 0.019 * s;
  const shpElu = formaRetArred(w - esp * 2 - 0.004 * s, d - esp * 2 - 0.004 * s, 0.008 * s);
  const geoElu = new THREE.ExtrudeGeometry(shpElu, { depth: hElu, bevelEnabled: false, curveSegments: 14 });
  geoElu.rotateX(-Math.PI / 2);
  const eluente = malha(geoElu, 'liquido', 0xcfe8ff);
  eluente.position.y = hBase + 0.0025 * s;
  g.add(eluente);
  const shpMen = formaRetArred(w - esp * 2 - 0.005 * s, d - esp * 2 - 0.005 * s, 0.008 * s);
  shpMen.holes.push(formaRetArred(w - esp * 2 - 0.014 * s, d - esp * 2 - 0.014 * s, 0.005 * s, true));
  const geoMen = new THREE.ExtrudeGeometry(shpMen, { depth: 0.0028 * s, bevelEnabled: false, curveSegments: 14 });
  geoMen.rotateX(-Math.PI / 2);
  const menElu = malha(geoMen, 'liquido', 0xeef9ff);
  menElu.position.y = hBase + hElu + 0.0025 * s;
  g.add(menElu);

  // 4) Placa CCD Alugram SIL G / UV254 com textura viva de alta resolução (frente de solvente √t + 7 bandas separando por Rf + modo UV 254 nm!)
  const placaG = new THREE.Group();
  placaG.position.set(0, hBase + 0.084 * s, 0.006 * s);
  placaG.rotation.x = -0.15;
  g.add(placaG);
  const pW = 0.116 * s, pH = 0.158 * s;
  const versoAl = caixa(pW, pH, 0.0014 * s, 'aluminio');
  versoAl.position.z = -0.0014 * s;
  placaG.add(versoAl);
  const corpoSil = caixa(pW, pH, 0.0022 * s, 'papel', 0xfbfaf6);
  corpoSil.position.z = 0.0004 * s;
  placaG.add(corpoSil);

  // Marcador 3D sutil da linha de frente de solvente na face da placa (acompanha exatamente o canvas vivo!)
  const yOrigLocal = -0.049 * s;
  const distMax = 0.114 * s;
  const linhaFrente3D = caixa(pW - 0.004 * s, 0.0012 * s, 0.0008 * s, 'plasticoAzul', 0x38bdf8);
  linhaFrente3D.position.set(0, yOrigLocal, 0.0022 * s);
  placaG.add(linhaFrente3D);

  // CanvasTexture dinâmico da camada de sílica 60 F254 (desenha manchas gaussianas separando-se da origem, frente úmida ondulada, escala Rf e fluorescência UV!)
  let cvSil = null, ctxSil = null, texSil = null, matSilFace = null;
  if (typeof document !== 'undefined') {
    cvSil = document.createElement('canvas');
    cvSil.width = 256;
    cvSil.height = 352;
    ctxSil = cvSil.getContext('2d');
    texSil = new THREE.CanvasTexture(cvSil);
    texSil.colorSpace = THREE.SRGBColorSpace;
    matSilFace = new THREE.MeshStandardMaterial({
      map: texSil,
      roughness: 0.72,
      metalness: 0.02,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    });
    const faceSil = new THREE.Mesh(new THREE.PlaneGeometry(pW - 0.002 * s, pH - 0.002 * s), matSilFace);
    faceSil.position.z = 0.0018 * s;
    placaG.add(faceSil);
  }

  const bandasCcd = [
    // Raia A (extrato botânico/folha: separa-se de 1 gota escura em 4 pigmentos clássicos!)
    { lx: 0.24, rf: 0.24, cor: [62, 118, 44], corUv: [22, 42, 34], rx: 11, ry: 8 },   // Clorofila b
    { lx: 0.24, rf: 0.48, cor: [20, 152, 74], corUv: [18, 36, 48], rx: 12, ry: 10 },  // Clorofila a
    { lx: 0.24, rf: 0.71, cor: [234, 179, 8], corUv: [245, 198, 48], rx: 10, ry: 10 }, // Xantofila
    { lx: 0.24, rf: 0.90, cor: [249, 115, 22], corUv: [251, 146, 60], rx: 10, ry: 9 }, // β-Caroteno
    // Raia B (extrato de uva/antocianinas)
    { lx: 0.50, rf: 0.34, cor: [159, 18, 57], corUv: [44, 18, 56], rx: 12, ry: 10 },  // Malvidina
    { lx: 0.50, rf: 0.64, cor: [219, 39, 119], corUv: [192, 38, 211], rx: 12, ry: 12 }, // Antocianina
    // Raia C (padrões de referência)
    { lx: 0.75, rf: 0.44, cor: [37, 99, 235], corUv: [24, 34, 72], rx: 11, ry: 10 },  // Padrão Azul
    { lx: 0.75, rf: 0.78, cor: [14, 165, 233], corUv: [56, 189, 248], rx: 11, ry: 11 }, // Padrão Ciano
  ];

  const desenharPlacaCcd = (prog, uvOn, t) => {
    if (!ctxSil || !texSil) return;
    const W = 256, H = 352;
    const yBasePx = H * 0.81; // linha de origem a lápis
    const yTopoPx = H * 0.11; // topo da corrida (Rf = 1.0)
    const spanPx = yBasePx - yTopoPx;
    const yEluPx = H * 0.91;

    // Fundo da sílica (branco fosco ou fluorescência verde-lima sob UV 254 nm!)
    ctxSil.fillStyle = uvOn ? '#38d989' : '#faf9f4';
    ctxSil.fillRect(0, 0, W, H);
    // Micro-textura sutil da camada de sílica
    ctxSil.fillStyle = uvOn ? 'rgba(20,90,55,0.08)' : 'rgba(148,163,184,0.07)';
    for (let i = 0; i < 60; i++) {
      ctxSil.fillRect((i * 47) % W, (i * 83) % H, 3, 2);
    }

    // Frente de solvente úmida subindo desde a base imersa (com borda capilar sutilmente ondulada!)
    const yFrentePx = yBasePx - prog * spanPx;
    const gradUm = ctxSil.createLinearGradient(0, yFrentePx, 0, H);
    if (uvOn) {
      gradUm.addColorStop(0, 'rgba(16,185,129,0.22)');
      gradUm.addColorStop(1, 'rgba(6,95,70,0.34)');
    } else {
      gradUm.addColorStop(0, 'rgba(186,214,242,0.38)');
      gradUm.addColorStop(0.2, 'rgba(203,222,240,0.25)');
      gradUm.addColorStop(1, 'rgba(147,197,253,0.42)');
    }
    ctxSil.fillStyle = gradUm;
    ctxSil.beginPath();
    ctxSil.moveTo(0, H);
    ctxSil.lineTo(0, yFrentePx + 2);
    for (let x = 0; x <= W; x += 16) {
      const wv = Math.sin((x / W) * Math.PI) * -3.5 + Math.sin(x * 0.08 + t * 1.2) * 1.1;
      ctxSil.lineTo(x, yFrentePx + wv);
    }
    ctxSil.lineTo(W, H);
    ctxSil.closePath();
    ctxSil.fill();

    // Linha capilar nítida da frente de solvente
    ctxSil.strokeStyle = uvOn ? 'rgba(167,243,208,0.85)' : 'rgba(56,189,248,0.62)';
    ctxSil.lineWidth = 2;
    ctxSil.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const wv = Math.sin((x / W) * Math.PI) * -3.5 + Math.sin(x * 0.08 + t * 1.2) * 1.1;
      if (x === 0) ctxSil.moveTo(x, yFrentePx + wv);
      else ctxSil.lineTo(x, yFrentePx + wv);
    }
    ctxSil.stroke();

    // Linha de origem a lápis + marcações das 3 raias (A, B, C) + régua Rf à direita
    ctxSil.strokeStyle = uvOn ? 'rgba(15,23,42,0.55)' : 'rgba(71,85,105,0.65)';
    ctxSil.lineWidth = 1.5;
    ctxSil.beginPath(); ctxSil.moveTo(14, yBasePx); ctxSil.lineTo(W - 14, yBasePx); ctxSil.stroke();
    ctxSil.setLineDash([4, 4]);
    ctxSil.strokeStyle = uvOn ? 'rgba(15,23,42,0.35)' : 'rgba(100,116,139,0.4)';
    ctxSil.beginPath(); ctxSil.moveTo(14, yTopoPx); ctxSil.lineTo(W - 14, yTopoPx); ctxSil.stroke();
    ctxSil.setLineDash([]);

    ctxSil.fillStyle = uvOn ? '#064e3b' : '#475569';
    ctxSil.font = 'bold 13px system-ui,sans-serif';
    ctxSil.textAlign = 'center';
    for (const [lx, lbl] of [[0.24, 'A'], [0.50, 'B'], [0.75, 'C']]) {
      const px = lx * W;
      ctxSil.beginPath(); ctxSil.arc(px, yBasePx, 3.2, 0, Math.PI * 2); ctxSil.fill();
      ctxSil.fillText(lbl, px, yBasePx + 18);
    }
    // Mini escala Rf na borda direita
    ctxSil.font = '600 10px monospace';
    ctxSil.textAlign = 'right';
    for (const rfv of [0, 0.5, 1.0]) {
      const ry = yBasePx - rfv * spanPx;
      ctxSil.fillText(rfv.toFixed(1), W - 6, ry + 3);
    }
    ctxSil.fillText('Rf', W - 7, yTopoPx - 12);

    // Desenho gaussiano das 8 bandas cromatográficas separando-se e alargando-se suavemente com a corrida!
    for (const b of bandasCcd) {
      const cx = b.lx * W;
      const dist = prog * spanPx * b.rf;
      const cy = yBasePx - dist;
      const dif = 0.62 + prog * 0.62;
      const rx = b.rx * (0.78 + prog * 0.34);
      const ry = b.ry * dif;
      const [cr, cg, cb] = uvOn ? b.corUv : b.cor;
      const gSp = ctxSil.createRadialGradient(cx, cy, 1, cx, cy, Math.max(rx, ry) * 1.15);
      gSp.addColorStop(0, `rgba(${cr},${cg},${cb},0.92)`);
      gSp.addColorStop(0.58, `rgba(${cr},${cg},${cb},0.58)`);
      gSp.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      ctxSil.save();
      ctxSil.translate(cx, cy);
      ctxSil.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
      ctxSil.fillStyle = gSp;
      ctxSil.beginPath();
      ctxSil.arc(0, 0, Math.max(rx, ry) * 1.15, 0, Math.PI * 2);
      ctxSil.fill();
      ctxSil.restore();
    }

    // Linha de imersão no eluente
    ctxSil.fillStyle = uvOn ? 'rgba(6,78,59,0.22)' : 'rgba(147,197,253,0.35)';
    ctxSil.fillRect(0, yEluPx, W, H - yEluPx);
    texSil.needsUpdate = true;
    if (matSilFace) {
      matSilFace.emissive.setHex(uvOn ? 0x15803d : 0x000000);
      matSilFace.emissiveIntensity = uvOn ? 0.52 : 0;
    }
  };

  // 5) Tampa pesada de vidro chanfrado com ressalto esmerilhado e puxador gota torneado!
  const tampa = new THREE.Group();
  tampa.position.y = h + 0.0085 * s;
  g.add(tampa);
  const shpReb = formaRetArred(w - esp * 2 - 0.004 * s, d - esp * 2 - 0.004 * s, 0.008 * s);
  const geoReb = new THREE.ExtrudeGeometry(shpReb, { depth: 0.0045 * s, bevelEnabled: false, curveSegments: 14 });
  geoReb.rotateX(-Math.PI / 2);
  const rebTampa = malha(geoReb, 'vidroFosco');
  rebTampa.position.y = -0.0045 * s;
  tampa.add(rebTampa);

  const shpTamp = formaRetArred(w + 0.018 * s, d + 0.018 * s, 0.018 * s);
  const geoTamp = new THREE.ExtrudeGeometry(shpTamp, { depth: 0.008 * s, bevelEnabled: true, bevelThickness: 0.0014 * s, bevelSize: 0.0014 * s, bevelSegments: 2, curveSegments: 16 });
  geoTamp.rotateX(-Math.PI / 2);
  tampa.add(malha(geoTamp, 'vidro'));

  const puxGota = torno([
    [0.013 * s, 0], [0.008 * s, 0.008 * s], [0.0085 * s, 0.014 * s],
    [0.016 * s, 0.024 * s], [0.0145 * s, 0.032 * s], [0.007 * s, 0.036 * s], [0, 0.037 * s],
  ], 'vidro', null, 24);
  puxGota.position.y = 0.009 * s;
  tampa.add(puxGota);

  // 6) Mini luminária UV 254 nm acoplável na parte superior (aparece quando modo UV está ligado!) + microcapilar de aplicação ao lado!
  const uvG = new THREE.Group();
  uvG.position.set(0, h + 0.088 * s, 0.025 * s);
  uvG.rotation.x = 0.35;
  uvG.visible = false;
  g.add(uvG);
  uvG.add(caixa(0.145 * s, 0.026 * s, 0.044 * s, 'plasticoEscuro', 0x1e1b4b));
  const tuboUvMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
  const tuboUv = new THREE.Mesh(new THREE.CylinderGeometry(0.007 * s, 0.007 * s, 0.12 * s, 12), tuboUvMat);
  tuboUv.rotation.z = Math.PI / 2;
  tuboUv.position.y = -0.014 * s;
  uvG.add(tuboUv);
  const luzUv = new THREE.PointLight(0x9333ea, 1.4, 0.75 * s, 1.5);
  luzUv.position.set(0, -0.04 * s, 0);
  uvG.add(luzUv);

  // Microcapilar de vidro sobre pequeno apoio lateral para aplicação das amostras
  const capTubo = cilindro(0.0014 * s, 0.0014 * s, 0.085 * s, 'vidro', null, 10);
  capTubo.rotation.z = Math.PI / 2;
  capTubo.rotation.y = 0.25;
  capTubo.position.set(w / 2 + 0.035 * s, 0.003 * s, 0.025 * s);
  g.add(capTubo);

  let ab = 0;
  let ciclo = 0.72;
  let lastProg = -1;
  let lastUv = null;
  desenharPlacaCcd(0.82, false, 0);

  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;
    const aberto = !!getAberto();
    const uvOn = !!getUv();
    ab += ((aberto ? 1 : 0) - ab) * Math.min(1, dt * 8.5);
    // Tampa ergue ligeiramente antes de deslizar para o lado (sem atravessar o flange esmerilhado!)
    const elev = Math.sin(Math.min(1, ab * 2.2) * Math.PI * 0.5) * 0.012 * s;
    tampa.position.set(ab * 0.135 * s, h + 0.0085 * s + elev, 0);
    tampa.rotation.y = ab * 0.16;

    // Cinética realista de Lucas–Washburn (√u): rápida no início da capilaridade e desacelerando perto do topo!
    let prog;
    if (getProgresso) {
      prog = Math.max(0, Math.min(1, Number(getProgresso())));
    } else if (getEluindo()) {
      if (anim?.frameFixo != null) {
        const uLin = ((t * 0.16) % 1);
        prog = Math.pow(uLin, 0.65) * 0.94;
      } else {
        ciclo += dt * 0.11;
        if (ciclo > 1.18) ciclo = 0.0; // breve pausa no topo para observar o Rf antes de reiniciar
        const uLin = Math.max(0, Math.min(1, ciclo));
        prog = Math.pow(uLin, 0.65) * 0.94;
      }
    } else {
      prog = 0.84;
    }

    const yFrente = yOrigLocal + prog * distMax;
    linhaFrente3D.position.y = yFrente;
    const hPapUm = Math.max(0.012 * s, (0.022 + prog * 0.11) * s);
    papelUmido.scale.y = hPapUm;
    papelUmido.position.y = hBase + 0.004 * s + hPapUm / 2;

    uvG.visible = uvOn;
    luzUv.intensity = uvOn ? 1.5 : 0;

    if (Math.abs(prog - lastProg) > 0.004 || uvOn !== lastUv) {
      lastProg = prog;
      lastUv = uvOn;
      desenharPlacaCcd(prog, uvOn, t);
    }
  });
  return g;
}

/** Tubo de cultura de vidro contínuo oco com tampa roscada fenólica e líquido com menisco (SiMoEns t4-p). */
export function tuboCultura({ escala = 1, getNivel = () => 0.55, getCor = () => 0xe0b64a, nome = 'Tubo de Cultura' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const r = 0.014 * s, h = 0.16 * s;
  const perfil = [];
  const perfilLiq = [];
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2);
    const rr = Math.cos(a) * r;
    const yy = r + Math.sin(a) * r;
    perfil.push([i === 0 ? 0 : rr, Math.max(0, yy)]);
    if (i > 0) perfilLiq.push([rr, Math.max(0.002 * s, yy)]);
  }
  perfil.push([r, h]);
  perfilLiq.push([r, h * 0.92]);
  g.add(torno(perfil, 'vidro', null, 22));
  const tampa = cilindro(r * 1.15, r * 1.15, 0.026 * s, 'plasticoEscuro', 0x1e293b, 16);
  tampa.position.y = h + 0.008 * s; g.add(tampa);
  const liq = liquidoTorno(
    perfilLiq,
    () => {
      const f = Math.max(0, Math.min(0.9, getNivel()));
      return f <= 0.01 ? 0 : r * 0.35 + f * (h - r * 0.6) * 0.82;
    },
    getCor,
    20,
    { folga: 0.9, menisco: true },
  );
  g.add(liq);
  return g;
}

// ============================ ACESSÓRIOS SiMoEns ============================

/** Tripé de ferro fundido alto com tela metálica refratária (altura dimensionada acima da chama do Bico de Bunsen!). */
export function tripeTelaAmianto({ escala = 1, nome = 'Tripé com Tela Refratária' } = {}) {
  const g = grupo(nome);
  const s = escala;
  // Altura h = 0.262*s mantém a tela refratária (y = 0.270*s) limpa acima da ponta máxima da chama do Bico de Bunsen (~0.255*s)!
  const h = 0.262 * s, rTop = 0.076 * s;
  const anel = malha(new THREE.TorusGeometry(rTop, 0.007 * s, 8, 28), 'ferro');
  anel.rotation.x = Math.PI / 2; anel.position.y = h; g.add(anel);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + Math.PI / 6;
    const pTop = V(Math.cos(a) * rTop, h, Math.sin(a) * rTop);
    const pBot = V(Math.cos(a) * rTop * 1.48, 0.004 * s, Math.sin(a) * rTop * 1.48);
    const v = pTop.clone().sub(pBot);
    const perna = cilindro(0.0058 * s, 0.0064 * s, v.length(), 'ferro', null, 10);
    perna.position.copy(pBot).lerp(pTop, 0.5);
    perna.quaternion.setFromUnitVectors(V(0, 1, 0), v.clone().normalize());
    g.add(perna);
    const sap = cilindro(0.009 * s, 0.011 * s, 0.008 * s, 'borracha', null, 10);
    sap.position.set(pBot.x, 0.004 * s, pBot.z);
    g.add(sap);
  }
  // Tela metálica quadrada refratária com centro circular de cerâmica branca
  const tela = caixa(0.16 * s, 0.0045 * s, 0.16 * s, 'inoxEscuro');
  tela.position.y = h + 0.0085 * s; g.add(tela);
  const cer = cilindro(0.055 * s, 0.055 * s, 0.0062 * s, 'ceramica', 0xf8fafc, 24);
  cer.position.y = h + 0.009 * s; g.add(cer);
  g.userData.topoY = h + 0.0125 * s;
  return g;
}

/** Cadinho de porcelana esmaltada oco com tampa móvel (SiMoEns t7-cadinho). */
export function cadinhoPorcelana({ escala = 1, getAberto = () => false, nome = 'Cadinho de Porcelana' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const perfil = [[0, 0], [0.022 * s, 0], [0.036 * s, 0.052 * s], [0.032 * s, 0.052 * s], [0.019 * s, 0.005 * s], [0, 0.005 * s]];
  g.add(torno(perfil, 'porcelana', null, 24));
  const tampa = new THREE.Group();
  tampa.position.y = 0.053 * s;
  g.add(tampa);
  tampa.add(cilindro(0.038 * s, 0.037 * s, 0.005 * s, 'porcelana', null, 24));
  const alca = malha(new THREE.TorusGeometry(0.008 * s, 0.0025 * s, 6, 14), 'porcelana');
  alca.position.y = 0.008 * s; tampa.add(alca);
  aoAtualizar(g, () => {
    tampa.position.x = getAberto() ? 0.052 * s : 0;
    tampa.position.y = getAberto() ? 0.003 * s : 0.053 * s;
  });
  return g;
}

/** Funil de Büchner de porcelana oco com placa filtrante perfurada real (SiMoEns t7-buchner). */
export function funilBuchner({ escala = 1, comFiltro = true, nome = 'Funil de Büchner' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const perfil = [
    [0.008 * s, 0],
    [0.01 * s, 0.068 * s],
    [0.048 * s, 0.1 * s],
    [0.05 * s, 0.165 * s],
    [0.044 * s, 0.165 * s],
    [0.043 * s, 0.106 * s],
  ];
  g.add(torno(perfil, 'porcelana', null, 28));
  // Placa filtrante interna branca com furos circulares reais
  const placa = cilindro(0.043 * s, 0.043 * s, 0.006 * s, 'porcelana', null, 24);
  placa.position.y = 0.108 * s; g.add(placa);
  for (let rIdx = 0; rIdx < 2; rIdx++) {
    const n = rIdx === 0 ? 6 : 12;
    const rad = (rIdx === 0 ? 0.015 : 0.03) * s;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const f = cilindro(0.0022 * s, 0.0022 * s, 0.007 * s, 'plasticoEscuro', 0x334155, 8);
      f.position.set(Math.cos(a) * rad, 0.1085 * s, Math.sin(a) * rad);
      g.add(f);
    }
  }
  if (comFiltro) {
    const fp = cilindro(0.041 * s, 0.041 * s, 0.002 * s, 'papel', 0xffffff, 24);
    fp.position.y = 0.113 * s; g.add(fp);
  }
  // Altura local onde o cone cônico espesso de porcelana (r ≈ 0.025*s) encaixa perfeitamente no lábio superior da borracha Guko!
  g.userData.encaixeConeY = 0.082 * s;
  return g;
}

/** Escova de limpeza de vidrarias (SiMoEns t7-escova). */
export function escovaLimpeza({ escala = 1, nome = 'Escova de Limpeza' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const cabo = cilindro(0.0026 * s, 0.0026 * s, 0.24 * s, 'inox', null, 8);
  cabo.position.y = 0.12 * s; g.add(cabo);
  const arg = malha(new THREE.TorusGeometry(0.011 * s, 0.0024 * s, 6, 14), 'inox');
  arg.position.y = 0.008 * s; g.add(arg);
  for (let i = 0; i < 16; i++) {
    const y = 0.155 * s + i * 0.0058 * s;
    const a = i * 1.1;
    const cerda = caixa(0.032 * s, 0.0025 * s, 0.0025 * s, 'papel', 0xf1f5f9);
    cerda.position.y = y; cerda.rotation.y = a; g.add(cerda);
  }
  return g;
}

/** Pinça metálica de bico curvo para cadinho (SiMoEns t7-pinca_metal). */
export function pincaMetalica({ escala = 1, nome = 'Pinça Metálica para Cadinho' } = {}) {
  const g = grupo(nome);
  const s = escala;
  for (const dir of [-1, 1]) {
    g.add(tubo([
      V(dir * 0.022 * s, 0.008 * s, 0.095 * s),
      V(dir * 0.004 * s, 0.008 * s, 0.015 * s),
      V(dir * 0.018 * s, 0.008 * s, -0.055 * s),
      V(dir * 0.006 * s, 0.008 * s, -0.105 * s),
    ], { raio: 0.003 * s, chave: 'inox', flanges: false }));
    const olhal = malha(new THREE.TorusGeometry(0.014 * s, 0.003 * s, 6, 16), 'inox');
    olhal.rotation.x = Math.PI / 2;
    olhal.position.set(dir * 0.028 * s, 0.008 * s, 0.106 * s);
    g.add(olhal);
  }
  const rebite = cilindro(0.0045 * s, 0.0045 * s, 0.01 * s, 'inoxEscuro', null, 10);
  rebite.position.set(0, 0.008 * s, 0.015 * s); g.add(rebite);
  return g;
}

/** Pinça de madeira com mola metálica para tubo de ensaio (SiMoEns t7-pinca_madeira). */
export function pincaMadeira({ escala = 1, nome = 'Pinça de Madeira' } = {}) {
  const g = grupo(nome);
  const s = escala;
  for (const dir of [-1, 1]) {
    const haste = caixa(0.011 * s, 0.014 * s, 0.175 * s, 'madeiraClara');
    haste.position.set(dir * 0.009 * s, 0.008 * s, 0);
    haste.rotation.y = dir * 0.04;
    g.add(haste);
  }
  const mola = malha(new THREE.TorusGeometry(0.014 * s, 0.0025 * s, 6, 14), 'inox');
  mola.position.set(0, 0.008 * s, 0.015 * s); g.add(mola);
  return g;
}

/** Filtro de papel dobrado cônico ou disco circular (SiMoEns t7-filtro). */
export function filtroPapel({ escala = 1, plano = false, nome = 'Filtro de Papel' } = {}) {
  const g = grupo(nome);
  const s = escala;
  if (plano) {
    const disc = cilindro(0.046 * s, 0.046 * s, 0.002 * s, 'papel', 0xffffff, 24);
    disc.position.y = 0.001 * s; g.add(disc);
  } else {
    const cone = malha(new THREE.ConeGeometry(0.045 * s, 0.068 * s, 20, 1, true), 'papel', 0xffffff);
    cone.rotation.x = Math.PI;
    cone.position.y = 0.034 * s; g.add(cone);
  }
  return g;
}

/** Cone / anel de borracha Guko para vedação de filtração a vácuo (SiMoEns t7-borracha_vacuo). */
export function borrachaVacuo({ escala = 1, nome = 'Borracha de Filtração (Guko)' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const perfil = [[0.012 * s, 0], [0.02 * s, 0], [0.03 * s, 0.028 * s], [0.024 * s, 0.03 * s], [0.021 * s, 0.027 * s], [0.013 * s, 0.004 * s]];
  g.add(torno(perfil, 'borracha', null, 28));
  g.userData.topoY = 0.028 * s;
  g.userData.encaixeY = 0.01 * s;
  return g;
}

// ============================ EQUIPAMENTOS SiMoEns ============================

/** Bico de Bunsen com base pesada, registro de gás, colar de ar e chama azul/amarela animada (SiMoEns t6-bunsen). */
export function bicoBunsen({ escala = 1, getAceso = () => false, getArAberto = () => true, nome = 'Bico de Bunsen' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const base = cilindro(0.046 * s, 0.056 * s, 0.018 * s, 'ferro', null, 24); base.position.y = 0.009 * s; g.add(base);
  const bicoGas = cilindro(0.006 * s, 0.007 * s, 0.048 * s, 'latao', null, 10);
  bicoGas.rotation.z = Math.PI / 2; bicoGas.position.set(0.042 * s, 0.028 * s, 0); g.add(bicoGas);
  const colar = cilindro(0.014 * s, 0.014 * s, 0.026 * s, 'latao', null, 16); colar.position.y = 0.036 * s; g.add(colar);
  const tuboB = cilindro(0.0095 * s, 0.0105 * s, 0.128 * s, 'inox', null, 18); tuboB.position.y = 0.1 * s; g.add(tuboB);
  const coroa = malha(new THREE.TorusGeometry(0.0095 * s, 0.002 * s, 6, 16), 'latao');
  coroa.rotation.x = Math.PI / 2; coroa.position.y = 0.164 * s; g.add(coroa);

  // Chama bicônica animada (cone interno azul intenso + envelope externo)
  const chamaG = new THREE.Group();
  chamaG.position.y = 0.165 * s;
  chamaG.userData.ignorarRaio = true;
  g.add(chamaG);
  const matInt = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });
  const matExt = new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.48 });
  const coneInt = new THREE.Mesh(new THREE.ConeGeometry(0.0085 * s, 0.048 * s, 12), matInt);
  coneInt.position.y = 0.024 * s; chamaG.add(coneInt);
  const coneExt = new THREE.Mesh(new THREE.ConeGeometry(0.014 * s, 0.088 * s, 14), matExt);
  coneExt.position.y = 0.044 * s; chamaG.add(coneExt);

  aoAtualizar(g, (anim) => {
    const on = !!getAceso();
    chamaG.visible = on;
    if (!on) return;
    const t = anim?.t ?? 0;
    const ar = !!getArAberto();
    matInt.color.setHex(ar ? 0x38bdf8 : 0xfbbf24);
    matExt.color.setHex(ar ? 0x2563eb : 0xf97316);
    chamaG.scale.set(0.95 + Math.sin(t * 28) * 0.08, 0.92 + Math.sin(t * 34) * 0.12, 0.95 + Math.cos(t * 25) * 0.08);
  });
  return g;
}

/** Forno Mufla laboratorial (até 1000 °C) com porta articulada, câmara refratária incandescente e PID digital (SiMoEns t6-mufla). */
export function fornoMufla({ escala = 1, getAberto = () => false, getAquecendo = () => false, getTemp = () => 25, nome = 'Forno Mufla' } = {}) {
  const g = grupo(nome);
  const s = escala;
  // Carcaça externa dupla com pés emborrachados e saídas de ventilação
  const base = caixa(0.36 * s, 0.1 * s, 0.36 * s, 'plasticoEscuro'); base.position.y = 0.058 * s; g.add(base);
  const teto = caixa(0.36 * s, 0.05 * s, 0.36 * s, 'plastico', 0xe2e8f0); teto.position.y = 0.365 * s; g.add(teto);
  const pEsq = caixa(0.075 * s, 0.24 * s, 0.36 * s, 'plastico', 0xe2e8f0); pEsq.position.set(-0.142 * s, 0.225 * s, 0); g.add(pEsq);
  const pDir = caixa(0.075 * s, 0.24 * s, 0.36 * s, 'plastico', 0xe2e8f0); pDir.position.set(0.142 * s, 0.225 * s, 0); g.add(pDir);
  const pTras = caixa(0.22 * s, 0.24 * s, 0.08 * s, 'plastico', 0xe2e8f0); pTras.position.set(0, 0.225 * s, -0.14 * s); g.add(pTras);
  const cham = cilindro(0.02 * s, 0.02 * s, 0.06 * s, 'inoxEscuro', null, 12); cham.position.set(0, 0.415 * s, -0.06 * s); g.add(cham);

  // Câmara refratária interna oca que brilha em laranja incandescente quando aquecida!
  const camMat = new THREE.MeshStandardMaterial({ color: 0xe7e0d0, emissive: 0xff4500, emissiveIntensity: 0, roughness: 0.9, side: THREE.DoubleSide });
  const camPiso = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.016 * s, 0.24 * s), camMat); camPiso.position.set(0, 0.115 * s, 0.01 * s); g.add(camPiso);
  const camFundo = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.21 * s, 0.016 * s), camMat); camFundo.position.set(0, 0.22 * s, -0.095 * s); g.add(camFundo);
  const camTeto = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.016 * s, 0.24 * s), camMat); camTeto.position.set(0, 0.33 * s, 0.01 * s); g.add(camTeto);

  // Porta refratária frontal articulada à esquerda com trinco inox
  const portaPiv = new THREE.Group();
  portaPiv.position.set(-0.15 * s, 0.225 * s, 0.185 * s);
  g.add(portaPiv);
  const porta = caixa(0.31 * s, 0.25 * s, 0.036 * s, 'plastico', 0xf1f5f9); porta.position.x = 0.155 * s; portaPiv.add(porta);
  const blocoRef = caixa(0.19 * s, 0.19 * s, 0.025 * s, 'ceramica', 0xe5decb); blocoRef.position.set(0.155 * s, 0, -0.022 * s); portaPiv.add(blocoRef);
  const macaneta = cilindro(0.01 * s, 0.01 * s, 0.12 * s, 'inox', null, 12); macaneta.position.set(0.285 * s, 0, 0.032 * s); portaPiv.add(macaneta);

  // Painel controlador PID inferior com visor e botão liga/desliga
  const lcd = visorTexto({ w: 0.16 * s, h: 0.056 * s, px: 260, fundo: '#1a0b0b', cor: '#ff6b4a', linhas: () => [`MUFLA ${Math.round(getTemp())} °C`, getAquecendo() ? '● AQUECENDO' : 'STANDBY'] });
  lcd.position.set(-0.06 * s, 0.058 * s, 0.182 * s); g.add(lcd);
  const btAq = botao3d({ w: 0.068 * s, h: 0.012 * s, d: 0.028 * s, texto: 'AQUEC.', fundo: '#c2410c' });
  btAq.rotation.x = Math.PI / 2; btAq.position.set(0.095 * s, 0.058 * s, 0.18 * s); g.add(btAq);

  let angP = 0;
  aoAtualizar(g, (anim) => {
    angP += ((getAberto() ? -1.85 : 0) - angP) * Math.min(1, (anim?.dt ?? 0.016) * 9);
    portaPiv.rotation.y = angP;
    camMat.emissiveIntensity = getAquecendo() ? 1.15 : 0;
  });
  detalharLab('mufla', g, s, { porta: portaPiv });
  g.userData.partes = { porta: portaPiv, btAq };
  return g;
}

/** Estufa de Secagem e Esterilização com porta articulada, visor, 2 prateleiras perfuradas e controlador digital (SiMoEns t6-estufa). */
export function estufaSecagem({ escala = 1, getAberto = () => false, getAquecendo = () => false, getTemp = () => 105, nome = 'Estufa de Secagem' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const w = 0.42 * s, h = 0.46 * s, d = 0.36 * s;
  const base = caixa(w, 0.08 * s, d, 'plasticoEscuro'); base.position.y = 0.045 * s; g.add(base);
  const teto = caixa(w, 0.03 * s, d, 'plastico', 0xf1f5f9); teto.position.y = h - 0.015 * s; g.add(teto);
  const pE = caixa(0.032 * s, h - 0.11 * s, d, 'plastico', 0xf1f5f9); pE.position.set(-w / 2 + 0.016 * s, 0.08 * s + (h - 0.11 * s) / 2, 0); g.add(pE);
  const pD = caixa(0.032 * s, h - 0.11 * s, d, 'plastico', 0xf1f5f9); pD.position.set(w / 2 - 0.016 * s, 0.08 * s + (h - 0.11 * s) / 2, 0); g.add(pD);
  const pT = caixa(w - 0.06 * s, h - 0.11 * s, 0.032 * s, 'inoxEscovado'); pT.position.set(0, 0.08 * s + (h - 0.11 * s) / 2, -d / 2 + 0.016 * s); g.add(pT);
  const respiro = cilindro(0.022 * s, 0.026 * s, 0.045 * s, 'inox', null, 14); respiro.position.set(0, h + 0.022 * s, 0); g.add(respiro);

  // 2 prateleiras internas perfuradas em aço inox
  for (const yp of [0.19 * s, 0.31 * s]) {
    const prat = caixa(w - 0.072 * s, 0.008 * s, d - 0.06 * s, 'inox');
    prat.position.set(0, yp, 0); g.add(prat);
  }
  const luzInt = new THREE.MeshStandardMaterial({ color: 0xffc88a, emissive: 0xff7b29, emissiveIntensity: 0 });
  const resist = new THREE.Mesh(new THREE.BoxGeometry(w - 0.09 * s, 0.008 * s, d - 0.09 * s), luzInt);
  resist.position.set(0, 0.092 * s, 0); g.add(resist);

  // Porta frontal com visor de vidro e alça cromada
  const portaPiv = new THREE.Group();
  portaPiv.position.set(-w / 2 + 0.01 * s, 0.085 * s + (h - 0.11 * s) / 2, d / 2 + 0.012 * s);
  g.add(portaPiv);
  const moldE = caixa(0.045 * s, h - 0.11 * s, 0.024 * s, 'plastico', 0xe2e8f0); moldE.position.x = 0.022 * s; portaPiv.add(moldE);
  const moldD = caixa(0.045 * s, h - 0.11 * s, 0.024 * s, 'plastico', 0xe2e8f0); moldD.position.x = w - 0.042 * s; portaPiv.add(moldD);
  const moldS = caixa(w - 0.02 * s, 0.045 * s, 0.024 * s, 'plastico', 0xe2e8f0); moldS.position.set(w / 2 - 0.01 * s, (h - 0.11 * s) / 2 - 0.022 * s, 0); portaPiv.add(moldS);
  const moldI = caixa(w - 0.02 * s, 0.045 * s, 0.024 * s, 'plastico', 0xe2e8f0); moldI.position.set(w / 2 - 0.01 * s, -(h - 0.11 * s) / 2 + 0.022 * s, 0); portaPiv.add(moldI);
  const vidroP = caixa(w - 0.11 * s, h - 0.2 * s, 0.008 * s, 'vidro'); vidroP.position.x = w / 2 - 0.01 * s; portaPiv.add(vidroP);
  const alca = cilindro(0.009 * s, 0.009 * s, 0.14 * s, 'inox', null, 12); alca.position.set(w - 0.036 * s, 0, 0.028 * s); portaPiv.add(alca);

  const lcd = visorTexto({ w: 0.18 * s, h: 0.052 * s, px: 260, fundo: '#0b1e28', cor: '#7dd3fc', linhas: () => [`ESTUFA ${getAquecendo() ? Math.round(getTemp()) : 24} °C`, getAquecendo() ? '● SECANDO' : 'OFF'] });
  lcd.position.set(-0.07 * s, 0.045 * s, d / 2 + 0.003 * s); g.add(lcd);
  const btOn = botao3d({ w: 0.072 * s, h: 0.012 * s, d: 0.026 * s, texto: 'LIGAR', fundo: '#0284c7' });
  btOn.rotation.x = Math.PI / 2; btOn.position.set(0.11 * s, 0.045 * s, d / 2 + 0.001 * s); g.add(btOn);

  let angP = 0;
  aoAtualizar(g, (anim) => {
    angP += ((getAberto() ? -1.8 : 0) - angP) * Math.min(1, (anim?.dt ?? 0.016) * 9);
    portaPiv.rotation.y = angP;
    luzInt.emissiveIntensity = getAquecendo() ? 0.9 : 0;
  });
  detalharLab('estufa', g, s, { porta: portaPiv });
  g.userData.partes = { porta: portaPiv, btOn };
  return g;
}

/** Evaporador Rotativo (Rotaevaporador) fiel ao SiMoEns Iae:
 *  base cinza-ardósia + torre elevatória branca à direita, banho-maria cilíndrico OCO à direita com painel azul digital,
 *  motor rotativo azul inclinado a 60° com balão evaporador giratório imerso no banho, ENORME condensador vertical à esquerda
 *  com serpentina helicoidal de refrigeração, olivas vermelhas, torneira lateral e balão coletor esférico abaixo! */
export function rotaevaporador({
  escala = 1,
  getGirando = () => true,
  getElevado = () => false,
  getCorLiquido = () => 0xd99b2e,
  nome = 'Evaporador Rotativo (Rotaevaporador)',
} = {}) {
  const g = grupo(nome);
  const u = 0.42 * escala;
  const raiz = new THREE.Group();
  raiz.position.set(-0.14 * u, 0.52 * u, 0);
  g.add(raiz);

  // 1) Base cinza-ardósia (#475569) + torre elevatória vertical branca (#f8fafc) + pedestal lateral à direita
  const base = caixa(0.72 * u, 0.042 * u, 0.52 * u, 'plasticoEscuro', 0x475569);
  base.position.set(0.2 * u, -0.499 * u, 0);
  raiz.add(base);
  const torre = caixa(0.15 * u, 0.82 * u, 0.15 * u, 'plastico', 0xf8fafc);
  torre.position.set(0.45 * u, -0.08 * u, -0.15 * u);
  raiz.add(torre);
  const pedestal = caixa(0.15 * u, 0.32 * u, 0.15 * u, 'plastico', 0xf8fafc);
  pedestal.position.set(0.6 * u, -0.32 * u, -0.15 * u);
  raiz.add(pedestal);
  // Trilho metálico vertical na frente da torre elevatória
  const trilhoEl = caixa(0.03 * u, 0.72 * u, 0.018 * u, 'inoxEscovado');
  trilhoEl.position.set(0.45 * u, -0.08 * u, -0.072 * u);
  raiz.add(trilhoEl);

  // 2) Banho termostático cilíndrico VERDADEIRAMENTE OCO à direita (x = +0.30) com cuba inox, água azul e painel azul!
  const banhoG = new THREE.Group();
  banhoG.position.set(0.3 * u, -0.25 * u, 0.05 * u);
  raiz.add(banhoG);
  const banhoPe = cilindro(0.22 * u, 0.22 * u, 0.14 * u, 'plastico', 0xf8fafc, 30);
  banhoPe.position.y = -0.16 * u;
  banhoG.add(banhoPe);
  // Parede externa branca OCA + cuba interna inox OCA + fundo interno + borda anelar real
  const bParExt = malha(new THREE.CylinderGeometry(0.22 * u, 0.22 * u, 0.2 * u, 30, 1, true), 'plastico', 0xf8fafc);
  banhoG.add(bParExt);
  const bParInt = malha(new THREE.CylinderGeometry(0.204 * u, 0.204 * u, 0.19 * u, 30, 1, true), 'inox', null);
  bParInt.material = bParInt.material.clone();
  bParInt.material.side = THREE.DoubleSide;
  bParInt.position.y = 0.006 * u;
  banhoG.add(bParInt);
  const bFundoInt = cilindro(0.204 * u, 0.204 * u, 0.012 * u, 'inoxEscovado', null, 28);
  bFundoInt.position.y = -0.085 * u;
  banhoG.add(bFundoInt);
  const bBorda = malha(new THREE.TorusGeometry(0.212 * u, 0.009 * u, 10, 30), 'inox');
  bBorda.rotation.x = Math.PI / 2;
  bBorda.position.y = 0.1 * u;
  banhoG.add(bBorda);
  // Água translúcida azul-celeste dentro da cuba oca do banho
  const aguaB = cilindro(0.2 * u, 0.2 * u, 0.125 * u, 'liquido', 0x7ac4f5, 26);
  aguaB.position.y = -0.016 * u;
  banhoG.add(aguaB);
  // Painel controlador frontal AZUL (#3b82f6) do banho termostático (display + dial giratório!)
  const ctrlB = new THREE.Group();
  ctrlB.position.set(0, -0.08 * u, 0.205 * u);
  banhoG.add(ctrlB);
  ctrlB.add(caixa(0.22 * u, 0.13 * u, 0.08 * u, 'plasticoAzul', 0x2563eb));
  const lcdB = visorTexto({
    w: 0.115 * u, h: 0.062 * u, px: 220, fundo: '#0b2232', cor: '#74ffbc',
    linhas: () => (getGirando() ? ['55.0 °C', '90 RPM ●'] : ['24.5 °C', 'PAUSADO']),
  });
  lcdB.position.set(-0.036 * u, 0.012 * u, 0.042 * u);
  ctrlB.add(lcdB);
  const knobB = cilindro(0.022 * u, 0.024 * u, 0.024 * u, 'plasticoEscuro', 0x334155, 16);
  knobB.rotation.x = Math.PI / 2;
  knobB.position.set(0.062 * u, -0.012 * u, 0.044 * u);
  ctrlB.add(knobB);

  // 3) Conjunto elevatório móvel (braço + motor azul inclinado 60° + balão evaporador giratório + condensador VERTICAL à esquerda!)
  const elevG = new THREE.Group();
  raiz.add(elevG);
  const bracoEl = caixa(0.48 * u, 0.065 * u, 0.08 * u, 'plastico', 0xf1f5f9);
  bracoEl.position.set(0.22 * u, 0.12 * u, -0.1 * u);
  elevG.add(bracoEl);

  // Motor rotativo AZUL inclinado a 60° (rotation.z = Math.PI / 3)
  const motorG = new THREE.Group();
  motorG.position.set(0.02 * u, 0.1 * u, 0.05 * u);
  motorG.rotation.z = Math.PI / 3;
  elevG.add(motorG);
  motorG.add(cilindro(0.1 * u, 0.1 * u, 0.26 * u, 'plasticoAzul', 0x2563eb, 22));
  const bocalMotInf = cilindro(0.042 * u, 0.042 * u, 0.06 * u, 'plasticoEscuro', 0x475569, 18);
  bocalMotInf.position.y = -0.15 * u;
  motorG.add(bocalMotInf);
  const bocalMotSup = cilindro(0.042 * u, 0.042 * u, 0.06 * u, 'plasticoEscuro', 0x475569, 18);
  bocalMotSup.position.y = 0.15 * u;
  motorG.add(bocalMotSup);

  // Eixo de vapor + balão de evaporação girando em torno do próprio eixo inclinado 60° (fiel ao SiMoEns Iae!)
  const eixoRot = new THREE.Group();
  motorG.add(eixoRot);
  eixoRot.add(malha(new THREE.CylinderGeometry(0.024 * u, 0.024 * u, 0.54 * u, 16, 1, true), 'vidro'));
  // Grampo Keck vermelho + anel trava na junta esmerilhada do balão (evidenciam visualmente a rotação do balão!)
  const keckEv = malha(new THREE.TorusGeometry(0.036 * u, 0.008 * u, 8, 18, Math.PI * 1.55), 'plasticoVermelho', 0xef4444);
  keckEv.rotation.x = Math.PI / 2;
  keckEv.position.y = -0.185 * u;
  eixoRot.add(keckEv);
  const travaKeck = caixa(0.016 * u, 0.024 * u, 0.016 * u, 'plasticoVermelho', 0xef4444);
  travaKeck.position.set(0.038 * u, -0.185 * u, 0);
  eixoRot.add(travaKeck);

  const balEvapG = new THREE.Group();
  balEvapG.position.y = -0.35 * u;
  eixoRot.add(balEvapG);
  balEvapG.add(esfera(0.15 * u, 'vidro'));
  const pescocoEv = malha(new THREE.CylinderGeometry(0.028 * u, 0.04 * u, 0.12 * u, 16, 1, true), 'vidro');
  pescocoEv.position.y = 0.155 * u;
  balEvapG.add(pescocoEv);
  // Traços brancos de graduação no vidro do balão (giram junto com o vidro em torno do eixo inclinado!)
  balEvapG.add(graduacoes({ raio: 0.149 * u, raioTopo: 0.14 * u, altura: 0.07 * u, y0: -0.02 * u, n: 3, cor: 0xf8fafc, angulo: 0.3 }));

  // Película fina translúcida de solvente aderida à parede interna do balão giratório (evidencia a película de evaporação!)
  const filmeMat = new THREE.MeshPhysicalMaterial({
    color: getCorLiquido(),
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    ...refracao(0.3),
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const filmeEvap = new THREE.Mesh(
    new THREE.SphereGeometry(0.144 * u, 28, 16, 0, TAU, Math.PI * 0.28, Math.PI * 0.42),
    filmeMat,
  );
  filmeEvap.visible = false;
  filmeEvap.userData.ignorarRaio = true;
  balEvapG.add(filmeEvap);

  // Líquido no balão evaporador: inclinado junto com o balão no eixo de motorG (fiel ao SiMoEns Iae!),
  // com vórtice SiMoEns (Jw) coaxial ao eixo inclinado + bolhas de vapor subindo pelo duto inclinado!
  const liqEvapG = new THREE.Group();
  liqEvapG.position.y = -0.35 * u;
  motorG.add(liqEvapG);
  const rEv = 0.141 * u;
  const perfilEvLiq = [];
  for (let i = 1; i <= 18; i++) {
    const a = -Math.PI / 2 + (i / 18) * (Math.PI * 0.85);
    perfilEvLiq.push([Math.max(0.002 * u, Math.cos(a) * rEv), rEv + Math.sin(a) * rEv]);
  }
  let prog = 0.2;
  const liqEvap = liquidoTorno(
    perfilEvLiq,
    () => (0.12 + 0.36 * (1 - prog * 0.72)) * (rEv * 2),
    getCorLiquido,
    26,
    { folga: 0.985, menisco: true, getAgita: getGirando },
  );
  liqEvap.position.y = -rEv;
  liqEvapG.add(liqEvap);
  const redEvap = redemoinho({
    raio: rEv * 0.82,
    altura: rEv * 0.85,
    getAtivo: getGirando,
    getRaio: () => liqEvap.userData.superficie.r,
    getAltura: () => liqEvap.userData.superficie.h,
    getCor: getCorLiquido,
  });
  liqEvapG.add(redEvap);
  // Bolhas de vapor subindo do balão pelo duto inclinado em direção ao condensador (fiel ao SiMoEns Iae!)
  const vapEvapG = new THREE.Group();
  vapEvapG.position.y = -0.35 * u;
  motorG.add(vapEvapG);
  const bolhasEv = [];
  for (let i = 0; i < 6; i++) {
    const b = esfera(0.011 * u, 'vapor');
    b.position.set(Math.sin(i * 3) * 0.014 * u, 0.05 * u + i * 0.04 * u, Math.cos(i * 3) * 0.014 * u);
    vapEvapG.add(b);
    bolhasEv.push(b);
  }

  // 4) GRANDE CONDENSADOR VERTICAL À ESQUERDA (x = -0.20) COM SERPENTINA HELICOIDAL REAL + BALÃO COLETOR ABAIXO!
  const condG = new THREE.Group();
  condG.position.set(-0.2 * u, 0.2 * u, 0.05 * u);
  elevG.add(condG);
  // Duto inclinado ligando o eixo do motor à junta esférica do condensador
  const dutoLig = malha(new THREE.CylinderGeometry(0.026 * u, 0.026 * u, 0.16 * u, 14, 1, true), 'vidro');
  dutoLig.position.set(0.06 * u, -0.055 * u, 0);
  dutoLig.rotation.z = Math.PI / 3;
  condG.add(dutoLig);
  condG.add(esfera(0.05 * u, 'vidro'));

  // Camisa de vidro VERTICAL OCA com domos esféricos no topo e na base (exatamente como SiMoEns Iae!)
  const camV = malha(new THREE.CylinderGeometry(0.082 * u, 0.082 * u, 0.7 * u, 28, 1, true), 'vidro');
  camV.position.y = 0.45 * u;
  condG.add(camV);
  const domoSup = malha(new THREE.SphereGeometry(0.082 * u, 24, 12, 0, TAU, 0.22, Math.PI / 2 - 0.22), 'vidro');
  domoSup.position.y = 0.8 * u;
  condG.add(domoSup);
  const domoInf = malha(new THREE.SphereGeometry(0.082 * u, 24, 12, 0, TAU, 0, Math.PI / 2), 'vidro');
  domoInf.rotation.x = Math.PI;
  domoInf.position.y = 0.1 * u;
  condG.add(domoInf);

  // Serpentina helicoidal contínua em vidro + núcleo refrigerante azul interno (30 espiras suaves em 1 único tubo!)
  const ptsHel = [];
  const voltas = 18;
  for (let i = 0; i <= 144; i++) {
    const f = i / 144;
    const a = f * voltas * TAU;
    ptsHel.push(V(Math.cos(a) * 0.052 * u, (0.12 + f * 0.66) * u, Math.sin(a) * 0.052 * u));
  }
  const curvaHel = new THREE.CatmullRomCurve3(ptsHel);
  condG.add(malha(new THREE.TubeGeometry(curvaHel, 160, 0.011 * u, 8, false), 'vidro'));
  condG.add(malha(new THREE.TubeGeometry(curvaHel, 120, 0.0075 * u, 6, false), 'liquido', 0x2563eb));
  // Tubo central de retorno do fluido refrigerante
  const eixoRefr = cilindro(0.012 * u, 0.012 * u, 0.68 * u, 'liquido', 0x2563eb, 12);
  eixoRefr.position.y = 0.45 * u;
  condG.add(eixoRefr);
  const nevoaCond = malha(new THREE.CylinderGeometry(0.074 * u, 0.074 * u, 0.66 * u, 20, 1, true), 'vapor');
  nevoaCond.position.y = 0.45 * u;
  condG.add(nevoaCond);

  // 2 olivas vermelhas laterais de água de refrigeração + bocal superior de vácuo + torneira vermelha lateral
  for (const oy of [0.22 * u, 0.62 * u]) {
    const ol = cilindro(0.014 * u, 0.015 * u, 0.048 * u, 'plasticoVermelho', 0xef4444, 14);
    ol.rotation.z = Math.PI / 2;
    ol.position.set(-0.095 * u, oy, 0);
    condG.add(ol);
  }
  const bocalVac = malha(new THREE.CylinderGeometry(0.018 * u, 0.018 * u, 0.1 * u, 14, 1, true), 'vidro');
  bocalVac.position.y = 0.85 * u;
  condG.add(bocalVac);
  // Vacuômetro analógico animado acoplado ao bocal superior de vácuo do condensador!
  const teVac = cilindro(0.009 * u, 0.009 * u, 0.07 * u, 'latao', null, 10);
  teVac.rotation.z = Math.PI / 2;
  teVac.position.set(0.04 * u, 0.86 * u, 0);
  condG.add(teVac);
  const vacRota = manometro({
    get: () => (getGirando() ? -0.72 : 0),
    min: -1,
    max: 0,
    inicio: 0,
    unidade: 'bar',
    rotulo: 'VÁCUO',
    raio: 0.048 * u,
    haste: true,
    zonas: [[0, 0.2, '#dc2626'], [0.2, 0.78, '#16a34a'], [0.78, 1.0, '#64748b']],
    getAtivo: getGirando,
    oscilacao: 0.032,
    freq: 6.4,
    rigidez: 24,
    amort: 4.8,
  });
  vacRota.position.set(0.075 * u, 0.925 * u, 0);
  condG.add(vacRota);
  const tuboTor = cilindro(0.01 * u, 0.01 * u, 0.19 * u, 'vidro', null, 12);
  tuboTor.rotation.z = Math.PI / 2;
  tuboTor.position.set(-0.1 * u, 0, 0);
  condG.add(tuboTor);
  const borbTor = caixa(0.014 * u, 0.045 * u, 0.014 * u, 'plasticoVermelho', 0xef4444);
  borbTor.position.set(-0.18 * u, 0.02 * u, 0);
  condG.add(borbTor);

  // Haste descendente + junta esmerilhada + grampo Keck + Balão coletor esférico pendurado ABAIXO do condensador!
  const hasteCol = malha(new THREE.CylinderGeometry(0.024 * u, 0.024 * u, 0.28 * u, 14, 1, true), 'vidro');
  hasteCol.position.y = -0.18 * u;
  condG.add(hasteCol);
  const anelCol = cilindro(0.04 * u, 0.04 * u, 0.04 * u, 'plasticoEscuro', 0x475569, 16);
  anelCol.position.y = -0.055 * u;
  condG.add(anelCol);
  const keckCol = malha(new THREE.TorusGeometry(0.035 * u, 0.01 * u, 10, 18), 'inox');
  keckCol.rotation.x = Math.PI / 2;
  keckCol.position.y = -0.105 * u;
  condG.add(keckCol);

  const balCol = esfera(0.175 * u, 'vidro');
  balCol.position.y = -0.4 * u;
  condG.add(balCol);
  const rCol = 0.165 * u;
  const perfilColLiq = [];
  for (let i = 1; i <= 18; i++) {
    const a = -Math.PI / 2 + (i / 18) * (Math.PI * 0.85);
    perfilColLiq.push([Math.max(0.002 * u, Math.cos(a) * rCol), rCol + Math.sin(a) * rCol]);
  }
  const liqCol = liquidoTorno(
    perfilColLiq,
    () => (0.08 + 0.44 * prog) * (rCol * 2),
    () => 0x38bdf8,
    24,
    { folga: 0.985, menisco: true },
  );
  liqCol.position.y = -0.4 * u - rCol;
  condG.add(liqCol);
  // Gotas de condensado caindo da ponta do condensador no balão coletor!
  const gotasCol = [];
  for (let i = 0; i < 3; i++) {
    const gc = esfera(0.008 * u, 'liquido', 0x38bdf8);
    gc.visible = false;
    condG.add(gc);
    gotasCol.push(gc);
  }

  let ang = 0, yElev = 0;
  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;
    const gir = !!getGirando();
    const alvoY = getElevado() ? 0.14 * u : 0;
    yElev += (alvoY - yElev) * Math.min(1, dt * 6);
    elevG.position.y = yElev;
    if (gir) {
      ang = anim?.frameFixo != null ? t * 5 : ang + dt * 5;
      prog = anim?.frameFixo != null ? ((t * 0.04) % 1) : ((prog + dt * 0.032) % 1);
      knobB.rotation.z = -1.2;
    } else {
      knobB.rotation.z = 0;
    }
    eixoRot.rotation.y = ang;
    // Inclinação viva sutil do menisco/filme acompanhando a rotação do balão inclinado!
    liqEvapG.rotation.x = gir ? Math.sin(t * 4.6) * 0.04 : 0;
    liqEvapG.rotation.z = gir ? Math.cos(t * 3.8) * 0.028 : 0;
    filmeEvap.visible = gir;
    if (gir) {
      filmeMat.color.set(getCorLiquido());
      filmeMat.opacity = 0.17 + 0.07 * Math.sin(t * 3.5);
    }
    nevoaCond.visible = gir;
    redEvap.position.y = -rEv + liqEvap.userData.superficie.y + 0.002 * u;
    bolhasEv.forEach((b, idx) => {
      b.visible = gir;
      if (gir) {
        const ph = (t * 0.5 + idx * 0.16) % 1;
        b.position.y = (0.04 + ph * 0.24) * u;
        b.scale.setScalar(0.85 + Math.sin(t * 2 + idx) * 0.22);
      }
    });
    gotasCol.forEach((gc, idx) => {
      gc.visible = gir;
      if (gir) {
        const ph = (t * 1.45 + idx * 0.33) % 1;
        gc.position.y = (-0.28 - ph * 0.22) * u;
        gc.scale.set(0.85, 1.0 + ph * 0.7, 0.85);
      }
    });
  });

  g.userData.partes = { painel: ctrlB, motor: motorG, condensador: condG };
  return g;
}

const SUBSTANCIAS_FUSAO = {
  citrico: { nome: 'Ácido Cítrico P.A.', tIni: 151, tFim: 155 },
  benzoico: { nome: 'Ácido Benzóico P.A.', tIni: 121, tFim: 123.5 },
  sacarose: { nome: 'Sacarose Cristal', tIni: 184, tFim: 187.5 },
};

let _ctxAlarmePF = null;
function obterAudioAlarmePF() {
  try {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    if (!_ctxAlarmePF || _ctxAlarmePF.state === 'closed') _ctxAlarmePF = new AC();
    if (_ctxAlarmePF.state === 'suspended') _ctxAlarmePF.resume?.().catch?.(() => {});
    return _ctxAlarmePF;
  } catch {
    return null;
  }
}

if (typeof window !== 'undefined') {
  const desbloquearPF = () => {
    const ctx = obterAudioAlarmePF();
    if (ctx && ctx.state === 'running') {
      window.removeEventListener('pointerdown', desbloquearPF, true);
      window.removeEventListener('touchstart', desbloquearPF, true);
      window.removeEventListener('keydown', desbloquearPF, true);
    }
  };
  window.addEventListener('pointerdown', desbloquearPF, { passive: true, capture: true });
  window.addEventListener('touchstart', desbloquearPF, { passive: true, capture: true });
  window.addEventListener('keydown', desbloquearPF, { passive: true, capture: true });
}

function bipeAlarmePF() {
  try {
    const ctx = obterAudioAlarmePF();
    if (!ctx) return;
    const disparar = () => {
      for (let k = 0; k < 3; k++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 1760;
        const t0 = ctx.currentTime + k * 0.17;
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.09, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.13);
      }
    };
    if (ctx.state === 'suspended') {
      ctx.resume?.().then(disparar).catch(() => {});
    } else {
      disparar();
    }
  } catch { /* ambiente headless */ }
}

/** Aparelho de Ponto de Fusão completo (SiMoEns Uae + botão AQUECER, rampa 0,5–30 °C/min, alarme sonoro de temperatura alvo,
 *  aquecimento e resfriamento ao vivo no visor LED, 14 cristais 3D derretendo em gota líquida e lupa óptica articulada!). */
export function aparelhoPontoFusao({
  escala = 1,
  getEnergia = () => true,
  getTemp = null,
  getAlvo = () => 155,
  getTaxa = () => 5.0,
  getAlarme = () => true,
  getAtivo = () => false,
  getResfriando = () => false,
  getLupaFoco = null,
  getSubstancia = () => 'citrico',
  onTemp = null,
  onAlarme = null,
  nome = 'Aparelho de Ponto de Fusão',
} = {}) {
  const g = grupo(nome);
  const u = 0.48 * escala;

  const raiz = new THREE.Group();
  raiz.position.z = -0.05 * u;
  g.add(raiz);

  // 1) Base inferior (#f3f4f6) com placa frontal recuada e 4 rebites + pés de borracha
  for (const px of [-0.18 * u, 0.18 * u]) for (const pz of [-0.11 * u, 0.31 * u]) {
    const pe = cilindro(0.022 * u, 0.024 * u, 0.012 * u, 'borracha', null, 10);
    pe.position.set(px, 0.006 * u, pz);
    raiz.add(pe);
  }
  const base = caixa(0.45 * u, 0.2 * u, 0.5 * u, 'plastico', 0xf3f4f6);
  base.position.set(0, 0.11 * u, 0.1 * u);
  raiz.add(base);
  const moldBase = caixa(0.42 * u, 0.15 * u, 0.012 * u, 'plasticoEscuro', 0x374151);
  moldBase.position.set(0, 0.09 * u, 0.35 * u);
  raiz.add(moldBase);
  const chapaBase = caixa(0.4 * u, 0.13 * u, 0.012 * u, 'plastico', 0xe5e7eb);
  chapaBase.position.set(0, 0.09 * u, 0.353 * u);
  raiz.add(chapaBase);
  for (const [rx, ry] of [[-0.18, 0.14], [0.18, 0.14], [-0.18, 0.04], [0.18, 0.04]]) {
    const reb = cilindro(0.006 * u, 0.006 * u, 0.006 * u, 'plasticoEscuro', 0x374151, 8);
    reb.rotation.x = Math.PI / 2;
    reb.position.set(rx * u, ry * u, 0.36 * u);
    raiz.add(reb);
  }

  // 2) Coluna vertical traseira formando o corpo em "C" + GRADE DE RESFRIAMENTO COM VENTOINHA VISÍVEL atrás da platina!
  const colT = caixa(0.45 * u, 0.5 * u, 0.2 * u, 'plastico', 0xf3f4f6);
  colT.position.set(0, 0.46 * u, -0.05 * u);
  raiz.add(colT);

  const ventAloj = cilindro(0.072 * u, 0.072 * u, 0.016 * u, 'plasticoEscuro', 0x111827, 22);
  ventAloj.rotation.x = Math.PI / 2;
  ventAloj.position.set(0, 0.32 * u, 0.048 * u);
  raiz.add(ventAloj);
  const ventAro = malha(new THREE.TorusGeometry(0.072 * u, 0.007 * u, 8, 22), 'inoxEscuro');
  ventAro.position.set(0, 0.32 * u, 0.055 * u);
  raiz.add(ventAro);
  const ventoinha = new THREE.Group();
  ventoinha.position.set(0, 0.32 * u, 0.055 * u);
  raiz.add(ventoinha);
  const cuboV = cilindro(0.016 * u, 0.016 * u, 0.01 * u, 'aluminio', null, 12);
  cuboV.rotation.x = Math.PI / 2;
  ventoinha.add(cuboV);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const pa = caixa(0.018 * u, 0.052 * u, 0.004 * u, 'plasticoAzul', 0x0284c7);
    pa.position.set(Math.cos(a) * 0.036 * u, Math.sin(a) * 0.036 * u, 0);
    pa.rotation.set(0.32, 0, a - Math.PI / 2);
    ventoinha.add(pa);
  }
  for (let i = -2; i <= 2; i++) {
    const barG = caixa(0.13 * u, 0.0045 * u, 0.005 * u, 'inoxEscuro');
    barG.position.set(0, (0.32 + i * 0.022) * u, 0.06 * u);
    raiz.add(barG);
  }
  for (let i = 0; i < 5; i++) {
    const ranh = caixa(0.008 * u, 0.011 * u, 0.22 * u, 'plasticoEscuro', 0x1f2937);
    ranh.position.set(0.226 * u, (0.06 + i * 0.024) * u, 0.1 * u);
    raiz.add(ranh);
  }
  const fluxoFrio = [];
  for (let i = 0; i < 3; i++) {
    const af = malha(new THREE.TorusGeometry((0.048 + i * 0.016) * u, 0.0045 * u, 6, 20), 'liquido', 0x38bdf8);
    af.position.set(0, 0.30 * u, (0.09 + i * 0.045) * u);
    af.visible = false;
    af.userData.ignorarRaio = true;
    raiz.add(af);
    fluxoFrio.push(af);
  }

  // Estado térmico ao vivo: sobe conforme taxa (0,5..30 °C/min) ao aquecer, desce ao resfriar, apita no alvo!
  let tempLive = getTemp ? getTemp() : 25.0;
  let taxaEfetiva = 0;
  let alarmeDisparou = false;
  let alarmeFlashT = 0;
  let fFusao = 0;
  const getSubMeta = () => SUBSTANCIAS_FUSAO[getSubstancia?.() || 'citrico'] || SUBSTANCIAS_FUSAO.citrico;

  // 3) Cabeçote superior projetado (#f3f4f6) com visor LED 3 linhas + 3 LEDs piloto + 9 BOTÕES CLICÁVEIS!
  const cab = caixa(0.45 * u, 0.3 * u, 0.5 * u, 'plastico', 0xf3f4f6);
  cab.position.set(0, 0.71 * u, 0.1 * u);
  raiz.add(cab);
  const moldCab = caixa(0.422 * u, 0.218 * u, 0.012 * u, 'plasticoEscuro', 0x374151);
  moldCab.position.set(0, 0.745 * u, 0.35 * u);
  raiz.add(moldCab);
  const faceCab = caixa(0.404 * u, 0.2 * u, 0.012 * u, 'plastico', 0xe5e7eb);
  faceCab.position.set(0, 0.745 * u, 0.353 * u);
  raiz.add(faceCab);

  const moldLed = caixa(0.184 * u, 0.132 * u, 0.012 * u, 'plasticoEscuro', 0x111827);
  moldLed.position.set(-0.098 * u, 0.75 * u, 0.358 * u);
  raiz.add(moldLed);
  const lcd = visorTexto({
    w: 0.172 * u,
    h: 0.118 * u,
    px: 340,
    fundo: '#160707',
    cor: '#ff4444',
    linhas: () => {
      if (!getEnergia()) return ['SEM ENERGIA'];
      const cool = !!getResfriando();
      const on = !!getAtivo();
      const taxa = Math.max(0.5, Math.min(30, Number(getTaxa?.() ?? 5)));
      const alvo = Math.round(getAlvo());
      const alOn = !!getAlarme?.();
      const fase = fFusao >= 0.96 ? 'GOTA LÍQ.' : fFusao > 0.04 ? `FUND. ${Math.round(fFusao * 100)}%` : 'SÓLIDO';
      const ambos = on && cool;
      const corT = alarmeFlashT > 0 ? '#facc15' : ambos ? (taxaEfetiva >= 0 ? '#fb923c' : '#38bdf8') : cool ? '#38bdf8' : on ? '#ef4444' : '#fca5a5';
      const linha2 = alarmeFlashT > 0
        ? `🔔 ALVO ${alvo}°C!`
        : ambos
          ? (taxaEfetiva > 0.05 ? `AQ+FR ▲ +${taxaEfetiva.toFixed(1)}` : taxaEfetiva < -0.05 ? `AQ+FR ▼ ${taxaEfetiva.toFixed(1)}` : 'AQ+FR = 0.0°/m')
          : cool
            ? '▼ RESFRIANDO ❄'
            : on
              ? `▲ ${taxa.toFixed(1)} °C/min`
              : `PAUSA · ${taxa.toFixed(1)}°/m`;
      return [
        { t: `${tempLive.toFixed(1)} °C`, big: true, cor: corT },
        { t: linha2, cor: alarmeFlashT > 0 ? '#fef08a' : ambos ? (taxaEfetiva >= 0 ? '#fdba74' : '#7dd3fc') : cool ? '#7dd3fc' : on ? '#fca5a5' : '#9ca3af' },
        { t: `${alOn ? '🔔' : '🔕'}${alvo}°C · ${fase}`, cor: fFusao > 0.04 ? '#fde68a' : '#cbd5e1' },
      ];
    },
  });
  lcd.position.set(-0.098 * u, 0.75 * u, 0.366 * u);
  raiz.add(lcd);

  // 3 LEDs piloto (Aquecendo vermelho, Resfriando ciano, Alarme amarelo) + botão BEEP no topo direito
  const ledAq = esfera(0.0072 * u, 'ledOff'); ledAq.position.set(0.02 * u, 0.824 * u, 0.362 * u); raiz.add(ledAq);
  const ledCool = esfera(0.0072 * u, 'ledOff'); ledCool.position.set(0.056 * u, 0.824 * u, 0.362 * u); raiz.add(ledCool);
  const ledAlarme = esfera(0.0072 * u, 'ledOff'); ledAlarme.position.set(0.092 * u, 0.824 * u, 0.362 * u); raiz.add(ledAlarme);

  const criarTeclaPF = (x, y, txt, fundo, bw = 0.044, bd = 0.032) => {
    const bt = botao3d({ w: bw * u, h: 0.012 * u, d: bd * u, texto: txt, fundo });
    bt.rotation.x = Math.PI / 2;
    bt.position.set(x * u, y * u, 0.36 * u);
    raiz.add(bt);
    return bt;
  };
  const btAlarme = criarTeclaPF(0.156, 0.822, 'BEEP', '#b45309', 0.064, 0.024);
  // Linha 1: AQUEC. | PARAR | RESFR. | LUPA
  const btStart = criarTeclaPF(0.02, 0.768, 'AQUEC.', '#dc2626');
  const btStop = criarTeclaPF(0.068, 0.768, 'PARAR', '#d97706');
  const btCool = criarTeclaPF(0.116, 0.768, 'RESFR.', '#0284c7');
  const btLupa = criarTeclaPF(0.164, 0.768, 'LUPA', '#4f46e5');
  // Linha 2: -TAXA | +TAXA | -ALVO | +ALVO
  const btTaxaMenos = criarTeclaPF(0.02, 0.71, '−TAXA', '#334155');
  const btTaxaMais = criarTeclaPF(0.068, 0.71, '+TAXA', '#334155');
  const btMenos = criarTeclaPF(0.116, 0.71, '−ALVO', '#475569');
  const btMais = criarTeclaPF(0.164, 0.71, '+ALVO', '#475569');

  // 4) Duas lâmpadas internas sob o cabeçote iluminando a chapa de fusão
  const lampMats = [];
  for (const lx of [-0.065 * u, 0.065 * u]) {
    const soq = cilindro(0.035 * u, 0.035 * u, 0.022 * u, 'aluminio', null, 16);
    soq.position.set(lx, 0.56 * u, 0.16 * u);
    raiz.add(soq);
    const lMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3c4, emissiveIntensity: 1.8, roughness: 0.15 });
    lampMats.push(lMat);
    const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.025 * u, 14, 12), lMat);
    bulbo.position.set(lx, 0.548 * u, 0.16 * u);
    raiz.add(bulbo);
  }

  // 5) Chapa aquecedora circular metálica + lamínula + 14 CRISTAIS 3D DERRETENDO EM GOTA LÍQUIDA!
  const basePlaca = cilindro(0.125 * u, 0.13 * u, 0.04 * u, 'ceramica', 0xf3f4f6, 28);
  basePlaca.position.set(0, 0.23 * u, 0.22 * u);
  raiz.add(basePlaca);
  const blocoPlaca = cilindro(0.102 * u, 0.102 * u, 0.04 * u, 'inox', null, 28);
  blocoPlaca.position.set(0, 0.25 * u, 0.22 * u);
  raiz.add(blocoPlaca);
  const anelCalor = malha(new THREE.TorusGeometry(0.068 * u, 0.0055 * u, 6, 24), 'brasa');
  anelCalor.rotation.x = Math.PI / 2;
  anelCalor.position.set(0, 0.272 * u, 0.22 * u);
  anelCalor.visible = false;
  raiz.add(anelCalor);
  const anelFrio = malha(new THREE.TorusGeometry(0.088 * u, 0.005 * u, 6, 24), 'liquido', 0x38bdf8);
  anelFrio.rotation.x = Math.PI / 2;
  anelFrio.position.set(0, 0.272 * u, 0.22 * u);
  anelFrio.visible = false;
  raiz.add(anelFrio);
  const sondaLat = cilindro(0.008 * u, 0.008 * u, 0.095 * u, 'inox', null, 12);
  sondaLat.position.set(0.112 * u, 0.25 * u, 0.2 * u);
  sondaLat.rotation.set(0, Math.PI / 4, Math.PI / 2);
  raiz.add(sondaLat);
  const lam = cilindro(0.036 * u, 0.036 * u, 0.004 * u, 'vidro', null, 24);
  lam.position.set(0, 0.274 * u, 0.22 * u);
  raiz.add(lam);
  // Aro metálico gravado na lamínula + luz macro quente de tungstênio para a Visão da Lupa 3D real!
  const aroLam = malha(new THREE.TorusGeometry(0.022 * u, 0.0011 * u, 6, 26), 'inoxEscuro');
  aroLam.rotation.x = Math.PI / 2;
  aroLam.position.set(0, 0.2768 * u, 0.22 * u);
  raiz.add(aroLam);
  const luzMacro = new THREE.PointLight(0xffe9c2, 0.004, 0.45 * u, 1.8);
  luzMacro.layers.enable(1);
  luzMacro.position.set(0.02 * u, 0.36 * u, 0.24 * u);
  raiz.add(luzMacro);

  const amostraG = new THREE.Group();
  amostraG.position.set(0, 0.277 * u, 0.22 * u);
  raiz.add(amostraG);
  const fundoAmostra = cilindro(0.022 * u, 0.022 * u, 0.002 * u, 'plasticoEscuro', 0x364652, 36);
  fundoAmostra.position.y = -0.0005 * u;
  amostraG.add(fundoAmostra);
  const crMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.08, transparent: true, opacity: 1 });
  const cristais = [];
  // 32 micro-cristais 3D facetados (octaedros e prismas cristalinos) para inspeção macro nítida na Lupa 3D!
  for (let i = 0; i < 32; i++) {
    const a = i * 2.39996;
    const rad = Math.sqrt((i + 0.25) / 32) * 0.0155 * u;
    const tam = (0.0026 + (i % 4) * 0.0008) * u;
    const geoCr = i % 3 === 0 ? new THREE.DodecahedronGeometry(tam, 0) : new THREE.OctahedronGeometry(tam, 0);
    const cr = new THREE.Mesh(geoCr, crMat);
    const y0 = (0.0018 + (1 - rad / (0.018 * u)) * 0.0052) * u;
    cr.position.set(Math.cos(a) * rad, y0, Math.sin(a) * rad);
    cr.rotation.set(i * 0.73, i * 1.15, i * 0.47);
    cr.userData = { x0: cr.position.x, y0, z0: cr.position.z, limiar: (i / 32) * 0.72 };
    amostraG.add(cr);
    cristais.push(cr);
  }
  const gotaMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f4ff,
    ...refracao(0.82),
    roughness: 0.04,
    ior: 1.48,
    thickness: 0.024,
    transparent: true,
    opacity: 0.0,
    clearcoat: 1.0,
  });
  // 5 micro-gotas coalescentes que surgem na sinterização e se fundem na gota líquida central!
  const microGotas = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.4;
    const mg = new THREE.Mesh(new THREE.SphereGeometry(0.0068 * u, 14, 10), gotaMat);
    mg.userData = { x0: Math.cos(a) * 0.009 * u, z0: Math.sin(a) * 0.009 * u };
    mg.position.set(mg.userData.x0, 0.0018 * u, mg.userData.z0);
    mg.visible = false;
    amostraG.add(mg);
    microGotas.push(mg);
  }
  const gotaFusao = new THREE.Mesh(new THREE.SphereGeometry(0.0185 * u, 24, 16), gotaMat);
  gotaFusao.scale.set(0.2, 0.1, 0.2);
  gotaFusao.position.y = 0.0025 * u;
  gotaFusao.visible = false;
  amostraG.add(gotaFusao);
  const brilhoGota = malha(new THREE.TorusGeometry(0.0145 * u, 0.0011 * u, 8, 24), 'liquido', 0xffffff);
  brilhoGota.rotation.x = Math.PI / 2;
  brilhoGota.position.y = 0.0018 * u;
  brilhoGota.visible = false;
  amostraG.add(brilhoGota);

  // 6) LUPA ÓPTICA ARTICULADA NA LATERAL ESQUERDA
  const pivLupa = new THREE.Group();
  pivLupa.position.set(-0.228 * u, 0.46 * u, 0.06 * u);
  raiz.add(pivLupa);
  const buchaL = cilindro(0.022 * u, 0.022 * u, 0.038 * u, 'inox', null, 16);
  buchaL.rotation.z = Math.PI / 2;
  pivLupa.add(buchaL);

  const braco1 = new THREE.Group();
  pivLupa.add(braco1);
  const haste1 = cilindro(0.008 * u, 0.008 * u, 0.16 * u, 'inox', null, 12);
  haste1.position.y = -0.08 * u;
  braco1.add(haste1);
  const juntaL = cilindro(0.012 * u, 0.012 * u, 0.032 * u, 'inox', null, 12);
  juntaL.rotation.x = Math.PI / 2;
  juntaL.position.y = -0.16 * u;
  braco1.add(juntaL);

  const braco2 = new THREE.Group();
  braco2.position.set(0, -0.16 * u, 0);
  braco1.add(braco2);
  const caboL = caixa(0.02 * u, 0.1 * u, 0.02 * u, 'plasticoEscuro', 0x374151);
  caboL.position.y = -0.055 * u;
  braco2.add(caboL);
  const aroLupa = malha(new THREE.TorusGeometry(0.062 * u, 0.014 * u, 14, 28), 'plasticoEscuro', 0x374151);
  aroLupa.position.y = -0.168 * u;
  braco2.add(aroLupa);
  const lenteLupa = cilindro(0.058 * u, 0.058 * u, 0.006 * u, 'vidro', 0xdbf0ff, 24);
  lenteLupa.rotation.x = Math.PI / 2;
  lenteLupa.position.y = -0.168 * u;
  braco2.add(lenteLupa);

  const poseRepouso = { b1x: -0.56, b1y: -0.1, b1z: -0.72, b2x: -0.15, b2y: 0.18, b2z: 0.42 };
  const poseFoco = { b1x: -1.05, b1y: 0.0, b1z: 0.25, b2x: 0.22, b2y: -0.15, b2z: 0.78 };
  let focoT = 0;
  braco1.rotation.set(poseRepouso.b1x, poseRepouso.b1y, poseRepouso.b1z);
  braco2.rotation.set(poseRepouso.b2x, poseRepouso.b2y, poseRepouso.b2z);

  aoAtualizar(g, (anim) => {
    const dt = Math.min(0.06, anim?.dt ?? 0.016);
    const t = anim?.t ?? 0;
    const on = !!getAtivo();
    const cool = !!getResfriando();
    const taxa = Math.max(0.5, Math.min(30, Number(getTaxa?.() ?? 5)));
    const alvo = Math.max(40, Math.min(300, Number(getAlvo() ?? 155)));
    const alOn = getEnergia() && !!getAlarme?.();

    const prevT = tempLive;
    if (getTemp) {
      tempLive = getTemp();
      taxaEfetiva = 0;
    } else {
      // Dinâmica térmica completa:
      // - Aquecimento + Resfriamento simultâneos: limiar em 8 °C/min (abaixo de 8 a ventoinha vence e resfria;
      //   acima de 8 o aquecimento vence e sobe, acelerando quanto maior a taxa e mais quente o bloco!)
      if (on && cool) {
        if (taxa < 8) {
          taxaEfetiva = taxa - 8; // negativo → temperatura diminui
          tempLive = Math.max(24.5, tempLive + dt * taxaEfetiva * 0.85);
        } else if (taxa === 8) {
          taxaEfetiva = 0;
        } else {
          const fatorQuente = 1 + Math.max(0, (tempLive - 24.5) / 220) * 0.65;
          taxaEfetiva = (taxa - 8) * fatorQuente;
          tempLive = Math.min(300, tempLive + dt * taxaEfetiva * 0.85);
        }
      } else if (cool) {
        taxaEfetiva = -28;
        tempLive = Math.max(24.5, tempLive - dt * 28);
      } else if (on) {
        taxaEfetiva = taxa;
        tempLive = Math.min(300, tempLive + dt * taxa * 0.85);
      } else if (tempLive > 24.5) {
        taxaEfetiva = -2.2;
        tempLive = Math.max(24.5, tempLive - dt * 2.2);
      } else {
        taxaEfetiva = 0;
      }
      onTemp?.(tempLive);
    }

    if (tempLive < alvo - 1.5) alarmeDisparou = false;
    if (alOn && !alarmeDisparou && prevT < alvo && tempLive >= alvo) {
      alarmeDisparou = true;
      alarmeFlashT = 4.0;
      if (onAlarme) onAlarme(tempLive, alvo);
      else bipeAlarmePF();
    }
    if (alarmeFlashT > 0) alarmeFlashT = Math.max(0, alarmeFlashT - dt);

    const sub = getSubMeta();
    const meltAlvo = Math.max(0, Math.min(1, (tempLive - sub.tIni) / Math.max(0.5, sub.tFim - sub.tIni)));
    if (meltAlvo > fFusao) fFusao += (meltAlvo - fFusao) * Math.min(1, dt * 6);
    else if (tempLive < sub.tIni - 12) fFusao += (0 - fFusao) * Math.min(1, dt * 3);

    crMat.opacity = Math.max(0, 1 - fFusao * 0.95);
    for (const cr of cristais) {
      const fLocal = Math.max(0, Math.min(1, (fFusao - cr.userData.limiar * 0.45) / 0.55));
      const sc = Math.max(0.001, 1 - fLocal * 0.96);
      cr.visible = sc > 0.05;
      cr.scale.set(sc * (1 + fLocal * 0.25), sc * (1 - fLocal * 0.48), sc * (1 + fLocal * 0.25));
      cr.position.set(
        cr.userData.x0 * (1 - fLocal * 0.58),
        cr.userData.y0 * (1 - fLocal * 0.68),
        cr.userData.z0 * (1 - fLocal * 0.58),
      );
    }
    for (let i = 0; i < microGotas.length; i++) {
      const mg = microGotas[i];
      const visM = fFusao > 0.08 && fFusao < 0.85;
      mg.visible = visM;
      if (visM) {
        const pull = Math.max(0, (fFusao - 0.15) / 0.7);
        const sM = Math.sin(Math.min(1, fFusao / 0.78) * Math.PI) * 0.95;
        mg.position.set(mg.userData.x0 * (1 - pull * 0.85), 0.0018 * u, mg.userData.z0 * (1 - pull * 0.85));
        mg.scale.set(Math.max(0.1, sM), Math.max(0.08, sM * 0.42), Math.max(0.1, sM));
      }
    }
    gotaFusao.visible = fFusao > 0.06;
    brilhoGota.visible = fFusao > 0.14;
    if (gotaFusao.visible) {
      const gSc = 0.25 + 0.94 * Math.sqrt(fFusao);
      gotaFusao.scale.set(gSc, 0.24 + 0.36 * fFusao, gSc);
      gotaMat.opacity = Math.min(0.94, 0.28 + fFusao * 0.7);
      brilhoGota.scale.setScalar(0.3 + 0.86 * Math.sqrt(fFusao));
    }

    const alvoFoco = (getLupaFoco ? !!getLupaFoco() : on) ? 1 : 0;
    focoT += (alvoFoco - focoT) * Math.min(1, dt * 6.5);
    const L = (a, b) => a + (b - a) * focoT;
    braco1.rotation.set(L(poseRepouso.b1x, poseFoco.b1x), L(poseRepouso.b1y, poseFoco.b1y), L(poseRepouso.b1z, poseFoco.b1z));
    braco2.rotation.set(L(poseRepouso.b2x, poseFoco.b2x), L(poseRepouso.b2y, poseFoco.b2y), L(poseRepouso.b2z, poseFoco.b2z));

    anelCalor.visible = on || tempLive > 75;
    anelFrio.visible = cool;
    luzMacro.intensity = !getEnergia() ? 0 : on ? 0.009 : 0.004;
    ledAq.material = material(on ? 'brasa' : 'ledOff');
    ledAq.userData.matKey = on ? 'brasa' : 'ledOff';
    ledCool.material = material(cool ? 'led' : 'ledOff');
    ledCool.userData.matKey = cool ? 'led' : 'ledOff';
    const piscaAl = getEnergia() && alarmeFlashT > 0 && Math.floor(t * 8) % 2 === 0;
    ledAlarme.material = material(piscaAl ? 'brasa' : alOn ? 'led' : 'ledOff');
    ledAlarme.userData.matKey = piscaAl ? 'brasa' : alOn ? 'led' : 'ledOff';

    const glow = !getEnergia() ? 0 : on ? 0.9 : 0.4;
    for (const lm of lampMats) lm.emissiveIntensity = glow;

    if (cool) ventoinha.rotation.z -= dt * 28;
    else if (getEnergia() && !on && tempLive > 45) ventoinha.rotation.z -= dt * 7;

    fluxoFrio.forEach((af, i) => {
      af.visible = cool;
      if (cool) {
        const uF = (t * 2.2 + i * 0.33) % 1;
        af.position.z = (0.07 + uF * 0.2) * u;
        af.scale.setScalar(0.75 + uF * 0.55);
      }
    });
  });

  g.userData.estadoPF = {
    getTemp: () => tempLive,
    setTemp: (v) => { tempLive = v; },
    getAlvo: () => Number(getAlvo() ?? 155),
    getTaxa: () => Math.max(0.5, Math.min(30, Number(getTaxa?.() ?? 5))),
    getTaxaEfetiva: () => taxaEfetiva,
    getAtivo: () => !!getAtivo(),
    getResfriando: () => !!getResfriando(),
    getAlarme: () => !!getAlarme?.(),
    getAlarmeFlash: () => alarmeFlashT > 0,
    getSubstancia: () => getSubMeta(),
    getMelt: () => fFusao,
    amostraG,
  };
  g.userData.partes = {
    btStart, btStop, btCool, btMenos, btMais, btTaxaMenos, btTaxaMais, btAlarme, btLupa, lupa: pivLupa,
  };
  return g;
}

/** Capela de Exaustão Química com vidro guilhotina deslizante, iluminação LED, exaustor,
 *  mini pia interna (SiMoEns Lae) e ARMÁRIO INFERIOR OCO ABRÍVEL DE 2 PORTAS com prateleira interna! */
export function capelaExaustao({
  escala = 1,
  getAbertura = () => 0.55,
  getLuz = () => false,
  getExaustor = () => false,
  getArmarioAberto = () => false,
  tituloPlaca = 'CAPELA DE EXAUSTÃO QUÍMICA',
  subtituloPlaca = 'NBR 15767 · EXAUSTÃO CONTÍNUA',
  nome = 'Capela de Exaustão',
} = {}) {
  const g = grupo(nome);
  const s = escala;
  const W = 1.48 * s, H = 2.32 * s, D = 0.86 * s, yb = 0.92 * s;

  // --- ARMÁRIO INFERIOR VERDADEIRAMENTE OCO COM 2 PORTAS VENTILADAS ARTICULADAS + PRATELEIRA INTERNA! ---
  const rod = caixa(W - 0.04 * s, 0.06 * s, D - 0.08 * s, 'plasticoEscuro');
  rod.position.y = 0.03 * s;
  g.add(rod);
  const yBaseArm = 0.065 * s;
  const hArm = yb - 0.03 * s - yBaseArm;
  const espA = 0.032 * s;
  const armPiso = caixa(W, 0.024 * s, D - 0.04 * s, 'plastico', 0xe2e8f0); armPiso.position.set(0, yBaseArm, 0); g.add(armPiso);
  const armFundo = caixa(W - espA * 2, hArm, 0.026 * s, 'plastico', 0xd8e0e8); armFundo.position.set(0, yBaseArm + hArm / 2, -D / 2 + 0.035 * s); g.add(armFundo);
  for (const sx of [-1, 1]) {
    const latA = caixa(espA, hArm, D - 0.04 * s, 'plastico', 0xe2e8f0);
    latA.position.set(sx * (W / 2 - espA / 2), yBaseArm + hArm / 2, 0);
    g.add(latA);
  }
  const divCentro = caixa(0.024 * s, hArm, D - 0.1 * s, 'plastico', 0xd8e0e8);
  divCentro.position.set(0, yBaseArm + hArm / 2, -0.02 * s);
  g.add(divCentro);
  const pratArm = caixa(W - espA * 2 - 0.01 * s, 0.022 * s, D - 0.12 * s, 'plastico', 0xeef2f6);
  pratArm.position.set(0, yBaseArm + hArm * 0.5, -0.02 * s);
  // Prateleira, frascos e EPIs só aparecem com este armário aberto.
  const armarioGrupo = grupoOcultavel('Interior Armário da Capela');
  armarioGrupo.add(pratArm);
  g.add(armarioGrupo);

  // 2 Portas articuladas do armário inferior com puxadores inox e venezianas de ventilação
  const portasArm = [];
  const wPortaA = W / 2 - 0.036 * s;
  const hPortaA = hArm - 0.03 * s;
  for (const sx of [-1, 1]) {
    const piv = new THREE.Group();
    piv.position.set(sx * (W / 2 - 0.028 * s), yBaseArm + hArm / 2, D / 2 - 0.016 * s);
    g.add(piv);
    const dir = -sx;
    const folha = caixa(wPortaA, hPortaA, 0.024 * s, 'plastico', 0xf8fafc);
    folha.position.x = dir * (wPortaA / 2);
    piv.add(folha);
    const pux = cilindro(0.008 * s, 0.008 * s, 0.18 * s, 'inox', null, 10);
    pux.position.set(dir * (wPortaA - 0.07 * s), 0.1 * s, 0.026 * s);
    piv.add(pux);
    // Venezianas de exaustão inferior na porta do armário de reagentes
    for (let k = 0; k < 4; k++) {
      const ven = caixa(wPortaA * 0.56, 0.012 * s, 0.008 * s, 'plasticoEscuro', 0x64748b);
      ven.position.set(dir * (wPortaA / 2), (-0.22 + k * 0.026) * s, 0.014 * s);
      piv.add(ven);
    }
    portasArm.push({ piv, sx });
  }

  // Tampo químico escuro em epóxi com rebordo anti-derramamento + MINI PIA DE CAPELA (cup-sink SiMoEns Lae!)
  const tampo = caixa(W + 0.02 * s, 0.06 * s, D + 0.02 * s, 'bancada');
  tampo.position.set(0, yb, 0);
  g.add(tampo);
  const cupG = new THREE.Group();
  cupG.position.set(W / 2 - 0.22 * s, yb + 0.031 * s, -0.14 * s);
  g.add(cupG);
  const cupFuro = cilindro(0.055 * s, 0.05 * s, 0.008 * s, 'plasticoEscuro', 0x0b1220, 20);
  cupG.add(cupFuro);
  const cupBorda = malha(new THREE.TorusGeometry(0.058 * s, 0.009 * s, 10, 22), 'ceramica', 0xf8fafc);
  cupBorda.rotation.x = Math.PI / 2;
  cupBorda.position.y = 0.004 * s;
  cupG.add(cupBorda);
  const bicaCap = tubo([V(0.075 * s, 0, 0), V(0.075 * s, 0.18 * s, 0), V(0.03 * s, 0.21 * s, 0), V(0, 0.16 * s, 0)], { raio: 0.008 * s, chave: 'inox', flanges: false });
  cupG.add(bicaCap);
  const regCup = cilindro(0.014 * s, 0.014 * s, 0.026 * s, 'plastico', 0x22c55e, 12);
  regCup.rotation.z = Math.PI / 2;
  regCup.position.set(0.095 * s, 0.035 * s, 0);
  cupG.add(regCup);

  // Câmara superior OCA com janelas laterais de observação em vidro temperado, defletor baffle e tomadas internas!
  const hCam = H - yb - 0.03 * s;
  for (const sx of [-1, 1]) {
    const xLat = sx * (W / 2 - 0.04 * s);
    const colF = caixa(0.08 * s, hCam, 0.14 * s, 'plastico', 0xe8eef4); colF.position.set(xLat, yb + hCam / 2, D / 2 - 0.07 * s); g.add(colF);
    const colT = caixa(0.08 * s, hCam, 0.14 * s, 'plastico', 0xe8eef4); colT.position.set(xLat, yb + hCam / 2, -D / 2 + 0.07 * s); g.add(colT);
    const barInf = caixa(0.08 * s, 0.24 * s, D - 0.28 * s, 'plastico', 0xe8eef4); barInf.position.set(xLat, yb + 0.12 * s, 0); g.add(barInf);
    const barSup = caixa(0.08 * s, 0.28 * s, D - 0.28 * s, 'plastico', 0xe8eef4); barSup.position.set(xLat, H - 0.14 * s, 0); g.add(barSup);
    const vidLat = caixa(0.012 * s, hCam - 0.52 * s, D - 0.28 * s, 'vidro');
    vidLat.position.set(xLat, yb + 0.24 * s + (hCam - 0.52 * s) / 2, 0);
    vidLat.userData.ignorarRaio = true;
    g.add(vidLat);
  }
  const pT = caixa(W - 0.16 * s, hCam, 0.08 * s, 'plastico', 0xd8e0e8); pT.position.set(0, yb + hCam / 2, -D / 2 + 0.04 * s); g.add(pT);
  const baffle = caixa(W - 0.2 * s, hCam * 0.72, 0.02 * s, 'plastico', 0xcfd8e2);
  baffle.position.set(0, yb + hCam * 0.48, -D / 2 + 0.13 * s); g.add(baffle);
  // Tomada dupla interna 220V NBR 14136
  const tomCap = caixa(0.13 * s, 0.072 * s, 0.024 * s, 'aluminio');
  tomCap.position.set(W / 2 - 0.22 * s, yb + 0.16 * s, -D / 2 + 0.155 * s);
  g.add(tomCap);
  for (const dx of [-0.028 * s, 0.028 * s]) {
    const sck = cilindro(0.014 * s, 0.014 * s, 0.01 * s, 'plasticoEscuro', 0x0f172a, 6);
    sck.rotation.x = Math.PI / 2;
    sck.position.set(W / 2 - 0.22 * s + dx, yb + 0.16 * s, -D / 2 + 0.168 * s);
    g.add(sck);
  }
  // Teto frontal + placa + duto + luminária LED quente interna
  const testeira = caixa(W, 0.28 * s, D, 'plastico', 0xe2e8f0); testeira.position.set(0, H - 0.14 * s, 0); g.add(testeira);
  const faixaCap = caixa(W - 0.06 * s, 0.11 * s, 0.014 * s, 'plasticoAzul', 0x0f293a);
  faixaCap.position.set(0, H - 0.14 * s, D / 2 + 0.005 * s); g.add(faixaCap);
  const placaCap = visorTexto({
    w: 0.96 * s, h: 0.095 * s, px: 440, fundo: '#0f293a', cor: '#fef3c7', dinamico:false,
    linhas: () => [{ t: tituloPlaca, big: true }, { t: subtituloPlaca, cor: '#7dd3fc' }],
  });
  placaCap.position.set(0, H - 0.14 * s, D / 2 + 0.014 * s); g.add(placaCap);
  const duto = cilindro(0.14 * s, 0.15 * s, 0.42 * s, 'inoxEscuro', null, 20); duto.position.set(0, H + 0.2 * s, -0.1 * s); g.add(duto);
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xfff5dc });
  const barraLed = new THREE.Mesh(new THREE.BoxGeometry(W - 0.34 * s, 0.025 * s, 0.12 * s), ledMat);
  barraLed.position.set(0, H - 0.29 * s, 0.04 * s); g.add(barraLed);
  const luzInterna = new THREE.PointLight(0xfff1d2, 1.85, 3.4, 1.5);
  luzInterna.position.set(0, H - 0.38 * s, 0.04 * s); g.add(luzInterna);
  luzInterna.intensity = getLuz() ? 1.8 : 0;
  luzInterna.visible = !!getLuz();
  ledMat.color.setHex(getLuz() ? 0xfff5dc : 0x475569);

  // Traços entram pelo vão frontal e convergem para o duto no teto da capela.
  const correntes = 18, segmentos = 5;
  const fluxoGeo = new THREE.BufferGeometry();
  const fluxoPos = new THREE.BufferAttribute(new Float32Array(correntes * segmentos * 6), 3);
  fluxoGeo.setAttribute('position', fluxoPos.setUsage(THREE.DynamicDrawUsage));
  const cores = new Float32Array(fluxoPos.array.length);
  for (let i = 0; i < cores.length / 3; i++) {
    const brilho = Math.sin(Math.PI * (Math.floor((i % (segmentos * 2) + 1) / 2) + .2) / (segmentos + .4));
    cores.set([.24 * brilho, .70 * brilho, brilho], i * 3);
  }
  fluxoGeo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  fluxoGeo.boundingSphere = new THREE.Sphere(V(0, 1.5 * s, .23 * s), 1.12 * s);
  const fluxo = new THREE.LineSegments(fluxoGeo, new THREE.LineBasicMaterial({ vertexColors:true, transparent:true, opacity:.88, depthWrite:false, blending:THREE.AdditiveBlending }));
  fluxo.name = 'Correntes de ar da capela';
  fluxo.visible = false;
  fluxo.renderOrder = 4;
  g.add(fluxo);

  // Vidro guilhotina (sash) deslizante com puxador aerodinâmico inox!
  const sashG = new THREE.Group();
  const ySashBase = yb + 0.04 * s;
  const hSash = hCam - 0.32 * s;
  sashG.position.set(0, ySashBase, D / 2 - 0.04 * s);
  g.add(sashG);
  const vidroSash = caixa(W - 0.17 * s, hSash, 0.012 * s, 'vidro');
  vidroSash.position.y = hSash / 2;
  vidroSash.userData.atravessavelSeAlvo = true;
  sashG.add(vidroSash);
  const barraPux = caixa(W - 0.16 * s, 0.036 * s, 0.032 * s, 'inoxEscuro');
  barraPux.position.y = 0.018 * s;
  sashG.add(barraPux);
  const pegador = cilindro(0.01 * s, 0.01 * s, 0.44 * s, 'inox', null, 12);
  pegador.rotation.z = Math.PI / 2; pegador.position.set(0, 0.02 * s, 0.035 * s);
  sashG.add(pegador);

  // Painel de controle lateral direito com visor de fluxo m/s, botão LUZ e botão EXAUSTOR + 3 registros
  const painel = caixa(0.072 * s, 0.34 * s, 0.02 * s, 'plasticoEscuro');
  painel.position.set(W / 2 - 0.04 * s, yb + 0.36 * s, D / 2 + 0.008 * s); g.add(painel);
  const visCap = visorTexto({ w: 0.062 * s, h: 0.068 * s, px: 190, fundo: '#0b1e28', cor: '#74ffbc', linhas: () => [getExaustor() ? '0.52 m/s' : '0.00 m/s', getExaustor() ? 'FLUXO OK' : 'PARADO'] });
  visCap.position.set(W / 2 - 0.04 * s, yb + 0.47 * s, D / 2 + 0.02 * s); g.add(visCap);
  const btLuz = botao3d({ w: 0.056 * s, h: 0.012 * s, d: 0.03 * s, texto: 'LUZ', fundo: '#d97706' });
  btLuz.rotation.x = Math.PI / 2; btLuz.position.set(W / 2 - 0.04 * s, yb + 0.38 * s, D / 2 + 0.018 * s); g.add(btLuz);
  const btEx = botao3d({ w: 0.056 * s, h: 0.012 * s, d: 0.03 * s, texto: 'EXAUST.', fundo: '#0f766e' });
  btEx.rotation.x = Math.PI / 2; btEx.position.set(W / 2 - 0.04 * s, yb + 0.32 * s, D / 2 + 0.018 * s); g.add(btEx);
  for (const [idx, cor] of [[0, 0x16a34a], [1, 0xeab308], [2, 0x2563eb]]) {
    const reg = cilindro(0.016 * s, 0.018 * s, 0.026 * s, 'plastico', cor, 12);
    reg.rotation.x = Math.PI / 2;
    reg.position.set(-W / 2 + 0.04 * s, yb + 0.22 * s + idx * 0.08 * s, D / 2 + 0.018 * s);
    g.add(reg);
  }

  let curAb = getAbertura(), angArm = 0, tempoFluxo = 0;
  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const k = Math.min(1, dt * 8);
    curAb += (Math.max(0.04, Math.min(0.88, getAbertura())) - curAb) * k;
    sashG.position.y = ySashBase + curAb * (hSash * 0.68);
    const luzOn = !!getLuz();
    luzInterna.visible = luzOn;
    luzInterna.intensity = luzOn ? 1.8 : 0;
    ledMat.color.setHex(luzOn ? 0xfff5dc : 0x475569);
    const armAb = !!getArmarioAberto();
    const alvoArm = armAb ? 1.66 : 0;
    if (angArm !== alvoArm) {
      angArm += (alvoArm - angArm) * k;
      if (Math.abs(alvoArm - angArm) < .008) angArm = alvoArm;
      for (const p of portasArm) p.piv.rotation.y = p.sx * angArm;
    }
    armarioGrupo.visible = armAb || angArm > 0.015;
    fluxo.visible = !!getExaustor();
    if (!fluxo.visible) { tempoFluxo = 0; return; }
    tempoFluxo += dt;
    const vao = ySashBase + .026 * s + curAb * hSash * .34;
    for (let i = 0; i < correntes; i++) {
      const inicio = (tempoFluxo * (.61 + i % 4 * .05) + i * .618) % 1;
      const x = (i % 9 - 4) * W * .102;
      for (let v = 0; v < segmentos * 2; v++) {
        const u = Math.max(0, inicio - (segmentos - Math.floor((v + 1) / 2)) * .018);
        const y = vao + (i % 3) * .047 * s;
        fluxoPos.setXYZ(i * segmentos * 2 + v, x * (1 - u * u),
          THREE.MathUtils.lerp(y, H - .286 * s, u * u), THREE.MathUtils.lerp(D / 2 + .52 * s, -.095 * s, Math.sin(u * Math.PI / 2)));
      }
    }
    fluxoPos.needsUpdate = true;
  });
  g.userData.yb = yb + 0.03 * s;
  g.userData.yArmBase = yBaseArm + 0.014 * s;
  g.userData.yArmPrat = yBaseArm + hArm * 0.5 + 0.012 * s;
  g.userData.armarioGrupo = armarioGrupo;
  detalharLab('capela', g, s, { esq: portasArm[0].piv, dir: portasArm[1].piv });
  g.userData.partes = { sash: barraPux, btLuz, btEx, portaArmEsq: portasArm[0].piv, portaArmDir: portasArm[1].piv };
  return g;
}

/** Condutivímetro digital de bancada refinado (HANNA HI-2315 / SiMoEns Oae):
 *  chassi em cunha contínua chanfrada (ExtrudeGeometry) com friso ciano, painel inclinado para o usuário (+Z) com visor LCD
 *  duplo (µS/cm + TDS ppm + ATC 25°C), 4 botões táteis, plugue BNC traseiro cabeado, braço articulado de 3 juntas com anel oco
 *  e célula condutimétrica âmbar com fios internos, fendas de circulação e 2 anéis de platina! */
export function condutivimetro({
  escala = 1,
  getValor = () => 1416,
  getLigado = () => true,
  getImerso = () => false,
  getHold = () => false,
  nome = 'Condutivímetro',
} = {}) {
  const g = grupo(nome);
  const s = escala;

  // 1) 4 pés antiderrapantes + chassi ergonômico em cunha CONTÍNUA (ExtrudeGeometry) com friso ciano científico
  for (const x of [-0.098 * s, 0.098 * s]) for (const z of [-0.072 * s, 0.072 * s]) {
    const pe = cilindro(0.011 * s, 0.013 * s, 0.008 * s, 'borracha', null, 10);
    pe.position.set(x, 0.004 * s, z);
    g.add(pe);
  }
  const wC = 0.236 * s;
  const shpCond = new THREE.Shape();
  shpCond.moveTo(-0.094 * s, 0.008 * s);
  shpCond.lineTo(0.098 * s, 0.008 * s);
  shpCond.lineTo(0.098 * s, 0.04 * s);
  shpCond.lineTo(-0.064 * s, 0.126 * s);
  shpCond.lineTo(-0.094 * s, 0.126 * s);
  shpCond.closePath();
  const geoCond = new THREE.ExtrudeGeometry(shpCond, { depth: wC, bevelEnabled: true, bevelThickness: 0.0045 * s, bevelSize: 0.0038 * s, bevelSegments: 2 });
  geoCond.rotateY(-Math.PI / 2);
  const corpoCond = malha(geoCond, 'plastico', 0xf3f6fa);
  corpoCond.position.x = wC / 2;
  g.add(corpoCond);

  const frisoC = caixa(wC + 0.007 * s, 0.009 * s, 0.194 * s, 'plasticoAzul', 0x0284c7);
  frisoC.position.set(0, 0.014 * s, 0.002 * s);
  g.add(frisoC);
  for (const sx of [-1, 1]) {
    const gripLat = caixa(0.007 * s, 0.03 * s, 0.16 * s, 'borracha');
    gripLat.position.set(sx * (wC / 2 + 0.004 * s), 0.03 * s, 0.002 * s);
    g.add(gripLat);
  }

  // Painel inclinado perfeitamente paralelo à rampa voltada ao usuário (+Z / +Y): LCD no topo e 4 botões táteis na base!
  const angRampa = Math.atan2(0.126 - 0.04, 0.098 - (-0.064)); // ~0.488 rad (28°)
  const faceG = new THREE.Group();
  faceG.position.set(0, 0.085 * s, 0.019 * s);
  faceG.rotation.x = -(Math.PI / 2 - angRampa);
  g.add(faceG);

  faceG.add(caixa(0.208 * s, 0.16 * s, 0.008 * s, 'plastico', 0xdce6f0));
  const faixaTopC = caixa(0.20 * s, 0.016 * s, 0.009 * s, 'plasticoAzul', 0x0369a1);
  faixaTopC.position.set(0, 0.072 * s, 0.003 * s);
  faceG.add(faixaTopC);
  const moldLcd = caixa(0.192 * s, 0.084 * s, 0.01 * s, 'plasticoEscuro', 0x0b1220);
  moldLcd.position.set(0, 0.02 * s, 0.005 * s);
  faceG.add(moldLcd);
  const lcd = visorTexto({
    w: 0.18 * s, h: 0.072 * s, px: 380, fundo: '#072230', cor: '#38bdf8',
    linhas: () => {
      if (!getLigado()) return [{ t: 'OFF', big: true, cor: '#475569' }, { t: 'HANNA HI-2315 · STANDBY', cor: '#64748b' }];
      const val = Math.max(0, getValor());
      const tds = Math.round(val * 0.5);
      return [
        { t: `${Math.round(val)} µS/cm`, big: true, cor: '#7dd3fc' },
        { t: `TDS ${tds} ppm · K=1.0`, cor: '#a5f3fc' },
        { t: `${getHold() ? '● HOLD · ' : ''}25.0 °C · ATC`, cor: getHold() ? '#fde047' : '#bae6fd' },
      ];
    },
  });
  lcd.position.set(0, 0.02 * s, 0.0115 * s);
  faceG.add(lcd);

  const ledOn = esfera(0.0046 * s, 'led');
  ledOn.position.set(0.082 * s, 0.072 * s, 0.009 * s);
  faceG.add(ledOn);
  const ledHold = esfera(0.0046 * s, 'ledOff');
  ledHold.position.set(0.062 * s, 0.072 * s, 0.009 * s);
  faceG.add(ledHold);

  // 4 botões táteis individuais na parte inferior frontal do console (ON, CAL, HOLD, LER — voltados para +Z!)
  const btsCondG = new THREE.Group();
  btsCondG.position.set(0, -0.05 * s, 0.008 * s);
  btsCondG.rotation.x = Math.PI / 2;
  faceG.add(btsCondG);
  const bts = {};
  [['btOn', 'ON', '#0284c7'], ['btCal', 'CAL', '#15803d'], ['btHold', 'HOLD', '#d97706'], ['btLer', 'LER', '#0f766e']].forEach(([k, txt, cor], i) => {
    const bt = botao3d({ w: 0.042 * s, h: 0.01 * s, d: 0.024 * s, texto: txt, fundo: cor });
    bt.position.set((-0.072 + i * 0.048) * s, 0, 0);
    btsCondG.add(bt);
    bts[k] = bt;
  });

  // Soquete BNC traseiro rebaixado + plugue BNC metálico/borracha encaixado + entrada DC
  const bncAro = malha(new THREE.TorusGeometry(0.009 * s, 0.003 * s, 8, 16), 'inox');
  bncAro.position.set(-0.058 * s, 0.068 * s, -0.098 * s);
  g.add(bncAro);
  const bncPlug = cilindro(0.0068 * s, 0.0052 * s, 0.022 * s, 'borracha', null, 12);
  bncPlug.rotation.x = Math.PI / 2;
  bncPlug.position.set(-0.058 * s, 0.068 * s, -0.109 * s);
  g.add(bncPlug);
  const dcAro = malha(new THREE.TorusGeometry(0.0055 * s, 0.0018 * s, 8, 14), 'latao');
  dcAro.position.set(0.058 * s, 0.055 * s, -0.098 * s);
  g.add(dcAro);

  // Braço articulado dobrável de 3 juntas (estilo SiMoEns Oae) montado na lateral esquerda + tampas cromadas + ANEL OCO REAL!
  const baseBr = caixa(0.044 * s, 0.052 * s, 0.044 * s, 'plastico', 0xf8fafc);
  baseBr.position.set(-0.118 * s, 0.026 * s, -0.055 * s);
  g.add(baseBr);
  const jBase = cilindro(0.0155 * s, 0.0155 * s, 0.034 * s, 'plastico', 0xe2e8f0, 16);
  jBase.rotation.z = Math.PI / 2;
  jBase.position.set(-0.118 * s, 0.052 * s, -0.055 * s);
  g.add(jBase);
  const capJBase = cilindro(0.009 * s, 0.009 * s, 0.038 * s, 'inox', null, 12);
  capJBase.rotation.z = Math.PI / 2;
  capJBase.position.copy(jBase.position);
  g.add(capJBase);

  const br1 = new THREE.Group();
  br1.position.set(-0.118 * s, 0.052 * s, -0.055 * s);
  g.add(br1);
  const h1 = caixa(0.02 * s, 0.155 * s, 0.02 * s, 'plastico', 0xf8fafc);
  h1.position.y = 0.078 * s;
  br1.add(h1);
  const clip1 = caixa(0.024 * s, 0.012 * s, 0.026 * s, 'plasticoEscuro', 0x334155);
  clip1.position.set(0, 0.08 * s, -0.003 * s);
  br1.add(clip1);
  const jMid = cilindro(0.0155 * s, 0.0155 * s, 0.034 * s, 'plastico', 0xe2e8f0, 16);
  jMid.rotation.z = Math.PI / 2;
  jMid.position.y = 0.155 * s;
  br1.add(jMid);
  const capJMid = cilindro(0.009 * s, 0.009 * s, 0.038 * s, 'inox', null, 12);
  capJMid.rotation.z = Math.PI / 2;
  capJMid.position.y = 0.155 * s;
  br1.add(capJMid);

  const br2 = new THREE.Group();
  br2.position.y = 0.155 * s;
  br1.add(br2);
  const h2 = caixa(0.018 * s, 0.135 * s, 0.018 * s, 'plastico', 0xf8fafc);
  h2.position.y = 0.068 * s;
  br2.add(h2);
  const clip2 = caixa(0.022 * s, 0.012 * s, 0.024 * s, 'plasticoEscuro', 0x334155);
  clip2.position.set(0, 0.068 * s, -0.003 * s);
  br2.add(clip2);
  const jTop = cilindro(0.0135 * s, 0.0135 * s, 0.03 * s, 'plastico', 0xe2e8f0, 16);
  jTop.rotation.z = Math.PI / 2;
  jTop.position.y = 0.135 * s;
  br2.add(jTop);
  const capJTop = cilindro(0.0075 * s, 0.0075 * s, 0.034 * s, 'inox', null, 12);
  capJTop.rotation.z = Math.PI / 2;
  capJTop.position.y = 0.135 * s;
  br2.add(capJTop);

  // Cabeçote horizontal com ANEL PORTA-ELETRODO VERDADEIRAMENTE OCO (furo central real por onde passa a célula!)
  const cabCel = new THREE.Group();
  cabCel.position.y = 0.135 * s;
  br2.add(cabCel);
  const brC = caixa(0.055 * s, 0.012 * s, 0.012 * s, 'plastico', 0xf8fafc);
  brC.position.set(-0.026 * s, 0, 0);
  cabCel.add(brC);
  const anelOco = malha(new THREE.TorusGeometry(0.0145 * s, 0.0046 * s, 10, 24), 'plastico', 0xf8fafc);
  anelOco.rotation.x = Math.PI / 2;
  anelOco.position.set(-0.055 * s, 0, 0);
  cabCel.add(anelOco);

  // Célula condutimétrica âmbar refinada (tampa verde + bota de cabo + fios internos + 2 anéis de platina + guarda perfurada!)
  const celG = new THREE.Group();
  celG.position.set(-0.055 * s, 0, 0);
  cabCel.add(celG);
  const tampaCel = cilindro(0.0095 * s, 0.0095 * s, 0.044 * s, 'plastico', 0x22c55e, 16);
  tampaCel.position.y = 0.022 * s;
  celG.add(tampaCel);
  const colarCel = cilindro(0.0102 * s, 0.0096 * s, 0.008 * s, 'plasticoEscuro', 0x0f172a, 16);
  colarCel.position.y = -0.002 * s;
  celG.add(colarCel);
  const corpoCel = malha(new THREE.CylinderGeometry(0.0078 * s, 0.0078 * s, 0.125 * s, 18, 1, true), 'vidro', 0xfbbf24);
  corpoCel.position.y = -0.064 * s;
  celG.add(corpoCel);
  // Twin internal platinum leads + 2 gleaming sensing platinum rings + lower protective collar
  for (const lx of [-0.0022 * s, 0.0022 * s]) {
    const fioPt = cilindro(0.0009 * s, 0.0009 * s, 0.115 * s, 'cobre', null, 8);
    fioPt.position.set(lx, -0.058 * s, 0);
    celG.add(fioPt);
  }
  for (const py of [-0.098 * s, -0.114 * s]) {
    const plat = cilindro(0.0064 * s, 0.0064 * s, 0.0075 * s, 'inox', null, 16);
    plat.position.y = py;
    celG.add(plat);
  }
  const aroInfCel = malha(new THREE.TorusGeometry(0.0078 * s, 0.0014 * s, 8, 18), 'plasticoEscuro', 0x1e293b);
  aroInfCel.rotation.x = Math.PI / 2;
  aroInfCel.position.y = -0.126 * s;
  celG.add(aroInfCel);
  const pinoCabo = cilindro(0.0036 * s, 0.0052 * s, 0.018 * s, 'borracha', null, 10);
  pinoCabo.position.y = 0.052 * s;
  celG.add(pinoCabo);
  // Alça flexível do cabo saindo da célula em direção à junta superior
  celG.add(tubo([
    V(0, 0.058 * s, 0),
    V(0.012 * s, 0.088 * s, -0.016 * s),
    V(0.048 * s, 0.042 * s, -0.018 * s),
    V(0.055 * s, 0.006 * s, -0.01 * s),
  ], { raio: 0.0025 * s, chave: 'borracha', flanges: false }));

  // Cabo BNC traseiro ligando o plugue traseiro à base do braço articulado
  g.add(tubo([
    V(-0.058 * s, 0.068 * s, -0.116 * s),
    V(-0.095 * s, 0.095 * s, -0.135 * s),
    V(-0.126 * s, 0.115 * s, -0.085 * s),
    V(-0.118 * s, 0.068 * s, -0.058 * s),
  ], { raio: 0.0028 * s, chave: 'borracha', flanges: false }));

  // Animação suave de imersão / elevação do braço articulado + LEDs de estado!
  let imT = 0;
  const aplicarBraco = (f) => {
    const a1 = -0.36 + f * 0.18;
    const a2 = 1.92 + f * 0.24;
    br1.rotation.x = a1;
    br2.rotation.x = a2;
    cabCel.rotation.x = -(a1 + a2); // mantém a célula SEMPRE perfeitamente vertical!
  };
  aplicarBraco(0);
  aoAtualizar(g, (anim) => {
    const alvo = getImerso() ? 1 : 0;
    imT += (alvo - imT) * Math.min(1, (anim?.dt ?? 0.016) * 7);
    aplicarBraco(imT);
    const on = !!getLigado();
    const hd = !!(on && getHold());
    const kOn = on ? 'led' : 'ledOff';
    const kHd = hd ? 'ledAmarelo' : 'ledOff';
    if (ledOn.userData.matKey !== kOn) { ledOn.material = material(kOn); ledOn.userData.matKey = kOn; }
    if (ledHold.userData.matKey !== kHd) { ledHold.material = material(kHd); ledHold.userData.matKey = kHd; }
  });

  g.userData.partes = { ...bts, braco: cabCel, celula: celG };
  return g;
}

/** Bomba a Vácuo de diafragma de laboratório com aletas, alça, interruptor, LED e vacuômetro analógico -1..0 bar (SiMoEns t6-bomba_vacuo). */
export function bombaVacuo({ escala = 1, getLigada = () => false, getVacuoBar = () => 0, nome = 'Bomba a Vácuo' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const chassi = caixa(0.28 * s, 0.022 * s, 0.18 * s, 'ferro'); chassi.position.y = 0.024 * s; g.add(chassi);
  for (const x of [-0.11 * s, 0.11 * s]) for (const z of [-0.068 * s, 0.068 * s]) {
    const pe = cilindro(0.016 * s, 0.018 * s, 0.016 * s, 'borracha', null, 10);
    pe.position.set(x, 0.008 * s, z); g.add(pe);
  }
  const corpoG = new THREE.Group();
  g.add(corpoG);
  const motor = cilindro(0.068 * s, 0.068 * s, 0.18 * s, 'pintura', 0x1e4e79, 24);
  motor.rotation.z = Math.PI / 2; motor.position.set(-0.02 * s, 0.105 * s, 0); corpoG.add(motor);
  for (let i = 0; i < 6; i++) {
    const al = malha(new THREE.TorusGeometry(0.072 * s, 0.0045 * s, 6, 22), 'inoxEscuro');
    al.rotation.y = Math.PI / 2; al.position.set((-0.09 + i * 0.026) * s, 0.105 * s, 0); corpoG.add(al);
  }
  const cabec = caixa(0.072 * s, 0.125 * s, 0.115 * s, 'aluminio'); cabec.position.set(0.095 * s, 0.115 * s, 0); corpoG.add(cabec);
  const tampaCab = caixa(0.022 * s, 0.11 * s, 0.105 * s, 'inoxEscuro'); tampaCab.position.set(0.136 * s, 0.115 * s, 0); corpoG.add(tampaCab);
  corpoG.add(tubo([V(-0.075 * s, 0.17 * s, 0), V(-0.065 * s, 0.22 * s, 0), V(0.045 * s, 0.22 * s, 0), V(0.06 * s, 0.17 * s, 0)], { raio: 0.008 * s, chave: 'borracha', flanges: false }));

  const vacDial = manometro({
    get: () => getVacuoBar(),
    min: -1,
    max: 0,
    inicio: 0,
    unidade: 'bar',
    rotulo: 'VÁCUO',
    raio: 0.042 * s,
    haste: true,
    zonas: [[0, 0.2, '#dc2626'], [0.2, 0.78, '#16a34a'], [0.78, 1.0, '#64748b']],
    getAtivo: getLigada,
    oscilacao: 0.038,
    freq: 13.5,
    rigidez: 28,
    amort: 4.8,
  });
  vacDial.position.set(0.095 * s, 0.235 * s, 0); corpoG.add(vacDial);
  // Oliva de sucção oca de latão (boca furada!)
  const oliva = malha(new THREE.CylinderGeometry(0.006 * s, 0.008 * s, 0.045 * s, 12, 1, true), 'latao');
  oliva.rotation.z = Math.PI / 2; oliva.position.set(0.155 * s, 0.16 * s, 0); corpoG.add(oliva);

  const cxInt = caixa(0.075 * s, 0.056 * s, 0.032 * s, 'plasticoEscuro');
  cxInt.position.set(-0.03 * s, 0.09 * s, 0.072 * s); corpoG.add(cxInt);
  const btOn = botao3d({ w: 0.052 * s, h: 0.012 * s, d: 0.026 * s, texto: 'VÁCUO', fundo: '#dc2626' });
  btOn.rotation.x = Math.PI / 2; btOn.position.set(-0.03 * s, 0.088 * s, 0.088 * s); corpoG.add(btOn);
  const led = esfera(0.006 * s, 'ledOff'); led.position.set(0.02 * s, 0.11 * s, 0.088 * s); corpoG.add(led);

  aoAtualizar(g, (anim) => {
    const on = !!getLigada();
    led.material = material(on ? 'led' : 'ledOff');
    led.userData.matKey = on ? 'led' : 'ledOff';
    const t = anim?.t ?? 0;
    corpoG.position.x = on ? Math.sin(t * 75) * 0.0009 * s : 0;
    corpoG.position.z = on ? Math.cos(t * 82) * 0.0009 * s : 0;
  });
  g.userData.oliva = V(0.175 * s, 0.16 * s, 0);
  detalharLab('bomba', g, s, { corpo: corpoG });
  g.userData.partes = { btOn };
  return g;
}

/** Centrífuga de bancada fiel ao SiMoEns Qae com FURO REAL na carcaça (ExtrudeGeometry com furo circular da cuba!)
 *  e FURO REAL na tampa articulada com visor acrílico transparente, rotor angular de 6 tubos com colares amarelos e 5 botões clicáveis! */
export function centrifuga({
  escala = 1,
  getAberta = () => false,
  getGirando = () => false,
  getRpm = () => 4000,
  nome = 'Centrífuga de Bancada',
} = {}) {
  const g = grupo(nome);
  const s = escala;
  const W = 0.34 * s, D = 0.34 * s, rCam = 0.118 * s, zCam = -0.02 * s;

  // 1) Base escura com pés amortecedores + barra frontal de borracha
  const chassiG = new THREE.Group();
  g.add(chassiG);
  for (const x of [-0.14 * s, 0.14 * s]) for (const z of [-0.13 * s, 0.13 * s]) {
    const pe = cilindro(0.016 * s, 0.018 * s, 0.012 * s, 'borracha', null, 12);
    pe.position.set(x, 0.006 * s, z);
    chassiG.add(pe);
  }
  const baseEsc = caixa(W, 0.045 * s, D, 'plasticoEscuro', 0x1e293b);
  baseEsc.position.set(0, 0.032 * s, 0.01 * s);
  chassiG.add(baseEsc);

  // 2) Corpo superior branco EXTRUDADO COM FURO CIRCULAR REAL (expõe a câmara funda do rotor — zero caixa tampando!)
  const shpCorpo = new THREE.Shape();
  const hw = W / 2, hd = D / 2, rC = 0.018 * s;
  shpCorpo.moveTo(-hw + rC, -hd);
  shpCorpo.lineTo(hw - rC, -hd);
  shpCorpo.quadraticCurveTo(hw, -hd, hw, -hd + rC);
  shpCorpo.lineTo(hw, hd - rC);
  shpCorpo.quadraticCurveTo(hw, hd, hw - rC, hd);
  shpCorpo.lineTo(-hw + rC, hd);
  shpCorpo.quadraticCurveTo(-hw, hd, -hw, hd - rC);
  shpCorpo.lineTo(-hw, -hd + rC);
  shpCorpo.quadraticCurveTo(-hw, -hd, -hw + rC, -hd);
  const furoCuba = new THREE.Path();
  // Após rotateX(-PI/2): shape y -> -world z, portanto centro y = -zCam coloca o furo em world z = zCam!
  furoCuba.absarc(0, -zCam, rCam, 0, TAU, true);
  shpCorpo.holes.push(furoCuba);
  const geoCorpo = new THREE.ExtrudeGeometry(shpCorpo, { depth: 0.102 * s, bevelEnabled: true, bevelThickness: 0.005 * s, bevelSize: 0.005 * s, bevelSegments: 2, curveSegments: 28 });
  geoCorpo.rotateX(-Math.PI / 2);
  const corpoOco = malha(geoCorpo, 'plastico', 0xf8fafc);
  corpoOco.position.y = 0.055 * s;
  chassiG.add(corpoOco);

  // Câmara interna funda escura (parede cilíndrica openEnded + piso fundo + vedação de borracha ao redor do furo!)
  const paredeCam = malha(new THREE.CylinderGeometry(rCam - 0.002 * s, rCam - 0.002 * s, 0.104 * s, 28, 1, true), 'plasticoEscuro', 0x0f172a);
  paredeCam.material = paredeCam.material.clone();
  paredeCam.material.side = THREE.DoubleSide;
  paredeCam.position.set(0, 0.106 * s, zCam);
  chassiG.add(paredeCam);
  const pisoCam = cilindro(rCam, rCam, 0.01 * s, 'plasticoEscuro', 0x0f172a, 28);
  pisoCam.position.set(0, 0.056 * s, zCam);
  chassiG.add(pisoCam);
  const vedacao = malha(new THREE.TorusGeometry(rCam + 0.004 * s, 0.006 * s, 10, 28), 'borracha');
  vedacao.rotation.x = Math.PI / 2;
  vedacao.position.set(0, 0.161 * s, zCam);
  chassiG.add(vedacao);

  // 3) Rotor angular de 6 posições (SiMoEns Qae) com 6 alojamentos ocos + anéis amarelos + 6 tubos cônicos com amostra!
  const rotor = new THREE.Group();
  rotor.position.set(0, 0.068 * s, zCam);
  chassiG.add(rotor);
  const coneRot = malha(new THREE.ConeGeometry(0.072 * s, 0.048 * s, 20), 'plasticoEscuro', 0x1e293b);
  coneRot.position.y = 0.024 * s;
  rotor.add(coneRot);
  const eixoR = cilindro(0.008 * s, 0.008 * s, 0.062 * s, 'inox', null, 12);
  eixoR.position.y = 0.042 * s;
  rotor.add(eixoR);
  const porcaR = cilindro(0.016 * s, 0.016 * s, 0.01 * s, 'aluminio', null, 6);
  porcaR.position.y = 0.068 * s;
  rotor.add(porcaR);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const brT = new THREE.Group();
    brT.rotation.y = a;
    rotor.add(brT);
    const alo = new THREE.Group();
    alo.position.set(0, 0.036 * s, 0.052 * s);
    alo.rotation.x = Math.PI / 4;
    brT.add(alo);
    // Camisa oca do tubo + anel amarelo SiMoEns Qae + tubo cônico de centrífuga + líquido + tampa azul
    const camisa = malha(new THREE.CylinderGeometry(0.013 * s, 0.011 * s, 0.042 * s, 14, 1, true), 'plasticoEscuro', 0x0f172a);
    alo.add(camisa);
    const anelAm = malha(new THREE.TorusGeometry(0.014 * s, 0.004 * s, 8, 16), 'pinturaAmarela', 0xeab308);
    anelAm.rotation.x = Math.PI / 2;
    anelAm.position.y = 0.021 * s;
    alo.add(anelAm);
    const tuboC = malha(new THREE.CylinderGeometry(0.0095 * s, 0.005 * s, 0.054 * s, 12, 1, true), 'vidro');
    tuboC.position.y = 0.012 * s;
    alo.add(tuboC);
    const liqT = cilindro(0.0075 * s, 0.0045 * s, 0.028 * s, 'liquido', i % 2 === 0 ? 0xf59e0b : 0x38bdf8, 10);
    liqT.position.y = 0.002 * s;
    alo.add(liqT);
    const tampaT = cilindro(0.011 * s, 0.011 * s, 0.01 * s, 'plasticoAzul', 0x2563eb, 12);
    tampaT.position.y = 0.041 * s;
    alo.add(tampaT);
  }

  // 4) TAMPA ARTICULADA VERDADEIRAMENTE OCA COM FURO CIRCULAR DE VISOR ACRÍLICO TRANSPARENTE!
  const tampaPiv = new THREE.Group();
  tampaPiv.position.set(0, 0.162 * s, -hd);
  chassiG.add(tampaPiv);
  const shpTampa = new THREE.Shape();
  shpTampa.moveTo(-hw + rC, 0);
  shpTampa.lineTo(hw - rC, 0);
  shpTampa.quadraticCurveTo(hw, 0, hw, rC);
  shpTampa.lineTo(hw, D - rC);
  shpTampa.quadraticCurveTo(hw, D, hw - rC, D);
  shpTampa.lineTo(-hw + rC, D);
  shpTampa.quadraticCurveTo(-hw, D, -hw, D - rC);
  shpTampa.lineTo(-hw, rC);
  shpTampa.quadraticCurveTo(-hw, 0, -hw + rC, 0);
  const furoVis = new THREE.Path();
  // Após rotateX(PI/2): shape y -> +world z (distância da dobradiça traseira até o centro da cuba: hd + zCam)
  const zVisLocal = hd + zCam;
  furoVis.absarc(0, zVisLocal, 0.068 * s, 0, TAU, true);
  shpTampa.holes.push(furoVis);
  const geoTampa = new THREE.ExtrudeGeometry(shpTampa, { depth: 0.022 * s, bevelEnabled: true, bevelThickness: 0.003 * s, bevelSize: 0.003 * s, bevelSegments: 2, curveSegments: 24 });
  geoTampa.rotateX(Math.PI / 2);
  const tampaOca = malha(geoTampa, 'plastico', 0xf8fafc);
  tampaOca.position.y = 0.022 * s;
  tampaPiv.add(tampaOca);
  // Guarnição escura + lente acrílica transparente no furo real da tampa + trava cromada frontal
  const aroVis = malha(new THREE.TorusGeometry(0.068 * s, 0.007 * s, 10, 26), 'plasticoEscuro', 0x0f172a);
  aroVis.rotation.x = Math.PI / 2;
  aroVis.position.set(0, 0.014 * s, zVisLocal);
  tampaPiv.add(aroVis);
  const vidroVis = cilindro(0.066 * s, 0.066 * s, 0.006 * s, 'vidro', 0xdbf0ff, 24);
  vidroVis.position.set(0, 0.014 * s, zVisLocal);
  tampaPiv.add(vidroVis);
  const travaT = caixa(0.056 * s, 0.016 * s, 0.014 * s, 'inox');
  travaT.position.set(0, 0.006 * s, D + 0.004 * s);
  tampaPiv.add(travaT);

  // 5) Painel frontal inclinado (estilo SiMoEns Qae com placa azul-clara, LCD marinho e 5 botões individuais!)
  const painelG = new THREE.Group();
  painelG.position.set(0, 0.088 * s, hd + 0.012 * s);
  painelG.rotation.x = -0.52;
  chassiG.add(painelG);
  painelG.add(caixa(W - 0.006 * s, 0.115 * s, 0.028 * s, 'plastico', 0xf8fafc));
  const faceAz = caixa(W - 0.05 * s, 0.088 * s, 0.006 * s, 'plasticoAzul', 0x93c5fd);
  faceAz.position.z = 0.015 * s;
  painelG.add(faceAz);
  let angT = 0, velR = 0, velAtualRpm = getGirando() ? getRpm() : 0;
  const lcd = visorTexto({
    w: 0.145 * s, h: 0.044 * s, px: 260, fundo: '#1e3a8a', cor: '#38bdf8',
    linhas: () => [
      { t: getGirando() ? `${Math.round(velAtualRpm)} RPM` : `SET ${getRpm()} RPM`, big: true, cor: '#7dd3fc' },
      { t: getAberta() ? 'TAMPA ABERTA' : getGirando() ? '● CENTRIFUGANDO' : 'PRONTA', cor: '#e0f2fe' },
    ],
  });
  lcd.position.set(-0.045 * s, 0.018 * s, 0.02 * s);
  painelG.add(lcd);

  const criarBtC = (x, txt, cor) => {
    const bt = botao3d({ w: 0.048 * s, h: 0.01 * s, d: 0.022 * s, texto: txt, fundo: cor });
    bt.rotation.x = Math.PI / 2;
    bt.position.set(x * s, -0.024 * s, 0.02 * s);
    painelG.add(bt);
    return bt;
  };
  const btAbrir = criarBtC(-0.105, 'TAMPA', '#2563eb');
  const btRpmMenos = criarBtC(-0.052, '−RPM', '#1d4ed8');
  const btRpmMais = criarBtC(0.002, '+RPM', '#1d4ed8');
  const btSpin = criarBtC(0.056, 'SPIN', '#ea580c');
  const btFreio = criarBtC(0.11, 'STOP', '#0f766e');

  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;
    const ab = !!getAberta();
    const gir = !!getGirando() && !ab;
    angT += ((ab ? -1.48 : 0) - angT) * Math.min(1, dt * 8.5);
    tampaPiv.rotation.x = angT;
    const alvoRpm = gir ? getRpm() : 0;
    velAtualRpm += (alvoRpm - velAtualRpm) * Math.min(1, dt * 2.8);
    velR = (velAtualRpm / 4000) * 28;
    rotor.rotation.y += velR * dt;
    // Vibração sutil e realista durante aceleração/alta rotação
    const vib = velAtualRpm > 200 ? 0.0005 * s * (velAtualRpm / 4000) : 0;
    chassiG.position.x = vib ? Math.sin(t * 90) * vib : 0;
  });

  detalharLab('centrifuga', g, s, { corpo: chassiG, tampa: tampaPiv });
  g.userData.partes = { tampa: tampaPiv, btAbrir, btRpmMenos, btRpmMais, btSpin, btFreio };
  return g;
}

const PERFIS_GCMS = {
  cachaca: {
    titulo: 'Cachaça Artesanal (Headspace)',
    picos: [
      { rt: 0.14, h: 0.42, w: 0.014, nome: 'Acetaldeído', mz: [[29, 95], [44, 82], [43, 40]] },
      { rt: 0.25, h: 0.68, w: 0.016, nome: 'Acet. Etila', mz: [[43, 100], [61, 32], [70, 22], [88, 18]] },
      { rt: 0.39, h: 0.96, w: 0.022, nome: 'Etanol', mz: [[31, 100], [45, 58], [46, 26], [29, 32]] },
      { rt: 0.57, h: 0.54, w: 0.017, nome: 'Isoamílico', mz: [[55, 100], [70, 64], [42, 76], [43, 52]] },
      { rt: 0.76, h: 0.36, w: 0.015, nome: 'Lactato Et.', mz: [[45, 100], [75, 28], [43, 24]] },
      { rt: 0.89, h: 0.28, w: 0.016, nome: 'β-Feniletanol', mz: [[91, 100], [92, 62], [122, 34], [65, 26]] },
    ],
  },
  vinho: {
    titulo: 'Vinho Tinto (Ésteres & Terpenos)',
    picos: [
      { rt: 0.16, h: 0.35, w: 0.015, nome: 'Acet. Etila', mz: [[43, 100], [61, 30], [88, 16]] },
      { rt: 0.33, h: 0.88, w: 0.02, nome: 'Etanol', mz: [[31, 100], [45, 54], [46, 24]] },
      { rt: 0.51, h: 0.62, w: 0.017, nome: 'Hexanoato Et.', mz: [[88, 100], [99, 55], [43, 62], [60, 44]] },
      { rt: 0.68, h: 0.48, w: 0.016, nome: 'Linalol', mz: [[71, 100], [93, 74], [55, 58], [121, 32]] },
      { rt: 0.84, h: 0.58, w: 0.018, nome: 'β-Feniletanol', mz: [[91, 100], [92, 66], [122, 35]] },
    ],
  },
  cerveja: {
    titulo: 'Cerveja IPA (Lúpulo & Ésteres)',
    picos: [
      { rt: 0.20, h: 0.56, w: 0.016, nome: 'Acet. Isoamila', mz: [[43, 100], [70, 58], [55, 44], [87, 25]] },
      { rt: 0.36, h: 0.80, w: 0.02, nome: 'Etanol', mz: [[31, 100], [45, 55], [46, 25]] },
      { rt: 0.56, h: 0.78, w: 0.016, nome: 'Mirceno', mz: [[93, 100], [41, 88], [69, 76], [136, 18]] },
      { rt: 0.72, h: 0.64, w: 0.016, nome: 'Linalol', mz: [[71, 100], [93, 72], [55, 52], [121, 30]] },
      { rt: 0.87, h: 0.50, w: 0.017, nome: 'Humuleno', mz: [[93, 100], [80, 48], [121, 42], [204, 16]] },
    ],
  },
  gim: {
    titulo: 'Gim Botânico (Zimbro & Cítricos)',
    picos: [
      { rt: 0.24, h: 0.84, w: 0.019, nome: 'Etanol', mz: [[31, 100], [45, 54], [46, 25]] },
      { rt: 0.44, h: 0.94, w: 0.016, nome: 'α-Pineno', mz: [[93, 100], [91, 46], [92, 38], [77, 34], [136, 14]] },
      { rt: 0.60, h: 0.76, w: 0.016, nome: 'Limoneno', mz: [[68, 100], [93, 76], [67, 54], [136, 24]] },
      { rt: 0.74, h: 0.52, w: 0.015, nome: 'Linalol', mz: [[71, 100], [93, 72], [121, 30]] },
      { rt: 0.88, h: 0.42, w: 0.015, nome: 'Eugenol', mz: [[164, 100], [149, 44], [103, 38], [77, 32]] },
    ],
  },
};

/** Cromatógrafo Gasoso acoplado a Espectrômetro de Massas (estilo Shimadzu GCMS-QP2010 Plus + GC-2010 + AOC-20i + Estação PC):
 *  módulo MS com porta circular de vácuo, forno GC abríivel com coluna capilar espiralada e ventoinha, painel keypad+LCD,
 *  torre autoinjetora AOC-20i com microsseringa animada e carrossel de vials, regulador de Hélio com manômetro animado,
 *  torre PC, teclado, mouse e monitor widescreen exibindo cromatograma TIC + espectro de massas m/z em tempo real! */
export function cromatografoGCMS({
  getEnergia = () => true,
  escala = 1,
  getRodando = () => true,
  getPortaForno = () => false,
  getAmostra = () => 'cachaca',
  nome = 'Cromatógrafo GC-MS (Shimadzu QP2010)',
} = {}) {
  const g = grupo(nome);
  const s = escala;

  const yPl = 0.008 * s;
  const hPl = 0.022 * s;
  const yCorpo0 = yPl + hPl; // 0.030 * s (zero faces coplanares entre pés, zócalo e carcaça!)
  const hCorpo = 0.405 * s;
  const yTopo = yCorpo0 + hCorpo; // 0.435 * s
  const dGC = 0.46 * s;

  // Pés de borracha sob o conjunto GC-MS
  for (const px of [-0.69, -0.44, -0.37, 0.06]) for (const pz of [-0.18, 0.18]) {
    const pe = cilindro(0.016 * s, 0.018 * s, yPl, 'borracha', null, 12);
    pe.position.set(px * s, yPl / 2, pz * s);
    g.add(pe);
  }

  // ==================== 1) MÓDULO MS: GCMS-QP2010 Plus (esquerda) ====================
  const xMs = -0.57 * s, wMs = 0.315 * s;
  const plMs = caixa(wMs + 0.004 * s, hPl, dGC, 'inoxEscuro', 0x475569);
  plMs.position.set(xMs, yPl + hPl / 2, 0); g.add(plMs);
  // Lateral esquerda grafite escura característica + 3 LEDs verticais (POWER / VAC / READY)
  const flancoMs = caixa(0.078 * s, hCorpo, dGC, 'plasticoEscuro', 0x334155);
  flancoMs.position.set(-0.688 * s, yCorpo0 + hCorpo / 2, 0); g.add(flancoMs);
  const ledsMs = [];
  for (let i = 0; i < 3; i++) {
    const ld = esfera(0.0045 * s, i === 0 ? 'led' : 'ledOff');
    ld.position.set(-0.688 * s, (0.37 - i * 0.038) * s, dGC / 2 + 0.004 * s);
    g.add(ld);
    ledsMs.push(ld);
  }
  const corpoMs = caixa(0.236 * s, hCorpo, dGC, 'plastico', 0xe5e9ee);
  corpoMs.position.set(-0.531 * s, yCorpo0 + hCorpo / 2, 0); g.add(corpoMs);

  // Porta circular da câmara de alto vácuo do quadrupolo (ícone visual da série QP2010!)
  const cxMs = -0.53 * s, cyMs = 0.295 * s, zFrente = dGC / 2;
  const aroVac = malha(new THREE.TorusGeometry(0.092 * s, 0.007 * s, 10, 32), 'plasticoEscuro', 0x64748b);
  aroVac.position.set(cxMs, cyMs, zFrente + 0.002 * s); g.add(aroVac);
  const portaVac = cilindro(0.086 * s, 0.089 * s, 0.018 * s, 'plastico', 0xf1f5f9, 32);
  portaVac.rotation.x = Math.PI / 2;
  portaVac.position.set(cxMs, cyMs, zFrente + 0.009 * s); g.add(portaVac);
  const aroIntVac = malha(new THREE.TorusGeometry(0.072 * s, 0.003 * s, 8, 28), 'inox');
  aroIntVac.position.set(cxMs, cyMs, zFrente + 0.018 * s); g.add(aroIntVac);
  // Manopla de travamento à direita da porta circular + plaqueta "GCMS-QP2010 Plus" + respiro inferior
  const travaVac = cilindro(0.013 * s, 0.013 * s, 0.018 * s, 'plastico', 0xdbe2ea, 14);
  travaVac.rotation.x = Math.PI / 2;
  travaVac.position.set(cxMs + 0.086 * s, cyMs, zFrente + 0.015 * s); g.add(travaVac);
  const placaMs = visorTexto({
    w: 0.115 * s, h: 0.032 * s, px: 220, fundo: '#cbd5e1', cor: '#0f172a',
    linhas: () => [{ t: 'GCMS-QP2010 Plus', bold: true }, { t: 'SHIMADZU · QUADRUPOLE', cor: '#334155' }],
  });
  placaMs.position.set(cxMs, 0.175 * s, zFrente + 0.005 * s); g.add(placaMs);
  const gradeMs = caixa(0.056 * s, 0.075 * s, 0.012 * s, 'plasticoEscuro', 0x111827);
  gradeMs.position.set(-0.455 * s, 0.118 * s, zFrente + 0.002 * s); g.add(gradeMs);

  // Linha de transferência aquecida (interface GC ↔ MS)
  const transf = cilindro(0.022 * s, 0.022 * s, 0.08 * s, 'inoxEscuro', null, 14);
  transf.rotation.z = Math.PI / 2;
  transf.position.set(-0.405 * s, 0.25 * s, 0.02 * s); g.add(transf);

  // ==================== 2) MÓDULO GC-2010 (forno oco abríivel + coluna capilar + console) ====================
  const xGc = -0.22 * s, wGc = 0.365 * s;
  const plGc = caixa(wGc + 0.14 * s, hPl, dGC, 'inoxEscuro', 0x475569);
  plGc.position.set(-0.15 * s, yPl + hPl / 2, 0); g.add(plGc);

  // Carcaça OCA do forno GC-2010 (fundo, topo, traseira, laterais + interior inox escovado)
  const espF = 0.024 * s;
  const fBot = caixa(wGc, espF, dGC, 'plastico', 0xe5e9ee); fBot.position.set(xGc, yCorpo0 + espF / 2, 0); g.add(fBot);
  const fTop = caixa(wGc, espF, dGC, 'plastico', 0xe5e9ee); fTop.position.set(xGc, yTopo - espF / 2, 0); g.add(fTop);
  const fTr = caixa(wGc, hCorpo - espF * 2, 0.09 * s, 'inoxEscovado'); fTr.position.set(xGc, yCorpo0 + hCorpo / 2, -dGC / 2 + 0.045 * s); g.add(fTr);
  const fEsq = caixa(espF, hCorpo - espF * 2, dGC - 0.02 * s, 'plastico', 0xe5e9ee); fEsq.position.set(xGc - wGc / 2 + espF / 2, yCorpo0 + hCorpo / 2, 0); g.add(fEsq);
  const fDir = caixa(espF, hCorpo - espF * 2, dGC - 0.02 * s, 'plastico', 0xe5e9ee); fDir.position.set(xGc + wGc / 2 - espF / 2, yCorpo0 + hCorpo / 2, 0); g.add(fDir);

  // Interior do forno GC: ventoinha traseira giratória + COLUNA CAPILAR DE 30 m (espiral de sílica fundida/cobre em gaiola inox!)
  const ventForno = new THREE.Group();
  ventForno.position.set(xGc, yCorpo0 + hCorpo / 2, -dGC / 2 + 0.1 * s);
  g.add(ventForno);
  const cuboVf = cilindro(0.02 * s, 0.02 * s, 0.014 * s, 'inoxEscuro', null, 12);
  cuboVf.rotation.x = Math.PI / 2; ventForno.add(cuboVf);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const pa = caixa(0.02 * s, 0.068 * s, 0.005 * s, 'inox');
    pa.position.set(Math.cos(a) * 0.045 * s, Math.sin(a) * 0.045 * s, 0);
    pa.rotation.z = a + Math.PI / 2;
    ventForno.add(pa);
  }
  const colG = new THREE.Group();
  colG.position.set(xGc, yCorpo0 + hCorpo / 2, 0.05 * s);
  g.add(colG);
  for (let k = 0; k < 5; k++) {
    const espira = malha(new THREE.TorusGeometry((0.098 + k * 0.004) * s, 0.0028 * s, 8, 32), 'cobre');
    espira.position.z = (-0.024 + k * 0.012) * s;
    colG.add(espira);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU;
    const supC = cilindro(0.003 * s, 0.003 * s, 0.065 * s, 'inox', null, 8);
    supC.rotation.x = Math.PI / 2;
    supC.position.set(Math.cos(a) * 0.105 * s, Math.sin(a) * 0.105 * s, 0);
    colG.add(supC);
  }

  // Porta articulada do forno GC-2010 (abre para inspecionar a coluna capilar!)
  const portaFornoPiv = new THREE.Group();
  portaFornoPiv.position.set(xGc - wGc / 2 + 0.004 * s, yCorpo0 + hCorpo / 2, zFrente - 0.01 * s);
  g.add(portaFornoPiv);
  const folhaForno = caixa(wGc - 0.008 * s, hCorpo - 0.008 * s, 0.022 * s, 'plastico', 0xeef2f6);
  folhaForno.position.set((wGc - 0.008 * s) / 2, 0, 0.011 * s);
  portaFornoPiv.add(folhaForno);
  const pegForno = caixa(0.058 * s, 0.022 * s, 0.012 * s, 'plasticoEscuro', 0x475569);
  pegForno.position.set(wGc - 0.052 * s, -hCorpo / 2 + 0.024 * s, 0.024 * s);
  portaFornoPiv.add(pegForno);
  const badgeGc = visorTexto({
    w: 0.125 * s, h: 0.028 * s, px: 240, fundo: '#dbe2ea', cor: '#0f172a',
    linhas: () => [{ t: 'GC-2010  SHIMADZU', bold: true }],
  });
  badgeGc.position.set(0.105 * s, hCorpo / 2 - 0.058 * s, 0.0235 * s);
  portaFornoPiv.add(badgeGc);

  // Console direito do GC-2010 (teclas START / STOP / FORNO, display LCD de rampa e teclado numérico!)
  const xCon = 0.032 * s, wCon = 0.134 * s;
  const corpoCon = caixa(wCon, hCorpo, dGC, 'plastico', 0xe8ecf0);
  corpoCon.position.set(xCon, yCorpo0 + hCorpo / 2, 0); g.add(corpoCon);
  const criarBtGc = (dx, txt, cor) => {
    const bt = botao3d({ w: 0.036 * s, h: 0.01 * s, d: 0.022 * s, texto: txt, fundo: cor });
    bt.rotation.x = Math.PI / 2;
    bt.position.set(xCon + dx * s, yTopo - 0.028 * s, zFrente + 0.005 * s);
    g.add(bt);
    return bt;
  };
  const btStart = criarBtGc(-0.042, 'START', '#16a34a');
  const btStop = criarBtGc(0.0, 'STOP', '#e11d48');
  const btForno = criarBtGc(0.042, 'FORNO', '#475569');

  const moldLcdGc = caixa(0.112 * s, 0.122 * s, 0.012 * s, 'plasticoEscuro', 0x1e293b);
  moldLcdGc.position.set(xCon, 0.305 * s, zFrente + 0.003 * s); g.add(moldLcdGc);

  let progRun = 0.35;
  let tempForno = 45;
  const lcdGc = visorTexto({
    w: 0.102 * s, h: 0.11 * s, px: 280, fundo: '#0b1e2b', cor: '#7dd3fc',
    linhas: () => {
      if (!getEnergia()) return ['SEM ENERGIA'];
      const run = !!getRodando();
      const rtMin = (progRun * 14.5).toFixed(2);
      return [
        { t: run ? '● ANALYZING' : 'READY · STANDBY', cor: run ? '#4ade80' : '#fbbf24', bold: true },
        { t: `OVEN ${tempForno.toFixed(0)} °C`, big: true, cor: '#f8fafc' },
        { t: `He 1.20 mL/min`, cor: '#bae6fd' },
        { t: `RT ${rtMin} min`, cor: '#a7f3d0' },
      ];
    },
  });
  lcdGc.position.set(xCon, 0.305 * s, zFrente + 0.0105 * s); g.add(lcdGc);

  // Matriz tátil do teclado numérico abaixo do visor
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
    const key = caixa(0.017 * s, 0.012 * s, 0.008 * s, 'plastico', r === 0 ? 0xcbd5e1 : 0xdbe2ea);
    key.position.set(xCon + (-0.036 + c * 0.024) * s, (0.212 - r * 0.024) * s, zFrente + 0.004 * s);
    g.add(key);
  }

  // ==================== 3) TORRE AUTOINJETORA AOC-20i (sobre o GC-2010) + MICROSSERINGA ANIMADA! ====================
  const aocG = new THREE.Group();
  aocG.position.set(-0.295 * s, yTopo, 0.02 * s);
  g.add(aocG);
  const wAoc = 0.12 * s, hAoc = 0.345 * s, dAoc = 0.135 * s;
  // Base de fixação + trilho horizontal do porta-vials (6 vials âmbar/transparentes 2 mL!)
  const trilhoV = caixa(0.24 * s, 0.022 * s, 0.065 * s, 'plasticoEscuro', 0x1e293b);
  trilhoV.position.set(0.02 * s, 0.012 * s, 0.03 * s); aocG.add(trilhoV);
  for (let i = 0; i < 6; i++) {
    const vx = (-0.075 + i * 0.036) * s;
    const vCor = i < 4 ? 0x92400e : 0xe0f2fe;
    const vl = cilindro(0.009 * s, 0.009 * s, 0.034 * s, 'vidro', vCor, 12);
    vl.position.set(vx, 0.038 * s, 0.034 * s); aocG.add(vl);
    const cp = cilindro(0.0075 * s, 0.0075 * s, 0.008 * s, i < 4 ? 'inox' : 'plasticoAzul', i < 4 ? null : 0x0284c7, 12);
    cp.position.set(vx, 0.058 * s, 0.034 * s); aocG.add(cp);
  }
  // Torre vertical AOC-20i com faixa de botões à esquerda e janela escura central da microsseringa
  const corpoAoc = caixa(wAoc, hAoc, dAoc, 'plastico', 0xeef2f6);
  corpoAoc.position.set(0, hAoc / 2 + 0.018 * s, -0.01 * s); aocG.add(corpoAoc);
  const badgeAoc = visorTexto({
    w: 0.095 * s, h: 0.032 * s, px: 190, fundo: '#eef2f6', cor: '#0f172a',
    linhas: () => [{ t: 'AOC-20i', bold: true }, { t: 'AUTO INJECTOR', cor: '#475569' }],
  });
  badgeAoc.position.set(0, hAoc - 0.012 * s, dAoc / 2 - 0.008 * s); aocG.add(badgeAoc);
  const baiaSer = caixa(0.044 * s, 0.195 * s, 0.016 * s, 'plasticoEscuro', 0x0f172a);
  baiaSer.position.set(0.016 * s, 0.19 * s, dAoc / 2 - 0.014 * s); aocG.add(baiaSer);
  // Painel mini de LEDs/teclas à esquerda da janela da torre
  for (let i = 0; i < 6; i++) {
    const bA = caixa(0.022 * s, 0.01 * s, 0.006 * s, 'plastico', i === 0 ? 0xdc2626 : 0xcbd5e1);
    bA.position.set(-0.036 * s, (0.24 - i * 0.024) * s, dAoc / 2 - 0.008 * s); aocG.add(bA);
  }
  // Microsseringa 10 µL animada dentro da baia frontal (desce, aspira, injeta no septo!)
  const seringaG = new THREE.Group();
  seringaG.position.set(0.016 * s, 0.19 * s, dAoc / 2 - 0.002 * s);
  aocG.add(seringaG);
  const carroSer = caixa(0.036 * s, 0.024 * s, 0.014 * s, 'inox');
  carroSer.position.y = 0.032 * s; seringaG.add(carroSer);
  const corpoSer = cilindro(0.0042 * s, 0.0042 * s, 0.068 * s, 'vidro', 0xe0f2fe, 12);
  seringaG.add(corpoSer);
  const agulhaSer = cilindro(0.0012 * s, 0.0012 * s, 0.056 * s, 'inox', null, 8);
  agulhaSer.position.y = -0.06 * s; seringaG.add(agulhaSer);
  const emboloSer = cilindro(0.0022 * s, 0.0022 * s, 0.052 * s, 'inoxEscuro', null, 8);
  emboloSer.position.y = 0.045 * s; seringaG.add(emboloSer);

  // ==================== 4) REGULADOR DE GÁS DE ARRASTE (He) + MANÔMETRO ANIMADO ====================
  const regG = new THREE.Group();
  regG.position.set(0.145 * s, 0.34 * s, -0.14 * s);
  g.add(regG);
  regG.add(caixa(0.055 * s, 0.095 * s, 0.055 * s, 'aluminio'));
  const knobReg = cilindro(0.022 * s, 0.022 * s, 0.026 * s, 'plasticoVermelho', 0xdc2626, 14);
  knobReg.rotation.x = Math.PI / 2; knobReg.position.set(0, -0.01 * s, 0.038 * s); regG.add(knobReg);
  const manHe = manometro({
    get: () => (getRodando() ? 4.2 : 1.8),
    min: 0, max: 6, unidade: 'bar', titulo: 'He GÁS', raio: 0.034 * s,
  });
  manHe.position.set(0, 0.072 * s, 0.012 * s);
  regG.add(manHe);
  // Tubo capilar espiralado levando o Hélio ao GC-2010
  g.add(tubo([
    V(0.145 * s, 0.29 * s, -0.14 * s),
    V(0.11 * s, 0.24 * s, -0.22 * s),
    V(0.04 * s, 0.26 * s, -0.23 * s),
  ], { raio: 0.004 * s, chave: 'inox', flanges: false }));

  // ==================== 5) ESTAÇÃO PC WORKSTATION (Torre Slim + Monitor Cromatograma Ao Vivo + Teclado + Mouse) ====================
  // Torre desktop preta slim (Lenovo style)
  const pcG = new THREE.Group();
  pcG.position.set(0.245 * s, 0, -0.01 * s);
  g.add(pcG);
  const torrePc = caixa(0.105 * s, 0.35 * s, 0.36 * s, 'plasticoEscuro', 0x111827);
  torrePc.position.y = 0.175 * s; pcG.add(torrePc);
  const frisoPc = caixa(0.092 * s, 0.008 * s, 0.006 * s, 'inoxEscuro');
  frisoPc.position.set(0, 0.295 * s, 0.181 * s); pcG.add(frisoPc);
  const dvdSlot = caixa(0.082 * s, 0.024 * s, 0.006 * s, 'plasticoEscuro', 0x1f2937);
  dvdSlot.position.set(0, 0.26 * s, 0.181 * s); pcG.add(dvdSlot);
  const ledPc = esfera(0.0048 * s, 'led');
  ledPc.position.set(0.032 * s, 0.326 * s, 0.182 * s); pcG.add(ledPc);

  // Monitor widescreen preto com TELA DE CROMATOGRAMA TIC + ESPECTRO DE MASSAS (m/z) AO VIVO!
  const monG = new THREE.Group();
  monG.position.set(0.56 * s, 0, -0.05 * s);
  g.add(monG);
  const baseMon = caixa(0.19 * s, 0.014 * s, 0.15 * s, 'plasticoEscuro', 0x111827);
  baseMon.position.y = 0.007 * s; monG.add(baseMon);
  const hasteMon = caixa(0.042 * s, 0.12 * s, 0.024 * s, 'plasticoEscuro', 0x1f2937);
  hasteMon.position.set(0, 0.068 * s, -0.02 * s); monG.add(hasteMon);
  const moldMon = caixa(0.415 * s, 0.262 * s, 0.024 * s, 'plasticoEscuro', 0x0f172a);
  moldMon.position.set(0, 0.228 * s, 0); monG.add(moldMon);

  let cvMon = null, ctxMon = null, texMon = null;
  if (typeof document !== 'undefined') {
    cvMon = document.createElement('canvas');
    cvMon.width = 512;
    cvMon.height = 320;
    ctxMon = cvMon.getContext('2d');
    texMon = new THREE.CanvasTexture(cvMon);
    texMon.colorSpace = THREE.SRGBColorSpace;
    const telaMon = new THREE.Mesh(
      new THREE.PlaneGeometry(0.388 * s, 0.236 * s),
      new THREE.MeshBasicMaterial({ map: texMon }),
    );
    telaMon.position.set(0, 0.228 * s, 0.013 * s);
    monG.add(telaMon);
  }

  // Teclado preto de perfil baixo + mouse óptico
  const tecG = new THREE.Group();
  tecG.position.set(0.54 * s, 0.01 * s, 0.155 * s);
  tecG.rotation.x = 0.08;
  g.add(tecG);
  tecG.add(caixa(0.35 * s, 0.012 * s, 0.115 * s, 'plasticoEscuro', 0x111827));
  const teclas = caixa(0.33 * s, 0.006 * s, 0.092 * s, 'plasticoEscuro', 0x1f2937);
  teclas.position.y = 0.007 * s; tecG.add(teclas);
  const mouse = esfera(0.028 * s, 'plasticoEscuro', 0x111827);
  mouse.scale.set(0.78, 0.48, 1.25);
  mouse.position.set(0.76 * s, 0.011 * s, 0.155 * s); g.add(mouse);

  // Função que desenha em tempo real o cromatograma TIC + espectro de massas (estilo Shimadzu GCMSsolution!)
  const desenharMonitorGCMS = (prog, perfilKey, run) => {
    if (!ctxMon || !texMon) return;
    const W = 512, H = 320;
    const perf = PERFIS_GCMS[perfilKey] || PERFIS_GCMS.cachaca;

    // Interface clássica GCMSsolution
    ctxMon.fillStyle = '#dbe4ef';
    ctxMon.fillRect(0, 0, W, H);
    ctxMon.fillStyle = '#1e3a8a';
    ctxMon.fillRect(0, 0, W, 24);
    ctxMon.fillStyle = '#ffffff';
    ctxMon.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
    ctxMon.textAlign = 'left';
    ctxMon.fillText(`GCMSsolution Real-Time · ${perf.titulo}`, 10, 16);
    ctxMon.fillStyle = run ? '#4ade80' : '#fbbf24';
    ctxMon.textAlign = 'right';
    ctxMon.fillText(run ? `● RUN  RT ${(prog * 14.5).toFixed(2)} min` : '⏸ STANDBY', W - 10, 16);

    // Barra lateral de ferramentas
    ctxMon.fillStyle = '#cbd5e1';
    ctxMon.fillRect(0, 24, 34, H - 24);
    for (let i = 0; i < 6; i++) {
      ctxMon.fillStyle = i === 0 ? '#2563eb' : '#64748b';
      ctxMon.fillRect(7, 36 + i * 28, 20, 18);
    }

    // Painel superior: Cromatograma TIC (fundo creme-esverdeado fiel à foto do Shimadzu!)
    const gx = 46, gy = 34, gw = W - 58, gh = 148;
    ctxMon.fillStyle = '#f3f7df';
    ctxMon.fillRect(gx, gy, gw, gh);
    ctxMon.strokeStyle = '#94a3b8';
    ctxMon.lineWidth = 1;
    ctxMon.strokeRect(gx, gy, gw, gh);
    // Grade suave
    ctxMon.strokeStyle = 'rgba(100,116,139,0.22)';
    for (let i = 1; i < 6; i++) {
      const xx = gx + (i / 6) * gw;
      ctxMon.beginPath(); ctxMon.moveTo(xx, gy); ctxMon.lineTo(xx, gy + gh); ctxMon.stroke();
    }
    for (let j = 1; j < 4; j++) {
      const yy = gy + (j / 4) * gh;
      ctxMon.beginPath(); ctxMon.moveTo(gx, yy); ctxMon.lineTo(gx + gw, yy); ctxMon.stroke();
    }

    // Traço TIC contínuo até `prog` com picos gaussianos nítidos!
    const yBase = gy + gh - 14;
    const hMax = gh - 34;
    const xFim = gx + prog * gw;
    ctxMon.strokeStyle = '#0f172a';
    ctxMon.lineWidth = 1.8;
    ctxMon.beginPath();
    let picoAtivo = null;
    for (let px = 0; px <= Math.max(2, Math.round(prog * gw)); px += 2) {
      const u = px / gw;
      let val = 0.015 + Math.sin(px * 0.45) * 0.004;
      for (const pk of perf.picos) {
        const z = (u - pk.rt) / pk.w;
        const gVal = pk.h * Math.exp(-0.5 * z * z);
        val += gVal;
      }
      const py = yBase - Math.min(1, val) * hMax;
      if (px === 0) ctxMon.moveTo(gx + px, py);
      else ctxMon.lineTo(gx + px, py);
    }
    ctxMon.stroke();

    // Linha de varredura azul atual + rótulos dos picos já eluídos!
    ctxMon.strokeStyle = '#dc2626';
    ctxMon.lineWidth = 1.2;
    ctxMon.beginPath(); ctxMon.moveTo(xFim, gy); ctxMon.lineTo(xFim, gy + gh); ctxMon.stroke();

    ctxMon.font = 'bold 10px "Segoe UI", system-ui, sans-serif';
    ctxMon.textAlign = 'center';
    for (const pk of perf.picos) {
      if (Math.abs(prog - pk.rt) < 0.065) picoAtivo = pk;
      if (prog >= pk.rt) {
        const px = gx + pk.rt * gw;
        const py = yBase - pk.h * hMax;
        ctxMon.fillStyle = '#0369a1';
        ctxMon.fillText(pk.nome, Math.min(gx + gw - 34, Math.max(gx + 34, px)), Math.max(gy + 12, py - 5));
      }
    }
    if (!picoAtivo) {
      for (const pk of perf.picos) if (prog >= pk.rt) picoAtivo = pk;
    }

    // Painel inferior: Espectro de Massas (m/z) do pico ativo no detector quadrupolo!
    const my = 194, mh = 112;
    ctxMon.fillStyle = '#ffffff';
    ctxMon.fillRect(gx, my, gw, mh);
    ctxMon.strokeStyle = '#94a3b8';
    ctxMon.strokeRect(gx, my, gw, mh);
    ctxMon.fillStyle = '#1e293b';
    ctxMon.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
    ctxMon.textAlign = 'left';
    ctxMon.fillText(
      picoAtivo ? `MS Spectrum (EI 70 eV) · ${picoAtivo.nome} (RT ${(picoAtivo.rt * 14.5).toFixed(2)} min)` : 'MS Spectrum (EI 70 eV) · Aguardando eluição…',
      gx + 8, my + 16,
    );
    const yMsBase = my + mh - 18;
    ctxMon.strokeStyle = '#64748b';
    ctxMon.beginPath(); ctxMon.moveTo(gx + 10, yMsBase); ctxMon.lineTo(gx + gw - 10, yMsBase); ctxMon.stroke();
    if (picoAtivo) {
      for (const [mz, inten] of picoAtivo.mz) {
        const mx = gx + 18 + (Math.min(210, mz) / 210) * (gw - 40);
        const bh = (inten / 100) * (mh - 46);
        ctxMon.strokeStyle = '#dc2626';
        ctxMon.lineWidth = 3;
        ctxMon.beginPath(); ctxMon.moveTo(mx, yMsBase); ctxMon.lineTo(mx, yMsBase - bh); ctxMon.stroke();
        ctxMon.fillStyle = '#0f172a';
        ctxMon.font = 'bold 10px monospace';
        ctxMon.textAlign = 'center';
        ctxMon.fillText(`${mz}`, mx, yMsBase - bh - 4);
      }
    }
    ctxMon.fillStyle = '#475569';
    ctxMon.font = '10px monospace';
    ctxMon.textAlign = 'right';
    ctxMon.fillText('m/z', gx + gw - 8, my + mh - 5);

    texMon.needsUpdate = true;
  };

  let angForno = 0;
  let lastDraw = -1;
  let ultimoMonitor = '';

  aoAtualizar(g, (anim) => {
    const dt = Math.min(0.06, anim?.dt ?? 0.016);
    const t = anim?.t ?? 0;
    const run = !!getRodando();
    const ab = !!getPortaForno();

    // Porta do forno GC-2010 abre suavemente revelando a coluna capilar!
    angForno += ((ab ? -1.42 : 0) - angForno) * Math.min(1, dt * 7);
    portaFornoPiv.rotation.y = angForno;

    // Ventoinha interna gira durante a análise
    if (getEnergia() && (run || tempForno > 60)) ventForno.rotation.z -= dt * (run ? 18 : 6);

    // Progresso da corrida cromatográfica + rampa do forno (45 → 235 °C)
    if (run) {
      if (anim?.frameFixo != null) {
        progRun = (t * 0.08) % 1;
      } else {
        progRun += dt * 0.055;
        if (progRun > 1.06) progRun = 0.02;
      }
      const pCl = Math.min(1, progRun);
      tempForno = 45 + pCl * 190;
    } else {
      tempForno += (45 - tempForno) * Math.min(1, dt * 1.5);
    }

    // Sequência animada da microsseringa AOC-20i no início da corrida (desce ao vial, aspira, injeta no septo!)
    const injPhase = run ? Math.min(1, progRun / 0.14) : 0;
    if (run && progRun < 0.14) {
      const plunge = Math.sin(injPhase * Math.PI);
      seringaG.position.y = (0.19 - plunge * 0.085) * s;
      emboloSer.position.y = (0.045 + Math.sin(injPhase * Math.PI * 2) * 0.016) * s;
    } else {
      seringaG.position.y += (0.19 * s - seringaG.position.y) * Math.min(1, dt * 8);
      emboloSer.position.y += (0.045 * s - emboloSer.position.y) * Math.min(1, dt * 8);
    }

    // LEDs do MS (POWER verde, VACUUM verde, READY piscando verde durante análise)
    const kVac = getEnergia() ? 'led' : 'ledOff';
    const kRdy = run && Math.floor(t * 3) % 2 !== 0 ? 'ledAmarelo' : kVac;
    if (ledsMs[0].userData.matKey !== kVac) { ledsMs[0].material = material(kVac); ledsMs[0].userData.matKey = kVac; }
    if (ledsMs[1].userData.matKey !== kVac) { ledsMs[1].material = material(kVac); ledsMs[1].userData.matKey = kVac; }
    if (ledsMs[2].userData.matKey !== kRdy) { ledsMs[2].material = material(kRdy); ledsMs[2].userData.matKey = kRdy; }

    // Atualiza tela do monitor PC em ~15 fps suaves (zero gargalo de GPU!)
    if (Math.abs(t - lastDraw) > 0.07 || anim?.frameFixo != null) {
      lastDraw = t;
      const amostra = getAmostra();
      const monitor = `${getEnergia()}:${run}:${amostra}`;
      if (monitor !== ultimoMonitor || run) {
        ultimoMonitor = monitor;
        if (getEnergia()) desenharMonitorGCMS(Math.min(1, progRun), amostra, run);
        else if (ctxMon && texMon) {
          ctxMon.fillStyle = '#101820';
          ctxMon.fillRect(0, 0, ctxMon.canvas.width, ctxMon.canvas.height);
          texMon.needsUpdate = true;
        }
      }
    }
  });

  detalharLab('gcms', g, s, { forno: portaFornoPiv, teclado: tecG, torrePc: pcG });
  g.userData.partes = { btStart, btStop, btForno, portaForno: portaFornoPiv, monitor: monG, aoc: aocG };
  return g;
}
