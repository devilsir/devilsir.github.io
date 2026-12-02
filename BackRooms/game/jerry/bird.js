// =============================================================================
// game/jerry/bird.js — Arara-azul-grande (Anodorhynchus hyacinthinus) do Jerry:
//   silhueta esguia e atlética modelada a partir de arara_fly_embedded.glb e
//   referências fotográficas reais: cabeça com testa projetada fluindo direto
//   no cume do bico, bico superior oco em abóbada com bordas cortantes e
//   sulcos internos, mandíbula inferior alta em concha que veda completamente
//   quando fechada, interior completo da boca (palato coanal, língua carnosa
//   amarelo-ocre/escura, faringe fechada), lóbulo mandibular amarelo pregueado
//   articulado em 3D, anel ocular amendoado, cauda em lança graduada e voo
//   articulado em 3 zonas.
// =============================================================================
import * as THREE from 'three';
import { birdMaterials, sweep, featherGeometry } from './bird-parts.js';
import { buildWing, feather } from './bird-wing.js';
import { addFluff } from './bird-fluff.js';

export const FEET_Y = -0.128;
export const BAR_R = 0.024;

const { lerp, smoothstep, clamp } = THREE.MathUtils;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const up = v(0, 1, 0);
const across = v(1, 0, 0);
const neckBase = v(0, 0.076, 0.004);
const headBase = v(0, 0.146, 0.019);

// [altura y, meia largura, profundidade frente (+Z), profundidade dorso (-Z), eixo Z]
// Cabeça larga e baixa de arara-azul real (Fotos 1, 2 e 3): bochechas cheias e largas,
// occipício alongado para trás e coroa suavemente achatada logo acima dos olhos (sem formato de ovo!).
const profile = [
  [-0.150, 0.001, 0.002, 0.002, -0.044],
  [-0.140, 0.018, 0.020, 0.024, -0.040],
  [-0.118, 0.032, 0.036, 0.036, -0.032],
  [-0.086, 0.046, 0.054, 0.046, -0.022],
  [-0.046, 0.057, 0.071, 0.056, -0.013],
  [-0.006, 0.062, 0.079, 0.061, -0.007],
  [0.032, 0.059, 0.073, 0.059, -0.002],
  [0.064, 0.053, 0.059, 0.055, 0.002],
  [0.092, 0.048, 0.047, 0.053, 0.005],
  [0.116, 0.050, 0.046, 0.056, 0.008],
  [0.136, 0.054, 0.051, 0.059, 0.011], // bochechas baixas e queixo cheio abraçando a mandíbula
  [0.156, 0.057, 0.056, 0.063, 0.013], // bochechas largas e fofas (Foto 1!)
  [0.174, 0.055, 0.060, 0.066, 0.014], // têmporas largas + occipício cheio (Foto 2 e 3!)
  [0.190, 0.049, 0.061, 0.062, 0.014], // linha dos olhos e testa fluindo tangente ao cume do bico
  [0.203, 0.039, 0.051, 0.050, 0.012], // coroa baixa e suavemente horizontal
  [0.211, 0.025, 0.034, 0.033, 0.009],
  [0.215, 0.001, 0.001, 0.001, 0.006],
];

function plumageGeometry() {
  const sides = 84;
  const rings = 108;
  const rail = (column) => new THREE.SplineCurve(profile.map((p) => new THREE.Vector2(p[0], p[column])));
  const [width, front, back, axis] = [1, 2, 3, 4].map(rail);
  const yMin = profile[0][0];
  const ySpan = profile.at(-1)[0] - yMin;

  const positions = [];
  const uv = [];
  const indices = [];
  const joints = [];
  const weights = [];
  const colors = [];
  const fluff = [];

  const chestColor = new THREE.Color(0x1e5ec2);
  const backColor = new THREE.Color(0x13429c);
  const throatColor = new THREE.Color(0x143b7f);
  const crownColor = new THREE.Color(0x2878d2);
  const rumpColor = new THREE.Color(0x0f2b68);
  const bellyColor = new THREE.Color(0x164aa2);
  const color = new THREE.Color();

  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    const w = width.getPoint(t);
    const y = w.x;
    const f = front.getPoint(t).y;
    const b = back.getPoint(t).y;
    const z = axis.getPoint(t).y;
    const headBand = smoothstep(y, 0.128, 0.158) * (1 - smoothstep(y, 0.200, 0.215));
    const chestBand = smoothstep(y, -0.095, -0.025) * (1 - smoothstep(y, 0.045, 0.095));

    for (let j = 0; j <= sides; j++) {
      const angle = (j / sides) * Math.PI * 2;
      const c = Math.cos(angle);
      const sn = Math.sin(angle);
      const absS = Math.abs(sn);
      const face = Math.max(c, 0);
      const dorsalFactor = Math.max(-c, 0);
      const frontAngle = Math.acos(clamp(c, -1, 1)); // 0 na frente (+Z), pi atrás (-Z)

      const neck = smoothstep(y, 0.044, 0.132 - face * 0.020);
      const head = smoothstep(y, 0.090 - face * 0.016, 0.158 - face * 0.036);

      // 1. Bochechas largas e fofas nas laterais/trás, afinando suavemente nos loros até a largura do bico (Foto 1)
      const cheekFull = smoothstep(y, 0.126, 0.158) * (1 - smoothstep(y, 0.180, 0.202)) * Math.pow(absS, 1.4) * (1 - 0.35 * face) * 0.0042;
      const cheekTaper = 1 - 0.26 * headBand * Math.pow(face, 1.65);
      // 2. Testa larga e contínua descendo direto na raiz do bico superior (sem degrau nem aba)
      const foreheadFlow = smoothstep(y, 0.184, 0.197) * (1 - smoothstep(y, 0.204, 0.214)) * Math.pow(face, 1.8) * 0.0022;
      // 3. Rebaixo interno estritamente atrás da abertura da boca (sem marcar a testa nem a bochecha!)
      const mouthZoneY = smoothstep(y, 0.124, 0.138) * (1 - smoothstep(y, 0.164, 0.178));
      const mouthZoneA = 1 - smoothstep(frontAngle, 0.24, 0.46);
      const oralRecess = -0.038 * mouthZoneY * mouthZoneA;
      // 4. Sutil borda empenada dos loros abraçando a lateral do bico
      const loreRim = smoothstep(y, 0.154, 0.184) * (1 - smoothstep(y, 0.192, 0.206)) *
        Math.exp(-Math.pow((frontAngle - 0.56) / 0.18, 2)) * 0.0020;
      // 5. Quilha peitoral e leve depressão escapular
      const keel = chestBand * (0.0032 * Math.pow(face, 2.6) - 0.0018 * Math.pow(dorsalFactor, 3.0));
      // 6. Arcada superciliar baixa + cavidade orbital alinhada ao olho alto (Foto 2 e 3)
      const brow = smoothstep(y, 0.188, 0.200) * (1 - smoothstep(y, 0.205, 0.214)) *
        (0.28 * face * face + 0.72 * Math.pow(absS, 1.35) * Math.max(c + 0.25, 0)) * 0.0028;
      const eyeY = (y - 0.184) / 0.015;
      const eyeA = (frontAngle - 1.02) / 0.34;
      const socket = -0.0022 * Math.exp(-(eyeY * eyeY + eyeA * eyeA));
      // 7. Coroa horizontalmente mais plana (elimina completamente o topo pontudo de ovo!)
      const crownFlat = -0.0026 * smoothstep(y, 0.196, 0.213) * smoothstep(w.y, 0.008, 0.030);

      const px = (w.y * cheekTaper + cheekFull + socket * 0.85 + brow * 0.40 + loreRim * 0.5) * sn;
      const py = y + crownFlat;
      const pz = z + c * lerp(b, f, (c + 1) * 0.5) + keel + foreheadFlow + oralRecess + loreRim + brow * 0.55 + socket * 0.30;

      positions.push(px, py, pz);
      uv.push(j / sides, (y - yMin) / ySpan);
      joints.push(0, 1, 2, 0);
      weights.push(1 - neck, neck * (1 - head), neck * head, 0);

      // Penugem densa nas bochechas, nuca e peito; curta na coroa; limpa na raiz do bico e olhos
      let fl = lerp(0.95, 0.62, smoothstep(y, 0.125, 0.192));
      fl *= 1 - 0.18 * smoothstep(y, 0.198, 0.215);
      const beakZone = smoothstep(y, 0.118, 0.135) * (1 - smoothstep(y, 0.188, 0.204)) * (1 - smoothstep(frontAngle, 0.50, 0.76));
      const eyeZone = Math.exp(-(eyeY * eyeY * 0.72 + eyeA * eyeA * 0.72));
      fl *= clamp(1 - Math.max(beakZone, eyeZone * 0.94), 0, 1);
      fluff.push(fl);

      color.copy(backColor).lerp(chestColor, smoothstep(c, -0.72, 0.72));
      color.lerp(bellyColor, (1 - smoothstep(y, -0.095, -0.010)) * (0.4 + 0.6 * face));
      color.lerp(rumpColor, 1 - smoothstep(y, -0.135, -0.055));
      color.lerp(throatColor, smoothstep(y, 0.068, 0.120) * (1 - smoothstep(y, 0.145, 0.185)) * (0.42 + 0.58 * face));
      color.lerp(crownColor, smoothstep(y, 0.142, 0.204) * (0.72 + 0.28 * face));
      colors.push(color.r, color.g, color.b);

      if (i === rings || j === sides) continue;
      const a = i * (sides + 1) + j;
      const d = a + sides + 1;
      indices.push(a, a + 1, d, a + 1, d + 1, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('aFluff', new THREE.Float32BufferAttribute(fluff, 1));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(joints, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const n = geo.attributes.normal;
  const seam = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    const a = i * (sides + 1);
    seam.set(n.getX(a) + n.getX(a + sides), n.getY(a) + n.getY(a + sides), n.getZ(a) + n.getZ(a + sides)).normalize();
    n.setXYZ(a, seam.x, seam.y, seam.z);
    n.setXYZ(a + sides, seam.x, seam.y, seam.z);
  }
  return geo;
}

// ---------------------------------------------------------------------------
// Bico superior OCO (casca abobadada com articulação procinética na testa)
// e mandíbula inferior OCA em concha alta com encaixe 100% vedado.
// ---------------------------------------------------------------------------
const BILL_PIVOT = v(0, 0.044, 0.052);
const JAW_PIVOT = v(0, 0.002, 0.036);

/** Constrói uma casca oca de 2 grupos de material (0 = queratina externa + borda, 1 = abóbada interna). */
function buildHollowShell(stations, outerPts, innerPts, flipWinding = false) {
  const pos = [];
  const uv = [];
  const outIdx = [];
  const inIdx = [];
  const rimIdx = [];

  const S = stations.length;
  const cols = outerPts[0].length;
  const pushStrip = (grid, targetIdx, invert) => {
    const base = pos.length / 3;
    for (let i = 0; i < S; i++) {
      const vt = i / (S - 1);
      for (let j = 0; j < cols; j++) {
        const p = grid[i][j];
        pos.push(p.x, p.y, p.z);
        uv.push(j / (cols - 1), vt);
      }
    }
    for (let i = 0; i < S - 1; i++) {
      for (let j = 0; j < cols - 1; j++) {
        const a = base + i * cols + j;
        const b = a + cols;
        if (invert) targetIdx.push(a, a + 1, b, b, a + 1, b + 1);
        else targetIdx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    return base;
  };

  pushStrip(outerPts, outIdx, flipWinding);
  pushStrip(innerPts, inIdx, !flipWinding);

  // Bordas cortantes chanfradas (tomia) ligando a parede externa à interna nos lados j=0 e j=cols-1
  for (const edgeJ of [0, cols - 1]) {
    const edgeBase = pos.length / 3;
    const isRight = edgeJ === cols - 1;
    for (let i = 0; i < S; i++) {
      const vt = i / (S - 1);
      const po = outerPts[i][edgeJ];
      const pi = innerPts[i][edgeJ];
      const pm = po.clone().lerp(pi, 0.5);
      pos.push(po.x, po.y, po.z, pm.x, pm.y, pm.z, pi.x, pi.y, pi.z);
      uv.push(0.05, vt, 0.5, vt, 0.95, vt);
    }
    const inv = isRight ? !flipWinding : flipWinding;
    for (let i = 0; i < S - 1; i++) {
      for (let k = 0; k < 2; k++) {
        const a = edgeBase + i * 3 + k;
        const b = a + 3;
        if (inv) rimIdx.push(a, a + 1, b, b, a + 1, b + 1);
        else rimIdx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }

  // Fecha a borda frontal (i = S - 1) entre externo e interno para formar a ponta/lábio sólido
  const tipBase = pos.length / 3;
  for (let j = 0; j < cols; j++) {
    const u = j / (cols - 1);
    const po = outerPts[S - 1][j];
    const pi = innerPts[S - 1][j];
    pos.push(po.x, po.y, po.z, pi.x, pi.y, pi.z);
    uv.push(u, 0.98, u, 1.0);
  }
  for (let j = 0; j < cols - 1; j++) {
    const a = tipBase + j * 2;
    const b = a + 2;
    if (flipWinding) rimIdx.push(a, b, a + 1, b, b + 1, a + 1);
    else rimIdx.push(a, a + 1, b, b, a + 1, b + 1);
  }

  const allIdx = [...outIdx, ...rimIdx, ...inIdx];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(allIdx);
  g.addGroup(0, outIdx.length + rimIdx.length, 0);
  g.addGroup(outIdx.length + rimIdx.length, inIdx.length, 1);
  g.computeVertexNormals();
  return g;
}

/** Bico superior oco em abóbada (maxila), emergindo tangente da testa baixa da arara (Fotos 1-3). */
function upperBeakGeometry() {
  const seg = 46;
  const cols = 21;
  const toBill = (x, y, z) => v(x, y - BILL_PIVOT.y, z - BILL_PIVOT.z);

  const topCurve = new THREE.CatmullRomCurve3([
    toBill(0, 0.048, 0.035), // raiz profunda sob a testa
    toBill(0, 0.045, 0.056), // emerge contínuo e tangente à testa baixa (Foto 2!)
    toBill(0, 0.029, 0.078), // arco frontal poderoso
    toBill(0, 0.004, 0.092), // frente ampla cobrindo o bico inferior curvado para cima
    toBill(0, -0.023, 0.091),
    toBill(0, -0.040, 0.084),
    toBill(0, -0.051, 0.075), // ponta adunca afiada
  ], false, 'centripetal');

  // Borda lateral cortante (tomia) abraçando rente o bico inferior curvado para cima (Foto 1 e 2)
  const edgeCurve = new THREE.CatmullRomCurve3([
    toBill(0.0254, 0.002, 0.033),
    toBill(0.0252, 0.009, 0.048),
    toBill(0.0226, 0.005, 0.063),
    toBill(0.0168, -0.009, 0.075), // encaixa rente ao contorno frontal da mandíbula arrebitada
    toBill(0.0085, -0.031, 0.078),
    toBill(0.0004, -0.051, 0.075),
  ], false, 'centripetal');

  const outerPts = [];
  const innerPts = [];
  const stations = [];
  const ptTop = new THREE.Vector3();
  const ptEdge = new THREE.Vector3();

  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    stations.push(t);
    topCurve.getPointAt(t, ptTop);
    edgeCurve.getPointAt(t, ptEdge);

    // Espessura realista da queratina (grossa nas bordas cortantes, afinando na ponta)
    const thick = lerp(0.0034, 0.0004, Math.pow(t, 1.45));
    // Profundidade da abóbada oca interna (funda no meio, fecha sólida na ponta do gancho)
    const vault = lerp(0.64, 0.08, Math.pow(t, 1.8));
    // Sulcos transversais suaves no teto interno (lixa de arara)
    const fileRidge = smoothstep(t, 0.30, 0.45) * (1 - smoothstep(t, 0.72, 0.88)) * Math.sin(t * 58) * 0.00055;

    const oRow = [];
    const iRow = [];
    for (let j = 0; j < cols; j++) {
      const u = (j / (cols - 1)) * 2 - 1; // -1 (esq) → 0 (cume) → +1 (dir)
      const theta = u * Math.PI * 0.5;
      const s = Math.sin(theta);
      const c = Math.cos(theta);
      const sgn = s < 0 ? -1 : 1;

      // Parede externa: bochechas robustas + quilha dorsal suave no culmen
      const ox = ptEdge.x * sgn * Math.pow(Math.abs(s), 0.78);
      const oy = lerp(ptEdge.y, ptTop.y, Math.pow(c, 0.82));
      const oz = lerp(ptEdge.z, ptTop.z, Math.pow(c, 0.76));
      oRow.push(v(ox, oy, oz));

      // Parede interna: recuada pela espessura da queratina, formando a abóbada oca do céu da boca
      const inW = Math.max(0.0002, ptEdge.x - thick);
      const ix = inW * sgn * Math.pow(Math.abs(s), 0.82);
      const roofY = lerp(ptEdge.y, ptTop.y, vault);
      const roofZ = lerp(ptEdge.z, ptTop.z, vault);
      const iy = lerp(ptEdge.y + thick * 0.35, roofY, Math.pow(c, 0.86)) + fileRidge * c;
      const iz = lerp(ptEdge.z + thick * 0.25, roofZ, Math.pow(c, 0.82)) - fileRidge * 0.5 * c;
      iRow.push(v(ix, iy, iz));
    }
    outerPts.push(oRow);
    innerPts.push(iRow);
  }
  return buildHollowShell(stations, outerPts, innerPts, false);
}

/**
 * Mandíbula inferior OCA em concha alta CURVADA PARA CIMA (Fotos 1, 2 e 3):
 *   o queixo (gonys) avança horizontal e curva fortemente para cima em proa/colher,
 *   enquanto a borda cortante forma uma leve sela lateral e sobe em ponta em formão
 *   que encaixa por dentro do arco do bico superior (fechando 100% sem frestas e
 *   mantendo a curva ascendente característica quando a boca abre!).
 */
function lowerMandibleGeometry() {
  const seg = 42;
  const cols = 21;
  const toJaw = (x, y, z) => v(x, y - JAW_PIVOT.y, z - JAW_PIVOT.z);

  // Borda superior cortante: sela côncava lateral e subida pronunciada na ponta em colher (Foto 3!)
  const rimCurve = new THREE.CatmullRomCurve3([
    toJaw(0.0218, 0.008, 0.031), // raiz dentro da comissura
    toJaw(0.0226, 0.012, 0.045), // parede lateral alta atrás do lóbulo amarelo
    toJaw(0.0204, 0.008, 0.058), // sela côncava lateral
    toJaw(0.0154, 0.012, 0.069), // parede frontal subindo firme!
    toJaw(0.0082, 0.015, 0.075), // borda frontal alta curvada para cima (Fotos 1, 2 e 3!)
  ], false, 'centripetal');

  // Quilha inferior (gonys): base forte sob o queixo que CURVA MARCANTEMENTE PARA CIMA em proa!
  const botCurve = new THREE.CatmullRomCurve3([
    toJaw(0, -0.024, 0.031),
    toJaw(0, -0.027, 0.048),
    toJaw(0, -0.023, 0.063),
    toJaw(0, -0.008, 0.073), // curva ascendente nítida!
    toJaw(0, 0.012, 0.076),  // fecha no lábio superior curvado para cima
  ], false, 'centripetal');

  const outerPts = [];
  const innerPts = [];
  const stations = [];
  const ptRim = new THREE.Vector3();
  const ptBot = new THREE.Vector3();

  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    stations.push(t);
    rimCurve.getPointAt(t, ptRim);
    botCurve.getPointAt(t, ptBot);

    const thick = lerp(0.0032, 0.0017, t);
    const trough = lerp(0.70, 0.22, Math.pow(t, 2.0));
    const oRow = [];
    const iRow = [];

    for (let j = 0; j < cols; j++) {
      const u = (j / (cols - 1)) * 2 - 1;
      const theta = u * Math.PI * 0.5;
      const s = Math.sin(theta);
      const c = Math.cos(theta);
      const sgn = s < 0 ? -1 : 1;

      const tipRound = smoothstep(t, 0.80, 1.0);
      const ox = ptRim.x * sgn * Math.pow(Math.abs(s), lerp(0.72, 0.90, tipRound));
      const oy = lerp(ptRim.y, ptBot.y, Math.pow(c, 0.82));
      const oz = lerp(ptRim.z, ptBot.z, Math.pow(c, 0.74)) + tipRound * c * 0.0018;
      oRow.push(v(ox, oy, oz));

      const inW = Math.max(0.0006, ptRim.x - thick);
      const ix = inW * sgn * Math.pow(Math.abs(s), 0.82);
      const floorY = lerp(ptRim.y, ptBot.y, trough);
      const floorZ = lerp(ptRim.z, ptBot.z, trough);
      const iy = lerp(ptRim.y - thick * 0.22, floorY, Math.pow(c, 0.84));
      const iz = lerp(ptRim.z - thick * 0.30, floorZ, Math.pow(c, 0.80));
      iRow.push(v(ix, iy, iz));
    }
    outerPts.push(oRow);
    innerPts.push(iRow);
  }
  return buildHollowShell(stations, outerPts, innerPts, true);
}

/** Teto posterior carnoso da boca (palato coanal) + fundo fechado da faringe/garganta. */
function palateVaultGeometry() {
  const seg = 16;
  const cols = 15;
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg; // 0 = fundo da faringe (z=0.025) → 1 = encontro com o bico (z=0.060)
    const z = lerp(0.025, 0.060, t);
    const w = lerp(0.017, 0.0205, Math.sin(t * Math.PI * 0.72));
    const yEdge = lerp(0.004, 0.008, t);
    const yRoof = lerp(0.018, 0.025, Math.sin(t * Math.PI * 0.65));
    for (let j = 0; j < cols; j++) {
      const u = (j / (cols - 1)) * 2 - 1;
      const theta = u * Math.PI * 0.5;
      const x = Math.sin(theta) * w;
      const y = lerp(yEdge, yRoof, Math.pow(Math.cos(theta), 0.75));
      pos.push(x, y, z);
      uv.push(j / (cols - 1), t);
    }
  }
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j;
      const b = a + cols;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Fundo selado da cavidade oral (faringe + glote): fica à frente do rebaixo da cabeça e bloqueia 100% qualquer azul lá dentro. */
function throatCavityGeometry() {
  const geo = new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.68);
  geo.rotateX(-Math.PI / 2); // abertura virada para +Z (frente), fundo côncavo escuro em z ≈ 0.027
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    p.setXYZ(i, p.getX(i) * 0.0205, p.getY(i) * 0.021 + 0.004, p.getZ(i) * 0.017 + 0.044);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Anel ocular amendoado amarelo-ouro suave (almofada orgânica + canto posterior delicado, Fotos 1-3). */
function eyeRingGeometry() {
  const geo = new THREE.LatheGeometry([
    v(0.0138, -0.0044, 0),
    v(0.0133, -0.0005, 0),
    v(0.0114, 0.0021, 0),
    v(0.0094, 0.0022, 0),
    v(0.0085, -0.0006, 0),
  ].map((p) => new THREE.Vector2(p.x, p.y)), 52).rotateX(Math.PI / 2);

  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    let y = p.getY(i);
    const z = p.getZ(i);
    const r = Math.hypot(x, y);
    if (r > 0.0001) {
      const cosA = x / r; // +1 = trás (têmpora), -1 = frente (loro)
      const outer = smoothstep(r, 0.0086, 0.0136);
      const back = Math.max(0, cosA);
      const front = Math.max(0, -cosA);
      // Canto posterior curto e orgânico (como nas fotos, sem exagero triangular)
      const tail = Math.pow(back, 2.2) * 0.0032 * outer;
      const pinch = 1 - Math.pow(back, 2.0) * 0.16 * outer;
      const foreFull = Math.pow(front, 1.5) * 0.0008 * outer;
      x += tail - foreFull;
      y = y * pinch - tail * 0.18;
      if (y < 0) y *= 1 + 0.10 * outer;
    }
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

let G;
function geos() {
  if (G) return G;

  const bill = upperBeakGeometry();
  const jaw = lowerMandibleGeometry();
  const palate = palateVaultGeometry();
  const throat = throatCavityGeometry();

  // Língua carnosa real de arara-azul (alojada no assoalho da mandíbula, com curvatura suave para a ponta escura)
  const tongue = sweep([
    v(0, -0.011, -0.008),
    v(0, -0.005, 0.005),
    v(0, -0.004, 0.017),
    v(0, -0.007, 0.028),
  ], (t) => [
    0.0066 * Math.sin(Math.PI * Math.pow(t, 0.82)) + 0.0014,
    0.0098 * Math.sin(Math.PI * Math.pow(t, 0.78)) + 0.0018,
  ], {
    seg: 28,
    radial: 22,
    up: across,
    shape: (a, t, rx, ry) => {
      const c = Math.cos(a);
      const s = Math.sin(a);
      const groove = c > 0.35 ? -0.0009 * Math.pow(c, 3) * (1 - t * 0.5) : 0;
      return [c * rx * (c > 0 ? 0.88 : 1.15) + groove, s * ry];
    },
  });

  // Assoalho carnoso dentro da mandíbula inferior abraçando a base da língua (sem vão por baixo!)
  const mouthFloor = sweep([
    v(0, -0.015, -0.006),
    v(0, -0.012, 0.008),
    v(0, -0.010, 0.022),
    v(0, -0.008, 0.032),
  ], (t) => [
    0.0038 + Math.sin(Math.PI * t) * 0.0034,
    0.0082 + Math.sin(Math.PI * t) * 0.0078,
  ], { seg: 20, radial: 16, up: across });

  const eyeRing = eyeRingGeometry();

  const toes = [2.14, 1.93, -1.95, -1.71].map((arc, i) => {
    const radius = BAR_R + 0.0041;
    const points = Array.from({ length: 13 }, (_, j) => {
      const t = j / 12;
      const a = Math.PI / 2 - arc * t;
      return v(Math.sin(t * Math.PI) * (i % 2 ? 0.0017 : -0.0012), -BAR_R + Math.sin(a) * radius, Math.cos(a) * radius);
    });
    const tip = points.at(-1);
    const tangent = tip.clone().sub(points.at(-2)).normalize();
    const center = v(0, -BAR_R - tip.y, -tip.z).normalize();
    const length = i < 2 ? 0.0128 : 0.0110;
    const phase = i < 2 ? Math.PI : 0;
    return {
      toe: sweep(points, (t) => {
        const knuckles = 1 + 0.10 * Math.cos((t - 0.21) * 20) * Math.sin(Math.PI * t);
        return [lerp(0.0056, 0.0029, t) * knuckles, lerp(0.0051, 0.0032, t) * knuckles * (i % 2 ? 0.85 : 1)];
      }, { seg: 28, radial: 18, up: across, phase }),
      claw: sweep([
        tip.clone().addScaledVector(tangent, -0.0028),
        tip.clone().addScaledVector(tangent, length * 0.32).addScaledVector(center, -0.0008),
        tip.clone().addScaledVector(tangent, length * 0.79).addScaledVector(center, 0.0022),
        tip.clone().addScaledVector(tangent, length).addScaledVector(center, 0.0051),
      ], (t) => [lerp(0.0028, 0.00012, Math.pow(t, 0.88)), lerp(0.0030, 0.00014, Math.pow(t, 0.79))], { seg: 18, radial: 16, up: across, phase }),
    };
  });

  G = {
    body: plumageGeometry(),
    bill,
    jaw,
    tongue,
    eyeRing,
    palate,
    mouthFloor,
    throat,
    eye: new THREE.SphereGeometry(0.0091, 36, 24).rotateX(Math.PI / 2),
    lid: new THREE.SphereGeometry(0.0096, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    nostril: new THREE.SphereGeometry(1, 16, 12),
    thigh: new THREE.SphereGeometry(1, 24, 18),
    footPad: new THREE.SphereGeometry(1, 24, 16),
    tarsus: sweep([v(0, 0, 0), v(0, 0.014, -0.003), v(0, 0.030, -0.010)],
      (t) => [lerp(0.0064, 0.0072, t), lerp(0.0058, 0.0074, t)], { seg: 14, radial: 16, up: across }),
    featherPrimary: featherGeometry(0.044, -0.022, 18, { scimitar: -0.024 }),
    feather: featherGeometry(0.036, -0.018, 16),
    featherCovert: featherGeometry(0.030, -0.014, 12),
    featherFlat: featherGeometry(0.026, -0.011, 12),
    featherTail: featherGeometry(0.056, -0.022, 20),
  };

  for (const key of ['featherPrimary', 'feather', 'featherCovert', 'featherFlat', 'featherTail']) {
    const geo = G[key];
    const index = geo.index.array;
    for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
    geo.computeVertexNormals();
  }
  for (const geo of Object.values(G)) geo.userData.keep = true;
  G.toes = toes;
  for (const { toe, claw } of toes) toe.userData.keep = claw.userData.keep = true;
  return G;
}

function mesh(geo, mat, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function buildEyes(head, g, M) {
  return [-1, 1].map((side) => {
    const face = new THREE.Group();
    face.scale.x = side;
    head.add(face);

    // Olho alto sob a coroa baixa, assentado na têmpora larga (Fotos 1, 2 e 3)
    const eye = new THREE.Group();
    eye.position.set(0.0442, 0.0385, 0.0255);
    eye.rotation.set(-0.10, 1.04, -0.05);
    face.add(eye);
    const ring = mesh(g.eyeRing, M.skin, eye);
    ring.castShadow = false;

    const globe = new THREE.Group();
    globe.position.z = -0.0010;
    globe.scale.z = 0.70;
    eye.add(globe);
    mesh(g.eye, M.eye, globe);
    const upper = mesh(g.lid, M.lid, globe);
    const lower = mesh(g.lid, M.lid, globe);
    return { upper, lower };
  });
}

/**
 * Lóbulo mandibular amarelo-ouro pregueado em 3D + pregas internas carnosas da comissura.
 * A pele amarela abraça diretamente a borda posterior da mandíbula inferior (sem fresta azul)
 * e se estica organicamente no canto da boca quando o bico abre (como na Foto 3!), enquanto
 * a parede interna rosada veda completamente as laterais da cavidade oral.
 */
function mouthCorners(head, lappetMat, gapeMat) {
  const rows = 8;
  const cols = 6;
  const stride = cols + 1;
  const sideSize = (rows + 1) * stride;

  const makeSheet = (material, castShadow) => {
    const geo = new THREE.BufferGeometry();
    const pos = new THREE.BufferAttribute(new Float32Array(2 * sideSize * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const uv = new Float32Array(2 * sideSize * 2);
    const indices = [];
    for (let side = 0; side < 2; side++) {
      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const idx = (side * sideSize + r * stride + c) * 2;
          uv[idx] = c / cols;
          uv[idx + 1] = r / rows;
        }
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const a = side * sideSize + r * stride + c;
          const b = a + stride;
          if (side) indices.push(a, a + 1, b, b, a + 1, b + 1);
          else indices.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    }
    geo.setAttribute('position', pos);
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(indices);
    const m = mesh(geo, material, head);
    m.frustumCulled = false;
    m.castShadow = castShadow;
    return { geo, pos, mesh: m };
  };

  const lappet = makeSheet(lappetMat, false);
  const gape = makeSheet(gapeMat, false);

  const front = new THREE.Vector3();
  const back = new THREE.Vector3();
  const pt = new THREE.Vector3();
  const jawPt = new THREE.Vector3();
  const upperPt = new THREE.Vector3();

  return {
    update(billGroup, jaw, open) {
      billGroup.updateMatrix();
      jaw.updateMatrix();
      const openFrac = clamp(open / 0.72, 0, 1.15);

      for (const [si, sign] of [-1, 1].entries()) {
        // 1. Lóbulo mandibular amarelo pregueado: crescente fino e rente à mandíbula quando fechado (Fotos 1-2),
        //    esticando em membrana pregueada triangular no canto da boca quando o bico abre (Foto 3!).
        for (let r = 0; r <= rows; r++) {
          const vFrac = r / rows; // 0 = canto sob o bico superior → 1 = ponta inferior no queixo
          // Contorno anterior ancorado à borda traseira da mandíbula inferior
          const jawRimY = lerp(0.010, -0.025, vFrac);
          const jawRimZ = lerp(0.015, 0.002, vFrac) + Math.sin(vFrac * Math.PI) * 0.004;
          const jawRimX = sign * lerp(0.0226, 0.0145, Math.pow(vFrac, 1.45));
          jawPt.set(jawRimX, jawRimY, jawRimZ).applyMatrix4(jaw.matrix);

          // Âncora na borda posterior do bico superior (em coordenadas de `billGroup`)
          upperPt.set(
            sign * lerp(0.0250, 0.0230, vFrac),
            lerp(0.012, 0.006, vFrac) - BILL_PIVOT.y,
            lerp(0.055, 0.044, vFrac) - BILL_PIVOT.z,
          ).applyMatrix4(billGroup.matrix);

          // Quando aberto, o topo estica até o bico superior e a base acompanha a mandíbula (Foto 3!)
          const upperBlend = Math.pow(1 - vFrac, lerp(2.1, 1.85, clamp(openFrac, 0, 1))) * lerp(0.32, 0.96, clamp(openFrac, 0, 1));
          front.copy(jawPt).lerp(upperPt, upperBlend);

          // Borda posterior em crescente elegante mergulhando nas bochechas largas
          const crescent = Math.sin(vFrac * Math.PI);
          const stripBack = lerp(0.0042, 0.0118, Math.pow(crescent, 0.72)) * (1 + openFrac * 0.36);
          const backY = lerp(0.016, -0.027 - openFrac * 0.008, vFrac);
          const backZ = front.z - stripBack;
          const backX = sign * (lerp(0.0305, 0.0205, Math.pow(vFrac, 1.35)) + crescent * (0.0072 + openFrac * 0.0014));
          back.set(backX, backY, backZ);

          for (let c = 0; c <= cols; c++) {
            const uFrac = c / cols;
            pt.copy(front).lerp(back, uFrac);
            const cushion = Math.sin(uFrac * Math.PI) * crescent;
            const pleat = Math.sin(vFrac * Math.PI * 11) * 0.00038 * cushion;
            pt.x += sign * (cushion * 0.0018 + pleat);
            pt.z += cushion * 0.0018;
            if (uFrac > 0.72) pt.x -= sign * smoothstep(uFrac, 0.72, 1.0) * 0.0030;
            lappet.pos.setXYZ(si * sideSize + r * stride + c, pt.x, pt.y, pt.z);
          }
        }

        // 2. Parede interna rosada da comissura (sobe até o palato para selar 100% o canto interno da boca!)
        gape.mesh.visible = open > 0.03;
        if (gape.mesh.visible) {
          for (let c = 0; c <= cols; c++) {
            const u = c / cols; // 0 = fundo da garganta → 1 = canto frontal interno
            front.set(
              sign * lerp(0.0155, 0.0180, u),
              lerp(0.023, 0.011, u) - BILL_PIVOT.y,
              lerp(0.030, 0.056, u) - BILL_PIVOT.z,
            ).applyMatrix4(billGroup.matrix);
            back.set(
              sign * lerp(0.0148, 0.0168, u),
              lerp(-0.010, 0.008, u),
              lerp(-0.005, 0.020, u),
            ).applyMatrix4(jaw.matrix);
            for (let r = 0; r <= rows; r++) {
              const tv = r / rows;
              pt.copy(front).lerp(back, tv);
              pt.x += sign * Math.sin(Math.PI * tv) * Math.sin(Math.PI * u) * 0.0012;
              gape.pos.setXYZ(si * sideSize + r * stride + c, pt.x, pt.y, pt.z);
            }
          }
        }
      }

      lappet.pos.needsUpdate = true;
      lappet.geo.computeVertexNormals();
      if (gape.mesh.visible) {
        gape.pos.needsUpdate = true;
        gape.geo.computeVertexNormals();
      }
    },
    dispose() {
      lappet.geo.dispose();
      gape.geo.dispose();
    },
  };
}

export function buildBird() {
  const M = birdMaterials();
  const g = geos();
  const root = new THREE.Group();
  const torso = new THREE.Group();
  root.add(torso);

  const trunk = new THREE.Bone();
  const neck = new THREE.Bone();
  const head = new THREE.Bone();
  neck.position.copy(neckBase);
  head.position.copy(headBase).sub(neckBase);
  trunk.add(neck);
  neck.add(head);

  const body = new THREE.SkinnedMesh(g.body, M.body);
  body.add(trunk);
  body.bind(new THREE.Skeleton([trunk, neck, head]));
  body.frustumCulled = false;
  body.castShadow = true;
  body.receiveShadow = true;
  torso.add(body);
  const fluffCtl = addFluff(body, M.body);

  // Bico superior oco articulado (procinésia craniofacial real), palato coanal e faringe fechada
  const billGroup = new THREE.Group();
  billGroup.position.copy(BILL_PIVOT);
  head.add(billGroup);
  mesh(g.bill, [M.beak, M.beakInner], billGroup);
  mesh(g.palate, M.palate, head).castShadow = false;
  mesh(g.throat, M.throat, head).castShadow = false;

  // Mandíbula inferior oca em concha + assoalho carnoso + língua real de arara-azul
  const jaw = new THREE.Group();
  jaw.position.copy(JAW_PIVOT);
  head.add(jaw);
  mesh(g.jaw, [M.beakEdge, M.beakInner], jaw);
  mesh(g.mouthFloor, M.mouth, jaw).castShadow = false;
  const tongue = mesh(g.tongue, M.tongue, jaw, 0, -0.004, -0.001);
  tongue.castShadow = false;

  // Lóbulo mandibular amarelo pregueado em 3D + pregas internas da boca + olhos amendoados
  const corners = mouthCorners(head, M.lappet, M.gape);
  const eyes = buildEyes(head, g, M);

  const marker = new THREE.Object3D();
  marker.position.set(0, 0.036, 0.030);
  head.add(marker);

  // Asas esculpidas de 6 camadas
  const wings = [1, -1].map((side) => {
    const wing = buildWing(M, g);
    wing.root.scale.x = side;
    torso.add(wing.root);
    return wing;
  });

  // Cauda longa graduada em lança (12 retrizes escalonadas + coberteiras dorsais e ventrais)
  const tail = new THREE.Group();
  tail.position.set(0, -0.114, -0.049);
  torso.add(tail);

  const retrices = [];
  const tailLengths = [0.438, 0.388, 0.332, 0.272, 0.216, 0.166];
  const tailWidths = [0.042, 0.040, 0.038, 0.035, 0.032, 0.028];
  for (let i = 5; i >= 0; i--) {
    for (const side of [-1, 1]) {
      const f = feather(
        tail,
        g.featherTail,
        M.tail,
        tailLengths[i],
        tailWidths[i],
        side * (0.0018 + i * 0.0034),
        -i * 0.0016,
        0.002 + i * 0.0022,
      );
      f.rotation.x = -0.025 + i * 0.007;
      retrices.push({ f, side, i });
    }
  }
  for (let i = -3; i <= 3; i++) {
    const a = Math.abs(i);
    const f = feather(tail, g.featherCovert, M.covert, 0.152 - a * 0.015, 0.035, i * 0.0088, 0.024 - a * 0.002, -0.005 + a * 0.0020);
    f.rotation.z = i * 0.095;
    f.rotation.x = 0.01;
  }
  for (let i = -2; i <= 2; i++) {
    const a = Math.abs(i);
    const f = feather(tail, g.featherCovert, M.covert, 0.128 - a * 0.011, 0.036, i * 0.0092, 0.048 - a * 0.003, -0.008 + a * 0.0025);
    f.rotation.z = i * 0.10;
    f.rotation.x = 0.02;
  }
  for (let i = -2; i <= 2; i++) {
    const a = Math.abs(i);
    const f = feather(tail, g.featherFlat, M.underwing, 0.118 - a * 0.012, 0.026, i * 0.0085, 0.006 - a * 0.002, 0.006 + a * 0.0014);
    f.rotation.z = i * 0.075;
    f.rotation.x = 0.14;
  }

  // Pernas e pés zigodáctilos articulados
  const legs = [-1, 1].map((side) => {
    const hip = v(side * 0.026, -0.082, 0.026);
    const foot = new THREE.Group();
    root.add(foot);
    mesh(g.tarsus, M.feet, foot);
    mesh(g.footPad, M.feet, foot, 0, 0.002, 0).scale.set(0.0108, 0.0066, 0.0092);
    const thigh = mesh(g.thigh, M.legPlumage, root);
    const toes = g.toes.map(({ toe, claw }, i) => {
      const joint = new THREE.Group();
      joint.position.set(i % 2 ? 0.0048 : -0.0048, 0.001, 0);
      joint.rotation.y = [-0.18, 0.18, 0.24, -0.24][i] * side;
      foot.add(joint);
      mesh(toe, M.toe, joint);
      mesh(claw, M.claw, joint);
      return joint;
    });
    return { side, hip, foot, thigh, toes };
  });

  const knee = new THREE.Vector3();
  const thighDir = new THREE.Vector3();
  const hip = new THREE.Vector3();
  const state = {
    fly: 0,
    phase: -0.8,
    blink: 2.1,
    blinkLeft: 0,
    tilt: 0,
    tiltTarget: 0,
    nod: 0,
    nodTarget: 0,
    glance: 1.4,
    look: 0,
    jaw: 0,
    flare: 0,
    bank: 0,
    ruffle: 6.3,
    ruffleLeft: 0,
    shrug: 9.2,
    shrugLeft: 0,
    talking: 0,
  };
  const damp = (value, target, rate, dt) => lerp(value, target, 1 - Math.exp(-rate * dt));

  function animate(dt, o = {}) {
    const t = o.t ?? 0;
    const targetFly = clamp(o.fly ?? 0, 0, 1);
    state.fly = damp(state.fly, targetFly, targetFly > state.fly ? 7.5 : 8.0, dt);
    state.flare = damp(state.flare, o.land ?? 0, 9.0, dt);
    state.bank = damp(state.bank, o.bank ?? 0, 7.0, dt);
    const fly = smoothstep(state.fly, 0.005, 0.995);

    const phase = o.phase ?? state.phase;
    const wPhase = phase - 0.26 * Math.sin(phase);
    const stroke = Math.sin(wPhase);
    const downSpeed = Math.max(0, -Math.cos(wPhase));
    const recovery = smoothstep(Math.cos(phase), -0.28, 0.92);
    const pumping = smoothstep(fly, 0.02, 0.78) * (1 - 0.20 * state.flare);

    state.ruffle -= dt;
    if (state.ruffle <= 0 && fly < 0.03) {
      state.ruffle = 8.5 + Math.random() * 11;
      state.ruffleLeft = 0.68;
    }
    state.ruffleLeft = Math.max(0, state.ruffleLeft - dt);
    const ruffle = state.ruffleLeft / 0.68;
    const ruffleEnv = Math.sin(ruffle * Math.PI);
    const shake = Math.sin(ruffle * 26) * ruffleEnv;

    state.shrug -= dt;
    if (state.shrug <= 0 && fly < 0.03 && state.ruffleLeft <= 0) {
      state.shrug = 7 + Math.random() * 10;
      state.shrugLeft = 0.42;
    }
    state.shrugLeft = Math.max(0, state.shrugLeft - dt);
    const shrugEnv = Math.sin((state.shrugLeft / 0.42) * Math.PI);

    const strike = o.strike || 0;
    const idleSpread = (1 - fly) * (shrugEnv * 0.055 + ruffleEnv * 0.045 + strike * 0.14);
    const spread = clamp(fly + idleSpread, 0, 1);

    const flapHz = 3.45 * (o.flap ?? 1) * (1 + 0.18 * state.flare);
    state.phase = fly < 0.015 ? -0.8 : (state.phase + dt * Math.PI * 2 * flapHz * lerp(0.62, 1, fly)) % (Math.PI * 2);

    for (const [i, wing] of wings.entries()) {
      const bank = state.bank * (i === 0 ? 1 : -1);
      const shoulderFlap = pumping * (0.14 + stroke * 0.80 - bank * 0.36) + (1 - fly) * (shrugEnv * 0.09 + strike * 0.22);
      const shoulderSweep = pumping * (0.04 + Math.sin(wPhase + 0.45) * 0.16 - recovery * 0.10 + state.flare * 0.12);
      const wristBend = 0.05 + 0.44 * recovery * pumping + 0.14 * state.flare;
      const wristFlap = pumping * (0.56 * Math.sin(wPhase - 0.72) + 0.08 * state.flare);
      const chordTwist = pumping * (0.08 - 0.26 * Math.cos(phase - 0.20) + state.flare * 0.18);
      const wristTwist = pumping * (-0.18 * Math.cos(phase - 0.55));
      const lag = pumping * (0.032 * Math.sin(wPhase - 0.95) + bank * 0.016);
      const tuck = pumping * recovery * 0.82 * (1 - state.flare * 0.55);
      const liftCurl = pumping * (0.032 * downSpeed + 0.018 * state.flare);
      const flutter = pumping * (0.0045 * downSpeed + 0.003 * state.flare) * Math.sin(t * 28 + i * 1.3);
      const splay = pumping * (0.018 * downSpeed + 0.022 * state.flare);

      wing.pose(spread, shoulderFlap, wristBend, chordTwist, lag, {
        sweep: shoulderSweep,
        wristFlap,
        wristTwist,
        tuck,
        liftCurl,
        flutter,
        splay,
      });
    }

    fluffCtl.setRuffle(ruffleEnv * 0.95 + strike * 0.35);
    const breath = Math.sin(t * 2.55) * (1 - fly);
    const pitch = lerp(0.36, 1.36, fly) + pumping * (0.048 * Math.cos(wPhase - 0.58) - state.flare * 0.46);
    torso.rotation.set(pitch, 0, (1 - fly) * shake * 0.032 + state.bank * fly * 0.40, 'YXZ');
    torso.position.y = -0.014 * pumping * Math.sin(wPhase - 0.52) + breath * 0.0018 - shrugEnv * 0.003;
    torso.scale.set(
      1 + breath * 0.009 + ruffleEnv * 0.042,
      1 - ruffleEnv * 0.012,
      1 + breath * 0.011 + ruffleEnv * 0.028,
    );

    const tailPitch = lerp(0.14, -0.06, fly) + pumping * (0.14 * Math.sin(wPhase - 0.95) + 0.34 * state.flare) - breath * 0.016;
    const tailYaw = state.bank * 0.24;
    const tailRoll = (1 - fly) * (0.018 * Math.sin(t * 1.35) - shake * 0.055) + state.bank * fly * 0.14;
    tail.rotation.set(tailPitch, tailYaw, tailRoll);
    const fanSpread = lerp(0.016, 0.062 + state.flare * 0.068, fly) + ruffleEnv * 0.022;
    for (const { f, side, i } of retrices) {
      f.rotation.z = side * i * fanSpread;
    }

    state.glance -= dt;
    if (state.glance <= 0) {
      state.glance = 1.4 + Math.random() * 3.2;
      state.tiltTarget = Math.random() < 0.58 ? (Math.random() - 0.5) * 0.58 : 0;
      state.nodTarget = Math.random() < 0.45 ? (Math.random() - 0.5) * 0.18 : 0;
    }
    state.tilt = damp(state.tilt, state.tiltTarget, 6.5, dt);
    state.nod = damp(state.nod, state.nodTarget, 5.5, dt);
    state.look = damp(state.look, clamp(o.look ?? 0, -1.07, 1.07), 9.0, dt);
    state.talking = damp(state.talking, o.talk ? 1 : 0, 12.0, dt);

    const syllable = smoothstep(Math.sin(t * 16.5 + 0.65 * Math.sin(t * 4.7)), -0.4, 0.82);
    const speech = state.talking * syllable * (0.72 + 0.28 * Math.sin(t * 8.7));
    const neckPitch = lerp(-0.10, -0.27, fly) - 0.10 * state.flare + state.nod * 0.35 * (1 - fly) + strike * 0.18;
    neck.rotation.set(
      neckPitch + breath * 0.022,
      state.look * 0.24,
      state.tilt * (1 - fly) * 0.28 + shake * 0.035,
      'YXZ',
    );
    head.rotation.set(
      -pitch - neckPitch + lerp(0.04, 0.14, fly) + speech * 0.072 - breath * 0.014 + state.nod * 0.65 * (1 - fly) + strike * 0.34,
      state.look * 0.76,
      state.tilt * (1 - fly) * 0.72 - state.bank * fly * 0.26 - shake * 0.055,
      'YXZ',
    );

    // Mandíbula + procinésia do bico superior: 0 = 100% encaixado e vedado; abre amplo revelando o interior
    const targetJaw = Math.max(speech * 0.62, strike * 0.56, (o.gape || 0) * 1.18);
    state.jaw = damp(state.jaw, targetJaw, 24, dt);
    jaw.rotation.x = state.jaw;
    const openFrac = clamp(state.jaw / 0.72, 0, 1.15);
    // Leve elevação craniofacial do bico superior ao abrir bem a boca (anatomia real de psitacídeos!)
    billGroup.rotation.x = -openFrac * 0.13;
    // Língua bem acomodada na concha da mandíbula, erguendo suavemente ao falar/abrir (Foto 3)
    tongue.rotation.x = -openFrac * (0.08 - 0.06 * Math.sin(t * 12));
    tongue.position.y = -0.001 + openFrac * (0.0030 + 0.0010 * Math.sin(t * 9));
    tongue.position.z = 0.000 + openFrac * (0.0022 + 0.0014 * Math.sin(t * 10));
    corners.update(billGroup, jaw, state.jaw);

    state.blink -= dt;
    if (state.blink <= 0) {
      state.blink = 1.9 + Math.random() * 4.4;
      state.blinkLeft = 0.138;
    }
    state.blinkLeft = Math.max(0, state.blinkLeft - dt);
    const lid = Math.pow(Math.sin((Math.PI * state.blinkLeft) / 0.138), 1.5);
    for (const { upper, lower } of eyes) {
      upper.rotation.x = lerp(-1.63, 0.18, lid);
      lower.rotation.x = lerp(Math.PI + 1.62, Math.PI + 0.14, lid);
    }

    torso.updateMatrix();
    const tuckLegs = smoothstep(state.fly, 0.26, 0.90) * (1 - 0.94 * state.flare);
    for (const leg of legs) {
      const { foot, thigh, side, toes } = leg;
      foot.position.set(
        side * lerp(0.026, 0.028, tuckLegs),
        FEET_Y + tuckLegs * 0.088 - state.flare * 0.010,
        tuckLegs * -0.108 + state.flare * 0.028,
      );
      foot.rotation.x = tuckLegs * 0.58 - state.flare * 0.26;
      foot.updateMatrix();
      knee.set(0, 0.027, -0.009).applyMatrix4(foot.matrix);
      hip.copy(leg.hip).applyMatrix4(torso.matrix);
      thighDir.subVectors(hip, knee);
      const thighLength = thighDir.length();
      thigh.position.copy(knee).lerp(hip, lerp(0.72, 0.50, tuckLegs));
      thigh.quaternion.setFromUnitVectors(up, thighDir.normalize());
      thigh.scale.set(0.0102, thighLength * lerp(0.75, 0.52, tuckLegs) + 0.005, 0.0112);
      for (let i = 0; i < toes.length; i++) {
        toes[i].rotation.x = (i < 2 ? -0.46 : 0.34) * (state.flare * 0.72 + tuckLegs * 0.56);
      }
    }
  }

  animate(0);
  return {
    root,
    head: marker,
    animate,
    dispose() {
      corners.dispose();
      body.skeleton.dispose();
      for (const wing of wings) wing.dispose();
    },
  };
}
