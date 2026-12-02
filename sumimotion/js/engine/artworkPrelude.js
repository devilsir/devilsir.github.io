import { drawDryBrushStroke } from "./effects.js";
function sampleSpline(ctrlPts, segSamples = 10) {
  if (ctrlPts.length < 2) return ctrlPts;
  const samples = [];
  for (let i = 0; i < ctrlPts.length - 1; i += 1) {
    const p0 = ctrlPts[Math.max(0, i - 1)];
    const p1 = ctrlPts[i];
    const p2 = ctrlPts[i + 1];
    const p3 = ctrlPts[Math.min(ctrlPts.length - 1, i + 2)];
    for (let s = 0; s < segSamples; s += 1) {
      const t = s / segSamples;
      const t2 = t * t;
      const t3 = t2 * t;
      samples.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
      });
    }
  }
  samples.push(ctrlPts[ctrlPts.length - 1]);
  return samples;
}
function drawOrganicBranch(ctx, ctrlPts, startRadius, endRadius, fillColor, highlightColor, barkDetail = false) {
  if (ctrlPts.length < 2) return;
  const samples = sampleSpline(ctrlPts, 10);
  const left = [];
  const right = [];
  const innerGrain = [];
  for (let i = 0; i < samples.length; i += 1) {
    const p = samples[i];
    const prev = samples[Math.max(0, i - 1)];
    const next = samples[Math.min(samples.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const u = i / (samples.length - 1);
    const knot = 1 + Math.sin(u * Math.PI * 4.8 + startRadius * 0.3) * 0.13 + Math.cos(u * Math.PI * 9.2) * 0.05;
    const r = Math.max(0.5, (startRadius * Math.pow(1 - u, 0.85) + endRadius * u) * knot);
    left.push({ x: p.x + nx * r, y: p.y + ny * r });
    right.push({ x: p.x - nx * r, y: p.y - ny * r });
    innerGrain.push({ x: p.x + nx * r * 0.32, y: p.y + ny * r * 0.32 });
  }
  ctx.save();
  if (barkDetail && samples.length > 2) {
    const first = samples[0];
    const last = samples[samples.length - 1];
    const barkGrad = ctx.createLinearGradient(first.x - startRadius, first.y, last.x + startRadius, last.y);
    barkGrad.addColorStop(0, "#0E0C0A");
    barkGrad.addColorStop(0.35, "#1D1813");
    barkGrad.addColorStop(0.7, "#2A231B");
    barkGrad.addColorStop(1, "#120F0C");
    ctx.fillStyle = barkGrad;
  } else {
    ctx.fillStyle = fillColor;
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
  if (barkDetail && innerGrain.length > 6) {
    ctx.strokeStyle = "rgba(122, 102, 74, 0.36)";
    ctx.lineWidth = Math.max(1.4, startRadius * 0.24);
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 2; i < innerGrain.length - 3; i += 1) {
      if (i === 2) ctx.moveTo(innerGrain[i].x, innerGrain[i].y);
      else ctx.lineTo(innerGrain[i].x, innerGrain[i].y);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(8, 7, 5, 0.55)";
    ctx.lineWidth = Math.max(1, startRadius * 0.11);
    for (let i = 4; i < samples.length - 4; i += 6) {
      const a = samples[i];
      const b = samples[Math.min(samples.length - 1, i + 2)];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x + 2, b.y - 1);
      ctx.stroke();
    }
  }
  if (highlightColor && left.length > 4) {
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = Math.max(1.1, startRadius * 0.16);
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 2; i < left.length - 3; i += 1) {
      if (i === 2) ctx.moveTo(left[i].x, left[i].y);
      else ctx.lineTo(left[i].x, left[i].y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
function drawBlossomCluster(ctx, cx, cy, radius, sway, seed) {
  ctx.save();
  ctx.translate(cx + sway, cy);
  const blooms = 3;
  for (let b = 0; b < blooms; b += 1) {
    const ox = Math.cos(seed * 2.1 + b * 2.2) * radius * 0.9;
    const oy = Math.sin(seed * 1.7 + b * 2.2) * radius * 0.7;
    const br = radius * (0.64 + (b === 0 ? 0.34 : 0.1));
    const halo = ctx.createRadialGradient(ox, oy, 1, ox, oy, br * 1.75);
    halo.addColorStop(0, "rgba(244, 168, 180, 0.48)");
    halo.addColorStop(0.6, "rgba(232, 134, 150, 0.18)");
    halo.addColorStop(1, "rgba(232, 134, 150, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ox, oy, br * 1.75, 0, Math.PI * 2);
    ctx.fill();
    for (let p = 0; p < 5; p += 1) {
      const ang = p / 5 * Math.PI * 2 + seed + b;
      const px = ox + Math.cos(ang) * br * 0.56;
      const py = oy + Math.sin(ang) * br * 0.56;
      ctx.fillStyle = p % 2 === 0 ? "rgba(252, 224, 228, 0.92)" : "rgba(236, 146, 160, 0.88)";
      ctx.beginPath();
      ctx.ellipse(px, py, br * 0.48, br * 0.35, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#B4384E";
    ctx.beginPath();
    ctx.arc(ox, oy, br * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawSumieBonsaiTree(ctx, baseX, baseY, scale, flipX, time, variant) {
  ctx.save();
  ctx.translate(baseX, baseY);
  ctx.scale(scale * flipX, scale);
  const breeze = Math.sin(time * 1.55) * 3.5;
  const rootShadow = ctx.createRadialGradient(0, 6, 8, 0, 10, 92);
  rootShadow.addColorStop(0, "rgba(18, 15, 11, 0.52)");
  rootShadow.addColorStop(0.65, "rgba(34, 28, 20, 0.18)");
  rootShadow.addColorStop(1, "rgba(34, 28, 20, 0)");
  ctx.fillStyle = rootShadow;
  ctx.beginPath();
  ctx.ellipse(0, 10, 92, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  const roots = [
    {
      pts: [
        { x: -12, y: -14 },
        { x: -38, y: 4 },
        { x: -78, y: 18 },
        { x: -112, y: 26 }
      ],
      r0: 15,
      r1: 1.6
    },
    {
      pts: [
        { x: 10, y: -10 },
        { x: 42, y: 6 },
        { x: 76, y: 14 },
        { x: 104, y: 24 }
      ],
      r0: 13,
      r1: 1.4
    },
    {
      pts: [
        { x: -4, y: -6 },
        { x: -22, y: 14 },
        { x: -48, y: 28 }
      ],
      r0: 9,
      r1: 1.2
    },
    {
      pts: [
        { x: 16, y: -18 },
        { x: 54, y: -4 },
        { x: 96, y: -8 }
      ],
      r0: 7.5,
      r1: 1.1
    }
  ];
  for (const rt of roots) {
    drawOrganicBranch(ctx, rt.pts, rt.r0, rt.r1, "#14110E", "rgba(148, 128, 96, 0.25)", true);
  }
  if (variant !== "cliff-journey") {
    const mossDots = [
      [-68, 12, 4.5],
      [-52, 8, 3.2],
      [-34, 2, 5],
      [-20, -4, 3.4],
      [26, 4, 4.2],
      [48, 10, 3.6],
      [64, 8, 2.8],
      [-82, 18, 3.2]
    ];
    for (const [mx, my, mr] of mossDots) {
      ctx.fillStyle = "#E5BE32";
      ctx.beginPath();
      ctx.ellipse(mx, my, mr * 1.3, mr * 0.85, mx * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const trunkPts = variant === "cliff-journey" ? [
    { x: 0, y: 8 },
    { x: -34, y: -56 },
    { x: -20, y: -124 },
    { x: 18, y: -186 },
    { x: 4, y: -258 },
    { x: -28, y: -322 },
    { x: -62, y: -372 }
  ] : [
    { x: 0, y: 8 },
    { x: -28, y: -52 },
    { x: 24, y: -116 },
    { x: 42, y: -182 },
    { x: 14, y: -248 },
    { x: -22, y: -308 },
    { x: -12, y: -368 }
  ];
  drawOrganicBranch(
    ctx,
    trunkPts,
    25,
    3.6,
    "#13100D",
    "rgba(196, 174, 134, 0.36)",
    true
  );
  const boughs = variant === "cliff-journey" ? [
    // Grand sweeping wind-sculpted main canopy bough arching far right over Shaohao
    {
      pts: [
        { x: 12, y: -180 },
        { x: 64, y: -214 },
        { x: 128, y: -234 },
        { x: 196, y: -262 + breeze * 0.5 },
        { x: 246, y: -292 + breeze }
      ],
      r0: 13.5,
      r1: 1.5,
      detail: true
    },
    // Curling sub-bough looping downward then hooking up from main right canopy
    {
      pts: [
        { x: 96, y: -226 },
        { x: 144, y: -202 },
        { x: 188, y: -204 + breeze * 0.4 },
        { x: 222, y: -228 + breeze * 0.8 }
      ],
      r0: 7.5,
      r1: 1.1
    },
    // Upper curling spire bough rising from right bough
    {
      pts: [
        { x: 76, y: -218 },
        { x: 98, y: -272 },
        { x: 134, y: -316 + breeze * 0.6 },
        { x: 162, y: -348 + breeze }
      ],
      r0: 8.2,
      r1: 1.2
    },
    // Secondary lower-right gnarled limb sweeping over Shaohao's shoulder
    {
      pts: [
        { x: -10, y: -138 },
        { x: 52, y: -158 },
        { x: 112, y: -152 + breeze * 0.3 },
        { x: 168, y: -178 + breeze * 0.6 }
      ],
      r0: 10,
      r1: 1.3,
      detail: true
    },
    // Delicate curling downward-then-upward twig under lower-right limb
    {
      pts: [
        { x: 84, y: -154 },
        { x: 118, y: -130 },
        { x: 148, y: -136 + breeze * 0.4 }
      ],
      r0: 4.2,
      r1: 0.9
    },
    // Upper crown S-curling crest branch
    {
      pts: [
        { x: -4, y: -264 },
        { x: 34, y: -312 },
        { x: 78, y: -344 + breeze * 0.7 },
        { x: 108, y: -378 + breeze }
      ],
      r0: 8.6,
      r1: 1.2
    },
    // Left wind-swept counter-balance bough
    {
      pts: [
        { x: -24, y: -116 },
        { x: -66, y: -146 },
        { x: -102, y: -182 + breeze * 0.4 },
        { x: -124, y: -222 + breeze * 0.7 }
      ],
      r0: 9.5,
      r1: 1.3,
      detail: true
    },
    // Upper-left curled crown bough
    {
      pts: [
        { x: -16, y: -288 },
        { x: -62, y: -306 },
        { x: -98, y: -342 + breeze * 0.5 },
        { x: -116, y: -378 + breeze * 0.8 }
      ],
      r0: 7.4,
      r1: 1.1
    },
    // Fine delicate calligraphic twigs branching off every major limb
    {
      pts: [
        { x: 152, y: -244 },
        { x: 174, y: -286 + breeze * 0.6 },
        { x: 204, y: -310 + breeze * 0.9 }
      ],
      r0: 4.5,
      r1: 0.9
    },
    {
      pts: [
        { x: 114, y: -292 },
        { x: 86, y: -326 + breeze * 0.5 },
        { x: 64, y: -362 + breeze * 0.8 }
      ],
      r0: 4.2,
      r1: 0.9
    },
    {
      pts: [
        { x: 38, y: -312 },
        { x: 14, y: -356 + breeze * 0.6 },
        { x: 28, y: -388 + breeze * 0.9 }
      ],
      r0: 4,
      r1: 0.85
    },
    {
      pts: [
        { x: -72, y: -152 },
        { x: -94, y: -126 },
        { x: -126, y: -134 + breeze * 0.4 }
      ],
      r0: 4.4,
      r1: 0.9
    },
    {
      pts: [
        { x: -58, y: -304 },
        { x: -52, y: -348 + breeze * 0.5 },
        { x: -74, y: -386 + breeze * 0.8 }
      ],
      r0: 3.8,
      r1: 0.85
    },
    {
      pts: [
        { x: 184, y: -256 + breeze * 0.4 },
        { x: 218, y: -244 + breeze * 0.7 },
        { x: 248, y: -256 + breeze * 0.9 }
      ],
      r0: 3.6,
      r1: 0.8
    }
  ] : [
    // Rich dense swirling bonsai canopy directly inspired by ref-tree-journey.jpg & ref-jinyu-1.jpg!
    // Main sweeping left bough curving out & curling upward like a calligraphy hook
    {
      pts: [
        { x: 34, y: -178 },
        { x: -24, y: -196 },
        { x: -98, y: -214 },
        { x: -158, y: -252 + breeze * 0.6 },
        { x: -188, y: -296 + breeze }
      ],
      r0: 13.5,
      r1: 1.5,
      detail: true
    },
    // Lower sweeping curling bough swooping down then hooking up on the left
    {
      pts: [
        { x: -42, y: -198 },
        { x: -102, y: -186 },
        { x: -152, y: -206 + breeze * 0.5 },
        { x: -192, y: -246 + breeze * 0.8 }
      ],
      r0: 8.8,
      r1: 1.2
    },
    // Dramatic upper-left arching bough rising high and curving outward
    {
      pts: [
        { x: 14, y: -242 },
        { x: -46, y: -272 },
        { x: -112, y: -312 + breeze * 0.6 },
        { x: -168, y: -332 + breeze * 0.9 },
        { x: -214, y: -358 + breeze }
      ],
      r0: 11,
      r1: 1.3,
      detail: true
    },
    // Inner spiral curl loop tucked inside the left crown (iconic Shaohao motif!)
    {
      pts: [
        { x: -58, y: -278 },
        { x: -98, y: -258 },
        { x: -124, y: -278 + breeze * 0.4 },
        { x: -108, y: -304 + breeze * 0.6 }
      ],
      r0: 5.8,
      r1: 1
    },
    // Tall central S-curving crown spire bough
    {
      pts: [
        { x: -12, y: -286 },
        { x: -56, y: -336 },
        { x: -34, y: -388 + breeze * 0.7 },
        { x: -74, y: -422 + breeze }
      ],
      r0: 9.2,
      r1: 1.2
    },
    // Right-sweeping grand canopy bough curling up toward upper right
    {
      pts: [
        { x: 38, y: -192 },
        { x: 86, y: -234 },
        { x: 118, y: -292 + breeze * 0.5 },
        { x: 102, y: -356 + breeze * 0.8 },
        { x: 128, y: -396 + breeze }
      ],
      r0: 11.5,
      r1: 1.4,
      detail: true
    },
    // Secondary outer-right curving bough
    {
      pts: [
        { x: 92, y: -244 },
        { x: 144, y: -258 },
        { x: 176, y: -298 + breeze * 0.6 },
        { x: 186, y: -344 + breeze * 0.9 }
      ],
      r0: 7.4,
      r1: 1.1
    },
    // Upper-center interlocking calligraphy limb
    {
      pts: [
        { x: 8, y: -268 },
        { x: 46, y: -318 },
        { x: 36, y: -374 + breeze * 0.6 },
        { x: 64, y: -416 + breeze }
      ],
      r0: 7.8,
      r1: 1.1
    },
    // Fine organic tertiary twigs & hooked tips across the canopy
    {
      pts: [
        { x: -118, y: -222 },
        { x: -146, y: -242 + breeze * 0.4 },
        { x: -148, y: -276 + breeze * 0.7 }
      ],
      r0: 4.5,
      r1: 0.85
    },
    {
      pts: [
        { x: -136, y: -322 + breeze * 0.5 },
        { x: -172, y: -308 + breeze * 0.7 },
        { x: -198, y: -322 + breeze * 0.9 }
      ],
      r0: 4.2,
      r1: 0.8
    },
    {
      pts: [
        { x: -34, y: -332 },
        { x: -86, y: -362 + breeze * 0.6 },
        { x: -116, y: -396 + breeze * 0.9 }
      ],
      r0: 4.8,
      r1: 0.85
    },
    {
      pts: [
        { x: 38, y: -316 },
        { x: 84, y: -334 + breeze * 0.5 },
        { x: 96, y: -376 + breeze * 0.8 }
      ],
      r0: 4.4,
      r1: 0.85
    },
    {
      pts: [
        { x: 108, y: -286 },
        { x: 68, y: -294 + breeze * 0.4 },
        { x: 52, y: -324 + breeze * 0.6 }
      ],
      r0: 4,
      r1: 0.8
    },
    {
      pts: [
        { x: 146, y: -264 },
        { x: 178, y: -242 + breeze * 0.4 },
        { x: 204, y: -262 + breeze * 0.7 }
      ],
      r0: 3.8,
      r1: 0.8
    },
    {
      pts: [
        { x: -78, y: -190 },
        { x: -96, y: -162 },
        { x: -124, y: -168 + breeze * 0.3 }
      ],
      r0: 4.2,
      r1: 0.85
    }
  ];
  for (const b of boughs) {
    drawOrganicBranch(
      ctx,
      b.pts,
      b.r0,
      b.r1,
      "#13100D",
      b.detail ? "rgba(186, 166, 130, 0.3)" : void 0,
      Boolean(b.detail)
    );
  }
  const blossomAnchors = variant === "cliff-journey" ? [
    [194, -264, 11],
    [238, -288, 9.5],
    [156, -338, 9],
    [104, -366, 8.5],
    [214, -222, 8.5],
    [156, -172, 8],
    [-104, -184, 8],
    [-96, -342, 8.5]
  ] : [
    [-178, -284, 10.5],
    [-146, -242, 9.5],
    [-192, -342, 10],
    [-108, -304, 8.8],
    [-68, -398, 9.5],
    [58, -392, 9.2],
    [116, -372, 9.8],
    [176, -326, 9],
    [-172, -214, 8.5],
    [154, -264, 8.2],
    [-26, -348, 8.4],
    [88, -314, 8.2]
  ];
  blossomAnchors.forEach(([bx, by, br], idx) => {
    const sw = Math.sin(time * 1.7 + idx * 1.3) * 3.2;
    drawBlossomCluster(ctx, bx, by, br, sw, idx * 1.9 + 0.5);
  });
  for (let p = 0; p < 8; p += 1) {
    const cycle = (time * 0.14 + p * 0.13) % 1;
    const px = -140 + p * 57 % 320 + Math.sin(time * 2.1 + p * 1.7) * 18 - cycle * 36;
    const py = -340 + cycle * 280 + p % 3 * 26;
    ctx.fillStyle = p % 2 === 0 ? "rgba(242, 158, 172, 0.85)" : "rgba(252, 218, 224, 0.82)";
    ctx.beginPath();
    ctx.ellipse(px, py, 4.4, 2.8, time * 2.2 + p, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawCliffsidePine(ctx, x, y, scale, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  drawOrganicBranch(
    ctx,
    [
      { x: 0, y: 12 },
      { x: -16, y: -14 },
      { x: 14, y: -44 },
      { x: 42, y: -62 }
    ],
    7.5,
    1.6,
    "#171410",
    "rgba(164, 148, 116, 0.3)",
    true
  );
  drawOrganicBranch(
    ctx,
    [
      { x: -4, y: -20 },
      { x: -38, y: -32 },
      { x: -64, y: -28 }
    ],
    4.6,
    1.2,
    "#171410"
  );
  drawOrganicBranch(
    ctx,
    [
      { x: 12, y: -42 },
      { x: -8, y: -66 },
      { x: -28, y: -74 }
    ],
    4.2,
    1,
    "#171410"
  );
  const pads = [
    { cx: -54, cy: -32, rx: 32, ry: 12 },
    { cx: -22, cy: -74, rx: 34, ry: 13 },
    { cx: 36, cy: -66, rx: 38, ry: 14 },
    { cx: 8, cy: -52, rx: 30, ry: 11 }
  ];
  for (const pad of pads) {
    const padGrad = ctx.createRadialGradient(pad.cx, pad.cy - 2, 2, pad.cx, pad.cy, pad.rx);
    padGrad.addColorStop(0, "rgba(24, 24, 18, 0.94)");
    padGrad.addColorStop(0.7, "rgba(38, 40, 28, 0.78)");
    padGrad.addColorStop(1, "rgba(38, 40, 28, 0)");
    ctx.fillStyle = padGrad;
    ctx.beginPath();
    ctx.ellipse(pad.cx, pad.cy, pad.rx, pad.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#181813";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    for (let n = -5; n <= 5; n += 1) {
      const nx = pad.cx + n / 5 * pad.rx * 0.74;
      const ny = pad.cy + Math.abs(n) * 0.6;
      const fanAng = -Math.PI * 0.5 + n * 0.14;
      const len = pad.ry * (1.05 + (n % 2 === 0 ? 0.25 : 0));
      ctx.beginPath();
      ctx.moveTo(nx, ny + 3);
      ctx.lineTo(nx + Math.cos(fanAng) * len, ny + Math.sin(fanAng) * len);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(176, 174, 128, 0.36)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(pad.cx, pad.cy - 1, pad.rx * 0.56, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.restore();
}
function drawImperialPagoda(ctx, cx, baseY, scale, alpha = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= alpha;
  const baseGrad = ctx.createLinearGradient(-85, -30, 85, 45);
  baseGrad.addColorStop(0, "#A89468");
  baseGrad.addColorStop(0.55, "#C4B082");
  baseGrad.addColorStop(1, "#6E5E3E");
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.moveTo(-94, 48);
  ctx.quadraticCurveTo(-84, 8, -76, -24);
  ctx.lineTo(76, -24);
  ctx.quadraticCurveTo(86, 8, 96, 48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(44, 34, 22, 0.45)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-64, 42);
  ctx.quadraticCurveTo(-18, -10, 48, 12);
  ctx.stroke();
  const tiers = [
    { y: -24, w: 72, h: 42 },
    { y: -66, w: 56, h: 36 },
    { y: -102, w: 42, h: 30 },
    { y: -132, w: 28, h: 24 }
  ];
  for (const t of tiers) {
    const wallGrad = ctx.createLinearGradient(-t.w * 0.62, t.y - t.h, t.w * 0.62, t.y);
    wallGrad.addColorStop(0, "#7B6A4A");
    wallGrad.addColorStop(0.45, "#D2C094");
    wallGrad.addColorStop(0.85, "#9A865C");
    wallGrad.addColorStop(1, "#584B33");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-t.w * 0.62, t.y - t.h, t.w * 1.24, t.h);
    ctx.fillStyle = "rgba(26, 20, 14, 0.34)";
    ctx.fillRect(-t.w * 0.62, t.y - t.h, t.w * 1.24, t.h * 0.28);
    ctx.fillStyle = "#241D15";
    ctx.beginPath();
    ctx.arc(0, t.y - t.h * 0.28, t.w * 0.14, Math.PI, 0);
    ctx.lineTo(t.w * 0.14, t.y);
    ctx.lineTo(-t.w * 0.14, t.y);
    ctx.closePath();
    ctx.fill();
    const roofGrad = ctx.createLinearGradient(0, t.y - t.h - 20, 0, t.y - t.h + 6);
    roofGrad.addColorStop(0, "#E9C85E");
    roofGrad.addColorStop(0.42, "#78684A");
    roofGrad.addColorStop(1, "#261F17");
    ctx.fillStyle = roofGrad;
    ctx.beginPath();
    ctx.moveTo(-t.w * 1.08, t.y - t.h + 2);
    ctx.quadraticCurveTo(-t.w * 0.56, t.y - t.h - 3, 0, t.y - t.h - 17);
    ctx.quadraticCurveTo(t.w * 0.56, t.y - t.h - 3, t.w * 1.08, t.y - t.h + 2);
    ctx.quadraticCurveTo(t.w * 0.62, t.y - t.h + 9, 0, t.y - t.h + 5);
    ctx.quadraticCurveTo(-t.w * 0.62, t.y - t.h + 9, -t.w * 1.08, t.y - t.h + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(246, 218, 124, 0.82)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-t.w * 0.6, t.y - t.h - 2);
    ctx.quadraticCurveTo(0, t.y - t.h - 17, t.w * 0.6, t.y - t.h - 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "#E6C252";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, -156);
  ctx.lineTo(0, -184);
  ctx.stroke();
  ctx.fillStyle = "#F7DF86";
  ctx.beginPath();
  ctx.arc(0, -185, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawWhiteCraneGlide(ctx, x, y, scale, wingPhase, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  const flap = Math.sin(wingPhase) * 14;
  const aura = ctx.createRadialGradient(-4, -14, 4, 0, -14, 62);
  aura.addColorStop(0, "rgba(255, 250, 232, 0.34)");
  aura.addColorStop(1, "rgba(255, 250, 232, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -14, 62, 0, Math.PI * 2);
  ctx.fill();
  const backWingGrad = ctx.createLinearGradient(-4, -44, 54, -10);
  backWingGrad.addColorStop(0, "#EBE5D6");
  backWingGrad.addColorStop(0.62, "#C7BFA9");
  backWingGrad.addColorStop(0.88, "#4A433A");
  backWingGrad.addColorStop(1, "rgba(32, 28, 24, 0.72)");
  ctx.fillStyle = backWingGrad;
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.bezierCurveTo(10, -34 + flap * 0.5, 34, -46 + flap * 0.85, 56, -24 + flap);
  ctx.quadraticCurveTo(40, -14 + flap * 0.6, 48, -10 + flap * 0.5);
  ctx.quadraticCurveTo(26, -6, 6, 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(32, 28, 23, 0.52)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  for (let p = 0; p < 3; p += 1) {
    ctx.beginPath();
    ctx.moveTo(32 + p * 4, -22 + flap * 0.6 + p * 4);
    ctx.lineTo(54 + p * 3, -24 + flap + p * 6);
    ctx.stroke();
  }
  const bodyGrad = ctx.createLinearGradient(-50, -16, 32, 16);
  bodyGrad.addColorStop(0, "#FFFFFF");
  bodyGrad.addColorStop(0.65, "#F2ECDC");
  bodyGrad.addColorStop(0.88, "#C8C0AE");
  bodyGrad.addColorStop(1, "#2B2620");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-50, -13);
  ctx.bezierCurveTo(-32, -18, -16, -11, -4, -3);
  ctx.quadraticCurveTo(14, 0, 34, 13);
  ctx.quadraticCurveTo(22, 18, 12, 14);
  ctx.quadraticCurveTo(2, 16, -18, 6);
  ctx.quadraticCurveTo(-36, -3, -50, -13);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(28, 24, 19, 0.78)";
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(20, 9);
  ctx.lineTo(48, 18);
  ctx.moveTo(18, 11);
  ctx.lineTo(43, 22);
  ctx.moveTo(48, 18);
  ctx.lineTo(53, 17);
  ctx.moveTo(48, 18);
  ctx.lineTo(52, 21);
  ctx.stroke();
  const wingGrad = ctx.createLinearGradient(-12, -56, 38, 8);
  wingGrad.addColorStop(0, "#FFFFFF");
  wingGrad.addColorStop(0.58, "#F0EAD9");
  wingGrad.addColorStop(0.84, "#423B32");
  wingGrad.addColorStop(1, "#181512");
  ctx.fillStyle = wingGrad;
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.bezierCurveTo(-8, -36 - flap * 0.8, 12, -58 - flap, 42, -58 - flap * 1.15);
  ctx.lineTo(31, -42 - flap * 0.9);
  ctx.lineTo(40, -37 - flap * 0.85);
  ctx.lineTo(27, -26 - flap * 0.65);
  ctx.lineTo(34, -20 - flap * 0.55);
  ctx.quadraticCurveTo(20, -6 - flap * 0.25, 8, 5);
  ctx.closePath();
  ctx.fill();
  const covertWash = ctx.createLinearGradient(-6, -30 - flap * 0.5, 22, -4);
  covertWash.addColorStop(0, "rgba(255, 253, 246, 0.72)");
  covertWash.addColorStop(1, "rgba(205, 194, 170, 0.08)");
  ctx.fillStyle = covertWash;
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.bezierCurveTo(-2, -28 - flap * 0.55, 12, -40 - flap * 0.75, 26, -34 - flap * 0.7);
  ctx.quadraticCurveTo(14, -14 - flap * 0.3, 4, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 252, 240, 0.85)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11, -3);
  ctx.bezierCurveTo(-7, -34 - flap * 0.78, 12, -55 - flap, 39, -56 - flap * 1.12);
  ctx.stroke();
  ctx.strokeStyle = "rgba(26, 22, 18, 0.52)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.bezierCurveTo(-8, -36 - flap * 0.8, 12, -58 - flap, 42, -58 - flap * 1.15);
  ctx.moveTo(4, -10);
  ctx.lineTo(35, -36 - flap * 0.82);
  ctx.moveTo(6, -4);
  ctx.lineTo(30, -21 - flap * 0.55);
  ctx.stroke();
  ctx.fillStyle = "#C43428";
  ctx.beginPath();
  ctx.ellipse(-43, -14.2, 3, 2, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1E1A16";
  ctx.beginPath();
  ctx.arc(-45.5, -12.6, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#262019";
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-48, -12.4);
  ctx.lineTo(-62, -9.8);
  ctx.stroke();
  ctx.restore();
}
function drawJinyuWaterspeaker(ctx, x, y, scale, pose, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = Math.sin(time * 1.7) * 2.2;
  const bowTilt = pose === "listening" ? 0.16 + Math.sin(time * 0.85) * 0.028 : pose === "kneeling" ? 0.36 + Math.sin(time * 3.8) * 0.018 : 0.08;
  const auraGrad = ctx.createRadialGradient(0, -40, 12, 0, -24, 146);
  auraGrad.addColorStop(
    0,
    pose === "kneeling" ? "rgba(92, 238, 62, 0.2)" : "rgba(255, 250, 234, 0.38)"
  );
  auraGrad.addColorStop(1, "rgba(255, 248, 224, 0)");
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, -24, 146, 0, Math.PI * 2);
  ctx.fill();
  if (pose !== "kneeling") {
    const staffX = pose === "listening" ? 36 : 46;
    drawOrganicBranch(
      ctx,
      [
        { x: staffX - 12, y: -146 },
        { x: staffX - 4, y: -38 },
        { x: staffX + 5, y: 60 },
        { x: staffX + 12, y: 156 }
      ],
      5.2,
      4.4,
      "#181614",
      "rgba(186, 174, 148, 0.32)"
    );
    const headGrad = ctx.createLinearGradient(staffX - 28, -220, staffX + 12, -132);
    headGrad.addColorStop(0, "#3C362E");
    headGrad.addColorStop(0.5, "#1D1A16");
    headGrad.addColorStop(1, "#0F0D0B");
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.moveTo(staffX - 12, -138);
    ctx.lineTo(staffX - 28, -170);
    ctx.lineTo(staffX - 26, -210);
    ctx.lineTo(staffX - 17, -224);
    ctx.lineTo(staffX - 18, -198);
    ctx.lineTo(staffX - 8, -198);
    ctx.lineTo(staffX - 9, -224);
    ctx.lineTo(staffX + 2, -210);
    ctx.lineTo(staffX + 4, -170);
    ctx.lineTo(staffX - 3, -138);
    ctx.closePath();
    ctx.fill();
    const orbGlow = ctx.createRadialGradient(staffX - 13, -184, 2, staffX - 13, -184, 25);
    orbGlow.addColorStop(0, "#FFFBE0");
    orbGlow.addColorStop(0.42, "#F4CC34");
    orbGlow.addColorStop(0.76, "rgba(224, 168, 32, 0.22)");
    orbGlow.addColorStop(1, "rgba(224, 168, 32, 0)");
    ctx.fillStyle = orbGlow;
    ctx.beginPath();
    ctx.arc(staffX - 13, -184, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F9D446";
    ctx.beginPath();
    ctx.ellipse(staffX - 13, -184, 7.6, 13.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFCE4";
    ctx.beginPath();
    ctx.ellipse(staffX - 15, -188, 2.8, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(0, bob);
  const robeGrad = ctx.createLinearGradient(-56, 8, 54, 150);
  robeGrad.addColorStop(0, "#2B2621");
  robeGrad.addColorStop(0.32, "#13110F");
  robeGrad.addColorStop(0.7, "#0B0A09");
  robeGrad.addColorStop(1, "#221E19");
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  if (pose === "kneeling") {
    ctx.moveTo(-28, 4);
    ctx.bezierCurveTo(-52, 22, -72, 48, -86, 76);
    ctx.quadraticCurveTo(-58, 88, -12, 88);
    ctx.quadraticCurveTo(38, 88, 66, 76);
    ctx.bezierCurveTo(62, 50, 46, 28, 24, 8);
  } else {
    ctx.moveTo(-30, 8);
    ctx.bezierCurveTo(-34, 56, -28, 108, -38, 150);
    ctx.quadraticCurveTo(-4, 156, 36, 150);
    ctx.bezierCurveTo(32, 104, 30, 56, 26, 8);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(236, 228, 212, 0.34)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (pose === "kneeling") {
    ctx.moveTo(-24, 18);
    ctx.quadraticCurveTo(-46, 46, -64, 74);
    ctx.moveTo(8, 22);
    ctx.quadraticCurveTo(30, 46, 44, 74);
  } else {
    ctx.moveTo(-16, 22);
    ctx.quadraticCurveTo(-20, 80, -22, 144);
    ctx.moveTo(10, 28);
    ctx.quadraticCurveTo(12, 84, 14, 144);
  }
  ctx.stroke();
  const tabardGrad = ctx.createLinearGradient(-16, 10, 18, 94);
  tabardGrad.addColorStop(0, "#F4D232");
  tabardGrad.addColorStop(0.55, "#C49818");
  tabardGrad.addColorStop(1, "#5D440A");
  ctx.fillStyle = tabardGrad;
  ctx.beginPath();
  if (pose === "kneeling") {
    ctx.moveTo(-12, 10);
    ctx.lineTo(16, 10);
    ctx.quadraticCurveTo(28, 36, 30, 64);
    ctx.lineTo(12, 76);
    ctx.quadraticCurveTo(2, 52, -10, 36);
  } else {
    ctx.moveTo(-16, 10);
    ctx.lineTo(16, 10);
    ctx.quadraticCurveTo(24, 48, 14, 76);
    ctx.lineTo(2, 102);
    ctx.quadraticCurveTo(-10, 76, -20, 54);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#18140F";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  ctx.translate(0, pose === "kneeling" ? 8 : 10);
  ctx.rotate(bowTilt);
  const alabasterGrad = ctx.createLinearGradient(-56, -124, 68, 42);
  alabasterGrad.addColorStop(0, "#FFFFFF");
  alabasterGrad.addColorStop(0.45, "#F3F2EE");
  alabasterGrad.addColorStop(0.78, "#D2D3CE");
  alabasterGrad.addColorStop(1, "#8D908B");
  if (pose !== "kneeling") {
    const raggedSleeveGrad = ctx.createLinearGradient(12, -74, 88, 62);
    raggedSleeveGrad.addColorStop(0, "#FFFFFF");
    raggedSleeveGrad.addColorStop(0.55, "#ECECE7");
    raggedSleeveGrad.addColorStop(0.84, "#B9BCB7");
    raggedSleeveGrad.addColorStop(1, "#757772");
    ctx.fillStyle = raggedSleeveGrad;
    ctx.beginPath();
    ctx.moveTo(14, -76);
    ctx.bezierCurveTo(36, -64, 52, -34, 64, -10);
    ctx.lineTo(84, -4);
    ctx.lineTo(68, 4);
    ctx.lineTo(88, 22);
    ctx.lineTo(74, 24);
    ctx.lineTo(96, 68);
    ctx.lineTo(62, 34);
    ctx.lineTo(54, 42);
    ctx.lineTo(44, 18);
    ctx.bezierCurveTo(28, 6, 20, -18, 12, -40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(18, 17, 15, 0.72)";
    ctx.beginPath();
    ctx.moveTo(18, -42);
    ctx.bezierCurveTo(30, -18, 42, 6, 60, 26);
    ctx.lineTo(46, 18);
    ctx.bezierCurveTo(30, 8, 20, -16, 14, -36);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#181613";
    ctx.lineWidth = 2.2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(14, -76);
    ctx.bezierCurveTo(36, -64, 52, -34, 64, -10);
    ctx.lineTo(84, -4);
    ctx.lineTo(68, 4);
    ctx.lineTo(88, 22);
    ctx.lineTo(74, 24);
    ctx.lineTo(96, 68);
    ctx.lineTo(62, 34);
    ctx.lineTo(44, 18);
    ctx.stroke();
  } else {
    ctx.fillStyle = alabasterGrad;
    ctx.beginPath();
    ctx.moveTo(14, -66);
    ctx.bezierCurveTo(36, -76, 60, -68, 82, -44);
    ctx.quadraticCurveTo(60, -40, 38, -44);
    ctx.quadraticCurveTo(22, -44, 12, -48);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#181613";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.fillStyle = "#141210";
  ctx.beginPath();
  ctx.moveTo(-48, -68);
  ctx.quadraticCurveTo(-4, -90, 34, -70);
  ctx.lineTo(28, 10);
  ctx.lineTo(-34, 10);
  ctx.lineTo(-44, -28);
  ctx.closePath();
  ctx.fill();
  const cuirassGrad = ctx.createLinearGradient(-44, -84, 30, 22);
  cuirassGrad.addColorStop(0, "#FFF17A");
  cuirassGrad.addColorStop(0.28, "#F4D42E");
  cuirassGrad.addColorStop(0.7, "#D4A818");
  cuirassGrad.addColorStop(1, "#84600C");
  ctx.fillStyle = cuirassGrad;
  ctx.beginPath();
  ctx.moveTo(-40, -76);
  ctx.quadraticCurveTo(-12, -92, 26, -74);
  ctx.lineTo(24, -14);
  ctx.quadraticCurveTo(18, 6, 12, 18);
  ctx.lineTo(-22, 18);
  ctx.quadraticCurveTo(-30, -18, -40, -76);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#18140F";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const pauldronGrad = ctx.createLinearGradient(-56, -86, -12, -30);
  pauldronGrad.addColorStop(0, "#FFF696");
  pauldronGrad.addColorStop(0.42, "#F4D634");
  pauldronGrad.addColorStop(0.82, "#C89E16");
  pauldronGrad.addColorStop(1, "#7D5C0A");
  ctx.fillStyle = pauldronGrad;
  ctx.beginPath();
  ctx.moveTo(-54, -62);
  ctx.lineTo(-36, -86);
  ctx.lineTo(-12, -82);
  ctx.lineTo(-16, -42);
  ctx.lineTo(-30, -34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#18140F";
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.strokeStyle = "#FAF8F0";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-52, -59);
  ctx.lineTo(-31, -37);
  ctx.stroke();
  ctx.strokeStyle = "rgba(26, 20, 10, 0.72)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-24, -36);
  ctx.quadraticCurveTo(-2, -46, 20, -32);
  ctx.moveTo(-24, -10);
  ctx.quadraticCurveTo(0, -18, 18, -8);
  ctx.moveTo(-4, -68);
  ctx.lineTo(-2, 16);
  ctx.stroke();
  ctx.fillStyle = "#141210";
  ctx.beginPath();
  ctx.ellipse(2, -4, 6.2, 8.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 250, 230, 0.55)";
  ctx.beginPath();
  ctx.ellipse(0, -7, 1.8, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();
  if (pose === "kneeling") {
    ctx.fillStyle = alabasterGrad;
    ctx.beginPath();
    ctx.moveTo(-32, -46);
    ctx.lineTo(-40, -14);
    ctx.quadraticCurveTo(-18, 18, 6, 56);
    ctx.lineTo(22, 68);
    ctx.lineTo(28, 62);
    ctx.lineTo(14, 42);
    ctx.quadraticCurveTo(-4, 12, -16, -18);
    ctx.lineTo(-16, -44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#181613";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = alabasterGrad;
    ctx.beginPath();
    ctx.moveTo(-34, -18);
    ctx.lineTo(-82, -68);
    ctx.lineTo(-58, -28);
    ctx.lineTo(-76, -24);
    ctx.lineTo(-56, -8);
    ctx.lineTo(-68, 2);
    ctx.lineTo(-34, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = alabasterGrad;
    ctx.beginPath();
    ctx.moveTo(-40, -48);
    ctx.lineTo(-48, -14);
    ctx.bezierCurveTo(-28, 16, 0, 38, 24, 58);
    ctx.lineTo(36, 54);
    ctx.bezierCurveTo(10, 24, -12, 2, -20, -24);
    ctx.lineTo(-20, -48);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#181613";
    ctx.lineWidth = 2.3;
    ctx.stroke();
    ctx.fillStyle = alabasterGrad;
    ctx.beginPath();
    ctx.moveTo(-42, -24);
    ctx.lineTo(-96, -82);
    ctx.quadraticCurveTo(-72, -42, -74, -32);
    ctx.lineTo(-88, -26);
    ctx.quadraticCurveTo(-64, -14, -64, -4);
    ctx.lineTo(-74, 4);
    ctx.lineTo(-38, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#181613";
    ctx.lineWidth = 2.1;
    ctx.stroke();
    ctx.strokeStyle = "rgba(42, 46, 44, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-44, -20);
    ctx.lineTo(-86, -70);
    ctx.moveTo(-42, -12);
    ctx.lineTo(-78, -24);
    ctx.moveTo(-40, -4);
    ctx.lineTo(-66, 2);
    ctx.stroke();
    ctx.fillStyle = "#252624";
    const armSpecks = [
      [-34, -8],
      [-28, -2],
      [-22, 4],
      [-15, 10],
      [-8, 16],
      [-1, 22],
      [6, 28],
      [-22, -8],
      [-12, 2],
      [-4, 10]
    ];
    for (const [dx, dy] of armSpecks) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, 2.7, 1.45, 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.save();
  ctx.translate(4, -92);
  ctx.rotate(pose === "kneeling" ? 0.24 : 0.08);
  const crestGrad = ctx.createLinearGradient(-34, -102, 34, 14);
  crestGrad.addColorStop(0, "#FFFFFF");
  crestGrad.addColorStop(0.42, "#F4F4F0");
  crestGrad.addColorStop(0.78, "#CED0CB");
  crestGrad.addColorStop(1, "#8C8F8A");
  ctx.fillStyle = crestGrad;
  ctx.beginPath();
  ctx.moveTo(-34, 22);
  ctx.lineTo(-42, -6);
  ctx.quadraticCurveTo(-32, -12, -38, -28);
  ctx.lineTo(-54, -56);
  ctx.quadraticCurveTo(-34, -44, -28, -58);
  ctx.lineTo(-36, -88);
  ctx.quadraticCurveTo(-18, -68, -10, -78);
  ctx.lineTo(-10, -102);
  ctx.quadraticCurveTo(2, -76, 12, -82);
  ctx.lineTo(32, -96);
  ctx.quadraticCurveTo(28, -54, 20, -24);
  ctx.lineTo(-22, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1A1816";
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.strokeStyle = "rgba(116, 122, 120, 0.45)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-22, -16);
  ctx.lineTo(-48, -50);
  ctx.moveTo(-14, -26);
  ctx.lineTo(-32, -80);
  ctx.moveTo(-2, -32);
  ctx.lineTo(-8, -94);
  ctx.moveTo(10, -28);
  ctx.lineTo(28, -88);
  ctx.stroke();
  const skullGrad = ctx.createRadialGradient(4, -22, 4, 2, -6, 42);
  skullGrad.addColorStop(0, "#FFFFFF");
  skullGrad.addColorStop(0.54, "#F4F2EE");
  skullGrad.addColorStop(0.84, "#CCCECA");
  skullGrad.addColorStop(1, "#8A8D88");
  ctx.fillStyle = skullGrad;
  ctx.beginPath();
  ctx.moveTo(-28, -28);
  ctx.bezierCurveTo(-18, -48, 12, -46, 22, -26);
  ctx.bezierCurveTo(32, -12, 34, 4, 24, 16);
  ctx.quadraticCurveTo(10, 22, -6, 16);
  ctx.bezierCurveTo(-22, 12, -34, -4, -28, -28);
  ctx.closePath();
  ctx.fill();
  const cheekWash = ctx.createRadialGradient(-10, -2, 2, -8, 2, 24);
  cheekWash.addColorStop(0, "rgba(220, 198, 200, 0.28)");
  cheekWash.addColorStop(0.65, "rgba(112, 118, 118, 0.34)");
  cheekWash.addColorStop(1, "rgba(62, 66, 66, 0)");
  ctx.fillStyle = cheekWash;
  ctx.beginPath();
  ctx.ellipse(-8, 2, 22, 14, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#181614";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-16, -30);
  ctx.bezierCurveTo(-28, -12, -24, 6, -8, 16);
  ctx.moveTo(-26, -10);
  ctx.quadraticCurveTo(-22, 4, -14, 16);
  ctx.stroke();
  ctx.fillStyle = "rgba(28, 28, 26, 0.56)";
  for (const [sx, sy] of [[-24, -26], [-18, -32], [-28, -16], [-22, -12], [-14, -26], [-20, -20]]) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 2, 1.2, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#12100E";
  ctx.beginPath();
  ctx.moveTo(-4, -22);
  ctx.quadraticCurveTo(8, -17, 14, -6);
  ctx.quadraticCurveTo(4, 0, -4, -6);
  ctx.quadraticCurveTo(-9, -13, -4, -22);
  ctx.closePath();
  ctx.fill();
  const eyeGrad = ctx.createRadialGradient(3, -12, 1, 4, -11, 8.5);
  if (pose === "kneeling") {
    eyeGrad.addColorStop(0, "#EAFFB6");
    eyeGrad.addColorStop(0.55, "#68FF3A");
    eyeGrad.addColorStop(1, "#267814");
  } else {
    eyeGrad.addColorStop(0, "#FFF8B4");
    eyeGrad.addColorStop(0.58, "#EBD63A");
    eyeGrad.addColorStop(1, "#9E7B14");
  }
  ctx.fillStyle = eyeGrad;
  ctx.beginPath();
  ctx.ellipse(3.6, -11.4, 6.4, 4.4, 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFCE8";
  ctx.beginPath();
  ctx.arc(1.8, -13.4, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F2F2ED";
  ctx.strokeStyle = "#181613";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(16, -11);
  ctx.lineTo(36, -30);
  ctx.lineTo(22, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#1A1714";
  ctx.beginPath();
  ctx.ellipse(14, 1.5, 2.8, 1.35, 0.08, 0, Math.PI * 2);
  ctx.ellipse(22.5, 0.8, 2.2, 1.15, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1A1612";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(4, 11);
  ctx.quadraticCurveTo(15, 7, 25, 11);
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.moveTo(12.5, 9.2);
  ctx.lineTo(14.2, 12.6);
  ctx.lineTo(15.8, 9.2);
  ctx.closePath();
  ctx.fill();
  drawOrganicBranch(
    ctx,
    [
      { x: -2, y: 10 },
      { x: -10, y: 28 },
      { x: -10, y: 52 },
      { x: -2, y: 70 }
    ],
    2.6,
    0.5,
    "#ECECE6",
    "#161412"
  );
  drawOrganicBranch(
    ctx,
    [
      { x: 24, y: 9 },
      { x: 30, y: 28 },
      { x: 28, y: 48 },
      { x: 22, y: 64 }
    ],
    2.4,
    0.5,
    "#E4E4DE",
    "#161412"
  );
  const barbelPtsL = [
    { x: 6, y: 10 },
    { x: -2, y: 36 },
    { x: 2, y: 68 },
    { x: 14, y: 94 }
  ];
  drawOrganicBranch(ctx, barbelPtsL, 5.2, 0.7, "#FAF9F5", "#141210");
  drawOrganicBranch(ctx, barbelPtsL.slice(1), 2.8, 0.6, "#141210");
  const barbelPtsR = [
    { x: 20, y: 11 },
    { x: 21, y: 38 },
    { x: 18, y: 68 },
    { x: 14, y: 92 }
  ];
  drawOrganicBranch(ctx, barbelPtsR, 4.8, 0.7, "#F4F3EE", "#141210");
  drawOrganicBranch(ctx, barbelPtsR.slice(1), 2.5, 0.6, "#141210");
  ctx.restore();
  ctx.restore();
  ctx.restore();
  ctx.restore();
}
function drawYoungShaohaoUpper(ctx, x, y, scale, variant, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const breathe = Math.sin(time * 1.5) * 2.4;
  ctx.translate(0, breathe);
  const robeGrad = ctx.createLinearGradient(-84, -18, 86, 152);
  robeGrad.addColorStop(0, "#FDF8EC");
  robeGrad.addColorStop(0.45, "#ECE0C6");
  robeGrad.addColorStop(0.82, "#C8B896");
  robeGrad.addColorStop(1, "#9A8A6A");
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(-62, -18);
  ctx.bezierCurveTo(-84, 34, -92, 92, -98, 148);
  ctx.quadraticCurveTo(-36, 158, 0, 152);
  ctx.quadraticCurveTo(42, 158, 98, 148);
  ctx.bezierCurveTo(92, 92, 82, 34, 62, -18);
  ctx.closePath();
  ctx.fill();
  const folds = [
    [-54, 48, -68, 144],
    [-22, 58, -28, 148],
    [24, 58, 30, 148],
    [52, 48, 66, 144]
  ];
  for (const [fx1, fy1, fx2, fy2] of folds) {
    const foldGrad = ctx.createLinearGradient(fx1, fy1, fx2 + 12, fy2);
    foldGrad.addColorStop(0, "rgba(66, 54, 38, 0.24)");
    foldGrad.addColorStop(1, "rgba(66, 54, 38, 0)");
    ctx.strokeStyle = foldGrad;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(fx1, fy1);
    ctx.quadraticCurveTo((fx1 + fx2) * 0.5 - 4, (fy1 + fy2) * 0.5, fx2, fy2);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(26, 21, 16, 0.58)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-62, -18);
  ctx.bezierCurveTo(-84, 34, -92, 92, -98, 148);
  ctx.moveTo(62, -18);
  ctx.bezierCurveTo(82, 34, 92, 92, 98, 148);
  ctx.stroke();
  ctx.strokeStyle = "rgba(208, 156, 30, 0.85)";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-58, 106);
  ctx.bezierCurveTo(-42, 78, -14, 92, -24, 114);
  ctx.bezierCurveTo(-32, 128, -48, 116, -36, 104);
  ctx.moveTo(52, 102);
  ctx.bezierCurveTo(38, 78, 12, 92, 22, 114);
  ctx.bezierCurveTo(30, 126, 46, 116, 36, 104);
  ctx.stroke();
  const sashGrad = ctx.createLinearGradient(-74, 34, 74, 72);
  sashGrad.addColorStop(0, "#3C3227");
  sashGrad.addColorStop(0.5, "#221C16");
  sashGrad.addColorStop(1, "#14100D");
  ctx.fillStyle = sashGrad;
  ctx.beginPath();
  ctx.moveTo(-72, 36);
  ctx.quadraticCurveTo(0, 52, 72, 36);
  ctx.lineTo(78, 66);
  ctx.quadraticCurveTo(0, 80, -78, 66);
  ctx.closePath();
  ctx.fill();
  const discGrad = ctx.createRadialGradient(-5, 47, 2, 0, 52, 22);
  discGrad.addColorStop(0, "#8A7452");
  discGrad.addColorStop(0.65, "#4A3C2C");
  discGrad.addColorStop(1, "#241C14");
  ctx.fillStyle = discGrad;
  ctx.beginPath();
  ctx.arc(0, 52, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#E8C24E";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = "rgba(248, 220, 124, 0.65)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 52, 13, 0, Math.PI * 2);
  ctx.stroke();
  const furGrad = ctx.createLinearGradient(-70, -34, 70, 32);
  furGrad.addColorStop(0, "#2E2924");
  furGrad.addColorStop(0.45, "#191613");
  furGrad.addColorStop(1, "#0F0D0B");
  ctx.fillStyle = furGrad;
  ctx.beginPath();
  ctx.moveTo(-64, -20);
  ctx.quadraticCurveTo(-40, -38, -20, -34);
  ctx.lineTo(0, 26);
  ctx.lineTo(20, -34);
  ctx.quadraticCurveTo(40, -38, 64, -20);
  ctx.quadraticCurveTo(78, -2, 72, 18);
  ctx.quadraticCurveTo(0, 30, -72, 18);
  ctx.quadraticCurveTo(-78, -2, -64, -20);
  ctx.closePath();
  ctx.fill();
  const stoleGrad = ctx.createLinearGradient(-46, -36, 46, 38);
  stoleGrad.addColorStop(0, "#FAD864");
  stoleGrad.addColorStop(0.5, "#E2B224");
  stoleGrad.addColorStop(1, "#A67810");
  ctx.fillStyle = stoleGrad;
  ctx.beginPath();
  ctx.moveTo(-42, -34);
  ctx.bezierCurveTo(-56, -12, -52, 14, -40, 38);
  ctx.quadraticCurveTo(-30, 40, -24, 34);
  ctx.bezierCurveTo(-32, 8, -32, -12, -22, -34);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(42, -34);
  ctx.bezierCurveTo(56, -12, 52, 14, 40, 38);
  ctx.quadraticCurveTo(30, 40, 24, 34);
  ctx.bezierCurveTo(32, 8, 32, -12, 22, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = furGrad;
  if (variant === "coronation") {
    ctx.beginPath();
    ctx.moveTo(-60, -18);
    ctx.bezierCurveTo(-96, -24, -120, -48, -134, -84);
    ctx.quadraticCurveTo(-118, -98, -104, -90);
    ctx.bezierCurveTo(-90, -56, -72, -38, -48, -30);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(60, -18);
    ctx.bezierCurveTo(96, -24, 122, -40, 136, -68);
    ctx.quadraticCurveTo(122, -84, 108, -80);
    ctx.bezierCurveTo(92, -48, 74, -36, 48, -30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = stoleGrad;
    ctx.beginPath();
    ctx.ellipse(-118, -82, 14, 7, -0.35, 0, Math.PI * 2);
    ctx.ellipse(118, -70, 14, 7, 0.38, 0, Math.PI * 2);
    ctx.fill();
    for (const [hx, hy, dir] of [[-126, -92, -1], [126, -80, 1]]) {
      ctx.fillStyle = "#191613";
      ctx.beginPath();
      ctx.ellipse(hx, hy, 12, 9.5, dir * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(240, 222, 184, 0.36)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hx - dir * 2, hy - 3, 7, Math.PI * 1.1, Math.PI * 1.85);
      ctx.stroke();
    }
  } else if (variant === "shocked") {
    ctx.beginPath();
    ctx.moveTo(-58, -16);
    ctx.bezierCurveTo(-92, -10, -114, 8, -126, 28);
    ctx.quadraticCurveTo(-112, 44, -100, 38);
    ctx.bezierCurveTo(-84, 18, -66, 12, -46, 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(58, -16);
    ctx.bezierCurveTo(86, 4, 104, 24, 110, 48);
    ctx.quadraticCurveTo(96, 58, 84, 52);
    ctx.bezierCurveTo(72, 28, 62, 16, 46, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = stoleGrad;
    ctx.beginPath();
    ctx.ellipse(-112, 26, 12, 6, 0.52, 0, Math.PI * 2);
    ctx.ellipse(96, 42, 12, 6, -0.45, 0, Math.PI * 2);
    ctx.fill();
    for (const [hx, hy] of [[-122, 36], [104, 52]]) {
      ctx.fillStyle = "#191613";
      ctx.beginPath();
      ctx.ellipse(hx, hy, 11, 8.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(-56, -16);
    ctx.bezierCurveTo(-86, 6, -84, 34, -64, 52);
    ctx.quadraticCurveTo(-50, 54, -44, 42);
    ctx.bezierCurveTo(-56, 22, -56, 10, -42, 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(56, -16);
    ctx.bezierCurveTo(88, -18, 108, -26, 118, -42);
    ctx.quadraticCurveTo(108, -56, 96, -50);
    ctx.bezierCurveTo(84, -32, 68, -28, 46, -28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = stoleGrad;
    ctx.beginPath();
    ctx.ellipse(104, -42, 11, 5.5, 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#191613";
    ctx.beginPath();
    ctx.ellipse(115, -48, 11, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(255, 250, 234, 0.62)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-58, -10);
  ctx.bezierCurveTo(-76, 36, -84, 88, -90, 140);
  ctx.stroke();
  const hairWave = Math.sin(time * 2.1) * 5;
  ctx.fillStyle = "#151311";
  ctx.beginPath();
  ctx.moveTo(-42, -52);
  ctx.lineTo(-54, -46);
  ctx.lineTo(-42, -68);
  ctx.lineTo(-40, -96);
  ctx.lineTo(-24, -104);
  ctx.quadraticCurveTo(0, -110, 24, -104);
  ctx.lineTo(40, -96);
  ctx.lineTo(44, -74);
  ctx.lineTo(74, -66 + hairWave * 0.6);
  ctx.lineTo(54, -58 + hairWave * 0.4);
  ctx.lineTo(66, -48 + hairWave * 0.8);
  ctx.lineTo(42, -46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#141210";
  ctx.beginPath();
  ctx.ellipse(0, -112, 11, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#EBC63E";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-10, -106);
  ctx.quadraticCurveTo(0, -109, 10, -106);
  ctx.stroke();
  const faceGrad = ctx.createRadialGradient(-8, -80, 6, 0, -64, 46);
  faceGrad.addColorStop(0, "#FCF9F2");
  faceGrad.addColorStop(0.56, "#EAE4D8");
  faceGrad.addColorStop(0.86, "#C4BEB0");
  faceGrad.addColorStop(1, "#989184");
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(0, -100);
  ctx.bezierCurveTo(20, -99, 32, -84, 33, -68);
  ctx.lineTo(42, -57);
  ctx.lineTo(35, -50);
  ctx.lineTo(40, -42);
  ctx.bezierCurveTo(28, -32, 16, -26, 0, -25);
  ctx.bezierCurveTo(-16, -26, -28, -32, -40, -42);
  ctx.lineTo(-35, -50);
  ctx.lineTo(-42, -57);
  ctx.lineTo(-33, -68);
  ctx.bezierCurveTo(-32, -84, -20, -99, 0, -100);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#181512";
  ctx.lineWidth = 2.2;
  ctx.lineJoin = "round";
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#161412";
    ctx.beginPath();
    ctx.moveTo(side * 5, -80);
    ctx.bezierCurveTo(side * 12, -85, side * 24, -76, side * 27, -60);
    ctx.quadraticCurveTo(side * 24, -52, side * 14, -54);
    ctx.bezierCurveTo(side * 7, -58, side * 3, -72, side * 5, -80);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#F6F4EC";
    ctx.beginPath();
    ctx.ellipse(
      side * 11.5,
      -71.5,
      variant === "shocked" ? 3.5 : 3.2,
      variant === "shocked" ? 2.8 : 2.1,
      side * -0.22,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.fillStyle = "#151210";
    ctx.beginPath();
    ctx.arc(side * 11.4, -71.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(72, 68, 60, 0.22)";
  ctx.beginPath();
  ctx.moveTo(-3.5, -72);
  ctx.lineTo(3.5, -72);
  ctx.lineTo(6.5, -55);
  ctx.lineTo(-6.5, -55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#151311";
  ctx.beginPath();
  ctx.moveTo(-7.2, -55);
  ctx.quadraticCurveTo(0, -58.5, 7.2, -55);
  ctx.quadraticCurveTo(5.2, -49, 0, -47.5);
  ctx.quadraticCurveTo(-5.2, -49, -7.2, -55);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#161412";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -47.5);
  ctx.lineTo(0, -43);
  ctx.moveTo(-8.5, -40);
  ctx.quadraticCurveTo(0, -43.5, 8.5, -40);
  ctx.stroke();
  const goateeGrad = ctx.createLinearGradient(0, -39, 0, 22);
  goateeGrad.addColorStop(0, "#1D1A17");
  goateeGrad.addColorStop(0.65, "#12100E");
  goateeGrad.addColorStop(1, "#0C0A08");
  ctx.fillStyle = goateeGrad;
  ctx.beginPath();
  ctx.moveTo(-10, -39);
  ctx.quadraticCurveTo(0, -41.5, 10, -39);
  ctx.bezierCurveTo(11, -18, 6, 4, 1, 22);
  ctx.bezierCurveTo(-5, 4, -10, -18, -10, -39);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(224, 218, 204, 0.32)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-3, -34);
  ctx.quadraticCurveTo(-2, -12, 0, 12);
  ctx.stroke();
  ctx.restore();
}
function drawPreludeImperialValley(ctx, w, h, palette, time) {
  ctx.save();
  const sunGlow = ctx.createRadialGradient(w * 0.72, h * 0.28, w * 0.04, w * 0.72, h * 0.34, w * 0.56);
  sunGlow.addColorStop(0, "rgba(255, 244, 206, 0.76)");
  sunGlow.addColorStop(0.55, "rgba(222, 198, 144, 0.28)");
  sunGlow.addColorStop(1, "rgba(222, 198, 144, 0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, w, h);
  const farPeaks = [
    { x: 0.14, y: 0.14, rw: 0.14, c: "#A69670" },
    { x: 0.34, y: 0.12, rw: 0.13, c: "#B4A47D" },
    { x: 0.52, y: 0.08, rw: 0.16, c: "#968562" },
    { x: 0.68, y: 0.18, rw: 0.15, c: "#AA9A74" },
    { x: 0.9, y: 0.1, rw: 0.18, c: "#8A7957" }
  ];
  for (const pk of farPeaks) {
    const pg = ctx.createLinearGradient(pk.x * w, pk.y * h, pk.x * w, h * 0.78);
    pg.addColorStop(0, pk.c);
    pg.addColorStop(0.72, "rgba(182, 166, 130, 0.55)");
    pg.addColorStop(1, "rgba(232, 222, 196, 0)");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo((pk.x - pk.rw) * w, h * 0.76);
    ctx.quadraticCurveTo((pk.x - pk.rw * 0.52) * w, (pk.y + 0.24) * h, (pk.x - pk.rw * 0.36) * w, (pk.y + 0.08) * h);
    ctx.quadraticCurveTo(pk.x * w, pk.y * h, (pk.x + pk.rw * 0.36) * w, (pk.y + 0.09) * h);
    ctx.quadraticCurveTo((pk.x + pk.rw * 0.58) * w, (pk.y + 0.28) * h, (pk.x + pk.rw) * w, h * 0.76);
    ctx.closePath();
    ctx.fill();
  }
  drawImperialPagoda(ctx, w * 0.57, h * 0.63, Math.min(w, h) / 1450, 0.74);
  drawImperialPagoda(ctx, w * 0.84, h * 0.68, Math.min(w, h) / 760, 0.96);
  const riverGrad = ctx.createLinearGradient(0, h * 0.62, 0, h);
  riverGrad.addColorStop(0, "rgba(252, 248, 238, 0.96)");
  riverGrad.addColorStop(0.65, "rgba(244, 238, 222, 0.98)");
  riverGrad.addColorStop(1, "rgba(218, 206, 178, 0.92)");
  ctx.fillStyle = riverGrad;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.quadraticCurveTo(w * 0.35, h * 0.63, w * 0.72, h * 0.76);
  ctx.lineTo(w, h * 0.88);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  const wfX = w * 0.25;
  ctx.fillStyle = "#1C1713";
  ctx.beginPath();
  ctx.moveTo(wfX - w * 0.032, 0);
  ctx.quadraticCurveTo(wfX - w * 0.015, h * 0.36, wfX - w * 0.022, h * 0.75);
  ctx.lineTo(wfX + w * 0.024, h * 0.75);
  ctx.quadraticCurveTo(wfX + w * 0.016, h * 0.36, wfX + w * 0.028, 0);
  ctx.closePath();
  ctx.fill();
  const foamGrad = ctx.createLinearGradient(wfX, 0, wfX, h * 0.76);
  foamGrad.addColorStop(0, "#FFFDF8");
  foamGrad.addColorStop(0.8, "#F6F1E3");
  foamGrad.addColorStop(1, "#FFFFFF");
  ctx.fillStyle = foamGrad;
  ctx.beginPath();
  ctx.moveTo(wfX - w * 0.018, 0);
  ctx.quadraticCurveTo(wfX - w * 8e-3, h * 0.36, wfX - w * 0.015, h * 0.76);
  ctx.lineTo(wfX + w * 0.015, h * 0.76);
  ctx.quadraticCurveTo(wfX + w * 8e-3, h * 0.36, wfX + w * 0.016, 0);
  ctx.closePath();
  ctx.fill();
  const splashPulse = Math.sin(time * 5.2) * w * 6e-3;
  const mistCloud = ctx.createRadialGradient(wfX, h * 0.75, 4, wfX, h * 0.75, w * 0.095);
  mistCloud.addColorStop(0, "rgba(255, 254, 248, 0.94)");
  mistCloud.addColorStop(0.55, "rgba(248, 242, 228, 0.54)");
  mistCloud.addColorStop(1, "rgba(248, 242, 228, 0)");
  ctx.fillStyle = mistCloud;
  ctx.beginPath();
  ctx.ellipse(wfX, h * 0.755, w * 0.095 + splashPulse, h * 0.044, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let l = 0; l < 18; l += 1) {
    const cycle = (time * 0.14 + l * 0.072) % 1;
    const lx = wfX + cycle * w * 0.36 + Math.sin(l * 2.1 + time * 1.4) * w * 0.02;
    const ly = h * 0.77 + cycle * h * 0.2 + Math.cos(l * 1.7) * h * 0.018;
    ctx.fillStyle = l % 3 === 0 ? "#E8B82E" : "#C98A1A";
    ctx.beginPath();
    ctx.ellipse(lx, ly, w * 7e-3, h * 42e-4, l * 0.7 + time, 0, Math.PI * 2);
    ctx.fill();
  }
  const rockGrad = ctx.createLinearGradient(w * 0.39, h * 0.54, w * 0.53, h * 0.85);
  rockGrad.addColorStop(0, "#827152");
  rockGrad.addColorStop(0.5, "#4E4230");
  rockGrad.addColorStop(1, "#221C14");
  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.37, h * 0.85);
  ctx.quadraticCurveTo(w * 0.39, h * 0.68, w * 0.42, h * 0.61);
  ctx.quadraticCurveTo(w * 0.46, h * 0.53, w * 0.51, h * 0.61);
  ctx.quadraticCurveTo(w * 0.54, h * 0.72, w * 0.55, h * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(218, 202, 162, 0.22)";
  ctx.beginPath();
  ctx.moveTo(w * 0.42, h * 0.61);
  ctx.quadraticCurveTo(w * 0.46, h * 0.54, w * 0.48, h * 0.66);
  ctx.lineTo(w * 0.41, h * 0.76);
  ctx.closePath();
  ctx.fill();
  const pineScale = Math.min(w, h) / 1080;
  drawCliffsidePine(ctx, w * 0.45, h * 0.585, pineScale * 0.82, 1);
  ctx.save();
  ctx.translate(w * 0.482, h * 0.762);
  const tr = w * 0.032;
  const tigerGrad = ctx.createLinearGradient(-tr, -tr * 0.5, tr, tr * 0.5);
  tigerGrad.addColorStop(0, "#FFFFFF");
  tigerGrad.addColorStop(0.7, "#EBE4D4");
  tigerGrad.addColorStop(1, "#BFB59E");
  ctx.fillStyle = tigerGrad;
  ctx.beginPath();
  ctx.moveTo(-tr * 0.9, tr * 0.2);
  ctx.bezierCurveTo(-tr * 0.8, -tr * 0.58, tr * 0.55, -tr * 0.62, tr * 0.96, tr * 0.04);
  ctx.quadraticCurveTo(tr * 0.86, tr * 0.42, 0, tr * 0.38);
  ctx.quadraticCurveTo(-tr * 0.7, tr * 0.42, -tr * 0.9, tr * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-tr * 0.78, -tr * 0.22, tr * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1E1A16";
  ctx.lineWidth = Math.max(1.4, tr * 0.07);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-tr * 0.2, -tr * 0.35);
  ctx.lineTo(-tr * 0.14, tr * 0.1);
  ctx.moveTo(tr * 0.18, -tr * 0.38);
  ctx.lineTo(tr * 0.22, tr * 0.12);
  ctx.moveTo(tr * 0.5, -tr * 0.28);
  ctx.lineTo(tr * 0.48, tr * 0.14);
  ctx.moveTo(tr * 0.88, tr * 0.12);
  ctx.quadraticCurveTo(tr * 1.32, tr * 0.36, tr * 0.96, tr * 0.56);
  ctx.stroke();
  ctx.restore();
  const leftCliff = ctx.createLinearGradient(0, h * 0.36, w * 0.26, h);
  leftCliff.addColorStop(0, "#5A4D39");
  leftCliff.addColorStop(0.55, "#2A231A");
  leftCliff.addColorStop(1, "#120F0C");
  ctx.fillStyle = leftCliff;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.46);
  ctx.quadraticCurveTo(w * 0.07, h * 0.4, w * 0.12, h * 0.47);
  ctx.quadraticCurveTo(w * 0.19, h * 0.6, w * 0.26, h * 0.82);
  ctx.lineTo(w * 0.22, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  drawCliffsidePine(ctx, w * 0.082, h * 0.445, pineScale * 1.38, 1);
  drawCliffsidePine(ctx, w * 0.155, h * 0.575, pineScale * 0.92, -1);
  const ribbonTop = [];
  const ribbonBot = [];
  for (let i = 0; i <= 20; i += 1) {
    const u = i / 20;
    const rx = w * (0.56 + u * 0.38);
    const ry = h * (0.14 + Math.sin(u * Math.PI * 1.9 - time * 2.2) * 0.085 + u * 0.08);
    const half = h * (8e-3 + Math.sin(u * Math.PI) * 9e-3);
    ribbonTop.push({ x: rx, y: ry - half });
    ribbonBot.push({ x: rx, y: ry + half });
  }
  const ribGrad = ctx.createLinearGradient(w * 0.56, h * 0.1, w * 0.94, h * 0.28);
  ribGrad.addColorStop(0, "#D49E18");
  ribGrad.addColorStop(0.5, "#FAD65A");
  ribGrad.addColorStop(1, "#C48C14");
  ctx.fillStyle = ribGrad;
  ctx.beginPath();
  ribbonTop.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
  for (let i = ribbonBot.length - 1; i >= 0; i -= 1) {
    ctx.lineTo(ribbonBot[i].x, ribbonBot[i].y);
  }
  ctx.closePath();
  ctx.fill();
  const craneDrift = Math.sin(time * 1.1) * h * 0.018;
  drawWhiteCraneGlide(ctx, w * 0.72, h * 0.19 + craneDrift, Math.min(w, h) / 620, time * 4.2, 1);
  drawWhiteCraneGlide(ctx, w * 0.84, h * 0.27 - craneDrift * 0.7, Math.min(w, h) / 860, time * 4.6 + 1.5, 1);
  ctx.strokeStyle = palette.cloudStroke;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = Math.max(2, w * 3e-3);
  ctx.beginPath();
  ctx.arc(w * 0.31, h * 0.56, w * 0.055, 0.4, Math.PI * 1.85);
  ctx.stroke();
  ctx.restore();
}
function drawPreludeCoronation(ctx, w, h, _palette, time) {
  ctx.save();
  const halo = ctx.createRadialGradient(w * 0.46, h * 0.4, w * 0.04, w * 0.46, h * 0.42, w * 0.62);
  halo.addColorStop(0, "rgba(255, 246, 214, 0.78)");
  halo.addColorStop(0.5, "rgba(220, 196, 138, 0.36)");
  halo.addColorStop(1, "rgba(120, 102, 72, 0.1)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);
  drawImperialPagoda(ctx, w * 0.82, h * 0.62, Math.min(w, h) / 920, 0.44);
  const rockGrad = ctx.createLinearGradient(w * 0.2, h * 0.66, w * 0.7, h);
  rockGrad.addColorStop(0, "#7E6E4E");
  rockGrad.addColorStop(0.5, "#4A3F2D");
  rockGrad.addColorStop(1, "#1C1711");
  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h);
  ctx.quadraticCurveTo(w * 0.16, h * 0.8, w * 0.24, h * 0.72);
  ctx.quadraticCurveTo(w * 0.46, h * 0.68, w * 0.68, h * 0.74);
  ctx.quadraticCurveTo(w * 0.79, h * 0.84, w * 0.88, h);
  ctx.closePath();
  ctx.fill();
  const heroScale = Math.min(w, h) / 390;
  drawYoungShaohaoUpper(ctx, w * 0.42, h * 0.57, heroScale, "coronation", time);
  const ribbonTop = [];
  const ribbonBot = [];
  for (let i = 0; i <= 26; i += 1) {
    const u = i / 26;
    const rx = w * (0.06 + u * 0.88);
    const wave = Math.sin(u * Math.PI * 2.1 - time * 2.4) * h * 0.075 + Math.cos(u * Math.PI * 3.4 - time * 1.6) * h * 0.025;
    const ry = h * (0.37 - Math.sin(u * Math.PI) * 0.09) + wave;
    const thickness = h * (0.014 + Math.sin(u * Math.PI) * 0.022);
    ribbonTop.push({ x: rx, y: ry - thickness });
    ribbonBot.push({ x: rx, y: ry + thickness });
  }
  const silkGrad = ctx.createLinearGradient(w * 0.08, h * 0.24, w * 0.92, h * 0.45);
  silkGrad.addColorStop(0, "#C89214");
  silkGrad.addColorStop(0.35, "#FAD65A");
  silkGrad.addColorStop(0.65, "#E4B124");
  silkGrad.addColorStop(1, "#A6740E");
  ctx.fillStyle = silkGrad;
  ctx.beginPath();
  ribbonTop.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  for (let i = ribbonBot.length - 1; i >= 0; i -= 1) {
    ctx.lineTo(ribbonBot[i].x, ribbonBot[i].y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 248, 206, 0.68)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ribbonTop.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y + 3) : ctx.lineTo(p.x, p.y + 3));
  ctx.stroke();
  const d1y = Math.sin(time * 3.1) * h * 0.025;
  const d2y = Math.cos(time * 2.7) * h * 0.022;
  drawWhiteCraneGlide(ctx, w * 0.16, h * 0.66 + d1y, Math.min(w, h) / 680, time * 7.2, -1);
  drawWhiteCraneGlide(ctx, w * 0.72, h * 0.28 + d2y, Math.min(w, h) / 560, time * 6.5 + 1.1, 1);
  for (let p = 0; p < 18; p += 1) {
    const px = ((p * 0.087 + time * 0.06) % 1.15 - 0.07) * w;
    const py = (p * 0.13 + time * 0.04) % 1.1 * h;
    ctx.fillStyle = p % 2 === 0 ? "rgba(232, 134, 146, 0.85)" : "rgba(248, 190, 198, 0.82)";
    ctx.beginPath();
    ctx.ellipse(px, py, w * 55e-4, h * 38e-4, time * 2 + p, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function drawPreludeJinyuOracle(ctx, w, h, _palette, time) {
  ctx.save();
  const bankGrad = ctx.createLinearGradient(0, h * 0.56, w, h * 0.78);
  bankGrad.addColorStop(0, "#5A4D38");
  bankGrad.addColorStop(0.5, "#827154");
  bankGrad.addColorStop(1, "#3A3124");
  ctx.fillStyle = bankGrad;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.68);
  ctx.quadraticCurveTo(w * 0.45, h * 0.59, w, h * 0.66);
  ctx.lineTo(w, h * 0.78);
  ctx.lineTo(0, h * 0.78);
  ctx.closePath();
  ctx.fill();
  drawOrganicBranch(
    ctx,
    [
      { x: w * 0.02, y: h * 0.75 },
      { x: w * 0.24, y: h * 0.74 },
      { x: w * 0.48, y: h * 0.68 }
    ],
    Math.max(5, h * 0.011),
    Math.max(2, h * 4e-3),
    "#161310"
  );
  const waterGrad = ctx.createLinearGradient(0, h * 0.73, 0, h);
  waterGrad.addColorStop(0, "#FDFBF5");
  waterGrad.addColorStop(0.55, "#F4EFE4");
  waterGrad.addColorStop(1, "#DDD2BA");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, h * 0.73, w, h * 0.27);
  const treeScale = Math.min(w, h) / 680;
  drawSumieBonsaiTree(ctx, w * 0.84, h * 0.62, treeScale, 1, time, "oracle-right");
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = "#2B241C";
  ctx.beginPath();
  ctx.ellipse(w * 0.28, h * 0.84, w * 0.032, h * 0.095, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.6, h * 0.85, w * 0.056, h * 0.082, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  for (let r = 0; r < 3; r += 1) {
    const cyc = (time * 0.42 + r * 0.33) % 1;
    ctx.strokeStyle = `rgba(116, 98, 68, ${(1 - cyc) * 0.44})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(w * 0.34, h * 0.78, w * (0.015 + cyc * 0.125), h * (5e-3 + cyc * 0.032), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let k = 0; k < 4; k += 1) {
    const swim = (time * 0.055 + k * 0.24) % 1.15 - 0.08;
    const kx = w * (0.28 + swim * 0.56);
    const ky = h * (0.85 + k % 2 * 0.062 + Math.sin(time * 2.8 + k * 2) * 0.012);
    const tailWag = Math.sin(time * 7.5 + k * 1.9) * 5;
    ctx.save();
    ctx.translate(kx, ky);
    const koiGrad = ctx.createLinearGradient(-w * 0.02, 0, w * 0.02, 0);
    koiGrad.addColorStop(0, "#C88412");
    koiGrad.addColorStop(0.55, "#F4C944");
    koiGrad.addColorStop(1, "#FFF1B2");
    ctx.fillStyle = koiGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.019, h * 0.01, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(28, 24, 18, 0.84)";
    ctx.beginPath();
    ctx.moveTo(-w * 0.015, 0);
    ctx.quadraticCurveTo(-w * 0.025, -h * 0.012 + tailWag * 0.2, -w * 0.034, -h * 0.015 + tailWag * 0.35);
    ctx.quadraticCurveTo(-w * 0.026, tailWag * 0.25, -w * 0.034, h * 0.015 + tailWag * 0.35);
    ctx.quadraticCurveTo(-w * 0.025, h * 0.012 + tailWag * 0.2, -w * 0.015, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  const shScale = Math.min(w, h) / 530;
  drawYoungShaohaoUpper(ctx, w * 0.6, h * 0.45, shScale, "watching", time);
  const birdY = Math.sin(time * 4.2) * h * 0.014;
  drawWhiteCraneGlide(ctx, w * 0.72, h * 0.32 + birdY, Math.min(w, h) / 1120, time * 9.5, -1);
  const jinyuScale = Math.min(w, h) / 455;
  drawJinyuWaterspeaker(ctx, w * 0.28, h * 0.5, jinyuScale, "listening", time);
  ctx.restore();
}
function drawPreludeFelVision(ctx, w, h, _palette, time) {
  ctx.save();
  const s = Math.min(w / 1280, h / 720);
  const pulse = 0.78 + 0.22 * Math.sin(time * 5.2);
  const paperGrad = ctx.createLinearGradient(0, 0, w, h);
  paperGrad.addColorStop(0, "#B9A789");
  paperGrad.addColorStop(0.36, "#D8CCB2");
  paperGrad.addColorStop(0.6, "#FAF8F2");
  paperGrad.addColorStop(1, "#F2F0E8");
  ctx.fillStyle = paperGrad;
  ctx.fillRect(0, 0, w, h);
  const whitePortal = ctx.createRadialGradient(w * 0.56, h * 0.44, w * 0.04, w * 0.54, h * 0.46, w * 0.58);
  whitePortal.addColorStop(0, "rgba(255, 255, 255, 0.98)");
  whitePortal.addColorStop(0.58, "rgba(252, 252, 248, 0.92)");
  whitePortal.addColorStop(0.86, "rgba(232, 224, 206, 0.42)");
  whitePortal.addColorStop(1, "rgba(180, 165, 138, 0)");
  ctx.fillStyle = whitePortal;
  ctx.fillRect(0, 0, w, h);
  const cragGrad = ctx.createLinearGradient(0, h * 0.02, w * 0.44, h * 0.58);
  cragGrad.addColorStop(0, "#4E4436");
  cragGrad.addColorStop(0.45, "#1D1915");
  cragGrad.addColorStop(1, "#0C0B0A");
  ctx.fillStyle = cragGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.49, 0);
  ctx.quadraticCurveTo(w * 0.42, h * 0.24, w * 0.34, h * 0.42);
  ctx.quadraticCurveTo(w * 0.18, h * 0.52, 0, h * 0.58);
  ctx.closePath();
  ctx.fill();
  drawDryBrushStroke(
    ctx,
    [
      { x: w * 0.49, y: -h * 0.02 },
      { x: w * 0.42, y: h * 0.22 },
      { x: w * 0.32, y: h * 0.43 },
      { x: w * 0.14, y: h * 0.52 },
      { x: -w * 0.02, y: h * 0.58 }
    ],
    22 * s,
    "#141210",
    { bristles: 7, dryGapColor: "rgba(250, 246, 236, 0.48)", seed: 2.2 }
  );
  const stoneLight = "#EFE6CE";
  const stoneMid = "#C6B796";
  const elvenTowers = [
    { x: 0.06, y: 0.34, tw: 0.036, th: 0.17, dome: true },
    { x: 0.13, y: 0.38, tw: 0.048, th: 0.2, dome: true },
    { x: 0.21, y: 0.3, tw: 0.056, th: 0.19, dome: true },
    { x: 0.295, y: 0.24, tw: 0.044, th: 0.18, dome: false },
    { x: 0.355, y: 0.18, tw: 0.048, th: 0.16, dome: true }
  ];
  for (const t of elvenTowers) {
    const tx = w * t.x;
    const ty = h * t.y;
    const tw = w * t.tw;
    const th = h * t.th;
    const wallGrad = ctx.createLinearGradient(tx - tw * 0.5, ty - th, tx + tw * 0.5, ty);
    wallGrad.addColorStop(0, stoneLight);
    wallGrad.addColorStop(0.65, stoneMid);
    wallGrad.addColorStop(1, "#584E3C");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(tx - tw * 0.5, ty - th, tw, th);
    ctx.strokeStyle = "#110F0D";
    ctx.lineWidth = 2.2 * s;
    ctx.strokeRect(tx - tw * 0.5, ty - th, tw, th);
    if (t.dome) {
      ctx.beginPath();
      ctx.arc(tx, ty - th, tw * 0.48, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx, ty - th - tw * 0.48);
      ctx.lineTo(tx, ty - th - tw * 0.92);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(tx - tw * 0.58, ty - th);
      ctx.lineTo(tx, ty - th - tw * 0.85);
      ctx.lineTo(tx + tw * 0.58, ty - th);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#110F0D";
    for (let a = -1; a <= 1; a += 1) {
      const ax = tx + a * tw * 0.26;
      const ay = ty - th * 0.48;
      ctx.beginPath();
      ctx.arc(ax, ay, tw * 0.085, Math.PI, 0);
      ctx.lineTo(ax + tw * 0.085, ay + th * 0.22);
      ctx.lineTo(ax - tw * 0.085, ay + th * 0.22);
      ctx.closePath();
      ctx.fill();
    }
  }
  const boltPulse = 0.72 + 0.28 * Math.sin(time * 9.5);
  ctx.save();
  ctx.globalAlpha = boltPulse;
  const boltPts = [
    { x: w * 0.11, y: -h * 0.02 },
    { x: w * 0.075, y: h * 0.14 },
    { x: w * 0.145, y: h * 0.23 },
    { x: w * 0.09, y: h * 0.37 },
    { x: w * 0.195, y: h * 0.47 }
  ];
  ctx.strokeStyle = "#0D0C0A";
  ctx.lineWidth = 17 * s;
  ctx.lineJoin = "miter";
  ctx.beginPath();
  boltPts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.stroke();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 7.5 * s;
  ctx.stroke();
  ctx.restore();
  const vx = w * 0.26;
  const vy = h * 0.73;
  ctx.save();
  ctx.translate(vx, vy);
  const wellFlame = ctx.createLinearGradient(-w * 0.18, 0, w * 0.34, -h * 0.08);
  wellFlame.addColorStop(0, "rgba(74, 248, 22, 0.2)");
  wellFlame.addColorStop(0.55, `rgba(92, 255, 34, ${0.92 * pulse})`);
  wellFlame.addColorStop(0.84, `rgba(38, 198, 16, ${0.72 * pulse})`);
  wellFlame.addColorStop(1, "rgba(18, 86, 12, 0)");
  ctx.fillStyle = wellFlame;
  ctx.beginPath();
  ctx.moveTo(-w * 0.04, -h * 0.05);
  ctx.quadraticCurveTo(w * 0.16, -h * 0.08, w * 0.32, -h * 0.14);
  ctx.quadraticCurveTo(w * 0.25, -h * 0.02, w * 0.3, h * 0.04);
  ctx.quadraticCurveTo(w * 0.12, h * 0.08, -w * 0.06, h * 0.06);
  ctx.closePath();
  ctx.fill();
  for (let arm = 0; arm < 2; arm += 1) {
    const pts = [];
    const steps = 28;
    const baseAngle = arm * Math.PI + time * 1.15;
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      const ang = baseAngle + u * Math.PI * 2.55;
      const radX = w * (0.022 + u * 0.235);
      const radY = h * (0.012 + u * 0.105);
      pts.push({
        x: Math.cos(ang) * radX,
        y: Math.sin(ang) * radY
      });
    }
    drawDryBrushStroke(ctx, pts, 14 * s, "#0B0B0A", {
      bristles: 6,
      dryGapColor: "rgba(255, 255, 255, 0.52)",
      seed: arm * 3.1 + 0.8
    });
  }
  const centerGlow = ctx.createRadialGradient(0, 0, 2 * s, 0, 0, 44 * s);
  centerGlow.addColorStop(0, "#E8FFA8");
  centerGlow.addColorStop(0.4, "#4AF81E");
  centerGlow.addColorStop(1, "rgba(42, 180, 18, 0)");
  ctx.fillStyle = centerGlow;
  ctx.beginPath();
  ctx.ellipse(0, 0, 44 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0D100B";
  ctx.beginPath();
  ctx.ellipse(0, 0, 15 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#92FF48";
  ctx.beginPath();
  ctx.ellipse(0, 0, 8 * s, 3.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  for (let imp = 0; imp < 7; imp += 1) {
    const ix = w * (0.37 + imp * 0.032);
    const iy = h * (0.48 - imp * 0.026) + Math.sin(time * 4.8 + imp * 1.4) * 6 * s;
    const isc = (0.29 + imp * 0.056) * s;
    const wingFlap = Math.sin(time * 14 + imp * 1.9) * 14;
    ctx.save();
    ctx.translate(ix, iy);
    ctx.scale(isc, isc);
    ctx.rotate(-0.18 + imp % 2 * 0.14);
    if (imp % 2 === 1) {
      ctx.fillStyle = "rgba(18, 26, 16, 0.85)";
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(-42, -44 - wingFlap);
      ctx.quadraticCurveTo(-24, -18, -14, 4);
      ctx.moveTo(8, -10);
      ctx.lineTo(48, -42 - wingFlap * 0.8);
      ctx.quadraticCurveTo(28, -16, 16, 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#0C0E0B";
    ctx.beginPath();
    ctx.moveTo(-18, -8);
    ctx.lineTo(-36, -26);
    ctx.lineTo(-14, -20);
    ctx.quadraticCurveTo(-24, -36, -24, -50);
    ctx.lineTo(-4, -26);
    ctx.quadraticCurveTo(10, -38, 16, -48);
    ctx.lineTo(12, -20);
    ctx.lineTo(40, -30);
    ctx.lineTo(24, -4);
    ctx.lineTo(36, 24);
    ctx.lineTo(12, 14);
    ctx.lineTo(22, 46);
    ctx.lineTo(2, 22);
    ctx.lineTo(-14, 48);
    ctx.lineTo(-24, 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#8CFF48";
    ctx.beginPath();
    ctx.ellipse(-2, -16, 3.6, 2.2, 0.25, 0, Math.PI * 2);
    ctx.ellipse(7, -17, 3.2, 2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  const fgBob = Math.sin(time * 2.4) * 4 * s;
  const axeSwing = Math.sin(time * 2.4) * 0.12;
  ctx.translate(w * 0.47, h * 0.57 + fgBob);
  ctx.scale(s * 0.98, s * 0.98);
  const fgFlame = ctx.createRadialGradient(-8, -46, 10, -8, -36, 148);
  fgFlame.addColorStop(0, `rgba(112, 255, 52, ${0.52 * pulse})`);
  fgFlame.addColorStop(0.52, "rgba(38, 184, 18, 0.2)");
  fgFlame.addColorStop(1, "rgba(18, 86, 10, 0)");
  ctx.fillStyle = fgFlame;
  ctx.beginPath();
  ctx.arc(-8, -36, 148, 0, Math.PI * 2);
  ctx.fill();
  const fgGrad = ctx.createLinearGradient(-115, -135, 95, 135);
  fgGrad.addColorStop(0, "#232E22");
  fgGrad.addColorStop(0.42, "#101510");
  fgGrad.addColorStop(1, "#060806");
  ctx.fillStyle = fgGrad;
  ctx.beginPath();
  ctx.moveTo(-64, -70);
  ctx.bezierCurveTo(-104, -84, -128, -112, -140, -154);
  ctx.quadraticCurveTo(-108, -118, -68, -96);
  ctx.bezierCurveTo(-92, -116, -100, -136, -104, -158);
  ctx.quadraticCurveTo(-72, -124, -42, -100);
  ctx.lineTo(-22, -148);
  ctx.lineTo(2, -104);
  ctx.lineTo(30, -164);
  ctx.lineTo(44, -96);
  ctx.lineTo(74, -134);
  ctx.lineTo(66, -78);
  ctx.lineTo(106, -46);
  ctx.lineTo(128, 22);
  ctx.lineTo(106, 36);
  ctx.lineTo(84, -18);
  ctx.lineTo(54, -28);
  ctx.lineTo(38, 18);
  ctx.lineTo(64, 72);
  ctx.lineTo(82, 128);
  ctx.lineTo(56, 132);
  ctx.lineTo(40, 80);
  ctx.lineTo(12, 34);
  ctx.lineTo(-4, 76);
  ctx.lineTo(-34, 130);
  ctx.lineTo(-56, 126);
  ctx.lineTo(-28, 68);
  ctx.lineTo(-18, 22);
  ctx.lineTo(-44, -6);
  ctx.lineTo(-68, 36);
  ctx.lineTo(-106, 86);
  ctx.lineTo(-124, 72);
  ctx.lineTo(-94, 24);
  ctx.lineTo(-108, -14);
  ctx.lineTo(-76, -24);
  ctx.lineTo(-86, -42);
  ctx.lineTo(-76, -56);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(116, 255, 58, ${0.72 * pulse})`;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-24, -62);
  ctx.lineTo(-8, -34);
  ctx.lineTo(14, -22);
  ctx.moveTo(22, -68);
  ctx.lineTo(12, -32);
  ctx.lineTo(20, 4);
  ctx.stroke();
  ctx.strokeStyle = "rgba(132, 255, 72, 0.78)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-136, -148);
  ctx.quadraticCurveTo(-102, -110, -68, -94);
  ctx.moveTo(28, -158);
  ctx.lineTo(40, -98);
  ctx.stroke();
  ctx.save();
  ctx.translate(-104, 74);
  ctx.rotate(axeSwing);
  ctx.fillStyle = "#141B14";
  ctx.beginPath();
  ctx.moveTo(2, -4);
  ctx.lineTo(-56, 48);
  ctx.quadraticCurveTo(-86, 20, -72, -28);
  ctx.lineTo(-34, 2);
  ctx.lineTo(12, -20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#74FF3C";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-56, 48);
  ctx.quadraticCurveTo(-86, 20, -72, -28);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#7CFF3E";
  ctx.beginPath();
  ctx.moveTo(-84, -44);
  ctx.lineTo(-68, -48);
  ctx.lineTo(-74, -36);
  ctx.closePath();
  ctx.fill();
  const fgEyeFlare = ctx.createLinearGradient(-96, -64, -50, -64);
  fgEyeFlare.addColorStop(0, "rgba(132, 255, 68, 0)");
  fgEyeFlare.addColorStop(0.5, `rgba(222, 255, 168, ${0.95 * pulse})`);
  fgEyeFlare.addColorStop(1, "rgba(132, 255, 68, 0)");
  ctx.fillStyle = fgEyeFlare;
  ctx.beginPath();
  ctx.ellipse(-72, -64, 24, 2.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#DCFF98";
  ctx.beginPath();
  ctx.moveTo(-82, -64);
  ctx.lineTo(-63, -69);
  ctx.lineTo(-68, -58);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.save();
  const infHover = Math.cos(time * 2.2) * 5 * s;
  ctx.translate(w * 0.69, h * 0.67 + infHover);
  ctx.scale(s * 0.92, s * 0.92);
  const infFire = ctx.createRadialGradient(0, -12, 14, 0, -4, 138);
  infFire.addColorStop(0, `rgba(196, 255, 108, ${0.96 * pulse})`);
  infFire.addColorStop(0.42, `rgba(68, 242, 24, ${0.86 * pulse})`);
  infFire.addColorStop(0.76, "rgba(26, 152, 12, 0.34)");
  infFire.addColorStop(1, "rgba(16, 68, 10, 0)");
  ctx.fillStyle = infFire;
  ctx.beginPath();
  ctx.arc(0, -4, 138, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(116, 255, 48, ${0.72 * pulse})`;
  for (let fl = -2; fl <= 2; fl += 1) {
    const fx = fl * 32;
    const fLift = Math.sin(time * 7.5 + fl * 1.4) * 14;
    ctx.beginPath();
    ctx.moveTo(fx - 14, -46);
    ctx.quadraticCurveTo(fx - 4, -92 - fLift, fx + 4, -118 - fLift);
    ctx.quadraticCurveTo(fx + 14, -84, fx + 12, -46);
    ctx.closePath();
    ctx.fill();
  }
  const drawBasaltChunk = (pts, rimGlow = true, dy = 0) => {
    ctx.save();
    ctx.translate(0, dy);
    const rockGrad = ctx.createLinearGradient(-40, -60, 40, 60);
    rockGrad.addColorStop(0, "#1D241C");
    rockGrad.addColorStop(0.55, "#0D100D");
    rockGrad.addColorStop(1, "#060706");
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    pts.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
    ctx.closePath();
    ctx.fill();
    if (rimGlow) {
      ctx.strokeStyle = `rgba(124, 255, 62, ${0.8 * pulse})`;
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }
    ctx.restore();
  };
  drawBasaltChunk([
    [-34, -42],
    [32, -46],
    [42, 16],
    [16, 48],
    [-22, 46],
    [-42, 10]
  ]);
  ctx.strokeStyle = "#9CFF52";
  ctx.lineWidth = 5.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(2, -32);
  ctx.lineTo(-4, 0);
  ctx.lineTo(4, 34);
  ctx.moveTo(-22, -12);
  ctx.lineTo(24, -16);
  ctx.moveTo(-20, 12);
  ctx.lineTo(20, 8);
  ctx.stroke();
  ctx.strokeStyle = "#F6FFDC";
  ctx.lineWidth = 2;
  ctx.stroke();
  const boulderFloat = Math.sin(time * 3.8) * 5;
  drawBasaltChunk(
    [
      [-92, -62],
      [-44, -84],
      [-26, -42],
      [-54, -8],
      [-98, -22]
    ],
    true,
    -boulderFloat
  );
  drawBasaltChunk(
    [
      [34, -76],
      [84, -56],
      [94, -14],
      [54, 4],
      [28, -36]
    ],
    true,
    boulderFloat
  );
  drawBasaltChunk(
    [
      [-112, 8],
      [-64, -2],
      [-50, 44],
      [-82, 72],
      [-118, 48]
    ],
    true,
    boulderFloat * 0.7
  );
  drawBasaltChunk(
    [
      [58, 12],
      [102, 4],
      [114, 48],
      [82, 74],
      [52, 46]
    ],
    true,
    -boulderFloat * 0.7
  );
  drawBasaltChunk([
    [-34, -92],
    [4, -108],
    [36, -86],
    [30, -48],
    [-8, -42],
    [-38, -56]
  ]);
  ctx.strokeStyle = "#A6FF58";
  ctx.lineWidth = 6.4;
  ctx.beginPath();
  ctx.moveTo(-24, -68);
  ctx.lineTo(-10, -94);
  ctx.lineTo(18, -82);
  ctx.lineTo(8, -56);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = "#0B0E0A";
  ctx.beginPath();
  ctx.arc(-4, -75, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#EEFFBE";
  ctx.beginPath();
  ctx.arc(-4, -75, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  const wingBeat = Math.sin(time * 2.5) * 18;
  ctx.translate(w * 0.91, h * 0.42 + Math.sin(time * 1.7 + 1.1) * 4 * s);
  ctx.scale(s * 1.18, s * 1.18);
  ctx.save();
  const wingGrad = ctx.createLinearGradient(-240, -220, 40, 40);
  wingGrad.addColorStop(0, "#141B16");
  wingGrad.addColorStop(0.55, "#0B0F0C");
  wingGrad.addColorStop(1, "#1B2E1A");
  ctx.fillStyle = wingGrad;
  ctx.beginPath();
  ctx.moveTo(-18, -110);
  ctx.quadraticCurveTo(-132, -238 - wingBeat, -224, -196 - wingBeat * 1.2);
  ctx.lineTo(-194, -124 - wingBeat * 0.6);
  ctx.quadraticCurveTo(-162, -142 - wingBeat * 0.4, -144, -84);
  ctx.quadraticCurveTo(-116, -108, -94, -56);
  ctx.lineTo(-18, -42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(108, 248, 56, 0.52)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-18, -110);
  ctx.quadraticCurveTo(-132, -238 - wingBeat, -224, -196 - wingBeat * 1.2);
  ctx.stroke();
  ctx.strokeStyle = "#243026";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-138, -192 - wingBeat * 0.8);
  ctx.lineTo(-194, -124 - wingBeat * 0.6);
  ctx.moveTo(-104, -168 - wingBeat * 0.5);
  ctx.lineTo(-144, -84);
  ctx.stroke();
  ctx.restore();
  const dgGrad = ctx.createLinearGradient(-150, -240, 120, 260);
  dgGrad.addColorStop(0, "#28332E");
  dgGrad.addColorStop(0.45, "#121714");
  dgGrad.addColorStop(1, "#070907");
  ctx.fillStyle = dgGrad;
  ctx.beginPath();
  ctx.moveTo(-78, -162);
  ctx.lineTo(-146, -268);
  ctx.lineTo(-96, -214);
  ctx.lineTo(-114, -270);
  ctx.lineTo(-54, -198);
  ctx.lineTo(-22, -248);
  ctx.lineTo(14, -182);
  ctx.bezierCurveTo(64, -192, 118, -124, 134, -20);
  ctx.lineTo(138, 256);
  ctx.lineTo(-42, 256);
  ctx.lineTo(-26, 146);
  ctx.lineTo(-118, 178);
  ctx.lineTo(-144, 152);
  ctx.lineTo(-118, 136);
  ctx.lineTo(-148, 114);
  ctx.lineTo(-76, 84);
  ctx.lineTo(-4, 42);
  ctx.lineTo(-32, -26);
  ctx.lineTo(-84, -46);
  ctx.lineTo(-72, -76);
  ctx.lineTo(-98, -104);
  ctx.lineTo(-88, -138);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#303F39";
  ctx.beginPath();
  ctx.moveTo(-88, -136);
  ctx.lineTo(-34, -152);
  ctx.lineTo(-18, -112);
  ctx.lineTo(-56, -84);
  ctx.lineTo(-86, -106);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#0A0D0B";
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.strokeStyle = `rgba(116, 255, 58, ${0.72 * pulse})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -24);
  ctx.lineTo(28, 36);
  ctx.lineTo(8, 92);
  ctx.moveTo(-54, 108);
  ctx.lineTo(-108, 140);
  ctx.stroke();
  ctx.strokeStyle = "#6EFF3C";
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-136, -252);
  ctx.lineTo(-74, -162);
  ctx.moveTo(-4, -172);
  ctx.lineTo(-26, -112);
  ctx.stroke();
  ctx.fillStyle = "#090C09";
  ctx.beginPath();
  ctx.moveTo(-84, -120);
  ctx.lineTo(-50, -130);
  ctx.lineTo(-52, -106);
  ctx.lineTo(-82, -106);
  ctx.closePath();
  ctx.fill();
  const dgEyeFlare = ctx.createLinearGradient(-102, -116, -34, -116);
  dgEyeFlare.addColorStop(0, "rgba(132, 255, 68, 0)");
  dgEyeFlare.addColorStop(0.5, `rgba(222, 255, 168, ${0.95 * pulse})`);
  dgEyeFlare.addColorStop(1, "rgba(132, 255, 68, 0)");
  ctx.fillStyle = dgEyeFlare;
  ctx.beginPath();
  ctx.ellipse(-68, -116, 34, 3.2, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#B8FF6E";
  ctx.beginPath();
  ctx.moveTo(-79, -116);
  ctx.lineTo(-55, -123);
  ctx.lineTo(-60, -111);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  for (let em = 0; em < 22; em += 1) {
    const eu = (time * 0.34 + em * 0.07) % 1;
    const ex = w * (0.3 + em * 0.09 % 0.68) - eu * w * 0.08;
    const ey = h * (0.94 - eu * 0.86) + Math.sin(eu * Math.PI * 3 + em) * 14 * s;
    const er = (1.6 + em % 3 * 1.4) * s;
    ctx.fillStyle = `rgba(146, 255, 76, ${Math.sin(eu * Math.PI) * 0.82 * pulse})`;
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fill();
  }
  const chasmGrad = ctx.createLinearGradient(0, h * 0.78, 0, h);
  chasmGrad.addColorStop(0, "rgba(72, 248, 28, 0.78)");
  chasmGrad.addColorStop(0.55, "rgba(34, 168, 16, 0.88)");
  chasmGrad.addColorStop(1, "#0F2E0A");
  ctx.fillStyle = chasmGrad;
  ctx.fillRect(0, h * 0.83, w, h * 0.17);
  const crackShift = Math.sin(time * 0.9) * w * 8e-3;
  ctx.fillStyle = "#0D0C0A";
  ctx.beginPath();
  ctx.moveTo(-10, h * 0.82);
  ctx.lineTo(w * 0.28 - crackShift, h * 0.85);
  ctx.lineTo(w * 0.23 - crackShift, h);
  ctx.lineTo(-10, h);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.34, h * 0.87);
  ctx.lineTo(w * 0.62, h * 0.83);
  ctx.lineTo(w * 0.58, h);
  ctx.lineTo(w * 0.38, h);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.68 + crackShift, h * 0.84);
  ctx.lineTo(w + 10, h * 0.78);
  ctx.lineTo(w + 10, h);
  ctx.lineTo(w * 0.64 + crackShift, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
function drawPreludeOracleTerror(ctx, w, h, _palette, time) {
  ctx.save();
  const splashGrad = ctx.createLinearGradient(0, 0, w * 0.36, h * 0.62);
  splashGrad.addColorStop(0, "rgba(255, 252, 245, 0.86)");
  splashGrad.addColorStop(1, "rgba(255, 252, 245, 0)");
  ctx.fillStyle = splashGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w * 0.42, 0);
  ctx.quadraticCurveTo(w * 0.24, h * 0.28, w * 0.14, h * 0.58);
  ctx.lineTo(0, h * 0.68);
  ctx.closePath();
  ctx.fill();
  const slopeGrad = ctx.createLinearGradient(0, h * 0.45, w, h * 0.85);
  slopeGrad.addColorStop(0, "#9B8966");
  slopeGrad.addColorStop(0.5, "#766549");
  slopeGrad.addColorStop(1, "#423625");
  ctx.fillStyle = slopeGrad;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.58);
  ctx.quadraticCurveTo(w * 0.48, h * 0.52, w, h * 0.62);
  ctx.lineTo(w, h * 0.82);
  ctx.lineTo(0, h * 0.82);
  ctx.closePath();
  ctx.fill();
  const treeScale = Math.min(w, h) / 640;
  drawSumieBonsaiTree(ctx, w * 0.86, h * 0.72, treeScale, 1, time, "terror-full");
  drawWhiteCraneGlide(
    ctx,
    w * 0.76,
    h * 0.42 + Math.sin(time * 5.2) * h * 0.016,
    Math.min(w, h) / 1050,
    time * 10.5,
    -1
  );
  ctx.save();
  ctx.translate(w * 0.48, h * 0.74);
  ctx.rotate(0.06);
  drawOrganicBranch(
    ctx,
    [
      { x: -w * 0.2, y: 0 },
      { x: -w * 0.02, y: -2 },
      { x: w * 0.14, y: 1 }
    ],
    Math.max(3.6, w * 48e-4),
    Math.max(3, w * 4e-3),
    "#181410"
  );
  ctx.fillStyle = "#181410";
  ctx.beginPath();
  ctx.moveTo(w * 0.12, 0);
  ctx.lineTo(w * 0.155, -h * 0.022);
  ctx.lineTo(w * 0.195, -h * 0.01);
  ctx.lineTo(w * 0.195, h * 0.012);
  ctx.lineTo(w * 0.155, h * 0.024);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#F5CA3E";
  ctx.beginPath();
  ctx.ellipse(w * 0.165, 0, w * 0.015, h * 0.01, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawYoungShaohaoUpper(ctx, w * 0.62, h * 0.51, Math.min(w, h) / 490, "shocked", time);
  drawJinyuWaterspeaker(ctx, w * 0.35, h * 0.62, Math.min(w, h) / 485, "kneeling", time);
  const waterGrad = ctx.createLinearGradient(0, h * 0.8, 0, h);
  waterGrad.addColorStop(0, "#EBE3D0");
  waterGrad.addColorStop(0.5, "#D4C7A8");
  waterGrad.addColorStop(1, "#AE9D7A");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, h * 0.8, w, h * 0.2);
  for (let s = 0; s < 5; s += 1) {
    const sx = ((time * 0.08 + s * 0.21) % 1.2 - 0.1) * w;
    const sy = h * (0.84 + s % 3 * 0.05);
    ctx.strokeStyle = "rgba(255, 252, 244, 0.72)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + w * 0.14, sy);
    ctx.stroke();
  }
  ctx.restore();
}
function drawPreludeJourneyBegins(ctx, w, h, _palette, time) {
  ctx.save();
  const sunX = w * 0.85;
  const sunY = h * 0.66;
  const sunHalo = ctx.createRadialGradient(sunX, sunY, w * 0.02, sunX, sunY, w * 0.45);
  sunHalo.addColorStop(0, "rgba(255, 251, 234, 0.94)");
  sunHalo.addColorStop(0.32, "rgba(236, 214, 162, 0.5)");
  sunHalo.addColorStop(1, "rgba(222, 198, 148, 0)");
  ctx.fillStyle = sunHalo;
  ctx.fillRect(0, 0, w, h);
  const cloudPuffs = [
    { x: 0.76, y: 0.77, r: 0.15, a: 0.22 },
    { x: 0.89, y: 0.83, r: 0.17, a: 0.25 },
    { x: 0.64, y: 0.88, r: 0.13, a: 0.18 }
  ];
  for (const cp of cloudPuffs) {
    const cg = ctx.createRadialGradient(cp.x * w, cp.y * h, 4, cp.x * w, cp.y * h, cp.r * w);
    cg.addColorStop(0, `rgba(146, 126, 92, ${cp.a})`);
    cg.addColorStop(1, "rgba(146, 126, 92, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cp.x * w, cp.y * h, cp.r * w, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(28, 22, 16, 0.38)";
  for (let d = 0; d < 26; d += 1) {
    const dx = ((d * 37.9 + 15) % 92 + 4) / 100;
    const dy = ((d * 53.1 + 11) % 74 + 6) / 100;
    const rad = Math.max(1.1, w * (11e-4 + d % 4 * 8e-4));
    ctx.beginPath();
    ctx.ellipse(dx * w, dy * h, rad * 1.4, rad * 0.9, d, 0, Math.PI * 2);
    ctx.fill();
  }
  const cliffGrad = ctx.createLinearGradient(0, h * 0.72, w * 0.44, h);
  cliffGrad.addColorStop(0, "#221D18");
  cliffGrad.addColorStop(0.5, "#12100E");
  cliffGrad.addColorStop(1, "#090807");
  ctx.fillStyle = cliffGrad;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.76);
  ctx.quadraticCurveTo(w * 0.1, h * 0.72, w * 0.19, h * 0.74);
  ctx.quadraticCurveTo(w * 0.3, h * 0.78, w * 0.44, h * 0.86);
  ctx.quadraticCurveTo(w * 0.41, h * 0.94, w * 0.37, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  const cliffTreeScale = Math.min(w, h) / 560;
  drawSumieBonsaiTree(ctx, w * 0.16, h * 0.77, cliffTreeScale, 1, time, "cliff-journey");
  const sx = w * 0.33;
  const sy = h * 0.62;
  const sc = Math.min(w, h) / 480;
  const windFlutter = Math.sin(time * 2.6) * 5;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(sc, sc);
  const cloakGrad = ctx.createLinearGradient(-64, -36, 56, 126);
  cloakGrad.addColorStop(0, "#FBF5E6");
  cloakGrad.addColorStop(0.45, "#E4D6B8");
  cloakGrad.addColorStop(0.82, "#B6A584");
  cloakGrad.addColorStop(1, "#7D6E52");
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-40, -32);
  ctx.bezierCurveTo(-66, 6, -78 + windFlutter * 0.6, 62, -68 + windFlutter, 112);
  ctx.bezierCurveTo(-34, 126, 12, 124, 52 + windFlutter * 0.8, 108);
  ctx.bezierCurveTo(46, 62, 42, 14, 32, -32);
  ctx.closePath();
  ctx.fill();
  const cloakFolds = [
    [-26, -12, -46 + windFlutter * 0.7, 110],
    [-4, -8, -14 + windFlutter * 0.6, 114],
    [18, -10, 22 + windFlutter * 0.7, 108]
  ];
  for (const [x1, y1, x2, y2] of cloakFolds) {
    ctx.strokeStyle = "rgba(54, 42, 28, 0.25)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) * 0.5 - 5, (y1 + y2) * 0.5, x2, y2);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255, 248, 212, 0.84)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(32, -32);
  ctx.bezierCurveTo(42, 14, 46, 62, 52 + windFlutter * 0.8, 108);
  ctx.stroke();
  ctx.strokeStyle = "#CFA024";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-54 + windFlutter * 0.7, 88);
  ctx.quadraticCurveTo(-24, 68, -6, 92);
  ctx.quadraticCurveTo(18, 72, 42 + windFlutter * 0.6, 86);
  ctx.stroke();
  const mantleGrad = ctx.createLinearGradient(-56, -36, 72, 42);
  mantleGrad.addColorStop(0, "#2C2722");
  mantleGrad.addColorStop(0.5, "#181512");
  mantleGrad.addColorStop(1, "#0F0D0B");
  ctx.fillStyle = mantleGrad;
  ctx.beginPath();
  ctx.moveTo(-42, -32);
  ctx.bezierCurveTo(-66, -12, -68, 20, -54, 44);
  ctx.quadraticCurveTo(-42, 46, -34, 36);
  ctx.bezierCurveTo(-38, 16, -32, -4, -22, -10);
  ctx.quadraticCurveTo(0, -4, 24, -10);
  ctx.bezierCurveTo(46, -16, 64, -22, 78, -22);
  ctx.quadraticCurveTo(82, -10, 72, -4);
  ctx.bezierCurveTo(54, 4, 38, 8, 28, 6);
  ctx.quadraticCurveTo(36, -14, 32, -32);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 244, 202, 0.56)";
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(22, -12);
  ctx.bezierCurveTo(44, -17, 62, -23, 76, -22);
  ctx.stroke();
  ctx.fillStyle = "#1A1613";
  ctx.beginPath();
  ctx.ellipse(76, -14, 8, 6.5, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#E8BE38";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-26, -30);
  ctx.quadraticCurveTo(0, -18, 26, -30);
  ctx.stroke();
  ctx.fillStyle = "#E8BE38";
  ctx.beginPath();
  ctx.ellipse(-46, 32, 11, 5, 0.28, 0, Math.PI * 2);
  ctx.ellipse(62, -14, 5.5, 10, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#181512";
  ctx.beginPath();
  ctx.ellipse(-18, -74, 10.5, 9.5, -0.25, 0, Math.PI * 2);
  ctx.ellipse(16, -72, 9.5, 8.5, 0.25, 0, Math.PI * 2);
  ctx.fill();
  const backHeadGrad = ctx.createRadialGradient(10, -60, 4, 2, -56, 29);
  backHeadGrad.addColorStop(0, "#FFFBF0");
  backHeadGrad.addColorStop(0.62, "#E2D6BE");
  backHeadGrad.addColorStop(1, "#A69678");
  ctx.fillStyle = backHeadGrad;
  ctx.beginPath();
  ctx.moveTo(2, -80);
  ctx.bezierCurveTo(18, -80, 28, -68, 27, -54);
  ctx.lineTo(31, -46);
  ctx.bezierCurveTo(24, -36, 14, -32, 0, -32);
  ctx.bezierCurveTo(-16, -32, -26, -40, -28, -48);
  ctx.lineTo(-24, -56);
  ctx.bezierCurveTo(-24, -70, -14, -80, 2, -80);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 248, 222, 0.72)";
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(4, -56, 24, -Math.PI * 0.42, Math.PI * 0.22);
  ctx.stroke();
  ctx.fillStyle = "#181512";
  ctx.beginPath();
  ctx.ellipse(-6, -68, 16, 13.5, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ECC442";
  ctx.beginPath();
  ctx.ellipse(-14, -76, 8, 4.5, -0.45, 0, Math.PI * 2);
  ctx.fill();
  drawOrganicBranch(
    ctx,
    [
      { x: -16, y: -74 },
      { x: -32, y: -66 + windFlutter * 0.35 },
      { x: -48, y: -54 + windFlutter * 0.7 }
    ],
    5.8,
    0.9,
    "#181512"
  );
  drawOrganicBranch(
    ctx,
    [
      { x: -14, y: -68 },
      { x: -28, y: -56 + windFlutter * 0.25 },
      { x: -40, y: -42 + windFlutter * 0.5 }
    ],
    3.4,
    0.7,
    "rgba(28, 24, 20, 0.78)"
  );
  ctx.restore();
  ctx.save();
  const sashTop = [];
  const sashBot = [];
  for (let i = 0; i <= 24; i += 1) {
    const u = i / 24;
    const rx = w * (0.41 + u * 0.36);
    const ry = h * (0.58 + u * 0.085) + Math.sin(u * Math.PI * 2.3 - time * 2.8) * h * (0.018 + u * 0.044);
    const halfW = h * (85e-4 * (1 - u * 0.52) + Math.sin(u * Math.PI * 3) * 2e-3);
    sashTop.push({ x: rx, y: ry - halfW });
    sashBot.push({ x: rx, y: ry + halfW });
  }
  const sashGrad = ctx.createLinearGradient(w * 0.41, h * 0.56, w * 0.77, h * 0.68);
  sashGrad.addColorStop(0, "#E8BA28");
  sashGrad.addColorStop(0.5, "#FAD862");
  sashGrad.addColorStop(1, "rgba(235, 191, 44, 0.35)");
  ctx.fillStyle = sashGrad;
  ctx.beginPath();
  sashTop.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  for (let i = sashBot.length - 1; i >= 0; i -= 1) {
    ctx.lineTo(sashBot[i].x, sashBot[i].y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#191613";
  ctx.lineWidth = Math.max(1.8, w * 22e-4);
  ctx.lineCap = "round";
  for (let b = 0; b < 11; b += 1) {
    const drift = (time * 0.045 + b * 0.09) % 0.65;
    const bx = w * (0.42 + drift * 0.85 + b % 3 * 0.04);
    const by = h * (0.68 - drift * 0.34 + Math.sin(b * 2.1 + time * 2.2) * 0.035);
    const wing = Math.sin(time * 7.5 + b * 1.4) * h * 0.011;
    const span = w * (0.012 - b % 3 * 2e-3);
    ctx.beginPath();
    ctx.moveTo(bx - span, by - wing);
    ctx.quadraticCurveTo(bx - span * 0.35, by - Math.abs(wing) * 0.8, bx, by);
    ctx.quadraticCurveTo(bx + span * 0.35, by - Math.abs(wing) * 0.8, bx + span, by - wing);
    ctx.stroke();
  }
  ctx.restore();
}
export {
  drawImperialPagoda,
  drawJinyuWaterspeaker,
  drawOrganicBranch,
  drawPreludeCoronation,
  drawPreludeFelVision,
  drawPreludeImperialValley,
  drawPreludeJinyuOracle,
  drawPreludeJourneyBegins,
  drawPreludeOracleTerror,
  drawSumieBonsaiTree,
  drawWhiteCraneGlide,
  drawYoungShaohaoUpper
};
