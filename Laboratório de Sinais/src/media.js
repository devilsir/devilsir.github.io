import {
  Input,
  BlobSource,
  ALL_FORMATS,
  CanvasSink,
  AudioBufferSink,
} from "../vendor/mediabunny.min.mjs";
export async function open(blob, signal, mode = "both") {
  if (!blob.size) throw Error("Arquivo inválido ou vazio.");
  const input = new Input({
    source: new BlobSource(blob),
    formats: ALL_FORMATS,
  });
  signal.addEventListener("abort", () => input.dispose(), { once: true });
  let audio, video;
  try {
    audio = mode === "visual" ? null : await input.getPrimaryAudioTrack();
    video = mode === "audio" ? null : await input.getPrimaryVideoTrack();
  } catch {
    throw Error(
      "Arquivo inválido ou contêiner não suportado. Tente WAV, MP4 ou WebM.",
    );
  }
  if (!audio && !video)
    throw Error("Mídia sem a faixa necessária para este modo.");
  const a = audio && (await audio.canDecode()),
    v = video && (await video.canDecode());
  if (!a && !v) throw Error("Codec não suportado neste navegador.");
  const duration = Math.max(
    ...(await Promise.all(
      [a && audio, v && video].filter(Boolean).map((t) => t.computeDuration()),
    )),
  );
  if (!(duration > 0 && Number.isFinite(duration)))
    throw Error("Duração não disponível.");
  return {
    input,
    duration,
    audio: a ? new AudioBufferSink(audio) : null,
    video: v ? new CanvasSink(video, { poolSize: 2 }) : null,
    width: video?.displayWidth,
    height: video?.displayHeight,
    first: v ? await video.getFirstTimestamp() : 0,
    warning:
      audio && !a
        ? "Codec de áudio não suportado."
        : video && !v
          ? "Codec de vídeo não suportado."
          : "",
  };
}
export async function readAudio(media, start, end, signal, progress) {
  if (!media.audio)
    throw Error("Faixa de áudio ausente ou codec de áudio não suportado.");
  if (end - start > 60.001)
    throw Error("Selecione até 60 s para análise de áudio.");
  let data,
    rate,
    coverage = 0,
    firstChannel,
    firstEnergy = 0,
    mixEnergy = 0,
    clipped = 0;
  for await (const { buffer, timestamp } of media.audio.buffers(start, end)) {
    signal.throwIfAborted();
    if (!data) {
      rate = buffer.sampleRate;
      data = new Float32Array(Math.ceil((end - start) * rate));
    }
    if (rate !== buffer.sampleRate)
      throw Error("Mudança de taxa de amostragem. Divida o trecho.");
    if (buffer.numberOfChannels > 1)
      firstChannel ??= new Float32Array(data.length);
    const pos = Math.round((timestamp - start) * rate);
    const lo = Math.max(0, -pos),
      hi = Math.min(buffer.length, data.length - pos);
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const a = buffer.getChannelData(ch);
      for (let i = lo; i < hi; i++) {
        data[pos + i] += a[i] / buffer.numberOfChannels;
        if (Math.abs(a[i]) >= 0.999) clipped++;
        if (!ch && firstChannel) {
          firstChannel[pos + i] = a[i];
          firstEnergy += a[i] * a[i];
        }
      }
    }
    coverage += Math.max(0, hi - lo);
    progress((timestamp - start) / (end - start));
  }
  if (!data || !coverage) throw Error("Nenhuma amostra de áudio no intervalo.");
  // Opposed stereo channels can cancel on fold-down. Select a real channel
  // only for a severe loss of energy, and expose that decision to the reviewer.
  if (firstChannel) for (const v of data) mixEnergy += v * v;
  const cancellation = firstEnergy > 0 && mixEnergy < firstEnergy * 0.01;
  if (cancellation) data = firstChannel;
  return {
    data,
    rate,
    start,
    end,
    coverage: coverage / data.length,
    cancellation,
    clipped,
  };
}
export async function step(media, t, dir) {
  const sink = media.video;
  if (!sink) return;
  if (dir < 0) return await sink.getCanvas(Math.max(media.first, t - 0.00005));
  for await (const f of sink.canvases(t, t + 5))
    if (f.timestamp > t + 0.00001) return f;
}
export function recorder(stream, onDone) {
  const rec = new MediaRecorder(stream),
    chunks = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  rec.onstop = () => {
    stream.getTracks().forEach((t) => t.stop());
    onDone(new Blob(chunks, { type: rec.mimeType }));
  };
  rec.start(1000);
  return () => {
    if (rec.state !== "inactive") rec.stop();
    stream.getTracks().forEach((t) => t.stop());
  };
}
