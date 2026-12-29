// Chrome sem janela controlado por CDP, sem dependências.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.json': 'application/json', '.wasm': 'application/wasm' };

export function serve(root, port = 0) {
  return new Promise((ok) => {
    const s = http.createServer((q, r) => {
      let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(root, p);
      if (!f.startsWith(path.resolve(root)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      const b = fs.readFileSync(f);
      const h = { 'content-type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' };
      const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
      if (m) { const a = +m[1], z = m[2] ? +m[2] : b.length - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${z}/${b.length}`, 'content-length': z - a + 1 }); return r.end(b.subarray(a, z + 1)); }
      r.writeHead(200, { ...h, 'content-length': b.length }); r.end(b);
    });
    s.listen(port, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() }));
  });
}

export async function launch({ width = 1280, height = 1024, gpu = false, args = [] } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eq-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', `--user-data-dir=${dir}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars', gpu ? '--use-angle=d3d11' : '--disable-gpu', `--window-size=${width},${height}`, ...args, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  process.on('exit', () => spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' }));
  const ws = await new Promise((ok, no) => { let b = ''; proc.stderr.on('data', (d) => { b += d; const m = /ws:\/\/\S+/.exec(b); if (m) ok(m[0]); }); proc.on('exit', () => no(new Error('chrome saiu: ' + b))); });
  const base = new URL(ws).host;
  const list = await (await fetch(`http://${base}/json`)).json();
  const sock = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((ok) => (sock.onopen = ok));
  let id = 0; const wait = new Map(); const on = new Map(); const errors = [];
  sock.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console: ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) errors.push(`${m.params.response.status} ${m.params.response.url}`);
    (on.get(m.method) || []).forEach((f) => f(m.params));
  };
  const send = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, { ok, no }); sock.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  const page = {
    send, errors,
    on: (m, f) => on.set(m, [...(on.get(m) || []), f]),
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    size: (w, h, mobile = false, dpr = 1) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile }),
    motion: (v) => send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: v }] }),
    async goto(u) { const p = new Promise((r) => { const f = () => { r(); }; on.set('Page.loadEventFired', [f]); }); await send('Page.navigate', { url: u }); await p; },
    async eval(x) { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
    async shot(file, opt = {}) { const { data } = await send('Page.captureScreenshot', { format: file.endsWith('.jpg') ? 'jpeg' : 'png', ...(file.endsWith('.jpg') ? { quality: 86 } : {}), ...opt }); fs.writeFileSync(file, Buffer.from(data, 'base64')); return file; },
    async close() { try {  } catch {} spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 300)); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} setTimeout(() => process.exit(0), 150); },
  };
  await page.size(width, height);
  return page;
}
export const GAME = path.resolve(import.meta.dirname, '../..');
