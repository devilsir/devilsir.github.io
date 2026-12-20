// Only checks the stored report. Does not download or run models.
const assert = require("node:assert/strict");
const report = require("./independent-results.json");
for (const lang of ["pt", "en"]) {
  const { fleurs, videos, silence, videoControls, environmental } =
    report.audio[lang];
  const { lines, video, controls } = report.handwriting[lang];
  const vision = report.visual[lang];
  assert.equal(fleurs.samples, 200);
  assert.equal(lines.samples, 100);
  assert.equal(videos.samples, vision.clear.samples);
  assert.equal(vision.inputs.length, vision.clear.samples);
  for (const item of [
    fleurs,
    videos,
    lines,
    video,
    vision.clear,
    vision.hidden,
    vision.blur,
  ]) {
    assert(item.emitted <= item.samples);
    assert.equal(
      item.coverage,
      Math.round((10000 * item.emitted) / item.samples) / 100,
    );
    assert.equal(
      item.inconclusive,
      Math.round((10000 * (item.samples - item.emitted)) / item.samples) / 100,
    );
    for (const k of ["wer", "cer"]) {
      const answer = item.answers[k],
        all = item.withOmissions[k];
      assert.equal(all.errors - answer.errors, all.total - answer.total);
      for (const m of [answer, all]) {
        assert.equal(
          m.pct,
          m.total ? Math.round((10000 * m.errors) / m.total) / 100 : null,
        );
      }
    }
  }
  for (const neg of [
    silence,
    videoControls,
    environmental,
    controls,
    vision.controls,
  ]) {
    assert.equal(neg.bracketed + neg.unmarked, neg.lexicalOutputs);
    assert.equal(neg.oneToken + neg.multipleTokens, neg.lexicalOutputs);
    assert(neg.lexicalOutputs <= neg.tested);
  }
  const clips = report.clips.filter((c) => c.lang === lang);
  assert.equal(clips.length, videos.samples);
  assert.equal(
    clips.filter((c) => c.hiddenOutput).length,
    vision.hidden.emitted,
  );
  for (const [key, all] of [
    ["audio", videos],
    ["visual", vision.clear],
    ["blur", vision.blur],
  ]) {
    for (const unit of ["wer", "cer"])
      for (const k of ["total", "errors"]) {
        assert.equal(
          clips.reduce((s, c) => s + c[key][unit][k], 0),
          all.answers[unit][k],
        );
      }
  }
  assert.equal(vision.controls.tested, 2);
  assert(
    vision.controls.rawNonempty >=
      vision.controls.unknownOnly + vision.controls.lexicalOutputs,
  );
  assert.equal(environmental.tested, 50);
  assert(silence.unmarked > 0);
  assert(lines.answers.wer.pct > 10);
  assert(vision.clear.samples < 200);
  console.log(lang, "OK");
}
