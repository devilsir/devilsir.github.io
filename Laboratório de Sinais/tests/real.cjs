const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const root = process.env.REAL;
const out = process.argv[2] || "tests/real-results.json";
require("./launch.cjs")(async (p, b) => {
  const errors = [],
    requests = [],
    records = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (/^https?:/.test(r.url())) requests.push([r.method(), r.url()]);
  });
  p.setDefaultTimeout(45000);
  await p.goto("http://127.0.0.1:4186/");
  const ready = () =>
    p.waitForFunction(() => document.getElementById("loading").hidden);
  const click = async (s) => {
    await p.click("#" + s);
    await ready();
  };
  await ready();
  const tab = async (k) => {
    await p.locator("nav button").nth(k).click();
    await ready();
  };
  const load = async (name) => {
    await p.setInputFiles("#file", path.join(root, name));
    await ready();
  };
  const measure = async (name, fields = {}) => {
    let d = await p.evaluate(() => {
      const $ = (x) => document.getElementById(x);
      return {
        state: $("feedback").textContent,
        metrics: Array.from(
          document.querySelectorAll(".metric b"),
          (e) => e.innerText,
        ),
        count: document.querySelectorAll(".finding").length,
        visualOnly: Array.from(document.querySelectorAll(".finding")).filter(
          (v) => v.innerText.includes("Movimento sem"),
        ).length,
        result: $("results").innerText.slice(0, 850),
        w: $("display").hidden?null:$("still").width,
        h: $("display").hidden?null:$("still").height,
        ...($("detected") ? { text: $("detected").textContent } : {}),
        end: $("end").value,
        pts: $("pts")?.textContent,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    let result = { name, ...fields, ...d };
    console.log(
      name,
      JSON.stringify([
        d.metrics,
        d.state,
        d.text || d.result.slice(0, 75),
        d.count,
        d.pts,
      ]),
    );
    records.push(result);
    fs.writeFileSync(
      out,
      JSON.stringify(
        {
          chrome: b.version(),
          records,
          errors,
          networkLocal: requests.every(
            ([m, u]) => m === "GET" && u.startsWith("http://127.0.0.1:4186/"),
          ),
        },
        null,
        2,
      ),
    );
    return d;
  };
  const set = async (pairs) =>
    p.evaluate((obj) => {
      for (let [k, v] of Object.entries(obj))
        document.getElementById(k).value = v;
    }, pairs);
  const roi = async ([r0, r1, r2, r3]) => {
    await set({ r0, r1, r2, r3 });
    await p.dispatchEvent("#r3", "change");
  };
  for (let name of [
    "regular.mp4",
    "quiet.mov",
    "opposite.mov",
    "muted.mov",
    "noise.mov",
    "delay.mov",
    "clipping.mov",
    "overload.mov",
    "rotated.mp4",
    "no-track.mp4",
    "ibm.ogg",
    "typing.webm",
  ]) {
    await load(name);
    await measure(name);
  }
  await tab(1);
  for (let name of ["motor.ogg", "vertical.webm"]) {
    await load(name);
    if (await p.isVisible("#compare")) await click("compare");
    await measure(name);
  }
  await tab(2);
  for (let name of [
    "br.webm",
    "talk.webm",
    "writer.webm",
    "dark.mp4",
    "blurred.mp4",
    "small.mp4",
    "angle.mp4",
    "covered.mp4",
  ]) {
    await load(name);
    const t =
      name === "br.webm"
        ? 11
        : name === "talk.webm"
          ? 15
          : name === "writer.webm"
            ? 57
            : 1;
    const r =
      name === "br.webm"
        ? [365, 220, 1190, 378]
        : name === "writer.webm"
          ? [325, 75, 315, 179]
          : name === "small.mp4"
            ? [13, 5, 62, 18]
            : [45, 10, 209, 70];
    await roi(r);
    await p.selectOption("#lang", name === "br.webm" ? "pt" : "en");
    await set({ start: t, end: t + 1 });
    await click("analyze");
    await measure(name, { crop: r, t });
    if (["talk.webm", "br.webm"].includes(name)) {
      const pt = name === "br.webm";
      const second = pt ? 15 : 56,
        area = pt ? [22, 979, 725, 87] : [42, 13, 300, 67];
      await roi(area);
      await set({ start: second, end: second + 1 });
      await click("analyze");
      await measure(name + "-later", { t: second, crop: area });
    }
    if (name === "writer.webm") {
      await p.evaluate(
        () => (document.querySelector("#region details").open = true),
      );
      await click("rectify");
      for (let [x, y] of [
        [346, 76],
        [630, 124],
        [607, 260],
        [323, 211],
      ]) {
        const bounds = await p.locator("#overlay").boundingBox();
        await p
          .locator("#overlay")
          .click({
            position: {
              x: (x * bounds.width) / 854,
              y: (y * bounds.height) / 480,
            },
          });
      }
      await click("analyze");
      await measure("writer-rectified", { t });
    }
  }
  await tab(3);
  await load("talk.webm");
  await roi([267, 135, 135, 58]);
  await set({ start: 15, end: 16 });
  await click("analyze");
  await measure("reflection");
  await tab(4);
  await p.selectOption("#lang", "en");
  await set({ start: 15, end: 17 });
  for (let mode of ["visual", "audio", "both"]) {
    if (mode !== "visual") {
      await p.selectOption("#mod", mode);
      await ready();
    }
    await measure("mode-" + mode, {
      lang: await p.inputValue("#lang"),
      start: await p.inputValue("#start"),
      video: await p.isVisible("#display"),
      native: !!(await p.getAttribute("#player", "src")),
    });
  }
  await tab(5);
  for (let name of ["talk.webm", "sparse.mp4", "variable.mp4"]) {
    await load(name);
    await roi([281, 186, 100, 58]);
    await p.selectOption("#part", { index: 1 });
    const t = name === "talk.webm" ? 15 : 1;
    await set({ start: t, end: t + 3 });
    await click("analyze");
    await measure("movement-" + name);
  }
  await tab(6);
  await click("unknown");
  await click("lockGuess");
  await click("saveTracks");
  await measure("tracks");
  await tab(7);
  await set({ claim: "Exemplo de anotação sem fonte" });
  await click("classify");
  await measure("statement");

  await click("clear");
  await p.setViewportSize({ width: 390, height: 844 });
  await tab(0);
  await load("regular.mp4");
  await measure("mobile-keys");
  await tab(1);
  await load("vertical.webm");
  await click("compare");
  await measure("mobile-car");
  await tab(2);
  await load("br.webm");
  await roi([365, 220, 1190, 378]);
  await set({ start: 11, end: 12 });
  await click("analyze");
  await measure("mobile-pt");
  await click("clear");
  assert.deepEqual(errors, []);
  const get = (k) => records.find((x) => x.name === k);
  const attacks = (k) => Number(get(k).metrics[0]);
  assert(attacks("regular.mp4") > 0);
  for (const variant of [
    "quiet.mov",
    "opposite.mov",
    "rotated.mp4",
    "mobile-keys",
  ])
    assert(Math.abs(attacks(variant) - attacks("regular.mp4")) <= 1);
  for (const silent of ["muted.mov", "noise.mov"])
    assert.equal(attacks(silent), 0);
  assert.match(get("overload.mov").result, /satura/);
  assert.match(get("opposite.mov").result, /Cancelamento/);
  assert.match(get("no-track.mp4").state, /ausente/);
  for (const key of ["small.mp4", "covered.mp4", "blurred.mp4"])
    assert.equal(get(key).text, "[ilegível]");
  for (const key of ["br.webm", "mobile-pt"])
    assert.equal(
      get(key).text,
      "Quais são as vantagens\\nde usar a Wikipédia\\ncom estudantes?".replaceAll(
        "\\n",
        "\n",
      ),
    );
  assert.equal(get("talk.webm").text, "Who am I?");
  assert.deepEqual([get("rotated.mp4").w,get("rotated.mp4").h],[406,720]);
  assert.equal(get("talk.webm-later").text,"Board Platform");
  assert.equal(get("angle.mp4").text, get("talk.webm").text);
  assert.equal(get("dark.mp4").text, get("talk.webm").text);
  assert.equal(get("writer.webm").text,get("writer-rectified").text);
  assert.equal(get("mobile-car").metrics.length,6);
  assert.equal(get("motor.ogg").metrics.length,6);
  assert.match(get("reflection").result,/135 × 58/);
  assert.match(get("movement-variable.mp4").result,/Rastreio interrompido/);
  assert.equal(get("writer-rectified").text, "Here is\nsome text!");
  for (const k of ["visual", "audio", "both"]) {
    const e = get("mode-" + k);
    assert.equal(e.lang, "en");
    assert.equal(e.start, "15");
    assert.equal(e.end, "17");
    assert.equal(e.native, k === "both");
    assert.equal(e.video, k !== "audio");
  }
  assert.match(get("movement-sparse.mp4").result, /não determinável/);
  assert(records.every((r) => !r.overflow));
  assert(
    requests.every(
      ([method, url]) =>
        method === "GET" && url.startsWith("http://127.0.0.1:4186/"),
    ),
  );
  console.log("OK", records.length, "registros de mídias reais");
});
