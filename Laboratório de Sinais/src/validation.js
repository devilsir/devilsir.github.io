export function distance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    let row = [i + 1];
    for (let j = 0; j < b.length; j++)
      row.push(
        Math.min(
          row[j] + 1,
          prev[j + 1] + 1,
          prev[j] + (a[i] !== b[j] ? 1 : 0),
        ),
      );
    prev = row;
  }
  return prev.at(-1);
}
export function scores(ref, actual) {
  const clean = (x) => x.normalize("NFC").replace(/\r/g, "").trim();
  const c = (x) => Array.from(clean(x)),
    w = (x) => clean(x).split(/\s+/).filter(Boolean);
  const measure = (f) => [distance(f(ref), f(actual)), f(ref).length];
  return { cer: measure(c), wer: measure(w) };
}
