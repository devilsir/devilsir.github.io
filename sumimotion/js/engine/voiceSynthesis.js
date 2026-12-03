export const VOICES = [
  { id: "pf_dora", name: "Dora", description: "Voz feminina" },
  { id: "pm_alex", name: "Alex", description: "Voz masculina" },
  { id: "pm_santa", name: "Santa", description: "Voz masculina, tom grave" }
];

export const MAX_VOICE_TEXT = 1800;
export const VOICE_SAMPLE_RATE = 24000;

let worker;
let activeRequest;

export function synthesizeVoice(settings, onProgress) {
  if (activeRequest) return Promise.reject(new Error("Já há uma voz sendo gerada."));
  return new Promise((resolve, reject) => {
    if (!worker) {
      worker = new Worker(new URL("./voiceWorker.js", import.meta.url), { type: "module" });
      worker.onmessage = ({ data }) => {
        if (data.progress) {
          activeRequest?.onProgress?.(data.progress);
          return;
        }
        const request = activeRequest;
        activeRequest = undefined;
        if (data.error) request?.reject(new Error(data.error));
        else request?.resolve(data.samples);
      };
      worker.onerror = (event) => {
        event.preventDefault();
        activeRequest?.reject(new Error("O sintetizador local não pôde ser iniciado. Verifique os arquivos do estúdio."));
        activeRequest = undefined;
        worker.terminate();
        worker = undefined;
      };
    }
    activeRequest = { resolve, reject, onProgress };
    worker.postMessage(settings);
  });
}

export function cancelVoiceSynthesis() {
  if (!activeRequest) return;
  activeRequest.reject(new DOMException("Síntese cancelada.", "AbortError"));
  activeRequest = undefined;
  worker?.terminate();
  worker = undefined;
}

export function encodeWav(samples) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const tag = (offset, value) => {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
  };
  tag(0, "RIFF");
  view.setUint32(4, buffer.byteLength - 8, true);
  tag(8, "WAVE");
  tag(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, VOICE_SAMPLE_RATE, true);
  view.setUint32(28, VOICE_SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tag(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const sample = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, sample * (sample < 0 ? 32768 : 32767), true);
  }
  return new Blob([buffer], { type: "audio/wav" });
}
