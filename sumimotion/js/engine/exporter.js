function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function captureCanvasPng(canvas, filename) {
  canvas.toBlob((blob) => {
    if (blob) {
      downloadBlob(blob, filename);
    }
  }, "image/png");
}
function exportProjectJson(projectName, scenes) {
  const payload = {
    version: 1,
    projectName,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    scenes
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json"
  });
  const slug = projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  downloadBlob(blob, `${slug || "sumimotion-projeto"}.json`);
}
function parseProjectJson(rawText) {
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || !Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
      return null;
    }
    const valid = parsed.scenes.every(
      (s) => typeof s === "object" && s !== null && "id" in s && "layers" in s && "effects" in s && "camera" in s
    );
    if (!valid) return null;
    return {
      projectName: typeof parsed.projectName === "string" ? parsed.projectName : "Projeto Importado",
      scenes: parsed.scenes
    };
  } catch {
    return null;
  }
}
async function recordVideoWebM(options) {
  const fps = options.fps ?? 30;
  const width = options.width ?? 1280;
  const height = options.height ?? 720;
  const offscreen = document.createElement("canvas");
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext("2d");
  if (!ctx) {
    throw new Error("Contexto 2D indispon\xEDvel para exporta\xE7\xE3o de v\xEDdeo.");
  }
  if (typeof MediaRecorder === "undefined" || typeof offscreen.captureStream !== "function") {
    throw new Error("Seu navegador n\xE3o suporta grava\xE7\xE3o direta de v\xEDdeo WebM.");
  }
  const preferredMimes = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm"
  ];
  const mimeType = preferredMimes.find((m) => MediaRecorder.isTypeSupported(m)) ?? "video/webm";
  const stream = offscreen.captureStream(fps);
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 45e5
  });
  const chunks = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
    }
  };
  return new Promise((resolve, reject) => {
    recorder.onerror = () => reject(new Error("Falha ao codificar o v\xEDdeo."));
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType }));
    };
    const totalMs = Math.max(1e3, options.durationSeconds * 1e3);
    const frameInterval = 1e3 / fps;
    let startRealTime = null;
    let lastDrawnFrame = -1;
    recorder.start(250);
    const step = (now) => {
      if (options.signal?.aborted) {
        if (recorder.state !== "inactive") recorder.stop();
        reject(new Error("Exporta\xE7\xE3o cancelada."));
        return;
      }
      if (startRealTime === null) {
        startRealTime = now;
      }
      const elapsedMs = now - startRealTime;
      const frameIndex = Math.floor(elapsedMs / frameInterval);
      if (frameIndex !== lastDrawnFrame) {
        lastDrawnFrame = frameIndex;
        const tSec = Math.min(options.durationSeconds, elapsedMs / 1e3);
        options.renderAtTime(ctx, width, height, tSec);
        options.onProgress?.(Math.min(1, elapsedMs / totalMs));
      }
      if (elapsedMs >= totalMs) {
        options.onProgress?.(1);
        if (recorder.state !== "inactive") {
          recorder.stop();
        }
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
export {
  captureCanvasPng,
  downloadBlob,
  exportProjectJson,
  parseProjectJson,
  recordVideoWebM
};
