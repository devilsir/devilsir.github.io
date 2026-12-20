let script;
const asset = (p) => new URL("../vendor/" + p, import.meta.url).href;
export async function recognize(canvas, lang, signal, progress) {
  script ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = asset("tesseract.min.js");
    s.onload = resolve;
    s.onerror = () => reject(Error("OCR local indisponível."));
    document.head.append(s);
  });
  await script;
  signal.throwIfAborted();
  const worker = await Tesseract.createWorker(
    lang === "pt" ? "por" : "eng",
    1,
    {
      workerPath: asset("worker.min.js"),
      corePath: asset("tesseract-core-lstm.wasm.js"),
      langPath: asset("").slice(0, -1),
      workerBlobURL: false,
      cacheMethod: "none",
      logger: (m) => {
        if (!signal.aborted) progress(m.progress * 0.8);
      },
    },
  );
  const stop = () => worker.terminate();
  try {
    signal.throwIfAborted();
    await worker.setParameters({ tessedit_pageseg_mode: "6" });
    const out = await Promise.race([
      worker.recognize(canvas),
      new Promise((_, reject) =>
        signal.addEventListener("abort", () => reject(signal.reason), {
          once: true,
        }),
      ),
    ]);
    return out.data.text.trim() || "[ilegível]";
  } finally {
    stop();
  }
}

// Estimate a baseline from horizontal projections of foreground pixels.
// Only use strong, non-extreme optima, without consulting text or a dictionary.
export function alignText(original) {
  const unchanged = { image: original, angle: 0 };
  const w = original.width,
    h = original.height;
  if (w < 60 || h < 24 || w * h > 12000000) return unchanged;
  const factor = Math.min(1, 500 / w, 300 / h);
  const preview = document.createElement("canvas");
  const width = (preview.width = Math.round(w * factor)),
    height = (preview.height = Math.round(h * factor));
  const ctx = preview.getContext("2d");
  ctx.drawImage(original, 0, 0, width, height);
  const px = ctx.getImageData(0, 0, width, height).data,
    values = new Uint8Array(width * height);
  let sum = 0,
    min = 255,
    max = 0;
  for (let i = 0; i < values.length; i++) {
    const v = (values[i] =
      px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114);
    sum += v;
    min = Math.min(min, v);
    max = Math.max(max, v);
  }
  if (max - min < 50) return unchanged;
  const pivot = (max + min) / 2,
    light = sum / values.length > pivot;
  const xs = [],
    ys = [];
  for (let i = 0; i < values.length; i++)
    if (values[i] < pivot === light) {
      xs.push(i % width);
      ys.push(Math.floor(i / width));
    }
  if (xs.length < 80 || xs.length > values.length * 0.36) return unchanged;
  function score(degrees) {
    const slope = Math.tan((degrees * Math.PI) / 180),
      bins = new Float64Array(height + width + 2);
    for (let j = 0; j < xs.length; j++) {
      const z = ys[j] + width / 2 - slope * xs[j],
        i = Math.floor(z),
        f = z - i;
      bins[i] += 1 - f;
      bins[i + 1] += f;
    }
    let total = 0;
    for (let bin of bins) total += bin * bin;
    return total;
  }
  let best = score(0),
    zero = best,
    angle = 0;
  for (let d = -14; d <= 14; d += 0.5) {
    const s = score(d);
    if (s > best) {
      best = s;
      angle = d;
    }
  }
  if (best < zero * 1.09 || Math.abs(angle) < 1.5 || Math.abs(angle) >= 14)
    return unchanged;
  const theta = (-angle * Math.PI) / 180,
    cos = Math.cos(theta),
    sin = Math.abs(Math.sin(theta));
  const image = document.createElement("canvas");
  image.width = Math.ceil(w * cos + h * sin) + 14;
  image.height = Math.ceil(h * cos + w * sin) + 14;
  const g = image.getContext("2d");
  const bg = light ? max : min;
  g.fillStyle = "rgb(" + [bg, bg, bg].join(",") + ")";
  g.fillRect(0, 0, image.width, image.height);
  g.translate(image.width / 2, image.height / 2);
  g.rotate(theta);
  g.drawImage(original, -w / 2, -h / 2);
  return { image, angle: -angle };
}
