import { time } from "./charts.js";
export function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
export function subtitle(rows) {
  const fmt = (t) =>
    String(Math.floor(t / 3600)).padStart(2, "0") +
    ":" +
    time(t % 3600).replace(".", ",");
  return rows
    .filter((r) => r.timed && r.review && r.to > r.t)
    .sort((a, b) => a.t - b.t)
    .map((r, i) => [i + 1, fmt(r.t) + " --> " + fmt(r.to), r.review].join("\n"))
    .join("\n\n");
}
