// Dá para ler? Mede o contraste de cada texto à vista contra o que está de fato atrás dele,
// com o fundo em movimento. Fotografa a tela sem as letras e compara a cor de cada texto com
// os pontos mais parecidos com ela naquele retângulo (o pior décimo).
// Uso: node tests/contraste.mjs [foyer|partitura|danca|teatro|resto ...] [--tela=1024x768] [--fotos=pasta] [--piso=4.5]
import { mkdir } from "node:fs/promises";
import { servir } from "./servidor.mjs";
import { abrirChrome, novaPagina, dormir } from "./cdp.mjs";

const args = process.argv.slice(2);
const op = (n, v) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? v;
const [largura, altura] = op("tela", "1024x768").split("x").map(Number);
const PISO = Number(op("piso", "4.5"));
const FOTOS = op("fotos", "");
if (FOTOS) await mkdir(FOTOS, { recursive: true });
const quais = args.filter((a) => !a.startsWith("--"));
const quer = (n) => !quais.length || quais.includes(n);
const movel = largura < 700;

// roda na página: lê os textos à vista, com a cor e o retângulo de cada linha
const TEXTOS = `(() => {
  const l = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode, e = n.parentElement, t = n.textContent.trim();
    if (!t || e.closest(".so-leitor, script, noscript, option, .cartela, [aria-hidden=true] .cartela")) continue;
    const c = getComputedStyle(e);
    if (c.visibility !== "visible" || !e.checkVisibility({ opacityProperty: true })) continue;
    let o = 1;
    for (let x = e; x; x = x.parentElement) o *= Number(getComputedStyle(x).opacity);
    if (o < 0.12) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    const svg = e instanceof SVGElement;
    const cor = svg ? c.fill : c.webkitTextFillColor;
    for (const b of r.getClientRects()) if (b.width > 3 && b.height > 5 && b.top >= 0 && b.left >= 0 && b.bottom <= innerHeight && b.right <= innerWidth) {
      const topo = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
      l.push({ t: t.slice(0, 44), cor, o, x: b.x, y: b.y, w: b.width, h: b.height, px: parseFloat(c.fontSize) * (svg ? b.height / (parseFloat(c.fontSize) * 1.3) : 1), peso: Number(c.fontWeight), onde: (e.getAttribute("class") || e.closest("[class]")?.getAttribute("class") || e.tagName).split(" ")[0], coberto: topo && !topo.contains(e) && !e.contains(topo) && getComputedStyle(topo).pointerEvents !== "none" && !svg });
    }
  }
  return l;
})()`;
const MEDIR = (foto, textos) => `(async () => {
  const im = new Image(); im.src = "data:image/jpeg;base64,${foto}"; await im.decode();
  const c = new OffscreenCanvas(im.width, im.height).getContext("2d", { willReadFrequently: true }); c.drawImage(im, 0, 0);
  const k = im.width / innerWidth;
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return ${JSON.stringify(textos)}.map((q) => {
    const m = q.cor.match(/[\\d.]+/g)?.map(Number); if (!m || m.length < 3 || m[3] === 0) return null;
    const d = c.getImageData(Math.round(q.x * k), Math.round(q.y * k), Math.max(1, Math.round(q.w * k)), Math.max(1, Math.round(q.h * k))).data;
    const cs = [];
    for (let i = 0; i < d.length; i += 4 * 3) {
      const a = q.o * (m[3] ?? 1); // letra translúcida mistura com o fundo
      const L = lum(d[i], d[i + 1], d[i + 2]), T = lum(...[0, 1, 2].map((j) => m[j] * a + d[i + j] * (1 - a)));
      cs.push((Math.max(L, T) + 0.05) / (Math.min(L, T) + 0.05));
    }
    cs.sort((a, b) => a - b);
    return { ...q, pior: cs[Math.floor(cs.length * 0.1)], meio: cs[Math.floor(cs.length / 2)] };
  }).filter(Boolean);
})()`;

const srv = await servir(0);
const RAIZ = `http://127.0.0.1:${srv.address().port}/`;
const chrome = await abrirChrome();
let ruins = 0;
let total = 0;
try {
  const p = await novaPagina(chrome, { largura, altura, movel });
  await p.movimento("no-preference");
  await p.ir(RAIZ);
  await p.js(`sessionStorage.setItem("ciencia-em-cena:pano", "1"), localStorage.setItem("ciencia-em-cena:v1", JSON.stringify({ pref: { movimento: "completo", mudo: true } })), 0`);

  async function olhar(nome, vezes = 3) {
    const pior = new Map();
    for (let i = 0; i < vezes; i++) {
      if (i) await dormir(700);
      const textos = await p.js(TEXTOS);
      await p.js(`(() => { const s = document.createElement("style"); s.id = "sem-letras"; s.textContent = "*:not(html) { color: transparent !important; -webkit-text-fill-color: transparent !important; transition: none !important } svg text { fill: transparent !important }"; document.head.append(s); })()`);
      await p.js("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(0))))");
      const { data } = await p.cmd("Page.captureScreenshot", { format: "jpeg", quality: 92 });
      await p.js(`document.getElementById("sem-letras").remove()`);
      for (const q of await p.js(MEDIR(data, textos))) { const k = `${q.onde}|${q.t}`; if (!(pior.get(k)?.pior <= q.pior)) pior.set(k, q); }
    }
    if (FOTOS) await p.foto(`${FOTOS}/${nome.replace(/[^\w]+/g, "-")}.jpg`);
    const l = [...pior.values()].filter((q) => !q.coberto);
    total += l.length;
    // letra grande (24 px, ou 18,7 px em negrito) pode ter 3 para 1
    const mal = l.filter((q) => q.pior < (q.px >= 24 || (q.px >= 18.7 && q.peso >= 600) ? 3 : PISO)).sort((a, b) => a.pior - b.pior);
    ruins += mal.length;
    console.log(`${mal.length ? "!!" : "ok"} ${nome}: ${l.length} textos, ${mal.length} difíceis`);
    for (const q of mal.slice(0, 9)) console.log(`     ${q.pior.toFixed(1)} (meio ${q.meio.toFixed(1)}) ${q.onde}: ${q.t}`);
  }
  const ir = async (r, ms = 3700) => { await p.cmd("Page.navigate", { url: "about:blank" }); await p.ir(`${RAIZ}#/${r}`); await dormir(ms); };
  const tocar = async () => { await p.js(`document.querySelector(".tocar").click()`); await dormir(1700); };

  if (quer("foyer")) { await ir("", 1500); await p.cmd("Page.bringToFront"); for (const [i, n] of ["partitura", "danca", "teatro"].entries()) { await p.js(`document.querySelectorAll(".porta")[${i}].focus()`); await dormir(2600); await olhar(`foyer ${n}`, 2); } }
  if (quer("partitura")) { for (const x of ["escutar", "ler", "compor", "concluir"]) { await ir(`partitura?parte=${x}`); await olhar(`partitura ${x}`, 2); if (x === "escutar") { await tocar(); await olhar("partitura em cena", 2); } } }
  if (quer("danca")) { for (const x of ["assistir", "coreografar", "historias", "concluir"]) { await ir(`danca?parte=${x}`); await olhar(`dança ${x}`, 2); if (x === "assistir") { await tocar(); await olhar("dança em cena", 2); } } }
  if (quer("teatro")) { for (const x of ["depoimento", "ensaio", "revisao"]) { await ir(`teatro?parte=${x}`); await olhar(`teatro ${x}`, 2); if (x === "depoimento") { await p.js("document.querySelector('.cena-toque').click()"); await dormir(3200); await olhar("teatro fala", 2); } } }
  if (quer("resto")) { for (const x of ["epilogo", "caderno", "sobre"]) { await ir(x, 1800); await olhar(x, 2); } }
} finally {
  await chrome.fechar();
  srv.close();
}
console.log(`\n${total} textos, ${ruins} difíceis de ler (piso ${PISO} para 1)`);
process.exit(ruins ? 1 : 0);
