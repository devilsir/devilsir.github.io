import {summary,negative,ink,speech} from "./score-helpers.mjs";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const root = process.env.VAL;
const read = (n) =>
  JSON.parse(
    fs
      .readFileSync(path.join(root, n + ".json"), "utf8")
      .replace(/^\uFEFF/, ""),
  );
const asr = read("asr-local"),
  vsr = read("vsr-local"),
  ocr = read("ocr-local");
if (fs.existsSync(path.join(root, "extra-local.json")))
  Object.assign(ocr, read("extra-local"));
if (fs.existsSync(path.join(root, "corrected-local.json")))
  Object.assign(ocr, read("corrected-local"));
const refs = read("refs"),
  videos = read("clips").filter((x) => !x.name.startsWith("esc"));
const report = {
  audio: {},
  handwriting: {},
  visual: { pt: null, en: {} },
  clips: [],
};
for (const lang of ["pt", "en"]) {
  const track = (name) => asr[lang + "_" + name];
  const o = (name) => ocr[name]?.text;
  const speechRows = read(lang),
    handRows = read("lines-" + lang);
  assert.equal(new Set(speechRows.map((a) => speech(a.ref))).size, 200);
  assert.equal(new Set(handRows.map((a) => a.sourceId)).size, 100);
  report.audio[lang] = {
    fleurs: summary(speechRows.map((x) => [x.ref, track(x.name)])),
    videos: summary(
      videos
        .slice(0, refs.length)
        .flatMap((v, i) => (v.lang === lang ? [[refs[i], track(v.name)]] : [])),
    ),
    silence: negative([track("zero")]),
    videoControls: negative(["hand-5", "pt1-6.6"].map(track)),
    environmental: negative(
      Array.from({ length: 50 }, (_, i) => track("esc" + i)),
    ),
  };
  report.handwriting[lang] = {
    lines: summary(
      handRows.map((a) => [a.ref, o(a.name)]),
      ink,
    ),
    video: summary(
      lang === "en"
        ? [["quickly", o("quickly")]]
        : [
            ["UMA ÚNICA SÍLABA", o("syllable")],
            ["SERVEM PARA", o("serve")],
          ],
      ink,
    ),
    controls: negative(
      ["paper", "covered"].map((k) => o(lang + "-" + k)),
      ink,
    ),
  };
}
for (const lang of ["pt", "en"]) {
  const video =
    lang === "en"
      ? vsr
      : fs.existsSync(path.join(root, "vsr-pt-local.json"))
        ? read("vsr-pt-local")
        : null;
  if (!video) continue;
  const result = (report.visual[lang] = {});
  const pairs = videos
    .slice(0, refs.length)
    .map((v, i) => ({ ...v, ref: refs[i] }))
    .filter((x) => x.lang === lang);
  if (video.rows.length !== pairs.length) continue;
  for (const [i, row] of video.rows.entries()) {
    assert.equal(row.start, pairs[i].start);
    assert.equal(row.end, pairs[i].end);
    const pair = pairs[i];
    const measure = (value) => summary([[pair.ref, value]]).answers;
    report.clips.push({
      id: pair.name,
      start: row.start,
      end: row.end,
      lang,
      audio: measure(asr[lang + "_" + pair.name]),
      visual: measure(row.clear),
      blur: measure(row.blur),
      hiddenOutput: !!speech(row.hidden),
    });
  }
  for (const key of ["clear", "blur", "hidden"])
    result[key] = summary(video.rows.map((v, i) => [pairs[i].ref, v[key]]));
  const unknownOnly = (x) => /^(?:<unk>\s*)+$/i.test(x.trim());
  result.controls = negative(
    video.negatives.map((x) => (unknownOnly(x) ? "" : x)),
  );
  result.controls.unknownOnly = video.negatives.filter(unknownOnly).length;
  result.controls.rawNonempty = video.negatives.filter((x) => x.trim()).length;
  result.inputs = video.rows.map((v) => v.inputs);
  result.persistedHidden = video.rows.filter(
    (r) => speech(r.clear) && speech(r.hidden) === speech(r.clear),
  ).length;
  result.persistedBlur = video.rows.filter(
    (r) => speech(r.clear) && speech(r.blur) === speech(r.clear),
  ).length;
}
console.log(JSON.stringify(report));
if (process.argv.includes("--save")) {
  for (const l of ["pt", "en"]) {
    assert.equal(report.audio[l].fleurs.samples, 200);
    assert.equal(report.audio[l].videos.samples, l === "pt" ? 2 : 6);
    assert.equal(report.audio[l].videoControls.tested, 2);
    assert.equal(report.audio[l].silence.tested, 1);
    assert.equal(report.handwriting[l].controls.tested, 2);
    assert.equal(report.visual[l].controls.tested, 2);
    for (const mode of ["clear", "blur", "hidden"])
      assert.equal(report.visual[l][mode].samples, l === "pt" ? 2 : 6);
    assert.equal(report.audio[l].environmental.tested, 50);
    assert.equal(report.handwriting[l].lines.samples, 100);
    assert.equal(report.handwriting[l].video.samples, l === "pt" ? 2 : 1);
  }
  fs.writeFileSync(
    "tests/independent-results.json",
    JSON.stringify(report, null, 2) + "\n",
  );
}
