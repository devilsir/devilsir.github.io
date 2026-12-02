function drawOrganicCloudBank(ctx, cx, cy, rx, ry, color, highlight, time, seed) {
  ctx.save();
  const drift = Math.sin(time * 0.25 + seed) * rx * 0.08;
  ctx.translate(cx + drift, cy);
  const grad = ctx.createRadialGradient(0, -ry * 0.15, rx * 0.08, 0, 0, rx * 1.15);
  grad.addColorStop(0, color);
  grad.addColorStop(0.68, color);
  grad.addColorStop(1, "rgba(30, 28, 22, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-rx * 0.95, ry * 0.35);
  ctx.bezierCurveTo(-rx * 1.05, -ry * 0.28, -rx * 0.55, -ry * 0.86, -rx * 0.12, -ry * 0.62);
  ctx.bezierCurveTo(rx * 0.18, -ry * 1.05, rx * 0.78, -ry * 0.82, rx * 0.96, -ry * 0.18);
  ctx.bezierCurveTo(rx * 1.12, ry * 0.28, rx * 0.62, ry * 0.64, rx * 0.14, ry * 0.48);
  ctx.bezierCurveTo(-rx * 0.28, ry * 0.7, -rx * 0.82, ry * 0.65, -rx * 0.95, ry * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = highlight;
  ctx.lineWidth = Math.max(1.5, ry * 0.06);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-rx * 0.52, -ry * 0.12);
  ctx.quadraticCurveTo(-rx * 0.18, -ry * 0.54, rx * 0.24, -ry * 0.28);
  ctx.quadraticCurveTo(rx * 0.52, -ry * 0.08, rx * 0.32, ry * 0.14);
  ctx.quadraticCurveTo(rx * 0.14, ry * 0.26, rx * 0.08, ry * 0.05);
  ctx.stroke();
  ctx.restore();
}
function drawJaggedMountain(ctx, pts, topColor, bottomColor, ridgeColor) {
  if (pts.length < 3) return;
  let minY = pts[0][1];
  let maxY = pts[0][1];
  for (const [, y] of pts) {
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  ctx.save();
  const grad = ctx.createLinearGradient(0, minY, 0, maxY);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.62, bottomColor);
  grad.addColorStop(1, "rgba(24, 22, 18, 0.92)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  pts.forEach(([x, y], idx) => idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = ridgeColor;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  for (let i = 1; i < pts.length - 2; i += 2) {
    const [px, py] = pts[i];
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(px + 18, py + (maxY - py) * 0.38, px + 34, maxY * 0.96);
    ctx.stroke();
  }
  ctx.restore();
}
function drawCurvedThorn(ctx, x0, y0, cx1, cy1, cx2, cy2, x1, y1, baseWidth, color = "#12100E", amberVein = false, pulse = 0.7, serrated = false) {
  const steps = 20;
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const mt = 1 - t;
    const x = mt * mt * mt * x0 + 3 * mt * mt * t * cx1 + 3 * mt * t * t * cx2 + t * t * t * x1;
    const y = mt * mt * mt * y0 + 3 * mt * mt * t * cy1 + 3 * mt * t * t * cy2 + t * t * t * y1;
    pts.push({ x, y });
  }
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
    const barb = serrated && i > 2 && i < steps - 2 && i % 3 === 0 ? 1.55 : 1;
    const halfW = baseWidth * Math.pow(1 - u, 1.32) * (0.9 + 0.14 * Math.sin(u * Math.PI * 6));
    left.push({ x: p.x + nx * halfW * barb, y: p.y + ny * halfW * barb });
    right.push({ x: p.x - nx * halfW, y: p.y - ny * halfW });
  }
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  for (let i = 1; i < left.length; i += 1) ctx.lineTo(left[i].x, left[i].y);
  for (let i = right.length - 1; i >= 0; i -= 1) ctx.lineTo(right[i].x, right[i].y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (amberVein) {
    ctx.beginPath();
    for (let i = 1; i < Math.floor(pts.length * 0.72); i += 1) {
      const p = pts[i];
      const wobble = Math.sin(i * 1.9) * baseWidth * 0.12;
      if (i === 1) ctx.moveTo(p.x + wobble, p.y);
      else ctx.lineTo(p.x + wobble, p.y);
    }
    ctx.strokeStyle = `rgba(232, 108, 22, ${0.58 * pulse})`;
    ctx.lineWidth = Math.max(1.8, baseWidth * 0.22);
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 202, 96, ${0.78 * pulse})`;
    ctx.lineWidth = Math.max(0.8, baseWidth * 0.08);
    ctx.stroke();
  }
  ctx.restore();
}
function drawAmberOrb(ctx, cx, cy, r, pulse = 1, includeInnerTree = false, time = 0) {
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, r * 0.35, cx, cy, r * 2.2);
  halo.addColorStop(0, `rgba(240, 126, 26, ${0.44 * pulse})`);
  halo.addColorStop(0.55, `rgba(196, 74, 14, ${0.18 * pulse})`);
  halo.addColorStop(1, "rgba(180, 60, 10, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  const grad = ctx.createRadialGradient(
    cx - r * 0.28,
    cy - r * 0.32,
    r * 0.08,
    cx,
    cy,
    r * 1.04
  );
  grad.addColorStop(0, "#FFE6A8");
  grad.addColorStop(0.24, "#F59A2B");
  grad.addColorStop(0.66, "#C84C14");
  grad.addColorStop(0.92, "#74200A");
  grad.addColorStop(1, "#3B0F06");
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  if (includeInnerTree) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
    ctx.clip();
    const innerGlow = ctx.createRadialGradient(
      cx - r * 0.25,
      cy - r * 0.2,
      r * 0.05,
      cx,
      cy + r * 0.1,
      r * 0.95
    );
    innerGlow.addColorStop(0, "rgba(255, 240, 198, 0.88)");
    innerGlow.addColorStop(0.45, "rgba(244, 134, 34, 0.38)");
    innerGlow.addColorStop(1, "rgba(62, 16, 6, 0.72)");
    ctx.fillStyle = innerGlow;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = "#1E0D08";
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.36, cy + r * 0.92);
    ctx.quadraticCurveTo(cx - r * 0.14, cy + r * 0.45, cx - r * 0.06, cy + r * 0.12);
    ctx.quadraticCurveTo(cx + r * 0.05, cy - r * 0.18, cx - r * 0.16, cy - r * 0.48);
    ctx.quadraticCurveTo(cx + r * 0.04, cy - r * 0.42, cx + r * 0.14, cy - r * 0.1);
    ctx.quadraticCurveTo(cx + r * 0.22, cy + r * 0.45, cx + r * 0.38, cy + r * 0.92);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#240E08";
    ctx.lineWidth = Math.max(2, r * 0.052);
    ctx.lineCap = "round";
    const branchAngles = [-2.5, -1.9, -1.1, -0.45, 0.2];
    branchAngles.forEach((ang, idx) => {
      const sway = Math.sin(time * 0.7 + idx) * 0.06;
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.02, cy - r * 0.08);
      ctx.quadraticCurveTo(
        cx + Math.cos(ang + sway) * r * 0.45,
        cy + Math.sin(ang + sway) * r * 0.48 - r * 0.15,
        cx + Math.cos(ang + 0.45 + sway) * r * 0.68,
        cy + Math.sin(ang + 0.45 + sway) * r * 0.65 - r * 0.1
      );
      ctx.stroke();
    });
    ctx.save();
    ctx.translate(cx + r * 0.28, cy - r * 0.08 + Math.sin(time * 1.1) * r * 0.02);
    ctx.rotate(-0.35);
    ctx.fillStyle = "rgba(28, 11, 6, 0.9)";
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.14, r * 0.055, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 224, 152, 0.45)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.02, -r * 0.08, r * 0.12, r * 0.04, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  ctx.strokeStyle = "rgba(255, 212, 134, 0.65)";
  ctx.lineWidth = Math.max(1.2, r * 0.045);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.96, -Math.PI * 0.88, -Math.PI * 0.18);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 248, 228, 0.88)";
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.36, cy - r * 0.38, r * 0.22, r * 0.12, -0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 178, 72, 0.42)";
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.14, cy + r * 0.56, r * 0.36, r * 0.12, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawMantidWarrior(ctx, x, y, scale, flip, time, phase, trappedAmber = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * scale, scale);
  const struggleBoost = 1 + trappedAmber * 0.75;
  const flutter = Math.sin(time * 28 * struggleBoost + phase) * 0.22;
  const flutterTrail = Math.sin(time * 28 * struggleBoost + phase - 0.55) * 0.22;
  const lunge = Math.sin(time * 2.6 + phase) * (trappedAmber > 0.2 ? 2.5 : 5);
  const mandibleSnap = Math.abs(Math.sin(time * 5.2 + phase)) * 5.5;
  ctx.save();
  ctx.translate(-8, -58 + lunge * 0.3);
  for (let wIdx = 0; wIdx < 2; wIdx += 1) {
    const baseAngle = -0.72 - wIdx * 0.36;
    const sign = wIdx === 0 ? 1 : -0.82;
    ctx.save();
    ctx.rotate(baseAngle + flutterTrail * sign);
    ctx.fillStyle = "rgba(176, 224, 114, 0.22)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-24, -26, -72, -28, -94, -5);
    ctx.bezierCurveTo(-66, 15, -26, 13, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.rotate(baseAngle + flutter * sign);
    const wingGrad = ctx.createLinearGradient(0, 0, -90, -20);
    wingGrad.addColorStop(0, "rgba(218, 246, 146, 0.84)");
    wingGrad.addColorStop(0.45, "rgba(142, 186, 82, 0.54)");
    wingGrad.addColorStop(0.85, "rgba(84, 116, 48, 0.28)");
    wingGrad.addColorStop(1, "rgba(54, 72, 32, 0.08)");
    ctx.fillStyle = wingGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-26, -26, -70, -28, -94, -4);
    ctx.bezierCurveTo(-66, 16, -26, 13, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(24, 34, 14, 0.82)";
    ctx.lineWidth = 1.45;
    ctx.stroke();
    ctx.strokeStyle = "rgba(34, 48, 20, 0.65)";
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-3, -1);
    ctx.quadraticCurveTo(-40, -10, -82, -5);
    ctx.moveTo(-22, -5);
    ctx.lineTo(-56, -18);
    ctx.moveTo(-34, -5);
    ctx.lineTo(-68, -14);
    ctx.moveTo(-30, -2);
    ctx.lineTo(-60, 8);
    ctx.moveTo(-48, -3);
    ctx.lineTo(-76, 4);
    ctx.stroke();
    ctx.strokeStyle = "rgba(245, 255, 205, 0.56)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.quadraticCurveTo(-38, -20, -76, -12);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  const abdGrad = ctx.createLinearGradient(-12, -30, -64, 18);
  abdGrad.addColorStop(0, "#2A261C");
  abdGrad.addColorStop(0.5, "#191611");
  abdGrad.addColorStop(1, "#0E0D0A");
  ctx.fillStyle = abdGrad;
  ctx.beginPath();
  ctx.moveTo(-8, -28);
  ctx.bezierCurveTo(-34, -22, -54, -4, -66, 18);
  ctx.quadraticCurveTo(-38, 20, -8, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#0A0907";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = "rgba(218, 152, 62, 0.72)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -16);
  ctx.quadraticCurveTo(-20, -8, -15, -2);
  ctx.moveTo(-35, -7);
  ctx.quadraticCurveTo(-32, 2, -26, 8);
  ctx.moveTo(-48, 3);
  ctx.quadraticCurveTo(-45, 10, -40, 15);
  ctx.stroke();
  const legGrad = ctx.createLinearGradient(-20, -24, 24, 66);
  legGrad.addColorStop(0, "#2C271E");
  legGrad.addColorStop(0.5, "#161410");
  legGrad.addColorStop(1, "#0C0B09");
  ctx.fillStyle = legGrad;
  ctx.beginPath();
  ctx.moveTo(-12, -22);
  ctx.lineTo(-38, 4);
  ctx.lineTo(-28, 12);
  ctx.lineTo(-4, -14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, -22);
  ctx.lineTo(28, 4);
  ctx.lineTo(18, 12);
  ctx.lineTo(-2, -14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#13110E";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.lineJoin = "miter";
  ctx.beginPath();
  ctx.moveTo(-32, 7);
  ctx.lineTo(-14, 40);
  ctx.lineTo(-28, 64);
  ctx.moveTo(23, 7);
  ctx.lineTo(14, 42);
  ctx.lineTo(30, 65);
  ctx.stroke();
  ctx.strokeStyle = "rgba(192, 146, 72, 0.52)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-31, 6);
  ctx.lineTo(-18, 32);
  ctx.moveTo(22, 6);
  ctx.lineTo(16, 32);
  ctx.stroke();
  const thoraxGrad = ctx.createLinearGradient(-18, -74, 18, -20);
  thoraxGrad.addColorStop(0, "#363225");
  thoraxGrad.addColorStop(0.45, "#1B1914");
  thoraxGrad.addColorStop(1, "#0E0D0A");
  ctx.fillStyle = thoraxGrad;
  ctx.beginPath();
  ctx.moveTo(-16, -22);
  ctx.lineTo(-16, -68 + lunge * 0.25);
  ctx.quadraticCurveTo(0, -78 + lunge * 0.25, 18, -70 + lunge * 0.25);
  ctx.lineTo(15, -22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#0A0907";
  ctx.lineWidth = 1.8;
  ctx.stroke();
  const pauldronGrad = ctx.createLinearGradient(-30, -84, 10, -60);
  pauldronGrad.addColorStop(0, "#6B5C38");
  pauldronGrad.addColorStop(0.55, "#342F21");
  pauldronGrad.addColorStop(1, "#15130E");
  ctx.fillStyle = pauldronGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -60 + lunge * 0.25);
  ctx.lineTo(-32, -82 + lunge * 0.25);
  ctx.lineTo(-10, -74 + lunge * 0.25);
  ctx.lineTo(-4, -84 + lunge * 0.25);
  ctx.lineTo(12, -68 + lunge * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(224, 182, 92, 0.56)";
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = "#5F5739";
  for (let r = 0; r < 3; r += 1) {
    const ry = -60 + r * 10 + lunge * 0.25;
    ctx.beginPath();
    ctx.moveTo(-4, ry);
    ctx.lineTo(12 - r * 1.2, ry - 2);
    ctx.lineTo(10 - r * 1.2, ry + 6);
    ctx.lineTo(-4, ry + 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.save();
  ctx.translate(12, -79 + lunge * 0.35);
  ctx.rotate(Math.sin(time * 3.2 + phase) * 0.09);
  const headGrad = ctx.createLinearGradient(-18, -22, 24, 14);
  headGrad.addColorStop(0, "#3D3726");
  headGrad.addColorStop(0.5, "#191712");
  headGrad.addColorStop(1, "#0B0A08");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(-12, 8);
  ctx.lineTo(-20, -14);
  ctx.lineTo(6, -22);
  ctx.lineTo(25, -4);
  ctx.lineTo(14, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#090806";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = "#241F16";
  ctx.beginPath();
  ctx.moveTo(12, 6);
  ctx.lineTo(27, 13 + mandibleSnap * 0.6);
  ctx.lineTo(10, 14);
  ctx.closePath();
  ctx.moveTo(15, 2);
  ctx.lineTo(29, 4 - mandibleSnap * 0.3);
  ctx.lineTo(16, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#181510";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-8, -13);
  ctx.quadraticCurveTo(-28, -34, -46, -29);
  ctx.moveTo(2, -17);
  ctx.quadraticCurveTo(-12, -39, -30, -40);
  ctx.stroke();
  ctx.strokeStyle = "rgba(182, 152, 84, 0.45)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-10, -16);
  ctx.quadraticCurveTo(-26, -32, -42, -29);
  ctx.stroke();
  const eyeHalo = ctx.createRadialGradient(9, -4, 1, 9, -4, 12);
  eyeHalo.addColorStop(0, "rgba(255, 210, 82, 0.72)");
  eyeHalo.addColorStop(0.55, "rgba(232, 132, 24, 0.24)");
  eyeHalo.addColorStop(1, "rgba(200, 90, 12, 0)");
  ctx.fillStyle = eyeHalo;
  ctx.beginPath();
  ctx.arc(9, -4, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFC646";
  ctx.beginPath();
  ctx.ellipse(9, -4, 5.8, 3.4, -0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFF7D4";
  ctx.beginPath();
  ctx.ellipse(7.5, -5.2, 2, 1, -0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(8, -56 + lunge * 0.35);
  ctx.rotate(-0.42 + Math.sin(time * 3.1 + phase) * 0.14);
  ctx.strokeStyle = "#181511";
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-38, 46);
  ctx.lineTo(68, -68);
  ctx.stroke();
  const bladeGrad = ctx.createLinearGradient(52, -52, 92, -92);
  bladeGrad.addColorStop(0, "#3C3426");
  bladeGrad.addColorStop(0.55, "#1A1712");
  bladeGrad.addColorStop(1, "#5A4A2E");
  ctx.fillStyle = bladeGrad;
  ctx.beginPath();
  ctx.moveTo(52, -52);
  ctx.lineTo(94, -94);
  ctx.quadraticCurveTo(84, -64, 72, -56);
  ctx.lineTo(78, -50);
  ctx.quadraticCurveTo(66, -42, 56, -44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(246, 206, 118, 0.78)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(56, -56);
  ctx.lineTo(92, -92);
  ctx.stroke();
  ctx.strokeStyle = "#151310";
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(22, -14);
  ctx.lineTo(34, -28);
  ctx.stroke();
  ctx.restore();
  if (trappedAmber > 0.05) {
    const aGrad = ctx.createRadialGradient(-6, 22, 6, 0, 32, 64);
    aGrad.addColorStop(0, `rgba(255, 222, 118, ${0.82 * trappedAmber})`);
    aGrad.addColorStop(0.48, `rgba(232, 112, 24, ${0.88 * trappedAmber})`);
    aGrad.addColorStop(0.86, `rgba(148, 44, 10, ${0.9 * trappedAmber})`);
    aGrad.addColorStop(1, `rgba(82, 20, 6, ${0.88 * trappedAmber})`);
    ctx.fillStyle = aGrad;
    ctx.beginPath();
    ctx.moveTo(-50, 66);
    ctx.quadraticCurveTo(-44, 10 - trappedAmber * 28, -8, 6 - trappedAmber * 28);
    ctx.quadraticCurveTo(32, 2 - trappedAmber * 22, 50, 66);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(250, 168, 48, ${0.72 * trappedAmber})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-22, 10 - trappedAmber * 22);
    ctx.quadraticCurveTo(-28, -18, -14, -46);
    ctx.moveTo(16, 12 - trappedAmber * 18);
    ctx.quadraticCurveTo(28, -12, 18, -36);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 242, 198, ${0.55 * trappedAmber})`;
    ctx.beginPath();
    ctx.arc(-18, 34 - trappedAmber * 8, 3.2, 0, Math.PI * 2);
    ctx.arc(14, 24 - trappedAmber * 10, 2.4, 0, Math.PI * 2);
    ctx.arc(4, 44 - trappedAmber * 6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 240, 188, ${0.74 * trappedAmber})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-10, 26 - trappedAmber * 10, 18, -Math.PI * 0.82, -Math.PI * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}
function drawNiuzaoPerched(ctx, x, y, scale, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const breath = Math.sin(time * 1.45) * 2.6;
  const spiritPulse = 0.8 + 0.2 * Math.sin(time * 2.6);
  const windWave = Math.sin(time * 2.9);
  const outerAura = ctx.createRadialGradient(-24, -36, 16, -16, -24, 215);
  outerAura.addColorStop(0, `rgba(174, 252, 255, ${0.42 * spiritPulse})`);
  outerAura.addColorStop(0.32, `rgba(54, 210, 238, ${0.26 * spiritPulse})`);
  outerAura.addColorStop(0.65, `rgba(22, 108, 148, ${0.12 * spiritPulse})`);
  outerAura.addColorStop(1, "rgba(12, 54, 82, 0)");
  ctx.fillStyle = outerAura;
  ctx.beginPath();
  ctx.arc(-16, -24, 215, 0, Math.PI * 2);
  ctx.fill();
  const crestGlow = ctx.createRadialGradient(-52, -52 + breath, 10, -48, -44 + breath, 128);
  crestGlow.addColorStop(0, `rgba(218, 254, 255, ${0.38 * spiritPulse})`);
  crestGlow.addColorStop(0.48, `rgba(58, 214, 242, ${0.18 * spiritPulse})`);
  crestGlow.addColorStop(1, "rgba(24, 120, 160, 0)");
  ctx.fillStyle = crestGlow;
  ctx.beginPath();
  ctx.arc(-48, -44 + breath, 128, 0, Math.PI * 2);
  ctx.fill();
  const ribbonSpecs = [
    { sx: -24, sy: -74, len: 142, amp: 14, width: 15, phase: 0.2 },
    { sx: 4, sy: -78, len: 158, amp: 18, width: 18, phase: 1.3 },
    { sx: 32, sy: -58, len: 132, amp: 15, width: 14, phase: 2.4 },
    { sx: 54, sy: -32, len: 122, amp: 12, width: 12, phase: 3.5 },
    { sx: -66, sy: -42, len: 92, amp: 10, width: 10, phase: 4.2 }
  ];
  for (const r of ribbonSpecs) {
    const w1 = Math.sin(time * 2.5 + r.phase) * r.amp;
    const w2 = Math.cos(time * 2.1 + r.phase) * r.amp * 1.15;
    const ribGrad = ctx.createLinearGradient(r.sx, r.sy + breath, r.sx + r.len, r.sy - 26 + w2);
    ribGrad.addColorStop(0, `rgba(176, 252, 255, ${0.42 * spiritPulse})`);
    ribGrad.addColorStop(0.45, `rgba(62, 206, 236, ${0.24 * spiritPulse})`);
    ribGrad.addColorStop(1, "rgba(32, 142, 186, 0)");
    ctx.fillStyle = ribGrad;
    ctx.beginPath();
    ctx.moveTo(r.sx, r.sy + breath - r.width * 0.45);
    ctx.bezierCurveTo(
      r.sx + r.len * 0.34,
      r.sy + breath - r.width * 0.8 + w1,
      r.sx + r.len * 0.72,
      r.sy - 14 + w2 - r.width * 0.4,
      r.sx + r.len,
      r.sy - 24 + w2
    );
    ctx.bezierCurveTo(
      r.sx + r.len * 0.68,
      r.sy - 6 + w2 + r.width * 0.38,
      r.sx + r.len * 0.3,
      r.sy + breath + r.width * 0.6 + w1,
      r.sx,
      r.sy + breath + r.width * 0.45
    );
    ctx.closePath();
    ctx.fill();
  }
  for (const [hx, hy, hr] of [
    [-31, 47, 16],
    [0, 47, 15],
    [24, 46, 15],
    [58, 45, 16]
  ]) {
    const hoofGlow = ctx.createRadialGradient(hx, hy, 2, hx, hy, hr * 1.6);
    hoofGlow.addColorStop(0, `rgba(156, 248, 255, ${0.44 * spiritPulse})`);
    hoofGlow.addColorStop(0.55, `rgba(48, 198, 228, ${0.18 * spiritPulse})`);
    hoofGlow.addColorStop(1, "rgba(24, 110, 150, 0)");
    ctx.fillStyle = hoofGlow;
    ctx.beginPath();
    ctx.ellipse(hx, hy, hr * 1.6, hr * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const rearLegGrad = ctx.createLinearGradient(8, -44, 64, 48);
  rearLegGrad.addColorStop(0, "rgba(30, 56, 72, 0.88)");
  rearLegGrad.addColorStop(0.45, "rgba(16, 26, 36, 0.92)");
  rearLegGrad.addColorStop(0.85, "rgba(20, 42, 56, 0.84)");
  rearLegGrad.addColorStop(1, "rgba(62, 162, 192, 0.56)");
  ctx.fillStyle = rearLegGrad;
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(18, 45);
  ctx.lineTo(31, 46);
  ctx.lineTo(36, 16);
  ctx.lineTo(52, 46);
  ctx.lineTo(65, 44);
  ctx.lineTo(63, -16);
  ctx.quadraticCurveTo(44, -46, 8, -44);
  ctx.closePath();
  ctx.fill();
  const frontLegGrad = ctx.createLinearGradient(-44, 4, 12, 48);
  frontLegGrad.addColorStop(0, "rgba(22, 38, 52, 0.92)");
  frontLegGrad.addColorStop(0.7, "rgba(14, 24, 34, 0.9)");
  frontLegGrad.addColorStop(1, "rgba(72, 184, 212, 0.62)");
  ctx.fillStyle = frontLegGrad;
  ctx.beginPath();
  ctx.moveTo(-42, 6);
  ctx.lineTo(-38, 46);
  ctx.lineTo(-24, 46);
  ctx.lineTo(-18, 16);
  ctx.lineTo(-6, 46);
  ctx.lineTo(6, 46);
  ctx.lineTo(8, 6);
  ctx.closePath();
  ctx.fill();
  const humpGrad = ctx.createLinearGradient(-56, -86 + breath, 66, 26);
  humpGrad.addColorStop(0, "rgba(98, 206, 228, 0.88)");
  humpGrad.addColorStop(0.24, "rgba(38, 86, 108, 0.92)");
  humpGrad.addColorStop(0.58, "rgba(16, 28, 40, 0.94)");
  humpGrad.addColorStop(0.88, "rgba(12, 18, 28, 0.92)");
  humpGrad.addColorStop(1, "rgba(42, 118, 146, 0.72)");
  ctx.fillStyle = humpGrad;
  ctx.beginPath();
  ctx.moveTo(-56, -8 + breath * 0.4);
  ctx.lineTo(-46, -56 + breath);
  ctx.lineTo(-24, -76 + breath);
  ctx.lineTo(-8, -70 + breath);
  ctx.lineTo(12, -84 + breath);
  ctx.lineTo(38, -64 + breath * 0.8);
  ctx.lineTo(64, -36 + breath * 0.4);
  ctx.lineTo(56, 16 + windWave * 1.5);
  ctx.lineTo(34, 26 + windWave * 2);
  ctx.lineTo(14, 18);
  ctx.lineTo(-14, 27 + windWave * 1.8);
  ctx.lineTo(-42, 18);
  ctx.closePath();
  ctx.fill();
  const innerSpirit = ctx.createRadialGradient(-16, -34 + breath, 4, -8, -28 + breath, 58);
  innerSpirit.addColorStop(0, `rgba(166, 250, 255, ${0.42 * spiritPulse})`);
  innerSpirit.addColorStop(0.52, `rgba(52, 186, 216, ${0.22 * spiritPulse})`);
  innerSpirit.addColorStop(1, "rgba(18, 56, 78, 0)");
  ctx.fillStyle = innerSpirit;
  ctx.beginPath();
  ctx.ellipse(-6, -26 + breath, 54, 42, -0.2, 0, Math.PI * 2);
  ctx.fill();
  const maneRimGrad = ctx.createLinearGradient(-44, -82 + breath, 44, -22 + breath);
  maneRimGrad.addColorStop(0, "rgba(186, 252, 255, 0.78)");
  maneRimGrad.addColorStop(0.5, "rgba(84, 198, 224, 0.56)");
  maneRimGrad.addColorStop(1, "rgba(28, 78, 102, 0.22)");
  ctx.fillStyle = maneRimGrad;
  ctx.beginPath();
  ctx.moveTo(-40, -50 + breath);
  ctx.lineTo(-22, -76 + breath);
  ctx.lineTo(-6, -64 + breath);
  ctx.lineTo(14, -82 + breath);
  ctx.lineTo(34 + windWave * 3, -60 + breath);
  ctx.lineTo(14, -44 + breath);
  ctx.lineTo(-14, -48 + breath);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(154, 246, 255, ${0.55 * spiritPulse})`;
  ctx.lineWidth = 2.1;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i += 1) {
    const mx = -34 + i * 15;
    const my = -52 + Math.abs(i - 2) * 5 + breath;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.quadraticCurveTo(
      mx + 8 + windWave * 2.5,
      my + 22,
      mx + 4 + windWave * 4.5,
      my + 42
    );
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(204, 254, 255, ${0.82 * spiritPulse})`;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-46, -55 + breath);
  ctx.lineTo(-24, -76 + breath);
  ctx.lineTo(-8, -70 + breath);
  ctx.lineTo(12, -84 + breath);
  ctx.lineTo(38, -64 + breath * 0.8);
  ctx.lineTo(62, -37 + breath * 0.4);
  ctx.stroke();
  const tailTipX = 90 + Math.cos(time * 2.3) * 6;
  const tailTipY = 26 + Math.sin(time * 2.1) * 7;
  ctx.strokeStyle = "rgba(18, 30, 42, 0.92)";
  ctx.lineWidth = 6.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(60, -14);
  ctx.quadraticCurveTo(84, 2 + windWave * 5, tailTipX, tailTipY);
  ctx.stroke();
  const tailGlow = ctx.createRadialGradient(tailTipX, tailTipY, 2, tailTipX, tailTipY, 22);
  tailGlow.addColorStop(0, `rgba(176, 252, 255, ${0.72 * spiritPulse})`);
  tailGlow.addColorStop(0.55, `rgba(54, 206, 236, ${0.32 * spiritPulse})`);
  tailGlow.addColorStop(1, "rgba(24, 110, 150, 0)");
  ctx.fillStyle = tailGlow;
  ctx.beginPath();
  ctx.arc(tailTipX, tailTipY, 22, 0, Math.PI * 2);
  ctx.fill();
  const headGrad = ctx.createLinearGradient(-78, -56 + breath, -30, 8 + breath);
  headGrad.addColorStop(0, "rgba(46, 98, 122, 0.94)");
  headGrad.addColorStop(0.45, "rgba(18, 30, 44, 0.95)");
  headGrad.addColorStop(1, "rgba(12, 16, 24, 0.95)");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(-36, -54 + breath);
  ctx.quadraticCurveTo(-68, -50 + breath, -78, -18 + breath);
  ctx.quadraticCurveTo(-74, 8 + breath, -44, 4 + breath);
  ctx.quadraticCurveTo(-26, -16 + breath, -36, -54 + breath);
  ctx.closePath();
  ctx.fill();
  const breathDrift = time * 0.45 % 1;
  const breathGrad = ctx.createRadialGradient(
    -84 - breathDrift * 32,
    -6 + breath + breathDrift * 10,
    2,
    -84 - breathDrift * 32,
    -6 + breath + breathDrift * 10,
    22 + breathDrift * 14
  );
  breathGrad.addColorStop(0, `rgba(182, 252, 255, ${(1 - breathDrift) * 0.34})`);
  breathGrad.addColorStop(1, "rgba(64, 206, 236, 0)");
  ctx.fillStyle = breathGrad;
  ctx.beginPath();
  ctx.arc(-84 - breathDrift * 32, -6 + breath + breathDrift * 10, 22 + breathDrift * 14, 0, Math.PI * 2);
  ctx.fill();
  const rearHornGrad = ctx.createLinearGradient(-46, -50 + breath, -152, -92 + breath);
  rearHornGrad.addColorStop(0, "#1D2C3A");
  rearHornGrad.addColorStop(0.6, "#3B647A");
  rearHornGrad.addColorStop(1, "#A6F4FF");
  ctx.fillStyle = rearHornGrad;
  ctx.beginPath();
  ctx.moveTo(-48, -46 + breath);
  ctx.bezierCurveTo(-92, -38, -126, -56, -152, -92 + breath);
  ctx.bezierCurveTo(-122, -70, -86, -52, -44, -58 + breath);
  ctx.closePath();
  ctx.fill();
  const frontHornGrad = ctx.createLinearGradient(-52, -40 + breath, -164, -82 + breath);
  frontHornGrad.addColorStop(0, "#111A24");
  frontHornGrad.addColorStop(0.55, "#254458");
  frontHornGrad.addColorStop(0.88, "#5ECBE0");
  frontHornGrad.addColorStop(1, "#D8FEFF");
  ctx.fillStyle = frontHornGrad;
  ctx.beginPath();
  ctx.moveTo(-54, -38 + breath);
  ctx.bezierCurveTo(-98, -28, -138, -46, -164, -82 + breath);
  ctx.bezierCurveTo(-132, -58, -94, -44, -48, -48 + breath);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(176, 252, 255, ${0.84 * spiritPulse})`;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-56, -42 + breath);
  ctx.bezierCurveTo(-98, -36, -134, -52, -160, -80 + breath);
  ctx.stroke();
  ctx.strokeStyle = `rgba(116, 238, 255, ${0.58 * spiritPulse})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-52, -51 + breath);
  ctx.bezierCurveTo(-92, -44, -122, -62, -148, -89 + breath);
  ctx.stroke();
  const ex = -58;
  const ey = -28 + breath;
  const eyeGlow = ctx.createRadialGradient(ex, ey, 1, ex, ey, 30);
  eyeGlow.addColorStop(0, `rgba(226, 255, 255, ${0.98 * spiritPulse})`);
  eyeGlow.addColorStop(0.28, `rgba(68, 228, 255, ${0.72 * spiritPulse})`);
  eyeGlow.addColorStop(0.65, `rgba(28, 148, 215, ${0.26 * spiritPulse})`);
  eyeGlow.addColorStop(1, "rgba(20, 96, 165, 0)");
  ctx.fillStyle = eyeGlow;
  ctx.beginPath();
  ctx.arc(ex, ey, 30, 0, Math.PI * 2);
  ctx.fill();
  const flareGrad = ctx.createLinearGradient(ex - 26, ey - 3, ex + 26, ey + 3);
  flareGrad.addColorStop(0, "rgba(128, 246, 255, 0)");
  flareGrad.addColorStop(0.5, `rgba(232, 255, 255, ${0.92 * spiritPulse})`);
  flareGrad.addColorStop(1, "rgba(128, 246, 255, 0)");
  ctx.fillStyle = flareGrad;
  ctx.beginPath();
  ctx.ellipse(ex, ey, 26, 2.2, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F2FFFF";
  ctx.beginPath();
  ctx.ellipse(ex, ey, 5.6, 3, -0.22, 0, Math.PI * 2);
  ctx.fill();
  for (let m = 0; m < 14; m += 1) {
    const u = (time * 0.28 + m * 0.13) % 1;
    const mx = -110 + m * 37 % 190 + Math.sin(time * 2.2 + m) * 10;
    const my = 32 - u * 155;
    const alpha = Math.sin(u * Math.PI) * 0.85 * spiritPulse;
    const mr = 1.6 + m % 3 * 1.15;
    ctx.fillStyle = `rgba(182, 252, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawMoonWithMist(ctx, mx, my, r, time, strongMist = true) {
  ctx.save();
  const halo = ctx.createRadialGradient(mx, my, r * 0.72, mx, my, r * 2.1);
  halo.addColorStop(0, "rgba(244, 236, 214, 0.42)");
  halo.addColorStop(0.5, "rgba(222, 212, 186, 0.16)");
  halo.addColorStop(1, "rgba(200, 190, 165, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(mx, my, r * 2.1, 0, Math.PI * 2);
  ctx.fill();
  const moonGrad = ctx.createRadialGradient(mx - r * 0.18, my - r * 0.2, r * 0.08, mx, my, r);
  moonGrad.addColorStop(0, "#F7F1E2");
  moonGrad.addColorStop(0.75, "#EAE0C9");
  moonGrad.addColorStop(1, "#D7CBAE");
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.arc(mx, my, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(148, 138, 114, 0.12)";
  ctx.beginPath();
  ctx.ellipse(mx + r * 0.22, my - r * 0.16, r * 0.24, r * 0.18, 0.4, 0, Math.PI * 2);
  ctx.ellipse(mx - r * 0.28, my + r * 0.24, r * 0.18, r * 0.14, -0.3, 0, Math.PI * 2);
  ctx.fill();
  if (strongMist) {
    const drift = Math.sin(time * 0.55) * r * 0.14;
    ctx.strokeStyle = "rgba(218, 210, 192, 0.5)";
    ctx.lineCap = "round";
    ctx.lineWidth = r * 0.14;
    ctx.beginPath();
    ctx.moveTo(mx - r * 1.35 + drift, my + r * 0.62);
    ctx.quadraticCurveTo(mx - r * 0.1 + drift, my + r * 0.18, mx + r * 1.45 + drift, my + r * 0.78);
    ctx.stroke();
    ctx.strokeStyle = "rgba(136, 128, 110, 0.34)";
    ctx.lineWidth = r * 0.06;
    ctx.beginPath();
    ctx.moveTo(mx - r * 1.2 - drift * 0.7, my + r * 0.76);
    ctx.quadraticCurveTo(mx + r * 0.05 - drift * 0.7, my + r * 0.36, mx + r * 1.3 - drift * 0.7, my + r * 0.92);
    ctx.stroke();
  }
  ctx.restore();
}
function drawCirclingBirds(ctx, cx, cy, spreadX, spreadY, count, time) {
  ctx.save();
  ctx.strokeStyle = "rgba(20, 18, 15, 0.76)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i += 1) {
    const ang = time * (0.45 + i % 3 * 0.12) + i * 1.15;
    const bx = cx + Math.cos(ang) * spreadX * (0.4 + i % 4 * 0.22);
    const by = cy + Math.sin(ang * 1.3) * spreadY * (0.35 + i % 3 * 0.26);
    const flap = Math.sin(time * 7 + i * 2.3) * 3.5;
    const s = 5 + i % 3 * 2;
    ctx.beginPath();
    ctx.moveTo(bx - s, by - flap);
    ctx.quadraticCurveTo(bx - s * 0.35, by - 3, bx, by);
    ctx.quadraticCurveTo(bx + s * 0.35, by - 3, bx + s, by - flap);
    ctx.stroke();
  }
  ctx.restore();
}
function drawSerpentsSpineWall(ctx, w, h, time, withShaohao = true) {
  ctx.save();
  const wallGrad = ctx.createLinearGradient(0, h * 0.38, w * 0.6, h);
  wallGrad.addColorStop(0, "#34322B");
  wallGrad.addColorStop(0.5, "#211F1B");
  wallGrad.addColorStop(1, "#11100E");
  ctx.fillStyle = wallGrad;
  ctx.beginPath();
  ctx.moveTo(-w * 0.04, h * 0.56);
  ctx.quadraticCurveTo(w * 0.2, h * 0.38, w * 0.56, h * 0.92);
  ctx.lineTo(w * 0.62, h * 1.04);
  ctx.lineTo(-w * 0.04, h * 1.04);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#292721";
  const merlonCount = 19;
  for (let i = 0; i < merlonCount; i += 1) {
    const t = i / (merlonCount - 1);
    const mt = 1 - t;
    const x = mt * mt * (-w * 0.04) + 2 * mt * t * (w * 0.2) + t * t * (w * 0.56);
    const y = mt * mt * (h * 0.56) + 2 * mt * t * (h * 0.38) + t * t * (h * 0.92);
    const tx = 2 * mt * (w * 0.24) + 2 * t * (w * 0.36);
    const ty = 2 * mt * (-h * 0.18) + 2 * t * (h * 0.54);
    const angle = Math.atan2(ty, tx);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillRect(-w * 0.011, -h * 0.026, w * 0.02, h * 0.028);
    ctx.restore();
  }
  if (withShaohao) {
    const sx = w * 0.21;
    const sy = h * 0.486;
    const sway = Math.sin(time * 1.6) * 2;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = "#12110F";
    ctx.beginPath();
    ctx.moveTo(-11, 2);
    ctx.lineTo(-9, -26);
    ctx.quadraticCurveTo(-2, -32, 7, -26);
    ctx.lineTo(12, 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -33, 8.5, 0, Math.PI * 2);
    ctx.arc(-6.5, -40, 3.2, 0, Math.PI * 2);
    ctx.arc(6.5, -40, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#181613";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, -24);
    ctx.quadraticCurveTo(16, -22 + sway, 24, -14 + sway);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function drawMonkeyKingBust(ctx, cx, cy, scale, expression, time) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const bob = Math.sin(time * 3.1) * 2.5;
  const furWind = Math.sin(time * 4.2) * 3.2;
  const jawAnim = Math.sin(time * 6.4) * (expression === "scared" ? 3.2 : 1.6);
  ctx.translate(0, bob);
  const maneGrad = ctx.createLinearGradient(-88, -74, 82, 122);
  maneGrad.addColorStop(0, "#EDF3EF");
  maneGrad.addColorStop(0.45, "#AEBDB9");
  maneGrad.addColorStop(0.82, "#627270");
  maneGrad.addColorStop(1, "#3B4645");
  ctx.fillStyle = maneGrad;
  ctx.beginPath();
  ctx.moveTo(-84, 112);
  ctx.lineTo(-106 + furWind * 0.5, 56);
  ctx.lineTo(-80, 34);
  ctx.lineTo(-102 + furWind, -6);
  ctx.lineTo(-68, -36);
  ctx.lineTo(-46 + furWind * 0.4, -78);
  ctx.lineTo(-14, -60);
  ctx.lineTo(14 + furWind * 0.3, -80);
  ctx.lineTo(48, -64);
  ctx.lineTo(78 + furWind * 0.6, -28);
  ctx.lineTo(102 + furWind, 6);
  ctx.lineTo(76, 38);
  ctx.lineTo(96 + furWind * 0.5, 92);
  ctx.lineTo(44, 120);
  ctx.lineTo(0, 96);
  ctx.lineTo(-44, 122);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(26, 32, 32, 0.72)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = "rgba(244, 249, 245, 0.55)";
  ctx.beginPath();
  ctx.moveTo(-78, -2);
  ctx.lineTo(-92 + furWind * 0.6, -12);
  ctx.lineTo(-62, -32);
  ctx.lineTo(-50, 8);
  ctx.closePath();
  ctx.moveTo(78, -2);
  ctx.lineTo(92 + furWind * 0.6, -12);
  ctx.lineTo(62, -32);
  ctx.lineTo(50, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(30, 38, 38, 0.58)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 22, 42);
    ctx.quadraticCurveTo(i * 25 - 6 + furWind * 0.3, 76, i * 28 + furWind * 0.5, 110);
    ctx.stroke();
  }
  const earGrad = ctx.createLinearGradient(-86, -34, -40, 10);
  earGrad.addColorStop(0, "#857458");
  earGrad.addColorStop(1, "#574A36");
  ctx.fillStyle = earGrad;
  ctx.strokeStyle = "#1E1A13";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-42, -14);
  ctx.quadraticCurveTo(-68, -28, -90, -34);
  ctx.quadraticCurveTo(-76, -8, -56, 10);
  ctx.closePath();
  ctx.moveTo(42, -14);
  ctx.quadraticCurveTo(68, -28, 92, -34);
  ctx.quadraticCurveTo(76, -8, 56, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#342A1D";
  ctx.beginPath();
  ctx.moveTo(-48, -10);
  ctx.lineTo(-76, -24);
  ctx.lineTo(-56, 1);
  ctx.closePath();
  ctx.moveTo(48, -10);
  ctx.lineTo(78, -24);
  ctx.lineTo(56, 1);
  ctx.closePath();
  ctx.fill();
  const crownGrad = ctx.createLinearGradient(-50, -70, 50, -34);
  crownGrad.addColorStop(0, "#E8CA68");
  crownGrad.addColorStop(0.45, "#C4A03E");
  crownGrad.addColorStop(0.8, "#8E6F24");
  crownGrad.addColorStop(1, "#DFBE5C");
  ctx.fillStyle = crownGrad;
  ctx.strokeStyle = "#1A160E";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-50, -35);
  ctx.lineTo(-50, -55);
  ctx.lineTo(-18, -55);
  ctx.lineTo(-18, -71);
  ctx.lineTo(18, -71);
  ctx.lineTo(18, -55);
  ctx.lineTo(50, -55);
  ctx.lineTo(50, -35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(42, 32, 14, 0.72)";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(-42, -49, 20, 9);
  ctx.strokeRect(22, -49, 20, 9);
  ctx.fillStyle = "#2A8F6B";
  ctx.beginPath();
  ctx.ellipse(0, -54, 7.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#F8E39A";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  const faceGrad = ctx.createLinearGradient(-42, -40, 42, 64);
  faceGrad.addColorStop(0, "#8A785B");
  faceGrad.addColorStop(0.55, "#62533D");
  faceGrad.addColorStop(1, "#3B3224");
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(-43, -34);
  ctx.quadraticCurveTo(0, -45, 43, -34);
  ctx.quadraticCurveTo(50, 8, 29, 52);
  ctx.quadraticCurveTo(0, 68, -29, 52);
  ctx.quadraticCurveTo(-50, 8, -43, -34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(26, 21, 15, 0.65)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "rgba(178, 158, 124, 0.34)";
  ctx.beginPath();
  ctx.ellipse(-22, 4, 13, 8, -0.25, 0, Math.PI * 2);
  ctx.ellipse(22, 4, 13, 8, 0.25, 0, Math.PI * 2);
  ctx.ellipse(0, 12, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(24, 19, 13, 0.58)";
  ctx.beginPath();
  ctx.ellipse(-18, -12, 15.5, 11.5, -0.16, 0, Math.PI * 2);
  ctx.ellipse(18, -12, 15.5, 11.5, 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F4EFE0";
  if (expression === "scared") {
    ctx.beginPath();
    ctx.moveTo(-29, -10);
    ctx.quadraticCurveTo(-18, -23, -7, -14);
    ctx.quadraticCurveTo(-17, -4, -29, -10);
    ctx.moveTo(29, -10);
    ctx.quadraticCurveTo(18, -23, 7, -14);
    ctx.quadraticCurveTo(17, -4, 29, -10);
    ctx.fill();
    ctx.fillStyle = "#181410";
    ctx.beginPath();
    ctx.arc(-17, -13, 3, 0, Math.PI * 2);
    ctx.arc(17, -13, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(-18.2, -14.2, 1.1, 0, Math.PI * 2);
    ctx.arc(15.8, -14.2, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1B1813";
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(-31, -20);
    ctx.quadraticCurveTo(-17, -34, -5, -24);
    ctx.moveTo(5, -24);
    ctx.quadraticCurveTo(17, -34, 31, -20);
    ctx.stroke();
    ctx.fillStyle = "#2B0E0B";
    ctx.beginPath();
    ctx.moveTo(-19, 20);
    ctx.quadraticCurveTo(0, 14, 19, 20);
    ctx.quadraticCurveTo(17, 45 + jawAnim, 0, 48 + jawAnim);
    ctx.quadraticCurveTo(-17, 45 + jawAnim, -19, 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#7E2B22";
    ctx.beginPath();
    ctx.ellipse(0, 38 + jawAnim * 0.7, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#EFE7D4";
    ctx.beginPath();
    ctx.moveTo(-14, 19);
    ctx.lineTo(-9.5, 30);
    ctx.lineTo(-5, 19);
    ctx.moveTo(5, 19);
    ctx.lineTo(9.5, 30);
    ctx.lineTo(14, 19);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-28, -11);
    ctx.quadraticCurveTo(-17, -18, -7, -9);
    ctx.quadraticCurveTo(-17, -3, -28, -11);
    ctx.moveTo(28, -11);
    ctx.quadraticCurveTo(17, -18, 7, -9);
    ctx.quadraticCurveTo(17, -3, 28, -11);
    ctx.fill();
    ctx.fillStyle = "#181410";
    ctx.beginPath();
    ctx.arc(-16, -11, 3.1, 0, Math.PI * 2);
    ctx.arc(16, -11, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(-17.2, -12, 1, 0, Math.PI * 2);
    ctx.arc(14.8, -12, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1B1813";
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-31, -23);
    ctx.lineTo(-5, -14);
    ctx.moveTo(31, -23);
    ctx.lineTo(5, -14);
    ctx.stroke();
    ctx.fillStyle = "#2A120E";
    ctx.beginPath();
    ctx.ellipse(0, 27 + jawAnim * 0.4, 16, 10 + jawAnim * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ECE4D2";
    ctx.beginPath();
    ctx.moveTo(-12, 20);
    ctx.lineTo(-9, 28);
    ctx.lineTo(-6, 20);
    ctx.lineTo(6, 20);
    ctx.lineTo(9, 28);
    ctx.lineTo(12, 20);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#241C14";
  ctx.beginPath();
  ctx.ellipse(-5.5, 6, 4.2, 2.6, 0.34, 0, Math.PI * 2);
  ctx.ellipse(5.5, 6, 4.2, 2.6, -0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawPart3SerpentSpine(ctx, w, h, palette, time) {
  ctx.save();
  const pulse = 0.72 + 0.28 * Math.sin(time * 2.1);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.58, palette.skyBottom);
  sky.addColorStop(1, "#2D2820");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  drawMoonWithMist(ctx, w * 0.25, h * 0.24, Math.min(w, h) * 0.175, time, true);
  drawJaggedMountain(
    ctx,
    [
      [w * 0.34, h],
      [w * 0.54, h * 0.7],
      [w * 0.68, h * 0.6],
      [w * 0.8, h * 0.52],
      [w * 0.92, h * 0.62],
      [w * 1.04, h * 0.58],
      [w * 1.04, h]
    ],
    "rgba(58, 52, 42, 0.72)",
    "rgba(32, 29, 24, 0.9)",
    "rgba(18, 16, 13, 0.4)"
  );
  drawOrganicCloudBank(
    ctx,
    w * 0.68,
    h * 0.3,
    w * 0.15,
    h * 0.09,
    "rgba(52, 47, 38, 0.54)",
    "rgba(182, 172, 148, 0.24)",
    time,
    1.2
  );
  drawOrganicCloudBank(
    ctx,
    w * 0.88,
    h * 0.44,
    w * 0.16,
    h * 0.085,
    "rgba(44, 40, 32, 0.62)",
    "rgba(168, 158, 136, 0.2)",
    time,
    3.5
  );
  drawCirclingBirds(ctx, w * 0.62, h * 0.24, w * 0.16, h * 0.09, 10, time);
  drawSerpentsSpineWall(ctx, w, h, time, true);
  drawCurvedThorn(ctx, w * 0.08, h * 1.04, w * 0.26, h * 0.72, w * 0.42, h * 0.46, w * 0.66, h * 0.44, w * 0.024, "#12100E", true, pulse, true);
  drawCurvedThorn(ctx, w * 0.68, h * 1.04, w * 0.72, h * 0.8, w * 0.82, h * 0.62, w * 0.92, h * 0.54, w * 0.022, "#110F0D", true, pulse, true);
  drawCurvedThorn(ctx, w * 0.42, h * 1.05, w * 0.46, h * 0.84, w * 0.54, h * 0.68, w * 0.62, h * 0.62, w * 0.016, "#151310", true, pulse * 0.85, false);
  drawCurvedThorn(ctx, -w * 0.02, h * 0.26, w * 0.04, h * 0.14, w * 0.12, h * 0.04, w * 0.22, -h * 0.02, w * 0.022, "#11100E", false);
  ctx.restore();
}
function drawPart3ShaohaoHesitates(ctx, w, h, palette, time) {
  ctx.save();
  const tremble = Math.sin(time * 12) * 1.1;
  const breath = Math.sin(time * 1.8) * h * 8e-3;
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#585143");
  bg.addColorStop(0.55, "#464136");
  bg.addColorStop(1, "#26231D");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  drawMoonWithMist(ctx, w * 0.34, h * 0.46, Math.min(w, h) * 0.52, time, false);
  ctx.fillStyle = "rgba(42, 38, 31, 0.45)";
  ctx.beginPath();
  ctx.moveTo(w * 0.68, h);
  ctx.quadraticCurveTo(w * 0.84, h * 0.56, w * 1.04, h * 0.68);
  ctx.lineTo(w * 1.04, h);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(w * 0.34 + tremble, h * 0.98 + breath);
  const s = Math.min(w, h) / 540;
  ctx.scale(s, s);
  const robeGrad = ctx.createLinearGradient(-150, -340, 120, 40);
  robeGrad.addColorStop(0, "#B9B19F");
  robeGrad.addColorStop(0.5, "#686255");
  robeGrad.addColorStop(1, "#24211C");
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(-210, 40);
  ctx.quadraticCurveTo(-185, -170, -102, -252);
  ctx.quadraticCurveTo(-8, -284, 86, -242);
  ctx.quadraticCurveTo(148, -162, 168, 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1B1915";
  ctx.beginPath();
  ctx.moveTo(-184, -82);
  ctx.quadraticCurveTo(-92, -118, 22, -108);
  ctx.quadraticCurveTo(96, -102, 148, -68);
  ctx.lineTo(168, 40);
  ctx.lineTo(-210, 40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#9D8348";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-172, -124);
  ctx.quadraticCurveTo(-78, -158, 34, -142);
  ctx.stroke();
  ctx.fillStyle = "#2B2822";
  ctx.beginPath();
  ctx.ellipse(22, -314, 72, 66, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#C9C2B2";
  ctx.beginPath();
  ctx.moveTo(46, -372);
  ctx.quadraticCurveTo(98, -346, 94, -296);
  ctx.lineTo(100, -284);
  ctx.lineTo(88, -276);
  ctx.lineTo(92, -264);
  ctx.quadraticCurveTo(78, -248, 46, -248);
  ctx.quadraticCurveTo(32, -292, 46, -372);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#171512";
  ctx.beginPath();
  ctx.ellipse(-26, -366, 22, 18, -0.45, 0, Math.PI * 2);
  ctx.ellipse(42, -372, 16, 14, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(66, -316, 17, 13, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#EFE9D8";
  ctx.beginPath();
  ctx.ellipse(70, -316, 6, 4.2, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#141210";
  ctx.beginPath();
  ctx.arc(72 + Math.sin(time * 7) * 0.6, -316, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#181613";
  ctx.beginPath();
  ctx.moveTo(78, -288);
  ctx.quadraticCurveTo(106, -276, 92, -262);
  ctx.lineTo(118 + Math.sin(time * 2.5) * 4, -182);
  ctx.quadraticCurveTo(88, -206, 70, -248);
  ctx.closePath();
  ctx.fill();
  const bCycle = time * 0.42 % 1;
  const breathMist = ctx.createRadialGradient(
    98 + bCycle * 52,
    -264 - bCycle * 18,
    2,
    98 + bCycle * 52,
    -264 - bCycle * 18,
    18 + bCycle * 22
  );
  breathMist.addColorStop(0, `rgba(232, 228, 214, ${(1 - bCycle) * 0.36})`);
  breathMist.addColorStop(1, "rgba(220, 214, 198, 0)");
  ctx.fillStyle = breathMist;
  ctx.beginPath();
  ctx.arc(98 + bCycle * 52, -264 - bCycle * 18, 18 + bCycle * 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(202, 166, 86, 0.62)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-144, -168);
  ctx.quadraticCurveTo(-68, -214, 34, -196);
  ctx.stroke();
  ctx.strokeStyle = "rgba(247, 241, 226, 0.78)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-188, -42);
  ctx.quadraticCurveTo(-172, -184, -92, -252);
  ctx.quadraticCurveTo(-24, -276, 12, -264);
  ctx.stroke();
  ctx.restore();
  const haze = ctx.createLinearGradient(0, h * 0.72, 0, h);
  haze.addColorStop(0, "rgba(20, 18, 15, 0)");
  haze.addColorStop(1, "rgba(14, 13, 10, 0.65)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
  void palette;
  ctx.restore();
}
function drawPart3BlackOx(ctx, w, h, palette, time) {
  ctx.save();
  const pulse = 0.75 + 0.25 * Math.sin(time * 2.2);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#726A57");
  sky.addColorStop(0.55, "#9A8F77");
  sky.addColorStop(1, "#26231D");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  drawMoonWithMist(ctx, w * 0.14, h * 0.3, Math.min(w, h) * 0.11, time, true);
  drawOrganicCloudBank(
    ctx,
    w * 0.54,
    h * 0.44,
    w * 0.17,
    h * 0.095,
    "rgba(62, 56, 46, 0.58)",
    "rgba(182, 172, 148, 0.24)",
    time,
    2.1
  );
  drawOrganicCloudBank(
    ctx,
    w * 0.42,
    h * 0.18,
    w * 0.12,
    h * 0.075,
    "rgba(78, 72, 58, 0.42)",
    "rgba(196, 186, 162, 0.2)",
    time,
    4.6
  );
  drawCirclingBirds(ctx, w * 0.48, h * 0.22, w * 0.13, h * 0.09, 12, time);
  drawJaggedMountain(
    ctx,
    [
      [w * 0.34, h],
      [w * 0.48, h * 0.76],
      [w * 0.57, h * 0.62],
      [w * 0.64, h * 0.72],
      [w * 0.76, h]
    ],
    "rgba(70, 62, 52, 0.7)",
    "rgba(38, 34, 28, 0.85)",
    "rgba(22, 20, 16, 0.35)"
  );
  ctx.save();
  ctx.scale(0.68, 0.72);
  ctx.translate(-w * 0.04, h * 0.26);
  drawSerpentsSpineWall(ctx, w, h, time, true);
  ctx.restore();
  const cliffGrad = ctx.createLinearGradient(w * 0.64, h * 0.26, w, h);
  cliffGrad.addColorStop(0, "#44413F");
  cliffGrad.addColorStop(0.45, "#252427");
  cliffGrad.addColorStop(1, "#101014");
  ctx.fillStyle = cliffGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.52, h);
  ctx.lineTo(w * 0.66, h * 0.78);
  ctx.lineTo(w * 0.72, h * 0.54);
  ctx.lineTo(w * 0.75, h * 0.34);
  ctx.lineTo(w * 0.82, h * 0.28);
  ctx.lineTo(w * 1.04, h * 0.31);
  ctx.lineTo(w * 1.04, h);
  ctx.closePath();
  ctx.fill();
  const cliffCelestialLight = ctx.createRadialGradient(
    w * 0.85,
    h * 0.28,
    w * 0.01,
    w * 0.85,
    h * 0.32,
    w * 0.22
  );
  cliffCelestialLight.addColorStop(0, `rgba(148, 246, 255, ${0.42 * pulse})`);
  cliffCelestialLight.addColorStop(0.5, `rgba(52, 192, 222, ${0.18 * pulse})`);
  cliffCelestialLight.addColorStop(1, "rgba(24, 96, 128, 0)");
  ctx.fillStyle = cliffCelestialLight;
  ctx.beginPath();
  ctx.arc(w * 0.85, h * 0.3, w * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(176, 248, 255, ${0.56 * pulse})`;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(w * 0.75, h * 0.34);
  ctx.lineTo(w * 0.82, h * 0.285);
  ctx.lineTo(w * 0.96, h * 0.304);
  ctx.stroke();
  ctx.strokeStyle = "rgba(182, 214, 218, 0.32)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(w * 0.82, h * 0.285);
  ctx.lineTo(w * 0.77, h * 0.52);
  ctx.lineTo(w * 0.7, h * 0.72);
  ctx.stroke();
  drawNiuzaoPerched(ctx, w * 0.85, h * 0.22, Math.min(w, h) / 600, time);
  for (let i = 0; i < 14; i += 1) {
    const u = (time * 0.14 + i * 0.09) % 1;
    const sx = w * (0.82 - u * 0.58);
    const sy = h * (0.24 + u * 0.18) + Math.sin(u * Math.PI * 3 + i * 1.4) * h * 0.055;
    const alpha = Math.sin(u * Math.PI) * 0.58;
    ctx.fillStyle = `rgba(176, 252, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8 + i % 3 * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  drawCurvedThorn(ctx, w * 0.06, h * 1.04, w * 0.18, h * 0.72, w * 0.26, h * 0.52, w * 0.36, h * 0.46, w * 0.018, "#121110", true, pulse, true);
  drawCurvedThorn(ctx, w * 0.36, h * 1.04, w * 0.4, h * 0.84, w * 0.46, h * 0.66, w * 0.52, h * 0.6, w * 0.017, "#121110", true, pulse, true);
  drawCurvedThorn(ctx, w * 0.6, h * 1.04, w * 0.56, h * 0.86, w * 0.62, h * 0.72, w * 0.7, h * 0.66, w * 0.014, "#121110", false);
  void palette;
  ctx.restore();
}
function drawPart3WastelandMarch(ctx, w, h, palette, time) {
  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.74);
  sky.addColorStop(0, "#4F493D");
  sky.addColorStop(0.55, "#8A816C");
  sky.addColorStop(1, "#ABA28A");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const bogGrad = ctx.createLinearGradient(0, h * 0.68, 0, h);
  bogGrad.addColorStop(0, "#724E32");
  bogGrad.addColorStop(0.35, "#924822");
  bogGrad.addColorStop(0.75, "#592814");
  bogGrad.addColorStop(1, "#24110A");
  ctx.fillStyle = bogGrad;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);
  const sheen = ctx.createRadialGradient(w * 0.5, h * 0.76, w * 0.02, w * 0.5, h * 0.78, w * 0.28);
  sheen.addColorStop(0, "rgba(244, 232, 198, 0.58)");
  sheen.addColorStop(0.5, "rgba(224, 152, 74, 0.26)");
  sheen.addColorStop(1, "rgba(160, 74, 24, 0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);
  drawCurvedThorn(ctx, w * 0.34, h * 0.76, w * 0.36, h * 0.52, w * 0.44, h * 0.36, w * 0.52, h * 0.38, w * 0.012, "rgba(42,38,32,0.58)");
  drawCurvedThorn(ctx, w * 0.66, h * 0.76, w * 0.64, h * 0.5, w * 0.58, h * 0.34, w * 0.48, h * 0.32, w * 0.012, "rgba(42,38,32,0.54)");
  const stride = Math.sin(time * 3.4);
  ctx.save();
  ctx.translate(w * 0.49, h * 0.72 + Math.abs(stride) * 2.4);
  ctx.strokeStyle = "#1B1915";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-10 - stride * 7, 22);
  ctx.moveTo(6, 0);
  ctx.lineTo(10 + stride * 7, 22);
  ctx.stroke();
  ctx.fillStyle = "#25221D";
  ctx.beginPath();
  ctx.moveTo(-18, 4);
  ctx.lineTo(-14, -46);
  ctx.quadraticCurveTo(0, -56, 14, -46);
  ctx.lineTo(18, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#9E7E3E";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(10, -34);
  ctx.quadraticCurveTo(28, -26 + Math.sin(time * 4) * 5, 42, -16 + Math.cos(time * 4) * 5);
  ctx.stroke();
  ctx.fillStyle = "#25221D";
  ctx.beginPath();
  ctx.arc(0, -58, 12, 0, Math.PI * 2);
  ctx.arc(-9, -68, 4.5, 0, Math.PI * 2);
  ctx.arc(9, -68, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawCurvedThorn(ctx, w * 0.05, h * 1.04, w * 0, h * 0.56, w * 0.08, h * 0.22, w * 0.26, h * 0.14, w * 0.032, "#13110E", false, 0.7, true);
  drawCurvedThorn(ctx, w * 0.94, h * 1.04, w * 0.98, h * 0.62, w * 0.88, h * 0.24, w * 0.74, h * 0.12, w * 0.032, "#13110E", false, 0.7, true);
  drawCurvedThorn(ctx, w * 0.24, h * 1.02, w * 0.18, h * 0.8, w * 0.22, h * 0.62, w * 0.28, h * 0.52, w * 0.022, "#161411");
  ctx.save();
  ctx.translate(w * 0.16, h * 0.165);
  const crowTilt = Math.sin(time * 1.9) * 0.12;
  ctx.fillStyle = "#11100E";
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 9.5, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10, 4);
  ctx.lineTo(-26, 12 + Math.sin(time * 3) * 2);
  ctx.lineTo(-16, 14);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(10, -9);
  ctx.rotate(crowTilt);
  ctx.beginPath();
  ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(5, -1);
  ctx.lineTo(15, 2);
  ctx.lineTo(4, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#E8BE52";
  ctx.beginPath();
  ctx.arc(2.5, -1.5, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
  const claws = [
    { x: w * 0.18, baseH: h * 0.94, tipY: h * 0.64, dir: 1 },
    { x: w * 0.34, baseH: h * 0.92, tipY: h * 0.68, dir: -1 },
    { x: w * 0.76, baseH: h * 0.94, tipY: h * 0.66, dir: -1 }
  ];
  claws.forEach((c, idx) => {
    const twitch = Math.sin(time * 2.5 + idx * 1.8) * 6;
    ctx.strokeStyle = "#16100C";
    ctx.lineWidth = Math.max(8, w * 0.015);
    ctx.lineCap = "round";
    ctx.lineJoin = "miter";
    ctx.beginPath();
    ctx.moveTo(c.x, c.baseH);
    ctx.lineTo(c.x + c.dir * w * 0.02, c.tipY + h * 0.08 + twitch * 0.4);
    ctx.lineTo(c.x + c.dir * w * 0.06, c.tipY + twitch);
    ctx.stroke();
    const rip = (time * 0.55 + idx * 0.33) % 1;
    ctx.strokeStyle = `rgba(246, 174, 82, ${(1 - rip) * 0.55})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(c.x, c.baseH - h * 0.04, w * (0.02 + rip * 0.05), h * (8e-3 + rip * 0.016), 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  void palette;
  ctx.restore();
}
function drawPart3MantidAmbush(ctx, w, h, palette, time) {
  ctx.save();
  const pulse = 0.75 + 0.25 * Math.sin(time * 2.4);
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#5E5747");
  bg.addColorStop(0.55, "#8A826E");
  bg.addColorStop(1, "#302B22");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  drawCurvedThorn(ctx, -w * 0.04, h * 0.16, w * 0.16, h * 0.36, w * 0.34, h * 0.52, w * 0.56, h * 0.56, w * 0.072, "#171512", true, pulse, true);
  drawCurvedThorn(ctx, w * 0.28, h * 0.88, w * 0.32, h * 0.56, w * 0.42, h * 0.32, w * 0.56, h * 0.16, w * 0.02, "rgba(38,34,28,0.65)");
  drawCurvedThorn(ctx, w * 0.86, h * 0.88, w * 0.84, h * 0.52, w * 0.76, h * 0.26, w * 0.66, h * 0.08, w * 0.022, "rgba(38,34,28,0.62)");
  ctx.fillStyle = "#24211B";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.8);
  ctx.quadraticCurveTo(w * 0.48, h * 0.72, w, h * 0.84);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  const swing = Math.sin(time * 2.2) * 7;
  ctx.save();
  ctx.translate(w * 0.34 + swing, h * 0.38);
  ctx.strokeStyle = "#181511";
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-26, -h * 0.4);
  ctx.quadraticCurveTo(-14, -h * 0.2, -10, 6);
  ctx.moveTo(28, -h * 0.4);
  ctx.quadraticCurveTo(20, -h * 0.18, 16, 20);
  ctx.stroke();
  ctx.fillStyle = "#2B251C";
  ctx.beginPath();
  ctx.moveTo(-44, 108);
  ctx.lineTo(-34, 24);
  ctx.lineTo(36, 24);
  ctx.lineTo(48, 108);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#3B3427";
  ctx.lineWidth = 16;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-28, 36);
  ctx.lineTo(-78, -22);
  ctx.moveTo(30, 36);
  ctx.lineTo(80, -18);
  ctx.stroke();
  ctx.strokeStyle = "#C6A340";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-64, -6);
  ctx.lineTo(-72, -16);
  ctx.moveTo(66, -2);
  ctx.lineTo(74, -12);
  ctx.stroke();
  drawMonkeyKingBust(ctx, 0, 10, Math.min(w, h) / 610, "scared", time);
  ctx.strokeStyle = "#14120F";
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-48, 52);
  ctx.quadraticCurveTo(0, 74, 52, 46);
  ctx.moveTo(-42, 74);
  ctx.quadraticCurveTo(4, 92, 46, 68);
  ctx.stroke();
  ctx.restore();
  const mScale = Math.min(w, h) / 470;
  drawMantidWarrior(ctx, w * 0.64, h * 0.7, mScale * 0.94, -1, time, 0.2);
  drawMantidWarrior(ctx, w * 0.81, h * 0.73, mScale * 1.08, -1, time, 1.7);
  drawMantidWarrior(ctx, w * 0.91, h * 0.54, mScale * 0.8, -1, time, 3.1);
  void palette;
  ctx.restore();
}
function drawPart3ShaOfFear(ctx, w, h, palette, time) {
  ctx.save();
  const pulse = 0.72 + 0.28 * Math.sin(time * 3.8);
  const shiver = Math.sin(time * 18) * 1.8;
  const bg = ctx.createRadialGradient(w * 0.48, h * 0.48, w * 0.05, w * 0.5, h * 0.5, w * 0.74);
  bg.addColorStop(0, "#8A806B");
  bg.addColorStop(0.58, "#4F493C");
  bg.addColorStop(1, "#151310");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  const shaBreath = Math.sin(time * 1.7) * h * 0.015;
  ctx.save();
  ctx.translate(w * 0.5, h * 0.3 + shaBreath);
  const shaSmoke = ctx.createRadialGradient(0, 0, w * 0.04, 0, 0, w * 0.34);
  shaSmoke.addColorStop(0, "rgba(10, 9, 8, 0.88)");
  shaSmoke.addColorStop(0.55, "rgba(16, 14, 12, 0.52)");
  shaSmoke.addColorStop(1, "rgba(16, 14, 12, 0)");
  ctx.fillStyle = shaSmoke;
  ctx.beginPath();
  ctx.ellipse(0, 0, w * 0.32, h * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  const shaEyes = [
    [-w * 0.1, -h * 0.03, 18, 6, 0.24],
    [w * 0.1, -h * 0.03, 18, 6, -0.24],
    [-w * 0.15, -h * 0.08, 12, 4.2, 0.34],
    [w * 0.15, -h * 0.08, 12, 4.2, -0.34],
    [-w * 0.06, -h * 0.09, 9, 3.2, 0.18],
    [w * 0.06, -h * 0.09, 9, 3.2, -0.18]
  ];
  for (const [ex, ey, rx, ry, rot] of shaEyes) {
    const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, rx * 1.7);
    eg.addColorStop(0, `rgba(255, 242, 206, ${0.86 * pulse})`);
    eg.addColorStop(0.45, `rgba(242, 148, 42, ${0.42 * pulse})`);
    eg.addColorStop(1, "rgba(180, 60, 12, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, ey, rx * 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(rot);
    ctx.fillStyle = "#FFF6DF";
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.quadraticCurveTo(0, -ry, rx, 0);
    ctx.quadraticCurveTo(0, ry, -rx, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.save();
  ctx.translate(w * 0.47 + shiver, h * 0.68);
  const s = Math.min(w, h) / 500;
  ctx.scale(s, s);
  const bodyGrad = ctx.createLinearGradient(-120, -24, 120, 140);
  bodyGrad.addColorStop(0, "#C4BCAE");
  bodyGrad.addColorStop(0.55, "#6C6456");
  bodyGrad.addColorStop(1, "#1D1A16");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-124, 144);
  ctx.quadraticCurveTo(-108, 12, -52, -26);
  ctx.lineTo(58, -24);
  ctx.quadraticCurveTo(118, 16, 130, 144);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2B241C";
  ctx.beginPath();
  ctx.moveTo(-94, 144);
  ctx.lineTo(-70, 14);
  ctx.quadraticCurveTo(2, -12, 72, 16);
  ctx.lineTo(98, 144);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#A88742";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-70, 20);
  ctx.quadraticCurveTo(4, -2, 74, 24);
  ctx.stroke();
  const headGrad = ctx.createRadialGradient(-8, -76, 8, 2, -62, 68);
  headGrad.addColorStop(0, "#E8E3D6");
  headGrad.addColorStop(0.68, "#BEB7A4");
  headGrad.addColorStop(1, "#6E6858");
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.moveTo(-56, -72);
  ctx.quadraticCurveTo(-52, -124, 0, -122);
  ctx.quadraticCurveTo(54, -122, 58, -72);
  ctx.lineTo(66, -56);
  ctx.lineTo(56, -46);
  ctx.lineTo(62, -32);
  ctx.quadraticCurveTo(52, -14, 34, -8);
  ctx.quadraticCurveTo(0, 6, -34, -8);
  ctx.quadraticCurveTo(-52, -14, -62, -32);
  ctx.lineTo(-56, -46);
  ctx.lineTo(-66, -56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#171512";
  ctx.beginPath();
  ctx.arc(-44, -108, 17, 0, Math.PI * 2);
  ctx.arc(46, -108, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-40, -84);
  ctx.quadraticCurveTo(-18, -94, -6, -72);
  ctx.quadraticCurveTo(-14, -44, -36, -54);
  ctx.closePath();
  ctx.moveTo(42, -84);
  ctx.quadraticCurveTo(20, -94, 8, -72);
  ctx.quadraticCurveTo(16, -44, 38, -54);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#F7F2E4";
  ctx.beginPath();
  ctx.ellipse(-22, -72, 8.6, 6.8, -0.2, 0, Math.PI * 2);
  ctx.ellipse(24, -72, 8.6, 6.8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  const pupilJit = Math.sin(time * 24) * 0.8;
  ctx.fillStyle = "#14110E";
  ctx.beginPath();
  ctx.arc(-21 + pupilJit, -74, 2.4, 0, Math.PI * 2);
  ctx.arc(23 + pupilJit, -74, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#191612";
  ctx.beginPath();
  ctx.ellipse(2, -48, 12, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2B1510";
  ctx.beginPath();
  ctx.ellipse(2, -31, 13.5, 7 + Math.sin(time * 16) * 1.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#181512";
  ctx.beginPath();
  ctx.moveTo(-24, -22);
  ctx.lineTo(26, -22);
  ctx.lineTo(14, 10);
  ctx.lineTo(4, 26);
  ctx.lineTo(-10, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const writhe = Math.sin(time * 2.3) * h * 0.028;
  drawCurvedThorn(ctx, w * 0.92, h * 1.04, w * 0.66, h * 0.72, w * 0.74, h * 0.32 + writhe, w * 0.56, h * 0.06 + writhe, w * 0.044, "#0E0D0C", true, pulse, true);
  drawCurvedThorn(ctx, -w * 0.04, h * 0.34, w * 0.16, h * 0.62, w * 0.36, h * 0.74 - writhe * 0.6, w * 0.76, h * 0.84, w * 0.048, "#0E0D0C", true, pulse, true);
  drawCurvedThorn(ctx, w * 0.02, h * 0.08, w * 0.18, h * 0.16, w * 0.28, h * 0.24 + writhe, w * 0.36, h * 0.44 + writhe, w * 0.03, "#0E0D0C", true, pulse, true);
  drawCurvedThorn(ctx, w * 0.86, h * 0.96, w * 0.84, h * 0.68, w * 0.92, h * 0.52, w * 0.82, h * 0.36 - writhe, w * 0.024, "#0E0D0C", false, pulse, true);
  ctx.fillStyle = "rgba(12, 10, 9, 0.86)";
  for (let d = 0; d < 8; d += 1) {
    const du = (time * 0.55 + d * 0.19) % 1;
    const dx = w * (0.14 + d * 0.11);
    const dy = h * (0.22 + d % 3 * 0.1 + du * 0.48);
    ctx.beginPath();
    ctx.ellipse(dx, dy, 2.4 + d % 2, 6 + du * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawAmberOrb(ctx, w * 0.32, h * 0.18 + writhe * 0.6, Math.min(w, h) * 0.095, pulse, false, time);
  drawAmberOrb(ctx, w * 0.58, h * 0.14 - writhe * 0.4, Math.min(w, h) * 0.055, pulse, false, time);
  drawAmberOrb(ctx, w * 0.19, h * 0.74, Math.min(w, h) * 0.052, pulse * 0.9, false, time);
  drawCurvedThorn(ctx, w * 0.26, -h * 0.02, w * 0.3, h * 0.1, w * 0.34, h * 0.2, w * 0.38, h * 0.34 + writhe * 0.6, w * 0.016, "#0E0D0C", false, pulse, true);
  void palette;
  ctx.restore();
}
function drawPart3AmberEpiphany(ctx, w, h, palette, time) {
  ctx.save();
  const pulse = 0.82 + 0.18 * Math.sin(time * 2.5);
  const bg = ctx.createRadialGradient(w * 0.64, h * 0.48, w * 0.04, w * 0.52, h * 0.5, w * 0.74);
  bg.addColorStop(0, "#32170A");
  bg.addColorStop(0.5, "#130B07");
  bg.addColorStop(1, "#060504");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  const faceWash = ctx.createRadialGradient(w * 0.24, h * 0.5, w * 0.04, w * 0.24, h * 0.52, w * 0.38);
  faceWash.addColorStop(0, "rgba(222, 214, 194, 0.86)");
  faceWash.addColorStop(0.52, "rgba(164, 152, 132, 0.46)");
  faceWash.addColorStop(0.82, "rgba(72, 54, 38, 0.14)");
  faceWash.addColorStop(1, "rgba(8, 6, 5, 0)");
  ctx.fillStyle = faceWash;
  ctx.fillRect(0, 0, w * 0.58, h);
  const eyeCx = w * 0.26;
  const eyeCy = h * 0.49;
  const es = Math.min(w, h) / 470;
  ctx.translate(eyeCx, eyeCy);
  ctx.scale(es, es);
  ctx.fillStyle = "#0F0E0C";
  ctx.beginPath();
  ctx.moveTo(-88, -220);
  ctx.quadraticCurveTo(38, -162, 108, -12);
  ctx.quadraticCurveTo(126, 74, 62, 178);
  ctx.quadraticCurveTo(4, 148, -32, 86);
  ctx.quadraticCurveTo(-112, 22, -118, -116);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(14, 12, 10, 0.82)";
  ctx.beginPath();
  ctx.moveTo(-180, 156);
  ctx.quadraticCurveTo(-92, 134, -48, 178);
  ctx.quadraticCurveTo(-104, 212, -180, 194);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#CCC6B5";
  ctx.beginPath();
  ctx.ellipse(2, -8, 62, 52, -0.08, 0, Math.PI * 2);
  ctx.fill();
  const irisGrad = ctx.createRadialGradient(2, -8, 6, 2, -8, 42);
  irisGrad.addColorStop(0, "#FFD472");
  irisGrad.addColorStop(0.52, "#DC5E1A");
  irisGrad.addColorStop(1, "#581A08");
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(2, -8, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(255, 220, 128, ${0.42 * pulse})`;
  ctx.lineWidth = 1.6;
  for (let r = 0; r < 18; r += 1) {
    const a = r / 18 * Math.PI * 2 + time * 0.08;
    ctx.beginPath();
    ctx.moveTo(2 + Math.cos(a) * 18, -8 + Math.sin(a) * 18);
    ctx.lineTo(2 + Math.cos(a) * 37, -8 + Math.sin(a) * 37);
    ctx.stroke();
  }
  const pupilR = 16.5 - Math.sin(time * 2.5) * 1.4;
  ctx.fillStyle = "#0D0907";
  ctx.beginPath();
  ctx.arc(2, -8, pupilR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F7F3E6";
  ctx.beginPath();
  ctx.moveTo(-30, -22);
  ctx.lineTo(-12, -14);
  ctx.lineTo(-16, 2);
  ctx.lineTo(-34, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgba(255, 198, 92, ${0.55 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(22, 8, 9, 4.5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0A0908";
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.arc(2, -6, 62, -Math.PI * 0.88, -Math.PI * 0.1);
  ctx.stroke();
  ctx.restore();
  const orbX = w * 0.69;
  const orbY = h * 0.48 + Math.sin(time * 1.4) * h * 0.014;
  const orbR = Math.min(w, h) * 0.255;
  ctx.strokeStyle = "#24140B";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(orbX + orbR * 0.14, 0);
  ctx.quadraticCurveTo(orbX + orbR * 0.06, orbY - orbR * 1.35, orbX, orbY - orbR * 0.96);
  ctx.stroke();
  drawAmberOrb(ctx, orbX, orbY, orbR, pulse, true, time);
  for (let i = 0; i < 12; i += 1) {
    const u = (time * 0.16 + i * 0.11) % 1;
    const mx = orbX - u * w * 0.36;
    const my = orbY + Math.sin(u * Math.PI * 3 + i) * h * 0.18;
    ctx.fillStyle = `rgba(255, 184, 72, ${Math.sin(u * Math.PI) * 0.65})`;
    ctx.beginPath();
    ctx.arc(mx, my, 2 + i % 3 * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  void palette;
  ctx.restore();
}
function drawPart3KypariAmberRain(ctx, w, h, palette, time) {
  ctx.save();
  const pulse = 0.8 + 0.2 * Math.sin(time * 3.2);
  const shake = Math.sin(time * 14) * 2.2;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#78705D");
  sky.addColorStop(0.56, "#A69D85");
  sky.addColorStop(1, "#4C4335");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#564E40";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.quadraticCurveTo(w * 0.45, h * 0.79, w, h * 0.68);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(shake, 0);
  ctx.fillStyle = "#141210";
  ctx.beginPath();
  ctx.moveTo(-w * 0.04, h * 1.04);
  ctx.quadraticCurveTo(w * 0.06, h * 0.72, w * 0.08, h * 0.42);
  ctx.quadraticCurveTo(w * 0.1, h * 0.18, w * 0.02, -h * 0.04);
  ctx.lineTo(w * 0.24, -h * 0.04);
  ctx.quadraticCurveTo(w * 0.17, h * 0.26, w * 0.21, h * 0.56);
  ctx.quadraticCurveTo(w * 0.26, h * 0.82, w * 0.34, h * 1.04);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(234, 114, 24, ${0.72 * pulse})`;
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.94);
  ctx.quadraticCurveTo(w * 0.14, h * 0.66, w * 0.12, h * 0.34);
  ctx.quadraticCurveTo(w * 0.15, h * 0.18, w * 0.22, h * 0.06);
  ctx.stroke();
  drawCurvedThorn(ctx, w * 0.14, h * 0.08, w * 0.38, h * 0.2, w * 0.62, h * 0.12, w * 0.92, h * 0, w * 0.028, "#161411", true, pulse, true);
  drawCurvedThorn(ctx, w * 0.24, -h * 0.02, w * 0.34, h * 0.16, w * 0.46, h * 0.24, w * 0.56, h * 0.22, w * 0.013, "#1A1713");
  const dropCycle1 = time * 0.62 % 1;
  const dropCycle2 = (time * 0.62 + 0.48) % 1;
  const d1Y = h * (0.14 + dropCycle1 * 0.56);
  const d2Y = h * (0.08 + dropCycle2 * 0.64);
  ctx.strokeStyle = "rgba(246, 150, 36, 0.72)";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(w * 0.42, d1Y - h * 0.04);
  ctx.lineTo(w * 0.42, Math.max(h * 0.06, d1Y - h * 0.16));
  ctx.moveTo(w * 0.64, d2Y - h * 0.04);
  ctx.lineTo(w * 0.64, Math.max(h * 0.04, d2Y - h * 0.15));
  ctx.stroke();
  drawAmberOrb(ctx, w * 0.42, d1Y, Math.min(w, h) * 0.068, pulse, false, time);
  drawAmberOrb(ctx, w * 0.64, d2Y, Math.min(w, h) * 0.056, pulse, false, time);
  drawAmberOrb(ctx, w * 0.78, h * 0.12, Math.min(w, h) * 0.045, pulse, false, time);
  ctx.restore();
  const poolGrad = ctx.createLinearGradient(w * 0.38, h * 0.76, w * 0.88, h * 0.94);
  poolGrad.addColorStop(0, "rgba(232, 110, 22, 0.88)");
  poolGrad.addColorStop(0.5, "rgba(250, 166, 48, 0.94)");
  poolGrad.addColorStop(1, "rgba(164, 52, 12, 0.88)");
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.ellipse(w * 0.64, h * 0.86, w * 0.27, h * 0.078, -0.04, 0, Math.PI * 2);
  ctx.fill();
  const crownLift = Math.abs(Math.sin(time * 4.5)) * h * 0.055;
  ctx.fillStyle = "rgba(252, 174, 52, 0.78)";
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * 0.82);
  ctx.quadraticCurveTo(w * 0.48, h * 0.74 - crownLift, w * 0.52, h * 0.81);
  ctx.quadraticCurveTo(w * 0.62, h * 0.72 - crownLift * 1.2, w * 0.68, h * 0.82);
  ctx.quadraticCurveTo(w * 0.78, h * 0.75 - crownLift * 0.8, w * 0.84, h * 0.83);
  ctx.closePath();
  ctx.fill();
  const mScale = Math.min(w, h) / 490;
  drawMantidWarrior(ctx, w * 0.58, h * 0.78, mScale * 0.94, -1, time * 1.4, 0.3, 0.92);
  drawMantidWarrior(ctx, w * 0.74, h * 0.8, mScale * 0.86, 1, time * 1.4, 2.1, 0.86);
  ctx.save();
  ctx.translate(w * 0.31, h * 0.78);
  const sashFlutter = Math.sin(time * 7.2) * 8;
  ctx.strokeStyle = "#C8A246";
  ctx.lineWidth = 6.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-12, -20);
  ctx.quadraticCurveTo(-48, -26 + sashFlutter * 0.5, -78, -14 + sashFlutter);
  ctx.stroke();
  ctx.fillStyle = "#181613";
  ctx.beginPath();
  ctx.moveTo(-28, 22);
  ctx.lineTo(-20, -34);
  ctx.quadraticCurveTo(2, -46, 24, -30);
  ctx.lineTo(34, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#B8AC92";
  ctx.beginPath();
  ctx.moveTo(-22, -28);
  ctx.quadraticCurveTo(2, -42, 24, -26);
  ctx.lineTo(18, -12);
  ctx.quadraticCurveTo(2, -20, -16, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#E4DDD0";
  ctx.beginPath();
  ctx.ellipse(4, -50, 18, 17, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#151310";
  ctx.beginPath();
  ctx.arc(-9, -62, 6, 0, Math.PI * 2);
  ctx.arc(17, -62, 6, 0, Math.PI * 2);
  ctx.ellipse(-2, -52, 4.8, 5.2, -0.2, 0, Math.PI * 2);
  ctx.ellipse(11, -52, 4.8, 5.2, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(72, -16 + Math.sin(time * 5.2) * 6);
  ctx.rotate(0.14);
  ctx.strokeStyle = "#382B18";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-42, 16);
  ctx.lineTo(48, -28);
  ctx.stroke();
  ctx.fillStyle = "#3B3427";
  ctx.beginPath();
  ctx.moveTo(-14, 18);
  ctx.lineTo(-10, -24);
  ctx.lineTo(12, -24);
  ctx.lineTo(20, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#C4D2CE";
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.lineTo(-22, -36);
  ctx.lineTo(0, -48);
  ctx.lineTo(22, -34);
  ctx.lineTo(14, -20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#D8B44A";
  ctx.fillRect(-10, -48, 22, 7);
  ctx.restore();
  ctx.restore();
  for (let i = 0; i < 14; i += 1) {
    const u = (time * 1.15 + i * 0.14) % 1;
    const sx = w * (0.46 + i % 6 * 0.075) + (i % 2 === 0 ? -1 : 1) * u * w * 0.08;
    const sy = h * 0.82 - Math.sin(u * Math.PI) * h * (0.16 + i % 3 * 0.06);
    ctx.fillStyle = `rgba(250, 148, 34, ${1 - u * 0.85})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5 + i % 3 * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  void palette;
  ctx.restore();
}
function drawPart3CliffResolve(ctx, w, h, palette, time) {
  ctx.save();
  const breath = Math.sin(time * 1.5) * h * 8e-3;
  const sky = ctx.createLinearGradient(0, 0, w, h);
  sky.addColorStop(0, "#6B5C42");
  sky.addColorStop(0.5, "#9F8A62");
  sky.addColorStop(1, "#5A4A32");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  for (let i = 0; i < 3; i += 1) {
    const sx = w * (0.35 + i * 0.24) + Math.sin(time * 0.4 + i) * 16;
    const beam = ctx.createLinearGradient(sx, 0, sx - w * 0.35, h);
    beam.addColorStop(0, "rgba(255, 224, 152, 0.24)");
    beam.addColorStop(1, "rgba(255, 210, 128, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + w * 0.16, 0);
    ctx.lineTo(sx - w * 0.16, h);
    ctx.lineTo(sx - w * 0.32, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  drawJaggedMountain(
    ctx,
    [
      [0, h],
      [w * 0.42, h * 0.74],
      [w * 0.66, h * 0.64],
      [w * 0.78, h * 0.56],
      [w, h * 0.68],
      [w, h]
    ],
    "rgba(52, 44, 32, 0.6)",
    "rgba(32, 27, 20, 0.76)",
    "rgba(22, 18, 12, 0.32)"
  );
  drawCurvedThorn(ctx, w * 0.82, h * 1.04, w * 0.94, h * 0.7, w * 0.98, h * 0.34, w * 0.84, h * 0.2, w * 0.026, "rgba(32, 27, 20, 0.76)");
  ctx.save();
  ctx.translate(w * 0.31, h * 0.98 + breath);
  const s = Math.min(w, h) / 520;
  ctx.scale(s, s);
  ctx.fillStyle = "#1D1B17";
  ctx.beginPath();
  ctx.moveTo(-185, 36);
  ctx.quadraticCurveTo(-164, -142, -96, -214);
  ctx.lineTo(92, -214);
  ctx.quadraticCurveTo(156, -138, 178, 36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#B8AD92";
  ctx.beginPath();
  ctx.moveTo(-132, -162);
  ctx.quadraticCurveTo(0, -230, 128, -162);
  ctx.lineTo(106, -98);
  ctx.quadraticCurveTo(0, -132, -108, -98);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#B5964C";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, -56, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(250, 224, 144, 0.55)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -56, 34, 0, Math.PI * 2);
  ctx.stroke();
  const shaHeadGrad = ctx.createRadialGradient(-8, -296, 8, 2, -284, 68);
  shaHeadGrad.addColorStop(0, "#EAE3D2");
  shaHeadGrad.addColorStop(0.7, "#CFC5AE");
  shaHeadGrad.addColorStop(1, "#8F856F");
  ctx.fillStyle = shaHeadGrad;
  ctx.beginPath();
  ctx.moveTo(-58, -284);
  ctx.quadraticCurveTo(-54, -340, 2, -342);
  ctx.quadraticCurveTo(58, -340, 60, -284);
  ctx.lineTo(70, -270);
  ctx.lineTo(58, -258);
  ctx.lineTo(64, -246);
  ctx.quadraticCurveTo(44, -228, 2, -228);
  ctx.quadraticCurveTo(-40, -228, -62, -246);
  ctx.lineTo(-56, -258);
  ctx.lineTo(-68, -270);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#171512";
  ctx.beginPath();
  ctx.arc(-44, -326, 16, 0, Math.PI * 2);
  ctx.arc(48, -326, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-20, -290, 17, 15, -0.2, 0, Math.PI * 2);
  ctx.ellipse(24, -290, 17, 15, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F6F0DF";
  ctx.beginPath();
  ctx.ellipse(-18, -290, 5.8, 3.4, 0, 0, Math.PI * 2);
  ctx.ellipse(22, -290, 5.8, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#171512";
  ctx.beginPath();
  ctx.arc(-18, -290, 2, 0, Math.PI * 2);
  ctx.arc(22, -290, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(3, -270, 12, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const beardSway = Math.sin(time * 2.2) * 5;
  ctx.beginPath();
  ctx.moveTo(-18, -244);
  ctx.lineTo(24, -244);
  ctx.quadraticCurveTo(14 + beardSway * 0.5, -206, 4 + beardSway, -170);
  ctx.quadraticCurveTo(-10 + beardSway * 0.3, -206, -18, -244);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 232, 166, 0.82)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(2, -284, 58, -Math.PI * 0.9, -Math.PI * 0.15);
  ctx.stroke();
  ctx.restore();
  for (let m = 0; m < 16; m += 1) {
    const mu = (time * 0.12 + m * 0.08) % 1;
    const mx = w * (0.18 + m * 0.09 % 0.72) + Math.sin(time + m) * 14;
    const my = h * (0.85 - mu * 0.75);
    ctx.fillStyle = `rgba(255, 234, 174, ${Math.sin(mu * Math.PI) * 0.55})`;
    ctx.beginPath();
    ctx.arc(mx, my, 1.8 + m % 3 * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(w * 0.67, h * 0.72 + breath * 1.1);
  const gesture = Math.sin(time * 3.8) * 10;
  ctx.fillStyle = "#2B251D";
  ctx.beginPath();
  ctx.moveTo(-72, h * 0.32);
  ctx.lineTo(-54, 24);
  ctx.lineTo(54, 24);
  ctx.lineTo(74, h * 0.32);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#3B3427";
  ctx.lineWidth = 16;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-48, 42);
  ctx.lineTo(-92, 12 + gesture);
  ctx.stroke();
  ctx.strokeStyle = "#D4B046";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-78, 22 + gesture * 0.7);
  ctx.lineTo(-88, 15 + gesture);
  ctx.stroke();
  drawMonkeyKingBust(ctx, 0, -24, Math.min(w, h) / 480, "fierce", time);
  ctx.restore();
  void palette;
  ctx.restore();
}
function drawPart3LegionHorizon(ctx, w, h, palette, time) {
  ctx.save();
  const felPulse = 0.58 + 0.28 * Math.sin(time * 2.1) + (Math.sin(time * 7.3) > 0.86 ? 0.32 : 0);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#2B2922");
  sky.addColorStop(0.56, "#484539");
  sky.addColorStop(1, "#1B1A15");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const felGlow = ctx.createRadialGradient(
    w * 0.84,
    h * 0.74,
    w * 0.02,
    w * 0.82,
    h * 0.72,
    w * 0.42
  );
  felGlow.addColorStop(0, `rgba(156, 238, 96, ${0.72 * felPulse})`);
  felGlow.addColorStop(0.42, `rgba(96, 174, 58, ${0.42 * felPulse})`);
  felGlow.addColorStop(1, "rgba(42, 82, 28, 0)");
  ctx.fillStyle = felGlow;
  ctx.fillRect(0, 0, w, h);
  drawOrganicCloudBank(ctx, w * 0.16, h * 0.16, w * 0.24, h * 0.15, "rgba(26, 25, 20, 0.84)", "rgba(84, 80, 66, 0.24)", time, 0.5);
  drawOrganicCloudBank(ctx, w * 0.52, h * 0.12, w * 0.28, h * 0.16, "rgba(24, 24, 19, 0.86)", "rgba(80, 78, 62, 0.22)", time, 2.2);
  drawOrganicCloudBank(ctx, w * 0.84, h * 0.2, w * 0.28, h * 0.18, "rgba(22, 24, 18, 0.88)", "rgba(116, 152, 82, 0.26)", time, 4.1);
  const strikeAlpha = Math.max(0, Math.sin(time * 3.7) * 0.85 + 0.15);
  if (strikeAlpha > 0.25) {
    ctx.save();
    ctx.globalAlpha = strikeAlpha;
    ctx.strokeStyle = "rgba(112, 248, 68, 0.55)";
    ctx.lineWidth = 6;
    ctx.lineJoin = "miter";
    ctx.beginPath();
    ctx.moveTo(w * 0.82, h * 0.22);
    ctx.lineTo(w * 0.79, h * 0.36);
    ctx.lineTo(w * 0.84, h * 0.48);
    ctx.lineTo(w * 0.81, h * 0.62);
    ctx.moveTo(w * 0.79, h * 0.36);
    ctx.lineTo(w * 0.74, h * 0.46);
    ctx.stroke();
    ctx.strokeStyle = "#EBFFCC";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  drawJaggedMountain(
    ctx,
    [
      [w * 0.04, h],
      [w * 0.22, h * 0.66],
      [w * 0.31, h * 0.54],
      [w * 0.38, h * 0.36],
      [w * 0.44, h * 0.22],
      [w * 0.49, h * 0.3],
      [w * 0.56, h * 0.4],
      [w * 0.64, h * 0.56],
      [w * 0.74, h * 0.64],
      [w * 0.86, h]
    ],
    "#21201A",
    "#343228",
    "rgba(16, 15, 12, 0.48)"
  );
  ctx.save();
  ctx.translate(w * 0.84, h * 0.78);
  ctx.fillStyle = "#171713";
  ctx.beginPath();
  ctx.moveTo(-w * 0.14, h * 0.24);
  ctx.lineTo(-w * 0.08, -h * 0.02);
  ctx.lineTo(w * 0.08, -h * 0.03);
  ctx.lineTo(w * 0.16, h * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-w * 0.042, -h * 0.09, w * 0.084, h * 0.07);
  ctx.fillRect(-w * 0.026, -h * 0.14, w * 0.052, h * 0.055);
  const eaves = [
    { y: -h * 0.088, half: w * 0.056 },
    { y: -h * 0.14, half: w * 0.038 }
  ];
  eaves.forEach((e) => {
    ctx.beginPath();
    ctx.moveTo(-e.half, e.y + 4);
    ctx.quadraticCurveTo(0, e.y - 12, e.half, e.y + 4);
    ctx.lineTo(e.half * 0.78, e.y + 10);
    ctx.lineTo(-e.half * 0.78, e.y + 10);
    ctx.closePath();
    ctx.fill();
  });
  ctx.fillRect(-2, -h * 0.175, 4, h * 0.035);
  ctx.fillRect(-w * 0.072, -h * 0.06, w * 0.024, h * 0.045);
  ctx.fillRect(w * 0.048, -h * 0.055, w * 0.022, h * 0.04);
  ctx.restore();
  ctx.fillStyle = "#141310";
  ctx.beginPath();
  ctx.moveTo(-w * 0.02, h);
  ctx.lineTo(-w * 0.02, h * 0.8);
  ctx.lineTo(w * 0.28, h * 0.84);
  ctx.lineTo(w * 0.34, h);
  ctx.closePath();
  ctx.fill();
  drawCurvedThorn(ctx, w * 0.06, h * 0.82, w * 0.02, h * 0.72, w * 0.04, h * 0.62, w * 0.1, h * 0.63, w * 0.011, "#141310");
  ctx.save();
  ctx.fillStyle = "#12110E";
  ctx.beginPath();
  ctx.moveTo(w * 0.145, h * 0.82);
  ctx.lineTo(w * 0.155, h * 0.74);
  ctx.lineTo(w * 0.175, h * 0.74);
  ctx.lineTo(w * 0.185, h * 0.82);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w * 0.165, h * 0.725, w * 0.011, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.205, h * 0.83);
  ctx.lineTo(w * 0.214, h * 0.71);
  ctx.lineTo(w * 0.244, h * 0.71);
  ctx.lineTo(w * 0.256, h * 0.83);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w * 0.229, h * 0.692, w * 0.014, 0, Math.PI * 2);
  ctx.arc(w * 0.218, h * 0.678, w * 5e-3, 0, Math.PI * 2);
  ctx.arc(w * 0.24, h * 0.678, w * 5e-3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const mist = ctx.createLinearGradient(0, h * 0.72, 0, h);
  mist.addColorStop(0, "rgba(130, 124, 102, 0)");
  mist.addColorStop(0.55, "rgba(92, 88, 70, 0.28)");
  mist.addColorStop(1, "rgba(20, 19, 14, 0.72)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
  void palette;
  ctx.restore();
}
export {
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
};
