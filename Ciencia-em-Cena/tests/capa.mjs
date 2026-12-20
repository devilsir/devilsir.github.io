// Gera capa.jpg (1440 x 900) a partir do foyer real, sem os controles.
// Uso: node tests/capa.mjs
import { fileURLToPath } from "node:url";
import { servir } from "./servidor.mjs";
import { abrirChrome, novaPagina } from "./cdp.mjs";

const srv = await servir(0);
const chrome = await abrirChrome();
try {
  const p = await novaPagina(chrome, { largura: 1440, altura: 900 });
  await p.movimento("reduce"); // sem o pano de boca na frente
  await p.ir(`http://127.0.0.1:${srv.address().port}/`);
  await p.js(`(() => {
    const s = document.createElement("style");
    s.textContent = "#topo, #rodape, .visita, .convite, .legenda p { display: none !important } .saguao { height: 900px } .cartaz { padding-top: 126px } .cartaz h1 { font-size: 148px } .pergunta-mae { font-size: 36px } .portas { padding-top: 22px } .legenda { padding-top: 14px } .legenda h2 { font-size: 40px }";
    document.head.append(s);
  })()`);
  await p.foto(fileURLToPath(new URL("../capa.jpg", import.meta.url)), { qualidade: 88 });
} finally {
  await chrome.fechar();
  srv.close();
}
