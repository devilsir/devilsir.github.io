import { getPaperGrainCanvas } from "./artwork.js";
function computeLightningPulse(time, enabled) {
  if (!enabled) return 0;
  const cycle = time % 3.4;
  if (cycle > 1.2 && cycle < 1.38) {
    return Math.sin((cycle - 1.2) / 0.18 * Math.PI);
  }
  if (cycle > 1.46 && cycle < 1.58) {
    return 0.72 * Math.sin((cycle - 1.46) / 0.12 * Math.PI);
  }
  return 0;
}
function drawTaperedRibbon(ctx, points, maxWidth, color, taperExp = 0.72) {
  if (points.length < 3) return;
  ctx.save();
  ctx.fillStyle = color;
  const left = [];
  const right = [];
  for (let i = 0; i < points.length; i += 1) {
    const p = points[i];
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const u = i / (points.length - 1);
    const width = Math.pow(Math.sin(u * Math.PI), taperExp) * maxWidth;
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
  ctx.fill();
  ctx.restore();
}
function drawWindRibbons(ctx, w, h, intensity, time, palette) {
  if (intensity <= 0.01) return;
  ctx.save();
  const ribbonCount = Math.max(2, Math.round(intensity * 4.5));
  for (let r = 0; r < ribbonCount; r += 1) {
    const speed = 0.23 + r * 0.062;
    const cycle = (time * speed + r * 0.34) % 1.48;
    const startX = -w * 0.24 + cycle * w * 1.14;
    const baseY = h * (0.16 + r * 0.175) + Math.sin(time * 0.9 + r * 2.1) * h * 0.036;
    const dirY = r % 2 === 0 ? 1 : -1;
    const pts = [];
    const sweepSteps = 30;
    const curlSteps = 38;
    const anchorX = startX + w * 0.48;
    const anchorY = baseY - h * 0.04;
    for (let i = 0; i < sweepSteps; i += 1) {
      const u = i / sweepSteps;
      const px = startX + u * w * 0.48;
      const py = baseY + Math.sin(u * Math.PI * 1.9 + r) * h * 0.055 - u * h * 0.04;
      pts.push({ x: px, y: py });
    }
    const spiralRadStart = w * (0.068 + r % 2 * 0.014);
    const spiralCenterX = anchorX;
    const spiralCenterY = anchorY - dirY * spiralRadStart;
    for (let i = 0; i <= curlSteps; i += 1) {
      const u = i / curlSteps;
      const ang = Math.PI * 0.5 * dirY - u * Math.PI * 2.55 * dirY;
      const rad = spiralRadStart * Math.pow(1 - u * 0.82, 0.92);
      pts.push({
        x: spiralCenterX + Math.cos(ang) * rad,
        y: spiralCenterY + Math.sin(ang) * rad
      });
    }
    const fade = Math.sin(Math.min(1, cycle / 1.48) * Math.PI);
    ctx.globalAlpha = Math.min(0.24, intensity * 0.22) * fade;
    drawTaperedRibbon(ctx, pts, w * (0.024 + r % 2 * 6e-3), palette.highlight, 0.62);
    ctx.globalAlpha = Math.min(0.76, intensity * 0.7) * fade;
    drawTaperedRibbon(ctx, pts, w * (0.0105 + r % 2 * 35e-4), palette.highlight, 0.74);
    ctx.globalAlpha = Math.min(0.68, intensity * 0.6) * fade;
    drawTaperedRibbon(ctx, pts, w * 32e-4, "#FFFDF8", 0.88);
    for (const side of [-1, 1]) {
      const wispPts = pts.map((p, idx) => ({
        x: p.x - w * 6e-3 * side,
        y: p.y + side * h * (0.016 + r % 2 * 4e-3) * Math.sin(idx / pts.length * Math.PI)
      }));
      ctx.globalAlpha = Math.min(0.36, intensity * 0.34) * fade;
      drawTaperedRibbon(ctx, wispPts, w * 28e-4, palette.highlight, 0.86);
    }
    const eyePt = pts[pts.length - 1];
    if (eyePt) {
      ctx.globalAlpha = Math.min(0.65, intensity * 0.6) * fade;
      ctx.fillStyle = "#FFFDF5";
      for (let m = 0; m < 3; m += 1) {
        const ma = time * 4.2 + r * 2 + m * 2.1;
        const mr = w * (0.014 + m * 0.01);
        ctx.beginPath();
        ctx.ellipse(
          eyePt.x + Math.cos(ma) * mr,
          eyePt.y + Math.sin(ma) * mr * 0.7,
          w * 32e-4,
          w * 12e-4,
          ma,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }
  ctx.restore();
}
function drawShaTendrils(ctx, w, h, intensity, time) {
  if (intensity <= 0.01) return;
  ctx.save();
  const count = Math.max(2, Math.round(intensity * 5));
  const edgeGradL = ctx.createLinearGradient(0, 0, w * 0.24, 0);
  edgeGradL.addColorStop(0, `rgba(10, 9, 12, ${0.42 * intensity})`);
  edgeGradL.addColorStop(1, "rgba(10, 9, 12, 0)");
  ctx.fillStyle = edgeGradL;
  ctx.fillRect(0, 0, w * 0.24, h);
  const edgeGradR = ctx.createLinearGradient(w, 0, w * 0.76, 0);
  edgeGradR.addColorStop(0, `rgba(10, 9, 12, ${0.42 * intensity})`);
  edgeGradR.addColorStop(1, "rgba(10, 9, 12, 0)");
  ctx.fillStyle = edgeGradR;
  ctx.fillRect(w * 0.76, 0, w * 0.24, h);
  for (let i = 0; i < count; i += 1) {
    const fromRight = i % 2 === 0;
    const dir = fromRight ? -1 : 1;
    const anchorX = fromRight ? w * 1.05 : -w * 0.05;
    const anchorY = h * (0.2 + i * 0.16);
    const reach = w * (0.36 + intensity * 0.16);
    const pts = [];
    const stemSteps = 34;
    const curlSteps = 42;
    const endSlopeY = -h * 0.065 * (i % 3 === 0 ? 1 : -0.45);
    const swayEnd = Math.sin(time * 2.1 - 3.6 + i * 1.7) * h * 0.062;
    const joinX = anchorX + dir * reach;
    const joinY = anchorY + swayEnd + endSlopeY;
    for (let s = 0; s < stemSteps; s += 1) {
      const u = s / stemSteps;
      const sway = Math.sin(time * 2.1 - u * 3.6 + i * 1.7) * h * 0.062 * u;
      pts.push({
        x: anchorX + dir * u * reach,
        y: anchorY + sway + u * endSlopeY
      });
    }
    const rStart = w * 0.054;
    const curlDir = i % 2 === 0 ? -1 : 1;
    const centerX = joinX;
    const centerY = joinY + curlDir * rStart;
    for (let s = 0; s <= curlSteps; s += 1) {
      const u = s / curlSteps;
      const ang = -Math.PI * 0.5 * curlDir + u * Math.PI * 2.5 * curlDir * dir;
      const rad = rStart * Math.pow(1 - u * 0.84, 0.94);
      pts.push({
        x: centerX + Math.cos(ang) * rad,
        y: centerY + Math.sin(ang) * rad
      });
    }
    ctx.globalAlpha = Math.min(0.45, 0.18 + intensity * 0.28);
    drawTaperedRibbon(ctx, pts, w * 0.032, "#1A161E", 0.55);
    ctx.globalAlpha = Math.min(0.96, 0.52 + intensity * 0.46);
    drawTaperedRibbon(ctx, pts, w * 0.0165, "#0D0C0E", 0.62);
    ctx.fillStyle = "#0E0D0F";
    for (let k = 8; k < pts.length - 12; k += 9) {
      const p = pts[k];
      const next = pts[k + 1];
      const ang = Math.atan2(next.y - p.y, next.x - p.x);
      const side = k % 18 === 8 ? 1 : -1;
      const bLen = w * (0.018 + k % 3 * 6e-3) * intensity;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(
        p.x + Math.cos(ang + side * 0.72) * bLen,
        p.y + Math.sin(ang + side * 0.72) * bLen
      );
      ctx.lineTo(p.x + Math.cos(ang) * bLen * 0.55, p.y + Math.sin(ang) * bLen * 0.55);
      ctx.closePath();
      ctx.fill();
    }
    const pulse = 0.72 + 0.28 * Math.sin(time * 4.4 + i * 1.9);
    ctx.strokeStyle = `rgba(250, 246, 236, ${0.78 * pulse})`;
    ctx.lineWidth = Math.max(1.4, w * 21e-4);
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let s = 4; s < pts.length - 6; s += 1) {
      const p = pts[s];
      const jitter = Math.sin(s * 0.9 + time * 6 + i) * 1.8;
      if (s === 4) ctx.moveTo(p.x, p.y - 2.2 + jitter);
      else ctx.lineTo(p.x, p.y - 2.2 + jitter);
    }
    ctx.stroke();
    for (let d = 0; d < 4; d += 1) {
      const sample = pts[stemSteps + d * 9];
      if (!sample) continue;
      const driftX = Math.sin(time * 3.2 + i + d * 2.1) * w * 0.014;
      const driftY = -h * (0.016 + d * 0.011) - (time * 18 + d * 7) % 18;
      const r = w * (32e-4 - d * 5e-4);
      ctx.fillStyle = d % 2 === 0 ? "#0E0D0E" : `rgba(250, 246, 236, ${0.82 * pulse})`;
      ctx.beginPath();
      ctx.arc(sample.x + driftX, sample.y + driftY, Math.max(1.2, r), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
function drawSunbeams(ctx, w, h, intensity, time, palette) {
  if (intensity <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const zenith = ctx.createRadialGradient(w * 0.52, -h * 0.05, w * 0.04, w * 0.52, h * 0.06, w * 0.58);
  zenith.addColorStop(0, `rgba(255, 246, 210, ${0.34 * intensity})`);
  zenith.addColorStop(0.5, `rgba(242, 208, 126, ${0.14 * intensity})`);
  zenith.addColorStop(1, "rgba(242, 208, 126, 0)");
  ctx.fillStyle = zenith;
  ctx.fillRect(0, 0, w, h * 0.72);
  for (let i = 0; i < 6; i += 1) {
    const sway = Math.sin(time * 0.42 + i * 1.25) * w * 0.025;
    const shimmer = 0.78 + 0.22 * Math.sin(time * 1.15 + i * 2.1);
    const topX = w * (0.19 + i * 0.13) + sway;
    const topW = w * (0.052 + i % 2 * 0.036);
    const botX = topX - w * 0.25;
    const botW = topW * 2.55;
    const alphaOuter = Math.min(115, Math.round(intensity * shimmer * 92));
    const alphaMid = Math.min(52, Math.round(intensity * shimmer * 32));
    const grad = ctx.createLinearGradient(topX, 0, botX, h);
    grad.addColorStop(0, `${palette.highlight}${alphaOuter.toString(16).padStart(2, "0")}`);
    grad.addColorStop(0.58, `${palette.highlight}${alphaMid.toString(16).padStart(2, "0")}`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(topX - topW * 0.55, -h * 0.05);
    ctx.lineTo(topX + topW * 0.55, -h * 0.05);
    ctx.lineTo(botX + botW * 0.55, h * 1.05);
    ctx.lineTo(botX - botW * 0.55, h * 1.05);
    ctx.closePath();
    ctx.fill();
    const coreGrad = ctx.createLinearGradient(topX, 0, botX, h * 0.85);
    coreGrad.addColorStop(0, `rgba(255, 252, 232, ${0.28 * intensity * shimmer})`);
    coreGrad.addColorStop(0.55, `rgba(255, 240, 188, ${0.1 * intensity * shimmer})`);
    coreGrad.addColorStop(1, "rgba(255, 240, 188, 0)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.moveTo(topX - topW * 0.16, -h * 0.04);
    ctx.lineTo(topX + topW * 0.16, -h * 0.04);
    ctx.lineTo(botX + botW * 0.2, h * 0.92);
    ctx.lineTo(botX - botW * 0.2, h * 0.92);
    ctx.closePath();
    ctx.fill();
  }
  const moteCount = Math.round(14 * intensity);
  for (let m = 0; m < moteCount; m += 1) {
    const cyc = (time * (0.07 + m % 4 * 0.018) + m * 0.19) % 1;
    const mx = w * (0.14 + m * 0.163 % 0.74) + Math.sin(time * 1.3 + m) * w * 0.018;
    const my = h * (0.85 - cyc * 0.78);
    const twinkle = Math.sin(cyc * Math.PI) * (0.55 + 0.45 * Math.sin(time * 3.6 + m * 2.4));
    const r = Math.max(1.6, w * (2e-3 + m % 3 * 1e-3));
    const mg = ctx.createRadialGradient(mx, my, 0, mx, my, r * 3.6);
    mg.addColorStop(0, `rgba(255, 252, 234, ${0.85 * twinkle * intensity})`);
    mg.addColorStop(0.5, `rgba(246, 212, 128, ${0.34 * twinkle * intensity})`);
    mg.addColorStop(1, "rgba(246, 212, 128, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, r * 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawStormAndLightning(ctx, w, h, rainIntensity, lightningPulse, time) {
  if (rainIntensity > 0.01) {
    ctx.save();
    const stormTop = ctx.createLinearGradient(0, 0, 0, h * 0.36);
    stormTop.addColorStop(0, `rgba(18, 22, 26, ${0.3 * rainIntensity})`);
    stormTop.addColorStop(1, "rgba(18, 22, 26, 0)");
    ctx.fillStyle = stormTop;
    ctx.fillRect(0, 0, w, h * 0.36);
    const dropCount = Math.round(rainIntensity * 135);
    ctx.lineCap = "round";
    for (let i = 0; i < dropCount; i += 1) {
      const seed = (i * 9301 + 49297) % 233280;
      const randX = seed / 233280 * 1.34 - 0.17;
      const layer = i % 3;
      const speed = (layer === 2 ? 1.95 : layer === 1 ? 1.45 : 1.05) + i % 4 * 0.18;
      const progress = (time * speed + i * 0.173) % 1;
      const x = randX * w + progress * w * 0.22;
      const y = -h * 0.1 + progress * h * 1.24;
      const len = h * ((layer === 2 ? 0.076 : layer === 1 ? 0.048 : 0.028) + i % 3 * 0.012);
      ctx.strokeStyle = layer === 2 ? "rgba(248, 244, 234, 0.52)" : layer === 1 ? "rgba(232, 228, 218, 0.32)" : "rgba(216, 214, 206, 0.18)";
      ctx.lineWidth = Math.max(0.8, w * (layer === 2 ? 19e-4 : layer === 1 ? 12e-4 : 8e-4));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len * 0.28, y + len);
      ctx.stroke();
    }
    const splashCount = Math.round(rainIntensity * 14);
    ctx.strokeStyle = `rgba(242, 238, 226, ${0.38 * rainIntensity})`;
    ctx.lineWidth = Math.max(1, w * 12e-4);
    for (let s = 0; s < splashCount; s += 1) {
      const cyc = (time * (1.8 + s % 3 * 0.4) + s * 0.29) % 1;
      const sx = w * ((s * 0.173 + 0.06) % 0.9 + 0.04);
      const sy = h * (0.86 + s % 4 * 0.032);
      const rx = w * (4e-3 + cyc * 0.018);
      ctx.globalAlpha = (1 - cyc) * 0.55 * rainIntensity;
      ctx.beginPath();
      ctx.ellipse(sx, sy, rx, rx * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (lightningPulse > 0.04) {
    ctx.save();
    const flashGrad = ctx.createRadialGradient(w * 0.5, h * 0.18, w * 0.05, w * 0.5, h * 0.35, w * 0.78);
    flashGrad.addColorStop(0, `rgba(255, 254, 248, ${lightningPulse * 0.38})`);
    flashGrad.addColorStop(0.55, `rgba(222, 236, 246, ${lightningPulse * 0.2})`);
    flashGrad.addColorStop(1, `rgba(200, 214, 228, ${lightningPulse * 0.08})`);
    ctx.fillStyle = flashGrad;
    ctx.fillRect(0, 0, w, h);
    const boltSeed = Math.floor(time / 3.4);
    const startX = w * (0.28 + boltSeed * 0.27 % 0.44);
    const mainPts = [{ x: startX, y: -h * 0.02 }];
    let curX = startX;
    let curY = -h * 0.02;
    for (let seg = 1; seg <= 8; seg += 1) {
      curX += (seg % 2 === 0 ? -1 : 1) * w * (0.022 + (seg * 13 + boltSeed) % 5 * 75e-4);
      curY += h * 0.115;
      mainPts.push({ x: curX, y: curY });
    }
    const strikePt = mainPts[mainPts.length - 1];
    const crownHalo = ctx.createRadialGradient(startX, h * 0.08, 4, startX, h * 0.08, w * 0.22);
    crownHalo.addColorStop(0, `rgba(240, 250, 255, ${lightningPulse * 0.65})`);
    crownHalo.addColorStop(0.5, `rgba(176, 218, 248, ${lightningPulse * 0.25})`);
    crownHalo.addColorStop(1, "rgba(176, 218, 248, 0)");
    ctx.fillStyle = crownHalo;
    ctx.beginPath();
    ctx.arc(startX, h * 0.08, w * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineCap = "round";
    ctx.lineJoin = "miter";
    ctx.strokeStyle = `rgba(186, 228, 255, ${lightningPulse * 0.42})`;
    ctx.lineWidth = Math.max(12, w * 0.02);
    ctx.beginPath();
    mainPts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.strokeStyle = `rgba(16, 15, 14, ${lightningPulse * 0.62})`;
    ctx.lineWidth = Math.max(5.5, w * 96e-4);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 254, 248, ${lightningPulse * 0.98})`;
    ctx.lineWidth = Math.max(3.2, w * 54e-4);
    ctx.stroke();
    const fork1 = mainPts[3];
    if (fork1) {
      ctx.lineWidth = Math.max(2, w * 3e-3);
      ctx.beginPath();
      ctx.moveTo(fork1.x, fork1.y);
      ctx.lineTo(fork1.x + w * 0.052, fork1.y + h * 0.095);
      ctx.lineTo(fork1.x + w * 0.028, fork1.y + h * 0.2);
      ctx.lineTo(fork1.x + w * 0.068, fork1.y + h * 0.28);
      ctx.stroke();
    }
    const fork2 = mainPts[5];
    if (fork2) {
      ctx.lineWidth = Math.max(1.5, w * 22e-4);
      ctx.beginPath();
      ctx.moveTo(fork2.x, fork2.y);
      ctx.lineTo(fork2.x - w * 0.048, fork2.y + h * 0.085);
      ctx.lineTo(fork2.x - w * 0.024, fork2.y + h * 0.16);
      ctx.stroke();
    }
    if (strikePt) {
      const impact = ctx.createRadialGradient(strikePt.x, strikePt.y, 2, strikePt.x, strikePt.y, w * 0.12);
      impact.addColorStop(0, `rgba(255, 255, 250, ${lightningPulse * 0.72})`);
      impact.addColorStop(0.45, `rgba(198, 232, 255, ${lightningPulse * 0.32})`);
      impact.addColorStop(1, "rgba(198, 232, 255, 0)");
      ctx.fillStyle = impact;
      ctx.beginPath();
      ctx.arc(strikePt.x, strikePt.y, w * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
function drawWindParticles(ctx, w, h, intensity, kind, time) {
  if (intensity <= 0.01) return;
  ctx.save();
  const count = Math.round(intensity * 62);
  for (let i = 0; i < count; i += 1) {
    const f1 = i * 37.3 % 100 / 100;
    const f2 = i * 71.7 % 100 / 100;
    const speed = kind === "gold-dust" ? 0.055 : kind === "snow" ? 0.11 + i % 3 * 0.035 : 0.22 + i % 4 * 0.06;
    const px = kind === "gold-dust" ? f1 * w + Math.sin(time * 0.85 + i) * w * 0.045 : kind === "snow" ? (f1 * w + Math.sin(time * 1.1 + i * 1.7) * w * 0.045 + time * w * 0.03) % (w * 1.12) - w * 0.06 : (f1 * w + time * w * speed) % (w * 1.15) - w * 0.08;
    const py = kind === "gold-dust" ? (f2 * h - time * h * 0.055 + h * 10) % h : kind === "snow" ? (f2 * h + time * h * speed) % h : f2 * h + Math.sin(time * 2.1 + i * 1.3) * h * 0.06;
    const size = w * (24e-4 + i % 4 * 14e-4);
    if (kind === "leaves") {
      const tilt = 0.35 + 0.65 * Math.abs(Math.cos(time * 3.1 + i * 1.7));
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(time * 2.4 + i);
      ctx.scale(1, tilt);
      ctx.fillStyle = i % 3 === 0 ? "#4B6334" : i % 3 === 1 ? "#293420" : "#6A5B32";
      ctx.beginPath();
      ctx.moveTo(-size * 2.4, 0);
      ctx.quadraticCurveTo(0, -size * 1.15, size * 2.4, 0);
      ctx.quadraticCurveTo(0, size * 1.15, -size * 2.4, 0);
      ctx.fill();
      ctx.strokeStyle = "rgba(232, 224, 184, 0.36)";
      ctx.lineWidth = Math.max(0.6, size * 0.22);
      ctx.beginPath();
      ctx.moveTo(-size * 1.9, 0);
      ctx.lineTo(size * 1.9, 0);
      ctx.stroke();
      ctx.restore();
    } else if (kind === "ink-drops") {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(0.28 + i % 5 * 0.14);
      ctx.fillStyle = i % 4 === 0 ? "rgba(244, 238, 224, 0.78)" : "rgba(16, 14, 12, 0.88)";
      ctx.beginPath();
      ctx.moveTo(-size * 1.9, 0);
      ctx.quadraticCurveTo(0, -size * 0.95, size * 1.1, 0);
      ctx.quadraticCurveTo(0, size * 0.95, -size * 1.9, 0);
      ctx.closePath();
      ctx.fill();
      if (i % 2 === 0) {
        ctx.beginPath();
        ctx.arc(-size * 2.4, size * 0.4, size * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (kind === "gold-dust") {
      const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(time * 2.6 + i * 2.1));
      const halo = ctx.createRadialGradient(px, py, 0, px, py, size * 2.9);
      halo.addColorStop(0, `rgba(255, 248, 212, ${0.92 * twinkle})`);
      halo.addColorStop(0.42, `rgba(234, 192, 92, ${0.46 * twinkle})`);
      halo.addColorStop(1, "rgba(234, 192, 92, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(px, py, size * 2.9, 0, Math.PI * 2);
      ctx.fill();
      if (i % 3 === 0 && twinkle > 0.65) {
        ctx.strokeStyle = `rgba(255, 250, 226, ${0.65 * twinkle})`;
        ctx.lineWidth = Math.max(0.8, size * 0.22);
        ctx.beginPath();
        ctx.moveTo(px - size * 2.1, py);
        ctx.lineTo(px + size * 2.1, py);
        ctx.moveTo(px, py - size * 2.1);
        ctx.lineTo(px, py + size * 2.1);
        ctx.stroke();
      }
    } else {
      const alpha = i % 3 === 0 ? 0.86 : 0.58;
      const sg = ctx.createRadialGradient(px, py, 0, px, py, size * 1.6);
      sg.addColorStop(0, `rgba(255, 253, 248, ${alpha})`);
      sg.addColorStop(0.55, `rgba(230, 242, 250, ${alpha * 0.5})`);
      sg.addColorStop(1, "rgba(230, 242, 250, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(px, py, size * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
function drawWaterRipplesEffect(ctx, w, h, intensity, time, palette) {
  if (intensity <= 0.01) return;
  ctx.save();
  const centers = [
    { x: 0.22, y: 0.82, phase: 0, scale: 1 },
    { x: 0.48, y: 0.88, phase: 0.32, scale: 1.18 },
    { x: 0.74, y: 0.83, phase: 0.64, scale: 1.05 },
    { x: 0.35, y: 0.76, phase: 0.82, scale: 0.76 },
    { x: 0.64, y: 0.77, phase: 0.18, scale: 0.8 }
  ];
  for (const c of centers) {
    const cx = c.x * w;
    const cy = c.y * h;
    for (let ring = 0; ring < 3; ring += 1) {
      const cycle = (time * 0.38 + c.phase + ring * 0.24) % 1;
      const rx = w * (0.014 + cycle * 0.145) * c.scale;
      const ry = rx * 0.25;
      const fade = Math.sin(cycle * Math.PI) * (1 - cycle * 0.45) * intensity;
      if (fade <= 0.01) continue;
      ctx.strokeStyle = "rgba(18, 20, 18, 0.32)";
      ctx.globalAlpha = fade * 0.55;
      ctx.lineWidth = Math.max(1.2, w * 22e-4 * (1 - cycle * 0.4));
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1.5, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = palette.highlight;
      ctx.globalAlpha = fade * 0.72;
      ctx.lineWidth = Math.max(1.1, w * 24e-4 * (1 - cycle * 0.45));
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#FFFDF5";
      ctx.globalAlpha = fade * 0.6;
      ctx.lineWidth = Math.max(0.9, w * 14e-4);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, -Math.PI * 0.82, -Math.PI * 0.28);
      ctx.stroke();
    }
    const impactCycle = (time * 0.38 + c.phase) % 1;
    if (impactCycle < 0.14) {
      const pop = Math.sin(impactCycle / 0.14 * Math.PI);
      ctx.globalAlpha = pop * 0.85 * intensity;
      ctx.fillStyle = "#FFFDF4";
      ctx.beginPath();
      ctx.ellipse(cx, cy - pop * h * 0.012, w * 24e-4, h * 6e-3 * pop, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
function drawAnimatedBrushBorder(ctx, w, h, time) {
  ctx.save();
  const progress = Math.min(1, time / 1.15);
  const padX = w * 0.042;
  const padY = h * 0.056;
  const bw = w - padX * 2;
  const bh = h - padY * 2;
  const strokes = [
    { start: 0, end: 0.28, x1: padX - w * 0.016, y1: padY, x2: padX + bw + w * 0.018, y2: padY + h * 4e-3, seed: 1.1 },
    { start: 0.24, end: 0.52, x1: padX + bw, y1: padY - h * 0.018, x2: padX + bw - w * 4e-3, y2: padY + bh + h * 0.02, seed: 2.3 },
    { start: 0.48, end: 0.76, x1: padX + bw + w * 0.018, y1: padY + bh, x2: padX - w * 0.016, y2: padY + bh - h * 4e-3, seed: 3.7 },
    { start: 0.72, end: 1, x1: padX, y1: padY + bh + h * 0.02, x2: padX + w * 3e-3, y2: padY - h * 0.018, seed: 4.9 }
  ];
  for (let sIdx = 0; sIdx < strokes.length; sIdx += 1) {
    const st = strokes[sIdx];
    const segP = Math.max(0, Math.min(1, (progress - st.start) / (st.end - st.start)));
    if (segP <= 0.01) continue;
    const ex = st.x1 + (st.x2 - st.x1) * segP;
    const ey = st.y1 + (st.y2 - st.y1) * segP;
    const pts = [];
    const steps = 16;
    for (let k = 0; k <= steps; k += 1) {
      const u = k / steps;
      const wobble = Math.sin(u * Math.PI * 3 + st.seed) * Math.min(w, h) * 22e-4;
      const isHoriz = sIdx % 2 === 0;
      pts.push({
        x: st.x1 + (ex - st.x1) * u + (isHoriz ? 0 : wobble),
        y: st.y1 + (ey - st.y1) * u + (isHoriz ? wobble : 0)
      });
    }
    drawDryBrushStroke(ctx, pts, Math.max(7.5, w * 0.0115), "#12100E", {
      bristles: 7,
      dryGapColor: "rgba(240, 232, 212, 0.36)",
      seed: st.seed,
      taperStart: 0.55,
      taperEnd: 0.25,
      alpha: 0.92
    });
    ctx.fillStyle = "rgba(18, 15, 13, 0.78)";
    ctx.beginPath();
    ctx.ellipse(st.x1, st.y1, w * 55e-4, w * 38e-4, st.seed, 0, Math.PI * 2);
    ctx.fill();
  }
  if (progress > 0.75) {
    const innerAlpha = Math.min(0.42, (progress - 0.75) / 0.25 * 0.42);
    ctx.strokeStyle = `rgba(210, 174, 98, ${innerAlpha})`;
    ctx.lineWidth = Math.max(1, w * 14e-4);
    ctx.strokeRect(padX + w * 9e-3, padY + h * 0.012, bw - w * 0.018, bh - h * 0.024);
  }
  ctx.restore();
}
const patternCache = /* @__PURE__ */ new WeakMap();
function drawParchmentAndVignette(ctx, w, h, grainIntensity, vignetteIntensity) {
  if (grainIntensity > 0.01) {
    let pattern = patternCache.get(ctx);
    if (pattern === void 0) {
      const grain = getPaperGrainCanvas();
      pattern = grain ? ctx.createPattern(grain, "repeat") : null;
      patternCache.set(ctx, pattern);
    }
    if (pattern) {
      ctx.save();
      ctx.globalAlpha = grainIntensity * 0.85;
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }
  if (vignetteIntensity > 0.01) {
    ctx.save();
    const rad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.28, w * 0.5, h * 0.5, w * 0.72);
    rad.addColorStop(0, "rgba(0,0,0,0)");
    rad.addColorStop(0.75, `rgba(14, 12, 9, ${vignetteIntensity * 0.28})`);
    rad.addColorStop(1, `rgba(10, 8, 6, ${vignetteIntensity * 0.78})`);
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
function drawBareParchmentCanvas(ctx, w, h, palette) {
  ctx.save();
  const isLacquer = palette.id === "imperial-lacquer";
  const paperGrad = ctx.createLinearGradient(0, 0, w, h);
  if (isLacquer) {
    paperGrad.addColorStop(0, "#14110E");
    paperGrad.addColorStop(0.5, "#1D1914");
    paperGrad.addColorStop(1, "#0E0C0A");
  } else {
    paperGrad.addColorStop(0, "#EAE0C4");
    paperGrad.addColorStop(0.48, "#DFD2B0");
    paperGrad.addColorStop(1, "#C7B48C");
  }
  ctx.fillStyle = paperGrad;
  ctx.fillRect(0, 0, w, h);
  const centerGlow = ctx.createRadialGradient(
    w * 0.48,
    h * 0.45,
    w * 0.05,
    w * 0.5,
    h * 0.5,
    w * 0.68
  );
  centerGlow.addColorStop(0, isLacquer ? "rgba(196, 162, 86, 0.09)" : "rgba(255, 252, 240, 0.54)");
  centerGlow.addColorStop(0.75, "rgba(0, 0, 0, 0)");
  centerGlow.addColorStop(1, isLacquer ? "rgba(4, 3, 2, 0.45)" : "rgba(92, 70, 42, 0.24)");
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, w, h);
  if (!isLacquer) {
    ctx.strokeStyle = "rgba(116, 94, 62, 0.08)";
    ctx.lineWidth = 1;
    const step = Math.max(10, Math.round(h / 42));
    ctx.beginPath();
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y + Math.sin(y * 0.13) * 1.2);
      ctx.lineTo(w, y + Math.cos(y * 0.11) * 1.2);
    }
    ctx.stroke();
  }
  let pattern = patternCache.get(ctx);
  if (pattern === void 0) {
    const grain = getPaperGrainCanvas();
    pattern = grain ? ctx.createPattern(grain, "repeat") : null;
    patternCache.set(ctx, pattern);
  }
  if (pattern) {
    ctx.globalAlpha = 0.76;
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}
function traceOrganicBleedBlob(ctx, cx, cy, rx, ry, seed) {
  const steps = 28;
  const pts = [];
  for (let s = 0; s < steps; s += 1) {
    const ang = s / steps * Math.PI * 2;
    const wobble = 1 + Math.sin(ang * 2 + seed * 1.4) * 0.12 + Math.cos(ang * 3 - seed * 2.1) * 0.1 + Math.sin(ang * 5 + seed * 0.9) * 0.045;
    pts.push({
      x: cx + Math.cos(ang) * rx * wobble,
      y: cy + Math.sin(ang) * ry * wobble
    });
  }
  const last = pts[pts.length - 1];
  const first = pts[0];
  ctx.moveTo((last.x + first.x) * 0.5, (last.y + first.y) * 0.5);
  for (let s = 0; s < pts.length; s += 1) {
    const curr = pts[s];
    const next = pts[(s + 1) % pts.length];
    ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) * 0.5, (curr.y + next.y) * 0.5);
  }
  ctx.closePath();
}
function buildBristleFrontierPoints(w, h, progress, seed) {
  const sweepX = w * (-0.16 + progress * 1.52);
  const bands = 40;
  const pts = [];
  for (let i = 0; i <= bands; i += 1) {
    const frac = i / bands;
    const primaryFlow = Math.sin(frac * Math.PI * 1.35 + seed * 0.45) * w * 0.056;
    const gentleSwell = Math.cos(frac * Math.PI * 2.9 - seed * 0.9) * w * 0.022;
    const softRipple = Math.sin(frac * Math.PI * 5.2 + seed * 1.6) * w * 7e-3;
    const bristleAmp = gentleSwell + softRipple;
    pts.push({
      x: sweepX - frac * w * 0.25 + primaryFlow + bristleAmp,
      y: frac * h * 1.08 - h * 0.04,
      bristleAmp
    });
  }
  return pts;
}
function traceSmoothCurve(ctx, pts, offsetX = 0) {
  if (pts.length < 2) return;
  ctx.moveTo(pts[0].x + offsetX, pts[0].y);
  for (let i = 1; i < pts.length - 1; i += 1) {
    const xc = (pts[i].x + pts[i + 1].x) * 0.5 + offsetX;
    const yc = (pts[i].y + pts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(pts[i].x + offsetX, pts[i].y, xc, yc);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x + offsetX, last.y);
}
function drawStagedInkSketchPass(ctx, w, h, palette, sketchProgress, finishProgress) {
  const visibility = Math.max(0, 1 - finishProgress * 0.94);
  if (sketchProgress <= 0.01 || visibility <= 0.01) return;
  ctx.save();
  const isLacquer = palette.id === "imperial-lacquer";
  const strokeColor = isLacquer ? `rgba(222, 188, 108, ${0.48 * visibility})` : `rgba(34, 27, 20, ${0.46 * visibility})`;
  const softStroke = isLacquer ? `rgba(186, 152, 82, ${0.24 * visibility})` : `rgba(74, 58, 42, ${0.26 * visibility})`;
  const washAccent = isLacquer ? `rgba(210, 174, 96, ${0.12 * visibility})` : `rgba(92, 74, 50, ${0.12 * visibility})`;
  const strokes = [
    // Bold sweeping horizon mountain calligraphic contour
    {
      start: 0,
      end: 0.44,
      width: w * 52e-4,
      color: strokeColor,
      pts: [
        { x: w * 0.04, y: h * 0.72 },
        { x: w * 0.18, y: h * 0.56 },
        { x: w * 0.31, y: h * 0.62 },
        { x: w * 0.48, y: h * 0.44 },
        { x: w * 0.64, y: h * 0.56 },
        { x: w * 0.8, y: h * 0.42 },
        { x: w * 0.95, y: h * 0.51 }
      ]
    },
    // Upper left scrolled cloud swirl draft
    {
      start: 0.12,
      end: 0.58,
      width: w * 4e-3,
      color: softStroke,
      pts: [
        { x: w * 0.08, y: h * 0.32 },
        { x: w * 0.24, y: h * 0.22 },
        { x: w * 0.39, y: h * 0.27 },
        { x: w * 0.45, y: h * 0.2 },
        { x: w * 0.39, y: h * 0.15 },
        { x: w * 0.33, y: h * 0.21 }
      ]
    },
    // Sweeping center-focal gesture arc (Shaohao signature brush whip)
    {
      start: 0.22,
      end: 0.76,
      width: w * 58e-4,
      color: strokeColor,
      pts: [
        { x: w * 0.14, y: h * 0.84 },
        { x: w * 0.34, y: h * 0.64 },
        { x: w * 0.54, y: h * 0.48 },
        { x: w * 0.74, y: h * 0.31 },
        { x: w * 0.89, y: h * 0.22 }
      ]
    },
    // Upper right calligraphic cloud scroll
    {
      start: 0.32,
      end: 0.86,
      width: w * 38e-4,
      color: softStroke,
      pts: [
        { x: w * 0.91, y: h * 0.28 },
        { x: w * 0.76, y: h * 0.36 },
        { x: w * 0.67, y: h * 0.3 },
        { x: w * 0.7, y: h * 0.22 },
        { x: w * 0.78, y: h * 0.26 }
      ]
    },
    // Lower foreground anchor dry-brush sweep
    {
      start: 0.42,
      end: 0.96,
      width: w * 44e-4,
      color: washAccent,
      pts: [
        { x: w * 0.06, y: h * 0.88 },
        { x: w * 0.32, y: h * 0.82 },
        { x: w * 0.62, y: h * 0.86 },
        { x: w * 0.92, y: h * 0.79 }
      ]
    }
  ];
  for (const st of strokes) {
    const segP = Math.max(0, Math.min(1, (sketchProgress - st.start) / (st.end - st.start)));
    if (segP <= 0.02) continue;
    const maxIdx = segP * (st.pts.length - 1);
    const partial = [];
    for (let i = 0; i <= Math.floor(maxIdx); i += 1) {
      partial.push(st.pts[i]);
    }
    const frac = maxIdx - Math.floor(maxIdx);
    const nextIdx = Math.min(st.pts.length - 1, Math.floor(maxIdx) + 1);
    if (frac > 0.01 && nextIdx !== Math.floor(maxIdx)) {
      const a = st.pts[Math.floor(maxIdx)];
      const b = st.pts[nextIdx];
      partial.push({
        x: a.x + (b.x - a.x) * frac,
        y: a.y + (b.y - a.y) * frac
      });
    }
    if (partial.length >= 3) {
      drawTaperedRibbon(ctx, partial, st.width, st.color, 0.58);
      const echo = partial.map((pt, idx) => ({
        x: pt.x + Math.sin(idx * 1.4) * w * 35e-4,
        y: pt.y + w * 48e-4
      }));
      drawTaperedRibbon(ctx, echo, st.width * 0.34, softStroke, 0.7);
    } else if (partial.length === 2) {
      ctx.strokeStyle = st.color;
      ctx.lineWidth = Math.max(1.6, st.width);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(partial[0].x, partial[0].y);
      ctx.lineTo(partial[1].x, partial[1].y);
      ctx.stroke();
    }
    if (segP < 0.96 && partial.length >= 2) {
      const tip = partial[partial.length - 1];
      ctx.fillStyle = strokeColor;
      ctx.beginPath();
      ctx.ellipse(tip.x, tip.y, st.width * 0.85, st.width * 0.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const dotCount = Math.floor(sketchProgress * 18);
  ctx.fillStyle = strokeColor;
  for (let d = 0; d < dotCount; d += 1) {
    const fx = ((d * 47.3 + 11) % 88 + 6) / 100;
    const fy = ((d * 61.9 + 17) % 80 + 10) / 100;
    const rad = Math.max(1.2, w * (12e-4 + d % 4 * 7e-4));
    ctx.beginPath();
    ctx.ellipse(fx * w, fy * h, rad * 1.5, rad * 0.8, d * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
const WASH_POOL_CENTERS = [
  { x: 0.22, y: 0.34, delay: 0, scale: 1.06 },
  { x: 0.54, y: 0.44, delay: 0.07, scale: 1.18 },
  { x: 0.82, y: 0.32, delay: 0.14, scale: 1.02 },
  { x: 0.38, y: 0.76, delay: 0.1, scale: 1.05 },
  { x: 0.14, y: 0.74, delay: 0.18, scale: 0.95 },
  { x: 0.84, y: 0.78, delay: 0.2, scale: 1 }
];
function applyStagedBrushClip(ctx, w, h, progress, seed, style) {
  const p = Math.max(0, Math.min(1, progress));
  ctx.beginPath();
  if (style === "wash") {
    const maxR = Math.hypot(w, h) * 0.56;
    for (let i = 0; i < WASH_POOL_CENTERS.length; i += 1) {
      const c = WASH_POOL_CENTERS[i];
      const lp = Math.max(0, Math.min(1, (p - c.delay) / (1 - c.delay)));
      if (lp <= 5e-3) continue;
      const rx = lp * maxR * c.scale * 1.22;
      const ry = lp * maxR * c.scale * 0.92;
      const cx = (c.x + Math.sin(seed * 2.1 + i) * 0.04) * w;
      const cy = (c.y + Math.cos(seed * 1.7 + i) * 0.04) * h;
      traceOrganicBleedBlob(ctx, cx, cy, rx, ry, seed * 3.1 + i * 1.7);
    }
  } else {
    const pts = buildBristleFrontierPoints(w, h, p, seed);
    ctx.moveTo(-w * 0.08, -h * 0.08);
    ctx.lineTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i += 1) {
      const xc = (pts[i].x + pts[i + 1].x) * 0.5;
      const yc = (pts[i].y + pts[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.lineTo(-w * 0.08, h * 1.08);
    ctx.closePath();
  }
  ctx.clip();
}
function drawStagedWashRim(ctx, w, h, washProgress, seed, palette) {
  if (washProgress <= 0.04 || washProgress >= 0.94) return;
  ctx.save();
  const fade = Math.sin(washProgress * Math.PI);
  const isLacquer = palette.id === "imperial-lacquer";
  const maxR = Math.hypot(w, h) * 0.56;
  for (let i = 0; i < WASH_POOL_CENTERS.length; i += 1) {
    const c = WASH_POOL_CENTERS[i];
    const lp = Math.max(0, Math.min(1, (washProgress - c.delay) / (1 - c.delay)));
    if (lp <= 0.03 || lp >= 0.95) continue;
    const rx = lp * maxR * c.scale * 1.22;
    const ry = lp * maxR * c.scale * 0.92;
    const cx = (c.x + Math.sin(seed * 2.1 + i) * 0.04) * w;
    const cy = (c.y + Math.cos(seed * 1.7 + i) * 0.04) * h;
    ctx.strokeStyle = isLacquer ? `rgba(196, 162, 84, ${0.09 * fade})` : `rgba(82, 64, 42, ${0.09 * fade})`;
    ctx.lineWidth = Math.max(8, w * 0.016);
    ctx.beginPath();
    traceOrganicBleedBlob(ctx, cx, cy, rx, ry, seed * 3.1 + i * 1.7);
    ctx.stroke();
    ctx.strokeStyle = isLacquer ? `rgba(214, 178, 96, ${0.15 * fade})` : `rgba(54, 42, 28, ${0.14 * fade})`;
    ctx.lineWidth = Math.max(1.8, w * 28e-4);
    ctx.stroke();
  }
  ctx.restore();
}
function drawStagedBrushFrontier(ctx, w, h, progress, seed, palette) {
  if (progress <= 0.03 || progress >= 0.97) return;
  ctx.save();
  const edgeFade = Math.sin(progress * Math.PI);
  const pts = buildBristleFrontierPoints(w, h, progress, seed);
  const isLacquer = palette.id === "imperial-lacquer";
  const isFel = palette.id === "fel-vision";
  const hazeLayers = [
    { offset: -w * 4e-3, width: Math.max(26, w * 0.064), alpha: 0.075 },
    { offset: 0, width: Math.max(15, w * 0.034), alpha: 0.11 },
    { offset: w * 3e-3, width: Math.max(6, w * 0.014), alpha: 0.14 }
  ];
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const layer of hazeLayers) {
    ctx.strokeStyle = isLacquer ? `rgba(216, 182, 98, ${layer.alpha * edgeFade})` : isFel ? `rgba(48, 206, 30, ${layer.alpha * 1.15 * edgeFade})` : `rgba(42, 33, 24, ${layer.alpha * edgeFade})`;
    ctx.lineWidth = layer.width;
    ctx.beginPath();
    traceSmoothCurve(ctx, pts, layer.offset);
    ctx.stroke();
  }
  ctx.strokeStyle = isLacquer ? `rgba(246, 224, 152, ${0.14 * edgeFade})` : `rgba(248, 240, 218, ${0.28 * edgeFade})`;
  ctx.lineWidth = Math.max(8, w * 0.018);
  ctx.beginPath();
  traceSmoothCurve(ctx, pts, -w * 0.012);
  ctx.stroke();
  const strokeIndices = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36];
  for (let s = 0; s < strokeIndices.length; s += 1) {
    const idx = strokeIndices[s];
    const p = pts[idx];
    if (!p) continue;
    const backLen = w * (0.045 + s * 7 % 5 * 0.016) * (0.65 + 0.35 * edgeFade);
    const fwdLen = w * (0.048 + s * 11 % 5 * 0.018) * (0.65 + 0.35 * edgeFade);
    const curveDrop = Math.sin(s * 1.9 + seed) * h * 0.014;
    const strokePts = [
      { x: p.x - backLen, y: p.y - curveDrop * 0.5 },
      { x: p.x - backLen * 0.38, y: p.y - curveDrop * 0.15 },
      { x: p.x + fwdLen * 0.12, y: p.y + curveDrop * 0.15 },
      { x: p.x + fwdLen * 0.62, y: p.y + curveDrop * 0.45 },
      { x: p.x + fwdLen, y: p.y + curveDrop * 0.6 }
    ];
    const brushThickness = Math.max(2.6, w * (46e-4 + s % 3 * 24e-4));
    const brushAlpha = (0.18 + s % 4 * 0.065) * edgeFade;
    const brushColor = isLacquer ? `rgba(224, 190, 106, ${brushAlpha})` : isFel && s % 3 === 0 ? `rgba(54, 218, 34, ${brushAlpha * 0.95})` : `rgba(26, 21, 16, ${brushAlpha})`;
    drawTaperedRibbon(ctx, strokePts, brushThickness, brushColor, 0.78);
    const wispPts = strokePts.map((pt, k) => ({
      x: pt.x + w * 6e-3 * k,
      y: pt.y + h * (s % 2 === 0 ? 0.011 : -0.011)
    }));
    const wispColor = isLacquer ? `rgba(232, 198, 118, ${brushAlpha * 0.62})` : `rgba(38, 30, 22, ${brushAlpha * 0.58})`;
    drawTaperedRibbon(ctx, wispPts, brushThickness * 0.34, wispColor, 0.9);
  }
  ctx.fillStyle = isLacquer ? `rgba(232, 198, 114, ${0.42 * edgeFade})` : `rgba(26, 21, 16, ${0.42 * edgeFade})`;
  for (let i = 4; i < pts.length - 3; i += 5) {
    const p = pts[i];
    const lead = w * (0.032 + i * 5 % 4 * 0.018);
    const driftY = Math.sin(i * 2.1 + progress * 6) * h * 0.016;
    const rad = Math.max(1.2, w * (14e-4 + i % 3 * 7e-4));
    ctx.beginPath();
    ctx.ellipse(p.x + lead, p.y + driftY, rad * 1.9, rad * 0.85, 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawGoldenSilkRibbon(ctx, w, h, intensity, time) {
  if (intensity <= 0.01) return;
  ctx.save();
  const ribbonCount = intensity > 0.55 ? 2 : 1;
  for (let r = 0; r < ribbonCount; r += 1) {
    const cycle = (time * (0.28 + r * 0.08) + r * 0.52) % 1.45;
    const sweepStart = -w * 0.28 + cycle * w * 1.15;
    const baseY = h * (r === 0 ? 0.44 : 0.62) + Math.sin(time * 1.1 + r * 2.4) * h * 0.04;
    const fade = Math.sin(Math.min(1, cycle / 1.45) * Math.PI);
    const pts = [];
    const steps = 48;
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      const px = sweepStart + u * w * 0.76;
      const py = baseY + Math.sin(u * Math.PI * 2.45 - time * 2.4 + r * 1.6) * h * (0.098 - r * 0.025) - u * h * 0.085;
      pts.push({ x: px, y: py });
    }
    ctx.globalAlpha = Math.min(0.32, intensity * 0.28) * fade;
    drawTaperedRibbon(ctx, pts, w * (0.038 - r * 8e-3), "#F6C948", 0.55);
    ctx.globalAlpha = Math.min(0.84, intensity * 0.76) * fade;
    const shadowPts = pts.map((p, idx) => ({
      x: p.x + w * 4e-3,
      y: p.y + h * (75e-4 + Math.sin(idx * 0.25 + time * 2) * 25e-4)
    }));
    drawTaperedRibbon(ctx, shadowPts, w * (0.0175 - r * 4e-3), "#8C580C", 0.66);
    ctx.globalAlpha = Math.min(0.96, intensity * 0.94) * fade;
    drawTaperedRibbon(ctx, pts, w * (0.016 - r * 38e-4), "#F0C532", 0.64);
    const trimPts = pts.map((p) => ({ x: p.x + w * 1e-3, y: p.y + h * 55e-4 }));
    ctx.globalAlpha = Math.min(0.62, intensity * 0.58) * fade;
    drawTaperedRibbon(ctx, trimPts, w * (26e-4 - r * 5e-4), "#C45B1E", 0.8);
    const sheenPts = pts.map((p) => ({ x: p.x - w * 2e-3, y: p.y - h * 52e-4 }));
    ctx.globalAlpha = Math.min(0.88, intensity * 0.82) * fade;
    drawTaperedRibbon(ctx, sheenPts, w * (58e-4 - r * 12e-4), "#FFF6C4", 0.78);
    for (let d = 5; d < pts.length - 4; d += 6) {
      const p = pts[d];
      const ox = p.x + Math.sin(time * 2.8 + d * 1.3) * w * 0.018;
      const oy = p.y + Math.cos(time * 2.3 + d * 1.1) * h * 0.028;
      const twinkle = 0.5 + 0.5 * Math.sin(time * 6.5 + d * 2.2);
      const rad = Math.max(1.4, w * (18e-4 + d % 3 * 9e-4));
      ctx.globalAlpha = 0.72 * intensity * fade * twinkle;
      const sparkGlow = ctx.createRadialGradient(ox, oy, 0, ox, oy, rad * 3.4);
      sparkGlow.addColorStop(0, "#FFFBE0");
      sparkGlow.addColorStop(0.45, "rgba(248, 206, 62, 0.7)");
      sparkGlow.addColorStop(1, "rgba(248, 206, 62, 0)");
      ctx.fillStyle = sparkGlow;
      ctx.beginPath();
      ctx.arc(ox, oy, rad * 3.4, 0, Math.PI * 2);
      ctx.fill();
      if (d % 12 === 5) {
        ctx.strokeStyle = `rgba(255, 250, 218, ${0.86 * intensity * fade * twinkle})`;
        ctx.lineWidth = Math.max(0.8, w * 1e-3);
        const arm = rad * 2.4;
        ctx.beginPath();
        ctx.moveTo(ox - arm, oy);
        ctx.lineTo(ox + arm, oy);
        ctx.moveTo(ox, oy - arm);
        ctx.lineTo(ox, oy + arm);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
function drawPigmentSplatters(ctx, w, h, intensity, time, palette, forceFel = false) {
  if (intensity <= 0.01) return;
  ctx.save();
  const isFel = forceFel || palette.id === "fel-vision";
  const isCrimson = palette.id === "krasarang-swamp" || palette.id === "imperial-lacquer";
  const isAmber = palette.id === "townlong-amber";
  const isFrost = palette.id === "kunlai-frost";
  const isJade = palette.id === "jade-serpent";
  const isDawn = palette.id === "pandaria-dawn";
  const anchors = [
    { x: 0.12, y: 0.18, r: 0.056, phase: 0, primary: true },
    { x: 0.86, y: 0.22, r: 0.068, phase: 0.8, primary: true },
    { x: 0.16, y: 0.82, r: 0.062, phase: 1.5, primary: false },
    { x: 0.84, y: 0.78, r: 0.072, phase: 2.3, primary: true },
    { x: 0.48, y: 0.13, r: 0.044, phase: 3.1, primary: false },
    { x: 0.69, y: 0.44, r: 0.048, phase: 1.9, primary: false },
    { x: 0.28, y: 0.56, r: 0.044, phase: 2.8, primary: false }
  ];
  const count = Math.max(2, Math.round(anchors.length * Math.min(1, intensity * 1.15)));
  for (let i = 0; i < count; i += 1) {
    const a = anchors[i];
    const bloom = 0.68 + 0.32 * Math.sin(time * 0.9 + a.phase);
    const cx = a.x * w + Math.sin(time * 0.35 + a.phase) * w * 0.012;
    const cy = a.y * h + Math.cos(time * 0.42 + a.phase) * h * 0.012;
    const rx = a.r * w * bloom * (0.65 + intensity * 0.55);
    const ry = rx * (0.74 + i % 3 * 0.12);
    let rgbMain = a.primary ? "22, 18, 15" : "214, 162, 42";
    let rgbDrop = a.primary ? "20, 16, 13" : "202, 148, 36";
    let rgbRim = a.primary ? "28, 22, 16" : "156, 110, 22";
    if (isFel) {
      rgbMain = a.primary ? "68, 232, 24" : "16, 26, 14";
      rgbDrop = a.primary ? "118, 254, 58" : "20, 34, 16";
      rgbRim = a.primary ? "156, 255, 86" : "38, 92, 24";
    } else if (isCrimson) {
      rgbMain = a.primary ? "186, 42, 32" : "18, 15, 13";
      rgbDrop = a.primary ? "208, 52, 38" : "22, 17, 15";
      rgbRim = a.primary ? "224, 82, 58" : "46, 24, 20";
    } else if (isAmber) {
      rgbMain = a.primary ? "228, 114, 24" : "26, 20, 14";
      rgbDrop = a.primary ? "248, 148, 42" : "32, 24, 16";
      rgbRim = a.primary ? "255, 184, 72" : "84, 48, 18";
    } else if (isFrost) {
      rgbMain = a.primary ? "74, 178, 212" : "26, 36, 48";
      rgbDrop = a.primary ? "124, 216, 244" : "34, 48, 64";
      rgbRim = a.primary ? "164, 232, 252" : "54, 86, 112";
    } else if (isJade) {
      rgbMain = a.primary ? "32, 148, 112" : "212, 166, 48";
      rgbDrop = a.primary ? "46, 176, 134" : "228, 182, 62";
      rgbRim = a.primary ? "72, 204, 160" : "148, 110, 26";
    } else if (isDawn) {
      rgbMain = a.primary ? "224, 116, 144" : "224, 176, 58";
      rgbDrop = a.primary ? "238, 140, 164" : "240, 194, 78";
      rgbRim = a.primary ? "194, 78, 108" : "168, 122, 34";
    }
    const poolGrad = ctx.createRadialGradient(cx, cy, rx * 0.08, cx, cy, rx * 1.15);
    poolGrad.addColorStop(0, `rgba(${rgbMain}, ${0.22 * intensity})`);
    poolGrad.addColorStop(0.68, `rgba(${rgbMain}, ${0.34 * intensity})`);
    poolGrad.addColorStop(0.92, `rgba(${rgbRim}, ${0.4 * intensity})`);
    poolGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = poolGrad;
    ctx.beginPath();
    traceOrganicBleedBlob(ctx, cx, cy, rx, ry, i * 2.3 + 0.7);
    ctx.fill();
    ctx.strokeStyle = `rgba(${rgbRim}, ${0.3 * intensity})`;
    ctx.lineWidth = Math.max(0.9, w * 14e-4);
    ctx.stroke();
    if (a.primary) {
      const whipAng = i * 1.6 + 0.4;
      const whipPts = [
        { x: cx + Math.cos(whipAng) * rx * 0.72, y: cy + Math.sin(whipAng) * ry * 0.72 },
        { x: cx + Math.cos(whipAng + 0.24) * rx * 1.35, y: cy + Math.sin(whipAng + 0.24) * ry * 1.35 },
        { x: cx + Math.cos(whipAng + 0.52) * rx * 1.85, y: cy + Math.sin(whipAng + 0.52) * ry * 1.85 }
      ];
      drawTaperedRibbon(ctx, whipPts, Math.max(2.2, w * 42e-4), `rgba(${rgbDrop}, ${0.46 * intensity})`, 0.9);
    }
    const drops = 10;
    for (let k = 0; k < drops; k += 1) {
      const seed = i * 11.7 + k * 3.13;
      const ang = k / drops * Math.PI * 2 + Math.sin(seed) * 0.52 + i * 0.85;
      const dist = rx * (0.94 + (k * 5 + i * 3) % 7 * 0.25);
      const dx = cx + Math.cos(ang) * dist;
      const dy = cy + Math.sin(ang) * dist * 0.88;
      const dropR = Math.max(1.1, w * (12e-4 + (k * 2 + i) % 4 * 11e-4));
      const stretch = 1.4 + (k + i) % 3 * 0.48;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(ang);
      ctx.fillStyle = `rgba(${rgbDrop}, ${0.58 * intensity})`;
      ctx.beginPath();
      ctx.moveTo(-dropR * stretch, 0);
      ctx.quadraticCurveTo(0, -dropR * 0.92, dropR * 0.95, 0);
      ctx.quadraticCurveTo(0, dropR * 0.92, -dropR * stretch, 0);
      ctx.closePath();
      ctx.fill();
      if ((k + i) % 2 === 0) {
        ctx.beginPath();
        ctx.arc(dropR * 2.5, (k % 3 - 1) * dropR * 1.1, dropR * 0.48, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}
const COLOR_BLOOM_POOLS = [
  { x: 0.5, y: 0.46, delay: 0, scale: 1.15 },
  { x: 0.24, y: 0.38, delay: 0.09, scale: 0.98 },
  { x: 0.78, y: 0.36, delay: 0.13, scale: 1.02 },
  { x: 0.34, y: 0.76, delay: 0.19, scale: 0.94 },
  { x: 0.74, y: 0.74, delay: 0.23, scale: 0.96 },
  { x: 0.52, y: 0.18, delay: 0.16, scale: 0.86 }
];
function applyPaintStyleAndColorBloom(ctx, w, h, paintStyle, colorBloom, localTime, palette, scratchCanvas) {
  const style = paintStyle ?? "sumi-watercolor";
  const bloom = Math.max(0, Math.min(1, colorBloom ?? 0));
  if (style === "ink-sketch-only") {
    ctx.save();
    ctx.globalCompositeOperation = "saturation";
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = palette.id === "imperial-lacquer" ? "rgba(234, 216, 178, 0.24)" : "rgba(240, 229, 204, 0.38)";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = "rgba(30, 24, 18, 0.075)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 20; i += 1) {
      const y = i / 20 * h + Math.sin(i * 1.9) * 7;
      ctx.moveTo(w * 0.03, y);
      ctx.lineTo(w * 0.97, y + 5);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(24, 19, 14, 0.14)";
    ctx.lineWidth = Math.max(0.9, w * 1e-3);
    ctx.beginPath();
    for (let c = 0; c < 6; c += 1) {
      ctx.moveTo(w * (0.02 + c * 0.018), h * 0.03);
      ctx.lineTo(w * 0.015, h * (0.05 + c * 0.024));
      ctx.moveTo(w * (0.98 - c * 0.018), h * 0.97);
      ctx.lineTo(w * 0.985, h * (0.95 - c * 0.024));
    }
    ctx.stroke();
    ctx.restore();
  } else if (bloom > 0.01 && scratchCanvas) {
    const dur = Math.max(1.6, 3.8 - bloom * 1.35);
    const rawP = Math.min(1, Math.max(0.08, localTime / dur));
    if (rawP < 0.995) {
      const sctx = scratchCanvas.getContext("2d");
      if (sctx) {
        const eased = 1 - Math.pow(1 - rawP, 3);
        const maxR = Math.hypot(w, h) * (0.48 + (1 - bloom) * 0.14);
        sctx.clearRect(0, 0, w, h);
        sctx.drawImage(ctx.canvas, 0, 0, w, h);
        ctx.save();
        ctx.globalCompositeOperation = "saturation";
        ctx.fillStyle = "#808080";
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = "rgba(240, 232, 210, 0.28)";
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < COLOR_BLOOM_POOLS.length; i += 1) {
          const c = COLOR_BLOOM_POOLS[i];
          const lp = Math.max(0, Math.min(1, (eased - c.delay) / (1 - c.delay)));
          if (lp <= 0.01) continue;
          const rx = lp * maxR * c.scale * 1.18;
          const ry = lp * maxR * c.scale * 0.94;
          traceOrganicBleedBlob(ctx, c.x * w, c.y * h, rx, ry, i * 2.1 + 1.4);
        }
        ctx.clip();
        ctx.drawImage(scratchCanvas, 0, 0, w, h);
        ctx.restore();
        const rimAlpha = Math.sin(Math.min(0.98, eased) * Math.PI) * 0.24 * bloom;
        if (rimAlpha > 0.01) {
          ctx.save();
          const bloomRgb = palette.id === "fel-vision" ? "72, 218, 32" : palette.id === "kunlai-frost" ? "102, 198, 232" : palette.id === "townlong-amber" ? "234, 128, 34" : palette.id === "krasarang-swamp" ? "196, 68, 48" : "198, 152, 62";
          for (let i = 0; i < COLOR_BLOOM_POOLS.length; i += 1) {
            const c = COLOR_BLOOM_POOLS[i];
            const lp = Math.max(0, Math.min(1, (eased - c.delay) / (1 - c.delay)));
            if (lp <= 0.05 || lp >= 0.96) continue;
            const rx = lp * maxR * c.scale * 1.18;
            const ry = lp * maxR * c.scale * 0.94;
            ctx.strokeStyle = `rgba(${bloomRgb}, ${rimAlpha * 0.72})`;
            ctx.lineWidth = Math.max(14, w * 0.025);
            ctx.beginPath();
            traceOrganicBleedBlob(ctx, c.x * w, c.y * h, rx, ry, i * 2.1 + 1.4);
            ctx.stroke();
            ctx.strokeStyle = `rgba(68, 52, 32, ${rimAlpha * 0.52})`;
            ctx.lineWidth = Math.max(1.3, w * 2e-3);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }
  }
  if (style === "gold-leaf-scroll") {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const sheenShift = Math.sin(localTime * 0.65) * w * 0.16;
    const goldGrad = ctx.createLinearGradient(sheenShift, 0, w + sheenShift, h);
    goldGrad.addColorStop(0, "rgba(222, 174, 58, 0.22)");
    goldGrad.addColorStop(0.38, "rgba(255, 232, 138, 0.32)");
    goldGrad.addColorStop(0.54, "rgba(255, 246, 198, 0.18)");
    goldGrad.addColorStop(0.74, "rgba(186, 132, 32, 0.14)");
    goldGrad.addColorStop(1, "rgba(242, 198, 78, 0.24)");
    ctx.fillStyle = goldGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    const topBand = ctx.createLinearGradient(0, 0, 0, h * 0.1);
    topBand.addColorStop(0, "rgba(224, 178, 66, 0.26)");
    topBand.addColorStop(1, "rgba(224, 178, 66, 0)");
    ctx.fillStyle = topBand;
    ctx.fillRect(0, 0, w, h * 0.1);
    const botBand = ctx.createLinearGradient(0, h, 0, h * 0.9);
    botBand.addColorStop(0, "rgba(224, 178, 66, 0.26)");
    botBand.addColorStop(1, "rgba(224, 178, 66, 0)");
    ctx.fillStyle = botBand;
    ctx.fillRect(0, h * 0.9, w, h * 0.1);
    for (let i = 0; i < 32; i += 1) {
      const fx = ((i * 39.7 + 5) % 94 + 3) / 100;
      const fy = i % 2 === 0 ? (i * 17.3 % 16 + 1.5) / 100 : (82.5 + i * 13.7 % 15) / 100;
      const shimmer = 0.55 + 0.45 * Math.sin(localTime * 1.8 + i * 1.4);
      const sw = w * (38e-4 + i % 4 * 24e-4);
      const sh = sw * (0.5 + i % 3 * 0.24);
      ctx.save();
      ctx.translate(fx * w, fy * h);
      ctx.rotate(i * 0.47 % 0.8 - 0.4);
      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 244, 178, ${0.44 * shimmer})` : `rgba(232, 184, 62, ${0.38 * shimmer})`;
      ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);
      ctx.restore();
    }
    ctx.restore();
  }
  if (style === "fel-splatter") {
    ctx.save();
    const felPulse = 0.82 + 0.18 * Math.sin(localTime * 2.6);
    const darkRim = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.2, w * 0.5, h * 0.5, w * 0.72);
    darkRim.addColorStop(0, "rgba(0, 0, 0, 0)");
    darkRim.addColorStop(0.68, `rgba(18, 36, 12, ${0.26 * felPulse})`);
    darkRim.addColorStop(1, `rgba(8, 22, 6, ${0.62 * felPulse})`);
    ctx.fillStyle = darkRim;
    ctx.fillRect(0, 0, w, h);
    const edgeGlow = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.38, w * 0.5, h * 0.5, w * 0.68);
    edgeGlow.addColorStop(0, "rgba(64, 232, 24, 0)");
    edgeGlow.addColorStop(0.86, `rgba(74, 236, 28, ${0.12 * felPulse})`);
    edgeGlow.addColorStop(1, "rgba(42, 178, 16, 0)");
    ctx.fillStyle = edgeGlow;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    drawPigmentSplatters(ctx, w, h, 0.88, localTime, palette, true);
  }
  if (style === "high-contrast-sumi") {
    ctx.save();
    ctx.globalCompositeOperation = "overlay";
    const contrastGrad = ctx.createRadialGradient(w * 0.5, h * 0.46, w * 0.08, w * 0.5, h * 0.5, w * 0.74);
    contrastGrad.addColorStop(0, "rgba(255, 254, 248, 0.34)");
    contrastGrad.addColorStop(0.58, "rgba(182, 178, 168, 0.1)");
    contrastGrad.addColorStop(1, "rgba(10, 9, 8, 0.42)");
    ctx.fillStyle = contrastGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    const corners = [
      {
        seed: 1.2,
        pts: [
          { x: w * 0.018, y: h * 0.045 },
          { x: w * 0.08, y: h * 0.036 },
          { x: w * 0.155, y: h * 0.038 }
        ]
      },
      {
        seed: 2.5,
        pts: [
          { x: w * 0.025, y: h * 0.03 },
          { x: w * 0.021, y: h * 0.11 },
          { x: w * 0.024, y: h * 0.19 }
        ]
      },
      {
        seed: 3.8,
        pts: [
          { x: w * 0.982, y: h * 0.955 },
          { x: w * 0.92, y: h * 0.962 },
          { x: w * 0.845, y: h * 0.958 }
        ]
      },
      {
        seed: 4.9,
        pts: [
          { x: w * 0.975, y: h * 0.97 },
          { x: w * 0.979, y: h * 0.89 },
          { x: w * 0.976, y: h * 0.81 }
        ]
      }
    ];
    for (const c of corners) {
      drawDryBrushStroke(ctx, c.pts, Math.max(4.5, w * 65e-4), "#100E0C", {
        bristles: 5,
        dryGapColor: "rgba(246, 240, 224, 0.42)",
        seed: c.seed,
        taperStart: 0.4,
        taperEnd: 0.15,
        alpha: 0.64
      });
    }
    ctx.restore();
  }
}
function drawDryBrushStroke(ctx, points, baseWidth, color, options) {
  if (points.length < 2) return;
  const bristles = options?.bristles ?? 6;
  const seed = options?.seed ?? 1.3;
  const taperStart = options?.taperStart ?? 0.35;
  const taperEnd = options?.taperEnd ?? 0.22;
  const alpha = options?.alpha ?? 1;
  const normals = [];
  for (let i = 0; i < points.length; i += 1) {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    normals.push({ nx: -dy / len, ny: dx / len });
  }
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  const leftSide = [];
  const rightSide = [];
  for (let i = 0; i < points.length; i += 1) {
    const u = i / (points.length - 1);
    const startFactor = u < 0.14 ? taperStart + (1 - taperStart) * (u / 0.14) : 1;
    const endFactor = u > 0.84 ? taperEnd + (1 - taperEnd) * ((1 - u) / 0.16) : 1;
    const pressure = 0.78 + 0.32 * Math.sin(u * Math.PI * 3.1 + seed) + 0.12 * Math.cos(u * 13.7 + seed);
    const halfW = baseWidth * 0.5 * startFactor * endFactor * pressure;
    const p = points[i];
    const n = normals[i];
    leftSide.push({ x: p.x + n.nx * halfW, y: p.y + n.ny * halfW });
    rightSide.push({ x: p.x - n.nx * halfW, y: p.y - n.ny * halfW });
  }
  ctx.beginPath();
  ctx.moveTo(leftSide[0].x, leftSide[0].y);
  for (let i = 1; i < leftSide.length; i += 1) {
    ctx.lineTo(leftSide[i].x, leftSide[i].y);
  }
  for (let i = rightSide.length - 1; i >= 0; i -= 1) {
    ctx.lineTo(rightSide[i].x, rightSide[i].y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let b = 0; b < bristles; b += 1) {
    const side = b % 2 === 0 ? 1 : -1;
    const offsetFrac = side * (0.46 + b * 0.17 % 0.28);
    const startIdx = Math.floor((b * 3 + Math.round(seed * 5)) % 4 * 0.08 * points.length);
    const endIdx = Math.max(startIdx + 2, points.length - Math.floor(b * 2 % 3 * 0.06 * points.length));
    ctx.lineWidth = Math.max(0.8, baseWidth * (0.06 + b % 3 * 0.025));
    ctx.globalAlpha = alpha * (0.45 + b % 3 * 0.16);
    ctx.beginPath();
    for (let i = startIdx; i < endIdx; i += 1) {
      const u = i / (points.length - 1);
      const wobble = Math.sin(u * 19 + b * 2.1 + seed) * baseWidth * 0.08;
      const off = baseWidth * offsetFrac + wobble;
      const px = points[i].x + normals[i].nx * off;
      const py = points[i].y + normals[i].ny * off;
      if (i === startIdx) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  if (options?.dryGapColor) {
    ctx.strokeStyle = options.dryGapColor;
    for (let g = 0; g < 3; g += 1) {
      const offFrac = (g - 1) * 0.22 + Math.sin(seed + g * 2.4) * 0.07;
      ctx.lineWidth = Math.max(1.2, baseWidth * (0.095 - g * 0.018));
      ctx.globalAlpha = alpha * (0.76 - g * 0.14);
      ctx.beginPath();
      let drawing = false;
      for (let i = 1; i < points.length - 1; i += 1) {
        const u = i / (points.length - 1);
        const breakWave = Math.sin(u * 11.4 + g * 2.7 + seed);
        if (breakWave < -0.58) {
          drawing = false;
          continue;
        }
        const off = baseWidth * offFrac + Math.cos(u * 8.2 + g) * baseWidth * 0.07;
        const px = points[i].x + normals[i].nx * off;
        const py = points[i].y + normals[i].ny * off;
        if (!drawing) {
          ctx.moveTo(px, py);
          drawing = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}
function drawFelMeteors(ctx, w, h, intensity, time) {
  if (intensity <= 0.01) return;
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  const count = Math.max(3, Math.round(10 * intensity));
  for (let i = 0; i < count; i += 1) {
    const speed = 0.4 + i % 4 * 0.14;
    const cycle = (time * speed + i * 0.173) % 1;
    const startX = w * (0.48 + i * 0.21 % 0.68);
    const startY = -h * (0.08 + i % 3 * 0.09);
    const travelX = -w * (0.64 + i % 3 * 0.14);
    const travelY = h * (0.72 + i % 2 * 0.18);
    const hx = startX + travelX * cycle;
    const hy = startY + travelY * cycle;
    const lenScale = 0.14 + i % 3 * 0.055;
    const tx = hx - travelX * lenScale;
    const ty = hy - travelY * lenScale;
    const smokeTx = hx - travelX * (lenScale * 1.48);
    const smokeTy = hy - travelY * (lenScale * 1.48);
    const r = (5.5 + i % 3 * 3.8) * s * (0.75 + intensity * 0.35);
    const dist = Math.hypot(tx - hx, ty - hy) || 1;
    const dirX = (hx - tx) / dist;
    const dirY = (hy - ty) / dist;
    const perpX = -(ty - hy) / dist;
    const perpY = (tx - hx) / dist;
    const ang = Math.atan2(dirY, dirX);
    const smokeGrad = ctx.createLinearGradient(hx, hy, smokeTx, smokeTy);
    smokeGrad.addColorStop(0, `rgba(14, 24, 12, ${0.52 * intensity})`);
    smokeGrad.addColorStop(0.55, `rgba(12, 16, 10, ${0.34 * intensity})`);
    smokeGrad.addColorStop(1, "rgba(10, 12, 8, 0)");
    ctx.fillStyle = smokeGrad;
    ctx.beginPath();
    ctx.moveTo(hx + perpX * r * 1.5, hy + perpY * r * 1.5);
    ctx.quadraticCurveTo(
      (hx + smokeTx) * 0.5 + perpX * r * 2.1,
      (hy + smokeTy) * 0.5 + perpY * r * 2.1,
      smokeTx,
      smokeTy
    );
    ctx.quadraticCurveTo(
      (hx + smokeTx) * 0.5 - perpX * r * 1.9,
      (hy + smokeTy) * 0.5 - perpY * r * 1.9,
      hx - perpX * r * 1.5,
      hy - perpY * r * 1.5
    );
    ctx.closePath();
    ctx.fill();
    const headHalo = ctx.createRadialGradient(hx, hy, r * 0.2, hx, hy, r * 4.6);
    headHalo.addColorStop(0, `rgba(226, 255, 174, ${0.88 * intensity})`);
    headHalo.addColorStop(0.32, `rgba(76, 248, 24, ${0.68 * intensity})`);
    headHalo.addColorStop(0.7, `rgba(34, 184, 14, ${0.24 * intensity})`);
    headHalo.addColorStop(1, "rgba(32, 168, 12, 0)");
    ctx.fillStyle = headHalo;
    ctx.beginPath();
    ctx.arc(hx, hy, r * 4.6, 0, Math.PI * 2);
    ctx.fill();
    const flicker = Math.sin(time * 16 + i * 3.1) * r * 0.45;
    const tailGrad = ctx.createLinearGradient(hx, hy, tx, ty);
    tailGrad.addColorStop(0, `rgba(206, 255, 126, ${0.96 * intensity})`);
    tailGrad.addColorStop(0.3, `rgba(56, 236, 22, ${0.86 * intensity})`);
    tailGrad.addColorStop(0.74, `rgba(18, 96, 12, ${0.42 * intensity})`);
    tailGrad.addColorStop(1, "rgba(12, 18, 10, 0)");
    ctx.fillStyle = tailGrad;
    ctx.beginPath();
    ctx.moveTo(hx + perpX * r * 1.25, hy + perpY * r * 1.25);
    ctx.quadraticCurveTo(
      hx + (tx - hx) * 0.32 + perpX * (r * 1.5 + flicker),
      hy + (ty - hy) * 0.32 + perpY * (r * 1.5 + flicker),
      hx + (tx - hx) * 0.62 + perpX * r * 0.52,
      hy + (ty - hy) * 0.62 + perpY * r * 0.52
    );
    ctx.lineTo(tx, ty);
    ctx.lineTo(
      hx + (tx - hx) * 0.62 - perpX * r * 0.52,
      hy + (ty - hy) * 0.62 - perpY * r * 0.52
    );
    ctx.quadraticCurveTo(
      hx + (tx - hx) * 0.32 - perpX * (r * 1.45 - flicker),
      hy + (ty - hy) * 0.32 - perpY * (r * 1.45 - flicker),
      hx - perpX * r * 1.25,
      hy - perpY * r * 1.25
    );
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(232, 255, 196, ${0.86 * intensity})`;
    ctx.lineWidth = Math.max(1.5, r * 0.24);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(hx + dirX * r * 0.35, hy + dirY * r * 0.35, r * 1.28, ang - 0.9, ang + 0.9);
    ctx.stroke();
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang + Math.sin(time * 4 + i) * 0.25);
    ctx.fillStyle = "#0D130A";
    ctx.beginPath();
    ctx.moveTo(r * 0.92, 0);
    ctx.lineTo(r * 0.38, -r * 0.62);
    ctx.lineTo(-r * 0.68, -r * 0.48);
    ctx.lineTo(-r * 0.88, r * 0.14);
    ctx.lineTo(-r * 0.26, r * 0.62);
    ctx.lineTo(r * 0.58, r * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#CFFF86";
    ctx.lineWidth = Math.max(1.3, r * 0.2);
    ctx.stroke();
    ctx.strokeStyle = "#92FF48";
    ctx.lineWidth = Math.max(0.9, r * 0.13);
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.18);
    ctx.lineTo(0, r * 0.08);
    ctx.lineTo(r * 0.46, -r * 0.1);
    ctx.stroke();
    ctx.restore();
    for (let sp = 1; sp <= 4; sp += 1) {
      const f = sp * 0.23;
      const sx = hx + (tx - hx) * f + perpX * Math.sin(time * 9 + i * 2 + sp * 2.1) * r * 1.4;
      const sy = hy + (ty - hy) * f + perpY * Math.cos(time * 8 + i * 2 + sp * 2.1) * r * 1.4;
      ctx.fillStyle = sp % 2 === 0 ? `rgba(218, 255, 146, ${0.84 * intensity})` : `rgba(82, 246, 36, ${0.78 * intensity})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, r * 0.36, r * 0.16, ang, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
function drawCherryPetalsAndBirds(ctx, w, h, intensity, time) {
  if (intensity <= 0.01) return;
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  const petalCount = Math.max(10, Math.round(34 * intensity));
  for (let i = 0; i < petalCount; i += 1) {
    const isBokehFore = i % 7 === 0;
    const isFar = i % 4 === 1;
    const speed = isBokehFore ? 0.15 : isFar ? 0.055 : 0.085 + i % 5 * 0.022;
    const cyc = (time * speed + i * 0.071) % 1;
    const x = w * ((i * 0.193 + cyc * (isBokehFore ? 0.82 : 0.62)) % 1.14 - 0.07) + Math.sin(time * 2.1 + i * 1.3) * (isBokehFore ? 38 : 24) * s;
    const y = h * ((i * 0.137 + cyc * 1.06) % 1.12 - 0.06) + Math.cos(time * 1.7 + i * 0.9) * 14 * s;
    const rot = time * (1.1 + i % 3 * 0.55) + i * 1.1;
    const sz = (isBokehFore ? 11 + i % 3 * 3.5 : isFar ? 3.2 + i % 2 * 1.1 : 5.2 + i % 4 * 1.9) * s;
    const tilt = 0.42 + 0.58 * Math.abs(Math.cos(time * 2.4 + i));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(1, tilt);
    if (isBokehFore) {
      ctx.globalAlpha = 0.34 * intensity;
      const bGrad = ctx.createRadialGradient(0, 0, sz * 0.1, 0, 0, sz * 1.1);
      bGrad.addColorStop(0, "#FFD6DE");
      bGrad.addColorStop(0.65, "#EA8CA2");
      bGrad.addColorStop(1, "rgba(234, 140, 162, 0)");
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, sz * 1.1, sz * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const pGrad = ctx.createLinearGradient(-sz, 0, sz, 0);
      pGrad.addColorStop(0, i % 2 === 0 ? "rgba(255, 232, 236, 0.95)" : "rgba(252, 206, 214, 0.9)");
      pGrad.addColorStop(0.68, i % 3 === 0 ? "rgba(232, 120, 142, 0.88)" : "rgba(240, 152, 168, 0.86)");
      pGrad.addColorStop(1, "rgba(198, 72, 98, 0.85)");
      ctx.fillStyle = pGrad;
      ctx.globalAlpha = isFar ? 0.65 : 0.94;
      ctx.beginPath();
      ctx.moveTo(-sz, 0);
      ctx.bezierCurveTo(-sz * 0.4, -sz * 0.85, sz * 0.65, -sz * 0.74, sz, -sz * 0.18);
      ctx.lineTo(sz * 0.7, 0);
      ctx.lineTo(sz, sz * 0.18);
      ctx.bezierCurveTo(sz * 0.65, sz * 0.74, -sz * 0.4, sz * 0.85, -sz, 0);
      ctx.closePath();
      ctx.fill();
      if (!isFar) {
        ctx.strokeStyle = "rgba(182, 58, 86, 0.42)";
        ctx.lineWidth = Math.max(0.6, sz * 0.1);
        ctx.beginPath();
        ctx.moveTo(-sz * 0.75, 0);
        ctx.lineTo(sz * 0.35, 0);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  const birdCount = Math.max(3, Math.round(7 * intensity));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let b = 0; b < birdCount; b += 1) {
    const cyc = (time * (0.042 + b % 3 * 0.011) + b * 0.165) % 1;
    const bx = w * (0.06 + cyc * 0.9);
    const by = h * (0.1 + b % 4 * 0.062) + Math.sin(time * 1.45 + b * 1.7) * 11 * s;
    const bScale = (0.68 + b % 3 * 0.28) * s;
    const flap = Math.sin(time * 5.6 + b * 1.5);
    const wingY = flap * 6.8 * bScale;
    const tipLag = Math.cos(time * 5.6 + b * 1.5) * 2.8 * bScale;
    ctx.strokeStyle = `rgba(22, 18, 15, ${(0.56 + b % 3 * 0.12) * intensity})`;
    ctx.lineWidth = Math.max(1.3, 2.3 * bScale);
    ctx.beginPath();
    ctx.moveTo(bx - 13 * bScale, by + wingY + tipLag);
    ctx.quadraticCurveTo(bx - 5 * bScale, by - 5.5 * bScale + wingY * 0.25, bx, by);
    ctx.quadraticCurveTo(bx + 5 * bScale, by - 5.5 * bScale + wingY * 0.25, bx + 13 * bScale, by + wingY + tipLag);
    ctx.stroke();
    ctx.fillStyle = `rgba(22, 18, 15, ${(0.62 + b % 2 * 0.14) * intensity})`;
    ctx.beginPath();
    ctx.ellipse(bx, by + 1 * bScale, 2.8 * bScale, 1.3 * bScale, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawInkCrackShockwaves(ctx, w, h, intensity, time, palette) {
  if (intensity <= 0.01) return;
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  const pulse = 0.72 + 0.28 * Math.sin(time * 4.8);
  const isFel = palette.id === "fel-vision";
  const isCrimson = palette.id === "krasarang-swamp" || palette.id === "imperial-lacquer";
  const isFrost = palette.id === "kunlai-frost";
  const glowRgb = isFel ? "112, 255, 44" : isCrimson ? "226, 62, 42" : isFrost ? "108, 220, 252" : "246, 198, 66";
  const coreRgb = isFel ? "234, 255, 182" : isFrost ? "234, 252, 255" : "255, 248, 212";
  const faults = [
    {
      main: [
        { x: 0, y: h * 0.86 },
        { x: w * 0.09, y: h * 0.82 },
        { x: w * 0.17, y: h * 0.9 },
        { x: w * 0.26, y: h * 0.85 },
        { x: w * 0.33, y: h * 0.95 }
      ],
      branch: [
        { x: w * 0.17, y: h * 0.9 },
        { x: w * 0.19, y: h * 0.79 },
        { x: w * 0.24, y: h * 0.74 }
      ]
    },
    {
      main: [
        { x: w, y: h * 0.84 },
        { x: w * 0.91, y: h * 0.88 },
        { x: w * 0.82, y: h * 0.81 },
        { x: w * 0.74, y: h * 0.91 },
        { x: w * 0.67, y: h * 0.95 }
      ],
      branch: [
        { x: w * 0.82, y: h * 0.81 },
        { x: w * 0.79, y: h * 0.72 },
        { x: w * 0.74, y: h * 0.68 }
      ]
    },
    {
      main: [
        { x: w * 0.04, y: 0 },
        { x: w * 0.1, y: h * 0.12 },
        { x: w * 0.06, y: h * 0.24 },
        { x: w * 0.14, y: h * 0.34 }
      ],
      branch: [
        { x: w * 0.1, y: h * 0.12 },
        { x: w * 0.18, y: h * 0.15 },
        { x: w * 0.22, y: h * 0.11 }
      ]
    },
    {
      main: [
        { x: w * 0.94, y: 0 },
        { x: w * 0.88, y: h * 0.14 },
        { x: w * 0.92, y: h * 0.26 },
        { x: w * 0.84, y: h * 0.36 }
      ],
      branch: [
        { x: w * 0.88, y: h * 0.14 },
        { x: w * 0.8, y: h * 0.17 },
        { x: w * 0.76, y: h * 0.12 }
      ]
    }
  ];
  const activeCount = intensity > 0.55 ? 4 : 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "miter";
  const drawCrackPolyline = (pts, widthScale) => {
    if (pts.length < 2) return;
    ctx.strokeStyle = `rgba(12, 11, 10, ${0.28 * intensity})`;
    ctx.lineWidth = 22 * s * intensity * widthScale;
    ctx.beginPath();
    pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.strokeStyle = `rgba(${glowRgb}, ${0.78 * intensity * pulse})`;
    ctx.lineWidth = 11.5 * s * intensity * widthScale;
    ctx.beginPath();
    pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.strokeStyle = `rgba(10, 10, 9, ${0.92 * intensity})`;
    ctx.lineWidth = 6.4 * s * intensity * widthScale;
    ctx.beginPath();
    pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.strokeStyle = `rgba(${coreRgb}, ${0.94 * intensity * pulse})`;
    ctx.lineWidth = 2.2 * s * intensity * widthScale;
    ctx.beginPath();
    pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
  };
  for (let f = 0; f < activeCount; f += 1) {
    const fault = faults[f];
    const spread = Math.min(1, 0.4 + (time * 0.45 + f * 0.2) % 1.4);
    const maxSeg = Math.max(2, Math.ceil(fault.main.length * Math.min(1, spread + 0.35)));
    const slice = fault.main.slice(0, maxSeg);
    const ventPt = slice[Math.min(2, slice.length - 1)];
    const ventRad = 48 * s * (0.85 + 0.25 * pulse);
    const ventGrad = ctx.createRadialGradient(ventPt.x, ventPt.y, 0, ventPt.x, ventPt.y, ventRad);
    ventGrad.addColorStop(0, `rgba(${coreRgb}, ${0.55 * intensity * pulse})`);
    ventGrad.addColorStop(0.45, `rgba(${glowRgb}, ${0.32 * intensity * pulse})`);
    ventGrad.addColorStop(1, `rgba(${glowRgb}, 0)`);
    ctx.fillStyle = ventGrad;
    ctx.beginPath();
    ctx.arc(ventPt.x, ventPt.y, ventRad, 0, Math.PI * 2);
    ctx.fill();
    drawCrackPolyline(slice, 1);
    if (maxSeg >= 3) {
      drawCrackPolyline(fault.branch, 0.62);
    }
    for (let k = 1; k < slice.length; k += 1) {
      const p = slice[k];
      const jitter = Math.sin(time * 4.5 + f * 3 + k) * 5 * s;
      const sx = p.x + (f % 2 === 0 ? 14 : -18) * s;
      const sy = p.y - 8 * s + jitter;
      ctx.fillStyle = `rgba(14, 13, 11, ${0.9 * intensity})`;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 10 * s, sy + 5 * s);
      ctx.lineTo(sx + 4 * s, sy + 13 * s);
      ctx.lineTo(sx - 5 * s, sy + 8 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(${glowRgb}, ${0.65 * intensity * pulse})`;
      ctx.lineWidth = Math.max(1, 1.3 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}
function drawAmberSapRain(ctx, w, h, intensity, time) {
  if (intensity <= 0.01) return;
  ctx.save();
  const s = Math.min(w, h) / 720;
  const count = Math.max(6, Math.round(intensity * 16));
  for (let i = 0; i < count; i += 1) {
    const speed = 0.4 + i % 4 * 0.13;
    const cycle = (time * speed + i * 0.23) % 1.15;
    const u = Math.min(1, cycle);
    const x = w * ((i * 0.173 + 0.08) % 0.88 + 0.06) + Math.sin(u * Math.PI + i) * 10 * s;
    const y = -h * 0.08 + u * h * 1.14;
    const r = (8.5 + i % 4 * 5.2) * s * (0.75 + intensity * 0.4);
    const fade = Math.sin(Math.min(1, cycle / 1.15) * Math.PI);
    const trailGrad = ctx.createLinearGradient(x, y - r * 5.8, x, y - r * 1.1);
    trailGrad.addColorStop(0, "rgba(232, 118, 20, 0)");
    trailGrad.addColorStop(0.65, `rgba(244, 146, 36, ${0.42 * intensity * fade})`);
    trailGrad.addColorStop(1, `rgba(255, 206, 98, ${0.72 * intensity * fade})`);
    ctx.strokeStyle = trailGrad;
    ctx.lineWidth = Math.max(1.2, r * 0.24);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - Math.sin(u * Math.PI + i) * 3 * s, y - r * 5.6);
    ctx.quadraticCurveTo(x, y - r * 3.1, x, y - r * 1.2);
    ctx.stroke();
    const halo = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.5);
    halo.addColorStop(0, `rgba(255, 178, 56, ${0.48 * intensity * fade})`);
    halo.addColorStop(0.5, `rgba(232, 108, 22, ${0.22 * intensity * fade})`);
    halo.addColorStop(1, "rgba(180, 62, 10, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.5, 0, Math.PI * 2);
    ctx.fill();
    const dropGrad = ctx.createRadialGradient(x - r * 0.26, y - r * 0.2, r * 0.08, x, y, r * 1.32);
    dropGrad.addColorStop(0, `rgba(255, 244, 198, ${0.98 * fade})`);
    dropGrad.addColorStop(0.28, `rgba(248, 162, 42, ${0.94 * fade})`);
    dropGrad.addColorStop(0.72, `rgba(196, 74, 16, ${0.9 * fade})`);
    dropGrad.addColorStop(1, `rgba(88, 22, 6, ${0.88 * fade})`);
    ctx.fillStyle = dropGrad;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 1.85);
    ctx.bezierCurveTo(x + r * 0.96, y - r * 0.32, x + r * 1.06, y + r * 0.96, x, y + r * 1.04);
    ctx.bezierCurveTo(x - r * 1.06, y + r * 0.96, x - r * 0.96, y - r * 0.32, x, y - r * 1.85);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(255, 214, 108, ${0.48 * fade})`;
    ctx.beginPath();
    ctx.ellipse(x + r * 0.14, y + r * 0.45, r * 0.38, r * 0.22, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 252, 232, ${0.84 * fade})`;
    ctx.beginPath();
    ctx.ellipse(x - r * 0.3, y + r * 0.04, r * 0.21, r * 0.38, -0.35, 0, Math.PI * 2);
    ctx.fill();
    if (cycle > 0.88) {
      const sp = (cycle - 0.88) / 0.27;
      const sx = x;
      const sy = h * 0.94;
      ctx.strokeStyle = `rgba(248, 168, 52, ${(1 - sp) * 0.62 * intensity})`;
      ctx.lineWidth = Math.max(1.2, 2.2 * s);
      ctx.beginPath();
      ctx.ellipse(sx, sy, (8 + sp * 28) * s, (2.5 + sp * 7) * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}
function drawFearThorns(ctx, w, h, intensity, time) {
  if (intensity <= 0.01) return;
  ctx.save();
  const pulse = 0.65 + 0.35 * Math.sin(time * 3.1);
  const writhe = Math.sin(time * 1.9) * h * 0.018 * intensity;
  for (const cx of [0, w]) {
    const haze = ctx.createRadialGradient(cx, h * 0.92, 0, cx, h * 0.92, w * 0.34);
    haze.addColorStop(0, `rgba(10, 8, 7, ${0.55 * intensity})`);
    haze.addColorStop(0.55, `rgba(38, 18, 8, ${0.22 * intensity * pulse})`);
    haze.addColorStop(1, "rgba(10, 8, 7, 0)");
    ctx.fillStyle = haze;
    ctx.fillRect(0, h * 0.45, w, h * 0.55);
  }
  const thorns = [
    { x0: -w * 0.02, y0: h * 0.95, c1x: w * 0.08, c1y: h * 0.68, c2x: w * 0.18, c2y: h * 0.56 + writhe, x1: w * 0.29, y1: h * 0.47 + writhe, bw: w * 0.029 },
    { x0: w * 1.02, y0: h * 0.94, c1x: w * 0.9, c1y: h * 0.66, c2x: w * 0.8, c2y: h * 0.54 - writhe, x1: w * 0.71, y1: h * 0.43 - writhe, bw: w * 0.029 },
    { x0: -w * 0.02, y0: h * 0.14, c1x: w * 0.08, c1y: h * 0.18, c2x: w * 0.15, c2y: h * 0.28 + writhe * 0.6, x1: w * 0.23, y1: h * 0.37 + writhe * 0.6, bw: w * 0.023 },
    { x0: w * 1.02, y0: h * 0.16, c1x: w * 0.92, c1y: h * 0.2, c2x: w * 0.84, c2y: h * 0.3 - writhe * 0.6, x1: w * 0.77, y1: h * 0.39 - writhe * 0.6, bw: w * 0.023 }
  ];
  const active = intensity > 0.45 ? 4 : 2;
  for (let i = 0; i < active; i += 1) {
    const t = thorns[i];
    const pts = [];
    const steps = 16;
    for (let k = 0; k <= steps; k += 1) {
      const u = k / steps;
      const mu = 1 - u;
      pts.push({
        x: mu * mu * mu * t.x0 + 3 * mu * mu * u * t.c1x + 3 * mu * u * u * t.c2x + u * u * u * t.x1,
        y: mu * mu * mu * t.y0 + 3 * mu * mu * u * t.c1y + 3 * mu * u * u * t.c2y + u * u * u * t.y1
      });
    }
    ctx.globalAlpha = Math.min(0.95, 0.42 + intensity * 0.55);
    drawTaperedRibbon(ctx, pts, t.bw * (0.65 + intensity * 0.5), "#0D0B09", 0.44);
    ctx.fillStyle = "#0D0B09";
    for (let b = 3; b < steps - 2; b += 3) {
      const p = pts[b];
      const next = pts[Math.min(steps, b + 1)];
      const dx = next.x - p.x;
      const dy = next.y - p.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const side = (b + i) % 2 === 0 ? 1 : -1;
      const barbLen = t.bw * (1.25 - b / steps * 0.55);
      const tipX = p.x + nx * side * barbLen + dx / len * barbLen * 0.45;
      const tipY = p.y + ny * side * barbLen + dy / len * barbLen * 0.45;
      ctx.beginPath();
      ctx.moveTo(p.x - dx / len * t.bw * 0.25, p.y - dy / len * t.bw * 0.25);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(p.x + dx / len * t.bw * 0.35, p.y + dy / len * t.bw * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(244, 134, 30, ${0.52 * intensity * pulse})`;
      ctx.lineWidth = Math.max(1, t.bw * 0.08);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + (tipX - p.x) * 0.65, p.y + (tipY - p.y) * 0.65);
      ctx.stroke();
    }
    ctx.beginPath();
    for (let k = 1; k < Math.floor(pts.length * 0.78); k += 1) {
      const p = pts[k];
      if (k === 1) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = `rgba(238, 114, 24, ${0.7 * intensity * pulse})`;
    ctx.lineWidth = Math.max(2, t.bw * 0.24);
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 222, 136, ${0.86 * intensity * pulse})`;
    ctx.lineWidth = Math.max(0.9, t.bw * 0.09);
    ctx.stroke();
  }
  const cinders = Math.round(12 * intensity);
  for (let c = 0; c < cinders; c += 1) {
    const cyc = (time * (0.28 + c % 3 * 0.08) + c * 0.27) % 1;
    const isLeft = c % 2 === 0;
    const cx = (isLeft ? 0.04 + c * 0.041 % 0.24 : 0.96 - c * 0.041 % 0.24) * w + Math.sin(time * 2.4 + c) * w * 0.016;
    const cy = h * (0.95 - cyc * 0.62);
    const cr = Math.max(1.4, w * (16e-4 + c % 3 * 8e-4));
    const fade = Math.sin(cyc * Math.PI);
    const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr * 3.2);
    cg.addColorStop(0, `rgba(255, 234, 168, ${0.9 * fade * intensity})`);
    cg.addColorStop(0.5, `rgba(242, 128, 28, ${0.58 * fade * intensity})`);
    cg.addColorStop(1, "rgba(180, 62, 12, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, cr * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawAngerFlames(ctx, w, h, intensity, time) {
  if (intensity <= 0.01) return;
  ctx.save();
  const pulse = 0.72 + 0.28 * Math.sin(time * 4.4);
  const leftHeat = ctx.createLinearGradient(0, 0, w * 0.26, 0);
  leftHeat.addColorStop(0, `rgba(186, 22, 18, ${0.3 * intensity * pulse})`);
  leftHeat.addColorStop(1, "rgba(186, 22, 18, 0)");
  ctx.fillStyle = leftHeat;
  ctx.fillRect(0, 0, w * 0.26, h);
  const rightHeat = ctx.createLinearGradient(w, 0, w * 0.74, 0);
  rightHeat.addColorStop(0, `rgba(186, 22, 18, ${0.3 * intensity * pulse})`);
  rightHeat.addColorStop(1, "rgba(186, 22, 18, 0)");
  ctx.fillStyle = rightHeat;
  ctx.fillRect(w * 0.74, 0, w * 0.26, h);
  const count = intensity > 0.55 ? 4 : 2;
  for (let i = 0; i < count; i += 1) {
    const fromRight = i % 2 === 0;
    const baseY = h * (0.2 + i * 0.2);
    const pts = [];
    const steps = 22;
    for (let k = 0; k <= steps; k += 1) {
      const u = k / steps;
      const sx = fromRight ? w * (1.04 - u * (0.44 + intensity * 0.16)) : w * (-0.04 + u * (0.44 + intensity * 0.16));
      const sy = baseY + Math.sin(u * Math.PI * 2.25 - time * 3.2 + i * 1.7) * h * 0.095 + (u - 0.5) * h * (i < 2 ? 0.12 : -0.1);
      pts.push({ x: sx, y: sy });
    }
    ctx.globalAlpha = Math.min(0.42, intensity * 0.36) * pulse;
    drawTaperedRibbon(ctx, pts, w * (0.044 + intensity * 0.016), "#B81C18", 0.48);
    ctx.globalAlpha = Math.min(0.92, 0.38 + intensity * 0.55);
    drawTaperedRibbon(ctx, pts, w * (0.027 + intensity * 0.012), "#0E0A0B", 0.48);
    for (let f = 3; f < steps - 3; f += 4) {
      const p = pts[f];
      const flameH = h * (0.036 + (f + i) % 3 * 0.016) * (0.75 + 0.35 * Math.sin(time * 9 + f + i));
      const lean = (fromRight ? -1 : 1) * w * 0.014;
      ctx.fillStyle = `rgba(212, 34, 28, ${0.65 * intensity * pulse})`;
      ctx.beginPath();
      ctx.moveTo(p.x - w * 0.012, p.y);
      ctx.quadraticCurveTo(p.x + lean * 0.4, p.y - flameH * 0.65, p.x + lean, p.y - flameH);
      ctx.quadraticCurveTo(p.x + w * 0.01 + lean * 0.2, p.y - flameH * 0.45, p.x + w * 0.012, p.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    for (let k = 2; k < Math.floor(pts.length * 0.84); k += 1) {
      const p = pts[k];
      const jitterY = Math.sin(time * 18 + k * 2.9 + i) * h * 55e-4;
      if (k === 2) ctx.moveTo(p.x, p.y + jitterY);
      else ctx.lineTo(p.x, p.y + jitterY);
    }
    ctx.strokeStyle = `rgba(232, 36, 32, ${0.8 * intensity * pulse})`;
    ctx.lineWidth = Math.max(2.4, w * 46e-4);
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 204, 162, ${0.88 * intensity * pulse})`;
    ctx.lineWidth = Math.max(1, w * 16e-4);
    ctx.stroke();
  }
  const sparkCount = Math.round(24 * intensity);
  for (let s = 0; s < sparkCount; s += 1) {
    const cycle = (time * (0.34 + s % 4 * 0.09) + s * 0.19) % 1;
    const px = (s * 0.137 + 0.06 + Math.sin(time * 2.4 + s) * 0.03) % 1 * w;
    const py = h * (1.02 - cycle * 1.06);
    const r = Math.max(1.4, w * (18e-4 + s % 3 * 1e-3));
    const fade = Math.sin(cycle * Math.PI);
    if (s % 4 === 0) {
      ctx.fillStyle = `rgba(18, 12, 12, ${0.65 * fade * intensity})`;
      ctx.beginPath();
      ctx.ellipse(px, py, r * 1.6, r * 0.8, time * 2 + s, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const glow = ctx.createRadialGradient(px, py, 0, px, py, r * 3.6);
      glow.addColorStop(0, `rgba(255, 212, 164, ${0.95 * fade * intensity})`);
      glow.addColorStop(0.42, `rgba(232, 38, 30, ${0.68 * fade * intensity})`);
      glow.addColorStop(1, "rgba(180, 16, 16, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, r * 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
function drawSacredMist(ctx, w, h, intensity, time) {
  if (intensity <= 0.01) return;
  ctx.save();
  const mistGlow = ctx.createRadialGradient(w * 0.5, h * 0.84, w * 0.04, w * 0.5, h * 0.64, w * 0.74);
  mistGlow.addColorStop(0, `rgba(255, 251, 236, ${0.32 * intensity})`);
  mistGlow.addColorStop(0.48, `rgba(226, 242, 230, ${0.18 * intensity})`);
  mistGlow.addColorStop(1, "rgba(216, 232, 220, 0)");
  ctx.fillStyle = mistGlow;
  ctx.fillRect(0, 0, w, h);
  const ribbonCount = intensity > 0.45 ? 4 : 2;
  for (let r = 0; r < ribbonCount; r += 1) {
    const pts = [];
    const steps = 40;
    const xBase = w * (0.16 + r * 0.23);
    const phase = time * (0.68 + r * 0.13) + r * 2.1;
    for (let k = 0; k <= steps; k += 1) {
      const u = k / steps;
      const swirl = Math.sin(u * Math.PI * 2.4 - phase) * w * (0.11 + u * 0.08);
      const px = xBase + swirl + (r - 1.5) * u * w * 0.06;
      const py = h * (1.06 - u * 1.14);
      pts.push({ x: px, y: py });
    }
    ctx.globalAlpha = Math.min(0.36, 0.12 + intensity * 0.24);
    drawTaperedRibbon(ctx, pts, w * (0.048 - r * 5e-3), "#E8F2E8", 0.52);
    ctx.globalAlpha = Math.min(0.68, 0.24 + intensity * 0.42);
    drawTaperedRibbon(ctx, pts, w * (0.022 - r * 28e-4), "#FCF8EC", 0.62);
    const corePts = pts.map((p) => ({ x: p.x - w * 4e-3, y: p.y }));
    ctx.globalAlpha = Math.min(0.45, 0.14 + intensity * 0.3);
    drawTaperedRibbon(ctx, corePts, w * 5e-3, "#D4F0DE", 0.72);
  }
  const petalCount = Math.round(14 * intensity);
  for (let p = 0; p < petalCount; p += 1) {
    const cycle = (time * (0.13 + p % 3 * 0.04) + p * 0.23) % 1;
    const px = (p * 0.19 + cycle * 0.34 + Math.sin(time * 1.6 + p) * 0.04) % 1.08 * w - w * 0.04;
    const py = h * (0.9 - cycle * 0.76 + Math.cos(time * 1.9 + p * 1.4) * 0.06);
    const pr = Math.max(2.8, w * (46e-4 + p % 3 * 15e-4));
    const fade = Math.sin(cycle * Math.PI);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(time * 0.95 + p * 1.3);
    ctx.globalAlpha = 0.82 * fade * intensity;
    if (p % 4 === 0) {
      for (let pet = 0; pet < 5; pet += 1) {
        ctx.save();
        ctx.rotate(pet * Math.PI * 2 / 5);
        ctx.fillStyle = pet % 2 === 0 ? "#F6C2E8" : "#EBA0D6";
        ctx.beginPath();
        ctx.ellipse(0, -pr * 0.85, pr * 0.52, pr * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = "#FFF0B4";
      ctx.beginPath();
      ctx.arc(0, 0, pr * 0.32, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p % 2 === 0 ? "#EC9CD4" : "#F8C4EA";
      ctx.beginPath();
      ctx.moveTo(0, -pr);
      ctx.quadraticCurveTo(pr * 1.2, -pr * 0.3, 0, pr * 1.1);
      ctx.quadraticCurveTo(-pr * 1.2, -pr * 0.3, 0, -pr);
      ctx.fill();
    }
    ctx.restore();
  }
  const moteCount = Math.round(18 * intensity);
  for (let m = 0; m < moteCount; m += 1) {
    const cyc = (time * (0.16 + m % 4 * 0.04) + m * 0.17) % 1;
    const mx = ((m * 0.217 + 0.05) % 0.9 + 0.05) * w + Math.sin(time * 1.4 + m * 2.1) * w * 0.025;
    const my = h * (0.98 - cyc * 0.94);
    const mr = Math.max(1.5, w * (18e-4 + m % 3 * 8e-4));
    const fade = Math.sin(cyc * Math.PI) * (0.65 + 0.35 * Math.sin(time * 5 + m * 3));
    const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 3.8);
    mg.addColorStop(0, `rgba(255, 253, 236, ${0.95 * fade * intensity})`);
    mg.addColorStop(0.5, `rgba(218, 244, 224, ${0.48 * fade * intensity})`);
    mg.addColorStop(1, "rgba(218, 244, 224, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 3.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
export {
  applyPaintStyleAndColorBloom,
  applyStagedBrushClip,
  computeLightningPulse,
  drawAmberSapRain,
  drawAngerFlames,
  drawAnimatedBrushBorder,
  drawBareParchmentCanvas,
  drawCherryPetalsAndBirds,
  drawDryBrushStroke,
  drawFearThorns,
  drawFelMeteors,
  drawGoldenSilkRibbon,
  drawInkCrackShockwaves,
  drawParchmentAndVignette,
  drawPigmentSplatters,
  drawSacredMist,
  drawShaTendrils,
  drawStagedBrushFrontier,
  drawStagedInkSketchPass,
  drawStagedWashRim,
  drawStormAndLightning,
  drawSunbeams,
  drawWaterRipplesEffect,
  drawWindParticles,
  drawWindRibbons,
  traceOrganicBleedBlob
};
