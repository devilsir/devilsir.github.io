// Servidor estático local, só para desenvolvimento e testes.
// Uso: node tests/servidor.mjs [porta]   (padrão 4317)
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const TIPOS = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".png": "image/png",
  ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8", ".json": "application/json",
};

export function servir(porta = 4317) {
  const srv = http.createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p === "/central-pwa-nav.js") { // fica na raiz da Central, fora desta pasta
        res.writeHead(200, { "content-type": TIPOS[".js"] });
        res.end();
        return;
      }
      if (p.endsWith("/")) p += "index.html";
      const arq = normalize(join(RAIZ, p));
      if (!arq.startsWith(RAIZ.endsWith(sep) ? RAIZ : RAIZ + sep)) throw new Error("fora da pasta");
      const corpo = await readFile(arq);
      res.writeHead(200, { "content-type": TIPOS[extname(arq)] ?? "application/octet-stream", "cache-control": "no-store" });
      res.end(corpo);
    } catch {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      res.end("Não encontrado");
    }
  });
  return new Promise((ok, erro) => {
    srv.once("error", erro);
    srv.listen(porta, "127.0.0.1", () => ok(srv));
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const porta = Number(process.argv[2]) || 4317;
  await servir(porta);
  console.log(`Ciência em Cena: http://127.0.0.1:${porta}/`);
}
