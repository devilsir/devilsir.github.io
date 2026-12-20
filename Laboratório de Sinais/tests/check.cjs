require("./launch.cjs")(async (p) => {
  await p.goto("http://127.0.0.1:4186/tests/build.html");
  await p.exposeFunction("report", console.log);
  const result = await p.evaluate(async () => {
    const { open, readAudio } = await import("../src/media.js"),
      { crop, scan } = await import("../src/frames.js"),
      { inspect, compareHits } = await import("../src/audio.js"),
      { wav, hits } = await import("../src/signals.js"),
      { recognize } = await import("../src/ocr.js"),
      { scores } = await import("../src/validation.js");
    let results = {};
    for (let id of [
      "keys",
      "car",
      "silent",
      "blink",
      "sparse",
      "shift",
      "shadow",
      "cover",
      "gesture",
      "paper",
      "letter",
      "script",
      "cursive",
    ]) {
      const ctrl = new AbortController(),
        s = ctrl.signal;
      const audio = ["keys", "car", "silent"].includes(id);
      const media = await open(
        audio
          ? wav(id)
          : await (await fetch("../demos/" + id + ".webm")).blob(),
        s,
      );
      if (audio) {
        let a = await inspect(
          await readAudio(media, 0, 12, s, () => {}),
          id === "car",
          s,
        );
        results[id] = {
          count: a.events.length,
          ...(id === "keys"
            ? compareHits(
                a.events.map((x) => x.t),
                hits,
              )
            : {}),
          peaks: a.events.map((x) => [x.t, x.hz]),
        };
      } else if (["paper", "letter", "script", "cursive"].includes(id)) {
        let lang = ["paper", "script"].includes(id) ? "pt" : "en",
          ref =
            lang === "pt"
              ? "Café às três.\nAção e luz!"
              : "Coffee at three.\nLight and air!";
        results[id] = [];
        for (let t of [0.5, 3]) {
          const f = await media.video.getCanvas(t),
            c = crop(f.canvas, { x: 68, y: 72, w: 627, h: 177 });
          let text = await recognize(c, lang, s, () => {});
          results[id].push({ t, text, ...scores(ref, text) });
        }
      } else {
        let m = await scan(
          media,
          id === "gesture"
            ? { x: 289, y: 242, w: 190, h: 98 }
            : { x: 262, y: 150, w: 122, h: 64 },
          0,
          4,
          s,
          () => {},
          5,
        );
        results[id] = [m.rows.length, m.events];
      }
      ctrl.abort();
      await report(id, JSON.stringify(results[id]));
    }
    return results;
  });
  require("node:fs").writeFileSync(
    "tests/metrics.json",
    JSON.stringify(result, null, 2),
  );
});
