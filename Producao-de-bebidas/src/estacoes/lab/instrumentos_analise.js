// Aparelhos analíticos 3D totalmente interativos da bancada:
// 1) Destilador Cazenave-Ferré (TE-0871) com borbulhador, gerador, manta, torneira giratória e coletor clicáveis,
// 2) Picnometria + Balança Analítica 0,0001 g com portas deslizantes, teclas TARA/PESAR/CALC, picnômetro móvel,
//    barquinha para pesagem real de reagentes sólidos, banho 20 °C, prancheta 3D e micro-destilação,
// 3) ABValuer LT2203 com botões POWER/AIR, 5 furos + chave pino, 5 frascos padrão, 3 pipetas de diluição, GL45 e Batfoam.
import * as THREE from '../../../vendor/three.module.js';
import { grupo, aoAtualizar, clicavel, interativo, botao3d, caixa, cilindro, esfera, torno, liquidoTorno, tubo, visorTexto, rotulo, bolhas, espumaSuperficie, V } from '../../render/kit.js';
import { material, malha } from '../../render/temas.js';
import { placaComFuros, molduraPiaInox } from './bancada.js';
import { corLiquido } from '../../sim/cores.js';
import { erlenmeyer, balaoFundoRedondo, balaoVolumetrico, condensadorLiebig, frascoDrechsel, suporteUniversal, mantaAquecimento, chapaAgitadora, balancaAnalitica, graduacoes, pisseta, pipeta, espatula } from '../vidrarias.js';
import { frascoReagenteLiquido } from '../reagentes.js';

const worldPos = (obj, dy = 0) => {
  const v = new THREE.Vector3();
  obj.getWorldPosition(v);
  v.y += dy;
  return v;
};

/** 1) Destilador Cazenave-Ferré (arraste de vapor para acidez volátil — Tecnal TE-0871). */
export function montarAcidezVolatil(app, yb, lab3d) {
  const I = app.inst;
  const av = grupo('Destilador de acidez volátil', 'inst:av');
  av.position.set(1.06, yb, -1.0);

  // Manta aquecedora + balão gerador de vapor (250 mL)
  const manta = mantaAquecimento({ escala: 1.0, getAquecendo: () => I.av.s.aquecendo });
  lab3d.alimentar?.('av', manta, () => {
    I.av.s.aquecendo = I.av.s.ebulicao = false;
  });
  manta.position.set(-0.36, 0, 0);
  av.add(manta);

  interativo(manta.userData.partes.dial, {
    id: 'av:aquecer',
    instr: 'av',
    titulo: () => 'Manta aquecedora (Gerador de vapor)',
    dica: () => {
      const s = I.av.s;
      if (s.aquecendo) return 'Aquecimento ligado · água em ebulição';
      if (!s.gerador) return 'Coloque 250 mL de água destilada no balão gerador primeiro';
      if (!s.conectado) return 'Clique no condensador para conectar o aparelho antes de aquecer';
      return 'Clique para ligar aquecimento (com a torneira vermelha ABERTA para purgar CO₂)';
    },
    acao: () => {
      const s = I.av.s;
      if (s.aquecendo) { app.lab?.avisar('A manta já está aquecendo.'); return; }
      if (!s.gerador || !s.conectado) {
        lab3d.som.tocar('erro');
        app.lab?.avisar(!s.gerador ? 'Clique no balão gerador para colocar 250 mL de água primeiro.' : 'Clique no condensador Liebig para conectar primeiro.');
        return;
      }
      lab3d.pressionarBotao(manta.userData.partes.dial, 'z', -0.005);
      app.lab?.executar3D(() => I.av.executar('aquecer'), 'av');
    },
  });

  const ger = balaoFundoRedondo({
    escala: 1.08,
    getNivel: () => I.av.s.gerador / 250,
    getCor: () => 0xcfe8ff,
    getFervendo: () => I.av.s.aquecendo,
  });
  ger.position.set(-0.36, 0.058, 0);
  av.add(ger);
  // Rolha de borracha preta perfurada firmemente encaixada no gargalo do balão gerador
  const rolhaGer = cilindro(0.029, 0.023, 0.038, 'borracha', null, 18);
  rolhaGer.position.set(-0.36, 0.376, 0);
  av.add(rolhaGer);
  lab3d.registrarAlvo(ger, { raio: 0.11, y: 0.25, aceita: (seg) => seg.tipo === 'agua' });
  interativo(ger, {
    id: 'av:gerador',
    instr: 'av',
    titulo: () => `Balão gerador de vapor (${I.av.s.gerador} mL)`,
    dica: () => (I.av.s.gerador ? '250 mL de água destilada carregados' : 'Clique para encher com 250 mL de água destilada'),
    acao: () => {
      if (I.av.s.gerador) { app.lab?.avisar('Balão gerador já contém 250 mL de água.'); return; }
      lab3d.som.tocar('jato');
      const d = worldPos(ger, 0.28);
      lab3d.emitirParticulas(d.clone().add(new THREE.Vector3(-0.08, 0.1, 0)), d, { cor: 0x99dcff, n: 10 });
      app.lab?.executar3D(() => I.av.executar('agua'), 'av');
    },
  });

  // Suporte universal + garra alinhada ao borbulhador Cazenave-Ferré (Drechsel)
  const sup = suporteUniversal({ altura: 0.72, comGarra: true, yGarra: 0.36 });
  sup.position.set(0.01, 0, 0.017);
  av.add(sup);
  const borb = frascoDrechsel({
    escala: 1.0,
    getNivel: () => I.av.s.borbulhador / 10,
    getCor: () => (app.lab?.amostra() ? corLiquido(app.lab.amostra().props) : 0xd9c27a),
    getBorbulhando: () => I.av.s.aquecendo && I.av.s.torneiraVapor === 'fechada',
  });
  borb.position.set(0.02, 0.21, 0.02);
  av.add(borb);
  lab3d.registrarAlvo(borb, { raio: 0.075, y: 0.26, aceita: (seg) => seg.tipo === 'amostra' });
  interativo(borb, {
    id: 'av:borbulhador',
    instr: 'av',
    titulo: () => `Borbulhador de amostra (${I.av.s.borbulhador} mL)`,
    dica: () => (I.av.s.borbulhador ? '10 mL da amostra carregados' : 'Clique para pipetar 10 mL da amostra no borbulhador'),
    acao: () => {
      if (I.av.s.borbulhador) { app.lab?.avisar('Borbulhador já está com 10 mL da amostra.'); return; }
      if (!app.lab?.amostra()) { lab3d.som.tocar('erro'); app.lab?.avisar('Selecione uma amostra primeiro.'); return; }
      lab3d.som.tocar('jato');
      const d = worldPos(borb, 0.25);
      lab3d.emitirParticulas(d.clone().add(new THREE.Vector3(0, 0.12, 0.05)), d, { cor: corLiquido(app.lab.amostra().props), n: 8 });
      app.lab?.executar3D(() => I.av.executar('amostra'), 'av');
    },
  });

  // Torneira vermelha de desvio de vapor (aberta = purga CO2; fechada = arraste na amostra)
  const torAv = new THREE.Group();
  torAv.position.set(-0.18, 0.48, 0.02);
  av.add(torAv);
  torAv.add(cilindro(0.015, 0.015, 0.032, 'teflon', null, 10));
  const aletaT = caixa(0.076, 0.016, 0.016, 'plasticoVermelho', 0xd63228);
  torAv.add(aletaT);

  interativo(torAv, {
    id: 'av:torneira',
    instr: 'av',
    corDestaque: 0xf97316,
    titulo: () => `Torneira de vapor (${I.av.s.torneiraVapor.toUpperCase()})`,
    dica: () => {
      if (!I.av.s.aquecendo) return 'Ligue a manta aquecedora primeiro (com a torneira aberta para eliminar CO₂)';
      return I.av.s.torneiraVapor === 'aberta'
        ? 'Clique para FECHAR: redireciona o vapor para borbulhar na amostra'
        : 'Clique para ABRIR: desvia o vapor sem passar pela amostra';
    },
    acao: () => {
      if (!I.av.s.aquecendo) { lab3d.som.tocar('erro'); app.lab?.avisar('Ligue o aquecimento primeiro com a torneira aberta para eliminar ar/CO₂.'); return; }
      lab3d.som.tocar('clique');
      app.lab?.executar3D(() => I.av.executar('torneira'), 'av');
    },
  });

  const vaporAtivo = () => I.av.s.aquecendo;
  // Ponte de vapor encaixada DENTRO da rolha do gerador → torneira → borbulhador → entrada exata do condensador (0.236, 0.676, 0.02)
  av.add(tubo([V(-0.36, 0.368, 0), V(-0.36, 0.5, 0.02), V(-0.18, 0.5, 0.02), V(0.008, 0.48, 0.02), V(0.008, 0.24, 0.02)], {
    raio: 0.0075, chave: 'vidro', vidro: true, getFluxo: () => (vaporAtivo() && I.av.s.torneiraVapor === 'fechada' ? 1 : 0), getCor: () => 0xffffff, nParticulas: 12,
  }));
  av.add(tubo([V(-0.18, 0.5, 0.02), V(-0.18, 0.676, 0.02), V(0.242, 0.676, 0.02), V(0.254, 0.662, 0.02)], {
    raio: 0.0075, chave: 'vidro', vidro: true, getFluxo: () => (vaporAtivo() && I.av.s.torneiraVapor === 'aberta' ? 1 : 0), getCor: () => 0xffffff, nParticulas: 10,
  }));
  av.add(tubo([V(0.02, 0.515, 0.02), V(0.02, 0.676, 0.02), V(0.242, 0.676, 0.02), V(0.254, 0.662, 0.02)], {
    raio: 0.0075, chave: 'vidro', vidro: true, getFluxo: () => (vaporAtivo() && I.av.s.torneiraVapor === 'fechada' ? 1 : 0), getCor: () => 0xffffff, nParticulas: 10,
  }));

  // 2º Suporte universal + garra firmando o condensador Liebig (zero vidraria flutuando!)
  const supCond = suporteUniversal({ altura: 0.72, comGarra: true, yGarra: 0.48, lado: -1 });
  supCond.position.set(0.47, 0, 0.017);
  av.add(supCond);

  // Condensador Liebig com juntas esmerilhadas exatas + alongamento curvo apontando dentro do Erlenmeyer coletor
  const cond = condensadorLiebig({ comprimento: 0.48, raio: 0.025, getAgua: () => I.av.s.conectado, getVapor: () => vaporAtivo() });
  cond.position.set(0.46, 0.48, 0.02);
  cond.rotation.z = 0.85;
  const juntaInAv = cilindro(0.0125, 0.0115, 0.028, 'vidroFosco', null, 16);
  juntaInAv.position.set(0, 0.292, 0);
  cond.add(juntaInAv);
  const juntaOutAv = cilindro(0.0115, 0.0125, 0.028, 'vidroFosco', null, 16);
  juntaOutAv.position.set(0, -0.292, 0);
  cond.add(juntaOutAv);
  // Alongamento de vidro curvo caindo exatamente no centro da boca do Erlenmeyer (0.680, 0.188, 0.02)
  const alongAv = tubo([V(0, -0.294, 0), V(-0.022, -0.326, 0), V(-0.074, -0.358, 0)], {
    raio: 0.0068, chave: 'vidro', vidro: true, flanges: false,
  });
  cond.add(alongAv);
  av.add(cond);
  interativo(cond, {
    id: 'av:conectar',
    instr: 'av',
    titulo: () => `Condensador Liebig (${I.av.s.conectado ? 'conectado ✓' : 'desconectado'})`,
    dica: () => (I.av.s.conectado ? 'Conectado e refrigerado com água fria' : 'Clique para acoplar o condensador Liebig ao destilador'),
    acao: () => {
      if (I.av.s.conectado) { app.lab?.avisar('Condensador já conectado.'); return; }
      lab3d.som.tocar('vidro');
      app.lab?.executar3D(() => I.av.executar('conectar'), 'av');
    },
  });

  // Erlenmeyer 250 mL coletor de destilado
  const erlAv = erlenmeyer({
    escala: 0.96,
    getNivel: () => Math.min(1, I.av.s.destiladoML / 150),
    getCor: () => 0xf2f7fc,
  });
  erlAv.position.set(0.68, 0, 0.02);
  av.add(erlAv);

  const levarParaBureta = () => {
    if (I.av.s.destiladoML <= 0) { lab3d.som.tocar('erro'); app.lab?.avisar('Recolha destilado (meta: 100 mL) antes de levar à titulação.'); return; }
    lab3d.som.tocar('vidro');
    app.lab?.executar3D(() => I.av.executar('titular'), 'av');
    app.lab?.focar('bureta');
    app.lab?.avisar('Destilado com fenolftaleína levado sob a bureta! Encha com NaOH, anote V₀ e titule na torneira azul.');
  };

  interativo(erlAv, {
    id: 'av:coletor',
    instr: 'av',
    titulo: () => `Erlenmeyer coletor (${I.av.s.destiladoML} mL)`,
    dica: () => {
      const s = I.av.s;
      if (!s.aquecendo) return 'Aqueça o gerador e feche a torneira vermelha para destilar';
      if (s.destiladoML < 100) return `Clique para recolher +25 mL de destilado (${s.destiladoML}/100 mL) · Botão dir.: levar à bureta`;
      return '100 mL recolhidos! Clique para levar este Erlenmeyer à bureta de titulação';
    },
    acao: (ev) => {
      const s = I.av.s;
      if (ev?.button === 2 && s.destiladoML > 0) { levarParaBureta(); return; }
      if (s.destiladoML >= 100) { levarParaBureta(); return; }
      if (!s.aquecendo || !s.ebulicao) {
        lab3d.som.tocar('erro');
        app.lab?.avisar('Ligue a manta aquecedora e feche a torneira vermelha de vapor para destilar.');
        return;
      }
      lab3d.st.avGotasT = 0.7;
      lab3d.som.tocar('gota');
      const d = worldPos(erlAv, 0.2);
      lab3d.emitirParticulas(d.clone().add(new THREE.Vector3(-0.04, 0.14, 0)), d, { cor: 0xe0f2fe, n: 8, arco: 0.02 });
      app.lab?.executar3D(() => I.av.executar('destilar'), 'av');
    },
  });

  // Visor + 2 botões físicos 3D (TITULAR e LAVAR) ao lado do coletor
  const visAv = visorTexto({ w: 0.25, h: 0.095, px: 220, linhas: () => [`destilado ${I.av.s.destiladoML} mL`, I.av.s.destiladoML >= 100 ? '✓ pronto p/ bureta' : 'meta: 100 mL'] });
  visAv.position.set(0.68, 0.31, 0.14);
  av.add(visAv);

  const btTitAv = botao3d({ w: 0.095, h: 0.014, d: 0.036, texto: 'TITULAR', fundo: '#0f766e' });
  btTitAv.position.set(0.63, 0.002, 0.17);
  av.add(btTitAv);
  interativo(btTitAv, {
    id: 'av:titular',
    instr: 'av',
    titulo: () => 'Levar destilado à Bureta',
    dica: () => 'Clique para transferir o destilado (com fenolftaleína) para a bureta de NaOH',
    acao: () => {
      lab3d.pressionarBotao(btTitAv, 'y', -0.004);
      levarParaBureta();
    },
  });

  const btLavAv = botao3d({ w: 0.082, h: 0.014, d: 0.036, texto: 'LAVAR', fundo: '#475569' });
  btLavAv.position.set(0.73, 0.002, 0.17);
  av.add(btLavAv);
  interativo(btLavAv, {
    id: 'av:reset',
    instr: 'av',
    titulo: () => 'Desmontar e lavar destilador',
    dica: () => 'Clique para desmontar e lavar o Cazenave-Ferré',
    acao: () => {
      lab3d.pressionarBotao(btLavAv, 'y', -0.004);
      lab3d.st.piaJatoT = 0.9;
      lab3d.som.tocar('jato');
      app.lab?.executar3D(() => I.av.executar('reset'), 'av');
    },
  });

  let angTor = 0;
  aoAtualizar(av, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const alvoT = I.av.s.torneiraVapor === 'aberta' ? 0 : Math.PI / 2;
    angTor += (alvoT - angTor) * Math.min(1, dt * 12);
    torAv.rotation.y = angTor;
    const alvoCondY = I.av.s.conectado ? 0.48 : 0.53;
    cond.position.y += (alvoCondY - cond.position.y) * Math.min(1, dt * 10);
  });

  const rAv = rotulo('Cazenave-Ferré (TE-0871)', { escala: 0.07 }); rAv.position.set(0.12, 0.84, 0); av.add(rAv);
  clicavel(av, 'inst:av', null, 'Acidez volátil');
  return av;
}

/** 2) Estação de Picnometria + Balança Analítica 0,0001 g + Pesagem 3D de Reagentes Sólidos + Banho 20 °C + Micro-destilador. */
export function montarPicnometro(app, yb, lab3d) {
  const I = app.inst;
  const pc = grupo('Picnometria', 'inst:picno');
  pc.position.set(2.38, yb, -0.92);

  // Balança analítica 0,0001 g com nível de bolha traseiro, 4 pés reguláveis, 3 portas deslizantes e teclas TARA / PESAR / CALC
  const bal = balancaAnalitica({
    getEnergia: () => lab3d.temEnergia?.('balanca') !== false,
    escala: 1.0,
    getLeitura: (t) => lab3d.leituraBalanca(t),
    getPortaEsq: () => lab3d.st.balPortaEsq,
    getPortaDir: () => lab3d.st.balPortaDir,
    getPortaTopo: () => lab3d.st.balPortaTopo,
    getPes: () => lab3d.st.balPes,
  });
  pc.add(bal);
  const { prato, portaEsq, portaDir, portaTopo, btTara, btPesar, btCalc, nivelBolha, peFL, peFR, peRL, peRR } = bal.userData.partes;
  for (const tecla of [btTara, btPesar, btCalc]) lab3d.alimentar?.('balanca', tecla);
  const pyY = bal.userData.pratoY;
  const pyZ = bal.userData.pratoZ;

  // Nível de bolha traseiro clicável (centraliza a bolha / nivela os 4 pés!) + 4 pés reguláveis individuais!
  interativo(nivelBolha, {
    id: 'bal:nivel',
    instr: 'picno',
    titulo: () => (lab3d.desnivelBalanca().desnivelada ? 'Nível de Bolha Traseiro (⚠ Desnivelada)' : 'Nível de Bolha Traseiro (● Centralizado)'),
    dica: () => 'Clique para nivelar automaticamente os 4 pés reguláveis e centralizar a bolha na mira',
    acao: () => {
      lab3d.nivelarBalanca();
      app.lab?.avisar('Balança analítica nivelada: bolha centralizada na mira traseira ✓.');
    },
  });
  for (const [objPe, keyPe, rotPe] of [
    [peFL, 'fl', 'Pé regulável frontal esquerdo'],
    [peFR, 'fr', 'Pé regulável frontal direito'],
    [peRL, 'rl', 'Pé regulável traseiro esquerdo'],
    [peRR, 'rr', 'Pé regulável traseiro direito'],
  ]) {
    interativo(objPe, {
      id: `bal:pe_${keyPe}`,
      instr: 'picno',
      titulo: () => `${rotPe} (${((lab3d.st.balPes?.[keyPe] ?? 0.5) * 10).toFixed(1)} mm)`,
      dica: () => 'Clique esq.: girar rosca e SUBIR pé (+1,5 mm) · Botão dir.: DESCER pé (-1,5 mm)',
      acao: (ev) => {
        const v = lab3d.ajustarPeBalanca(keyPe, ev?.button === 2 ? -0.15 : 0.15);
        const desn = lab3d.desnivelBalanca().desnivelada;
        app.lab?.avisar(`${rotPe}: ${(v * 10).toFixed(1)} mm · ${desn ? '⚠ Observe a bolha no nível traseiro!' : 'Bolha centrada na mira ✓.'}`);
      },
    });
  }

  // 3 Portas deslizantes da capela de vidro (esquerda, direita e tampa superior!)
  for (const [portaObj, key, nomeP] of [
    [portaEsq, 'balPortaEsq', 'Porta esquerda da capela'],
    [portaDir, 'balPortaDir', 'Porta direita da capela'],
    [portaTopo, 'balPortaTopo', 'Tampa superior deslizante da capela'],
  ]) {
    interativo(portaObj, {
      id: `bal:${key}`,
      instr: 'picno',
      titulo: () => nomeP,
      dica: () => (lab3d.st[key] ? 'Clique para FECHAR a capela corta-vento' : 'Clique para ABRIR a porta de vidro'),
      acao: () => {
        lab3d.st[key] = !lab3d.st[key];
        lab3d.som.tocar('vidro');
        lab3d.agitarBalanca(0.35);
        lab3d.notificar();
      },
    });
  }

  // Botão físico TARA (azul)
  interativo(btTara, {
    id: 'bal:tara',
    instr: 'picno',
    titulo: () => 'Tecla TARA (zerar balança)',
    dica: () => (Math.abs(lab3d.st.balTara) > 0.0001 ? 'Clique para zerar nova tara (botão dir.: limpar tara)' : 'Clique para tarar (zerar) o peso atual no prato'),
    acao: (ev) => {
      lab3d.pressionarBotao(btTara, 'y', -0.004);
      if (ev?.button === 2) {
        lab3d.st.balTara = 0;
        lab3d.agitarBalanca(0.4);
        lab3d.som.tocar('bipe');
        app.lab?.avisar('Tara removida (leitura absoluta).');
        lab3d.notificar();
        return;
      }
      const t = lab3d.tararBalanca();
      app.lab?.avisar(`Balança tarada em ${t.toFixed(4)} g → visor 0.0000 g.`);
    },
  });

  // Botão físico PESAR (verde)
  interativo(btPesar, {
    id: 'bal:pesar',
    instr: 'picno',
    titulo: () => 'Tecla PESAR (registrar massa)',
    dica: () => {
      const s3 = lab3d.st;
      if (!s3.balNoPrato) return 'Coloque o picnômetro ou a barquinha no prato antes de pesar';
      if (s3.balPortaEsq || s3.balPortaDir) return '⚠ Feche as portas de vidro da capela para estabilizar a pesagem';
      if (s3.balNoPrato === 'barquinha') return 'Clique para registrar a massa do reagente sólido na barquinha';
      const ps = I.picno.s;
      if (!ps.conteudo) return 'Clique para pesar o picnômetro vazio (mp)';
      return ps.conteudo.tipo === 'agua' ? 'Clique para pesar cheio com água (mH2O)' : 'Clique para pesar cheio com amostra (ma)';
    },
    acao: () => {
      lab3d.pressionarBotao(btPesar, 'y', -0.004);
      const s3 = lab3d.st;
      if (!s3.balNoPrato) {
        lab3d.som.tocar('erro');
        app.lab?.avisar('Prato vazio! Clique no picnômetro ou na barquinha para colocá-los na balança.');
        return;
      }
      if (lab3d.desnivelBalanca().desnivelada) {
        lab3d.som.tocar('erro');
        app.lab?.avisar('⚠ Balança desnivelada! Ajuste os pés reguláveis (ou clique no nível de bolha traseiro) antes de pesar.');
        return;
      }
      if (s3.balPortaEsq || s3.balPortaDir) {
        lab3d.som.tocar('erro');
        app.lab?.avisar('Corrente de ar! Feche as portas de vidro laterais da capela antes de registrar.');
        return;
      }
      if (s3.balNoPrato === 'barquinha') {
        const liq = lab3d.leituraBalanca(app.motor.anim.t);
        const sol = s3.barquinhaSolido;
        const msg = sol
          ? `Pesagem concluída: ${liq.valor.toFixed(4)} g de ${sol.nome} (${sol.formula})${liq.tarada ? ' [tarado]' : ' [bruto com barquinha]'}.`
          : `Barquinha vazia pesada: ${liq.valor.toFixed(4)} g (use TARA para zerar e adicione reagente sólido).`;
        s3.balUltimoRegistro = msg;
        lab3d.som.tocar('bipe');
        app.registrar(msg);
        app.lab?.avisar(msg);
        lab3d.notificar();
        return;
      }
      // Pesagem do picnômetro (mp, mH2O ou ma)
      const ps = I.picno.s;
      if (Math.abs(s3.balTara) > 0.0001) {
        s3.balTara = 0; // picnometria usa massas absolutas mp, mH2O e ma
      }
      if (!ps.conteudo) {
        if (ps.estado !== 'seco') {
          lab3d.som.tocar('erro');
          app.lab?.avisar('Lave e seque o picnômetro antes (clique no frasco de Álcool 92,8° atrás da balança).');
          return;
        }
        lab3d.som.tocar('bipe');
        app.lab?.executar3D(() => I.picno.executar('pesar_vazio'), 'picno');
        return;
      }
      if (!ps.tampa) {
        lab3d.som.tocar('erro');
        app.lab?.avisar('Coloque a tampa capilar e enxugue o excesso antes de pesar (clique na tampa esmerilhada).');
        return;
      }
      lab3d.som.tocar('bipe');
      app.lab?.executar3D(() => I.picno.executar('pesar'), 'picno');
    },
  });

  // Botão físico CALC (laranja) — calcula ρ20 e consulta a Tabela 5.3
  const calcularPicno = () => {
    lab3d.pressionarBotao(btCalc, 'y', -0.004);
    lab3d.som.tocar('bipe');
    app.lab?.executar3D(() => I.picno.resultado(), 'picno');
  };
  interativo(btCalc, {
    id: 'bal:calc',
    instr: 'picno',
    titulo: () => 'Tecla CALC (ρ20 e Tabela 5.3)',
    dica: () => 'Clique após pesar mp, mH2O e ma para calcular o teor alcoólico (% v/v)',
    acao: () => calcularPicno(),
  });

  // Prato inox da balança
  lab3d.registrarAlvo(prato, {
    raio: 0.068,
    y: 0.01,
    aceita: (seg) => seg.tipo === 'solido' || seg.tipo === 'picnometro' || seg.tipo === 'barquinha',
  });
  interativo(prato, {
    id: 'bal:prato',
    instr: 'picno',
    titulo: () => 'Prato da balança analítica',
    dica: () => {
      const s3 = lab3d.st;
      if (s3.segurando?.tipo === 'solido') return `Clique para despejar espátula de ${s3.segurando.nome} (+0,5 g) na barquinha`;
      if (s3.balNoPrato === 'picnometro') return 'Picnômetro no prato · Clique para retirar para a bancada';
      if (s3.balNoPrato === 'barquinha') return 'Barquinha no prato · Clique para retirar';
      return 'Prato vazio · Clique para colocar o picnômetro sobre o prato';
    },
    acao: () => {
      const s3 = lab3d.st;
      if (s3.segurando?.tipo === 'solido') {
        if (s3.balNoPrato !== 'barquinha') lab3d.alternarBarquinhaNaBalanca();
        const d = worldPos(prato, 0.025);
        const m = lab3d.adicionarSolidoBarquinha(s3.segurando, d.clone().add(new THREE.Vector3(0.04, 0.14, 0.03)), d);
        app.lab?.avisar(`+${s3.segurando.nome}: total ${m.toFixed(4)} g na barquinha (clique PESAR ou adicione mais).`);
        return;
      }
      if (s3.balNoPrato === 'picnometro') {
        lab3d.moverPicnometro('bancada');
      } else if (s3.balNoPrato === 'barquinha') {
        lab3d.alternarBarquinhaNaBalanca();
      } else {
        lab3d.moverPicnometro('balanca');
      }
    },
  });

  // Base de repouso do picnômetro e da tampa capilar na bancada (frente-direita)
  const tapetePic = caixa(0.16, 0.006, 0.11, 'plasticoEscuro', 0x1e293b);
  tapetePic.position.set(0.24, 0.003, 0.21);
  pc.add(tapetePic);

  // Picnômetro móvel de Gay-Lussac 25 mL (voa suavemente em arco entre bancada ↔ balança ↔ interior do banho oco 20 °C!)
  const picnG = new THREE.Group();
  const posPicBancada = V(0.21, 0.006, 0.21);
  const posPicBalanca = V(0, pyY, pyZ);
  const posPicBanho = V(0.4, 0.051, 0);
  picnG.position.copy(posPicBancada);
  pc.add(picnG);
  lab3d.registrarCorpoMesa(picnG, {
    getYMin: () => {
      const x = picnG.position.x, z = picnG.position.z;
      if (Math.hypot(x, z - pyZ) < 0.075) return yb + pyY - 0.001;
      if (Math.abs(x - 0.4) < 0.12 && Math.abs(z) < 0.1) return yb + 0.050;
      return yb + 0.005;
    },
    margem: 0.001,
  });

  // Perfil borossilicato Gay-Lussac 25 mL (fundo côncavo anti-Z-fighting, bojo piriforme suave, gargalo calibrado NS 10/19 e lábio)
  const perfilPicn = [
    [0, 0.0024], [0.018, 0.0012], [0.028, 0.0006],
    [0.0342, 0.0075], [0.0365, 0.0185], [0.0352, 0.031],
    [0.031, 0.045], [0.0225, 0.059], [0.0135, 0.069],
    [0.0098, 0.0755], [0.0096, 0.096], [0.0118, 0.099],
    [0.010, 0.0992], [0.0086, 0.0955],
  ];
  const perfilPicnLiq = [
    [0.026, 0.0038], [0.0325, 0.0085], [0.0346, 0.0185],
    [0.0334, 0.031], [0.0292, 0.045], [0.0208, 0.059],
    [0.012, 0.069], [0.0084, 0.0755], [0.0082, 0.0945],
  ];
  const picn = torno(perfilPicn, 'vidro', null, 32);
  picnG.add(picn);
  // Junta cônica esmerilhada NS 10/19 no gargalo
  const juntaPicn = torno([[0.0101, 0.0775], [0.010, 0.0952]], 'vidroFosco', null, 24);
  picnG.add(juntaPicn);
  // Gravação branca em esmalte vitrificado ("25 mL · 20°C · A") ajustada exatamente à curvatura do ombro!
  if (typeof document !== 'undefined') {
    const cvP = document.createElement('canvas');
    cvP.width = 256; cvP.height = 64;
    const cxP = cvP.getContext('2d');
    cxP.clearRect(0, 0, 256, 64);
    cxP.strokeStyle = 'rgba(248,250,252,0.82)';
    cxP.lineWidth = 2;
    cxP.beginPath(); cxP.moveTo(64, 14); cxP.lineTo(192, 14); cxP.stroke();
    cxP.fillStyle = 'rgba(248,250,252,0.92)';
    cxP.font = 'bold 20px system-ui,sans-serif';
    cxP.textAlign = 'center';
    cxP.fillText('25 mL', 128, 38);
    cxP.font = '600 13px system-ui,sans-serif';
    cxP.fillText('20 °C · ±0,03', 128, 56);
    const texP = new THREE.CanvasTexture(cvP);
    texP.colorSpace = THREE.SRGBColorSpace;
    const faixaP = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0246, 0.0318, 0.014, 28, 1, true),
      new THREE.MeshBasicMaterial({ map: texP, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }),
    );
    faixaP.position.y = 0.051;
    picnG.add(faixaP);
  }
  const corPicnLiq = () => (I.picno.s.conteudo?.tipo === 'agua' ? 0xcfe8ff : (I.picno.s.conteudo?.viaDestilado ? 0xeef6ff : (app.lab?.amostra() ? corLiquido(app.lab.amostra().props) : 0xf4f0d8)));
  const picnLiq = liquidoTorno(
    perfilPicnLiq,
    () => (I.picno.s.conteudo ? (I.picno.s.tampa ? 0.0915 : 0.0825) : 0),
    corPicnLiq,
    28,
    { folga: 0.955, menisco: true },
  );
  picnG.add(picnLiq);
  const bolha = esfera(0.0052, 'vapor');
  bolha.position.set(0.0155, 0.052, 0.0125);
  picnG.add(bolha);

  lab3d.registrarAlvo(picnG, {
    raio: 0.055,
    y: 0.006,
    aceita: (seg) => ['agua', 'alcool', 'amostra', 'destilado_picno'].includes(seg.tipo),
  });

  interativo(picnG, {
    id: 'picno:corpo',
    instr: 'picno',
    titulo: () => {
      const s = I.picno.s;
      const st = s.conteudo ? (s.conteudo.tipo === 'agua' ? 'com água' : 'com amostra') : s.estado === 'seco' ? 'vazio e seco' : 'vazio (lavar antes)';
      return `Picnômetro 25 mL (${st})`;
    },
    dica: () => {
      const seg = lab3d.st.segurando;
      const ps = I.picno.s;
      if (seg?.tipo === 'alcool') return 'Clique para lavar, enxaguar com álcool e secar';
      if (seg?.tipo === 'agua') return 'Clique para encher com água destilada';
      if (seg?.tipo === 'amostra' || seg?.tipo === 'destilado_picno') return 'Clique para encher devagar pela parede (botão dir.: rápido com bolha)';
      if (lab3d.st.picnoLocal === 'balanca') return 'Sobre a balança · Clique para retirar para a bancada';
      if (ps.estado === 'sujo' && !ps.conteudo) return 'Clique para mover à balança (dica: lave com Álcool 92,8° antes de pesar vazio)';
      return 'Clique para colocar sobre o prato da balança analítica';
    },
    acao: (ev) => {
      const seg = lab3d.st.segurando;
      const ps = I.picno.s;
      const dest = worldPos(picnG, 0.1);
      if (seg?.tipo === 'alcool') {
        lab3d.som.tocar('jato');
        lab3d.emitirParticulas(dest.clone().add(new THREE.Vector3(0.05, 0.12, 0)), dest, { cor: 0xe0f2fe, n: 8 });
        app.lab?.executar3D(() => I.picno.executar(ps.conteudo ? 'esvaziar' : 'lavar'), 'picno');
        lab3d.agitarBalanca(0.5);
        return;
      }
      if (seg?.tipo === 'agua') {
        if (ps.conteudo) { lab3d.som.tocar('erro'); app.lab?.avisar('Esvazie o picnômetro antes (use a Pia ou Álcool 92,8°).'); return; }
        if (ps.mp == null) { lab3d.som.tocar('erro'); app.lab?.avisar('Pese o picnômetro vazio (mp) na balança primeiro!'); return; }
        lab3d.som.tocar('jato');
        lab3d.emitirParticulas(dest.clone().add(new THREE.Vector3(0.05, 0.12, 0)), dest, { cor: 0x99dcff, n: 8 });
        app.lab?.executar3D(() => I.picno.executar('encher_agua'), 'picno');
        lab3d.agitarBalanca(0.8);
        return;
      }
      if (seg?.tipo === 'amostra' || seg?.tipo === 'destilado_picno') {
        if (ps.conteudo) { lab3d.som.tocar('erro'); app.lab?.avisar('Esvazie e lave o picnômetro antes (Pia ou Álcool).'); return; }
        if (ps.mH2O == null) { lab3d.som.tocar('erro'); app.lab?.avisar('Pese o picnômetro com água destilada (mH2O) antes da amostra!'); return; }
        if (!app.lab?.amostra()) { lab3d.som.tocar('erro'); app.lab?.avisar('Selecione uma amostra.'); return; }
        lab3d.som.tocar('jato');
        const cor = seg.tipo === 'destilado_picno' ? 0xf0f7ff : corLiquido(app.lab.amostra().props);
        lab3d.emitirParticulas(dest.clone().add(new THREE.Vector3(-0.05, 0.12, 0)), dest, { cor, n: 8 });
        app.lab?.executar3D(() => I.picno.executar(ev?.button === 2 ? 'encher_rapido' : 'encher_amostra'), 'picno');
        if (seg.tipo === 'destilado_picno') lab3d.soltar();
        lab3d.agitarBalanca(0.8);
        return;
      }
      // Mãos livres: move suavemente entre bancada e prato da balança!
      if (lab3d.st.picnoLocal === 'balanca') {
        lab3d.moverPicnometro('bancada');
      } else {
        lab3d.moverPicnometro('balanca');
      }
    },
  });

  // Tampa capilar esmerilhada NS 10/19 clicável com canal capilar interno visível, cabeça octogonal de pega e menisco de transbordo!
  const capG = new THREE.Group();
  const capilar = cilindro(0.0083, 0.0069, 0.023, 'vidroFosco', null, 18);
  capilar.position.y = 0.0115;
  capG.add(capilar);
  const pescocoCap = cilindro(0.0074, 0.0083, 0.007, 'vidro', null, 16);
  pescocoCap.position.y = 0.026;
  capG.add(pescocoCap);
  const cabecaCap = cilindro(0.0132, 0.0098, 0.0105, 'vidro', null, 8);
  cabecaCap.position.y = 0.0345;
  capG.add(cabecaCap);
  const canalCap = cilindro(0.0011, 0.0011, 0.0405, 'inoxEscuro', 0x334155, 8);
  canalCap.position.y = 0.0202;
  capG.add(canalCap);
  const capLiq = cilindro(0.0015, 0.0015, 0.0408, 'liquido', 0xcfe8ff, 8);
  capLiq.position.y = 0.0204;
  capLiq.visible = false;
  capG.add(capLiq);
  const gotaCap = esfera(0.0022, 'liquido', 0xe0f2fe);
  gotaCap.scale.set(1.1, 0.65, 1.1);
  gotaCap.position.y = 0.0408;
  gotaCap.visible = false;
  capG.add(gotaCap);
  capG.position.set(0.285, 0.006, 0.21);
  pc.add(capG);
  lab3d.registrarCorpoMesa(capG, { getYMin: () => yb + 0.005, margem: 0.001 });

  interativo(capG, {
    id: 'picno:tampa',
    instr: 'picno',
    titulo: () => 'Tampa capilar esmerilhada',
    dica: () => (I.picno.s.tampa ? 'Tampa colocada e excesso enxugado ✓' : I.picno.s.conteudo ? 'Clique para encaixar a tampa capilar e enxugar o excesso' : 'Encha o picnômetro antes de colocar a tampa capilar'),
    acao: () => {
      if (!I.picno.s.conteudo) { lab3d.som.tocar('erro'); app.lab?.avisar('Encha o picnômetro com água ou amostra antes de colocar a tampa.'); return; }
      if (I.picno.s.tampa) { app.lab?.avisar('Tampa capilar já encaixada e enxugada.'); return; }
      lab3d.som.tocar('vidro');
      app.lab?.executar3D(() => I.picno.executar('tampa'), 'picno');
      lab3d.agitarBalanca(0.6);
    },
  });

  // Barquinha de pesagem + monte de reagente sólido 3D + espátula (bem visível à esquerda da frente da balança!)
  const bandejaBarq = caixa(0.14, 0.006, 0.11, 'plasticoEscuro', 0x334155);
  bandejaBarq.position.set(-0.22, 0.003, 0.24);
  pc.add(bandejaBarq);

  const barqG = new THREE.Group();
  const posBarqBancada = V(-0.22, 0.006, 0.225);
  barqG.position.copy(posBarqBancada);
  pc.add(barqG);
  lab3d.registrarCorpoMesa(barqG, {
    getYMin: () => (Math.hypot(barqG.position.x, barqG.position.z - pyZ) < 0.075 ? yb + pyY - 0.001 : yb + 0.005),
    margem: 0.001,
  });
  const barqCorpo = torno([[0, 0], [0.034, 0], [0.046, 0.014], [0.044, 0.016], [0.032, 0.003], [0, 0.003]], 'ceramica', 0xf8fafc, 20);
  barqG.add(barqCorpo);
  const monteSol = esfera(0.026, 'cristal', 0xf0f7ff);
  monteSol.scale.set(1.1, 0.45, 1.0);
  monteSol.position.y = 0.008;
  monteSol.visible = false;
  barqG.add(monteSol);

  lab3d.registrarAlvo(barqG, { raio: 0.056, y: 0.005, aceita: (seg) => seg.tipo === 'solido' });
  interativo(barqG, {
    id: 'bal:barquinha',
    instr: 'picno',
    titulo: () => {
      const sol = lab3d.st.barquinhaSolido;
      return sol ? `Barquinha (${sol.nome}: ${sol.massaG.toFixed(3)} g)` : 'Barquinha de pesagem (sólidos)';
    },
    dica: () => {
      const s3 = lab3d.st;
      if (s3.segurando?.tipo === 'solido') return `Clique para despejar +0,5 g de ${s3.segurando.nome} na barquinha`;
      if (s3.balNoPrato === 'barquinha') return 'Na balança · Pegue um reagente sólido na prateleira para pesar (botão dir.: limpar)';
      return 'Clique para colocar a barquinha no prato da balança analítica (pesar sólidos)';
    },
    acao: (ev) => {
      const s3 = lab3d.st;
      if (ev?.button === 2 && s3.barquinhaSolido) {
        lab3d.limparBarquinha();
        app.lab?.avisar('Barquinha esvaziada e limpa.');
        return;
      }
      if (s3.segurando?.tipo === 'solido') {
        if (s3.balNoPrato !== 'barquinha') lab3d.alternarBarquinhaNaBalanca();
        const d = worldPos(barqG, 0.02);
        const m = lab3d.adicionarSolidoBarquinha(s3.segurando, d.clone().add(new THREE.Vector3(0.03, 0.14, 0.02)), d);
        app.lab?.avisar(`Adicionado ${s3.segurando.nome} (${m.toFixed(4)} g na barquinha). Feche as portas e clique PESAR.`);
        return;
      }
      lab3d.alternarBarquinhaNaBalanca();
    },
  });

  // Mini espátula ao lado da barquinha
  const espB = espatula({ escala: 0.85 });
  espB.position.set(-0.22, 0.008, 0.285);
  pc.add(espB);
  interativo(espB, {
    id: 'bal:espatula',
    instr: 'picno',
    titulo: () => 'Espátula inox de pesagem',
    dica: () => 'Clique nos frascos de Ácido cítrico ou K₂S₂O₅ na prateleira para pegar sólido e pesar aqui',
    acao: () => {
      app.lab?.focar('reagentes');
      app.lab?.avisar('Escolha um reagente sólido (Ácido cítrico ou K₂S₂O₅) na prateleira superior para pesar na balança!');
    },
  });

  // Banho termostático 20 °C VERDADEIRAMENTE OCO com TAMPA DE ANÉIS CONCÊNTRICOS (FURO CIRCULAR REAL!),
  // serpentina interna, sonda Pt100, registro de dreno lateral, ondulação da água e painel PID com tecla 20 °C!
  const banhoG = new THREE.Group();
  banhoG.position.set(0.4, 0, 0);
  pc.add(banhoG);
  const bW = 0.285, bH = 0.146, bD = 0.245, bEsp = 0.018;
  const hZoc = 0.016, yZocTopo = 0.008 + hZoc; // 0.024
  const bHWall = bH - hZoc; // 0.130 (y = 0.024 .. 0.154 — zero coplanaridade com zócalo ou fundo!)
  // 4 pés antiderrapantes + zócalo escuro perimetral + carcaça externa branca acima do zócalo + cuba inox interna sem Z-fighting!
  for (const x of [-0.115, 0.115]) for (const z of [-0.095, 0.095]) {
    const pe = cilindro(0.011, 0.013, 0.008, 'borracha', null, 10);
    pe.position.set(x, 0.004, z); banhoG.add(pe);
  }
  const bZocalo = caixa(bW + 0.004, hZoc, bD + 0.004, 'inoxEscuro', 0x334155);
  bZocalo.position.y = 0.008 + hZoc / 2;
  banhoG.add(bZocalo);
  const bFundo = caixa(bW - bEsp * 2 - 0.004, 0.014, bD - bEsp * 2 - 0.004, 'inoxEscovado');
  bFundo.position.y = yZocTopo + 0.007;
  banhoG.add(bFundo);
  const bParEsq = caixa(bEsp, bHWall, bD, 'plastico', 0xeef2f6); bParEsq.position.set(-bW / 2 + bEsp / 2, yZocTopo + bHWall / 2, 0); banhoG.add(bParEsq);
  const bParDir = caixa(bEsp, bHWall, bD, 'plastico', 0xeef2f6); bParDir.position.set(bW / 2 - bEsp / 2, yZocTopo + bHWall / 2, 0); banhoG.add(bParDir);
  const bParTras = caixa(bW - bEsp * 2, bHWall, bEsp, 'plastico', 0xeef2f6); bParTras.position.set(0, yZocTopo + bHWall / 2, -bD / 2 + bEsp / 2); banhoG.add(bParTras);
  const bParFr = caixa(bW - bEsp * 2, bHWall, bEsp, 'plastico', 0xeef2f6); bParFr.position.set(0, yZocTopo + bHWall / 2, bD / 2 - bEsp / 2); banhoG.add(bParFr);
  // Revestimento interno em aço inox escovado (recuado 1,5 mm para dentro da cuba)
  const wCuba = bW - bEsp * 2 - 0.003, dCuba = bD - bEsp * 2 - 0.003, hCuba = bHWall - 0.018;
  const yCubaMid = yZocTopo + 0.014 + hCuba / 2;
  const linEsq = caixa(0.003, hCuba, dCuba, 'inoxEscovado'); linEsq.position.set(-wCuba / 2 + 0.0015, yCubaMid, 0); banhoG.add(linEsq);
  const linDir = caixa(0.003, hCuba, dCuba, 'inoxEscovado'); linDir.position.set(wCuba / 2 - 0.0015, yCubaMid, 0); banhoG.add(linDir);
  const linTr = caixa(wCuba - 0.006, hCuba, 0.003, 'inoxEscovado'); linTr.position.set(0, yCubaMid, -dCuba / 2 + 0.0015); banhoG.add(linTr);
  const linFr = caixa(wCuba - 0.006, hCuba, 0.003, 'inoxEscovado'); linFr.position.set(0, yCubaMid, dCuba / 2 - 0.0015); banhoG.add(linFr);
  // Borda superior inox apoiada exatamente sobre o topo das paredes (y = 0.154 .. 0.166)
  const yWallTopo = yZocTopo + bHWall; // 0.154
  const bordaBanho = molduraPiaInox(bW + 0.01, bD + 0.01, bW - bEsp * 2, bD - bEsp * 2, 0.01, 'inox');
  bordaBanho.position.y = yWallTopo + 0.012;
  banhoG.add(bordaBanho);

  // Tampa superior inox rebaixada DENTRO da abertura de bordaBanho (folga 2 mm — zero sobreposição!) com FURO CIRCULAR REAL (Ø 136 mm)
  const tampaBanho = placaComFuros({
    w: bW - bEsp * 2 - 0.004,
    d: bD - bEsp * 2 - 0.004,
    esp: 0.005,
    furos: [[0, 0, 0.068]],
    chave: 'inoxEscovado',
  });
  tampaBanho.position.y = yWallTopo + 0.007;
  banhoG.add(tampaBanho);
  const anelConc = malha(new THREE.TorusGeometry(0.068, 0.0042, 8, 28), 'inox');
  anelConc.rotation.x = Math.PI / 2;
  anelConc.position.y = yWallTopo + 0.011;
  banhoG.add(anelConc);
  const anelConcExt = malha(new THREE.TorusGeometry(0.08, 0.0022, 6, 28), 'inoxEscuro');
  anelConcExt.rotation.x = Math.PI / 2;
  anelConcExt.position.y = yWallTopo + 0.009;
  banhoG.add(anelConcExt);
  // Sonda Pt100 de temperatura inox no canto traseiro esquerdo + registro lateral de drenagem em latão!
  const sondaPt = cilindro(0.004, 0.004, 0.13, 'inox', null, 10);
  sondaPt.position.set(-0.095, 0.114, -0.075);
  banhoG.add(sondaPt);
  const cabPt = cilindro(0.008, 0.008, 0.024, 'plasticoEscuro', null, 12);
  cabPt.position.set(-0.095, 0.178, -0.075);
  banhoG.add(cabPt);
  const drenoB = cilindro(0.007, 0.008, 0.032, 'latao', null, 10);
  drenoB.rotation.z = Math.PI / 2;
  drenoB.position.set(bW / 2 + 0.014, 0.044, 0.02);
  banhoG.add(drenoB);
  const manopDreno = caixa(0.008, 0.026, 0.012, 'plasticoVermelho', 0xdc2626);
  manopDreno.position.set(bW / 2 + 0.022, 0.058, 0.02);
  banhoG.add(manopDreno);

  // Serpentina térmica tubular no fundo da cuba oca + grade perfurada de apoio
  const serpPts = [V(-0.09, 0.042, -0.065), V(0.09, 0.042, -0.065), V(0.09, 0.042, -0.022), V(-0.09, 0.042, -0.022), V(-0.09, 0.042, 0.022), V(0.09, 0.042, 0.022), V(0.09, 0.042, 0.065), V(-0.09, 0.042, 0.065)];
  banhoG.add(tubo(serpPts, { raio: 0.0045, chave: 'inox', flanges: false }));
  const gradeBanho = placaComFuros({
    w: wCuba - 0.008,
    d: dCuba - 0.008,
    esp: 0.004,
    furos: [[-0.075, -0.048, 0.016], [0, -0.048, 0.016], [0.075, -0.048, 0.016], [-0.075, 0.048, 0.016], [0, 0.048, 0.016], [0.075, 0.048, 0.016]],
    chave: 'inoxEscuro',
  });
  gradeBanho.position.y = 0.051;
  banhoG.add(gradeBanho);

  // Volume de água termostática translúcida + anéis concêntricos animados de circulação!
  const aguaBanho = caixa(wCuba - 0.01, 0.082, dCuba - 0.01, 'liquido', 0x6ec3f5);
  aguaBanho.position.set(0, 0.09, 0);
  aguaBanho.castShadow = false;
  banhoG.add(aguaBanho);
  const ondasBanho = [];
  for (let i = 0; i < 2; i++) {
    const ond = malha(new THREE.TorusGeometry(0.022, 0.0018, 6, 24), 'liquido', 0xdbf4ff);
    ond.rotation.x = Math.PI / 2;
    ond.position.y = 0.132;
    ond.userData.ignorarRaio = true;
    banhoG.add(ond);
    ondasBanho.push(ond);
  }
  aoAtualizar(banhoG, (anim) => {
    const t = anim?.t ?? 0;
    ondasBanho.forEach((o, i) => {
      o.visible = lab3d.temEnergia?.('banho') !== false;
      if (!o.visible) return;
      const u = (t * 0.65 + i * 0.5) % 1;
      o.scale.setScalar(0.5 + u * 2.1);
    });
  });

  // Controlador PID digital frontal (acima do zócalo escuro, sem sobreposição!) com 2 LEDs e tecla física 20°C
  const painelBanho = caixa(0.225, 0.092, 0.016, 'plasticoEscuro', 0x0f172a);
  painelBanho.position.set(0, 0.088, bD / 2 + 0.0085);
  banhoG.add(painelBanho);
  const ledBanho = esfera(0.0052, 'led');
  ledBanho.position.set(-0.096, 0.116, bD / 2 + 0.0175);
  banhoG.add(ledBanho);
  const ledBanhoTerm = esfera(0.0044, 'ledAmarelo');
  ledBanhoTerm.position.set(-0.096, 0.098, bD / 2 + 0.0175);
  banhoG.add(ledBanhoTerm);
  const visBanho = visorTexto({ w: 0.145, h: 0.068, px: 240, fundo: '#0f242c', cor: '#7af0c4', linhas: () => lab3d.temEnergia?.('banho') === false
    ? ['SEM ENERGIA'] : [`${I.picno.s.T.toFixed(1)} °C`, I.picno.s.T <= 20.05 ? '20 °C OK ✓' : 'RESFRIANDO'] });
  visBanho.position.set(-0.018, 0.088, bD / 2 + 0.018); banhoG.add(visBanho);
  aoAtualizar(banhoG, () => { ledBanho.visible = ledBanhoTerm.visible = lab3d.temEnergia?.('banho') !== false; });
  lab3d.alimentar?.('banho', banhoG);
  const btBanho = botao3d({ w: 0.044, h: 0.01, d: 0.032, texto: '20°C', fundo: '#0284c7' });
  btBanho.rotation.x = Math.PI / 2;
  btBanho.position.set(0.082, 0.088, bD / 2 + 0.0165);
  banhoG.add(btBanho);

  interativo(banhoG, {
    id: 'picno:banho',
    instr: 'picno',
    titulo: () => `Banho termostático (${I.picno.s.T.toFixed(1)} °C)`,
    dica: () => (lab3d.st.picnoLocal === 'banho' ? 'Picnômetro imerso no banho · Clique para levar de volta à balança (20,0 °C)' : 'Clique para mergulhar o picnômetro no banho oco e equilibrar a 20,0 °C'),
    acao: () => {
      if (lab3d.st.picnoLocal === 'banho') {
        app.lab?.executar3D(() => I.picno.executar('banho'), 'picno');
        lab3d.moverPicnometro('balanca');
      } else {
        lab3d.emitirRespingo(worldPos(banhoG, 0.124), 0xbae6fd);
        lab3d.moverPicnometro('banho');
        app.lab?.executar3D(() => I.picno.executar('banho'), 'picno');
      }
    },
  });

  // Prancheta analítica 3D (anota mp, mH2O, ma ao vivo e calcula ao clicar!)
  const cadG = new THREE.Group();
  cadG.position.set(0.42, 0.008, 0.24);
  cadG.rotation.y = -0.22;
  pc.add(cadG);
  const tabua = caixa(0.19, 0.008, 0.14, 'madeira'); cadG.add(tabua);
  const folhaVis = visorTexto({
    w: 0.175,
    h: 0.125,
    px: 260,
    fundo: '#f8fafc',
    cor: '#0f172a',
    tituloCor: '#0f766e',
    linhas: () => {
      const s = I.picno.s;
      return [
        { t: 'PICNOMETRIA', bold: true },
        { t: `mp:   ${s.mp != null ? s.mp.toFixed(4) : '—'} g` },
        { t: `mH2O: ${s.mH2O != null ? s.mH2O.toFixed(4) : '—'} g` },
        { t: `ma:   ${s.ma != null ? s.ma.toFixed(4) : '—'} g` },
      ];
    },
  });
  folhaVis.rotation.x = -Math.PI / 2;
  folhaVis.position.y = 0.0055;
  cadG.add(folhaVis);
  interativo(cadG, {
    id: 'picno:caderno',
    instr: 'picno',
    titulo: () => 'Caderno de pesagens (mp · mH2O · ma)',
    dica: () => 'Clique para calcular ρ20 e consultar a Tabela 5.3',
    acao: () => calcularPicno(),
  });

  // Mini frascos de acesso rápido atrás da estação (afastados da balança e do banho — ZERO sobreposição!)
  const alcPic = frascoReagenteLiquido({ nome: 'Álcool 92,8°', formula: 'Secagem', faixa: '#dc2626', ambar: true, corLiquido: 0xf0f7ff, corTampa: 0xdc2626, escala: 0.68 });
  alcPic.position.set(0.31, 0, -0.255);
  pc.add(alcPic);
  interativo(alcPic, {
    id: 'picno:alcool',
    instr: 'picno',
    titulo: () => 'Álcool 92,8° INPM (lavar e secar picnômetro)',
    dica: () => (I.picno.s.conteudo ? 'Clique para esvaziar, lavar com álcool e secar o picnômetro' : 'Clique para lavar, enxaguar com álcool e secar o picnômetro'),
    acao: () => {
      lab3d.som.tocar('jato');
      const d = worldPos(picnG, 0.09);
      lab3d.emitirParticulas(worldPos(alcPic, 0.12), d, { cor: 0xe0f2fe, n: 8 });
      app.lab?.executar3D(() => I.picno.executar(I.picno.s.conteudo ? 'esvaziar' : 'lavar'), 'picno');
      lab3d.agitarBalanca(0.5);
    },
  });

  const aguaPic = pisseta({ escala: 0.72, nome: 'Água destilada (picnômetro)' });
  aguaPic.position.set(0.20, 0, -0.255);
  pc.add(aguaPic);
  interativo(aguaPic, {
    id: 'picno:agua',
    instr: 'picno',
    titulo: () => 'Pisseta de Água Destilada',
    dica: () => {
      const s = I.picno.s;
      if (s.destilado && !s.destilado.completado) return 'Clique para completar o balão de destilado até 50 mL';
      return 'Clique para encher o picnômetro com água destilada (após pesar mp)';
    },
    acao: () => {
      const s = I.picno.s;
      if (s.destilado && !s.destilado.completado) {
        lab3d.som.tocar('jato');
        lab3d.emitirParticulas(worldPos(aguaPic, 0.14), worldPos(vol50, 0.18), { cor: 0x99dcff, n: 8 });
        app.lab?.executar3D(() => I.picno.completar(), 'picno');
        return;
      }
      if (s.conteudo) { lab3d.som.tocar('erro'); app.lab?.avisar('Esvazie o picnômetro primeiro (clique no Álcool 92,8° ou Pia).'); return; }
      if (s.mp == null) { lab3d.som.tocar('erro'); app.lab?.avisar('Pese o picnômetro vazio (mp) antes de encher com água.'); return; }
      lab3d.som.tocar('jato');
      lab3d.emitirParticulas(worldPos(aguaPic, 0.14), worldPos(picnG, 0.1), { cor: 0x99dcff, n: 8 });
      app.lab?.executar3D(() => I.picno.executar('encher_agua'), 'picno');
      lab3d.agitarBalanca(0.8);
    },
  });

  // Micro-destilação simples (Fig. 5.1) à esquerda da balança: chapa + balão + rolha + termômetro + suporte/garra + condensador conectado + alongamento no vol50
  const md = new THREE.Group();
  md.position.set(-0.39, 0, -0.03);
  pc.add(md);
  const chapaMd = chapaAgitadora({ escala: 0.62, getAquecendo: () => lab3d.st.mdFervendoT > 0, getAgitando: () => false });
  lab3d.alimentar?.('balanca', chapaMd, () => { lab3d.st.mdFervendoT = 0; });
  md.add(chapaMd);
  const balaoMd = balaoFundoRedondo({
    escala: 0.72,
    lateral: false,
    getNivel: () => (I.picno.s.destilado ? 0.45 : 0.22),
    getCor: () => (app.lab?.amostra() ? corLiquido(app.lab.amostra().props) : 0xd9c27a),
    getFervendo: () => lab3d.st.mdFervendoT > 0,
  });
  balaoMd.position.set(0, chapaMd.userData.topoY, 0);
  md.add(balaoMd);
  lab3d.alimentar?.('balanca', balaoMd);
  // Rolha de borracha preta vedando o gargalo do balão + cabeça de destilação + termômetro coaxial com bulbo vermelho
  const rolhaMd = cilindro(0.02, 0.016, 0.028, 'borracha', null, 14);
  rolhaMd.position.set(0, 0.255, 0);
  md.add(rolhaMd);
  const termMd = new THREE.Group();
  termMd.position.set(0, 0.275, 0);
  termMd.add(cilindro(0.0032, 0.0032, 0.145, 'vidro', null, 10));
  const bulboTermMd = esfera(0.0052, 'pinturaVermelha', 0xdc2626); bulboTermMd.position.y = -0.072; termMd.add(bulboTermMd);
  const colTermMd = cilindro(0.0014, 0.0014, 0.085, 'pinturaVermelha', 0xdc2626, 8); colTermMd.position.y = -0.022; termMd.add(colTermMd);
  md.add(termMd);

  // Ponte de vapor → condensador Liebig orientado exatamente entre pInMd e pOutMd + alongamento curvo entrando no balão de 50 mL
  const pInMd = V(0.068, 0.275, 0.025);
  const pOutMd = V(0.192, 0.21, 0.095);
  const dirCondMd = pInMd.clone().sub(pOutMd).normalize();
  const distCondMd = pInMd.distanceTo(pOutMd);
  const midCondMd = pInMd.clone().add(pOutMd).multiplyScalar(0.5);

  md.add(tubo([V(0, 0.25, 0), V(0, 0.292, 0), V(0.032, 0.295, 0.01), pInMd], {
    raio: 0.0052, chave: 'vidro', vidro: true, getFluxo: () => (lab3d.st.mdFervendoT > 0 ? 1 : 0), getCor: () => 0xffffff, nParticulas: 8, flanges: false,
  }));
  const condMd = condensadorLiebig({ comprimento: distCondMd / 1.24, raio: 0.0145, getAgua: () => true, getVapor: () => lab3d.st.mdFervendoT > 0 });
  condMd.position.copy(midCondMd);
  condMd.quaternion.setFromUnitVectors(V(0, 1, 0), dirCondMd);
  md.add(condMd);
  for (const ptJ of [pInMd, pOutMd]) {
    const jMd = cilindro(0.0082, 0.0076, 0.018, 'vidroFosco', null, 12);
    jMd.position.copy(ptJ);
    jMd.quaternion.setFromUnitVectors(V(0, 1, 0), dirCondMd);
    md.add(jMd);
  }
  // Alongamento curvo caindo exatamente dentro do gargalo de vol50 (0.20, 0.183, 0.10)
  md.add(tubo([pOutMd, V(0.2, 0.198, 0.1), V(0.2, 0.168, 0.1)], {
    raio: 0.0044, chave: 'vidro', vidro: true, flanges: false,
  }));
  // Mini suporte universal com haste inox + mufa + garra azul posicionado atrás da chapa (ZERO sobreposição com chapaMd e vol50!)
  const supMdX = 0.155, supMdZ = -0.115;
  const baseSupMd = caixa(0.10, 0.012, 0.084, 'ferro'); baseSupMd.position.set(supMdX, 0.006, supMdZ); md.add(baseSupMd);
  const hasteSupMd = cilindro(0.0045, 0.0045, 0.32, 'inox', null, 10); hasteSupMd.position.set(supMdX, 0.168, supMdZ); md.add(hasteSupMd);
  const mufaMd = caixa(0.018, 0.02, 0.018, 'ferro'); mufaMd.position.set(supMdX, midCondMd.y, supMdZ); md.add(mufaMd);
  const pHasteMd = V(supMdX, midCondMd.y, supMdZ);
  const vecGarra = midCondMd.clone().sub(pHasteMd);
  const bracoGarraMd = cilindro(0.0036, 0.0036, vecGarra.length(), 'inox', null, 8);
  bracoGarraMd.position.copy(pHasteMd).lerp(midCondMd, 0.5);
  bracoGarraMd.quaternion.setFromUnitVectors(V(0, 1, 0), vecGarra.clone().normalize());
  md.add(bracoGarraMd);
  const colarGarraMd = malha(new THREE.TorusGeometry(0.0165, 0.0035, 8, 16), 'plasticoAzul');
  colarGarraMd.position.copy(midCondMd);
  colarGarraMd.quaternion.setFromUnitVectors(V(0, 0, 1), dirCondMd);
  md.add(colarGarraMd);

  const iniciarMicrodest = (frac = 0.6) => {
    const a = app.lab?.amostra();
    if (!a) { lab3d.som.tocar('erro'); app.lab?.avisar('Selecione uma amostra primeiro.'); return; }
    if (I.picno.s.destilado) { app.lab?.avisar('Destilado já preparado! Clique no balão volumétrico de 50 mL.'); return; }
    lab3d.st.mdFervendoT = 3.2;
    lab3d.som.tocar('jato');
    app.lab?.executar3D(() => I.picno.destilar(a, frac), 'picno');
  };

  interativo(chapaMd, {
    id: 'picno:destilar',
    instr: 'picno',
    titulo: () => 'Micro-destilação (fermentados)',
    dica: () => (I.picno.s.destilado ? 'Destilado recolhido! Complete no balão volumétrico 50 mL' : 'Clique: destilar 50 mL → 60 % (botão dir.: interromper cedo 30 %)'),
    acao: (ev) => iniciarMicrodest(ev?.button === 2 ? 0.3 : 0.6),
  });
  interativo(balaoMd, {
    id: 'picno:balao_md',
    instr: 'picno',
    titulo: () => 'Balão de micro-destilação (50 mL)',
    dica: () => (I.picno.s.destilado ? 'Destilação realizada' : 'Clique para destilar 50 mL da amostra fermentada (60 %)'),
    acao: (ev) => iniciarMicrodest(ev?.button === 2 ? 0.3 : 0.6),
  });

  const vol50 = balaoVolumetrico({
    escala: 0.65,
    getNivel: () => (I.picno.s.destilado ? (I.picno.s.destilado.completado ? 0.96 : 0.56) : 0.08),
    getCor: () => 0xeef6ff,
    comRolha: false,
  });
  vol50.position.set(0.2, 0, 0.1);
  md.add(vol50);

  lab3d.registrarAlvo(vol50, { raio: 0.055, y: 0.008, aceita: (seg) => seg.tipo === 'agua' });
  interativo(vol50, {
    id: 'picno:vol50',
    instr: 'picno',
    titulo: () => {
      const d = I.picno.s.destilado;
      return !d ? 'Balão volumétrico 50 mL (vazio)' : d.completado ? 'Destilado 50 mL (pronto ✓)' : 'Destilado incompleto (~30 mL)';
    },
    dica: () => {
      const d = I.picno.s.destilado;
      if (!d) return 'Inicie a micro-destilação na chapa ao lado (necessário para fermentados)';
      if (!d.completado) return 'Clique para completar até o traço de 50 mL com água destilada';
      return 'Clique para transferir o destilado para o picnômetro (ou pegar na mão)';
    },
    acao: () => {
      const s = I.picno.s;
      if (!s.destilado) { app.lab?.avisar('Clique na chapa aquecedora ao lado para destilar a amostra fermentada primeiro.'); return; }
      if (!s.destilado.completado) {
        lab3d.som.tocar('jato');
        const d = worldPos(vol50, 0.17);
        lab3d.emitirParticulas(d.clone().add(new THREE.Vector3(0.06, 0.1, 0)), d, { cor: 0x99dcff, n: 8 });
        app.lab?.executar3D(() => I.picno.completar(), 'picno');
        return;
      }
      // Se o picnômetro estiver pronto (mH2O pesado e vazio), já despeja; senão segura na mão!
      if (s.conteudo === null && s.mH2O != null) {
        lab3d.som.tocar('jato');
        lab3d.emitirParticulas(worldPos(vol50, 0.16), worldPos(picnG, 0.1), { cor: 0xeef6ff, n: 8 });
        app.lab?.executar3D(() => I.picno.executar('encher_amostra'), 'picno');
        lab3d.agitarBalanca(0.8);
      } else {
        lab3d.segurar({ tipo: 'destilado_picno', label: 'Balão 50 mL (Destilado)', cor: '#bae6fd' });
        app.lab?.avisar('Destilado 50 mL pronto na mão! Após pesar mH2O e secar o picnômetro, clique no picnômetro para encher.');
      }
    },
  });

  // Animação suave do picnômetro, tampa capilar e barquinha de sólidos
  const posAtualPic = posPicBancada.clone();
  const posAtualBarq = posBarqBancada.clone();
  aoAtualizar(pc, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const k = Math.min(1, dt * 8.5);
    const s = I.picno.s;
    const s3 = lab3d.st;

    // Movimento parabólico suave do picnômetro
    const alvoPic = s3.picnoLocal === 'balanca' ? posPicBalanca : s3.picnoLocal === 'banho' ? posPicBanho : posPicBancada;
    const distPic = posAtualPic.distanceTo(alvoPic);
    posAtualPic.lerp(alvoPic, k);
    picnG.position.copy(posAtualPic);
    if (distPic > 0.01) picnG.position.y += Math.min(0.14, distPic * 0.45);

    const temLiq = !!s.conteudo;
    const c = corPicnLiq();
    bolha.visible = !!s.bolha && temLiq;
    capLiq.visible = !!(s.tampa && temLiq);
    gotaCap.visible = !!(s.tampa && temLiq);
    if (capLiq.userData.cor !== c) {
      capLiq.material = material('liquido', undefined, c);
      capLiq.userData.cor = c;
      gotaCap.material = material('liquido', undefined, c);
    }

    // Tampa capilar encaixa com precisão dentro da junta esmerilhada NS 10/19 (y = +0.076) ou repousa no tapete!
    const alvoCap = s.tampa
      ? V(picnG.position.x, picnG.position.y + 0.076, picnG.position.z)
      : V(0.285, 0.006, 0.21);
    capG.position.lerp(alvoCap, Math.min(1, dt * 12));

    // Movimento suave da barquinha entre bandeja e prato da balança
    const alvoBarq = s3.balNoPrato === 'barquinha' ? posPicBalanca : posBarqBancada;
    const distB = posAtualBarq.distanceTo(alvoBarq);
    posAtualBarq.lerp(alvoBarq, k);
    barqG.position.copy(posAtualBarq);
    if (distB > 0.01) barqG.position.y += Math.min(0.14, distB * 0.45);

    const sol = s3.barquinhaSolido;
    monteSol.visible = !!(sol && sol.massaG > 0.01);
    if (monteSol.visible) {
      const f = Math.min(1.35, 0.45 + sol.massaG * 0.16);
      monteSol.scale.set(f, f * 0.45, f * 0.92);
      const corS = sol.corHex || 0xf0f7ff;
      if (monteSol.userData.cor !== corS) { monteSol.material = material('cristal', undefined, corS); monteSol.userData.cor = corS; }
    }
  });

  const rPc = rotulo('Balança Analítica & Picnometria', { escala: 0.07 }); rPc.position.set(0.04, 0.44, 0); pc.add(rPc);
  clicavel(pc, 'inst:picno', null, 'Picnometria');
  return pc;
}

/** 3) ABValuer LT2203 com botões físicos POWER/AIR, 5 furos de calibração + pino, 5 frascos padrão, 3 diluições e GL45. */
export function montarABValuer(app, yb, lab3d) {
  const I = app.inst;
  const ab = grupo('ABValuer', 'inst:abv');
  ab.position.set(3.24, yb, -0.92);

  // Tapete de silicone + BASE DE DOCKING VERTICAL dedicada (o ABValuer repousa EM PÉ no suporte — NUNCA deitado esmagando os botões!)
  const tapete = caixa(0.34, 0.006, 0.2, 'plasticoEscuro', 0x1e293b);
  tapete.position.set(0.02, 0.003, 0.02);
  ab.add(tapete);
  const bercoAbv = new THREE.Group();
  bercoAbv.position.set(-0.075, 0.006, 0.02);
  ab.add(bercoAbv);
  const baseDock = cilindro(0.056, 0.062, 0.024, 'plasticoEscuro', 0x0f172a, 24); baseDock.position.y = 0.012; bercoAbv.add(baseDock);
  const copoProt = torno([[0, 0], [0.036, 0], [0.038, 0.132], [0.032, 0.132], [0.03, 0.01], [0, 0.01]], 'plasticoEscuro', 0x1e293b, 24);
  copoProt.position.y = 0.014; bercoAbv.add(copoProt);
  const aroDock = malha(new THREE.TorusGeometry(0.036, 0.005, 8, 24), 'plasticoAzul', 0x0284c7);
  aroDock.rotation.x = Math.PI / 2; aroDock.position.y = 0.144; bercoAbv.add(aroDock);

  const mod = new THREE.Group();
  mod.position.set(-0.075, 0.006, 0.02);
  ab.add(mod);
  // A animação controla a altura; a chave de calibração oculta não interfere no apoio.

  // Carcaça ergonômica esculpida do ABValuer LT2203 com cúpula superior, friso azul, colar inox e rosca GL45
  const corpoAb = torno([
    [0.024, 0.14],
    [0.038, 0.165],
    [0.044, 0.19],
    [0.045, 0.365],
    [0.041, 0.388],
    [0.028, 0.398],
    [0, 0.4],
  ], 'plastico', 0xf6f8fa, 28);
  corpoAb.scale.set(1.04, 1, 0.88);
  mod.add(corpoAb);
  const faixaAb = cilindro(0.046, 0.046, 0.014, 'plasticoAzul', 0x0284c7, 24);
  faixaAb.scale.set(1.04, 1, 0.88);
  faixaAb.position.y = 0.21;
  mod.add(faixaAb);
  const colarInoxAb = cilindro(0.03, 0.034, 0.02, 'inox', null, 20);
  colarInoxAb.position.y = 0.15;
  mod.add(colarInoxAb);
  const roscaGL = cilindro(0.025, 0.025, 0.018, 'plasticoEscuro', 0x0f172a, 18);
  roscaGL.position.y = 0.135;
  mod.add(roscaGL);

  // Painel frontal chanfrado com visor OLED embutido + botões táteis POWER e AIR bem legíveis na frente!
  const oledG = new THREE.Group();
  oledG.position.set(0, 0.328, 0.041);
  oledG.rotation.x = -0.14;
  mod.add(oledG);
  const moldOled = caixa(0.078, 0.06, 0.014, 'plasticoEscuro', 0x0f172a);
  oledG.add(moldOled);
  const oled = visorTexto({
    w: 0.07,
    h: 0.05,
    px: 384,
    fundo: '#050b12',
    cor: '#7be0ff',
    linhas: () => {
      const v = I.abv.visor();
      if (v.valor === '') return [{ t: 'ABValuer', cor: '#64748b' }, { t: 'DESLIGADO', cor: '#475569' }];
      const extra = I.abv.ar ? `AIR ${Math.floor(I.abv.tAr)}s` : I.abv.aquecimentoMin < 5 ? `AQUEC. ${Math.floor(I.abv.aquecimentoMin)}/5m` : v.linha2;
      return [{ t: 'ABValuer LT2203', cor: '#e2e8f0' }, { t: `${v.valor} %Vol`, cor: '#7be0ff', big: true }, { t: extra, cor: '#a7f3d0' }];
    },
  });
  oled.position.z = 0.008;
  oledG.add(oled);

  interativo(oledG, {
    id: 'abv:oled',
    instr: 'abv',
    titulo: () => 'Visor OLED ABValuer LT2203',
    dica: () => {
      const a = I.abv;
      if (!a.ligado) return 'Aparelho desligado · Clique no botão POWER abaixo do visor';
      if (a.inundado) return '⚠ Sensor inundado! Clique aqui para secar o sensor';
      if (a.aquecimentoMin < 5) return `Aquecendo (${Math.floor(a.aquecimentoMin)}/5 min) · Clique para adiantar +1 min`;
      if (a.ar && a.tAr < 60) return `Bomba AIR (${Math.floor(a.tAr)}/60 s) · Clique para adiantar +15 s`;
      if (a.ar && a.frasco?.tipo === 'amostra') return 'Pronto! Clique no visor para registrar a leitura (% Vol)';
      return 'Pronto para medição ou calibração';
    },
    acao: () => {
      const a = I.abv;
      if (!a.ligado) { lab3d.som.tocar('erro'); app.lab?.avisar('Pressione o botão POWER abaixo do visor para ligar o ABValuer.'); return; }
      if (a.inundado) { lab3d.som.tocar('jato'); app.lab?.executar3D(() => a.executar('secar'), 'abv'); return; }
      if (a.aquecimentoMin < 5) { lab3d.som.tocar('clique'); app.lab?.executar3D(() => a.executar('aquecer'), 'abv'); return; }
      if (a.ar && a.tAr < 60) { lab3d.som.tocar('clique'); app.lab?.executar3D(() => a.executar('esperar'), 'abv'); return; }
      if (a.ar && a.frasco?.tipo === 'amostra') { lab3d.som.tocar('bipe'); app.lab?.executar3D(() => a.executar('ler'), 'abv'); return; }
      if (a.ar && a.frasco?.tipo === 'agua') { lab3d.som.tocar('clique'); app.lab?.executar3D(() => a.executar('esperar'), 'abv'); return; }
      app.lab?.avisar('Acople o frasco GL45 e pressione o botão AIR.');
    },
  });

  // Teclas táteis frontais POWER e AIR logo abaixo do visor OLED (100% visíveis e clicáveis de frente!)
  const btPow = botao3d({ w: 0.036, h: 0.012, d: 0.02, texto: 'PWR', fundo: '#dc2626' });
  btPow.rotation.x = Math.PI / 2 - 0.08;
  btPow.position.set(-0.021, 0.264, 0.042);
  mod.add(btPow);
  const ledPow = esfera(0.0042, 'ledOff'); ledPow.position.set(-0.021, 0.282, 0.046); mod.add(ledPow);
  interativo(btPow, {
    id: 'abv:power',
    instr: 'abv',
    titulo: () => (I.abv.ligado ? 'Botão POWER (Desligar)' : 'Botão POWER (Ligar)'),
    dica: () => 'Clique para ligar ou desligar o ABValuer LT2203',
    acao: () => {
      lab3d.pressionarBotao(btPow, 'z', -0.004);
      app.lab?.executar3D(() => I.abv.executar('power'), 'abv');
    },
  });

  const btAir = botao3d({ w: 0.036, h: 0.012, d: 0.02, texto: 'AIR', fundo: '#1d4ed8' });
  btAir.rotation.x = Math.PI / 2 - 0.08;
  btAir.position.set(0.021, 0.264, 0.042);
  mod.add(btAir);
  const ledAir = esfera(0.0042, 'ledOff'); ledAir.position.set(0.021, 0.282, 0.046); mod.add(ledAir);
  interativo(btAir, {
    id: 'abv:air',
    instr: 'abv',
    titulo: () => (I.abv.ar ? 'Botão AIR (Desligar bomba)' : 'Botão AIR (Ligar bomba de ar)'),
    dica: () => (I.abv.ligado && I.abv.acoplado ? 'Clique para ligar/desligar a bomba de ar (1 min)' : 'Ligue o POWER e acople o frasco GL45 primeiro'),
    acao: () => {
      lab3d.pressionarBotao(btAir, 'z', -0.004);
      if (!I.abv.ligado || !I.abv.acoplado) { lab3d.som.tocar('erro'); app.lab?.avisar('Ligue o POWER e acople o frasco GL45 primeiro.'); return; }
      app.lab?.executar3D(() => I.abv.executar('air'), 'abv');
    },
  });

  // Painel lateral de calibração com os 5 pinholes metálicos (0.0–2.0%)
  const placaLat = caixa(0.01, 0.125, 0.034, 'plasticoEscuro', 0x0f172a);
  placaLat.position.set(0.044, 0.29, 0);
  mod.add(placaLat);

  // 5 pinholes de ajuste (0.0 / 0.2 / 0.5 / 1.0 / 2.0 %) + chave pino animada!
  const ptsCal = [0, 0.2, 0.5, 1.0, 2.0];
  const furos = [];
  ptsCal.forEach((pt, i) => {
    const furo = cilindro(0.0042, 0.0042, 0.009, 'inox', null, 10);
    furo.rotation.z = Math.PI / 2;
    furo.position.set(0.047, 0.288 - i * 0.016, -0.009);
    mod.add(furo);
    furos.push(furo);

    interativo(furo, {
      id: `abv:pino:${pt}`,
      instr: 'abv',
      titulo: () => `Pinhole calibração ${pt.toFixed(1)} % ${I.abv.calOK[pt] ? '✓' : '○'}`,
      dica: () => (I.abv.ar && I.abv.frasco?.tipo === 'padrao'
        ? `Clique para inserir a chave pino (${Math.floor(I.abv.tAr)}/60 s de bomba)`
        : `Carregue o padrão ${pt.toFixed(1)} %, acople e ligue AIR por 1 min`),
      acao: () => {
        const a = I.abv;
        if (!a.ar || a.frasco?.tipo !== 'padrao') {
          lab3d.som.tocar('erro');
          app.lab?.avisar(`Carregue o frasco padrão ${pt.toFixed(1)} %, acople e ligue AIR por 60 s antes de ajustar.`);
          return;
        }
        lab3d.st.abvPinoIdx = i;
        lab3d.st.abvPinoT = 0.65;
        lab3d.som.tocar('bipe');
        app.lab?.executar3D(() => a.executar('pino'), 'abv');
      },
    });
  });

  // Chave pino metálica que entra no furinho durante a calibração
  const chavePino = cilindro(0.002, 0.002, 0.045, 'inox', null, 8);
  chavePino.rotation.z = Math.PI / 2;
  chavePino.position.set(0.078, 0.288, -0.009);
  chavePino.visible = false;
  chavePino.userData.ignorarRaio = true;
  mod.add(chavePino);

  // Sondas internas penduradas do módulo
  const sondas = new THREE.Group();
  mod.add(sondas);
  const sens = cilindro(0.0038, 0.0038, 0.11, 'inox', null, 10); sens.position.set(0.011, 0.085, 0); sondas.add(sens);
  const tuboAr = cilindro(0.0032, 0.0032, 0.095, 'plasticoTranslucido', null, 10); tuboAr.position.set(-0.009, 0.092, 0); sondas.add(tuboAr);
  const pedra = cilindro(0.008, 0.008, 0.028, 'ceramica', 0xcbd5e1, 12); pedra.position.set(-0.009, 0.036, 0); sondas.add(pedra);

  // Frasco reagente borossilicato 250 mL GL45
  const frasco = new THREE.Group();
  // O frasco fica no tapete; o módulo é que se desloca para acoplar.
  frasco.position.set(0.095, 0.007, 0.02);
  ab.add(frasco);
  const perfilFr = [[0, 0], [0.034, 0], [0.037, 0.01], [0.037, 0.096], [0.023, 0.122], [0.023, 0.138]];
  frasco.add(torno(perfilFr, 'vidro', null, 24));
  frasco.add(graduacoes({ raio: 0.037, altura: 0.068, y0: 0.02, n: 5 }));
  const anelAzul = cilindro(0.025, 0.025, 0.01, 'plasticoAzul', null, 18); anelAzul.position.y = 0.135; frasco.add(anelAzul);
  const frL = cilindro(0.034, 0.034, 0.074, 'liquido', 0xd9c27a, 20); frL.position.y = 0.04; frasco.add(frL);
  const bAr = bolhas({ raio: 0.026, altura: 0.068, getTaxa: () => (I.abv.ar ? 0.95 : 0), n: 18, tam: 0.005 });
  bAr.position.y = 0.022; frasco.add(bAr);
  const espuma = espumaSuperficie({ raio: 0.034, getAtivo: () => (I.abv.frasco && I.abv.ar && !I.abv.frasco.antiespuma && I.abv.frasco.espuma ? 1 : 0), n: 14 });
  espuma.position.y = 0.082; frasco.add(espuma);

  lab3d.registrarAlvo(frasco, {
    raio: 0.058,
    y: 0.006,
    aceita: (seg) => ['amostra', 'agua', 'antiespuma'].includes(seg.tipo),
  });

  interativo(frasco, {
    id: 'abv:frasco',
    instr: 'abv',
    titulo: () => {
      const a = I.abv;
      if (a.acoplado) return `Frasco GL45 acoplado (${a.frasco?.tipo || ''})`;
      if (a.frasco) return `Frasco GL45 pronto (${a.frasco.tipo}${a.frasco.antiespuma ? ' + antiespumante' : ''})`;
      return a.frascoSujo ? 'Frasco GL45 (enxaguar)' : 'Frasco GL45 250 mL (vazio)';
    },
    dica: () => {
      const a = I.abv;
      const seg = lab3d.st.segurando;
      if (a.acoplado) return 'Clique para desacoplar e esvaziar (botão dir.: inclinar / erro de manuseio)';
      if (seg?.tipo === 'antiespuma' && a.frasco) return 'Clique para pingar 1 gota de Batfoam SB1';
      if (seg?.tipo === 'agua' && !a.frasco) return 'Clique para carregar 150 mL de água pura (limpeza de canal)';
      if (seg?.tipo === 'amostra' && !a.frasco) return 'Clique para carregar amostra diluída (1:10)';
      if (a.frasco) return 'Clique para acoplar na vertical ao ABValuer (lembre do Batfoam se for amostra!)';
      if (a.frascoSujo) return 'Clique para enxaguar o frasco com água limpa';
      return 'Carregue com um frasco padrão atrás, pipeta de diluição ou pisseta de água';
    },
    acao: (ev) => {
      const a = I.abv;
      const seg = lab3d.st.segurando;
      if (a.acoplado) {
        if (ev?.button === 2) {
          lab3d.som.tocar('erro');
          app.lab?.executar3D(() => a.executar('inclinar'), 'abv');
          return;
        }
        lab3d.som.tocar('vidro');
        app.lab?.executar3D(() => a.executar('retirar'), 'abv');
        return;
      }
      if (seg?.tipo === 'antiespuma' && a.frasco) {
        lab3d.st.abvBatfoamT = 0.75;
        lab3d.som.tocar('gota');
        app.lab?.executar3D(() => a.executar('antiespuma'), 'abv');
        return;
      }
      if (!a.frasco && a.frascoSujo && !seg) {
        lab3d.som.tocar('jato');
        app.lab?.executar3D(() => a.executar('enxaguar'), 'abv');
        return;
      }
      if (!a.frasco && seg?.tipo === 'agua') {
        if (a.frascoSujo) a.executar('enxaguar');
        lab3d.som.tocar('jato');
        app.lab?.executar3D(() => a.executar('agua'), 'abv');
        return;
      }
      if (!a.frasco && seg?.tipo === 'amostra') {
        if (!app.lab?.amostra()) return;
        lab3d.som.tocar('jato');
        app.lab?.executar3D(() => a.executar('amostra', app.lab.fatorSel || 10), 'abv');
        return;
      }
      if (a.frasco) {
        if (a.frasco.T < 20 || a.frasco.T > 27) a.executar('temperar');
        lab3d.som.tocar('vidro');
        app.lab?.executar3D(() => a.executar('acoplar'), 'abv');
        return;
      }
      app.lab?.avisar('Escolha um padrão atrás, uma pipeta de diluição (1:1 / 1:10 / 1:100) ou água pura para encher o frasco GL45.');
    },
  });

  // Frasco conta-gotas de antiespumante Batfoam SB1
  const batfoam = frascoReagenteLiquido({ nome: 'Batfoam SB1', formula: 'Antiespumante', faixa: '#0d9488', plastico: true, contaGotas: true, corLiquido: 0xf6f6ee, corTampa: 0x0d9488, escala: 0.65 });
  batfoam.position.set(-0.17, 0, 0.09);
  ab.add(batfoam);
  ab.updateWorldMatrix(true, false);
  const apoioBatfoam = Math.max(0, yb + 0.002 - new THREE.Box3().setFromObject(batfoam).min.y);
  batfoam.position.y = apoioBatfoam;
  interativo(batfoam, {
    id: 'abv:batfoam',
    instr: 'abv',
    titulo: () => 'Batfoam SB1 (Antiespumante)',
    dica: () => (I.abv.frasco && !I.abv.acoplado ? 'Clique para pingar 1 gota de antiespumante no frasco GL45' : 'Carregue o frasco GL45 desacoplado antes de pingar'),
    acao: () => {
      if (!I.abv.frasco || I.abv.acoplado) { lab3d.som.tocar('erro'); app.lab?.avisar('Carregue o frasco GL45 (desacoplado) antes de pingar o antiespumante.'); return; }
      lab3d.st.abvBatfoamT = 0.8;
      lab3d.som.tocar('gota');
      const d = worldPos(frasco, 0.14);
      lab3d.emitirParticulas(d.clone().add(new THREE.Vector3(-0.03, 0.1, 0)), d, { cor: 0x5eead4, n: 4 });
      app.lab?.executar3D(() => I.abv.executar('antiespuma'), 'abv');
    },
  });

  // Rack de 5 frascos de Padrão de Calibração (0.0, 0.2, 0.5, 1.0, 2.0%) atrás do tapete
  const rackPad = new THREE.Group();
  rackPad.position.set(0.0, 0, -0.22);
  ab.add(rackPad);
  const basePad = caixa(0.32, 0.012, 0.068, 'madeira'); basePad.position.y = 0.006; rackPad.add(basePad);
  ptsCal.forEach((pt, i) => {
    const xP = -0.12 + i * 0.06;
    const frP = frascoReagenteLiquido({
      nome: `${pt.toFixed(1)}%`,
      formula: 'Padrão EtOH',
      faixa: '#0284c7',
      plastico: true,
      corLiquido: 0xdbeeff,
      corTampa: 0x0284c7,
      escala: 0.44,
    });
    frP.position.set(xP, 0.012, 0);
    rackPad.add(frP);
    const ledP = esfera(0.0045, 'ledOff');
    ledP.position.set(xP, 0.014, 0.028);
    rackPad.add(ledP);
    aoAtualizar(frP, () => {
      ledP.material = material(I.abv.calOK[pt] ? 'led' : 'ledOff');
      ledP.userData.matKey = I.abv.calOK[pt] ? 'led' : 'ledOff';
    });
    const rp = rotulo(`${pt.toFixed(1)}%`, { escala: 0.022 }); rp.position.set(xP, 0.125, 0); rackPad.add(rp);

    interativo(frP, {
      id: `abv:padrao:${pt}`,
      instr: 'abv',
      titulo: () => `Padrão etanol ${pt.toFixed(1)} % ${I.abv.calOK[pt] ? '✓ calibrado' : ''}`,
      dica: () => (!I.abv.acoplado ? `Clique para encher o frasco GL45 com 150 mL do padrão ${pt.toFixed(1)} %` : 'Desacople o frasco atual primeiro'),
      acao: () => {
        if (I.abv.acoplado) { lab3d.som.tocar('erro'); app.lab?.avisar('Clique no frasco GL45 acoplado para retirar antes de carregar um padrão.'); return; }
        lab3d.som.tocar('jato');
        lab3d.emitirParticulas(worldPos(frP, 0.09), worldPos(frasco, 0.13), { cor: 0xdbeeff, n: 8 });
        app.lab?.executar3D(() => I.abv.executar('padrao', pt), 'abv');
      },
    });
  });

  // Rack 2 níveis de madeira COM 3 FUROS REAIS para as pipetas de diluição (1:1, 1:10, 1:100)
  const rackDil = new THREE.Group();
  rackDil.position.set(0.24, 0, -0.12);
  ab.add(rackDil);
  const baseDil = caixa(0.15, 0.012, 0.068, 'madeira'); baseDil.position.y = 0.006; rackDil.add(baseDil);
  const furosDil = [[-0.045, 0, 0.0075], [0, 0, 0.0075], [0.045, 0, 0.0075]];
  const guiaDil = placaComFuros({ w: 0.15, d: 0.066, esp: 0.01, furos: furosDil, chave: 'madeira' });
  guiaDil.position.y = 0.105;
  rackDil.add(guiaDil);
  for (const sx of [-0.064, 0.064]) {
    const colDil = cilindro(0.006, 0.007, 0.09, 'madeira', null, 10);
    colDil.position.set(sx, 0.055, 0);
    rackDil.add(colDil);
  }
  for (const [fx] of furosDil) {
    const anelD = malha(new THREE.TorusGeometry(0.0065, 0.002, 6, 14), 'madeiraClara');
    anelD.rotation.x = Math.PI / 2;
    anelD.position.set(fx, 0.013, 0);
    rackDil.add(anelD);
  }
  [1, 10, 100].forEach((fat, i) => {
    const pD = pipeta({ tipo: 'graduada', escala: 0.56, getNivel: () => 0.55, getCor: () => 0xd9c27a, nome: `Diluição 1:${fat}` });
    pD.position.set(-0.045 + i * 0.045, 0.012, 0);
    rackDil.add(pD);
    const rd = rotulo(`1:${fat}`, { escala: 0.023 }); rd.position.set(-0.045 + i * 0.045, 0.24, 0); rackDil.add(rd);

    interativo(pD, {
      id: `abv:fator:${fat}`,
      instr: 'abv',
      titulo: () => (fat === 1 ? 'Amostra direta (1:1 · 0–2 %)' : `Diluição 1:${fat} (${fat === 10 ? '2–20 %' : '20–45 %'})`),
      dica: () => (!I.abv.acoplado ? `Clique para carregar amostra diluída 1:${fat} no frasco GL45` : 'Retire o frasco acoplado antes'),
      acao: () => {
        if (I.abv.acoplado) { lab3d.som.tocar('erro'); app.lab?.avisar('Retire o frasco acoplado primeiro.'); return; }
        if (!app.lab?.amostra()) { lab3d.som.tocar('erro'); app.lab?.avisar('Selecione uma amostra primeiro.'); return; }
        if (app.lab) app.lab.fatorSel = fat;
        lab3d.som.tocar('jato');
        lab3d.emitirParticulas(worldPos(pD, 0.14), worldPos(frasco, 0.13), { cor: corLiquido(app.lab.amostra().props), n: 8 });
        app.lab?.executar3D(() => I.abv.executar('amostra', fat), 'abv');
      },
    });
  });

  // Pisseta de água pura à esquerda para enxaguar o frasco e limpar o canal de etanol
  const aguaAb = pisseta({ escala: 0.65, nome: 'Água pura (ABValuer)' });
  aguaAb.position.set(-0.22, 0, -0.14);
  ab.add(aguaAb);
  interativo(aguaAb, {
    id: 'abv:agua',
    instr: 'abv',
    titulo: () => 'Água pura (enxágue / limpeza do canal)',
    dica: () => (I.abv.frascoSujo && !I.abv.frasco ? 'Clique para enxaguar o frasco GL45' : 'Clique para encher GL45 com 150 mL de água pura (limpar álcool residual)'),
    acao: () => {
      if (I.abv.acoplado) { lab3d.som.tocar('erro'); app.lab?.avisar('Retire o frasco acoplado primeiro.'); return; }
      lab3d.som.tocar('jato');
      lab3d.emitirParticulas(worldPos(aguaAb, 0.12), worldPos(frasco, 0.13), { cor: 0x99dcff, n: 8 });
      if (I.abv.frascoSujo && !I.abv.frasco) {
        app.lab?.executar3D(() => I.abv.executar('enxaguar'), 'abv');
      } else {
        app.lab?.executar3D(() => I.abv.executar('agua'), 'abv');
      }
    },
  });

  let rotModZ = 0;
  aoAtualizar(ab, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const k = Math.min(1, dt * 10);
    const a = I.abv;
    frasco.visible = true;
    frL.visible = !!a.frasco;
    if (a.frasco) {
      const corF = a.frasco.tipo === 'amostra' ? corLiquido(a.frasco.props || app.lab?.amostra()?.props || {}) : 0xdbeeff;
      if (frL.userData.cor !== corF) { frL.material = material('liquido', undefined, corF); frL.userData.cor = corF; }
    }
    // Quando desacoplado, fica EM PÉ na base de docking (-0.075); quando acoplado, desliza verticalmente sobre o frasco GL45 (+0.095)!
    const alvoRotZ = a.acoplado && !a.vertical ? 0.44 : 0;
    rotModZ += (alvoRotZ - rotModZ) * k;
    mod.rotation.z = rotModZ;
    const alvoModX = a.acoplado ? 0.095 : -0.075;
    const avancar = (atual, alvo) => Math.abs(atual - alvo) < 0.00005 ? alvo : atual + (alvo - atual) * k;
    const distH = Math.abs(mod.position.x - alvoModX);
    const alvoModY = distH > 0.03 ? 0.14 : 0.006;
    mod.position.x = avancar(mod.position.x, alvoModX);
    mod.position.y = avancar(mod.position.y, alvoModY);

    ledAir.material = material(a.ar ? 'led' : 'ledOff');
    ledAir.userData.matKey = a.ar ? 'led' : 'ledOff';
    ledPow.material = material(a.ligado ? 'led' : 'ledOff');
    ledPow.userData.matKey = a.ligado ? 'led' : 'ledOff';

    // Animação do Batfoam voando até o frasco GL45
    if (lab3d.st.abvBatfoamT > 0) {
      const u = Math.sin((lab3d.st.abvBatfoamT / 0.8) * Math.PI);
      batfoam.position.set(-0.17 + u * 0.27, apoioBatfoam + u * 0.18, 0.09 - u * 0.07);
      batfoam.rotation.z = -u * 0.55;
    } else {
      batfoam.position.set(-0.17, apoioBatfoam, 0.09);
      batfoam.rotation.z = 0;
    }

    // Animação da chave pino entrando no pinhole de calibração
    if (lab3d.st.abvPinoT > 0 && lab3d.st.abvPinoIdx >= 0) {
      const u = Math.sin((lab3d.st.abvPinoT / 0.65) * Math.PI);
      chavePino.visible = true;
      chavePino.position.set(0.078 - u * 0.022, 0.288 - lab3d.st.abvPinoIdx * 0.016, -0.009);
    } else {
      chavePino.visible = false;
    }
  });

  const rAb = rotulo('ABValuer LT2203', { escala: 0.07 }); rAb.position.set(0, 0.48, 0); ab.add(rAb);
  clicavel(ab, 'inst:abv', null, 'ABValuer');
  return ab;
}
