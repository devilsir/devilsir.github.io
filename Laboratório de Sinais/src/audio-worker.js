function fft(data, pos, rate) {
  const n = 2048,
    re = new Float64Array(n),
    im = new Float64Array(n);
  for (let i = 0, j = 0; i < n; i++) {
    re[j] =
      (data[i + pos] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
    let k = n >> 1;
    while (k && j & k) {
      j ^= k;
      k >>= 1;
    }
    j ^= k;
  }
  for (let len = 2; len <= n; len *= 2) {
    for (let j = 0; j < len / 2; j++) {
      const x = Math.cos((-2 * Math.PI * j) / len),
        y = Math.sin((-2 * Math.PI * j) / len);
      for (let k = j; k < n; k += len) {
        const l = k + len / 2,
          r = re[l] * x - im[l] * y,
          i = re[l] * y + im[l] * x;
        re[l] = re[k] - r;
        im[l] = im[k] - i;
        re[k] += r;
        im[k] += i;
      }
    }
  }
  let bins = new Float32Array(96),
    high = 0,
    peak = 0;
  for (let i = 1; i <= n / 2; i++) {
    let hz = (i * rate) / n,
      amp = Math.hypot(re[i], im[i]) / 512;
    if (amp > high) {
      peak = Math.round(hz);
      high = amp;
    }
    let b = Math.floor((hz / 6000) * 96);
    if (b < 96) bins[b] = Math.max(bins[b], amp);
  }
  return { bins, peak: high > 0.004 ? peak : 0 };
}
function median(values) {
  if (!values.length) return null;
  values.sort((a, b) => a - b);
  const mid = values.length >> 1;
  return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
}
self.onmessage = ({
  data: { data: a, rate, start, end, coverage, cancellation, clipped, car },
}) => {
  const step = Math.round(rate * 0.01),
    levels = [],
    wave = [],
    events = [],
    spec = [];
  let max = 0;
  for (let j = 0; j < a.length; j += step) {
    let energy = 0,
      peak = 0;
    for (let k = j; k < Math.min(a.length, j + step); k++) {
      energy += a[k] * a[k];
      peak = Math.max(peak, Math.abs(a[k]));
    }
    levels.push(Math.sqrt(energy / step));
    wave.push(peak);
    max = Math.max(max, peak);
  }
  const floor =
    [...levels].sort((a, b) => a - b)[Math.floor(levels.length * 0.35)] || 0;
  // Keep levels in source units. The floor tracks recording gain without amplifying playback.
  const gate = Math.max(
    0.00004,
    Math.min(0.009, max * 0.045),
    floor * (car ? 1.45 : 2.1),
  );
  for (let i = 0; i < levels.length; i++) {
    const pre = levels.slice(Math.max(0, i - 6), i);
    let base = pre.length ? pre.reduce((a, b) => a + b, 0) / pre.length : floor;
    if (
      levels[i] < Math.max(gate, base * (car ? 1.45 : 1.9)) ||
      levels[i] < levels[i + 1]
    )
      continue;
    const t = start + (i * step) / rate;
    if (t - (events.at(-1)?.t ?? -1) < 0.105) continue;
    let j = i + 1;
    while (
      j < levels.length &&
      levels[j] > Math.max(floor * 1.25, levels[i] * 0.17)
    )
      j++;
    const hz = car ? fft(a, i * step, rate).peak : null;
    events.push({
      t,
      to: Math.min(end, start + (j * step) / rate),
      db: Math.round(20 * Math.log10(levels[i])),
      hz,
      long: j - i > (0.115 * rate) / step,
    });
  }
  if (car)
    for (let i = 0; i < 400; i++)
      spec.push(fft(a, Math.floor((i * a.length) / 400), rate).bins);
  const gaps = events
    .slice(1)
    .map((e, i) => ({ t: events[i].to, to: e.t, delta: e.t - events[i].t }));
  self.postMessage({
    start,
    end,
    rate,
    coverage,
    gate,
    floor,
    cancellation,
    clipped,
    max,
    wave,
    spec,
    events,
    gaps,
    period: median(gaps.map((g) => g.delta)),
  });
};
