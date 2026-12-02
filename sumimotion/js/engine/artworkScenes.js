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
function sampleCubic(p0, p1, p2, p3, steps = 20) {
  const out = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const mt = 1 - t;
    out.push({
      x: mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x,
      y: mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y
    });
  }
  return out;
}
function drawPainterlyFoliageCluster(ctx, cx, cy, rx, ry, seed) {
  const puffs = [
    { ox: -0.62, oy: 0.14, sx: 0.42, sy: 0.56 },
    { ox: -0.34, oy: -0.18, sx: 0.48, sy: 0.68 },
    { ox: 0.02, oy: -0.26, sx: 0.52, sy: 0.72 },
    { ox: 0.36, oy: -0.12, sx: 0.46, sy: 0.64 },
    { ox: 0.64, oy: 0.16, sx: 0.38, sy: 0.52 },
    { ox: -0.16, oy: 0.18, sx: 0.54, sy: 0.52 },
    { ox: 0.24, oy: 0.22, sx: 0.48, sy: 0.48 }
  ];
  const underGrad = ctx.createLinearGradient(cx, cy - ry * 0.4, cx, cy + ry * 0.9);
  underGrad.addColorStop(0, "rgba(54, 62, 34, 0.88)");
  underGrad.addColorStop(0.55, "rgba(30, 36, 20, 0.94)");
  underGrad.addColorStop(1, "rgba(16, 20, 12, 0.96)");
  ctx.fillStyle = underGrad;
  for (let i = 0; i < puffs.length; i += 1) {
    const p = puffs[i];
    const jitter = Math.sin(seed * 3.1 + i * 2.3) * 0.08;
    ctx.beginPath();
    ctx.ellipse(
      cx + (p.ox + jitter) * rx,
      cy + p.oy * ry + ry * 0.14,
      rx * p.sx,
      ry * p.sy,
      jitter * 1.4,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  const midGrad = ctx.createLinearGradient(cx - rx * 0.3, cy - ry, cx + rx * 0.2, cy + ry * 0.4);
  midGrad.addColorStop(0, "rgba(138, 146, 78, 0.86)");
  midGrad.addColorStop(0.6, "rgba(78, 88, 46, 0.84)");
  midGrad.addColorStop(1, "rgba(38, 44, 24, 0.2)");
  ctx.fillStyle = midGrad;
  for (let i = 0; i < 5; i += 1) {
    const p = puffs[i];
    ctx.beginPath();
    ctx.ellipse(
      cx + p.ox * rx * 0.92,
      cy + p.oy * ry - ry * 0.06,
      rx * p.sx * 0.82,
      ry * p.sy * 0.72,
      -0.08,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = "rgba(226, 214, 150, 0.34)";
  for (let i = 1; i <= 3; i += 1) {
    const p = puffs[i];
    ctx.beginPath();
    ctx.ellipse(
      cx + p.ox * rx * 0.85,
      cy + p.oy * ry - ry * 0.28,
      rx * p.sx * 0.56,
      ry * p.sy * 0.34,
      -0.1,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}
function drawEmperorCloseup(ctx, w, h, palette, time) {
  ctx.save();
  const cx = w * 0.5;
  const cy = h * 0.62;
  const s = Math.min(w / 1280, h / 720) * 1.06;
  const breathe = Math.sin(time * 1.65) * 4.5;
  const wind = Math.sin(time * 2.8) * 18;
  ctx.translate(cx, cy + breathe * s);
  ctx.scale(s, s);
  const aura = ctx.createRadialGradient(0, -85, 25, 0, -60, 355);
  aura.addColorStop(0, `${palette.highlight}6E`);
  aura.addColorStop(0.55, `${palette.highlight}1E`);
  aura.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -60, 355, 0, Math.PI * 2);
  ctx.fill();
  const ribbonMain = sampleCubic(
    { x: 16, y: -222 },
    { x: 120 + wind * 0.5, y: -252 },
    { x: 245 + wind * 0.9, y: -182 + Math.sin(time * 3.6) * 16 },
    { x: 355 + wind * 1.3, y: -148 + Math.cos(time * 3.4) * 18 },
    24
  );
  const ribbonSub = sampleCubic(
    { x: 12, y: -214 },
    { x: 95 + wind * 0.4, y: -210 },
    { x: 192 + wind * 0.8, y: -135 + Math.cos(time * 3.9) * 14 },
    { x: 295 + wind * 1.1, y: -102 + Math.sin(time * 3.2) * 16 },
    22
  );
  const strayLock = sampleCubic(
    { x: -72, y: -158 },
    { x: -135, y: -146 + wind * 0.25 },
    { x: -190, y: -120 + Math.sin(time * 3.8) * 12 },
    { x: -232, y: -102 },
    18
  );
  drawTaperedStroke(ctx, ribbonMain, 19, "rgba(18, 16, 15, 0.92)", 0.55);
  drawTaperedStroke(ctx, ribbonSub, 11, "rgba(148, 42, 32, 0.72)", 0.62);
  drawTaperedStroke(ctx, strayLock, 12, "rgba(20, 18, 16, 0.86)", 0.58);
  const robeGrad = ctx.createLinearGradient(-240, -40, 220, 250);
  robeGrad.addColorStop(0, "#FAF4E5");
  robeGrad.addColorStop(0.42, "#E5DAC1");
  robeGrad.addColorStop(0.76, "#B9A98B");
  robeGrad.addColorStop(1, "#786952");
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(-295, 290);
  ctx.bezierCurveTo(-278, 92, -220, -28, -130, -56);
  ctx.lineTo(130, -56);
  ctx.bezierCurveTo(220, -28, 278, 92, 295, 290);
  ctx.closePath();
  ctx.fill();
  const chestShadow = ctx.createLinearGradient(12, -45, 265, 265);
  chestShadow.addColorStop(0, "rgba(26, 22, 18, 0)");
  chestShadow.addColorStop(0.52, "rgba(30, 25, 20, 0.26)");
  chestShadow.addColorStop(1, "rgba(18, 16, 14, 0.56)");
  ctx.fillStyle = chestShadow;
  ctx.beginPath();
  ctx.moveTo(-16, -54);
  ctx.lineTo(130, -56);
  ctx.bezierCurveTo(220, -28, 278, 92, 295, 290);
  ctx.lineTo(10, 290);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(202, 152, 46, 0.42)";
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-228, 128);
  ctx.bezierCurveTo(-195, 96, -158, 114, -170, 144);
  ctx.bezierCurveTo(-180, 166, -206, 154, -192, 134);
  ctx.moveTo(220, 136);
  ctx.bezierCurveTo(188, 106, 154, 122, 166, 150);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 251, 242, 0.78)";
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(-130, -54);
  ctx.bezierCurveTo(-214, -22, -264, 86, -280, 255);
  ctx.stroke();
  const lapelGrad = ctx.createLinearGradient(-110, -52, 85, 195);
  lapelGrad.addColorStop(0, "#2B2621");
  lapelGrad.addColorStop(0.55, "#191614");
  lapelGrad.addColorStop(1, "#100E0C");
  ctx.fillStyle = lapelGrad;
  ctx.beginPath();
  ctx.moveTo(-116, -54);
  ctx.lineTo(-78, -56);
  ctx.lineTo(54, 152);
  ctx.lineTo(18, 168);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(116, -54);
  ctx.lineTo(78, -56);
  ctx.lineTo(-22, 86);
  ctx.lineTo(10, 108);
  ctx.closePath();
  ctx.fill();
  const goldGrad = ctx.createLinearGradient(-120, -50, 120, 165);
  goldGrad.addColorStop(0, "#FAF0BE");
  goldGrad.addColorStop(0.45, "#D4A542");
  goldGrad.addColorStop(1, "#7D5E22");
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-86, -54);
  ctx.lineTo(42, 148);
  ctx.moveTo(86, -54);
  ctx.lineTo(-6, 86);
  ctx.stroke();
  const obiGrad = ctx.createLinearGradient(-190, 145, 190, 265);
  obiGrad.addColorStop(0, "#2C2722");
  obiGrad.addColorStop(0.5, "#181513");
  obiGrad.addColorStop(1, "#0E0C0B");
  ctx.fillStyle = obiGrad;
  ctx.beginPath();
  ctx.moveTo(-194, 152);
  ctx.quadraticCurveTo(0, 124, 194, 152);
  ctx.lineTo(212, 268);
  ctx.quadraticCurveTo(0, 236, -212, 268);
  ctx.closePath();
  ctx.fill();
  const medGrad = ctx.createRadialGradient(-10, 182, 6, 0, 194, 44);
  medGrad.addColorStop(0, "#FAF0BE");
  medGrad.addColorStop(0.55, "#CFA246");
  medGrad.addColorStop(1, "#75561C");
  ctx.fillStyle = medGrad;
  ctx.beginPath();
  ctx.arc(0, 194, 42, 0, Math.PI * 2);
  ctx.fill();
  const jadeGrad = ctx.createRadialGradient(-6, 186, 4, 0, 194, 24);
  jadeGrad.addColorStop(0, "#A6F9DC");
  jadeGrad.addColorStop(0.6, "#1E8A6A");
  jadeGrad.addColorStop(1, "#0B3E2F");
  ctx.fillStyle = jadeGrad;
  ctx.beginPath();
  ctx.arc(0, 194, 23, 0, Math.PI * 2);
  ctx.fill();
  const mantleGrad = ctx.createLinearGradient(-160, -85, 160, -18);
  mantleGrad.addColorStop(0, "#36302A");
  mantleGrad.addColorStop(0.5, "#1B1815");
  mantleGrad.addColorStop(1, "#0F0D0C");
  ctx.fillStyle = mantleGrad;
  ctx.beginPath();
  ctx.moveTo(-175, -36);
  ctx.bezierCurveTo(-132, -104, 132, -104, 175, -36);
  ctx.quadraticCurveTo(0, -8, -175, -36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#141210";
  ctx.beginPath();
  ctx.moveTo(-108, -74);
  ctx.lineTo(-132, -96);
  ctx.lineTo(-114, -124);
  ctx.lineTo(-124, -162);
  ctx.lineTo(-102, -196);
  ctx.lineTo(-68, -214);
  ctx.lineTo(-44, -198);
  ctx.quadraticCurveTo(0, -222, 44, -198);
  ctx.lineTo(68, -214);
  ctx.lineTo(102, -196);
  ctx.lineTo(118, -158);
  ctx.lineTo(164 + wind * 0.45, -142);
  ctx.lineTo(132 + wind * 0.25, -118);
  ctx.lineTo(174 + wind * 0.65, -96);
  ctx.lineTo(120, -76);
  ctx.lineTo(96, -34);
  ctx.lineTo(-96, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#151311";
  ctx.beginPath();
  ctx.ellipse(0, -230, 22, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.roundRect(-22, -221, 44, 10, 4);
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: 14, y: -232 },
      { x: 48 + wind * 0.3, y: -242 },
      { x: 78 + wind * 0.55, y: -222 }
    ],
    11,
    "#141210",
    0.55
  );
  const headGrad = ctx.createRadialGradient(-28, -152, 14, 4, -118, 124);
  headGrad.addColorStop(0, "#FAF7EC");
  headGrad.addColorStop(0.56, "#EAE2CE");
  headGrad.addColorStop(0.86, "#C4B9A0");
  headGrad.addColorStop(1, "#8D816B");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(0, -202);
  ctx.bezierCurveTo(60, -200, 88, -166, 86, -122);
  ctx.lineTo(106, -104);
  ctx.lineTo(92, -88);
  ctx.lineTo(98, -72);
  ctx.bezierCurveTo(80, -48, 46, -34, 0, -28);
  ctx.bezierCurveTo(-46, -34, -80, -48, -98, -72);
  ctx.lineTo(-92, -88);
  ctx.lineTo(-106, -104);
  ctx.lineTo(-86, -122);
  ctx.bezierCurveTo(-88, -166, -60, -200, 0, -202);
  ctx.closePath();
  ctx.fill();
  const templeGlaze = ctx.createLinearGradient(-104, -165, 104, -45);
  templeGlaze.addColorStop(0, "rgba(255, 250, 232, 0.24)");
  templeGlaze.addColorStop(0.45, "rgba(60, 50, 38, 0)");
  templeGlaze.addColorStop(0.78, "rgba(54, 46, 36, 0.16)");
  templeGlaze.addColorStop(1, "rgba(34, 30, 26, 0.32)");
  ctx.fillStyle = templeGlaze;
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: -86, y: -130 },
      { x: -102, y: -102 },
      { x: -94, y: -74 },
      { x: -52, y: -40 },
      { x: 0, y: -28 },
      { x: 52, y: -40 },
      { x: 94, y: -74 },
      { x: 102, y: -102 },
      { x: 86, y: -130 }
    ],
    4,
    "rgba(18, 16, 14, 0.88)",
    0.45
  );
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#151311";
    ctx.beginPath();
    ctx.moveTo(side * 16, -148);
    ctx.quadraticCurveTo(side * 42, -150, side * 66, -110);
    ctx.quadraticCurveTo(side * 66, -86, side * 42, -92);
    ctx.quadraticCurveTo(side * 18, -104, side * 12, -134);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#F7F1E1";
    ctx.beginPath();
    ctx.ellipse(side * 29, -131, 8.6, 5.2, side * 0.26, 0, Math.PI * 2);
    ctx.fill();
    const irisGrad = ctx.createRadialGradient(side * 29, -131, 0.8, side * 29, -131, 4.6);
    irisGrad.addColorStop(0, "#D49A3E");
    irisGrad.addColorStop(0.65, "#6C491E");
    irisGrad.addColorStop(1, "#22170A");
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(side * 29, -131, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#12100E";
    ctx.beginPath();
    ctx.arc(side * 29, -131, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFDF6";
    ctx.beginPath();
    ctx.arc(side * 27.2, -132.4, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(72, 62, 48, 0.22)";
  ctx.beginPath();
  ctx.moveTo(-10, -124);
  ctx.lineTo(10, -124);
  ctx.lineTo(18, -92);
  ctx.lineTo(-18, -92);
  ctx.closePath();
  ctx.fill();
  const noseGrad = ctx.createRadialGradient(-3, -96, 2, 0, -92, 18);
  noseGrad.addColorStop(0, "#3C3630");
  noseGrad.addColorStop(0.55, "#171412");
  noseGrad.addColorStop(1, "#0E0C0B");
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.moveTo(-17, -96);
  ctx.quadraticCurveTo(0, -103, 17, -96);
  ctx.lineTo(9, -82);
  ctx.quadraticCurveTo(0, -78, -9, -82);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#181512";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(0, -80);
  ctx.lineTo(0, -68);
  ctx.moveTo(-22, -62);
  ctx.quadraticCurveTo(0, -70, 22, -62);
  ctx.stroke();
  ctx.fillStyle = "#141210";
  ctx.beginPath();
  ctx.moveTo(-22, -52);
  ctx.quadraticCurveTo(0, -56, 22, -52);
  ctx.bezierCurveTo(26 + wind * 0.2, -4, 34 + wind * 0.65, 42, 42 + wind * 1.05, 86);
  ctx.bezierCurveTo(14 + wind * 0.55, 46, -12 + wind * 0.15, 2, -22, -52);
  ctx.closePath();
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: -6, y: -46 },
      { x: 6 + wind * 0.24, y: -6 },
      { x: 24 + wind * 0.58, y: 42 }
    ],
    4.2,
    "rgba(232, 222, 202, 0.42)",
    0.6
  );
  for (const side of [-1, 1]) {
    const handLift = Math.sin(time * 1.65 + side * 0.5) * 6;
    const hx = side * 266;
    const hy = 152 + handLift;
    const cuffGrad = ctx.createLinearGradient(hx, hy + 40, hx + side * 40, hy + 120);
    cuffGrad.addColorStop(0, "#221E1A");
    cuffGrad.addColorStop(1, "#0E0D0C");
    ctx.fillStyle = cuffGrad;
    ctx.beginPath();
    ctx.moveTo(hx - side * 42, hy + 130);
    ctx.lineTo(hx - side * 22, hy + 44);
    ctx.lineTo(hx + side * 44, hy + 38);
    ctx.lineTo(hx + side * 86, hy + 130);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hx - side * 22, hy + 46);
    ctx.quadraticCurveTo(hx + side * 8, hy + 38, hx + side * 38, hy + 44);
    ctx.stroke();
    const pawGrad = ctx.createRadialGradient(
      hx - side * 8,
      hy - 6,
      6,
      hx + side * 4,
      hy + 12,
      46
    );
    pawGrad.addColorStop(0, "#3C352E");
    pawGrad.addColorStop(0.55, "#1B1815");
    pawGrad.addColorStop(1, "#0E0C0B");
    ctx.fillStyle = pawGrad;
    ctx.beginPath();
    ctx.ellipse(hx + side * 6, hy + 18, 36, 28, side * -0.22, 0, Math.PI * 2);
    ctx.fill();
    const fingers = [
      { bx: -22, by: 6, cx: -46, cy: -14, tx: -58, ty: -34, w: 9.5 },
      { bx: -8, by: -2, cx: -18, cy: -34, tx: -22, ty: -58, w: 9.5 },
      { bx: 10, by: -4, cx: 14, cy: -36, tx: 18, ty: -56, w: 9 },
      { bx: 26, by: 2, cx: 38, cy: -22, tx: 46, ty: -40, w: 8 }
    ];
    for (const f of fingers) {
      const fPts = sampleCubic(
        { x: hx + side * f.bx, y: hy + f.by },
        { x: hx + side * f.cx, y: hy + f.cy },
        { x: hx + side * (f.tx - 2), y: hy + f.ty + 6 },
        { x: hx + side * f.tx, y: hy + f.ty },
        12
      );
      drawTaperedStroke(ctx, fPts, f.w, "#191614", 0.55);
      drawTaperedStroke(ctx, fPts.slice(3, 10), f.w * 0.28, "rgba(232, 214, 174, 0.28)", 0.7);
    }
  }
  ctx.restore();
}
function drawMonkeyKing(ctx, w, h, palette, time) {
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  ctx.save();
  ctx.translate(w * 0.8, h * 0.3 + Math.sin(time * 0.85) * h * 0.012);
  ctx.scale(s * 0.96, s * 0.96);
  ctx.globalAlpha *= 0.38;
  const maneCloud = ctx.createRadialGradient(0, -10, 26, 0, 0, 205);
  maneCloud.addColorStop(0, "rgba(250, 248, 234, 0.94)");
  maneCloud.addColorStop(0.55, "rgba(208, 210, 186, 0.56)");
  maneCloud.addColorStop(1, "rgba(196, 198, 174, 0)");
  ctx.fillStyle = maneCloud;
  ctx.beginPath();
  ctx.moveTo(-72, -84);
  ctx.bezierCurveTo(-124, -68, -148, -28, -126, 2);
  ctx.bezierCurveTo(-152, 28, -130, 68, -86, 68);
  ctx.bezierCurveTo(-84, 108, -42, 124, -12, 98);
  ctx.bezierCurveTo(18, 128, 62, 114, 72, 82);
  ctx.bezierCurveTo(118, 78, 146, 38, 118, 8);
  ctx.bezierCurveTo(154, -18, 144, -62, 102, -74);
  ctx.bezierCurveTo(96, -112, 54, -124, 24, -102);
  ctx.bezierCurveTo(4, -138, -44, -128, -72, -84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(128, 108, 68, 0.72)";
  ctx.beginPath();
  ctx.moveTo(42, -44);
  ctx.quadraticCurveTo(92, -68, 126, -80);
  ctx.quadraticCurveTo(98, -32, 52, -16);
  ctx.closePath();
  ctx.fill();
  const spiritFace = ctx.createLinearGradient(-64, -75, 58, 85);
  spiritFace.addColorStop(0, "#B09964");
  spiritFace.addColorStop(0.58, "#736139");
  spiritFace.addColorStop(1, "rgba(64, 52, 34, 0.18)");
  ctx.fillStyle = spiritFace;
  ctx.beginPath();
  ctx.moveTo(-36, -74);
  ctx.bezierCurveTo(18, -86, 58, -44, 52, 12);
  ctx.bezierCurveTo(46, 60, 10, 88, -22, 74);
  ctx.bezierCurveTo(-52, 56, -66, 16, -60, -24);
  ctx.closePath();
  ctx.fill();
  const spiritGold = ctx.createLinearGradient(-62, -86, 50, -56);
  spiritGold.addColorStop(0, "#FCE99E");
  spiritGold.addColorStop(0.55, "#CFA142");
  spiritGold.addColorStop(1, "rgba(133, 98, 32, 0.45)");
  ctx.fillStyle = spiritGold;
  ctx.beginPath();
  ctx.moveTo(-58, -60);
  ctx.lineTo(-24, -72);
  ctx.lineTo(-24, -88);
  ctx.lineTo(14, -86);
  ctx.lineTo(14, -70);
  ctx.lineTo(54, -54);
  ctx.lineTo(48, -38);
  ctx.quadraticCurveTo(-4, -64, -60, -44);
  ctx.closePath();
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: -50, y: -32 },
      { x: -22, y: -42 },
      { x: 6, y: -34 }
    ],
    6,
    "rgba(44, 34, 22, 0.8)",
    0.55
  );
  ctx.fillStyle = "#FCE69B";
  ctx.beginPath();
  ctx.ellipse(-26, -22, 11, 4.5, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#382B1E";
  ctx.beginPath();
  ctx.arc(-28, -22, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(84, 24, 20, 0.62)";
  ctx.beginPath();
  ctx.moveTo(-42, 16);
  ctx.quadraticCurveTo(-14, 14, 18, 18);
  ctx.bezierCurveTo(12, 42, -8, 52, -26, 48);
  ctx.bezierCurveTo(-38, 42, -44, 28, -42, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(252, 246, 228, 0.85)";
  ctx.beginPath();
  ctx.moveTo(-34, 18);
  ctx.lineTo(-30, 28);
  ctx.lineTo(-25, 19);
  ctx.moveTo(4, 19);
  ctx.lineTo(8, 29);
  ctx.lineTo(13, 19);
  ctx.fill();
  ctx.restore();
  const windPts = sampleCubic(
    { x: w * 0.14, y: h * 0.92 },
    { x: w * 0.26, y: h * 0.36 + Math.sin(time * 2.8) * h * 0.02 },
    { x: w * 0.56, y: h * 0.22 - Math.cos(time * 2.6) * h * 0.02 },
    { x: w * 0.82, y: h * 0.52 },
    34
  );
  const windGrad = ctx.createLinearGradient(w * 0.14, h * 0.88, w * 0.82, h * 0.42);
  windGrad.addColorStop(0, "rgba(248, 242, 224, 0.08)");
  windGrad.addColorStop(0.42, "rgba(252, 248, 236, 0.66)");
  windGrad.addColorStop(0.8, "rgba(244, 234, 206, 0.42)");
  windGrad.addColorStop(1, "rgba(244, 234, 206, 0.04)");
  drawTaperedStroke(ctx, windPts, w * 0.028, windGrad, 0.6);
  const windSub = sampleCubic(
    { x: w * 0.22, y: h * 0.84 },
    { x: w * 0.42, y: h * 0.58 },
    { x: w * 0.64, y: h * 0.46 },
    { x: w * 0.86, y: h * 0.62 },
    26
  );
  drawTaperedStroke(ctx, windSub, w * 0.011, "rgba(250, 244, 228, 0.38)", 0.65);
  ctx.save();
  const leapX = w * 0.52 + Math.sin(time * 2.1) * w * 0.02;
  const leapY = h * 0.48 + Math.cos(time * 2.5) * h * 0.022;
  ctx.translate(leapX, leapY);
  ctx.scale(s * 1.14, s * 1.14);
  ctx.rotate(-0.12 + Math.sin(time * 2.1) * 0.05);
  const mkAura = ctx.createRadialGradient(0, -12, 12, 0, 0, 140);
  mkAura.addColorStop(0, "rgba(248, 232, 186, 0.36)");
  mkAura.addColorStop(1, "rgba(248, 232, 186, 0)");
  ctx.fillStyle = mkAura;
  ctx.beginPath();
  ctx.arc(0, 0, 140, 0, Math.PI * 2);
  ctx.fill();
  const tailPts = [];
  for (let i = 0; i <= 26; i += 1) {
    const t = i / 26;
    const tx = -22 - t * 148 + Math.sin(t * Math.PI * 2.2 + time * 4.2) * 28;
    const ty = 42 + Math.cos(t * Math.PI * 2 + time * 3.8) * 46 - t * 16;
    tailPts.push({ x: tx, y: ty });
  }
  drawTaperedStroke(ctx, tailPts, 8.8, "#231D17", 0.48);
  drawTaperedStroke(ctx, tailPts.slice(0, 18), 2.8, "rgba(222, 202, 164, 0.32)", 0.62);
  const staffGrad = ctx.createLinearGradient(-122, 80, 118, -98);
  staffGrad.addColorStop(0, "#5B472E");
  staffGrad.addColorStop(0.5, "#987B50");
  staffGrad.addColorStop(1, "#3D301E");
  drawTaperedStroke(
    ctx,
    [
      { x: -124, y: 84 },
      { x: 0, y: -12 },
      { x: 124, y: -106 }
    ],
    5.8,
    staffGrad,
    0.14
  );
  const limbGrad = ctx.createLinearGradient(-60, -80, 80, 95);
  limbGrad.addColorStop(0, "#4A3E31");
  limbGrad.addColorStop(0.52, "#251F19");
  limbGrad.addColorStop(1, "#12100D");
  drawTaperedStroke(
    ctx,
    sampleCubic(
      { x: -12, y: 34 },
      { x: -58, y: 46 },
      { x: -66, y: 74 },
      { x: -24, y: 98 },
      18
    ),
    11.5,
    limbGrad,
    0.45
  );
  drawTaperedStroke(
    ctx,
    sampleCubic(
      { x: 8, y: 32 },
      { x: 48, y: 38 },
      { x: 74, y: 58 },
      { x: 96, y: 92 },
      18
    ),
    12,
    limbGrad,
    0.45
  );
  drawTaperedStroke(
    ctx,
    sampleCubic(
      { x: -18, y: 24 },
      { x: -54, y: 12 + Math.sin(time * 5.2) * 8 },
      { x: -92, y: 26 - Math.cos(time * 5.2) * 9 },
      { x: -124, y: 18 },
      18
    ),
    11,
    "rgba(176, 52, 36, 0.86)",
    0.55
  );
  const torsoGrad = ctx.createLinearGradient(-28, -32, 34, 48);
  torsoGrad.addColorStop(0, "#5A4A35");
  torsoGrad.addColorStop(0.45, "#2E261C");
  torsoGrad.addColorStop(0.85, "#1A1510");
  torsoGrad.addColorStop(1, "#0F0D0A");
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(-24, -26);
  ctx.bezierCurveTo(10, -38, 36, -12, 26, 22);
  ctx.bezierCurveTo(20, 44, -10, 50, -24, 30);
  ctx.bezierCurveTo(-34, 12, -34, -12, -24, -26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1E1813";
  ctx.beginPath();
  ctx.moveTo(-24, 24);
  ctx.quadraticCurveTo(2, 32, 26, 22);
  ctx.lineTo(28, 38);
  ctx.quadraticCurveTo(2, 46, -26, 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#DFB24A";
  ctx.beginPath();
  ctx.ellipse(2, 33, 8.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  const backManeGrad = ctx.createRadialGradient(4, -18, 8, 4, -14, 66);
  backManeGrad.addColorStop(0, "#E6E3D2");
  backManeGrad.addColorStop(0.65, "#A9AC94");
  backManeGrad.addColorStop(1, "#5D604E");
  ctx.fillStyle = backManeGrad;
  ctx.beginPath();
  ctx.moveTo(-24, -46);
  ctx.bezierCurveTo(-52, -40, -68, -22, -56, -8);
  ctx.bezierCurveTo(-72, 6, -54, 24, -32, 22);
  ctx.bezierCurveTo(-24, 38, -4, 40, 4, 26);
  ctx.bezierCurveTo(18, 40, 38, 34, 40, 18);
  ctx.bezierCurveTo(60, 14, 68, -4, 52, -14);
  ctx.bezierCurveTo(68, -28, 56, -44, 32, -46);
  ctx.closePath();
  ctx.fill();
  const maneGrad = ctx.createRadialGradient(8, -28, 6, 4, -16, 56);
  maneGrad.addColorStop(0, "#FCF9EE");
  maneGrad.addColorStop(0.55, "#EFECE0");
  maneGrad.addColorStop(1, "#C0C2AC");
  ctx.fillStyle = maneGrad;
  ctx.beginPath();
  ctx.moveTo(-22, -42);
  ctx.bezierCurveTo(-46, -30, -56, -16, -46, -4);
  ctx.bezierCurveTo(-58, 10, -40, 22, -22, 18);
  ctx.bezierCurveTo(-14, 32, 4, 32, 12, 18);
  ctx.bezierCurveTo(32, 24, 52, 12, 42, -4);
  ctx.bezierCurveTo(56, -18, 46, -34, 24, -40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(28, 24, 18, 0.78)";
  ctx.lineWidth = 1.7;
  ctx.stroke();
  for (const furLock of [
    [{ x: -40, y: -4 }, { x: -22, y: 6 }, { x: -8, y: 24 }],
    [{ x: 36, y: -4 }, { x: 20, y: 6 }, { x: 8, y: 20 }]
  ]) {
    drawTaperedStroke(ctx, furLock, 2.4, "rgba(62, 62, 50, 0.48)", 0.6);
  }
  drawTaperedStroke(
    ctx,
    sampleCubic(
      { x: -16, y: -18 },
      { x: -56, y: -32 },
      { x: -82, y: -56 },
      { x: -102, y: -92 },
      18
    ),
    9.5,
    limbGrad,
    0.48
  );
  drawTaperedStroke(
    ctx,
    sampleCubic(
      { x: 20, y: -16 },
      { x: 64, y: -34 },
      { x: 92, y: -62 },
      { x: 112, y: -98 },
      18
    ),
    9.5,
    limbGrad,
    0.48
  );
  for (const [hx, hy, dir] of [
    [-104, -95, -1],
    [114, -101, 1]
  ]) {
    ctx.fillStyle = "#1D1813";
    ctx.beginPath();
    ctx.arc(hx, hy, 6.2, 0, Math.PI * 2);
    ctx.fill();
    for (let fi = -1; fi <= 2; fi += 1) {
      const ang = -Math.PI * 0.5 + dir * 0.35 + fi * 0.34;
      ctx.strokeStyle = "#1D1813";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + Math.cos(ang) * 14, hy + Math.sin(ang) * 14);
      ctx.stroke();
    }
  }
  const crownGrad = ctx.createLinearGradient(-20, -74, 32, -52);
  crownGrad.addColorStop(0, "#FCE89D");
  crownGrad.addColorStop(0.5, "#D4A53C");
  crownGrad.addColorStop(1, "#7D5817");
  ctx.strokeStyle = crownGrad;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-54, -36);
  ctx.lineTo(-46, -24);
  ctx.moveTo(56, -34);
  ctx.lineTo(64, -22);
  ctx.moveTo(-91, -76);
  ctx.lineTo(-81, -68);
  ctx.moveTo(93, -78);
  ctx.lineTo(103, -70);
  ctx.moveTo(76, 66);
  ctx.lineTo(86, 58);
  ctx.stroke();
  for (const side of [-1, 1]) {
    const bx = side === -1 ? -14 : 23;
    const by = -48;
    ctx.fillStyle = "#8F7140";
    ctx.beginPath();
    ctx.moveTo(bx, by - 5);
    ctx.quadraticCurveTo(bx + side * 16, by - 14, bx + side * 32, by - 18);
    ctx.quadraticCurveTo(bx + side * 18, by + 2, bx + side * 4, by + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#1E1812";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = "#7D422B";
    ctx.beginPath();
    ctx.moveTo(bx + side * 4, by - 2);
    ctx.quadraticCurveTo(bx + side * 14, by - 8, bx + side * 24, by - 12);
    ctx.quadraticCurveTo(bx + side * 14, by, bx + side * 5, by + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#F2C964";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx + side * 8, by + 6, 3.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#F7F4E4";
  ctx.beginPath();
  ctx.moveTo(-8, -64);
  ctx.bezierCurveTo(-18, -78, -24, -84, -12, -88);
  ctx.quadraticCurveTo(0, -78, 4, -76);
  ctx.bezierCurveTo(10, -88, 22, -90, 28, -82);
  ctx.quadraticCurveTo(18, -72, 22, -66);
  ctx.closePath();
  ctx.fill();
  const mkFaceGrad = ctx.createRadialGradient(8, -50, 4, 4, -44, 28);
  mkFaceGrad.addColorStop(0, "#C4AA6A");
  mkFaceGrad.addColorStop(0.52, "#927B44");
  mkFaceGrad.addColorStop(0.88, "#5D4C27");
  mkFaceGrad.addColorStop(1, "#382B15");
  ctx.fillStyle = mkFaceGrad;
  ctx.beginPath();
  ctx.moveTo(4, -67);
  ctx.bezierCurveTo(20, -66, 25, -52, 23, -36);
  ctx.bezierCurveTo(20, -20, 11, -12, 4, -13);
  ctx.bezierCurveTo(-9, -14, -17, -28, -16, -44);
  ctx.bezierCurveTo(-15, -58, -7, -67, 4, -67);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1E160E";
  ctx.lineWidth = 1.9;
  ctx.stroke();
  ctx.fillStyle = crownGrad;
  ctx.beginPath();
  ctx.moveTo(-17, -57);
  ctx.lineTo(-4, -62);
  ctx.lineTo(-4, -72);
  ctx.lineTo(14, -72);
  ctx.lineTo(14, -61);
  ctx.lineTo(25, -55);
  ctx.lineTo(23, -47);
  ctx.quadraticCurveTo(5, -57, -15, -49);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#36230A";
  ctx.lineWidth = 1.7;
  ctx.stroke();
  drawTaperedStroke(
    ctx,
    sampleCubic(
      { x: -16, y: -54 },
      { x: -48, y: -68 + Math.sin(time * 5.6) * 8 },
      { x: -82, y: -50 - Math.cos(time * 5.6) * 9 },
      { x: -112, y: -60 },
      18
    ),
    4.6,
    "rgba(220, 176, 78, 0.86)",
    0.58
  );
  ctx.strokeStyle = "#20160E";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-10, -48);
  ctx.lineTo(1, -45);
  ctx.moveTo(9, -45);
  ctx.lineTo(20, -47);
  ctx.stroke();
  for (const [ex, rot] of [
    [-3, -0.16],
    [14, 0.16]
  ]) {
    ctx.fillStyle = "#18110A";
    ctx.beginPath();
    ctx.ellipse(ex, -43, 5, 2.5, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F7C94A";
    ctx.beginPath();
    ctx.arc(ex + 0.4, -43, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFDF4";
    ctx.beginPath();
    ctx.arc(ex + 1, -43.6, 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#26180B";
  ctx.beginPath();
  ctx.ellipse(3, -36, 2.5, 1.5, -0.35, 0, Math.PI * 2);
  ctx.ellipse(9, -36, 2.5, 1.5, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1D0D0B";
  ctx.beginPath();
  ctx.moveTo(-7, -30);
  ctx.quadraticCurveTo(6, -33, 18, -29);
  ctx.bezierCurveTo(15, -17, 10, -14, 5, -14);
  ctx.bezierCurveTo(-2, -15, -6, -21, -7, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8F2922";
  ctx.beginPath();
  ctx.ellipse(6, -20, 6.4, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F7F1E2";
  ctx.beginPath();
  ctx.moveTo(-4, -30);
  ctx.lineTo(-1.5, -25);
  ctx.lineTo(1, -29.5);
  ctx.lineTo(11, -29.5);
  ctx.lineTo(13.5, -25);
  ctx.lineTo(16, -30);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-1, -16);
  ctx.lineTo(0.8, -20.5);
  ctx.lineTo(2.4, -16);
  ctx.moveTo(9.5, -16);
  ctx.lineTo(11.2, -20.5);
  ctx.lineTo(13, -16);
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: 4, y: -17 },
      { x: 6, y: -9 },
      { x: 2, y: -2 }
    ],
    4.6,
    "#EFE5CE",
    0.5
  );
  ctx.restore();
  const hillGrad = ctx.createLinearGradient(0, h * 0.72, 0, h * 1.05);
  hillGrad.addColorStop(0, "#6B5C43");
  hillGrad.addColorStop(0.5, "#3A3224");
  hillGrad.addColorStop(1, "#191611");
  ctx.fillStyle = hillGrad;
  ctx.beginPath();
  ctx.moveTo(-w * 0.08, h * 1.06);
  ctx.quadraticCurveTo(w * 0.24, h * 0.72, w * 0.62, h * 1.06);
  ctx.closePath();
  ctx.fill();
  const reeds = [
    { x: 0.08, y: 0.87, len: 0.24, lean: -0.22, curl: 1 },
    { x: 0.16, y: 0.81, len: 0.3, lean: -0.09, curl: 1 },
    { x: 0.25, y: 0.79, len: 0.28, lean: 0.06, curl: -1 },
    { x: 0.34, y: 0.82, len: 0.25, lean: 0.2, curl: -1 },
    { x: 0.43, y: 0.89, len: 0.21, lean: 0.32, curl: -1 }
  ];
  for (let i = 0; i < reeds.length; i += 1) {
    const r = reeds[i];
    const sway = Math.sin(time * 2.4 + i * 1.1) * w * 0.014;
    const bx = r.x * w;
    const by = r.y * h;
    const tx = bx + r.lean * w * 0.22 + sway;
    const ty = by - r.len * h;
    const reedGrad = ctx.createLinearGradient(bx, by, tx, ty);
    reedGrad.addColorStop(0, "#1D1D16");
    reedGrad.addColorStop(0.58, "#3B542B");
    reedGrad.addColorStop(1, "#6E8F46");
    drawTaperedStroke(
      ctx,
      [
        { x: bx, y: by },
        { x: (bx + tx) * 0.5 + sway * 0.4, y: (by + ty) * 0.5 },
        { x: tx, y: ty }
      ],
      w * 68e-4,
      reedGrad,
      0.42
    );
    const curlPts = [];
    for (let k = 0; k <= 18; k += 1) {
      const u = k / 18;
      const ang = u * Math.PI * 2.4 * r.curl - Math.PI * 0.5;
      const rad = w * 0.017 * (1 - u * 0.74);
      curlPts.push({
        x: tx + Math.cos(ang) * rad,
        y: ty + Math.sin(ang) * rad
      });
    }
    drawTaperedStroke(ctx, curlPts, w * 44e-4, "#5E7E3D", 0.55);
  }
  ctx.restore();
}
function drawDoubtFaceoff(ctx, w, h, palette, time) {
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  const pulse = Math.sin(time * 3.1) * 4.5;
  const wind = Math.sin(time * 4) * 14;
  const clashGlow = ctx.createRadialGradient(
    w * 0.51,
    h * 0.46,
    w * 0.02,
    w * 0.51,
    h * 0.46,
    w * 0.44
  );
  clashGlow.addColorStop(0, `${palette.highlight}64`);
  clashGlow.addColorStop(0.5, "rgba(184, 152, 98, 0.16)");
  clashGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = clashGlow;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w * 0.34, h * 0.64 + pulse * 0.45 * s);
  ctx.scale(s * 1.06, s * 1.06);
  const empHairPts = sampleCubic(
    { x: -12, y: -162 },
    { x: -102, y: -212 + Math.sin(time * 4.5) * 10 },
    { x: -210, y: -188 - Math.cos(time * 4.2) * 12 },
    { x: -310 - wind, y: -158 },
    22
  );
  drawTaperedStroke(ctx, empHairPts, 17, "#161412", 0.52);
  const empRobeGrad = ctx.createLinearGradient(-220, -40, 130, 220);
  empRobeGrad.addColorStop(0, "#FCF6E8");
  empRobeGrad.addColorStop(0.45, "#E4D8BD");
  empRobeGrad.addColorStop(0.82, "#B3A182");
  empRobeGrad.addColorStop(1, "#76664E");
  ctx.fillStyle = empRobeGrad;
  ctx.beginPath();
  ctx.moveTo(-295, 260);
  ctx.bezierCurveTo(-265, 52, -185, -52, -44, -68);
  ctx.lineTo(106, -34);
  ctx.bezierCurveTo(156, 36, 172, 148, 160, 260);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 252, 244, 0.72)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-252, 130);
  ctx.bezierCurveTo(-215, -8, -145, -58, -46, -66);
  ctx.stroke();
  const mantleGrad = ctx.createLinearGradient(-150, -65, 95, 40);
  mantleGrad.addColorStop(0, "#363029");
  mantleGrad.addColorStop(0.6, "#1B1815");
  mantleGrad.addColorStop(1, "#0F0D0C");
  ctx.fillStyle = mantleGrad;
  ctx.beginPath();
  ctx.moveTo(-165, -40);
  ctx.bezierCurveTo(-80, -96, 65, -80, 118, -28);
  ctx.quadraticCurveTo(12, 22, -165, -40);
  ctx.closePath();
  ctx.fill();
  const goldGrad = ctx.createLinearGradient(-90, 20, 80, 165);
  goldGrad.addColorStop(0, "#FAE29A");
  goldGrad.addColorStop(0.55, "#C99B3E");
  goldGrad.addColorStop(1, "#7A591D");
  const armGrad = ctx.createLinearGradient(-130, 80, 85, 50);
  armGrad.addColorStop(0, "#322C26");
  armGrad.addColorStop(0.6, "#1A1715");
  armGrad.addColorStop(1, "#0E0C0B");
  ctx.fillStyle = armGrad;
  ctx.beginPath();
  ctx.moveTo(-148, 250);
  ctx.bezierCurveTo(-158, 130, -108, 42, -24, 34);
  ctx.lineTo(74, 48);
  ctx.bezierCurveTo(96, 86, 62, 134, 6, 134);
  ctx.lineTo(-42, 250);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(-98, 74);
  ctx.quadraticCurveTo(-66, 56, -42, 54);
  ctx.quadraticCurveTo(-24, 92, -36, 136);
  ctx.quadraticCurveTo(-72, 138, -102, 126);
  ctx.quadraticCurveTo(-110, 100, -98, 74);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(28, 22, 14, 0.7)";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 250, 218, 0.56)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-92, 82);
  ctx.quadraticCurveTo(-66, 66, -46, 64);
  ctx.stroke();
  ctx.strokeStyle = "rgba(230, 214, 184, 0.32)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(48, 74, 16, -0.5, 0.8);
  ctx.arc(54, 96, 14, -0.4, 0.9);
  ctx.stroke();
  const headGrad = ctx.createRadialGradient(22, -104, 10, 44, -82, 110);
  headGrad.addColorStop(0, "#FFFBF0");
  headGrad.addColorStop(0.6, "#EAE0C9");
  headGrad.addColorStop(0.88, "#BAA98B");
  headGrad.addColorStop(1, "#8A7A62");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(22, -166);
  ctx.bezierCurveTo(88, -166, 134, -124, 136, -74);
  ctx.bezierCurveTo(136, -22, 96, 8, 36, 4);
  ctx.lineTo(14, 12);
  ctx.lineTo(-4, -2);
  ctx.lineTo(-22, 2);
  ctx.bezierCurveTo(-40, -24, -46, -62, -38, -102);
  ctx.bezierCurveTo(-32, -148, -10, -166, 22, -166);
  ctx.closePath();
  ctx.fill();
  const clashRim = ctx.createLinearGradient(140, -120, 62, -48);
  clashRim.addColorStop(0, "rgba(255, 246, 206, 0.54)");
  clashRim.addColorStop(0.5, "rgba(255, 246, 206, 0)");
  clashRim.addColorStop(1, "rgba(42, 34, 24, 0.24)");
  ctx.fillStyle = clashRim;
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: 134, y: -74 },
      { x: 112, y: -14 },
      { x: 42, y: 4 },
      { x: 14, y: 12 },
      { x: -24, y: -22 }
    ],
    4.2,
    "rgba(20, 18, 16, 0.88)",
    0.45
  );
  ctx.fillStyle = "#191614";
  ctx.beginPath();
  ctx.arc(-8, -152, 24, 0, Math.PI * 2);
  ctx.arc(82, -156, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.roundRect(-24, -172, 46, 15, 5);
  ctx.fill();
  const patchGrad = ctx.createRadialGradient(84, -96, 4, 84, -96, 32);
  patchGrad.addColorStop(0, "#12100E");
  patchGrad.addColorStop(0.75, "rgba(24, 21, 18, 0.94)");
  patchGrad.addColorStop(1, "rgba(24, 21, 18, 0.14)");
  ctx.fillStyle = patchGrad;
  ctx.beginPath();
  ctx.moveTo(58, -108);
  ctx.quadraticCurveTo(86, -120, 114, -102);
  ctx.quadraticCurveTo(114, -80, 88, -74);
  ctx.quadraticCurveTo(58, -78, 58, -108);
  ctx.closePath();
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: 54, y: -120 },
      { x: 86, y: -116 },
      { x: 118, y: -101 }
    ],
    5,
    "#151311",
    0.55
  );
  ctx.fillStyle = "#FAF3E2";
  ctx.beginPath();
  ctx.ellipse(92, -97, 9.6, 5.4, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#A86E24";
  ctx.beginPath();
  ctx.arc(94.2, -97, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#181512";
  ctx.beginPath();
  ctx.arc(94.8, -97, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFDF5";
  ctx.beginPath();
  ctx.arc(92.8, -98.4, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1A1715";
  ctx.beginPath();
  ctx.ellipse(128, -68, 14, 10, 0.25, 0, Math.PI * 2);
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: 96, y: -22 },
      { x: 64, y: 18 },
      { x: 24, y: 46 }
    ],
    14,
    "#1A1715",
    0.52
  );
  drawTaperedStroke(
    ctx,
    [
      { x: 92, y: -18 },
      { x: 66, y: 14 },
      { x: 38, y: 34 }
    ],
    3.4,
    "rgba(246, 232, 192, 0.45)",
    0.6
  );
  ctx.restore();
  ctx.save();
  ctx.translate(w * 0.655, h * 0.61 - pulse * 0.5 * s);
  ctx.scale(s * 1.09, s * 1.09);
  const shaSmoke = ctx.createRadialGradient(-20, -45, 30, 10, -20, 310);
  shaSmoke.addColorStop(0, "rgba(9, 9, 9, 0.82)");
  shaSmoke.addColorStop(0.52, "rgba(18, 18, 17, 0.44)");
  shaSmoke.addColorStop(1, "rgba(12, 11, 10, 0)");
  ctx.fillStyle = shaSmoke;
  ctx.beginPath();
  ctx.arc(10, -20, 310, 0, Math.PI * 2);
  ctx.fill();
  for (let tIdx = 0; tIdx < 5; tIdx += 1) {
    const ty = -155 + tIdx * 64;
    const wave = Math.sin(time * 4.4 + tIdx * 1.4) * 14;
    const plumePts = sampleCubic(
      { x: 20 - tIdx * 8, y: ty },
      { x: 120, y: ty - 26 + wave },
      { x: 215, y: ty + 14 - wave * 0.8 },
      { x: 335 + wind, y: ty - 18 + tIdx * 8 },
      20
    );
    drawTaperedStroke(
      ctx,
      plumePts,
      22 - tIdx * 2.2,
      tIdx % 2 === 0 ? "rgba(10, 10, 10, 0.94)" : "rgba(28, 28, 26, 0.68)",
      0.52
    );
  }
  const shaBodyGrad = ctx.createLinearGradient(-175, -145, 250, 260);
  shaBodyGrad.addColorStop(0, "#090909");
  shaBodyGrad.addColorStop(0.45, "#191918");
  shaBodyGrad.addColorStop(0.85, "#272623");
  shaBodyGrad.addColorStop(1, "#0A0A0A");
  ctx.fillStyle = shaBodyGrad;
  ctx.beginPath();
  ctx.moveTo(-168, 268);
  ctx.bezierCurveTo(-184, 128, -148, 24, -104, -22);
  ctx.lineTo(132, -88);
  ctx.bezierCurveTo(222, -16, 274, 104, 290, 268);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#0B0B0B";
  ctx.beginPath();
  ctx.moveTo(-116, -138);
  ctx.lineTo(-102, -196);
  ctx.lineTo(-76, -166);
  ctx.lineTo(-42, -206);
  ctx.lineTo(-12, -172);
  ctx.lineTo(38, -214);
  ctx.lineTo(42, -164);
  ctx.lineTo(96, -184);
  ctx.lineTo(74, -132);
  ctx.closePath();
  ctx.fill();
  const shaHeadGrad = ctx.createLinearGradient(-158, -162, 106, 24);
  shaHeadGrad.addColorStop(0, "#59584E");
  shaHeadGrad.addColorStop(0.35, "#3B3B35");
  shaHeadGrad.addColorStop(0.72, "#1E1E1B");
  shaHeadGrad.addColorStop(1, "#0A0A0A");
  ctx.fillStyle = shaHeadGrad;
  ctx.beginPath();
  ctx.moveTo(-66, -174);
  ctx.bezierCurveTo(-124, -168, -160, -124, -158, -74);
  ctx.bezierCurveTo(-160, -40, -146, -10, -112, 12);
  ctx.bezierCurveTo(-72, 28, -18, 20, 34, 2);
  ctx.bezierCurveTo(88, -18, 106, -68, 94, -118);
  ctx.bezierCurveTo(80, -160, 12, -178, -66, -174);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#090909";
  ctx.beginPath();
  ctx.moveTo(-144, -106);
  ctx.lineTo(-92, -120);
  ctx.lineTo(-72, -88);
  ctx.lineTo(-102, -62);
  ctx.lineTo(-146, -76);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-158, -104);
  ctx.lineTo(-136, -122);
  ctx.lineTo(-148, -74);
  ctx.closePath();
  ctx.fill();
  for (const [fx, fy, len, hgt] of [
    [-68, -138, 168, 14],
    [-82, -96, 194, 18],
    [-62, -52, 182, 22],
    [-84, -10, 174, 16],
    [-40, 26, 160, 18]
  ]) {
    drawTaperedStroke(
      ctx,
      [
        { x: fx, y: fy },
        { x: fx + len * 0.45, y: fy - 8 + Math.sin(time * 3.8 + fy) * 4 },
        { x: fx + len, y: fy - 14 }
      ],
      hgt * 0.52,
      "#090909",
      0.42
    );
  }
  ctx.fillStyle = "#080808";
  ctx.beginPath();
  ctx.ellipse(-144, -56, 17, 11, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(130, 128, 116, 0.48)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-144, -68);
  ctx.lineTo(-124, -76);
  ctx.stroke();
  ctx.fillStyle = "#070707";
  ctx.beginPath();
  ctx.moveTo(-146, -24);
  ctx.quadraticCurveTo(-116, -34, -84, -18);
  ctx.quadraticCurveTo(-104, 4, -136, -2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#DBD8CC";
  for (const [tx, ty, th] of [
    [-136, -23, 12],
    [-124, -26, 9],
    [-112, -25, 10],
    [-98, -21, 13]
  ]) {
    ctx.beginPath();
    ctx.moveTo(tx - 4, ty);
    ctx.lineTo(tx, ty + th);
    ctx.lineTo(tx + 4, ty + 1);
    ctx.closePath();
    ctx.fill();
  }
  drawTaperedStroke(
    ctx,
    [
      { x: -154, y: -112 },
      { x: -124, y: -158 },
      { x: -58, y: -172 }
    ],
    3.6,
    "rgba(220, 218, 206, 0.44)",
    0.55
  );
  for (const [ex, ey, pts] of [
    [
      -108,
      -96,
      [
        [-126, -86],
        [-94, -104],
        [-102, -88]
      ]
    ],
    [
      -148,
      -94,
      [
        [-156, -98],
        [-141, -87],
        [-152, -88]
      ]
    ]
  ]) {
    const eyeHalo = ctx.createRadialGradient(ex, ey, 2, ex, ey, 26);
    eyeHalo.addColorStop(0, "rgba(255, 255, 252, 0.85)");
    eyeHalo.addColorStop(0.45, "rgba(235, 240, 246, 0.25)");
    eyeHalo.addColorStop(1, "rgba(235, 240, 246, 0)");
    ctx.fillStyle = eyeHalo;
    ctx.beginPath();
    ctx.arc(ex, ey, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < 2; i += 1) {
    const pts = [];
    for (let k = 0; k <= 14; k += 1) {
      const u = k / 14;
      pts.push({
        x: w * 0.506 + Math.sin(u * Math.PI * 2 + time * 4.5 + i * 2.4) * w * 0.016,
        y: h * (0.36 + u * 0.34)
      });
    }
    drawTaperedStroke(
      ctx,
      pts,
      w * 34e-4,
      i === 0 ? "rgba(250, 238, 202, 0.45)" : "rgba(18, 16, 15, 0.42)",
      0.65
    );
  }
  ctx.restore();
}
function drawDespairVortex(ctx, w, h, palette, time) {
  ctx.save();
  const cx = w * 0.44;
  const cy = h * 0.58;
  const s = Math.min(w / 1280, h / 720);
  const hopeBeam = ctx.createLinearGradient(cx, h * 0.02, cx, h * 0.8);
  hopeBeam.addColorStop(0, `${palette.highlight}72`);
  hopeBeam.addColorStop(0.55, `${palette.highlight}2A`);
  hopeBeam.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hopeBeam;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.1, -h * 0.05);
  ctx.lineTo(cx + w * 0.11, -h * 0.05);
  ctx.lineTo(cx + w * 0.23, h * 0.86);
  ctx.lineTo(cx - w * 0.18, h * 0.86);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  const poolGrad = ctx.createRadialGradient(0, 20, 28, 0, 22, 330);
  poolGrad.addColorStop(0, "rgba(14, 13, 12, 0.94)");
  poolGrad.addColorStop(0.55, "rgba(26, 24, 21, 0.74)");
  poolGrad.addColorStop(0.85, "rgba(42, 38, 32, 0.28)");
  poolGrad.addColorStop(1, "rgba(42, 38, 32, 0)");
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.ellipse(0, 22, 338, 208, -0.06, 0, Math.PI * 2);
  ctx.fill();
  for (let arm = 0; arm < 5; arm += 1) {
    const baseAngle = arm * (Math.PI * 2 / 5) + time * 0.9;
    const pts = [];
    for (let i = 0; i <= 26; i += 1) {
      const t = i / 26;
      const a = baseAngle + t * Math.PI * 2.15;
      const rx = 74 + t * 245;
      const ry = (42 + t * 145) * 0.94;
      pts.push({
        x: Math.cos(a) * rx,
        y: Math.sin(a) * ry + 18
      });
    }
    const alpha = arm % 2 === 0 ? 0.84 : 0.46;
    drawTaperedStroke(ctx, pts, 15 + arm % 2 * 7, `rgba(14, 13, 12, ${alpha})`, 0.58);
  }
  const struggle = Math.sin(time * 2.8) * 5;
  ctx.save();
  ctx.translate(0, -24 + struggle);
  const faceHalo = ctx.createRadialGradient(0, -96, 14, 0, -92, 95);
  faceHalo.addColorStop(0, "rgba(250, 240, 206, 0.55)");
  faceHalo.addColorStop(1, "rgba(250, 240, 206, 0)");
  ctx.fillStyle = faceHalo;
  ctx.beginPath();
  ctx.arc(0, -92, 95, 0, Math.PI * 2);
  ctx.fill();
  const torsoGrad = ctx.createLinearGradient(-64, -72, 64, 52);
  torsoGrad.addColorStop(0, "#F8F0DE");
  torsoGrad.addColorStop(0.55, "#D4C5A6");
  torsoGrad.addColorStop(1, "#584E3E");
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(-66, 52);
  ctx.bezierCurveTo(-76, -8, -58, -54, -46, -68);
  ctx.lineTo(46, -68);
  ctx.bezierCurveTo(58, -54, 76, -8, 66, 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1D1A17";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-36, -64);
  ctx.lineTo(14, 8);
  ctx.moveTo(36, -64);
  ctx.lineTo(-4, -14);
  ctx.stroke();
  const goldGrad = ctx.createLinearGradient(-85, -80, 85, -20);
  goldGrad.addColorStop(0, "#F8E195");
  goldGrad.addColorStop(0.55, "#C89B3E");
  goldGrad.addColorStop(1, "#75561C");
  for (const side of [-1, 1]) {
    const armShake = Math.sin(time * 3.8 + side) * 4;
    const armPts = sampleCubic(
      { x: side * 42, y: -52 },
      { x: side * 88, y: -64 + armShake },
      { x: side * 96, y: -96 + armShake },
      { x: side * 78, y: -130 + armShake },
      16
    );
    drawTaperedStroke(ctx, armPts, 17, "#181513", 0.35);
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(side * 90, -96 + armShake);
    ctx.lineTo(side * 83, -110 + armShake);
    ctx.stroke();
    ctx.fillStyle = "#141210";
    ctx.beginPath();
    ctx.ellipse(side * 74, -138 + armShake, 16, 12, side * 0.35, 0, Math.PI * 2);
    ctx.fill();
    for (let f = -1; f <= 2; f += 1) {
      const fx = side * (66 + f * 6.5);
      const fy = -146 + armShake - Math.abs(f) * 2;
      drawTaperedStroke(
        ctx,
        [
          { x: fx, y: fy + 8 },
          { x: fx - side * 2, y: fy - 5 },
          { x: fx - side * 5, y: fy - 14 }
        ],
        4.2,
        "#141210",
        0.55
      );
    }
    ctx.strokeStyle = "rgba(255, 246, 206, 0.52)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(side * 72, -142 + armShake, 12, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();
  }
  ctx.fillStyle = "#1A1715";
  ctx.beginPath();
  ctx.ellipse(0, -64, 58, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 244, 204, 0.45)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -64, 55, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.stroke();
  ctx.fillStyle = "#161412";
  ctx.beginPath();
  ctx.arc(-28, -122, 12.5, 0, Math.PI * 2);
  ctx.arc(28, -122, 12.5, 0, Math.PI * 2);
  ctx.arc(0, -134, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = goldGrad;
  ctx.fillRect(-9, -130, 18, 5);
  const faceGrad = ctx.createRadialGradient(0, -116, 4, 0, -96, 40);
  faceGrad.addColorStop(0, "#FFFDF2");
  faceGrad.addColorStop(0.58, "#EADDC0");
  faceGrad.addColorStop(0.88, "#AE9D7F");
  faceGrad.addColorStop(1, "#72644F");
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(0, -131);
  ctx.bezierCurveTo(22, -130, 32, -114, 30, -98);
  ctx.lineTo(38, -89);
  ctx.lineTo(32, -82);
  ctx.lineTo(35, -75);
  ctx.bezierCurveTo(24, -67, 12, -64, 0, -63);
  ctx.bezierCurveTo(-12, -64, -24, -67, -35, -75);
  ctx.lineTo(-32, -82);
  ctx.lineTo(-38, -89);
  ctx.lineTo(-30, -98);
  ctx.bezierCurveTo(-32, -114, -22, -130, 0, -131);
  ctx.closePath();
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "rgba(20, 18, 16, 0.94)";
    ctx.beginPath();
    ctx.moveTo(side * 4, -106);
    ctx.quadraticCurveTo(side * 13, -112, side * 23, -104);
    ctx.quadraticCurveTo(side * 24, -95, side * 15, -93);
    ctx.quadraticCurveTo(side * 6, -95, side * 4, -106);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFF9E8";
    ctx.beginPath();
    ctx.ellipse(side * 12, -104, 3.6, 2.6, side * -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#B87C26";
    ctx.beginPath();
    ctx.arc(side * 12, -104.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#181513";
  ctx.beginPath();
  ctx.ellipse(0, -88, 6.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: 0, y: -76 },
      { x: 10, y: -58 },
      { x: 24, y: -44 }
    ],
    6.8,
    "#1A1715",
    0.55
  );
  ctx.restore();
  const frontWavePts = [];
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    const x = -205 + t * 410;
    const y = 46 + Math.sin(t * Math.PI * 1.8 + time * 2.6) * 22 - Math.sin(t * Math.PI) * 24;
    frontWavePts.push({ x, y });
  }
  drawTaperedStroke(ctx, frontWavePts, 34, "rgba(13, 12, 11, 0.94)", 0.52);
  for (let d = 0; d < 12; d += 1) {
    const a = d * 0.55 + time * 1.3;
    const dist = 104 + d % 4 * 44;
    ctx.fillStyle = d % 3 === 0 ? "rgba(232, 220, 194, 0.44)" : "rgba(16, 15, 13, 0.72)";
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(a) * dist * 1.15,
      Math.sin(a) * dist * 0.58 + 26,
      7 + d % 3 * 4,
      3.5 + d % 2 * 2,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.restore();
  const vineGrad = ctx.createLinearGradient(w * 0.72, 0, w * 1.02, h);
  vineGrad.addColorStop(0, "#221E18");
  vineGrad.addColorStop(0.5, "#13120F");
  vineGrad.addColorStop(1, "#090908");
  const vineCurves = [
    sampleCubic(
      { x: w * 0.85, y: -h * 0.06 },
      { x: w * 0.78 + Math.sin(time * 1.2) * 10, y: h * 0.34 },
      { x: w * 0.87, y: h * 0.72 },
      { x: w * 0.82, y: h * 1.08 },
      20
    ),
    sampleCubic(
      { x: w * 0.95, y: -h * 0.04 },
      { x: w * 0.88 - Math.cos(time * 1.1) * 8, y: h * 0.44 },
      { x: w * 0.93, y: h * 0.78 },
      { x: w * 0.97, y: h * 1.08 },
      20
    ),
    sampleCubic(
      { x: w * 0.73, y: h * 1.08 },
      { x: w * 0.81, y: h * 0.76 },
      { x: w * 0.92, y: h * 0.56 },
      { x: w * 1.06, y: h * 0.44 },
      18
    )
  ];
  for (const pts of vineCurves) {
    drawTaperedStroke(ctx, pts, w * 0.017, vineGrad, 0.28);
  }
  ctx.restore();
}
function drawPerchedCraneTree(ctx, w, h, palette, time) {
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  const breeze = Math.sin(time * 1.45) * 6;
  const halo = ctx.createRadialGradient(w * 0.56, h * 0.34, w * 0.04, w * 0.56, h * 0.36, w * 0.5);
  halo.addColorStop(0, `${palette.highlight}72`);
  halo.addColorStop(0.55, `${palette.highlight}22`);
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);
  const moundGrad = ctx.createLinearGradient(w * 0.16, h * 0.68, w * 0.48, h * 1.08);
  moundGrad.addColorStop(0, "#4E4B35");
  moundGrad.addColorStop(0.45, "#2A281E");
  moundGrad.addColorStop(1, "#12120E");
  ctx.fillStyle = moundGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.04, h * 1.08);
  ctx.bezierCurveTo(w * 0.14, h * 0.78, w * 0.28, h * 0.66, w * 0.44, h * 0.74);
  ctx.bezierCurveTo(w * 0.54, h * 0.79, w * 0.62, h * 0.92, w * 0.68, h * 1.08);
  ctx.closePath();
  ctx.fill();
  const barkGrad = ctx.createLinearGradient(w * 0.22, h * 0.85, w * 0.78, h * 0.26);
  barkGrad.addColorStop(0, "#14120F");
  barkGrad.addColorStop(0.45, "#2C261B");
  barkGrad.addColorStop(0.82, "#3E3624");
  barkGrad.addColorStop(1, "#1E1B14");
  const mainTrunk = sampleCubic(
    { x: w * 0.27, y: h * 0.98 },
    { x: w * 0.31, y: h * 0.68 },
    { x: w * 0.47, y: h * 0.46 },
    { x: w * 0.36, y: h * 0.2 },
    26
  );
  drawTaperedStroke(ctx, mainTrunk, w * 0.032, barkGrad, 0.38);
  drawTaperedStroke(
    ctx,
    sampleCubic(
      { x: w * 0.28, y: h * 0.84 },
      { x: w * 0.36, y: h * 0.82 },
      { x: w * 0.44, y: h * 0.88 },
      { x: w * 0.52, y: h * 0.96 },
      18
    ),
    w * 0.015,
    barkGrad,
    0.45
  );
  drawTaperedStroke(
    ctx,
    sampleCubic(
      { x: w * 0.36, y: h * 0.52 },
      { x: w * 0.28, y: h * 0.45 },
      { x: w * 0.22, y: h * 0.46 },
      { x: w * 0.14, y: h * 0.39 },
      20
    ),
    w * 0.016,
    barkGrad,
    0.44
  );
  drawTaperedStroke(
    ctx,
    sampleCubic(
      { x: w * 0.41, y: h * 0.38 },
      { x: w * 0.48, y: h * 0.3 },
      { x: w * 0.54, y: h * 0.31 },
      { x: w * 0.62, y: h * 0.25 },
      20
    ),
    w * 0.013,
    barkGrad,
    0.45
  );
  const perchBranch = sampleCubic(
    { x: w * 0.38, y: h * 0.54 },
    { x: w * 0.54, y: h * 0.52 },
    { x: w * 0.68, y: h * 0.47 },
    { x: w * 0.92, y: h * 0.44 },
    26
  );
  drawTaperedStroke(ctx, perchBranch, w * 0.017, barkGrad, 0.38);
  const extraTwigs = [
    sampleCubic({ x: w * 0.25, y: h * 0.45 }, { x: w * 0.2, y: h * 0.36 }, { x: w * 0.13, y: h * 0.34 }, { x: w * 0.09, y: h * 0.26 }, 16),
    sampleCubic({ x: w * 0.36, y: h * 0.32 }, { x: w * 0.3, y: h * 0.24 }, { x: w * 0.25, y: h * 0.19 }, { x: w * 0.22, y: h * 0.12 }, 16),
    sampleCubic({ x: w * 0.47, y: h * 0.31 }, { x: w * 0.52, y: h * 0.22 }, { x: w * 0.57, y: h * 0.17 }, { x: w * 0.64, y: h * 0.13 }, 16),
    sampleCubic({ x: w * 0.58, y: h * 0.5 }, { x: w * 0.66, y: h * 0.56 }, { x: w * 0.74, y: h * 0.55 }, { x: w * 0.8, y: h * 0.52 }, 14),
    sampleCubic({ x: w * 0.31, y: h * 0.74 }, { x: w * 0.22, y: h * 0.78 }, { x: w * 0.14, y: h * 0.85 }, { x: w * 0.08, y: h * 0.94 }, 16)
  ];
  for (const tw of extraTwigs) {
    drawTaperedStroke(ctx, tw, w * 72e-4, barkGrad, 0.46);
  }
  ctx.strokeStyle = "rgba(232, 210, 152, 0.48)";
  ctx.lineWidth = Math.max(2, w * 22e-4);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * 0.52);
  ctx.bezierCurveTo(w * 0.58, h * 0.5, w * 0.72, h * 0.45, w * 0.88, h * 0.43);
  ctx.moveTo(w * 0.29, h * 0.86);
  ctx.bezierCurveTo(w * 0.33, h * 0.66, w * 0.45, h * 0.48, w * 0.39, h * 0.28);
  ctx.stroke();
  const canopyClusters = [
    { x: 0.18, y: 0.39, rx: 0.13, ry: 0.068, seed: 1 },
    { x: 0.32, y: 0.27, rx: 0.15, ry: 0.082, seed: 2 },
    { x: 0.46, y: 0.21, rx: 0.16, ry: 0.085, seed: 3 },
    { x: 0.6, y: 0.26, rx: 0.14, ry: 0.072, seed: 4 },
    { x: 0.37, y: 0.38, rx: 0.14, ry: 0.065, seed: 5 },
    { x: 0.26, y: 0.2, rx: 0.12, ry: 0.064, seed: 6 }
  ];
  for (const c of canopyClusters) {
    drawPainterlyFoliageCluster(
      ctx,
      c.x * w + breeze * (c.seed % 2 === 0 ? 0.45 : -0.3),
      c.y * h,
      c.rx * w,
      c.ry * h,
      c.seed
    );
  }
  for (let v = 0; v < 8; v += 1) {
    const vx = w * (0.14 + v * 0.095);
    const vy = h * (v > 4 ? 0.47 : 0.35 + v % 2 * 0.05);
    const len = h * (0.14 + v % 3 * 0.05);
    const sw = Math.sin(time * 1.7 + v * 1.1) * w * 0.011;
    drawTaperedStroke(
      ctx,
      [
        { x: vx, y: vy },
        { x: vx + sw * 0.5, y: vy + len * 0.55 },
        { x: vx + sw, y: vy + len }
      ],
      w * 22e-4,
      "rgba(52, 58, 34, 0.65)",
      0.7
    );
  }
  ctx.save();
  const px = w * 0.7;
  const py = h * 0.466;
  ctx.translate(px, py);
  ctx.scale(s * 1.14, s * 1.14);
  const headBob = Math.sin(time * 1.9) * 3.2;
  const plumeSway = Math.sin(time * 2.6) * 7;
  const craneGlow = ctx.createRadialGradient(-8, -72, 10, -8, -68, 134);
  craneGlow.addColorStop(0, "rgba(255, 240, 192, 0.56)");
  craneGlow.addColorStop(0.55, "rgba(216, 68, 46, 0.16)");
  craneGlow.addColorStop(1, "rgba(216, 68, 46, 0)");
  ctx.fillStyle = craneGlow;
  ctx.beginPath();
  ctx.arc(-8, -68, 134, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#381C18";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-6, -54);
  ctx.lineTo(-11, -24);
  ctx.lineTo(-6, 4);
  ctx.moveTo(-12, 3);
  ctx.lineTo(-1, 5);
  ctx.moveTo(8, -52);
  ctx.lineTo(5, -22);
  ctx.lineTo(14, 3);
  ctx.moveTo(8, 3);
  ctx.lineTo(19, 4);
  ctx.stroke();
  const tailPlumes = [
    { pts: sampleCubic({ x: 24, y: -56 }, { x: 54, y: -38 }, { x: 78, y: -4 + plumeSway * 0.5 }, { x: 102, y: 26 + plumeSway }, 16), w: 7.4, col: "rgba(186, 40, 28, 0.88)" },
    { pts: sampleCubic({ x: 26, y: -60 }, { x: 64, y: -44 }, { x: 90, y: -16 + plumeSway * 0.4 }, { x: 118, y: 8 + plumeSway * 0.8 }, 16), w: 5.6, col: "rgba(218, 56, 36, 0.78)" },
    { pts: sampleCubic({ x: 20, y: -52 }, { x: 44, y: -26 }, { x: 60, y: 8 + plumeSway * 0.6 }, { x: 74, y: 38 + plumeSway * 1.1 }, 16), w: 5, col: "rgba(154, 32, 24, 0.82)" },
    { pts: sampleCubic({ x: 28, y: -58 }, { x: 58, y: -32 }, { x: 82, y: 4 + plumeSway * 0.55 }, { x: 96, y: 34 + plumeSway * 0.9 }, 16), w: 3.4, col: "rgba(244, 152, 62, 0.58)" }
  ];
  for (const tp of tailPlumes) {
    drawTaperedStroke(ctx, tp.pts, tp.w, tp.col, 0.58);
  }
  const bodyGrad = ctx.createLinearGradient(-34, -90, 52, -38);
  bodyGrad.addColorStop(0, "#EBE4D4");
  bodyGrad.addColorStop(0.38, "#AEA9A0");
  bodyGrad.addColorStop(0.75, "#66635E");
  bodyGrad.addColorStop(1, "#262422");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-34, -68);
  ctx.bezierCurveTo(-18, -96, 26, -94, 52, -58);
  ctx.bezierCurveTo(30, -38, -14, -38, -34, -68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(28, 25, 23, 0.88)";
  ctx.beginPath();
  ctx.moveTo(14, -76);
  ctx.quadraticCurveTo(38, -74, 54, -56);
  ctx.quadraticCurveTo(36, -44, 16, -48);
  ctx.closePath();
  ctx.fill();
  const wingTipGrad = ctx.createLinearGradient(20, -64, 62, -46);
  wingTipGrad.addColorStop(0, "rgba(218, 52, 34, 0.92)");
  wingTipGrad.addColorStop(1, "rgba(156, 28, 20, 0.35)");
  ctx.fillStyle = wingTipGrad;
  ctx.beginPath();
  ctx.moveTo(22, -62);
  ctx.quadraticCurveTo(44, -62, 62, -48);
  ctx.quadraticCurveTo(42, -42, 24, -48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 250, 234, 0.72)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, -70);
  ctx.bezierCurveTo(-14, -92, 18, -90, 42, -68);
  ctx.stroke();
  ctx.strokeStyle = "rgba(202, 46, 32, 0.85)";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(4, -68, 12.5, 0.25, Math.PI * 1.78);
  ctx.stroke();
  const neckPts = sampleCubic(
    { x: -24, y: -70 },
    { x: -42, y: -96 + headBob * 0.4 },
    { x: -32, y: -126 + headBob * 0.8 },
    { x: -46, y: -144 + headBob },
    18
  );
  drawTaperedStroke(ctx, neckPts, 9.8, "#CFC9BC", 0.3);
  drawTaperedStroke(ctx, neckPts.slice(2, 15), 3.6, "rgba(255, 250, 236, 0.62)", 0.55);
  drawTaperedStroke(ctx, neckPts.slice(4), 3.2, "rgba(34, 31, 28, 0.45)", 0.55);
  for (let c = 0; c < 4; c += 1) {
    const crestPts = [
      { x: -44, y: -148 + headBob },
      { x: -20 + c * 6, y: -158 - c * 4 + headBob + plumeSway * 0.2 },
      { x: 8 + c * 8, y: -152 - c * 6 + headBob + plumeSway * 0.35 }
    ];
    drawTaperedStroke(
      ctx,
      crestPts,
      4.4 - c * 0.55,
      c === 3 ? "rgba(248, 184, 72, 0.82)" : c === 0 ? "#D43626" : "#A6241B",
      0.58
    );
  }
  ctx.fillStyle = "#DED8CA";
  ctx.beginPath();
  ctx.ellipse(-48, -144 + headBob, 14.5, 10, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#CA3022";
  ctx.beginPath();
  ctx.ellipse(-44, -150 + headBob, 11.5, 5.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1B1715";
  ctx.beginPath();
  ctx.ellipse(-52, -145 + headBob, 5.2, 3.8, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FCE69B";
  ctx.beginPath();
  ctx.arc(-52, -145 + headBob, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#181412";
  ctx.beginPath();
  ctx.arc(-52.8, -145 + headBob, 1.3, 0, Math.PI * 2);
  ctx.fill();
  const beakGrad = ctx.createLinearGradient(-58, -144 + headBob, -96, -138 + headBob);
  beakGrad.addColorStop(0, "#1D1917");
  beakGrad.addColorStop(0.62, "#2A1D1A");
  beakGrad.addColorStop(1, "#C43224");
  ctx.fillStyle = beakGrad;
  ctx.beginPath();
  ctx.moveTo(-58, -148 + headBob);
  ctx.lineTo(-98, -138 + headBob);
  ctx.lineTo(-58, -140 + headBob);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(252, 238, 210, 0.5)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-60, -146.5 + headBob);
  ctx.lineTo(-91, -139 + headBob);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}
function drawWaterReflection(ctx, w, h, palette, time) {
  ctx.save();
  const cx = w * 0.5;
  const cy = h * 0.5;
  const s = Math.min(w / 1280, h / 720);
  const mirrorGrad = ctx.createRadialGradient(cx, cy * 1.04, w * 0.06, cx, cy, w * 0.64);
  mirrorGrad.addColorStop(0, `${palette.highlight}96`);
  mirrorGrad.addColorStop(0.42, "#9A8B6B");
  mirrorGrad.addColorStop(0.76, "#4D4636");
  mirrorGrad.addColorStop(1, "#191813");
  ctx.fillStyle = mirrorGrad;
  ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
  const inkPools = [
    { x: 0.14, y: 0.2, rx: 0.25, ry: 0.11, rot: -0.1 },
    { x: 0.86, y: 0.18, rx: 0.24, ry: 0.1, rot: 0.12 },
    { x: 0.12, y: 0.8, rx: 0.26, ry: 0.13, rot: 0.08 },
    { x: 0.88, y: 0.82, rx: 0.25, ry: 0.12, rot: -0.09 },
    { x: 0.5, y: 0.08, rx: 0.34, ry: 0.12, rot: 0.02 }
  ];
  for (let i = 0; i < inkPools.length; i += 1) {
    const p = inkPools[i];
    const drift = Math.sin(time * 0.8 + i * 1.5) * w * 0.012;
    const poolGrad = ctx.createRadialGradient(
      p.x * w + drift,
      p.y * h,
      w * 0.02,
      p.x * w + drift,
      p.y * h,
      p.rx * w
    );
    poolGrad.addColorStop(0, "rgba(16, 15, 13, 0.86)");
    poolGrad.addColorStop(0.65, "rgba(26, 24, 19, 0.56)");
    poolGrad.addColorStop(1, "rgba(26, 24, 19, 0)");
    ctx.fillStyle = poolGrad;
    ctx.beginPath();
    ctx.ellipse(p.x * w + drift, p.y * h, p.rx * w, p.ry * h, p.rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(cx, cy + h * 0.015);
  ctx.scale(s * 1.06, s * 1.06);
  const rippleShift = Math.sin(time * 2.2) * 4.2;
  const hopeAura = ctx.createRadialGradient(0, -18, 18, 0, -10, 175);
  hopeAura.addColorStop(0, "rgba(255, 240, 194, 0.42)");
  hopeAura.addColorStop(0.55, "rgba(218, 174, 96, 0.16)");
  hopeAura.addColorStop(1, "rgba(218, 174, 96, 0)");
  ctx.fillStyle = hopeAura;
  ctx.beginPath();
  ctx.arc(0, -14, 175, 0, Math.PI * 2);
  ctx.fill();
  const refBodyGrad = ctx.createRadialGradient(0, 165, 32, 0, 145, 290);
  refBodyGrad.addColorStop(0, "rgba(14, 13, 12, 0.92)");
  refBodyGrad.addColorStop(0.58, "rgba(22, 20, 17, 0.72)");
  refBodyGrad.addColorStop(1, "rgba(22, 20, 17, 0)");
  ctx.fillStyle = refBodyGrad;
  ctx.beginPath();
  ctx.moveTo(-285 + rippleShift, 285);
  ctx.bezierCurveTo(-242, 132, -158, 76, -74, 66);
  ctx.quadraticCurveTo(0, 86, 74, 66);
  ctx.bezierCurveTo(158, 76, 242, 132, 285 - rippleShift, 285);
  ctx.closePath();
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.strokeStyle = "rgba(216, 174, 82, 0.34)";
    ctx.lineWidth = 5.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(side * 64 + rippleShift * 0.3, 72);
    ctx.quadraticCurveTo(side * 34 + rippleShift * 0.4, 135, side * 12 + rippleShift * 0.5, 215);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(14, 13, 12, 0.92)";
  ctx.beginPath();
  ctx.arc(-68 + rippleShift * 0.25, -56, 24, 0, Math.PI * 2);
  ctx.arc(68 + rippleShift * 0.25, -56, 24, 0, Math.PI * 2);
  ctx.ellipse(rippleShift * 0.25, -72, 54, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(16, 15, 13, 0.88)";
  ctx.beginPath();
  ctx.ellipse(rippleShift * 0.2, -104, 20, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(222, 182, 86, 0.52)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-26 + rippleShift * 0.2, -100);
  ctx.lineTo(26 + rippleShift * 0.2, -106);
  ctx.stroke();
  const refFaceGrad = ctx.createRadialGradient(-8, -12, 10, 0, -4, 94);
  refFaceGrad.addColorStop(0, "rgba(246, 236, 212, 0.9)");
  refFaceGrad.addColorStop(0.55, "rgba(198, 186, 154, 0.74)");
  refFaceGrad.addColorStop(0.86, "rgba(74, 66, 52, 0.58)");
  refFaceGrad.addColorStop(1, "rgba(18, 17, 14, 0.2)");
  ctx.fillStyle = refFaceGrad;
  ctx.beginPath();
  ctx.moveTo(0, -74);
  ctx.bezierCurveTo(54, -72, 76, -38, 72, -4);
  ctx.lineTo(86, 12);
  ctx.lineTo(70, 30);
  ctx.bezierCurveTo(48, 54, 24, 66, 0, 68);
  ctx.bezierCurveTo(-24, 66, -48, 54, -70, 30);
  ctx.lineTo(-86, 12);
  ctx.lineTo(-72, -4);
  ctx.bezierCurveTo(-76, -38, -54, -72, 0, -74);
  ctx.closePath();
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "rgba(15, 14, 12, 0.92)";
    ctx.beginPath();
    ctx.moveTo(side * 9 + rippleShift * 0.4, -26);
    ctx.quadraticCurveTo(side * 28 + rippleShift * 0.4, -36, side * 49 + rippleShift * 0.4, -23);
    ctx.quadraticCurveTo(side * 50 + rippleShift * 0.4, -4, side * 32 + rippleShift * 0.4, 0);
    ctx.quadraticCurveTo(side * 12 + rippleShift * 0.4, -4, side * 9 + rippleShift * 0.4, -26);
    ctx.closePath();
    ctx.fill();
    drawTaperedStroke(
      ctx,
      [
        { x: side * 8 + rippleShift * 0.35, y: -32 },
        { x: side * 28 + rippleShift * 0.35, y: -42 },
        { x: side * 52 + rippleShift * 0.35, y: -32 }
      ],
      3.5,
      "rgba(16, 14, 12, 0.86)",
      0.55
    );
    ctx.fillStyle = "rgba(252, 244, 218, 0.94)";
    ctx.beginPath();
    ctx.ellipse(side * 27 + rippleShift * 0.4, -17, 7.2, 4, side * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(204, 142, 44, 0.9)";
    ctx.beginPath();
    ctx.arc(side * 27 + rippleShift * 0.4, -17, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(24, 20, 16, 0.92)";
    ctx.beginPath();
    ctx.arc(side * 27 + rippleShift * 0.4, -17, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(18, 16, 14, 0.9)";
  ctx.beginPath();
  ctx.ellipse(rippleShift * 0.45, 12, 13.5, 8.2, 0, 0, Math.PI * 2);
  ctx.fill();
  drawTaperedStroke(
    ctx,
    [
      { x: -38 + rippleShift * 0.4, y: 31 },
      { x: rippleShift * 0.4, y: 22 },
      { x: 38 + rippleShift * 0.4, y: 31 }
    ],
    5.4,
    "rgba(18, 16, 14, 0.86)",
    0.55
  );
  drawTaperedStroke(
    ctx,
    [
      { x: rippleShift * 0.4, y: 38 },
      { x: rippleShift * 0.65, y: 74 },
      { x: rippleShift * 0.95, y: 112 }
    ],
    11.5,
    "rgba(16, 15, 13, 0.78)",
    0.5
  );
  for (let row = 0; row < 9; row += 1) {
    const ry = -126 + row * 34;
    const waveX = Math.sin(time * 2.4 + row * 1.15) * 20;
    ctx.fillStyle = row % 2 === 0 ? "rgba(246, 236, 208, 0.16)" : "rgba(18, 17, 14, 0.22)";
    ctx.beginPath();
    ctx.ellipse(waveX, ry, 174 - Math.abs(row - 4) * 18, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let r = 0; r < 4; r += 1) {
    const phase = (time * 0.34 + r * 0.25) % 1;
    const rx = 74 + phase * 360;
    const ry = rx * 0.52;
    const alpha = Math.sin(phase * Math.PI) * 0.42;
    ctx.strokeStyle = `rgba(246, 236, 206, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 2.4 * (1 - phase * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -4, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  const lotuses = [
    { x: 0.22, y: 0.68, sc: 1.05, ph: 0.2 },
    { x: 0.79, y: 0.62, sc: 0.92, ph: 1.8 },
    { x: 0.72, y: 0.28, sc: 0.78, ph: 3.1 },
    { x: 0.26, y: 0.32, sc: 0.72, ph: 4.5 }
  ];
  for (const l of lotuses) {
    const lx = l.x * w + Math.sin(time * 0.9 + l.ph) * w * 8e-3;
    const ly = l.y * h + Math.cos(time * 1.1 + l.ph) * h * 6e-3;
    const ls = l.sc * s;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.scale(ls, ls);
    const padGrad = ctx.createRadialGradient(-8, -4, 4, 0, 0, 42);
    padGrad.addColorStop(0, "#465232");
    padGrad.addColorStop(0.75, "#262E1D");
    padGrad.addColorStop(1, "rgba(18, 20, 14, 0.85)");
    ctx.fillStyle = padGrad;
    ctx.beginPath();
    ctx.ellipse(0, 4, 42, 24, 0.12, 0.22, Math.PI * 2 - 0.18);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    for (let p = -2; p <= 2; p += 1) {
      const ang = p * 0.36;
      const petGrad = ctx.createLinearGradient(0, 0, Math.sin(ang) * 26, -24);
      petGrad.addColorStop(0, "#D8B696");
      petGrad.addColorStop(0.5, "#FBF4E4");
      petGrad.addColorStop(1, "#FFFDF7");
      ctx.fillStyle = petGrad;
      ctx.beginPath();
      ctx.ellipse(Math.sin(ang) * 14, -4 - Math.abs(p) * 1.5, 8.5, 16, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#E6B84C";
    ctx.beginPath();
    ctx.arc(0, -4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
export {
  drawDespairVortex,
  drawDoubtFaceoff,
  drawEmperorCloseup,
  drawMonkeyKing,
  drawPerchedCraneTree,
  drawWaterReflection
};
