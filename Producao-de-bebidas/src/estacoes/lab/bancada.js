// Mobiliário 3D detalhado e interativo do laboratório:
// - Bancada em epóxi com recorte REAL para pia inox oca (cuba funda, ralo com grelha, registros giratórios azul/vermelho, jato + respingos);
// - Frontão traseiro com tomadas/torretas de utilidades de laboratório;
// - Prateleira suspensa com 10 reagentes líquidos e sólidos clicáveis;
// - Estante de madeira furada (ExtrudeGeometry com 10 furos circulares reais!) para 10 tubos de ensaio individuais.
import * as THREE from '../../../vendor/three.module.js';
import { grupo, grupoOcultavel, aoAtualizar, clicavel, interativo, caixa, cilindro, esfera, tubo, visorTexto, rotulo, V } from '../../render/kit.js';
import { malha, material } from '../../render/temas.js';
import { corLiquido } from '../../sim/cores.js';
import { descricaoVidraria } from './descricao_vidrarias.js';
import {
  bequer, erlenmeyer, balaoFundoRedondo, balaoVolumetrico, proveta, tuboEnsaio, pipeta,
  condensadorLiebig, frascoDrechsel, vidroRelogio, funilVidro, pisseta, chapaAgitadora,
  mantaAquecimento, peixinhoMagnetico, espatula,
} from '../vidrarias.js';
import {
  kitasato, funilSeparacao, cristalizador, vialAmostra, dessecador, tuboNessler,
  colunaVigreux, condensadorAllihn, cubaCromatografica, tuboCultura,
  tripeTelaAmianto, cadinhoPorcelana, funilBuchner, escovaLimpeza, pincaMetalica, pincaMadeira, filtroPapel, borrachaVacuo,
  bicoBunsen, aparelhoPontoFusao, condutivimetro, bombaVacuo, centrifuga, estufaSecagem,
} from '../vidrarias_simoens.js';
import { frascoReagenteLiquido, frascoReagenteSolido } from '../reagentes.js';
import { fmtH } from '../../rotas/comum.js';
import { round } from '../../sim/chem.js';

/** Cria uma placa de madeira/inox retangular com furos circulares reais (ExtrudeGeometry). */
export function placaComFuros({ w, d, esp = 0.016, furos = [], chave = 'madeira', cor = null }) {
  const s = new THREE.Shape();
  const hw = w / 2, hd = d / 2, r = Math.min(0.012, w * 0.2, d * 0.2);
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  for (const [fx, fz, fr] of furos) {
    const h = new THREE.Path();
    h.absarc(fx, fz, fr, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 20 });
  geo.rotateX(Math.PI / 2);
  const m = malha(geo, chave, cor);
  m.position.y = esp;
  return m;
}

/** Cria a moldura/borda oca retangular de aço inox (ExtrudeGeometry com recorte retangular interno). */
export function molduraPiaInox(wExt, dExt, wInt, dInt, esp = 0.014, chave = 'inox', cor = null) {
  const s = new THREE.Shape();
  s.moveTo(-wExt / 2, -dExt / 2);
  s.lineTo(wExt / 2, -dExt / 2);
  s.lineTo(wExt / 2, dExt / 2);
  s.lineTo(-wExt / 2, dExt / 2);
  s.closePath();

  const h = new THREE.Path();
  h.moveTo(-wInt / 2, -dInt / 2);
  h.lineTo(-wInt / 2, dInt / 2);
  h.lineTo(wInt / 2, dInt / 2);
  h.lineTo(wInt / 2, -dInt / 2);
  h.closePath();
  s.holes.push(h);

  const geo = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
  geo.rotateX(Math.PI / 2);
  const m = malha(geo, chave, cor);
  m.position.y = esp;
  return m;
}

/** Régua / torreta de tomadas laboratoriais padrão NBR 14136 (3 pinos hexagonais) com interruptor iluminado,
 *  LED piloto e etiqueta de tensão (127V azul / 220V vermelha). Retorna `userData.soquetes` (posições locais dos encaixes). */
export function torretaTomadas({
  n = 2,
  tensao = '127V',
  titulo = 'Tomada de Bancada',
  circuito = titulo,
  lab3d = null,
} = {}) {
  const g = grupo(titulo);
  const w = 0.088 + n * 0.056;
  const h = 0.086;
  const d = 0.036;
  const corBadge = tensao.includes('220') ? '#dc2626' : '#1d4ed8';
  lab3d?.registrarCircuito(circuito, titulo, tensao);
  const ligada = () => lab3d?.temEnergia(circuito) ?? true;

  // Caixa externa em alumínio escovado + espelho modular branco fosco
  const corpo = caixa(w, h, d, 'aluminio');
  corpo.position.z = d / 2;
  g.add(corpo);
  const espelho = caixa(w - 0.012, h - 0.014, 0.008, 'plastico', 0xf8fafc);
  espelho.position.z = d + 0.003;
  g.add(espelho);

  // Etiqueta nítida de tensão (127V / 220V) na lateral esquerda + interruptor luminoso
  const badge = visorTexto({
    w: 0.05,
    h: 0.022,
    px: 160,
    fundo: corBadge,
    cor: '#ffffff',
    linhas: () => [{ t: tensao, big: true }],
  });
  badge.position.set(-w / 2 + 0.038, 0.022, d + 0.0082);
  g.add(badge);

  const moldInt = caixa(0.026, 0.034, 0.008, 'plasticoEscuro', 0x1e293b);
  moldInt.position.set(-w / 2 + 0.036, -0.014, d + 0.006);
  g.add(moldInt);
  const tecla = caixa(0.018, 0.024, 0.012, 'plasticoVermelho', 0xdc2626);
  tecla.position.set(-w / 2 + 0.036, -0.014, d + 0.011);
  tecla.rotation.x = -0.22;
  g.add(tecla);
  const led = esfera(0.0042, 'led');
  led.position.set(-w / 2 + 0.058, -0.014, d + 0.009);
  g.add(led);

  // Módulos de tomada NBR 14136 (poço hexagonal rebaixado + 3 pinos triangulares fase/neutro/terra)
  const soquetes = [];
  const xIni = -w / 2 + 0.096;
  for (let i = 0; i < n; i++) {
    const sx = xIni + i * 0.054;
    const aro = cilindro(0.021, 0.022, 0.006, 'plastico', 0xe2e8f0, 6);
    aro.rotation.x = Math.PI / 2;
    aro.position.set(sx, 0, d + 0.006);
    g.add(aro);
    const poco = cilindro(0.017, 0.017, 0.007, 'plasticoEscuro', 0x1e293b, 6);
    poco.rotation.x = Math.PI / 2;
    poco.position.set(sx, 0, d + 0.0065);
    g.add(poco);
    // 3 furos NBR 14136 (fase, neutro, terra central deslocado)
    for (const [px, py] of [[-0.008, 0.001], [0.008, 0.001], [0, -0.005]]) {
      const f = cilindro(0.0024, 0.0024, 0.009, 'borracha', 0x05070a, 8);
      f.rotation.x = Math.PI / 2;
      f.position.set(sx + px, py, d + 0.0075);
      g.add(f);
    }
    soquetes.push(V(sx, 0, d + 0.01));
  }

  aoAtualizar(g, () => {
    tecla.rotation.x = ligada() ? -0.22 : 0.22;
    led.material = material(ligada() ? 'led' : 'ledOff');
    led.userData.matKey = ligada() ? 'led' : 'ledOff';
  });

  if (lab3d) {
    interativo(g, {
      id: `tomada:${titulo}`,
      instr: null,
      titulo: () => `${titulo} · ${tensao} (${ligada() ? 'Energizada' : 'Desligada'})`,
      dica: () => ligada() ? 'Clique para cortar a energia dos aparelhos conectados.' : 'Clique para energizar a régua.',
      acao: () => lab3d.alternarCircuito(circuito),
    });
  }

  g.userData.soquetes = soquetes;
  g.userData.getLigada = ligada;
  return g;
}

/** Cria plugue NBR 14136 injetado + cabo de força preto flexível ligando um equipamento à tomada da bancada. */
export function caboForca(pEquip, pTomada, yBancada, { dirTomada = V(0, 0, 1), folgaZ = 0.075 } = {}) {
  const g = new THREE.Group();
  const dir = dirTomada.clone().normalize();
  // Plugue preto moldado encaixado firmemente na tomada
  const plugue = caixa(0.024, 0.02, 0.032, 'borracha', 0x16191f);
  plugue.position.copy(pTomada).addScaledVector(dir, 0.014);
  g.add(plugue);
  // Alívio de tensão (bota) saindo para baixo do plugue
  const bota = cilindro(0.0055, 0.0075, 0.022, 'borracha', 0x16191f, 10);
  bota.position.copy(pTomada).addScaledVector(dir, 0.024).add(V(0, -0.016, 0));
  g.add(bota);

  const pSaidaPlug = pTomada.clone().addScaledVector(dir, 0.026).add(V(0, -0.026, 0));
  const pDescida = pTomada.clone().addScaledVector(dir, folgaZ);
  pDescida.y = yBancada + 0.006;
  const pCurva = V(
    pEquip.x * 0.78 + pTomada.x * 0.22,
    yBancada + 0.005,
    pEquip.z * 0.55 + pDescida.z * 0.45,
  );
  const pEntrada = pEquip.clone().add(V(0, 0.008, -0.02));
  const cabo = tubo([pSaidaPlug, pDescida, pCurva, pEntrada, pEquip], {
    raio: 0.0042,
    chave: 'borracha',
    flanges: false,
  });
  g.add(cabo);
  return g;
}

export function montarBancada(app, yb, lab3d) {
  const g = grupo('Bancada');
  let equipamentos = null;
  const itensTomadas = [];

  // --- Tampo em epóxi escuro COM RECORTE REAL para a cuba oca da pia em x ∈ [-4.32, -3.48], z ∈ [-1.36, -0.84] ---
  const espT = 0.08;
  const yT = yb - espT / 2;
  // Faixa esquerda da pia: x ∈ [-4.60, -4.32]
  const tEsq = caixa(0.28, espT, 1.44, 'bancada'); tEsq.position.set(-4.46, yT, -1.0); g.add(tEsq);
  // Bancada principal à direita da pia: x ∈ [-3.48, +4.60]
  const tDir = caixa(8.08, espT, 1.44, 'bancada'); tDir.position.set(0.56, yT, -1.0); g.add(tDir);
  // Faixa frontal da pia: x ∈ [-4.32, -3.48], z ∈ [-0.84, -0.28]
  const tFrente = caixa(0.84, espT, 0.56, 'bancada'); tFrente.position.set(-3.9, yT, -0.56); g.add(tFrente);
  // Faixa traseira da pia (suporte da torneira): x ∈ [-4.32, -3.48], z ∈ [-1.72, -1.36]
  const tTras = caixa(0.84, espT, 0.36, 'bancada'); tTras.position.set(-3.9, yT, -1.54); g.add(tTras);

  // Friso frontal chanfrado do tampo + frontão traseiro (backsplash) com 6 réguas de tomadas NBR 14136 e cabos de força!
  const frontao = caixa(9.2, 0.25, 0.045, 'bancada'); frontao.position.set(0, yb + 0.125, -1.7); g.add(frontao);
  const zFaceFrontao = -1.677;
  const tomadasMain = [
    { x: -1.28, n: 2, tensao: '127V', circuito: 'ph', titulo: 'Tomada pHmetro', cabos: [[0, V(-1.18, yb + 0.032, -1.06)]] },
    { x: -0.18, n: 2, tensao: '127V', circuito: 'agitador', titulo: 'Tomada Agitador Magnético', cabos: [[0, V(-0.135, yb + 0.035, -1.0)]] },
    { x: 0.72, n: 2, tensao: '220V', circuito: 'av', titulo: 'Tomada Manta Aquecedora', cabos: [[0, V(0.7, yb + 0.035, -1.14)]] },
    {
      x: 2.18,
      n: 3,
      tensao: '127V',
      circuito: 'balanca', titulo: 'Tomada Balança & Micro-destilador',
      cabos: [
        [0, V(1.99, yb + 0.025, -1.01)],
        [1, V(2.38, yb + 0.032, -1.09)],
      ],
    },
    { x: 2.86, n: 2, tensao: '220V', circuito: 'banho', titulo: 'Tomada Banho Termostático 20°C', cabos: [[0, V(2.82, yb + 0.04, -1.07)]] },
    { x: 3.45, n: 2, tensao: '127V', circuito: 'abv', titulo: 'Tomada ABValuer LT2203', cabos: [[0, V(3.24, yb + 0.035, -1.05)]] },
  ];
  for (const cfg of tomadasMain) {
    const tor = torretaTomadas({ ...cfg, lab3d });
    tor.position.set(cfg.x, yb + 0.145, zFaceFrontao);
    const pecas = [tor];
    g.add(tor);
    for (const [idxSck, pEq] of cfg.cabos) {
      const pTom = tor.userData.soquetes[idxSck].clone().add(tor.position);
      const cabo = caboForca(pEq, pTom, yb);
      pecas.push(cabo);
      g.add(cabo);
    }
    itensTomadas.push({id:cfg.circuito,pecas});
  }

  // --- GABINETE INFERIOR MODULAR VERDADEIRAMENTE OCO COM 8 PORTAS ARTICULADAS + PRATELEIRAS + ITENS SiMoEns! ---
  const gabG = grupo('Armários sob a Bancada');
  g.add(gabG);

  const yPisoArm = 0.065;
  const yPratMeio = 0.455;
  const hCav = yb - 0.08 - yPisoArm; // 0.775 m
  const zFrenteArm = -0.35;
  const zFundoArm = -1.16;
  const dCav = zFrenteArm - zFundoArm; // 0.81 m
  const zCentroCav = (zFrenteArm + zFundoArm) / 2;

  // Rodapé escuro + fundo estrutural traseiro da bancada + fundo interno recortado (livre sob a cuba oca da pia!) + piso inferior
  const rodape = caixa(9.02, 0.06, 1.24, 'plasticoEscuro'); rodape.position.set(0, 0.03, -0.98); gabG.add(rodape);
  const fundoExt = caixa(8.98, hCav + 0.02, 0.03, 'madeiraClara'); fundoExt.position.set(0, yPisoArm + hCav / 2, -1.62); gabG.add(fundoExt);
  // Fundo interno apenas nos nichos 1..7 (x ∈ [-3.30, +4.42]) para NUNCA atravessar a cuba oca da pia (x ∈ [-4.32, -3.48], z ∈ [-1.36, -0.84])!
  const fundoInt = caixa(7.72, hCav, 0.025, 'madeiraClara'); fundoInt.position.set(0.56, yPisoArm + hCav / 2, zFundoArm); gabG.add(fundoInt);
  // No nicho 0 (sob a pia), o fundo fica recuado atrás da cuba em z = -1.48 e abaixo do fundo da pia!
  const fundoPia = caixa(1.12, 0.56, 0.025, 'madeiraClara'); fundoPia.position.set(-3.85, yPisoArm + 0.28, -1.48); gabG.add(fundoPia);
  const pisoBaseArm = caixa(8.84, 0.024, dCav, 'madeiraClara'); pisoBaseArm.position.set(0, yPisoArm, zCentroCav); gabG.add(pisoBaseArm);
  // Laterais externas esquerda/direita da bancada (x = ±4.44) + 7 divisórias internas criando os 8 nichos ocos!
  for (let k = 0; k <= 8; k++) {
    const dx = -4.4 + k * 1.1;
    const ext = k === 0 || k === 8;
    const div = caixa(0.028, hCav, ext ? 1.28 : dCav, 'madeiraClara');
    div.position.set(dx, yPisoArm + hCav / 2, ext ? -0.99 : zCentroCav);
    gabG.add(div);
  }
  // Um subgrupo por nicho (invisível enquanto a porta está fechada + sem castShadow interno → prateleiras e itens não são desenhados com a porta fechada)
  const conteudosNicho = Array.from({ length: 8 }, (_, idx) => {
    const ng = grupoOcultavel(`Conteúdo Nicho ${idx}`);
    gabG.add(ng);
    return ng;
  });

  // Prateleira intermediária nos nichos 1..7 (nicho 0 fica livre em cima para a cuba oca da pia + sifão!)
  for (let i = 1; i < 8; i++) {
    const px = -3.85 + i * 1.1;
    const pratInt = caixa(1.06, 0.022, dCav - 0.06, 'madeiraClara');
    pratInt.position.set(px, yPratMeio, zCentroCav - 0.02);
    conteudosNicho[i].add(pratInt);
  }
  // Sifão real em U descendo exatamente do ralo da pia oca (x = -3.9, z = -1.1) até a tubulação traseira (-1.48)!
  const sifaoPia = tubo(
    [V(-3.9, yb - 0.245, -1.1), V(-3.9, 0.47, -1.1), V(-3.9, 0.41, -1.18), V(-3.9, 0.48, -1.26), V(-3.9, 0.48, -1.47)],
    { raio: 0.022, chave: 'plastico', cor: 0xe2e8f0, flanges: false },
  );
  conteudosNicho[0].add(sifaoPia);

  // Helper para acomodar e tornar INTERATIVO/CLICÁVEL cada vidraria e equipamento dentro dos 8 armários sob a bancada!
  let idxItemArm = 0;
  const porNoNicho = (nicho, prateleira, dx, dz, obj, { rotY = 0, rotZ = 0, dy = 0, titulo = null, dica = null, som = 'vidro', onClick = null } = {}) => {
    const cx = -3.85 + nicho * 1.1 + dx;
    const cy = (prateleira === 0 ? yPisoArm + 0.014 : yPratMeio + 0.012) + dy;
    obj.position.set(cx, cy, zCentroCav + dz);
    obj.rotation.y = rotY;
    obj.rotation.z = rotZ;
    obj.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    if (lab3d) {
      const idUnico = `bancada:item:${nicho}:${idxItemArm++}`;
      const nomeItem = titulo || obj.name || 'Item de laboratório SiMoEns';
      let destaque = false;
      interativo(obj, {
        id: idUnico,
        instr: null,
        titulo: () => (typeof nomeItem === 'function' ? nomeItem() : nomeItem),
        descricao: descricaoVidraria(typeof nomeItem === 'function' ? nomeItem() : nomeItem),
        descricaoNoClique: false,
        dica: () => (typeof dica === 'function' ? dica() : (dica || 'Clique para inspecionar / acionar este item guardado sob a bancada')),
        acao: (ev) => {
          if (!portasBanc[nicho]?.aberta || !nichoDisponivel(nicho)) return;
          lab3d.som.tocar(som);
          if (onClick) {
            onClick(ev, obj);
            return;
          }
          destaque = !destaque;
          obj.position.z = zCentroCav + dz + (destaque ? 0.14 : 0);
          const rotFinal = typeof nomeItem === 'function' ? nomeItem() : nomeItem;
          app?.lab?.avisar(destaque ? `${rotFinal} puxado para frente para inspeção (clique novamente para guardar).` : `${rotFinal} guardado de volta na prateleira.`);
        },
      });
    }
    conteudosNicho[nicho].add(obj);
    return obj;
  };

  // --- Estoque completo INTERATIVO de vidrarias, acessórios e equipamentos SiMoEns nos 8 nichos (carregados ao abrir cada porta!) ---
  const montadoresNicho = [
    // Nicho 0 (sob a pia): limpeza, pissetas, frascos P.A. e filtros
    () => {
      porNoNicho(0, 0, -0.3, 0.08, pisseta({ escala: 1.05 }), { titulo: 'Pisseta de Água Destilada (500 mL)', dica: 'Clique para puxar / esguichar água de enxágue', som: 'jato' });
      porNoNicho(0, 0, -0.1, 0.1, pisseta({ escala: 1.0, corTampa: 0xdc2626, nome: 'Pisseta Álcool' }), { titulo: 'Pisseta de Álcool Etílico 92,8°', dica: 'Clique para inspecionar a pisseta de secagem rápida', som: 'jato' });
      porNoNicho(0, 0, 0.14, 0.08, frascoReagenteLiquido({ nome: 'Detergente Neutro', formula: 'Limpeza', faixa: '#0284c7', plastico: true, corLiquido: 0xbae6fd, corTampa: 0x0284c7, escala: 1.15 }), { titulo: 'Detergente Neutro Laboratorial', dica: 'Lavagem de vidrarias borossilicato' });
      porNoNicho(0, 0, 0.42, 0.18, escovaLimpeza({ escala: 1.0 }), { rotY: 0.1, rotZ: Math.PI / 2, dy: 0.024, titulo: 'Escova de Limpeza de Tubos (SiMoEns)', som: 'clique' });
      porNoNicho(0, 0, 0.32, -0.12, filtroPapel({ escala: 1.4, plano: true }), { titulo: 'Caixa de Papel de Filtro Quantitativo', dica: 'Filtração lenta/média em funis de vidro e Büchner', som: 'clique' });
    },
    // Nicho 1 (Secagem, Cristalização & Tubos SiMoEns)
    () => {
      const st1 = { dessecAb: false, nivelCrist: 0.42 };
      porNoNicho(1, 0, -0.26, 0.02, dessecador({ escala: 1.02, getAberto: () => st1.dessecAb }), {
        titulo: () => `Dessecador a Vácuo com Sílica (${st1.dessecAb ? 'Aberto' : 'Fechado'})`,
        dica: 'Clique para deslizar/abrir a tampa esmerilhada do dessecador',
        onClick: () => { st1.dessecAb = !st1.dessecAb; app?.lab?.avisar(st1.dessecAb ? 'Tampa do dessecador aberta!' : 'Dessecador fechado hermeticamente.'); },
      });
      porNoNicho(1, 0, 0.14, 0.06, cristalizador({ escala: 1.25, getNivel: () => st1.nivelCrist }), {
        titulo: 'Cristalizador 300 mL (SiMoEns)',
        dica: 'Clique para encher/esvaziar a solução de cristalização',
        onClick: () => { st1.nivelCrist = st1.nivelCrist > 0.65 ? 0 : st1.nivelCrist + 0.35; app?.lab?.avisar(`Cristalizador: nível ${Math.round(st1.nivelCrist * 100)} %.`); },
      });
      porNoNicho(1, 0, 0.38, 0.08, vidroRelogio({ raio: 0.08, getVisivel: () => false }), { titulo: 'Vidro de Relógio 100 mm (SiMoEns)' });
      porNoNicho(1, 1, -0.34, 0.04, tuboNessler({ escala: 0.92, getNivel: () => 0.55, getCor: () => 0xf59e0b }), { titulo: 'Tubo de Nessler 50 mL · Padrão Âmbar' });
      porNoNicho(1, 1, -0.22, 0.04, tuboNessler({ escala: 0.92, getNivel: () => 0.72, getCor: () => 0x38bdf8 }), { titulo: 'Tubo de Nessler 50 mL · Padrão Azul' });
      porNoNicho(1, 1, -0.04, 0.06, tuboCultura({ escala: 1.1, getNivel: () => 0.5, getCor: () => 0xe0b64a }), { titulo: 'Tubo de Cultura Rosca · Meio Caldo' });
      porNoNicho(1, 1, 0.08, 0.06, tuboCultura({ escala: 1.1, getNivel: () => 0.6, getCor: () => 0x60a5fa }), { titulo: 'Tubo de Cultura Rosca · Solução' });
      porNoNicho(1, 1, 0.24, 0.08, vialAmostra({ escala: 1.35, ambar: true, getNivel: () => 0.6 }), { titulo: 'Vial de Amostra Âmbar (Cromatografia)' });
      porNoNicho(1, 1, 0.36, 0.08, vialAmostra({ escala: 1.35, ambar: false, getNivel: () => 0.75, getCor: () => 0x34d399 }), { titulo: 'Vial de Amostra Transparente' });
      porNoNicho(1, 1, 0.08, -0.14, tuboEnsaio({ escala: 1.1, getNivel: () => 0, graduado: true }), { titulo: 'Tubo de Ensaio Graduado (Reserva)' });
    },
    // Nicho 2 (Béqueres grandes, Erlenmeyers, Provetas & Pipetas)
    () => {
      const st2 = { nBeqG: 0, nErl: 0, agita: false };
      porNoNicho(2, 0, -0.3, 0.04, bequer({ escala: 1.4, getNivel: () => st2.nBeqG, getAgita: () => st2.agita, comPeixinho: true }), {
        titulo: 'Béquer 1000 mL com Peixinho Magnético',
        dica: 'Clique para testar enchimento e agitação do béquer grande',
        onClick: () => { st2.nBeqG = st2.nBeqG > 0.5 ? 0 : 0.65; st2.agita = st2.nBeqG > 0; app?.lab?.avisar(st2.nBeqG > 0 ? 'Béquer 1000 mL preenchido!' : 'Béquer 1000 mL esvaziado.'); },
      });
      porNoNicho(2, 0, 0.02, 0.05, bequer({ escala: 1.12, getNivel: () => 0 }), { titulo: 'Béquer 500 mL Borossilicato' });
      porNoNicho(2, 0, 0.3, 0.05, erlenmeyer({ escala: 1.18, getNivel: () => st2.nErl, comPeixinho: true }), {
        titulo: 'Erlenmeyer 500 mL (SiMoEns)',
        dica: 'Clique para encher/esvaziar',
        onClick: () => { st2.nErl = st2.nErl > 0.4 ? 0 : 0.6; app?.lab?.avisar(st2.nErl > 0 ? 'Erlenmeyer 500 mL preenchido.' : 'Erlenmeyer 500 mL esvaziado.'); },
      });
      porNoNicho(2, 1, -0.32, 0.04, proveta({ escala: 0.72, getNivel: () => 0 }), { titulo: 'Proveta Graduada 500 mL' });
      porNoNicho(2, 1, -0.12, 0.06, proveta({ escala: 0.62, getNivel: () => 0 }), { titulo: 'Proveta Graduada 250 mL' });
      porNoNicho(2, 1, 0.38, 0.14, pipeta({ tipo: 'volumetrica', escala: 0.85, getNivel: () => 0 }), { rotY: 0.04, rotZ: Math.PI / 2, dy: 0.018, titulo: 'Pipeta Volumétrica Classe A' });
      porNoNicho(2, 1, 0.38, 0.04, pipeta({ tipo: 'graduada', escala: 0.85, getNivel: () => 0 }), { rotY: 0.02, rotZ: Math.PI / 2, dy: 0.012, titulo: 'Pipeta Graduada 10 mL' });
      porNoNicho(2, 1, 0.34, -0.06, pipeta({ tipo: 'pasteur', escala: 0.95, getNivel: () => 0 }), { rotY: -0.04, rotZ: Math.PI / 2, dy: 0.016, titulo: 'Pipeta Pasteur com Pera' });
      porNoNicho(2, 1, 0.04, 0.16, peixinhoMagnetico({ escala: 1.25 }), { titulo: 'Barra Magnética PTFE (Peixinho)', som: 'clique' });
    },
    // Nicho 3 (Filtração a Vácuo, Funil de Separação & Borbulhador)
    () => {
      const st3 = { funAb: false, kitNiv: 0 };
      porNoNicho(3, 0, -0.32, 0.04, kitasato({ escala: 1.18, getNivel: () => st3.kitNiv }), {
        titulo: 'Frasco Kitasato 500 mL (SiMoEns)',
        dica: 'Clique para encher/esvaziar filtrado de teste',
        onClick: () => { st3.kitNiv = st3.kitNiv > 0.3 ? 0 : 0.52; app?.lab?.avisar('Kitasato verificado.'); },
      });
      porNoNicho(3, 0, -0.04, 0.06, funilBuchner({ escala: 1.28, comFiltro: true }), { titulo: 'Funil de Büchner em Porcelana (Furos Reais)' });
      porNoNicho(3, 0, 0.14, 0.12, borrachaVacuo({ escala: 1.45 }), { titulo: 'Adaptador de Borracha Guko (Vácuo)', som: 'clique' });
      porNoNicho(3, 0, 0.34, 0.02, funilSeparacao({ escala: 0.84, getNivel: () => 0.65, getAberta: () => st3.funAb }), {
        titulo: () => `Funil de Separação (${st3.funAb ? 'Torneira Aberta' : 'Torneira Fechada'})`,
        dica: 'Clique para abrir/fechar a torneira PTFE do funil de decantação',
        onClick: () => { st3.funAb = !st3.funAb; app?.lab?.avisar(`Torneira do funil de separação ${st3.funAb ? 'aberta' : 'fechada'}.`); },
      });
      porNoNicho(3, 1, -0.28, 0.04, frascoDrechsel({ escala: 0.96, getNivel: () => 0 }), { titulo: 'Frasco Lavador de Gases (Drechsel)' });
      porNoNicho(3, 1, 0.04, 0.06, funilVidro({ escala: 1.25 }), { titulo: 'Funil Analítico de Vidro 100 mm' });
      porNoNicho(3, 1, 0.26, 0.06, funilVidro({ escala: 1.0 }), { titulo: 'Funil Analítico 75 mm com Papel Dobrado' });
      porNoNicho(3, 1, 0.26, 0.06, filtroPapel({ escala: 1.0 }), { titulo: 'Papel de Filtro Cônico Dobrado', som: 'clique' });
    },
    // Nicho 4 (Destilação, Balões & Condensadores SiMoEns)
    () => {
      const st4 = { aguaCond: false };
      porNoNicho(4, 0, -0.3, 0.04, balaoFundoRedondo({ escala: 1.08, lateral: true, getNivel: () => 0 }), { titulo: 'Balão de Destilação 500 mL (Saída Lateral)' });
      porNoNicho(4, 0, 0.02, 0.04, balaoFundoRedondo({ escala: 1.0, lateral: false, getNivel: () => 0 }), { titulo: 'Balão de Fundo Redondo 500 mL' });
      porNoNicho(4, 0, 0.32, 0.04, balaoVolumetrico({ escala: 1.05, getNivel: () => 0 }), { titulo: 'Balão Volumétrico 250 mL Classe A' });
      porNoNicho(4, 1, 0.0, 0.15, condensadorLiebig({ comprimento: 0.44, raio: 0.024, getAgua: () => st4.aguaCond }), {
        rotZ: Math.PI / 2, dy: 0.03,
        titulo: () => `Condensador Liebig (${st4.aguaCond ? 'Água Ativa' : 'Seco'})`,
        dica: 'Clique para simular água na camisa de refrigeração',
        onClick: () => { st4.aguaCond = !st4.aguaCond; app?.lab?.avisar(`Camisa dos condensadores: ${st4.aguaCond ? 'com água' : 'vazia'}.`); },
      });
      porNoNicho(4, 1, 0.2, 0.0, condensadorAllihn({ escala: 0.92, getAgua: () => st4.aguaCond }), { rotZ: Math.PI / 2, dy: 0.032, titulo: 'Condensador de Bolas Allihn (SiMoEns)' });
      porNoNicho(4, 1, 0.2, -0.15, colunaVigreux({ escala: 0.95 }), { rotZ: Math.PI / 2, dy: 0.028, titulo: 'Coluna de Fracionamento Vigreux (SiMoEns)' });
    },
    // Nicho 5 (Aquecimento, Porcelanas, Pinças & Espátulas)
    () => {
      const st5 = { manta: false, ika: false, bunsen: false, cadAb: false };
      porNoNicho(5, 0, -0.3, 0.04, mantaAquecimento({ escala: 0.92, getAquecendo: () => st5.manta }), {
        titulo: () => `Manta Aquecedora Reserva (${st5.manta ? 'Ligada' : 'Desligada'})`,
        dica: 'Clique para testar as resistências internas incandescentes',
        som: 'clique',
        onClick: () => { st5.manta = !st5.manta; app?.lab?.avisar(`Manta reserva ${st5.manta ? 'ligada (teste)' : 'desligada'}.`); },
      });
      porNoNicho(5, 0, 0.04, 0.04, chapaAgitadora({ escala: 0.92, getAquecendo: () => st5.ika, getAgitando: () => st5.ika }), {
        titulo: () => `Agitador Magnético IKA C-MAG HS 7 (${st5.ika ? 'Teste ON' : 'Desligado'})`,
        dica: 'Clique para testar display e anel de aquecimento IKA',
        som: 'clique',
        onClick: () => { st5.ika = !st5.ika; app?.lab?.avisar(`Agitador IKA reserva ${st5.ika ? 'ligado' : 'desligado'}.`); },
      });
      porNoNicho(5, 0, 0.34, 0.06, tripeTelaAmianto({ escala: 0.92 }), { titulo: 'Tripé de Ferro com Tela Refratária', som: 'clique' });
      porNoNicho(5, 0, 0.34, 0.06, bicoBunsen({ escala: 0.85, getAceso: () => st5.bunsen }), {
        titulo: () => `Bico de Bunsen Reserva (${st5.bunsen ? 'Aceso' : 'Apagado'})`,
        dica: 'Clique para testar ignição/apagar',
        som: 'jato',
        onClick: () => { st5.bunsen = !st5.bunsen; app?.lab?.avisar(st5.bunsen ? 'Bico de Bunsen testado!' : 'Bico de Bunsen apagado.'); },
      });
      porNoNicho(5, 1, -0.34, 0.06, cadinhoPorcelana({ escala: 1.55, getAberto: () => st5.cadAb }), {
        titulo: () => `Cadinho de Porcelana (${st5.cadAb ? 'Tampa Aberta' : 'Fechado'})`,
        dica: 'Clique para abrir/fechar a tampa do cadinho',
        onClick: () => { st5.cadAb = !st5.cadAb; },
      });
      porNoNicho(5, 1, -0.18, 0.06, cadinhoPorcelana({ escala: 1.35, getAberto: () => true }), { titulo: 'Cadinho de Porcelana 30 mL (Aberto)' });
      porNoNicho(5, 1, 0.04, 0.08, pincaMetalica({ escala: 1.35 }), { rotY: 0.2, titulo: 'Pinça Metálica para Cadinho (SiMoEns)', som: 'clique' });
      porNoNicho(5, 1, 0.24, 0.08, pincaMadeira({ escala: 1.35 }), { rotY: -0.15, titulo: 'Pinça de Madeira para Tubo de Ensaio', som: 'clique' });
      porNoNicho(5, 1, 0.38, 0.06, espatula({ escala: 1.35 }), { rotY: 0.4, titulo: 'Espátula Dupla Inox (SiMoEns)', som: 'clique' });
    },
    // Nicho 6 (Ponto de Fusão SiMoEns, Cuba CCD & Frascos Reagentes)
    () => {
      const st6 = { pfOn: false, pfT: 25.0, ccdAb: false, eluindo:false };
      const pfArm = aparelhoPontoFusao({ escala: 0.82, getTemp: () => st6.pfT, getAtivo: () => st6.pfOn });
      aoAtualizar(pfArm, (anim) => {
        const dt = anim?.dt ?? 0.016;
        if (st6.pfOn && st6.pfT < 153.2) st6.pfT = Math.min(153.2, st6.pfT + dt * 20);
        else if (!st6.pfOn && st6.pfT > 25) st6.pfT = Math.max(25, st6.pfT - dt * 22);
      });
      porNoNicho(6, 0, -0.22, 0.04, pfArm, {
        titulo: () => `Ponto de Fusão SiMoEns (${st6.pfT.toFixed(1)} °C)`,
        dica: 'Clique para testar a rampa térmica e a lupa articulada',
        som: 'clique',
        onClick: () => { st6.pfOn = !st6.pfOn; app?.lab?.avisar(st6.pfOn ? 'Ponto de Fusão (armário) ligado!' : 'Ponto de Fusão (armário) resfriando.'); },
      });
      porNoNicho(6, 0, 0.24, 0.06, cubaCromatografica({ escala: 1.3, getAberto: () => st6.ccdAb, getEluindo:() => st6.eluindo }), {
        titulo: () => `Cuba Cromatográfica CCD (${st6.ccdAb ? 'Aberta' : 'Fechada'})`,
        dica: 'Clique para abrir/fechar a tampa de vidro da cuba CCD',
        onClick: () => { st6.ccdAb = !st6.ccdAb; st6.eluindo = !st6.ccdAb; },
      });
      porNoNicho(6, 1, -0.32, 0.06, frascoReagenteLiquido({ nome: 'Reagente Âmbar', formula: 'P.A. 500 mL', faixa: '#b45309', ambar: true, corLiquido: 0xfde68a, corTampa: 0x1d4ed8, escala: 1.15 }), { titulo: 'Frasco Reagente Âmbar GL45 500 mL' });
      porNoNicho(6, 1, -0.06, 0.06, frascoReagenteLiquido({ nome: 'Frasco Plástico P.A.', formula: 'HDPE 500 mL', faixa: '#0f766e', plastico: true, corLiquido: 0xdbeafe, corTampa: 0x0f766e, escala: 1.15 }), { titulo: 'Frasco Reagente HDPE P.A. 500 mL' });
      porNoNicho(6, 1, 0.24, 0.06, frascoReagenteSolido({ nome: 'Sal Padrão P.A.', formula: 'NaCl / KCl', faixa: '#4f46e5', escala: 1.12 }), { titulo: 'Frasco de Sólidos P.A. (NaCl / KCl)' });
    },
    // Nicho 7 (Equipamentos SiMoEns Reservas: Bomba a Vácuo, Condutivímetro, Centrífuga & Estufa compacta)
    () => {
      const st7 = { vac: false, cond: false, centAb: false, estAb: false };
      porNoNicho(7, 0, -0.24, 0.05, bombaVacuo({ escala: 0.92, getLigada: () => st7.vac, getVacuoBar: () => (st7.vac ? -0.82 : 0) }), {
        titulo: () => `Bomba a Vácuo Reserva (${st7.vac ? '-0,82 bar ON' : 'Desligada'})`,
        dica: 'Clique para testar a bomba a vácuo reserva',
        som: 'jato',
        onClick: () => { st7.vac = !st7.vac; app?.lab?.avisar(`Bomba a vácuo reserva ${st7.vac ? 'ligada' : 'desligada'}.`); },
      });
      porNoNicho(7, 0, 0.24, 0.04, condutivimetro({ escala: 0.85, getLigado: () => st7.cond, getValor: () => 1416 }), {
        titulo: () => `Condutivímetro Reserva (${st7.cond ? '1416 µS/cm' : 'OFF'})`,
        dica: 'Clique para ligar/desligar o condutivímetro reserva',
        som: 'bipe',
        onClick: () => { st7.cond = !st7.cond; app?.lab?.avisar(`Condutivímetro reserva ${st7.cond ? 'ligado (1416 µS/cm)' : 'desligado'}.`); },
      });
      porNoNicho(7, 1, -0.22, 0.04, centrifuga({ escala: 0.72, getAberta: () => st7.centAb, getGirando: () => false }), {
        titulo: () => `Centrífuga Reserva (${st7.centAb ? 'Tampa Aberta' : 'Fechada'})`,
        dica: 'Clique para abrir/fechar a tampa e inspecionar o rotor',
        som: 'clique',
        onClick: () => { st7.centAb = !st7.centAb; },
      });
      porNoNicho(7, 1, 0.24, 0.04, estufaSecagem({ escala: 0.64, getAberto: () => st7.estAb, getAquecendo: () => st7.estAb }), {
        titulo: () => `Estufa de Secagem Compacta (${st7.estAb ? 'Aberta' : 'Fechada'})`,
        dica: 'Clique para abrir/fechar a estufa compacta',
        som: 'vidro',
        onClick: () => { st7.estAb = !st7.estAb; },
      });
    },
  ];
  const nichoCarregado = Array(8).fill(false);
  const compraNicho = [null,'vidraria','vidraria','labPreparo','labPreparo','labMetodos','labPh','labPreparo'];
  const nichoDisponivel = idx => !equipamentos || !compraNicho[idx] || !!equipamentos[compraNicho[idx]];
  const garantirConteudoNicho = (idx) => {
    if (nichoCarregado[idx] || !nichoDisponivel(idx)) return;
    nichoCarregado[idx] = true;
    montadoresNicho[idx]?.();
    app?.motor?.registrarSubcenaLab?.(conteudosNicho[idx]);
  };

  // 8 portas articuladas em pares simétricos (abrem ao clicar revelando o estoque completo!)
  const nomesNichos = [
    'Armário 1 · Sob a Pia (Pissetas, Escova & Filtros)',
    'Armário 2 · Secagem & Tubos (Dessecador, Cristalizador, Nessler, Viais)',
    'Armário 3 · Volumetria (Béqueres 1000 mL, Erlenmeyer, Provetas & Pipetas)',
    'Armário 4 · Filtração & Separação (Kitasato, Büchner, Funil de Separação)',
    'Armário 5 · Destilação (Balões, Liebig, Allihn & Coluna Vigreux)',
    'Armário 6 · Aquecimento & Porcelanas (Manta, IKA, Bunsen, Cadinhos, Pinças)',
    'Armário 7 · Análise & Reagentes (Ponto de Fusão, Cuba CCD & Frascos P.A.)',
    'Armário 8 · Equipamentos Reserva (Bomba Vácuo, Condutivímetro, Centrífuga)',
  ];
  const portasBanc = [];
  const wPorta = 1.04;
  const hPorta = yb - 0.16;
  for (let i = 0; i < 8; i++) {
    const px = -3.85 + i * 1.1;
    const dobEsq = i % 2 === 0; // pares simétricos: 0-1, 2-3, 4-5, 6-7 abrem para fora!
    const dir = dobEsq ? 1 : -1;
    const piv = new THREE.Group();
    piv.position.set(px - dir * (wPorta / 2), yPisoArm + hPorta / 2 + 0.01, zFrenteArm + 0.016);
    gabG.add(piv);

    const folha = caixa(wPorta, hPorta, 0.028, 'plastico', 0xe8edf1);
    folha.position.x = dir * (wPorta / 2);
    piv.add(folha);
    const pux = cilindro(0.008, 0.008, 0.18, 'inox', null, 10);
    pux.position.set(dir * (wPorta - 0.095), 0.11, 0.032);
    piv.add(pux);
    for (const dy of [-0.075, 0.075]) {
      const supP = cilindro(0.006, 0.006, 0.022, 'inoxEscuro', null, 8);
      supP.rotation.x = Math.PI / 2;
      supP.position.set(dir * (wPorta - 0.095), 0.11 + dy, 0.022);
      piv.add(supP);
    }

    const stP = { aberta: false, ang: 0, dir, piv, conteudo: conteudosNicho[i] };
    portasBanc.push(stP);
    if (lab3d) {
      interativo(piv, {
        id: `bancada:armario:${i}`,
        instr: null,
        titulo: () => `${nichoDisponivel(i) ? nomesNichos[i] : `Armário ${i+1} · sem estoque`} (${stP.aberta ? 'Aberto' : 'Fechado'})`,
        dica: () => (stP.aberta ? 'Clique na porta para fechar este armário' : 'Clique para ABRIR o armário e ver as vidrarias e equipamentos SiMoEns guardados!'),
        acao: () => {
          stP.aberta = !stP.aberta;
          if (stP.aberta) garantirConteudoNicho(i);
          lab3d.som.tocar(stP.aberta ? 'vidro' : 'clique');
          app?.lab?.avisar(stP.aberta ? `${nomesNichos[i]} aberto!` : `${nomesNichos[i]} fechado.`);
        },
      });
    }
  }

  aoAtualizar(gabG, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const k = Math.min(1, dt * 9);
    for (const [i,p] of portasBanc.entries()) {
      const alvo = p.aberta ? -p.dir * 1.68 : 0;
      if (p.ang !== alvo) {
        p.ang += (alvo - p.ang) * k;
        if (Math.abs(alvo - p.ang) < .008) p.ang = alvo;
        p.piv.rotation.y = p.ang;
      }
      // Prateleira e sifão existem mesmo quando não há estoque neste nicho.
      p.conteudo.visible = p.aberta || Math.abs(p.ang) > .015;
    }
  });

  // --- PIA INOX VERDADEIRAMENTE OCA (cuba profunda, ralo, grelha, torneira pescoço de cisne + registros giratórios) ---
  const piaG = grupo('Pia de lavagem');
  piaG.position.set(-3.9, yb, -1.1);
  g.add(piaG);

  const wInt = 0.80, dInt = 0.48, profCuba = 0.24, espP = 0.014;
  // Borda/aba superior inox oca encaixada sobre o recorte do tampo
  const abaPia = molduraPiaInox(0.92, 0.58, wInt, dInt, 0.012);
  abaPia.position.y = 0.012;
  piaG.add(abaPia);
  // 4 paredes internas da cuba + fundo recuado
  const pNorte = caixa(wInt + espP * 2, profCuba, espP, 'inox'); pNorte.position.set(0, -profCuba / 2, -dInt / 2 - espP / 2); piaG.add(pNorte);
  const pSul = caixa(wInt + espP * 2, profCuba, espP, 'inox'); pSul.position.set(0, -profCuba / 2, dInt / 2 + espP / 2); piaG.add(pSul);
  const pOeste = caixa(espP, profCuba, dInt, 'inox'); pOeste.position.set(-wInt / 2 - espP / 2, -profCuba / 2, 0); piaG.add(pOeste);
  const pLeste = caixa(espP, profCuba, dInt, 'inox'); pLeste.position.set(wInt / 2 + espP / 2, -profCuba / 2, 0); piaG.add(pLeste);
  const fundoCuba = caixa(wInt + espP * 2, 0.016, dInt + espP * 2, 'inoxEscuro');
  fundoCuba.position.set(0, -profCuba - 0.008, 0);
  piaG.add(fundoCuba);
  // Ralo circular recuado + grelha escura + parafuso central
  const aroRalo = malha(new THREE.TorusGeometry(0.044, 0.006, 8, 22), 'inox');
  aroRalo.rotation.x = Math.PI / 2;
  aroRalo.position.set(0, -profCuba + 0.003, -0.05);
  piaG.add(aroRalo);
  const mioloRalo = cilindro(0.04, 0.04, 0.006, 'plasticoEscuro', 0x111827, 20);
  mioloRalo.position.set(0, -profCuba + 0.001, -0.05);
  piaG.add(mioloRalo);
  for (let k = 0; k < 4; k++) {
    const barraR = caixa(0.075, 0.004, 0.005, 'inox');
    barraR.rotation.y = (k / 4) * Math.PI;
    barraR.position.set(0, -profCuba + 0.005, -0.05);
    piaG.add(barraR);
  }

  // Torneira laboratorial pescoço de cisne com base cromada, arejador e registros azul/vermelho com alavancas giratórias
  const baseTorn = cilindro(0.028, 0.034, 0.045, 'inox', null, 18);
  baseTorn.position.set(0, 0.022, -0.35);
  piaG.add(baseTorn);
  const torneira = tubo(
    [V(0, 0.04, -0.35), V(0, 0.42, -0.35), V(0, 0.51, -0.22), V(0, 0.44, -0.07), V(0, 0.36, -0.05)],
    { raio: 0.015, chave: 'inox', flanges: false },
  );
  piaG.add(torneira);
  const aeradorPia = cilindro(0.017, 0.014, 0.028, 'inoxEscuro', null, 14);
  aeradorPia.position.set(0, 0.348, -0.05);
  piaG.add(aeradorPia);

  const alavancasPia = [];
  for (const [dx, corT] of [[-0.12, 0x2563eb], [0.12, 0xdc2626]]) {
    const corpoReg = cilindro(0.018, 0.022, 0.052, 'inox', null, 14);
    corpoReg.position.set(dx, 0.026, -0.35);
    piaG.add(corpoReg);
    const pivReg = new THREE.Group();
    pivReg.position.set(dx, 0.056, -0.35);
    piaG.add(pivReg);
    const cap = cilindro(0.016, 0.016, 0.014, 'plastico', corT, 12);
    pivReg.add(cap);
    const man = caixa(0.068, 0.01, 0.014, 'inox');
    man.position.set(Math.sign(dx) * 0.036, 0.002, 0);
    pivReg.add(man);
    alavancasPia.push({ piv: pivReg, dir: Math.sign(dx) });
  }

  // Jato d'água translúcido ondulante + anéis de respingo dentro da cuba funda!
  const jatoPia = cilindro(0.006, 0.012, 0.59, 'liquido', 0x8be2ff, 14);
  jatoPia.position.set(0, 0.055, -0.05);
  jatoPia.visible = false;
  jatoPia.userData.ignorarRaio = true;
  piaG.add(jatoPia);

  const ondasPia = [];
  for (let i = 0; i < 2; i++) {
    const onda = malha(new THREE.TorusGeometry(0.04, 0.004, 8, 24), 'liquido', 0xd6f4ff);
    onda.rotation.x = Math.PI / 2;
    onda.position.set(0, -profCuba + 0.008, -0.05);
    onda.visible = false;
    onda.userData.ignorarRaio = true;
    piaG.add(onda);
    ondasPia.push(onda);
  }

  const rPia = rotulo('Pia (lavar / descartar)', { escala: 0.055 });
  rPia.position.set(0, 0.58, -0.18);
  piaG.add(rPia);

  aoAtualizar(piaG, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;
    const ativo = lab3d.st.piaJatoT > 0;
    jatoPia.visible = ativo;
    if (ativo) {
      const s = 0.88 + 0.16 * Math.sin(t * 36);
      jatoPia.scale.set(s, 1, s);
    }
    ondasPia.forEach((o, i) => {
      o.visible = ativo;
      if (ativo) {
        const u = (t * 2.2 + i * 0.5) % 1;
        o.scale.setScalar(0.45 + u * 2.4);
      }
    });
    for (const a of alavancasPia) {
      const alvo = ativo ? a.dir * 0.95 : 0;
      a.piv.rotation.y += (alvo - a.piv.rotation.y) * Math.min(1, dt * 12);
    }
  });

  interativo(piaG, {
    id: 'pia:lavar',
    instr: null,
    titulo: () => 'Pia inox · Torneira laboratorial',
    dica: () => {
      if (lab3d.st.segurando) return `Clique para lavar/descartar (${lab3d.st.segurando.label})`;
      return 'Clique para abrir a torneira, esvaziar e lavar a vidraria ativa';
    },
    acao: () => app.lab?.acaoPia3D(),
  });

  // --- Prateleira suspensa com suportes metálicos + 10 reagentes líquidos e sólidos interativos ---
  const prat = caixa(9.1, 0.04, 0.38, 'madeiraClara'); prat.position.set(0, yb + 1.08, -1.74); g.add(prat);
  // Barra antiqueda frontal de inox na prateleira de reagentes
  const barraPrat = cilindro(0.005, 0.005, 9.0, 'inox', null, 8);
  barraPrat.rotation.z = Math.PI / 2;
  barraPrat.position.set(0, yb + 1.145, -1.565);
  g.add(barraPrat);
  for (const sx of [-4.4, -2.2, 0, 2.2, 4.4]) {
    const post = cilindro(0.005, 0.005, 0.05, 'inox', null, 8);
    post.position.set(sx, yb + 1.125, -1.565);
    g.add(post);
  }
  for (const sx of [-3.8, -1.3, 1.3, 3.8]) {
    const mao = caixa(0.03, 0.24, 0.32, 'ferro');
    mao.position.set(sx, yb + 0.94, -1.72);
    g.add(mao);
  }

  const prateleiraItens = [
    {
      x: -3.9,
      obj: frascoReagenteLiquido({ nome: 'NaOH 0,1 N', formula: 'NaOH (aq)', faixa: '#1d58c8', perigo: '!', plastico: true, corLiquido: 0xeef5ff, corTampa: 0x1d58c8, escala: 1.08 }),
      tit: 'NaOH 0,1 N',
      item: { tipo: 'naoh', label: 'NaOH 0,1 N (titulante)', cor: '#60a5fa' },
      dica: 'Clique para pegar e abastecer a bureta de titulação',
      focoSugerido: 'at',
    },
    {
      x: -3.05,
      obj: frascoReagenteLiquido({ nome: 'Fenolftaleína 1%', formula: 'C₂₀H₁₄O₄', faixa: '#db2777', ambar: true, contaGotas: true, corLiquido: 0xfef0f6, escala: 1.15 }),
      tit: 'Fenolftaleína 1 %',
      item: { tipo: 'fenol', label: 'Fenolftaleína 1 % (indicador)', cor: '#ec4899' },
      dica: 'Clique para pegar e pingar 3 gotas no Erlenmeyer',
      focoSugerido: 'at',
    },
    {
      x: -2.2,
      obj: frascoReagenteLiquido({ nome: 'Tampão pH 7,00', formula: 'KH₂PO₄/Na₂HPO₄', faixa: '#2563eb', plastico: true, corLiquido: 0x7ac4ff, corTampa: 0x2563eb, escala: 1.05 }),
      tit: 'Tampão pH 7,00',
      item: { tipo: 'tampao7', label: 'Tampão pH 7,00', cor: '#3b82f6' },
      dica: 'Clique para calibrar o pHmetro no tampão pH 7,00',
      focoSugerido: 'ph',
    },
    {
      x: -1.35,
      obj: frascoReagenteLiquido({ nome: 'Tampão pH 4,00', formula: 'Biftalato K', faixa: '#dc2626', plastico: true, corLiquido: 0xff8a8a, corTampa: 0xdc2626, escala: 1.05 }),
      tit: 'Tampão pH 4,00',
      item: { tipo: 'tampao4', label: 'Tampão pH 4,00', cor: '#ef4444' },
      dica: 'Clique para calibrar o pHmetro no tampão pH 4,00',
      focoSugerido: 'ph',
    },
    {
      x: -0.45,
      obj: frascoReagenteLiquido({ nome: 'Álcool 92,8° INPM', formula: 'C₂H₅OH', faixa: '#dc2626', perigo: '🔥', ambar: true, corLiquido: 0xf0f7ff, corTampa: 0xdc2626, escala: 1.12 }),
      tit: 'Álcool 92,8° INPM',
      item: { tipo: 'alcool', label: 'Álcool 92,8° INPM (secagem)', cor: '#bae6fd' },
      dica: 'Clique para pegar e enxaguar/secar o picnômetro',
      focoSugerido: 'picno',
    },
    {
      x: 0.45,
      obj: frascoReagenteLiquido({ nome: 'Batfoam SB1', formula: 'Antiespumante', faixa: '#0d9488', plastico: true, contaGotas: true, corLiquido: 0xf4f4ec, corTampa: 0x0d9488, escala: 1.15 }),
      tit: 'Antiespumante',
      item: { tipo: 'antiespuma', label: 'Batfoam SB1 (antiespumante)', cor: '#14b8a6' },
      dica: 'Clique para pegar e pingar 1 gota no frasco do ABValuer',
      focoSugerido: 'abv',
    },
    {
      x: 1.3,
      obj: frascoReagenteLiquido({ nome: 'Iodo / Lugol', formula: 'I₂ / KI', faixa: '#92400e', ambar: true, contaGotas: true, corLiquido: 0x6a3210, escala: 1.15 }),
      tit: 'Solução de Iodo',
      item: { tipo: 'iodo', label: 'Solução de Iodo / Lugol', cor: '#b45309' },
      dica: 'Clique para pegar e pingar no vidro de relógio (teste do amido)',
      focoSugerido: 'iodo',
    },
    {
      x: 2.15,
      obj: pisseta({ escala: 1.12 }),
      tit: 'Água destilada',
      item: { tipo: 'agua', label: 'Pisseta (Água destilada)', cor: '#7dd3fc' },
      dica: 'Clique para pegar: lava eletrodo/prisma ou enche picnômetro, gerador e branco',
      focoSugerido: null,
    },
    {
      x: 3.05,
      obj: frascoReagenteSolido({ nome: 'Ácido cítrico', formula: 'C₆H₈O₇ · P.A.', tipoSolido: 'cristal', corSolido: 0xf4f8ff, escala: 1.08, comEspatula: true }),
      tit: 'Ácido cítrico (sólido)',
      item: { tipo: 'solido', reagente: 'citrico', nome: 'Ácido cítrico', formula: 'C₆H₈O₇', label: 'Espátula: Ácido cítrico (cristais)', cor: '#e0f2fe', corHex: 0xf0f7ff },
      dica: 'Clique para pegar na espátula e pesar na balança analítica 3D',
      focoSugerido: 'picno',
    },
    {
      x: 3.9,
      obj: frascoReagenteSolido({ nome: 'Metabissulfito', formula: 'K₂S₂O₅ · P.A.', tipoSolido: 'po', ambar: true, corSolido: 0xf5f5f0, escala: 1.08, comEspatula: true }),
      tit: 'K₂S₂O₅ (sólido)',
      item: { tipo: 'solido', reagente: 'metabissulfito', nome: 'Metabissulfito de potássio', formula: 'K₂S₂O₅', label: 'Espátula: K₂S₂O₅ (pó)', cor: '#fef3c7', corHex: 0xf7f5e8 },
      dica: 'Clique para pegar na espátula e pesar na balança analítica 3D',
      focoSugerido: 'picno',
    },
  ];

  prateleiraItens.forEach(({ x, obj, tit, item, dica, focoSugerido }) => {
    const yBase = yb + 1.1;
    obj.position.set(x, yBase, -1.73);
    g.add(obj);
    if (item.tipo !== 'agua') {
      const r = rotulo(tit, { escala: .105, destaque: item.cor, distancia: 4.35 });
      r.position.set(0, .354, .06);
      obj.add(r);
    }

    aoAtualizar(obj, (anim) => {
      const seg = lab3d.st.segurando;
      const ativo = seg && seg.tipo === item.tipo && (seg.reagente == null || seg.reagente === item.reagente);
      const alvoY = ativo ? yBase + .048 : yBase;
      obj.position.y += (alvoY - obj.position.y) * Math.min(1, (anim?.dt ?? 0.016) * 12);
    });

    interativo(obj, {
      id: `reag:${item.reagente || item.tipo}`,
      instr: null,
      titulo: () => tit,
      dica: () => {
        const seg = lab3d.st.segurando;
        const ativo = seg && seg.tipo === item.tipo && (seg.reagente == null || seg.reagente === item.reagente);
        return ativo ? 'Na mão! Clique no equipamento alvo (ou clique aqui para soltar)' : dica;
      },
      acao: () => {
        const seg = lab3d.st.segurando;
        const mesmo = seg && seg.tipo === item.tipo && (seg.reagente == null || seg.reagente === item.reagente);
        if (mesmo) { lab3d.soltar(); return; }
        if (item.tipo === 'tampao7' || item.tipo === 'tampao4') {
          app.lab?.focar('ph');
          lab3d.segurar(item);
          app.lab?.avisar(`Pegou ${tit}: clique no béquer correspondente ou no pHmetro.`);
          return;
        }
        lab3d.segurar(item);
        if (item.tipo === 'solido') {
          app.lab?.avisar(`Espátula com ${item.nome}: clique na barquinha sobre a balança analítica para pesar!`);
          if (app.lab?.instr !== 'picno') app.lab?.focar('picno');
        } else {
          app.lab?.avisar(`Segurando ${item.label}. Clique no equipamento onde deseja aplicar.`);
          if (focoSugerido && app.lab && app.lab.instr !== focoSugerido) {
            app.lab.focar(focoSugerido);
          }
        }
      },
    });
  });

  // --- Estante de madeira COM 10 FUROS CIRCULARES REAIS (ExtrudeGeometry) + berços côncavos no fundo ---
  const est = grupo('Estante de amostras', 'inst:amostras');
  est.position.set(-2.9, yb, -0.58);
  g.add(est);

  const furosEst = Array.from({ length: 10 }, (_, i) => [-0.378 + i * 0.084, 0, 0.0255]);
  // Base inferior sólida apoiada em y = 0 + 10 anéis de encaixe (berços para o fundo hemisférico do tubo)
  const baseE = caixa(0.92, 0.02, 0.16, 'madeira');
  baseE.position.y = 0.01;
  est.add(baseE);
  for (const [fx] of furosEst) {
    const berco = malha(new THREE.TorusGeometry(0.019, 0.004, 8, 18), 'madeiraClara');
    berco.rotation.x = Math.PI / 2;
    berco.position.set(fx, 0.021, 0);
    est.add(berco);
  }
  // Prateleira intermediária (y = 0.058) e superior (y = 0.112) VERDADEIRAMENTE FURADAS!
  const meioE = placaComFuros({ w: 0.9, d: 0.145, esp: 0.012, furos: furosEst, chave: 'madeira' });
  meioE.position.y = 0.058;
  est.add(meioE);
  const topoE = placaComFuros({ w: 0.92, d: 0.155, esp: 0.016, furos: furosEst, chave: 'madeira' });
  topoE.position.y = 0.115;
  est.add(topoE);
  // 4 colunas torneadas nos cantos unindo os 3 níveis (encaixadas rente sem vazar)
  for (const sx of [-0.435, 0.435]) for (const sz of [-0.055, 0.055]) {
    const colE = cilindro(0.011, 0.013, 0.096, 'madeira', null, 12);
    colE.position.set(sx, 0.06, sz);
    est.add(colE);
  }
  const rEst = rotulo('Estante de amostras', { escala: 0.06 });
  rEst.position.set(0, 0.28, 0);
  est.add(rEst);

  const dadosTubos = Array.from({ length: 10 }, () => ({ nivel: 0, cor: 0xd9c27a, amostra: null }));
  const tubosObjs = [];
  for (let i = 0; i < 10; i++) {
    const t = tuboEnsaio({
      raio: 0.0215,
      altura: 0.185,
      getNivel: () => dadosTubos[i].nivel,
      getCor: () => dadosTubos[i].cor,
      graduado: true,
      nome: `Tubo de amostra ${i + 1}`,
    });
    const xT = furosEst[i][0];
    t.position.set(xT, 0.021, 0);
    // Anel indicador luminoso na boca do tubo quando selecionado/segurado
    const colarSel = new THREE.Mesh(
      new THREE.TorusGeometry(0.0265, 0.0032, 8, 22),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf }),
    );
    colarSel.rotation.x = Math.PI / 2;
    colarSel.position.y = 0.186;
    colarSel.visible = false;
    colarSel.userData.ignorarRaio = true;
    t.add(colarSel);
    t.userData.colarSel = colarSel;
    est.add(t);
    tubosObjs.push(t);

    interativo(t, {
      id: `amostra:tubo:${i}`,
      instr: null,
      titulo: () => {
        const a = dadosTubos[i].amostra;
        return a ? `Amostra ${a.id} · ${a.pontoLabel}` : `Tubo de ensaio vazio (#${i + 1})`;
      },
      dica: () => {
        const a = dadosTubos[i].amostra;
        if (!a) return 'Colete uma amostra na estação para preencher este tubo';
        const ativo = app.lab?.amostraId === a.id && lab3d.st.segurando?.tipo === 'amostra';
        return `${fmtH(a.t)} · resta ${round(a.volumeML, 0)} mL · ${ativo ? 'Segurando! Clique em um equipamento' : 'Clique para selecionar e pegar na mão'}`;
      },
      acao: () => {
        const a = dadosTubos[i].amostra;
        if (!a) { app.lab?.avisar('Este tubo está vazio. Colete amostras na estação!'); return; }
        app.lab?.selecionar(a.id);
        const cor = corLiquido(a.props);
        lab3d.segurar({
          tipo: 'amostra',
          amostraId: a.id,
          label: `Amostra ${a.id} (${a.pontoLabel})`,
          cor: `#${cor.toString(16).padStart(6, '0')}`,
          corHex: cor,
        });
        app.lab?.avisar(`Amostra ${a.id} na mão! Clique em um equipamento (prisma, picnômetro, bureta, proveta...) para aplicar.`);
      },
    });
  }

  aoAtualizar(est, (anim) => {
    const ams = (app.lab?.amostrasVisiveis?.() ?? app.amostras).slice(-10);
    const dt = anim?.dt ?? 0.016;
    for (let i = 0; i < 10; i++) {
      const a = ams[i] || null;
      dadosTubos[i].amostra = a;
      if (a) {
        dadosTubos[i].nivel = Math.max(0.08, (a.volumeML / Math.max(1, a.volumeInicialML)) * 0.82);
        dadosTubos[i].cor = corLiquido(a.props);
      } else {
        dadosTubos[i].nivel = 0;
      }
      const sel = !!(a && app.lab?.amostraId === a.id);
      const seg = !!(sel && lab3d.st.segurando?.tipo === 'amostra');
      const tuboObj = tubosObjs[i];
      // Desliza verticalmente pelos furos reais sem atravessar a base!
      const alvoY = seg ? 0.088 : sel ? 0.048 : 0.021;
      tuboObj.position.y += (alvoY - tuboObj.position.y) * Math.min(1, dt * 12);
      tuboObj.userData.colarSel.visible = sel;
    }
  });
  clicavel(est, 'inst:amostras', null, 'Estante de amostras');
  function atualizarEstoque(eq) {
    equipamentos = eq;
    const compraTomada = { ph:'labPh',agitador:'labPh',av:'labMetodos',balanca:'labBalanca',banho:'labBalanca',abv:'labMetodos' };
    for (const {id,pecas} of itensTomadas) for (const obj of pecas) obj.visible = !eq || !!eq[compraTomada[id]];
    const compraReagente = { at:'vidraria',ph:'labPh',picno:'labBalanca',abv:'labMetodos',iodo:'labMetodos' };
    for (const {obj,focoSugerido} of prateleiraItens) obj.visible = !eq || !focoSugerido || !!eq[compraReagente[focoSugerido]];
    portasBanc.forEach((p,i) => {
      if (p.aberta) garantirConteudoNicho(i);
    });
  }
  return { bancada: g, estante: est, pia: piaG, atualizarEstoque };
}
