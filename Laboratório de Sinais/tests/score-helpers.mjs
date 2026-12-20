import {scores} from "../src/validation.js";
import assert from "node:assert/strict";
const speech = (x) =>
  x
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
const ink = (x) => (x === "[ilegível]" ? "" : x.trim().normalize("NFC"));
const pct = (n, d) => (d ? Math.round((10000 * n) / d) / 100 : null);
function summary(pairs, clean = speech) {
  const available = pairs.filter(([r, s]) => s !== undefined);
  const rows = available.map(([ref, s]) => {
    ref = clean(ref);
    s = clean(s);
    assert(ref.length > 0);
    return { answer: !!s, ...scores(ref, s) };
  });
  const emitted = rows.filter((x) => x.answer);
  const rates = (arr) =>
    Object.fromEntries(
      ["wer", "cer"].map((k) => {
        const [errors, total] = arr.reduce(
          ([e, t], row) => [e + row[k][0], t + row[k][1]],
          [0, 0],
        );
        return [k, { errors, total, pct: pct(errors, total) }];
      }),
    );
  return {
    samples: rows.length,
    emitted: emitted.length,
    coverage: pct(emitted.length, rows.length),
    inconclusive: pct(rows.length - emitted.length, rows.length),
    answers: rates(emitted),
    withOmissions: rates(rows),
  };
}
function negative(list, clean = speech) {
  const raw = list.filter((x) => x !== undefined);
  const values = raw.map(clean);
  const tags = raw.filter(
    (x) => clean(x) && /^(\[.*\]|\(.*\))$/s.test(x),
  ).length;
  const speechLike = raw
    .filter((x) => clean(x) && !/^(\[.*\]|\(.*\))$/s.test(x))
    .map(clean);
  const count = values.filter(Boolean).length;
  return {
    tested: values.length,
    lexicalOutputs: count,
    bracketed: tags,
    unmarked: speechLike.length,
    unmarkedMultiple: speechLike.filter((x) => x.split(/\s+/).length > 1)
      .length,
    oneToken: values.filter((x) => x && x.split(/\s+/).length === 1).length,
    multipleTokens: values.filter((x) => x.split(/\s+/).length > 1).length,
  };
}
export {summary,negative,ink,speech};
