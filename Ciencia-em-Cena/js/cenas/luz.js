// Luz, veludo e ouro: materiais em SVG usados pelo foyer, pelos palcos e pelo epílogo.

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
    linear("ouro-deitado", [[0, "#8f5f27"], [0.3, "#f3d28d"], [0.55, "#c08a41"], [1, "#7a4d1f"]], DEITADO),
    linear("veludo-1", [[0, "#3b0715"], [0.38, "#b32447"], [0.56, "#8c1735"], [1, "#2c0410"]], DEITADO),
    linear("veludo-2", [[0, "#2c0410"], [0.45, "#96193a"], [0.7, "#680f28"], [1, "#24030d"]], DEITADO),
    linear("facho-cursor", [[0, "#ffc766", 0], [0.5, "#ffc766", 0.2], [1, "#ffc766", 0]], DEITADO),
    linear("penumbra", [[0, "#000", 0], [1, "#000", 0.8]]),
    linear("some-baixo", [[0, "#fff", 0.42], [0.8, "#fff", 0]]),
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
    linear("fundo-danca", [[0, "#07030c"], [0.55, "#260c31"], [1, "#7a2a5e"]]),
    linear("piso-danca", [[0, "#54204c"], [0.3, "#240d2c"], [1, "#08040c"]]),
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

const ref = (id) => `url(#${id})`;

/** Cortina amarrada, de w por a, encostada em x = 0. As pregas se juntam no laço de ouro. */
export function cortina(w, a, { pregas = 8, laco = 0.6, cintura = 0.42, barra = 0.66 } = {}) {
  const yl = a * laco;
  const borda = (i) => ({ t: (i * w) / pregas, l: (i * w * cintura) / pregas, b: (i * w * barra) / pregas });
  const f = (n) => n.toFixed(1);
  const tiras = Array.from({ length: pregas }, (_, i) => {
    const e = borda(i);
    const d = borda(i + 1);
    d.t += 0.6; d.l += 0.6; d.b += 0.6;
    return s("path", {
      fill: ref(i % 2 ? "veludo-2" : "veludo-1"),
      d: `M${f(e.t)} 0 C${f(e.t)} ${f(a * 0.3)} ${f(e.l)} ${f(yl * 0.74)} ${f(e.l)} ${f(yl)} C${f(e.l)} ${f(yl + a * 0.12)} ${f(e.b)} ${f(yl + a * 0.16)} ${f(e.b)} ${a}`
        + ` H${f(d.b)} C${f(d.b)} ${f(yl + a * 0.16)} ${f(d.l)} ${f(yl + a * 0.12)} ${f(d.l)} ${f(yl)} C${f(d.l)} ${f(yl * 0.74)} ${f(d.t)} ${f(a * 0.3)} ${f(d.t)} 0Z`,
    });
  });
  const c = w * cintura;
  const g = Math.max(3, w * 0.045);
  return s("g", { class: "cortina-g" }, tiras,
    s("path", { d: `M0 ${f(yl - g)} Q${f(c / 2)} ${f(yl + g * 0.6)} ${f(c + 1)} ${f(yl - g * 1.4)} V${f(yl + g * 0.2)} Q${f(c / 2)} ${f(yl + g * 2.4)} 0 ${f(yl + g)}Z`, fill: ref("ouro") }),
    s("path", { d: `M${f(c - g)} ${f(yl)} q${f(g * 1.6)} ${f(g * 3)} ${f(g * 0.6)} ${f(g * 5)} l${f(-g * 0.9)} ${f(g * 4)} h${f(g * 2.4)} l${f(-g * 0.5)} ${f(-g * 4)} q${f(g * 0.6)} ${f(-g * 3)} ${f(-g * 0.6)} ${f(-g * 5)}Z`, fill: ref("ouro-deitado") }));
}

/** A mesma cortina do lado direito de um palco de largura total W. */
export const cortinaDireita = (W, w, a, op) => s("g", { transform: `translate(${W} 0) scale(-1 1)` }, cortina(w, a, op));

/** Poeira que flutua na luz. Só corre com a página visível e o movimento liberado. */
export function poeira(classe = "poeira") {
  const tela = h("canvas", { class: classe, "aria-hidden": "true" });
  const c = tela.getContext("2d");
  const graos = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: 0.5 + Math.random() * 1.5, v: 0.006 + Math.random() * 0.016, f: Math.random() * 6.28 }));
  let id = 0;
  let antes = 0;
  const desenhar = (agora) => {
    const dt = Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    const { width: W, height: H } = tela;
    c.clearRect(0, 0, W, H);
    for (const g of graos) {
      g.y -= g.v * dt;
      g.f += dt * 0.5;
      if (g.y < 0) { g.y = 1; g.x = Math.random(); }
      c.globalAlpha = 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(g.f * 2));
      c.fillStyle = "#ffe3ae";
      c.beginPath();
      c.arc((g.x + Math.sin(g.f) * 0.012) * W, g.y * H, g.r * (devicePixelRatio || 1), 0, 6.283);
      c.fill();
    }
    id = requestAnimationFrame(desenhar);
  };
  const medir = new ResizeObserver(() => {
    const k = Math.min(2, devicePixelRatio || 1);
    tela.width = Math.round(tela.clientWidth * k);
    tela.height = Math.round(tela.clientHeight * k);
  });
  medir.observe(tela);
  const acertar = () => {
    cancelAnimationFrame(id);
    id = 0;
    if (movimentoReduzido() || document.hidden) c.clearRect(0, 0, tela.width, tela.height);
    else { antes = performance.now(); id = requestAnimationFrame(desenhar); }
  };
  document.addEventListener("visibilitychange", acertar);
  acertar();
  return { el: tela, acertar, parar() { cancelAnimationFrame(id); medir.disconnect(); document.removeEventListener("visibilitychange", acertar); } };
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
