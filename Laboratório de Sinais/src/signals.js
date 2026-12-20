export const hits = [
  0.46, 0.78, 1.11, 1.48, 1.74, 2.08, 2.47, 2.85, 3.12, 4.64, 4.92, 5.32, 5.6,
  5.95, 6.31, 6.78, 7.09, 7.44, 9.26, 9.6, 9.93, 10.2, 10.57, 11.02, 11.42,
];
export function sound(type) {
  const rate = 48000,
    data = new Float32Array(12 * rate);
  let seed = 74;
  const noise = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1;
  const sin = (f, t) => Math.sin(2 * Math.PI * f * t);
  for (let i = 0; i < data.length; i++) {
    let t = i / rate;
    if (type === "car") {
      const u = t % (t < 6 ? 0.85 : 0.56);
      data[i] =
        0.06 * sin(106, t) +
        0.035 * sin(212, t) +
        0.012 * noise() +
        0.33 * Math.exp(-u * 12) * sin(t < 6 ? 1420 : 2210, u);
    } else if (type !== "silent" && t < 7.9) data[i] = 0.005 * noise();
  }
  if (type === "keys")
    for (const [j, s] of [...hits, 3.87].entries()) {
      let gain = j === 13 ? 0.012 : 0.45 + 0.3 * noise(),
        decay = s === 3.87 ? 6 : 27 + noise() * 9;
      for (let k = 0; k < rate * 0.55; k++) {
        let t = k / rate;
        data[Math.round(s * rate) + k] +=
          gain *
          Math.exp(-t * decay) *
          (0.64 * noise() + 0.36 * sin(740 + j * 19, t));
      }
    }
  return data;
}
export function wav(type) {
  const a = sound(type),
    b = new ArrayBuffer(44 + a.length * 2),
    v = new DataView(b);
  for (const [p, s] of [
    [0, "RIFF"],
    [8, "WAVEfmt "],
    [36, "data"],
  ])
    for (let i = 0; i < s.length; i++) v.setUint8(p + i, s.charCodeAt(i));
  for (const [p, x] of [
    [4, b.byteLength - 8],
    [16, 16],
    [24, 48000],
    [28, 96000],
    [40, a.length * 2],
  ])
    v.setUint32(p, x, true);
  for (const [p, x] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    v.setUint16(p, x, true);
  a.forEach((x, i) => v.setInt16(44 + i * 2, x * 32767, true));
  return new Blob([b], { type: "audio/wav" });
}
