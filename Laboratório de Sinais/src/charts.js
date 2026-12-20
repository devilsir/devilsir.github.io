export function time(t) {
  const ms = Math.round(t * 1000);
  return (
    String(Math.floor(ms / 60000)).padStart(2, "0") +
    ":" +
    ((ms % 60000) / 1000).toFixed(3).padStart(6, "0")
  );
}
export function scale(canvas) {
  const ratio = devicePixelRatio || 1,
    w = canvas.clientWidth,
    h = canvas.clientHeight;
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const g = canvas.getContext("2d");
  g.scale(ratio, ratio);
  return { g, w, h };
}
export function chart(c, a, motion, markers, from, to, start, end) {
  const { g, w, h } = scale(c),
    H = h - 26,
    mid = H / 2,
    x = (t) => ((t - from) * w) / (to - from);
  g.fillStyle = "#0b131b";
  g.fillRect(0, 0, w, H);
  const line = (x, y, u, v, col, width = 1) => {
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.lineWidth = width;
    g.strokeStyle = col;
    g.stroke();
  };
  g.font = "11px Consolas,monospace";
  let ticks = w > 560 ? 12 : 6;
  for (let j = 0; j <= ticks; j++) {
    let p = (j * w) / ticks;
    line(p, 0, p, H, "#20313e");
    g.fillStyle = "#96a9bd";
    g.textAlign = j === 0 ? "left" : j === ticks ? "right" : "center";
    let t = from + (j * (to - from)) / ticks;
    g.fillText(
      to - from >= 6 && Number.isInteger(t)
        ? time(t).slice(0, 5)
        : t.toFixed(to - from < 0.5 ? 3 : 2),
      p,
      H + 18,
    );
  }
  for (let j = 1; j < 8; j++) line(0, (H * j) / 8, w, (H * j) / 8, "#192b38");
  if (a) {
    for (let e of a.events) {
      g.setLineDash([3, 4]);
      line(x(e.t), 10, x(e.t), H - 3, "#ffb95b70");
      g.setLineDash([]);
      g.fillStyle = "#ffbc66";
      g.beginPath();
      g.arc(x(e.t), 8, 3, 0, 7);
      g.fill();
    }
    const n = a.wave.length,
      step = (a.end - a.start) / n;
    line(x(a.start), mid, x(a.end), mid, "#339eaa");
    for (let j = 0; j < n; j++) {
      const t = a.start + j * step,
        l = x(t),
        u = x(t + step);
      if (u < 0 || l > w) continue;
      let v = (mid * 0.89 * a.wave[j]) / Math.max(a.max, 1e-7);
      line(l, mid - v, l, mid + v, "#44ddd5", Math.max(1, u - l + 0.25));
    }
  }
  if (motion?.length) {
    const max = Math.max(0.001, ...motion.map((v) => v.change));
    g.beginPath();
    for (const v of motion)
      g.lineTo(x(v.t), H - 4 - (v.change / max) * (H * 0.8));
    g.strokeStyle = "#cc9dff";
    g.lineWidth = 2;
    g.stroke();
  }
  g.fillStyle = "#071016ac";
  g.fillRect(0, 0, Math.max(0, x(start)), H);
  g.fillRect(x(end), 0, w, H);
  for (const t of markers) {
    line(x(t), 0, x(t), H, "#f99bba", 2);
    g.fillStyle = "#f99bba";
    g.fillRect(x(t), 1, 10, 7);
  }
}
export function spectrum(c, a) {
  c.width = a.spec.length;
  c.height = 96;
  let g = c.getContext("2d");
  a.spec.forEach((bins, x) =>
    bins.forEach((v, j) => {
      const k = Math.min(1, Math.max(0, (20 * Math.log10(v) + 70) / 70));
      g.fillStyle =
        "rgb(" +
        [10 + 235 * k ** 3, 19 + 216 * k, 27 + 208 * Math.sin(k * 3.13)].join(
          ",",
        ) +
        ")";
      g.fillRect(x, 95 - j, 1, 1);
    }),
  );
}
