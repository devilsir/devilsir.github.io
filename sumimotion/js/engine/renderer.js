import { drawBuiltinArtLayer } from "./artwork.js";
import {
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
} from "./effects.js";
import { COLOR_PALETTES } from "./presets.js";
import {
  clamp,
  computeCameraTransform,
  computeLayerMotion,
  computeStagedDrawStages,
  easeInOutCubic,
  easeOutQuart,
  resolveActiveDialogueCue
} from "./timeline.js";
const sharedImageCache = /* @__PURE__ */ new Map();
function wrapCanvasText(ctx, text, maxWidth, maxLines = 2) {
  const words = text.trim().split(/\s+/);
  if (words.length === 0) return [];
  const lines = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else if (lines.length + 1 < maxLines) {
      lines.push(current);
      current = words[i];
    } else {
      current = candidate;
    }
  }
  lines.push(current);
  return lines;
}
function drawCalligraphicSeal(ctx, cx, cy, size, color, progress) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size / 100, size / 100);
  ctx.globalAlpha *= progress;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(4, -56);
  ctx.quadraticCurveTo(-8, -32, 6, -12);
  ctx.quadraticCurveTo(18, 6, -14, 24);
  ctx.quadraticCurveTo(22, 34, 10, 56);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-26, -24);
  ctx.quadraticCurveTo(2, -30, 28, -14);
  ctx.moveTo(-24, 4);
  ctx.quadraticCurveTo(0, -4, 22, 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-18, 44, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawTextOverlay(ctx, w, h, scene, localTime) {
  if (!scene.text.enabled) return;
  const palette = COLOR_PALETTES[scene.palette];
  const fadeIn = scene.text.style === "title-card" ? easeOutQuart(clamp(localTime / 0.85, 0, 1)) : clamp(0.88 + localTime * 0.5, 0, 1);
  const fadeOut = scene.duration > 2.2 ? clamp((scene.duration - localTime) / 0.5, 0, 1) : 1;
  const alpha = fadeIn * fadeOut;
  if (alpha <= 0.01) return;
  const activeCue = resolveActiveDialogueCue(scene.text, localTime, scene.duration);
  ctx.save();
  ctx.globalAlpha = alpha;
  if (scene.text.style === "title-card") {
    if (scene.text.showSeal) {
      drawCalligraphicSeal(
        ctx,
        w * 0.5,
        h * 0.49,
        h * 0.36,
        "rgba(182, 151, 74, 0.52)",
        easeOutQuart(clamp(localTime / 0.9, 0, 1))
      );
    }
    if (scene.text.chapterLabel.trim()) {
      ctx.font = `600 ${Math.round(w * 0.022)}px "Cinzel", Georgia, serif`;
      ctx.fillStyle = "#B82E24";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(scene.text.chapterLabel.toUpperCase(), w * 0.5, h * 0.43);
    }
    if (scene.text.title.trim()) {
      const titleReveal = easeOutQuart(clamp((localTime - 0.35) / 1, 0, 1));
      ctx.save();
      ctx.globalAlpha = alpha * titleReveal;
      ctx.font = `700 italic ${Math.round(w * 0.056)}px "Cinzel", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(0,0,0,0.75)";
      ctx.fillText(`'${scene.text.title.trim()}'`, w * 0.5 + 2, h * 0.53 + 3);
      ctx.fillStyle = "#F5EFE2";
      ctx.fillText(`'${scene.text.title.trim()}'`, w * 0.5, h * 0.53);
      ctx.restore();
    }
    if (activeCue && activeCue.text) {
      ctx.save();
      ctx.globalAlpha = alpha * activeCue.cueAlpha;
      ctx.font = `italic 500 ${Math.round(w * 0.02)}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillStyle = "rgba(232, 222, 200, 0.88)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const wrapped = wrapCanvasText(ctx, activeCue.text, w * 0.78, 2);
      wrapped.forEach((line, idx) => {
        ctx.fillText(line, w * 0.5, h * 0.69 + idx * h * 0.044);
      });
      ctx.restore();
    }
  } else if (scene.text.style === "cinematic-lower") {
    const scrim = ctx.createLinearGradient(0, h * 0.64, 0, h);
    scrim.addColorStop(0, "rgba(12, 10, 8, 0)");
    scrim.addColorStop(0.55, "rgba(12, 10, 8, 0.56)");
    scrim.addColorStop(1, "rgba(12, 10, 8, 0.88)");
    ctx.fillStyle = scrim;
    ctx.fillRect(0, h * 0.64, w, h * 0.36);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    if (scene.text.chapterLabel.trim()) {
      ctx.font = `600 ${Math.round(w * 0.013)}px "Cinzel", Georgia, serif`;
      ctx.fillStyle = palette.highlight;
      ctx.fillText(scene.text.chapterLabel.toUpperCase(), w * 0.055, h * 0.775);
    }
    if (scene.text.title.trim()) {
      ctx.font = `700 ${Math.round(w * 0.028)}px "Cinzel", Georgia, serif`;
      ctx.fillStyle = "#F7F1E5";
      ctx.fillText(scene.text.title, w * 0.055, h * 0.835);
    }
    if (activeCue && activeCue.text) {
      ctx.save();
      ctx.globalAlpha = alpha * activeCue.cueAlpha;
      const prefix = activeCue.speaker ? `${activeCue.speaker.toUpperCase()}: ` : "";
      ctx.font = `italic 500 ${Math.round(w * 0.021)}px "Cormorant Garamond", Georgia, serif`;
      const wrapped = wrapCanvasText(ctx, `${prefix}${activeCue.text}`, w * 0.88, 2);
      ctx.fillStyle = "rgba(242, 234, 218, 0.94)";
      wrapped.forEach((line, idx) => {
        ctx.fillText(line, w * 0.055, h * 0.892 + idx * h * 0.044);
      });
      ctx.restore();
    }
  } else if (scene.text.style === "subtitle-only" && activeCue && activeCue.text) {
    if (w < 260) {
      ctx.restore();
      return;
    }
    const scrim = ctx.createLinearGradient(0, h * 0.72, 0, h);
    scrim.addColorStop(0, "rgba(10, 8, 6, 0)");
    scrim.addColorStop(0.45, "rgba(10, 8, 6, 0.56)");
    scrim.addColorStop(1, "rgba(10, 8, 6, 0.86)");
    ctx.fillStyle = scrim;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.save();
    ctx.globalAlpha = alpha * activeCue.cueAlpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const fontSize = Math.max(12, Math.round(w * 0.022));
    ctx.font = `italic 600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
    const wrapped = wrapCanvasText(ctx, activeCue.text, w * 0.84, 2);
    const lineHeight = h * 0.047;
    const baseY = wrapped.length > 1 ? h * 0.885 : h * 0.91;
    if (activeCue.speaker) {
      const speakerY = baseY - (wrapped.length > 1 ? h * 0.048 : h * 0.052);
      ctx.font = `700 ${Math.max(10, Math.round(w * 0.0125))}px "Cinzel", Georgia, serif`;
      ctx.fillStyle = "rgba(0, 0, 0, 0.82)";
      ctx.fillText(activeCue.speaker.toUpperCase(), w * 0.5 + 1, speakerY + 1.5);
      ctx.fillStyle = "#E0BE74";
      ctx.fillText(activeCue.speaker.toUpperCase(), w * 0.5, speakerY);
    }
    ctx.font = `italic 600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
    wrapped.forEach((line, idx) => {
      const ly = baseY + idx * lineHeight;
      ctx.fillStyle = "rgba(0, 0, 0, 0.88)";
      ctx.fillText(line, w * 0.5 + 1.5, ly + 2);
      ctx.fillStyle = "#F7F1E5";
      ctx.fillText(line, w * 0.5, ly);
    });
    ctx.restore();
  }
  ctx.restore();
}
function renderSingleScene(ctx, w, h, scene, localTime, options = {}) {
  const palette = COLOR_PALETTES[scene.palette] ?? COLOR_PALETTES["parchment-gold"];
  const mouseOffset = options.mouseOffset ?? { x: 0, y: 0 };
  const imageCache = options.imageCache ?? sharedImageCache;
  const lightningPulse = computeLightningPulse(localTime, scene.effects.lightning);
  const camera = computeCameraTransform(scene.camera, localTime, scene.duration, lightningPulse);
  const staged = computeStagedDrawStages(
    localTime,
    Boolean(scene.effects.stagedDraw) && !options.skipStagedDraw,
    scene.effects.stagedDrawDuration ?? 3.2
  );
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  if (staged.active) {
    drawBareParchmentCanvas(ctx, w, h, palette);
    drawStagedInkSketchPass(ctx, w, h, palette, staged.sketch, staged.finish);
  } else {
    ctx.fillStyle = palette.skyTop;
    ctx.fillRect(0, 0, w, h);
  }
  for (let i = 0; i < scene.layers.length; i += 1) {
    const layer = scene.layers[i];
    if (!layer.visible || layer.opacity <= 0.01) continue;
    const motion = computeLayerMotion(layer, localTime, camera, mouseOffset);
    const drawTransformedLayer = (alphaOverride, blendOverride) => {
      ctx.save();
      ctx.globalAlpha = clamp(alphaOverride ?? motion.opacity, 0, 1);
      if (blendOverride) {
        ctx.globalCompositeOperation = blendOverride;
      } else if (layer.blendMode) {
        ctx.globalCompositeOperation = layer.blendMode;
      }
      ctx.translate(w * 0.5 + motion.offsetX * w, h * 0.5 + motion.offsetY * h);
      ctx.rotate(motion.rotation);
      ctx.scale(motion.scale, motion.scale);
      ctx.translate(-w * 0.5, -h * 0.5);
      drawBuiltinArtLayer(
        ctx,
        layer.kind,
        w,
        h,
        palette,
        localTime,
        motion.revealProgress,
        layer,
        imageCache
      );
      ctx.restore();
    };
    if (!staged.active) {
      drawTransformedLayer();
    } else if (layer.depth <= 0.45) {
      if (staged.wash > 0.01) {
        ctx.save();
        applyStagedBrushClip(ctx, w, h, staged.wash, i + 1, "wash");
        drawTransformedLayer(motion.opacity * clamp(staged.wash * 1.3, 0, 1));
        ctx.restore();
      }
    } else if (layer.depth <= 1.15) {
      if (staged.sketch > 0.05 && staged.detail < 0.98) {
        const ghostAlpha = motion.opacity * 0.38 * staged.sketch * (1 - staged.detail * 0.72);
        if (ghostAlpha > 0.01) {
          ctx.save();
          applyStagedBrushClip(ctx, w, h, staged.sketch, i + 2, "stroke");
          drawTransformedLayer(ghostAlpha, palette.id === "imperial-lacquer" ? "screen" : "multiply");
          ctx.restore();
        }
      }
      if (staged.detail > 0.01) {
        ctx.save();
        applyStagedBrushClip(ctx, w, h, staged.detail, 6, "stroke");
        drawTransformedLayer();
        ctx.restore();
      }
    } else {
      if (staged.finish > 0.01) {
        ctx.save();
        applyStagedBrushClip(ctx, w, h, staged.finish, i + 9, "stroke");
        drawTransformedLayer(motion.opacity * staged.finish);
        ctx.restore();
      }
    }
    if (i === Math.max(0, Math.floor(scene.layers.length * 0.5) - 1)) {
      drawSunbeams(ctx, w, h, scene.effects.sunbeams * staged.finish, localTime, palette);
    }
  }
  if (staged.active) {
    if (staged.wash > 0.04 && staged.wash < 0.94) {
      drawStagedWashRim(ctx, w, h, staged.wash, 1, palette);
    }
    if (staged.detail > 0.03 && staged.detail < 0.97) {
      drawStagedBrushFrontier(ctx, w, h, staged.detail, 6, palette);
    } else if (staged.sketch > 0.14 && staged.wash < 0.88) {
      drawStagedBrushFrontier(ctx, w, h, staged.sketch, 2, palette);
    }
  }
  const fxWeight = staged.active ? staged.finish : 1;
  drawWaterRipplesEffect(ctx, w, h, scene.effects.waterRipples * fxWeight, localTime, palette);
  drawWindRibbons(ctx, w, h, scene.effects.windRibbons * fxWeight, localTime, palette);
  drawGoldenSilkRibbon(ctx, w, h, (scene.effects.goldenRibbon ?? 0) * fxWeight, localTime);
  drawShaTendrils(ctx, w, h, scene.effects.shaTendrils * fxWeight, localTime);
  drawFearThorns(ctx, w, h, (scene.effects.fearThorns ?? 0) * fxWeight, localTime);
  drawAngerFlames(ctx, w, h, (scene.effects.angerFlames ?? 0) * fxWeight, localTime);
  drawPigmentSplatters(
    ctx,
    w,
    h,
    (scene.effects.inkSplatter ?? 0) * fxWeight,
    localTime,
    palette
  );
  drawInkCrackShockwaves(
    ctx,
    w,
    h,
    (scene.effects.inkCrackShockwave ?? 0) * fxWeight,
    localTime,
    palette
  );
  drawFelMeteors(ctx, w, h, (scene.effects.felMeteors ?? 0) * fxWeight, localTime);
  drawAmberSapRain(ctx, w, h, (scene.effects.amberRain ?? 0) * fxWeight, localTime);
  drawSacredMist(ctx, w, h, (scene.effects.sacredMist ?? 0) * fxWeight, localTime);
  drawCherryPetalsAndBirds(ctx, w, h, (scene.effects.cherryPetals ?? 0) * fxWeight, localTime);
  drawStormAndLightning(
    ctx,
    w,
    h,
    scene.effects.stormRain * fxWeight,
    lightningPulse * fxWeight,
    localTime
  );
  drawWindParticles(
    ctx,
    w,
    h,
    scene.effects.particles * fxWeight,
    scene.effects.particleKind,
    localTime
  );
  if (scene.effects.paintStyle && scene.effects.paintStyle !== "sumi-watercolor" || (scene.effects.colorBloom ?? 0) > 0.01) {
    applyPaintStyleAndColorBloom(
      ctx,
      w,
      h,
      scene.effects.paintStyle,
      options.skipStagedDraw ? 0 : scene.effects.colorBloom,
      localTime,
      palette,
      getStyleScratchCanvas(w, h)
    );
  }
  if (scene.effects.brushBorder) {
    drawAnimatedBrushBorder(ctx, w, h, localTime);
  }
  if (!options.skipPostProcess) {
    drawParchmentAndVignette(
      ctx,
      w,
      h,
      scene.effects.parchmentGrain,
      scene.effects.inkVignette
    );
  }
  drawTextOverlay(ctx, w, h, scene, localTime);
  ctx.restore();
}
const scratchCanvasPool = /* @__PURE__ */ new Map();
const styleScratchCanvasPool = /* @__PURE__ */ new Map();
function getScratchCanvas(w, h) {
  if (typeof document === "undefined") return null;
  const key = `${w}x${h}`;
  let canvas = scratchCanvasPool.get(key);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    if (scratchCanvasPool.size > 6) {
      scratchCanvasPool.clear();
    }
    scratchCanvasPool.set(key, canvas);
  }
  return canvas;
}
function getStyleScratchCanvas(w, h) {
  if (typeof document === "undefined") return null;
  const key = `${w}x${h}`;
  let canvas = styleScratchCanvasPool.get(key);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    if (styleScratchCanvasPool.size > 6) {
      styleScratchCanvasPool.clear();
    }
    styleScratchCanvasPool.set(key, canvas);
  }
  return canvas;
}
function renderSceneWithTransition(ctx, w, h, currentScene, localTime, nextScene, transitionProgress, options = {}) {
  if (!nextScene || transitionProgress <= 1e-3 || currentScene.transition === "cut") {
    renderSingleScene(ctx, w, h, currentScene, localTime, options);
    return;
  }
  const t = easeInOutCubic(transitionProgress);
  const type = currentScene.transition;
  if (type === "lacquer-fade") {
    const veilAlpha = t < 0.5 ? t * 2 : (1 - t) * 2;
    if (t < 0.5) {
      renderSingleScene(ctx, w, h, currentScene, localTime, options);
    } else {
      renderSingleScene(ctx, w, h, nextScene, transitionProgress * 0.85, options);
    }
    ctx.save();
    ctx.fillStyle = `rgba(9, 8, 7, ${veilAlpha})`;
    ctx.fillRect(0, 0, w, h);
    const goldShimmer = Math.pow(Math.sin(t * Math.PI), 2);
    if (goldShimmer > 0.05) {
      const shimmerGrad = ctx.createRadialGradient(
        w * (0.35 + t * 0.3),
        h * 0.5,
        w * 0.02,
        w * 0.5,
        h * 0.5,
        w * 0.42
      );
      shimmerGrad.addColorStop(0, `rgba(218, 174, 72, ${0.22 * goldShimmer})`);
      shimmerGrad.addColorStop(1, "rgba(218, 174, 72, 0)");
      ctx.fillStyle = shimmerGrad;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
    return;
  }
  if (type === "white-water-flash") {
    const flash = Math.sin(t * Math.PI);
    if (t < 0.5) {
      renderSingleScene(ctx, w, h, currentScene, localTime, options);
    } else {
      renderSingleScene(ctx, w, h, nextScene, transitionProgress * 0.85, options);
    }
    ctx.save();
    const waterGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.04, w * 0.5, h * 0.5, w * 0.78);
    waterGrad.addColorStop(0, `rgba(255, 254, 250, ${Math.min(0.98, flash * 1.15)})`);
    waterGrad.addColorStop(0.55, `rgba(244, 244, 238, ${Math.min(0.94, flash * 0.96)})`);
    waterGrad.addColorStop(1, `rgba(226, 232, 224, ${Math.min(0.88, flash * 0.85)})`);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = `rgba(255, 255, 255, ${flash * 0.92})`;
    ctx.lineCap = "round";
    for (let s = 0; s < 6; s += 1) {
      const yBase = h * (0.14 + s * 0.145);
      const shift = (t - 0.5) * w * (0.76 + s * 0.13);
      ctx.lineWidth = Math.max(7, w * (0.017 + s % 2 * 0.011));
      ctx.beginPath();
      ctx.moveTo(-w * 0.1 + shift, yBase);
      ctx.bezierCurveTo(
        w * 0.3 + shift,
        yBase - h * 0.14,
        w * 0.65 + shift,
        yBase + h * 0.12,
        w * 1.12 + shift,
        yBase - h * 0.04
      );
      ctx.stroke();
    }
    ctx.fillStyle = `rgba(255, 255, 252, ${flash * 0.85})`;
    for (let d = 0; d < 18; d += 1) {
      const dx = ((d * 0.17 + t * 0.75) % 1.1 - 0.05) * w;
      const dy = ((d * 0.23 + 0.08) % 0.86 + 0.07) * h;
      const dr = Math.max(1.8, w * (22e-4 + d % 3 * 12e-4));
      ctx.beginPath();
      ctx.ellipse(dx, dy, dr * 2.1, dr * 0.9, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const scratch = getScratchCanvas(w, h);
  if (!scratch) {
    renderSingleScene(ctx, w, h, currentScene, localTime, options);
    return;
  }
  const sctx = scratch.getContext("2d");
  if (!sctx) {
    renderSingleScene(ctx, w, h, currentScene, localTime, options);
    return;
  }
  const fastOpts = { ...options, skipPostProcess: true };
  renderSingleScene(ctx, w, h, currentScene, localTime, fastOpts);
  renderSingleScene(sctx, w, h, nextScene, transitionProgress * 0.85, fastOpts);
  ctx.save();
  if (type === "ink-bleed") {
    if (t >= 0.99) {
      ctx.drawImage(scratch, 0, 0);
    } else {
      const maxR = Math.hypot(w, h) * 0.64;
      const blobs = [
        { x: 0.5, y: 0.5, delay: 0, scale: 1.08 },
        { x: 0.22, y: 0.34, delay: 0.07, scale: 0.92 },
        { x: 0.78, y: 0.64, delay: 0.11, scale: 0.96 },
        { x: 0.34, y: 0.78, delay: 0.15, scale: 0.86 },
        { x: 0.76, y: 0.28, delay: 0.14, scale: 0.88 }
      ];
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < blobs.length; i += 1) {
        const b = blobs[i];
        const lp = Math.max(0, Math.min(1, (t - b.delay) / (1 - b.delay)));
        if (lp <= 0.01) continue;
        traceOrganicBleedBlob(ctx, b.x * w, b.y * h, lp * maxR * b.scale * 1.12, lp * maxR * b.scale * 0.92, i * 2.1 + 0.8);
      }
      ctx.clip();
      ctx.globalAlpha = Math.min(1, t * 1.35);
      ctx.drawImage(scratch, 0, 0);
      ctx.restore();
      const rimFade = Math.sin(t * Math.PI);
      for (let i = 0; i < blobs.length; i += 1) {
        const b = blobs[i];
        const lp = Math.max(0, Math.min(1, (t - b.delay) / (1 - b.delay)));
        if (lp <= 0.03 || lp >= 0.95) continue;
        ctx.strokeStyle = `rgba(22, 18, 14, ${0.26 * rimFade})`;
        ctx.lineWidth = Math.max(12, w * 0.022);
        ctx.beginPath();
        traceOrganicBleedBlob(ctx, b.x * w, b.y * h, lp * maxR * b.scale * 1.12, lp * maxR * b.scale * 0.92, i * 2.1 + 0.8);
        ctx.stroke();
      }
      ctx.globalAlpha = t * 0.4;
      ctx.drawImage(scratch, 0, 0);
    }
  } else if (type === "brush-wipe") {
    const wipeX = w * (-0.14 + t * 1.46);
    const curvePts = [];
    const bands = 32;
    for (let i = 0; i <= bands; i += 1) {
      const frac = i / bands;
      const flow = Math.sin(frac * Math.PI * 1.45 + 0.6) * w * 0.052 + Math.cos(frac * Math.PI * 3.1) * w * 0.016;
      curvePts.push({
        x: wipeX - frac * w * 0.2 + flow,
        y: frac * h
      });
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-w * 0.05, 0);
    ctx.lineTo(curvePts[0].x, curvePts[0].y);
    for (let i = 1; i < curvePts.length - 1; i += 1) {
      const xc = (curvePts[i].x + curvePts[i + 1].x) * 0.5;
      const yc = (curvePts[i].y + curvePts[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(curvePts[i].x, curvePts[i].y, xc, yc);
    }
    const lastPt = curvePts[curvePts.length - 1];
    ctx.lineTo(lastPt.x, lastPt.y);
    ctx.lineTo(-w * 0.05, h);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(scratch, 0, 0);
    ctx.restore();
    const fade = Math.sin(t * Math.PI);
    drawDryBrushStroke(ctx, curvePts, Math.max(12, w * 0.024), "#12100E", {
      bristles: 8,
      dryGapColor: "rgba(244, 236, 218, 0.42)",
      seed: 2.1,
      taperStart: 0.7,
      taperEnd: 0.7,
      alpha: 0.92 * Math.max(0.35, fade)
    });
    ctx.fillStyle = `rgba(18, 16, 14, ${0.74 * fade})`;
    for (let d = 2; d < curvePts.length - 2; d += 4) {
      const p = curvePts[d];
      const lead = w * (0.02 + d * 5 % 4 * 0.012);
      const rad = Math.max(1.8, w * (22e-4 + d % 3 * 1e-3));
      ctx.beginPath();
      ctx.ellipse(p.x + lead, p.y, rad * 2.2, rad * 0.88, 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === "watercolor-bloom") {
    const maxR = Math.hypot(w, h) * 0.62;
    const pools = [
      { x: 0.5, y: 0.48, delay: 0, scale: 1.12 },
      { x: 0.2, y: 0.34, delay: 0.08, scale: 0.96 },
      { x: 0.82, y: 0.32, delay: 0.11, scale: 0.98 },
      { x: 0.28, y: 0.76, delay: 0.15, scale: 0.94 },
      { x: 0.76, y: 0.74, delay: 0.18, scale: 0.98 },
      { x: 0.52, y: 0.2, delay: 0.14, scale: 0.88 }
    ];
    if (t >= 0.99) {
      ctx.drawImage(scratch, 0, 0);
    } else {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < pools.length; i += 1) {
        const p = pools[i];
        const lp = Math.max(0, Math.min(1, (t - p.delay) / (1 - p.delay)));
        if (lp <= 0.01) continue;
        traceOrganicBleedBlob(ctx, p.x * w, p.y * h, lp * maxR * p.scale * 1.15, lp * maxR * p.scale * 0.92, i * 1.9 + 0.5);
      }
      ctx.clip();
      ctx.drawImage(scratch, 0, 0);
      ctx.restore();
      const rimFade = Math.sin(t * Math.PI);
      const nextPal = COLOR_PALETTES[nextScene.palette] ?? COLOR_PALETTES["parchment-gold"];
      for (let i = 0; i < pools.length; i += 1) {
        const p = pools[i];
        const lp = Math.max(0, Math.min(1, (t - p.delay) / (1 - p.delay)));
        if (lp <= 0.03 || lp >= 0.96) continue;
        ctx.strokeStyle = nextPal.id === "fel-vision" ? `rgba(74, 232, 24, ${0.34 * rimFade})` : `rgba(218, 172, 66, ${0.34 * rimFade})`;
        ctx.lineWidth = Math.max(10, w * 0.02);
        ctx.beginPath();
        traceOrganicBleedBlob(ctx, p.x * w, p.y * h, lp * maxR * p.scale * 1.15, lp * maxR * p.scale * 0.92, i * 1.9 + 0.5);
        ctx.stroke();
        ctx.strokeStyle = `rgba(38, 30, 22, ${0.26 * rimFade})`;
        ctx.lineWidth = Math.max(1.8, w * 28e-4);
        ctx.stroke();
      }
    }
  } else if (type === "ink-ribbon-sweep") {
    const frontX = w * (-0.18 + t * 1.48);
    const curvePts = [];
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const frac = i / steps;
      const sx = frontX + Math.sin(frac * Math.PI * 1.85) * w * 0.14 - frac * w * 0.12;
      curvePts.push({ x: sx, y: frac * h });
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-w * 0.05, 0);
    for (const pt of curvePts) ctx.lineTo(pt.x, pt.y);
    ctx.lineTo(-w * 0.05, h);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(scratch, 0, 0);
    ctx.restore();
    const fade = Math.sin(t * Math.PI);
    drawDryBrushStroke(ctx, curvePts, Math.max(20, w * 0.042), "#100E0C", {
      bristles: 8,
      dryGapColor: "rgba(248, 244, 234, 0.56)",
      seed: 3.4,
      taperStart: 0.75,
      taperEnd: 0.75,
      alpha: 0.95 * Math.max(0.3, fade)
    });
    const whitePts = curvePts.map((pt) => ({ x: pt.x - w * 9e-3, y: pt.y }));
    drawDryBrushStroke(ctx, whitePts, Math.max(5.5, w * 0.011), "#FAF6EC", {
      bristles: 4,
      seed: 1.7,
      taperStart: 0.65,
      taperEnd: 0.65,
      alpha: 0.88 * Math.max(0.25, fade)
    });
    ctx.fillStyle = `rgba(16, 14, 12, ${0.7 * fade})`;
    for (let i = 2; i < curvePts.length - 2; i += 4) {
      const pt = curvePts[i];
      ctx.beginPath();
      ctx.ellipse(pt.x + w * 0.032, pt.y, w * 65e-4, w * 24e-4, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  const blendedGrain = currentScene.effects.parchmentGrain * (1 - t) + nextScene.effects.parchmentGrain * t;
  const blendedVignette = currentScene.effects.inkVignette * (1 - t) + nextScene.effects.inkVignette * t;
  drawParchmentAndVignette(ctx, w, h, blendedGrain, blendedVignette);
}
export {
  renderSceneWithTransition,
  renderSingleScene
};
