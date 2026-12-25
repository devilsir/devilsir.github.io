// Condutor mínimo de Chrome pelo protocolo de depuração. Sem dependências (Node 22+).
import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const CANDIDATOS = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);

export const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

export async function abrirChrome(extras = []) {
  const exe = CANDIDATOS.find((c) => existsSync(c));
  if (!exe) throw new Error("Chrome ou Edge não encontrado. Defina a variável CHROME.");
  const perfil = await mkdtemp(join(tmpdir(), "cena-"));
  const proc = spawn(exe, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${perfil}`, "--no-first-run",
    "--mute-audio", "--hide-scrollbars", "--disable-extensions", "--disable-background-networking", ...extras, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const base = await new Promise((ok, erro) => {
    let txt = "";
    const t = setTimeout(() => erro(new Error("Chrome não respondeu")), 20000);
    proc.stderr.on("data", (d) => {
      txt += d;
      const m = txt.match(/ws:\/\/([^/]+)\//);
      if (m) { clearTimeout(t); ok(`http://${m[1]}`); }
    });
  });
  return {
    base,
    async fechar() {
      const fim = new Promise((r) => proc.once("exit", r));
      proc.kill();
      await Promise.race([fim, dormir(4000)]);
      await rm(perfil, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }).catch(() => {});
    },
  };
}

export async function novaPagina(chrome, { largura = 1440, altura = 900, movel = false } = {}) {
  const alvo = await (await fetch(`${chrome.base}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(alvo.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let n = 0;
  const espera = new Map();
  const erros = [];
  const pedidos = [];
  ws.addEventListener("message", (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id) {
      const e = espera.get(m.id);
      espera.delete(m.id);
      m.error ? e.erro(new Error(m.error.message)) : e.ok(m.result);
    } else if (m.method === "Runtime.exceptionThrown") erros.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    else if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) erros.push(m.params.args.map((a) => a.value ?? a.description).join(" "));
    else if (m.method === "Log.entryAdded" && m.params.entry.level === "error") erros.push(`${m.params.entry.text} ${m.params.entry.url ?? ""}`);
    else if (m.method === "Network.requestWillBeSent") pedidos.push(m.params.request.url);
  });
  const cmd = (method, params = {}) => new Promise((ok, erro) => {
    const id = ++n;
    espera.set(id, { ok, erro });
    ws.send(JSON.stringify({ id, method, params }));
  });
  for (const d of ["Page", "Runtime", "Log", "Network"]) await cmd(`${d}.enable`);
  const tamanho = (w, hh, mob) => cmd("Emulation.setDeviceMetricsOverride", { width: w, height: hh, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
  await tamanho(largura, altura, movel);
  if (movel) await cmd("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });

  const p = {
    cmd, erros, pedidos, movel, tamanho,
    async js(expr) {
      const r = await cmd("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: false });
      if (r.exceptionDetails) throw new Error(`${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}\n  em: ${expr.slice(0, 160)}`);
      return r.result.value;
    },
    async ir(url, pronto = "!!document.querySelector('#conteudo h1')") {
      await p.js("window.__velha = 1").catch(() => {});
      const r = await cmd("Page.navigate", { url });
      if (r.loaderId) await p.ate("!window.__velha"); // documento novo: o antigo ainda responde por um instante
      await p.ate(pronto);
      await p.js("document.fonts.ready.then(() => true)");
    },
    async ate(expr, ms = 8000) {
      const fim = Date.now() + ms;
      for (;;) {
        try { if (await p.js(expr)) return; } catch { /* navegação em curso */ }
        if (Date.now() > fim) throw new Error(`Tempo esgotado: ${expr}`);
        await dormir(40);
      }
    },
    /** Centro de um elemento, depois de rolar até ele. `texto` filtra pelo conteúdo. */
    async onde(sel, texto = null) {
      const r = await p.js(`(async () => {
        const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => ${texto === null ? "true" : `x.textContent.includes(${JSON.stringify(texto)})`} && x.getClientRects().length);
        if (!e) return null;
        e.scrollIntoView({ block: "center", behavior: "instant" });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        // o painel e o palco deslizam quando a cena para: espera chegarem ao lugar, como uma pessoa faria
        for (let i = 0, a = null, quieto = 0; i < 90 && quieto < 3; i++) {
          const q = e.getBoundingClientRect();
          quieto = a && Math.abs(q.x - a.x) + Math.abs(q.y - a.y) < 0.4 ? quieto + 1 : 0;
          a = q;
          await new Promise((r) => requestAnimationFrame(r));
        }
        const b = e.getBoundingClientRect();
        return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height, off: !!e.disabled };
      })()`);
      if (!r) throw new Error(`Não achei: ${sel} ${texto ?? ""}`);
      return r;
    },
    /** Clique real de mouse, ou toque real quando a página é móvel. */
    async clicar(sel, texto = null) {
      const b = await p.onde(sel, texto);
      if (b.off) throw new Error(`Desabilitado: ${sel} ${texto ?? ""}`);
      if (movel) {
        await cmd("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x, y: b.y }] });
        await cmd("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      } else {
        for (const type of ["mouseMoved", "mousePressed", "mouseReleased"])
          await cmd("Input.dispatchMouseEvent", { type, x: b.x, y: b.y, button: type === "mouseMoved" ? "none" : "left", clickCount: type === "mouseMoved" ? 0 : 1 });
      }
      await dormir(60);
      // numa máquina ocupada o toque demora a virar clique: espera a página desenhar dois quadros
      await p.js("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0))))").catch(() => {});
    },
    async arrastar(sel, dx, dy) {
      const b = await p.onde(sel);
      const passos = 8;
      if (movel) {
        await cmd("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x, y: b.y }] });
        for (let i = 1; i <= passos; i++) await cmd("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: b.x + (dx * i) / passos, y: b.y + (dy * i) / passos }] });
        await cmd("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      } else {
        await cmd("Input.dispatchMouseEvent", { type: "mouseMoved", x: b.x, y: b.y });
        await cmd("Input.dispatchMouseEvent", { type: "mousePressed", x: b.x, y: b.y, button: "left", clickCount: 1 });
        for (let i = 1; i <= passos; i++) await cmd("Input.dispatchMouseEvent", { type: "mouseMoved", x: b.x + (dx * i) / passos, y: b.y + (dy * i) / passos, button: "left", buttons: 1 });
        await cmd("Input.dispatchMouseEvent", { type: "mouseReleased", x: b.x + dx, y: b.y + dy, button: "left", clickCount: 1 });
      }
      await dormir(60);
    },
    /** Leva um objeto até outro, ou a um ponto dele (fx, fy de 0 a 1). espera: segurar antes de mover (toque longo). */
    async levar(de, ate, { fx = 0.5, fy = 0.5, espera = 0, texto = null } = {}) {
      const a = await p.onde(de, texto);
      const b = await p.js(`(() => { const b = document.querySelector(${JSON.stringify(ate)}).getBoundingClientRect(); return { x: b.x + b.width * ${fx}, y: b.y + b.height * ${fy} }; })()`);
      const ponto = (tipo, x, y) => movel
        ? cmd("Input.dispatchTouchEvent", { type: { baixo: "touchStart", move: "touchMove", cima: "touchEnd" }[tipo], touchPoints: tipo === "cima" ? [] : [{ x, y }] })
        : cmd("Input.dispatchMouseEvent", { type: { baixo: "mousePressed", move: "mouseMoved", cima: "mouseReleased" }[tipo], x, y, button: "left", buttons: tipo === "cima" ? 0 : 1, clickCount: 1 });
      if (!movel) await cmd("Input.dispatchMouseEvent", { type: "mouseMoved", x: a.x, y: a.y });
      await ponto("baixo", a.x, a.y);
      if (movel && espera) await dormir(espera);
      for (let i = 1; i <= 12; i++) { await ponto("move", a.x + ((b.x - a.x) * i) / 12, a.y + ((b.y - a.y) * i) / 12); await dormir(12); }
      await ponto("cima", b.x, b.y);
      await dormir(120);
    },
    /** Segura um elemento pelo tempo pedido, em ms. */
    async segurar(sel, ms, durante = null) {
      const b = await p.onde(sel);
      if (movel) await cmd("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x, y: b.y }] });
      else await cmd("Input.dispatchMouseEvent", { type: "mousePressed", x: b.x, y: b.y, button: "left", buttons: 1, clickCount: 1 });
      await dormir(ms);
      if (durante) await durante();
      if (movel) await cmd("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      else await cmd("Input.dispatchMouseEvent", { type: "mouseReleased", x: b.x, y: b.y, button: "left", clickCount: 1 });
      await dormir(120);
    },
    async tecla(key, vezes = 1) {
      const cod = { Tab: 9, Enter: 13, Escape: 27, " ": 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Home: 36, End: 35 }[key] ?? key.toUpperCase().charCodeAt(0);
      for (let i = 0; i < vezes; i++) {
        const base = { key, code: key === " " ? "Space" : key, windowsVirtualKeyCode: cod };
        await cmd("Input.dispatchKeyEvent", { type: "keyDown", ...base, ...(key === "Enter" ? { text: "\r" } : key === " " ? { text: " " } : {}) });
        await cmd("Input.dispatchKeyEvent", { type: "keyUp", ...base });
      }
      await dormir(30);
    },
    movimento: (v) => cmd("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: v }] }),
    digitar: (texto) => cmd("Input.insertText", { text: texto }),
    async foto(arquivo, { qualidade = 86, inteira = false } = {}) {
      await dormir(120);
      let extra = {};
      if (inteira) {
        const t = await cmd("Page.getLayoutMetrics");
        extra = { captureBeyondViewport: true, clip: { x: 0, y: 0, width: t.cssContentSize.width, height: t.cssContentSize.height, scale: 1 } };
      }
      const r = await cmd("Page.captureScreenshot", { format: "jpeg", quality: qualidade, ...extra });
      await writeFile(arquivo, Buffer.from(r.data, "base64"));
    },
    async fechar() {
      await fetch(`${chrome.base}/json/close/${alvo.id}`).catch(() => {});
      ws.close();
    },
  };
  return p;
}
