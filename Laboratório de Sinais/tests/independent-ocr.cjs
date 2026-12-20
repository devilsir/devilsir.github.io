// Isolated evaluation in Chrome. The production manuscript gate stays closed.
const fs = require("node:fs"),
  path = require("node:path");
const { execFileSync } = require("node:child_process");
const file = (n) => path.join(process.env.VAL, n);
require("./launch.cjs")(async (p) => {
  await p.goto("http://127.0.0.1:4186/tests/build.html");
  const correction = !!process.env.ONLY_EN;
  const dest = file(
    correction
      ? "corrected-local.json"
      : process.env.EXTRA_OCR
        ? "extra-local.json"
        : "ocr-local.json",
  );
  const rows = fs.existsSync(dest) ? JSON.parse(fs.readFileSync(dest)) : {};
  async function run(name, lang, bytes) {
    if (correction && !name.startsWith("corrected")) return;
    if (process.env.EXTRA_OCR && !["serve", "syllable"].includes(name)) return;
    if (Object.hasOwn(rows, name)) return;
    const result = await p.evaluate(
      async ({ lang, png }) => {
        const { recognize, alignText } = await import("../src/ocr.js");
        const { stats } = await import("../src/frames.js");
        const img = new Image();
        img.src = "data:image/png;base64," + png;
        await img.decode();
        const r = document.createElement("canvas");
        r.width = img.width;
        r.height = img.height;
        r.getContext("2d").drawImage(img, 0, 0);
        const { image, angle } = alignText(r);
        const text =
          stats(r).edge < 0.3 || r.width < 18 || r.height < 22
            ? "[ilegível]"
            : await recognize(
                image,
                lang,
                new AbortController().signal,
                () => {},
              );
        return { text, angle };
      },
      { lang, png: bytes.toString("base64") },
    );
    rows[name] = result;
    fs.writeFileSync(dest, JSON.stringify(rows));
    if (Object.keys(rows).length % 10 === 0)
      console.log("OCR", Object.keys(rows).length);
  }
  function frame(source, start, crop) {
    return execFileSync(
      process.env.FFMPEG,
      [
        "-v",
        "error",
        "-ss",
        String(start),
        "-i",
        file(source + ".webm"),
        "-an",
        "-sn",
        "-vf",
        crop,
        "-frames:v",
        "1",
        "-f",
        "image2pipe",
        "-vcodec",
        "png",
        "-",
      ],
      { maxBuffer: 8e6 },
    );
  }
  await run("quickly", "en", frame("hand", 268.6, "crop=1190:638:60:82"));
  for (const lang of ["en", "pt"]) {
    await run(lang + "-paper", lang, frame("hand", 5, "crop=180:150:820:540"));
    await run(
      lang + "-covered",
      lang,
      frame("hand", 268.6, "crop=1190:638:60:82,drawbox=c=black:t=fill"),
    );
  }
  for (let i = 0; i < 100; i++)
    for (const lang of ["en", "pt"]) {
      const name = lang === "en" ? "corrected" + i : lang + i;
      await run(name, lang, fs.readFileSync(file("lines/" + name + ".png")));
    }
  await run("syllable", "pt", frame("kh", 202, "crop=458:100:582:88"));
  await run("serve", "pt", frame("kh2", 202, "crop=566:108:528:158"));
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
