// Explicit test-only download, never called by the site.
const fs = require("node:fs"),
  path = require("node:path");
const file = (n) => path.join(process.env.VAL, n);
const base =
  "https://raw.githubusercontent.com/karolpiczak/ESC-50/33c8ce9eb2cf0b1c2f8bcf322eb349b6be34dbb6/";
async function download(p) {
  const r = await fetch(base + p, { signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw Error(p + " " + r.status);
  return Buffer.from(await r.arrayBuffer());
}
async function main() {
  const csv = (await download("meta/esc50.csv"))
    .toString()
    .split(/\r?\n/)
    .slice(1);
  const sources = new Set(),
    rows = [];
  for (const category of [
    "rain",
    "sea_waves",
    "crackling_fire",
    "wind",
    "thunderstorm",
    "clock_tick",
    "washing_machine",
    "vacuum_cleaner",
    "engine",
    "water_drops",
  ]) {
    let n = 0;
    for (const line of csv) {
      const [filename, , , cat, , src] = line.split(",");
      if (cat !== category || sources.has(src)) continue;
      if (!/^[\w-]+\.wav$/.test(filename)) throw Error(filename);
      sources.add(src);
      rows.push({ filename, category, src });
      if (++n === 5) break;
    }
    if (n !== 5) throw Error(category);
  }
  fs.mkdirSync(file("esc"), { recursive: true });
  const queue = [...rows];
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (queue.length) {
        const { filename } = queue.shift(),
          dest = file("esc/" + filename);
        if (!fs.existsSync(dest)) {
          try {
            fs.writeFileSync(dest, await download("audio/" + filename));
          } catch (e) {
            console.error(e.message);
          }
        }
      }
    }),
  );
  fs.writeFileSync(file("esc.json"), JSON.stringify(rows));
  console.log(
    "ESC",
    rows.filter((r) => fs.existsSync(file("esc/" + r.filename))).length,
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
