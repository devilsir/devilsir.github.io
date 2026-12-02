import {
  drawDespairVortex,
  drawDoubtFaceoff,
  drawEmperorCloseup,
  drawMonkeyKing,
  drawPerchedCraneTree,
  drawWaterReflection
} from "./artworkScenes.js";
import {
  drawBambooMask,
  drawCraneCloseup,
  drawEmperorOath,
  drawEyeOfFaith,
  drawKrasarangStumble,
  drawNeverestAscent
} from "./artworkScenesExtended.js";
import {
  drawPreludeCoronation,
  drawPreludeFelVision,
  drawPreludeImperialValley,
  drawPreludeJinyuOracle,
  drawPreludeJourneyBegins,
  drawPreludeOracleTerror
} from "./artworkPrelude.js";
import {
  drawPreludeImperialPagoda,
  drawPreludeInkRoad,
  drawPreludeInkWaterfall,
  drawPreludeJinyuCloseup,
  drawPreludeShatteringDemon
} from "./artworkPreludeExtra.js";
import {
  drawPart3AmberEpiphany,
  drawPart3BlackOx,
  drawPart3CliffResolve,
  drawPart3KypariAmberRain,
  drawPart3LegionHorizon,
  drawPart3MantidAmbush,
  drawPart3SerpentSpine,
  drawPart3ShaOfFear,
  drawPart3ShaohaoHesitates,
  drawPart3WastelandMarch
} from "./artworkPart3.js";
import {
  drawPart4GongArrival,
  drawPart4HumilityAnswer,
  drawPart4LegionMarch,
  drawPart4ShadoPanTraining,
  drawPart4ShaOfAnger,
  drawPart4StaffChallenge,
  drawPart4SunderingDeparture,
  drawPart4ThreeShasAttack,
  drawPart4WarriorSacrifice,
  drawPart4XuenQuestion
} from "./artworkPart4.js";
import {
  drawPart5BeholdPandariaFinale,
  drawPart5BurdensOfPeople,
  drawPart5BurningValeCrowd,
  drawPart5EyeMemoryYulon,
  drawPart5FelMeteorsTemple,
  drawPart5FlowerInHands,
  drawPart5HeartOfPandaria,
  drawPart5IslandAndLegacy,
  drawPart5MistsEnvelopPandaria,
  drawPart5SacredHallEnlightenment
} from "./artworkPart5.js";
let paperPatternCanvas = null;
function getPaperGrainCanvas() {
  if (typeof document === "undefined") return null;
  if (paperPatternCanvas) return paperPatternCanvas;
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  let seed = 42197;
  const rand = () => {
    seed = seed * 1664525 + 1013904223 >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < data.length; i += 4) {
    const grain = (rand() - 0.5) * 52;
    const base = 136 + grain;
    data[i] = Math.max(0, Math.min(255, base + 9));
    data[i + 1] = Math.max(0, Math.min(255, base + 1));
    data[i + 2] = Math.max(0, Math.min(255, base - 14));
    data[i + 3] = 30;
  }
  ctx.putImageData(img, 0, 0);
  ctx.strokeStyle = "rgba(64, 49, 30, 0.09)";
  ctx.lineWidth = 0.75;
  for (let i = 0; i < 110; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 7 + rand() * 26;
    const ang = (rand() - 0.5) * 0.45 + (i % 3 === 0 ? Math.PI / 2 : 0);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  paperPatternCanvas = c;
  return c;
}
function drawTaperedBrushPath(ctx, pts, maxHalfWidth, fill, taperPower = 0.75) {
  if (pts.length < 3) return;
  const left = [];
  const right = [];
  for (let i = 0; i < pts.length; i += 1) {
    const p = pts[i];
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const u = i / (pts.length - 1);
    const width = Math.pow(Math.sin(u * Math.PI), taperPower) * maxHalfWidth;
    left.push({ x: p.x + nx * width, y: p.y + ny * width });
    right.push({ x: p.x - nx * width, y: p.y - ny * width });
  }
  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  for (let i = 1; i < left.length; i += 1) {
    ctx.lineTo(left[i].x, left[i].y);
  }
  for (let i = right.length - 1; i >= 0; i -= 1) {
    ctx.lineTo(right[i].x, right[i].y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function drawCurledCloud(ctx, cx, cy, radius, fill, stroke, highlight, flip = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(flip, 1);
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(0, radius * 0.08, radius * 1.32, radius * 0.74, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.7, 0, Math.PI * 2);
  ctx.arc(radius * 0.64, radius * 0.14, radius * 0.54, 0, Math.PI * 2);
  ctx.arc(-radius * 0.66, radius * 0.18, radius * 0.5, 0, Math.PI * 2);
  ctx.arc(radius * 0.16, -radius * 0.34, radius * 0.46, 0, Math.PI * 2);
  ctx.arc(-radius * 0.32, -radius * 0.24, radius * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = highlight;
  ctx.beginPath();
  ctx.arc(radius * 0.08, -radius * 0.26, radius * 0.44, 0, Math.PI * 2);
  ctx.arc(-radius * 0.42, -radius * 0.14, radius * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const spiralA = [];
  for (let i = 0; i <= 42; i += 1) {
    const t = i / 42;
    const a = t * Math.PI * 2.85 + 0.2;
    const r = radius * 0.54 * (1 - t * 0.78);
    spiralA.push({
      x: -radius * 0.34 + Math.cos(a) * r,
      y: radius * 0.06 + Math.sin(a) * r * 0.92
    });
  }
  drawTaperedBrushPath(ctx, spiralA, Math.max(1.8, radius * 0.052), stroke, 0.65);
  const spiralB = [];
  for (let i = 0; i <= 34; i += 1) {
    const t = i / 34;
    const a = -t * Math.PI * 2.35 + 0.65;
    const r = radius * 0.4 * (1 - t * 0.76);
    spiralB.push({
      x: radius * 0.52 + Math.cos(a) * r,
      y: radius * 0.14 + Math.sin(a) * r * 0.9
    });
  }
  drawTaperedBrushPath(ctx, spiralB, Math.max(1.4, radius * 0.042), stroke, 0.7);
  ctx.restore();
}
function drawSkyWash(ctx, w, h, palette, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, palette.skyTop);
  grad.addColorStop(0.52, palette.skyBottom);
  grad.addColorStop(1, palette.skyTop);
  ctx.fillStyle = grad;
  ctx.fillRect(-w * 0.15, -h * 0.15, w * 1.3, h * 1.3);
  const glowX = w * (0.5 + Math.sin(time * 0.12) * 0.02);
  const glowY = h * 0.3;
  const rad = ctx.createRadialGradient(glowX, glowY, w * 0.02, glowX, glowY, w * 0.56);
  rad.addColorStop(0, `${palette.highlight}70`);
  rad.addColorStop(0.45, `${palette.highlight}22`);
  rad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rad;
  ctx.fillRect(-w * 0.15, -h * 0.15, w * 1.3, h * 1.3);
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = palette.cloudFill;
  for (let i = 0; i < 5; i += 1) {
    const by = h * (0.1 + i * 0.2);
    ctx.beginPath();
    ctx.ellipse(
      w * (0.2 + i * 0.16),
      by,
      w * 0.44,
      h * 0.075,
      (i % 2 === 0 ? 1 : -1) * 0.05,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();
}
function drawSpiralCloudsLayer(ctx, w, h, palette, time) {
  const drift = time * 11 % (w * 1.45);
  const clouds = [
    { x: 0.15, y: 0.74, r: 0.145, flip: 1, speed: 0.78 },
    { x: 0.34, y: 0.46, r: 0.11, flip: -1, speed: 0.52 },
    { x: 0.8, y: 0.7, r: 0.155, flip: -1, speed: 0.68 },
    { x: 0.9, y: 0.33, r: 0.105, flip: 1, speed: 0.86 },
    { x: 0.04, y: 0.3, r: 0.118, flip: 1, speed: 0.58 },
    { x: 0.58, y: 0.21, r: 0.095, flip: -1, speed: 0.44 }
  ];
  for (const c of clouds) {
    const px = (c.x * w + drift * c.speed + w * 0.22) % (w * 1.45) - w * 0.22;
    const py = c.y * h + Math.sin(time * 0.48 + c.x * 10) * h * 0.011;
    drawCurledCloud(
      ctx,
      px,
      py,
      w * c.r,
      palette.cloudFill,
      palette.cloudStroke,
      palette.highlight,
      c.flip
    );
  }
}
function drawCliffPine(ctx, x, y, scale, inkColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = inkColor;
  ctx.fillStyle = inkColor;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(6, -12, 18, -16);
  ctx.moveTo(5, -9);
  ctx.quadraticCurveTo(-4, -15, -14, -14);
  ctx.stroke();
  for (const [px, py, rx, ry] of [
    [18, -18, 12, 4.2],
    [10, -23, 10, 3.8],
    [-14, -15, 11, 3.8],
    [1, -26, 9, 3.5]
  ]) {
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawDistantPeaks(ctx, w, h, palette) {
  ctx.save();
  ctx.fillStyle = palette.mountainFar;
  ctx.beginPath();
  ctx.moveTo(-w * 0.2, h * 1.1);
  const farSpirePts = [
    [-0.12, 0.6],
    [-0.02, 0.38],
    [0.04, 0.34],
    [0.11, 0.49],
    [0.18, 0.28],
    [0.23, 0.25],
    [0.3, 0.48],
    [0.37, 0.21],
    [0.42, 0.18],
    [0.49, 0.45],
    [0.59, 0.3],
    [0.64, 0.32],
    [0.72, 0.5],
    [0.82, 0.23],
    [0.87, 0.24],
    [0.95, 0.43],
    [1.08, 0.36],
    [1.2, 0.62]
  ];
  for (const [px, py] of farSpirePts) {
    ctx.lineTo(px * w, py * h);
  }
  ctx.lineTo(w * 1.2, h * 1.1);
  ctx.closePath();
  ctx.fill();
  const farMist = ctx.createLinearGradient(0, h * 0.28, 0, h * 0.8);
  farMist.addColorStop(0, "rgba(0,0,0,0)");
  farMist.addColorStop(1, `${palette.skyBottom}AA`);
  ctx.fillStyle = farMist;
  ctx.fillRect(-w * 0.2, h * 0.28, w * 1.4, h * 0.56);
  ctx.fillStyle = palette.mountainMid;
  ctx.beginPath();
  ctx.moveTo(-w * 0.2, h * 1.1);
  const midPts = [
    [-0.12, 0.78],
    [0.06, 0.55],
    [0.12, 0.57],
    [0.19, 0.68],
    [0.34, 0.42],
    [0.41, 0.37],
    [0.46, 0.41],
    [0.54, 0.69],
    [0.67, 0.56],
    [0.77, 0.44],
    [0.83, 0.46],
    [0.93, 0.65],
    [1.06, 0.52],
    [1.2, 0.78]
  ];
  for (const [px, py] of midPts) {
    ctx.lineTo(px * w, py * h);
  }
  ctx.lineTo(w * 1.2, h * 1.1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `${palette.inkDark}44`;
  ctx.beginPath();
  ctx.moveTo(w * 0.41, h * 0.37);
  ctx.lineTo(w * 0.46, h * 0.41);
  ctx.lineTo(w * 0.54, h * 0.69);
  ctx.lineTo(w * 0.42, h * 0.75);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.77, h * 0.44);
  ctx.lineTo(w * 0.83, h * 0.46);
  ctx.lineTo(w * 0.93, h * 0.65);
  ctx.lineTo(w * 0.79, h * 0.74);
  ctx.closePath();
  ctx.fill();
  drawCliffPine(ctx, w * 0.415, h * 0.375, w * 1e-3, `${palette.inkDark}B0`);
  drawCliffPine(ctx, w * 0.78, h * 0.445, w * 85e-5, `${palette.inkDark}99`);
  const mist = ctx.createLinearGradient(0, h * 0.52, 0, h * 0.96);
  mist.addColorStop(0, "rgba(0,0,0,0)");
  mist.addColorStop(0.68, `${palette.skyBottom}88`);
  mist.addColorStop(1, `${palette.skyBottom}D8`);
  ctx.fillStyle = mist;
  ctx.fillRect(-w * 0.2, h * 0.52, w * 1.4, h * 0.5);
  ctx.restore();
}
function drawSnowSummit(ctx, w, h, palette) {
  ctx.save();
  const rockGrad = ctx.createLinearGradient(w * 0.36, h * 0.68, w * 0.62, h * 1.12);
  rockGrad.addColorStop(0, "#786650");
  rockGrad.addColorStop(0.38, "#514334");
  rockGrad.addColorStop(0.75, "#30271E");
  rockGrad.addColorStop(1, "#1A1612");
  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.32, h * 1.15);
  ctx.lineTo(w * 0.385, h * 0.91);
  ctx.lineTo(w * 0.422, h * 0.785);
  ctx.lineTo(w * 0.46, h * 0.745);
  ctx.lineTo(w * 0.478, h * 0.692);
  ctx.lineTo(w * 0.502, h * 0.676);
  ctx.lineTo(w * 0.528, h * 0.69);
  ctx.lineTo(w * 0.558, h * 0.768);
  ctx.lineTo(w * 0.594, h * 0.842);
  ctx.lineTo(w * 0.68, h * 1.15);
  ctx.closePath();
  ctx.fill();
  const litFacetGrad = ctx.createLinearGradient(w * 0.41, h * 0.7, w * 0.49, h * 0.96);
  litFacetGrad.addColorStop(0, "rgba(165, 146, 118, 0.62)");
  litFacetGrad.addColorStop(0.6, "rgba(110, 94, 72, 0.38)");
  litFacetGrad.addColorStop(1, "rgba(65, 55, 42, 0.05)");
  ctx.fillStyle = litFacetGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.422, h * 0.785);
  ctx.lineTo(w * 0.478, h * 0.692);
  ctx.lineTo(w * 0.496, h * 0.76);
  ctx.lineTo(w * 0.462, h * 0.885);
  ctx.lineTo(w * 0.395, h * 0.965);
  ctx.closePath();
  ctx.fill();
  const shadowFacetGrad = ctx.createLinearGradient(w * 0.5, h * 0.68, w * 0.64, h * 1.12);
  shadowFacetGrad.addColorStop(0, "rgba(18, 22, 20, 0.68)");
  shadowFacetGrad.addColorStop(0.55, "rgba(14, 15, 14, 0.84)");
  shadowFacetGrad.addColorStop(1, "rgba(10, 10, 9, 0.95)");
  ctx.fillStyle = shadowFacetGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.502, h * 0.676);
  ctx.lineTo(w * 0.528, h * 0.69);
  ctx.lineTo(w * 0.558, h * 0.768);
  ctx.lineTo(w * 0.594, h * 0.842);
  ctx.lineTo(w * 0.68, h * 1.15);
  ctx.lineTo(w * 0.484, h * 1.15);
  ctx.lineTo(w * 0.514, h * 0.855);
  ctx.lineTo(w * 0.494, h * 0.748);
  ctx.closePath();
  ctx.fill();
  const snowGrad = ctx.createLinearGradient(w * 0.44, h * 0.675, w * 0.53, h * 0.78);
  snowGrad.addColorStop(0, "#F7F3E6");
  snowGrad.addColorStop(0.5, palette.highlight);
  snowGrad.addColorStop(1, "rgba(185, 194, 178, 0.78)");
  ctx.fillStyle = snowGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.472, h * 0.702);
  ctx.lineTo(w * 0.502, h * 0.676);
  ctx.lineTo(w * 0.528, h * 0.69);
  ctx.lineTo(w * 0.514, h * 0.722);
  ctx.lineTo(w * 0.486, h * 0.734);
  ctx.lineTo(w * 0.456, h * 0.768);
  ctx.lineTo(w * 0.435, h * 0.788);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(42, 56, 52, 0.25)";
  ctx.beginPath();
  ctx.moveTo(w * 0.486, h * 0.734);
  ctx.lineTo(w * 0.514, h * 0.722);
  ctx.lineTo(w * 0.526, h * 0.692);
  ctx.lineTo(w * 0.504, h * 0.705);
  ctx.closePath();
  ctx.fill();
  drawTaperedBrushPath(
    ctx,
    [
      { x: w * 0.458, y: h * 0.788 },
      { x: w * 0.476, y: h * 0.842 },
      { x: w * 0.462, y: h * 0.912 },
      { x: w * 0.444, y: h * 0.992 }
    ],
    w * 46e-4,
    "rgba(244, 238, 224, 0.68)",
    0.8
  );
  drawTaperedBrushPath(
    ctx,
    [
      { x: w * 0.526, y: h * 0.738 },
      { x: w * 0.55, y: h * 0.812 },
      { x: w * 0.542, y: h * 0.885 }
    ],
    w * 36e-4,
    "rgba(218, 234, 224, 0.42)",
    0.8
  );
  drawTaperedBrushPath(
    ctx,
    [
      { x: w * 0.335, y: h * 1.12 },
      { x: w * 0.385, y: h * 0.91 },
      { x: w * 0.422, y: h * 0.785 },
      { x: w * 0.478, y: h * 0.692 },
      { x: w * 0.502, y: h * 0.676 },
      { x: w * 0.528, y: h * 0.69 },
      { x: w * 0.558, y: h * 0.768 },
      { x: w * 0.594, y: h * 0.842 },
      { x: w * 0.66, y: h * 1.12 }
    ],
    Math.max(1.8, w * 3e-3),
    "rgba(20, 18, 16, 0.88)",
    0.35
  );
  const cragMist = ctx.createLinearGradient(0, h * 0.86, 0, h * 1.12);
  cragMist.addColorStop(0, "rgba(0,0,0,0)");
  cragMist.addColorStop(1, `${palette.skyBottom}88`);
  ctx.fillStyle = cragMist;
  ctx.fillRect(w * 0.3, h * 0.86, w * 0.42, h * 0.28);
  ctx.restore();
}
function drawEmperorSummit(ctx, w, h, palette, time) {
  ctx.save();
  const cx = w * 0.502;
  const baseY = h * 0.684;
  const s = w * 142e-5;
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  const wind = Math.sin(time * 3.1) * 9.5;
  const windSoft = Math.cos(time * 2.2) * 4.5;
  const sleeveLift = Math.sin(time * 1.8) * 2.4;
  const rimAura = ctx.createRadialGradient(0, -48, 6, 0, -44, 62);
  rimAura.addColorStop(0, "rgba(182, 250, 224, 0.24)");
  rimAura.addColorStop(0.55, "rgba(242, 232, 206, 0.09)");
  rimAura.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = rimAura;
  ctx.beginPath();
  ctx.arc(0, -44, 62, 0, Math.PI * 2);
  ctx.fill();
  const shadowGrad = ctx.createRadialGradient(2, 2, 4, 2, 2, 28);
  shadowGrad.addColorStop(0, "rgba(15, 14, 12, 0.78)");
  shadowGrad.addColorStop(0.6, "rgba(18, 17, 15, 0.35)");
  shadowGrad.addColorStop(1, "rgba(18, 17, 15, 0)");
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(2, 2.5, 29, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  const cloakGrad = ctx.createLinearGradient(-22, -48, 44 + wind, 0);
  cloakGrad.addColorStop(0, "#1C1B1A");
  cloakGrad.addColorStop(0.45, "#2A2724");
  cloakGrad.addColorStop(0.85, "rgba(34, 30, 27, 0.88)");
  cloakGrad.addColorStop(1, "rgba(42, 37, 32, 0.42)");
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -4);
  ctx.bezierCurveTo(-28, -18, -24, -36, -16, -48);
  ctx.lineTo(17, -48);
  ctx.bezierCurveTo(28 + wind * 0.4, -32, 36 + wind * 0.85, -18, 44 + wind * 1.15, -3 + windSoft * 0.35);
  ctx.quadraticCurveTo(22 + wind * 0.35, 3, -18, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(26, 23, 20, 0.28)";
  ctx.beginPath();
  ctx.moveTo(24 + wind * 0.4, -18);
  ctx.quadraticCurveTo(42 + wind * 1.1, -12, 54 + wind * 1.3, -4);
  ctx.quadraticCurveTo(36 + wind * 0.7, 2, 16, -2);
  ctx.closePath();
  ctx.fill();
  for (const [bx, rot] of [
    [-9.5, -0.1],
    [10, 0.1]
  ]) {
    const bootGrad = ctx.createLinearGradient(bx - 6, -4, bx + 6, 4);
    bootGrad.addColorStop(0, "#36302B");
    bootGrad.addColorStop(1, "#12100E");
    ctx.fillStyle = bootGrad;
    ctx.beginPath();
    ctx.ellipse(bx, 1, 7.2, 3.6, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  const robeGrad = ctx.createLinearGradient(-16, -48, 22, -2);
  robeGrad.addColorStop(0, "#F7F1E2");
  robeGrad.addColorStop(0.42, "#E8DEC6");
  robeGrad.addColorStop(0.76, "#C9BA9C");
  robeGrad.addColorStop(1, "#98886E");
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(-15, -2);
  ctx.bezierCurveTo(-19, -15, -18, -32, -14, -47);
  ctx.lineTo(14, -47);
  ctx.bezierCurveTo(19, -31, 22 + wind * 0.28, -14, 24 + wind * 0.42, -1);
  ctx.quadraticCurveTo(5, 3.2, -15, -2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(64, 52, 38, 0.24)";
  ctx.beginPath();
  ctx.moveTo(4, -22);
  ctx.quadraticCurveTo(11 + wind * 0.18, -12, 16 + wind * 0.3, -1);
  ctx.lineTo(24 + wind * 0.42, -1);
  ctx.quadraticCurveTo(19 + wind * 0.2, -13, 14, -22);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-7, -21);
  ctx.quadraticCurveTo(-5, -11, -9, -1.5);
  ctx.lineTo(-2, -1);
  ctx.quadraticCurveTo(-1, -11, -3, -21);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 252, 244, 0.72)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-14, -44);
  ctx.quadraticCurveTo(-17, -22, -14, -3);
  ctx.stroke();
  drawTaperedBrushPath(
    ctx,
    [
      { x: -14, y: -47 },
      { x: -17.5, y: -26 },
      { x: -15, y: -2 }
    ],
    1.5,
    palette.inkDark,
    0.4
  );
  drawTaperedBrushPath(
    ctx,
    [
      { x: 14, y: -47 },
      { x: 19.5 + wind * 0.18, y: -24 },
      { x: 24 + wind * 0.42, y: -1 }
    ],
    1.7,
    palette.inkDark,
    0.4
  );
  ctx.strokeStyle = "#25211D";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-11, -46);
  ctx.lineTo(8, -28);
  ctx.moveTo(11, -46);
  ctx.lineTo(1, -35);
  ctx.stroke();
  const goldGrad = ctx.createLinearGradient(-12, -46, 12, -26);
  goldGrad.addColorStop(0, "#F0D388");
  goldGrad.addColorStop(0.5, "#C89E44");
  goldGrad.addColorStop(1, "#8D6A26");
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-9.5, -45.5);
  ctx.lineTo(7, -29.5);
  ctx.moveTo(9.5, -45.5);
  ctx.lineTo(1.5, -36.5);
  ctx.stroke();
  ctx.strokeStyle = "rgba(186, 146, 62, 0.65)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(-5, -10, 4.2, 0.3, Math.PI * 1.75);
  ctx.arc(8 + wind * 0.14, -9.5, 4.4, 0.25, Math.PI * 1.75);
  ctx.stroke();
  ctx.fillStyle = "rgba(30, 24, 18, 0.34)";
  ctx.beginPath();
  ctx.moveTo(-16, -21);
  ctx.quadraticCurveTo(0, -17.5, 17, -21);
  ctx.lineTo(18, -16.5);
  ctx.quadraticCurveTo(0, -14.5, -16.5, -16.5);
  ctx.closePath();
  ctx.fill();
  const obiGrad = ctx.createLinearGradient(-16, -31, 16, -20);
  obiGrad.addColorStop(0, "#322C26");
  obiGrad.addColorStop(0.5, "#191614");
  obiGrad.addColorStop(1, "#0F0D0C");
  ctx.fillStyle = obiGrad;
  ctx.beginPath();
  ctx.moveTo(-16, -30.5);
  ctx.quadraticCurveTo(0, -28, 16, -30.5);
  ctx.lineTo(17.2, -20.8);
  ctx.quadraticCurveTo(0, -18.5, -17.2, -20.8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#A83226";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-16, -29.2);
  ctx.quadraticCurveTo(0, -27, 16, -29.2);
  ctx.stroke();
  const medGrad = ctx.createRadialGradient(-1.5, -26.5, 0.8, 0, -25, 6);
  medGrad.addColorStop(0, "#F8E39E");
  medGrad.addColorStop(0.6, "#C89B40");
  medGrad.addColorStop(1, "#75561C");
  ctx.fillStyle = medGrad;
  ctx.beginPath();
  ctx.arc(0, -25, 5.4, 0, Math.PI * 2);
  ctx.fill();
  const jadeCabGrad = ctx.createRadialGradient(-0.8, -26, 0.4, 0, -25, 3);
  jadeCabGrad.addColorStop(0, "#9EF7D7");
  jadeCabGrad.addColorStop(0.65, "#1C8566");
  jadeCabGrad.addColorStop(1, "#0A3B2D");
  ctx.fillStyle = jadeCabGrad;
  ctx.beginPath();
  ctx.arc(0, -25, 2.7, 0, Math.PI * 2);
  ctx.fill();
  drawTaperedBrushPath(
    ctx,
    [
      { x: 5, y: -21 },
      { x: 10 + wind * 0.32, y: -14 },
      { x: 16 + wind * 0.62, y: -6 }
    ],
    2.1,
    "#8E261C",
    0.55
  );
  for (const side of [-1, 1]) {
    const tipY = -58 + side * sleeveLift;
    const sleeveGrad = ctx.createLinearGradient(
      side * 12,
      -52,
      side * 38,
      -34 + side * sleeveLift
    );
    sleeveGrad.addColorStop(0, side === -1 ? "#36302A" : "#26221E");
    sleeveGrad.addColorStop(0.55, "#1C1916");
    sleeveGrad.addColorStop(1, "#100E0D");
    ctx.fillStyle = sleeveGrad;
    ctx.beginPath();
    ctx.moveTo(side * 12, -47);
    ctx.bezierCurveTo(side * 22, -53, side * 32, -57, side * 40, tipY);
    ctx.lineTo(side * 37, tipY + 12);
    ctx.bezierCurveTo(
      side * 28 + wind * 0.16,
      tipY + 23,
      side * 20,
      -35,
      side * 13,
      -31
    );
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(232, 222, 200, 0.55)";
    ctx.beginPath();
    ctx.moveTo(side * 37, tipY + 10);
    ctx.quadraticCurveTo(side * 32, tipY + 14, side * 29, tipY + 12);
    ctx.lineTo(side * 33, tipY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(218, 240, 228, 0.35)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(side * 13, -47);
    ctx.quadraticCurveTo(side * 26, -54, side * 39, tipY);
    ctx.stroke();
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(side * 33, tipY + 2);
    ctx.lineTo(side * 30, tipY + 11.5);
    ctx.stroke();
    ctx.fillStyle = "#191715";
    ctx.beginPath();
    ctx.ellipse(side * 42, tipY + 4, 4.4, 3.3, side * -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2A2521";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(side * 43, tipY + 2);
    ctx.lineTo(side * 47.5, tipY - 1);
    ctx.moveTo(side * 44, tipY + 4);
    ctx.lineTo(side * 48, tipY + 3.2);
    ctx.moveTo(side * 42, tipY + 1);
    ctx.lineTo(side * 44, tipY - 3);
    ctx.stroke();
  }
  const mantleGrad = ctx.createLinearGradient(-16, -55, 16, -44);
  mantleGrad.addColorStop(0, "#332E28");
  mantleGrad.addColorStop(0.55, "#1B1815");
  mantleGrad.addColorStop(1, "#100E0D");
  ctx.fillStyle = mantleGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -46);
  ctx.bezierCurveTo(-14, -55, 14, -55, 18, -46);
  ctx.quadraticCurveTo(0, -41, -18, -46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(12, 10, 9, 0.45)";
  ctx.beginPath();
  ctx.ellipse(0, -48.5, 9, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const side of [-1, 1]) {
    const earGrad = ctx.createRadialGradient(
      side * 9.5,
      -69.5,
      0.5,
      side * 8.8,
      -68,
      5.4
    );
    earGrad.addColorStop(0, "#4A433B");
    earGrad.addColorStop(0.58, "#1B1815");
    earGrad.addColorStop(1, "#0D0B0A");
    ctx.fillStyle = earGrad;
    ctx.beginPath();
    ctx.ellipse(side * 9, -68.2, 4.5, 4.2, side * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(168, 248, 222, 0.42)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(side * 9, -68.2, 4.3, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();
  }
  const faceGrad = ctx.createRadialGradient(-3.2, -64, 1.8, 0.5, -59, 14.5);
  faceGrad.addColorStop(0, "#FFFDF5");
  faceGrad.addColorStop(0.54, "#EFE5D1");
  faceGrad.addColorStop(0.84, "#C2B49A");
  faceGrad.addColorStop(1, "#8D806A");
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(0, -70.8);
  ctx.bezierCurveTo(7.4, -70.6, 10.8, -65.4, 10.4, -60.2);
  ctx.lineTo(12.8, -57.6);
  ctx.lineTo(11.1, -55.8);
  ctx.lineTo(12.2, -53.2);
  ctx.bezierCurveTo(10.6, -51.4, 8.2, -50.2, 5.2, -49.2);
  ctx.quadraticCurveTo(0, -47.2, -5.2, -49.2);
  ctx.bezierCurveTo(-8.2, -50.2, -10.6, -51.4, -12.2, -53.2);
  ctx.lineTo(-11.1, -55.8);
  ctx.lineTo(-12.8, -57.6);
  ctx.lineTo(-10.4, -60.2);
  ctx.bezierCurveTo(-10.8, -65.4, -7.4, -70.6, 0, -70.8);
  ctx.closePath();
  ctx.fill();
  const jadeBounce = ctx.createLinearGradient(0, -71, 0, -56);
  jadeBounce.addColorStop(0, "rgba(134, 248, 214, 0.34)");
  jadeBounce.addColorStop(1, "rgba(134, 248, 214, 0)");
  ctx.fillStyle = jadeBounce;
  ctx.fill();
  ctx.strokeStyle = "rgba(24, 21, 18, 0.78)";
  ctx.lineWidth = 1.45;
  ctx.stroke();
  for (const side of [-1, 1]) {
    const patchGrad = ctx.createRadialGradient(
      side * 4.4,
      -59.8,
      0.6,
      side * 4.4,
      -59.5,
      4.4
    );
    patchGrad.addColorStop(0, "#141210");
    patchGrad.addColorStop(0.72, "rgba(24, 21, 18, 0.92)");
    patchGrad.addColorStop(1, "rgba(32, 28, 24, 0.18)");
    ctx.fillStyle = patchGrad;
    ctx.beginPath();
    ctx.moveTo(side * 1.4, -61.2);
    ctx.lineTo(side * 6.8, -62);
    ctx.lineTo(side * 8.2, -58.6);
    ctx.lineTo(side * 3.8, -56.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFF9E8";
    ctx.beginPath();
    ctx.arc(side * 4.2, -59.7, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#171513";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(side * 1.3, -62);
    ctx.quadraticCurveTo(side * 4.5, -63.6, side * 7.8, -61.8);
    ctx.stroke();
  }
  ctx.fillStyle = "#1D1A17";
  ctx.beginPath();
  ctx.ellipse(0, -55.4, 2.3, 1.45, 0, 0, Math.PI * 2);
  ctx.fill();
  drawTaperedBrushPath(
    ctx,
    [
      { x: -7.2, y: -52.5 },
      { x: 0, y: -53.9 },
      { x: 7.8 + wind * 0.08, y: -52.2 }
    ],
    1.55,
    "#24201C",
    0.55
  );
  drawTaperedBrushPath(
    ctx,
    [
      { x: 0, y: -51.4 },
      { x: 0.9 + wind * 0.07, y: -45.2 },
      { x: 2.4 + wind * 0.17, y: -38.8 }
    ],
    2.6,
    "#1A1714",
    0.45
  );
  drawTaperedBrushPath(
    ctx,
    [
      { x: -0.5, y: -50.5 },
      { x: 0.4 + wind * 0.06, y: -45 },
      { x: 1.4 + wind * 0.14, y: -40.8 }
    ],
    0.75,
    "rgba(234, 226, 210, 0.55)",
    0.6
  );
  ctx.fillStyle = "#1A1715";
  ctx.beginPath();
  ctx.arc(0, -72.5, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.roundRect(-4.3, -71.5, 8.6, 2.6, 1);
  ctx.fill();
  const ribbonPts = [];
  const ribbonSubPts = [];
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    const wx = 2 + t * (62 + wind * 1.45);
    const wy = -72 - Math.sin(t * Math.PI * 1.15) * 9 + Math.sin(time * 4.5 - t * 4.2) * 5.2 * t;
    ribbonPts.push({ x: wx, y: wy });
    ribbonSubPts.push({
      x: 2 + t * (48 + wind * 1.15),
      y: wy + 3.5 + t * 5 + Math.cos(time * 4.2 - t * 3.5) * 3 * t
    });
  }
  drawTaperedBrushPath(ctx, ribbonPts, 3.8, "rgba(22, 19, 17, 0.92)", 0.55);
  drawTaperedBrushPath(ctx, ribbonSubPts, 2.2, "rgba(156, 46, 36, 0.72)", 0.65);
  ctx.restore();
}
function drawEmperorRunner(ctx, w, h, palette, time) {
  ctx.save();
  const cx = w * 0.41;
  const cy = h * 0.725;
  const s = w * 182e-5;
  const stride = Math.sin(time * 6.4);
  const bob = Math.abs(Math.cos(time * 6.4)) * 6.5;
  ctx.translate(cx, cy - bob * s);
  ctx.scale(s, s);
  const groundShadow = ctx.createRadialGradient(-4, 49 + bob, 6, -4, 49 + bob, 54);
  groundShadow.addColorStop(0, "rgba(18, 16, 14, 0.55)");
  groundShadow.addColorStop(0.65, "rgba(18, 16, 14, 0.2)");
  groundShadow.addColorStop(1, "rgba(18, 16, 14, 0)");
  ctx.fillStyle = groundShadow;
  ctx.beginPath();
  ctx.ellipse(-4, 49 + bob, 54, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let d = 0; d < 3; d += 1) {
    const dustPhase = (time * 2.2 + d * 0.33) % 1;
    ctx.fillStyle = `rgba(110, 98, 78, ${(1 - dustPhase) * 0.28})`;
    ctx.beginPath();
    ctx.ellipse(
      -34 - dustPhase * 46,
      44 + bob - dustPhase * 12,
      8 + dustPhase * 14,
      4 + dustPhase * 5,
      -0.15,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.strokeStyle = "#1A1715";
  ctx.lineWidth = 10.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-10, -22);
  ctx.lineTo(-27, -11 - stride * 7);
  ctx.lineTo(-37, -14 - stride * 9);
  ctx.stroke();
  const bKneeX = -18 - stride * 12;
  const bKneeY = 29;
  const bFootX = -32 - stride * 19;
  const bFootY = 43;
  const backLegGrad = ctx.createLinearGradient(-4, 12, bFootX, bFootY);
  backLegGrad.addColorStop(0, "#2E2822");
  backLegGrad.addColorStop(0.6, "#1B1815");
  backLegGrad.addColorStop(1, "#100E0D");
  ctx.fillStyle = backLegGrad;
  ctx.beginPath();
  ctx.moveTo(-10, 10);
  ctx.quadraticCurveTo(bKneeX - 8, bKneeY - 4, bFootX - 4, bFootY - 3);
  ctx.lineTo(bFootX + 5, bFootY + 4);
  ctx.quadraticCurveTo(bKneeX + 7, bKneeY + 5, 4, 14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(bFootX - 1, bFootY + 2, 8.5, 4.4, -0.35, 0, Math.PI * 2);
  ctx.fill();
  const underCloakGrad = ctx.createLinearGradient(16, -28, -74, 22);
  underCloakGrad.addColorStop(0, "#1B1815");
  underCloakGrad.addColorStop(0.55, "#2A2520");
  underCloakGrad.addColorStop(0.85, "rgba(32, 28, 24, 0.72)");
  underCloakGrad.addColorStop(1, "rgba(36, 31, 26, 0.18)");
  ctx.fillStyle = underCloakGrad;
  ctx.beginPath();
  ctx.moveTo(-16, -29);
  ctx.lineTo(18, -24);
  ctx.bezierCurveTo(2, 6, -28, 22, -74 + stride * 11, 22);
  ctx.quadraticCurveTo(-48, -2, -16, -29);
  ctx.closePath();
  ctx.fill();
  const fKneeX = 22 + stride * 12;
  const fKneeY = 26;
  const fFootX = 34 + stride * 17;
  const fFootY = 41;
  const frontLegGrad = ctx.createLinearGradient(8, 12, fFootX, fFootY);
  frontLegGrad.addColorStop(0, "#3D362F");
  frontLegGrad.addColorStop(0.55, "#1F1B18");
  frontLegGrad.addColorStop(1, "#100E0D");
  ctx.fillStyle = frontLegGrad;
  ctx.beginPath();
  ctx.moveTo(2, 14);
  ctx.quadraticCurveTo(fKneeX - 6, fKneeY + 7, fFootX - 5, fFootY + 3);
  ctx.lineTo(fFootX + 4, fFootY - 4);
  ctx.quadraticCurveTo(fKneeX + 8, fKneeY - 5, 16, 10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(fFootX + 2, fFootY + 1, 9, 4.6, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(232, 220, 194, 0.56)";
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(fKneeX + 1, fKneeY + 1);
  ctx.lineTo(fKneeX + 7, fKneeY + 6);
  ctx.moveTo(fKneeX + 6, fKneeY + 7);
  ctx.lineTo(fKneeX + 11, fKneeY + 11);
  ctx.stroke();
  const coatGrad = ctx.createLinearGradient(22, -32, -52, 22);
  coatGrad.addColorStop(0, "#FAF4E6");
  coatGrad.addColorStop(0.38, "#EAE0C8");
  coatGrad.addColorStop(0.75, "#C4B495");
  coatGrad.addColorStop(1, "#8F7F66");
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(-15, -31);
  ctx.quadraticCurveTo(6, -34, 24, -24);
  ctx.bezierCurveTo(22, -2, 18, 10, 17, 21);
  ctx.bezierCurveTo(-6, 26, -30, 24, -56 + stride * 8, 15);
  ctx.quadraticCurveTo(-34, -5, -15, -31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(54, 44, 33, 0.26)";
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.quadraticCurveTo(-26, 8, -50 + stride * 7, 15);
  ctx.quadraticCurveTo(-22, 22, 12, 19);
  ctx.quadraticCurveTo(-6, 9, -10, -4);
  ctx.closePath();
  ctx.fill();
  drawTaperedBrushPath(
    ctx,
    [
      { x: -4, y: -12 },
      { x: -22, y: 4 },
      { x: -46 + stride * 6, y: 13 }
    ],
    1.8,
    "rgba(32, 26, 20, 0.48)",
    0.6
  );
  ctx.strokeStyle = "rgba(255, 251, 242, 0.72)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, -23);
  ctx.quadraticCurveTo(20, -4, 17, 16);
  ctx.stroke();
  ctx.strokeStyle = "rgba(22, 19, 16, 0.86)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-15, -31);
  ctx.quadraticCurveTo(6, -34, 24, -24);
  ctx.bezierCurveTo(22, -2, 18, 10, 17, 21);
  ctx.bezierCurveTo(-6, 26, -30, 24, -56 + stride * 8, 15);
  ctx.stroke();
  const runObiGrad = ctx.createLinearGradient(-15, -10, 22, 9);
  runObiGrad.addColorStop(0, "#322C26");
  runObiGrad.addColorStop(0.55, "#191614");
  runObiGrad.addColorStop(1, "#0E0C0B");
  ctx.fillStyle = runObiGrad;
  ctx.beginPath();
  ctx.moveTo(-14, -9);
  ctx.lineTo(22, -4);
  ctx.lineTo(19, 9);
  ctx.lineTo(-17, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#AD3327";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-14, -7.2);
  ctx.lineTo(21.5, -2.2);
  ctx.stroke();
  drawTaperedBrushPath(
    ctx,
    [
      { x: -12, y: 2 },
      { x: -34, y: 7 + stride * 3 },
      { x: -60, y: 3 - stride * 4 }
    ],
    3.2,
    "rgba(164, 44, 34, 0.82)",
    0.55
  );
  const claspGrad = ctx.createRadialGradient(6.5, 0, 1, 8, 1.5, 6.8);
  claspGrad.addColorStop(0, "#FAE5A2");
  claspGrad.addColorStop(0.6, "#C89B40");
  claspGrad.addColorStop(1, "#75561C");
  ctx.fillStyle = claspGrad;
  ctx.beginPath();
  ctx.arc(8, 1.5, 6.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#208A6B";
  ctx.beginPath();
  ctx.arc(8, 1.5, 3, 0, Math.PI * 2);
  ctx.fill();
  const armGrad = ctx.createLinearGradient(12, -26, 46, -15);
  armGrad.addColorStop(0, "#352F29");
  armGrad.addColorStop(0.6, "#1B1815");
  armGrad.addColorStop(1, "#100E0D");
  ctx.fillStyle = armGrad;
  ctx.beginPath();
  ctx.moveTo(10, -26);
  ctx.lineTo(31, -21 + stride * 4);
  ctx.lineTo(44, -24 + stride * 7);
  ctx.lineTo(42, -14 + stride * 7);
  ctx.quadraticCurveTo(25, -8 + stride * 4, 9, -15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#DFBC66";
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(37, -23 + stride * 6);
  ctx.lineTo(36, -15 + stride * 6);
  ctx.stroke();
  ctx.fillStyle = "#181614";
  ctx.beginPath();
  ctx.ellipse(45, -19 + stride * 7, 5, 4.2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  const runnerShoulderGrad = ctx.createLinearGradient(0, -40, 26, -26);
  runnerShoulderGrad.addColorStop(0, "#36302A");
  runnerShoulderGrad.addColorStop(1, "#13110F");
  ctx.fillStyle = runnerShoulderGrad;
  ctx.beginPath();
  ctx.ellipse(12, -33, 18.5, 9.5, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#181513";
  ctx.beginPath();
  ctx.arc(24, -55, 4.8, 0, Math.PI * 2);
  ctx.fill();
  const runHeadGrad = ctx.createRadialGradient(22, -47, 2, 18, -43, 17.5);
  runHeadGrad.addColorStop(0, "#FCF7EC");
  runHeadGrad.addColorStop(0.58, "#ECE2CE");
  runHeadGrad.addColorStop(0.88, "#C3B396");
  runHeadGrad.addColorStop(1, "#928268");
  ctx.fillStyle = runHeadGrad;
  ctx.beginPath();
  ctx.moveTo(15, -57.5);
  ctx.bezierCurveTo(26, -57, 33, -49, 32.5, -40.5);
  ctx.bezierCurveTo(31.5, -33, 24, -29, 15, -29.5);
  ctx.lineTo(8, -31.5);
  ctx.lineTo(2, -35.5);
  ctx.lineTo(5.5, -39);
  ctx.lineTo(1.5, -43.5);
  ctx.bezierCurveTo(4.5, -52.5, 9, -57.5, 15, -57.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(24, 21, 18, 0.78)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 250, 236, 0.76)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(16, -56.5);
  ctx.quadraticCurveTo(28, -54, 31.5, -44);
  ctx.stroke();
  const frontEarGrad = ctx.createRadialGradient(10, -57, 0.8, 9, -56, 6.2);
  frontEarGrad.addColorStop(0, "#4A423A");
  frontEarGrad.addColorStop(0.62, "#191614");
  frontEarGrad.addColorStop(1, "#0E0C0B");
  ctx.fillStyle = frontEarGrad;
  ctx.beginPath();
  ctx.arc(9, -56, 5.5, 0, Math.PI * 2);
  ctx.fill();
  const runPatchGrad = ctx.createRadialGradient(23, -44, 0.8, 23, -44, 5.5);
  runPatchGrad.addColorStop(0, "#141210");
  runPatchGrad.addColorStop(0.75, "rgba(24, 21, 18, 0.92)");
  runPatchGrad.addColorStop(1, "rgba(24, 21, 18, 0.16)");
  ctx.fillStyle = runPatchGrad;
  ctx.beginPath();
  ctx.moveTo(18, -46.8);
  ctx.lineTo(28.2, -45.4);
  ctx.lineTo(26.5, -40.8);
  ctx.lineTo(19.2, -41.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#141210";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(18, -48.5);
  ctx.quadraticCurveTo(24, -49.2, 29, -46.2);
  ctx.stroke();
  ctx.fillStyle = "#FFF9E8";
  ctx.beginPath();
  ctx.arc(24.5, -44.2, 1.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1B1815";
  ctx.beginPath();
  ctx.ellipse(31.2, -40.4, 2.9, 2.1, 0.2, 0, Math.PI * 2);
  ctx.fill();
  drawTaperedBrushPath(
    ctx,
    [
      { x: 25, y: -33 },
      { x: 14, y: -27 },
      { x: -1, y: -26 + stride * 2.5 }
    ],
    3.4,
    "#1F1B18",
    0.52
  );
  drawTaperedBrushPath(
    ctx,
    [
      { x: 23, y: -32.2 },
      { x: 13, y: -28 },
      { x: 3, y: -27 + stride * 2.1 }
    ],
    1.1,
    "rgba(232, 222, 198, 0.42)",
    0.6
  );
  ctx.fillStyle = "#E4BE5E";
  ctx.beginPath();
  ctx.roundRect(7.5, -59.5, 7.5, 3.2, 1.2);
  ctx.fill();
  const topknotPts = [];
  const topknotRibbon = [];
  for (let i = 0; i <= 18; i += 1) {
    const t = i / 18;
    const tx = 11 - t * 68;
    const ty = -55 - Math.sin(t * Math.PI) * 9 + Math.sin(time * 7 - t * 4) * 5.5 * t;
    topknotPts.push({ x: tx, y: ty });
    topknotRibbon.push({ x: 11 - t * 56, y: ty + 4.2 + t * 4.5 });
  }
  drawTaperedBrushPath(ctx, topknotPts, 5.4, "rgba(20, 17, 15, 0.92)", 0.6);
  drawTaperedBrushPath(ctx, topknotRibbon, 2.8, "rgba(176, 46, 36, 0.72)", 0.65);
  ctx.restore();
}
function buildDragonPolygon(spine, scaleR, normalBias = 0) {
  const left = [];
  const right = [];
  for (let i = 0; i < spine.length; i += 1) {
    const p = spine[i];
    const prev = spine[Math.max(0, i - 1)];
    const next = spine[Math.min(spine.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const rr = p.r * scaleR;
    const bx = nx * p.r * normalBias;
    const by = ny * p.r * normalBias;
    left.push({ x: p.x + bx + nx * rr, y: p.y + by + ny * rr });
    right.push({ x: p.x + bx - nx * rr, y: p.y + by - ny * rr });
  }
  return { left, right };
}
function fillDragonRibbon(ctx, left, right, fill, stroke, strokeWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  for (let i = 1; i < left.length; i += 1) {
    ctx.lineTo(left[i].x, left[i].y);
  }
  for (let i = right.length - 1; i >= 0; i -= 1) {
    ctx.lineTo(right[i].x, right[i].y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
  }
}
function drawJadeSerpent(ctx, w, h, time) {
  ctx.save();
  const spinePoints = [];
  const count = 82;
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    const baseX = w * 0.495 - Math.sin(t * Math.PI * 1.92) * w * 0.355 + t * w * 0.145;
    const baseY = h * 0.305 - Math.sin(t * Math.PI * 1.18) * h * 0.185 + Math.cos(t * Math.PI * 2.15) * h * 0.064 + Math.sin(time * 2 - t * 6.4) * h * 0.019 * (0.22 + t * 0.85);
    const profile = t < 0.09 ? 0.56 + t / 0.09 * 0.44 : Math.pow(1 - (t - 0.09) / 0.91, 0.66);
    const radius = w * 0.0275 * Math.max(0.06, profile);
    spinePoints.push({ x: baseX, y: baseY, r: radius });
  }
  const head = spinePoints[0];
  const aura = ctx.createRadialGradient(head.x, head.y, w * 0.018, head.x, head.y, w * 0.36);
  aura.addColorStop(0, "rgba(154, 255, 224, 0.44)");
  aura.addColorStop(0.32, "rgba(48, 206, 158, 0.22)");
  aura.addColorStop(0.68, "rgba(18, 118, 92, 0.08)");
  aura.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);
  const mistRibbon = buildDragonPolygon(spinePoints, 1.92);
  const mistGrad = ctx.createLinearGradient(w * 0.12, h * 0.06, w * 0.88, h * 0.46);
  mistGrad.addColorStop(0, "rgba(130, 248, 210, 0.18)");
  mistGrad.addColorStop(0.5, "rgba(64, 218, 172, 0.13)");
  mistGrad.addColorStop(1, "rgba(140, 252, 216, 0.04)");
  fillDragonRibbon(ctx, mistRibbon.left, mistRibbon.right, mistGrad);
  const finOuterGrad = ctx.createLinearGradient(w * 0.12, h * 0.04, w * 0.84, h * 0.36);
  finOuterGrad.addColorStop(0, "rgba(46, 152, 116, 0.92)");
  finOuterGrad.addColorStop(0.45, "rgba(26, 112, 86, 0.86)");
  finOuterGrad.addColorStop(0.85, "rgba(72, 198, 156, 0.78)");
  finOuterGrad.addColorStop(1, "rgba(136, 250, 214, 0.48)");
  ctx.fillStyle = finOuterGrad;
  ctx.strokeStyle = "rgba(8, 34, 26, 0.72)";
  ctx.lineWidth = Math.max(1.1, w * 14e-4);
  ctx.beginPath();
  for (let i = 2; i < spinePoints.length - 8; i += 2) {
    const p = spinePoints[i];
    const next = spinePoints[i + 1];
    const ang = Math.atan2(next.y - p.y, next.x - p.x);
    const nx = Math.sin(ang);
    const ny = -Math.cos(ang);
    const finLen = p.r * (2.15 + Math.sin(time * 3.1 + i * 0.42) * 0.2);
    ctx.moveTo(p.x - p.r * 0.25, p.y - p.r * 0.25);
    ctx.quadraticCurveTo(
      p.x + nx * finLen * 0.65,
      p.y + ny * finLen * 0.65,
      p.x + nx * finLen + Math.cos(ang) * p.r * 1.25,
      p.y + ny * finLen + Math.sin(ang) * p.r * 1.25
    );
    ctx.quadraticCurveTo(
      p.x + nx * finLen * 0.32 + Math.cos(ang) * p.r * 0.95,
      p.y + ny * finLen * 0.32 + Math.sin(ang) * p.r * 0.95,
      p.x + Math.cos(ang) * p.r * 0.75,
      p.y + Math.sin(ang) * p.r * 0.75
    );
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(176, 255, 232, 0.56)";
  ctx.beginPath();
  for (let i = 3; i < spinePoints.length - 14; i += 3) {
    const p = spinePoints[i];
    const next = spinePoints[i + 1];
    const ang = Math.atan2(next.y - p.y, next.x - p.x);
    const nx = Math.sin(ang);
    const ny = -Math.cos(ang);
    const finLen = p.r * (1.42 + Math.sin(time * 3.1 + i * 0.42) * 0.14);
    ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(
      p.x + nx * finLen * 0.6,
      p.y + ny * finLen * 0.6,
      p.x + nx * finLen + Math.cos(ang) * p.r * 0.85,
      p.y + ny * finLen + Math.sin(ang) * p.r * 0.85
    );
    ctx.lineTo(p.x + Math.cos(ang) * p.r * 0.52, p.y + Math.sin(ang) * p.r * 0.52);
  }
  ctx.closePath();
  ctx.fill();
  const outerPoly = buildDragonPolygon(spinePoints, 1.12);
  const midPoly = buildDragonPolygon(spinePoints, 0.84, -0.12);
  const rimPoly = buildDragonPolygon(spinePoints, 0.38, -0.54);
  const bellyPoly = buildDragonPolygon(spinePoints, 0.46, 0.48);
  const bodyDarkGrad = ctx.createLinearGradient(w * 0.15, h * 0.08, w * 0.85, h * 0.48);
  bodyDarkGrad.addColorStop(0, "#072E24");
  bodyDarkGrad.addColorStop(0.35, "#05221B");
  bodyDarkGrad.addColorStop(0.7, "#0C3D30");
  bodyDarkGrad.addColorStop(1, "#062019");
  fillDragonRibbon(
    ctx,
    outerPoly.left,
    outerPoly.right,
    bodyDarkGrad,
    "rgba(4, 18, 14, 0.88)",
    Math.max(1.6, w * 22e-4)
  );
  const bodyMidGrad = ctx.createLinearGradient(w * 0.16, h * 0.08, w * 0.84, h * 0.45);
  bodyMidGrad.addColorStop(0, "#1B7B5F");
  bodyMidGrad.addColorStop(0.4, "#135D48");
  bodyMidGrad.addColorStop(0.74, "#249473");
  bodyMidGrad.addColorStop(1, "#166C53");
  fillDragonRibbon(ctx, midPoly.left, midPoly.right, bodyMidGrad);
  const rimGrad = ctx.createLinearGradient(w * 0.18, h * 0.08, w * 0.8, h * 0.35);
  rimGrad.addColorStop(0, "rgba(176, 254, 230, 0.48)");
  rimGrad.addColorStop(0.5, "rgba(116, 244, 206, 0.3)");
  rimGrad.addColorStop(1, "rgba(182, 255, 234, 0.42)");
  fillDragonRibbon(ctx, rimPoly.left, rimPoly.right, rimGrad);
  const bellyGrad = ctx.createLinearGradient(w * 0.16, h * 0.12, w * 0.84, h * 0.46);
  bellyGrad.addColorStop(0, "rgba(146, 255, 214, 0.64)");
  bellyGrad.addColorStop(0.45, "rgba(104, 236, 184, 0.42)");
  bellyGrad.addColorStop(1, "rgba(142, 248, 212, 0.28)");
  fillDragonRibbon(ctx, bellyPoly.left, bellyPoly.right, bellyGrad);
  ctx.lineWidth = Math.max(1.1, w * 145e-5);
  for (let i = 3; i < spinePoints.length - 9; i += 2) {
    const p = spinePoints[i];
    const next = spinePoints[i + 1];
    const ang = Math.atan2(next.y - p.y, next.x - p.x);
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    ctx.strokeStyle = "rgba(5, 26, 20, 0.48)";
    ctx.beginPath();
    ctx.arc(p.x - nx * p.r * 0.16, p.y - ny * p.r * 0.16, p.r * 0.56, ang - 0.85, ang + 0.85);
    ctx.stroke();
    const glowScaleAlpha = i < 24 ? 0.72 : 0.46;
    ctx.strokeStyle = `rgba(148, 255, 218, ${glowScaleAlpha})`;
    ctx.beginPath();
    ctx.arc(p.x + nx * p.r * 0.18, p.y + ny * p.r * 0.18, p.r * 0.52, ang - 0.75, ang + 0.75);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.strokeStyle = "rgba(186, 255, 234, 0.56)";
      ctx.beginPath();
      ctx.arc(p.x - nx * p.r * 0.3, p.y - ny * p.r * 0.3, p.r * 0.42, ang - 0.65, ang + 0.65);
      ctx.stroke();
    }
  }
  const tailTip = spinePoints[spinePoints.length - 1];
  const tailPrev = spinePoints[spinePoints.length - 4];
  const tailAng = Math.atan2(tailTip.y - tailPrev.y, tailTip.x - tailPrev.x);
  ctx.save();
  ctx.translate(tailTip.x, tailTip.y);
  ctx.rotate(tailAng);
  const tailGrad = ctx.createLinearGradient(0, 0, w * 0.062, 0);
  tailGrad.addColorStop(0, "#166E54");
  tailGrad.addColorStop(0.5, "#6AF4CA");
  tailGrad.addColorStop(1, "rgba(218, 255, 244, 0.24)");
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(w * 0.025, -w * 0.018, w * 0.062, -w * 8e-3);
  ctx.quadraticCurveTo(w * 0.032, 2e-3, w * 0.052, w * 0.014);
  ctx.quadraticCurveTo(w * 0.02, w * 0.012, 0, 0);
  ctx.fill();
  ctx.restore();
  const drawDragonArm = (anchorIdx, dirX, armScale) => {
    const clawBase = spinePoints[anchorIdx];
    ctx.save();
    ctx.translate(clawBase.x, clawBase.y + h * 0.012);
    ctx.scale(armScale, armScale);
    const forearmPts = [];
    for (let i = 0; i <= 12; i += 1) {
      const u = i / 12;
      const inv = 1 - u;
      forearmPts.push({
        x: dirX * (2 * inv * u * (-w * 0.026) + u * u * (-w * 0.012)),
        y: 2 * inv * u * (h * 0.036) + u * u * (h * 0.082)
      });
    }
    drawTaperedBrushPath(ctx, forearmPts, w * 96e-4, "#093529", 0.45);
    drawTaperedBrushPath(
      ctx,
      forearmPts.map((pt) => ({ x: pt.x + dirX * w * 18e-4, y: pt.y - h * 2e-3 })),
      w * 48e-4,
      "rgba(54, 198, 152, 0.78)",
      0.52
    );
    ctx.strokeStyle = "rgba(136, 252, 214, 0.72)";
    ctx.lineWidth = Math.max(1.2, w * 14e-4);
    ctx.beginPath();
    ctx.arc(dirX * (-w * 0.012), h * 0.022, w * 6e-3, 0.2, Math.PI * 1.75);
    ctx.stroke();
    const flameTufts = [
      { bx: -0.014, by: 6e-3, len: 0.044, ang: -0.65, a: 0.88 },
      { bx: -0.018, by: 0.016, len: 0.056, ang: -0.35, a: 0.76 },
      { bx: -0.022, by: 0.034, len: 0.052, ang: -0.22, a: 0.72 },
      { bx: -0.02, by: 0.046, len: 0.042, ang: -0.08, a: 0.56 }
    ];
    for (const ft of flameTufts) {
      const fx = dirX * w * ft.bx;
      const fy = h * ft.by;
      const tx = fx + dirX * (-Math.cos(ft.ang) * w * ft.len);
      const ty = fy + Math.sin(ft.ang) * w * ft.len;
      drawTaperedBrushPath(
        ctx,
        [
          { x: fx, y: fy },
          { x: (fx + tx) * 0.5, y: (fy + ty) * 0.5 - h * 8e-3 },
          { x: tx, y: ty }
        ],
        w * 44e-4,
        `rgba(128, 255, 224, ${ft.a})`,
        0.58
      );
      drawTaperedBrushPath(
        ctx,
        [
          { x: fx, y: fy },
          { x: (fx + tx) * 0.5, y: (fy + ty) * 0.5 - h * 5e-3 },
          { x: fx + (tx - fx) * 0.75, y: fy + (ty - fy) * 0.75 }
        ],
        w * 2e-3,
        "rgba(232, 255, 248, 0.82)",
        0.55
      );
    }
    const bx = dirX * (-w * 0.012);
    const by = h * 0.08;
    ctx.fillStyle = "#5AE8B6";
    ctx.beginPath();
    ctx.ellipse(bx, by, w * 9e-3, h * 0.011, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const ang of [-0.72, -0.24, 0.24, 0.72]) {
      const mx = bx + Math.cos(ang + 1.48) * w * 0.016;
      const my = by + Math.sin(ang + 1.48) * w * 0.015;
      const tx = bx + Math.cos(ang + 1.68) * w * 0.029;
      const ty = by + Math.sin(ang + 1.68) * w * 0.029;
      drawTaperedBrushPath(
        ctx,
        [
          { x: bx, y: by },
          { x: mx, y: my },
          { x: tx, y: ty }
        ],
        w * 31e-4,
        "#E8FFF6",
        0.42
      );
    }
    ctx.restore();
  };
  drawDragonArm(15, 1, 1);
  drawDragonArm(11, -0.82, 0.82);
  ctx.save();
  ctx.translate(head.x, head.y);
  const hs = w * 162e-5;
  ctx.scale(hs, hs);
  for (const side of [-1, 1]) {
    const wave = Math.sin(time * 2.4 + side) * 4.5;
    const maneGrad = ctx.createLinearGradient(side * 10, -34, side * 78, 12);
    maneGrad.addColorStop(0, "#FFFDF7");
    maneGrad.addColorStop(0.55, "#E4EDE5");
    maneGrad.addColorStop(1, "rgba(156, 246, 218, 0.22)");
    if (side === 1) {
      ctx.fillStyle = "#FAF8F0";
      ctx.beginPath();
      ctx.moveTo(-14, -34);
      ctx.lineTo(-10, -64);
      ctx.lineTo(-2, -48);
      ctx.lineTo(4, -70);
      ctx.lineTo(12, -48);
      ctx.lineTo(18, -62);
      ctx.lineTo(16, -34);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = maneGrad;
    ctx.beginPath();
    ctx.moveTo(side * 10, -26);
    ctx.bezierCurveTo(side * 38, -54, side * 60, -50, side * 80, -36 + wave);
    ctx.quadraticCurveTo(side * 54, -22, side * 28, -12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(side * 16, -10);
    ctx.bezierCurveTo(side * 44, -24, side * 62, -14, side * 74, 4 - wave);
    ctx.quadraticCurveTo(side * 46, 10, side * 22, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(232, 246, 238, 0.72)";
    ctx.beginPath();
    ctx.moveTo(side * 16, 6);
    ctx.quadraticCurveTo(side * 40, 14, side * 50, 28 + wave * 0.5);
    ctx.quadraticCurveTo(side * 28, 24, side * 14, 16);
    ctx.closePath();
    ctx.fill();
    const tendrilA = [
      { x: side * 34, y: -32 },
      { x: side * 68, y: -48 + wave },
      { x: side * 96, y: -26 - wave * 0.6 },
      { x: side * 112, y: -42 + wave * 0.8 }
    ];
    const tendrilB = [
      { x: side * 38, y: -8 },
      { x: side * 74, y: -14 - wave * 0.8 },
      { x: side * 102, y: 12 + wave },
      { x: side * 88, y: 26 }
    ];
    drawTaperedBrushPath(ctx, tendrilA, 2.8, "rgba(252, 250, 242, 0.78)", 0.58);
    drawTaperedBrushPath(ctx, tendrilB, 2.2, "rgba(236, 248, 242, 0.62)", 0.62);
  }
  for (const side of [-1, 1]) {
    const antlerGrad = ctx.createLinearGradient(side * 12, -26, side * 56, -88);
    antlerGrad.addColorStop(0, "#1C785B");
    antlerGrad.addColorStop(0.45, "#46C89A");
    antlerGrad.addColorStop(0.85, "#9CFFDC");
    antlerGrad.addColorStop(1, "rgba(182, 255, 234, 0.88)");
    const antlerMain = [
      { x: side * 14, y: -28 },
      { x: side * 26, y: -48 },
      { x: side * 42, y: -68 },
      { x: side * 56 + Math.sin(time * 1.8) * 2.5, y: -88 }
    ];
    drawTaperedBrushPath(
      ctx,
      antlerMain.map((pt) => ({ x: pt.x + side * 1.4, y: pt.y + 1.8 })),
      7.2,
      "rgba(6, 36, 28, 0.55)",
      0.42
    );
    drawTaperedBrushPath(ctx, antlerMain, 6.4, antlerGrad, 0.4);
    drawTaperedBrushPath(ctx, antlerMain.slice(0, 3), 2.2, "rgba(220, 255, 244, 0.72)", 0.55);
    drawTaperedBrushPath(
      ctx,
      [
        { x: side * 28, y: -52 },
        { x: side * 26, y: -70 },
        { x: side * 20, y: -84 }
      ],
      3.8,
      antlerGrad,
      0.45
    );
  }
  const headBaseGrad = ctx.createRadialGradient(-4, -14, 4, 0, 2, 48);
  headBaseGrad.addColorStop(0, "#2FA883");
  headBaseGrad.addColorStop(0.42, "#176E55");
  headBaseGrad.addColorStop(0.78, "#0B3E30");
  headBaseGrad.addColorStop(1, "#041C16");
  ctx.fillStyle = headBaseGrad;
  ctx.strokeStyle = "rgba(4, 22, 17, 0.9)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.bezierCurveTo(20, -42, 34, -28, 37, -12);
  ctx.lineTo(42, -2);
  ctx.bezierCurveTo(36, 10, 26, 16, 20, 26);
  ctx.bezierCurveTo(21, 36, 14, 44, 0, 45);
  ctx.bezierCurveTo(-14, 44, -21, 36, -20, 26);
  ctx.bezierCurveTo(-26, 16, -36, 10, -42, -2);
  ctx.lineTo(-37, -12);
  ctx.bezierCurveTo(-34, -28, -20, -42, 0, -40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(3, 18, 14, 0.52)";
  ctx.beginPath();
  ctx.moveTo(-26, 8);
  ctx.quadraticCurveTo(0, 20, 26, 8);
  ctx.quadraticCurveTo(18, 38, 0, 44);
  ctx.quadraticCurveTo(-18, 38, -26, 8);
  ctx.closePath();
  ctx.fill();
  const bridgeGrad = ctx.createLinearGradient(0, -34, 0, 32);
  bridgeGrad.addColorStop(0, "rgba(138, 250, 214, 0.68)");
  bridgeGrad.addColorStop(0.4, "rgba(42, 174, 134, 0.74)");
  bridgeGrad.addColorStop(0.85, "rgba(24, 126, 98, 0.85)");
  bridgeGrad.addColorStop(1, "rgba(166, 252, 224, 0.52)");
  ctx.fillStyle = bridgeGrad;
  ctx.beginPath();
  ctx.moveTo(0, -32);
  ctx.bezierCurveTo(12, -24, 11, -6, 14, 14);
  ctx.quadraticCurveTo(17, 25, 0, 31);
  ctx.quadraticCurveTo(-17, 25, -14, 14);
  ctx.bezierCurveTo(-11, -6, -12, -24, 0, -32);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(154, 255, 222, 0.62)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * 12, -26, 6.2, side === 1 ? 0.3 : Math.PI * 0.4, side === 1 ? Math.PI * 1.85 : Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(side * 6.5, 4, 4.2, 0.2, Math.PI * 1.65);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(side * 38, -2);
    ctx.quadraticCurveTo(side * 30, 12, side * 19, 18);
    ctx.stroke();
  }
  ctx.fillStyle = "#041C16";
  ctx.beginPath();
  ctx.ellipse(-7.5, 22, 3.4, 2.3, -0.35, 0, Math.PI * 2);
  ctx.ellipse(7.5, 22, 3.4, 2.3, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(182, 255, 232, 0.78)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-12.5, 20);
  ctx.quadraticCurveTo(-7, 14, -2, 19);
  ctx.moveTo(12.5, 20);
  ctx.quadraticCurveTo(7, 14, 2, 19);
  ctx.stroke();
  ctx.fillStyle = "#071E18";
  ctx.beginPath();
  ctx.ellipse(0, 35.5, 12.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFDF6";
  for (const [fx, fy, fh] of [
    [-10, 31, 7.5],
    [-4.5, 31, 4.2],
    [0, 31, 4.2],
    [4.5, 31, 4.2],
    [10, 31, 7.5]
  ]) {
    ctx.beginPath();
    ctx.moveTo(fx - 2.1, fy);
    ctx.lineTo(fx, fy + fh);
    ctx.lineTo(fx + 2.1, fy);
    ctx.closePath();
    ctx.fill();
  }
  for (const side of [-1, 1]) {
    const browGrad = ctx.createLinearGradient(side * 4, -8, side * 48, -32);
    browGrad.addColorStop(0, "#FFFFFF");
    browGrad.addColorStop(0.65, "#E4F6EE");
    browGrad.addColorStop(1, "rgba(154, 252, 224, 0.65)");
    ctx.fillStyle = browGrad;
    ctx.beginPath();
    ctx.moveTo(side * 5, -6);
    ctx.lineTo(side * 16, -24);
    ctx.lineTo(side * 22, -16);
    ctx.lineTo(side * 38, -34);
    ctx.lineTo(side * 34, -18);
    ctx.lineTo(side * 48, -24);
    ctx.quadraticCurveTo(side * 28, -8, side * 5, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(4, 22, 17, 0.76)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    const eyeGlow = ctx.createRadialGradient(side * 14.5, -2, 1, side * 14.5, -2, 16);
    eyeGlow.addColorStop(0, "rgba(164, 255, 240, 0.92)");
    eyeGlow.addColorStop(0.45, "rgba(48, 236, 198, 0.38)");
    eyeGlow.addColorStop(1, "rgba(48, 236, 198, 0)");
    ctx.fillStyle = eyeGlow;
    ctx.beginPath();
    ctx.ellipse(side * 14.5, -2, 16, 9.5, side * -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#051E18";
    ctx.beginPath();
    ctx.ellipse(side * 14.5, -2, 9.5, 5.6, side * -0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#92FFF0";
    ctx.beginPath();
    ctx.moveTo(side * 22, -5.2);
    ctx.quadraticCurveTo(side * 14, -8.2, side * 6.5, 1);
    ctx.quadraticCurveTo(side * 14.5, 4.4, side * 22, -5.2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(side * 14.2, -2, 3, 3.6, side * -0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const side of [-1, 1]) {
    const whiskerPts = [];
    for (let i = 0; i <= 28; i += 1) {
      const t = i / 28;
      const wWave = Math.sin(time * 2.8 - t * 4.2 + side) * 12 * t;
      let wx = side * (13 + t * 94 + Math.sin(t * Math.PI) * 26) + wWave * 0.55;
      let wy = 23 + t * 76 + Math.sin(t * Math.PI * 1.1) * 18;
      if (t > 0.72) {
        const ct = (t - 0.72) / 0.28;
        const spiralA = ct * Math.PI * 1.85 * side;
        const spiralR = 14 * (1 - ct * 0.45);
        wx += Math.cos(spiralA) * spiralR - spiralR;
        wy += Math.sin(spiralA) * spiralR;
      }
      whiskerPts.push({ x: wx, y: wy });
    }
    drawTaperedBrushPath(ctx, whiskerPts, 8.2, "rgba(72, 248, 206, 0.28)", 0.52);
    drawTaperedBrushPath(ctx, whiskerPts, 4.2, "rgba(136, 255, 224, 0.88)", 0.5);
    drawTaperedBrushPath(ctx, whiskerPts.slice(0, 22), 2.1, "rgba(242, 255, 252, 0.96)", 0.5);
  }
  ctx.restore();
  ctx.restore();
}
function drawSwampCanopy(ctx, w, h, _palette, time) {
  ctx.save();
  const trunkGrad = ctx.createLinearGradient(w * 0.56, h * 0.16, w * 1.06, h * 1.08);
  trunkGrad.addColorStop(0, "#3C3323");
  trunkGrad.addColorStop(0.42, "#241E15");
  trunkGrad.addColorStop(0.8, "#14110D");
  trunkGrad.addColorStop(1, "#0C0A08");
  ctx.fillStyle = trunkGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.68, h * 1.12);
  ctx.bezierCurveTo(w * 0.72, h * 0.8, w * 0.82, h * 0.55, w * 0.66, h * 0.34);
  ctx.bezierCurveTo(w * 0.55, h * 0.21, w * 0.4, h * 0.17, w * 0.2, h * 0.25);
  ctx.quadraticCurveTo(w * 0.34, h * 0.13, w * 0.49, h * 0.1);
  ctx.bezierCurveTo(w * 0.69, h * 0.05, w * 0.91, h * 0.12, w * 1.08, h * 0.36);
  ctx.lineTo(w * 1.08, h * 1.12);
  ctx.closePath();
  ctx.fill();
  drawTaperedBrushPath(
    ctx,
    [
      { x: w * 0.74, y: h * 0.78 },
      { x: w * 0.65, y: h * 0.86 },
      { x: w * 0.53, y: h * 0.92 }
    ],
    w * 0.017,
    "#1F1A12",
    0.48
  );
  drawTaperedBrushPath(
    ctx,
    [
      { x: w * 0.76, y: h * 0.86 },
      { x: w * 0.69, y: h * 0.96 },
      { x: w * 0.62, y: h * 1.04 }
    ],
    w * 0.012,
    "#1A1610",
    0.52
  );
  const boughs = [
    [
      { x: w * 0.64, y: h * 0.31 },
      { x: w * 0.48, y: h * 0.26 },
      { x: w * 0.32, y: h * 0.32 },
      { x: w * 0.14, y: h * 0.27 }
    ],
    [
      { x: w * 0.52, y: h * 0.2 },
      { x: w * 0.38, y: h * 0.14 },
      { x: w * 0.22, y: h * 0.18 },
      { x: w * 0.08, y: h * 0.12 }
    ],
    [
      { x: w * 0.72, y: h * 0.28 },
      { x: w * 0.58, y: h * 0.36 },
      { x: w * 0.46, y: h * 0.34 }
    ]
  ];
  boughs.forEach((pts, idx) => {
    drawTaperedBrushPath(
      ctx,
      pts,
      w * (0.015 - idx * 3e-3),
      "#1C1812",
      0.42
    );
  });
  const mossPts = [];
  for (let i = 0; i <= 14; i += 1) {
    const u = i / 14;
    const inv = 1 - u;
    mossPts.push({
      x: inv * inv * (w * 0.74) + 2 * inv * u * (w * 0.79) + u * u * (w * 0.58),
      y: inv * inv * (h * 0.65) + 2 * inv * u * (h * 0.44) + u * u * (h * 0.24)
    });
  }
  drawTaperedBrushPath(ctx, mossPts, w * 42e-4, "rgba(132, 148, 74, 0.72)", 0.65);
  const foliageClusters = [
    { x: 0.12, y: 0.1, rx: 0.14, ry: 0.075, seed: 1.1 },
    { x: 0.28, y: 0.17, rx: 0.15, ry: 0.082, seed: 2.3 },
    { x: 0.48, y: 0.11, rx: 0.18, ry: 0.095, seed: 3.7 },
    { x: 0.7, y: 0.13, rx: 0.2, ry: 0.105, seed: 4.9 },
    { x: 0.9, y: 0.21, rx: 0.17, ry: 0.105, seed: 6.1 }
  ];
  const leafBreeze = Math.sin(time * 1.3) * w * 5e-3;
  for (const fc of foliageClusters) {
    const cx = fc.x * w + leafBreeze * (fc.seed % 2 > 1 ? 1 : -0.6);
    const cy = fc.y * h;
    const wash = ctx.createRadialGradient(cx, cy, 4, cx, cy, fc.rx * w * 1.15);
    wash.addColorStop(0, "rgba(34, 38, 22, 0.88)");
    wash.addColorStop(0.65, "rgba(42, 46, 28, 0.58)");
    wash.addColorStop(1, "rgba(42, 46, 28, 0)");
    ctx.fillStyle = wash;
    ctx.beginPath();
    ctx.ellipse(cx, cy, fc.rx * w * 1.15, fc.ry * h * 1.15, -0.1, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 7; k += 1) {
      const ang = k / 7 * Math.PI * 2 + fc.seed;
      const dist = k === 0 ? 0 : 0.45 + k % 3 * 0.16;
      const lx = cx + Math.cos(ang) * fc.rx * w * dist;
      const ly = cy + Math.sin(ang) * fc.ry * h * dist;
      const lrx = fc.rx * w * (0.42 + k % 2 * 0.14);
      const lry = fc.ry * h * (0.48 + k % 3 * 0.1);
      ctx.fillStyle = k % 3 === 0 ? "rgba(26, 29, 17, 0.85)" : k % 3 === 1 ? "rgba(44, 49, 28, 0.78)" : "rgba(62, 68, 38, 0.62)";
      ctx.beginPath();
      ctx.ellipse(lx, ly, lrx, lry, ang * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(154, 166, 94, 0.34)";
    for (let f = -2; f <= 2; f += 1) {
      ctx.beginPath();
      ctx.ellipse(
        cx + f * fc.rx * w * 0.24,
        cy - fc.ry * h * 0.42 + Math.abs(f) * h * 8e-3,
        w * 0.022,
        h * 0.011,
        f * 0.2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
  for (let i = 0; i < 9; i += 1) {
    const vx = w * (0.14 + i * 0.095);
    const sway = Math.sin(time * 1.35 + i * 1.15) * w * 0.015;
    const len = h * (0.22 + i % 3 * 0.11);
    drawTaperedBrushPath(
      ctx,
      [
        { x: vx, y: h * 0.14 },
        { x: vx + sway * 0.45, y: h * 0.14 + len * 0.45 },
        { x: vx + sway, y: h * 0.14 + len }
      ],
      Math.max(1.5, w * 24e-4),
      "rgba(46, 52, 28, 0.74)",
      0.48
    );
  }
  ctx.restore();
}
function drawScarletCrane(ctx, w, h, time) {
  ctx.save();
  const flap = Math.sin(time * 3.8);
  const cx = w * (0.46 + Math.sin(time * 0.58) * 0.042);
  const cy = h * (0.37 + Math.cos(time * 0.88) * 0.025);
  const s = w * 155e-5;
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  const craneAura = ctx.createRadialGradient(-8, -10, 14, -8, -10, 178);
  craneAura.addColorStop(0, "rgba(255, 232, 168, 0.44)");
  craneAura.addColorStop(0.45, "rgba(216, 76, 54, 0.16)");
  craneAura.addColorStop(1, "rgba(216, 76, 54, 0)");
  ctx.fillStyle = craneAura;
  ctx.beginPath();
  ctx.arc(-8, -10, 178, 0, Math.PI * 2);
  ctx.fill();
  const backWingGrad = ctx.createLinearGradient(8, -12, 138, -112 - flap * 44);
  backWingGrad.addColorStop(0, "#6A6964");
  backWingGrad.addColorStop(0.48, "#9A9892");
  backWingGrad.addColorStop(0.78, "#7A7973");
  backWingGrad.addColorStop(1, "#32302E");
  ctx.fillStyle = backWingGrad;
  ctx.strokeStyle = "rgba(24, 21, 18, 0.62)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -10);
  ctx.bezierCurveTo(46, -68 - flap * 24, 96, -102 - flap * 38, 142, -110 - flap * 44);
  ctx.quadraticCurveTo(104, -36 - flap * 14, 34, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(30, 28, 26, 0.78)";
  ctx.beginPath();
  ctx.moveTo(32, 6);
  ctx.quadraticCurveTo(72, -18 - flap * 10, 114, -56 - flap * 26);
  ctx.quadraticCurveTo(92, -30 - flap * 14, 82, -26 - flap * 12);
  ctx.quadraticCurveTo(64, -12 - flap * 6, 46, 2);
  ctx.closePath();
  ctx.fill();
  const scarletFeatherGrad = ctx.createLinearGradient(76, -64, 152, -122 - flap * 44);
  scarletFeatherGrad.addColorStop(0, "#6C120E");
  scarletFeatherGrad.addColorStop(0.5, "#B8231B");
  scarletFeatherGrad.addColorStop(0.88, "#D93B28");
  scarletFeatherGrad.addColorStop(1, "rgba(248, 146, 72, 0.72)");
  ctx.fillStyle = scarletFeatherGrad;
  for (let f = 0; f < 6; f += 1) {
    ctx.beginPath();
    ctx.moveTo(74 + f * 9, -62 - f * 6 - flap * (22 + f * 4));
    ctx.quadraticCurveTo(
      114 + f * 4,
      -96 + f * 4 - flap * (38 + f * 1.5),
      152 - f * 6,
      -120 + f * 13 - flap * (48 - f * 3)
    );
    ctx.quadraticCurveTo(
      118 + f * 3,
      -72 + f * 4 - flap * (24 + f * 2),
      98 + f * 4,
      -52 - f * 4 - flap * (19 + f * 2)
    );
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "#4A1815";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(16, 16);
  ctx.lineTo(36, 42 + flap * 3);
  ctx.lineTo(66, 56 + flap * 5);
  ctx.moveTo(66, 56 + flap * 5);
  ctx.lineTo(78, 52 + flap * 5);
  ctx.moveTo(66, 56 + flap * 5);
  ctx.lineTo(76, 64 + flap * 5);
  ctx.moveTo(10, 18);
  ctx.lineTo(24, 48 + flap * 3);
  ctx.lineTo(50, 68 + flap * 5);
  ctx.moveTo(50, 68 + flap * 5);
  ctx.lineTo(62, 66 + flap * 5);
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) {
    const tailGrad = ctx.createLinearGradient(26, 10, 128 + i * 10, 66 + i * 8);
    tailGrad.addColorStop(0, "#781512");
    tailGrad.addColorStop(0.55, "#BE261E");
    tailGrad.addColorStop(1, "rgba(232, 92, 56, 0.28)");
    ctx.fillStyle = tailGrad;
    ctx.beginPath();
    ctx.moveTo(26, 10);
    ctx.bezierCurveTo(
      58 + i * 7,
      20 + i * 7,
      92 + i * 8,
      40 + i * 8,
      126 + i * 10,
      64 + i * 7 + flap * 6
    );
    ctx.quadraticCurveTo(78 + i * 6, 48 + i * 6, 26, 16);
    ctx.closePath();
    ctx.fill();
  }
  const torsoGrad = ctx.createLinearGradient(-84, -58, 36, 28);
  torsoGrad.addColorStop(0, "#D8D4C9");
  torsoGrad.addColorStop(0.4, "#A4A29A");
  torsoGrad.addColorStop(0.75, "#72706B");
  torsoGrad.addColorStop(1, "#44423E");
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = "rgba(28, 25, 22, 0.68)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-26, -2);
  ctx.bezierCurveTo(-56, -12, -70, -32, -84, -48);
  ctx.lineTo(-70, -56);
  ctx.bezierCurveTo(-48, -28, -28, -16, 4, -14);
  ctx.bezierCurveTo(36, -12, 48, 8, 28, 22);
  ctx.bezierCurveTo(4, 30, -24, 18, -26, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 246, 222, 0.72)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-72, -54);
  ctx.bezierCurveTo(-48, -28, -28, -17, 6, -14);
  ctx.stroke();
  const bellyShadow = ctx.createLinearGradient(-16, 4, 24, 28);
  bellyShadow.addColorStop(0, "rgba(34, 32, 28, 0)");
  bellyShadow.addColorStop(1, "rgba(26, 24, 22, 0.44)");
  ctx.fillStyle = bellyShadow;
  ctx.beginPath();
  ctx.ellipse(2, 12, 26, 12, 0.12, 0, Math.PI * 2);
  ctx.fill();
  const crestPlumes = [
    { pts: [{ x: -82, y: -49 }, { x: -58, y: -64 }, { x: -24, y: -86 }], w: 6.2, c: "#B22219" },
    { pts: [{ x: -78, y: -48 }, { x: -52, y: -62 }, { x: -16, y: -74 }], w: 4.8, c: "#D63824" },
    { pts: [{ x: -74, y: -47 }, { x: -46, y: -58 }, { x: -14, y: -64 }], w: 3.4, c: "#F4A036" }
  ];
  for (const pl of crestPlumes) {
    drawTaperedBrushPath(ctx, pl.pts, pl.w, pl.c, 0.58);
  }
  ctx.fillStyle = "#A8221A";
  ctx.beginPath();
  ctx.ellipse(-74, -52.5, 10.5, 4.2, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1D1816";
  ctx.beginPath();
  ctx.ellipse(-76, -47.2, 7.2, 3.8, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FCD968";
  ctx.beginPath();
  ctx.arc(-76.5, -47.4, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(-77.2, -48.2, 1.05, 0, Math.PI * 2);
  ctx.fill();
  const beakGrad = ctx.createLinearGradient(-82, -48, -142, -44);
  beakGrad.addColorStop(0, "#181513");
  beakGrad.addColorStop(0.58, "#2C1916");
  beakGrad.addColorStop(0.84, "#A8221B");
  beakGrad.addColorStop(1, "#DF3E2C");
  ctx.fillStyle = beakGrad;
  ctx.beginPath();
  ctx.moveTo(-82, -49.5);
  ctx.lineTo(-142, -44.8);
  ctx.lineTo(-79, -39.8);
  ctx.closePath();
  ctx.fill();
  const frontWingGrad = ctx.createLinearGradient(-8, 6, -128, 76 + flap * 36);
  frontWingGrad.addColorStop(0, "#C8C5BC");
  frontWingGrad.addColorStop(0.45, "#98968F");
  frontWingGrad.addColorStop(0.8, "#66645F");
  frontWingGrad.addColorStop(1, "#343230");
  ctx.fillStyle = frontWingGrad;
  ctx.strokeStyle = "rgba(26, 23, 20, 0.66)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, 4);
  ctx.bezierCurveTo(-42, 44 + flap * 22, -82, 68 + flap * 32, -128, 74 + flap * 36);
  ctx.bezierCurveTo(-62, 76 + flap * 22, -8, 48 + flap * 10, 22, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(24, 22, 20, 0.72)";
  ctx.beginPath();
  ctx.moveTo(16, 18);
  ctx.bezierCurveTo(-18, 44 + flap * 12, -56, 66 + flap * 22, -104, 72 + flap * 32);
  ctx.quadraticCurveTo(-56, 56 + flap * 18, 2, 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(246, 240, 224, 0.34)";
  ctx.lineWidth = 1.4;
  for (let row = 0; row < 4; row += 1) {
    const fx = -16 - row * 16;
    const fy = 22 + row * 10 + flap * (8 + row * 4.5);
    ctx.beginPath();
    ctx.arc(fx, fy, 11.5, 0.2, Math.PI * 1.15);
    ctx.stroke();
  }
  const frontScarletGrad = ctx.createLinearGradient(-56, 44, -134, 80 + flap * 36);
  frontScarletGrad.addColorStop(0, "#781410");
  frontScarletGrad.addColorStop(0.52, "#C2281E");
  frontScarletGrad.addColorStop(1, "rgba(244, 134, 68, 0.82)");
  ctx.fillStyle = frontScarletGrad;
  for (let f = 0; f < 5; f += 1) {
    ctx.beginPath();
    ctx.moveTo(-54 - f * 10, 44 + f * 6 + flap * (18 + f * 4));
    ctx.quadraticCurveTo(
      -94 - f * 4,
      64 + f * 7 + flap * (30 + f * 2),
      -134 + f * 9,
      76 + f * 8 + flap * (38 - f * 2)
    );
    ctx.quadraticCurveTo(
      -92 - f * 5,
      70 + f * 5 + flap * (26 + f * 2),
      -72 - f * 6,
      64 + f * 4 + flap * (22 + f * 2)
    );
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(182, 36, 26, 0.88)";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(-28, 25 + flap * 8, 10.5, 0.15, Math.PI * 1.68);
  ctx.stroke();
  ctx.restore();
}
function drawWaterPond(ctx, w, h, palette, time) {
  ctx.save();
  const waterTop = h * 0.76;
  const waterGrad = ctx.createLinearGradient(0, waterTop, 0, h * 1.15);
  waterGrad.addColorStop(0, `${palette.mountainMid}CC`);
  waterGrad.addColorStop(0.4, `${palette.mountainFar}DD`);
  waterGrad.addColorStop(1, `${palette.inkDark}EE`);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(-w * 0.15, waterTop, w * 1.3, h * 0.45);
  ctx.fillStyle = `${palette.highlight}48`;
  for (let i = 0; i < 9; i += 1) {
    const ry = waterTop + h * (0.025 + i * 0.026);
    const rx = w * (0.18 + i * 0.13 % 0.64) + Math.sin(time * 1.4 + i) * w * 0.024;
    const rw = w * (0.13 + i % 3 * 0.075);
    ctx.beginPath();
    ctx.ellipse(rx, ry, rw, h * 7e-3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const lotuses = [
    { x: 0.14, y: 0.84, s: 0.72 },
    { x: 0.74, y: 0.91, s: 1.16 },
    { x: 0.87, y: 0.82, s: 0.68 }
  ];
  for (const l of lotuses) {
    const lx = l.x * w + Math.sin(time * 0.9 + l.x * 8) * w * 4e-3;
    const ly = l.y * h;
    const rad = w * 0.055 * l.s;
    ctx.fillStyle = "#24261B";
    ctx.beginPath();
    ctx.ellipse(lx, ly + rad * 0.16, rad * 1.25, rad * 0.34, 0, 0.25, Math.PI * 1.9);
    ctx.lineTo(lx, ly + rad * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#F5EFE3";
    ctx.strokeStyle = "#4A4338";
    ctx.lineWidth = 1.2;
    for (let p = -2; p <= 2; p += 1) {
      ctx.beginPath();
      ctx.ellipse(
        lx + p * rad * 0.18,
        ly - Math.abs(p) * 1.5,
        rad * 0.19,
        rad * 0.42,
        p * 0.32,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#D4AF5A";
    ctx.beginPath();
    ctx.ellipse(lx, ly + rad * 0.04, rad * 0.12, rad * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawShaBeast(ctx, w, h, time) {
  ctx.save();
  const pulse = Math.sin(time * 2.5);
  const breath = Math.cos(time * 1.9);
  const headX = w * 0.675;
  const headY = h * 0.35 + pulse * h * 0.011;
  const chestX = w * 0.82;
  const chestY = h * 0.66;
  const smokeHalo = ctx.createRadialGradient(
    chestX,
    chestY,
    w * 0.03,
    chestX,
    chestY,
    w * 0.34
  );
  smokeHalo.addColorStop(0, "rgba(14, 13, 14, 0.42)");
  smokeHalo.addColorStop(0.55, "rgba(22, 20, 21, 0.16)");
  smokeHalo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = smokeHalo;
  ctx.fillRect(w * 0.42, h * 0.15, w * 0.58, h * 0.85);
  const spinePts = [];
  for (let i = 0; i <= 20; i += 1) {
    const u = i / 20;
    spinePts.push({
      x: w * 0.94 - Math.sin(u * Math.PI * 0.9) * w * 0.09 - u * w * 0.16,
      y: h * 1.06 - u * h * 0.68 + Math.sin(u * Math.PI * 1.6 + time * 1.5) * h * 0.01
    });
  }
  drawTaperedBrushPath(ctx, spinePts, w * 0.022, "#0C0B0C", 0.38);
  for (let sp = 4; sp <= 14; sp += 2) {
    const pt = spinePts[sp];
    drawTaperedBrushPath(
      ctx,
      [
        pt,
        { x: pt.x + w * 0.024, y: pt.y - h * 0.028 },
        { x: pt.x + w * 0.056, y: pt.y - h * 0.048 }
      ],
      w * 65e-4,
      "#0E0D0E",
      0.5
    );
  }
  for (let r = 0; r < 7; r += 1) {
    const frac = r / 6;
    const base = spinePts[Math.min(spinePts.length - 1, 3 + r * 2)];
    const ribSpan = w * (0.145 - Math.abs(frac - 0.42) * 0.09);
    const ribDrop = h * (0.04 + frac * 0.018);
    const ribPts = [
      base,
      {
        x: base.x - ribSpan * 0.52,
        y: base.y + ribDrop * 0.35 + breath * h * 8e-3
      },
      {
        x: base.x - ribSpan,
        y: base.y + ribDrop + Math.sin(time * 2.1 + r) * h * 6e-3
      },
      {
        x: base.x - ribSpan * 0.62,
        y: base.y + ribDrop * 1.55
      }
    ];
    drawTaperedBrushPath(ctx, ribPts, w * (0.0115 - frac * 2e-3), "#0B0A0B", 0.46);
    drawTaperedBrushPath(
      ctx,
      ribPts.slice(0, 3).map((p) => ({ x: p.x, y: p.y - h * 6e-3 })),
      w * 24e-4,
      "rgba(244, 240, 228, 0.52)",
      0.6
    );
  }
  for (let c = 0; c < 3; c += 1) {
    const curlPts = [];
    const originX = chestX - w * (0.08 + c * 0.055);
    const originY = chestY + h * (0.12 - c * 0.08);
    for (let k = 0; k <= 20; k += 1) {
      const u = k / 20;
      const a = u * Math.PI * 2.5 + time * 1.2 + c * 1.8;
      const rad = w * (0.048 - c * 6e-3) * (1 - u * 0.72);
      curlPts.push({
        x: originX - u * w * 0.05 + Math.cos(a) * rad,
        y: originY + u * h * 0.04 + Math.sin(a) * rad
      });
    }
    drawTaperedBrushPath(ctx, curlPts, w * 75e-4, "rgba(12, 11, 12, 0.88)", 0.58);
  }
  const armPts = [];
  for (let i = 0; i <= 28; i += 1) {
    const u = i / 28;
    const ax = w * 0.76 - u * w * 0.65;
    const ay = h * 0.52 + Math.sin(u * Math.PI * 0.92) * h * 0.24 - Math.pow(u, 3.2) * h * 0.28 + pulse * h * 0.01 * u;
    armPts.push({ x: ax, y: ay });
  }
  drawTaperedBrushPath(ctx, armPts, w * 0.018, "#0A090A", 0.42);
  drawTaperedBrushPath(
    ctx,
    armPts.map((p) => ({ x: p.x, y: p.y - h * 0.01 })),
    w * 28e-4,
    "rgba(244, 240, 228, 0.54)",
    0.58
  );
  const hand = armPts[armPts.length - 1];
  const clawSpecs = [
    { dx: 0.072, dy: -0.22, cx: -0.025, cy: -0.12, width: 0.014 },
    { dx: 0.118, dy: -0.155, cx: 0.035, cy: -0.11, width: 0.015 },
    { dx: 0.132, dy: -0.068, cx: 0.055, cy: -0.06, width: 0.013 },
    { dx: 0.105, dy: 0.015, cx: 0.048, cy: -0.01, width: 0.01 }
  ];
  for (const c of clawSpecs) {
    const tipX = hand.x + c.dx * w;
    const tipY = hand.y + c.dy * h + pulse * h * 0.012;
    const midX = hand.x + c.cx * w;
    const midY = hand.y + c.cy * h;
    const bladeGrad = ctx.createLinearGradient(hand.x, hand.y, tipX, tipY);
    bladeGrad.addColorStop(0, "#09090A");
    bladeGrad.addColorStop(0.62, "#1C1B1E");
    bladeGrad.addColorStop(1, "#EBE7DC");
    ctx.fillStyle = bladeGrad;
    ctx.beginPath();
    ctx.moveTo(hand.x - w * 8e-3, hand.y + h * 0.012);
    ctx.quadraticCurveTo(midX, midY - h * 0.022, tipX, tipY);
    ctx.quadraticCurveTo(midX + w * 0.02, midY + h * 0.018, hand.x + w * 0.014, hand.y + h * 0.024);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 253, 246, 0.94)";
    ctx.lineWidth = Math.max(1.6, w * 25e-4);
    ctx.beginPath();
    ctx.moveTo(hand.x + w * 4e-3, hand.y + h * 4e-3);
    ctx.quadraticCurveTo(midX, midY - h * 0.02, tipX, tipY);
    ctx.stroke();
  }
  for (let i = 0; i < 5; i += 1) {
    const wave = Math.sin(time * 2.6 + i * 1.15) * h * 0.02;
    const hornPts = [];
    for (let s = 0; s <= 22; s += 1) {
      const u = s / 22;
      const reachX = w * (0.24 + i * 0.032);
      const liftY = h * (0.21 - i * 0.032);
      hornPts.push({
        x: headX + w * 0.035 + u * reachX + (u > 0.72 ? Math.cos((u - 0.72) * 14) * w * 0.018 : 0),
        y: headY - h * (0.02 - i * 0.012) - Math.sin(u * Math.PI * 0.92) * liftY + wave * u + (u > 0.72 ? Math.sin((u - 0.72) * 14) * h * 0.026 : 0)
      });
    }
    drawTaperedBrushPath(ctx, hornPts, w * (0.0145 - i * 18e-4), "#0B0A0B", 0.56);
    drawTaperedBrushPath(
      ctx,
      hornPts.slice(0, 16).map((p) => ({ x: p.x, y: p.y - h * 5e-3 })),
      w * (26e-4 - i * 3e-4),
      "rgba(244, 240, 228, 0.48)",
      0.65
    );
  }
  const skullGrad = ctx.createLinearGradient(headX - w * 0.14, headY - h * 0.08, headX + w * 0.12, headY + h * 0.14);
  skullGrad.addColorStop(0, "#1B1A1D");
  skullGrad.addColorStop(0.45, "#0C0B0D");
  skullGrad.addColorStop(1, "#060607");
  ctx.fillStyle = skullGrad;
  ctx.beginPath();
  ctx.moveTo(headX + w * 0.095, headY - h * 0.04);
  ctx.quadraticCurveTo(headX + w * 0.01, headY - h * 0.095, headX - w * 0.155, headY - h * 4e-3);
  ctx.lineTo(headX - w * 0.065, headY + h * 0.014);
  ctx.lineTo(headX - w * 0.122, headY + h * 0.056);
  ctx.quadraticCurveTo(headX - w * 0.02, headY + h * 0.082, headX + w * 0.088, headY + h * 0.068);
  ctx.closePath();
  ctx.fill();
  drawTaperedBrushPath(
    ctx,
    [
      { x: headX - w * 0.145, y: headY - h * 6e-3 },
      { x: headX - w * 0.03, y: headY - h * 0.068 },
      { x: headX + w * 0.085, y: headY - h * 0.038 }
    ],
    w * 28e-4,
    "rgba(248, 245, 236, 0.72)",
    0.55
  );
  ctx.fillStyle = "#F5F2E8";
  for (const [fx, fy, fh] of [
    [-0.12, 2e-3, 0.018],
    [-0.095, 6e-3, 0.016],
    [-0.075, 0.01, 0.014],
    [-0.098, 0.044, -0.016],
    [-0.076, 0.048, -0.014]
  ]) {
    ctx.beginPath();
    ctx.moveTo(headX + fx * w - w * 4e-3, headY + fy * h);
    ctx.lineTo(headX + fx * w, headY + (fy + fh) * h);
    ctx.lineTo(headX + fx * w + w * 4e-3, headY + fy * h);
    ctx.closePath();
    ctx.fill();
  }
  const knotPts = [];
  for (let i = 0; i <= 36; i += 1) {
    const u = i / 36;
    if (u < 0.35) {
      const f = u / 0.35;
      knotPts.push({
        x: headX - w * 0.145 - f * w * 0.18,
        y: headY + h * 0.01 + Math.sin(f * Math.PI * 2 + time * 2.4) * h * 0.014
      });
    } else {
      const f = (u - 0.35) / 0.65;
      const ang = f * Math.PI * 4.2 + time * 1.4;
      const radX = w * 0.056 * (1 - f * 0.65);
      const radY = h * 0.115 * (1 - f * 0.65);
      knotPts.push({
        x: headX - w * 0.335 + Math.cos(ang) * radX,
        y: headY - h * 0.095 + Math.sin(ang) * radY
      });
    }
  }
  drawTaperedBrushPath(ctx, knotPts, w * 68e-4, "rgba(14, 13, 13, 0.88)", 0.55);
  const eyeX = headX - w * 0.048;
  const eyeY = headY - h * 0.022;
  const eyeHalo = ctx.createRadialGradient(eyeX, eyeY, 1, eyeX, eyeY, w * 0.028);
  eyeHalo.addColorStop(0, "rgba(255, 255, 255, 0.88)");
  eyeHalo.addColorStop(0.45, "rgba(230, 240, 248, 0.28)");
  eyeHalo.addColorStop(1, "rgba(230, 240, 248, 0)");
  ctx.fillStyle = eyeHalo;
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, w * 0.028, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.moveTo(eyeX - w * 0.022, eyeY - h * 0.014);
  ctx.lineTo(eyeX + w * 0.016, eyeY + h * 4e-3);
  ctx.lineTo(eyeX - w * 8e-3, eyeY + h * 0.012);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(14, 13, 13, 0.78)";
  for (let d = 0; d < 14; d += 1) {
    const dx = w * (0.24 + d * 37 % 68 / 100);
    const dy = h * (0.16 + d * 53 % 72 / 100) + Math.sin(time * 2 + d) * h * 8e-3;
    const dr = Math.max(1.5, w * (18e-4 + d % 3 * 14e-4));
    ctx.beginPath();
    ctx.ellipse(dx, dy, dr * 1.4, dr * 0.9, d, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawForegroundReeds(ctx, w, h, palette, time) {
  ctx.save();
  ctx.fillStyle = palette.inkDark;
  ctx.beginPath();
  ctx.moveTo(-w * 0.15, h * 1.15);
  ctx.lineTo(-w * 0.15, h * 0.92);
  ctx.quadraticCurveTo(w * 0.28, h * 0.86, w * 0.55, h * 0.94);
  ctx.quadraticCurveTo(w * 0.82, h * 0.98, w * 1.15, h * 0.88);
  ctx.lineTo(w * 1.15, h * 1.15);
  ctx.closePath();
  ctx.fill();
  const reeds = [
    { x: 0.045, h: 0.35, thick: 9e-3, curl: false },
    { x: 0.095, h: 0.29, thick: 68e-4, curl: true },
    { x: 0.145, h: 0.22, thick: 75e-4, curl: false },
    { x: 0.835, h: 0.25, thick: 68e-4, curl: true },
    { x: 0.89, h: 0.37, thick: 95e-4, curl: false },
    { x: 0.945, h: 0.3, thick: 8e-3, curl: false }
  ];
  for (let i = 0; i < reeds.length; i += 1) {
    const reed = reeds[i];
    const sway = Math.sin(time * 2.3 + i * 0.95) * w * 0.024 + w * 0.014;
    const baseX = reed.x * w;
    const baseY = h * 1.02;
    const pts = [];
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      pts.push({
        x: baseX + sway * t * t,
        y: baseY - reed.h * h * t
      });
    }
    const color = reed.curl ? "#31421E" : palette.inkDark;
    drawTaperedBrushPath(ctx, pts, reed.thick * w, color, 0.35);
    if (reed.curl) {
      const tip = pts[pts.length - 1];
      const curlPts = [];
      for (let c = 0; c <= 18; c += 1) {
        const u = c / 18;
        const a = Math.PI + u * Math.PI * 1.85;
        const r = w * 0.016 * (1 - u * 0.55);
        curlPts.push({
          x: tip.x + w * 0.015 + Math.cos(a) * r,
          y: tip.y + w * 5e-3 + Math.sin(a) * r
        });
      }
      drawTaperedBrushPath(ctx, curlPts, reed.thick * w * 0.68, color, 0.5);
    }
  }
  ctx.restore();
}
function drawImperialFrame(ctx, w, h, palette, revealProgress) {
  ctx.save();
  const padX = w * 0.042;
  const padY = h * 0.055;
  const fw = w - padX * 2;
  const fh = h - padY * 2;
  ctx.globalAlpha *= revealProgress;
  ctx.strokeStyle = palette.highlight;
  ctx.lineWidth = Math.max(1.5, w * 22e-4);
  ctx.strokeRect(padX, padY, fw, fh);
  ctx.strokeRect(padX + w * 0.013, padY + w * 0.013, fw - w * 0.026, fh - w * 0.026);
  ctx.globalAlpha *= 0.62;
  ctx.lineWidth = Math.max(1, w * 12e-4);
  const step = w * 0.022;
  for (let x = padX + step; x < padX + fw - step; x += step) {
    ctx.strokeRect(x, padY + w * 32e-4, w * 0.011, w * 64e-4);
    ctx.strokeRect(x, padY + fh - w * 96e-4, w * 0.011, w * 64e-4);
  }
  for (let y = padY + step; y < padY + fh - step; y += step) {
    ctx.strokeRect(padX + w * 32e-4, y, w * 64e-4, w * 0.011);
    ctx.strokeRect(padX + fw - w * 96e-4, y, w * 64e-4, w * 0.011);
  }
  ctx.restore();
}
function drawBuiltinArtLayer(ctx, kind, w, h, palette, time, revealProgress, layer, imageCache) {
  switch (kind) {
    case "sky-wash":
      drawSkyWash(ctx, w, h, palette, time);
      break;
    case "spiral-clouds":
      drawSpiralCloudsLayer(ctx, w, h, palette, time);
      break;
    case "distant-peaks":
      drawDistantPeaks(ctx, w, h, palette);
      break;
    case "snow-summit":
      drawSnowSummit(ctx, w, h, palette);
      break;
    case "emperor-summit":
      drawEmperorSummit(ctx, w, h, palette, time);
      break;
    case "emperor-runner":
      drawEmperorRunner(ctx, w, h, palette, time);
      break;
    case "jade-serpent":
      drawJadeSerpent(ctx, w, h, time);
      break;
    case "swamp-canopy":
      drawSwampCanopy(ctx, w, h, palette, time);
      break;
    case "scarlet-crane":
      drawScarletCrane(ctx, w, h, time);
      break;
    case "water-pond":
      drawWaterPond(ctx, w, h, palette, time);
      break;
    case "sha-beast":
      drawShaBeast(ctx, w, h, time);
      break;
    case "foreground-reeds":
      drawForegroundReeds(ctx, w, h, palette, time);
      break;
    case "imperial-frame":
      drawImperialFrame(ctx, w, h, palette, revealProgress);
      break;
    case "emperor-closeup":
      drawEmperorCloseup(ctx, w, h, palette, time);
      break;
    case "monkey-king":
      drawMonkeyKing(ctx, w, h, palette, time);
      break;
    case "doubt-faceoff":
      drawDoubtFaceoff(ctx, w, h, palette, time);
      break;
    case "despair-vortex":
      drawDespairVortex(ctx, w, h, palette, time);
      break;
    case "perched-crane-tree":
      drawPerchedCraneTree(ctx, w, h, palette, time);
      break;
    case "water-reflection":
      drawWaterReflection(ctx, w, h, palette, time);
      break;
    case "neverest-ascent":
      drawNeverestAscent(ctx, w, h, palette, time);
      break;
    case "bamboo-mask":
      drawBambooMask(ctx, w, h, palette, time);
      break;
    case "eye-of-faith":
      drawEyeOfFaith(ctx, w, h, palette, time);
      break;
    case "krasarang-stumble":
      drawKrasarangStumble(ctx, w, h, palette, time);
      break;
    case "crane-closeup":
      drawCraneCloseup(ctx, w, h, palette, time);
      break;
    case "emperor-oath":
      drawEmperorOath(ctx, w, h, palette, time);
      break;
    case "prelude-imperial-valley":
      drawPreludeImperialValley(ctx, w, h, palette, time);
      break;
    case "prelude-ink-waterfall":
      drawPreludeInkWaterfall(ctx, w, h, palette, time);
      break;
    case "prelude-imperial-pagoda":
      drawPreludeImperialPagoda(ctx, w, h, palette, time);
      break;
    case "prelude-coronation":
      drawPreludeCoronation(ctx, w, h, palette, time);
      break;
    case "prelude-jinyu-oracle":
      drawPreludeJinyuOracle(ctx, w, h, palette, time);
      break;
    case "prelude-jinyu-closeup":
      drawPreludeJinyuCloseup(ctx, w, h, palette, time);
      break;
    case "prelude-fel-vision":
      drawPreludeFelVision(ctx, w, h, palette, time);
      break;
    case "prelude-shattering-demon":
      drawPreludeShatteringDemon(ctx, w, h, palette, time);
      break;
    case "prelude-oracle-terror":
      drawPreludeOracleTerror(ctx, w, h, palette, time);
      break;
    case "prelude-ink-road":
      drawPreludeInkRoad(ctx, w, h, palette, time);
      break;
    case "prelude-journey-begins":
      drawPreludeJourneyBegins(ctx, w, h, palette, time);
      break;
    case "part3-serpent-spine":
      drawPart3SerpentSpine(ctx, w, h, palette, time);
      break;
    case "part3-shaohao-hesitates":
      drawPart3ShaohaoHesitates(ctx, w, h, palette, time);
      break;
    case "part3-black-ox":
      drawPart3BlackOx(ctx, w, h, palette, time);
      break;
    case "part3-wasteland-march":
      drawPart3WastelandMarch(ctx, w, h, palette, time);
      break;
    case "part3-mantid-ambush":
      drawPart3MantidAmbush(ctx, w, h, palette, time);
      break;
    case "part3-sha-of-fear":
      drawPart3ShaOfFear(ctx, w, h, palette, time);
      break;
    case "part3-amber-epiphany":
      drawPart3AmberEpiphany(ctx, w, h, palette, time);
      break;
    case "part3-kypari-amber-rain":
      drawPart3KypariAmberRain(ctx, w, h, palette, time);
      break;
    case "part3-cliff-resolve":
      drawPart3CliffResolve(ctx, w, h, palette, time);
      break;
    case "part3-legion-horizon":
      drawPart3LegionHorizon(ctx, w, h, palette, time);
      break;
    case "part4-legion-march":
      drawPart4LegionMarch(ctx, w, h, palette, time);
      break;
    case "part4-shadopan-training":
      drawPart4ShadoPanTraining(ctx, w, h, palette, time);
      break;
    case "part4-gong-arrival":
      drawPart4GongArrival(ctx, w, h, palette, time);
      break;
    case "part4-xuen-question":
      drawPart4XuenQuestion(ctx, w, h, palette, time);
      break;
    case "part4-staff-challenge":
      drawPart4StaffChallenge(ctx, w, h, palette, time);
      break;
    case "part4-sha-of-anger":
      drawPart4ShaOfAnger(ctx, w, h, palette, time);
      break;
    case "part4-three-shas-attack":
      drawPart4ThreeShasAttack(ctx, w, h, palette, time);
      break;
    case "part4-warrior-sacrifice":
      drawPart4WarriorSacrifice(ctx, w, h, palette, time);
      break;
    case "part4-humility-answer":
      drawPart4HumilityAnswer(ctx, w, h, palette, time);
      break;
    case "part4-sundering-departure":
      drawPart4SunderingDeparture(ctx, w, h, palette, time);
      break;
    case "part5-fel-meteors-temple":
      drawPart5FelMeteorsTemple(ctx, w, h, palette, time);
      break;
    case "part5-sacred-hall-enlightenment":
      drawPart5SacredHallEnlightenment(ctx, w, h, palette, time);
      break;
    case "part5-burning-vale-crowd":
      drawPart5BurningValeCrowd(ctx, w, h, palette, time);
      break;
    case "part5-burdens-of-people":
      drawPart5BurdensOfPeople(ctx, w, h, palette, time);
      break;
    case "part5-eye-memory-yulon":
      drawPart5EyeMemoryYulon(ctx, w, h, palette, time);
      break;
    case "part5-flower-in-hands":
      drawPart5FlowerInHands(ctx, w, h, palette, time);
      break;
    case "part5-heart-of-pandaria":
      drawPart5HeartOfPandaria(ctx, w, h, palette, time);
      break;
    case "part5-mists-envelop-pandaria":
      drawPart5MistsEnvelopPandaria(ctx, w, h, palette, time);
      break;
    case "part5-island-and-legacy":
      drawPart5IslandAndLegacy(ctx, w, h, palette, time);
      break;
    case "part5-behold-pandaria-finale":
      drawPart5BeholdPandariaFinale(ctx, w, h, palette, time);
      break;
    case "custom-image": {
      if (!layer.customImageUrl) break;
      let img = imageCache.get(layer.customImageUrl);
      if (!img && typeof Image !== "undefined") {
        img = new Image();
        img.src = layer.customImageUrl;
        imageCache.set(layer.customImageUrl, img);
      }
      if (img && img.complete && img.naturalWidth > 0) {
        const aspect = img.naturalWidth / img.naturalHeight;
        let drawW = w * 0.72;
        let drawH = drawW / aspect;
        if (drawH > h * 0.85) {
          drawH = h * 0.85;
          drawW = drawH * aspect;
        }
        ctx.drawImage(img, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH);
      }
      break;
    }
  }
}
export {
  drawBuiltinArtLayer,
  getPaperGrainCanvas
};
