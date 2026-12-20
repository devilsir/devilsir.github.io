const { chromium } = require("playwright-core");
module.exports = async (run) => {
  const b = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: [
      "--disable-background-networking",
      "--use-fake-device-for-media-stream",
      "--font-render-hinting=none",
    ],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1440, height: 950 },
      acceptDownloads: true,
    });
    p.on("pageerror", (e) => console.error(e));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text());
    });
    if (process.env.FIXTURE) {
      const path = require("node:path");
      await p.route("**/*", (route) => {
        const u = new URL(route.request().url());
        if (
          u.origin !== "http://127.0.0.1:4186" ||
          route.request().method() !== "GET"
        )
          throw Error(u.href);
        const file = path.resolve(
          "." +
            (u.pathname === "/"
              ? "/index.html"
              : decodeURIComponent(u.pathname)),
        );
        if (!file.startsWith(process.cwd() + path.sep)) throw Error(file);
        return route.fulfill({
          path: file,
          ...(file.endsWith(".mjs") ? { contentType: "text/javascript" } : {}),
        });
      });
    }
    await run(p, b);
  } finally {
    await b.close();
  }
};
