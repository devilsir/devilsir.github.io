import { jsx } from "react/jsx-runtime";
import { memo, useEffect, useRef } from "react";
import { renderSingleScene } from "../engine/renderer.js";
const THUMB_W = 224;
const THUMB_H = 126;
const MAX_CACHE_ENTRIES = 64;
const thumbnailBitmapCache = /* @__PURE__ */ new Map();
const pendingQueue = [];
let queueRafId = 0;
function buildThumbnailKey(scene, sampleTime) {
  const layerSig = scene.layers.map(
    (l) => `${l.kind}:${l.visible ? 1 : 0}:${l.opacity.toFixed(2)}:${l.scale.toFixed(2)}:${l.x.toFixed(2)}:${l.y.toFixed(2)}:${l.customImageUrl ? l.customImageUrl.length : 0}`
  ).join("|");
  const fx = scene.effects;
  const fxSig = `${fx.windRibbons.toFixed(2)},${fx.shaTendrils.toFixed(2)},${fx.stormRain.toFixed(2)},${fx.lightning ? 1 : 0},${fx.sunbeams.toFixed(2)},${fx.particles.toFixed(2)},${fx.particleKind},${fx.waterRipples.toFixed(2)},${fx.brushBorder ? 1 : 0}`;
  const txt = scene.text;
  const txtSig = txt.style === "title-card" ? `${txt.enabled ? 1 : 0}:${txt.style}:${txt.chapterLabel}:${txt.title}` : `${txt.style}`;
  return `${scene.presetId}::${scene.palette}::${scene.camera.preset}::${sampleTime.toFixed(2)}::${layerSig}::${fxSig}::${txtSig}`;
}
function putCachedBitmap(key, bitmap) {
  if (thumbnailBitmapCache.has(key)) {
    thumbnailBitmapCache.delete(key);
  }
  thumbnailBitmapCache.set(key, bitmap);
  if (thumbnailBitmapCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = thumbnailBitmapCache.keys().next().value;
    if (oldestKey) thumbnailBitmapCache.delete(oldestKey);
  }
}
function flushThumbnailQueue() {
  queueRafId = 0;
  let renderedThisFrame = 0;
  const MAX_PER_FRAME = 2;
  while (pendingQueue.length > 0 && renderedThisFrame < MAX_PER_FRAME) {
    const task = pendingQueue.shift();
    if (!task || task.cancelled) continue;
    const targetCtx = task.targetCanvas.getContext("2d");
    if (!targetCtx) continue;
    let cached = thumbnailBitmapCache.get(task.key);
    if (!cached) {
      const offscreen = document.createElement("canvas");
      offscreen.width = THUMB_W;
      offscreen.height = THUMB_H;
      const offCtx = offscreen.getContext("2d");
      if (offCtx) {
        renderSingleScene(offCtx, THUMB_W, THUMB_H, task.scene, task.sampleTime, {
          mouseOffset: { x: 0, y: 0 },
          skipStagedDraw: true
        });
        putCachedBitmap(task.key, offscreen);
        cached = offscreen;
        renderedThisFrame += 1;
      }
    }
    if (cached) {
      targetCtx.clearRect(0, 0, task.targetCanvas.width, task.targetCanvas.height);
      targetCtx.drawImage(cached, 0, 0, task.targetCanvas.width, task.targetCanvas.height);
    }
  }
  if (pendingQueue.length > 0) {
    queueRafId = requestAnimationFrame(flushThumbnailQueue);
  }
}
function enqueueThumbnailRender(task) {
  pendingQueue.push(task);
  if (!queueRafId && typeof requestAnimationFrame !== "undefined") {
    queueRafId = requestAnimationFrame(flushThumbnailQueue);
  }
}
const SceneThumbnail = memo(function SceneThumbnail2({
  scene,
  sampleTime = 1.8,
  className = ""
}) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const key = buildThumbnailKey(scene, sampleTime);
    const cached = thumbnailBitmapCache.get(key);
    if (cached) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(cached, 0, 0, canvas.width, canvas.height);
      return;
    }
    const task = {
      key,
      scene,
      sampleTime,
      targetCanvas: canvas,
      cancelled: false
    };
    enqueueThumbnailRender(task);
    return () => {
      task.cancelled = true;
    };
  }, [scene, sampleTime]);
  return /* @__PURE__ */ jsx(
    "canvas",
    {
      ref: canvasRef,
      width: THUMB_W,
      height: THUMB_H,
      "aria-hidden": "true",
      className: `block w-full aspect-video rounded bg-[#141210] ${className}`
    }
  );
});
export {
  SceneThumbnail
};
