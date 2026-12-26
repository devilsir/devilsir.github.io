// Biblioteca de reagentes 3D nos 3 estados físicos (sólidos, líquidos e gasosos) e insumos de processo.
// Frascos Winchester de vidro âmbar/claro (Êxodo Científica) e HDPE plástico (Dinâmica Química) com rótulos 360°
// hi-DPI (frente comercial + 5 pictogramas GHS / diamante NFPA 704 + ficha técnica completa no verso) e lacre termoencolhível
// adaptados de animacoes/marcha-cations-3d, além de sacos de insumos encorpados, botânicos/lúpulos esculpidos e cilindros.
import * as THREE from '../../vendor/three.module.js';
import { geometriaEtiquetaCurva } from './etiqueta3d.js';
import { tramaEmbalagem } from './acabamento_embalagem.js';
import { nitidezRotulo, malha, material } from '../render/temas.js';
import { medidaDoTexto } from '../render/medir_texto.js';
import { grupo, aoAtualizar, caixa, cilindro, esfera, torno, liquidoTorno, manometro, bolhas, vaporPluma, V } from '../render/kit.js';
import { espatula } from './vidrarias.js';

const TAU = Math.PI * 2;
const OBJ = new THREE.Object3D();

// ============================================================================
// GERADOR DE RÓTULOS COMERCIAIS 360° (ÊXODO CIENTÍFICA & DINÂMICA QUÍMICA)
// Adaptado fielmente de marcha-cations-3d/components/reagentBottleTextures.js
// ============================================================================
const cacheRotulos = new Map();
let texLacreExodoCache = null;

function drawGhsDiamond(ctx, cx, cy, halfSize, pictogram) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-halfSize, -halfSize, halfSize * 2, halfSize * 2);
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 4.5;
  ctx.strokeRect(-halfSize, -halfSize, halfSize * 2, halfSize * 2);
  ctx.restore();
  if (!pictogram) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#0F172A';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const s = halfSize * 0.72;
  if (pictogram === 'exclamation') {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-s * 0.16, -s * 0.68, s * 0.32, s * 0.84, 3);
    else ctx.rect(-s * 0.16, -s * 0.68, s * 0.32, s * 0.84);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, s * 0.44, s * 0.18, 0, TAU);
    ctx.fill();
  } else if (pictogram === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.72);
    ctx.bezierCurveTo(s * 0.5, -s * 0.15, s * 0.55, s * 0.38, 0, s * 0.56);
    ctx.bezierCurveTo(-s * 0.55, s * 0.38, -s * 0.5, -s * 0.15, 0, -s * 0.72);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.12);
    ctx.bezierCurveTo(s * 0.18, s * 0.1, s * 0.18, s * 0.35, 0, s * 0.42);
    ctx.bezierCurveTo(-s * 0.18, s * 0.35, -s * 0.18, s * 0.1, 0, -s * 0.12);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(-s * 0.52, s * 0.56, s * 1.04, s * 0.12);
  } else if (pictogram === 'corrosive') {
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, -s * 0.55); ctx.lineTo(-s * 0.16, -s * 0.25);
    ctx.moveTo(s * 0.55, -s * 0.55); ctx.lineTo(s * 0.16, -s * 0.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-s * 0.28, s * 0.04, 3, 0, TAU);
    ctx.arc(s * 0.28, s * 0.04, 3, 0, TAU);
    ctx.fill();
    ctx.fillRect(-s * 0.62, s * 0.26, s * 0.48, s * 0.22);
    ctx.fillRect(s * 0.08, s * 0.32, s * 0.54, s * 0.18);
  } else if (pictogram === 'skull') {
    ctx.beginPath(); ctx.arc(0, -s * 0.16, s * 0.36, 0, TAU); ctx.fill();
    ctx.fillRect(-s * 0.18, s * 0.1, s * 0.36, s * 0.22);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-s * 0.13, -s * 0.18, s * 0.09, 0, TAU);
    ctx.arc(s * 0.13, -s * 0.18, s * 0.09, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, s * 0.52); ctx.lineTo(s * 0.55, s * 0.15);
    ctx.moveTo(-s * 0.55, s * 0.15); ctx.lineTo(s * 0.55, s * 0.52);
    ctx.stroke();
  } else if (pictogram === 'health') {
    ctx.beginPath(); ctx.arc(0, -s * 0.48, s * 0.22, 0, TAU); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.48, s * 0.58);
    ctx.quadraticCurveTo(-s * 0.44, -s * 0.14, 0, -s * 0.18);
    ctx.quadraticCurveTo(s * 0.44, -s * 0.14, s * 0.48, s * 0.58);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(0, s * 0.14, s * 0.16, 0, TAU); ctx.fill();
  } else if (pictogram === 'env') {
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.42); ctx.lineTo(-s * 0.3, -s * 0.42);
    ctx.moveTo(-s * 0.3, -s * 0.08); ctx.lineTo(-s * 0.54, -s * 0.34);
    ctx.moveTo(-s * 0.3, -s * 0.16); ctx.lineTo(-s * 0.04, -s * 0.44);
    ctx.stroke();
    ctx.beginPath(); ctx.ellipse(s * 0.24, s * 0.26, s * 0.24, s * 0.11, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.62, s * 0.48); ctx.lineTo(s * 0.62, s * 0.48); ctx.stroke();
  }
  ctx.restore();
}

function drawNfpaDiamond(ctx, cx, cy, quadSize, nfpa) {
  const drawQuad = (dx, dy, fill, text, textColor) => {
    ctx.save();
    ctx.translate(cx + dx, cy + dy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = fill;
    ctx.fillRect(-quadSize, -quadSize, quadSize * 2, quadSize * 2);
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-quadSize, -quadSize, quadSize * 2, quadSize * 2);
    ctx.restore();
    if (text) {
      ctx.fillStyle = textColor;
      ctx.font = `900 ${Math.round(quadSize * 1.15)}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cx + dx, cy + dy + 1);
    }
  };
  const diag = quadSize * Math.SQRT2;
  drawQuad(0, -diag, '#DC2626', String(nfpa.flammability), '#FFFFFF');
  drawQuad(-diag, 0, '#2563EB', String(nfpa.health), '#FFFFFF');
  drawQuad(diag, 0, '#FACC15', String(nfpa.instability), '#0F172A');
  drawQuad(0, diag, '#FFFFFF', nfpa.special ?? '', '#0F172A');
}

function drawExodoHexLogo(ctx, cx, cy, radius) {
  ctx.save();
  ctx.translate(cx, cy);
  const segColors = ['#38BDF8', '#0284C7', '#2563EB', '#0284C7', '#38BDF8', '#1D4ED8'];
  for (let i = 0; i < 6; i++) {
    const a0 = -Math.PI / 2 + (i * Math.PI) / 3;
    const a1 = a0 + Math.PI / 3;
    const inner = radius * 0.44;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
    ctx.lineTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
    ctx.lineTo(Math.cos(a1) * radius, Math.sin(a1) * radius);
    ctx.lineTo(Math.cos(a1) * inner, Math.sin(a1) * inner);
    ctx.closePath();
    ctx.fillStyle = segColors[i];
    ctx.fill();
    ctx.strokeStyle = '#0F254E';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

/** Infere ficha analítica comercial (CAS, P.M., GHS, NFPA, Lote e Especificações) a partir do nome/fórmula do reagente. */
function inferirFichaReagente(opts = {}) {
  const nome = (opts.nome || 'Reagente').trim();
  const formula = (opts.formula || '').trim();
  const chave = `${nome} ${formula}`.toLowerCase();
  const brand = opts.marca || (opts.plastico ? 'dinamica' : 'exodo');

  let cas = '7732-18-5', pm = 'P.M.: 100,00', cod = 'EX0412RA', vol = opts.volumeLabel || (opts.solido ? '500 g' : '500 mL');
  let ghs = ['exclamation', null, null, null, null];
  let nfpa = { health: 1, flammability: 0, instability: 0, special: '' };
  let onu = 'NÃO CLASS.', classe = '—', risco = '—', ge = '—';
  let specs = [
    { label: 'Teor mínimo (Doseamento)', value: '≥ 99,0 %' },
    { label: 'Resíduo após evaporação', value: '≤ 0,005 %' },
    { label: 'Cloretos (Cl⁻)', value: '≤ 0,002 %' },
    { label: 'Metais pesados (como Pb)', value: '≤ 0,001 %' },
    { label: 'Ferro (Fe)', value: '≤ 0,0005 %' },
  ];

  if (/naoh|hidr[oó]xido de s[oó]dio/.test(chave)) {
    cas = '1310-73-2'; pm = 'P.M.: 40,00'; cod = 'HS0108RA'; vol = '1000 mL';
    ghs = ['corrosive', 'exclamation', null, null, null];
    nfpa = { health: 3, flammability: 0, instability: 1, special: 'ALK' };
    onu = '1824'; classe = '8 (Corrosivo)'; risco = '80'; ge = 'II';
    specs = [
      { label: 'Fator de correção (20 °C)', value: '1,000 ± 0,002' },
      { label: 'Normalidade nominal', value: '0,1000 N' },
      { label: 'Carbonatos (Na₂CO₃)', value: '≤ 0,05 %' },
      { label: 'Cloretos (Cl⁻)', value: '≤ 0,005 %' },
      { label: 'Rastreabilidade', value: 'NIST SRM 84l' },
    ];
  } else if (/[aá]lcool|etanol|c2h5oh|c₂h₅oh/.test(chave)) {
    cas = '64-17-5'; pm = 'P.M.: 46,07'; cod = 'AE0928RA'; vol = opts.volumeLabel || '1000 mL';
    ghs = ['flame', 'exclamation', null, null, null];
    nfpa = { health: 2, flammability: 3, instability: 0, special: '' };
    onu = '1170'; classe = '3 (Inflamável)'; risco = '33'; ge = 'II';
    specs = [
      { label: 'Teor alcoólico (20 °C)', value: '≥ 92,8 °INPM' },
      { label: 'Densidade relativa 20/20', value: '0,809 – 0,813' },
      { label: 'Acidez (como CH₃COOH)', value: '≤ 0,003 %' },
      { label: 'Metanol (CH₃OH)', value: '≤ 0,05 %' },
      { label: 'Resíduo não volátil', value: '≤ 0,001 %' },
    ];
  } else if (/fenolftale/.test(chave)) {
    cas = '77-09-8'; pm = 'P.M.: 318,32'; cod = 'FF0100SO'; vol = '100 mL';
    ghs = ['flame', 'health', 'exclamation', null, null];
    nfpa = { health: 2, flammability: 3, instability: 0, special: '' };
    onu = '1170'; classe = '3'; risco = '33'; ge = 'II';
    specs = [
      { label: 'Concentração em etanol', value: '1,0 % (m/v)' },
      { label: 'Faixa de viragem pH', value: '8,2 – 10,0' },
      { label: 'Cor ácida / básica', value: 'Incolor → Rosa' },
      { label: 'Sensibilidade', value: 'Passa teste ACS' },
    ];
  } else if (/c[ií]trico|c6h8o7|c₆h₈o₇/.test(chave)) {
    cas = '77-92-9'; pm = 'P.M.: 192,12'; cod = 'AC0500PA'; vol = '500 g';
    ghs = ['exclamation', null, null, null, null];
    nfpa = { health: 2, flammability: 1, instability: 0, special: '' };
    specs = [
      { label: 'Teor (C₆H₈O₇ anidro)', value: '99,5 – 100,5 %' },
      { label: 'Insolúveis em água', value: '≤ 0,005 %' },
      { label: 'Sulfatos (SO₄²⁻)', value: '≤ 0,002 %' },
      { label: 'Oxalatos (C₂O₄²⁻)', value: 'Passa teste' },
    ];
  } else if (/metabissulfito|k2s2o5|k₂s₂o₅/.test(chave)) {
    cas = '16731-55-8'; pm = 'P.M.: 222,32'; cod = 'MP0250PA'; vol = '500 g';
    ghs = ['corrosive', 'exclamation', null, null, null];
    nfpa = { health: 2, flammability: 0, instability: 1, special: '' };
    specs = [
      { label: 'Teor mínimo (K₂S₂O₅)', value: '≥ 96,0 %' },
      { label: 'SO₂ disponível', value: '≥ 55,0 %' },
      { label: 'Ferro (Fe)', value: '≤ 0,001 %' },
      { label: 'Metais pesados (Pb)', value: '≤ 0,001 %' },
    ];
  } else if (/iodo|lugol/.test(chave)) {
    cas = '7553-56-2'; pm = 'P.M.: 253,81'; cod = 'IO0100SO'; vol = '100 mL';
    ghs = ['exclamation', 'health', 'env', null, null];
    nfpa = { health: 3, flammability: 0, instability: 0, special: '' };
    onu = '3495'; classe = '8 (6.1)'; risco = '86'; ge = 'III';
  } else if (/tamp[aã]o|buffer|ph/.test(chave)) {
    cas = '7778-77-0'; pm = 'pH 25,0 °C'; cod = 'TP0500PA'; vol = '500 mL';
    ghs = [null, null, null, null, null];
    nfpa = { health: 0, flammability: 0, instability: 0, special: '' };
    specs = [
      { label: 'Exatidão a 25,0 °C', value: '± 0,01 pH' },
      { label: 'Rastreabilidade', value: 'NIST / PTB' },
      { label: 'Conservante', value: 'Antimicrobiano' },
    ];
  } else if (/carv[aã]o/.test(chave)) {
    cas = '7440-44-0'; pm = 'P.M.: 12,01'; cod = 'CA0500GR'; vol = '500 g';
    ghs = ['flame', null, null, null, null];
    nfpa = { health: 1, flammability: 2, instability: 0, special: '' };
  } else if (/levedura|cerevisiae/.test(chave)) {
    cas = '68876-77-7'; pm = 'UFC ≥ 10¹⁰/g'; cod = 'LV0500BF'; vol = '500 g';
    ghs = [null, null, null, null, null];
    nfpa = { health: 0, flammability: 0, instability: 0, special: '' };
  } else if (/g[aá]s|co₂|co2|n₂|o₂/.test(chave)) {
    cas = '124-38-9'; pm = 'P.M.: 44,01'; cod = 'CO2-22G'; vol = '10 kg';
    ghs = ['exclamation', null, null, null, null];
    nfpa = { health: 1, flammability: 0, instability: 0, special: 'SA' };
    onu = '1013'; classe = '2.2'; risco = '20'; ge = '—';
  } else if (opts.perigo === '🔥') {
    ghs = ['flame', 'exclamation', null, null, null];
    nfpa = { health: 2, flammability: 3, instability: 0, special: '' };
  } else if (opts.perigo === '☠') {
    ghs = ['skull', 'health', null, null, null];
    nfpa = { health: 3, flammability: 0, instability: 0, special: '' };
  } else if (opts.perigo === '!') {
    ghs = ['exclamation', null, null, null, null];
    nfpa = { health: 2, flammability: 0, instability: 0, special: '' };
  }

  return {
    brand,
    catalogCode: cod,
    volumeLabel: vol,
    casNumber: cas,
    chemicalNameLine1: nome.toUpperCase(),
    chemicalNameLine2: (opts.sub || 'P.A. - ACS').toUpperCase(),
    gradeLabel: 'P.A. - ACS',
    formulaDisplay: formula || nome,
    molarMassLabel: pm,
    ghsPictograms: ghs,
    nfpa,
    batchCode: '260418-A',
    mfgDate: '04/2026',
    expDate: '04/2029',
    specifications: specs,
    unNumber: onu,
    hazardClass: classe,
    riskNumber: risco,
    packingGroup: ge,
    responsibleChemist: 'CRQ-IV 04458912 · Lab. UFV',
  };
}

/** Ajusta proporcionalmente o tamanho da fonte para caber em maxW SEM esmagar/achatar as letras horizontalmente! */
function drawTextFit(ctx, text, x, y, maxW, size, weight = '800', family = '"Segoe UI", system-ui, sans-serif', { stroke = false, minSize = 13 } = {}) {
  const str = String(text ?? ''), { largura } = medidaDoTexto(str, weight, family);
  let sz = size;
  if (largura * sz > maxW) {
    sz = Math.max(minSize, Math.floor(maxW / largura));
    if (largura * sz > maxW) sz = Math.max(2, Math.floor(maxW / largura));
  }
  ctx.font = `${weight} ${sz}px ${family}`;
  if (stroke) ctx.strokeText(str, x, y, maxW);
  ctx.fillText(str, x, y, maxW);
}

function drawExodoWrapLabel(ctx, sheet, W = 2048, H = 768) {
  const NAVY = '#13264F';
  ctx.fillStyle = '#F3F5F8';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, W, 148);
  ctx.fillRect(0, H - 72, W, 72);

  // PAINEL FRONTAL (x = W * 0.25 → u = 0.25 voltado exatamente para +Z, com proporção física 1:1 sem distorção!)
  const fCx = Math.round(W * 0.25);
  const fWidth = Math.min(448, Math.round(W * 0.25));
  const fLeft = Math.round(fCx - fWidth / 2);
  const fRight = fLeft + fWidth;

  drawExodoHexLogo(ctx, fCx - 118, 92, 54);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  drawTextFit(ctx, 'êxodo', fCx - 48, 84, 240, 66, '800');
  ctx.fillStyle = '#E2E8F0';
  drawTextFit(ctx, 'científica', fCx - 44, 128, 240, 38, '400');

  ctx.fillStyle = '#000000';
  ctx.textAlign = 'left';
  drawTextFit(ctx, `CÓD: ${sheet.catalogCode}`, fLeft, 204, fWidth * 0.58, 24, '700');
  ctx.textAlign = 'right';
  drawTextFit(ctx, sheet.volumeLabel, fRight, 204, fWidth * 0.38, 24, '700');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#000000';
  drawTextFit(ctx, `CAS:[${sheet.casNumber}]`, fCx, 264, fWidth, 30, '800', 'ui-monospace, Consolas, monospace');

  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#000000';
  ctx.fillStyle = '#000000';
  drawTextFit(ctx, sheet.chemicalNameLine1, fCx, 322, fWidth, 36, '900', '"Segoe UI", system-ui, sans-serif', { stroke: true });
  ctx.fillStyle = '#0F172A';
  drawTextFit(ctx, sheet.chemicalNameLine2, fCx, 364, fWidth, 24, '800');

  ctx.textAlign = 'left';
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#000000';
  ctx.fillStyle = '#000000';
  drawTextFit(ctx, sheet.formulaDisplay, fLeft, 454, fWidth * 0.52, 40, '800', 'ui-monospace, Consolas, monospace', { stroke: true });
  ctx.textAlign = 'right';
  drawTextFit(ctx, sheet.molarMassLabel, fRight, 452, fWidth * 0.44, 24, '800');

  const diamondStep = Math.min(86, Math.floor((fWidth - 16) / 5));
  const diamondHalf = Math.min(31, Math.floor(diamondStep * 0.36));
  const diamondY = 584;
  const diamondStartX = fCx - diamondStep * 2;
  for (let i = 0; i < 5; i++) {
    drawGhsDiamond(ctx, diamondStartX + i * diamondStep, diamondY, diamondHalf, sheet.ghsPictograms[i]);
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawTextFit(ctx, 'www.exodocientifica.com.br', fCx, H - 36, fWidth, 25, '600');

  // VERSO TÉCNICO COMPLETO (x = W * 0.75 → u = 0.75, 1:1 sem distorção!)
  const bCx = Math.round(W * 0.75);
  const bWidth = Math.min(680, Math.round(W * 0.36));
  const bLeft = Math.round(bCx - bWidth / 2);
  const bRight = bLeft + bWidth;

  // COLUNA LATERAL DIREITA DE PRECAUÇÕES (centralizada no vão entre painel frontal e verso!)
  const gapR = bLeft - fRight;
  if (gapR > 160) {
    const pW = Math.min(290, gapR - 44);
    const pLeft = Math.round(fRight + (gapR - pW) * 0.5);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pLeft - 14, 178); ctx.lineTo(pLeft - 14, H - 96);
    ctx.moveTo(pLeft + pW + 14, 178); ctx.lineTo(pLeft + pW + 14, H - 96);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#1E293B';
    [
      'PRECAUÇÕES DE MANUSEIO:', 'Usar EPI: óculos, luvas', 'e avental de laboratório.',
      'Manipular em capela de', 'exaustão química.', 'Manter o frasco fechado',
      'em local seco e fresco.', 'USO ANALÍTICO E DIDÁTICO.',
    ].forEach((line, idx) => drawTextFit(ctx, line, pLeft, 224 + idx * 36, pW, 18, idx === 0 ? '800' : '600'));
  }

  // COLUNA LATERAL ESQUERDA DE TRANSPORTE / ARMAZENAMENTO (equilibra frascos largos sem áreas vazias!)
  if (fLeft > 220) {
    const lW = Math.min(240, fLeft - 56);
    const lLeft = Math.round((fLeft - lW) * 0.5);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(lLeft, 194, lW, 44);
    ctx.fillStyle = NAVY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawTextFit(ctx, 'ARMAZENAMENTO', lLeft + lW / 2, 216, lW - 14, 17, '800');
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#1E293B';
    ctx.textAlign = 'left';
    [
      'Temperatura: 15 a 30 °C',
      'Proteger da luz direta',
      'e umidade excessiva.',
      `Lote: ${sheet.batchCode}`,
      `Validade: ${sheet.expDate}`,
      `ONU: ${sheet.unNumber}`,
    ].forEach((ln, idx) => drawTextFit(ctx, ln, lLeft + 6, 276 + idx * 36, lW - 12, 17, idx >= 3 ? '700' : '600'));
  }

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  drawTextFit(ctx, 'ÊXODO CIENTÍFICA QUÍMICA FINA INDÚSTRIA E COMÉRCIO LTDA', bLeft, 44, bWidth, 23, '700');
  ctx.fillStyle = '#E2E8F0';
  drawTextFit(ctx, 'END. ESTRADA MUNICIPAL MINEKO ITO, 2300 · SUMARÉ/SP', bLeft, 82, bWidth, 20, '500');
  drawTextFit(ctx, 'CNPJ: 10.399.413/0001-44   IE: 671.340.139.119', bLeft, 122, bWidth, 20, '500');

  ctx.fillStyle = '#000000';
  drawTextFit(ctx, `LOTE: ${sheet.batchCode}`, bLeft, 206, bWidth * 0.45, 24, '800', 'ui-monospace, Consolas, monospace');
  drawTextFit(ctx, `FAB:  ${sheet.mfgDate}`, bLeft, 238, bWidth * 0.45, 24, '800', 'ui-monospace, Consolas, monospace');
  drawTextFit(ctx, `VAL:  ${sheet.expDate}`, bLeft, 270, bWidth * 0.45, 24, '800', 'ui-monospace, Consolas, monospace');
  ctx.textAlign = 'right';
  drawTextFit(ctx, `COD: ${sheet.catalogCode}`, bRight, 206, bWidth * 0.48, 22, '800');
  drawTextFit(ctx, sheet.chemicalNameLine1, bRight, 246, bWidth * 0.5, 24, '900');
  drawTextFit(ctx, `${sheet.formulaDisplay} · ${sheet.gradeLabel}`, bRight, 278, bWidth * 0.5, 22, '800', 'ui-monospace, Consolas, monospace');

  ctx.textAlign = 'left';
  drawTextFit(ctx, 'Especificações Analíticas', bLeft, 318, bWidth, 22, '800');
  sheet.specifications.slice(0, 6).forEach((row, idx) => {
    const ry = 352 + idx * 32;
    ctx.fillStyle = '#0F172A';
    drawTextFit(ctx, row.label, bLeft, ry, bWidth * 0.52, 18, '700', 'ui-monospace, Consolas, monospace');
    ctx.fillStyle = '#000000';
    drawTextFit(ctx, row.value, bLeft + Math.round(bWidth * 0.54), ry, bWidth * 0.44, 18, '700', 'ui-monospace, Consolas, monospace');
  });

  ctx.fillStyle = '#000000';
  drawTextFit(ctx, `Nº RISCO: ${sheet.riskNumber}`, bLeft, 588, bWidth * 0.48, 22, '800');
  drawTextFit(ctx, `CLASSE: ${sheet.hazardClass}`, bLeft, 616, bWidth * 0.48, 22, '800');
  drawTextFit(ctx, `GRUPO EMB.: ${sheet.packingGroup}`, bLeft, 644, bWidth * 0.48, 22, '800');
  drawTextFit(ctx, `Nº ONU: ${sheet.unNumber}`, bLeft + Math.round(bWidth * 0.5), 588, bWidth * 0.34, 22, '800');
  if (sheet.ghsPictograms[0]) drawGhsDiamond(ctx, bRight - 46, 612, 28, sheet.ghsPictograms[0]);

  ctx.fillStyle = '#FFFFFF';
  drawTextFit(ctx, `Químico Responsável:  ${sheet.responsibleChemist}`, bLeft, H - 28, bWidth, 19, '600');
}

function drawDinamicaWrapLabel(ctx, sheet, W = 2048, H = 768) {
  const GREEN = '#0E5A30', DARK_GREEN = '#0A4624';
  ctx.fillStyle = '#F2F4F7';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(0, 0, W, 6);
  ctx.fillRect(0, H - 6, W, 6);

  // PAINEL FRONTAL (x = W * 0.25 → u = 0.25, 1:1 sem esticamento!)
  const fCx = Math.round(W * 0.25);
  const fWidth = Math.min(448, Math.round(W * 0.25));
  const fLeft = Math.round(fCx - fWidth / 2);
  const fRight = fLeft + fWidth;

  ctx.fillStyle = GREEN;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  drawTextFit(ctx, 'Dinâmica', fCx - 8, 130, fWidth - 36, 92, '900');
  ctx.font = '800 26px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('®', fRight - 10, 128);
  drawTextFit(ctx, 'Química Contemporânea Ltda.', fCx, 174, fWidth, 26, '700');

  ctx.fillStyle = DARK_GREEN;
  ctx.fillRect(fLeft - 10, 196, fWidth + 20, 48);
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  drawTextFit(ctx, 'SOLUÇÕES & REAGENTES', fCx, 220, fWidth - 16, 26, 'italic 800');

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#000000';
  drawTextFit(ctx, `CAS [${sheet.casNumber}]`, fCx, 304, fWidth, 30, '900', 'ui-monospace, Consolas, monospace');

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#000000';
  ctx.fillStyle = '#000000';
  drawTextFit(ctx, sheet.chemicalNameLine1, fCx, 370, fWidth, 36, '900', '"Segoe UI", system-ui, sans-serif', { stroke: true });
  ctx.fillStyle = '#0F172A';
  drawTextFit(ctx, sheet.chemicalNameLine2, fCx, 412, fWidth, 24, '800');

  ctx.textAlign = 'left';
  ctx.lineWidth = 2.0;
  ctx.strokeStyle = '#000000';
  ctx.fillStyle = '#000000';
  drawTextFit(ctx, sheet.formulaDisplay, fLeft, 502, fWidth * 0.56, 46, '900', 'ui-monospace, Consolas, monospace', { stroke: true });
  ctx.textAlign = 'right';
  drawTextFit(ctx, sheet.molarMassLabel, fRight, 498, fWidth * 0.42, 26, '900');

  ctx.textAlign = 'left';
  ctx.fillStyle = GREEN;
  drawTextFit(ctx, 'Conteúdo', fLeft + 6, 668, 150, 30, '700');
  ctx.fillStyle = '#000000';
  drawTextFit(ctx, sheet.volumeLabel, fLeft + 162, 668, 150, 34, '900');
  drawNfpaDiamond(ctx, fRight - 56, 636, 28, sheet.nfpa);

  // VERSO TÉCNICO (x = W * 0.75 → u = 0.75)
  const bCx = Math.round(W * 0.75);
  const bWidth = Math.min(680, Math.round(W * 0.36));
  const bLeft = Math.round(bCx - bWidth / 2);
  const bRight = bLeft + bWidth;

  // FAIXA LATERAL DIREITA LARANJA (LIMITES MÁXIMOS) centralizada no vão [fRight .. bLeft]
  const gapR = bLeft - fRight;
  if (gapR > 190) {
    const limW = Math.min(280, gapR - 40);
    const limX = Math.round(fRight + (gapR - limW) * 0.5);
    ctx.fillStyle = '#C2410C';
    ctx.fillRect(limX, 58, limW, 82);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawTextFit(ctx, 'LIMITES MÁXIMOS', limX + limW / 2, 99, limW - 18, 22, '800');
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    sheet.specifications.slice(0, 5).forEach((row, idx) => {
      ctx.fillStyle = '#334155';
      drawTextFit(ctx, row.label, limX + 8, 198 + idx * 58, limW - 16, 18, '600', 'ui-monospace, Consolas, monospace');
      ctx.fillStyle = '#0F172A';
      drawTextFit(ctx, row.value, limX + 8, 224 + idx * 58, limW - 16, 18, '700', 'ui-monospace, Consolas, monospace');
    });
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(limX + 8, 536, limW - 16, 2);
    ctx.fillStyle = '#0F172A';
    drawTextFit(ctx, `LOTE: ${sheet.batchCode}`, limX + 8, 574, limW - 16, 19, '700', 'ui-monospace, Consolas, monospace');
    drawTextFit(ctx, `FAB:  ${sheet.mfgDate}`, limX + 8, 608, limW - 16, 19, '700', 'ui-monospace, Consolas, monospace');
    drawTextFit(ctx, `VAL:  ${sheet.expDate}`, limX + 8, 642, limW - 16, 19, '700', 'ui-monospace, Consolas, monospace');
  }

  // FAIXA LATERAL ESQUERDA VERDE (SEGURANÇA) centralizada em [12 .. fLeft - 16]
  if (fLeft > 150) {
    const segW = Math.min(200, fLeft - 36);
    const segX = Math.round((fLeft - segW) * 0.5);
    ctx.fillStyle = '#E6F4EC'; ctx.fillRect(segX, 60, segW, 648);
    ctx.fillStyle = GREEN; ctx.fillRect(segX, 60, segW, 64);
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawTextFit(ctx, 'SEGURANÇA', segX + segW / 2, 92, segW - 14, 20, '800');
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#14532D';
    ['Manter frasco', 'bem fechado', 'em local seco.', 'Uso técnico e', 'laboratorial.', 'Proibido a', '< 18 anos.'].forEach((ln, idx) => {
      drawTextFit(ctx, ln, segX + segW / 2, 180 + idx * 44, segW - 16, 18, '600');
    });
  }

  ctx.fillStyle = DARK_GREEN;
  ctx.fillRect(bLeft - 14, 42, bWidth + 28, 120);
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left';
  drawTextFit(ctx, 'DINÂMICA QUÍMICA CONTEMPORÂNEA LTDA.', bLeft, 82, bWidth, 25, '800');
  ctx.fillStyle = '#DCFCE7';
  drawTextFit(ctx, 'RUA CRISOLITA, 145 · INDAIATUBA/SP · CNPJ 68.210.657/0001-17', bLeft, 128, bWidth, 19, '500');

  ctx.fillStyle = '#0F172A';
  drawTextFit(ctx, `LOTE: ${sheet.batchCode}`, bLeft, 206, bWidth * 0.44, 23, '800', 'ui-monospace, Consolas, monospace');
  drawTextFit(ctx, `FAB:  ${sheet.mfgDate}`, bLeft, 238, bWidth * 0.44, 23, '800', 'ui-monospace, Consolas, monospace');
  drawTextFit(ctx, `VAL:  ${sheet.expDate}`, bLeft, 270, bWidth * 0.44, 23, '800', 'ui-monospace, Consolas, monospace');
  ctx.textAlign = 'right';
  drawTextFit(ctx, `COD: ${sheet.catalogCode}`, bRight, 206, bWidth * 0.52, 21, '700');
  drawTextFit(ctx, sheet.chemicalNameLine1, bRight, 238, bWidth * 0.52, 22, '800');
  drawTextFit(ctx, `${sheet.formulaDisplay} · ${sheet.molarMassLabel}`, bRight, 270, bWidth * 0.52, 21, '800', 'ui-monospace, Consolas, monospace');

  ctx.textAlign = 'left'; ctx.fillStyle = GREEN;
  drawTextFit(ctx, 'Especificações Analíticas (P.A. - ACS)', bLeft, 318, bWidth, 23, '800');
  sheet.specifications.slice(0, 6).forEach((row, idx) => {
    const ry = 354 + idx * 33;
    ctx.fillStyle = '#334155';
    drawTextFit(ctx, row.label, bLeft, ry, bWidth * 0.52, 19, '600', 'ui-monospace, Consolas, monospace');
    ctx.fillStyle = '#0F172A';
    drawTextFit(ctx, row.value, bLeft + Math.round(bWidth * 0.54), ry, bWidth * 0.44, 19, '600', 'ui-monospace, Consolas, monospace');
  });
  ctx.fillStyle = '#0F172A';
  drawTextFit(ctx, `Nº ONU: ${sheet.unNumber}   ·   CLASSE: ${sheet.hazardClass}`, bLeft, 594, bWidth, 22, '800');
  drawTextFit(ctx, `Nº RISCO: ${sheet.riskNumber}   ·   G.E.: ${sheet.packingGroup}`, bLeft, 626, bWidth, 22, '800');
  ctx.fillStyle = GREEN; ctx.fillRect(bLeft, 656, bWidth, 3);
  ctx.fillStyle = '#1E293B';
  drawTextFit(ctx, `Químico Responsável:  ${sheet.responsibleChemist}`, bLeft, 694, bWidth, 20, '600');
}

/** Gera textura 360° comercial (Êxodo Científica ou Dinâmica Química) ajustada à proporção real (1:1) do cilindro! */
function texturaRotuloQuimico(opts = {}, aspect = 2048 / 768) {
  const sheet = inferirFichaReagente(opts);
  const aspQ = Math.round(Math.max(2.0, Math.min(4.4, aspect)) * 25) / 25;
  const key = `${sheet.brand}|${sheet.chemicalNameLine1}|${sheet.chemicalNameLine2}|${sheet.formulaDisplay}|${sheet.volumeLabel}|${aspQ}`;
  if (cacheRotulos.has(key)) return cacheRotulos.get(key);
  const H = 768;
  const W = Math.round(H * aspQ), nitidez = nitidezRotulo();
  const c = document.createElement('canvas');
  c.width = Math.round(W * nitidez);
  c.height = Math.round(H * nitidez);
  const ctx = c.getContext('2d');
  ctx.scale(c.width / W, c.height / H);
  if (sheet.brand === 'exodo') drawExodoWrapLabel(ctx, sheet, W, H);
  else drawDinamicaWrapLabel(ctx, sheet, W, H);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cacheRotulos.set(key, tex);
  return tex;
}

/** Gera rótulo frontal paisagem 1:1 (sem esticamento!) dedicado à Bombona Industrial 20 L. */
function texturaRotuloBombona(opts = {}, aspect = 0.21 / 0.145) {
  const sheet = inferirFichaReagente({ ...opts, marca: 'exodo' });
  const key = `bombona|${sheet.chemicalNameLine1}|${sheet.chemicalNameLine2}|${sheet.formulaDisplay}|${sheet.volumeLabel}|${aspect.toFixed(2)}`;
  if (cacheRotulos.has(key)) return cacheRotulos.get(key);
  const W = 1024;
  const H = Math.round(W / aspect);
  const NAVY = '#13264F', nitidez = nitidezRotulo();
  const c = document.createElement('canvas');
  c.width = Math.round(W * nitidez);
  c.height = Math.round(H * nitidez);
  const ctx = c.getContext('2d');
  ctx.scale(c.width / W, c.height / H);

  ctx.fillStyle = '#F4F6F9';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, W, 122);
  ctx.fillRect(0, H - 56, W, 56);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, W - 6, H - 6);

  // Cabeçalho Êxodo + selo 20 L
  drawExodoHexLogo(ctx, 76, 61, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  drawTextFit(ctx, 'êxodo', 136, 58, 220, 52, '800');
  ctx.fillStyle = '#DBEAFE';
  drawTextFit(ctx, 'científica · linha industrial', 138, 98, 360, 26, '500');
  ctx.fillStyle = '#1E40AF';
  ctx.fillRect(W - 210, 24, 174, 72);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawTextFit(ctx, sheet.volumeLabel, W - 123, 60, 154, 42, '900');

  // Coluna principal esquerda (Nome, Fórmula, CAS e 5 losangos GHS 1:1!)
  const lX = 36, lW = 588;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#334155';
  drawTextFit(ctx, `CÓD: ${sheet.catalogCode}   ·   CAS: [${sheet.casNumber}]`, lX, 172, lW, 24, '700', 'ui-monospace, Consolas, monospace');

  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.4;
  drawTextFit(ctx, sheet.chemicalNameLine1, lX, 242, lW, 48, '900', '"Segoe UI", system-ui, sans-serif', { stroke: true });
  ctx.fillStyle = '#0F766E';
  drawTextFit(ctx, sheet.chemicalNameLine2, lX, 286, lW, 26, '800');

  ctx.fillStyle = '#000000';
  drawTextFit(ctx, sheet.formulaDisplay, lX, 368, 310, 48, '900', 'ui-monospace, Consolas, monospace');
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E293B';
  drawTextFit(ctx, sheet.molarMassLabel, lX + lW, 366, 250, 28, '800');

  // Divisória horizontal + 5 losangos GHS perfeitamente quadrados (1:1!)
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(lX, 404, lW, 3);
  const stepD = 112;
  for (let i = 0; i < 5; i++) {
    drawGhsDiamond(ctx, lX + 58 + i * stepD, 518, 38, sheet.ghsPictograms[i]);
  }

  // Painel técnico direito (NFPA 704 + Transporte + Lote)
  const rX = 656, rW = W - rX - 34;
  ctx.fillStyle = '#E8EEF5';
  ctx.fillRect(rX, 146, rW, H - 226);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.strokeRect(rX, 146, rW, H - 226);

  drawNfpaDiamond(ctx, rX + rW / 2, 248, 34, sheet.nfpa);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  [
    `ONU: ${sheet.unNumber}`,
    `CLASSE: ${sheet.hazardClass}`,
    `RISCO: ${sheet.riskNumber}  ·  G.E.: ${sheet.packingGroup}`,
    `LOTE: ${sheet.batchCode}`,
    `FAB: ${sheet.mfgDate}  ·  VAL: ${sheet.expDate}`,
  ].forEach((ln, idx) => drawTextFit(ctx, ln, rX + 18, 384 + idx * 42, rW - 36, 21, idx < 3 ? '800' : '700', 'ui-monospace, Consolas, monospace'));

  // Rodapé
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawTextFit(ctx, 'www.exodocientifica.com.br  ·  MANTER EM LOCAL FRESCO E VENTILADO', W / 2, H - 28, W - 48, 22, '600');

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cacheRotulos.set(key, tex);
  return tex;
}

/** Textura do lacre termoencolhível branco/marinho impresso na tampa Êxodo Científica (proporção 3:1 exata da tampa!). */
function texturaLacreExodo() {
  if (texLacreExodoCache) return texLacreExodoCache;
  const c = document.createElement('canvas');
  c.width = 1536;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#F7F8FA';
  ctx.fillRect(0, 0, 1536, 512);
  const seam = ctx.createLinearGradient(0, 224, 0, 264);
  seam.addColorStop(0, 'rgba(15, 23, 42, 0.0)');
  seam.addColorStop(0.5, 'rgba(15, 23, 42, 0.16)');
  seam.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
  ctx.fillStyle = seam;
  ctx.fillRect(0, 224, 1536, 40);
  const drawCapHex = (cx, cy, radius) => {
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 6; i++) {
      const a0 = -Math.PI / 2 + (i * Math.PI) / 3;
      const a1 = a0 + Math.PI / 3;
      const inner = radius * 0.48;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      ctx.lineTo(Math.cos(a0) * radius, Math.sin(a0) * radius);
      ctx.lineTo(Math.cos(a1) * radius, Math.sin(a1) * radius);
      ctx.lineTo(Math.cos(a1) * inner, Math.sin(a1) * inner);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#0E245E' : '#16357E';
      ctx.fill();
      ctx.strokeStyle = '#F7F8FA';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();
  };
  const step = 1536 / 3;
  for (let i = 0; i < 3; i++) {
    const bx = i * step + 106;
    for (const row of [{ hexY: 120, titleY: 118, subY: 176 }, { hexY: 376, titleY: 374, subY: 432 }]) {
      drawCapHex(bx, row.hexY, 64);
      ctx.fillStyle = '#0E245E';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = '800 72px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('êxodo', bx + 78, row.titleY);
      ctx.font = '500 38px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('científica', bx + 82, row.subY);
    }
  }
  texLacreExodoCache = new THREE.CanvasTexture(c);
  texLacreExodoCache.colorSpace = THREE.SRGBColorSpace;
  texLacreExodoCache.anisotropy = 8;
  texLacreExodoCache.wrapS = THREE.RepeatWrapping;
  return texLacreExodoCache;
}

/** Rótulo cilíndrico envolvente 360° com proporção 1:1 exata (frente u=0.25 voltada para +Z, verso técnico em -Z). */
function envoltorioRotulo({ raio, altura, y, segmentos, opts }) {
  // Frente do atlas permanece em u=.25, mas o papel copia as facetas reais.
  const geo=geometriaEtiquetaCurva({perfil:[[raio,-altura/2],[raio,altura/2]],
    yMin:-altura/2,yMax:altura/2,segmentos,angulo:TAU,centro:Math.PI/2,
    folga:Math.min(.00048,raio*.0062)});
  const aspect=geo.userData.etiquetaCurva.largura/Math.max(1e-4,altura);
  const tex = texturaRotuloQuimico(opts, aspect);
  tex.anisotropy=8;
  const mat = new THREE.MeshStandardMaterial({
    color: 0xe6e8ec,
    map: tex,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.07,
    roughness: 0.84,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const m = new THREE.Mesh(geo, mat);
  m.name='Rótulo de '+opts.nome+' aderido ao corpo';
  m.position.y = y;
  m.castShadow = false;
  m.userData.rotuloCurvo=true;
  m.userData.ignorarRaio=true;
  return m;
}

/** Textura de estêncil kraft para sacos de insumos (proporção 1,78:1 exata do arco frontal do saco!). */
function texturaSacoStencil(nome) {
  const W = 712, H = 400;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d4b888';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#5c3c1e';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.fillStyle = '#6b3e1b';
  ctx.fillRect(30, 32, W - 60, 68);
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawTextFit(ctx, 'INSUMO INDUSTRIAL', W / 2, 66, W - 96, 38, '900');
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#3b2210';
  drawTextFit(ctx, nome.toUpperCase(), W / 2, 192, W - 92, 52, '900');
  ctx.fillStyle = '#5c3a1e';
  drawTextFit(ctx, 'PESO LÍQ. 25,0 kg', W / 2, 268, W - 100, 34, '700', 'ui-monospace, Consolas, monospace');
  drawTextFit(ctx, 'GRAU ALIMENTÍCIO · LOTE SELECIONADO', W / 2, 336, W - 92, 24, '600');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 6;
  return tex;
}

// ============================================================================
// 1. REAGENTES SÓLIDOS (frascos HDPE Dinâmica / vidro âmbar Êxodo + saco gordo + botânicos/lúpulos)
// ============================================================================

/** Frasco boca larga de reagente sólido (vidro âmbar Êxodo com recartilha na base OU HDPE branco Dinâmica Química)
 *  com rótulo comercial 360°, tampa estriada + anel lacre e cama cristalina/granular 3D instanciada. */
export function frascoReagenteSolido({
  nome = 'Ácido cítrico',
  formula = 'C₆H₈O₇',
  sub = 'REAGENTE SÓLIDO · P.A.',
  faixa = '#d97706',
  perigo = '!',
  corSolido = 0xf4f7fb,
  tipoSolido = 'cristal', // 'cristal' | 'po' | 'granulo' | 'carvao' | 'levedura'
  ambar = false,
  plastico = false,
  marca = null,
  escala = 1,
  aberto = false,
  comEspatula = false,
  nivel = 0.65,
} = {}) {
  const g = grupo(`Sólido: ${nome}`);
  const s = escala;
  const r = 0.058 * s, h = 0.138 * s;
  const usaHdpe = plastico || (!ambar && (tipoSolido === 'po' || tipoSolido === 'cristal') && marca !== 'exodo');
  const brandFinal = marca || (usaHdpe ? 'dinamica' : 'exodo');

  if (usaHdpe) {
    // Frasco HDPE boca larga branco acetinado (perfil Dinâmica Química Contemporânea da marcha-cations-3d!)
    const perfilHdpe = [
      [0, 0],
      [r * 0.86, 0],
      [r * 0.97, 0.005 * s],
      [r, 0.014 * s],
      [r, h * 0.96],
      [r * 0.97, h * 1.03],
      [r * 0.86, h * 1.09],
      [r * 0.68, h * 1.15],
      [r * 0.68, h * 1.32],
      [r * 0.71, h * 1.34],
    ];
    const matHdpe = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.42, metalness: 0.02 });
    const corpoH = new THREE.Mesh(new THREE.LatheGeometry(perfilHdpe.map(([rr, yy]) => new THREE.Vector2(rr, yy)), 36), matHdpe);
    corpoH.castShadow = true;
    corpoH.receiveShadow = true;
    g.add(corpoH);
  } else {
    // Frasco vidro âmbar/claro boca larga Êxodo com calcanhar arredondado e 24 gomos recartilhados na base!
    const matFrasco = ambar ? 'vidroAmbar' : 'vidro';
    const perfilS = [
      [0, 0.002 * s],
      [r * 0.84, 0.002 * s],
      [r * 0.96, 0.007 * s],
      [r, 0.016 * s],
      [r, h],
      [r * 0.94, h + 0.011 * s],
      [r * 0.7, h + 0.026 * s],
      [r * 0.7, h + 0.05 * s],
      [r * 0.74, h + 0.052 * s],
    ];
    g.add(torno(perfilS, matFrasco, null, 36));
    const corHeel = ambar ? 0x1b0d03 : 0xcbd5e1;
    for (let d = 0; d < 24; d++) {
      const ang = (d / 24) * TAU;
      const bead = esfera(0.0018 * s, ambar ? 'vidroAmbar' : 'vidro', corHeel);
      bead.position.set(Math.cos(ang) * r * 0.95, 0.008 * s, Math.sin(ang) * r * 0.95);
      g.add(bead);
    }
  }

  // Tampa rosqueada estriada + anel de lacre inferior anti-violação (verde Dinâmica ou grafite/marinho Êxodo!)
  const corTampa = usaHdpe ? 0x0e5a30 : (ambar ? 0x13264f : 0x1e293b);
  const tampaG = new THREE.Group();
  const rT = r * 0.76;
  const tampa = malha(new THREE.CylinderGeometry(rT, rT, 0.026 * s, 26), 'plasticoEscuro', corTampa);
  tampaG.add(tampa);
  const anelLacre = malha(new THREE.TorusGeometry(rT * 1.01, 0.0026 * s, 6, 26), 'plasticoEscuro', corTampa);
  anelLacre.rotation.x = Math.PI / 2;
  anelLacre.position.y = -0.014 * s;
  tampaG.add(anelLacre);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU;
    const nerv = caixa(0.002 * s, 0.023 * s, 0.0026 * s, 'plasticoEscuro', corTampa);
    nerv.position.set(Math.cos(a) * rT, 0, Math.sin(a) * rT);
    nerv.rotation.y = -a;
    tampaG.add(nerv);
  }
  if (aberto) {
    tampaG.position.set(r * 1.92, 0.015 * s, 0.02 * s);
    tampaG.rotation.x = Math.PI;
  } else {
    tampaG.position.y = h + 0.052 * s;
  }
  g.add(tampaG);

  // Rótulo comercial 360° (proporção física 1:1 sem distorção!)
  g.add(envoltorioRotulo({
    raio: r,
    altura: h * 0.74,
    y: h * 0.51, segmentos:36,
    opts: { nome, formula, sub, faixa, perigo, plastico: usaHdpe, marca: brandFinal, solido: true },
  }));

  // Massa interna do sólido + camada superficial de cristais/grânulos 3D instanciados (visível pelo topo se aberto ou pelo vidro!)
  const chaveSol = tipoSolido === 'cristal' ? 'cristal' : tipoSolido === 'carvao' ? 'carvao' : tipoSolido === 'levedura' ? 'levedura' : 'poBranco';
  const hSol = Math.max(0.015 * s, h * nivel * 0.86);
  const baseSol = malha(new THREE.CylinderGeometry(r * 0.9, r * 0.9, hSol, 22), chaveSol, corSolido);
  baseSol.position.y = 0.009 * s + hSol / 2;
  g.add(baseSol);

  const qtd = tipoSolido === 'po' ? 95 : 140;
  const tamG = (tipoSolido === 'carvao' ? 0.0072 : tipoSolido === 'cristal' ? 0.0056 : tipoSolido === 'levedura' ? 0.0048 : 0.0038) * s;
  const geoG = tipoSolido === 'cristal' ? new THREE.OctahedronGeometry(tamG, 0) : new THREE.DodecahedronGeometry(tamG, 0);
  const inst = new THREE.InstancedMesh(geoG, material(chaveSol, undefined, corSolido), qtd);
  inst.userData.matKey = chaveSol;
  inst.userData.cor = corSolido;
  for (let i = 0; i < qtd; i++) {
    const a = i * 2.39996;
    const rad = Math.sqrt((i + 0.5) / qtd) * r * 0.84;
    const monte = Math.max(0, 1 - (rad / (r * 0.88)) ** 2) * 0.014 * s;
    const y = 0.009 * s + hSol + monte + ((i % 5) - 2) * 0.0012 * s;
    OBJ.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    OBJ.rotation.set(i * 1.1, i * 0.7, i * 0.5);
    const sc = 0.7 + ((i * 29) % 10) * 0.06;
    OBJ.scale.set(sc, sc * (tipoSolido === 'levedura' ? 1.5 : 0.85), sc);
    OBJ.updateMatrix();
    inst.setMatrixAt(i, OBJ.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  g.add(inst);

  if (comEspatula) {
    const esp = espatula({ escala: s });
    esp.position.set(r * 1.65, 0, -0.05 * s);
    esp.rotation.y = 0.5;
    g.add(esp);
    const porcao = esfera(0.011 * s, chaveSol, corSolido);
    porcao.scale.set(1.2, 0.55, 0.9);
    porcao.position.set(r * 1.65 + 0.072 * s, 0.012 * s, -0.09 * s);
    g.add(porcao);
  }
  return g;
}

/** Saco de insumo sólido industrial ENCORPADO/GORDO (25 kg de Malte Pilsen ou Açúcar Cristal) com orelhas costuradas,
 *  amarração dupla em sisal, estêncil frontal e boca transbordando grãos esculpidos. */
export function sacoInsumo({ nome = 'Malte Pilsen', corSaco = 0xc9a87a, corGrao = 0xdfb964, aberto = true, escala = 1 } = {}) {
  const g = grupo(`Saco: ${nome}`);
  const s = escala;
  // Perfil bem gordo/bojudo (barriga cheia r = 0.37*s assentada pesadamente no piso!)
  const perfil = [
    [0, 0],
    [0.27 * s, 0],
    [0.355 * s, 0.07 * s],
    [0.385 * s, 0.19 * s],
    [0.37 * s, 0.33 * s],
    [0.32 * s, 0.45 * s],
    [0.215 * s, 0.55 * s],
    [0.19 * s, 0.6 * s],
    [0.235 * s, 0.67 * s],
  ];
  const boca = aberto
    ? [[.224*s,.682*s],[.208*s,.668*s],[.187*s,.609*s],[.16*s,.582*s],[0,.568*s]]
    : [[.219*s,.682*s],[.171*s,.689*s],[.081*s,.681*s],[0,.679*s]];
  const saco = torno([...perfil,...boca], 'papel', corSaco, 30);
  saco.material = new THREE.MeshStandardMaterial({color:corSaco,map:tramaEmbalagem('juta'),roughness:.95});
  delete saco.userData.matKey;
  saco.scale.set(1.12, 1, 0.94);
  g.add(saco);

  // "Orelhas" inferiores costuradas características de sacos pesados de 25 kg
  for (const sx of [-1, 1]) {
    const orelha = esfera(0.085 * s, 'papel', corSaco);
    orelha.scale.set(1.25, 0.49, 0.68);
    orelha.position.set(sx * 0.36 * s, 0.086 * s, 0);
    orelha.rotation.z = sx * -0.30;
    g.add(orelha);
  }
  // Rótulo estêncil impresso na barriga frontal do saco
  const rotSaco = new THREE.Mesh(
    geometriaEtiquetaCurva({perfil,yMin:.125*s,yMax:.375*s,segmentos:30,
      angulo:1.04,escalaX:saco.scale.x,escalaZ:saco.scale.z,folga:.00040*s}),
    new THREE.MeshStandardMaterial({ map: texturaSacoStencil(nome), roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1 }),
  );
  rotSaco.name='Estêncil que acompanha a barriga do saco';
  rotSaco.userData.rotuloCurvo=true;
  rotSaco.userData.ignorarRaio=true;
  g.add(rotSaco);

  // Amarração dupla de corda sisal trançada + pontas do nó na frente do gargalo
  for (const yc of [0.578 * s, 0.598 * s]) {
    const corda = malha(new THREE.TorusGeometry(0.205 * s, 0.013 * s, 8, 26), 'madeira', 0x9b7238);
    corda.rotation.x = Math.PI / 2;
    corda.scale.set(1.12, 0.94, 1);
    corda.position.y = yc;
    g.add(corda);
  }
  const noSisal = esfera(0.028 * s, 'madeira', 0x8a642e);
  noSisal.position.set(0, 0.588 * s, 0.205 * s);
  g.add(noSisal);

  if (aberto) {
    const monte = esfera(0.21 * s, 'palha', corGrao);
    monte.scale.set(1.08, 0.48, 0.9);
    monte.position.y = 0.625 * s;
    g.add(monte);
    // 85 grãos alongados de cevada / cristais de açúcar sobre o monte transbordante
    const cristal=/açúcar|acucar|dextrose/iu.test(nome);
    const geoK=cristal?new THREE.IcosahedronGeometry(.0093*s,0):new THREE.SphereGeometry(.013*s,7,5);
    geoK.scale(cristal?1.18:1.55,cristal?.82:.68,.82);
    const inst = new THREE.InstancedMesh(geoK, material('palha', undefined, corGrao), 85);
    inst.userData.matKey = 'palha';
    inst.userData.cor = corGrao;
    for (let i = 0; i < 85; i++) {
      const a = i * 2.39996;
      const rr = Math.sqrt((i + 0.5) / 85) * 0.195 * s;
      OBJ.position.set(Math.cos(a) * rr * 1.06, 0.65 * s + (1 - (rr / (0.21 * s)) ** 2) * 0.072 * s, Math.sin(a) * rr * 0.88);
      OBJ.rotation.set(i * 0.8, i * 1.3, i * 0.4);
      OBJ.scale.setScalar(0.8 + (i % 4) * 0.12);
      OBJ.updateMatrix();
      inst.setMatrixAt(i, OBJ.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    g.add(inst);
  }
  return g;
}

/** Constrói um cone (estróbilo) realista de lúpulo composto por camadas sobrepostas de brácteas verde-limão e lupulina dourada. */
function criarConeLupulo(s, seed = 0) {
  const cg = new THREE.Group();
  const cores = [0x6ea02c, 0x82b438, 0x5d8d24, 0x93c144];
  // Núcleo dourado de lupulina (visível sutilmente entre as brácteas)
  const miolo = cilindro(0.004 * s, 0.006 * s, 0.022 * s, 'palha', 0xeab308, 6);
  cg.add(miolo);
  // 4 anéis de brácteas foliáceas sobrepostas formando o formato cônico clássico do lúpulo!
  const aneis = [
    { y: -0.011, n: 4, r: 0.0065, sc: 0.85, tilt: 0.42 },
    { y: -0.003, n: 5, r: 0.0085, sc: 1.0, tilt: 0.36 },
    { y: 0.005, n: 5, r: 0.0075, sc: 0.92, tilt: 0.28 },
    { y: 0.012, n: 4, r: 0.0048, sc: 0.72, tilt: 0.18 },
  ];
  aneis.forEach((an, ai) => {
    for (let k = 0; k < an.n; k++) {
      const ang = (k / an.n) * TAU + ai * 0.62 + seed;
      const br = esfera(0.0068 * s * an.sc, 'folha', cores[(k + ai + seed) % cores.length]);
      br.scale.set(0.75, 1.35, 0.28);
      br.position.set(Math.cos(ang) * an.r * s, an.y * s, Math.sin(ang) * an.r * s);
      br.rotation.set(Math.sin(ang) * an.tilt, -ang + Math.PI / 2, -Math.cos(ang) * an.tilt);
      cg.add(br);
    }
  });
  return cg;
}

/** Constrói uma estrela de anis-estrelado (8 carpelos radiais lenhosos + sementes brilhantes). */
function criarAnisEstrelado(s) {
  const ag = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const pet = esfera(0.0065 * s, 'madeira', 0x6b3216);
    pet.scale.set(1.85, 0.52, 0.68);
    pet.position.set(Math.cos(a) * 0.011 * s, 0, Math.sin(a) * 0.011 * s);
    pet.rotation.y = -a;
    ag.add(pet);
    const sem = esfera(0.0026 * s, 'madeira', 0x9c5525);
    sem.position.set(Math.cos(a) * 0.011 * s, 0.0025 * s, Math.sin(a) * 0.011 * s);
    ag.add(sem);
  }
  return ag;
}

/** Tigela de vidro borossilicato sobre base de madeira com botânicos esculpidos (Zimbro + ramos, Coentro estriado,
 *  Lúpulo em cones folhosos + pellets T-90 + folhas, e Especiarias com canela em pau oca, anis-estrelado, cardamomo e laranja). */
export function tigelaBotanicos({ tipo = 'zimbro', escala = 1, nome = null } = {}) {
  const g = grupo(nome || `Botânicos (${tipo})`);
  const s = escala;
  const r = 0.098 * s;

  // Base de madeira torneada com fundo rebaixado (zero Z-fighting com piso/pedestal!) + berço central para a tigela
  const perfilBaseMad = [
    [0, 0.0025 * s],        // Fundo central recuado acima de y=0 -> ZERO glitch com pedestal/bancada!
    [r * 0.62, 0.0025 * s],
    [r * 0.67, 0],          // Anel perimetral firme que assenta no apoio
    [r * 0.76, 0],
    [r * 0.78, 0.005 * s],
    [r * 0.75, 0.01 * s],
    [r * 0.64, 0.01 * s],   // Ressalto externo que abraça a base da tigela
    [r * 0.61, 0.007 * s],  // Fundo do encaixe em y=0.007*s (2,5 mm abaixo da base do vidro!)
    [0, 0.007 * s],
  ];
  g.add(torno(perfilBaseMad, 'madeira', 0x7c5332, 32));

  // Tigela de borossilicato com parede dupla fechada assentada em y=0.0095*s (+2,5 mm acima do piso de madeira -> ZERO Z-fighting!)
  const perfil = [
    [0, 0.0095 * s],
    [r * 0.57, 0.0095 * s],
    [r * 0.84, 0.024 * s],
    [r * 0.98, 0.048 * s],
    [r, 0.066 * s],
    [r * 0.935, 0.066 * s],
    [r * 0.905, 0.048 * s],
    [r * 0.78, 0.028 * s],
    [r * 0.56, 0.0175 * s],
    [0, 0.0175 * s],
  ];
  g.add(torno(perfil, 'vidro', null, 34));
  const bordaT = malha(new THREE.TorusGeometry(r * 0.968, 0.0032 * s, 8, 34), 'vidro');
  bordaT.rotation.x = Math.PI / 2;
  bordaT.position.y = 0.066 * s;
  g.add(bordaT);

  if (tipo === 'lupulo') {
    // Leito de pellets T-90 verde-oliva ESTRITAMENTE dentro da parede interna (y=0.019..0.036*s, r=0.53..0.74*r) + 12 cones + 2 folhas!
    const leitoP = cilindro(r * 0.74, r * 0.53, 0.017 * s, 'folha', 0x4b6b22, 24);
    leitoP.position.y = 0.0275 * s;
    g.add(leitoP);
    const nPel = 46;
    const instP = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004 * s, 0.004 * s, 0.016 * s, 7), material('folha', undefined, 0x567827), nPel);
    for (let i = 0; i < nPel; i++) {
      const a = i * 2.39996;
      const rad = Math.sqrt((i + 0.5) / nPel) * r * 0.7;
      OBJ.position.set(Math.cos(a) * rad, 0.037 * s + (i % 3) * 0.0038 * s, Math.sin(a) * rad);
      OBJ.rotation.set(i * 1.1, i * 0.8, Math.PI / 2 + (i % 3) * 0.35);
      OBJ.scale.setScalar(0.85 + (i % 4) * 0.1);
      OBJ.updateMatrix();
      instP.setMatrixAt(i, OBJ.matrix);
    }
    instP.instanceMatrix.needsUpdate = true;
    g.add(instP);
    // 12 cones esculpidos de lúpulo (estróbilos com brácteas em camadas e lupulina!)
    for (let i = 0; i < 12; i++) {
      const a = i * 2.39996;
      const rad = i === 0 ? 0 : (0.22 + 0.48 * Math.sqrt(i / 12)) * r;
      const cone = criarConeLupulo(s * 1.22, i);
      cone.position.set(Math.cos(a) * rad, 0.052 * s + (1 - rad / r) * 0.022 * s, Math.sin(a) * rad);
      cone.rotation.set(0.55 + (i % 3) * 0.3, a, 0.45 - (i % 2) * 0.6);
      g.add(cone);
    }
    // 2 folhas verdes de lúpulo apoiadas na borda da tigela
    for (const sgn of [-1, 1]) {
      const fl = esfera(0.022 * s, 'folha', 0x458024);
      fl.scale.set(1.5, 0.14, 0.95);
      fl.position.set(sgn * r * 0.82, 0.068 * s, sgn * 0.02 * s);
      fl.rotation.set(0.22, sgn * 0.9, sgn * -0.35);
      g.add(fl);
    }
  } else if (tipo === 'zimbro') {
    // 68 bagas cerosas de zimbro em 3 camadas ESTRITAMENTE contidas dentro do contorno interno da tigela de vidro!
    const palZ = [0x1e2544, 0x2a3661, 0x3a4a78, 0x262f52];
    const nZ = 68;
    const instZ = new THREE.InstancedMesh(new THREE.SphereGeometry(0.009 * s, 10, 8), material('zimbro', undefined, 0x2a3661), nZ);
    const cZ = new THREE.Color();
    for (let i = 0; i < nZ; i++) {
      const a = i * 2.39996;
      const camada = i < 20 ? 0 : i < 46 ? 1 : 2;
      const idxCam = camada === 0 ? i : camada === 1 ? i - 20 : i - 46;
      const totCam = camada === 0 ? 20 : camada === 1 ? 26 : 22;
      const maxFrac = camada === 0 ? 0.56 : camada === 1 ? 0.72 : 0.62;
      const rad = Math.sqrt((idxCam + 0.4) / totCam) * r * maxFrac;
      const y = (0.0285 + camada * 0.0135) * s + (1 - (rad / r) ** 2) * (camada === 2 ? 0.016 : 0.006) * s;
      OBJ.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      OBJ.rotation.set(i, i * 0.7, 0);
      OBJ.scale.setScalar(0.84 + (i % 4) * 0.08);
      OBJ.updateMatrix();
      instZ.setMatrixAt(i, OBJ.matrix);
      cZ.setHex(palZ[i % palZ.length]);
      instZ.setColorAt(i, cZ);
    }
    instZ.instanceMatrix.needsUpdate = true;
    if (instZ.instanceColor) instZ.instanceColor.needsUpdate = true;
    g.add(instZ);
    // 2 raminhos aromáticos de zimbro com agulhas verde-azuladas cruzando a borda
    for (const sgn of [-1, 1]) {
      const ramo = new THREE.Group();
      ramo.position.set(sgn * r * 0.45, 0.068 * s, sgn * 0.03 * s);
      ramo.rotation.set(0.14, sgn * 0.65, sgn * -0.18);
      const talo = cilindro(0.0024 * s, 0.003 * s, 0.085 * s, 'madeira', 0x5c4228, 6);
      talo.rotation.z = Math.PI / 2;
      ramo.add(talo);
      for (let k = 0; k < 8; k++) {
        const ag = cilindro(0.001 * s, 0.002 * s, 0.018 * s, 'folha', 0x3b6e4c, 5);
        ag.position.set((-0.032 + k * 0.009) * s, 0.003 * s, (k % 2 ? 1 : -1) * 0.007 * s);
        ag.rotation.set((k % 2 ? 0.6 : -0.6), 0, 0.5);
        ramo.add(ag);
      }
      g.add(ramo);
    }
  } else if (tipo === 'coentro') {
    // 84 sementes ovoides estriadas de coentro em 3 camadas ESTRITAMENTE contidas dentro da tigela!
    const palC = [0xc9a560, 0xd8b874, 0xb8924d, 0xdec486];
    const nC = 84;
    const geoC = new THREE.SphereGeometry(0.0072 * s, 9, 7);
    geoC.scale(1.16, 0.92, 0.92);
    const instC = new THREE.InstancedMesh(geoC, material('palha', undefined, 0xc9a560), nC);
    const cC = new THREE.Color();
    for (let i = 0; i < nC; i++) {
      const a = i * 2.39996;
      const camada = i < 24 ? 0 : i < 56 ? 1 : 2;
      const idxCam = camada === 0 ? i : camada === 1 ? i - 24 : i - 56;
      const totCam = camada === 0 ? 24 : camada === 1 ? 32 : 28;
      const maxFrac = camada === 0 ? 0.58 : camada === 1 ? 0.74 : 0.65;
      const rad = Math.sqrt((idxCam + 0.4) / totCam) * r * maxFrac;
      const y = (0.027 + camada * 0.012) * s + (1 - (rad / r) ** 2) * (camada === 2 ? 0.016 : 0.006) * s;
      OBJ.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      OBJ.rotation.set(i * 1.1, i * 0.9, i * 0.5);
      OBJ.scale.setScalar(0.84 + (i % 4) * 0.08);
      OBJ.updateMatrix();
      instC.setMatrixAt(i, OBJ.matrix);
      cC.setHex(palC[i % palC.length]);
      instC.setColorAt(i, cC);
    }
    instC.instanceMatrix.needsUpdate = true;
    if (instC.instanceColor) instC.instanceColor.needsUpdate = true;
    g.add(instC);
  } else {
    // Especiarias nobres para Gim/Licor: paus ocos de canela + anis-estrelado 8 pontas + cardamomo verde + cascas de laranja!
    for (let i = 0; i < 6; i++) {
      const can = malha(new THREE.CylinderGeometry(0.0072 * s, 0.0078 * s, 0.068 * s, 12, 1, true, 0, Math.PI * 1.75), 'madeira', i % 2 ? 0x8b461f : 0x7a3b18);
      const a = (i / 6) * TAU;
      can.position.set(Math.cos(a) * r * 0.3, 0.044 * s + (i % 2) * 0.011 * s, Math.sin(a) * r * 0.3);
      can.rotation.set(0.28 + (i % 3) * 0.16, a + 0.4, Math.PI / 2 - 0.25);
      g.add(can);
    }
    for (const [ax, ay, az, rx, ry] of [[-0.024, 0.058, 0.02, 0.25, 0.4], [0.026, 0.06, -0.014, -0.2, 1.3], [0.002, 0.064, -0.032, 0.3, 2.2]]) {
      const anis = criarAnisEstrelado(s * 1.15);
      anis.position.set(ax * s, ay * s, az * s);
      anis.rotation.set(rx, ry, 0.15);
      g.add(anis);
    }
    for (let i = 0; i < 10; i++) {
      const a = i * 2.1;
      const card = esfera(0.007 * s, 'folha', 0x7fa34e);
      card.scale.set(1.5, 0.72, 0.78);
      card.position.set(Math.cos(a) * r * 0.5, 0.036 * s + (i % 2) * 0.009 * s, Math.sin(a) * r * 0.5);
      card.rotation.set(0.3, a, 0.4);
      g.add(card);
    }
    for (let i = 0; i < 4; i++) {
      const zest = malha(new THREE.TorusGeometry(0.018 * s, 0.0038 * s, 6, 16, Math.PI * 1.15), 'uvaBranca', 0xe87b16);
      zest.position.set((-0.028 + i * 0.02) * s, 0.054 * s, (i % 2 ? 0.03 : -0.022) * s);
      zest.rotation.set(0.9 + i * 0.3, i * 1.1, 0.4);
      g.add(zest);
    }
  }
  return g;
}

// ============================================================================
// 2. REAGENTES LÍQUIDOS (frasco Winchester vidro âmbar/claro Êxodo, HDPE Dinâmica, conta-gotas, bombona 20L)
// ============================================================================

/** Frasco reagente líquido aprimorado (Winchester vidro âmbar/claro Êxodo Científica com recartilha + lacre na tampa,
 *  HDPE branco Dinâmica Química com rótulo 360° + NFPA 704, ou frasco conta-gotas âmbar com pipeta interna). */
export function frascoReagenteLiquido({
  nome = 'NaOH 0,1 N',
  formula = 'NaOH (aq)',
  sub = 'SOLUÇÃO PADRÃO',
  faixa = '#1d58c8',
  perigo = null,
  corLiquido = 0xeaf4ff,
  nivel = 0.72,
  ambar = false,
  plastico = false,
  contaGotas = false,
  corTampa = 0x1d58c8,
  marca = null,
  escala = 1,
} = {}) {
  const g = grupo(`Líquido: ${nome}`);
  const s = escala;
  const r = (contaGotas ? 0.033 : 0.049) * s;
  const h = (contaGotas ? 0.102 : 0.158) * s;
  const brandFinal = marca || (plastico ? 'dinamica' : 'exodo');

  if (plastico && !contaGotas) {
    // Frasco plástico HDPE cilíndrico acetinado (estilo Dinâmica Química Contemporânea da marcha-cations-3d!)
    const rGarg = r * 0.52;
    const yOmbro = h + r * 0.44;
    const perfilHdpe = [
      [0, 0],
      [r * 0.86, 0],
      [r * 0.97, 0.005 * s],
      [r, 0.014 * s],
      [r, h],
      [r * 0.96, h + r * 0.14],
      [r * 0.8, h + r * 0.3],
      [rGarg, yOmbro],
      [rGarg, yOmbro + 0.028 * s],
      [rGarg * 1.06, yOmbro + 0.03 * s],
    ];
    const matHdpe = new THREE.MeshStandardMaterial({ color: 0xf3f5f8, roughness: 0.42, metalness: 0.02 });
    const corpoH = new THREE.Mesh(new THREE.LatheGeometry(perfilHdpe.map(([rr, yy]) => new THREE.Vector2(rr, yy)), 38), matHdpe);
    corpoH.castShadow = true;
    corpoH.receiveShadow = true;
    g.add(corpoH);

    // Tampa rosqueada HDPE estriada + anel lacre inferior grosso
    const rCap = rGarg * 1.18;
    const tampa = malha(new THREE.CylinderGeometry(rCap, rCap, 0.028 * s, 26), 'plasticoAzul', corTampa);
    tampa.position.y = yOmbro + 0.03 * s;
    g.add(tampa);
    const saiaLacre = malha(new THREE.CylinderGeometry(rCap * 1.05, rCap * 1.05, 0.009 * s, 26), 'plasticoAzul', corTampa);
    saiaLacre.position.y = yOmbro + 0.012 * s;
    g.add(saiaLacre);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU;
      const nerv = caixa(0.0018 * s, 0.025 * s, 0.0024 * s, 'plasticoAzul', corTampa);
      nerv.position.set(Math.cos(a) * rCap, yOmbro + 0.03 * s, Math.sin(a) * rCap);
      nerv.rotation.y = -a;
      g.add(nerv);
    }

    // Rótulo 360° Dinâmica Química (frente + NFPA + Limites Máximos + verso técnico!)
    g.add(envoltorioRotulo({
      raio: r,
      altura: h * 0.72,
      y: h * 0.51, segmentos:38,
      opts: { nome, formula, sub, faixa, perigo, plastico: true, marca: brandFinal },
    }));
    return g;
  }

  // Frasco Winchester de vidro âmbar ou borossilicato claro (Êxodo Científica da marcha-cations-3d!)
  const matCorpo = ambar ? 'vidroAmbar' : 'vidro';
  const rGarg = r * 0.39;
  const yOmbro = h + r * 0.56;
  const perfilF = [
    [0, 0.002 * s],
    [r * 0.84, 0.002 * s],
    [r * 0.96, 0.007 * s],
    [r, 0.016 * s],
    [r, h * 0.95],
    [r * 0.94, h + r * 0.16],
    [r * 0.72, h + r * 0.36],
    [rGarg, yOmbro],
    [rGarg, yOmbro + 0.034 * s],
    [rGarg * 1.1, yOmbro + 0.037 * s],
  ];
  g.add(torno(perfilF, matCorpo, null, 38));

  // Calcanhar moldado de vidro com 24 gomos recartilhados na base + anel escuro de fundo espesso (fiel à marcha-cations-3d!)
  const corHeel = ambar ? 0x160a02 : 0xdbeafe;
  const anelFundo = malha(new THREE.TorusGeometry(r * 0.9, 0.003 * s, 8, 32), matCorpo, corHeel);
  anelFundo.rotation.x = Math.PI / 2;
  anelFundo.position.y = 0.006 * s;
  g.add(anelFundo);
  for (let d = 0; d < 24; d++) {
    const ang = (d / 24) * TAU;
    const bead = esfera(0.0016 * s, matCorpo, corHeel);
    bead.position.set(Math.cos(ang) * r * 0.96, 0.009 * s, Math.sin(ang) * r * 0.96);
    g.add(bead);
  }

  if (contaGotas) {
    const colar = malha(new THREE.CylinderGeometry(rGarg * 1.28, rGarg * 1.28, 0.022 * s, 22), 'plasticoEscuro');
    colar.position.y = yOmbro + 0.028 * s;
    g.add(colar);
    const bulbo = malha(new THREE.SphereGeometry(rGarg * 0.92, 16, 12), 'borracha', 0x1e242c);
    bulbo.scale.set(0.84, 1.68, 0.84);
    bulbo.position.y = yOmbro + 0.054 * s;
    g.add(bulbo);
    const hastePip = malha(new THREE.CylinderGeometry(0.0028 * s, 0.0016 * s, h * 0.95, 10, 1, true), 'vidro');
    hastePip.position.y = h * 0.56;
    g.add(hastePip);
  } else if (brandFinal === 'exodo' && (ambar || corTampa === 0x1d58c8 || corTampa === 0xdc2626)) {
    // Tampa alta de 2 estágios com lacre termoencolhível branco/marinho Êxodo Científica (da marcha-cations-3d!)
    const rC = rGarg * 1.18;
    const perfilCap = [
      [rC * 0.96, 0],
      [rC, 0.006 * s],
      [rC, 0.017 * s],
      [rC * 0.95, 0.021 * s], // Vincado característico entre tampa e saia termoencolhível!
      [rC * 1.02, 0.025 * s],
      [rC * 1.02, 0.044 * s],
      [rC * 0.95, 0.047 * s],
    ];
    const texCap = texturaLacreExodo();
    const matCap = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: texCap,
      emissive: 0xffffff,
      emissiveMap: texCap,
      emissiveIntensity: 0.12,
      roughness: 0.3,
      metalness: 0.02,
    });
    const capSleeve = new THREE.Mesh(new THREE.LatheGeometry(perfilCap.map(([rr, yy]) => new THREE.Vector2(rr, yy)), 32), matCap);
    capSleeve.position.y = yOmbro + 0.004 * s;
    g.add(capSleeve);
    const capTop = malha(new THREE.CylinderGeometry(rC * 0.96, rC * 0.96, 0.003 * s, 28), 'plastico', 0xf8fafc);
    capTop.position.y = yOmbro + 0.052 * s;
    g.add(capTop);
  } else {
    const anel = malha(new THREE.TorusGeometry(rGarg * 1.08, 0.003 * s, 6, 20), 'plasticoAzul', corTampa);
    anel.rotation.x = Math.PI / 2;
    anel.position.y = yOmbro + 0.005 * s;
    g.add(anel);
    const tampa = malha(new THREE.CylinderGeometry(rGarg * 1.26, rGarg * 1.26, 0.03 * s, 24), 'plasticoAzul', corTampa);
    tampa.position.y = yOmbro + 0.034 * s;
    g.add(tampa);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const nerv = caixa(0.0018 * s, 0.026 * s, 0.0024 * s, 'plasticoAzul', corTampa);
      nerv.position.set(Math.cos(a) * rGarg * 1.26, yOmbro + 0.034 * s, Math.sin(a) * rGarg * 1.26);
      nerv.rotation.y = -a;
      g.add(nerv);
    }
  }

  // Rótulo comercial 360° (proporção física 1:1 sem distorção!)
  g.add(envoltorioRotulo({
    raio: r,
    altura: h * 0.68,
    y: h * 0.5, segmentos:38,
    opts: { nome, formula, sub, faixa, perigo, plastico: false, marca: brandFinal, volumeLabel: contaGotas ? '100 mL' : '500 mL' },
  }));

  // Líquido interno fiel ao contorno Winchester com menisco côncavo real!
  const hL = Math.max(0.01 * s, h * Math.max(0.05, Math.min(0.95, nivel)));
  const corLiqEf = ambar && corLiquido === 0xeaf4ff ? 0x3b1d08 : corLiquido;
  const perfilLiq = [
    [r * 0.9, 0.006 * s],
    [r * 0.96, 0.016 * s],
    [r * 0.96, h * 0.94],
    [r * 0.88, h + r * 0.16],
  ];
  const liq = liquidoTorno(perfilLiq, () => 0.007 * s + hL, () => corLiqEf, 28, { folga: 0.94, menisco: true });
  g.add(liq);
  return g;
}

/** Bombona industrial HDPE de 20 L com alça vazada integrada, nervuras de reforço, tampa vermelha lacrada e visor graduado. */
export function bombonaLiquido({ nome = 'Álcool base', formula = 'C₂H₅OH 96%', corRecipiente = 0x2462a6, corLiquido = 0xeaf4ff, escala = 1 } = {}) {
  const g = grupo(`Bombona: ${nome}`);
  const s = escala;
  // Corpo principal + ombro chanfrado + nervuras horizontais estruturais
  const corpo = caixa(0.26 * s, 0.31 * s, 0.21 * s, 'plasticoAzul', corRecipiente);
  corpo.position.y = 0.155 * s;
  g.add(corpo);
  const ombro = caixa(0.24 * s, 0.05 * s, 0.195 * s, 'plasticoAzul', corRecipiente);
  ombro.position.y = 0.33 * s;
  g.add(ombro);
  for (const yr of [0.06 * s, 0.275 * s]) {
    const nerv = caixa(0.268 * s, 0.016 * s, 0.218 * s, 'plasticoAzul', corRecipiente);
    nerv.position.y = yr;
    g.add(nerv);
  }
  // Alça superior VAZADA real (2 pilares + barra de pega ergonômica!)
  for (const ax of [-0.092 * s, -0.002 * s]) {
    const pil = caixa(0.024 * s, 0.048 * s, 0.042 * s, 'plasticoAzul', corRecipiente);
    pil.position.set(ax, 0.372 * s, 0);
    g.add(pil);
  }
  const barraAlca = caixa(0.114 * s, 0.022 * s, 0.042 * s, 'plasticoAzul', corRecipiente);
  barraAlca.position.set(-0.047 * s, 0.396 * s, 0);
  g.add(barraAlca);
  // Bocal rosqueado + tampa vermelha estriada + anel de lacre
  const bocal = cilindro(0.032 * s, 0.032 * s, 0.038 * s, 'plasticoVermelho', 0xd63228, 20);
  bocal.position.set(0.068 * s, 0.376 * s, 0);
  g.add(bocal);
  const lacreB = malha(new THREE.TorusGeometry(0.033 * s, 0.004 * s, 6, 20), 'papel', 0xf8fafc);
  lacreB.rotation.x = Math.PI / 2;
  lacreB.position.set(0.068 * s, 0.358 * s, 0);
  g.add(lacreB);
  // Rótulo comercial paisagem 1:1 (ZERO esticamento: canvas 1024×707 casado exatamente com 0.21 × 0.145!)
  const wRotB = 0.21 * s, hRotB = 0.145 * s;
  const texB = texturaRotuloBombona(
    { nome, formula, sub: 'INSUMO LÍQUIDO · 20 L', faixa: '#0f766e', perigo: '🔥', volumeLabel: '20 L', marca: 'exodo' },
    wRotB / hRotB,
  );
  const rot = new THREE.Mesh(
    new THREE.PlaneGeometry(wRotB, hRotB),
    new THREE.MeshStandardMaterial({ map: texB, roughness: 0.82 }),
  );
  rot.position.set(0, 0.17 * s, 0.10535 * s);
  g.add(rot);
  // Faixa lateral translúcida graduada de nível
  const visorMold = caixa(0.012 * s, 0.248 * s, 0.034 * s, 'plastico', 0xe2e8f0);
  visorMold.position.set(0.131 * s, 0.17 * s, 0);
  g.add(visorMold);
  const visor = caixa(0.014 * s, 0.19 * s, 0.022 * s, 'liquido', corLiquido);
  visor.position.set(0.133 * s, 0.148 * s, 0);
  g.add(visor);
  return g;
}

// ============================================================================
// 3. REAGENTES GASOSOS (cilindro pressurizado CO2/N2/O2 + regulador + pluma)
// ============================================================================

/** Cilindro de gás comprimido (CO₂, N₂ ou O₂) com válvula de latão, regulador de 2 manômetros e descarga gasosa. */
export function cilindroGas({
  gas = 'CO₂',
  sub = 'GÁS ALIMENTÍCIO · GRAU 2.2',
  corCilindro = 0x2d6242,
  getPressao = () => 2.8,
  getAtivo = () => false,
  escala = 1,
  nome = null,
} = {}) {
  const g = grupo(nome || `Cilindro de ${gas}`);
  const s = escala;
  const r = 0.145 * s, h = 1.15 * s;

  // Casco de aço sem costura com ogiva superior e colar de rosca
  const perfil = [
    [0, 0],
    [r, 0],
    [r, h],
    [r * 0.92, h + 0.08 * s],
    [r * 0.65, h + 0.16 * s],
    [r * 0.28, h + 0.21 * s],
    [r * 0.28, h + 0.26 * s],
  ];
  const casco = torno(perfil, 'pinturaVerde', corCilindro, 28);
  g.add(casco);
  // Base protetora de pé
  const pe = malha(new THREE.TorusGeometry(r * 0.98, 0.018 * s, 8, 28), 'ferro');
  pe.rotation.x = Math.PI / 2;
  pe.position.y = 0.018 * s;
  g.add(pe);
  // Faixa de identificação + rótulo 360° em proporção 1:1 (sem texto esmagado!)
  const descGas = gas === 'CO₂' ? 'DIÓXIDO DE CARBONO' : gas === 'N₂' ? 'NITROGÊNIO' : 'OXIGÊNIO';
  g.add(envoltorioRotulo({
    raio: r,
    altura: 0.3 * s,
    y: h * 0.64, segmentos:28,
    opts: { nome: `Gás ${gas}`, formula: gas, sub: `${descGas} · ${sub}`, faixa: '#15803d', perigo: '2.2', volumeLabel: '10 kg' },
  }));

  // Válvula principal de latão + volante superior
  const valv = cilindro(0.028 * s, 0.032 * s, 0.12 * s, 'latao', null, 12);
  valv.position.y = h + 0.31 * s;
  g.add(valv);
  const volante = malha(new THREE.TorusGeometry(0.068 * s, 0.012 * s, 8, 18), 'ferro');
  volante.rotation.x = Math.PI / 2;
  volante.position.y = h + 0.39 * s;
  g.add(volante);
  for (let i = 0; i < 4; i++) {
    const raioV = caixa(0.13 * s, 0.012 * s, 0.012 * s, 'ferro');
    raioV.rotation.y = (i / 4) * Math.PI;
    raioV.position.y = h + 0.39 * s;
    g.add(raioV);
  }

  // Regulador de pressão lateral em latão afastado com folga limpa do volante, 2 manômetros bem espaçados e saída completa!
  const reg = new THREE.Group();
  reg.position.set(0.188 * s, h + 0.31 * s, 0);
  g.add(reg);
  const tuboL = cilindro(0.014 * s, 0.014 * s, 0.188 * s, 'latao', null, 10);
  tuboL.rotation.z = Math.PI / 2;
  tuboL.position.x = -0.094 * s;
  reg.add(tuboL);
  const porcaEnt = cilindro(0.024 * s, 0.024 * s, 0.024 * s, 'latao', null, 6);
  porcaEnt.rotation.z = Math.PI / 2;
  porcaEnt.position.x = -0.142 * s;
  reg.add(porcaEnt);
  const corpoReg = cilindro(0.044 * s, 0.044 * s, 0.055 * s, 'latao', null, 16);
  corpoReg.rotation.x = Math.PI / 2;
  reg.add(corpoReg);
  const manopla = caixa(0.08 * s, 0.014 * s, 0.014 * s, 'plasticoEscuro');
  manopla.position.z = 0.055 * s;
  reg.add(manopla);
  const hasteMan = cilindro(0.01 * s, 0.01 * s, 0.032 * s, 'latao', null, 10);
  hasteMan.rotation.x = Math.PI / 2;
  hasteMan.position.z = 0.038 * s;
  reg.add(hasteMan);

  // Hastes de latão calculadas exatamente ponto-a-ponto ligando corpo do regulador aos 2 manômetros (ZERO sobreposição!)
  const rMan = 0.048 * s;
  const montarHasteMan = (mx, my) => {
    const dist = Math.hypot(mx, my);
    const ux = mx / dist, uy = my / dist;
    const r0 = 0.036 * s, r1 = dist - rMan + 0.004 * s;
    const len = Math.max(0.01 * s, r1 - r0);
    const rMid = (r0 + r1) * 0.5;
    const angZ = Math.atan2(-ux, uy);
    const haste = cilindro(0.008 * s, 0.008 * s, len, 'latao', null, 10);
    haste.position.set(ux * rMid, uy * rMid, 0);
    haste.rotation.z = angZ;
    reg.add(haste);
    const porca = cilindro(0.013 * s, 0.013 * s, 0.012 * s, 'latao', null, 6);
    porca.position.set(ux * (r1 - 0.007 * s), uy * (r1 - 0.007 * s), 0);
    porca.rotation.z = angZ;
    reg.add(porca);
  };

  const m1x = -0.022 * s, m1y = 0.118 * s;
  montarHasteMan(m1x, m1y);
  const m1 = manometro({
    get: () => (getAtivo() ? 53.6 : 55),
    min: 0,
    max: 80,
    inicio: 0,
    unidade: 'bar',
    rotulo: gas,
    raio: rMan,
    getAtivo: () => true,
    oscilacao: () => (getAtivo() ? 2.1 : 0.55),
    freq: 6.2,
    rigidez: 26,
    amort: 4.6,
  });
  m1.position.set(m1x, m1y, 0);
  reg.add(m1);

  const m2x = 0.098 * s, m2y = 0.096 * s;
  montarHasteMan(m2x, m2y);
  const m2 = manometro({
    get: () => (getAtivo() ? Math.max(0, getPressao() * 0.94) : getPressao()),
    min: 0,
    max: 6,
    inicio: 0,
    unidade: 'atm',
    rotulo: 'saída',
    raio: rMan,
    getAtivo: () => getAtivo() || getPressao() > 0.08,
    oscilacao: () => (getAtivo() ? 0.26 : 0.06),
    freq: 8.2,
    rigidez: 30,
    amort: 4.8,
  });
  m2.position.set(m2x, m2y, 0);
  reg.add(m2);

  // Espigão de saída em latão + porca sextavada + mini registro de esfera bem abaixo de m2 (folga limpa!)
  const tuboSaida = cilindro(0.013 * s, 0.013 * s, 0.082 * s, 'latao', null, 12);
  tuboSaida.rotation.z = Math.PI / 2;
  tuboSaida.position.x = 0.078 * s;
  reg.add(tuboSaida);
  const porcaSaida = cilindro(0.022 * s, 0.022 * s, 0.022 * s, 'latao', null, 6);
  porcaSaida.rotation.z = Math.PI / 2;
  porcaSaida.position.x = 0.104 * s;
  reg.add(porcaSaida);
  const alavSaida = caixa(0.032 * s, 0.011 * s, 0.01 * s, 'plasticoVermelho', 0xdc2626);
  alavSaida.position.set(0.074 * s, 0.02 * s, 0);
  reg.add(alavSaida);

  // Jato/pluma gasosa visível quando ativo (útil no catálogo e demonstrações)
  const jato = vaporPluma({ raio: 0.06 * s, altura: 0.42 * s, getTaxa: () => (getAtivo() ? 0.85 : 0), n: 16, chave: 'co2', tam: 0.026 * s });
  jato.position.set(0.308 * s, h + 0.31 * s, 0);
  jato.rotation.z = -Math.PI / 2;
  g.add(jato);

  g.userData.saidaGas = V(0.295 * s, h + 0.31 * s, 0);
  return g;
}

/** Módulo demonstrativo de fase gasosa / efervescência (CO₂ dissolvido, vapor de destilação ou névoa aromática). */
export function plumaGasosa({ tipo = 'co2', getTaxa = () => 0.85, raio = 0.25, altura = 0.9, nome = null } = {}) {
  const g = grupo(nome || `Fase gasosa (${tipo})`);
  const cor = tipo === 'vapor' ? 0xffffff : tipo === 'aroma' ? 0xc7f2d0 : 0xdcf4ff;
  const base = cilindro(raio * 0.9, raio, 0.04, 'inoxEscuro', null, 24);
  base.position.y = 0.02;
  g.add(base);
  const dif = cilindro(raio * 0.72, raio * 0.72, 0.03, 'ceramica', 0xe2e8f0, 20);
  dif.position.y = 0.05;
  g.add(dif);
  const bol = bolhas({ raio: raio * 0.65, altura: altura * 0.75, getTaxa, n: 36, chave: 'co2', cor, tam: tipo === 'co2' ? 0.016 : 0.022 });
  bol.position.y = 0.06;
  g.add(bol);
  const pl = vaporPluma({ raio: raio * 0.85, altura, getTaxa, n: 24, chave: 'vapor', cor, tam: 0.055 });
  pl.position.y = 0.08;
  g.add(pl);
  return g;
}
