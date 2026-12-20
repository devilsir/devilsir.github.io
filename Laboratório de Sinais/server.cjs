const http = require("node:http"),
  fs = require("node:fs"),
  path = require("node:path");
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".wasm": "application/wasm",
  ".json": "application/json",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".webm": "video/webm",
  ".wav": "audio/wav",
  ".md": "text/plain; charset=utf-8",
  ".png": "image/png",
};
const port = Number(process.argv[2] || 4186);
http
  .createServer((req, res) => {
    const fail = (code) => {
      res.writeHead(code);
      res.end();
    };
    if (!["GET", "HEAD"].includes(req.method)) return fail(405);
    try {
      const url = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      const p = path.resolve(
        __dirname,
        "." + (url === "/" ? "/index.html" : url),
      );
      if (!p.startsWith(__dirname + path.sep) || !fs.statSync(p).isFile())
        return fail(404);
      const size = fs.statSync(p).size;
      res.writeHead(200, {
        "Content-Type": types[path.extname(p)] || "application/octet-stream",
        "Content-Length": size,
        "Cache-Control": "no-store",
        "Cross-Origin-Resource-Policy": "same-origin",
        "Referrer-Policy": "no-referrer",
      });
      if (req.method === "HEAD") res.end();
      else fs.createReadStream(p).pipe(res);
    } catch {
      fail(404);
    }
  })
  .listen(port, "127.0.0.1", () =>
    console.log("http://127.0.0.1:" + port + "/"),
  );
