export function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
export function crop(frame, r) {
  const c = canvas(r.w, r.h);
  c.getContext("2d").drawImage(
    frame,
    r.x,
    r.y,
    r.w,
    r.h,
    0,
    0,
    c.width,
    c.height,
  );
  return c;
}
// Projective map from a unit square to four clockwise source points.
export function rectify(frame, q) {
  let [a, b, c, d] = q;
  let dist = (p, t) => Math.hypot(p.x - t.x, p.y - t.y);
  let out = canvas(
    Math.max(dist(a, b), dist(c, d)),
    Math.max(dist(a, d), dist(b, c)),
  );
  let dx = b.x - c.x,
    dy = b.y - c.y,
    ex = d.x - c.x,
    ey = d.y - c.y,
    sx = a.x - b.x + c.x - d.x,
    sy = a.y - b.y + c.y - d.y;
  let det = dx * ey - dy * ex;
  if (Math.abs(det) < 1)
    throw Error("Cantos inválidos. Marque o retângulo novamente.");
  let g = (sx * ey - sy * ex) / det,
    h = (dx * sy - dy * sx) / det;
  const ctx = out.getContext("2d"),
    src = frame
      .getContext("2d")
      .getImageData(0, 0, frame.width, frame.height).data;
  let im = ctx.createImageData(out.width, out.height);
  for (let j = 0; j < out.height; j++)
    for (let i = 0; i < out.width; i++) {
      let u = i / out.width,
        v = j / out.height,
        z = 1 + g * u + h * v;
      let get = (k) =>
        Math.floor(
          (a[k] + (b[k] * (1 + g) - a[k]) * u + (d[k] * (1 + h) - a[k]) * v) /
            z,
        );
      let p = 4 * (get("x") + get("y") * frame.width);
      im.data.set(src.subarray(p, p + 4), 4 * (i + j * out.width));
    }
  ctx.putImageData(im, 0, 0);
  return out;
}
export function treat(c, gamma, contrast, flip) {
  const out = canvas(c.width, c.height),
    g = out.getContext("2d");
  if (flip) {
    g.translate(c.width, 0);
    g.scale(-1, 1);
  }
  g.drawImage(c, 0, 0);
  const im = g.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < im.data.length; i += 4)
    for (let k = i; k < i + 3; k++)
      im.data[k] =
        255 * ((Math.pow(im.data[k] / 255, 1 / gamma) - 0.5) * contrast + 0.5);
  g.putImageData(im, 0, 0);
  return out;
}
export function stats(c) {
  const a = c
    .getContext("2d", { willReadFrequently: true })
    .getImageData(0, 0, c.width, c.height).data;
  let white = 0,
    clipped = 0,
    edge = 0,
    mean = 0;
  for (let i = 0; i < a.length; i += 4) {
    const v = (a[i] + a[i + 1] + a[i + 2]) / 3;
    mean += v;
    if (v > 215) white++;
    if (Math.max(a[i], a[i + 1], a[i + 2]) >= 253) clipped++;
    if (i && i % (4 * c.width)) edge += Math.abs(a[i + 1] - a[i - 3]);
  }
  let n = a.length / 4;
  return { white: white / n, clipped, edge: edge / n, mean: mean / n };
}
export async function scan(media, r, start, end, signal, progress, kind) {
  if (!media.video) throw Error("Este recurso precisa de vídeo.");
  if (end - start > 30.001)
    throw Error("Para varrer quadros, escolha até 30 s.");
  const small = canvas(128, 72),
    ctx = small.getContext("2d", { willReadFrequently: true });
  let base,
    prev,
    ref,
    rows = [],
    best;
  for await (const {
    canvas: c,
    timestamp: t,
    duration,
  } of media.video.canvases(start, end)) {
    signal.throwIfAborted();
    if (t < start - 0.0001 || t >= end) continue;
    ctx.drawImage(c, r.x, r.y, r.w, r.h, 0, 0, 128, 72);
    let now = ctx.getImageData(0, 0, 128, 72).data,
      s = stats(small);
    base ??= now;
    prev ??= now;
    ref ??= s;
    let delta = 0,
      change = 0,
      border = 0,
      dark = 0,
      weightY = 0,
      weightX = 0,
      columns = new Uint8Array(128);
    for (let i = 1; i < now.length; i += 4) {
      if (kind === 5 && now[i] < ref.mean * 0.69) {
        const pos = i >> 2;
        dark++;
        weightY += pos >> 7;
        weightX += pos % 128;
        columns[pos % 128]++;
      }
      let diff = Math.abs(now[i] - base[i]);
      delta += diff;
      change += Math.abs(now[i] - prev[i]);
      let k = i >> 2,
        x = k % 128,
        y = k >> 7;
      if (x < 9 || x >= 119 || y < 6 || y >= 66) border += diff;
    }
    let row = {
      t,
      duration,
      change: change / 9216,
      delta: delta / 9216,
      border: border / 2616,
      white: s.white,
      edge: s.edge,
      mean: s.mean,
    };
    if (kind === 5 && dark >= 10) {
      row.centerY = weightY / dark / 72;
      row.centerX = weightX / dark / 128;
      row.thickness = columns.sort()[117] / 72;
    }
    rows.push(row);
    if (!best || s.white > best.white + 0.002) best = row;
    prev = now;
    if (rows.length % 5 === 0) progress((t - start) / (end - start));
  }
  if (!rows.length) throw Error("Nenhum quadro decodificado neste trecho.");
  return { rows, best, events: kind === 5 ? brief(rows) : [] };
}
export function brief(rows) {
  let events = [],
    active,
    prev;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (
      row.border > 13 ||
      Math.abs(row.mean - rows[0].mean) > 45 ||
      row.edge < 0.25
    ) {
      // Do not extend an open event into frames after tracking was lost.
      if (active) {
        events.push({ ...active, to: prev.t, valid: false, unfinished: true });
        active = null;
      }
      events.push({ lost: true, t: row.t, to: row.t });
      break;
    }
    if (row.delta > 3.5) {
      if (!active)
        active = {
          t: row.t,
          peak: row.t,
          max: row.delta,
          n: 0,
          gap: prev ? row.t - prev.t : Infinity,
        };
      if (row.delta > active.max) {
        active.peak = row.t;
        active.max = row.delta;
      }
      active.n++;
      active.gap = Math.max(active.gap, row.t - (prev?.t ?? row.t));
    } else if (active) {
      active.to = row.t;
      active.gap = Math.max(active.gap, row.t - prev.t);
      active.valid = active.n >= 3 && active.gap <= 0.08;
      events.push(active);
      active = null;
    }
    prev = row;
  }
  if (active)
    events.push({ ...active, to: prev.t, valid: false, unfinished: true });
  return events;
}

// Sharp boundaries and bounding box of the pixels above a fixed luminance cutoff.
// This measures geometry in the original crop, never the enhanced preview.
export function optics(c) {
  const { width: w, height: h } = c,
    px = c.getContext("2d").getImageData(0, 0, w, h).data;
  let n = 0,
    edges = 0;
  const xs = new Uint32Array(w),
    ys = new Uint32Array(h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (x && Math.abs(px[i + 1] - px[i - 3]) > 45) edges++;
      if (y && Math.abs(px[i + 1] - px[i - 4 * w + 1]) > 45) edges++;
      if ((px[i] + px[i + 1] + px[i + 2]) / 3 <= 215) continue;
      n++;
      xs[x]++;
      ys[y]++;
    }

  // Ignore sparse outlying rows and columns, e.g. bright corner pixels.
  const range = (bins) => {
    const most = bins.reduce((a, b) => Math.max(a, b), 0);
    let l = 0,
      r = bins.length - 1;
    while (l <= r && bins[l] < most * 0.2) l++;
    while (r >= l && bins[r] < most * 0.2) r--;
    return [l, r];
  };
  const [x0, x1] = range(xs),
    [y0, y1] = range(ys);
  const width = x1 - x0 + 1,
    height = y1 - y0 + 1;
  let inside = 0;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const i = (y * w + x) * 4;
      if (px[i] + px[i + 1] + px[i + 2] > 645) inside++;
    }
  const low = Math.min(w, h) < 12 || edges < Math.max(12, (w + h) / 5);
  const rectangular =
    !low &&
    n > w * h * 0.015 &&
    n < 0.88 * w * h &&
    inside / (width * height) > 0.84;
  return { low, rectangular, width, height, edges };
}
export function describeChange(rows, event, part) {
  const a = rows[0],
    b = rows.find((r) => r.t === event.peak);
  if (!b || !a.thickness || !b.thickness)
    return "Contorno insuficiente para medir deslocamento.";
  const key = part === 2 ? "centerX" : part === 4 ? "centerY" : "thickness";
  const label =
    part === 2
      ? "Centro horizontal"
      : part === 4
        ? "Centro vertical"
        : "Espessura vertical";
  const diff = b[key] - a[key];
  const direction =
    Math.abs(diff) < 0.025
      ? "sem direção definida"
      : key === "centerY"
        ? diff < 0
          ? "para cima"
          : "para baixo"
        : key === "centerX"
          ? diff < 0
            ? "para a esquerda"
            : "para a direita"
          : diff < 0
            ? "diminuiu"
            : "aumentou";
  return (
    label +
    " dos pixels escuros em frações do recorte, da referência ao pico · " +
    a[key].toFixed(3) +
    " → " +
    b[key].toFixed(3) +
    " (" +
    direction +
    ")."
  );
}

// Isolated maxima relative to typical movement in this crop. A constant
// stream of motion must not create a pulse every time a timer expires.
export function movementPeaks(rows) {
  const sorted = rows.map((v) => v.change).sort((a, b) => a - b);
  const median = (a) => a[a.length >> 1] || 0;
  const mid = median(sorted);
  const mad = median(
    sorted.map((x) => Math.abs(x - mid)).sort((a, b) => a - b),
  );
  const threshold = Math.max(0.48, mid + 2.5 * mad, 1.35 * mid);
  let chosen = [];
  for (let i = 1; i < rows.length - 1; i++) {
    let v = rows[i];
    if (
      v.change < threshold ||
      v.change <= rows[i - 1].change ||
      v.change < rows[i + 1].change
    )
      continue;
    if (chosen.length && v.t - chosen.at(-1).t <= 0.14) {
      if (v.change > chosen.at(-1).change) chosen[chosen.length - 1] = v;
    } else chosen.push(v);
  }
  return chosen.map((v) => v.t);
}
