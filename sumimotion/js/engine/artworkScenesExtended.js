function drawTaperedStroke(ctx, pts, maxHalfWidth, fill, taperPower = 0.72) {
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
function drawNeverestAscent(ctx, w, h, palette, time) {
  ctx.save();
  const gust = Math.sin(time * 3.1);
  const climbBob = Math.sin(time * 1.65) * h * 8e-3;
  const cliffGrad = ctx.createLinearGradient(0, h * 0.12, w * 0.44, h);
  cliffGrad.addColorStop(0, "#5E5649");
  cliffGrad.addColorStop(0.42, "#3D372E");
  cliffGrad.addColorStop(0.82, "#24201B");
  cliffGrad.addColorStop(1, "#141210");
  ctx.fillStyle = cliffGrad;
  ctx.beginPath();
  ctx.moveTo(-w * 0.04, h * 1.05);
  ctx.lineTo(-w * 0.04, h * 0.14);
  ctx.lineTo(w * 0.18, h * 0.24);
  ctx.lineTo(w * 0.26, h * 0.36);
  ctx.lineTo(w * 0.31, h * 0.52);
  ctx.lineTo(w * 0.39, h * 0.72);
  ctx.lineTo(w * 0.48, h * 1.05);
  ctx.closePath();
  ctx.fill();
  const snowGrad = ctx.createLinearGradient(w * 0.04, h * 0.14, w * 0.34, h * 0.76);
  snowGrad.addColorStop(0, "#F7F4EC");
  snowGrad.addColorStop(0.55, "#DFD9C9");
  snowGrad.addColorStop(1, "rgba(176, 178, 172, 0.35)");
  ctx.fillStyle = snowGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.02, h * 0.17);
  ctx.lineTo(w * 0.18, h * 0.24);
  ctx.lineTo(w * 0.26, h * 0.36);
  ctx.lineTo(w * 0.21, h * 0.41);
  ctx.lineTo(w * 0.13, h * 0.33);
  ctx.lineTo(w * 0.02, h * 0.29);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.22, h * 0.48);
  ctx.lineTo(w * 0.31, h * 0.52);
  ctx.lineTo(w * 0.36, h * 0.65);
  ctx.lineTo(w * 0.28, h * 0.68);
  ctx.lineTo(w * 0.21, h * 0.57);
  ctx.closePath();
  ctx.fill();
  const fgRockGrad = ctx.createLinearGradient(w * 0.62, h * 0.78, w, h);
  fgRockGrad.addColorStop(0, "#3C352C");
  fgRockGrad.addColorStop(1, "#151311");
  ctx.fillStyle = fgRockGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.64, h * 1.05);
  ctx.lineTo(w * 0.76, h * 0.84);
  ctx.lineTo(w * 0.92, h * 0.75);
  ctx.lineTo(w * 1.05, h * 0.8);
  ctx.lineTo(w * 1.05, h * 1.05);
  ctx.closePath();
  ctx.fill();
  const cloudMist = ctx.createRadialGradient(w * 0.62, h * 0.42, w * 0.04, w * 0.62, h * 0.42, w * 0.34);
  cloudMist.addColorStop(0, "rgba(246, 240, 224, 0.52)");
  cloudMist.addColorStop(0.6, "rgba(202, 194, 174, 0.22)");
  cloudMist.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = cloudMist;
  ctx.fillRect(w * 0.25, h * 0.05, w * 0.75, h * 0.78);
  const cx = w * 0.56;
  const cy = h * 0.7 + climbBob;
  const s = h * 44e-4;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  const cloakGrad = ctx.createLinearGradient(-44, -68, 92 + gust * 14, 70);
  cloakGrad.addColorStop(0, "#1C1917");
  cloakGrad.addColorStop(0.6, "#2D2824");
  cloakGrad.addColorStop(1, "rgba(38, 34, 30, 0.35)");
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-42, -52);
  ctx.lineTo(28, -56);
  ctx.bezierCurveTo(64, -36, 94 + gust * 14, -4, 118 + gust * 18, 44);
  ctx.quadraticCurveTo(56 + gust * 8, 72, -32, 64);
  ctx.closePath();
  ctx.fill();
  const reachArmGrad = ctx.createLinearGradient(-22, -46, -64, -126);
  reachArmGrad.addColorStop(0, "#282420");
  reachArmGrad.addColorStop(0.55, "#191614");
  reachArmGrad.addColorStop(1, "#100E0D");
  ctx.fillStyle = reachArmGrad;
  ctx.beginPath();
  ctx.moveTo(-26, -38);
  ctx.bezierCurveTo(-48, -62, -60, -88, -62, -118);
  ctx.lineTo(-40, -124);
  ctx.bezierCurveTo(-34, -92, -18, -68, -4, -48);
  ctx.closePath();
  ctx.fill();
  const bracerGrad = ctx.createLinearGradient(-64, -108, -36, -100);
  bracerGrad.addColorStop(0, "#F6DE93");
  bracerGrad.addColorStop(0.55, "#C89B3E");
  bracerGrad.addColorStop(1, "#78581E");
  ctx.fillStyle = bracerGrad;
  ctx.beginPath();
  ctx.moveTo(-63, -102);
  ctx.lineTo(-37, -108);
  ctx.lineTo(-35, -96);
  ctx.lineTo(-61, -90);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#181513";
  ctx.beginPath();
  ctx.ellipse(-52, -126, 15, 13, -0.25, 0, Math.PI * 2);
  ctx.fill();
  for (const [fx, fy, fr] of [
    [-63, -135, 5.2],
    [-55, -140, 5.5],
    [-46, -139, 5.2],
    [-38, -132, 4.8]
  ]) {
    ctx.beginPath();
    ctx.ellipse(fx, fy, fr, fr * 1.25, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const robeGrad = ctx.createLinearGradient(-46, -54, 48, 86);
  robeGrad.addColorStop(0, "#FAF5E8");
  robeGrad.addColorStop(0.42, "#EAE0C9");
  robeGrad.addColorStop(0.8, "#BFB094");
  robeGrad.addColorStop(1, "#847660");
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(-48, 88);
  ctx.bezierCurveTo(-54, 34, -44, -18, -28, -54);
  ctx.lineTo(36, -48);
  ctx.bezierCurveTo(56, -8, 62, 42, 58, 88);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1C1917";
  ctx.beginPath();
  ctx.moveTo(-26, -52);
  ctx.lineTo(32, -46);
  ctx.lineTo(2, 22);
  ctx.lineTo(-38, -12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#D5AE56";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-24, -46);
  ctx.lineTo(6, 16);
  ctx.moveTo(28, -42);
  ctx.lineTo(4, 2);
  ctx.stroke();
  ctx.fillStyle = "#191614";
  ctx.beginPath();
  ctx.moveTo(28, -36);
  ctx.quadraticCurveTo(54, -8, 56, 36);
  ctx.lineTo(34, 42);
  ctx.quadraticCurveTo(32, 8, 16, -24);
  ctx.closePath();
  ctx.fill();
  const shoulderGrad = ctx.createLinearGradient(-44, -64, 44, -36);
  shoulderGrad.addColorStop(0, "#36302B");
  shoulderGrad.addColorStop(0.6, "#1B1815");
  shoulderGrad.addColorStop(1, "#100E0C");
  ctx.fillStyle = shoulderGrad;
  ctx.beginPath();
  ctx.ellipse(2, -46, 44, 20, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#151311";
  ctx.beginPath();
  ctx.moveTo(-34, -66);
  ctx.lineTo(-40, -76);
  ctx.lineTo(-35, -88);
  ctx.lineTo(-32, -100);
  ctx.lineTo(-22, -110);
  ctx.lineTo(-14, -104);
  ctx.quadraticCurveTo(0, -113, 14, -104);
  ctx.lineTo(24, -108);
  ctx.lineTo(32, -98);
  ctx.lineTo(35, -88);
  ctx.lineTo(54 + gust * 6, -84);
  ctx.lineTo(40 + gust * 3, -76);
  ctx.lineTo(52 + gust * 7, -68);
  ctx.lineTo(32, -62);
  ctx.lineTo(26, -48);
  ctx.lineTo(-28, -48);
  ctx.closePath();
  ctx.fill();
  const headGrad = ctx.createRadialGradient(-10, -84, 5, 2, -76, 38);
  headGrad.addColorStop(0, "#FAF7EC");
  headGrad.addColorStop(0.56, "#EAE2CE");
  headGrad.addColorStop(0.86, "#C3B79E");
  headGrad.addColorStop(1, "#928670");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(-1, -104);
  ctx.bezierCurveTo(20, -103, 30, -90, 29, -76);
  ctx.lineTo(34, -69);
  ctx.lineTo(29, -62);
  ctx.bezierCurveTo(22, -52, 12, -47, 1, -46);
  ctx.bezierCurveTo(-13, -47, -24, -53, -31, -65);
  ctx.lineTo(-27, -74);
  ctx.bezierCurveTo(-28, -90, -18, -104, -1, -104);
  ctx.closePath();
  ctx.fill();
  const frostRim = ctx.createLinearGradient(-32, -100, 20, -64);
  frostRim.addColorStop(0, "rgba(232, 244, 248, 0.34)");
  frostRim.addColorStop(0.5, "rgba(232, 244, 248, 0)");
  frostRim.addColorStop(1, "rgba(42, 36, 30, 0.24)");
  ctx.fillStyle = frostRim;
  ctx.fill();
  ctx.strokeStyle = "rgba(20, 18, 15, 0.86)";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  for (const [px, py, side] of [
    [-12, -81, -1],
    [12, -80, 1]
  ]) {
    ctx.fillStyle = "#151311";
    ctx.beginPath();
    ctx.moveTo(px - side * 4, py - 9);
    ctx.quadraticCurveTo(px + side * 4, py - 9, px + side * 10, py + 4);
    ctx.quadraticCurveTo(px + side * 9, py + 12, px + side * 2, py + 10);
    ctx.quadraticCurveTo(px - side * 6, py + 5, px - side * 7, py - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FAF3E4";
    ctx.beginPath();
    ctx.ellipse(px - side * 2, py - 3.2, 2.6, 1.8, side * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#181410";
    ctx.beginPath();
    ctx.arc(px - side * 2.2, py - 3.3, 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#161412";
  ctx.beginPath();
  ctx.moveTo(-6, -69);
  ctx.quadraticCurveTo(0, -72, 6, -69);
  ctx.lineTo(3, -64);
  ctx.quadraticCurveTo(0, -62, -3, -64);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#181512";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -63);
  ctx.lineTo(0, -58);
  ctx.moveTo(-8, -56);
  ctx.quadraticCurveTo(0, -59, 8, -56);
  ctx.stroke();
  ctx.fillStyle = "#141210";
  ctx.beginPath();
  ctx.moveTo(-7, -51);
  ctx.quadraticCurveTo(0, -53, 7, -51);
  ctx.bezierCurveTo(14 + gust * 4, -38, 24 + gust * 7, -26, 32 + gust * 10, -18);
  ctx.bezierCurveTo(14 + gust * 5, -24, 0 + gust * 2, -36, -7, -51);
  ctx.closePath();
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: 0, y: -49 },
      { x: 10 + gust * 3, y: -36 },
      { x: 28 + gust * 8, y: -36 }
    ],
    2.2,
    "rgba(238, 228, 206, 0.45)",
    0.6
  );
  ctx.fillStyle = "#181513";
  ctx.beginPath();
  ctx.arc(0, -112, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = bracerGrad;
  ctx.fillRect(-9, -108, 18, 5);
  const ribPts = [];
  const crimsonRib = [];
  for (let i = 0; i <= 16; i += 1) {
    const u = i / 16;
    ribPts.push({
      x: 4 + u * (115 + gust * 16),
      y: -110 + u * 18 + Math.sin(time * 5.2 - u * 4.5) * 8 * u
    });
    crimsonRib.push({
      x: 3 + u * (88 + gust * 12),
      y: -106 + u * 26 + Math.cos(time * 4.8 - u * 4.2) * 7 * u
    });
  }
  drawTaperedStroke(ctx, ribPts, 6.5, "rgba(20, 18, 16, 0.9)", 0.55);
  drawTaperedStroke(ctx, crimsonRib, 3.8, "rgba(156, 42, 32, 0.72)", 0.6);
  ctx.restore();
  const galeMist = ctx.createLinearGradient(0, h * 0.72, 0, h);
  galeMist.addColorStop(0, "rgba(0,0,0,0)");
  galeMist.addColorStop(1, `${palette.skyBottom}AA`);
  ctx.fillStyle = galeMist;
  ctx.fillRect(0, h * 0.72, w, h * 0.3);
  ctx.restore();
}
function drawBambooMask(ctx, w, h, palette, time) {
  ctx.save();
  const sway = Math.sin(time * 1.7);
  const maskHover = Math.sin(time * 2.3) * h * 0.011;
  const stalks = [
    { x: 0.05, width: 0.022, alpha: 0.56 },
    { x: 0.12, width: 0.014, alpha: 0.36 },
    { x: 0.88, width: 0.015, alpha: 0.38 },
    { x: 0.95, width: 0.024, alpha: 0.58 }
  ];
  for (const st of stalks) {
    ctx.save();
    ctx.globalAlpha = st.alpha;
    const sx = st.x * w;
    const sw = st.width * w;
    const stalkGrad = ctx.createLinearGradient(sx - sw, 0, sx + sw, 0);
    stalkGrad.addColorStop(0, "#384228");
    stalkGrad.addColorStop(0.45, "#6B7A4A");
    stalkGrad.addColorStop(1, "#222819");
    ctx.fillStyle = stalkGrad;
    ctx.beginPath();
    ctx.moveTo(sx - sw * 0.5, h);
    ctx.quadraticCurveTo(sx + sway * w * 0.01, h * 0.5, sx + sway * w * 0.02 - sw * 0.4, -h * 0.05);
    ctx.lineTo(sx + sway * w * 0.02 + sw * 0.4, -h * 0.05);
    ctx.quadraticCurveTo(sx + sway * w * 0.01 + sw * 0.45, h * 0.5, sx + sw * 0.5, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(20, 24, 15, 0.65)";
    ctx.lineWidth = 2;
    for (let j = 1; j <= 5; j += 1) {
      const jy = h * (j * 0.18);
      ctx.beginPath();
      ctx.moveTo(sx - sw * 0.55 + sway * w * 8e-3, jy);
      ctx.lineTo(sx + sw * 0.55 + sway * w * 8e-3, jy - 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  const centerGlow = ctx.createRadialGradient(w * 0.49, h * 0.48, w * 0.02, w * 0.49, h * 0.48, w * 0.36);
  centerGlow.addColorStop(0, "rgba(255, 242, 198, 0.58)");
  centerGlow.addColorStop(0.55, "rgba(196, 212, 168, 0.18)");
  centerGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w * 0.245, h * 0.72 + Math.sin(time * 2) * h * 6e-3);
  const ms = h * 385e-5;
  ctx.scale(ms, ms);
  const mkBodyGrad = ctx.createLinearGradient(-72, -16, 68, 92);
  mkBodyGrad.addColorStop(0, "#584B36");
  mkBodyGrad.addColorStop(0.45, "#332B1F");
  mkBodyGrad.addColorStop(0.82, "#1E1913");
  mkBodyGrad.addColorStop(1, "#110E0B");
  ctx.fillStyle = mkBodyGrad;
  ctx.beginPath();
  ctx.moveTo(-70, 96);
  ctx.bezierCurveTo(-78, 44, -64, 4, -36, -16);
  ctx.lineTo(38, -14);
  ctx.bezierCurveTo(64, 8, 72, 48, 66, 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(138, 114, 76, 0.34)";
  ctx.beginPath();
  ctx.ellipse(-22, 34, 24, 18, -0.25, 0, Math.PI * 2);
  ctx.ellipse(22, 36, 22, 16, 0.25, 0, Math.PI * 2);
  ctx.fill();
  const mkBeltGrad = ctx.createLinearGradient(-56, 68, 56, 86);
  mkBeltGrad.addColorStop(0, "#2B231A");
  mkBeltGrad.addColorStop(0.5, "#191410");
  mkBeltGrad.addColorStop(1, "#100D0A");
  ctx.fillStyle = mkBeltGrad;
  ctx.beginPath();
  ctx.moveTo(-58, 72);
  ctx.quadraticCurveTo(0, 82, 56, 72);
  ctx.lineTo(60, 92);
  ctx.quadraticCurveTo(0, 98, -62, 92);
  ctx.closePath();
  ctx.fill();
  const beltGold = ctx.createRadialGradient(-2, 79, 2, 0, 81, 16);
  beltGold.addColorStop(0, "#FCE89F");
  beltGold.addColorStop(0.6, "#CFA03B");
  beltGold.addColorStop(1, "#785617");
  ctx.fillStyle = beltGold;
  ctx.beginPath();
  ctx.ellipse(0, 81, 14, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2B241A";
  ctx.beginPath();
  ctx.moveTo(-48, 12);
  ctx.quadraticCurveTo(-88, -10, -104, -52);
  ctx.lineTo(-86, -60);
  ctx.quadraticCurveTo(-72, -26, -34, -4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#D9AC44";
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(-78, -22);
  ctx.lineTo(-64, -36);
  ctx.stroke();
  const mkArmGrad = ctx.createLinearGradient(16, 12, 98, -28);
  mkArmGrad.addColorStop(0, "#5A4A32");
  mkArmGrad.addColorStop(0.45, "#382E20");
  mkArmGrad.addColorStop(1, "#1D1812");
  ctx.fillStyle = mkArmGrad;
  ctx.beginPath();
  ctx.moveTo(18, 20);
  ctx.bezierCurveTo(48, 6, 74, -10, 96, -24 + maskHover * 0.45);
  ctx.lineTo(106, -9 + maskHover * 0.45);
  ctx.bezierCurveTo(78, 18, 52, 38, 24, 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(20, 17, 13, 0.85)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const armGold = ctx.createLinearGradient(44, 0, 96, -12);
  armGold.addColorStop(0, "#FCE79B");
  armGold.addColorStop(0.5, "#CFA039");
  armGold.addColorStop(1, "#785517");
  ctx.fillStyle = armGold;
  ctx.beginPath();
  ctx.moveTo(42, 8);
  ctx.lineTo(54, 1);
  ctx.lineTo(64, 24);
  ctx.lineTo(51, 31);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#3B280D";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = armGold;
  ctx.beginPath();
  ctx.moveTo(76, -14 + maskHover * 0.4);
  ctx.lineTo(89, -22 + maskHover * 0.4);
  ctx.lineTo(99, -5 + maskHover * 0.4);
  ctx.lineTo(85, 3 + maskHover * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const handX = 102;
  const handY = -18 + maskHover * 0.45;
  ctx.fillStyle = "#251F17";
  ctx.beginPath();
  ctx.ellipse(handX, handY, 12, 9, -0.35, 0, Math.PI * 2);
  ctx.fill();
  for (const [fx, fy] of [
    [11, -14],
    [16, -6],
    [14, 3],
    [4, -17]
  ]) {
    drawTaperedStroke(
      ctx,
      [
        { x: handX + fx * 0.25, y: handY + fy * 0.25 },
        { x: handX + fx * 0.75, y: handY + fy * 0.72 },
        { x: handX + fx * 1.15, y: handY + fy * 1.05 }
      ],
      3.6,
      "#1C1712",
      0.55
    );
  }
  const backManeGrad = ctx.createRadialGradient(4, -24, 14, 2, -2, 108);
  backManeGrad.addColorStop(0, "#E6E3D2");
  backManeGrad.addColorStop(0.56, "#B5B79E");
  backManeGrad.addColorStop(0.88, "#7A7D66");
  backManeGrad.addColorStop(1, "#4C4E3E");
  ctx.fillStyle = backManeGrad;
  ctx.beginPath();
  ctx.moveTo(-40, 52);
  ctx.quadraticCurveTo(-76, 44, -102, 24);
  ctx.quadraticCurveTo(-76, 16, -68, 4);
  ctx.quadraticCurveTo(-98, -6, -104, -28);
  ctx.quadraticCurveTo(-74, -28, -62, -38);
  ctx.quadraticCurveTo(-82, -52, -74, -68);
  ctx.quadraticCurveTo(-48, -66, -34, -76);
  ctx.quadraticCurveTo(2, -92, 34, -76);
  ctx.quadraticCurveTo(64, -74, 86, -60);
  ctx.quadraticCurveTo(68, -46, 64, -36);
  ctx.quadraticCurveTo(96, -26, 102, -4);
  ctx.quadraticCurveTo(76, 2, 68, 12);
  ctx.quadraticCurveTo(92, 24, 90, 42);
  ctx.quadraticCurveTo(62, 36, 48, 48);
  ctx.quadraticCurveTo(38, 66, 24, 72);
  ctx.quadraticCurveTo(18, 56, 10, 54);
  ctx.quadraticCurveTo(0, 74, -14, 74);
  ctx.quadraticCurveTo(-18, 56, -28, 54);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(26, 23, 18, 0.88)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const frontManeGrad = ctx.createLinearGradient(-46, -64, 48, 56);
  frontManeGrad.addColorStop(0, "#FBF9EE");
  frontManeGrad.addColorStop(0.45, "#F0ECDA");
  frontManeGrad.addColorStop(0.8, "#D2D2BC");
  frontManeGrad.addColorStop(1, "#A3A58E");
  ctx.fillStyle = frontManeGrad;
  ctx.beginPath();
  ctx.moveTo(-34, -48);
  ctx.quadraticCurveTo(-68, -32, -88, -10);
  ctx.quadraticCurveTo(-62, -6, -54, 4);
  ctx.quadraticCurveTo(-78, 18, -74, 42);
  ctx.quadraticCurveTo(-48, 30, -34, 36);
  ctx.quadraticCurveTo(-34, 54, -20, 64);
  ctx.quadraticCurveTo(-8, 46, 2, 46);
  ctx.quadraticCurveTo(14, 62, 28, 60);
  ctx.quadraticCurveTo(32, 42, 42, 34);
  ctx.quadraticCurveTo(64, 38, 78, 26);
  ctx.quadraticCurveTo(60, 12, 54, -2);
  ctx.quadraticCurveTo(78, -14, 74, -36);
  ctx.quadraticCurveTo(50, -40, 38, -48);
  ctx.quadraticCurveTo(4, -60, -34, -48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(28, 25, 19, 0.72)";
  ctx.lineWidth = 1.9;
  ctx.stroke();
  for (const tuft of [
    [
      { x: -64, y: -12 },
      { x: -42, y: 2 },
      { x: -24, y: 24 }
    ],
    [
      { x: -46, y: 22 },
      { x: -22, y: 28 },
      { x: -6, y: 46 }
    ],
    [
      { x: 56, y: -6 },
      { x: 36, y: 10 },
      { x: 18, y: 34 }
    ],
    [
      { x: 42, y: 20 },
      { x: 24, y: 28 },
      { x: 12, y: 44 }
    ]
  ]) {
    drawTaperedStroke(ctx, tuft, 3, "rgba(62, 62, 50, 0.52)", 0.58);
  }
  for (const side of [-1, 1]) {
    ctx.save();
    const earBaseX = side * 26;
    const earBaseY = -66;
    const earGrad = ctx.createLinearGradient(earBaseX, earBaseY, earBaseX + side * 52, earBaseY - 26);
    earGrad.addColorStop(0, "#8C7644");
    earGrad.addColorStop(0.55, "#6C5931");
    earGrad.addColorStop(1, "#44371D");
    ctx.fillStyle = earGrad;
    ctx.beginPath();
    ctx.moveTo(earBaseX, earBaseY - 7);
    ctx.quadraticCurveTo(earBaseX + side * 26, earBaseY - 20, earBaseX + side * 54, earBaseY - 28);
    ctx.quadraticCurveTo(earBaseX + side * 34, earBaseY - 2, earBaseX + side * 8, earBaseY + 9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#1B1712";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    const innerEarGrad = ctx.createLinearGradient(earBaseX, earBaseY, earBaseX + side * 40, earBaseY - 18);
    innerEarGrad.addColorStop(0, "#5E3224");
    innerEarGrad.addColorStop(0.55, "#9B5842");
    innerEarGrad.addColorStop(1, "#BE7B60");
    ctx.fillStyle = innerEarGrad;
    ctx.beginPath();
    ctx.moveTo(earBaseX + side * 6, earBaseY - 3);
    ctx.quadraticCurveTo(earBaseX + side * 24, earBaseY - 13, earBaseX + side * 42, earBaseY - 20);
    ctx.quadraticCurveTo(earBaseX + side * 24, earBaseY - 3, earBaseX + side * 8, earBaseY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#E8BE52";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(earBaseX + side * 9, earBaseY + 8, 4.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = "#F7F4E4";
  ctx.beginPath();
  ctx.moveTo(-16, -90);
  ctx.quadraticCurveTo(-30, -106, -38, -122);
  ctx.quadraticCurveTo(-18, -112, -8, -104);
  ctx.quadraticCurveTo(-4, -122, 10, -132);
  ctx.quadraticCurveTo(14, -114, 18, -106);
  ctx.quadraticCurveTo(32, -120, 48, -118);
  ctx.quadraticCurveTo(32, -104, 28, -96);
  ctx.quadraticCurveTo(46, -102, 56, -92);
  ctx.quadraticCurveTo(34, -88, 18, -88);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(28, 24, 18, 0.78)";
  ctx.lineWidth = 1.9;
  ctx.stroke();
  const mkFaceGrad = ctx.createRadialGradient(8, -62, 4, 4, -52, 42);
  mkFaceGrad.addColorStop(0, "#C4AA6A");
  mkFaceGrad.addColorStop(0.45, "#967F47");
  mkFaceGrad.addColorStop(0.82, "#62512B");
  mkFaceGrad.addColorStop(1, "#3A2E17");
  ctx.fillStyle = mkFaceGrad;
  ctx.beginPath();
  ctx.moveTo(4, -90);
  ctx.bezierCurveTo(23, -89, 30, -76, 29, -62);
  ctx.lineTo(34, -50);
  ctx.bezierCurveTo(28, -36, 20, -14, 6, -12);
  ctx.bezierCurveTo(-9, -13, -21, -34, -25, -50);
  ctx.lineTo(-22, -64);
  ctx.bezierCurveTo(-24, -78, -14, -89, 4, -90);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1D170E";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.fillStyle = "rgba(232, 210, 152, 0.34)";
  ctx.beginPath();
  ctx.moveTo(1, -74);
  ctx.lineTo(10, -74);
  ctx.lineTo(13, -51);
  ctx.lineTo(-1, -51);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-14, -51, 8.5, 4.8, -0.35, 0, Math.PI * 2);
  ctx.ellipse(20, -51, 8.5, 4.8, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F5F1E0";
  ctx.beginPath();
  ctx.moveTo(-24, -58);
  ctx.bezierCurveTo(-40, -50, -48, -38, -42, -26);
  ctx.quadraticCurveTo(-30, -28, -26, -18);
  ctx.quadraticCurveTo(-16, -26, -19, -44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(28, 24, 18, 0.72)";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(29, -58);
  ctx.bezierCurveTo(44, -50, 50, -36, 42, -24);
  ctx.quadraticCurveTo(32, -28, 26, -16);
  ctx.quadraticCurveTo(18, -26, 22, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const crownGrad = ctx.createLinearGradient(-30, -98, 34, -74);
  crownGrad.addColorStop(0, "#FBE696");
  crownGrad.addColorStop(0.45, "#D4A43C");
  crownGrad.addColorStop(0.85, "#966D1E");
  crownGrad.addColorStop(1, "#583E0E");
  ctx.fillStyle = crownGrad;
  ctx.beginPath();
  ctx.moveTo(-28, -79);
  ctx.quadraticCurveTo(-12, -88, -10, -88);
  ctx.lineTo(-10, -102);
  ctx.lineTo(17, -102);
  ctx.lineTo(17, -88);
  ctx.quadraticCurveTo(25, -86, 33, -78);
  ctx.lineTo(31, -68);
  ctx.quadraticCurveTo(5, -80, -26, -69);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#241808";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = "#422B0B";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-21, -74);
  ctx.lineTo(-6, -80);
  ctx.lineTo(-6, -96);
  ctx.lineTo(13, -96);
  ctx.lineTo(13, -84);
  ctx.lineTo(3, -84);
  ctx.lineTo(3, -90);
  ctx.moveTo(17, -81);
  ctx.lineTo(27, -75);
  ctx.stroke();
  ctx.fillStyle = "rgba(38, 28, 12, 0.56)";
  ctx.beginPath();
  ctx.ellipse(-6, -61, 10.5, 6.4, 0.16, 0, Math.PI * 2);
  ctx.ellipse(16, -61, 10.5, 6.4, -0.16, 0, Math.PI * 2);
  ctx.fill();
  for (const [ex, dir] of [
    [-6, 1],
    [16, -1]
  ]) {
    drawTaperedStroke(
      ctx,
      [
        { x: ex - 10, y: -67 - dir * 1.8 },
        { x: ex, y: -70.5 },
        { x: ex + 10, y: -66 + dir * 2.2 }
      ],
      3.4,
      "#1F160A",
      0.55
    );
    ctx.fillStyle = "#18110A";
    ctx.beginPath();
    ctx.ellipse(ex, -61.5, 6.2, 3.2, dir * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F5C646";
    ctx.beginPath();
    ctx.ellipse(ex + 0.6, -61.5, 3.8, 2.4, dir * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#171009";
    ctx.beginPath();
    ctx.arc(ex + 0.9, -61.6, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFDF2";
    ctx.beginPath();
    ctx.arc(ex + 1.8, -62.4, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#24180B";
  ctx.beginPath();
  ctx.ellipse(2, -50, 3.8, 2.2, -0.4, 0, Math.PI * 2);
  ctx.ellipse(11, -50, 3.8, 2.2, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(34, 24, 12, 0.65)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-1, -47);
  ctx.quadraticCurveTo(6.5, -45, 14, -47);
  ctx.stroke();
  ctx.fillStyle = "#1D0D0B";
  ctx.beginPath();
  ctx.moveTo(-12, -41);
  ctx.quadraticCurveTo(6, -45, 24, -41);
  ctx.bezierCurveTo(22, -26, 15, -16, 6, -15);
  ctx.bezierCurveTo(-4, -16, -11, -26, -12, -41);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#18110B";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#8F2922";
  ctx.beginPath();
  ctx.ellipse(6, -24, 9.5, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#B84438";
  ctx.beginPath();
  ctx.ellipse(6, -22, 6.2, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F8F2E2";
  ctx.beginPath();
  ctx.moveTo(-9, -41);
  ctx.lineTo(-5.5, -33.5);
  ctx.lineTo(-2.5, -39.5);
  ctx.lineTo(14.5, -39.5);
  ctx.lineTo(17.5, -33.5);
  ctx.lineTo(21, -41);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-5, -20);
  ctx.lineTo(-3, -26.5);
  ctx.lineTo(-0.5, -19.5);
  ctx.moveTo(12.5, -19.5);
  ctx.lineTo(15, -26.5);
  ctx.lineTo(17, -20);
  ctx.fill();
  const mkMaskBounce = ctx.createRadialGradient(40, -52, 4, 22, -54, 48);
  mkMaskBounce.addColorStop(0, "rgba(255, 242, 186, 0.36)");
  mkMaskBounce.addColorStop(1, "rgba(255, 242, 186, 0)");
  ctx.fillStyle = mkMaskBounce;
  ctx.beginPath();
  ctx.arc(22, -54, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(w * 0.755, h * 0.71 + Math.cos(time * 1.6) * h * 5e-3);
  const es = h * 4e-3;
  ctx.scale(es, es);
  const empRobeGrad = ctx.createLinearGradient(-64, -38, 66, 98);
  empRobeGrad.addColorStop(0, "#FAF4E6");
  empRobeGrad.addColorStop(0.45, "#E4D8BE");
  empRobeGrad.addColorStop(0.8, "#B8A88A");
  empRobeGrad.addColorStop(1, "#7D6F59");
  ctx.fillStyle = empRobeGrad;
  ctx.beginPath();
  ctx.moveTo(-64, 96);
  ctx.bezierCurveTo(-62, 28, -54, -22, -34, -48);
  ctx.lineTo(48, -46);
  ctx.bezierCurveTo(70, -8, 74, 42, 70, 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(46, 38, 28, 0.25)";
  ctx.beginPath();
  ctx.moveTo(-22, -34);
  ctx.quadraticCurveTo(4, 18, 28, 96);
  ctx.lineTo(70, 96);
  ctx.quadraticCurveTo(58, 12, 42, -36);
  ctx.closePath();
  ctx.fill();
  const lapelGrad = ctx.createLinearGradient(-34, -46, 20, 48);
  lapelGrad.addColorStop(0, "#2B2622");
  lapelGrad.addColorStop(1, "#141210");
  ctx.fillStyle = lapelGrad;
  ctx.beginPath();
  ctx.moveTo(-36, -44);
  ctx.lineTo(-16, -48);
  ctx.lineTo(18, 42);
  ctx.lineTo(-6, 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#D5AC52";
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-30, -40);
  ctx.lineTo(12, 44);
  ctx.stroke();
  const empMantle = ctx.createLinearGradient(-56, -62, 54, -28);
  empMantle.addColorStop(0, "#3D362F");
  empMantle.addColorStop(0.55, "#1D1A17");
  empMantle.addColorStop(1, "#100E0C");
  ctx.fillStyle = empMantle;
  ctx.beginPath();
  ctx.moveTo(-56, -42);
  ctx.bezierCurveTo(-36, -68, 38, -68, 56, -40);
  ctx.quadraticCurveTo(0, -24, -56, -42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#141210";
  ctx.beginPath();
  ctx.moveTo(-36, -64);
  ctx.lineTo(-44, -74);
  ctx.lineTo(-37, -86);
  ctx.lineTo(-40, -98);
  ctx.lineTo(-34, -108);
  ctx.lineTo(-22, -116);
  ctx.lineTo(-15, -110);
  ctx.quadraticCurveTo(-2, -119, 13, -112);
  ctx.lineTo(22, -116);
  ctx.lineTo(31, -108);
  ctx.lineTo(35, -96);
  ctx.lineTo(54, -90 + sway * 4);
  ctx.lineTo(42, -82 + sway * 3);
  ctx.lineTo(60, -76 + sway * 5);
  ctx.lineTo(40, -68);
  ctx.lineTo(34, -50);
  ctx.lineTo(-34, -50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#151311";
  ctx.beginPath();
  ctx.ellipse(-1, -122, 8.5, 6.8, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#D8AE4A";
  ctx.fillRect(-9, -119, 16, 3.6);
  drawTaperedStroke(
    ctx,
    [
      { x: 5, y: -122 },
      { x: 18, y: -126 + sway * 2 },
      { x: 28, y: -120 + sway * 4 }
    ],
    4.2,
    "#141210",
    0.55
  );
  const empHeadGrad = ctx.createRadialGradient(-12, -88, 6, -2, -78, 42);
  empHeadGrad.addColorStop(0, "#FAF7EC");
  empHeadGrad.addColorStop(0.54, "#EAE3D0");
  empHeadGrad.addColorStop(0.84, "#C6BDA8");
  empHeadGrad.addColorStop(1, "#928873");
  ctx.fillStyle = empHeadGrad;
  ctx.beginPath();
  ctx.moveTo(-4, -110);
  ctx.bezierCurveTo(18, -109, 30, -96, 30, -78);
  ctx.lineTo(35, -70);
  ctx.lineTo(29, -62);
  ctx.bezierCurveTo(25, -51, 14, -44, -3, -42);
  ctx.bezierCurveTo(-18, -44, -29, -51, -33, -63);
  ctx.lineTo(-37, -71);
  ctx.lineTo(-31, -80);
  ctx.bezierCurveTo(-30, -98, -20, -110, -4, -110);
  ctx.closePath();
  ctx.fill();
  const empMaskBounce = ctx.createRadialGradient(-32, -76, 4, -20, -76, 42);
  empMaskBounce.addColorStop(0, "rgba(255, 240, 180, 0.36)");
  empMaskBounce.addColorStop(1, "rgba(255, 240, 180, 0)");
  ctx.fillStyle = empMaskBounce;
  ctx.fill();
  ctx.strokeStyle = "rgba(20, 18, 15, 0.88)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  for (const [px, py, side] of [
    [-17, -81, -1],
    [8, -81, 1]
  ]) {
    ctx.fillStyle = "#151311";
    ctx.beginPath();
    ctx.moveTo(px - side * 5, py - 10);
    ctx.quadraticCurveTo(px + side * 4, py - 10, px + side * 11, py + 4);
    ctx.quadraticCurveTo(px + side * 10, py + 13, px + side * 2, py + 11);
    ctx.quadraticCurveTo(px - side * 6, py + 6, px - side * 8, py - 4);
    ctx.closePath();
    ctx.fill();
    const ex = px - side * 2.2;
    const ey = py - 3.6;
    ctx.fillStyle = "#EDE4CE";
    ctx.beginPath();
    ctx.moveTo(ex - 3.1, ey + 0.1);
    ctx.quadraticCurveTo(ex, ey - 1.5, ex + 3.1, ey + 0.1);
    ctx.quadraticCurveTo(ex, ey + 1.9, ex - 3.1, ey + 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#73532B";
    ctx.beginPath();
    ctx.arc(ex - side * 0.3, ey + 0.15, 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#14100C";
    ctx.beginPath();
    ctx.arc(ex - side * 0.3, ey + 0.15, 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#110F0D";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ex - 3.6, ey - 0.3 + side * 0.4);
    ctx.quadraticCurveTo(ex, ey - 1.4, ex + 3.6, ey - 0.3 - side * 0.4);
    ctx.stroke();
  }
  ctx.fillStyle = "#161412";
  ctx.beginPath();
  ctx.moveTo(-11, -67);
  ctx.quadraticCurveTo(-5, -70, 1, -67);
  ctx.lineTo(-2, -62);
  ctx.quadraticCurveTo(-5, -60, -8, -62);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#181512";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-5, -61);
  ctx.lineTo(-5, -56);
  ctx.moveTo(-13, -54);
  ctx.quadraticCurveTo(-5, -57, 3, -54);
  ctx.stroke();
  ctx.fillStyle = "#141210";
  ctx.beginPath();
  ctx.moveTo(-12, -49);
  ctx.quadraticCurveTo(-5, -51, 2, -49);
  ctx.bezierCurveTo(3, -34, 1, -18, -4, -6);
  ctx.bezierCurveTo(-10, -18, -13, -34, -12, -49);
  ctx.closePath();
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: -7, y: -46 },
      { x: -6, y: -30 },
      { x: -4.5, y: -14 }
    ],
    2,
    "rgba(220, 212, 190, 0.34)",
    0.6
  );
  ctx.restore();
  ctx.save();
  const mx = w * 0.495;
  const my = h * 0.48 + maskHover;
  const r = h * 0.145;
  for (let k = 0; k < 2; k += 1) {
    const auraPts = [];
    for (let i = 0; i <= 26; i += 1) {
      const u = i / 26;
      const a = u * Math.PI * 2.1 + time * 1.15 + k * Math.PI;
      const rad = r * (1.28 + Math.sin(u * Math.PI) * 0.36);
      auraPts.push({
        x: mx + Math.cos(a) * rad * 1.12,
        y: my + Math.sin(a) * rad * 0.88
      });
    }
    drawTaperedStroke(
      ctx,
      auraPts,
      k === 0 ? w * 7e-3 : w * 55e-4,
      k === 0 ? "rgba(26, 23, 20, 0.48)" : "rgba(54, 152, 118, 0.38)",
      0.7
    );
  }
  const maskGrad = ctx.createLinearGradient(mx - r, my - r, mx + r, my + r);
  maskGrad.addColorStop(0, "#F5DF9F");
  maskGrad.addColorStop(0.4, "#CCA152");
  maskGrad.addColorStop(0.78, "#876228");
  maskGrad.addColorStop(1, "#4C3514");
  ctx.fillStyle = maskGrad;
  ctx.beginPath();
  ctx.moveTo(mx, my - r * 1.16);
  ctx.bezierCurveTo(mx + r * 0.84, my - r * 1.04, mx + r * 0.96, my - r * 0.25, mx + r * 0.78, my + r * 0.28);
  ctx.bezierCurveTo(mx + r * 0.66, my + r * 0.76, mx + r * 0.36, my + r * 1.12, mx, my + r * 1.18);
  ctx.bezierCurveTo(mx - r * 0.36, my + r * 1.12, mx - r * 0.66, my + r * 0.76, mx - r * 0.78, my + r * 0.28);
  ctx.bezierCurveTo(mx - r * 0.96, my - r * 0.25, mx - r * 0.84, my - r * 1.04, mx, my - r * 1.16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(42, 28, 12, 0.28)";
  ctx.beginPath();
  ctx.moveTo(mx, my - r * 1.16);
  ctx.bezierCurveTo(mx + r * 0.84, my - r * 1.04, mx + r * 0.96, my - r * 0.25, mx + r * 0.78, my + r * 0.28);
  ctx.bezierCurveTo(mx + r * 0.66, my + r * 0.76, mx + r * 0.36, my + r * 1.12, mx, my + r * 1.18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#251C10";
  ctx.lineWidth = Math.max(2, w * 28e-4);
  ctx.stroke();
  ctx.strokeStyle = "rgba(62, 42, 16, 0.32)";
  ctx.lineWidth = 1.2;
  for (let gx = -3; gx <= 3; gx += 1) {
    ctx.beginPath();
    ctx.moveTo(mx + gx * r * 0.2, my - r * 0.94);
    ctx.lineTo(mx + gx * r * 0.17, my + r * 0.9);
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#15120E";
    ctx.beginPath();
    ctx.moveTo(mx + side * r * 0.14, my - r * 0.12);
    ctx.quadraticCurveTo(mx + side * r * 0.44, my - r * 0.34, mx + side * r * 0.66, my - r * 0.1);
    ctx.quadraticCurveTo(mx + side * r * 0.42, my + r * 0.06, mx + side * r * 0.14, my - r * 0.12);
    ctx.closePath();
    ctx.fill();
    drawTaperedStroke(
      ctx,
      [
        { x: mx + side * r * 0.1, y: my - r * 0.4 },
        { x: mx + side * r * 0.44, y: my - r * 0.66 },
        { x: mx + side * r * 0.68, y: my - r * 0.34 }
      ],
      r * 0.055,
      "#A82E22",
      0.55
    );
  }
  ctx.fillStyle = "#2BA880";
  ctx.beginPath();
  ctx.arc(mx, my - r * 0.68, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1E160E";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  drawTaperedStroke(
    ctx,
    [
      { x: mx - r * 0.36, y: my + r * 0.48 },
      { x: mx, y: my + r * 0.36 },
      { x: mx + r * 0.36, y: my + r * 0.48 }
    ],
    r * 0.06,
    "#20170E",
    0.55
  );
  ctx.restore();
  const groundFade = ctx.createLinearGradient(0, h * 0.76, 0, h);
  groundFade.addColorStop(0, "rgba(0,0,0,0)");
  groundFade.addColorStop(1, `${palette.inkDark}82`);
  ctx.fillStyle = groundFade;
  ctx.fillRect(0, h * 0.76, w, h * 0.24);
  ctx.restore();
}
function drawEyeOfFaith(ctx, w, h, palette, time) {
  ctx.save();
  const cx = w * 0.5;
  const cy = h * 0.48;
  const breath = Math.sin(time * 1.4) * 0.014;
  const windBend = Math.sin(time * 2.4) * 0.24 + Math.cos(time * 1.2) * 0.11;
  const furBg = ctx.createRadialGradient(cx, cy, w * 0.14, cx, cy, w * 0.64);
  furBg.addColorStop(0, "#2F2921");
  furBg.addColorStop(0.55, "#191613");
  furBg.addColorStop(1, "#0C0B0A");
  ctx.fillStyle = furBg;
  ctx.fillRect(0, 0, w, h);
  for (const [fx, fy, rx, ry] of [
    [w * 0.06, h * 0.14, w * 0.16, h * 0.2],
    [w * 0.94, h * 0.86, w * 0.18, h * 0.22]
  ]) {
    const cornerFur = ctx.createRadialGradient(fx, fy, 4, fx, fy, rx);
    cornerFur.addColorStop(0, "rgba(232, 222, 200, 0.36)");
    cornerFur.addColorStop(1, "rgba(232, 222, 200, 0)");
    ctx.fillStyle = cornerFur;
    ctx.beginPath();
    ctx.ellipse(fx, fy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 40; i += 1) {
    const ang = i / 40 * Math.PI * 2;
    const r1 = w * 0.21;
    const r2 = w * (0.37 + i % 4 * 0.045);
    const pts = [
      { x: cx + Math.cos(ang) * r1, y: cy + Math.sin(ang) * r1 * 0.72 },
      {
        x: cx + Math.cos(ang + 0.05) * ((r1 + r2) * 0.5),
        y: cy + Math.sin(ang + 0.05) * ((r1 + r2) * 0.5) * 0.74
      },
      { x: cx + Math.cos(ang + 0.09) * r2, y: cy + Math.sin(ang + 0.09) * r2 * 0.78 }
    ];
    drawTaperedStroke(
      ctx,
      pts,
      w * 75e-4,
      i % 3 === 0 ? "rgba(66, 58, 46, 0.42)" : "rgba(10, 9, 8, 0.56)",
      0.6
    );
  }
  const eyeW = w * (0.275 + breath * 0.35);
  const eyeH = h * (0.3 + breath * 0.35);
  const traceEyePath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - eyeW, cy + h * 0.015);
    ctx.bezierCurveTo(cx - eyeW * 0.45, cy - eyeH * 1.12, cx + eyeW * 0.52, cy - eyeH * 1.05, cx + eyeW, cy - h * 0.01);
    ctx.bezierCurveTo(cx + eyeW * 0.48, cy + eyeH * 1.02, cx - eyeW * 0.45, cy + eyeH * 1.06, cx - eyeW, cy + h * 0.015);
    ctx.closePath();
  };
  ctx.save();
  traceEyePath();
  ctx.strokeStyle = "rgba(182, 162, 126, 0.34)";
  ctx.lineWidth = w * 0.018;
  ctx.stroke();
  ctx.restore();
  ctx.save();
  traceEyePath();
  ctx.clip();
  const scleraGrad = ctx.createRadialGradient(cx + w * 0.03, cy - h * 0.04, w * 0.02, cx, cy, eyeW * 1.05);
  scleraGrad.addColorStop(0, "#FCF8EE");
  scleraGrad.addColorStop(0.55, "#E4D8BE");
  scleraGrad.addColorStop(0.85, "#B2A184");
  scleraGrad.addColorStop(1, "#584D3E");
  ctx.fillStyle = scleraGrad;
  ctx.fillRect(cx - eyeW, cy - eyeH, eyeW * 2, eyeH * 2);
  const irisR = h * 0.258;
  const irisGrad = ctx.createRadialGradient(cx - irisR * 0.12, cy - irisR * 0.1, irisR * 0.08, cx, cy, irisR);
  irisGrad.addColorStop(0, "#D4B46F");
  irisGrad.addColorStop(0.45, "#96804E");
  irisGrad.addColorStop(0.78, "#4F4930");
  irisGrad.addColorStop(1, "#1C1B15");
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(246, 224, 152, 0.28)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 32; i += 1) {
    const a = i / 32 * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * irisR * 0.42, cy + Math.sin(a) * irisR * 0.42);
    ctx.lineTo(cx + Math.cos(a) * irisR * 0.92, cy + Math.sin(a) * irisR * 0.92);
    ctx.stroke();
  }
  const pupilR = irisR * 0.56;
  const pupilGrad = ctx.createRadialGradient(cx, cy, pupilR * 0.1, cx, cy, pupilR);
  pupilGrad.addColorStop(0, "#2B251B");
  pupilGrad.addColorStop(0.75, "#14120F");
  pupilGrad.addColorStop(1, "#090807");
  ctx.fillStyle = pupilGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, pupilR, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, irisR * 0.9, 0, Math.PI * 2);
  ctx.clip();
  const reflSky = ctx.createLinearGradient(cx, cy - irisR, cx, cy + irisR * 0.7);
  reflSky.addColorStop(0, "rgba(250, 240, 212, 0.6)");
  reflSky.addColorStop(0.65, "rgba(214, 194, 150, 0.34)");
  reflSky.addColorStop(1, "rgba(66, 56, 40, 0.15)");
  ctx.fillStyle = reflSky;
  ctx.fillRect(cx - irisR, cy - irisR, irisR * 2, irisR * 2);
  ctx.fillStyle = "rgba(32, 28, 22, 0.72)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + irisR * 0.78, irisR * 1.15, irisR * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  const reedConfigs = [
    { x: -0.44, h: 0.62, curl: 1 },
    { x: -0.24, h: 0.88, curl: -1 },
    { x: -0.02, h: 0.98, curl: 1 },
    { x: 0.18, h: 0.84, curl: -1 },
    { x: 0.4, h: 0.66, curl: 1 }
  ];
  for (const rc of reedConfigs) {
    const bx = cx + rc.x * irisR;
    const by = cy + irisR * 0.56;
    const topX = bx + windBend * irisR * 0.55 + rc.curl * irisR * 0.12;
    const topY = by - rc.h * irisR * 0.98;
    drawTaperedStroke(
      ctx,
      [
        { x: bx, y: by },
        { x: (bx + topX) * 0.5 + windBend * irisR * 0.18, y: (by + topY) * 0.5 },
        { x: topX, y: topY }
      ],
      irisR * 0.044,
      "rgba(22, 24, 16, 0.86)",
      0.55
    );
    ctx.strokeStyle = "rgba(110, 168, 88, 0.68)";
    ctx.lineWidth = Math.max(1.5, irisR * 0.025);
    ctx.beginPath();
    ctx.arc(topX + rc.curl * irisR * 0.05, topY + irisR * 0.04, irisR * 0.08, 0, Math.PI * 1.45);
    ctx.stroke();
  }
  ctx.restore();
  const lidShadow = ctx.createLinearGradient(0, cy - eyeH, 0, cy - eyeH * 0.18);
  lidShadow.addColorStop(0, "rgba(10, 9, 8, 0.86)");
  lidShadow.addColorStop(0.55, "rgba(12, 10, 9, 0.36)");
  lidShadow.addColorStop(1, "rgba(12, 10, 9, 0)");
  ctx.fillStyle = lidShadow;
  ctx.fillRect(cx - eyeW, cy - eyeH, eyeW * 2, eyeH);
  ctx.fillStyle = "rgba(255, 253, 244, 0.92)";
  ctx.beginPath();
  ctx.ellipse(cx + irisR * 0.36, cy - irisR * 0.28, irisR * 0.19, irisR * 0.11, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 248, 224, 0.68)";
  ctx.beginPath();
  ctx.arc(cx + irisR * 0.18, cy - irisR * 0.44, irisR * 0.055, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  traceEyePath();
  ctx.strokeStyle = "#100E0D";
  ctx.lineWidth = Math.max(4, w * 8e-3);
  ctx.stroke();
  drawTaperedStroke(
    ctx,
    [
      { x: cx - eyeW * 0.85, y: cy - eyeH * 0.62 },
      { x: cx, y: cy - eyeH * 1.12 },
      { x: cx + eyeW * 0.92, y: cy - eyeH * 0.55 }
    ],
    w * 7e-3,
    palette.inkDark,
    0.55
  );
  ctx.restore();
}
function drawKrasarangStumble(ctx, w, h, palette, time) {
  ctx.save();
  const sway = Math.sin(time * 1.35);
  const backTrunks = [
    { x: 0.14, w: 0.055, alpha: 0.22 },
    { x: 0.32, w: 0.038, alpha: 0.18 },
    { x: 0.66, w: 0.044, alpha: 0.2 },
    { x: 0.83, w: 0.062, alpha: 0.26 }
  ];
  for (const tr of backTrunks) {
    ctx.save();
    ctx.globalAlpha = tr.alpha;
    ctx.fillStyle = palette.mountainMid;
    ctx.beginPath();
    ctx.moveTo(tr.x * w - tr.w * w * 0.7, h * 0.66);
    ctx.quadraticCurveTo(tr.x * w - tr.w * w * 0.35, h * 0.35, tr.x * w - tr.w * w * 0.3, -h * 0.05);
    ctx.lineTo(tr.x * w + tr.w * w * 0.3, -h * 0.05);
    ctx.quadraticCurveTo(tr.x * w + tr.w * w * 0.35, h * 0.35, tr.x * w + tr.w * w * 0.8, h * 0.66);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  for (let v = 0; v < 9; v += 1) {
    const vx = w * (0.28 + v * 0.042);
    const vLen = h * (0.28 + v % 3 * 0.11);
    const pts = [
      { x: vx, y: -h * 0.04 },
      { x: vx + sway * w * 0.012 + (v % 2 === 0 ? 8 : -8), y: vLen * 0.5 },
      { x: vx + sway * w * 0.02, y: vLen }
    ];
    drawTaperedStroke(ctx, pts, w * 32e-4, "rgba(62, 58, 42, 0.42)", 0.45);
  }
  const waterY = h * 0.64;
  const waterGrad = ctx.createLinearGradient(0, waterY, 0, h);
  waterGrad.addColorStop(0, "#B5A684");
  waterGrad.addColorStop(0.28, "#85785B");
  waterGrad.addColorStop(0.68, "#4E4634");
  waterGrad.addColorStop(1, "#1E1B14");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, waterY, w, h - waterY);
  const horizonGlow = ctx.createLinearGradient(0, waterY - h * 0.08, 0, waterY + h * 0.1);
  horizonGlow.addColorStop(0, "rgba(235, 224, 196, 0)");
  horizonGlow.addColorStop(0.5, "rgba(238, 228, 200, 0.52)");
  horizonGlow.addColorStop(1, "rgba(235, 224, 196, 0)");
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, waterY - h * 0.08, w, h * 0.18);
  const ex = w * 0.44;
  const ey = h * 0.675 + Math.sin(time * 2.6) * h * 4e-3;
  const es = w * 105e-5;
  for (let r = 0; r < 3; r += 1) {
    const phase = (time * 0.55 + r * 0.33) % 1;
    ctx.strokeStyle = `rgba(244, 236, 212, ${(1 - phase) * 0.48})`;
    ctx.lineWidth = Math.max(1.2, w * 18e-4);
    ctx.beginPath();
    ctx.ellipse(ex, ey + h * 0.015, w * (0.03 + phase * 0.1), h * (8e-3 + phase * 0.022), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(ex, ey);
  ctx.scale(es, es);
  ctx.save();
  ctx.scale(1, -0.52);
  ctx.globalAlpha = 0.3;
  const wadeRef = ctx.createRadialGradient(0, -24, 4, 0, -20, 32);
  wadeRef.addColorStop(0, "#181612");
  wadeRef.addColorStop(1, "rgba(24, 22, 18, 0)");
  ctx.fillStyle = wadeRef;
  ctx.beginPath();
  ctx.ellipse(0, -18, 28, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const wetCloak = ctx.createLinearGradient(-32, -34, 24, 10);
  wetCloak.addColorStop(0, "#2B2620");
  wetCloak.addColorStop(0.6, "#171411");
  wetCloak.addColorStop(1, "rgba(18, 16, 13, 0.35)");
  ctx.fillStyle = wetCloak;
  ctx.beginPath();
  ctx.moveTo(-30, 8);
  ctx.bezierCurveTo(-28, -18, -14, -34, 0, -35);
  ctx.lineTo(18, -30);
  ctx.quadraticCurveTo(26, -12, 22, 8);
  ctx.closePath();
  ctx.fill();
  const wadeRobe = ctx.createLinearGradient(-16, -30, 18, 6);
  wadeRobe.addColorStop(0, "#F7EEDB");
  wadeRobe.addColorStop(0.6, "#D6C7A8");
  wadeRobe.addColorStop(1, "#7A6E58");
  ctx.fillStyle = wadeRobe;
  ctx.beginPath();
  ctx.moveTo(-16, 6);
  ctx.quadraticCurveTo(-15, -20, 0, -29);
  ctx.lineTo(15, -24);
  ctx.quadraticCurveTo(18, -8, 14, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1D1916";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-7, -26);
  ctx.lineTo(8, -6);
  ctx.moveTo(11, -24);
  ctx.lineTo(2, -12);
  ctx.stroke();
  ctx.fillStyle = "#CFA23E";
  ctx.fillRect(-13, -6, 26, 4.2);
  ctx.fillStyle = "#191613";
  ctx.beginPath();
  ctx.ellipse(2, -26, 18, 8, 0.1, 0, Math.PI * 2);
  ctx.fill();
  const armWave = Math.sin(time * 3.5) * 3;
  drawTaperedStroke(
    ctx,
    [
      { x: 10, y: -24 },
      { x: 22, y: -32 + armWave * 0.5 },
      { x: 31, y: -44 + armWave }
    ],
    6.4,
    "#191613",
    0.35
  );
  ctx.strokeStyle = "#E6BD56";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(24, -36 + armWave * 0.7);
  ctx.lineTo(29, -40 + armWave * 0.85);
  ctx.stroke();
  ctx.fillStyle = "#181513";
  ctx.beginPath();
  ctx.arc(-5, -45, 4.4, 0, Math.PI * 2);
  ctx.arc(12, -45, 4.4, 0, Math.PI * 2);
  ctx.arc(3.5, -50, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#E0B548";
  ctx.fillRect(0, -48, 7, 2.2);
  drawTaperedStroke(
    ctx,
    [
      { x: 1, y: -49 },
      { x: -12, y: -48 + armWave * 0.4 },
      { x: -24, y: -42 + armWave * 0.8 }
    ],
    2.4,
    "rgba(22, 19, 16, 0.85)",
    0.6
  );
  const miniHeadGrad = ctx.createRadialGradient(2, -40, 2, 4, -37, 13);
  miniHeadGrad.addColorStop(0, "#FFFBF0");
  miniHeadGrad.addColorStop(0.7, "#E6DAC0");
  miniHeadGrad.addColorStop(1, "#9E8F76");
  ctx.fillStyle = miniHeadGrad;
  ctx.beginPath();
  ctx.moveTo(4, -48);
  ctx.bezierCurveTo(13, -47, 16, -40, 14, -34);
  ctx.lineTo(17, -31);
  ctx.quadraticCurveTo(11, -26, 4, -26);
  ctx.quadraticCurveTo(-5, -26, -9, -31);
  ctx.lineTo(-6, -35);
  ctx.bezierCurveTo(-8, -42, -4, -48, 4, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#181513";
  ctx.beginPath();
  ctx.ellipse(1.2, -37.5, 3.2, 2.2, 0.2, 0, Math.PI * 2);
  ctx.ellipse(9.2, -37.2, 3, 2.1, -0.2, 0, Math.PI * 2);
  ctx.ellipse(5.4, -33.2, 2.1, 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(3, -30);
  ctx.lineTo(7, -30);
  ctx.lineTo(5, -23);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(246, 238, 214, 0.56)";
  for (const [dx, dy, dr] of [[-18, 4, 2.4], [-6, 7, 3], [10, 6, 2.6], [22, 3, 2]]) {
    ctx.beginPath();
    ctx.ellipse(dx, dy + Math.sin(time * 4 + dx) * 1.2, dr * 1.6, dr * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  const bankGrad = ctx.createLinearGradient(0, h * 0.56, 0, h);
  bankGrad.addColorStop(0, "#3D3928");
  bankGrad.addColorStop(0.55, "#222017");
  bankGrad.addColorStop(1, "#100F0C");
  ctx.fillStyle = bankGrad;
  ctx.beginPath();
  ctx.moveTo(-w * 0.04, h * 1.04);
  ctx.lineTo(-w * 0.04, h * 0.58);
  ctx.bezierCurveTo(w * 0.12, h * 0.62, w * 0.22, h * 0.78, w * 0.32, h * 1.04);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 1.04, h * 1.04);
  ctx.lineTo(w * 1.04, h * 0.36);
  ctx.bezierCurveTo(w * 0.9, h * 0.44, w * 0.84, h * 0.68, w * 0.7, h * 1.04);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(130, 152, 74, 0.38)";
  ctx.lineWidth = Math.max(2, w * 3e-3);
  ctx.beginPath();
  ctx.moveTo(w * 0.02, h * 0.66);
  ctx.quadraticCurveTo(w * 0.12, h * 0.72, w * 0.22, h * 0.88);
  ctx.moveTo(w * 0.96, h * 0.48);
  ctx.quadraticCurveTo(w * 0.86, h * 0.62, w * 0.78, h * 0.86);
  ctx.stroke();
  ctx.restore();
}
function drawCraneCloseup(ctx, w, h, palette, time) {
  ctx.save();
  const hoverY = Math.sin(time * 1.6) * h * 0.011;
  const featherWave = Math.sin(time * 2.8);
  const halo = ctx.createRadialGradient(w * 0.52, h * 0.42, w * 0.03, w * 0.52, h * 0.42, w * 0.46);
  halo.addColorStop(0, "rgba(255, 246, 218, 0.72)");
  halo.addColorStop(0.55, "rgba(222, 206, 168, 0.24)");
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);
  ctx.translate(0, hoverY);
  for (let i = 0; i < 3; i += 1) {
    const pts = [
      { x: w * 0.68, y: h * (0.42 + i * 0.08) },
      { x: w * 0.84, y: h * (0.6 + i * 0.07) + featherWave * h * 0.014 },
      { x: w * 0.98, y: h * (0.84 + i * 0.06) }
    ];
    drawTaperedStroke(
      ctx,
      pts,
      w * (0.018 - i * 4e-3),
      i === 0 ? "rgba(148, 44, 34, 0.34)" : "rgba(92, 62, 52, 0.24)",
      0.6
    );
  }
  const neckGrad = ctx.createLinearGradient(w * 0.56, h * 0.24, w * 0.94, h * 0.94);
  neckGrad.addColorStop(0, "#D8D2C6");
  neckGrad.addColorStop(0.35, "#928D84");
  neckGrad.addColorStop(0.75, "#54504B");
  neckGrad.addColorStop(1, "#2B2825");
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.56, h * 0.34);
  ctx.bezierCurveTo(w * 0.72, h * 0.3, w * 0.88, h * 0.4, w * 1.04, h * 0.6);
  ctx.lineTo(w * 1.04, h * 0.96);
  ctx.bezierCurveTo(w * 0.86, h * 0.72, w * 0.74, h * 0.56, w * 0.52, h * 0.54);
  ctx.closePath();
  ctx.fill();
  for (let f = 0; f < 7; f += 1) {
    const fx = w * (0.55 + f * 0.062);
    const fy = h * (0.42 + f * 0.056);
    drawTaperedStroke(
      ctx,
      [
        { x: fx - w * 0.04, y: fy - h * 0.022 },
        { x: fx + w * 0.032, y: fy + h * 0.024 },
        { x: fx + w * 0.095, y: fy + h * 0.088 }
      ],
      w * (75e-4 - f % 2 * 2e-3),
      f % 2 === 0 ? "rgba(255, 250, 234, 0.42)" : "rgba(38, 34, 31, 0.3)",
      0.62
    );
  }
  const crestConfigs = [
    { dy: -0.2, len: 0.37, width: 0.021, color: "#A8261E" },
    { dy: -0.15, len: 0.42, width: 0.017, color: "#D43A28" },
    { dy: -0.09, len: 0.36, width: 0.014, color: "#8E1E18" },
    { dy: -0.04, len: 0.32, width: 0.011, color: "#E85E36" },
    { dy: -0.17, len: 0.38, width: 65e-4, color: "rgba(252, 202, 92, 0.78)" },
    { dy: -0.07, len: 0.34, width: 55e-4, color: "rgba(252, 184, 78, 0.66)" }
  ];
  for (let c = 0; c < crestConfigs.length; c += 1) {
    const cr = crestConfigs[c];
    const pts = [
      { x: w * 0.44, y: h * 0.34 },
      { x: w * (0.58 + c % 4 * 0.02), y: h * (0.26 + cr.dy * 0.45) + featherWave * h * 8e-3 },
      { x: w * (0.44 + cr.len), y: h * (0.24 + cr.dy) + featherWave * h * 0.016 }
    ];
    drawTaperedStroke(ctx, pts, w * cr.width, cr.color, 0.56);
  }
  const headGrad = ctx.createLinearGradient(w * 0.34, h * 0.24, w * 0.68, h * 0.56);
  headGrad.addColorStop(0, "#F2ECE0");
  headGrad.addColorStop(0.42, "#B2ABA0");
  headGrad.addColorStop(0.84, "#666059");
  headGrad.addColorStop(1, "#34302C");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.32, h * 0.46);
  ctx.bezierCurveTo(w * 0.4, h * 0.26, w * 0.56, h * 0.22, w * 0.72, h * 0.34);
  ctx.bezierCurveTo(w * 0.68, h * 0.5, w * 0.54, h * 0.56, w * 0.34, h * 0.54);
  ctx.closePath();
  ctx.fill();
  const capGrad = ctx.createLinearGradient(w * 0.34, h * 0.28, w * 0.74, h * 0.36);
  capGrad.addColorStop(0, "#DE3E28");
  capGrad.addColorStop(0.55, "#A6241B");
  capGrad.addColorStop(1, "#6E1611");
  ctx.fillStyle = capGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.36, h * 0.4);
  ctx.bezierCurveTo(w * 0.44, h * 0.25, w * 0.6, h * 0.22, w * 0.78, h * 0.32);
  ctx.quadraticCurveTo(w * 0.62, h * 0.37, w * 0.44, h * 0.42);
  ctx.closePath();
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: w * 0.32, y: h * 0.52 },
      { x: w * 0.52, y: h * 0.51 },
      { x: w * 0.74, y: h * 0.42 }
    ],
    w * 0.015,
    "rgba(22, 19, 17, 0.9)",
    0.55
  );
  const beakGrad = ctx.createLinearGradient(w * 0.4, h * 0.42, w * 0.06, h * 0.84);
  beakGrad.addColorStop(0, "#36322E");
  beakGrad.addColorStop(0.5, "#1A1716");
  beakGrad.addColorStop(0.75, "#781D16");
  beakGrad.addColorStop(1, "#C83224");
  ctx.fillStyle = beakGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.41, h * 0.38);
  ctx.quadraticCurveTo(w * 0.22, h * 0.56, w * 0.055, h * 0.835);
  ctx.quadraticCurveTo(w * 0.25, h * 0.67, w * 0.43, h * 0.53);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 244, 218, 0.56)";
  ctx.lineWidth = Math.max(2, w * 26e-4);
  ctx.beginPath();
  ctx.moveTo(w * 0.39, h * 0.4);
  ctx.quadraticCurveTo(w * 0.23, h * 0.56, w * 0.09, h * 0.78);
  ctx.stroke();
  ctx.strokeStyle = "rgba(12, 10, 9, 0.88)";
  ctx.lineWidth = Math.max(1.6, w * 22e-4);
  ctx.beginPath();
  ctx.moveTo(w * 0.41, h * 0.47);
  ctx.quadraticCurveTo(w * 0.24, h * 0.62, w * 0.075, h * 0.82);
  ctx.stroke();
  ctx.fillStyle = "rgba(12, 10, 9, 0.82)";
  ctx.beginPath();
  ctx.ellipse(w * 0.32, h * 0.51, w * 0.011, h * 45e-4, -0.58, 0, Math.PI * 2);
  ctx.fill();
  const eyeX = w * 0.47;
  const eyeY = h * 0.4;
  const eyeR = w * 0.022;
  const eyeGlow = ctx.createRadialGradient(eyeX, eyeY, eyeR * 0.2, eyeX, eyeY, eyeR * 2.8);
  eyeGlow.addColorStop(0, "rgba(255, 232, 152, 0.6)");
  eyeGlow.addColorStop(1, "rgba(255, 200, 100, 0)");
  ctx.fillStyle = eyeGlow;
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, eyeR * 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#181412";
  ctx.beginPath();
  ctx.ellipse(eyeX, eyeY, eyeR * 1.32, eyeR * 1.08, -0.15, 0, Math.PI * 2);
  ctx.fill();
  const craneIris = ctx.createRadialGradient(eyeX - 2, eyeY - 2, 1, eyeX, eyeY, eyeR);
  craneIris.addColorStop(0, "#FFF8CF");
  craneIris.addColorStop(0.45, "#F4BE4A");
  craneIris.addColorStop(0.82, "#C85E1E");
  craneIris.addColorStop(1, "#78280E");
  ctx.fillStyle = craneIris;
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, eyeR * 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(122, 46, 12, 0.34)";
  ctx.lineWidth = Math.max(0.8, w * 1e-3);
  for (let r = 0; r < 12; r += 1) {
    const ang = r / 12 * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(eyeX + Math.cos(ang) * eyeR * 0.4, eyeY + Math.sin(ang) * eyeR * 0.4);
    ctx.lineTo(eyeX + Math.cos(ang) * eyeR * 0.85, eyeY + Math.sin(ang) * eyeR * 0.85);
    ctx.stroke();
  }
  ctx.fillStyle = "#14100E";
  ctx.beginPath();
  ctx.arc(eyeX - eyeR * 0.06, eyeY, eyeR * 0.37, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFDF5";
  ctx.beginPath();
  ctx.arc(eyeX + eyeR * 0.24, eyeY - eyeR * 0.24, eyeR * 0.23, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 248, 224, 0.65)";
  ctx.beginPath();
  ctx.arc(eyeX - eyeR * 0.22, eyeY + eyeR * 0.26, eyeR * 0.1, 0, Math.PI * 2);
  ctx.fill();
  const botHaze = ctx.createLinearGradient(0, h * 0.82, 0, h);
  botHaze.addColorStop(0, "rgba(0,0,0,0)");
  botHaze.addColorStop(1, `${palette.skyTop}55`);
  ctx.fillStyle = botHaze;
  ctx.fillRect(0, h * 0.82, w, h * 0.18);
  ctx.restore();
}
function drawEmperorOath(ctx, w, h, palette, time) {
  ctx.save();
  const breath = Math.sin(time * 1.5);
  const vineSway = Math.sin(time * 1.4) * w * 0.012;
  const sunX = w * 0.56;
  const sunY = h * 0.22;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, w * 0.02, sunX, sunY, w * 0.52);
  sunGlow.addColorStop(0, "rgba(255, 250, 224, 0.94)");
  sunGlow.addColorStop(0.24, "rgba(246, 226, 174, 0.55)");
  sunGlow.addColorStop(0.6, "rgba(196, 172, 126, 0.22)");
  sunGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(255, 252, 235, 0.78)";
  ctx.beginPath();
  ctx.arc(sunX, sunY, w * 0.072, 0, Math.PI * 2);
  ctx.fill();
  for (const [tx, tw, op] of [
    [0.05, 0.14, 0.34],
    [0.18, 0.08, 0.22],
    [0.86, 0.12, 0.28],
    [0.97, 0.14, 0.36]
  ]) {
    ctx.fillStyle = `rgba(54, 48, 36, ${op})`;
    ctx.beginPath();
    ctx.moveTo(tx * w - tw * w * 0.5, h);
    ctx.quadraticCurveTo(tx * w - tw * w * 0.2, h * 0.48, tx * w - tw * w * 0.25, 0);
    ctx.lineTo(tx * w + tw * w * 0.25, 0);
    ctx.quadraticCurveTo(tx * w + tw * w * 0.35, h * 0.52, tx * w + tw * w * 0.6, h);
    ctx.closePath();
    ctx.fill();
  }
  for (let v = 0; v < 4; v += 1) {
    const startX = w * (0.72 + v * 0.045);
    const pts = [];
    for (let i = 0; i <= 14; i += 1) {
      const u = i / 14;
      pts.push({
        x: startX + u * w * 0.16 + Math.sin(u * Math.PI) * vineSway,
        y: -h * 0.03 + Math.sin(u * Math.PI) * h * (0.26 + v * 0.045)
      });
    }
    drawTaperedStroke(ctx, pts, w * 42e-4, "rgba(34, 32, 22, 0.72)", 0.55);
  }
  ctx.save();
  const cx = w * 0.5;
  const cy = h * 0.99;
  const s = h * 36e-4;
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  const backRim = ctx.createRadialGradient(0, -168, 16, 0, -155, 130);
  backRim.addColorStop(0, "rgba(255, 246, 206, 0.48)");
  backRim.addColorStop(0.6, "rgba(235, 205, 138, 0.16)");
  backRim.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = backRim;
  ctx.beginPath();
  ctx.arc(0, -155, 130, 0, Math.PI * 2);
  ctx.fill();
  const oathCloak = ctx.createLinearGradient(-90, -148, 96, 16);
  oathCloak.addColorStop(0, "rgba(26, 23, 19, 0.55)");
  oathCloak.addColorStop(0.5, "rgba(20, 18, 15, 0.72)");
  oathCloak.addColorStop(1, "rgba(26, 23, 19, 0.24)");
  ctx.fillStyle = oathCloak;
  ctx.beginPath();
  ctx.moveTo(-48, -148);
  ctx.bezierCurveTo(-84, -98, -104, -40, -96 + breath * 3, 24);
  ctx.lineTo(96 + breath * 4, 24);
  ctx.bezierCurveTo(106, -42, 82, -100, 48, -148);
  ctx.closePath();
  ctx.fill();
  const lowerRobeGrad = ctx.createLinearGradient(-72, -104, 72, 20);
  lowerRobeGrad.addColorStop(0, "#5E5446");
  lowerRobeGrad.addColorStop(0.5, "#3D362D");
  lowerRobeGrad.addColorStop(1, "#1A1714");
  ctx.fillStyle = lowerRobeGrad;
  ctx.beginPath();
  ctx.moveTo(-76, 24);
  ctx.bezierCurveTo(-72, -24, -62, -68, -46, -108);
  ctx.lineTo(46, -108);
  ctx.bezierCurveTo(62, -68, 72, -24, 76, 24);
  ctx.closePath();
  ctx.fill();
  const centerPanelGrad = ctx.createLinearGradient(0, -96, 0, 20);
  centerPanelGrad.addColorStop(0, "#9E927B");
  centerPanelGrad.addColorStop(0.55, "#645A4A");
  centerPanelGrad.addColorStop(1, "#26211B");
  ctx.fillStyle = centerPanelGrad;
  ctx.beginPath();
  ctx.moveTo(-28, 22);
  ctx.lineTo(-21, -94);
  ctx.lineTo(21, -94);
  ctx.lineTo(28, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(230, 186, 82, 0.56)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.quadraticCurveTo(0, -36, 16, -24);
  ctx.quadraticCurveTo(0, -14, -12, -12);
  ctx.stroke();
  for (const side of [-1, 1]) {
    const armGrad = ctx.createLinearGradient(side * 38, -156, side * 80, -24);
    armGrad.addColorStop(0, "#38312A");
    armGrad.addColorStop(0.5, "#1D1916");
    armGrad.addColorStop(1, "#0F0D0C");
    ctx.fillStyle = armGrad;
    ctx.beginPath();
    ctx.moveTo(side * 40, -156);
    ctx.bezierCurveTo(side * 68, -142, side * 82, -98, side * 78, -24 + breath * 1.5);
    ctx.lineTo(side * 54, -20 + breath * 1.5);
    ctx.bezierCurveTo(side * 56, -78, side * 48, -116, side * 34, -128);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 242, 204, 0.68)";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(side * 44, -154);
    ctx.bezierCurveTo(side * 68, -138, side * 80, -96, side * 77, -28);
    ctx.stroke();
    const cuffGrad = ctx.createLinearGradient(side * 52, -38, side * 80, -26);
    cuffGrad.addColorStop(0, "#FCE8A4");
    cuffGrad.addColorStop(0.6, "#C8983C");
    cuffGrad.addColorStop(1, "#70511B");
    ctx.fillStyle = cuffGrad;
    ctx.fillRect(side === -1 ? -78 : 54, -36 + breath * 1.5, 24, 9);
    ctx.fillStyle = "#181512";
    ctx.beginPath();
    ctx.ellipse(side * 66, -15 + breath * 1.5, 11.5, 10, side * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  const chestGrad = ctx.createLinearGradient(-48, -162, 48, -88);
  chestGrad.addColorStop(0, "#8A7E6A");
  chestGrad.addColorStop(0.5, "#52493D");
  chestGrad.addColorStop(1, "#26221C");
  ctx.fillStyle = chestGrad;
  ctx.beginPath();
  ctx.moveTo(-48, -158);
  ctx.lineTo(48, -158);
  ctx.lineTo(46, -88);
  ctx.lineTo(-46, -88);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(22, 19, 16, 0.65)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-36, -152);
  ctx.lineTo(22, -98);
  ctx.moveTo(36, -152);
  ctx.lineTo(4, -120);
  ctx.stroke();
  ctx.fillStyle = "#181513";
  ctx.beginPath();
  ctx.moveTo(-50, -106);
  ctx.quadraticCurveTo(0, -98, 50, -106);
  ctx.lineTo(52, -78);
  ctx.quadraticCurveTo(0, -70, -52, -78);
  ctx.closePath();
  ctx.fill();
  const beltRing = ctx.createRadialGradient(-4, -94, 3, 0, -90, 17);
  beltRing.addColorStop(0, "#FFF0B4");
  beltRing.addColorStop(0.6, "#C99B3E");
  beltRing.addColorStop(1, "#6C4F1A");
  ctx.fillStyle = beltRing;
  ctx.beginPath();
  ctx.arc(0, -90, 16.5, 0, Math.PI * 2);
  ctx.fill();
  const jadeCenter = ctx.createRadialGradient(-2, -92, 1.5, 0, -90, 10);
  jadeCenter.addColorStop(0, "#96F4D2");
  jadeCenter.addColorStop(0.6, "#28866A");
  jadeCenter.addColorStop(1, "#123A2E");
  ctx.fillStyle = jadeCenter;
  ctx.beginPath();
  ctx.arc(0, -90, 9.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1D1A17";
  ctx.beginPath();
  ctx.moveTo(-56, -150);
  ctx.bezierCurveTo(-36, -174, 36, -174, 56, -150);
  ctx.quadraticCurveTo(0, -136, -56, -150);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 248, 216, 0.84)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-54, -152);
  ctx.bezierCurveTo(-32, -173, 32, -173, 54, -152);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#181513";
    ctx.beginPath();
    ctx.arc(side * 20, -212, 9.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 248, 218, 0.7)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(side * 20, -212, 9.2, side === -1 ? Math.PI * 0.9 : -Math.PI * 0.45, side === -1 ? Math.PI * 1.55 : Math.PI * 0.1);
    ctx.stroke();
  }
  const oathHeadGrad = ctx.createRadialGradient(8, -202, 4, 0, -190, 32);
  oathHeadGrad.addColorStop(0, "#E8DEC8");
  oathHeadGrad.addColorStop(0.55, "#9C907A");
  oathHeadGrad.addColorStop(1, "#3E382F");
  ctx.fillStyle = oathHeadGrad;
  ctx.beginPath();
  ctx.moveTo(0, -218);
  ctx.bezierCurveTo(22, -218, 28, -202, 26, -188);
  ctx.lineTo(31, -182);
  ctx.lineTo(27, -176);
  ctx.bezierCurveTo(20, -168, 12, -165, 0, -164);
  ctx.bezierCurveTo(-12, -165, -20, -168, -27, -176);
  ctx.lineTo(-31, -182);
  ctx.lineTo(-26, -188);
  ctx.bezierCurveTo(-28, -202, -22, -218, 0, -218);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 250, 224, 0.9)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -192, 26, -Math.PI * 0.78, -Math.PI * 0.1);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#161412";
    ctx.beginPath();
    ctx.moveTo(side * 3, -196);
    ctx.quadraticCurveTo(side * 10, -201, side * 17, -195);
    ctx.quadraticCurveTo(side * 17, -188, side * 10, -187);
    ctx.quadraticCurveTo(side * 4, -189, side * 3, -196);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFF6DC";
    ctx.beginPath();
    ctx.arc(side * 9.2, -194.5, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#181513";
  ctx.beginPath();
  ctx.ellipse(0, -184, 4.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: 0, y: -176 },
      { x: 1, y: -162 },
      { x: 2, y: -148 }
    ],
    5.6,
    "#1A1715",
    0.5
  );
  ctx.fillStyle = "#161412";
  ctx.beginPath();
  ctx.arc(0, -220, 7.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#E8BE4C";
  ctx.fillRect(-7, -217, 14, 3.6);
  const ribbonPts = [
    { x: 4, y: -218 },
    { x: 38, y: -214 + breath * 3 },
    { x: 74, y: -202 - breath * 4 }
  ];
  drawTaperedStroke(ctx, ribbonPts, 4, "rgba(22, 19, 16, 0.88)", 0.55);
  drawTaperedStroke(
    ctx,
    [
      { x: 4, y: -215 },
      { x: 30, y: -206 + breath * 2.5 },
      { x: 58, y: -190 - breath * 3.5 }
    ],
    2.5,
    "rgba(176, 46, 34, 0.72)",
    0.6
  );
  ctx.restore();
  const floorMist = ctx.createLinearGradient(0, h * 0.84, 0, h);
  floorMist.addColorStop(0, "rgba(0,0,0,0)");
  floorMist.addColorStop(1, `${palette.inkDark}70`);
  ctx.fillStyle = floorMist;
  ctx.fillRect(0, h * 0.84, w, h * 0.16);
  ctx.restore();
}
export {
  drawBambooMask,
  drawCraneCloseup,
  drawEmperorOath,
  drawEyeOfFaith,
  drawKrasarangStumble,
  drawNeverestAscent
};
