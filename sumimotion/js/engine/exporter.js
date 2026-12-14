import { createVoiceRecording, validateVoiceClips } from "./sceneAudio.js";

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
      scenes: parsed.scenes.map(validateVoiceClips)
    };
  } catch {
    return null;
  }
}
function getSupportedVideoFormat(withAudio = false) {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return null;
  }
  const webmCandidates = withAudio
    ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
    : ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  const mp4Candidates = withAudio
    ? ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=h264,aac", "video/mp4"]
    : ["video/mp4;codecs=avc1.42E01E", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4"];
  const mimeType = [...webmCandidates, ...mp4Candidates].find((mime) => MediaRecorder.isTypeSupported(mime));
  if (!mimeType) return null;
  const isMp4 = mimeType.toLowerCase().includes("mp4");
  return {
    mimeType,
    extension: isMp4 ? "mp4" : "webm",
    label: isMp4 ? "MP4" : "WebM"
  };
}
async function recordVideoWebM(options) {
  const fps = options.fps ?? 30;
  const canvas = document.createElement("canvas");
  canvas.width = options.width ?? 1280;
  canvas.height = options.height ?? 720;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Contexto 2D indisponível para exportação de vídeo.");
  if (typeof MediaRecorder === "undefined" || typeof canvas.captureStream !== "function") {
    throw new Error("Seu navegador não suporta gravação de vídeo (WebM/MP4).");
  }
  const { signal } = options;
  signal?.throwIfAborted();
  const voice = await createVoiceRecording(options.voiceScenes ?? [], signal);
  let stream;
  try {
    signal?.throwIfAborted();
    const format = getSupportedVideoFormat(Boolean(voice));
    if (!format) throw new Error("O navegador não oferece codificação de vídeo compatível (WebM ou MP4).");
    const { mimeType } = format;
    stream = canvas.captureStream(fps);
    if (voice) stream.addTrack(voice.track);
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 });
    const durationMs = Math.max(1000, options.durationSeconds * 1000);
    const frameInterval = 1000 / fps;

    return await new Promise((resolve, reject) => {
      const chunks = [];
      let task = 0;
      let startTime;
      let lastFrame = -1;

      function clear() {
        cancelAnimationFrame(task);
        signal?.removeEventListener("abort", abort);
      }

      function fail(error) {
        clear();
        if (recorder.state !== "inactive") recorder.stop();
        reject(error);
      }

      function abort() {
        fail(signal.reason);
      }

      recorder.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
      recorder.onerror = (event) => fail(event.error ?? new Error("Falha ao codificar o vídeo."));
      recorder.onstop = () => {
        clear();
        if (!chunks.length) reject(new Error("A gravação não gerou dados de vídeo."));
        else resolve(new Blob(chunks, { type: recorder.mimeType || mimeType }));
      };
      signal?.addEventListener("abort", abort, { once: true });

      function step(now) {
        try {
          if (startTime === undefined) {
            startTime = now;
            recorder.start(250);
            voice?.start();
          }
          const elapsed = now - startTime;
          const frame = Math.floor(elapsed / frameInterval);
          if (frame !== lastFrame) {
            lastFrame = frame;
            options.renderAtTime(ctx, canvas.width, canvas.height, Math.min(options.durationSeconds, elapsed / 1000));
            options.onProgress?.(Math.min(1, elapsed / durationMs));
          }
          if (elapsed >= durationMs) {
            options.onProgress?.(1);
            recorder.stop();
          } else {
            task = requestAnimationFrame(step);
          }
        } catch (error) {
          fail(error);
        }
      }

      task = requestAnimationFrame(step);
    });
  } finally {
    stream?.getTracks().forEach((track) => track.stop());
    voice?.close();
  }
}
export {
  captureCanvasPng,
  downloadBlob,
  exportProjectJson,
  getSupportedVideoFormat,
  parseProjectJson,
  recordVideoWebM
};
