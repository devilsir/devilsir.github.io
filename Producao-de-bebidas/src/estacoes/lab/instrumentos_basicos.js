// Instrumentos básicos 3D da bancada totalmente interativos:
// 1) Refratômetro óptico (tampa, prisma, pipeta Pasteur, água, papel, parafuso zero, escala, ocular),
// 2) pHmetro de bancada (teclas ON/CAL/LER/+10s, LEDs pH7/pH4, 4 béqueres, braço articulado, pisseta com jato),
// 3) Estação de titulação / Bureta (NaOH, 3 pipetas 5/10/25 mL, branco, fenolftaleína animada, torneira clique/segurar, menisco),
// 4) Densímetro / Babo / Alcoômetro (rack com 3 fusos + termômetro, proveta, empuxo animado),
// 5) Teste do Iodo (conta-gotas animado) e Afrômetro de CO2 (agitação 3D da garrafa, base fria com gelo, manômetro).
import * as THREE from '../../../vendor/three.module.js';
import { grupo, aoAtualizar, clicavel, interativo, botao3d, caixa, cilindro, esfera, torno, rotulo, visorTexto, manometro, bolhas, redemoinho, V } from '../../render/kit.js';
import { material, malha } from '../../render/temas.js';
import { placaComFuros } from './bancada.js';
import { corLiquido } from '../../sim/cores.js';
import { testeIodo, testeCO2 } from '../../sim/instruments.js';
import { bequer, erlenmeyer, proveta, buretaVidro, pipeta, vidroRelogio, pisseta, suporteUniversal, chapaAgitadora, phmetroBancada, refratometroBancada } from '../vidrarias.js';
import { frascoReagenteLiquido } from '../reagentes.js';

export const PERFIL_ERLEN = [[0.0, 0], [0.16, 0], [0.16, 0.02], [0.05, 0.22], [0.045, 0.3], [0.05, 0.31]];
export const PERFIL_BALAO = [[0.0, 0], [0.06, 0.005], [0.12, 0.06], [0.13, 0.12], [0.1, 0.19], [0.03, 0.23], [0.03, 0.36]];

const worldPos = (obj, dy = 0) => {
  const v = new THREE.Vector3();
  obj.getWorldPosition(v);
  v.y += dy;
  return v;
};

/** Cria fuso de vidro soprado realista (densímetro / Babo / alcoômetro) em formato de gota contínua,
 *  com chumbo de lastro, cera colorida, câmara flutuadora e haste fina graduada (zero cara de tubo de ensaio!). */
function fusoDensimetro({ corLacre = 0x1d58c8, escala = 1, label = 'ρ' } = {}) {
  const g = new THREE.Group();
  const s = escala;
  // Perfil contínuo em vidro soprado: ponta de chumbo → cintura → câmara fusiforme → ombro suave → haste capilar selada!
  const perfil = [
    [0, 0],
    [0.0075 * s, 0.004 * s],
    [0.0095 * s, 0.015 * s],
    [0.007 * s, 0.028 * s],
    [0.0135 * s, 0.055 * s],
    [0.014 * s, 0.095 * s],
    [0.011 * s, 0.125 * s],
    [0.0042 * s, 0.142 * s],
    [0.004 * s, 0.288 * s],
    [0, 0.294 * s],
  ];
  g.add(torno(perfil, 'vidro', null, 24));
  // Chumbinho de lastro metálico no fundo + lacre colorido de cera
  const chumbo = esfera(0.0078 * s, 'ferro', 0x1f242b);
  chumbo.scale.set(1, 1.25, 1);
  chumbo.position.y = 0.011 * s;
  g.add(chumbo);
  const cera = cilindro(0.0085 * s, 0.007 * s, 0.016 * s, 'plastico', corLacre, 14);
  cera.position.y = 0.026 * s;
  g.add(cera);
  // Tira graduada interna de papel branco com marcações finas impressas dentro da haste fina
  let matEscala = material('papel', undefined, 0xfdfbf4);
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 96; c.height = 384;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fdfbf4';
    ctx.fillRect(0, 0, 96, 384);
    ctx.fillStyle = '#0f172a';
    for (let i = 0; i < 32; i++) {
      const y = 24 + i * 10.5;
      const major = i % 5 === 0;
      ctx.fillRect(16, y, major ? 44 : 24, major ? 3 : 1.5);
    }
    ctx.fillStyle = `#${corLacre.toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 356, 96, 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 48, 376);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    matEscala = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
  }
  const escalaPap = new THREE.Mesh(new THREE.CylinderGeometry(0.0029 * s, 0.0029 * s, 0.132 * s, 12), matEscala);
  escalaPap.position.y = 0.214 * s;
  g.add(escalaPap);
  return g;
}

/** 1) Estação de Refratometria: Refratômetro Óptico Portátil refinado (ZERO peças flutuando, cano contínuo, prisma chanfrado
 *  com dobradiça real e ocular oca) + Refratômetro Digital de Bancada (Anton Paar Abbemat 3201) + Pipeta Pasteur e Água zero! */
export function montarRefratometro(app, yb, lab3d) {
  const I = app.inst;
  const rf = grupo('Refratômetro', 'inst:refrat');
  rf.position.set(-1.92, yb, -0.7);
  const amostraRefrat = () => {
    const segurando = lab3d.st.segurando;
    return segurando?.tipo === 'amostra'
      ? app.amostras?.find((amostra) => amostra.id === segurando.amostraId)
      : app.lab?.amostra();
  };

  // --- A) REFRATÔMETRO ÓPTICO PORTÁTIL (coaxial contínuo sem nenhuma peça solta ou flutuando!) ---
  const portG = new THREE.Group();
  portG.position.set(-0.08, 0, 0.03);
  rf.add(portG);

  // Berço emborrachado com 2 selas em U (ExtrudeGeometry) que abraçam exatamente o corpo cilíndrico!
  const berco = caixa(0.23, 0.011, 0.086, 'plasticoEscuro', 0x1e293b);
  berco.position.set(0.01, 0.0055, 0);
  portG.add(berco);
  for (const bx of [-0.065, 0.082]) {
    const shpSela = new THREE.Shape();
    shpSela.moveTo(-0.034, 0.011);
    shpSela.lineTo(0.034, 0.011);
    shpSela.lineTo(0.034, 0.044);
    shpSela.absarc(0, 0.048, 0.0275, 0, Math.PI, true);
    shpSela.lineTo(-0.034, 0.044);
    shpSela.closePath();
    const geoSela = new THREE.ExtrudeGeometry(shpSela, { depth: 0.016, bevelEnabled: false, curveSegments: 18 });
    geoSela.rotateY(Math.PI / 2);
    const sela = malha(geoSela, 'borracha');
    sela.position.x = bx - 0.008;
    portG.add(sela);
  }

  // Eixo/tubo metálico interno CONTÍNUO (x = -0.145 .. +0.168) garantindo ZERO espaço ou peça desconectada mesmo ao focar!
  const nucleoTubo = cilindro(0.0215, 0.0235, 0.312, 'aluminio', null, 24);
  nucleoTubo.rotation.z = Math.PI / 2;
  nucleoTubo.position.set(0.011, 0.048, 0);
  portG.add(nucleoTubo);

  // Punho emborrachado ergonômico verde-esmeralda/preto (estilo VEE GEE BX-1 da referência!) com 8 anéis antiderrapantes
  const punho = cilindro(0.0262, 0.0276, 0.148, 'plastico', 0x0f766e, 26);
  punho.rotation.z = Math.PI / 2;
  punho.position.set(0.048, 0.048, 0);
  portG.add(punho);
  for (let i = 0; i < 8; i++) {
    const rAn = malha(new THREE.TorusGeometry(0.0274, 0.0018, 6, 22), 'borracha', 0x0d4f49);
    rAn.rotation.y = Math.PI / 2;
    rAn.position.set(-0.014 + i * 0.018, 0.048, 0);
    portG.add(rAn);
  }
  for (const ax of [-0.028, 0.123]) {
    const colA = cilindro(0.0282, 0.0282, 0.009, 'inox', null, 24);
    colA.rotation.z = Math.PI / 2;
    colA.position.set(ax, 0.048, 0);
    portG.add(colA);
  }
  // Corpo dianteiro em alumínio escovado + colar recartilhado grosso (igual à foto VEE GEE BX-1!)
  const tuboInox = cilindro(0.0245, 0.0265, 0.098, 'inoxEscovado', null, 24);
  tuboInox.rotation.z = Math.PI / 2;
  tuboInox.position.set(-0.078, 0.048, 0);
  portG.add(tuboInox);
  const colarRec = cilindro(0.0288, 0.0288, 0.022, 'aluminio', null, 24);
  colarRec.rotation.z = Math.PI / 2;
  colarRec.position.set(-0.112, 0.048, 0);
  portG.add(colarRec);
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    const rib = caixa(0.02, 0.0024, 0.0024, 'inoxEscuro');
    rib.position.set(-0.112, 0.048 + Math.cos(a) * 0.029, Math.sin(a) * 0.029);
    portG.add(rib);
  }

  // Botão de troca de escala ancorado firmemente na frente do berço (ZERO botão flutuando sobre o punho!)
  const escalaBt = botao3d({ w: 0.068, h: 0.01, d: 0.024, texto: 'ESCALA', fundo: '#0f766e' });
  escalaBt.position.set(0.01, 0.012, 0.032);
  portG.add(escalaBt);
  interativo(escalaBt, {
    id: 'refrat:escala',
    instr: 'refrat',
    titulo: () => `Escala ${I.refrat.escala[0]}–${I.refrat.escala[1]} °Brix`,
    dica: () => 'Clique para alternar escala (0–32 ↔ 28–62 °Brix)',
    acao: () => {
      lab3d.pressionarBotao(escalaBt, 'y', -0.004);
      app.lab?.executar3D(() => I.refrat.trocarEscala(), 'refrat');
    },
  });

  // Parafuso de calibração (latão) alojado em torre usinada SOLIDAMENTE conectada ao topo de tuboInox!
  const calG = new THREE.Group();
  calG.position.set(-0.066, 0.071, 0);
  portG.add(calG);
  const baseTorreCal = cilindro(0.0135, 0.0155, 0.012, 'borracha', 0x111827, 16);
  baseTorreCal.position.y = -0.002;
  calG.add(baseTorreCal);
  const bossaCal = malha(new THREE.TorusGeometry(0.0125, 0.0032, 10, 18), 'borracha');
  bossaCal.rotation.x = Math.PI / 2;
  bossaCal.position.y = 0.004;
  calG.add(bossaCal);
  const parafCal = new THREE.Group();
  calG.add(parafCal);
  const cal = cilindro(0.009, 0.009, 0.01, 'latao', null, 14);
  cal.position.y = 0.004;
  parafCal.add(cal);
  const fenda = caixa(0.013, 0.0025, 0.0024, 'ferro');
  fenda.position.y = 0.0095;
  parafCal.add(fenda);
  const chavinha = new THREE.Group();
  const hasteCh = cilindro(0.0025, 0.0025, 0.07, 'inox', null, 8); hasteCh.position.y = 0.045; chavinha.add(hasteCh);
  const caboCh = cilindro(0.007, 0.006, 0.04, 'plasticoVermelho', 0xd97706, 10); caboCh.position.y = 0.095; chavinha.add(caboCh);
  chavinha.visible = false;
  chavinha.userData.ignorarRaio = true;
  calG.add(chavinha);

  interativo(calG, {
    id: 'refrat:zero',
    instr: 'refrat',
    titulo: () => 'Parafuso de calibração (zero)',
    dica: () => {
      const r = I.refrat;
      if (r.prisma.conteudo !== 'agua' || r.tampaAberta) return 'Pingue água destilada e feche a tampa para calibrar o zero';
      return `Offset atual: ${r.offset >= 0 ? '+' : ''}${r.offset.toFixed(1)} °Brix · Clique para ajustar ao 0,0 (botão dir. inverte)`;
    },
    acao: (ev) => {
      const r = I.refrat;
      if (r.prisma.conteudo !== 'agua' || r.tampaAberta) {
        lab3d.som.tocar('erro');
        app.lab?.avisar('Para ajustar o zero, pingue água destilada no prisma e feche a tampa.');
        return;
      }
      const dir = ev?.button === 2 ? 0.2 : r.offset >= 0 ? -0.2 : 0.2;
      lab3d.st.refratChaveT = 0.45;
      lab3d.som.tocar('clique');
      app.lab?.executar3D(() => r.executar('zero', dir), 'refrat');
    },
  });

  // BICO DO PRISMA ESCULPIDO CONTÍNUO (ExtrudeGeometry saindo diretamente de colarRec sem nenhum vão!)
  const prismaG = new THREE.Group();
  portG.add(prismaG);
  const angPrisma = 0.24;
  const shpBico = new THREE.Shape();
  shpBico.moveTo(-0.118, 0.024);
  shpBico.lineTo(-0.118, 0.072);
  shpBico.lineTo(-0.128, 0.073);
  shpBico.lineTo(-0.222, 0.050);
  shpBico.lineTo(-0.226, 0.044);
  shpBico.lineTo(-0.218, 0.030);
  shpBico.closePath();
  const geoBico = new THREE.ExtrudeGeometry(shpBico, { depth: 0.048, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.002, bevelSegments: 2 });
  const bicoPrisma = malha(geoBico, 'inox');
  bicoPrisma.position.z = -0.024;
  prismaG.add(bicoPrisma);

  // Prisma óptico azul-cobalto embutido rente na face chanfrada superior do bico!
  const prismaFaceG = new THREE.Group();
  prismaFaceG.position.set(-0.176, 0.0625, 0);
  prismaFaceG.rotation.z = angPrisma;
  prismaG.add(prismaFaceG);
  const prismaFundo = caixa(0.076, 0.005, 0.038, 'plasticoAzul', 0x1d70d8);
  prismaFaceG.add(prismaFundo);
  const prismaVidro = caixa(0.078, 0.004, 0.04, 'vidro');
  prismaVidro.position.y = 0.004;
  prismaFaceG.add(prismaVidro);
  const gota = esfera(0.015, 'liquido', 0xd9c27a);
  gota.scale.y = 0.26;
  gota.position.set(0, 0.008, 0);
  prismaFaceG.add(gota);

  const aplicarNoPrisma = (ev) => {
    const r = I.refrat;
    if (!r.tampaAberta) {
      app.lab?.executar3D(() => r.executar('tampa'), 'refrat');
      return;
    }
    if (r.prisma.gotas) {
      app.lab?.avisar('Limpe o prisma com o papel macio antes de aplicar outra amostra.');
      return;
    }
    const amostra = amostraRefrat();
    if (!amostra) { app.lab?.avisar('Pegue uma amostra na estante ou selecione no painel.'); return; }
    const gotas = ev?.button === 2 ? 1 : 3;
    app.lab?.executar3D(() => {
      const resultado = r.executar('amostra', { amostra, gotas });
      if (!resultado?.erro) {
        const dest = worldPos(prismaFaceG, 0.02);
        lab3d.st.refratPipT = 0.75;
        lab3d.som.tocar('gota');
        lab3d.emitirParticulas(dest.clone().add(V(0.05, 0.14, 0.04)), dest, { cor: corLiquido(amostra.props), n: gotas * 2 });
      }
      return resultado;
    }, 'refrat');
  };
  lab3d.registrarAlvo(prismaFaceG, {
    raio: 0.058,
    y: 0.032,
    aceita: (seg) => I.refrat.tampaAberta && (seg.tipo === 'agua' || (seg.tipo === 'amostra' && !I.refrat.prisma.gotas)),
  });

  interativo(prismaG, {
    id: 'refrat:prisma',
    instr: 'refrat',
    titulo: () => 'Prisma óptico (portátil)',
    dica: () => {
      const r = I.refrat;
      const seg = lab3d.st.segurando;
      if (!r.tampaAberta) return 'Abra a tampa difusora primeiro para acessar o prisma';
      if (seg?.tipo === 'agua') return r.prisma.gotas ? 'Clique para lavar o prisma com água destilada' : 'Clique para pingar água destilada (calibração do zero)';
      if (seg?.tipo === 'amostra') return r.prisma.gotas ? 'Limpe o prisma com o papel macio antes de pingar a amostra.' : 'Clique para aplicar a amostra segurada.';
      if (r.prisma.gotas || r.prisma.sujo) return 'Clique para limpar o prisma (ou use água/amostra)';
      return 'Clique para pingar amostra no prisma (ou clique no frasco de água para zerar)';
    },
    acao: (ev) => {
      const r = I.refrat;
      if (!r.tampaAberta) {
        app.lab?.executar3D(() => r.executar('tampa'), 'refrat');
        lab3d.som.tocar('clique');
        return;
      }
      const seg = lab3d.st.segurando;
      const dest = worldPos(prismaFaceG, 0.02);
      const orig = dest.clone().add(new THREE.Vector3(0.05, 0.14, 0.04));
      if (seg?.tipo === 'agua') {
        lab3d.som.tocar('gota');
        lab3d.emitirParticulas(orig, dest, { cor: 0x99dcff, n: 6 });
        if (r.prisma.gotas || r.prisma.sujo) app.lab?.executar3D(() => r.executar('limpar'), 'refrat');
        else app.lab?.executar3D(() => r.executar('agua'), 'refrat');
        return;
      }
      if (seg?.tipo === 'amostra' || (!r.prisma.gotas && !r.prisma.sujo && amostraRefrat())) {
        aplicarNoPrisma(ev);
        return;
      }
      lab3d.som.tocar('jato');
      app.lab?.executar3D(() => r.executar('limpar'), 'refrat');
    },
  });

  // DOBRADIÇA REAL SOLIDAMENTE USINADA NO TOPO DO BICO (2 orelhas metálicas + pino inox + tampa acrílica encaixada!)
  for (const oz of [-0.022, 0.022]) {
    const orelha = caixa(0.018, 0.016, 0.007, 'inox');
    orelha.position.set(-0.129, 0.073, oz);
    portG.add(orelha);
  }
  const dobrad = cilindro(0.0042, 0.0042, 0.054, 'inoxEscuro', null, 12);
  dobrad.rotation.x = Math.PI / 2;
  dobrad.position.set(-0.131, 0.076, 0);
  portG.add(dobrad);
  const tampaPiv = new THREE.Group();
  tampaPiv.position.set(-0.131, 0.076, 0);
  portG.add(tampaPiv);
  const bracDob = caixa(0.016, 0.01, 0.036, 'inox');
  bracDob.position.set(-0.006, 0, 0);
  tampaPiv.add(bracDob);
  const tampa = caixa(0.092, 0.007, 0.048, 'vidro', 0xd8ecff);
  tampa.position.set(-0.048, -0.008, 0);
  tampa.rotation.z = angPrisma;
  tampaPiv.add(tampa);
  const abaTampa = caixa(0.012, 0.011, 0.048, 'plasticoAzul', 0x0f766e);
  abaTampa.position.set(-0.094, -0.019, 0);
  abaTampa.rotation.z = angPrisma;
  tampaPiv.add(abaTampa);

  interativo(tampaPiv, {
    id: 'refrat:tampa',
    instr: 'refrat',
    titulo: () => 'Tampa difusora do prisma',
    dica: () => (I.refrat.tampaAberta ? 'Clique para fechar sobre a gota' : 'Clique para abrir o prisma'),
    acao: () => {
      lab3d.som.tocar('clique');
      app.lab?.executar3D(() => I.refrat.executar('tampa'), 'refrat');
    },
  });

  // OCULAR VERDADEIRAMENTE OCA acoplada continuamente sobre nucleoTubo (ZERO vão ao focar!)
  const ocularG = new THREE.Group();
  ocularG.position.set(0.132, 0.048, 0);
  portG.add(ocularG);
  const anelFoco = cilindro(0.0282, 0.0282, 0.028, 'borracha', null, 22);
  anelFoco.rotation.z = Math.PI / 2;
  anelFoco.position.x = 0.008;
  ocularG.add(anelFoco);
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    const est = caixa(0.024, 0.003, 0.003, 'plasticoEscuro', 0x0f172a);
    est.position.set(0.008, Math.cos(a) * 0.0285, Math.sin(a) * 0.0285);
    ocularG.add(est);
  }
  const marcaOc = caixa(0.026, 0.0048, 0.0048, 'pinturaAmarela');
  marcaOc.position.set(0.008, 0.0305, 0);
  ocularG.add(marcaOc);
  const perfilOc = [
    [0.017, 0.02],
    [0.028, 0.02],
    [0.0335, 0.052],
    [0.031, 0.056],
    [0.024, 0.054],
    [0.018, 0.03],
    [0.016, 0.022],
  ];
  const copoOc = torno(perfilOc, 'borracha', null, 24);
  copoOc.rotation.z = -Math.PI / 2;
  ocularG.add(copoOc);
  const tuboOcInt = cilindro(0.0165, 0.0165, 0.018, 'plasticoEscuro', 0x05080f, 18);
  tuboOcInt.rotation.z = Math.PI / 2;
  tuboOcInt.position.x = 0.024;
  ocularG.add(tuboOcInt);

  interativo(ocularG, {
    id: 'refrat:foco',
    instr: 'refrat',
    titulo: () => `Anel de foco da ocular (${I.refrat.nitido ? 'nítido ✓' : 'desfocado'})`,
    dica: () => 'Clique para girar o foco dióptrico até ficar nítido (botão dir. gira ao contrário)',
    acao: (ev) => {
      const r = I.refrat;
      const passo = ev?.button === 2 ? -0.15 : (r.foco < 0.8 ? 0.15 : -0.15);
      lab3d.som.tocar('clique');
      app.lab?.executar3D(() => r.executar('foco', passo), 'refrat');
    },
  });

  const lenteOc = esfera(0.0172, 'vidro', 0x0ea5e9);
  lenteOc.scale.set(0.32, 0.96, 0.96);
  lenteOc.position.set(0.034, 0, 0);
  ocularG.add(lenteOc);
  interativo(lenteOc, {
    id: 'refrat:ler',
    instr: 'refrat',
    titulo: () => 'Ocular · Olhar e Ler (°Brix)',
    dica: () => (!I.refrat.tampaAberta && I.refrat.prisma.gotas > 0 ? 'Clique para ler a linha na escala óptica' : 'Coloque gotas no prisma e feche a tampa primeiro'),
    acao: () => {
      const r = I.refrat;
      if (r.tampaAberta || !r.prisma.gotas) {
        lab3d.som.tocar('erro');
        app.lab?.avisar('Pingue gotas no prisma e feche a tampa antes de olhar pela ocular.');
        return;
      }
      lab3d.som.tocar('bipe');
      app.lab?.executar3D(() => r.executar('ler'), 'refrat');
    },
  });

  // --- B) REFRATÔMETRO DIGITAL DE BANCADA (Anton Paar Abbemat 3201) AO LADO NA MESMA ESTAÇÃO! ---
  const benchSt = { modo: 'brix', tampaAberta: false, medindoT: 0 };
  const MODOS_ABB = ['brix', 'nD', 'sg'];
  const getBrixBench = () => I.refrat.poco?.brix ?? 0;
  const benchM = refratometroBancada({
    escala: 0.92,
    getBrix: getBrixBench,
    getModo: () => benchSt.modo,
    getTampaAberta: () => benchSt.tampaAberta,
    getTemAmostra: () => !!I.refrat.poco,
    getCorAmostra: () => I.refrat.poco?.props ? corLiquido(I.refrat.poco.props) : 0xcfe8ff,
    getTemp: () => 20.0,
    getMedindo: () => benchSt.medindoT > 0,
  });
  benchM.position.set(0.28, 0, -0.02);
  rf.add(benchM);
  const bP = benchM.userData.partes;
  const medirDigital = () => {
    lab3d.pressionarBotao(bP.btStart, 'y', -0.003);
    if (!I.refrat.poco) {
      lab3d.som.tocar('erro');
      app.lab?.avisar('Abra a tampa e clique no poço para aplicar a amostra.');
      return;
    }
    benchSt.tampaAberta = false;
    benchSt.medindoT = 0.65;
    lab3d.som.tocar('bipe');
    app.lab?.executar3D(() => I.refrat.lerDigital(), 'refrat');
  };
  interativo(bP.btStart, {
    id: 'refrat:bench_start',
    instr: 'refrat',
    titulo: () => 'Abbemat 3201 · START (Medir digital)',
    dica: () => 'Clique para medir °Brix e índice de refração nD automaticamente a 20,00 °C',
    acao: medirDigital,
  });
  interativo(bP.btModo, {
    id: 'refrat:bench_modo',
    instr: 'refrat',
    titulo: () => `Abbemat 3201 · MODO (${benchSt.modo})`,
    dica: () => 'Clique para alternar unidade no visor (Brix % ↔ nD ↔ SG 20/20)',
    acao: () => {
      lab3d.pressionarBotao(bP.btModo, 'y', -0.003);
      benchSt.modo = MODOS_ABB[(MODOS_ABB.indexOf(benchSt.modo) + 1) % MODOS_ABB.length];
      lab3d.som.tocar('clique');
      app.lab?.avisar(`Abbemat 3201: exibindo em ${benchSt.modo === 'nD' ? 'Índice de Refração (nD)' : benchSt.modo === 'sg' ? 'Densidade Relativa (SG)' : '% Brix'}.`);
    },
  });
  interativo(bP.btZero, {
    id: 'refrat:bench_zero',
    instr: 'refrat',
    titulo: () => 'Abbemat 3201 · ZERO (Água destilada)',
    dica: () => 'Clique para calibrar o zero digital (1.3330 nD / 0,00 °Brix)',
    acao: () => {
      lab3d.pressionarBotao(bP.btZero, 'y', -0.003);
      if (!I.refrat.poco?.agua) {
        app.lab?.avisar('Aplique água destilada no poço para conferir o zero digital.');
        return;
      }
      I.refrat.modoLeitura = 'digital';
      lab3d.som.tocar('bipe');
      app.lab?.avisar('Abbemat 3201 zerado com água destilada (1,3330 nD · 0,00 °Brix a 20,00 °C).');
    },
  });
  const toggleTampaBench = () => {
    benchSt.tampaAberta = !benchSt.tampaAberta;
    I.refrat.modoLeitura = 'digital';
    lab3d.som.tocar('clique');
    app.lab?.atualizar();
  };
  interativo(bP.btTampa, {
    id: 'refrat:bench_tampa',
    instr: 'refrat',
    titulo: () => `Abbemat 3201 · Tampa (${benchSt.tampaAberta ? 'Aberta' : 'Fechada'})`,
    dica: () => 'Clique para abrir/fechar a tampa do poço de amostra',
    acao: () => { lab3d.pressionarBotao(bP.btTampa, 'y', -0.003); toggleTampaBench(); },
  });
  interativo(bP.tampa, {
    id: 'refrat:bench_cobertura',
    instr: 'refrat',
    titulo: () => benchSt.tampaAberta ? 'Fechar a tampa do Abbemat' : 'Abrir a tampa do Abbemat',
    dica: () => benchSt.tampaAberta ? 'Clique no poço para aplicar a amostra.' : 'Abra a tampa para colocar a amostra no poço.',
    acao: toggleTampaBench,
  });
  const aplicarDigital = () => {
    const dest = worldPos(bP.poco, 0.01);
    const amostra = amostraRefrat();
    const agua = lab3d.st.segurando?.tipo === 'agua';
    app.lab?.executar3D(() => {
      const resultado = I.refrat.aplicarDigital(amostra, agua);
      if (!resultado?.erro) {
        lab3d.som.tocar('gota');
        lab3d.emitirParticulas(dest.clone().add(V(0, 0.12, 0.02)), dest, { cor: agua ? 0x99dcff : corLiquido(amostra.props), n: 6 });
      }
      return resultado;
    }, 'refrat');
  };
  const alvoPoco = new THREE.Mesh(new THREE.CircleGeometry(0.041, 28),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, depthWrite: false }));
  alvoPoco.rotation.x = -Math.PI / 2;
  alvoPoco.position.y = 0.015;
  alvoPoco.visible = false;
  bP.poco.add(alvoPoco);
  aoAtualizar(benchM, () => { alvoPoco.visible = benchSt.tampaAberta; });
  interativo(bP.poco, {
    id: 'refrat:bench_poco',
    instr: 'refrat',
    titulo: () => 'Poço de amostra cônico (Abbemat 3201)',
    dica: () => benchSt.tampaAberta ? 'Aplique a amostra segurada ou selecionada e pressione START.' : 'Clique para abrir a tampa do poço.',
    acao: (ev) => {
      if (!benchSt.tampaAberta) { toggleTampaBench(); return; }
      if (ev?.button === 2) {
        I.refrat.poco = null;
        app.lab?.avisar('Poço do Abbemat limpo.');
        app.lab?.atualizar();
        return;
      }
      aplicarDigital();
    },
  });
  lab3d.registrarAlvo(bP.poco, { raio: 0.04, y: 0.015, aceita: (seg) => benchSt.tampaAberta && ['amostra', 'agua'].includes(seg.tipo) });
  rf.userData.abbemat = {
    grupo: benchM,
    aplicar() { if (!benchSt.tampaAberta) toggleTampaBench(); aplicarDigital(); },
    medir: medirDigital,
  };

  // --- C) ACESSÓRIOS AO LADO (Pipeta Pasteur, Água zero e Papel macio) ---
  const apoioPip = caixa(0.024, 0.014, 0.056, 'borracha');
  apoioPip.position.set(0.045, 0.007, 0.14);
  rf.add(apoioPip);
  const pip = pipeta({ tipo: 'pasteur', escala: 0.95, getNivel: () => (app.lab?.amostra() ? 0.5 : 0.1), getCor: () => (app.lab?.amostra() ? corLiquido(app.lab.amostra().props) : 0xd9c27a) });
  pip.position.set(0.11, 0.02, 0.14);
  pip.rotation.set(0, 0.25, Math.PI / 2);
  rf.add(pip);
  lab3d.registrarCorpoMesa(pip, { margem: 0.002 });
  interativo(pip, {
    id: 'refrat:pipeta',
    instr: 'refrat',
    titulo: () => 'Pipeta Pasteur (Amostra)',
    dica: () => 'Clique para pingar 3 gotas da amostra no prisma (botão dir.: 1 gota)',
    acao: aplicarNoPrisma,
  });

  const aguaRf = frascoReagenteLiquido({ nome: 'Água zero', formula: 'H₂O dest.', faixa: '#0284c7', plastico: true, contaGotas: true, corLiquido: 0xcfe8ff, corTampa: 0x0284c7, escala: 0.62 });
  aguaRf.position.set(-0.08, 0, 0.155);
  rf.add(aguaRf);
  interativo(aguaRf, {
    id: 'refrat:agua',
    instr: 'refrat',
    titulo: () => 'Água destilada (Zero 0,0 °Brix)',
    dica: () => 'Clique para pingar água destilada no prisma e conferir o zero',
    acao: () => {
      const r = I.refrat;
      if (!r.tampaAberta) { lab3d.som.tocar('erro'); app.lab?.avisar('Abra a tampa do prisma primeiro.'); return; }
      if (r.prisma.gotas > 0) { lab3d.som.tocar('erro'); app.lab?.avisar('Limpe o prisma primeiro com o papel macio.'); return; }
      lab3d.som.tocar('gota');
      const dest = worldPos(prismaFaceG, 0.02);
      lab3d.emitirParticulas(worldPos(aguaRf, 0.1), dest, { cor: 0x99dcff, n: 6 });
      app.lab?.executar3D(() => r.executar('agua'), 'refrat');
    },
  });

  const lenco = grupo('Papel macio');
  lenco.position.set(-0.22, 0.006, 0.155);
  const cxPapel = caixa(0.085, 0.012, 0.062, 'papel', 0xffffff);
  lenco.add(cxPapel);
  const folha = caixa(0.072, 0.004, 0.052, 'papel', 0xf1f5f9);
  folha.position.set(0.005, 0.008, 0.004);
  folha.rotation.y = 0.18;
  lenco.add(folha);
  rf.add(lenco);
  interativo(lenco, {
    id: 'refrat:limpar',
    instr: 'refrat',
    titulo: () => 'Papel macio (limpar prisma)',
    dica: () => (I.refrat.tampaAberta ? 'Clique para lavar com água destilada e secar o prisma' : 'Abra a tampa do prisma para limpar'),
    acao: () => {
      if (!I.refrat.tampaAberta) { lab3d.som.tocar('erro'); app.lab?.avisar('Abra a tampa do prisma para limpar.'); return; }
      lab3d.som.tocar('jato');
      app.lab?.executar3D(() => I.refrat.executar('limpar'), 'refrat');
    },
  });

  let angTampa = 0;
  aoAtualizar(rf, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const r = I.refrat, P = r.prisma;
    if (benchSt.medindoT > 0) benchSt.medindoT = Math.max(0, benchSt.medindoT - dt);
    const alvoTampa = r.tampaAberta ? -1.78 : 0;
    angTampa += (alvoTampa - angTampa) * Math.min(1, dt * 12);
    tampaPiv.rotation.z = angTampa;

    gota.visible = P.gotas > 0;
    const espalha = !r.tampaAberta && P.gotas > 0;
    gota.scale.set(espalha ? 2.05 : (P.gotas >= 2 ? 1.4 : 0.65), espalha ? 0.08 : 0.26, espalha ? 1.2 : (P.gotas >= 2 ? 1.1 : 0.65));
    const c = P.conteudo === 'agua' ? 0xcfe8ff : (app.lab?.amostra() ? corLiquido(app.lab.amostra().props) : 0xd9c27a);
    if (gota.userData.cor !== c) { gota.material = material('liquido', undefined, c); gota.userData.cor = c; }
    prismaFundo.material = material('plasticoAzul', undefined, P.residuo ? 0x8a7a3a : 0x1d70d8);
    // Ocular gira E avança sobre o tubo interno contínuo (sempre conectada, sem vão!)
    ocularG.rotation.x = r.foco * 4.5;
    ocularG.position.x = 0.13 + r.foco * 0.01;

    if (lab3d.st.refratPipT > 0) {
      const u = Math.sin((lab3d.st.refratPipT / 0.75) * Math.PI);
      pip.position.set(0.11 - u * 0.34, 0.02 + u * 0.14, 0.14 - u * 0.11);
      pip.rotation.z = Math.PI / 2 - u * 1.15;
    } else {
      pip.position.set(0.11, 0.02, 0.14);
      pip.rotation.z = Math.PI / 2;
    }

    chavinha.visible = lab3d.st.refratChaveT > 0;
    if (chavinha.visible) {
      const rotC = (anim?.t ?? 0) * 14;
      chavinha.rotation.y = rotC;
      parafCal.rotation.y = rotC;
    }
  });

  const rRf = rotulo('Refratômetros Brix (Portátil & Bancada)', { escala: 0.075 }); rRf.position.set(0.08, 0.24, 0); rf.add(rRf);
  clicavel(rf, 'inst:refrat', null, 'Refratômetros');
  return rf;
}

/** 2) pHmetro de bancada com teclas reais (ON / CAL / LER / +10s), 4 béqueres clicáveis e pisseta com jato. */
export function montarPHmetro(app, yb, lab3d) {
  const I = app.inst;
  const ph = grupo('pHmetro', 'inst:ph');
  ph.position.set(-1.18, yb, -0.94);

  const medidor = phmetroBancada({
    escala: 1.0,
    getDisplay: () => I.ph.display(),
    getStatus: () => {
      if (!I.ph.ligado) return 'DESLIGADO';
      if (!I.ph.imerso) return I.ph.lavado ? 'LAVADO · PRONTO' : 'LAVE O ELETRODO';
      return I.ph.t < 20 ? `ESTAB. ${Math.floor(I.ph.t)}s` : '● ESTÁVEL';
    },
    getCal: () => I.ph.cal,
  });
  ph.add(medidor);
  const { btOn, btCal, btLer, btEsp, braco } = medidor.userData.partes;

  // Botões físicos do pHmetro
  interativo(btOn, {
    id: 'ph:ligar',
    instr: 'ph',
    titulo: () => (I.ph.ligado ? 'Botão ON/OFF (Desligar)' : 'Botão ON/OFF (Ligar)'),
    dica: () => 'Clique para ligar ou desligar o pHmetro',
    acao: () => {
      lab3d.pressionarBotao(btOn, 'y', -0.005);
      app.lab?.executar3D(() => I.ph.executar('ligar'), 'ph');
    },
  });

  interativo(btCal, {
    id: 'ph:calibrar',
    instr: 'ph',
    titulo: () => 'Botão CAL (Calibrar ponto)',
    dica: () => {
      if (I.ph.imerso === 'b7') return I.ph.t >= 20 ? 'Clique para confirmar ponto pH 7,00' : `Aguarde estabilizar (${Math.floor(I.ph.t)}/20 s) e clique CAL`;
      if (I.ph.imerso === 'b4') return I.ph.cal.p7 ? (I.ph.t >= 20 ? 'Clique para confirmar ponto pH 4,00' : `Estabilizando (${Math.floor(I.ph.t)}/20 s)...`) : 'Calibre com tampão pH 7 primeiro';
      return 'Imerja o eletrodo no tampão pH 7 (e depois pH 4) para calibrar';
    },
    acao: () => {
      lab3d.pressionarBotao(btCal, 'y', -0.005);
      if (I.ph.imerso !== 'b7' && !(I.ph.imerso === 'b4' && I.ph.cal.p7)) {
        lab3d.som.tocar('erro');
        app.lab?.avisar('Calibre primeiro no béquer pH 7, depois no béquer pH 4.');
        return;
      }
      lab3d.som.tocar('bipe');
      app.lab?.executar3D(() => I.ph.executar('calibrar'), 'ph');
    },
  });

  interativo(btLer, {
    id: 'ph:ler',
    instr: 'ph',
    titulo: () => 'Botão LER (Registrar pH)',
    dica: () => (I.ph.imerso === 'amostra' ? 'Clique para capturar a leitura de pH da amostra' : 'Imerja o eletrodo no béquer da amostra primeiro'),
    acao: () => {
      lab3d.pressionarBotao(btLer, 'y', -0.005);
      if (I.ph.imerso !== 'amostra') {
        lab3d.som.tocar('erro');
        app.lab?.avisar('Clique no béquer da amostra para imergir o eletrodo antes de ler.');
        return;
      }
      lab3d.som.tocar('bipe');
      app.lab?.executar3D(() => I.ph.executar('ler'), 'ph');
    },
  });

  interativo(btEsp, {
    id: 'ph:esperar',
    instr: 'ph',
    titulo: () => 'Botão +10s (Estabilizar rápido)',
    dica: () => (I.ph.imerso ? `Tempo atual: ${Math.floor(I.ph.t)} s · Estabiliza ao vivo ou clique para adiantar +10 s` : 'Imerja o eletrodo primeiro'),
    acao: () => {
      lab3d.pressionarBotao(btEsp, 'y', -0.005);
      if (!I.ph.imerso) { app.lab?.avisar('Eletrodo fora de solução.'); return; }
      app.lab?.executar3D(() => I.ph.executar('esperar'), 'ph');
    },
  });

  interativo(braco, {
    id: 'ph:braco',
    instr: 'ph',
    titulo: () => 'Eletrodo combinado de pH',
    dica: () => (I.ph.imerso ? 'Clique para retirar o eletrodo da solução' : 'Eletrodo suspenso — clique em um béquer abaixo para imergir'),
    acao: () => {
      if (I.ph.imerso) {
        lab3d.som.tocar('vidro');
        app.lab?.executar3D(() => I.ph.executar('retirar'), 'ph');
      } else {
        app.lab?.avisar('Clique num béquer (pH 7, pH 4 ou amostra) para imergir o eletrodo.');
      }
    },
  });

  // 4 béqueres interativos (pH 7, pH 4, amostra, água de lavagem)
  const beq = {
    b7: { x: 0.11, cor: () => 0x7ac4ff, tit: 'pH 7', desc: 'Tampão pH 7,00' },
    b4: { x: 0.24, cor: () => 0xff8c8c, tit: 'pH 4', desc: 'Tampão pH 4,00' },
    amostra: { x: 0.37, cor: () => (app.lab?.amostra() ? corLiquido(app.lab.amostra().props) : 0xd9c27a), tit: 'amostra', desc: 'Béquer da amostra' },
    agua: { x: 0.5, cor: () => 0xcfe8ff, tit: 'água', desc: 'Béquer de lavagem (água)' },
  };

  const enxaguarEletrodo = () => {
    if (!I.ph.ligado) {
      lab3d.som.tocar('erro');
      app.lab?.avisar('Ligue o pHmetro (botão ON) primeiro.');
      return;
    }
    if (I.ph.imerso) I.ph.executar('retirar');
    lab3d.st.phJatoT = 0.85;
    lab3d.som.tocar('jato');
    const dest = worldPos(braco, -0.14);
    lab3d.emitirParticulas(dest.clone().add(new THREE.Vector3(-0.12, 0.06, -0.06)), dest, { cor: 0x99dcff, n: 8, arco: 0.04 });
    app.lab?.executar3D(() => I.ph.executar('lavar'), 'ph');
  };

  for (const [key, cfg] of Object.entries(beq)) {
    const b = bequer({ escala: 0.62, getNivel: () => (key === 'amostra' && !app.lab?.amostra() ? 0.08 : 0.68), getCor: cfg.cor });
    b.position.set(cfg.x, 0, 0.14);
    ph.add(b);
    const r = rotulo(cfg.tit, { escala: 0.036 }); r.position.set(cfg.x, 0.145, 0.14); ph.add(r);

    if (key === 'amostra') {
      lab3d.registrarAlvo(b, { raio: 0.058, y: 0.008, aceita: (seg) => seg.tipo === 'amostra' });
    } else if (key === 'b7') {
      lab3d.registrarAlvo(b, { raio: 0.058, y: 0.008, aceita: (seg) => seg.tipo === 'tampao7' });
    } else if (key === 'b4') {
      lab3d.registrarAlvo(b, { raio: 0.058, y: 0.008, aceita: (seg) => seg.tipo === 'tampao4' });
    }

    interativo(b, {
      id: `ph:bequer:${key}`,
      instr: 'ph',
      titulo: () => cfg.desc,
      dica: () => {
        if (key === 'agua') return 'Clique para retirar e enxaguar o eletrodo com água destilada';
        if (!I.ph.ligado) return 'Ligue o pHmetro (botão ON) antes de imergir';
        if (I.ph.imerso === key) return 'Eletrodo imerso aqui · Clique para retirar';
        return `Clique para imergir o eletrodo em ${cfg.desc}`;
      },
      acao: () => {
        if (key === 'agua') { enxaguarEletrodo(); return; }
        if (!I.ph.ligado) { lab3d.som.tocar('erro'); app.lab?.avisar('Clique no botão azul ON do pHmetro para ligar primeiro.'); return; }
        if (key === 'amostra' && !app.lab?.amostra()) { lab3d.som.tocar('erro'); app.lab?.avisar('Selecione uma amostra antes de imergir.'); return; }
        if (I.ph.imerso === key) {
          lab3d.som.tocar('vidro');
          app.lab?.executar3D(() => I.ph.executar('retirar'), 'ph');
          return;
        }
        // Se estava em outro béquer, retira antes de trocar (mantendo o carryover didático se não lavou!)
        if (I.ph.imerso) I.ph.executar('retirar');
        lab3d.som.tocar('gota');
        lab3d.emitirRespingo(worldPos(b, 0.068), cfg.cor());
        app.lab?.executar3D(() => I.ph.executar(key), 'ph');
      },
    });
  }

  // Pisseta de enxágue do eletrodo atrás do pHmetro
  const pis = pisseta({ escala: 0.82 });
  // A pose guiada já preserva o apoio; não deixar a colisão amostrada a 24 Hz
  // reescrever a altura depois que a animação a posiciona a cada quadro.
  const pisoPis = .002;
  pis.position.set(-0.18, pisoPis, -0.14);
  ph.add(pis);
  interativo(pis, {
    id: 'ph:pisseta',
    instr: 'ph',
    titulo: () => 'Pisseta de lavagem (H₂O dest.)',
    dica: () => 'Clique para lavar o eletrodo com água destilada e secar com papel',
    acao: () => enxaguarEletrodo(),
  });

  // Movimento suave em 3 tempos do braço articulado PIVOTANTE/TELESCÓPICO preso permanentemente à haste inox
  let curX = 0.145, curZ = 0.06, curY = 0.355;
  medidor.userData.atualizarBraco(curX, curZ, curY);
  aoAtualizar(ph, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const im = I.ph.imerso;
    const alvoX = im ? beq[im].x + 0.005 : 0.145;
    const alvoZ = im ? 0.14 : 0.06;
    const precisaSubir = Math.hypot(curX - alvoX, curZ - alvoZ) > 0.025;
    const alvoY = (!im || precisaSubir) ? 0.355 : 0.225;

    const k = Math.min(1, dt * 10);
    curY += (alvoY - curY) * k;
    if (!im || curY > 0.32 || !precisaSubir) {
      curX += (alvoX - curX) * k;
      curZ += (alvoZ - curZ) * k;
    }
    medidor.userData.atualizarBraco(curX, curZ, curY);

    // Inclinação animada da pisseta ao lavar
    if (lab3d.st.phJatoT > 0) {
      const u = Math.sin((lab3d.st.phJatoT / 0.85) * Math.PI);
      pis.position.set(-0.18 + u * 0.2, pisoPis + u * 0.18, -0.14 + u * 0.16);
      pis.rotation.z = -u * 0.65;
    } else {
      pis.position.set(-0.18, pisoPis, -0.14);
      pis.rotation.z = 0;
    }
  });

  const rPh = rotulo('pHmetro', { escala: 0.068 }); rPh.position.set(0.08, 0.49, 0); ph.add(rPh);
  clicavel(ph, 'inst:ph', null, 'pHmetro');
  return ph;
}

/** 3) Estação de titulação (Bureta 10 mL, torneira clique/segurar, NaOH, Fenolftaleína, 3 pipetas 5/10/25 mL, branco). */
export function montarBureta(app, yb, lab3d) {
  const I = app.inst;
  const bu = grupo('Bureta e erlenmeyer', 'inst:bureta');
  bu.position.set(-0.15, yb, -0.94);

  const sup = suporteUniversal({ altura: 0.9, comGarra: true, yGarra: 0.62 });
  sup.position.set(0.005, 0, 0.025);
  bu.add(sup);

  const chapa = chapaAgitadora({ escala: 0.82, getAquecendo: () => false, getAgitando: () => lab3d.temEnergia?.('agitador') !== false && !!I.bureta.erlen });
  chapa.position.set(0.015, 0.018, 0.03);
  bu.add(chapa);

  let gotejando = false;
  const bur = buretaVidro({
    escala: 1.0,
    getNivel: () => I.bureta.nivel / I.bureta.cap,
    getCor: () => 0xeaf4ff,
    getAberta: () => gotejando,
  });
  bur.position.set(0.015, 0.272, 0.03);
  bu.add(bur);

  const instrTit = () => (I.bureta.erlen?.origem === 'av' ? 'av' : 'at');

  const encherBureta = () => {
    lab3d.st.buretaEncheT = 0.65;
    lab3d.som.tocar('jato');
    const topoW = worldPos(bur, 0.65);
    lab3d.emitirParticulas(topoW.clone().add(new THREE.Vector3(-0.08, 0.08, 0)), topoW, { cor: 0xdbeeff, n: 8, arco: 0.04 });
    app.lab?.executar3D(() => I.bureta.encher(), instrTit());
  };

  const gotejarBureta = (vol) => {
    const b = I.bureta;
    if (!b.erlen) { lab3d.som.tocar('erro'); app.lab?.avisar('Prepare o Erlenmeyer (pipete a amostra ou branco) primeiro.'); return; }
    if (b.nivel <= 0.001) { lab3d.som.tocar('erro'); app.lab?.avisar('Bureta vazia — clique no frasco de NaOH 0,1 N para encher.'); return; }
    b.ultimoGotejo = app.motor.anim.t;
    lab3d.som.tocar('gota');
    lab3d.emitirRespingo(worldPos(erl, 0.075), b.cor().rosa > 0 ? 0xf9a8d4 : 0xd8f3ff);
    if (b.erlen.origem === 'av') {
      app.lab?.executar3D(() => { b.gotejar(vol); return b.nota(`Escoado ${vol.toFixed(2)} mL; cor: ${b.cor().texto}.`); }, 'av');
    } else {
      app.lab?.executar3D(() => I.at.executar(vol >= 0.4 ? 'fluxo' : 'gota'), 'at');
    }
  };

  const anotarOuCalcularMenisco = () => {
    const b = I.bureta;
    if (b.nivel <= 0 && b.dispensado <= 0) {
      lab3d.som.tocar('erro');
      app.lab?.avisar('Encha a bureta com NaOH 0,1 N primeiro.');
      return;
    }
    if (b.leituraInicial == null) {
      lab3d.som.tocar('bipe');
      app.lab?.executar3D(() => {
        b.leituraInicial = b.leituraMenisco;
        return b.nota(`Volume inicial anotado: ${b.leituraInicial.toFixed(2)} mL.`);
      }, instrTit());
      return;
    }
    if (!b.erlen || b.dispensado <= 0) {
      app.lab?.avisar('Abra a torneira azul da bureta para titular até o primeiro rosa claro.');
      return;
    }
    lab3d.som.tocar('bipe');
    if (b.erlen.origem === 'av') {
      app.lab?.executar3D(() => I.av.calcular(b.leituraInicial, b.leituraMenisco), 'av');
    } else {
      app.lab?.executar3D(() => I.at.executar('ler_fim'), 'at');
    }
  };

  // Partes interativas da bureta: topo (encher), torneira PTFE (gota/fluxo) e corpo graduado (menisco)
  interativo(bur.userData.partes.topo, {
    id: 'bureta:encher',
    instr: 'at',
    titulo: () => 'Topo da bureta (NaOH 0,1 N)',
    dica: () => 'Clique para encher e zerar a bureta no 0,00 mL',
    acao: () => encherBureta(),
  });

  interativo(bur.userData.partes.torneira, {
    id: 'bureta:torneira',
    instr: 'at',
    segurar: true,
    intervaloSegurar: 210,
    corDestaque: 0x0284c7,
    titulo: () => `Torneira PTFE da bureta (menisco ${I.bureta.leituraMenisco.toFixed(2)} mL)`,
    dica: () => 'Clique: 1 gota (0,05 mL) · Segure ou botão dir.: fluxo rápido (0,50 mL)',
    acao: (ev) => gotejarBureta(ev?.button === 2 ? 0.5 : 0.05),
    aoSegurar: () => gotejarBureta(0.5),
  });

  interativo(bur.userData.partes.corpo, {
    id: 'bureta:menisco',
    instr: 'at',
    titulo: () => `Escala da bureta (${I.bureta.leituraMenisco.toFixed(2)} mL)`,
    dica: () => (I.bureta.leituraInicial == null ? 'Clique para anotar o volume inicial (V₀)' : 'Clique para ler o volume final (Vf) e calcular'),
    acao: () => anotarOuCalcularMenisco(),
  });

  // Visor digital auxiliar acoplado diretamente à haste inox do suporte universal (lê/anota menisco V0 e Vf)
  const placaMen = new THREE.Group();
  placaMen.position.set(-0.08, 0.48, 0.005);
  bu.add(placaMen);
  const bracMen = caixa(0.022, 0.022, 0.032, 'ferro');
  bracMen.position.set(0, 0, -0.02);
  placaMen.add(bracMen);
  const cxMen = caixa(0.15, 0.072, 0.016, 'plasticoEscuro');
  placaMen.add(cxMen);
  const visMen = visorTexto({
    w: 0.14,
    h: 0.062,
    px: 230,
    fundo: '#0e1e2b',
    cor: '#7dd3fc',
    linhas: () => {
      const b = I.bureta;
      const v0 = b.leituraInicial == null ? '—' : `${b.leituraInicial.toFixed(2)}`;
      return [
        { t: `V: ${b.leituraMenisco.toFixed(2)} mL`, big: true },
        { t: `V0:${v0} · ${b.erlen ? b.cor().texto.slice(0, 12) : 'vazio'}`, cor: b.cor().rosa > 0 ? '#f9a8d4' : '#cbd5e1' },
      ];
    },
  });
  visMen.position.z = 0.009;
  placaMen.add(visMen);
  interativo(placaMen, {
    id: 'bureta:visor',
    instr: 'at',
    titulo: () => 'Leitura do Menisco (V₀ / Vf)',
    dica: () => (I.bureta.leituraInicial == null ? 'Clique para anotar o volume inicial V₀' : 'Clique para anotar volume final Vf e calcular resultado'),
    acao: () => {
      lab3d.pressionarBotao(placaMen, 'z', -0.004);
      anotarOuCalcularMenisco();
    },
  });

  // Erlenmeyer na chapa agitadora
  const erl = erlenmeyer({
    escala: 0.78,
    getNivel: () => (I.bureta.erlen ? 0.48 : 0),
    getCor: () => {
      const c = I.bureta.cor();
      return new THREE.Color(0xf8f8f8).lerp(new THREE.Color(0xff3fa4), c.rosa).getHex();
    },
    getAgita: () => lab3d.temEnergia?.('agitador') !== false && !!I.bureta.erlen,
    comPeixinho: true,
  });
  erl.position.set(0.015, 0.018 + chapa.userData.topoY, 0.03);
  bu.add(erl);

  lab3d.registrarAlvo(erl, {
    raio: 0.088,
    y: 0.006,
    aceita: (seg) => ['amostra', 'agua', 'fenol', 'destilado_av'].includes(seg.tipo),
  });

  interativo(erl, {
    id: 'bureta:erlen',
    instr: 'at',
    titulo: () => (I.bureta.erlen ? `Erlenmeyer (${I.bureta.cor().texto})` : 'Erlenmeyer vazio'),
    dica: () => {
      const b = I.bureta;
      const seg = lab3d.st.segurando;
      if (!b.erlen) {
        if (seg?.tipo === 'destilado_av') return 'Clique para colocar o destilado de Acidez Volátil sob a bureta';
        if (seg?.tipo === 'agua') return 'Clique para preparar o BRANCO (50 mL água destilada)';
        return `Clique para pipetar ${I.at.aliquota} mL da amostra + 50 mL água`;
      }
      if (!b.erlen.fenol) return 'Clique com fenolftaleína (ou no frasco rosa ao lado) para adicionar indicador';
      return 'Botão direito para descartar e lavar o Erlenmeyer (ou clique na pia)';
    },
    acao: (ev) => {
      const b = I.bureta;
      const seg = lab3d.st.segurando;
      if (ev?.button === 2 && b.erlen) {
        lab3d.st.piaJatoT = 0.9;
        lab3d.som.tocar('jato');
        app.lab?.executar3D(() => I.at.executar('descartar'), instrTit());
        return;
      }
      if (!b.erlen) {
        if (seg?.tipo === 'destilado_av') {
          lab3d.soltar();
          lab3d.som.tocar('vidro');
          app.lab?.executar3D(() => I.av.executar('titular'), 'av');
          return;
        }
        if (seg?.tipo === 'agua') {
          lab3d.som.tocar('jato');
          const d = worldPos(erl, 0.14);
          lab3d.emitirParticulas(d.clone().add(new THREE.Vector3(0.08, 0.1, 0)), d, { cor: 0xcfe8ff, n: 8 });
          app.lab?.executar3D(() => I.at.executar('branco'), 'at');
          return;
        }
        if (!app.lab?.amostra()) { lab3d.som.tocar('erro'); app.lab?.avisar('Selecione uma amostra primeiro.'); return; }
        lab3d.som.tocar('jato');
        const d = worldPos(erl, 0.14);
        lab3d.emitirParticulas(d.clone().add(new THREE.Vector3(-0.08, 0.12, 0)), d, { cor: corLiquido(app.lab.amostra().props), n: 8 });
        app.lab?.executar3D(() => I.at.executar('pipetar'), 'at');
        return;
      }
      if (!b.erlen.fenol && seg?.tipo === 'fenol') {
        lab3d.st.fenolGotaT = 0.8;
        lab3d.som.tocar('gota');
        app.lab?.executar3D(() => I.at.executar('fenol'), 'at');
        return;
      }
      if (b.erlen && b.dispensado > 0) {
        anotarOuCalcularMenisco();
      } else {
        app.lab?.avisar('Adicione fenolftaleína (frasco rosa) e abra a torneira azul da bureta. Botão direito limpa o Erlenmeyer.');
      }
    },
  });

  // Frasco conta-gotas de fenolftaleína 1% ao lado da chapa (voa sobre o Erlenmeyer ao clicar!)
  const fen = frascoReagenteLiquido({ nome: 'Fenolftaleína', formula: '1 % alc.', faixa: '#db2777', ambar: true, contaGotas: true, corLiquido: 0xfef0f6, escala: 0.85 });
  fen.position.set(0.2, 0, 0.08);
  bu.add(fen);
  lab3d.registrarCorpoMesa(fen, { margem: 0.002 });
  interativo(fen, {
    id: 'bureta:fenol',
    instr: 'at',
    titulo: () => 'Fenolftaleína 1 % (indicador)',
    dica: () => (I.bureta.erlen && !I.bureta.erlen.fenol ? 'Clique para pingar 3 gotas no Erlenmeyer' : 'Prepare o Erlenmeyer antes de adicionar o indicador'),
    acao: () => {
      if (!I.bureta.erlen) { lab3d.som.tocar('erro'); app.lab?.avisar('Prepare o Erlenmeyer primeiro (amostra ou branco).'); return; }
      if (I.bureta.erlen.fenol) { app.lab?.avisar('Indicador já adicionado ao Erlenmeyer.'); return; }
      lab3d.st.fenolGotaT = 0.85;
      lab3d.som.tocar('gota');
      const dest = worldPos(erl, 0.14);
      lab3d.emitirParticulas(dest.clone().add(new THREE.Vector3(0.02, 0.12, 0)), dest, { cor: 0xf472b6, n: 6 });
      app.lab?.executar3D(() => I.at.executar('fenol'), 'at');
    },
  });

  // Frasco de NaOH 0,1 N na bancada (pronto para reabastecer a bureta em 1 clique!)
  const naohB = frascoReagenteLiquido({ nome: 'NaOH 0,1 N', formula: 'NaOH (aq)', faixa: '#1d58c8', plastico: true, corLiquido: 0xeef5ff, corTampa: 0x1d58c8, escala: 0.72 });
  naohB.position.set(-0.21, 0, -0.18);
  bu.add(naohB);
  interativo(naohB, {
    id: 'bureta:naoh',
    instr: 'at',
    titulo: () => 'Frasco NaOH 0,1 N',
    dica: () => 'Clique para encher e zerar a bureta (0,00 mL)',
    acao: () => encherBureta(),
  });

  // Pisseta de água destilada ao lado direito para preparar o BRANCO em 1 clique
  const aguaBr = pisseta({ escala: 0.72, nome: 'Água destilada (Branco)' });
  aguaBr.position.set(0.22, 0, -0.14);
  bu.add(aguaBr);
  interativo(aguaBr, {
    id: 'bureta:branco',
    instr: 'at',
    titulo: () => 'Água destilada · Preparar Branco',
    dica: () => (!I.bureta.erlen ? 'Clique para preparar o branco (50 mL água no Erlenmeyer)' : 'Descarte o Erlenmeyer atual antes de preparar um branco'),
    acao: () => {
      if (I.bureta.erlen) { lab3d.som.tocar('erro'); app.lab?.avisar('Descarte o Erlenmeyer atual (botão direito nele ou clique na pia) primeiro.'); return; }
      lab3d.som.tocar('jato');
      const d = worldPos(erl, 0.14);
      lab3d.emitirParticulas(worldPos(aguaBr, 0.14), d, { cor: 0xcfe8ff, n: 8 });
      app.lab?.executar3D(() => I.at.executar('branco'), 'at');
    },
  });

  // Rack de madeira 2 níveis COM 3 FUROS REAIS para as pipetas volumétricas (5 mL, 10 mL, 25 mL)
  const rackPip = new THREE.Group();
  rackPip.position.set(-0.24, 0, 0.08);
  bu.add(rackPip);
  const baseRack = caixa(0.16, 0.016, 0.082, 'madeira'); baseRack.position.y = 0.008; rackPip.add(baseRack);
  const furosPip = [[-0.045, 0, 0.0095], [0, 0, 0.0095], [0.045, 0, 0.0095]];
  const guiaPip = placaComFuros({ w: 0.16, d: 0.078, esp: 0.012, furos: furosPip, chave: 'madeira' });
  guiaPip.position.y = 0.092;
  rackPip.add(guiaPip);
  for (const sx of [-0.068, 0.068]) {
    const colP = cilindro(0.007, 0.008, 0.076, 'madeira', null, 10);
    colP.position.set(sx, 0.048, 0);
    rackPip.add(colP);
  }
  for (const [fx] of furosPip) {
    const anelB = malha(new THREE.TorusGeometry(0.008, 0.0022, 6, 14), 'madeiraClara');
    anelB.rotation.x = Math.PI / 2;
    anelB.position.set(fx, 0.017, 0);
    rackPip.add(anelB);
  }
  const pipsMap = [];
  [5, 10, 25].forEach((vol, idx) => {
    const pObj = pipeta({ tipo: 'volumetrica', escala: 0.72 + idx * 0.1, getNivel: () => (I.at.aliquota === vol ? 0.75 : 0.15), getCor: () => 0xd9c27a, nome: `Pipeta ${vol} mL` });
    pObj.position.set(-0.045 + idx * 0.045, 0.015, 0);
    rackPip.add(pObj);
    const rp = rotulo(`${vol}mL`, { escala: 0.026 });
    rp.position.set(-0.045 + idx * 0.045, 0.29 + idx * 0.035, 0);
    rackPip.add(rp);
    pipsMap.push({ vol, obj: pObj });

    interativo(pObj, {
      id: `bureta:pipeta:${vol}`,
      instr: 'at',
      titulo: () => `Pipeta volumétrica ${vol} mL`,
      dica: () => (!I.bureta.erlen ? `Clique para pipetar ${vol} mL da amostra + 50 mL de água no Erlenmeyer` : `Alíquota selecionada: ${I.at.aliquota} mL (descarte o Erlenmeyer para nova pipetagem)`),
      acao: () => {
        I.at.aliquota = vol;
        if (I.bureta.erlen) {
          lab3d.som.tocar('clique');
          app.lab?.avisar(`Pipeta ajustada para ${vol} mL. Descarte o Erlenmeyer atual para pipetar nova alíquota.`);
          app.lab?.atualizar();
          return;
        }
        if (!app.lab?.amostra()) { lab3d.som.tocar('erro'); app.lab?.avisar('Selecione uma amostra primeiro.'); return; }
        lab3d.som.tocar('jato');
        const d = worldPos(erl, 0.14);
        lab3d.emitirParticulas(worldPos(pObj, 0.12), d, { cor: corLiquido(app.lab.amostra().props), n: 8 });
        app.lab?.executar3D(() => I.at.executar('pipetar'), 'at');
      },
    });
  });

  const gotaB = esfera(0.0065, 'liquido', 0xeef6ff);
  gotaB.scale.set(0.85, 1.45, 0.85);
  gotaB.position.set(0.015, 0.268, 0.03);
  gotaB.userData.ignorarRaio = true;
  bu.add(gotaB);

  aoAtualizar(bu, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const b = I.bureta;
    gotejando = !!(b.ultimoGotejo && anim.t - b.ultimoGotejo < 0.55);
    gotaB.visible = gotejando;
    if (gotejando) gotaB.position.y = 0.268 - ((anim.t - b.ultimoGotejo) / 0.55) * 0.115;

    // Animação da fenolftaleína pairando sobre o Erlenmeyer
    if (lab3d.st.fenolGotaT > 0) {
      const u = Math.sin((lab3d.st.fenolGotaT / 0.85) * Math.PI);
      fen.position.set(0.2 - u * 0.18, u * 0.24, 0.08 - u * 0.05);
      fen.rotation.z = u * 0.55;
    } else {
      fen.position.set(0.2, 0, 0.08);
      fen.rotation.z = 0;
    }

    // Destaca a pipeta selecionada levantando levemente
    for (const { vol, obj } of pipsMap) {
      const alvoY = I.at.aliquota === vol ? 0.038 : 0.015;
      obj.position.y += (alvoY - obj.position.y) * Math.min(1, dt * 10);
    }
  });

  const rBu = rotulo('Titulação (bureta 10 mL)', { escala: 0.068 }); rBu.position.set(0.02, 0.94, 0); bu.add(rBu);
  clicavel(bu, 'inst:bureta', null, 'Bureta');
  return bu;
}

/** 4) Densímetro / Mostímetro de Babo / Alcoômetro com rack dos 3 fusos + termômetro e empuxo animado. */
export function montarDensimetro(app, yb, lab3d) {
  const I = app.inst;
  const de = grupo('Densímetro', 'inst:dens');
  de.position.set(4.18, yb, -0.92);

  const prov = proveta({
    escala: 1.0,
    raio: 0.044,
    altura: 0.44,
    getNivel: () => (I.dens.s.proveta ? 0.86 : 0),
    getCor: () => (app.lab?.amostra() ? corLiquido(app.lab.amostra().props) : 0xd9c27a),
    baseChave: 'plasticoAzul',
  });
  de.add(prov);

  // Redemoinho ao homogeneizar a proveta
  const swirl = redemoinho({ raio: 0.038, getAtivo: () => lab3d.st.densAgitaT > 0 });
  swirl.position.y = 0.39;
  swirl.userData.ignorarRaio = true;
  de.add(swirl);

  lab3d.registrarAlvo(prov, { raio: 0.085, y: 0.02, aceita: (seg) => seg.tipo === 'amostra' });

  interativo(prov, {
    id: 'dens:proveta',
    instr: 'dens',
    titulo: () => (I.dens.s.proveta ? `Proveta 250 mL (${I.dens.s.homog ? 'homogeneizada ✓' : 'agitar/homogeneizar'})` : 'Proveta graduada 250 mL (vazia)'),
    dica: () => {
      const s = I.dens.s;
      if (!s.proveta) return 'Clique para encher com 250 mL da amostra';
      if (!s.homog) return 'Clique para homogeneizar e eliminar bolhas (botão dir.: esvaziar)';
      return 'Pronta! Clique em um fuso no rack ao lado para imergir (botão dir.: esvaziar)';
    },
    acao: (ev) => {
      const s = I.dens.s;
      if (ev?.button === 2 && s.proveta) {
        lab3d.st.piaJatoT = 0.8;
        lab3d.som.tocar('jato');
        app.lab?.executar3D(() => I.dens.executar('esvaziar'), 'dens');
        return;
      }
      if (!s.proveta) {
        if (!app.lab?.amostra()) { lab3d.som.tocar('erro'); app.lab?.avisar('Selecione uma amostra primeiro.'); return; }
        lab3d.som.tocar('jato');
        const dest = worldPos(prov, 0.44);
        lab3d.emitirParticulas(dest.clone().add(new THREE.Vector3(-0.08, 0.12, 0.04)), dest, { cor: corLiquido(app.lab.amostra().props), n: 10 });
        app.lab?.executar3D(() => I.dens.executar('proveta'), 'dens');
        return;
      }
      if (!s.homog) {
        lab3d.st.densAgitaT = 1.0;
        lab3d.som.tocar('jato');
        app.lab?.executar3D(() => I.dens.executar('homog'), 'dens');
        return;
      }
      if (!s.imerso) {
        lab3d.st.densQuedaT = 1.8;
        lab3d.som.tocar('gota');
        lab3d.emitirRespingo(worldPos(prov, 0.39), app.lab?.amostra() ? corLiquido(app.lab.amostra().props) : 0xd9c27a);
        app.lab?.executar3D(() => I.dens.executar('imergir'), 'dens');
      } else {
        lab3d.som.tocar('bipe');
        app.lab?.executar3D(() => I.dens.executar('ler'), 'dens');
      }
    },
  });

  // Fuso flutuante REALISTA (vidro soprado em gota) dentro da proveta (clicável para ler no menisco!)
  const dens = new THREE.Group();
  de.add(dens);
  const fusoIm = fusoDensimetro({ corLacre: 0x1d58c8, escala: 1.15, label: 'ρ' });
  fusoIm.position.y = -0.14;
  dens.add(fusoIm);

  interativo(dens, {
    id: 'dens:fuso',
    instr: 'dens',
    titulo: () => `Fuso imerso (${I.dens.tipo})`,
    dica: () => 'Clique para ler no menisco (botão dir.: encostar na parede para testar erro)',
    acao: (ev) => {
      if (ev?.button === 2) {
        I.dens.s.encostado = !I.dens.s.encostado;
        lab3d.som.tocar('vidro');
        app.lab?.avisar(I.dens.s.encostado ? 'Fuso encostado na parede da proveta!' : 'Fuso centralizado flutuando livre.');
        app.lab?.atualizar();
        return;
      }
      lab3d.som.tocar('bipe');
      app.lab?.executar3D(() => I.dens.executar('ler'), 'dens');
    },
  });

  // Rack lateral de madeira 2 níveis COM 4 FUROS CIRCULARES REAIS (3 fusos + termômetro)
  const rackD = new THREE.Group();
  rackD.position.set(-0.21, 0, -0.02);
  de.add(rackD);
  const baseRD = caixa(0.22, 0.016, 0.092, 'madeira'); baseRD.position.y = 0.008; rackD.add(baseRD);
  const furosD = [[-0.07, 0, 0.0165], [-0.024, 0, 0.0165], [0.022, 0, 0.0165], [0.07, 0, 0.0105]];
  const guiaRD = placaComFuros({ w: 0.22, d: 0.088, esp: 0.012, furos: furosD, chave: 'madeira' });
  guiaRD.position.y = 0.118;
  rackD.add(guiaRD);
  for (const sx of [-0.096, 0.096]) {
    const colD = cilindro(0.0075, 0.0085, 0.096, 'madeira', null, 10);
    colD.position.set(sx, 0.06, 0);
    rackD.add(colD);
  }
  for (const [fx, , fr] of furosD) {
    const berD = malha(new THREE.TorusGeometry(Math.min(0.012, fr * 0.78), 0.0024, 6, 16), 'madeiraClara');
    berD.rotation.x = Math.PI / 2;
    berD.position.set(fx, 0.017, 0);
    rackD.add(berD);
  }
  const tipos = [
    ['densidade', 'ρ', 0x1d58c8, 'Densímetro (ρ)'],
    ['babo', 'Babo', 0x15803d, 'Mostímetro de Babo'],
    ['alcoometro', '°GL', 0xd97706, 'Alcoômetro Gay-Lussac'],
  ];
  const fusosRack = [];
  tipos.forEach(([tipoId, sigla, corLacre, nomeF], idx) => {
    const fx = -0.07 + idx * 0.046;
    const fG = fusoDensimetro({ corLacre, escala: 0.94, label: sigla });
    // Assentado FIRMEMENTE sobre o berço de madeira (y = 0.017) — NUNCA flutuando no ar!
    fG.position.set(fx, 0.017, 0);
    rackD.add(fG);
    // Anel luminoso de seleção rente à base (indica o fuso selecionado sem levitar a peça!)
    const anelSel = new THREE.Mesh(new THREE.TorusGeometry(0.0155, 0.0024, 6, 20), new THREE.MeshBasicMaterial({ color: 0x2dd4bf }));
    anelSel.rotation.x = Math.PI / 2;
    anelSel.position.set(fx, 0.018, 0);
    anelSel.visible = false;
    anelSel.userData.ignorarRaio = true;
    rackD.add(anelSel);
    const rf = rotulo(sigla, { escala: 0.026 }); rf.position.set(fx, 0.34, 0); rackD.add(rf);
    fusosRack.push({ tipoId, fG, anelSel });

    interativo(fG, {
      id: `dens:tipo:${tipoId}`,
      instr: 'dens',
      titulo: () => nomeF,
      dica: () => (I.dens.s.proveta ? `Clique para escolher e imergir ${nomeF} na proveta` : `Clique para selecionar ${nomeF} (encha a proveta antes de imergir)`),
      acao: () => {
        if (I.dens.s.imerso) {
          I.dens.s.imerso = false;
        }
        I.dens.tipo = tipoId;
        I.dens.nota(`Selecionado: ${tipoId}.`);
        if (I.dens.s.proveta) {
          lab3d.st.densQuedaT = 1.8;
          lab3d.som.tocar('gota');
          lab3d.emitirRespingo(worldPos(prov, 0.39), app.lab?.amostra() ? corLiquido(app.lab.amostra().props) : 0xd9c27a);
          app.lab?.executar3D(() => I.dens.executar('imergir'), 'dens');
        } else {
          lab3d.som.tocar('vidro');
          app.lab?.avisar(`${nomeF} selecionado. Clique na proveta para enchê-la com 250 mL.`);
          app.lab?.render();
        }
      },
    });
  });

  // Termômetro laboratorial de vidro com fundo esmaltado graduado, bulbo vermelho e argola superior
  const termG = new THREE.Group();
  termG.position.set(0.07, 0.017, 0);
  const tBulbo = esfera(0.0068, 'pinturaVermelha', 0xdc2626); tBulbo.scale.set(0.95, 1.35, 0.95); tBulbo.position.y = 0.008; termG.add(tBulbo);
  const tHaste = cilindro(0.0042, 0.0042, 0.25, 'vidro', null, 12); tHaste.position.y = 0.14; termG.add(tHaste);
  const tFundo = caixa(0.0046, 0.22, 0.0012, 'papel', 0xffffff); tFundo.position.set(0, 0.145, -0.001); termG.add(tFundo);
  const tCol = cilindro(0.0014, 0.0014, 0.135, 'pinturaVermelha', 0xdc2626, 8); tCol.position.set(0, 0.082, 0.0012); termG.add(tCol);
  const tArg = malha(new THREE.TorusGeometry(0.005, 0.0014, 6, 12), 'vidro'); tArg.position.y = 0.27; termG.add(tArg);
  rackD.add(termG);
  lab3d.registrarCorpoMesa(termG, { margem: 0.002 });
  const rTm = rotulo('°C', { escala: 0.026 }); rTm.position.set(0.07, 0.34, 0); rackD.add(rTm);
  interativo(termG, {
    id: 'dens:termometro',
    instr: 'dens',
    titulo: () => `Termômetro (${I.dens.s.T.toFixed(1)} °C)`,
    dica: () => 'Clique para medir a temperatura na proveta',
    acao: () => {
      if (!I.dens.s.proveta) { lab3d.som.tocar('erro'); app.lab?.avisar('Encha a proveta antes de medir a temperatura.'); return; }
      lab3d.st.densTermT = 1.0;
      lab3d.som.tocar('bipe');
      app.lab?.executar3D(() => I.dens.executar('termometro'), 'dens');
    },
  });

  aoAtualizar(de, () => {
    const s = I.dens.s;
    dens.visible = s.imerso;
    const tQ = 1.8 - lab3d.st.densQuedaT;
    const bob = lab3d.st.densQuedaT > 0
      ? Math.exp(-tQ * 2.3) * Math.cos(tQ * 11) * 0.036
      : 0;
    dens.position.set(s.encostado ? 0.022 : 0, 0.255 + bob, 0);
    dens.rotation.z = s.encostado ? 0.11 : 0;
    dens.rotation.y = lab3d.st.densQuedaT > 0 ? Math.exp(-tQ * 1.4) * Math.sin(tQ * 6) * 1.4 : 0;

    for (const { tipoId, fG, anelSel } of fusosRack) {
      fG.visible = !(s.imerso && I.dens.tipo === tipoId);
      fG.position.y = 0.017;
      anelSel.visible = I.dens.tipo === tipoId;
    }

    if (lab3d.st.densTermT > 0) {
      const u = Math.sin((lab3d.st.densTermT / 1.0) * Math.PI);
      termG.position.set(0.07 + u * 0.14, 0.017 + u * 0.24, 0);
    } else {
      termG.position.set(0.07, 0.017, 0);
    }
  });

  const rDe = rotulo('Densímetro / alcoômetro', { escala: 0.068 }); rDe.position.set(0, 0.6, 0); de.add(rDe);
  clicavel(de, 'inst:dens', null, 'Densímetro');
  return de;
}

/** 5) Teste qualitativo do iodo (vidro de relógio + conta-gotas animado) e Teste de CO2 (agitação 3D + gelo + manômetro). */
export function montarIodoCO2(app, yb, lab3d) {
  const I = app.inst;

  // --- Placa de Iodo ---
  const pe = grupo('Placa de iodo', 'inst:iodo');
  pe.position.set(-3.42, yb, -0.36);
  const vr = vidroRelogio({
    raio: 0.072,
    getVisivel: () => !!I.ultimoIodo,
    getCorGota: () => (I.ultimoIodo?.positivo ? 0x101448 : 0x9e6c28),
  });
  pe.add(vr);

  const frIodo = frascoReagenteLiquido({ nome: 'Iodo', formula: 'I₂ / KI', faixa: '#92400e', ambar: true, contaGotas: true, corLiquido: 0x6a3210, escala: 0.65 });
  const pisoIodo=.002;
  frIodo.position.set(0.11, pisoIodo, -0.04);
  pe.add(frIodo);

  const executarIodo = () => {
    const a = app.lab?.amostra();
    if (!a) { lab3d.som.tocar('erro'); app.lab?.avisar('Selecione uma amostra antes do teste do iodo.'); return; }
    if (!a.consumir(0.5)) { lab3d.som.tocar('erro'); app.lab?.avisar('Amostra insuficiente.'); return; }
    lab3d.st.iodoGotaT = 0.85;
    lab3d.som.tocar('gota');
    const dest = worldPos(vr, 0.015);
    lab3d.emitirParticulas(dest.clone().add(new THREE.Vector3(0.02, 0.1, 0)), dest, { cor: 0x7c2d12, n: 6 });
    app.lab?.executar3D(() => {
      const r = testeIodo(a);
      I.ultimoIodo = r;
      return r;
    }, 'iodo');
  };

  lab3d.registrarAlvo(vr, { raio: 0.095, y: vr.userData.alturaBorda + .006, aceita: (seg) => seg.tipo === 'iodo' || seg.tipo === 'amostra' });

  interativo(vr, {
    id: 'iodo:placa',
    instr: 'iodo',
    titulo: () => 'Vidro de relógio (Teste do Iodo)',
    dica: () => 'Clique para pingar 1 gota da amostra + 1 gota de iodo/Lugol',
    acao: () => executarIodo(),
  });
  interativo(frIodo, {
    id: 'iodo:frasco',
    instr: 'iodo',
    titulo: () => 'Frasco conta-gotas Iodo / Lugol',
    dica: () => 'Clique para pingar iodo na amostra sobre o vidro de relógio',
    acao: () => executarIodo(),
  });

  aoAtualizar(pe, () => {
    if (lab3d.st.iodoGotaT > 0) {
      const u = Math.sin((lab3d.st.iodoGotaT / 0.85) * Math.PI);
      frIodo.position.set(0.11 - u * 0.1, pisoIodo + u * 0.12, -0.04 + u * 0.04);
      frIodo.rotation.z = u * 0.55;
    } else {
      frIodo.position.set(0.11, pisoIodo, -0.04);
      frIodo.rotation.z = 0;
    }
  });
  const rIo = rotulo('Teste do iodo', { escala: 0.044 }); rIo.position.set(0.03, 0.155, 0); pe.add(rIo);
  clicavel(pe, 'inst:iodo', null, 'Teste do iodo');

  // --- Afrômetro / Teste de CO2 ---
  const co = grupo('Teste de CO2', 'inst:co2');
  co.position.set(1.62, yb, -0.36);

  // Balde térmico VERDADEIRAMENTE OCO com parede dupla, água gelada e cubos de gelo cristalinos dentro da cavidade!
  const baseCoG = new THREE.Group();
  co.add(baseCoG);
  const perfilBalde = [[0, 0], [0.069, 0], [0.077, 0.064], [0.081, 0.068], [0.073, 0.07], [0.067, 0.064], [0.059, 0.012], [0, 0.012]];
  const cubaCo = torno(perfilBalde, 'plasticoAzul', 0x1d4ed8, 28);
  baseCoG.add(cubaCo);
  const aroBalde = malha(new THREE.TorusGeometry(0.076, 0.0032, 8, 28), 'inox');
  aroBalde.rotation.x = Math.PI / 2;
  aroBalde.position.y = 0.069;
  baseCoG.add(aroBalde);
  const aguaGelo = cilindro(0.064, 0.059, 0.036, 'liquido', 0x93c5fd, 24);
  aguaGelo.position.y = 0.031;
  aguaGelo.castShadow = false;
  baseCoG.add(aguaGelo);
  const gelos = new THREE.Group();
  const cubosGelo = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const g1 = caixa(0.016, 0.014, 0.015, 'cristal', 0xe0f2fe);
    const y0 = 0.05 + (i % 2) * 0.005;
    g1.position.set(Math.cos(a) * 0.054, y0, Math.sin(a) * 0.054);
    g1.rotation.set(i * 0.45, i * 0.75, 0.25);
    gelos.add(g1);
    cubosGelo.push({ m: g1, y0, fase: i * 0.9 });
  }
  baseCoG.add(gelos);

  const moldTCo = caixa(0.086, 0.036, 0.012, 'plasticoEscuro');
  moldTCo.position.set(0, 0.036, 0.081);
  moldTCo.rotation.x = -0.12;
  baseCoG.add(moldTCo);
  const visTCo = visorTexto({
    w: 0.078,
    h: 0.03,
    px: 150,
    fundo: '#0c1f2e',
    cor: '#7dd3fc',
    linhas: () => [`${app.lab?.tCO2 ?? 20} °C`],
  });
  visTCo.position.set(0, 0.036, 0.088);
  visTCo.rotation.x = -0.12;
  baseCoG.add(visTCo);

  interativo(baseCoG, {
    id: 'co2:temp',
    instr: 'co2',
    titulo: () => `Temperatura do frasco (${app.lab?.tCO2 ?? 20} °C)`,
    dica: () => 'Clique para alternar temperatura: 4 °C → 10 °C → 15 °C → 20 °C',
    acao: () => {
      if (!app.lab) return;
      const ops = [4, 10, 15, 20];
      app.lab.tCO2 = ops[(ops.indexOf(app.lab.tCO2) + 1) % ops.length];
      lab3d.som.tocar('clique');
      app.lab.avisar(`Temperatura do frasco ajustada para ${app.lab.tCO2} °C.`);
      app.lab.render();
    },
  });

  // Conjunto móvel garrafa + cabeçote + manômetro assentado DENTRO do balde oco (agita fisicamente sem atravessar o fundo!)
  const conjCo = new THREE.Group();
  conjCo.position.y = 0.014;
  co.add(conjCo);
  lab3d.registrarCorpoMesa(conjCo, { getYMin: () => yb + 0.012, margem: 0.001 });

  const garrafaG = new THREE.Group();
  conjCo.add(garrafaG);
  const garr = torno([[0, 0], [0.042, 0], [0.042, 0.15], [0.017, 0.205], [0.014, 0.245]], 'vidro', null, 20);
  garrafaG.add(garr);
  const garrL = cilindro(0.038, 0.038, 0.135, 'liquido', 0xf2bf42, 18); garrL.position.y = 0.072; garrafaG.add(garrL);
  const bol = bolhas({ raio: 0.03, altura: 0.12, getTaxa: () => (lab3d.st.co2AgitaT > 0 ? 1.0 : 0), n: 18, tam: 0.005 });
  bol.position.y = 0.02; garrafaG.add(bol);
  const cab = cilindro(0.018, 0.018, 0.032, 'latao', null, 12); cab.position.y = 0.255; garrafaG.add(cab);

  lab3d.registrarAlvo(garrafaG, { raio: 0.075, y: 0.02, aceita: (seg) => seg.tipo === 'amostra' });

  interativo(garrafaG, {
    id: 'co2:agitar',
    instr: 'co2',
    titulo: () => 'Garrafa com afrômetro',
    dica: () => (app.lab?.agitado ? 'Pressão estabilizada! Clique no manômetro acima para ler (ou clique para agitar de novo)' : 'Clique para agitar o frasco até a pressão de CO₂ estabilizar'),
    acao: () => {
      if (!app.lab?.amostra()) { lab3d.som.tocar('erro'); app.lab?.avisar('Selecione uma amostra primeiro.'); return; }
      app.lab.agitado = true;
      lab3d.st.co2AgitaT = 1.2;
      lab3d.som.tocar('jato');
      app.lab.avisar('Frasco agitado em 3D! Agora clique no manômetro no topo para ler os volumes de CO₂.');
      app.lab.render();
    },
  });

  // Manômetro analógico clicável no topo (com agulha animada de alta resposta durante agitação e equilíbrio de CO₂!)
  const manCo = manometro({
    get: () => {
      let alvo = 0;
      if (I.ultimoCO2) alvo = I.ultimoCO2.pMan;
      else if (app.lab?.agitado && app.lab.amostra()) {
        alvo = testeCO2(app.lab.amostra(), { T: app.lab.tCO2, agitado: true }).pMan;
      }
      // Durante a agitação do frasco, o ponteiro dispara e oscila com a despressurização do gás no headspace!
      if (lab3d.st.co2AgitaT > 0) {
        return Math.min(4, alvo * (0.78 + 0.34 * (1 - lab3d.st.co2AgitaT / 1.2)));
      }
      return alvo;
    },
    min: 0,
    max: 4,
    inicio: 0,
    unidade: 'atm',
    rotulo: 'CO₂',
    raio: 0.052,
    getAtivo: () => lab3d.st.co2AgitaT > 0 || (I.ultimoCO2?.pMan ?? 0) > 0.05 || !!app.lab?.agitado,
    oscilacao: () => (lab3d.st.co2AgitaT > 0 ? 0.38 : 0.045),
    freq: 10.5,
    rigidez: 36,
    amort: 4.4,
  });
  manCo.position.set(0, 0.31, 0);
  conjCo.add(manCo);

  interativo(manCo, {
    id: 'co2:ler',
    instr: 'co2',
    titulo: () => 'Manômetro do Afrômetro (CO₂)',
    dica: () => (app.lab?.agitado ? 'Clique para ler a pressão e calcular volumes de CO₂' : 'Agite a garrafa antes (ou clique aqui para ler sem agitar)'),
    acao: () => {
      const a = app.lab?.amostra();
      if (!a) { lab3d.som.tocar('erro'); app.lab?.avisar('Selecione uma amostra primeiro.'); return; }
      lab3d.som.tocar('bipe');
      app.lab?.executar3D(() => {
        const r = testeCO2(a, { T: app.lab.tCO2, agitado: app.lab.agitado });
        I.ultimoCO2 = r;
        app.lab.agitado = false;
        return r;
      }, 'co2');
    },
  });

  aoAtualizar(co, (anim) => {
    const a = app.lab?.amostra();
    if (a) {
      const c = corLiquido(a.props);
      if (garrL.userData.cor !== c) { garrL.material = material('liquido', undefined, c); garrL.userData.cor = c; }
    }
    gelos.visible = (app.lab?.tCO2 ?? 20) <= 10;
    const t = anim?.t ?? 0;
    if (gelos.visible) {
      for (const cg of cubosGelo) cg.m.position.y = cg.y0 + Math.sin(t * 2.4 + cg.fase) * 0.0018;
    }
    if (lab3d.st.co2AgitaT > 0) {
      const amp = Math.min(1, lab3d.st.co2AgitaT * 1.4);
      conjCo.rotation.z = Math.sin(t * 32) * 0.24 * amp;
      conjCo.position.y = 0.022 + Math.abs(Math.sin(t * 20)) * 0.042 * amp;
    } else {
      conjCo.rotation.z = 0;
      conjCo.position.y = 0.014;
    }
  });

  const rCo = rotulo('Afrômetro (CO₂)', { escala: 0.044 }); rCo.position.set(0, 0.44, 0); co.add(rCo);
  clicavel(co, 'inst:co2', null, 'Teste de CO2');
  return { iodo: pe, co2: co };
}
