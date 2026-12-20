const fs = require("node:fs"),
  assert = require("node:assert/strict");
require("./launch.cjs")(async (p, b) => {
  let requests = [],
    errors = [],
    passed = [];
  const ok = (x) => {
    console.log("OK", x);
    passed.push(x);
  };
  p.on("request", (r) => {
    if (/^https?:/.test(r.url())) requests.push([r.method(), r.url()]);
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(15000);
  const click = (x) => p.click("#" + x),
    fill = (x, v) => p.fill("#" + x, v),
    text = (x) => p.innerText("#" + x);
  const wait = () =>
    p.waitForFunction(
      () =>
        document.querySelector("#loading").hidden &&
        !document.querySelector("#analyze").disabled,
    );
  const tab = async (i) => {
    await p.locator("nav button").nth(i).click();
    await wait();
  };
  const demo = async (x) => {
    await click("demos");
    await p.click('[data-demo="' + x + '"]');
    await wait();
  };
  const run = async () => {
    await click("analyze");
    await wait();
    assert(!(await p.isVisible("#feedback.error")), await text("feedback"));
  };
  const shot = async (name) => {
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.screenshot({ path: "capturas/" + name + ".png", fullPage: true });
  };
  const save = async (x) => {
    const [d] = await Promise.all([p.waitForEvent("download"), click(x)]);
    return fs.readFileSync(await d.path(), "utf8");
  };
  const err = async (re) => {
    await p.waitForSelector("#feedback.error");
    assert.match(await text("feedback"), re);
  };
  await p.goto("http://127.0.0.1:4186/");
  await wait();
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: width === 390 ? 844 : 950 });
    assert.equal(await p.locator("nav button:visible").count(), 8);
    await tab(0);
    assert.match(await text("results"), /24 detectadas/);
    await shot(width === 390 ? "mobile" : "desktop");
    await click("play");
    await p.waitForFunction(
      () => document.querySelector("#player").currentTime > 0,
    );
    await click("play");
    await p.locator(".finding button").first().click();
    await fill("review", "Som conferido");
    await click("save");
    await click("export");
    assert.equal(
      JSON.parse(await save("json")).entries[0].review,
      "Som conferido",
    );
    await click("close");
    await p.click("#extra summary");
    await fill("typing", "O céu");
    await p.focus("#phrase");
    assert.match(await text("score"), /Encerrado/);
    ok(width + " revisão, JSON, treino e player");
    await demo("silent");
    assert.match(await text("results"), /Inconclusivo/);
    await click("clear");
    assert.equal(await p.locator("#player").getAttribute("src"), null);
    assert.equal(await p.locator(".finding").count(), 0);
    await p.setInputFiles("#file", {
      name: "falha.mp4",
      mimeType: "video/mp4",
      buffer: Buffer.from("nada"),
    });
    await err(/inválido|suportado/);
    let bad = fs.readFileSync("demos/blink.webm"),
      i = bad.indexOf("V_VP9");
    assert(i >= 0);
    bad.write("V_XXX", i);
    await p.setInputFiles("#file", {
      name: "codec.webm",
      mimeType: "video/webm",
      buffer: bad,
    });
    await err(/Codec|suportado/);
    await p.setInputFiles("#file", "demos/blink.webm");
    await err(/áudio ausente/);
    await p.context().clearPermissions();
    await p.context().grantPermissions([], { origin: "http://127.0.0.1:4186" });
    await click("record");
    await click("mic");
    await p.waitForFunction(() =>
      /Permissão|Captura/.test(document.querySelector("#feedback").innerText),
    );
    await err(/Permissão negada/);
    await p
      .context()
      .grantPermissions(["microphone", "camera"], {
        origin: "http://127.0.0.1:4186",
      });
    await click("record");
    await click("cam");
    await p.waitForSelector("#stop");
    await p.waitForTimeout(1250);
    await click("stop");
    await p.waitForFunction(
      () =>
        document.getElementById("filename").textContent === "Gravação local",
    );
    await wait();
    ok(width + " captura e parada com dispositivos simulados");
    ok(
      width +
        " limpeza, silêncio, inválido, codec, sem áudio, permissão negada",
    );
    await p.evaluate(async () => {
      const { wav } = await import("./src/signals.js");
      let head = await wav("silent").slice(0, 44).arrayBuffer(),
        v = new DataView(head),
        count = 128 * 1024 * 1024;
      v.setUint32(4, count + 36, true);
      v.setUint32(40, count, true);
      const dt = new DataTransfer();
      dt.items.add(
        new File(
          [head, ...Array(128).fill(new Uint8Array(1024 * 1024))],
          "grande.wav",
          { type: "audio/wav" },
        ),
      );
      const el = document.querySelector("#file");
      el.files = dt.files;
      el.dispatchEvent(new Event("change"));
    });
    await wait();
    assert.equal(await p.inputValue("#end"), "60");
    await p.evaluate(() => {
      document.querySelector("#analyze").click();
      document.querySelector("#cancel").click();
    });
    assert.match(await text("feedback"), /cancelada/);
    ok(width + " 128 MiB e cancelamento");
    await demo("sync");
    assert.match(await text("results"), /quadros/);
    await click("after");
    await p.waitForFunction(
      () => !document.querySelector("#pts").textContent.endsWith("00:00.000"),
    );
    console.log(await text("pts"), (await text("results")).slice(0, 250));
    await click("before");
    await p.waitForFunction(() =>
      document.querySelector("#pts").textContent.endsWith("00:00.000"),
    );
    await tab(1);
    await click("compare");
    await wait();
    await fill("alerts", "fumaça");
    assert(await p.isVisible("#safety"));
    await click("make");
    assert.match(await save("shop"), /B 6/);
    if (width === 1440) await shot("carro");
    ok(width + " vídeo sincronizado, quadros e carro A/B");
    await tab(2);
    await click("find");
    await wait();
    await run();
    assert.match(await text("detected"), /Café às três/);
    await fill("review", "Café às três.");
    await p.check("#timed");
    await click("save");
    await click("export");
    assert.match(await save("srt"), / --> .*[\s\S]Café/);
    await click("close");
    if (width === 1440) await shot("escrita");
    await demo("script");
    await run();
    assert.match(await text("detected"), /ilegível/);
    await demo("letter");
    await click("find");
    await wait();
    await run();
    assert.match(await text("detected"), /Coffee at three/);
    ok(width + " OCR PT e EN, SRT");
    await tab(3);
    await p.check("#flip");
    await run();
    assert.match(await text("results"), /aproximadamente retangular/);
    await click("target");
    assert.match(await text("known"), /painel/);
    await demo("tiny");
    await run();
    console.log(await text("results"));
    assert.match(await text("results"), /Inconclusivo/);
    await tab(4);
    await run();
    await click("lipSave");
    await click("reveal");
    assert.match(await text("answer"), /pato/);
    for (let v of ["audio", "both", "visual"]) {
      await p.selectOption("#mod", v);
      await wait();
      assert.equal(await p.isVisible("#display"), v !== "audio");
      if (v !== "both")
        assert.equal(await p.locator("#player").getAttribute("src"), null);
      await click("play");
      await p.waitForFunction(
        () => Number(document.querySelector("#seek").value) > 0.05,
      );
      await click("play");
      await run();
      await click("lipSave");
    }
    for (let demoId of ["blur", "angle", "blocked", "move", "still"]) {
      await demo(demoId);
      await run();
      await click("lipSave");
      assert.match(await text("notes"), /Inconclusivo/);
    }
    await demo("en3");
    await run();
    await click("lipSave");
    await click("reveal");
    assert.match(await text("answer"), /window/);
    ok(width + " óptica e revisão de fala");
    await tab(5);
    await run();
    assert.match(await text("results"), /300 ms/);
    await demo("vfr");
    for (let expected of ["00:00.016", "00:00.074", "00:00.100"]) {
      await click("after");
      await p.waitForFunction(
        (e) => document.querySelector("#pts").textContent.endsWith(e),
        expected,
      );
    }
    ok(width + " tempos variáveis");
    await demo("sparse");
    await run();
    assert.match(await text("results"), /não determinável/);
    await tab(6);
    await click("unknown");
    await click("lockGuess");
    await click("saveTracks");
    assert.match(await text("script"), /Roteiro/);
    await tab(7);
    await click("yes");
    await click("solution");
    assert.match(await text("round"), /acerto/);
    await fill("claim", "A cor era azul.");
    await p.selectOption("#verdict", "Contradita");
    await click("classify");
    await err(/Vincule/);
    await p.setInputFiles("#source", {
      name: "teste.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("A cor era verde."),
    });
    await fill("page", "p. 2");
    await click("classify");
    await p.locator(".finding button").first().click();
    assert.match(await text("editor"), /verde/);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    ok(width + " eventos, emoções, roteiro e fontes");
  }
  assert.deepEqual(errors, []);
  assert(
    requests.every(
      ([m, url]) => m === "GET" && url.startsWith("http://127.0.0.1:4186/"),
    ),
  );
  ok("apenas GET locais · " + requests.length);
  fs.writeFileSync(
    "tests/results.json",
    JSON.stringify(
      {
        browser: b.version(),
        fixture: !!process.env.FIXTURE,
        passed,
        requests: [...new Set(requests.map((x) => x.join(" ")))],
      },
      null,
      2,
    ),
  );
});

