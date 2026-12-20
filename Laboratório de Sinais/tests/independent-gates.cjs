const assert = require("node:assert/strict");
require("./launch.cjs")(async (p) => {
  const errors = [],
    requests = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (r.url().startsWith("http")) requests.push(r.url());
  });
  p.setDefaultTimeout(60000);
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
  const run = async () => {
    await p.click("#analyze");
    await wait();
  };
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: 920 });
    await p.goto("http://127.0.0.1:4186/");
    await wait();
    await tab(2);
    for (const lang of ["pt", "en"]) {
      await p.selectOption("#lang", lang);
      await p.selectOption("#kind", { index: 1 });
      assert(await p.isDisabled("#deskew"));
      assert(await p.isVisible("#evaluation"));
      await p.locator("#evaluation").evaluate((d) => (d.open = true));
      assert(
        (await p.innerText("#evaluation summary")).includes(
          lang === "pt" ? "PT-BR" : "English",
        ),
      );
      await p.waitForSelector("#evaluation [data-summary] p");
      assert.match(
        await p.innerText("#evaluation [data-summary]"),
        /Linhas de manuscrito/,
      );
      await run();
      assert.equal(await p.innerText("#detected"), "[ilegível]");
      if (lang === "pt" && width === 1440)
        await p
          .locator("#settings")
          .screenshot({ path: "capturas/validacao-manuscrito.png" });
      await p.selectOption("#kind", { index: 0 });
      assert.equal(await p.locator("#detected").count(), 0);
      assert(await p.isEnabled("#deskew"));
      assert(await p.isHidden("#evaluation"));
    }
    await tab(4);
    for (const mode of ["visual", "audio", "both"]) {
      await p.selectOption("#mod", mode);
      await wait();
      for (const lang of ["pt", "en"]) {
        await p.selectOption("#lang", lang);
        await p.locator("#evaluation").evaluate((d) => (d.open = true));
        assert(
          (await p.innerText("#evaluation summary")).includes(
            lang === "pt" ? "PT-BR" : "English",
          ),
        );
        await p.waitForSelector("#evaluation [data-summary] p");
        const msg = await p.innerText("#evaluation [data-summary]");
        assert.equal(msg.includes("FLEURS"), mode !== "visual");
        assert.equal(msg.includes("Boca visível"), mode !== "audio");
        await run();
        if (lang === "en" && mode === "both" && width === 390)
          await p
            .locator("#settings")
            .screenshot({ path: "capturas/validacao-fala-mobile.png" });
        for (const track of ["visual", "audio"]) {
          const field = p.locator("#hyp" + track);
          if (track === mode || mode === "both")
            assert.equal(await field.inputValue(), "");
          else assert.equal(await field.count(), 0);
        }
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
    }
    await p.click("#clear");
    console.log("OK", width);
  }
  assert.deepEqual(errors, []);
  assert(
    !requests.some(
      (url) =>
        !url.startsWith("http://127.0.0.1:4186/") ||
        (/traineddata|tesseract|onnx|parquet|\.pth/.test(url) && !url.endsWith("/vendor/vad/silero_vad_v6.onnx")),
    ),
  );
  console.log("OK • manual, sem pesos de transcrição ou requisições externas");
}).catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
