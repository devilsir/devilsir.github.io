// Servidor estático mínimo (sem dependências). Uso: node servidor.mjs  →  http://localhost:8765
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.dirname(fileURLToPath(import.meta.url));
const porta = Number(process.env.PORT || process.argv[2] || 8765);
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8' };
http.createServer((req, res) => {
  let p;
  // Um endereço malformado (ex.: /%) derrubava o servidor.
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (p.endsWith('/')) p += 'index.html';
  const arq = path.join(raiz, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
  if (arq !== raiz && !arq.startsWith(raiz + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(arq, (err, data) => {
    if (err) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('não encontrado'); return; }
    res.writeHead(200, { 'content-type': tipos[path.extname(arq)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(data);
  });
}).listen(porta, '127.0.0.1', () => console.log(`Da Terra ao Copo: http://localhost:${porta}`));
