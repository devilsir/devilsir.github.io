function drawBlossomPetal(ctx, x, y, size, angle, alpha = 0.9, tint = "#F6B8C6") {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha *= alpha;
  const g = ctx.createRadialGradient(-size * 0.2, -size * 0.15, size * 0.1, 0, 0, size * 1.2);
  g.addColorStop(0, "#FFF5F8");
  g.addColorStop(0.55, tint);
  g.addColorStop(1, "#D16C84");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.85, -size * 0.65, size * 0.8, size * 0.65, 0, size);
  ctx.bezierCurveTo(-size * 0.8, size * 0.65, -size * 0.85, -size * 0.65, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(130, 52, 70, 0.35)";
  ctx.lineWidth = Math.max(0.7, size * 0.08);
  ctx.stroke();
  ctx.restore();
}
function drawWhiteDove(ctx, x, y, scale, time, phase, facing = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  const flap = Math.sin(time * 5.2 + phase);
  const wingTipY = -36 + flap * 20;
  const halo = ctx.createRadialGradient(0, -4, 2, 0, -4, 42);
  halo.addColorStop(0, "rgba(255, 253, 240, 0.56)");
  halo.addColorStop(1, "rgba(255, 240, 200, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -4, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(232, 224, 208, 0.88)";
  ctx.beginPath();
  ctx.moveTo(-2, -3);
  ctx.bezierCurveTo(-8, wingTipY * 0.62 - 6, -24, wingTipY * 0.88 - 6, -38, wingTipY * 0.72 - 4);
  ctx.lineTo(-28, wingTipY * 0.45);
  ctx.lineTo(-32, wingTipY * 0.3 + 4);
  ctx.quadraticCurveTo(-18, -1, -2, 3);
  ctx.closePath();
  ctx.fill();
  const bodyGrad = ctx.createLinearGradient(-30, 8, 28, -4);
  bodyGrad.addColorStop(0, "#E8DFCC");
  bodyGrad.addColorStop(0.55, "#FFFDF7");
  bodyGrad.addColorStop(1, "#F6F0E2");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-34, 8);
  ctx.quadraticCurveTo(-18, 2, -6, -4);
  ctx.bezierCurveTo(6, -8, 16, -9, 25, -4);
  ctx.lineTo(31, -2);
  ctx.lineTo(24, 2);
  ctx.bezierCurveTo(14, 7, 0, 8, -12, 7);
  ctx.lineTo(-30, 15);
  ctx.lineTo(-25, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(54, 44, 34, 0.36)";
  ctx.lineWidth = 1.1;
  ctx.stroke();
  const wingGrad = ctx.createLinearGradient(4, 2, -24, wingTipY);
  wingGrad.addColorStop(0, "#FFFDF8");
  wingGrad.addColorStop(0.68, "#EFE7D6");
  wingGrad.addColorStop(1, "#CBBFA8");
  ctx.fillStyle = wingGrad;
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.bezierCurveTo(14, wingTipY * 0.48, 0, wingTipY * 0.88, -16, wingTipY);
  ctx.lineTo(-10, wingTipY * 0.72);
  ctx.lineTo(-24, wingTipY * 0.78 + 5);
  ctx.lineTo(-16, wingTipY * 0.52 + 6);
  ctx.lineTo(-26, wingTipY * 0.5 + 10);
  ctx.quadraticCurveTo(-14, wingTipY * 0.2 + 8, -6, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(46, 38, 30, 0.45)";
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.restore();
}
function drawGoldenPagoda(ctx, cx, baseY, scale, lit = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  if (lit > 0) {
    const aura = ctx.createRadialGradient(0, -90, 12, 0, -90, 170);
    aura.addColorStop(0, `rgba(255, 232, 152, ${0.42 * lit})`);
    aura.addColorStop(0.55, `rgba(235, 184, 82, ${0.18 * lit})`);
    aura.addColorStop(1, "rgba(235, 184, 82, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -90, 170, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#3B332A";
  ctx.beginPath();
  ctx.moveTo(-115, 0);
  ctx.lineTo(-96, -24);
  ctx.lineTo(96, -24);
  ctx.lineTo(115, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#C9B387";
  ctx.fillRect(-24, -22, 48, 22);
  ctx.strokeStyle = "#3A3024";
  ctx.lineWidth = 1.5;
  for (let s = 1; s <= 4; s += 1) {
    ctx.beginPath();
    ctx.moveTo(-24 - s * 2, -22 + s * 5);
    ctx.lineTo(24 + s * 2, -22 + s * 5);
    ctx.stroke();
  }
  const tiers = [
    { y: -24, w: 94, h: 34, roofW: 124 },
    { y: -74, w: 68, h: 30, roofW: 94 },
    { y: -118, w: 44, h: 26, roofW: 66 }
  ];
  for (const tier of tiers) {
    ctx.fillStyle = "#2B221D";
    ctx.fillRect(-tier.w * 0.5, tier.y - tier.h, tier.w, tier.h);
    ctx.fillStyle = lit > 0.4 ? "#F8DE8C" : "#968256";
    ctx.fillRect(-tier.w * 0.16, tier.y - tier.h * 0.72, tier.w * 0.32, tier.h * 0.72);
    ctx.fillStyle = "#9D2D22";
    for (const px of [-0.42, -0.22, 0.22, 0.42]) {
      ctx.fillRect(tier.w * px - 2.4, tier.y - tier.h, 4.8, tier.h);
    }
    const roofGrad = ctx.createLinearGradient(0, tier.y - tier.h - 24, 0, tier.y - tier.h + 6);
    roofGrad.addColorStop(0, "#E8BC52");
    roofGrad.addColorStop(0.55, "#B37E2A");
    roofGrad.addColorStop(1, "#3A2A17");
    ctx.fillStyle = roofGrad;
    ctx.beginPath();
    ctx.moveTo(-tier.roofW * 0.58, tier.y - tier.h - 4);
    ctx.quadraticCurveTo(-tier.roofW * 0.35, tier.y - tier.h + 4, 0, tier.y - tier.h - 24);
    ctx.quadraticCurveTo(tier.roofW * 0.35, tier.y - tier.h + 4, tier.roofW * 0.58, tier.y - tier.h - 4);
    ctx.lineTo(tier.roofW * 0.48, tier.y - tier.h + 7);
    ctx.quadraticCurveTo(0, tier.y - tier.h + 1, -tier.roofW * 0.48, tier.y - tier.h + 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#1B1510";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.fillStyle = "#F2CE6B";
  ctx.beginPath();
  ctx.moveTo(-4, -162);
  ctx.lineTo(0, -196);
  ctx.lineTo(4, -162);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
function drawPandarenVillager(ctx, x, y, scale, pose, hat = false, robeHex = "#C6B492") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const robeGrad = ctx.createLinearGradient(-22, -46, 22, 6);
  robeGrad.addColorStop(0, robeHex);
  robeGrad.addColorStop(0.7, "#6A5B47");
  robeGrad.addColorStop(1, "#26211B");
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.quadraticCurveTo(-24, -30, -14, -44);
  ctx.lineTo(14, -44);
  ctx.quadraticCurveTo(24, -28, 22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#191613";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.strokeStyle = "#1E1A16";
  ctx.lineWidth = 6.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (pose === "reach") {
    ctx.moveTo(-12, -38);
    ctx.quadraticCurveTo(-24, -56, -28, -72);
    ctx.moveTo(12, -38);
    ctx.quadraticCurveTo(22, -58, 26, -74);
  } else if (pose === "kneel") {
    ctx.moveTo(-12, -36);
    ctx.lineTo(-18, -14);
    ctx.moveTo(12, -36);
    ctx.lineTo(18, -14);
  } else {
    ctx.moveTo(-13, -36);
    ctx.quadraticCurveTo(-20, -24, -6, -22);
    ctx.moveTo(13, -36);
    ctx.quadraticCurveTo(20, -24, 6, -22);
  }
  ctx.stroke();
  ctx.fillStyle = "#191614";
  ctx.beginPath();
  ctx.arc(-11, -63, 4.8, 0, Math.PI * 2);
  ctx.arc(11, -63, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F2E7D2";
  ctx.beginPath();
  ctx.ellipse(0, -54, 13, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1A1714";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = "#1A1714";
  ctx.beginPath();
  ctx.ellipse(-4.5, -55, 3.6, 2.7, -0.2, 0, Math.PI * 2);
  ctx.ellipse(4.5, -55, 3.6, 2.7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  if (hat) {
    ctx.fillStyle = "#B89B62";
    ctx.beginPath();
    ctx.moveTo(-27, -61);
    ctx.quadraticCurveTo(0, -78, 27, -61);
    ctx.quadraticCurveTo(0, -57, -27, -61);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#2B2218";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
}
function drawEnlightenedShaohao(ctx, cx, cy, scale, time, radiance = 1, armsRaised = false) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const floatY = Math.sin(time * 2.1) * 5;
  const wind = Math.sin(time * 2.8) * 10;
  ctx.translate(0, floatY);
  if (radiance > 0.05) {
    const pulse = 0.88 + 0.12 * Math.sin(time * 2.6);
    const halo = ctx.createRadialGradient(0, -68, 12, 0, -68, 175 * pulse);
    halo.addColorStop(0, `rgba(255, 248, 212, ${0.72 * radiance})`);
    halo.addColorStop(0.32, `rgba(248, 206, 98, ${0.42 * radiance})`);
    halo.addColorStop(0.68, `rgba(232, 168, 62, ${0.14 * radiance})`);
    halo.addColorStop(1, "rgba(232, 168, 62, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -68, 175 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }
  const capeGrad = ctx.createLinearGradient(-42, -84, 62 + wind, 34);
  capeGrad.addColorStop(0, "#F0BA44");
  capeGrad.addColorStop(0.48, "#CE8420");
  capeGrad.addColorStop(1, "rgba(136, 54, 20, 0.82)");
  ctx.fillStyle = capeGrad;
  ctx.beginPath();
  ctx.moveTo(-26, -86);
  ctx.lineTo(26, -86);
  ctx.bezierCurveTo(48 + wind * 0.5, -42, 72 + wind, -2, 62 + wind * 1.15, 32);
  ctx.quadraticCurveTo(10 + wind * 0.5, 42, -58 + wind * 0.4, 26);
  ctx.bezierCurveTo(-60, -16, -44, -54, -26, -86);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 232, 148, 0.42)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, -76);
  ctx.bezierCurveTo(38 + wind * 0.4, -36, 50 + wind * 0.8, 0, 44 + wind, 26);
  ctx.moveTo(-18, -76);
  ctx.bezierCurveTo(-34, -38, -42, -4, -38 + wind * 0.3, 22);
  ctx.stroke();
  const robeGrad = ctx.createLinearGradient(-28, -86, 28, 28);
  robeGrad.addColorStop(0, "#FFFDF7");
  robeGrad.addColorStop(0.55, "#EFE3C8");
  robeGrad.addColorStop(1, "#CBB891");
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(-24, -84);
  ctx.lineTo(24, -84);
  ctx.bezierCurveTo(32, -46, 36 + wind * 0.25, -8, 32 + wind * 0.3, 26);
  ctx.quadraticCurveTo(0, 34, -32, 26);
  ctx.bezierCurveTo(-34, -10, -30, -48, -24, -84);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(30, 24, 18, 0.78)";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.strokeStyle = "rgba(72, 58, 42, 0.34)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-14, -26);
  ctx.quadraticCurveTo(-18, 2, -16, 26);
  ctx.moveTo(14, -26);
  ctx.quadraticCurveTo(18 + wind * 0.12, 2, 17 + wind * 0.18, 26);
  ctx.moveTo(-18, -82);
  ctx.lineTo(12, -44);
  ctx.moveTo(18, -82);
  ctx.lineTo(-8, -50);
  ctx.stroke();
  ctx.fillStyle = "#1E1A17";
  ctx.fillRect(-26, -44, 52, 14);
  ctx.strokeStyle = "#C93828";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-26, -42);
  ctx.lineTo(26, -42);
  ctx.stroke();
  ctx.strokeStyle = "#D99B30";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-4, -30);
  ctx.quadraticCurveTo(-10 + wind * 0.3, -4, -6 + wind * 0.55, 22);
  ctx.moveTo(4, -30);
  ctx.quadraticCurveTo(12 + wind * 0.35, -2, 10 + wind * 0.65, 24);
  ctx.stroke();
  ctx.fillStyle = "#F2CE6E";
  ctx.beginPath();
  ctx.arc(0, -37, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#249E7B";
  ctx.beginPath();
  ctx.arc(0, -37, 4.2, 0, Math.PI * 2);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#221D19";
    ctx.beginPath();
    if (armsRaised) {
      ctx.moveTo(side * 22, -82);
      ctx.bezierCurveTo(side * 46, -96, side * 66, -104, side * 78, -112);
      ctx.lineTo(side * 74, -88);
      ctx.bezierCurveTo(side * 56, -70, side * 40, -60, side * 24, -58);
    } else {
      ctx.moveTo(side * 22, -82);
      ctx.bezierCurveTo(side * 44, -76, side * 64, -70, side * 74, -64);
      ctx.lineTo(side * 66, -44);
      ctx.bezierCurveTo(side * 48, -40, side * 34, -50, side * 24, -58);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#F2CE6E";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    if (armsRaised) {
      ctx.moveTo(side * 68, -106);
      ctx.lineTo(side * 64, -90);
    } else {
      ctx.moveTo(side * 65, -64);
      ctx.lineTo(side * 60, -47);
    }
    ctx.stroke();
    ctx.fillStyle = "#181512";
    ctx.beginPath();
    ctx.arc(side * (armsRaised ? 80 : 75), armsRaised ? -104 : -56, 6.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#1B1714";
  ctx.beginPath();
  ctx.ellipse(0, -84, 30, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#E8BE5C";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -86, 22, 0.25, Math.PI - 0.25);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#171412";
    ctx.beginPath();
    ctx.arc(side * 16, -121, 7.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const faceGrad = ctx.createRadialGradient(-4, -109, 3, 0, -105, 25);
  faceGrad.addColorStop(0, "#FFFDF7");
  faceGrad.addColorStop(0.65, "#F0E5CE");
  faceGrad.addColorStop(1, "#C5B494");
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(0, -125);
  ctx.bezierCurveTo(15, -125, 22, -115, 20, -104);
  ctx.lineTo(25, -99);
  ctx.lineTo(19, -95);
  ctx.lineTo(22, -91);
  ctx.quadraticCurveTo(0, -83, -22, -91);
  ctx.lineTo(-19, -95);
  ctx.lineTo(-25, -99);
  ctx.lineTo(-20, -104);
  ctx.bezierCurveTo(-22, -115, -15, -125, 0, -125);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(26, 22, 18, 0.72)";
  ctx.lineWidth = 1.9;
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#191613";
    ctx.beginPath();
    ctx.moveTo(side * 3, -109);
    ctx.lineTo(side * 14, -112);
    ctx.lineTo(side * 15.5, -103);
    ctx.lineTo(side * 6, -100);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFF5CE";
    ctx.beginPath();
    ctx.ellipse(side * 8.8, -105.5, 2.8, 1.9, side * -0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#1C1916";
  ctx.beginPath();
  ctx.ellipse(0, -98, 4.2, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1D1916";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-11, -93);
  ctx.quadraticCurveTo(0, -96, 11, -93);
  ctx.stroke();
  ctx.fillStyle = "#1D1916";
  ctx.beginPath();
  ctx.moveTo(-5, -92);
  ctx.lineTo(5, -92);
  ctx.quadraticCurveTo(4 + wind * 0.3, -78, wind * 0.5, -63);
  ctx.quadraticCurveTo(-4 + wind * 0.2, -78, -5, -92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1A1714";
  ctx.beginPath();
  ctx.arc(0, -129, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F2CE6E";
  ctx.fillRect(-7.5, -127, 15, 4.5);
  ctx.strokeStyle = "rgba(222, 74, 46, 0.88)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(4, -127);
  ctx.bezierCurveTo(32, -142, 62 + wind, -118, 96 + wind * 1.4, -128);
  ctx.stroke();
  ctx.strokeStyle = "rgba(250, 214, 112, 0.82)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(4, -125);
  ctx.bezierCurveTo(28, -134, 56 + wind * 0.8, -112, 86 + wind * 1.2, -118);
  ctx.stroke();
  ctx.restore();
}
function drawPart5FelMeteorsTemple(ctx, w, h, palette, time) {
  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#1D221A");
  sky.addColorStop(0.38, "#5E5844");
  sky.addColorStop(0.72, "#CBB382");
  sky.addColorStop(1, "#E6D6B4");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const felSky = ctx.createRadialGradient(w * 0.22, h * 0.18, w * 0.02, w * 0.22, h * 0.18, w * 0.46);
  felSky.addColorStop(0, "rgba(92, 245, 42, 0.36)");
  felSky.addColorStop(0.5, "rgba(54, 180, 32, 0.14)");
  felSky.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = felSky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#4B4539";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.lineTo(w * 0.14, h * 0.44);
  ctx.lineTo(w * 0.26, h * 0.52);
  ctx.lineTo(w * 0.38, h * 0.36);
  ctx.lineTo(w * 0.52, h * 0.54);
  ctx.lineTo(w * 0.68, h * 0.34);
  ctx.lineTo(w * 0.84, h * 0.46);
  ctx.lineTo(w, h * 0.38);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#181814";
  ctx.beginPath();
  ctx.moveTo(-w * 0.04, h);
  ctx.lineTo(w * 0.12, h * 0.34);
  ctx.lineTo(w * 0.21, h * 0.26);
  ctx.lineTo(w * 0.27, h * 0.48);
  ctx.lineTo(w * 0.34, h);
  ctx.closePath();
  ctx.fill();
  const crackPulse = 0.72 + 0.28 * Math.sin(time * 5.2);
  ctx.strokeStyle = `rgba(116, 255, 68, ${0.88 * crackPulse})`;
  ctx.lineWidth = Math.max(3, w * 45e-4);
  ctx.beginPath();
  ctx.moveTo(w * 0.2, h * 0.29);
  ctx.lineTo(w * 0.18, h * 0.44);
  ctx.lineTo(w * 0.22, h * 0.58);
  ctx.lineTo(w * 0.17, h * 0.76);
  ctx.stroke();
  const valeGlow = ctx.createRadialGradient(w * 0.68, h * 0.58, w * 0.04, w * 0.68, h * 0.58, w * 0.36);
  valeGlow.addColorStop(0, "rgba(255, 228, 134, 0.56)");
  valeGlow.addColorStop(0.55, "rgba(232, 178, 76, 0.22)");
  valeGlow.addColorStop(1, "rgba(232, 178, 76, 0)");
  ctx.fillStyle = valeGlow;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#8F7343";
  ctx.beginPath();
  ctx.moveTo(w * 0.28, h);
  ctx.quadraticCurveTo(w * 0.58, h * 0.62, w * 1.05, h * 0.74);
  ctx.lineTo(w * 1.05, h);
  ctx.closePath();
  ctx.fill();
  drawGoldenPagoda(ctx, w * 0.68, h * 0.72, Math.min(w, h) * 145e-5, 1);
  for (const [bx, by, r, col] of [
    [0.48, 0.76, 0.055, "#E4A838"],
    [0.54, 0.79, 0.048, "#F2B2BE"],
    [0.82, 0.74, 0.06, "#E8B646"],
    [0.88, 0.79, 0.052, "#F4BAC6"]
  ]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(w * bx, h * by, w * r, 0, Math.PI * 2);
    ctx.fill();
  }
  const mist = ctx.createLinearGradient(0, h * 0.76, 0, h);
  mist.addColorStop(0, "rgba(238, 226, 200, 0)");
  mist.addColorStop(1, `${palette.highlight}B0`);
  ctx.fillStyle = mist;
  ctx.fillRect(0, h * 0.76, w, h * 0.24);
  ctx.restore();
}
function drawPart5SacredHallEnlightenment(ctx, w, h, _palette, time) {
  ctx.save();
  const hall = ctx.createLinearGradient(0, 0, 0, h);
  hall.addColorStop(0, "#221B15");
  hall.addColorStop(0.45, "#463727");
  hall.addColorStop(1, "#1B1611");
  ctx.fillStyle = hall;
  ctx.fillRect(0, 0, w, h);
  const doorGrad = ctx.createLinearGradient(w * 0.5, h * 0.12, w * 0.5, h * 0.84);
  doorGrad.addColorStop(0, "#FFF8DC");
  doorGrad.addColorStop(0.55, "#F5D57C");
  doorGrad.addColorStop(1, "#D39B3E");
  ctx.fillStyle = doorGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.36, h * 0.84);
  ctx.lineTo(w * 0.36, h * 0.26);
  ctx.quadraticCurveTo(w * 0.5, h * 0.08, w * 0.64, h * 0.26);
  ctx.lineTo(w * 0.64, h * 0.84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2B1F18";
  for (const px2 of [0.1, 0.23, 0.77, 0.9]) {
    ctx.fillRect(w * px2 - w * 0.025, 0, w * 0.05, h * 0.9);
    ctx.fillStyle = "#7E241B";
    ctx.fillRect(w * px2 - w * 0.01, 0, w * 0.02, h * 0.9);
    ctx.fillStyle = "#2B1F18";
  }
  const floorGrad = ctx.createLinearGradient(0, h * 0.76, 0, h);
  floorGrad.addColorStop(0, "#5A4835");
  floorGrad.addColorStop(1, "#1E1813");
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, h * 0.76, w, h * 0.24);
  const shaft = ctx.createLinearGradient(w * 0.5, h * 0.16, w * 0.5, h * 0.98);
  shaft.addColorStop(0, "rgba(255, 246, 206, 0.42)");
  shaft.addColorStop(0.6, "rgba(248, 212, 118, 0.2)");
  shaft.addColorStop(1, "rgba(248, 212, 118, 0)");
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(w * 0.36, h * 0.18);
  ctx.lineTo(w * 0.64, h * 0.18);
  ctx.lineTo(w * 0.82, h);
  ctx.lineTo(w * 0.18, h);
  ctx.closePath();
  ctx.fill();
  drawEnlightenedShaohao(ctx, w * 0.5, h * 0.76, Math.min(w, h) * 28e-4, time, 1, false);
  const px = w * (0.34 + Math.sin(time * 0.75) * 0.14);
  const py = h * (0.46 + Math.cos(time * 0.95) * 0.07);
  drawBlossomPetal(ctx, px, py, Math.min(w, h) * 0.024, time * 0.9, 0.95);
  const emberPhase = Math.max(0, Math.sin(time * 0.7 - 0.5));
  for (let i = 0; i < 14; i += 1) {
    const prog = (time * 0.45 + i * 0.11) % 1;
    const ex = w * (0.05 + prog * 0.85);
    const ey = h * (0.28 + i * 0.17 % 0.52 + Math.sin(prog * Math.PI * 2 + i) * 0.06);
    const er = Math.max(2, w * (3e-3 + i % 3 * 14e-4));
    const eg = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, er * 3.5);
    eg.addColorStop(0, `rgba(186, 255, 128, ${0.85 * (0.45 + 0.55 * emberPhase)})`);
    eg.addColorStop(0.5, `rgba(68, 224, 34, ${0.42 * (0.45 + 0.55 * emberPhase)})`);
    eg.addColorStop(1, "rgba(68, 224, 34, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, ey, er * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawPart5BurningValeCrowd(ctx, w, h, _palette, time) {
  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#161C14");
  sky.addColorStop(0.42, "#4A4935");
  sky.addColorStop(0.75, "#A98A54");
  sky.addColorStop(1, "#2D241C");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  for (const [fx, fy] of [
    [0.14, 0.44],
    [0.86, 0.42]
  ]) {
    const fl = 0.82 + 0.18 * Math.sin(time * 6.5 + fx * 10);
    const fg = ctx.createRadialGradient(w * fx, h * fy, w * 0.02, w * fx, h * fy, w * 0.28 * fl);
    fg.addColorStop(0, "rgba(136, 255, 76, 0.65)");
    fg.addColorStop(0.45, "rgba(54, 198, 26, 0.34)");
    fg.addColorStop(1, "rgba(20, 60, 12, 0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(w * fx, h * fy, w * 0.28 * fl, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#181512";
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    const tx = side === -1 ? w * 0.08 : w * 0.92;
    ctx.lineWidth = w * 0.028;
    ctx.beginPath();
    ctx.moveTo(tx, h * 0.82);
    ctx.quadraticCurveTo(tx - side * w * 0.04, h * 0.56, tx - side * w * 0.08, h * 0.34);
    ctx.stroke();
    ctx.lineWidth = w * 0.014;
    ctx.beginPath();
    ctx.moveTo(tx - side * w * 0.05, h * 0.5);
    ctx.quadraticCurveTo(tx - side * w * 0.14, h * 0.42, tx - side * w * 0.2, h * 0.38);
    ctx.stroke();
    for (let f = 0; f < 5; f += 1) {
      const bx = tx - side * w * (0.04 + f * 0.036);
      const by = h * (0.35 + f % 2 * 0.08);
      const sway = Math.sin(time * 7.2 + f * 1.4) * w * 0.012;
      ctx.fillStyle = f % 2 === 0 ? "rgba(92, 244, 42, 0.72)" : "rgba(182, 255, 118, 0.78)";
      ctx.beginPath();
      ctx.moveTo(bx - w * 0.022, by + h * 0.02);
      ctx.quadraticCurveTo(bx + sway, by - h * 0.12, bx + w * 0.016, by + h * 0.02);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = "#4B4034";
  ctx.beginPath();
  ctx.moveTo(w * 0.24, h * 0.72);
  ctx.lineTo(w * 0.76, h * 0.72);
  ctx.lineTo(w * 0.86, h * 0.88);
  ctx.lineTo(w * 0.14, h * 0.88);
  ctx.closePath();
  ctx.fill();
  drawEnlightenedShaohao(ctx, w * 0.5, h * 0.69, Math.min(w, h) * 19e-4, time, 0.88, true);
  const crowd = [
    { x: 0.18, y: 0.96, s: 1.05, pose: "huddle", hat: true, col: "#A89474" },
    { x: 0.28, y: 0.94, s: 0.95, pose: "reach", hat: false, col: "#BFA986" },
    { x: 0.37, y: 0.98, s: 1.12, pose: "reach", hat: true, col: "#9B896C" },
    { x: 0.46, y: 0.99, s: 0.82, pose: "kneel", hat: false, col: "#CEB996" },
    { x: 0.56, y: 0.97, s: 1.08, pose: "reach", hat: false, col: "#B49F7E" },
    { x: 0.67, y: 0.95, s: 1, pose: "huddle", hat: true, col: "#98866A" },
    { x: 0.79, y: 0.97, s: 1.1, pose: "reach", hat: false, col: "#C4B08D" }
  ];
  const baseScale = Math.min(w, h) * 22e-4;
  for (const c of crowd) {
    drawPandarenVillager(ctx, w * c.x, h * c.y, baseScale * c.s, c.pose, c.hat, c.col);
  }
  ctx.restore();
}
function drawPart5BurdensOfPeople(ctx, w, h, _palette, time) {
  ctx.save();
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.06, w * 0.5, h * 0.5, w * 0.68);
  bg.addColorStop(0, "#C7B89B");
  bg.addColorStop(0.55, "#685E4E");
  bg.addColorStop(1, "#1A1714");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  const burdens = [
    { x: 0.16, y: 0.58, accent: "#36C48C", label: "D\xFAvida", tilt: -0.06 },
    { x: 0.39, y: 0.54, accent: "#9B7ED8", label: "Desespero", tilt: -0.02 },
    { x: 0.62, y: 0.54, accent: "#E88424", label: "Medo", tilt: 0.03 },
    { x: 0.84, y: 0.58, accent: "#D8382A", label: "Raiva", tilt: 0.06 }
  ];
  const s = Math.min(w, h) * 24e-4;
  for (let idx = 0; idx < burdens.length; idx += 1) {
    const b = burdens[idx];
    const pulse = 0.72 + 0.28 * Math.sin(time * 3.1 + idx * 1.4);
    const bx = w * b.x;
    const by = h * b.y;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(b.tilt);
    const shaGrad = ctx.createRadialGradient(0, -110 * s, 8 * s, 0, -90 * s, 118 * s);
    shaGrad.addColorStop(0, `rgba(14, 12, 12, ${0.9 * pulse})`);
    shaGrad.addColorStop(0.65, `rgba(18, 16, 15, ${0.55 * pulse})`);
    shaGrad.addColorStop(1, "rgba(18, 16, 15, 0)");
    ctx.fillStyle = shaGrad;
    ctx.beginPath();
    ctx.arc(0, -90 * s, 118 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#121010";
    ctx.beginPath();
    ctx.moveTo(-42 * s, -90 * s);
    ctx.quadraticCurveTo(-56 * s, -155 * s, -22 * s, -172 * s);
    ctx.lineTo(-10 * s, -130 * s);
    ctx.lineTo(10 * s, -130 * s);
    ctx.lineTo(22 * s, -172 * s);
    ctx.quadraticCurveTo(56 * s, -155 * s, 42 * s, -90 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = b.accent;
    ctx.beginPath();
    ctx.ellipse(-18 * s, -112 * s, 10 * s, 4.5 * s, 0.28, 0, Math.PI * 2);
    ctx.ellipse(18 * s, -112 * s, 10 * s, 4.5 * s, -0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1B1815";
    ctx.beginPath();
    ctx.ellipse(0, 75 * s, 56 * s, 48 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-36 * s, -36 * s, 16 * s, 0, Math.PI * 2);
    ctx.arc(36 * s, -36 * s, 16 * s, 0, Math.PI * 2);
    ctx.fill();
    const face = ctx.createRadialGradient(-8 * s, -10 * s, 6 * s, 0, 0, 52 * s);
    face.addColorStop(0, "#F8F0DF");
    face.addColorStop(0.7, "#D8C7A8");
    face.addColorStop(1, "#98876D");
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44 * s, 40 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#181512";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.fillStyle = "#181512";
      ctx.beginPath();
      ctx.ellipse(side * 16 * s, -4 * s, 12 * s, 9.5 * s, side * -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFF9EC";
      ctx.beginPath();
      ctx.arc(side * 14 * s, -5 * s, 2.8 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#241F1A";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(side * 6 * s, -17 * s);
      ctx.lineTo(side * 26 * s, -12 * s);
      ctx.stroke();
    }
    ctx.fillStyle = "#1B1815";
    ctx.beginPath();
    ctx.ellipse(0, 10 * s, 7.5 * s, 4.8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1B1815";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-12 * s, 24 * s);
    ctx.quadraticCurveTo(0, 17 * s, 12 * s, 24 * s);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function drawPart5EyeMemoryYulon(ctx, w, h, _palette, time) {
  ctx.save();
  const furBg = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.08, w * 0.5, h * 0.5, w * 0.65);
  furBg.addColorStop(0, "#F5ECD8");
  furBg.addColorStop(0.55, "#D7C4A0");
  furBg.addColorStop(1, "#544838");
  ctx.fillStyle = furBg;
  ctx.fillRect(0, 0, w, h);
  const patchGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.14, w * 0.5, h * 0.5, w * 0.44);
  patchGrad.addColorStop(0, "#131110");
  patchGrad.addColorStop(0.76, "#1E1A17");
  patchGrad.addColorStop(1, "rgba(30, 26, 23, 0)");
  ctx.fillStyle = patchGrad;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.5, w * 0.44, h * 0.42, -0.08, 0, Math.PI * 2);
  ctx.fill();
  const eyeW = w * 0.27;
  const eyeH = h * 0.23;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.5 - eyeW, h * 0.51);
  ctx.bezierCurveTo(w * 0.5 - eyeW * 0.5, h * 0.5 - eyeH * 1.15, w * 0.5 + eyeW * 0.5, h * 0.5 - eyeH * 1.1, w * 0.5 + eyeW, h * 0.49);
  ctx.bezierCurveTo(w * 0.5 + eyeW * 0.52, h * 0.5 + eyeH * 1.02, w * 0.5 - eyeW * 0.52, h * 0.5 + eyeH * 1.05, w * 0.5 - eyeW, h * 0.51);
  ctx.closePath();
  const scleraGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, eyeH * 0.25, w * 0.5, h * 0.5, eyeW);
  scleraGrad.addColorStop(0, "#FDF8EC");
  scleraGrad.addColorStop(0.75, "#DDD0B5");
  scleraGrad.addColorStop(1, "#8A7B64");
  ctx.fillStyle = scleraGrad;
  ctx.fill();
  ctx.clip();
  const irisR = Math.min(w, h) * 0.175;
  const irisGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, irisR * 0.15, w * 0.5, h * 0.5, irisR);
  irisGrad.addColorStop(0, "#1B2D24");
  irisGrad.addColorStop(0.42, "#2B8E6C");
  irisGrad.addColorStop(0.78, "#D29B3C");
  irisGrad.addColorStop(1, "#261C12");
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, irisR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 232, 162, 0.26)";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 36; i += 1) {
    const a = i / 36 * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + Math.cos(a) * irisR * 0.38, h * 0.5 + Math.sin(a) * irisR * 0.38);
    ctx.lineTo(w * 0.5 + Math.cos(a) * irisR * 0.94, h * 0.5 + Math.sin(a) * irisR * 0.94);
    ctx.stroke();
  }
  ctx.fillStyle = "#0D1310";
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, irisR * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  const pulse = 0.8 + 0.2 * Math.sin(time * 2.5);
  const yGlow = ctx.createRadialGradient(0, -irisR * 0.1, 2, 0, -irisR * 0.1, irisR * 0.72);
  yGlow.addColorStop(0, `rgba(176, 255, 224, ${0.62 * pulse})`);
  yGlow.addColorStop(0.6, `rgba(48, 212, 152, ${0.26 * pulse})`);
  yGlow.addColorStop(1, "rgba(48, 212, 152, 0)");
  ctx.fillStyle = yGlow;
  ctx.beginPath();
  ctx.arc(0, 0, irisR * 0.78, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(148, 255, 214, ${0.9 * pulse})`;
  ctx.lineWidth = irisR * 0.14;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= 24; i += 1) {
    const u = i / 24;
    const sx = (-0.52 + u * 1.04) * irisR;
    const sy = Math.sin(u * Math.PI * 2.4 - time * 2.2) * irisR * 0.24 - irisR * 0.06;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();
  ctx.fillStyle = "#D6FFF0";
  ctx.beginPath();
  ctx.ellipse(irisR * 0.52, -irisR * 0.12, irisR * 0.14, irisR * 0.08, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "rgba(255, 253, 245, 0.86)";
  ctx.beginPath();
  ctx.ellipse(w * 0.44, h * 0.42, irisR * 0.22, irisR * 0.12, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w * 0.56, h * 0.57, irisR * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#100E0C";
  ctx.lineWidth = Math.max(4, w * 8e-3);
  ctx.beginPath();
  ctx.moveTo(w * 0.5 - eyeW * 1.04, h * 0.51);
  ctx.bezierCurveTo(w * 0.5 - eyeW * 0.5, h * 0.5 - eyeH * 1.18, w * 0.5 + eyeW * 0.5, h * 0.5 - eyeH * 1.12, w * 0.5 + eyeW * 1.04, h * 0.49);
  ctx.stroke();
  ctx.restore();
}
function drawPart5FlowerInHands(ctx, w, h, _palette, time) {
  ctx.save();
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.46, w * 0.04, w * 0.5, h * 0.48, w * 0.65);
  bg.addColorStop(0, "#FFF6DF");
  bg.addColorStop(0.45, "#E8CFA2");
  bg.addColorStop(0.85, "#8F7759");
  bg.addColorStop(1, "#3A2F24");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255, 250, 238, 0.45)";
  ctx.lineWidth = Math.max(2, w * 32e-4);
  for (let i = 0; i < 4; i += 1) {
    const yy = h * (0.24 + i * 0.16);
    const wave = Math.sin(time * 1.8 + i) * h * 0.03;
    ctx.beginPath();
    ctx.moveTo(-w * 0.05, yy + wave);
    ctx.bezierCurveTo(w * 0.3, yy - h * 0.08, w * 0.7, yy + h * 0.08, w * 1.05, yy - wave);
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#201B17";
    ctx.beginPath();
    ctx.moveTo(w * (0.5 + side * 0.52), h * 1.04);
    ctx.lineTo(w * (0.5 + side * 0.24), h * 0.68);
    ctx.lineTo(w * (0.5 + side * 0.15), h * 0.79);
    ctx.lineTo(w * (0.5 + side * 0.36), h * 1.04);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#E6BD5C";
    ctx.lineWidth = Math.max(6, w * 0.011);
    ctx.beginPath();
    ctx.moveTo(w * (0.5 + side * 0.24), h * 0.69);
    ctx.lineTo(w * (0.5 + side * 0.16), h * 0.79);
    ctx.stroke();
    const palmGrad = ctx.createRadialGradient(
      w * (0.5 + side * 0.1),
      h * 0.66,
      w * 0.01,
      w * (0.5 + side * 0.12),
      h * 0.68,
      w * 0.14
    );
    palmGrad.addColorStop(0, "#3C342E");
    palmGrad.addColorStop(0.65, "#1D1916");
    palmGrad.addColorStop(1, "#100E0C");
    ctx.fillStyle = palmGrad;
    ctx.beginPath();
    ctx.moveTo(w * (0.5 + side * 0.22), h * 0.71);
    ctx.quadraticCurveTo(w * (0.5 + side * 0.13), h * 0.58, w * (0.5 + side * 0.02), h * 0.63);
    ctx.quadraticCurveTo(w * (0.5 + side * 0.06), h * 0.76, w * (0.5 + side * 0.18), h * 0.79);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 224, 186, 0.45)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(w * (0.5 + side * 0.16), h * 0.64);
    ctx.quadraticCurveTo(w * (0.5 + side * 0.08), h * 0.62, w * (0.5 + side * 0.02), h * 0.64);
    ctx.stroke();
  }
  const bloomY = h * 0.47 + Math.sin(time * 2.2) * h * 0.016;
  const pulse = 0.88 + 0.12 * Math.sin(time * 2.8);
  const glow = ctx.createRadialGradient(w * 0.5, bloomY, w * 0.01, w * 0.5, bloomY, w * 0.24 * pulse);
  glow.addColorStop(0, "rgba(255, 246, 232, 0.92)");
  glow.addColorStop(0.35, "rgba(250, 192, 206, 0.48)");
  glow.addColorStop(0.72, "rgba(242, 186, 98, 0.16)");
  glow.addColorStop(1, "rgba(242, 186, 98, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(w * 0.5, bloomY, w * 0.24 * pulse, 0, Math.PI * 2);
  ctx.fill();
  const petalR = Math.min(w, h) * 0.095;
  ctx.save();
  ctx.translate(w * 0.5, bloomY);
  ctx.rotate(Math.sin(time * 0.7) * 0.12);
  for (let p = 0; p < 5; p += 1) {
    const a = p / 5 * Math.PI * 2 - Math.PI * 0.5;
    drawBlossomPetal(
      ctx,
      Math.cos(a) * petalR * 0.72,
      Math.sin(a) * petalR * 0.72,
      petalR * 0.68,
      a + Math.PI * 0.5,
      0.96,
      "#F8B6C8"
    );
  }
  ctx.fillStyle = "#F7C948";
  ctx.beginPath();
  ctx.arc(0, 0, petalR * 0.22, 0, Math.PI * 2);
  ctx.fill();
  for (let st = 0; st < 8; st += 1) {
    const a = st / 8 * Math.PI * 2;
    ctx.strokeStyle = "#E09A2B";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * petalR * 0.42, Math.sin(a) * petalR * 0.42);
    ctx.stroke();
    ctx.fillStyle = "#FFF5C2";
    ctx.beginPath();
    ctx.arc(Math.cos(a) * petalR * 0.44, Math.sin(a) * petalR * 0.44, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < 8; i += 1) {
    const prog = (time * 0.24 + i * 0.14) % 1;
    const dx = w * (0.26 + i * 0.19 % 0.52 + Math.sin(time * 1.4 + i) * 0.04);
    const dy = h * (0.72 - prog * 0.54);
    drawBlossomPetal(ctx, dx, dy, Math.min(w, h) * 0.015, time * 1.3 + i, Math.sin(prog * Math.PI) * 0.85);
  }
  ctx.restore();
}
function drawPart5HeartOfPandaria(ctx, w, h, _palette, time) {
  ctx.save();
  const sky = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.02, w * 0.5, h * 0.46, w * 0.74);
  sky.addColorStop(0, "#FFFDF2");
  sky.addColorStop(0.28, "#FCE49A");
  sky.addColorStop(0.62, "#DFAD52");
  sky.addColorStop(1, "#785A34");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w * 0.5, h * 0.44);
  ctx.rotate(time * 0.09);
  for (let r = 0; r < 16; r += 1) {
    const a = r / 16 * Math.PI * 2;
    ctx.fillStyle = r % 2 === 0 ? "rgba(255, 250, 224, 0.22)" : "rgba(248, 206, 98, 0.14)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - 0.06) * w * 0.72, Math.sin(a - 0.06) * w * 0.72);
    ctx.lineTo(Math.cos(a + 0.06) * w * 0.72, Math.sin(a + 0.06) * w * 0.72);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255, 246, 204, 0.65)";
  ctx.lineWidth = Math.max(2, w * 3e-3);
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(w, h) * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(232, 168, 56, 0.45)";
  ctx.lineWidth = Math.max(1.5, w * 22e-4);
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(w, h) * 0.34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "rgba(84, 62, 36, 0.58)";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.quadraticCurveTo(w * 0.25, h * 0.78, w * 0.5, h * 0.84);
  ctx.quadraticCurveTo(w * 0.75, h * 0.78, w, h * 0.86);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  for (let rib = 0; rib < 2; rib += 1) {
    const dir = rib === 0 ? 1 : -1;
    ctx.strokeStyle = rib === 0 ? "rgba(250, 202, 72, 0.85)" : "rgba(255, 242, 186, 0.78)";
    ctx.lineWidth = Math.max(6, w * 0.012);
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i <= 28; i += 1) {
      const u = i / 28;
      const rx = w * (0.14 + u * 0.72);
      const ry = h * (0.48 + dir * Math.sin(u * Math.PI * 2.2 + time * 1.8) * 0.16);
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  }
  drawEnlightenedShaohao(ctx, w * 0.5, h * 0.64, Math.min(w, h) * 255e-5, time, 1.15, true);
  const doves = [
    { x: 0.22, y: 0.26, s: 1, ph: 0.2, dir: 1 },
    { x: 0.31, y: 0.18, s: 0.78, ph: 1.4, dir: 1 },
    { x: 0.76, y: 0.24, s: 1.05, ph: 2.3, dir: -1 },
    { x: 0.68, y: 0.16, s: 0.76, ph: 3.6, dir: -1 },
    { x: 0.18, y: 0.56, s: 0.85, ph: 4.1, dir: 1 },
    { x: 0.82, y: 0.54, s: 0.9, ph: 5, dir: -1 }
  ];
  const dScale = Math.min(w, h) * 18e-4;
  for (const d of doves) {
    const dx = w * d.x + Math.sin(time * 0.9 + d.ph) * w * 0.03 * d.dir;
    const dy = h * d.y + Math.cos(time * 1.1 + d.ph) * h * 0.024;
    drawWhiteDove(ctx, dx, dy, dScale * d.s, time, d.ph, d.dir);
  }
  ctx.restore();
}
function drawPart5MistsEnvelopPandaria(ctx, w, h, _palette, time) {
  ctx.save();
  const sea = ctx.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, "#1B221B");
  sea.addColorStop(0.38, "#3B4A44");
  sea.addColorStop(0.72, "#627B74");
  sea.addColorStop(1, "#8CA49A");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#2B251D";
  const shards = [
    [[0.08, 0.14], [0.34, 0.08], [0.42, 0.28], [0.18, 0.34]],
    [[0.46, 0.06], [0.76, 0.12], [0.68, 0.32], [0.48, 0.26]],
    [[0.78, 0.16], [0.96, 0.22], [0.88, 0.38], [0.72, 0.34]]
  ];
  const quake = Math.sin(time * 2.2) * w * 6e-3;
  shards.forEach((poly, idx) => {
    ctx.beginPath();
    poly.forEach(([px, py], i) => {
      const x = w * px + (idx - 1) * quake;
      const y = h * py;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#12110E";
    ctx.lineWidth = 2.4;
    ctx.stroke();
  });
  const felPulse = 0.72 + 0.28 * Math.sin(time * 6.4);
  const maelstrom = ctx.createRadialGradient(w * 0.48, h * 0.22, w * 0.01, w * 0.48, h * 0.22, w * 0.24);
  maelstrom.addColorStop(0, `rgba(176, 255, 128, ${0.88 * felPulse})`);
  maelstrom.addColorStop(0.42, `rgba(68, 224, 34, ${0.44 * felPulse})`);
  maelstrom.addColorStop(1, "rgba(20, 80, 12, 0)");
  ctx.fillStyle = maelstrom;
  ctx.beginPath();
  ctx.arc(w * 0.48, h * 0.22, w * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(136, 255, 86, ${0.86 * felPulse})`;
  ctx.lineWidth = Math.max(2.5, w * 38e-4);
  for (let b = 0; b < 5; b += 1) {
    const ang = -Math.PI * 0.85 + b * 0.44;
    ctx.beginPath();
    ctx.moveTo(w * 0.48, h * 0.22);
    ctx.lineTo(w * 0.48 + Math.cos(ang) * w * 0.14, h * 0.22 + Math.sin(ang) * h * 0.12);
    ctx.lineTo(w * 0.48 + Math.cos(ang + 0.15) * w * 0.26, h * 0.22 + Math.sin(ang + 0.1) * h * 0.2);
    ctx.stroke();
  }
  const pandariaGrad = ctx.createRadialGradient(w * 0.5, h * 0.68, w * 0.03, w * 0.5, h * 0.68, w * 0.22);
  pandariaGrad.addColorStop(0, "#D7BE76");
  pandariaGrad.addColorStop(0.55, "#6C8E56");
  pandariaGrad.addColorStop(1, "#3B563A");
  ctx.fillStyle = pandariaGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.34, h * 0.69);
  ctx.bezierCurveTo(w * 0.36, h * 0.54, w * 0.62, h * 0.52, w * 0.68, h * 0.67);
  ctx.bezierCurveTo(w * 0.66, h * 0.82, w * 0.4, h * 0.84, w * 0.34, h * 0.69);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#243222";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const mistPulse = 0.9 + 0.1 * Math.sin(time * 2.1);
  const mistAura = ctx.createRadialGradient(w * 0.5, h * 0.68, w * 0.08, w * 0.5, h * 0.68, w * 0.32 * mistPulse);
  mistAura.addColorStop(0, "rgba(255, 253, 245, 0.25)");
  mistAura.addColorStop(0.58, "rgba(246, 242, 230, 0.72)");
  mistAura.addColorStop(0.84, "rgba(232, 238, 232, 0.45)");
  mistAura.addColorStop(1, "rgba(232, 238, 232, 0)");
  ctx.fillStyle = mistAura;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.68, w * 0.34 * mistPulse, h * 0.24 * mistPulse, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(w * 0.5, h * 0.68);
  for (let ring = 0; ring < 3; ring += 1) {
    const rot = time * (0.35 + ring * 0.12) * (ring % 2 === 0 ? 1 : -1);
    ctx.strokeStyle = `rgba(255, 253, 247, ${0.82 - ring * 0.16})`;
    ctx.lineWidth = Math.max(8, w * (0.018 - ring * 3e-3));
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(0, 0, w * (0.21 + ring * 0.042), h * (0.14 + ring * 0.028), rot * 0.2, rot, rot + Math.PI * 1.42);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.46 + 0.1 * Math.sin(time * 1.8);
  drawEnlightenedShaohao(ctx, w * 0.18, h * 0.72, Math.min(w, h) * 18e-4, time, 0.6, false);
  ctx.restore();
  ctx.restore();
}
function drawPart5IslandAndLegacy(ctx, w, h, _palette, time) {
  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#96B5B0");
  sky.addColorStop(0.42, "#DFE5D4");
  sky.addColorStop(0.74, "#F5E7C4");
  sky.addColorStop(1, "#7CA29C");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const sun = ctx.createRadialGradient(w * 0.52, h * 0.32, w * 0.02, w * 0.52, h * 0.32, w * 0.38);
  sun.addColorStop(0, "rgba(255, 252, 232, 0.92)");
  sun.addColorStop(0.45, "rgba(248, 222, 148, 0.36)");
  sun.addColorStop(1, "rgba(248, 222, 148, 0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 0.24 + 0.06 * Math.sin(time * 1.4);
  drawEnlightenedShaohao(ctx, w * 0.52, h * 0.44, Math.min(w, h) * 24e-4, time, 0.3, false);
  ctx.restore();
  ctx.fillStyle = "#5D6E72";
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.72);
  ctx.lineTo(w * 0.24, h * 0.34);
  ctx.lineTo(w * 0.38, h * 0.48);
  ctx.lineTo(w * 0.52, h * 0.24);
  ctx.lineTo(w * 0.67, h * 0.46);
  ctx.lineTo(w * 0.82, h * 0.32);
  ctx.lineTo(w * 0.96, h * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#F8F7F2";
  for (const [px, py, sw] of [
    [0.24, 0.34, 0.07],
    [0.52, 0.24, 0.09],
    [0.82, 0.32, 0.07]
  ]) {
    ctx.beginPath();
    ctx.moveTo(w * px, h * py);
    ctx.lineTo(w * (px + sw), h * (py + 0.13));
    ctx.lineTo(w * px, h * (py + 0.1));
    ctx.lineTo(w * (px - sw), h * (py + 0.13));
    ctx.closePath();
    ctx.fill();
  }
  const waterGrad = ctx.createLinearGradient(0, h * 0.68, 0, h);
  waterGrad.addColorStop(0, "#5A8482");
  waterGrad.addColorStop(0.55, "#769F9A");
  waterGrad.addColorStop(1, "#3D6262");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);
  ctx.fillStyle = "#C99E44";
  ctx.beginPath();
  ctx.moveTo(w * 0.12, h * 0.72);
  ctx.quadraticCurveTo(w * 0.5, h * 0.56, w * 0.88, h * 0.72);
  ctx.quadraticCurveTo(w * 0.5, h * 0.78, w * 0.12, h * 0.72);
  ctx.closePath();
  ctx.fill();
  drawGoldenPagoda(ctx, w * 0.5, h * 0.72, Math.min(w, h) * 95e-5, 0.85);
  const mistDrift = Math.sin(time * 0.6) * w * 0.03;
  for (let m = 0; m < 6; m += 1) {
    const mx = w * (0.1 + m * 0.16) + mistDrift * (m % 2 === 0 ? 1 : -1);
    const my = h * (0.7 + m % 2 * 0.03);
    const mg = ctx.createRadialGradient(mx, my, w * 0.01, mx, my, w * 0.16);
    mg.addColorStop(0, "rgba(255, 253, 246, 0.78)");
    mg.addColorStop(0.6, "rgba(244, 240, 228, 0.32)");
    mg.addColorStop(1, "rgba(244, 240, 228, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(mx, my, w * 0.17, h * 0.075, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let p = 0; p < 12; p += 1) {
    const prog = (time * 0.15 + p * 0.09) % 1;
    const px = w * (-0.05 + prog * 1.1);
    const py = h * (0.28 + p * 0.13 % 0.54 + Math.sin(time * 1.6 + p) * 0.03);
    drawBlossomPetal(ctx, px, py, Math.min(w, h) * 0.014, time + p, 0.88);
  }
  ctx.restore();
}
function evalJadeSerpentFlightPoint(w, h, s) {
  const baseX = 0.52 + 0.275 * Math.cos(s) + 0.024 * Math.sin(s * 2);
  const baseY = 0.345 + 0.165 * Math.sin(s * 2) - 0.032 * Math.sin(s);
  const z = 0.5 + 0.5 * Math.sin(s + 0.4);
  return {
    x: baseX * w,
    y: baseY * h,
    z
  };
}
function sampleFlyingJadeSerpentSpine(w, h, time, count = 64) {
  const headPhase = time * 0.78 + 0.65;
  const targetBodyLen = w * 0.56;
  const stepLen = targetBodyLen / Math.max(1, count - 1);
  const raw = [];
  let s = headPhase;
  let prev = evalJadeSerpentFlightPoint(w, h, s);
  raw.push(prev);
  const ds = 6e-3;
  let accum = 0;
  let safety = 0;
  while (raw.length < count && safety < 3200) {
    s -= ds;
    safety += 1;
    const cur = evalJadeSerpentFlightPoint(w, h, s);
    const seg = Math.hypot(cur.x - prev.x, cur.y - prev.y);
    accum += seg;
    if (accum >= stepLen) {
      raw.push(cur);
      accum -= stepLen;
    }
    prev = cur;
  }
  while (raw.length < count) {
    raw.push(raw[raw.length - 1]);
  }
  const nodes = [];
  for (let i = 0; i < count; i += 1) {
    const u = i / Math.max(1, count - 1);
    const p = raw[i];
    const pPrev = raw[Math.max(0, i - 1)];
    const pNext = raw[Math.min(count - 1, i + 1)];
    const tx = pNext.x - pPrev.x;
    const ty = pNext.y - pPrev.y;
    const tLen = Math.hypot(tx, ty) || 1;
    const nx = -ty / tLen;
    const ny = tx / tLen;
    const waveEnv = Math.sin(u * Math.PI) * Math.min(1, u * 4);
    const swim = Math.sin(u * 8.2 - time * 5.2) * w * 48e-4 * waveEnv;
    const depthScale = 0.84 + 0.28 * p.z;
    const taper = u < 0.08 ? 0.68 + u / 0.08 * 0.32 : Math.pow(Math.max(0, 1 - (u - 0.08) / 0.92), 0.72);
    const r = Math.max(1.5, w * 0.0175 * depthScale * Math.max(0.08, taper));
    nodes.push({
      x: p.x + nx * swim,
      y: p.y + ny * swim,
      r,
      z: p.z
    });
  }
  return nodes;
}
function buildSerpentRibbon(spine, radiusScale = 1, normalBias = 0) {
  const left = [];
  const right = [];
  for (let i = 0; i < spine.length; i += 1) {
    const prev = spine[Math.max(0, i - 1)];
    const next = spine[Math.min(spine.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const p = spine[i];
    const rad = p.r * radiusScale;
    const bx = p.x + nx * p.r * normalBias;
    const by = p.y + ny * p.r * normalBias;
    left.push({ x: bx + nx * rad, y: by + ny * rad });
    right.push({ x: bx - nx * rad, y: by - ny * rad });
  }
  return { left, right };
}
function fillSerpentRibbon(ctx, left, right, fill, stroke, lineWidth = 1.5) {
  if (left.length < 2) return;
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
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}
function drawFlyingTwirlingJadeSerpent(ctx, w, h, time) {
  ctx.save();
  const spine = sampleFlyingJadeSerpentSpine(w, h, time, 64);
  const head = spine[0];
  const neck = spine[2];
  const headAng = Math.atan2(head.y - neck.y, head.x - neck.x);
  const flipY = Math.cos(headAng) < 0 ? -1 : 1;
  const pulse = 0.85 + 0.15 * Math.sin(time * 3.2);
  const wakeNodes = sampleFlyingJadeSerpentSpine(w, h, time - 1.45, 40);
  ctx.save();
  ctx.lineCap = "round";
  const wakeGrad = ctx.createLinearGradient(
    wakeNodes[0].x,
    wakeNodes[0].y,
    wakeNodes[wakeNodes.length - 1].x,
    wakeNodes[wakeNodes.length - 1].y
  );
  wakeGrad.addColorStop(0, `rgba(176, 255, 224, ${0.42 * pulse})`);
  wakeGrad.addColorStop(0.55, `rgba(116, 236, 194, ${0.22 * pulse})`);
  wakeGrad.addColorStop(1, "rgba(180, 255, 232, 0)");
  ctx.strokeStyle = wakeGrad;
  ctx.lineWidth = Math.max(4.5, w * 0.012);
  ctx.beginPath();
  for (let i = 0; i < wakeNodes.length; i += 1) {
    const pt = wakeNodes[i];
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 252, 236, ${0.38 * pulse})`;
  ctx.lineWidth = Math.max(1.6, w * 3e-3);
  ctx.stroke();
  ctx.restore();
  const headAura = ctx.createRadialGradient(head.x, head.y, w * 0.012, head.x, head.y, w * 0.21);
  headAura.addColorStop(0, `rgba(202, 255, 234, ${0.58 * pulse})`);
  headAura.addColorStop(0.42, `rgba(64, 218, 166, ${0.24 * pulse})`);
  headAura.addColorStop(1, "rgba(32, 160, 120, 0)");
  ctx.fillStyle = headAura;
  ctx.beginPath();
  ctx.arc(head.x, head.y, w * 0.21, 0, Math.PI * 2);
  ctx.fill();
  const mistRibbon = buildSerpentRibbon(spine, 1.95);
  const mistGrad = ctx.createLinearGradient(head.x, head.y, spine[spine.length - 1].x, spine[spine.length - 1].y);
  mistGrad.addColorStop(0, "rgba(170, 255, 228, 0.34)");
  mistGrad.addColorStop(0.55, "rgba(72, 224, 174, 0.18)");
  mistGrad.addColorStop(1, "rgba(180, 255, 232, 0.03)");
  fillSerpentRibbon(ctx, mistRibbon.left, mistRibbon.right, mistGrad);
  ctx.fillStyle = "rgba(38, 164, 124, 0.9)";
  ctx.strokeStyle = "rgba(8, 44, 34, 0.68)";
  ctx.lineWidth = Math.max(1, w * 12e-4);
  ctx.beginPath();
  for (let i = 2; i < spine.length - 6; i += 2) {
    const p = spine[i];
    const next = spine[i + 1];
    const ang = Math.atan2(next.y - p.y, next.x - p.x);
    const nx = Math.sin(ang) * flipY;
    const ny = -Math.cos(ang) * flipY;
    const finLen = p.r * (2 + Math.sin(time * 5.2 - i * 0.45) * 0.25);
    ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(
      p.x + nx * finLen * 0.65,
      p.y + ny * finLen * 0.65,
      p.x + nx * finLen + Math.cos(ang) * p.r * 1.15,
      p.y + ny * finLen + Math.sin(ang) * p.r * 1.15
    );
    ctx.quadraticCurveTo(
      p.x + nx * finLen * 0.35 + Math.cos(ang) * p.r * 0.88,
      p.y + ny * finLen * 0.35 + Math.sin(ang) * p.r * 0.88,
      p.x + Math.cos(ang) * p.r * 0.72,
      p.y + Math.sin(ang) * p.r * 0.72
    );
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(196, 255, 236, 0.6)";
  ctx.beginPath();
  for (let i = 3; i < spine.length - 10; i += 3) {
    const p = spine[i];
    const next = spine[i + 1];
    const ang = Math.atan2(next.y - p.y, next.x - p.x);
    const nx = Math.sin(ang) * flipY;
    const ny = -Math.cos(ang) * flipY;
    const finLen = p.r * (1.32 + Math.sin(time * 5.2 - i * 0.45) * 0.18);
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(
      p.x + nx * finLen + Math.cos(ang) * p.r * 0.82,
      p.y + ny * finLen + Math.sin(ang) * p.r * 0.82
    );
    ctx.lineTo(p.x + Math.cos(ang) * p.r * 0.55, p.y + Math.sin(ang) * p.r * 0.55);
  }
  ctx.closePath();
  ctx.fill();
  const outerPoly = buildSerpentRibbon(spine, 1.12);
  const midPoly = buildSerpentRibbon(spine, 0.84, -0.1 * flipY);
  const rimPoly = buildSerpentRibbon(spine, 0.36, -0.52 * flipY);
  const bellyPoly = buildSerpentRibbon(spine, 0.44, 0.46 * flipY);
  const darkGrad = ctx.createLinearGradient(head.x, head.y, spine[spine.length - 1].x, spine[spine.length - 1].y);
  darkGrad.addColorStop(0, "#0A3B2D");
  darkGrad.addColorStop(0.5, "#072B21");
  darkGrad.addColorStop(1, "#0F4938");
  fillSerpentRibbon(ctx, outerPoly.left, outerPoly.right, darkGrad, "rgba(6, 28, 22, 0.86)", Math.max(1.5, w * 19e-4));
  const midGrad = ctx.createLinearGradient(head.x, head.y, spine[spine.length - 1].x, spine[spine.length - 1].y);
  midGrad.addColorStop(0, "#34BE92");
  midGrad.addColorStop(0.45, "#1D8A67");
  midGrad.addColorStop(0.85, "#3EC498");
  midGrad.addColorStop(1, "#269B75");
  fillSerpentRibbon(ctx, midPoly.left, midPoly.right, midGrad);
  fillSerpentRibbon(ctx, rimPoly.left, rimPoly.right, "rgba(196, 255, 236, 0.54)");
  fillSerpentRibbon(ctx, bellyPoly.left, bellyPoly.right, "rgba(232, 255, 224, 0.58)");
  ctx.lineWidth = Math.max(1, w * 12e-4);
  for (let i = 3; i < spine.length - 7; i += 2) {
    const p = spine[i];
    const next = spine[i + 1];
    const ang = Math.atan2(next.y - p.y, next.x - p.x);
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    ctx.strokeStyle = "rgba(7, 36, 28, 0.44)";
    ctx.beginPath();
    ctx.arc(p.x - nx * p.r * 0.14, p.y - ny * p.r * 0.14, p.r * 0.56, ang - 0.82, ang + 0.82);
    ctx.stroke();
    ctx.strokeStyle = i < 20 ? "rgba(182, 255, 232, 0.72)" : "rgba(148, 250, 216, 0.46)";
    ctx.beginPath();
    ctx.arc(p.x + nx * p.r * 0.16, p.y + ny * p.r * 0.16, p.r * 0.5, ang - 0.72, ang + 0.72);
    ctx.stroke();
  }
  const tailTip = spine[spine.length - 1];
  const tailPrev = spine[spine.length - 4];
  const tailAng = Math.atan2(tailTip.y - tailPrev.y, tailTip.x - tailPrev.x);
  ctx.save();
  ctx.translate(tailTip.x, tailTip.y);
  ctx.rotate(tailAng);
  const tailWave = Math.sin(time * 5.8) * w * 8e-3;
  const tailGrad = ctx.createLinearGradient(0, 0, w * 0.075, 0);
  tailGrad.addColorStop(0, "#229A74");
  tailGrad.addColorStop(0.5, "#8EFCE0");
  tailGrad.addColorStop(1, "rgba(232, 255, 246, 0.15)");
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(w * 0.028, -w * 0.018 + tailWave, w * 0.075, -w * 0.01 + tailWave);
  ctx.quadraticCurveTo(w * 0.038, 2e-3, w * 0.062, w * 0.016 - tailWave * 0.7);
  ctx.quadraticCurveTo(w * 0.022, w * 0.012, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const drawFlightLimb = (anchorIdx, limbScale) => {
    const base = spine[anchorIdx];
    const next = spine[Math.min(spine.length - 1, anchorIdx + 2)];
    const bodyAng = Math.atan2(next.y - base.y, next.x - base.x);
    const flap = Math.sin(time * 4.4 + anchorIdx * 0.2) * 0.18;
    ctx.save();
    ctx.translate(base.x, base.y);
    ctx.rotate(bodyAng + (0.55 + flap) * flipY);
    ctx.scale(limbScale * (w / 1280), limbScale * (w / 1280) * flipY);
    ctx.strokeStyle = "#0E4A39";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(16, 14, 24, 30);
    ctx.stroke();
    ctx.strokeStyle = "#48CE9E";
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.strokeStyle = "rgba(176, 255, 232, 0.78)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, 12);
    ctx.quadraticCurveTo(32, 4, 48, -2);
    ctx.moveTo(16, 16);
    ctx.quadraticCurveTo(34, 14, 44, 12);
    ctx.stroke();
    ctx.strokeStyle = "#E8FFF6";
    ctx.lineWidth = 2.6;
    for (const ang of [-0.45, 0.05, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(24, 30);
      ctx.quadraticCurveTo(
        24 + Math.cos(ang + 1.1) * 10,
        30 + Math.sin(ang + 1.1) * 10,
        24 + Math.cos(ang + 1.35) * 16,
        30 + Math.sin(ang + 1.35) * 16
      );
      ctx.stroke();
    }
    ctx.restore();
  };
  drawFlightLimb(13, 0.94);
  drawFlightLimb(35, 0.74);
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(headAng);
  const hs = w / 1280 * (0.96 + 0.24 * head.z);
  ctx.scale(hs, hs * flipY);
  const maneWave = Math.sin(time * 5.2) * 5;
  const maneGrad = ctx.createLinearGradient(0, -10, -62, 4);
  maneGrad.addColorStop(0, "#FFFDF7");
  maneGrad.addColorStop(0.55, "#DDF6EC");
  maneGrad.addColorStop(1, "rgba(146, 250, 218, 0.14)");
  ctx.fillStyle = maneGrad;
  ctx.beginPath();
  ctx.moveTo(-6, -16);
  ctx.bezierCurveTo(-24, -36, -46, -34, -64, -20 + maneWave);
  ctx.quadraticCurveTo(-40, -10, -24, -4);
  ctx.bezierCurveTo(-44, 0, -58, 12, -62, 24 - maneWave * 0.7);
  ctx.quadraticCurveTo(-34, 18, -10, 12);
  ctx.closePath();
  ctx.fill();
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(10, 48, 36, 0.62)";
  ctx.lineWidth = 6.2;
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.quadraticCurveTo(-28, -42, -56, -42);
  ctx.moveTo(-24, -30);
  ctx.lineTo(-34, -48);
  ctx.moveTo(-12, -10);
  ctx.quadraticCurveTo(-34, -30, -58, -24);
  ctx.stroke();
  ctx.strokeStyle = "#E0FFF4";
  ctx.lineWidth = 3.8;
  ctx.stroke();
  const headGrad = ctx.createLinearGradient(42, -16, -24, 14);
  headGrad.addColorStop(0, "#C2FDE6");
  headGrad.addColorStop(0.5, "#2FAE83");
  headGrad.addColorStop(1, "#0E4837");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -12);
  ctx.quadraticCurveTo(2, -24, 22, -12);
  ctx.lineTo(44, -8);
  ctx.quadraticCurveTo(50, -1, 41, 4);
  ctx.lineTo(12, 4);
  ctx.lineTo(-16, 7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#082E22";
  ctx.lineWidth = 2.3;
  ctx.stroke();
  ctx.fillStyle = "#186E51";
  ctx.beginPath();
  ctx.moveTo(-6, 4);
  ctx.lineTo(32, 13);
  ctx.quadraticCurveTo(24, 21, 6, 18);
  ctx.lineTo(-14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#F6FFF9";
  ctx.beginPath();
  ctx.moveTo(33, 3);
  ctx.lineTo(30, 10);
  ctx.lineTo(26, 3);
  ctx.moveTo(22, 12);
  ctx.lineTo(19, 6);
  ctx.lineTo(16, 12);
  ctx.fill();
  ctx.fillStyle = "#09241C";
  ctx.beginPath();
  ctx.ellipse(11, -7, 7.8, 4.4, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#EEFFF8";
  ctx.beginPath();
  ctx.ellipse(11.5, -7.2, 5.4, 2.9, -0.15, 0, Math.PI * 2);
  ctx.fill();
  const w1 = Math.sin(time * 5.6) * 11;
  const w2 = Math.cos(time * 4.8) * 9;
  ctx.strokeStyle = "rgba(220, 255, 242, 0.94)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(35, -2);
  ctx.bezierCurveTo(18, -22 + w1, -14, -26 - w1 * 0.6, -46, -12 + w2);
  ctx.moveTo(33, 2);
  ctx.bezierCurveTo(14, 24 - w2, -16, 28 + w1 * 0.5, -48, 18 - w1 * 0.6);
  ctx.stroke();
  ctx.restore();
  for (let m = 0; m < 10; m += 1) {
    const idx = Math.min(spine.length - 1, Math.floor((m * 7 + time * 14) % spine.length));
    const pt = spine[idx];
    const ox = Math.sin(time * 3.4 + m * 1.9) * w * 0.022;
    const oy = Math.cos(time * 2.9 + m * 2.3) * h * 0.025;
    const r = Math.max(1.8, w * (22e-4 + m % 3 * 1e-3));
    const mg = ctx.createRadialGradient(pt.x + ox, pt.y + oy, 0, pt.x + ox, pt.y + oy, r * 3.4);
    mg.addColorStop(0, `rgba(235, 255, 248, ${0.9 * pulse})`);
    mg.addColorStop(0.5, `rgba(112, 248, 206, ${0.42 * pulse})`);
    mg.addColorStop(1, "rgba(112, 248, 206, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(pt.x + ox, pt.y + oy, r * 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawPart5BeholdPandariaFinale(ctx, w, h, _palette, time) {
  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#84B8A8");
  sky.addColorStop(0.36, "#DCE7CE");
  sky.addColorStop(0.68, "#F8E8BC");
  sky.addColorStop(1, "#58846A");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const sun = ctx.createRadialGradient(w * 0.34, h * 0.24, w * 0.02, w * 0.34, h * 0.24, w * 0.44);
  sun.addColorStop(0, "rgba(255, 253, 232, 0.96)");
  sun.addColorStop(0.35, "rgba(252, 224, 134, 0.44)");
  sun.addColorStop(1, "rgba(252, 224, 134, 0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);
  const farSpires = [
    { x: 0.08, y: 0.34, w: 0.1, seed: 1, depth: 0.55 },
    { x: 0.2, y: 0.23, w: 0.095, seed: 2, depth: 0.85 },
    { x: 0.34, y: 0.36, w: 0.11, seed: 3, depth: 0.6 },
    { x: 0.52, y: 0.21, w: 0.105, seed: 4, depth: 0.9 },
    { x: 0.66, y: 0.32, w: 0.115, seed: 5, depth: 0.68 },
    { x: 0.88, y: 0.2, w: 0.11, seed: 6, depth: 0.72 }
  ];
  for (const sp of farSpires) {
    const cx = w * sp.x;
    const topY = h * sp.y;
    const hw = w * sp.w * 0.62;
    const baseY = h * 0.88;
    const shadeGrad = ctx.createLinearGradient(cx, topY, cx, baseY);
    shadeGrad.addColorStop(0, sp.depth > 0.75 ? "#396958" : "#588676");
    shadeGrad.addColorStop(0.62, sp.depth > 0.75 ? "#264F43" : "#426F62");
    shadeGrad.addColorStop(1, "rgba(218, 232, 212, 0.16)");
    ctx.fillStyle = shadeGrad;
    ctx.beginPath();
    ctx.moveTo(cx - hw, baseY);
    ctx.lineTo(cx - hw * 0.74, topY + (baseY - topY) * 0.42);
    ctx.lineTo(cx - hw * 0.52, topY + (baseY - topY) * 0.2);
    ctx.lineTo(cx - hw * 0.18, topY + (baseY - topY) * 0.05);
    ctx.lineTo(cx + hw * 0.06, topY);
    ctx.lineTo(cx + hw * 0.36, topY + (baseY - topY) * 0.12);
    ctx.lineTo(cx + hw * 0.58, topY + (baseY - topY) * 0.34);
    ctx.lineTo(cx + hw * 0.82, topY + (baseY - topY) * 0.62);
    ctx.lineTo(cx + hw * 1.05, baseY);
    ctx.closePath();
    ctx.fill();
    const litGrad = ctx.createLinearGradient(cx - hw, topY, cx + hw * 0.2, baseY);
    litGrad.addColorStop(0, "rgba(220, 236, 188, 0.52)");
    litGrad.addColorStop(0.5, "rgba(134, 184, 148, 0.34)");
    litGrad.addColorStop(1, "rgba(220, 234, 214, 0)");
    ctx.fillStyle = litGrad;
    ctx.beginPath();
    ctx.moveTo(cx - hw, baseY);
    ctx.lineTo(cx - hw * 0.74, topY + (baseY - topY) * 0.42);
    ctx.lineTo(cx - hw * 0.52, topY + (baseY - topY) * 0.2);
    ctx.lineTo(cx - hw * 0.18, topY + (baseY - topY) * 0.05);
    ctx.lineTo(cx + hw * 0.06, topY);
    ctx.lineTo(cx - hw * 0.06, topY + (baseY - topY) * 0.28);
    ctx.lineTo(cx + hw * 0.12, topY + (baseY - topY) * 0.56);
    ctx.lineTo(cx - hw * 0.08, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(24, 52, 44, 0.34)";
    ctx.lineWidth = Math.max(1.2, w * 16e-4);
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.18, topY + (baseY - topY) * 0.08);
    ctx.lineTo(cx - hw * 0.28, topY + (baseY - topY) * 0.44);
    ctx.moveTo(cx + hw * 0.22, topY + (baseY - topY) * 0.14);
    ctx.lineTo(cx + hw * 0.34, topY + (baseY - topY) * 0.52);
    ctx.stroke();
    ctx.fillStyle = "#234C3C";
    for (let p = -1; p <= 1; p += 1) {
      ctx.beginPath();
      ctx.ellipse(cx + p * hw * 0.22, topY + Math.abs(p) * h * 0.015, hw * 0.22, h * 0.012, p * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let m = 0; m < 5; m += 1) {
    const mx = w * (0.12 + m * 0.2) + Math.sin(time * 0.5 + m) * w * 0.025;
    const my = h * (0.74 + m % 2 * 0.05);
    const mg = ctx.createRadialGradient(mx, my, w * 0.01, mx, my, w * 0.18);
    mg.addColorStop(0, "rgba(252, 246, 224, 0.58)");
    mg.addColorStop(0.6, "rgba(226, 238, 224, 0.22)");
    mg.addColorStop(1, "rgba(226, 238, 224, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.ellipse(mx, my, w * 0.2, h * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const [wx, wy, ww] of [
    [0.205, 0.42, 0.018],
    [0.522, 0.39, 0.021]
  ]) {
    const fallH = h * (0.8 - wy);
    const fallGrad = ctx.createLinearGradient(0, h * wy, 0, h * 0.8);
    fallGrad.addColorStop(0, "rgba(248, 254, 250, 0.88)");
    fallGrad.addColorStop(0.65, "rgba(220, 245, 236, 0.52)");
    fallGrad.addColorStop(1, "rgba(218, 242, 232, 0.06)");
    ctx.fillStyle = fallGrad;
    ctx.beginPath();
    ctx.moveTo(w * (wx - ww * 0.35), h * wy);
    ctx.lineTo(w * (wx + ww * 0.35), h * wy);
    ctx.lineTo(w * (wx + ww * 0.62), h * 0.8);
    ctx.lineTo(w * (wx - ww * 0.55), h * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
    ctx.lineWidth = Math.max(1.2, w * 18e-4);
    for (let st = 0; st < 3; st += 1) {
      const sx = w * (wx + (st - 1) * ww * 0.28);
      const offset = (time * 0.55 + st * 0.31) % 1 * fallH * 0.35;
      ctx.beginPath();
      ctx.moveTo(sx, h * wy + offset * 0.4);
      ctx.lineTo(sx + (st - 1) * w * 2e-3, h * wy + Math.min(fallH * 0.88, offset + fallH * 0.52));
      ctx.stroke();
    }
    const splash = ctx.createRadialGradient(w * wx, h * 0.79, w * 4e-3, w * wx, h * 0.79, w * 0.055);
    splash.addColorStop(0, "rgba(255, 255, 252, 0.85)");
    splash.addColorStop(0.55, "rgba(228, 246, 238, 0.4)");
    splash.addColorStop(1, "rgba(228, 246, 238, 0)");
    ctx.fillStyle = splash;
    ctx.beginPath();
    ctx.ellipse(w * wx, h * 0.79, w * 0.058, h * 0.036, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  const dx = w * 0.77;
  const dy = h * 0.63;
  const ds = Math.min(w, h) * 21e-4;
  ctx.translate(dx, dy);
  ctx.scale(ds, ds);
  const pedGrad = ctx.createLinearGradient(-115, 0, 125, 195);
  pedGrad.addColorStop(0, "#3D6A57");
  pedGrad.addColorStop(0.55, "#24463A");
  pedGrad.addColorStop(1, "#122820");
  ctx.fillStyle = pedGrad;
  ctx.beginPath();
  ctx.moveTo(-132, 195);
  ctx.lineTo(-104, 72);
  ctx.lineTo(-78, 16);
  ctx.lineTo(-12, 2);
  ctx.lineTo(74, 8);
  ctx.lineTo(116, 68);
  ctx.lineTo(148, 195);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(176, 218, 184, 0.28)";
  ctx.beginPath();
  ctx.moveTo(-132, 195);
  ctx.lineTo(-104, 72);
  ctx.lineTo(-78, 16);
  ctx.lineTo(-12, 2);
  ctx.lineTo(-30, 88);
  ctx.lineTo(-64, 195);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  drawGoldenPagoda(ctx, w * 0.77, h * 0.645, Math.min(w, h) * 95e-5, 0.92);
  drawFlyingTwirlingJadeSerpent(ctx, w, h, time);
  const foreHill = ctx.createLinearGradient(0, h * 0.72, 0, h);
  foreHill.addColorStop(0, "#2C5842");
  foreHill.addColorStop(1, "#14291E");
  ctx.fillStyle = foreHill;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.quadraticCurveTo(w * 0.24, h * 0.72, w * 0.56, h * 0.86);
  ctx.quadraticCurveTo(w * 0.82, h * 0.74, w, h * 0.82);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#201713";
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(8, w * 0.015);
  ctx.beginPath();
  ctx.moveTo(-w * 0.02, h * 0.82);
  ctx.bezierCurveTo(w * 0.08, h * 0.73, w * 0.16, h * 0.68, w * 0.29, h * 0.69);
  ctx.stroke();
  ctx.lineWidth = Math.max(3.5, w * 6e-3);
  ctx.beginPath();
  ctx.moveTo(w * 0.09, h * 0.72);
  ctx.quadraticCurveTo(w * 0.13, h * 0.63, w * 0.19, h * 0.58);
  ctx.moveTo(w * 0.18, h * 0.68);
  ctx.quadraticCurveTo(w * 0.24, h * 0.64, w * 0.31, h * 0.61);
  ctx.moveTo(w * 0.04, h * 0.76);
  ctx.quadraticCurveTo(w * 0.08, h * 0.66, w * 0.11, h * 0.62);
  ctx.stroke();
  const blossomClusters = [
    { x: 0.045, y: 0.71, r: 0.016, tint: "#F8BACB" },
    { x: 0.085, y: 0.66, r: 0.018, tint: "#F5A6BC" },
    { x: 0.115, y: 0.62, r: 0.015, tint: "#FCD0DC" },
    { x: 0.145, y: 0.66, r: 0.019, tint: "#F4A2B8" },
    { x: 0.188, y: 0.59, r: 0.017, tint: "#F8BDD0" },
    { x: 0.225, y: 0.66, r: 0.018, tint: "#F29EB6" },
    { x: 0.275, y: 0.68, r: 0.016, tint: "#F9C4D4" },
    { x: 0.305, y: 0.62, r: 0.014, tint: "#F5A9BF" }
  ];
  for (let cIdx = 0; cIdx < blossomClusters.length; cIdx += 1) {
    const cl = blossomClusters[cIdx];
    const cx = w * cl.x;
    const cy = h * cl.y;
    const pr = Math.min(w, h) * cl.r * 1.45;
    for (let p = 0; p < 5; p += 1) {
      const ang = p / 5 * Math.PI * 2 + cIdx * 0.55;
      drawBlossomPetal(
        ctx,
        cx + Math.cos(ang) * pr * 0.65,
        cy + Math.sin(ang) * pr * 0.65,
        pr * 0.64,
        ang + Math.PI * 0.5,
        0.95,
        cl.tint
      );
    }
    ctx.fillStyle = "#F6C854";
    ctx.beginPath();
    ctx.arc(cx, cy, pr * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let p = 0; p < 7; p += 1) {
    const prog = (time * 0.16 + p * 0.17) % 1;
    const px = w * (0.14 + prog * 0.62);
    const py = h * (0.64 - prog * 0.18 + Math.sin(time * 2.1 + p) * 0.04);
    drawBlossomPetal(ctx, px, py, Math.min(w, h) * 0.012, time * 1.2 + p, Math.sin(prog * Math.PI) * 0.9);
  }
  const birdScale = Math.min(w, h) * 13e-4;
  for (let b = 0; b < 4; b += 1) {
    const bx = w * ((0.22 + b * 0.11 + time * 0.032) % 1.08 - 0.04);
    const by = h * (0.2 + b * 0.055 + Math.sin(time * 1.4 + b) * 0.015);
    drawWhiteDove(ctx, bx, by, birdScale * (0.85 + b % 2 * 0.22), time, b * 1.3, 1);
  }
  ctx.restore();
}
export {
  drawPart5BeholdPandariaFinale,
  drawPart5BurdensOfPeople,
  drawPart5BurningValeCrowd,
  drawPart5EyeMemoryYulon,
  drawPart5FelMeteorsTemple,
  drawPart5FlowerInHands,
  drawPart5HeartOfPandaria,
  drawPart5IslandAndLegacy,
  drawPart5MistsEnvelopPandaria,
  drawPart5SacredHallEnlightenment,
  sampleFlyingJadeSerpentSpine
};
