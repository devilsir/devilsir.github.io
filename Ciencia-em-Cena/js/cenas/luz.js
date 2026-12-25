// Luz e materiais em SVG usados pelos palcos, e o papel picado do fim de cada sala.

import { s, h } from "../nucleo/dom.js";
import { movimentoReduzido } from "../nucleo/acesso.js";

const paradas = (l) => l.map(([o, c, a = 1]) => s("stop", { offset: o, "stop-color": c, "stop-opacity": a }));
const linear = (id, l, [x1, y1, x2, y2] = [0, 0, 0, 1]) => s("linearGradient", { id, x1, y1, x2, y2 }, paradas(l));
const radial = (id, l, [cx, cy, r] = [0.5, 0.5, 0.5]) => s("radialGradient", { id, cx, cy, r }, paradas(l));
const DEITADO = [0, 0, 1, 0];

/** Põe os gradientes no documento uma única vez. As cores ficam aqui; o CSS só aponta. */
export function acervo() {
  if (document.getElementById("acervo")) return;
  document.body.append(s("svg", { id: "acervo", width: 0, height: 0, "aria-hidden": "true", focusable: "false", style: "position:absolute" }, s("defs", {},
    linear("ouro", [[0, "#fff0c4"], [0.28, "#e2b566"], [0.62, "#9c6a2c"], [1, "#e9c27a"]]),
    radial("facho-cursor", [[0, "#ffc766", 0.3], [0.5, "#ffc766", 0.12], [1, "#ffc766", 0]]),
    linear("facho-ouro", [[0, "#ffe7b0", 0.85], [1, "#ffc766", 0.05]]),
    linear("facho-rosa", [[0, "#ffc4d3", 0.75], [1, "#ff6f95", 0.04]]),
    linear("facho-gelo", [[0, "#d6f4ff", 0.7], [1, "#69c6ec", 0.04]]),
    radial("poca-ouro", [[0, "#ffe2a0", 0.8], [0.55, "#f5b04f", 0.26], [1, "#f5b04f", 0]]),
    radial("poca-rosa", [[0, "#ffc2d0", 0.62], [0.55, "#f0557f", 0.22], [1, "#f0557f", 0]]),
    radial("poca-gelo", [[0, "#e6f8ff", 0.55], [0.55, "#6cc3e6", 0.2], [1, "#6cc3e6", 0]]),
    radial("saia", [[0, "#ff8ba0"], [0.5, "#dd4465"], [1, "#931c3e"]], [0.38, 0.28, 0.8]),
    linear("manto", [[0, "#cdbfae"], [0.35, "#fffaf0"], [1, "#bcae9f"]], DEITADO),
    linear("aco", [[0, "#f4fafc"], [0.5, "#b3c1c9"], [1, "#76868f"]]),
    linear("pau", [[0, "#e0aa6f"], [1, "#9a6233"]]),
    linear("lua-a", [[0, "#ff7d9c", 0.95], [1, "#c02a5c", 0.55]]),
    linear("lua-b", [[0, "#dfe8ff", 0.95], [1, "#7f8fd0", 0.5]]),
    radial("fundo-cena", [[0, "#1d4a5e"], [0.45, "#0c2735"], [1, "#03090f"]], [0.5, 0.5, 0.62]),
    linear("tec-nair", [[0, "#0f1821"], [0.5, "#34495b"], [1, "#8fb0c6"]], DEITADO),
    linear("tec-avental", [[0, "#4a0d1e"], [0.55, "#97213f"], [1, "#dd5574"]], DEITADO),
    linear("tec-tome", [[0, "#211d16"], [0.5, "#7c7157"], [1, "#e0d3b0"]], DEITADO),
    linear("pele-um", [[0, "#4f2c1c"], [0.5, "#b07850"], [1, "#f4c79c"]], DEITADO),
    linear("pele-dois", [[0, "#22110a"], [0.5, "#6a412a"], [1, "#bd8660"]], DEITADO),
    linear("mesa-longe", [[0, "#8a5a34"], [0.12, "#5b3820"], [1, "#170c08"]]))));
}

/** Papel picado ao concluir uma sala. Dura pouco, não bloqueia nada e respeita o movimento reduzido. */
export function chuvaDePapel(duracao = 3.2) {
  if (movimentoReduzido()) return;
  document.querySelector(".papel-picado")?.remove();
  const tela = h("canvas", { class: "papel-picado", "aria-hidden": "true" });
  document.body.append(tela);
  const k = Math.min(2, devicePixelRatio || 1);
  const W = (tela.width = innerWidth * k);
  const H = (tela.height = innerHeight * k);
  const c = tela.getContext("2d");
  const cores = ["#ffdc9c", "#e2b566", "#ff9db2", "#93d8f2", "#fff6e6"];
  const papeis = Array.from({ length: 110 }, (_, i) => ({
    x: Math.random() * W, y: -Math.random() * H * 0.5, v: (0.34 + Math.random() * 0.3) * H, l: (5 + Math.random() * 6) * k,
    f: Math.random() * 6.28, g: 2 + Math.random() * 4, cor: cores[i % cores.length],
  }));
  const t0 = performance.now();
  const quadro = (agora) => {
    const t = (agora - t0) / 1000;
    if (t > duracao || !tela.isConnected) { tela.remove(); return; }
    c.clearRect(0, 0, W, H);
    c.globalAlpha = Math.min(1, (duracao - t) / 0.9);
    for (const q of papeis) {
      const a = q.f + t * q.g;
      c.save();
      c.translate(q.x + Math.sin(a) * 18 * k, q.y + q.v * t);
      c.rotate(a * 0.6);
      c.scale(1, Math.cos(a));
      c.fillStyle = q.cor;
      c.fillRect(-q.l / 2, -q.l / 3, q.l, q.l * 0.66);
      c.restore();
    }
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}
