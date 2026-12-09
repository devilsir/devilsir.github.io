// Expansão interativa do laboratório 3D:
// 1) Capela de Exaustão operável (vidro guilhotina, luz, exaustor, Bico de Bunsen + Tripé, Funil de Separação, Rotaevaporador);
// 2) Armário de Vidrarias com portas duplas articuladas que ABREM + 4 prateleiras cheias de vidrarias em vários tamanhos
//    (Béquer 500/1000 mL, Erlenmeyer 500 mL, Proveta 500 mL, Balão 250 mL, Vigreux, Allihn, Dessecador, Cuba CCD, etc.)
//    que o usuário pode trazer para a bancada auxiliar, encher com amostra/reagente, aquecer/agitar e usar!
// 3) Mini Alambique de Bancada (alternável entre Cobre Martelado, Inox e Vidro + Cobre);
// 4) Bancada de Equipamentos SiMoEns: Bomba a Vácuo + Kitasato/Büchner (filtração real!), Centrífuga, Estufa, Mufla, Condutivímetro e Ponto de Fusão.
import * as THREE from '../../../vendor/three.module.js';
import { grupo, grupoOcultavel, aoAtualizar, interativo, caixa, cilindro, torno, tubo, visorTexto, rotulo, V } from '../../render/kit.js';
import { malha, material } from '../../render/temas.js';
import { corLiquido } from '../../sim/cores.js';
import { descricaoVidraria } from './descricao_vidrarias.js';
import { torretaTomadas, caboForca } from './bancada.js';
import { CAMPOS_NEUBAUER } from '../../render/kit/neubauer.js';
import { bequer, erlenmeyer, balaoFundoRedondo, balaoVolumetrico, proveta, suporteUniversal, chapaAgitadora, funilVidro, mantaAquecimento } from '../vidrarias.js';
import { frascoReagenteLiquido } from '../reagentes.js';
import {
  kitasato, funilSeparacao, cristalizador, vialAmostra, dessecador, tuboNessler,
  colunaVigreux, condensadorAllihn, cubaCromatografica, tuboCultura,
  tripeTelaAmianto, cadinhoPorcelana, funilBuchner, escovaLimpeza, pincaMetalica, pincaMadeira, filtroPapel, borrachaVacuo,
  bicoBunsen, fornoMufla, estufaSecagem, rotaevaporador, aparelhoPontoFusao, capelaExaustao, condutivimetro, bombaVacuo, centrifuga, cromatografoGCMS,
} from '../vidrarias_simoens.js';
import { microscopioOptico3D, espectrometroEDX, estacaoLevedura3D } from '../micro_espectro.js';
import { LISTA_CEPAS, CONTAMINANTES } from '../../sim/leveduras.js';
import { alambique, ESTILOS_ALAMBIQUE } from '../maquinas/destilacao_envase.js';

const worldPos = (obj, dy = 0) => {
  const v = new THREE.Vector3();
  obj.getWorldPosition(v);
  v.y += dy;
  return v;
};

/** Cria uma textura hi-DPI de etiqueta de descarte químico (GHS + classe de resíduo) em proporção 1:1 exata! */
function texRotuloDescarte({ titulo, sub, corFundo, corTexto = '#ffffff', ghs = '!', aspect = 1 }) {
  if (typeof document === 'undefined') return null;
  const W = 512;
  const H = Math.max(320, Math.min(820, Math.round(W / Math.max(0.55, Math.min(1.6, aspect)))));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fcfaf4';
  ctx.fillRect(0, 0, W, H);
  const hHead = Math.round(H * 0.25);
  ctx.fillStyle = corFundo;
  ctx.fillRect(0, 0, W, hHead);
  ctx.fillStyle = corTexto;
  let szT = 54;
  ctx.font = `800 ${szT}px "Segoe UI", system-ui, sans-serif`;
  const wT = ctx.measureText(titulo).width;
  if (wT > W - 44) { szT = Math.max(24, Math.floor(szT * ((W - 44) / wT))); ctx.font = `800 ${szT}px "Segoe UI", system-ui, sans-serif`; }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(titulo, W / 2, hHead * 0.52);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#0f172a';
  const linhas = sub.split('\n');
  linhas.forEach((l, i) => {
    let szL = 30;
    ctx.font = `700 ${szL}px "Segoe UI", system-ui, sans-serif`;
    const wL = ctx.measureText(l).width;
    if (wL > W - 44) { szL = Math.max(18, Math.floor(szL * ((W - 44) / wL))); ctx.font = `700 ${szL}px "Segoe UI", system-ui, sans-serif`; }
    ctx.fillText(l, W / 2, hHead + 62 + i * 44);
  });
  // Losango GHS perfeitamente quadrado (1:1 em pixels = 1:1 no 3D!)
  const cyGhs = Math.round(H * 0.74);
  const halfD = Math.min(68, Math.round(H * 0.145));
  ctx.save();
  ctx.translate(W / 2, cyGhs);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-halfD, -halfD, halfD * 2, halfD * 2);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 14;
  ctx.strokeRect(-halfD, -halfD, halfD * 2, halfD * 2);
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = '#111827';
  ctx.font = `800 ${Math.round(halfD * 0.92)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ghs, 0, 4);
  ctx.restore();
  ctx.strokeStyle = corFundo;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, W - 14, H - 14);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Constrói a Estação de Descarte Químico 3D (Orgânico, Inorgânico, Metais/Iodo, Vidrarias Quebradas e Papel)
 *  sobre bacia de contenção amarela com tampas/funis articulados! Reutilizável no Laboratório e no Catálogo 3D. */
export function estacaoDescarte({
  escala = 1,
  app = null,
  lab3d = null,
  getAberto = () => null,
  nome = 'Estação de Descarte Químico',
} = {}) {
  const g = grupo(nome);
  const s = escala;
  const W = 1.24 * s, D = 0.48 * s, hBacia = 0.085 * s;

  // Bacia de contenção química industrial (PEAD amarelo) + grade vazada superior antiderramamento
  const bacia = caixa(W, hBacia, D, 'plasticoAmarelo', 0xeab308);
  bacia.position.y = hBacia / 2;
  g.add(bacia);
  const grade = caixa(W - 0.05 * s, 0.014 * s, D - 0.05 * s, 'plasticoEscuro', 0x1e293b);
  grade.position.y = hBacia + 0.004 * s;
  g.add(grade);
  for (let i = -5; i <= 5; i++) {
    const ripa = caixa(0.012 * s, 0.016 * s, D - 0.06 * s, 'ferro', 0x334155);
    ripa.position.set(i * 0.1 * s, hBacia + 0.006 * s, 0);
    g.add(ripa);
  }

  // Placa de identificação traseira em hastes inox: SEGREGAÇÃO DE RESÍDUOS QUÍMICOS
  for (const hx of [-W * 0.42, W * 0.42]) {
    const haste = cilindro(0.009 * s, 0.009 * s, 0.92 * s, 'inox', null, 12);
    haste.position.set(hx, hBacia + 0.46 * s, -D / 2 + 0.025 * s);
    g.add(haste);
  }
  const placaFrame = caixa(W - 0.06 * s, 0.2 * s, 0.024 * s, 'plasticoEscuro', 0x0f293a);
  placaFrame.position.set(0, hBacia + 0.84 * s, -D / 2 + 0.025 * s);
  g.add(placaFrame);
  const placaVis = visorTexto({
    w: W - 0.1 * s,
    h: 0.175 * s,
    px: 720,
    fundo: '#0f293a',
    cor: '#fef3c7',
    linhas: () => [
      { t: 'DESCARTE DE RESÍDUOS QUÍMICOS', big: true },
      { t: 'ORGÂNICO · INORGÂNICO · ESPECIAIS · VIDRO · PAPEL', cor: '#7dd3fc' },
    ],
  });
  placaVis.position.set(0, hBacia + 0.84 * s, -D / 2 + 0.039 * s);
  g.add(placaVis);

  const yBase = hBacia + 0.012 * s;
  const timers = { organico: 0, inorganico: 0, especiais: 0, vidro: 0, papel: 0 };
  const abertas = new Set();
  const niveis = { organico: 0.34, inorganico: 0.42, especiais: 0.25, vidro: 0.3, papel: 0.35 };
  const tampas = {};
  const visoresNivel = {};

  // Helper para bombonas químicas (Orgânico, Inorgânico, Especiais/Iodo) com alça, visor de nível e funil basculante!
  const criarBombonaDescarte = ({ id, x, w, h, d, corHex, corRot, titulo, sub, ghs, corLiq }) => {
    const bg = new THREE.Group();
    bg.position.set(x * s, yBase, 0.02 * s);
    g.add(bg);
    const esp = 0.007;
    const bocaX = w * 0.18;
    const base = caixa(w * s, esp * s, d * s, 'plastico', corHex);
    base.position.y = esp * s / 2;
    bg.add(base);
    for (const lado of [-1, 1]) {
      const face = caixa(w * s, h * s, esp * s, 'plastico', corHex);
      face.position.set(0, h * s / 2, lado * (d - esp) * s / 2);
      const lateral = caixa(esp * s, h * s, (d - 2 * esp) * s, 'plastico', corHex);
      lateral.position.set(lado * (w - esp) * s / 2, h * s / 2, 0);
      bg.add(face, lateral);
    }
    const ombro = new THREE.Shape();
    ombro.moveTo(-w * s / 2, -d * s / 2);
    ombro.lineTo(w * s / 2, -d * s / 2);
    ombro.lineTo(w * s / 2, d * s / 2);
    ombro.lineTo(-w * s / 2, d * s / 2);
    ombro.closePath();
    const abertura = new THREE.Path();
    abertura.absarc(bocaX * s, 0, 0.027 * s, 0, Math.PI * 2, true);
    ombro.holes.push(abertura);
    const topo = malha(new THREE.ShapeGeometry(ombro, 24), 'plastico', corHex);
    topo.rotation.x = -Math.PI / 2;
    topo.position.y = h * s;
    bg.add(topo);
    // Frisos rasos e alça com espaço para os dedos.
    for (const fy of [0.22, 0.78]) {
      for (const lado of [-1, 1]) {
        const fr = caixa(w * s, 0.014 * s, 0.006 * s, 'plastico', corHex);
        fr.position.set(0, h * fy * s, lado * d * s / 2);
        bg.add(fr);
      }
    }
    const alca = tubo([V(-w * .44 * s, h * s, 0), V(-w * .39 * s, (h + .052) * s, 0),
      V(-w * .15 * s, (h + .052) * s, 0), V(-w * .10 * s, h * s, 0)],
    { raio: .011 * s, chave: 'plastico', cor: corHex, flanges: false });
    bg.add(alca);
    // Bocal + funil de segurança com tampa articulada que ABRE ao clicar!
    const bocal = torno([[.027, -.022], [.034, -.022], [.033, .022], [.024, .022], [.024, -.022], [.027, -.022]].map(p => p.map(n => n * s)), 'plasticoEscuro', 0x1e293b, 24);
    bocal.position.set(w * 0.18 * s, (h + 0.021) * s, 0);
    bg.add(bocal);
    const funil = torno([[.020, -.032], [.056, .025], [.059, .028], [.059, .021], [.025, -.033], [.020, -.032]].map(p => p.map(n => n * s)), 'plastico', 0xf8fafc, 32);
    funil.position.set(w * 0.18 * s, (h + 0.068) * s, 0);
    bg.add(funil);
    const tampaPiv = new THREE.Group();
    tampaPiv.position.set(w * 0.18 * s, (h + 0.097) * s, -0.052 * s);
    bg.add(tampaPiv);
    const tampaDisco = cilindro(0.058 * s, 0.058 * s, 0.01 * s, 'plastico', corHex, 20);
    tampaDisco.position.set(0, 0, 0.052 * s);
    tampaPiv.add(tampaDisco);
    const puxT = caixa(0.024 * s, 0.012 * s, 0.012 * s, 'plasticoEscuro');
    puxT.position.set(0, 0.008 * s, 0.095 * s);
    tampaPiv.add(puxT);
    tampas[id] = { piv: tampaPiv, eixo: 'x', angAberto: -1.45 };

    // Rótulo frontal hi-DPI com símbolo GHS em proporção 1:1 exata
    const wRot = w * 0.86 * s, hRot = h * 0.62 * s;
    const tex = texRotuloDescarte({ titulo, sub, corFundo: corRot, ghs, aspect: wRot / hRot });
    if (tex) {
      const rot = new THREE.Mesh(
        new THREE.PlaneGeometry(wRot, hRot),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }),
      );
      rot.position.set(0, h * 0.5 * s, (d * s) / 2 + 0.002);
      bg.add(rot);
    }
    // Faixa lateral translúcida de nível de enchimento
    const calhaN = caixa(0.014 * s, h * 0.72 * s, 0.006 * s, 'plasticoTranslucido', 0xf8fafc);
    calhaN.position.set(w * 0.5 * s + 0.002, h * 0.48 * s, 0);
    bg.add(calhaN);
    const barraN = caixa(0.01 * s, h * 0.7 * s, 0.008 * s, 'liquido', corLiq);
    barraN.position.set(w * 0.5 * s + 0.003, h * 0.13 * s + (h * 0.7 * s * niveis[id]) / 2, 0);
    bg.add(barraN);
    const liquido = caixa((w - 2 * esp - 0.002) * s, h * 0.7 * s, (d - 2 * esp - 0.002) * s, 'plastico', corLiq);
    liquido.userData.ignorarRaio = true;
    bg.add(liquido);
    visoresNivel[id] = { barra: barraN, liquido, hMax: h * 0.7 * s, y0: h * 0.13 * s };
    return bg;
  };

  const bOrg = criarBombonaDescarte({
    id: 'organico',
    x: -0.45,
    w: 0.24,
    h: 0.44,
    d: 0.24,
    corHex: 0xdc2626,
    corRot: '#b91c1c',
    titulo: 'ORGÂNICO',
    sub: 'Etanol · Solventes\nDestilados · Ésteres',
    ghs: '🔥',
    corLiq: 0xf59e0b,
  });

  const bInorg = criarBombonaDescarte({
    id: 'inorganico',
    x: -0.17,
    w: 0.24,
    h: 0.44,
    d: 0.24,
    corHex: 0x1d4ed8,
    corRot: '#1d4ed8',
    titulo: 'INORGÂNICO',
    sub: 'Ácidos · Bases NaOH\nTampões · Aquosos',
    ghs: '⚗',
    corLiq: 0x38bdf8,
  });

  const bEsp = criarBombonaDescarte({
    id: 'especiais',
    x: 0.1,
    w: 0.21,
    h: 0.38,
    d: 0.22,
    corHex: 0xd97706,
    corRot: '#b45309',
    titulo: 'ESPECIAIS',
    sub: 'Iodo / Lugol\nMetais · Indicadores',
    ghs: '☠',
    corLiq: 0x7c2d12,
  });

  // 4) Coletor Rígido Descarpack (Vidrarias Quebradas & Perfurocortantes)
  const bVid = new THREE.Group();
  bVid.position.set(0.34 * s, yBase, 0.02 * s);
  g.add(bVid);
  const fundoVid = caixa(.19 * s, .012 * s, .21 * s, 'plasticoAmarelo', 0xfacc15);
  fundoVid.position.y = .006 * s;
  bVid.add(fundoVid);
  for (const lado of [-1, 1]) {
    const frente = caixa(.19 * s, .36 * s, .008 * s, 'plasticoAmarelo', 0xfacc15);
    frente.position.set(0, .18 * s, lado * .101 * s);
    const lateral = caixa(.008 * s, .36 * s, .194 * s, 'plasticoAmarelo', 0xfacc15);
    lateral.position.set(lado * .091 * s, .18 * s, 0);
    const friso = caixa(.2 * s, .045 * s, .034 * s, 'plasticoEscuro', 0x1e293b);
    friso.position.set(0, .37 * s, lado * .093 * s);
    const guia = caixa(.022 * s, .045 * s, .152 * s, 'plasticoEscuro', 0x1e293b);
    guia.position.set(lado * .089 * s, .37 * s, 0);
    bVid.add(frente, lateral, friso, guia);
  }
  const abaVidPiv = new THREE.Group();
  abaVidPiv.position.set(0, 0.394 * s, -0.075 * s);
  bVid.add(abaVidPiv);
  const abaVid = caixa(0.16 * s, 0.012 * s, 0.15 * s, 'plasticoVermelho', 0xdc2626);
  abaVid.position.set(0, 0, 0.075 * s);
  abaVidPiv.add(abaVid);
  tampas.vidro = { piv: abaVidPiv, eixo: 'x', angAberto: -1.35 };
  const texVid = texRotuloDescarte({ titulo: 'VIDRARIAS', sub: 'Vidro Quebrado\nPipetas · Perfuro', corFundo: '#111827', corTexto: '#facc15', ghs: '⚠', aspect: 0.165 / 0.23 });
  if (texVid) {
    const rV = new THREE.Mesh(new THREE.PlaneGeometry(0.165 * s, 0.23 * s), new THREE.MeshStandardMaterial({ map: texVid, roughness: 0.5 }));
    rV.position.set(0, 0.18 * s, 0.107 * s);
    bVid.add(rV);
  }

  // 5) Lixeira com Pedal (Papel / Resíduo Comum Não Contaminado)
  const bPap = new THREE.Group();
  bPap.position.set(0.53 * s, yBase, 0.02 * s);
  g.add(bPap);
  const corpPap = torno([[0, .009], [.072, .009], [.083, .335], [.087, .34], [.091, .335], [.078, 0], [0, 0]].map(p => p.map(n => n * s)), 'inoxEscovado', null, 36);
  bPap.add(corpPap);
  const pedPap = caixa(0.056 * s, 0.014 * s, 0.036 * s, 'plasticoEscuro', 0x0f172a);
  pedPap.position.set(0, 0.012 * s, 0.095 * s);
  bPap.add(pedPap);
  const tampaPapPiv = new THREE.Group();
  tampaPapPiv.position.set(0, 0.342 * s, -0.082 * s);
  bPap.add(tampaPapPiv);
  const tampaPap = cilindro(0.092 * s, 0.092 * s, 0.018 * s, 'plasticoAzul', 0x0284c7, 24);
  tampaPap.position.set(0, 0.008 * s, 0.082 * s);
  tampaPapPiv.add(tampaPap);
  tampas.papel = { piv: tampaPapPiv, eixo: 'x', angAberto: -1.3 };
  const texPap = texRotuloDescarte({ titulo: 'PAPEL', sub: 'Lenços Limpos\nResíduo Comum', corFundo: '#0284c7', ghs: '♻', aspect: (0.086 * 1.7) / 0.16 });
  if (texPap) {
    const rP = new THREE.Mesh(new THREE.CylinderGeometry(0.088 * s, 0.084 * s, 0.16 * s, 20, 1, true, -0.85, 1.7), new THREE.MeshStandardMaterial({ map: texPap, roughness: 0.5 }));
    rP.position.y = 0.18 * s;
    bPap.add(rP);
  }

  // Interação educativa de segregação no Laboratório!
  if (lab3d && app) {
    const acaoDescarte = (classe, objAlvo, corGota) => {
      const seg = lab3d.st.segurando;
      const temErlen = !!app.inst?.bureta?.erlen;
      const pDest = worldPos(objAlvo, 0.44);

      const compat = {
        organico: ['amostra', 'destilado_av', 'alcool', 'fenol'],
        inorganico: ['naoh', 'tampao7', 'tampao4', 'agua'],
        especiais: ['iodo', 'solido', 'fenol'],
        vidro: ['pipeta', 'picnometro'],
        papel: ['papel'],
      };

      if (seg) {
        const ok = compat[classe]?.includes(seg.tipo);
        if (!ok) {
          lab3d.som.tocar('erro');
          const ideal = seg.tipo === 'naoh' || seg.tipo === 'tampao7' || seg.tipo === 'tampao4'
            ? 'DESCARTE INORGÂNICO (Bombona Azul)'
            : seg.tipo === 'iodo' || seg.tipo === 'solido'
              ? 'REAGENTES ESPECIAIS / IODO (Bombona Amarela)'
              : 'DESCARTE ORGÂNICO (Bombona Vermelha)';
          app.lab?.avisar(`⚠ Segregação incorreta! "${seg.label}" deve ir no ${ideal}.`);
          return;
        }
        timers[classe] = 1.6;
        lab3d.emitirParticulas(pDest.clone().add(V(0, 0.16, 0.06)), pDest, { cor: corGota, n: 10 });
        lab3d.som.tocar('jato');
        niveis[classe] = Math.min(0.92, niveis[classe] + 0.08);
        lab3d.soltar();
        app.registrar(`Descarte ${classe}: ${seg.label} segregado corretamente.`);
        app.lab?.avisar(`✓ "${seg.label}" descartado corretamente em ${classe.toUpperCase()}!`);
        return;
      }

      if (temErlen && (classe === 'inorganico' || classe === 'organico')) {
        timers[classe] = 1.6;
        lab3d.emitirParticulas(pDest.clone().add(V(0, 0.16, 0.06)), pDest, { cor: corGota, n: 10 });
        lab3d.som.tocar('jato');
        niveis[classe] = Math.min(0.92, niveis[classe] + 0.07);
        app.lab?.executar3D(() => app.inst.at.executar('descartar'), 'at');
        app.registrar(`Conteúdo do Erlenmeyer descartado na bombona ${classe}.`);
        app.lab?.avisar(`✓ Solução do Erlenmeyer descartada na bombona de ${classe.toUpperCase()}!`);
        return;
      }

      lab3d.som.tocar('clique');
      if (abertas.delete(classe)) return;
      abertas.add(classe);
      const guias = {
        organico: 'Bombona de Descarte ORGÂNICO: reservada para etanol, solventes orgânicos, destilados e amostras alcoólicas.',
        inorganico: 'Bombona de Descarte INORGÂNICO / AQUOSO: reservada para NaOH, ácidos, tampões pH 4/7 e titulantes aquosos.',
        especiais: 'Bombona de REAGENTES ESPECIAIS: reservada para iodo/Lugol, metais pesados, indicadores concentrados e sais sólidos.',
        vidro: 'Coletor Descarpack (VIDRARIAS QUEBRADAS): destinado a cacos de vidro borossilicato, capilares e pipetas Pasteur.',
        papel: 'Lixeira de PAPEL / RESÍDUO COMUM: apenas papéis limpos e lenços sem contaminação química.',
      };
      app.lab?.avisar(guias[classe]);
    };

    const specsInt = [
      ['organico', bOrg, 'Descarte ORGÂNICO (Bombona Vermelha)', 'Etanol, destilados, solventes orgânicos · Clique para abrir funil / descartar', 0xf59e0b],
      ['inorganico', bInorg, 'Descarte INORGÂNICO / AQUOSO (Bombona Azul)', 'NaOH, ácidos, bases, tampões pH 4/7 · Clique para abrir funil / descartar', 0x38bdf8],
      ['especiais', bEsp, 'Descarte ESPECIAIS / IODO / METAIS (Bombona Amarela)', 'Iodo/Lugol, indicadores, metais pesados · Clique para abrir funil / descartar', 0x92400e],
      ['vidro', bVid, 'Coletor VIDRARIAS QUEBRADAS (Descarpack)', 'Cacos de vidro, pipetas Pasteur e perfurocortantes · Clique para abrir', 0xe2e8f0],
      ['papel', bPap, 'Lixeira PAPEL / RESÍDUO COMUM (Pedal)', 'Lenços e papéis não contaminados · Clique para abrir a tampa', 0xf8fafc],
    ];
    for (const [id, obj, tit, dica, corG] of specsInt) {
      interativo(obj, {
        id: `descarte:${id}`,
        instr: null,
        titulo: () => tit,
        dica: () => (lab3d.st.segurando ? `Clique para descartar "${lab3d.st.segurando.label}" aqui` : abertas.has(id) ? 'Clique para fechar a tampa' : dica),
        acao: () => acaoDescarte(id, obj, corG),
      });
    }
  }

  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const abertoExterno = getAberto();
    for (const [id, cfg] of Object.entries(tampas)) {
      if (timers[id] > 0) timers[id] = Math.max(0, timers[id] - dt);
      const ab = abertas.has(id) || timers[id] > 0 || abertoExterno === id || abertoExterno === true;
      const alvo = ab ? cfg.angAberto : 0;
      cfg.piv.rotation[cfg.eixo] += (alvo - cfg.piv.rotation[cfg.eixo]) * Math.min(1, dt * 11);
    }
    for (const [id, v] of Object.entries(visoresNivel)) {
      const f = niveis[id];
      v.barra.scale.y = Math.max(0.05, f);
      v.barra.position.y = v.y0 + (v.hMax * f) / 2;
      v.liquido.scale.y = f;
      v.liquido.position.y = 0.009 * s + v.hMax * f / 2;
    }
  });

  return g;
}

/** Monta a expansão completa do laboratório: Capela, Armário que abre com vidrarias utilizáveis, Alambique piloto, Bancada de Vácuo/Equipamentos e Estação de Descarte Químico. */
export async function montarExpansaoLab(app, yb, lab3d, progresso) {
  await progresso('Montando as capelas e estações auxiliares…');
  const raiz = grupo('Expansão do Laboratório');

  // =========================================================================
  // 1) BAIA DUPLA DE CAPELAS DE EXAUSTÃO QUÍMICA (lado a lado encostadas na parede traseira com duto coletor até o teto!)
  // =========================================================================
  const xCap1 = 5.95, xCap2 = 7.57, zCaps = -3.48;

  // Painel de serviço traseiro + coletor inox aéreo ligando os dutos das 2 capelas até o forro!
  const baiaCaps = grupo('Infraestrutura das Capelas');
  raiz.add(baiaCaps);
  const painelServ = caixa(3.32, 2.34, 0.08, 'bancada');
  painelServ.position.set((xCap1 + xCap2) / 2, 1.17, zCaps - 0.48);
  baiaCaps.add(painelServ);
  for (const xc of [xCap1, xCap2]) {
    // Prumada vertical inox saindo do colar superior da capela (y = 2.71) até o coletor horizontal (y = 4.86)
    const prum = cilindro(0.145, 0.145, 2.18, 'inoxEscovado', null, 20);
    prum.position.set(xc, 2.71 + 1.09, zCaps - 0.1);
    baiaCaps.add(prum);
    for (const yf of [2.72, 3.78, 4.78]) {
      const fl = cilindro(0.17, 0.17, 0.036, 'inoxEscuro', null, 20);
      fl.position.set(xc, yf, zCaps - 0.1);
      baiaCaps.add(fl);
    }
  }
  // Duto coletor horizontal superior unindo Capela 1 + Capela 2 e derivação central de exaustão para a cobertura
  const coletorH = cilindro(0.16, 0.16, xCap2 - xCap1 + 0.34, 'inoxEscovado', null, 20);
  coletorH.rotation.z = Math.PI / 2;
  coletorH.position.set((xCap1 + xCap2) / 2, 4.86, zCaps - 0.1);
  baiaCaps.add(coletorH);
  const caixaEx = caixa(0.46, 0.32, 0.42, 'inoxEscuro');
  caixaEx.position.set((xCap1 + xCap2) / 2, 4.94, zCaps - 0.1);
  baiaCaps.add(caixaEx);

  // Helper para mobiliar o armário inferior oco das capelas sob demanda (ao clicar nas portas!) com itens clicáveis!
  const vincularArmarioCapela = (capObj, stObj, idPrefix, itensCfg) => {
    let carregado = false;
    const garantirItens = () => {
      if (carregado) return;
      carregado = true;
      const gArm = capObj.userData.armarioGrupo;
      const yBase = capObj.userData.yArmBase;
      const yPrat = capObj.userData.yArmPrat;
      itensCfg.forEach((it, idx) => {
        const obj = it.criar();
        obj.position.set(it.x, it.prat === 0 ? yBase : yPrat, it.z ?? 0.04);
        if (it.rotY) obj.rotation.y = it.rotY;
        if (it.rotZ) obj.rotation.z = it.rotZ;
        obj.traverse((o) => { if (o.isMesh) o.castShadow = false; });
        let puxado = false;
        interativo(obj, {
          id: `${idPrefix}:armario:item:${idx}`,
          instr: null,
          titulo: () => it.titulo,
          descricao: descricaoVidraria(it.titulo),
          descricaoNoClique: false,
          dica: () => it.dica || 'Clique para puxar/inspecionar item no armário da capela',
          acao: () => {
            puxado = !puxado;
            obj.position.z = (it.z ?? 0.04) + (puxado ? 0.14 : 0);
            lab3d.som.tocar(it.som || 'vidro');
            app.lab?.avisar(puxado ? `${it.titulo} puxado para frente.` : `${it.titulo} guardado no armário da capela.`);
          },
        });
        gArm.add(obj);
        app.motor.registrarSubcenaLab(obj);
      });
    };
    const acaoPorta = () => {
      stObj.armarioAberto = !stObj.armarioAberto;
      if (stObj.armarioAberto) garantirItens();
      lab3d.som.tocar('vidro');
      app.lab?.avisar(stObj.armarioAberto ? `Armário inferior da ${capObj.name} aberto!` : `Armário inferior da ${capObj.name} fechado.`);
    };
    for (const [lado, piv] of [['esq', capObj.userData.partes.portaArmEsq], ['dir', capObj.userData.partes.portaArmDir]]) {
      interativo(piv, {
        id: `${idPrefix}:armario:porta:${lado}`,
        instr: null,
        titulo: () => `Armário Inferior · ${capObj.name} (${stObj.armarioAberto ? 'Aberto' : 'Fechado'})`,
        dica: () => (stObj.armarioAberto ? 'Clique para fechar as portas ventiladas' : 'Clique para ABRIR o armário inferior da capela e acessar reagentes e vidrarias'),
        acao: acaoPorta,
      });
    }
  };

  // --- CAPELA 1: ANÁLISE ORGÂNICA (Bunsen + Tripé + Funil de Separação + Rotaevaporador + Armário Inferior Abrível!) ---
  const capSt = { abertura: 0.62, luz: false, exaustor: false, armarioAberto: false, bunsen: false, ar: true, funilAberto: false, rotaGira: false, rotaElev: false };
  const cap = capelaExaustao({
    escala: 1.0,
    getAbertura: () => capSt.abertura,
    getLuz: () => capSt.luz,
    getExaustor: () => capSt.exaustor,
    getArmarioAberto: () => capSt.armarioAberto,
    tituloPlaca: 'CAPELA 1 · ANÁLISE ORGÂNICA',
    subtituloPlaca: 'BUNSEN · EXTRAÇÃO · ROTAEVAPORADOR',
    nome: 'Capela 1 · Análise Orgânica',
  });
  cap.position.set(xCap1, 0, zCaps);
  cap.rotation.y = 0;
  raiz.add(cap);
  const yCap = cap.userData.yb;

  vincularArmarioCapela(cap, capSt, 'capela1', [
    { prat: 0, x: -0.46, z: 0.06, titulo: 'Ácido Clorídrico HCl 37% P.A.', criar: () => frascoReagenteLiquido({ nome: 'HCl 37% P.A.', formula: 'HCl', faixa: '#dc2626', perigo: '!', ambar: true, corLiquido: 0xfef3c7, corTampa: 0xdc2626, escala: 1.2 }) },
    { prat: 0, x: -0.22, z: 0.06, titulo: 'Ácido Sulfúrico H₂SO₄ P.A.', criar: () => frascoReagenteLiquido({ nome: 'H₂SO₄ 98%', formula: 'H₂SO₄', faixa: '#b91c1c', perigo: '!', ambar: true, corLiquido: 0xfde68a, corTampa: 0x1e293b, escala: 1.2 }) },
    { prat: 0, x: 0.24, z: 0.06, titulo: 'Hidróxido de Sódio NaOH 1,0 N', criar: () => frascoReagenteLiquido({ nome: 'NaOH 1,0 N', formula: 'NaOH (aq)', faixa: '#1d4ed8', perigo: '!', plastico: true, corLiquido: 0xe0f2fe, corTampa: 0x1d4ed8, escala: 1.2 }) },
    { prat: 0, x: 0.48, z: 0.06, titulo: 'Frasco Kitasato Reserva 500 mL', criar: () => kitasato({ escala: 1.15, getNivel: () => 0 }) },
    { prat: 1, x: -0.46, z: 0.06, titulo: 'Balão de Fundo Redondo 500 mL (Reserva)', criar: () => balaoFundoRedondo({ escala: 1.05, getNivel: () => 0 }) },
    { prat: 1, x: -0.2, z: 0.06, titulo: 'Funil de Separação Reserva 250 mL', criar: () => funilSeparacao({ escala: 0.8, getNivel: () => 0 }) },
    { prat: 1, x: 0.24, z: 0.06, titulo: 'Béquer Borossilicato 1000 mL', criar: () => bequer({ escala: 1.32, getNivel: () => 0 }) },
    { prat: 1, x: 0.48, z: 0.06, titulo: 'Caixa de Luvas Nitrílicas / EPI', som: 'clique', criar: () => caixa(0.24, 0.11, 0.16, 'plasticoAzul', 0x0284c7) },
  ]);

  interativo(cap.userData.partes.sash, {
    id: 'capela:sash',
    instr: null,
    titulo: () => `Guilhotina da Capela (${Math.round(capSt.abertura * 100)} % aberta)`,
    dica: () => 'Clique para subir/baixar o vidro frontal da capela de exaustão',
    acao: () => {
      capSt.abertura = capSt.abertura > 0.7 ? 0.14 : capSt.abertura < 0.3 ? 0.58 : 0.86;
      lab3d.som.tocar('vidro');
      app.lab?.avisar(`Guilhotina da capela ajustada para ${Math.round(capSt.abertura * 100)} %.`);
    },
  });
  interativo(cap.userData.partes.btLuz, {
    id: 'capela:luz',
    instr: null,
    titulo: () => `Luz LED da Capela (${capSt.luz ? 'Ligada' : 'Desligada'})`,
    dica: () => 'Clique para ligar ou desligar a iluminação interna da capela',
    acao: () => {
      capSt.luz = !capSt.luz;
      lab3d.pressionarBotao(cap.userData.partes.btLuz, 'z', -0.004);
      lab3d.som.tocar('clique');
    },
  });
  interativo(cap.userData.partes.btEx, {
    id: 'capela:exaustor',
    instr: null,
    titulo: () => `Exaustor da Capela (${capSt.exaustor ? '0,52 m/s ✓' : 'Parado'})`,
    dica: () => 'Clique para ligar ou desligar o sistema de exaustão de vapores',
    acao: () => {
      capSt.exaustor = !capSt.exaustor;
      lab3d.pressionarBotao(cap.userData.partes.btEx, 'z', -0.004);
      lab3d.som.tocar('jato');
      app.lab?.avisar(capSt.exaustor ? 'Exaustor da capela ligado (0,52 m/s).' : 'Exaustor da capela desligado.');
    },
  });

  // Interior da Capela: Bico de Bunsen + Tripé com tela + Béquer 500 mL; Funil de Separação no suporte; Rotaevaporador!
  const bunsenG = new THREE.Group();
  bunsenG.position.set(-0.44, yCap, 0.04);
  cap.add(bunsenG);
  const bunsen = bicoBunsen({ escala: 0.95, getAceso: () => capSt.bunsen, getArAberto: () => capSt.ar });
  bunsenG.add(bunsen);
  const tripe = tripeTelaAmianto({ escala: 1.0 });
  bunsenG.add(tripe);
  const beqCap = bequer({
    escala: 1.15,
    getNivel: () => 0.62,
    getCor: () => (app.lab?.amostra() ? corLiquido(app.lab.amostra().props) : 0x60a5fa),
    getFervendo: () => capSt.bunsen,
  });
  beqCap.position.y = tripe.userData.topoY;
  bunsenG.add(beqCap);
  interativo(bunsenG, {
    id: 'capela:bunsen',
    instr: null,
    titulo: () => `Bico de Bunsen + Tripé (${capSt.bunsen ? (capSt.ar ? 'Chama azul' : 'Chama amarela') : 'Apagado'})`,
    dica: () => 'Clique para acender/apagar a chama · Botão dir.: abrir/fechar entrada de ar',
    acao: (ev) => {
      if (ev?.button === 2 && capSt.bunsen) {
        capSt.ar = !capSt.ar;
        lab3d.som.tocar('clique');
        app.lab?.avisar(capSt.ar ? 'Colar de ar aberto: chama oxidante azul.' : 'Colar de ar fechado: chama luminosa amarela.');
        return;
      }
      capSt.bunsen = !capSt.bunsen;
      lab3d.som.tocar(capSt.bunsen ? 'jato' : 'clique');
      app.lab?.avisar(capSt.bunsen ? 'Bico de Bunsen aceso sob o béquer na capela!' : 'Bico de Bunsen apagado.');
    },
  });

  // Funil de Separação (2 fases) + suporte universal + Erlenmeyer receptor no centro da capela
  const sepG = new THREE.Group();
  sepG.position.set(-0.08, yCap, -0.04);
  cap.add(sepG);
  const supSep = suporteUniversal({ altura: 0.68, comGarra: true, yGarra: 0.44 });
  supSep.position.set(-0.01, 0, -0.01);
  sepG.add(supSep);
  const funSep = funilSeparacao({ escala: 0.92, getNivel: () => 0.76, getAberta: () => capSt.funilAberto });
  funSep.position.set(0.01, 0.2, 0.01);
  sepG.add(funSep);
  const erlSep = erlenmeyer({ escala: 0.72, getNivel: () => (capSt.funilAberto ? 0.52 : 0.16), getCor: () => 0x58b8ff });
  erlSep.position.set(0.01, 0.018, 0.01);
  sepG.add(erlSep);
  interativo(sepG, {
    id: 'capela:funil_sep',
    instr: null,
    titulo: () => `Funil de Separação (${capSt.funilAberto ? 'Escoando fase inferior' : 'Torneira fechada'})`,
    dica: () => 'Clique para abrir/fechar a torneira PTFE e separar as duas fases imiscíveis',
    acao: () => {
      capSt.funilAberto = !capSt.funilAberto;
      lab3d.som.tocar(capSt.funilAberto ? 'gota' : 'clique');
      if (capSt.funilAberto) {
        const dest = worldPos(erlSep, 0.14);
        lab3d.emitirParticulas(dest.clone().add(V(0, 0.08, 0)), dest, { cor: 0x58b8ff, n: 8, arco: 0.01 });
      }
      app.lab?.avisar(capSt.funilAberto ? 'Torneira do funil de separação aberta: drenando fase aquosa!' : 'Torneira do funil de separação fechada.');
    },
  });

  // Rotaevaporador fiel ao SiMoEns Iae no lado direito da capela + cabo de força ligado à tomada interna!
  const rota = rotaevaporador({ escala: 1.0, getGirando: () => capSt.rotaGira, getElevado: () => capSt.rotaElev });
  rota.position.set(0.32, yCap, -0.02);
  cap.add(rota);
  cap.add(caboForca(V(0.38, yCap + 0.03, -0.15), V(0.52, yCap + 0.13, -0.265), yCap, { folgaZ: 0.045 }));
  interativo(rota, {
    id: 'capela:rota',
    instr: null,
    titulo: () => `Evaporador Rotativo SiMoEns (${capSt.rotaGira ? '90 RPM · 55 °C' : 'Parado'}${capSt.rotaElev ? ' · Elevado' : ''})`,
    dica: () => 'Clique: ligar/pausar rotação · Botão dir.: elevar/abaixar coluna do motor no banho',
    acao: (ev) => {
      if (ev?.button === 2) {
        capSt.rotaElev = !capSt.rotaElev;
        lab3d.som.tocar('clique');
        app.lab?.avisar(capSt.rotaElev ? 'Coluna do rotaevaporador elevada (balão fora do banho).' : 'Coluna do rotaevaporador abaixada (balão imerso no banho).');
        return;
      }
      capSt.rotaGira = !capSt.rotaGira;
      lab3d.som.tocar('clique');
      app.lab?.avisar(capSt.rotaGira ? 'Rotaevaporador ligado (90 RPM · 55 °C).' : 'Rotaevaporador pausado.');
    },
  });
  const rCap = rotulo('Capela 1 · Análise Orgânica', { escala: 0.072 });
  rCap.position.set(0, 2.52, 0.12);
  cap.add(rCap);

  // --- CAPELA 2 (AO LADO DA CAPELA 1): DESTILAÇÃO FRACIONADA & SOLVENTES VOLÁTEIS + ARMÁRIO INFERIOR ABRÍVEL! ---
  const cap2St = { abertura: 0.62, luz: false, exaustor: false, armarioAberto: false, destilando: false, agitando: false, aquecendo: false, coletado: 0 };
  const cap2 = capelaExaustao({
    escala: 1.0,
    getAbertura: () => cap2St.abertura,
    getLuz: () => cap2St.luz,
    getExaustor: () => cap2St.exaustor,
    getArmarioAberto: () => cap2St.armarioAberto,
    tituloPlaca: 'CAPELA 2 · DESTILAÇÃO & SOLVENTES',
    subtituloPlaca: 'VIGREUX · ALLIHN · VOLÁTEIS',
    nome: 'Capela 2 · Destilação e Solventes',
  });
  cap2.position.set(xCap2, 0, zCaps);
  cap2.rotation.y = 0;
  raiz.add(cap2);
  const yCap2 = cap2.userData.yb;

  vincularArmarioCapela(cap2, cap2St, 'capela2', [
    { prat: 0, x: -0.46, z: 0.06, titulo: 'Etanol Absoluto 99,8% P.A.', criar: () => frascoReagenteLiquido({ nome: 'Etanol 99,8%', formula: 'C₂H₅OH', faixa: '#dc2626', perigo: '🔥', ambar: true, corLiquido: 0xf1f5f9, corTampa: 0xdc2626, escala: 1.2 }) },
    { prat: 0, x: -0.22, z: 0.06, titulo: 'Clorofórmio P.A. (Estabilizado)', criar: () => frascoReagenteLiquido({ nome: 'Clorofórmio', formula: 'CHCl₃', faixa: '#7c3aed', perigo: '☠', ambar: true, corLiquido: 0xf8fafc, corTampa: 0x7c3aed, escala: 1.2 }) },
    { prat: 0, x: 0.24, z: 0.06, titulo: 'Acetato de Etila P.A.', criar: () => frascoReagenteLiquido({ nome: 'Acetato Etila', formula: 'C₄H₈O₂', faixa: '#ea580c', perigo: '🔥', ambar: true, corLiquido: 0xfef9c3, corTampa: 0xea580c, escala: 1.2 }) },
    { prat: 0, x: 0.48, z: 0.06, titulo: 'Dessecador de Solventes Anidros', criar: () => dessecador({ escala: 0.92 }) },
    { prat: 1, x: -0.44, z: 0.06, titulo: 'Balão de Destilação 500 mL (Reserva)', criar: () => balaoFundoRedondo({ escala: 1.05, lateral: true, getNivel: () => 0 }) },
    { prat: 1, x: -0.18, z: 0.06, titulo: 'Erlenmeyer 500 mL (Coletor Reserva)', criar: () => erlenmeyer({ escala: 1.15, getNivel: () => 0 }) },
    { prat: 1, x: 0.26, z: 0.08, rotZ: Math.PI / 2, titulo: 'Coluna Vigreux Reserva (SiMoEns)', criar: () => colunaVigreux({ escala: 0.85 }) },
    { prat: 1, x: 0.46, z: -0.06, rotZ: Math.PI / 2, titulo: 'Condensador Allihn Reserva (SiMoEns)', criar: () => condensadorAllihn({ escala: 0.82, getAgua: () => false }) },
  ]);

  interativo(cap2.userData.partes.sash, {
    id: 'capela2:sash',
    instr: null,
    titulo: () => `Guilhotina da Capela 2 (${Math.round(cap2St.abertura * 100)} % aberta)`,
    dica: () => 'Clique para subir/baixar o vidro frontal da Capela 2',
    acao: () => {
      cap2St.abertura = cap2St.abertura > 0.7 ? 0.14 : cap2St.abertura < 0.3 ? 0.62 : 0.86;
      lab3d.som.tocar('vidro');
      app.lab?.avisar(`Guilhotina da Capela 2 ajustada para ${Math.round(cap2St.abertura * 100)} %.`);
    },
  });
  interativo(cap2.userData.partes.btLuz, {
    id: 'capela2:luz',
    instr: null,
    titulo: () => `Luz LED da Capela 2 (${cap2St.luz ? 'Ligada' : 'Desligada'})`,
    dica: () => 'Clique para ligar/desligar a iluminação da Capela 2',
    acao: () => {
      cap2St.luz = !cap2St.luz;
      lab3d.pressionarBotao(cap2.userData.partes.btLuz, 'z', -0.004);
      lab3d.som.tocar('clique');
    },
  });
  interativo(cap2.userData.partes.btEx, {
    id: 'capela2:exaustor',
    instr: null,
    titulo: () => `Exaustor da Capela 2 (${cap2St.exaustor ? '0,52 m/s ✓' : 'Parado'})`,
    dica: () => 'Clique para ligar/desligar a exaustão da Capela 2',
    acao: () => {
      cap2St.exaustor = !cap2St.exaustor;
      lab3d.pressionarBotao(cap2.userData.partes.btEx, 'z', -0.004);
      lab3d.som.tocar('jato');
      app.lab?.avisar(cap2St.exaustor ? 'Exaustor da Capela 2 ligado (0,52 m/s).' : 'Exaustor da Capela 2 desligado.');
    },
  });

  // 2a) Montagem completa de Destilação Fracionada (Manta + Balão + Coluna Vigreux + Condensador Allihn + Erlenmeyer receptor)
  const destCap2 = new THREE.Group();
  destCap2.position.set(-0.34, yCap2, -0.02);
  cap2.add(destCap2);
  const supDest2 = suporteUniversal({ altura: 0.74, comGarra: true, yGarra: 0.44 });
  supDest2.position.set(-0.14, 0, -0.04);
  destCap2.add(supDest2);
  const manta2 = mantaAquecimento({ escala: 0.78, getAquecendo: () => cap2St.destilando });
  manta2.position.set(-0.12, 0, 0.02);
  destCap2.add(manta2);
  const balDest2 = balaoFundoRedondo({
    escala: 0.84,
    getNivel: () => 0.58,
    getCor: () => 0xd97706,
    getFervendo: () => cap2St.destilando,
  });
  balDest2.position.set(-0.12, manta2.userData.topoY - 0.045, 0.02);
  destCap2.add(balDest2);
  const vig2 = colunaVigreux({ escala: 0.72, getVapor: () => cap2St.destilando });
  vig2.position.set(-0.12, balDest2.position.y + 0.16, 0.02);
  destCap2.add(vig2);
  const escalaAllihn = .66;
  const entradaAllihn = V(.036, vig2.position.y + .271, .02);
  const eixoAllihn = V(-.865, .5, 0).normalize();
  const saidaAllihn = entradaAllihn.clone().addScaledVector(eixoAllihn, -.45 * escalaAllihn);
  const allihn2 = condensadorAllihn({ escala: escalaAllihn, getAgua: () => cap2St.destilando, getVapor: () => cap2St.destilando });
  allihn2.position.copy(saidaAllihn);
  allihn2.quaternion.setFromUnitVectors(V(0, 1, 0), eixoAllihn);
  const garraY = (entradaAllihn.y + saidaAllihn.y) / 2;
  const suporteAllihn = suporteUniversal({ altura: garraY + .09, comGarra: false, lado: -1 });
  suporteAllihn.position.set(.11, 0, -.12);
  const garraAllihn = tubo([V(.195, garraY, -.165), V(.195, garraY, -.065), V(.164, garraY, .02)],
    { raio:.007, chave:'inox', flanges:false });
  const aroAllihn = new THREE.Mesh(new THREE.TorusGeometry(.0195,.003,6,14), material('inoxEscuro'));
  aroAllihn.position.set(.164, garraY, .02);
  aroAllihn.quaternion.setFromUnitVectors(V(0, 0, 1), eixoAllihn);
  const cabDest = tubo([V(-.12, vig2.position.y + .298, .02), V(-.107, vig2.position.y + .343, .02),
    V(-.047, vig2.position.y + .330, .02), entradaAllihn], { raio:.0085, chave:'vidro', flanges:false });
  const prolongador = tubo([saidaAllihn, V(.30, saidaAllihn.y - .075, .02), V(.30, .136, .02)],
    { raio:.0065, chave:'vidro', flanges:false });
  destCap2.add(cabDest, allihn2, suporteAllihn, garraAllihn, aroAllihn, prolongador);
  const erlDest2 = erlenmeyer({
    escala: 0.68,
    getNivel: () => cap2St.coletado,
    getCor: () => 0xe0f2fe,
  });
  erlDest2.position.set(.30, 0, .02);
  destCap2.add(erlDest2);
  aoAtualizar(destCap2, (anim) => {
    if (cap2St.destilando && cap2St.coletado < 0.82) {
      cap2St.coletado = Math.min(0.82, cap2St.coletado + (anim?.dt ?? 0.016) * 0.025);
    }
  });
  interativo(destCap2, {
    id: 'capela2:destilacao',
    instr: null,
    titulo: () => `Destilação Fracionada Vigreux + Allihn (${cap2St.destilando ? 'Destilando' : 'Parada'})`,
    dica: () => 'Clique para ligar/desligar a manta de aquecimento · Botão dir.: esvaziar Erlenmeyer coletor',
    acao: (ev) => {
      if (ev?.button === 2) {
        cap2St.coletado = 0;
        lab3d.som.tocar('vidro');
        app.lab?.avisar('Erlenmeyer coletor da Capela 2 trocado.');
        return;
      }
      cap2St.destilando = !cap2St.destilando;
      lab3d.som.tocar(cap2St.destilando ? 'jato' : 'clique');
      app.lab?.avisar(cap2St.destilando ? 'Destilação fracionada (Vigreux + Allihn) iniciada na Capela 2!' : 'Manta da destilação fracionada desligada.');
    },
  });

  // 2b) Agitador Magnético IKA C-MAG HS 7 + Béquer 500 mL com peixinho magnético no centro-direita da Capela 2
  const agCap2G = new THREE.Group();
  agCap2G.position.set(0.16, yCap2, 0.04);
  cap2.add(agCap2G);
  const chapaCap2 = chapaAgitadora({ escala: 0.88, getAquecendo: () => cap2St.aquecendo, getAgitando: () => cap2St.agitando });
  agCap2G.add(chapaCap2);
  const beqCap2 = bequer({
    escala: 1.02,
    getNivel: () => 0.64,
    getCor: () => 0x38bdf8,
    getAgita: () => cap2St.agitando,
    getFervendo: () => cap2St.aquecendo,
    comPeixinho: true,
  });
  beqCap2.position.y = chapaCap2.userData.topoY;
  agCap2G.add(beqCap2);
  interativo(agCap2G, {
    id: 'capela2:agitador',
    instr: null,
    titulo: () => `Agitador IKA Capela 2 (${cap2St.agitando ? 'Agitando' : 'Parado'} · ${cap2St.aquecendo ? 'Aquecendo' : 'Frio'})`,
    dica: () => 'Clique: ligar/desligar agitação · Botão dir.: ligar/desligar aquecimento',
    acao: (ev) => {
      if (ev?.button === 2) cap2St.aquecendo = !cap2St.aquecendo;
      else cap2St.agitando = !cap2St.agitando;
      lab3d.som.tocar('clique');
      app.lab?.avisar(`Agitador da Capela 2: agitação ${cap2St.agitando ? 'ON' : 'OFF'}, aquecimento ${cap2St.aquecendo ? 'ON' : 'OFF'}.`);
    },
  });

  // 2c) Bandeja de Contenção com 4 Solventes Voláteis (Éter Etílico, Hexano, Metanol, Acetona) na direita da Capela 2
  const solvG = new THREE.Group();
  solvG.position.set(0.47, yCap2, 0.02);
  cap2.add(solvG);
  const bandSolv = caixa(0.28, 0.022, 0.34, 'plasticoAmarelo', 0xeab308);
  bandSolv.position.y = 0.011;
  solvG.add(bandSolv);
  const solventes = [
    { x: -0.065, z: -0.075, nome: 'Éter Etílico', formula: '(C₂H₅)₂O', faixa: '#dc2626', corTampa: 0xdc2626 },
    { x: 0.065, z: -0.075, nome: 'Hexano P.A.', formula: 'C₆H₁₄', faixa: '#ea580c', corTampa: 0xea580c },
    { x: -0.065, z: 0.075, nome: 'Metanol P.A.', formula: 'CH₃OH', faixa: '#7c3aed', corTampa: 0x7c3aed },
    { x: 0.065, z: 0.075, nome: 'Acetona P.A.', formula: 'C₃H₆O', faixa: '#0284c7', corTampa: 0x0284c7 },
  ];
  for (const sv of solventes) {
    const fr = frascoReagenteLiquido({
      nome: sv.nome,
      formula: sv.formula,
      faixa: sv.faixa,
      perigo: '🔥',
      ambar: true,
      corLiquido: 0xf1f5f9,
      corTampa: sv.corTampa,
      nivel: 0.78,
      escala: 0.86,
    });
    fr.position.set(sv.x, 0.022, sv.z);
    solvG.add(fr);
  }
  interativo(solvG, {
    id: 'capela2:solventes',
    instr: null,
    titulo: () => 'Bandeja de Solventes Voláteis (Éter · Hexano · Metanol · Acetona)',
    dica: () => 'Manuseio exclusivo em capela com exaustor ligado (0,52 m/s)',
    acao: () => {
      lab3d.som.tocar('vidro');
      app.lab?.avisar(cap2St.exaustor ? 'Solventes voláteis sob contenção com exaustão ativa (0,52 m/s ✓).' : '⚠ Atenção: ligue o exaustor da Capela 2 ao manusear solventes voláteis!');
    },
  });

  // Cabos de força da manta e do agitador conectados na tomada interna 220V da Capela 2
  cap2.add(caboForca(V(-0.46, yCap2 + 0.03, -0.08), V(0.49, yCap2 + 0.13, -0.265), yCap2, { folgaZ: 0.05 }));
  cap2.add(caboForca(V(0.16, yCap2 + 0.03, -0.08), V(0.55, yCap2 + 0.13, -0.265), yCap2, { folgaZ: 0.045 }));

  const rCap2 = rotulo('Capela 2 · Destilação & Solventes', { escala: 0.072 });
  rCap2.position.set(0, 2.52, 0.12);
  cap2.add(rCap2);

  // =========================================================================
  // 2) ARMÁRIO DE VIDRARIAS QUE ABRE AS PORTAS + BANCADA DE USO LIVRE (parede esquerda!)
  // =========================================================================
  const armG = grupo('Armário de Vidrarias');
  armG.position.set(-8.35, 0, 0.72);
  armG.rotation.y = Math.PI / 2;
  raiz.add(armG);

  let portasAbertas = false;
  const aW = 1.66, aH = 2.12, aD = 0.52, espA = 0.032;
  // Corpo oco do armário (topo, base, fundo, laterais + 3 prateleiras internas)
  const aBase = caixa(aW, 0.08, aD, 'madeira'); aBase.position.y = 0.04; armG.add(aBase);
  const aTopo = caixa(aW + 0.04, 0.045, aD + 0.04, 'madeira'); aTopo.position.y = aH - 0.022; armG.add(aTopo);
  const aFundo = caixa(aW - espA * 2, aH - 0.1, 0.024, 'madeiraClara'); aFundo.position.set(0, aH / 2, -aD / 2 + 0.012); armG.add(aFundo);
  const aEsq = caixa(espA, aH - 0.08, aD, 'madeira'); aEsq.position.set(-aW / 2 + espA / 2, aH / 2, 0); armG.add(aEsq);
  const aDir = caixa(espA, aH - 0.08, aD, 'madeira'); aDir.position.set(aW / 2 - espA / 2, aH / 2, 0); armG.add(aDir);
  const interiorArm = grupoOcultavel('Prateleiras e vidrarias do armário', true);
  const camArm = V(0, 0, 0);
  armG.add(interiorArm);
  const yPrat = [0.09, 0.58, 1.08, 1.56];
  for (const yp of yPrat.slice(1)) {
    const p = caixa(aW - espA * 2, 0.024, aD - 0.05, 'madeiraClara');
    p.position.set(0, yp - 0.012, -0.01);
    interiorArm.add(p);
  }

  // Portas duplas articuladas com moldura de madeira, vidro transparente e puxadores inox (ABREM ao clicar!)
  const criarPortaArm = (lado) => {
    const piv = new THREE.Group();
    const wP = aW / 2 - 0.018;
    const hP = aH - 0.13;
    piv.position.set(lado * (aW / 2 - 0.014), 0.085 + hP / 2, aD / 2 + 0.012);
    const dir = -lado; // cresce em direção ao centro
    const moldE = caixa(0.055, hP, 0.026, 'madeira'); moldE.position.x = dir * 0.028; piv.add(moldE);
    const moldD = caixa(0.055, hP, 0.026, 'madeira'); moldD.position.x = dir * (wP - 0.028); piv.add(moldD);
    const moldS = caixa(wP, 0.06, 0.026, 'madeira'); moldS.position.set(dir * (wP / 2), hP / 2 - 0.03, 0); piv.add(moldS);
    const moldI = caixa(wP, 0.06, 0.026, 'madeira'); moldI.position.set(dir * (wP / 2), -hP / 2 + 0.03, 0); piv.add(moldI);
    const vid = caixa(wP - 0.11, hP - 0.12, 0.008, 'vidro'); vid.position.x = dir * (wP / 2);
    vid.userData.atravessavelSeAlvo = true;
    piv.add(vid);
    const pux = cilindro(0.009, 0.009, 0.24, 'inox', null, 12); pux.position.set(dir * (wP - 0.045), 0, 0.032); piv.add(pux);
    armG.add(piv);
    interativo(piv, {
      id: `armario:porta:${lado < 0 ? 'esq' : 'dir'}`,
      instr: null,
      titulo: () => (portasAbertas ? 'Portas do Armário de Vidrarias (Abertas)' : 'Armário de Vidrarias (Clique para ABRIR)'),
      dica: () => (portasAbertas ? 'Clique nas portas para fechar · Ou clique em qualquer vidraria nas prateleiras para usar!' : 'Clique para abrir as portas e pegar béqueres grandes, balões, dessecador e vidrarias SiMoEns'),
      acao: () => {
        portasAbertas = !portasAbertas;
        lab3d.som.tocar('vidro');
        app.lab?.avisar(portasAbertas ? 'Armário aberto! Clique em qualquer vidraria nas prateleiras para trazê-la à bancada e usar.' : 'Portas do armário fechadas.');
      },
    });
    return piv;
  };
  const portaArmE = criarPortaArm(-1);
  const portaArmD = criarPortaArm(1);

  let angArm = 0;
  aoAtualizar(armG, (anim) => {
    angArm += ((portasAbertas ? 1.85 : 0) - angArm) * Math.min(1, (anim?.dt ?? 0.016) * 8);
    portaArmE.rotation.y = -angArm;
    portaArmD.rotation.y = angArm;
    // O vidro frontal continua mostrando o estoque. Só oculta o interior
    // fechado quando a câmera está atrás do fundo opaco (nunca no modo corte).
    const camera = anim?.camera;
    const porTras = camera && armG.worldToLocal(camera.getWorldPosition(camArm)).z < -aD / 2 - .04;
    interiorArm.visible = portasAbertas || angArm > .015 || app.motor?.corte || !porTras;
  });

  // Bancada auxiliar de trabalho ao lado do armário (onde o usuário USA as vidrarias retiradas do armário!)
  const bancAux = grupo('Bancada Auxiliar & Alambique');
  bancAux.position.set(-8.18, 0, 2.65);
  bancAux.rotation.y = Math.PI / 2;
  raiz.add(bancAux);
  const tampoAux = caixa(1.75, 0.07, 0.86, 'bancada'); tampoAux.position.y = yb - 0.035; bancAux.add(tampoAux);
  const gabAux = caixa(1.66, yb - 0.08, 0.78, 'madeiraClara'); gabAux.position.y = (yb - 0.08) / 2; bancAux.add(gabAux);
  const frontAux = caixa(1.75, 0.22, 0.04, 'bancada'); frontAux.position.set(0, yb + 0.11, -0.41); bancAux.add(frontAux);
  // Tomada NBR 14136 da bancada auxiliar + cabo ligado à chapa IKA auxiliar!
  const tomAux = torretaTomadas({ n: 2, tensao: '220V', titulo: 'Tomada Bancada Auxiliar', circuito: 'auxiliar', lab3d });
  tomAux.position.set(-0.38, yb + 0.12, -0.39);
  bancAux.add(tomAux);
  bancAux.add(caboForca(V(-0.38, yb + 0.03, -0.08), tomAux.userData.soquetes[0].clone().add(tomAux.position), yb));

  // Chapa aquecedora/agitadora na bancada auxiliar pronta para receber qualquer vidraria do armário!
  await progresso('Organizando vidrarias e equipamentos…');
  const auxSt = { itemId: null, nivel: 0.6, aquecendo: false, agitando: false, aberto: false, eluindo:false, estiloAlamb: 0, alambLigado: false };
  const chapaAux = chapaAgitadora({ escala: 0.95, getAquecendo: () => auxSt.aquecendo, getAgitando: () => auxSt.agitando });
  lab3d.alimentar('auxiliar', chapaAux, () => { auxSt.aquecendo = auxSt.agitando = false; });
  chapaAux.position.set(-0.38, yb, 0.02);
  bancAux.add(chapaAux);
  interativo(chapaAux, {
    id: 'aux:chapa',
    instr: null,
    titulo: () => `Chapa Auxiliar (${auxSt.aquecendo ? 'Aquecendo' : 'Fria'} · ${auxSt.agitando ? 'Agitando' : 'Parada'})`,
    dica: () => 'Clique: ligar/desligar aquecimento · Botão dir.: agitação magnética',
    acao: (ev) => {
      if (ev?.button === 2) auxSt.agitando = !auxSt.agitando;
      else auxSt.aquecendo = !auxSt.aquecendo;
      lab3d.som.tocar('clique');
      app.lab?.avisar(`Chapa auxiliar: aquecimento ${auxSt.aquecendo ? 'ON' : 'OFF'}, agitação ${auxSt.agitando ? 'ON' : 'OFF'}.`);
    },
  });

  // Catálogo das 15 vidrarias e utensílios diferentes no armário (incluindo versões MAIORES de béquer, Erlenmeyer e proveta!)
  const corAtiva = () => (app.lab?.amostra() ? corLiquido(app.lab.amostra().props) : 0x60a5fa);
  const itensArmario = [
    // Prateleira 3 (topo: versões grandes!)
    { id: 'beq1000', nome: 'Béquer 1000 mL (Grande)', prat: 3, x: -0.56, criar: (uso) => bequer({ escala: 1.55, getNivel: () => (uso ? auxSt.nivel : 0), getCor: corAtiva, getAgita: () => uso && auxSt.agitando, getFervendo: () => uso && auxSt.aquecendo, comPeixinho: uso }) },
    { id: 'beq500', nome: 'Béquer 500 mL (Médio)', prat: 3, x: -0.18, criar: (uso) => bequer({ escala: 1.22, getNivel: () => (uso ? auxSt.nivel : 0), getCor: corAtiva, getAgita: () => uso && auxSt.agitando, getFervendo: () => uso && auxSt.aquecendo, comPeixinho: uso }) },
    { id: 'erl500', nome: 'Erlenmeyer 500 mL (Grande)', prat: 3, x: 0.18, criar: (uso) => erlenmeyer({ escala: 1.32, getNivel: () => (uso ? auxSt.nivel : 0), getCor: corAtiva, getAgita: () => uso && auxSt.agitando, comPeixinho: uso }) },
    { id: 'prov500', nome: 'Proveta 500 mL (Grande)', prat: 3, x: 0.56, criar: (uso) => proveta({ escala: 1.12, getNivel: () => (uso ? auxSt.nivel : 0), getCor: corAtiva }) },
    // Prateleira 2 (vidrarias volumétricas e de destilação SiMoEns)
    { id: 'vol250', nome: 'Balão Volumétrico 250 mL', prat: 2, x: -0.56, criar: (uso) => balaoVolumetrico({ escala: 1.25, getNivel: () => (uso ? auxSt.nivel : 0), getCor: corAtiva }) },
    { id: 'balDest', nome: 'Balão de Destilação 500 mL', prat: 2, x: -0.18, criar: (uso) => balaoFundoRedondo({ escala: 1.2, lateral: true, getNivel: () => (uso ? auxSt.nivel : 0), getCor: corAtiva, getFervendo: () => uso && auxSt.aquecendo }) },
    { id: 'vigreux', nome: 'Coluna de Vigreux (SiMoEns)', prat: 2, x: 0.2, criar: (uso) => colunaVigreux({ escala: 0.98, getVapor: () => uso && auxSt.aquecendo }) },
    { id: 'allihn', nome: 'Condensador Allihn (bolas)', prat: 2, x: 0.56, criar: (uso) => condensadorAllihn({ escala: 0.92, getAgua: () => true, getVapor: () => uso && auxSt.aquecendo }) },
    // Prateleira 1 (análise & secagem SiMoEns)
    { id: 'dessec', nome: 'Dessecador com Sílica Azul', prat: 1, x: -0.52, criar: (uso) => dessecador({ escala: 1.15, getAberto: () => uso && auxSt.aberto }) },
    { id: 'cubaCcd', nome: 'Cuba Cromatográfica (CCD)', prat: 1, x: -0.1, criar: (uso) => cubaCromatografica({ escala: 1.25,
      getAberto: () => uso && auxSt.itemId === 'cubaCcd' && auxSt.aberto, getEluindo:() => uso && auxSt.itemId === 'cubaCcd' && auxSt.eluindo }) },
    { id: 'cristal', nome: 'Cristalizador 300 mL', prat: 1, x: 0.26, criar: (uso) => cristalizador({ escala: 1.35, getNivel: () => (uso ? auxSt.nivel : 0.35), getCor: corAtiva }) },
    { id: 'nessler', nome: 'Tubo de Nessler', prat: 1, x: 0.51, criar: (uso) => tuboNessler({ getNivel: () => uso ? auxSt.nivel : 0.4, getCor: corAtiva }) },
    { id: 'vial', nome: 'Vial de Amostra Âmbar', prat: 1, x: 0.63, criar: (uso) => vialAmostra({ escala: 1.2, ambar: true, getNivel: () => uso ? auxSt.nivel : 0.32 }) },
    { id: 'tuboCultura', nome: 'Tubo de Cultura com Rosca', prat: 1, x: 0.74, criar: (uso) => tuboCultura({ getNivel: () => uso ? auxSt.nivel : 0 }) },
    // Prateleira 0 (base: porcelanas e acessórios SiMoEns)
    { id: 'cadinho', nome: 'Cadinho de Porcelana + Pinça', prat: 0, x: -0.52, criar: (uso) => { const cg = grupo('Cadinho e Pinça'); cg.add(cadinhoPorcelana({ escala: 1.5, getAberto: () => uso && auxSt.aberto })); const pm = pincaMetalica({ escala: 1.15 }); pm.position.set(0.11, 0, 0.03); cg.add(pm); return cg; } },
    { id: 'funilFilt', nome: 'Funil de Vidro + Papel de Filtro', prat: 0, x: -0.06, criar: () => { const fg = grupo('Funil e Filtro'); fg.add(funilVidro({ escala: 1.35 })); const fp = filtroPapel({ escala: 1.25 }); fp.position.set(0, 0.14, 0); fg.add(fp); return fg; } },
    { id: 'utensilios', nome: 'Pinça de Madeira + Escova', prat: 0, x: 0.44, criar: () => { const ug = grupo('Utensílios'); const pm = pincaMadeira({ escala: 1.25 }); pm.position.set(-0.08, 0, 0.02); ug.add(pm); const es = escovaLimpeza({ escala: 1.05 }); es.rotation.z = Math.PI / 2; es.position.set(0.12, 0.03, 0); ug.add(es); return ug; } },
  ];

  // Grupo na chapa auxiliar que mostra a vidraria selecionada pronta para uso!
  const palcoUso = new THREE.Group();
  palcoUso.position.set(-0.38, yb + chapaAux.userData.topoY, 0.02);
  bancAux.add(palcoUso);
  const mapasUso = new Map();

  for (const it of itensArmario) {
    // Versão na prateleira do armário (sem castShadow interno para manter 60 fps fluidos)
    const objPrat = it.criar(false);
    objPrat.position.set(it.x, yPrat[it.prat], 0.02);
    objPrat.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    interiorArm.add(objPrat);

    // Versão utilizável criada sob demanda no primeiro clique (economiza ~150 malhas e texturas na carga!)
    const parItem = { objPrat, objUso: null, it };
    mapasUso.set(it.id, parItem);

    const garantirUso = () => {
      if (parItem.objUso) return parItem.objUso;
      const objUso = it.criar(true);
      palcoUso.add(objUso);
      parItem.objUso = objUso;
      interativo(objUso, {
        id: `aux:usar:${it.id}`,
        instr: null,
        titulo: () => `${it.nome} (em uso na bancada)`,
        descricao: descricaoVidraria(it.nome),
        descricaoNoClique: false,
        dica: () => 'Clique para encher/esvaziar ou abrir/fechar tampa · Botão dir.: guardar de volta no armário',
        acao: (ev) => {
          if (ev?.button === 2) {
            objUso.visible = false;
            objPrat.visible = true;
            auxSt.itemId = null;
            lab3d.som.tocar('vidro');
            app.lab?.avisar(`${it.nome} devolvido ao armário.`);
            return;
          }
          if (['dessec', 'cubaCcd', 'cadinho'].includes(it.id)) {
            auxSt.aberto = !auxSt.aberto;
            if (it.id === 'cubaCcd') auxSt.eluindo = !auxSt.aberto;
            lab3d.som.tocar('vidro');
            app.lab?.avisar(`${it.nome} ${auxSt.aberto ? 'aberto' : 'fechado'}.`);
          } else {
            auxSt.nivel = auxSt.nivel > 0.78 ? 0.0 : Math.min(0.85, auxSt.nivel + 0.28);
            lab3d.som.tocar(auxSt.nivel > 0 ? 'jato' : 'vidro');
            if (auxSt.nivel > 0) {
              const d = worldPos(objUso, 0.16);
              lab3d.emitirParticulas(d.clone().add(V(0.05, 0.12, 0)), d, { cor: corAtiva(), n: 8 });
            }
            app.lab?.avisar(auxSt.nivel > 0 ? `${it.nome} preenchido (${Math.round(auxSt.nivel * 100)} %).` : `${it.nome} esvaziado.`);
          }
        },
      });
      app.motor.registrarSubcenaLab(objUso);
      return objUso;
    };

    interativo(objPrat, {
      id: `armario:pegar:${it.id}`,
      instr: null,
      titulo: () => it.nome,
      descricao: descricaoVidraria(it.nome),
      descricaoNoClique: false,
      dica: () => (portasAbertas ? 'Clique para levar esta vidraria à bancada auxiliar e usar!' : 'Abra as portas do armário primeiro para pegar'),
      acao: () => {
        if (!portasAbertas) {
          portasAbertas = true;
          lab3d.som.tocar('vidro');
          app.lab?.avisar('Armário aberto! Clique novamente na vidraria para trazê-la à bancada.');
          return;
        }
        const usoAtual = garantirUso();
        // Devolve a anterior (se houver) e coloca a escolhida sobre a chapa auxiliar
        for (const [k, par] of mapasUso) {
          par.objPrat.visible = k !== it.id;
          if (par.objUso) par.objUso.visible = k === it.id;
        }
        usoAtual.visible = true;
        auxSt.itemId = it.id;
        auxSt.nivel = app.lab?.amostra() ? 0.62 : 0.45;
        auxSt.aberto = false;
        lab3d.som.tocar('vidro');
        app.lab?.avisar(`${it.nome} levado para a bancada auxiliar! Clique nele para encher/abrir ou na chapa para aquecer/agitar.`);
      },
    });
  }
  const rArm = rotulo('Armário de Vidrarias (abre portas)', { escala: 0.075 });
  rArm.position.set(0, 2.28, 0);
  armG.add(rArm);

  // =========================================================================
  // 3) MINI ALAMBIQUE PILOTO DE BANCADA (Cobre / Inox / Híbrido / Escocês / Vidro — variantes criadas sob demanda!)
  // =========================================================================
  const alambBenchG = grupo('Alambique Piloto de Bancada');
  alambBenchG.position.set(0.28, yb, -0.02);
  bancAux.add(alambBenchG);
  const criarVarianteAlamb = (estId) => {
    const m = alambique({
      estilo: estId,
      getNivel: () => 0.72,
      getCor: corAtiva,
      getPotencia: () => (auxSt.alambLigado ? 0.78 : 0),
      getFervendo: () => auxSt.alambLigado,
      getVazao: () => (auxSt.alambLigado ? 0.5 : 0),
      getDestino: () => (auxSt.alambLigado ? 'Coração' : null),
      getTemp: () => (auxSt.alambLigado ? 86.4 : 24.0),
      getAbvSaida: () => (auxSt.alambLigado ? 46.5 : 0),
      getAguaCond: () => true,
      receptores: [
        { nome: 'Cab', cap: 5, get: () => ({ volL: auxSt.alambLigado ? 1.2 : 0 }) },
        { nome: 'Cor', cap: 20, get: () => ({ volL: auxSt.alambLigado ? 11.5 : 0 }) },
      ],
      maquina: null,
    });
    m.scale.setScalar(0.19);
    m.position.set(-0.24, 0, 0);
    m.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    alambBenchG.add(m);
    return m;
  };
  const alambVariantes = ESTILOS_ALAMBIQUE.map(([estId, nomeE], idx) => ({
    estId,
    nomeE,
    m: idx === 0 ? criarVarianteAlamb(estId) : null,
  }));
  const interAlambCfg = {
    id: 'lab:alambique_piloto',
    instr: null,
    titulo: () => `Alambique Piloto · ${alambVariantes[auxSt.estiloAlamb].nomeE}`,
    dica: () => 'Clique: ligar/desligar destilação · Botão direito: trocar material (Cobre ↔ Inox ↔ Híbrido ↔ Escocês ↔ Vidro)',
    acao: (ev) => {
      if (ev?.button === 2) {
        auxSt.estiloAlamb = (auxSt.estiloAlamb + 1) % alambVariantes.length;
        const alvoV = alambVariantes[auxSt.estiloAlamb];
        if (!alvoV.m) {
          alvoV.m = criarVarianteAlamb(alvoV.estId);
          interativo(alvoV.m, interAlambCfg);
        }
        alambVariantes.forEach((v, i) => { if (v.m) v.m.visible = i === auxSt.estiloAlamb; });
        lab3d.som.tocar('vidro');
        app.lab?.avisar(`Alambique piloto trocado para: ${alvoV.nomeE}.`);
        return;
      }
      auxSt.alambLigado = !auxSt.alambLigado;
      lab3d.som.tocar(auxSt.alambLigado ? 'jato' : 'clique');
      app.lab?.avisar(auxSt.alambLigado ? 'Alambique piloto aquecendo e destilando!' : 'Alambique piloto desligado.');
    },
  };
  interativo(alambBenchG, interAlambCfg);
  const rAlP = rotulo('Alambique Piloto (botão dir. troca material)', { escala: 0.05 });
  rAlP.position.set(0.05, 0.72, 0);
  alambBenchG.add(rAlP);

  // =========================================================================
  // 4) BANCADA LATERAL DE EQUIPAMENTOS SiMoEns & BOMBA A VÁCUO (parede direita sob a janela panorâmica!)
  // =========================================================================
  const eqG = grupo('Bancada de Equipamentos SiMoEns');
  eqG.position.set(8.15, 0, 1.35);
  eqG.rotation.y = -Math.PI / 2;
  raiz.add(eqG);

  const bW = 2.95, bD = 0.92;
  const tampoEq = caixa(bW, 0.075, bD, 'bancada'); tampoEq.position.y = yb - 0.038; eqG.add(tampoEq);
  const gabEq = caixa(bW - 0.08, yb - 0.08, bD - 0.08, 'madeiraClara'); gabEq.position.y = (yb - 0.08) / 2; eqG.add(gabEq);
  const frontEq = caixa(bW, 0.22, 0.04, 'bancada'); frontEq.position.set(0, yb + 0.11, -bD / 2 + 0.02); eqG.add(frontEq);
  // 3 Réguas de tomadas NBR 14136 na bancada lateral + cabos de força alimentando todos os 6 equipamentos!
  const tomadasEq = [
    {
      x: -0.86, n: 2, tensao: '220V', circuito: 'vacuo', titulo: 'Tomada Vácuo & Centrífuga',
      cabos: [
        [0, V(-1.21, yb + 0.04, -0.05)],
        [1, V(-0.42, yb + 0.04, -0.14)],
      ],
    },
    {
      x: 0.24, n: 2, tensao: '127V', circuito: 'fusao', titulo: 'Tomada Condutivímetro & Fusão',
      cabos: [
        [0, V(0.05, yb + 0.03, -0.12)],
        [1, V(0.42, yb + 0.03, -0.08)],
      ],
    },
    {
      x: 1.05, n: 2, tensao: '220V', circuito: 'estufa', titulo: 'Tomada Estufa & Forno Mufla',
      cabos: [
        [0, V(0.84, yb + 0.04, -0.2)],
        [1, V(1.26, yb + 0.04, -0.2)],
      ],
    },
  ];
  for (const cfg of tomadasEq) {
    const tor = torretaTomadas({ ...cfg, lab3d });
    tor.position.set(cfg.x, yb + 0.12, -bD / 2 + 0.04);
    eqG.add(tor);
    for (const [idxSck, pEq] of cfg.cabos) {
      const pTom = tor.userData.soquetes[idxSck].clone().add(tor.position);
      eqG.add(caboForca(pEq, pTom, yb, { folgaZ: 0.055 }));
    }
  }

  // --- 4a) Estação de Filtração a Vácuo (Bomba a Vácuo + Mangueira + Kitasato + Borracha Guko + Funil de Büchner) ---
  const vacSt = { ligada: false, vacuoBar: 0, filtrado: 0.15, temLiquidoFunil: false };
  const vacG = new THREE.Group();
  vacG.position.set(-1.05, yb, 0.04);
  eqG.add(vacG);
  const bVac = bombaVacuo({ escala: 1.05, getLigada: () => vacSt.ligada, getVacuoBar: () => vacSt.vacuoBar });
  lab3d.alimentar('vacuo', bVac, () => { vacSt.ligada = false; });
  bVac.position.set(-0.16, 0, 0);
  vacG.add(bVac);

  const kit = kitasato({ escala: 1.08, getNivel: () => vacSt.filtrado, getCor: corAtiva, getVacuo: () => vacSt.ligada });
  kit.position.set(0.2, 0, 0);
  vacG.add(kit);
  const guko = borrachaVacuo({ escala: 1.08 });
  guko.position.set(0.2, kit.userData.bocaY - guko.userData.encaixeY, 0);
  vacG.add(guko);
  const buch = funilBuchner({ escala: 1.08, comFiltro: true });
  buch.position.set(0.2, guko.position.y + guko.userData.topoY - buch.userData.encaixeConeY, 0);
  vacG.add(buch);

  // Mangueira de borracha de vácuo ligando EXATAMENTE a oliva da bomba à oliva lateral do Kitasato!
  const pBomba = bVac.position.clone().add(bVac.userData.oliva);
  const pKit = kit.position.clone().add(kit.userData.oliva);
  vacG.add(tubo([
    pBomba,
    V((pBomba.x + pKit.x) * 0.5, 0.06, -0.14),
    V(pKit.x + 0.05, pKit.y, -0.06),
    pKit,
  ], { raio: 0.007, chave: 'borracha', flanges: false }));

  aoAtualizar(vacG, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const alvoV = vacSt.ligada ? -0.84 : 0;
    vacSt.vacuoBar += (alvoV - vacSt.vacuoBar) * Math.min(1, dt * 3.2);
    if (vacSt.ligada && vacSt.temLiquidoFunil && vacSt.filtrado < 0.78) {
      vacSt.filtrado = Math.min(0.78, vacSt.filtrado + dt * 0.14);
    }
  });

  interativo(bVac, {
    id: 'eq:bomba_vacuo',
    instr: null,
    titulo: () => `Bomba a Vácuo (${vacSt.vacuoBar.toFixed(2)} bar)`,
    dica: () => (vacSt.ligada ? 'Vácuo ativo! Clique para desligar a bomba' : 'Clique para ligar a bomba a vácuo e filtrar no conjunto Kitasato + Büchner'),
    acao: () => {
      vacSt.ligada = !vacSt.ligada;
      lab3d.pressionarBotao(bVac.userData.partes.btOn, 'z', -0.004);
      lab3d.som.tocar(vacSt.ligada ? 'jato' : 'clique');
      app.lab?.avisar(vacSt.ligada ? 'Bomba a vácuo ligada! Pressão caindo para -0,84 bar.' : 'Bomba a vácuo desligada (pressão atmosférica).');
    },
  });
  interativo(buch, {
    id: 'eq:buchner',
    instr: null,
    titulo: () => 'Funil de Büchner + Filtro de Papel',
    dica: () => 'Clique para despejar amostra no funil de Büchner e filtrar a vácuo (botão dir.: esvaziar Kitasato)',
    acao: (ev) => {
      if (ev?.button === 2) {
        vacSt.filtrado = 0; vacSt.temLiquidoFunil = false;
        lab3d.som.tocar('jato');
        app.lab?.avisar('Kitasato lavado e esvaziado.');
        return;
      }
      vacSt.temLiquidoFunil = true;
      const dest = worldPos(buch, 0.15);
      lab3d.emitirParticulas(dest.clone().add(V(0.05, 0.12, 0)), dest, { cor: corAtiva(), n: 10 });
      lab3d.som.tocar('jato');
      app.lab?.avisar(vacSt.ligada ? 'Filtrando sob vácuo no Kitasato!' : 'Amostra despejada no Büchner — ligue a Bomba a Vácuo ao lado para sugar o filtrado!');
    },
  });
  const rVac = rotulo('Bomba a Vácuo + Kitasato / Büchner', { escala: 0.058 });
  rVac.position.set(0.02, 0.52, 0);
  vacG.add(rVac);

  // --- 4b) Centrífuga de Bancada (SiMoEns Qae com furos reais e 5 botões individuais clicáveis!) ---
  const centSt = { aberta: false, girando: false, rpm: 4000 };
  const cent = centrifuga({ escala: 1.0, getAberta: () => centSt.aberta, getGirando: () => centSt.girando, getRpm: () => centSt.rpm });
  lab3d.alimentar('vacuo', cent, () => { centSt.girando = false; });
  cent.position.set(-0.42, yb, 0.04);
  eqG.add(cent);
  const alternarTampaCent = () => {
    if (centSt.girando) centSt.girando = false;
    centSt.aberta = !centSt.aberta;
    lab3d.som.tocar('clique');
    app.lab?.avisar(centSt.aberta ? 'Tampa da centrífuga aberta: rotor de 6 tubos visível na cuba!' : 'Tampa da centrífuga travada.');
  };
  interativo(cent.userData.partes.btAbrir, {
    id: 'eq:centrifuga_tampa',
    instr: null,
    titulo: () => (centSt.aberta ? 'Fechar tampa da Centrífuga' : 'Abrir tampa da Centrífuga'),
    dica: () => 'Clique para destravar/abrir a tampa e ver o rotor angular de 6 tubos na cavidade',
    acao: () => { lab3d.pressionarBotao(cent.userData.partes.btAbrir, 'z', -0.004); alternarTampaCent(); },
  });
  interativo(cent.userData.partes.btRpmMenos, {
    id: 'eq:centrifuga_rpm_menos',
    instr: null,
    titulo: () => `Reduzir RPM (${centSt.rpm} RPM)`,
    dica: () => 'Clique para diminuir a velocidade alvo em −500 RPM',
    acao: () => {
      lab3d.pressionarBotao(cent.userData.partes.btRpmMenos, 'z', -0.004);
      centSt.rpm = Math.max(1000, centSt.rpm - 500);
      lab3d.som.tocar('clique');
      app.lab?.avisar(`Velocidade da centrífuga ajustada para ${centSt.rpm} RPM.`);
    },
  });
  interativo(cent.userData.partes.btRpmMais, {
    id: 'eq:centrifuga_rpm_mais',
    instr: null,
    titulo: () => `Aumentar RPM (${centSt.rpm} RPM)`,
    dica: () => 'Clique para aumentar a velocidade alvo em +500 RPM',
    acao: () => {
      lab3d.pressionarBotao(cent.userData.partes.btRpmMais, 'z', -0.004);
      centSt.rpm = Math.min(6000, centSt.rpm + 500);
      lab3d.som.tocar('clique');
      app.lab?.avisar(`Velocidade da centrífuga ajustada para ${centSt.rpm} RPM.`);
    },
  });
  interativo(cent.userData.partes.btSpin, {
    id: 'eq:centrifuga_spin',
    instr: null,
    titulo: () => (centSt.girando ? `Centrifugando (${centSt.rpm} RPM)` : `Iniciar Centrífuga (${centSt.rpm} RPM)`),
    dica: () => (centSt.aberta ? 'Feche a tampa primeiro para centrifugar' : `Clique para iniciar centrifugação a ${centSt.rpm} RPM`),
    acao: () => {
      lab3d.pressionarBotao(cent.userData.partes.btSpin, 'z', -0.004);
      if (centSt.aberta) { lab3d.som.tocar('erro'); app.lab?.avisar('Feche a tampa da centrífuga antes de iniciar!'); return; }
      centSt.girando = true;
      lab3d.som.tocar('jato');
      app.lab?.avisar(`Centrífuga acelerando até ${centSt.rpm} RPM!`);
    },
  });
  interativo(cent.userData.partes.btFreio, {
    id: 'eq:centrifuga_stop',
    instr: null,
    titulo: () => 'Freio / Parar Centrífuga',
    dica: () => 'Clique para frear e parar o rotor suavemente',
    acao: () => {
      lab3d.pressionarBotao(cent.userData.partes.btFreio, 'z', -0.004);
      centSt.girando = false;
      lab3d.som.tocar('clique');
      app.lab?.avisar('Freio acionado: rotor desacelerando até 0 RPM.');
    },
  });
  interativo(cent.userData.partes.tampa, {
    id: 'eq:centrifuga_tampa_click',
    instr: null,
    titulo: () => 'Tampa da Centrífuga (visor acrílico)',
    dica: () => 'Clique para abrir/fechar a tampa',
    acao: alternarTampaCent,
  });

  // --- 4c) Condutivímetro HANNA (SiMoEns Oae com braço articulado, béquer e 4 botões!) & Aparelho de Ponto de Fusão (6 botões + resfriamento + lupa!) ---
  const condSt = { ligado: false, val: 1416, imerso: false, hold: false };
  const condM = condutivimetro({
    escala: 0.94,
    getLigado: () => condSt.ligado,
    getValor: () => condSt.val,
    getImerso: () => condSt.imerso,
    getHold: () => condSt.hold,
  });
  condM.position.set(0.08, yb, -0.02);
  eqG.add(condM);
  lab3d.alimentar('fusao', condM, () => { condSt.ligado = condSt.hold = false; });
  // Béquer de medição posicionado exatamente sob a célula condutimétrica do braço articulado!
  const beqCond = bequer({ escala: 0.72, getNivel: () => 0.65, getCor: corAtiva });
  beqCond.position.set(-0.08, yb, 0.03);
  eqG.add(beqCond);
  lab3d.alimentar('fusao', beqCond);
  interativo(beqCond, {
    id: 'eq:cond_bequer',
    instr: null,
    titulo: () => 'Béquer do Condutivímetro',
    dica: () => (condSt.imerso ? 'Clique para erguer a célula condutimétrica' : 'Clique para imergir a célula condutimétrica e medir µS/cm'),
    acao: () => {
      condSt.imerso = !condSt.imerso;
      if (condSt.imerso && condSt.ligado && !condSt.hold) {
        const a = app.lab?.amostra();
        condSt.val = a ? Math.round(280 + (a.props?.taMeqL || 30) * 12.5) : 1416;
      }
      lab3d.som.tocar(condSt.imerso ? 'gota' : 'clique');
      app.lab?.avisar(condSt.imerso ? `Célula imersa: ${condSt.val} µS/cm a 25,0 °C.` : 'Célula condutimétrica erguida.');
    },
  });
  interativo(condM.userData.partes.btOn, {
    id: 'eq:cond_on',
    instr: null,
    titulo: () => `Condutivímetro ON/OFF (${condSt.ligado ? 'Ligado' : 'OFF'})`,
    dica: () => 'Clique para ligar/desligar o condutivímetro',
    acao: () => { lab3d.pressionarBotao(condM.userData.partes.btOn, 'y', -0.003); condSt.ligado = !condSt.ligado; lab3d.som.tocar('clique'); },
  });
  interativo(condM.userData.partes.btCal, {
    id: 'eq:cond_cal',
    instr: null,
    titulo: () => 'Calibrar Condutivímetro (1413 µS/cm KCl)',
    dica: () => 'Clique para calibrar com padrão KCl 0,01 M (1413 µS/cm)',
    acao: () => {
      lab3d.pressionarBotao(condM.userData.partes.btCal, 'y', -0.003);
      condSt.ligado = true; condSt.val = 1413; condSt.hold = false;
      lab3d.som.tocar('bipe');
      app.lab?.avisar('Condutivímetro calibrado no padrão KCl 0,01 M (1413 µS/cm a 25,0 °C).');
    },
  });
  interativo(condM.userData.partes.btHold, {
    id: 'eq:cond_hold',
    instr: null,
    titulo: () => `HOLD (${condSt.hold ? 'Travado' : 'Ao vivo'})`,
    dica: () => 'Clique para congelar/liberar a leitura no display',
    acao: () => { lab3d.pressionarBotao(condM.userData.partes.btHold, 'y', -0.003); condSt.hold = !condSt.hold; lab3d.som.tocar('clique'); },
  });
  interativo(condM.userData.partes.btLer, {
    id: 'eq:cond_ler',
    instr: null,
    titulo: () => `Ler Condutividade (${condSt.val} µS/cm)`,
    dica: () => 'Clique para mergulhar a sonda e ler a condutividade da amostra ativa',
    acao: () => {
      lab3d.pressionarBotao(condM.userData.partes.btLer, 'y', -0.003);
      condSt.ligado = true; condSt.imerso = true; condSt.hold = false;
      const a = app.lab?.amostra();
      condSt.val = a ? Math.round(280 + (a.props?.taMeqL || 30) * 12.5) : 1416;
      lab3d.som.tocar('bipe');
      app.lab?.avisar(`Condutivímetro: ${condSt.val} µS/cm a 25,0 °C.`);
    },
  });

  // Aparelho de Ponto de Fusão completo: botão AQUEC., rampa 0,5..30 °C/min, alarme sonoro de temperatura alvo,
  // resfriamento ativo (pode operar junto ao aquecimento!), cristais 3D derretendo em gota líquida e Lupa 3D real!
  const TAXAS_PF = [0.5, 1, 2, 5, 8, 10, 15, 20, 30];
  const pfSt = { ativo: false, resfriando: false, lupaFoco: false, temp: 24.5, alvo: 155, taxaIdx: 3, alarme: true, substancia: 'citrico' };
  const getTaxaPF = () => TAXAS_PF[pfSt.taxaIdx];
  const pfM = aparelhoPontoFusao({
    escala: 0.95,
    getEnergia: () => lab3d.temEnergia('fusao'),
    getAtivo: () => pfSt.ativo,
    getResfriando: () => pfSt.resfriando,
    getLupaFoco: () => pfSt.lupaFoco,
    getAlvo: () => pfSt.alvo,
    getTaxa: getTaxaPF,
    getAlarme: () => pfSt.alarme,
    getSubstancia: () => pfSt.substancia,
    onTemp: (tVal) => {
      pfSt.temp = tVal;
      if (pfSt.resfriando && !pfSt.ativo && tVal <= 24.6) pfSt.resfriando = false;
    },
    onAlarme: (tVal, alvoVal) => {
      lab3d.som.tocar('bipe');
      for (const atraso of [180, 360]) {
        setTimeout(() => { if (lab3d.temEnergia('fusao')) lab3d.som.tocar('bipe'); }, atraso);
      }
      app.lab?.avisar(`🔔 Ponto de Fusão: temperatura alvo de ${Math.round(alvoVal)} °C atingida (${tVal.toFixed(1)} °C)!`);
    },
  });
  pfM.position.set(0.45, yb, 0.04);
  eqG.add(pfM);
  lab3d.alimentar('fusao', pfM, () => {
    pfSt.ativo = pfSt.resfriando = pfSt.lupaFoco = false;
    app.lab?.fecharLupaPF?.();
  });
  const pfP = pfM.userData.partes;
  interativo(pfP.btStart, {
    id: 'eq:pf_start',
    instr: null,
    titulo: () => `AQUECER · Rampa ${getTaxaPF()} °C/min (${pfSt.temp.toFixed(1)} °C)`,
    dica: () => 'Clique para ligar/desligar o aquecimento na taxa definida (pode operar junto ao resfriamento!)',
    acao: () => {
      lab3d.pressionarBotao(pfP.btStart, 'z', -0.004);
      pfSt.ativo = !pfSt.ativo;
      if (pfSt.ativo) {
        pfSt.lupaFoco = true;
        app.lab?.abrirLupaPF?.(pfM.userData.estadoPF);
      }
      lab3d.som.tocar('bipe');
      app.lab?.avisar(pfSt.ativo
        ? `Aquecimento LIGADO a ${getTaxaPF()} °C/min${pfSt.resfriando ? ' (com resfriamento ativo: limiar 8 °C/min)' : ''}!`
        : 'Aquecimento desligado.');
    },
  });
  interativo(pfP.btStop, {
    id: 'eq:pf_stop',
    instr: null,
    titulo: () => 'PARAR · Pausar Rampa',
    dica: () => 'Clique para pausar o aquecimento e o resfriamento',
    acao: () => {
      lab3d.pressionarBotao(pfP.btStop, 'z', -0.004);
      pfSt.ativo = false;
      pfSt.resfriando = false;
      lab3d.som.tocar('clique');
      app.lab?.avisar(`Ponto de Fusão pausado em ${pfSt.temp.toFixed(1)} °C.`);
    },
  });
  interativo(pfP.btCool, {
    id: 'eq:pf_cool',
    instr: null,
    titulo: () => `RESFRIAR · Ventoinha (${pfSt.resfriando ? 'ON ❄' : 'Desligada'})`,
    dica: () => 'Clique para ligar/desligar a ventoinha de resfriamento (junto ao aquecimento: resfria se taxa < 8 °C/min)',
    acao: () => {
      lab3d.pressionarBotao(pfP.btCool, 'z', -0.004);
      pfSt.resfriando = !pfSt.resfriando;
      lab3d.som.tocar('jato');
      app.lab?.avisar(pfSt.resfriando
        ? (pfSt.ativo ? `Aquecimento + Resfriamento ligados (taxa ${getTaxaPF()} °C/min · limiar 8 °C/min).` : 'Resfriamento rápido ativado: temperatura caindo até 24,5 °C!')
        : 'Ventoinha de resfriamento desligada.');
    },
  });
  interativo(pfP.btTaxaMenos, {
    id: 'eq:pf_taxa_menos',
    instr: null,
    titulo: () => `−TAXA · Taxa de aquecimento (${getTaxaPF()} °C/min)`,
    dica: () => 'Clique para diminuir a taxa (0,5 até 30 °C/min)',
    acao: () => {
      lab3d.pressionarBotao(pfP.btTaxaMenos, 'z', -0.004);
      pfSt.taxaIdx = Math.max(0, pfSt.taxaIdx - 1);
      lab3d.som.tocar('clique');
      app.lab?.avisar(`Taxa do Ponto de Fusão: ${getTaxaPF()} °C/min.`);
    },
  });
  interativo(pfP.btTaxaMais, {
    id: 'eq:pf_taxa_mais',
    instr: null,
    titulo: () => `+TAXA · Taxa de aquecimento (${getTaxaPF()} °C/min)`,
    dica: () => 'Clique para aumentar a taxa (0,5 até 30 °C/min)',
    acao: () => {
      lab3d.pressionarBotao(pfP.btTaxaMais, 'z', -0.004);
      pfSt.taxaIdx = Math.min(TAXAS_PF.length - 1, pfSt.taxaIdx + 1);
      lab3d.som.tocar('clique');
      app.lab?.avisar(`Taxa do Ponto de Fusão: ${getTaxaPF()} °C/min.`);
    },
  });
  interativo(pfP.btMenos, {
    id: 'eq:pf_menos',
    instr: null,
    titulo: () => `−ALVO · Temperatura de Alarme (${pfSt.alvo} °C)`,
    dica: () => 'Clique para diminuir a temperatura de alarme em −5 °C (botão dir.: −20 °C)',
    acao: (ev) => {
      lab3d.pressionarBotao(pfP.btMenos, 'z', -0.004);
      pfSt.alvo = Math.max(50, pfSt.alvo - (ev?.button === 2 ? 20 : 5));
      lab3d.som.tocar('clique');
      app.lab?.avisar(`Alarme do Ponto de Fusão ajustado para ${pfSt.alvo} °C.`);
    },
  });
  interativo(pfP.btMais, {
    id: 'eq:pf_mais',
    instr: null,
    titulo: () => `+ALVO · Temperatura de Alarme (${pfSt.alvo} °C)`,
    dica: () => 'Clique para aumentar a temperatura de alarme em +5 °C (botão dir.: +20 °C)',
    acao: (ev) => {
      lab3d.pressionarBotao(pfP.btMais, 'z', -0.004);
      pfSt.alvo = Math.min(280, pfSt.alvo + (ev?.button === 2 ? 20 : 5));
      lab3d.som.tocar('clique');
      app.lab?.avisar(`Alarme do Ponto de Fusão ajustado para ${pfSt.alvo} °C.`);
    },
  });
  interativo(pfP.btAlarme, {
    id: 'eq:pf_alarme',
    instr: null,
    titulo: () => `BEEP · Alarme Sonoro (${pfSt.alarme ? 'ATIVADO 🔔' : 'Desativado'})`,
    dica: () => `Clique para ativar/desativar o bipe ao atingir ${pfSt.alvo} °C`,
    acao: () => {
      lab3d.pressionarBotao(pfP.btAlarme, 'z', -0.004);
      pfSt.alarme = !pfSt.alarme;
      lab3d.som.tocar(pfSt.alarme ? 'bipe' : 'clique');
      app.lab?.avisar(pfSt.alarme ? `Alarme sonoro ligado: vai apitar em ${pfSt.alvo} °C.` : 'Alarme sonoro desativado.');
    },
  });
  const alternarLupaPF = () => {
    pfSt.lupaFoco = !pfSt.lupaFoco;
    lab3d.som.tocar('vidro');
    if (pfSt.lupaFoco) app.lab?.abrirLupaPF?.(pfM.userData.estadoPF);
    else app.lab?.fecharLupaPF?.();
    app.lab?.avisar(pfSt.lupaFoco ? 'Visão da lupa aberta: acompanhe o sólido derretendo em gota!' : 'Lupa articulada recolhida.');
  };
  interativo(pfP.btLupa, {
    id: 'eq:pf_lupa_bt',
    instr: null,
    titulo: () => `LUPA · Visão Óptica (${pfSt.lupaFoco ? 'Aberta' : 'Fechada'})`,
    dica: () => 'Clique para mover a lupa sobre a amostra e abrir a visão ampliada da fusão',
    acao: () => { lab3d.pressionarBotao(pfP.btLupa, 'z', -0.004); alternarLupaPF(); },
  });
  interativo(pfP.lupa, {
    id: 'eq:pf_lupa',
    instr: null,
    titulo: () => 'Lupa Óptica Articulada (10×)',
    dica: () => 'Clique para abrir/fechar a visão ampliada da amostra derretendo',
    acao: alternarLupaPF,
  });

  // --- 4d) Estufa de Secagem (105 °C) & Forno Mufla (900 °C) com portas que ABREM e brilho interno ---
  const estSt = { aberta: false, aq: false, temp: 105 };
  const estM = estufaSecagem({ escala: 0.96, getAberto: () => estSt.aberta, getAquecendo: () => estSt.aq, getTemp: () => estSt.temp });
  lab3d.alimentar('estufa', estM.userData.partes.btOn, () => { estSt.aq = false; });
  estM.position.set(0.84, yb, -0.02);
  eqG.add(estM);
  interativo(estM.userData.partes.porta, {
    id: 'eq:estufa_porta',
    instr: null,
    titulo: () => `Porta da Estufa de Secagem (${estSt.aberta ? 'Aberta' : 'Fechada'})`,
    dica: () => 'Clique para abrir ou fechar a estufa (105 °C)',
    acao: () => { estSt.aberta = !estSt.aberta; lab3d.som.tocar('vidro'); },
  });
  interativo(estM.userData.partes.btOn, {
    id: 'eq:estufa_on',
    instr: null,
    titulo: () => `Estufa de Secagem (${estSt.aq ? '105 °C Ligada' : 'Desligada'})`,
    dica: () => 'Clique para ligar/desligar o aquecimento da estufa',
    acao: () => {
      estSt.aq = !estSt.aq;
      lab3d.pressionarBotao(estM.userData.partes.btOn, 'z', -0.004);
      lab3d.som.tocar('bipe');
      app.lab?.avisar(estSt.aq ? 'Estufa de secagem ligada (105 °C).' : 'Estufa de secagem desligada.');
    },
  });

  const mufSt = { aberta: false, aq: false, temp: 25 };
  const mufM = fornoMufla({ escala: 0.96, getAberto: () => mufSt.aberta, getAquecendo: () => mufSt.aq, getTemp: () => mufSt.temp });
  mufM.position.set(1.26, yb, -0.02);
  eqG.add(mufM);
  aoAtualizar(mufM, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const alvo = mufSt.aq ? 850 : 25;
    mufSt.temp += (alvo - mufSt.temp) * Math.min(1, dt * 1.4);
  });
  interativo(mufM.userData.partes.porta, {
    id: 'eq:mufla_porta',
    instr: null,
    titulo: () => `Porta do Forno Mufla (${mufSt.aberta ? 'Aberta' : 'Fechada'})`,
    dica: () => 'Clique para abrir ou fechar a porta refratária da mufla',
    acao: () => { mufSt.aberta = !mufSt.aberta; lab3d.som.tocar('clique'); },
  });
  interativo(mufM.userData.partes.btAq, {
    id: 'eq:mufla_aq',
    instr: null,
    titulo: () => `Forno Mufla (${Math.round(mufSt.temp)} °C)`,
    dica: () => 'Clique para ligar/desligar aquecimento refratário (850 °C)',
    acao: () => {
      mufSt.aq = !mufSt.aq;
      lab3d.pressionarBotao(mufM.userData.partes.btAq, 'z', -0.004);
      lab3d.som.tocar('bipe');
      app.lab?.avisar(mufSt.aq ? 'Forno Mufla aquecendo a 850 °C (abra a porta para ver o brilho refratário!).' : 'Forno Mufla em resfriamento.');
    },
  });
  lab3d.alimentar('estufa', mufM.userData.partes.btAq, () => { mufSt.aq = false; });

  const rEq = rotulo('Equipamentos SiMoEns (Vácuo · Centrífuga · Estufa · Mufla)', { escala: 0.072 });
  rEq.position.set(0.15, yb + 0.72, 0);
  eqG.add(rEq);

  // =========================================================================
  // 5) ESTAÇÃO DE DESCARTE QUÍMICO SELETIVO (espaçosa entre a pia e o chuveiro/lava-olhos!)
  // =========================================================================
  const desc = estacaoDescarte({ escala: 1.0, app, lab3d });
  desc.position.set(-5.82, 0, -1.3);
  desc.rotation.y = 0.14;
  raiz.add(desc);

  // =========================================================================
  // 6) ESTAÇÃO DE CROMATOGRAFIA GASOSA GC-MS (Shimadzu QP2010 + AOC-20i + PC Workstation)
  //    Bancada dedicada encostada na parede traseira (entre x=2.70 e x=4.65, ao lado da Capela 1!)
  // =========================================================================
  const gcmsBenchG = grupo('Estação de Cromatografia GC-MS');
  gcmsBenchG.position.set(3.22, 0, -3.66);
  raiz.add(gcmsBenchG);
  const gW = 1.92, gD = 0.88;
  const tampoGc = caixa(gW, 0.075, gD, 'bancada'); tampoGc.position.y = yb - 0.038; gcmsBenchG.add(tampoGc);
  const gabGc = caixa(gW - 0.08, yb - 0.08, gD - 0.08, 'madeiraClara'); gabGc.position.y = (yb - 0.08) / 2; gcmsBenchG.add(gabGc);
  const frontGc = caixa(gW, 0.22, 0.04, 'bancada'); frontGc.position.set(0, yb + 0.11, -gD / 2 + 0.02); gcmsBenchG.add(frontGc);
  // Tubulação vermelha de gás Hélio na parede traseira (fiel à foto do laboratório!) + tomada dupla 127V/220V
  const tuboHeWall = tubo([
    V(0.16, yb + 0.34, -gD / 2 + 0.045),
    V(0.16, yb + 0.62, -gD / 2 + 0.045),
    V(0.92, yb + 0.62, -gD / 2 + 0.045),
  ], { raio: 0.008, chave: 'plasticoVermelho', flanges: false });
  gcmsBenchG.add(tuboHeWall);
  const torGc = torretaTomadas({ n: 2, tensao: '220V', titulo: 'Tomada GC-MS & Workstation', circuito: 'gcms', lab3d });
  torGc.position.set(0.68, yb + 0.12, -gD / 2 + 0.04);
  gcmsBenchG.add(torGc);
  gcmsBenchG.add(caboForca(V(0.02, yb + 0.04, -0.22), torGc.userData.soquetes[0].clone().add(torGc.position), yb, { folgaZ: 0.05 }));
  gcmsBenchG.add(caboForca(V(0.56, yb + 0.04, -0.18), torGc.userData.soquetes[1].clone().add(torGc.position), yb, { folgaZ: 0.05 }));

  const PERFIS_LAB_GC = ['cachaca', 'vinho', 'cerveja', 'gim'];
  await progresso('Montando microscopia e cromatografia…');
  const gcmsSt = { rodando: false, forno: false, perfilIdx: 0 };
  const perfilLabGC = () => {
    const a = app.lab?.amostra?.();
    const nm = String(a?.nome || '').toLowerCase();
    if (nm.includes('vinho') || nm.includes('uva')) return 'vinho';
    if (nm.includes('cervej') || nm.includes('mosto')) return 'cerveja';
    if (nm.includes('gim') || nm.includes('gin')) return 'gim';
    return PERFIS_LAB_GC[gcmsSt.perfilIdx];
  };
  const gcmsM = cromatografoGCMS({
    escala: 1.0,
    getEnergia: () => lab3d.temEnergia('gcms'),
    getRodando: () => gcmsSt.rodando,
    getPortaForno: () => gcmsSt.forno,
    getAmostra: perfilLabGC,
  });
  gcmsM.position.set(-0.04, yb, 0.02);
  gcmsBenchG.add(gcmsM);
  lab3d.alimentar('gcms', gcmsM, () => { gcmsSt.rodando = false; });

  const gcP = gcmsM.userData.partes;
  interativo(gcP.btStart, {
    id: 'gcms:start',
    instr: null,
    titulo: () => `GC-2010 · START (${gcmsSt.rodando ? 'Analisando' : 'Pronto'})`,
    dica: () => 'Clique para iniciar a injeção AOC-20i e corrida cromatográfica GC-MS',
    acao: () => {
      lab3d.pressionarBotao(gcP.btStart, 'z', -0.004);
      gcmsSt.forno = false;
      gcmsSt.rodando = true;
      lab3d.som.tocar('bipe');
      app.lab?.avisar('GC-MS iniciado: autoinjetor AOC-20i injetando 1 µL e cromatograma TIC ao vivo no monitor!');
    },
  });
  interativo(gcP.btStop, {
    id: 'gcms:stop',
    instr: null,
    titulo: () => 'GC-2010 · STOP',
    dica: () => 'Clique para interromper a análise e resfriar o forno GC',
    acao: () => {
      lab3d.pressionarBotao(gcP.btStop, 'z', -0.004);
      gcmsSt.rodando = false;
      lab3d.som.tocar('clique');
      app.lab?.avisar('Corrida GC-MS pausada em modo standby.');
    },
  });
  const toggleFornoGC = () => {
    gcmsSt.forno = !gcmsSt.forno;
    if (gcmsSt.forno) gcmsSt.rodando = false;
    lab3d.som.tocar('clique');
    app.lab?.avisar(gcmsSt.forno ? 'Porta do forno GC-2010 aberta: coluna capilar de 30 m visível!' : 'Porta do forno GC-2010 fechada.');
  };
  interativo(gcP.btForno, {
    id: 'gcms:forno',
    instr: null,
    titulo: () => `Forno GC-2010 (${gcmsSt.forno ? 'Aberto' : 'Fechado'})`,
    dica: () => 'Clique para abrir/fechar a porta do forno e inspecionar a coluna capilar',
    acao: () => { lab3d.pressionarBotao(gcP.btForno, 'z', -0.004); toggleFornoGC(); },
  });
  interativo(gcP.portaForno, {
    id: 'gcms:porta_forno',
    instr: null,
    titulo: () => 'Porta do Forno GC-2010',
    dica: () => 'Clique para abrir/fechar e ver a coluna capilar espiralada',
    acao: toggleFornoGC,
  });
  interativo(gcP.monitor, {
    id: 'gcms:monitor',
    instr: null,
    titulo: () => `Monitor GCMSsolution (${perfilLabGC().toUpperCase()})`,
    dica: () => 'Clique para alternar o perfil de voláteis analisado (Cachaça / Vinho / Cerveja / Gim)',
    acao: () => {
      gcmsSt.perfilIdx = (gcmsSt.perfilIdx + 1) % PERFIS_LAB_GC.length;
      lab3d.som.tocar('clique');
      app.lab?.avisar(`Cromatograma GC-MS alternado para perfil: ${PERFIS_LAB_GC[gcmsSt.perfilIdx].toUpperCase()}.`);
    },
  });
  const rGc = rotulo('Cromatógrafo GC-MS (Shimadzu QP2010 + AOC-20i)', { escala: 0.068 });
  rGc.position.set(0, yb + 0.92, 0);
  gcmsBenchG.add(rGc);

  // =========================================================================
  // 8) BANCADA DE MICROBIOLOGIA, LEVEDURAS & ESPECTROMETRIA (Microscópio Óptico Binocular + Estação de Leveduras/Lama + Shimadzu Rayny EDX-720 / UV-Vis!)
  // Posicionada na parede traseira livre (x = -2.35, z = -3.66, x ∈ [-3.47, -1.23], zero colisão com bancada central, GC-MS, capelas ou descarte!)
  // =========================================================================
  const microBenchG = grupo('Bancada Microbiologia & Espectrometria');
  microBenchG.position.set(-2.35, 0, -3.66);
  raiz.add(microBenchG);

  const mW = 2.24, mD = 0.88;
  const tampoMi = caixa(mW, 0.075, mD, 'bancada'); tampoMi.position.y = yb - 0.038; microBenchG.add(tampoMi);
  const gabMi = caixa(mW - 0.08, yb - 0.08, mD - 0.08, 'madeiraClara'); gabMi.position.y = (yb - 0.08) / 2; microBenchG.add(gabMi);
  const frontMi = caixa(mW, 0.22, 0.04, 'bancada'); frontMi.position.set(0, yb + 0.11, -mD / 2 + 0.02); microBenchG.add(frontMi);
  const torMi = torretaTomadas({ n: 2, tensao: '127V', titulo: 'Tomada Microscópio & Espectrômetro', circuito: 'optica', lab3d });
  torMi.position.set(-0.22, yb + 0.12, -mD / 2 + 0.04);
  microBenchG.add(torMi);
  microBenchG.add(caboForca(V(-0.74, yb + 0.03, -0.14), torMi.userData.soquetes[0].clone().add(torMi.position), yb, { folgaZ: 0.05 }));
  microBenchG.add(caboForca(V(0.42, yb + 0.04, -0.16), torMi.userData.soquetes[1].clone().add(torMi.position), yb, { folgaZ: 0.05 }));

  // 8a) Microscópio Óptico Binocular (Zeiss/Leica portado de Células/microscope3d.js!)
  const microM = microscopioOptico3D({
    escala: 1.02,
    getObjetiva: () => app.inst?.micro?.objetivaIdx ?? 2,
    getMacro: () => app.inst?.micro?.macro ?? 0.5,
    getMicro: () => app.inst?.micro?.micro ?? 0.5,
    getLuz: () => lab3d.temEnergia('optica') ? (app.inst?.micro?.luz ?? 0.82) : 0,
    getDiafragma: () => app.inst?.micro?.diafragma ?? 0.7,
    getAzulMetileno: () => app.inst?.micro?.azulMetileno ?? true,
    getOleo: () => app.inst?.micro?.oleoImersao ?? false,
    getMontada: () => app.inst?.micro?.laminaMontada ?? true,
    getGrade: () => app.inst?.micro?.gradeNeubauer ?? true,
    getCampo: () => app.inst?.micro?.centroNeubauer() ?? CAMPOS_NEUBAUER[4],
  });
  microM.position.set(-0.78, yb, 0.05);
  microM.rotation.y = 0.22;
  microBenchG.add(microM);

  const mp = microM.userData.partes;
  lab3d.alimentar('optica', mp.reostato);
  lab3d.alimentar('optica', mp.oculares);
  interativo(mp.camara, {
    id: 'micro:neubauer',
    instr: 'micro',
    titulo: 'Câmara de Neubauer',
    dica: 'Abra a ocular para escolher um campo da grade.',
    acao: () => app.lab?.abrirOcular(),
  });
  interativo(mp.revolver, {
    id: 'micro:revolver',
    instr: 'micro',
    titulo: () => `Revólver de Objetivas (${app.inst?.micro?.objetiva()?.nome || '40×'})`,
    dica: () => 'Clique para girar o revólver (4× → 10× → 40× Neubauer → 100× Óleo)',
    acao: () => {
      lab3d.som.tocar('clique');
      app.lab?.executar3D(() => app.inst.micro.executar('objetiva'), 'micro');
    },
  });
  interativo(mp.platina, {
    id: 'micro:platina',
    instr: 'micro',
    titulo: () => `Platina + Câmara de Neubauer (${app.inst?.micro?.azulMetileno ? 'Azul de Metileno ATIVO' : 'A fresco'})`,
    dica: () => 'Clique para alternar Azul de Metileno 0,01% · Botão dir.: óleo de imersão (100×)',
    acao: (ev) => {
      lab3d.som.tocar('gota');
      app.lab?.executar3D(() => app.inst.micro.executar(ev?.button === 2 ? 'oleo' : 'corar'), 'micro');
    },
  });
  interativo(mp.macro, {
    id: 'micro:foco',
    instr: 'micro',
    titulo: () => `Foco Macro/Micro (Nitidez ${Math.round((app.inst?.micro?.nitidez?.() ?? 1) * 100)}%)`,
    dica: () => 'Clique para focalizar nitidamente (foco Köhler + óleo automático em 100×)',
    acao: () => {
      lab3d.som.tocar('clique');
      app.lab?.executar3D(() => app.inst.micro.executar('focar'), 'micro');
    },
  });
  interativo(mp.micro, {
    id: 'micro:foco_fino',
    instr: 'micro',
    titulo: () => 'Micrométrico (Ajuste fino)',
    dica: () => 'Clique para refinar o foco da câmara de Neubauer',
    acao: () => {
      lab3d.som.tocar('clique');
      app.lab?.executar3D(() => app.inst.micro.executar('focar'), 'micro');
    },
  });
  interativo(mp.oculares, {
    id: 'micro:oculares',
    instr: 'micro',
    titulo: () => 'Oculares binoculares · Ampliar campo',
    dica: () => 'Clique para observar a grade e ler a contagem.',
    acao: () => {
      lab3d.som.tocar('bipe');
      app.lab?.abrirOcular();
    },
  });
  interativo(mp.reostato, {
    id: 'micro:luz',
    instr: 'micro',
    titulo: () => `Iluminador Köhler (${Math.round((app.inst?.micro?.luz ?? 0.8) * 100)}%)`,
    dica: () => 'Clique para ajustar intensidade da luz transmitida',
    acao: () => {
      const m = app.inst.micro;
      m.luz = m.luz > 0.85 ? 0.45 : m.luz < 0.6 ? 0.72 : 0.96;
      lab3d.som.tocar('clique');
      app.lab?.atualizar();
    },
  });

  // 8b) Estação central de Leveduras (10 embalagens comerciais, ativação espumante e cone de Lama!)
  const idsCepas = LISTA_CEPAS.map((c) => c.id);
  const idsConts = Object.keys(CONTAMINANTES);
  let culturaAtiva = false;
  const levBench = estacaoLevedura3D({
    escala: 0.78,
    getCepa: () => app.inst?.micro?.dadosLamina()?.cepa?.id || 'ca11',
    getAtiva: () => culturaAtiva,
    getLama: () => (app.inst?.micro?.dadosLamina()?.geracao || 1) >= 1,
    getContaminada: () => (app.inst?.micro?.dadosLamina()?.contam || 0) > 0.12,
  });
  levBench.position.set(-0.14, yb, 0.04);
  microBenchG.add(levBench);
  interativo(levBench, {
    id: 'micro:leveduras',
    instr: 'micro',
    titulo: () => `Leveduras, Ativação & Lama (${app.inst?.micro?.dadosLamina()?.cepa?.nome || 'CA-11'})`,
    dica: () => 'Clique: trocar cepa de cultura no microscópio · Botão dir.: simular contaminante (Lactobacillus/Acetobacter/Brett/Mofo)',
    acao: (ev) => {
      const m = app.inst.micro;
      culturaAtiva = true;
      if (ev?.button === 2) {
        const idx = (idsConts.indexOf(m.contaminanteDemo) + 1) % idsConts.length;
        m.contaminanteDemo = idsConts[idx];
        m.contaminacaoDemo = m.contaminanteDemo === 'nenhum' ? 0 : 0.44;
        lab3d.som.tocar('erro');
        app.lab?.avisar(`Cultura de bancada: ${CONTAMINANTES[m.contaminanteDemo].nome}.`);
      } else {
        const idx = (idsCepas.indexOf(m.cepaDemo) + 1) % idsCepas.length;
        m.cepaDemo = idsCepas[idx];
        lab3d.som.tocar('vidro');
        app.lab?.avisar(`Cepa selecionada p/ inspeção microscópica: ${LISTA_CEPAS[idx].nome}.`);
      }
      app.lab?.executar3D(() => null, 'micro');
    },
  });

  // 8c) Espectrômetro Shimadzu Rayny EDX-720 + Monitor EDS/UV-Vis (portado de Células!)
  const espM = espectrometroEDX({
    escala: 0.94,
    getFechada: () => app.inst?.espectro?.camaraFechada ?? false,
    getLendo: () => lab3d.temEnergia('optica') && !!app.inst?.espectro?.lendo,
    getEnergia: () => lab3d.temEnergia('optica'),
    getModo: () => app.inst?.espectro?.modo ?? 'uvvis',
    getDados: () => app.inst?.espectro?.dadosEspectro?.(),
    comMonitor: true,
  });
  espM.position.set(0.44, yb, 0.02);
  microBenchG.add(espM);
  lab3d.alimentar('optica', espM, () => { if (app.inst?.espectro) app.inst.espectro.lendo = false; });

  const ep = espM.userData.partes;
  interativo(ep.btClose, {
    id: 'espectro:close',
    instr: 'espectro',
    titulo: () => 'Rayny EDX-720 · CLOSE (Fechar câmara)',
    dica: () => 'Clique para baixar e travar a cúpula motorizada de raios X',
    acao: () => {
      lab3d.pressionarBotao(ep.btClose, 'z', -0.005);
      app.lab?.executar3D(() => app.inst.espectro.executar('camara', true), 'espectro');
    },
  });
  interativo(ep.btOpen, {
    id: 'espectro:open',
    instr: 'espectro',
    titulo: () => 'Rayny EDX-720 · OPEN (Abrir câmara)',
    dica: () => 'Clique para levantar a cúpula motorizada e expor o carrossel de 12 posições',
    acao: () => {
      lab3d.pressionarBotao(ep.btOpen, 'z', -0.005);
      app.lab?.executar3D(() => app.inst.espectro.executar('camara', false), 'espectro');
    },
  });
  interativo(ep.cupula, {
    id: 'espectro:cupula',
    instr: 'espectro',
    titulo: () => `Cúpula Rayny EDX-720 (${app.inst?.espectro?.camaraFechada ? 'Fechada' : 'Aberta'})`,
    dica: () => 'Clique para abrir ou fechar a cúpula motorizada do espectrômetro',
    acao: () => {
      lab3d.som.tocar('clique');
      app.lab?.executar3D(() => app.inst.espectro.executar('camara'), 'espectro');
    },
  });
  interativo(ep.btStart, {
    id: 'espectro:start',
    instr: 'espectro',
    titulo: () => `Rayny EDX-720 · START (${app.inst?.espectro?.modo === 'edx' ? 'Varredura keV' : 'OD600 / UV-Vis'})`,
    dica: () => 'Clique para iniciar a varredura espectral (feche a câmara antes!)',
    acao: () => {
      lab3d.pressionarBotao(ep.btStart, 'z', -0.005);
      lab3d.som.tocar('bipe');
      app.lab?.executar3D(() => app.inst.espectro.executar('ler'), 'espectro');
    },
  });
  interativo(ep.btStop, {
    id: 'espectro:stop',
    instr: 'espectro',
    titulo: () => 'Rayny EDX-720 · STOP',
    dica: () => 'Clique para interromper o feixe de raios X / UV-Vis',
    acao: () => {
      lab3d.pressionarBotao(ep.btStop, 'z', -0.005);
      app.inst.espectro.lendo = false;
      app.lab?.avisar('Varredura do espectrômetro interrompida.');
      app.lab?.atualizar();
    },
  });
  if (ep.monitor) {
    interativo(ep.monitor, {
      id: 'espectro:monitor',
      instr: 'espectro',
      titulo: () => `Monitor Espectrômetro (${app.inst?.espectro?.modo === 'edx' ? 'EDX-720 Raios-X' : 'UV-Vis OD600 / Cor'})`,
      dica: () => 'Clique para alternar entre Fluorescência de Raios-X (EDX-720) e UV-Vis (OD600 / 420 / 520 nm)',
      acao: () => {
        lab3d.som.tocar('clique');
        app.lab?.executar3D(() => app.inst.espectro.executar('modo'), 'espectro');
      },
    });
  }

  const rMi = rotulo('Microbiologia (Microscópio & Leveduras) + Espectrômetro Rayny EDX-720', { escala: 0.064 });
  rMi.position.set(0, yb + 0.72, 0);
  microBenchG.add(rMi);

  return { expansao: raiz, baiaCaps, bancAux, capela: cap, capela2: cap2, armario: armG, bancadaEq: eqG, alambiqueLab: alambBenchG, descarte: desc, gcms: gcmsBenchG, microBench: microBenchG, micro: microM, espectro: espM };
}
