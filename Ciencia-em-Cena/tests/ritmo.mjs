// Ritmo real de cada tela nesta máquina: intervalo entre quadros, em ms, com composição e tudo.
// Perto de 16,7 são 60 por segundo. Uma tela por vez: em paralelo, elas disputariam a placa.
// Uso: node tests/ritmo.mjs [foyer|partitura|danca|teatro|epilogo ...] [--tela=1440x900]
import { servir } from "./servidor.mjs";
import { abrirChrome, novaPagina, dormir } from "./cdp.mjs";

const args = process.argv.slice(2);
const [largura, altura] = (args.find((a) => a.startsWith("--tela="))?.slice(7) ?? "1024x768").split("x").map(Number);
const quais = args.filter((a) => !a.startsWith("--"));
const quer = (n) => !quais.length || quais.includes(n);
const srv = await servir(0);
const RAIZ = `http://127.0.0.1:${srv.address().port}/`;
const chrome = await abrirChrome();
const MEDIR = `(async () => { const ts = []; let l = 0; const fim = performance.now() + 1500; await new Promise((r) => { const f = (a) => { if (l) ts.push(a - l); l = a; performance.now() < fim ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); ts.sort((a, b) => a - b); const m = ts.reduce((a, b) => a + b, 0) / ts.length; return { media: +m.toFixed(1), p95: +ts[Math.floor(ts.length * 0.95)].toFixed(1) }; })()`;
try {
  const p = await novaPagina(chrome, { largura, altura });
  await p.movimento("no-preference");
  await p.ir(RAIZ);
  console.log(`${largura} x ${altura}, ${await p.js(`(() => { const g = document.createElement("canvas").getContext("webgl"); return g ? g.getParameter(g.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL) : "sem WebGL"; })()`)}`);
  await p.js(`sessionStorage.setItem("ciencia-em-cena:pano", "1"), localStorage.setItem("ciencia-em-cena:v1", JSON.stringify({ pref: { movimento: "completo", mudo: true } })), 0`);
  const medir = async (nome, preparar) => {
    await preparar();
    await dormir(1300);
    console.log(nome.padEnd(26), JSON.stringify(await p.js(MEDIR)), JSON.stringify(await p.js(`import("/js/nucleo/materia.js").then((m) => m.desempenho())`)));
  };
  const ir = (r) => async () => { await p.cmd("Page.navigate", { url: "about:blank" }); await p.ir(`${RAIZ}#/${r}`); };
  const tocar = () => p.js(`document.querySelector(".tocar")?.click()`);
  if (quer("foyer")) for (let i = 0; i < 3; i++) await medir(`foyer, número ${i + 1}`, async () => { if (!i) await ir("")(); await p.js(`document.querySelectorAll(".porta")[${i}].focus()`); });
  if (quer("partitura")) { await medir("partitura, parada", ir("partitura")); await medir("partitura, tocando", tocar); }
  if (quer("danca")) { await medir("dança, parada", ir("danca")); await medir("dança, tocando", tocar); }
  if (quer("teatro")) { await medir("testemunhas, depoimento", ir("teatro")); await medir("testemunhas, ensaio", ir("teatro?parte=ensaio")); }
  if (quer("epilogo")) await medir("epílogo", ir("epilogo"));
} finally {
  await chrome.fechar();
  srv.close();
}