import {
  drawImperialPagoda,
  drawJinyuWaterspeaker,
  drawOrganicBranch,
  drawSumieBonsaiTree,
  drawWhiteCraneGlide
} from "./artworkPrelude.js";
import { drawDryBrushStroke } from "./effects.js";
function drawGoldenKoi(ctx, x, y, scale, angle, time, phase = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  const wag = Math.sin(time * 4.2 + phase) * 5.5;
  ctx.fillStyle = "rgba(24, 20, 14, 0.24)";
  ctx.beginPath();
  ctx.ellipse(3, 6, 22, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#E8B824";
  ctx.strokeStyle = "#18140F";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-26, -12 + wag, -34, -14 + wag * 1.2);
  ctx.quadraticCurveTo(-26, 0 + wag * 0.6, -34, 14 + wag * 1.2);
  ctx.quadraticCurveTo(-24, 10 + wag * 0.8, -16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(246, 214, 72, 0.86)";
  ctx.beginPath();
  ctx.moveTo(4, -5);
  ctx.quadraticCurveTo(-4, -17, -11, -13);
  ctx.quadraticCurveTo(-4, -6, 0, -4);
  ctx.moveTo(4, 5);
  ctx.quadraticCurveTo(-4, 17, -11, 13);
  ctx.quadraticCurveTo(-4, 6, 0, 4);
  ctx.fill();
  ctx.stroke();
  const bodyGrad = ctx.createLinearGradient(-16, -8, 22, 8);
  bodyGrad.addColorStop(0, "#C88D12");
  bodyGrad.addColorStop(0.5, "#F6CE36");
  bodyGrad.addColorStop(1, "#FFF1A6");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.bezierCurveTo(14, -11, -6, -9, -18, 0);
  ctx.bezierCurveTo(-6, 9, 14, 11, 22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#18140F";
  ctx.beginPath();
  ctx.ellipse(3, -2, 3.8, 2.2, 0.2, 0, Math.PI * 2);
  ctx.arc(15, -2.2, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawKarstCliffPillar(ctx, x, topY, baseY, halfW, s, shade, seed) {
  ctx.save();
  const grad = ctx.createLinearGradient(x - halfW, topY, x + halfW, baseY);
  if (shade === "far") {
    grad.addColorStop(0, "rgba(146, 134, 102, 0.72)");
    grad.addColorStop(0.65, "rgba(176, 162, 128, 0.45)");
    grad.addColorStop(1, "rgba(222, 212, 182, 0)");
  } else if (shade === "mid") {
    grad.addColorStop(0, "#9E8C62");
    grad.addColorStop(0.52, "#6E6044");
    grad.addColorStop(0.88, "#463C2B");
    grad.addColorStop(1, "rgba(54, 46, 34, 0.12)");
  } else {
    grad.addColorStop(0, "#584B36");
    grad.addColorStop(0.45, "#2C251C");
    grad.addColorStop(1, "#12100D");
  }
  const hSpan = baseY - topY;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x - halfW * 1.08, baseY);
  ctx.lineTo(x - halfW * 0.88, topY + hSpan * 0.62);
  ctx.lineTo(x - halfW * 0.96, topY + hSpan * 0.36);
  ctx.lineTo(x - halfW * 0.56, topY + hSpan * 0.14);
  ctx.lineTo(x - halfW * 0.18, topY);
  ctx.lineTo(x + halfW * 0.24, topY + hSpan * 0.05);
  ctx.lineTo(x + halfW * 0.62, topY + hSpan * 0.19);
  ctx.lineTo(x + halfW * 0.54, topY + hSpan * 0.34);
  ctx.lineTo(x + halfW * 0.92, topY + hSpan * 0.56);
  ctx.lineTo(x + halfW * 1.12, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shade === "far" ? "rgba(240, 232, 206, 0.18)" : "rgba(218, 200, 154, 0.22)";
  ctx.beginPath();
  ctx.moveTo(x - halfW * 0.18, topY);
  ctx.lineTo(x + halfW * 0.24, topY + hSpan * 0.05);
  ctx.lineTo(x + halfW * 0.52, topY + hSpan * 0.44);
  ctx.lineTo(x + halfW * 0.08, baseY * 0.92);
  ctx.lineTo(x - halfW * 0.12, topY + hSpan * 0.42);
  ctx.closePath();
  ctx.fill();
  if (shade !== "far") {
    for (let f = 0; f < 3; f += 1) {
      const fx = x + (f - 1) * halfW * 0.42 + Math.sin(seed + f) * halfW * 0.1;
      drawDryBrushStroke(
        ctx,
        [
          { x: fx, y: topY + hSpan * (0.08 + f * 0.07) },
          { x: fx - halfW * 0.08, y: topY + hSpan * (0.42 + f * 0.06) },
          { x: fx + halfW * 0.04, y: topY + hSpan * (0.76 + f * 0.04) }
        ],
        (shade === "near" ? 5.2 : 3.2) * s,
        shade === "near" ? "rgba(14, 12, 10, 0.72)" : "rgba(38, 32, 22, 0.45)",
        { bristles: 3, seed: seed + f * 1.7 }
      );
    }
    ctx.fillStyle = shade === "near" ? "#14120F" : "rgba(38, 34, 24, 0.75)";
    for (let p = -1; p <= 1; p += 1) {
      const px = x + p * halfW * 0.34;
      const py = topY + hSpan * (0.04 + Math.abs(p) * 0.09);
      ctx.beginPath();
      ctx.ellipse(px, py - 4 * s, 11 * s, 4.5 * s, p * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(px - 1.2 * s, py - 4 * s, 2.4 * s, 10 * s);
    }
  }
  ctx.restore();
}
function drawCrouchingWhiteTiger(ctx, x, y, scale, time, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  const tailFlick = Math.sin(time * 2.1) * 8;
  drawOrganicBranch(
    ctx,
    [
      { x: -46, y: 12 },
      { x: -72, y: 24 + tailFlick * 0.4 },
      { x: -94, y: 8 + tailFlick },
      { x: -102, y: -12 + tailFlick * 1.1 }
    ],
    6.5,
    2.4,
    "#EAE6DA",
    "rgba(22, 19, 16, 0.85)"
  );
  ctx.strokeStyle = "#181512";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-64, 17);
  ctx.lineTo(-68, 25);
  ctx.moveTo(-82, 12);
  ctx.lineTo(-88, 19);
  ctx.moveTo(-98, -6 + tailFlick);
  ctx.lineTo(-103, -12 + tailFlick);
  ctx.stroke();
  const tigerBody = ctx.createLinearGradient(-52, -32, 62, 34);
  tigerBody.addColorStop(0, "#FDFBF4");
  tigerBody.addColorStop(0.58, "#E6E2D5");
  tigerBody.addColorStop(1, "#B8B4A4");
  ctx.fillStyle = tigerBody;
  ctx.strokeStyle = "#181512";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-54, 28);
  ctx.bezierCurveTo(-58, -2, -36, -24, -10, -20);
  ctx.bezierCurveTo(10, -16, 22, -26, 36, -18);
  ctx.bezierCurveTo(46, -10, 44, 6, 62, 22);
  ctx.quadraticCurveTo(68, 28, 56, 30);
  ctx.lineTo(28, 28);
  ctx.quadraticCurveTo(22, 14, 14, 18);
  ctx.quadraticCurveTo(-8, 26, -30, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FAF8F0";
  ctx.beginPath();
  ctx.moveTo(32, -28);
  ctx.bezierCurveTo(42, -36, 56, -34, 62, -24);
  ctx.lineTo(68, -15);
  ctx.quadraticCurveTo(62, -6, 50, -6);
  ctx.lineTo(42, -2);
  ctx.lineTo(36, -8);
  ctx.lineTo(28, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#161411";
  ctx.beginPath();
  ctx.moveTo(34, -29);
  ctx.lineTo(28, -42);
  ctx.lineTo(42, -35);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(48, -33);
  ctx.lineTo(52, -43);
  ctx.lineTo(58, -31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#E8B638";
  ctx.beginPath();
  ctx.ellipse(54, -22, 3.2, 1.8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#161411";
  ctx.beginPath();
  ctx.arc(54.5, -22, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(65, -16, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#181512";
  for (const [sx, sy, hLen, tilt] of [
    [-36, -10, 22, -0.25],
    [-22, -16, 24, -0.15],
    [-8, -18, 22, 0.05],
    [8, -17, 20, 0.15],
    [24, -18, 22, 0.25]
  ]) {
    ctx.beginPath();
    ctx.moveTo(sx - 2.6, sy);
    ctx.quadraticCurveTo(sx + tilt * 12, sy + hLen * 0.55, sx + tilt * 8, sy + hLen);
    ctx.quadraticCurveTo(sx + 2.8 + tilt * 4, sy + hLen * 0.45, sx + 2.8, sy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
function drawShaohaoBackHero(ctx, x, y, scale, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const breathe = Math.sin(time * 1.6) * 1.6;
  ctx.translate(0, breathe);
  const robeGrad = ctx.createLinearGradient(-46, -24, 48, 128);
  robeGrad.addColorStop(0, "#F5EFE0");
  robeGrad.addColorStop(0.55, "#DCD2B8");
  robeGrad.addColorStop(1, "#9E9276");
  ctx.fillStyle = robeGrad;
  ctx.strokeStyle = "#161310";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-38, -22);
  ctx.lineTo(38, -22);
  ctx.bezierCurveTo(50, 32, 54, 82, 58, 126);
  ctx.quadraticCurveTo(0, 136, -56, 124);
  ctx.bezierCurveTo(-50, 82, -46, 32, -38, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#181512";
  ctx.beginPath();
  ctx.moveTo(-52, 102);
  ctx.quadraticCurveTo(0, 112, 54, 102);
  ctx.lineTo(56, 114);
  ctx.quadraticCurveTo(0, 124, -54, 114);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#161411";
  ctx.beginPath();
  ctx.moveTo(-56, -26);
  ctx.quadraticCurveTo(0, -52, 56, -24);
  ctx.lineTo(66, 38);
  ctx.lineTo(44, 46);
  ctx.lineTo(36, 4);
  ctx.lineTo(-34, 4);
  ctx.lineTo(-42, 48);
  ctx.lineTo(-64, 42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#F2C72C";
  ctx.strokeStyle = "#161310";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-42, -26);
  ctx.quadraticCurveTo(0, -40, 42, -24);
  ctx.lineTo(36, -8);
  ctx.quadraticCurveTo(0, -20, -36, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-44, 34, 88, 13);
  ctx.strokeRect(-44, 34, 88, 13);
  const sash1 = [];
  const sash2 = [];
  for (let i = 0; i <= 16; i += 1) {
    const u = i / 16;
    const wave = Math.sin(u * Math.PI * 2.3 - time * 3.4) * (10 + u * 16);
    sash1.push({ x: 38 + u * 155, y: 38 - u * 18 + wave });
    sash2.push({ x: 34 + u * 135, y: 46 + u * 12 + wave * 0.85 });
  }
  drawDryBrushStroke(ctx, sash1, 14, "#F5CA28", {
    bristles: 2,
    dryGapColor: "rgba(255, 248, 198, 0.72)",
    seed: 1.4,
    taperStart: 0.7,
    taperEnd: 0.16
  });
  drawDryBrushStroke(ctx, sash2, 10, "#DFAC1C", {
    bristles: 2,
    dryGapColor: "rgba(255, 240, 166, 0.55)",
    seed: 2.9,
    taperStart: 0.7,
    taperEnd: 0.14
  });
  ctx.fillStyle = "#F2EDE0";
  ctx.beginPath();
  ctx.arc(0, -58, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#151311";
  ctx.beginPath();
  ctx.moveTo(-26, -54);
  ctx.quadraticCurveTo(-28, -82, -14, -84);
  ctx.lineTo(-22, -96);
  ctx.lineTo(-6, -84);
  ctx.quadraticCurveTo(0, -90, 8, -84);
  ctx.lineTo(22, -96);
  ctx.lineTo(18, -82);
  ctx.quadraticCurveTo(30, -76, 26, -52);
  ctx.quadraticCurveTo(10, -40, 0, -34);
  ctx.quadraticCurveTo(-12, -40, -26, -54);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -94, 7.5, 6, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#E8BE42";
  ctx.fillRect(-5, -90, 14, 3.2);
  ctx.restore();
}
function drawPreludeInkWaterfall(ctx, w, h, _palette, time) {
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  const plunge = Math.min(1, time / 2);
  const gorgeGlow = ctx.createRadialGradient(w * 0.44, h * 0.44, w * 0.04, w * 0.46, h * 0.46, w * 0.58);
  gorgeGlow.addColorStop(0, "rgba(255, 253, 244, 0.9)");
  gorgeGlow.addColorStop(0.55, "rgba(226, 214, 184, 0.46)");
  gorgeGlow.addColorStop(1, "rgba(176, 158, 124, 0)");
  ctx.fillStyle = gorgeGlow;
  ctx.fillRect(0, 0, w, h);
  drawKarstCliffPillar(ctx, w * 0.28, h * 0.08, h * 0.72, w * 0.12, s, "far", 1.1);
  drawKarstCliffPillar(ctx, w * 0.74, h * 0.1, h * 0.76, w * 0.14, s, "mid", 2.4);
  ctx.save();
  ctx.translate(w * 0.56, h * 0.3);
  ctx.rotate(time * 0.18);
  ctx.strokeStyle = "rgba(255, 253, 244, 0.52)";
  ctx.lineWidth = 10 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let a = 0; a < 28; a += 1) {
    const u = a / 28;
    const ang = u * Math.PI * 3.8;
    const rad = (10 + u * 92) * s;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (a === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
  drawKarstCliffPillar(ctx, w * 0.08, h * 0.14, h * 1.04, w * 0.16, s, "near", 3.7);
  drawKarstCliffPillar(ctx, w * 0.92, h * 0.2, h * 1.04, w * 0.15, s, "near", 4.9);
  const riverGrad = ctx.createLinearGradient(w * 0.2, h * 0.62, w * 0.85, h);
  riverGrad.addColorStop(0, "#FFFFFF");
  riverGrad.addColorStop(0.55, "#FAF8F0");
  riverGrad.addColorStop(1, "#E8E4D6");
  ctx.fillStyle = riverGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.14, h * 0.64);
  ctx.quadraticCurveTo(w * 0.48, h * 0.58, w * 0.88, h * 0.72);
  ctx.lineTo(w * 0.94, h);
  ctx.lineTo(w * 0.06, h);
  ctx.closePath();
  ctx.fill();
  const fallBottom = h * (0.36 + plunge * 0.36);
  const fallPts = [
    { x: w * 0.41, y: -h * 0.04 },
    { x: w * 0.39 + Math.sin(time * 2.2) * 5 * s, y: fallBottom * 0.35 },
    { x: w * 0.38 - Math.cos(time * 2) * 4 * s, y: fallBottom * 0.72 },
    { x: w * 0.41, y: fallBottom }
  ];
  drawDryBrushStroke(ctx, fallPts, 48 * s, "#14120F", {
    bristles: 6,
    seed: 1.9,
    taperStart: 0.75,
    taperEnd: 0.9
  });
  drawDryBrushStroke(ctx, fallPts, 34 * s, "#FFFFFF", {
    bristles: 4,
    seed: 2.6,
    taperStart: 0.75,
    taperEnd: 0.92
  });
  ctx.save();
  ctx.translate(w * 0.41, fallBottom);
  for (let ray = -4; ray <= 4; ray += 1) {
    const ang = -Math.PI * 0.5 + ray * 0.32 + Math.sin(time * 4 + ray) * 0.05;
    const len = (52 + Math.abs(ray) % 2 * 34) * s * plunge;
    ctx.strokeStyle = ray % 2 === 0 ? "rgba(20, 17, 14, 0.72)" : "rgba(255, 255, 255, 0.96)";
    ctx.lineWidth = (ray % 2 === 0 ? 3.5 : 8.5) * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len * 0.65);
    ctx.stroke();
  }
  ctx.restore();
  const rockGrad = ctx.createLinearGradient(w * 0.52, h * 0.56, w * 0.68, h * 0.82);
  rockGrad.addColorStop(0, "#6B5D46");
  rockGrad.addColorStop(0.55, "#332C21");
  rockGrad.addColorStop(1, "#14120F");
  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.49, h * 0.8);
  ctx.quadraticCurveTo(w * 0.52, h * 0.58, w * 0.6, h * 0.54);
  ctx.quadraticCurveTo(w * 0.68, h * 0.6, w * 0.71, h * 0.81);
  ctx.quadraticCurveTo(w * 0.6, h * 0.85, w * 0.49, h * 0.8);
  ctx.closePath();
  ctx.fill();
  drawCrouchingWhiteTiger(ctx, w * 0.605, h * 0.675, s * 0.82, time, -1);
  drawGoldenKoi(ctx, w * 0.34 + Math.sin(time * 0.9) * 20 * s, h * 0.82, s * 0.92, 0.35, time, 0);
  drawGoldenKoi(ctx, w * 0.46 + Math.cos(time * 0.8) * 24 * s, h * 0.88, s * 0.84, 0.14, time, 1.4);
  drawGoldenKoi(ctx, w * 0.26 + Math.sin(time * 1.1) * 18 * s, h * 0.91, s * 0.72, 0.48, time, 2.8);
  drawGoldenKoi(ctx, w * 0.78 + Math.cos(time * 0.7) * 20 * s, h * 0.88, s * 0.8, -0.22, time, 3.6);
  const ribPts = [];
  for (let i = 0; i <= 26; i += 1) {
    const u = i / 26;
    ribPts.push({
      x: w * (0.98 - u * 0.42),
      y: h * (0.14 + u * 0.24) + Math.sin(u * Math.PI * 2.5 - time * 2.4) * h * 0.05
    });
  }
  drawDryBrushStroke(ctx, ribPts, 20 * s, "#E9B922", {
    bristles: 2,
    dryGapColor: "rgba(255, 246, 194, 0.75)",
    seed: 3.1,
    taperStart: 0.4,
    taperEnd: 0.18
  });
  drawWhiteCraneGlide(ctx, w * 0.68 + Math.sin(time * 0.5) * 18 * s, h * 0.2, s * 0.78, time * 2.7, -1);
  drawWhiteCraneGlide(ctx, w * 0.86 + Math.cos(time * 0.45) * 16 * s, h * 0.15, s * 0.64, time * 3 + 1.1, -1);
  ctx.restore();
}
function drawPreludeImperialPagoda(ctx, w, h, _palette, time) {
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  const sunGrad = ctx.createRadialGradient(w * 0.76, h * 0.34, w * 0.04, w * 0.68, h * 0.4, w * 0.64);
  sunGrad.addColorStop(0, "rgba(255, 248, 214, 0.94)");
  sunGrad.addColorStop(0.45, "rgba(238, 212, 146, 0.44)");
  sunGrad.addColorStop(1, "rgba(206, 186, 142, 0)");
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, w, h);
  drawKarstCliffPillar(ctx, w * 0.24, h * 0.06, h * 0.76, w * 0.11, s, "far", 0.8);
  drawKarstCliffPillar(ctx, w * 0.42, h * 0.02, h * 0.78, w * 0.12, s, "far", 2.1);
  drawKarstCliffPillar(ctx, w * 0.6, h * 0.09, h * 0.76, w * 0.11, s, "far", 3.4);
  drawKarstCliffPillar(ctx, w * 0.34, h * 0.18, h * 0.82, w * 0.095, s, "mid", 4.6);
  for (const [cx, cy, rad] of [
    [w * 0.28, h * 0.48, 46 * s],
    [w * 0.44, h * 0.42, 54 * s]
  ]) {
    ctx.save();
    ctx.translate(cx + Math.sin(time * 0.4 + cx) * 10 * s, cy);
    ctx.rotate(time * 0.14);
    ctx.strokeStyle = "rgba(255, 252, 240, 0.56)";
    ctx.lineWidth = 7.5 * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let k = 0; k < 22; k += 1) {
      const u = k / 22;
      const a = u * Math.PI * 3.4;
      const r = 6 + u * rad;
      if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.stroke();
    ctx.restore();
  }
  const citadelBase = ctx.createLinearGradient(w * 0.62, h * 0.38, w * 0.96, h * 0.86);
  citadelBase.addColorStop(0, "#DFCA92");
  citadelBase.addColorStop(0.5, "#B69D66");
  citadelBase.addColorStop(1, "#68593A");
  ctx.fillStyle = citadelBase;
  ctx.beginPath();
  ctx.moveTo(w * 0.64, h * 0.84);
  ctx.quadraticCurveTo(w * 0.66, h * 0.52, w * 0.74, h * 0.44);
  ctx.lineTo(w * 0.9, h * 0.44);
  ctx.quadraticCurveTo(w * 0.97, h * 0.56, w * 1, h * 0.84);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 248, 224, 0.75)";
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.arc(w * 0.81, h * 0.62, w * 0.088, Math.PI * 0.12, Math.PI * 0.88);
  ctx.stroke();
  const palFallGrad = ctx.createLinearGradient(0, h * 0.66, 0, h * 0.88);
  palFallGrad.addColorStop(0, "rgba(255, 255, 250, 0.94)");
  palFallGrad.addColorStop(1, "rgba(248, 246, 236, 0.35)");
  ctx.fillStyle = palFallGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.805, h * 0.67);
  ctx.quadraticCurveTo(w * 0.83, h * 0.76, w * 0.82, h * 0.88);
  ctx.lineTo(w * 0.785, h * 0.88);
  ctx.quadraticCurveTo(w * 0.795, h * 0.76, w * 0.79, h * 0.67);
  ctx.closePath();
  ctx.fill();
  drawImperialPagoda(ctx, w * 0.54, h * 0.58, s * 0.64, 0.78);
  drawImperialPagoda(ctx, w * 0.72, h * 0.62, s * 0.76, 0.9);
  drawImperialPagoda(ctx, w * 0.82, h * 0.64, s * 1.32, 1);
  ctx.fillStyle = "#FAF8F0";
  ctx.beginPath();
  ctx.moveTo(w * 0.14, h * 0.68);
  ctx.quadraticCurveTo(w * 0.42, h * 0.64, w * 0.74, h * 0.84);
  ctx.lineTo(w * 0.62, h);
  ctx.lineTo(w * 0.04, h);
  ctx.closePath();
  ctx.fill();
  drawKarstCliffPillar(ctx, w * 0.06, h * 0.24, h * 1.02, w * 0.13, s, "near", 5.5);
  const midRock = ctx.createLinearGradient(w * 0.26, h * 0.64, w * 0.42, h * 0.86);
  midRock.addColorStop(0, "#5E513C");
  midRock.addColorStop(0.55, "#2A231A");
  midRock.addColorStop(1, "#12100D");
  ctx.fillStyle = midRock;
  ctx.beginPath();
  ctx.moveTo(w * 0.23, h * 0.82);
  ctx.quadraticCurveTo(w * 0.27, h * 0.64, w * 0.34, h * 0.62);
  ctx.quadraticCurveTo(w * 0.42, h * 0.66, w * 0.44, h * 0.83);
  ctx.closePath();
  ctx.fill();
  drawCrouchingWhiteTiger(ctx, w * 0.34, h * 0.73, s * 0.56, time, 1);
  drawGoldenKoi(ctx, w * 0.22 + Math.sin(time * 0.8) * 14 * s, h * 0.88, s * 0.65, 0.22, time, 0.3);
  drawGoldenKoi(ctx, w * 0.46 + Math.cos(time * 0.7) * 16 * s, h * 0.9, s * 0.6, -0.15, time, 2);
  const craneDrift = Math.sin(time * 0.65) * w * 0.022;
  const silkPts = [];
  for (let i = 0; i <= 30; i += 1) {
    const u = i / 30;
    silkPts.push({
      x: w * (0.48 + u * 0.46) + craneDrift * (0.4 + u * 0.6),
      y: h * (0.28 + Math.sin(u * Math.PI * 2.2 - time * 2.1) * 0.085 - u * 0.06)
    });
  }
  drawDryBrushStroke(
    ctx,
    silkPts.map((p) => ({ x: p.x + 2 * s, y: p.y + 6 * s })),
    20 * s,
    "rgba(184, 126, 18, 0.55)",
    { bristles: 2, seed: 1.2, taperStart: 0.2, taperEnd: 0.35 }
  );
  drawDryBrushStroke(ctx, silkPts, 22 * s, "#F5C826", {
    bristles: 2,
    dryGapColor: "rgba(255, 248, 198, 0.82)",
    seed: 2.3,
    taperStart: 0.22,
    taperEnd: 0.38
  });
  drawWhiteCraneGlide(ctx, w * 0.58 + craneDrift, h * 0.2, s * 1.02, time * 2.6, 1);
  drawWhiteCraneGlide(ctx, w * 0.78 + craneDrift * 1.1, h * 0.3, s * 0.76, time * 2.9 + 1.2, 1);
  drawWhiteCraneGlide(ctx, w * 0.91 + craneDrift * 0.8, h * 0.16, s * 0.64, time * 2.7 + 2.1, -1);
  ctx.restore();
}
function drawPreludeJinyuCloseup(ctx, w, h, _palette, time) {
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  const paperWarm = ctx.createLinearGradient(0, 0, w, h);
  paperWarm.addColorStop(0, "rgba(182, 168, 142, 0.38)");
  paperWarm.addColorStop(0.55, "rgba(218, 206, 182, 0.22)");
  paperWarm.addColorStop(1, "rgba(248, 244, 234, 0.45)");
  ctx.fillStyle = paperWarm;
  ctx.fillRect(0, 0, w, h);
  const riverGlow = ctx.createRadialGradient(w * 0.24, h * 0.88, w * 0.04, w * 0.32, h * 0.88, w * 0.56);
  riverGlow.addColorStop(0, "rgba(255, 255, 252, 0.96)");
  riverGlow.addColorStop(0.55, "rgba(244, 240, 228, 0.72)");
  riverGlow.addColorStop(1, "rgba(218, 206, 178, 0)");
  ctx.fillStyle = riverGlow;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(254, 253, 248, 0.95)";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.79);
  ctx.quadraticCurveTo(w * 0.24, h * 0.75 + Math.sin(time * 1.4) * h * 0.012, w * 0.54, h * 0.86);
  ctx.quadraticCurveTo(w * 0.78, h * 0.92, w, h * 0.87);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  drawGoldenKoi(ctx, w * 0.18 + Math.sin(time * 0.7) * w * 0.03, h * 0.9, s * 0.95, 0.18, time, 0.5);
  drawGoldenKoi(ctx, w * 0.8 + Math.cos(time * 0.6) * w * 0.03, h * 0.92, s * 0.82, -0.22, time, 2.2);
  ctx.save();
  ctx.translate(w * 0.49, h * 0.76);
  ctx.rotate(0.045);
  drawJinyuWaterspeaker(ctx, 0, 0, s * 2.58, "listening", time);
  ctx.restore();
  ctx.restore();
}
function drawPreludeShatteringDemon(ctx, w, h, _palette, time) {
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  const split = Math.min(1, 0.25 + time / 3.8 * 0.75);
  const pulse = 0.78 + 0.22 * Math.sin(time * 4.6);
  const scrollBg = ctx.createLinearGradient(0, 0, w, h);
  scrollBg.addColorStop(0, "#CBB898");
  scrollBg.addColorStop(0.5, "#BEA987");
  scrollBg.addColorStop(1, "#9A8767");
  ctx.fillStyle = scrollBg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(72, 62, 46, 0.24)";
  ctx.lineWidth = 2 * s;
  ctx.strokeRect(w * 0.72, 12 * s, w * 0.26, 26 * s);
  const felBurst = ctx.createRadialGradient(w * 0.74, h * 0.18, w * 0.02, w * 0.7, h * 0.24, w * 0.42);
  felBurst.addColorStop(0, `rgba(98, 248, 28, ${0.95 * pulse})`);
  felBurst.addColorStop(0.45, `rgba(54, 212, 18, ${0.76 * pulse})`);
  felBurst.addColorStop(0.82, "rgba(34, 152, 12, 0.22)");
  felBurst.addColorStop(1, "rgba(24, 62, 10, 0)");
  ctx.fillStyle = felBurst;
  ctx.fillRect(0, 0, w, h);
  drawDryBrushStroke(
    ctx,
    [
      { x: w * 0.56, y: h * 0.06 },
      { x: w * 0.76, y: h * 0.14 },
      { x: w * 0.96, y: h * 0.04 }
    ],
    76 * s,
    `rgba(56, 226, 20, ${0.88 * pulse})`,
    { bristles: 8, seed: 4.7 }
  );
  ctx.fillStyle = `rgba(54, 218, 18, ${0.78 * pulse})`;
  for (let d = 0; d < 18; d += 1) {
    const dx = w * (0.64 + d * 0.037 % 0.34);
    const dy = h * (0.14 + d * 0.061 % 0.46);
    const dr = (2.5 + d % 4 * 2.2) * s;
    ctx.beginPath();
    ctx.ellipse(dx, dy, dr * 0.75, dr * (1.4 + d % 3 * 0.6), 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  const shoulderGrad = ctx.createLinearGradient(w * 0.68, h * 0.64, w, h);
  shoulderGrad.addColorStop(0, "#3C3429");
  shoulderGrad.addColorStop(0.42, "#221D17");
  shoulderGrad.addColorStop(1, "#0C0A08");
  ctx.fillStyle = shoulderGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.56, h * 1.04);
  ctx.bezierCurveTo(w * 0.66, h * 0.76, w * 0.82, h * 0.64, w * 1.04, h * 0.74);
  ctx.lineTo(w * 1.04, h * 1.04);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#0B0A08";
  ctx.lineWidth = 6 * s;
  ctx.stroke();
  ctx.save();
  ctx.translate(w * 0.44, h * 0.49 + Math.sin(time * 2.1) * 3.5 * s);
  ctx.scale(s * (1.08 + pulse * 0.015), s * (1.08 + pulse * 0.015));
  const drawCrownHorn = (sx, sy, c1x, c1y, tipX, tipY, bx, by) => {
    const hGrad = ctx.createLinearGradient(sx, sy, tipX, tipY);
    hGrad.addColorStop(0, "#1D1813");
    hGrad.addColorStop(0.55, "#3E362B");
    hGrad.addColorStop(1, "#12100C");
    ctx.fillStyle = hGrad;
    ctx.strokeStyle = "#0A0907";
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(c1x, c1y, tipX, tipY);
    ctx.quadraticCurveTo((tipX + bx) * 0.54, (tipY + by) * 0.54, bx, by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = `rgba(116, 255, 58, ${0.48 * pulse})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(c1x, c1y, tipX, tipY);
    ctx.stroke();
  };
  drawCrownHorn(-174, -220, -296, -248, -338, -328, -142, -268);
  drawCrownHorn(124, -226, 236, -264, 294, -334, 92, -268);
  const neckGrad = ctx.createLinearGradient(-340, -240, 220, 290);
  neckGrad.addColorStop(0, "#3D352B");
  neckGrad.addColorStop(0.38, "#231E18");
  neckGrad.addColorStop(0.76, "#14110E");
  neckGrad.addColorStop(1, "#090807");
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.moveTo(-360, 280);
  ctx.bezierCurveTo(-340, 120, -280, -40, -238, -162);
  ctx.quadraticCurveTo(-208, -248, -142, -296);
  ctx.quadraticCurveTo(-24, -318, 92, -278);
  ctx.quadraticCurveTo(164, -236, 178, -156);
  ctx.lineTo(186, -86);
  ctx.bezierCurveTo(176, -24, 210, 48, 206, 152);
  ctx.lineTo(188, 280);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#0A0907";
  ctx.lineWidth = 6.2;
  ctx.stroke();
  ctx.strokeStyle = `rgba(116, 255, 52, ${0.56 * pulse})`;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-244, 16);
  ctx.lineTo(-212, 84);
  ctx.lineTo(-234, 156);
  ctx.moveTo(-212, 84);
  ctx.lineTo(-174, 118);
  ctx.moveTo(-162, -214);
  ctx.lineTo(-114, -184);
  ctx.stroke();
  const skullGrad = ctx.createRadialGradient(-28, -42, 18, 12, 14, 245);
  skullGrad.addColorStop(0, "#5B5040");
  skullGrad.addColorStop(0.45, "#3A3227");
  skullGrad.addColorStop(0.82, "#211C16");
  skullGrad.addColorStop(1, "#0F0D0A");
  ctx.fillStyle = skullGrad;
  ctx.beginPath();
  ctx.moveTo(-206, -98);
  ctx.bezierCurveTo(-194, -196, -110, -254, -8, -246);
  ctx.bezierCurveTo(92, -238, 152, -192, 166, -112);
  ctx.lineTo(176, -34);
  ctx.bezierCurveTo(188, 36, 172, 128, 146, 198);
  ctx.quadraticCurveTo(64, 254, -46, 246);
  ctx.bezierCurveTo(-144, 232, -214, 154, -224, 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#0D0B09";
  ctx.beginPath();
  ctx.moveTo(4, -228);
  ctx.quadraticCurveTo(16, -148, 24, -64);
  ctx.lineTo(44, -76);
  ctx.quadraticCurveTo(32, -154, 18, -228);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(12, 10, 8, 0.88)";
  ctx.beginPath();
  ctx.moveTo(-194, -92);
  ctx.bezierCurveTo(-124, -142, -32, -118, 28, -48);
  ctx.bezierCurveTo(84, -108, 138, -124, 176, -86);
  ctx.lineTo(168, -48);
  ctx.bezierCurveTo(126, -82, 74, -68, 28, -14);
  ctx.bezierCurveTo(-28, -74, -118, -94, -184, -46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(136, 120, 92, 0.36)";
  ctx.beginPath();
  ctx.moveTo(-162, -122);
  ctx.quadraticCurveTo(-84, -172, -12, -122);
  ctx.quadraticCurveTo(-82, -132, -162, -122);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(46, -134);
  ctx.quadraticCurveTo(104, -168, 152, -120);
  ctx.quadraticCurveTo(106, -128, 46, -134);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(116, 100, 76, 0.32)";
  ctx.beginPath();
  ctx.moveTo(-176, 16);
  ctx.quadraticCurveTo(-98, 42, -22, 12);
  ctx.quadraticCurveTo(-88, 66, -168, 52);
  ctx.closePath();
  ctx.fill();
  const drawSculptedPitLordEye = (ex, ey, ew, eh, browTilt, flipX) => {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(browTilt);
    const spill = ctx.createRadialGradient(0, 0, ew * 0.1, 0, 0, ew * 1.45);
    spill.addColorStop(0, `rgba(112, 255, 42, ${0.48 * pulse})`);
    spill.addColorStop(1, "rgba(54, 212, 18, 0)");
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.arc(0, 0, ew * 1.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#090907";
    ctx.beginPath();
    ctx.moveTo(-ew * 1.15, -eh * 0.18);
    ctx.bezierCurveTo(-ew * 0.45, -eh * 1.25, ew * 0.56, -eh * 1, ew * 1.18, eh * 0.24);
    ctx.bezierCurveTo(ew * 0.44, eh * 1.08, -ew * 0.52, eh * 0.98, -ew * 1.15, -eh * 0.18);
    ctx.closePath();
    ctx.fill();
    const irisGrad = ctx.createRadialGradient(flipX * ew * 0.1, -eh * 0.12, 4, 0, 0, ew * 1.05);
    irisGrad.addColorStop(0, "#E2FF96");
    irisGrad.addColorStop(0.28, "#8BFF34");
    irisGrad.addColorStop(0.72, "#3AC814");
    irisGrad.addColorStop(1, "#1B660A");
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.moveTo(-ew * 0.95, -eh * 0.12);
    ctx.bezierCurveTo(-ew * 0.36, -eh * 0.98, ew * 0.48, -eh * 0.78, ew * 0.98, eh * 0.16);
    ctx.bezierCurveTo(ew * 0.38, eh * 0.86, -ew * 0.44, eh * 0.78, -ew * 0.95, -eh * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(246, 255, 218, 0.82)";
    ctx.beginPath();
    ctx.ellipse(flipX * ew * 0.12, -eh * 0.14, ew * 0.16, eh * 0.34, 0.32, 0, Math.PI * 2);
    ctx.fill();
    const eyeFlare = ctx.createLinearGradient(-ew * 1.45, 0, ew * 1.45, 0);
    eyeFlare.addColorStop(0, "rgba(132, 255, 68, 0)");
    eyeFlare.addColorStop(0.5, `rgba(232, 255, 172, ${0.88 * pulse})`);
    eyeFlare.addColorStop(1, "rgba(132, 255, 68, 0)");
    ctx.fillStyle = eyeFlare;
    ctx.beginPath();
    ctx.ellipse(0, -eh * 0.04, ew * 1.45, eh * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0A0907";
    ctx.lineWidth = 9.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-ew * 1.12, -eh * 0.26);
    ctx.quadraticCurveTo(0, -eh * 0.82, ew * 1.12, eh * 0.28);
    ctx.stroke();
    ctx.restore();
  };
  drawSculptedPitLordEye(-66, -42, 74, 42, 0.26, 1);
  drawSculptedPitLordEye(114, -46, 42, 30, -0.32, -1);
  const snoutGrad = ctx.createLinearGradient(-32, -24, 118, 72);
  snoutGrad.addColorStop(0, "#6A5D49");
  snoutGrad.addColorStop(0.5, "#42382C");
  snoutGrad.addColorStop(1, "#1E1914");
  ctx.fillStyle = snoutGrad;
  ctx.beginPath();
  ctx.moveTo(2, -32);
  ctx.lineTo(54, -36);
  ctx.bezierCurveTo(96, -12, 118, 22, 126, 54);
  ctx.quadraticCurveTo(64, 78, -28, 62);
  ctx.bezierCurveTo(-18, 22, -12, -6, 2, -32);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#0D0B09";
  ctx.lineWidth = 4.2;
  ctx.stroke();
  ctx.fillStyle = "rgba(14, 12, 10, 0.62)";
  for (const [px, py, pr] of [
    [16, 4, 3.8],
    [34, -4, 3.2],
    [48, 12, 4.2],
    [22, 24, 3.6],
    [76, 18, 3.5],
    [-44, 32, 4.2],
    [-68, 42, 3.6],
    [-112, 18, 4.4]
  ]) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#0A0908";
  ctx.beginPath();
  ctx.ellipse(22, 36, 11, 6.2, -0.22, 0, Math.PI * 2);
  ctx.ellipse(86, 32, 9.5, 5.8, 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#30281F";
  ctx.beginPath();
  ctx.moveTo(-42, 112);
  ctx.bezierCurveTo(6, 62, 104, 58, 146, 104);
  ctx.quadraticCurveTo(64, 92, -42, 112);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#0A0908";
  ctx.lineWidth = 4.5;
  ctx.stroke();
  const roarOpen = Math.sin(time * 3.4) * 7;
  const mawGrad = ctx.createRadialGradient(62, 114 + roarOpen * 0.4, 6, 62, 114 + roarOpen * 0.4, 88);
  mawGrad.addColorStop(0, "#ECFFB2");
  mawGrad.addColorStop(0.45, "#66F528");
  mawGrad.addColorStop(1, "#12260A");
  ctx.fillStyle = mawGrad;
  ctx.beginPath();
  ctx.moveTo(-24, 118);
  ctx.quadraticCurveTo(62, 86, 134, 112);
  ctx.quadraticCurveTo(106, 148 + roarOpen, 58, 150 + roarOpen);
  ctx.quadraticCurveTo(12, 148 + roarOpen, -24, 118);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#0A0908";
  ctx.lineWidth = 4.2;
  ctx.stroke();
  ctx.strokeStyle = `rgba(182, 255, 114, ${0.84 * pulse})`;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(14, 110);
  ctx.quadraticCurveTo(18, 128 + roarOpen * 0.5, 15, 144 + roarOpen);
  ctx.moveTo(54, 102);
  ctx.quadraticCurveTo(50, 126 + roarOpen * 0.5, 56, 146 + roarOpen);
  ctx.moveTo(94, 108);
  ctx.quadraticCurveTo(98, 128 + roarOpen * 0.5, 92, 142 + roarOpen);
  ctx.stroke();
  ctx.fillStyle = "#9B9078";
  ctx.strokeStyle = "#0C0A08";
  ctx.lineWidth = 2.4;
  for (const [x1, y1, x2, y2, x3, y3] of [
    [-2, 106, 8, 128, 16, 102],
    [28, 98, 36, 116, 44, 97],
    [60, 96, 68, 115, 76, 97],
    [90, 99, 98, 124, 108, 102],
    [22, 142 + roarOpen, 30, 124 + roarOpen * 0.7, 38, 144 + roarOpen],
    [76, 144 + roarOpen, 84, 126 + roarOpen * 0.7, 92, 140 + roarOpen]
  ]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#29231B";
  ctx.beginPath();
  ctx.moveTo(-24, 142 + roarOpen);
  ctx.quadraticCurveTo(62, 152 + roarOpen, 134, 138 + roarOpen);
  ctx.quadraticCurveTo(112, 208 + roarOpen, 56, 216 + roarOpen);
  ctx.quadraticCurveTo(-2, 210 + roarOpen, -24, 142 + roarOpen);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#0A0908";
  ctx.lineWidth = 3.6;
  ctx.stroke();
  const drawPitTusk = (pts) => {
    const [sx, sy, c1x, c1y, tipX, tipY, bx, by] = pts;
    const tGrad = ctx.createLinearGradient(sx, sy, tipX, tipY);
    tGrad.addColorStop(0, "#5A5040");
    tGrad.addColorStop(0.55, "#342D24");
    tGrad.addColorStop(1, "#14110D");
    ctx.fillStyle = tGrad;
    ctx.strokeStyle = "#0A0908";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(c1x, c1y, tipX, tipY);
    ctx.quadraticCurveTo((tipX + bx) * 0.52, (tipY + by) * 0.52, bx, by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  drawPitTusk([-42, 92, -62, 168, -56, 268, -14, 128]);
  drawPitTusk([132, 84, 164, 162, 162, 266, 126, 128]);
  drawDryBrushStroke(
    ctx,
    [
      { x: -176, y: 12 },
      { x: -128, y: 88 },
      { x: -84, y: 162 }
    ],
    9.5,
    "rgba(10, 9, 8, 0.78)",
    { bristles: 4, seed: 3.1 }
  );
  drawDryBrushStroke(
    ctx,
    [
      { x: -188, y: -112 },
      { x: -158, y: -22 },
      { x: -172, y: 74 }
    ],
    11,
    "rgba(10, 9, 8, 0.84)",
    { bristles: 5, seed: 1.9 }
  );
  ctx.restore();
  const shards = [
    { x: 0.08 - split * 0.04, y: 0.84 + split * 0.02, rot: -0.22 * split, r: 98 * s },
    { x: 0.92 + split * 0.04, y: 0.86 + split * 0.02, rot: 0.24 * split, r: 102 * s },
    { x: 0.08 - split * 0.03, y: 0.16 - split * 0.02, rot: -0.28 * split, r: 58 * s },
    { x: 0.92 + split * 0.03, y: 0.28 - split * 0.02, rot: 0.26 * split, r: 62 * s }
  ];
  for (let i = 0; i < shards.length; i += 1) {
    const sh = shards[i];
    ctx.save();
    ctx.translate(w * sh.x, h * sh.y);
    ctx.rotate(sh.rot);
    const shGlow = ctx.createRadialGradient(0, 0, sh.r * 0.2, 0, 0, sh.r * 1.2);
    shGlow.addColorStop(0, `rgba(92, 255, 36, ${0.42 * pulse})`);
    shGlow.addColorStop(1, "rgba(54, 212, 18, 0)");
    ctx.fillStyle = shGlow;
    ctx.beginPath();
    ctx.arc(0, 0, sh.r * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0D0C0A";
    ctx.beginPath();
    ctx.moveTo(-sh.r, -sh.r * 0.18);
    ctx.lineTo(-sh.r * 0.42, -sh.r * 0.56);
    ctx.lineTo(sh.r * 0.38, -sh.r * 0.48);
    ctx.lineTo(sh.r * 0.96, -sh.r * 0.1);
    ctx.lineTo(sh.r * 0.64, sh.r * 0.48);
    ctx.lineTo(-sh.r * 0.18, sh.r * 0.54);
    ctx.lineTo(-sh.r * 0.86, sh.r * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(94, 255, 38, ${0.58 * pulse})`;
    ctx.lineWidth = 2 * s;
    ctx.stroke();
    ctx.restore();
  }
  for (let em = 0; em < 20; em += 1) {
    const eu = (time * 0.36 + em * 0.08) % 1;
    const ex = w * (0.06 + em * 0.11 % 0.88) + Math.sin(eu * Math.PI * 2 + em) * 20 * s;
    const ey = h * (0.96 - eu * 0.92);
    const er = (1.8 + em % 3 * 1.6) * s;
    ctx.fillStyle = `rgba(148, 255, 76, ${Math.sin(eu * Math.PI) * 0.82 * pulse})`;
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawPreludeInkRoad(ctx, w, h, _palette, time) {
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  const paintP = Math.min(1, 0.18 + time / 2.5);
  const easedP = 1 - Math.pow(1 - paintP, 2.4);
  ctx.save();
  ctx.strokeStyle = "rgba(72, 62, 46, 0.38)";
  ctx.lineWidth = 2 * s;
  const borderW = 24 * s;
  ctx.strokeRect(8 * s, 12 * s, borderW, h - 24 * s);
  for (let y = 24 * s; y < h - 36 * s; y += 26 * s) {
    ctx.beginPath();
    ctx.moveTo(12 * s, y);
    ctx.lineTo(28 * s, y);
    ctx.lineTo(28 * s, y + 18 * s);
    ctx.lineTo(15 * s, y + 18 * s);
    ctx.lineTo(15 * s, y + 8 * s);
    ctx.lineTo(23 * s, y + 8 * s);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.42;
  ctx.translate(w * 0.25, h * 0.03);
  ctx.scale(1, -0.78);
  drawImperialPagoda(ctx, 0, -h * 0.25, s * 0.96, 0.9);
  ctx.restore();
  ctx.strokeStyle = "rgba(255, 254, 248, 0.8)";
  ctx.lineCap = "round";
  for (let r = 0; r < 5; r += 1) {
    const ry = h * (0.06 + r * 0.052);
    const shift = Math.sin(time * 1.4 + r * 1.3) * w * 0.025;
    ctx.lineWidth = (4.5 - r * 0.4) * s;
    ctx.beginPath();
    ctx.moveTo(w * 0.05 + shift, ry);
    ctx.quadraticCurveTo(w * 0.24 + shift, ry - 4 * s, w * 0.44 + shift, ry + 2 * s);
    ctx.stroke();
  }
  drawGoldenKoi(ctx, w * 0.17 + Math.sin(time * 0.9) * w * 0.022, h * 0.2, s * 0.72, 0.22, time, 0.4);
  drawGoldenKoi(ctx, w * 0.29 + Math.cos(time * 0.8) * w * 0.022, h * 0.15, s * 0.62, -0.16, time, 2.1);
  const fullRoad = [
    { x: w * 0.39, y: -h * 0.04 },
    { x: w * 0.13, y: h * 0.16 },
    { x: w * 0.09, y: h * 0.27 },
    { x: w * 0.37, y: h * 0.41 },
    { x: w * 0.42, y: h * 0.54 },
    { x: w * 0.16, y: h * 0.68 },
    { x: w * 0.22, y: h * 0.85 },
    { x: w * 0.56, y: h * 0.87 },
    { x: w * 0.72, y: h * 0.8 }
  ];
  const densePts = [];
  for (let seg = 0; seg < fullRoad.length - 1; seg += 1) {
    const p0 = fullRoad[Math.max(0, seg - 1)];
    const p1 = fullRoad[seg];
    const p2 = fullRoad[seg + 1];
    const p3 = fullRoad[Math.min(fullRoad.length - 1, seg + 2)];
    for (let step = 0; step < 12; step += 1) {
      const t = step / 12;
      const t2 = t * t;
      const t3 = t2 * t;
      densePts.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
      });
    }
  }
  densePts.push(fullRoad[fullRoad.length - 1]);
  const drawCount = Math.max(4, Math.floor(densePts.length * easedP));
  const activeRoad = densePts.slice(0, drawCount);
  drawDryBrushStroke(ctx, activeRoad, 56 * s, "#0E0C0A", {
    bristles: 8,
    dryGapColor: "rgba(248, 244, 232, 0.86)",
    seed: 1.7,
    taperStart: 0.65,
    taperEnd: 0.92
  });
  const whiteInner = activeRoad.map((pt, idx) => ({
    x: pt.x - 5 * s + Math.sin(idx * 0.22) * 4 * s,
    y: pt.y - 7 * s
  }));
  drawDryBrushStroke(ctx, whiteInner, 16 * s, "rgba(252, 250, 244, 0.9)", {
    bristles: 3,
    seed: 3.4,
    taperStart: 0.3,
    taperEnd: 0.15
  });
  ctx.fillStyle = "#12100D";
  for (let i = 10; i < activeRoad.length - 4; i += 14) {
    const pt = activeRoad[i];
    const side = i % 2 === 0 ? 1 : -1;
    ctx.beginPath();
    ctx.ellipse(pt.x + side * 34 * s, pt.y + 10 * s, 5.5 * s, 2.2 * s, 0.35 * side, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pt.x + side * 44 * s, pt.y + 15 * s, 1.8 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  const treeReveal = Math.max(0, Math.min(1, (easedP - 0.38) / 0.62));
  if (treeReveal > 0.02) {
    ctx.save();
    ctx.globalAlpha = treeReveal;
    ctx.fillStyle = "#0F0D0B";
    ctx.beginPath();
    ctx.moveTo(w * 0.44, h);
    ctx.lineTo(w * 0.52, h * 0.88);
    ctx.quadraticCurveTo(w * 0.62, h * 0.82, w * 0.72, h * 0.81);
    ctx.lineTo(w * 0.86, h * 0.84);
    ctx.lineTo(w * 0.96, h * 0.91);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(246, 240, 226, 0.36)";
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(w * 0.52, h * 0.88);
    ctx.quadraticCurveTo(w * 0.64, h * 0.83, w * 0.78, h * 0.84);
    ctx.stroke();
    drawSumieBonsaiTree(ctx, w * 0.64, h * 0.84, s * 1.08, 1, time, "cliff-journey");
    drawShaohaoBackHero(ctx, w * 0.825, h * 0.74, s * 0.82, time);
    ctx.strokeStyle = "#181512";
    ctx.lineCap = "round";
    ctx.lineWidth = 2.2 * s;
    for (let b = 0; b < 8; b += 1) {
      const bx = w * (0.58 + b * 0.052) + Math.sin(time * 0.9 + b) * 9 * s;
      const by = h * (0.94 - b * 0.022) - (time * 16 + b * 12) % (h * 0.14);
      const flap = Math.sin(time * 6.2 + b * 1.3) * 4.5 * s;
      ctx.beginPath();
      ctx.moveTo(bx - 8 * s, by + flap);
      ctx.quadraticCurveTo(bx - 2.5 * s, by - 4.5 * s, bx, by);
      ctx.quadraticCurveTo(bx + 2.5 * s, by - 4.5 * s, bx + 8 * s, by + flap);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
export {
  drawPreludeImperialPagoda,
  drawPreludeInkRoad,
  drawPreludeInkWaterfall,
  drawPreludeJinyuCloseup,
  drawPreludeShatteringDemon
};
