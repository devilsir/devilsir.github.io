// Gera capa.jpg (1440 x 900) a partir do foyer real, sem os controles.
// Uso: node tests/capa.mjs
import { fileURLToPath } from "node:url";
import { servir } from "./servidor.mjs";
import { abrirChrome, novaPagina, dormir } from "./cdp.mjs";

const srv = await servir(0);
const chrome = await abrirChrome();
try {
  const p = await novaPagina(chrome, { largura: 1440, altura: 900 });
  const raiz = `http://127.0.0.1:${srv.address().port}/`;
  await p.ir(raiz);
  await p.js(`sessionStorage.setItem("ciencia-em-cena:pano", "1"), localStorage.setItem("ciencia-em-cena:v1", JSON.stringify({ pref: { movimento: "completo", mudo: true } })), 0`);
  await p.ir(`${raiz}?capa`);
  await p.cmd("Page.bringToFront");
  await p.js(`(() => {
    const s = document.createElement("style");
    s.textContent = "#topo, #rodape, .visita, .porta-fio, .legenda { display: none !important } .portas { padding-bottom: 26px !important; justify-items: center } .porta { min-height: 0 !important; opacity: 1 !important } .porta h2 { font-size: 31px; white-space: nowrap } .cartaz h1 { font-size: 150px } .pergunta-mae { font-size: 34px }";
    document.head.append(s);
    document.querySelector(".porta-danca").focus();
    document.activeElement.style.outline = "none";
  })()`);
  await dormir(3900); // os dois bailarinos inteiros, antes da travessia
  await p.foto(fileURLToPath(new URL("../capa.jpg", import.meta.url)), { qualidade: 88 });
} finally {
  await chrome.fechar();
  srv.close();
}
