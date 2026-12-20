// Real clips stay outside the web root. This script checks manual paths, not accuracy.
const assert = require("node:assert/strict"),
  path = require("node:path");
require("./launch.cjs")(async (p, b) => {
  const requests = [],
    errors = [];
  p.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push([r.method(), r.url()]);
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(120000);
  const ready = () =>
    p.waitForFunction(() => document.querySelector("#loading").hidden);
  const tab = async (i) => {
    await p.locator("nav button").nth(i).click();
    await ready();
  };
  const run = async () => {
    await p.click("#analyze");
    await ready();
    assert(
      !(await p.isVisible("#feedback.error")),
      await p.innerText("#feedback"),
    );
  };
  const imported = async (name, lang, start, end) => {
    await p.setInputFiles("#file", path.join(process.env.VAL, name + ".webm"));
    await ready();
    assert(
      !(await p.isVisible("#feedback.error")),
      await p.innerText("#feedback"),
    );
    await p.selectOption("#lang", lang);
    await p.fill("#start", String(start));
    await p.fill("#end", String(end));
    await p.dispatchEvent("#end", "change");
  };
  await p.goto("http://127.0.0.1:4186/");
  await ready();
  console.log("Chrome", b.version());
  await tab(4);
  for (const [name, a, z] of [
    ["en2", 0, 5.32],
    ["en3", 9, 14.12],
    ["en4", 8.6, 16.1],
    ["pt1", 11.65, 20.8],
    ["pt2", 11.65, 19.92],
  ]) {
    const lang = name.slice(0, 2);
    await p.selectOption("#mod","visual");
    await ready();
    await imported(name, lang, a, z);
    let signals=0;
    for (const [i, mode] of ["visual", "audio", "both"].entries()) {
      if (i) {
        await p.selectOption("#mod", mode);
        await ready();
      }
      assert.equal(await p.inputValue("#lang"), lang);
      assert.equal(+(await p.inputValue("#start")), a);
      assert.equal(+(await p.inputValue("#end")), z);
      await run();
      if(mode==="visual")assert.equal(await p.locator("#audioCheck").count(),0);
      else {
        assert.match(await p.innerText("#audioCheck"),/Possível atividade vocal/);
        signals+=await p.locator("#audioCheck button").count();
      }
      if (mode === "both") await p.fill("#hypaudio", "referência manual");
      await p.click("#lipSave");
      assert.equal(await p.locator("#reveal").count(), 0);
      assert.match(await p.innerText("#notes"), /Inconclusivo/);
    }
    assert.equal(await p.locator(".finding").count(), 4+signals);
    console.log(name, "OK");
  }
  await p.click("#clear");
  await tab(2);
  for (const name of ["kh", "kh2", "hand"]) {
    const lang = name === "hand" ? "en" : "pt";
    await imported(name, lang, 0, 5);
    await p.selectOption("#kind", { index: 1 });
    await run();
    assert.equal(await p.innerText("#detected"), "[ilegível]");
    await p.selectOption("#lang", lang === "pt" ? "en" : "pt");
    assert.equal(await p.locator("#detected").count(), 0);
    assert.equal(await p.locator(".finding").count(), 1);
    console.log(name, "OK");
  }
  await p.click("#clear");
  assert.deepEqual(errors, []);
  assert(
    requests.every(
      ([m, u]) =>
        m === "GET" &&
        u.startsWith("http://127.0.0.1:4186/") &&
        (!/traineddata|tesseract|onnx|\.pth/.test(u)||u.endsWith("/vendor/vad/silero_vad_v6.onnx")),
    ),
  );
  console.log("OK • 8 importações locais e anotações");
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
