// Figuras originais em SVG, compartilhadas pelo foyer e pelas salas.

import { s } from "../nucleo/dom.js";

const traco = (d, cls, w) => s("path", { d, class: cls, "stroke-width": w, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" });

/** Figurino A: saia redonda e lisa, braços em arco sobre a cabeça, uma perna recolhida. */
export function figurinoA() {
  return s("g", { class: "fig-a" },
    s("path", { d: "M-2.8 -30 C-3.6 -18 -2.6 -8 -1 0 L1 0 C1.8 -8 2.6 -18 2.6 -30Z M2 -29 C11 -26 17 -21 16.4 -17.8 C13 -14.6 6 -12.6 1.4 -12 L1 -14.4 C5 -15.4 9.6 -17 11.2 -18.6 C9 -21 5 -23 1 -24Z", class: "fig-pele" }),
    traco("M-3.6 -60 C-18 -64 -19 -83 -4.6 -91 M3.6 -60 C18 -64 19 -83 4.6 -91", "fig-pele-t", 2.8),
    s("ellipse", { cx: 0, cy: -32.5, rx: 19.5, ry: 8.6, class: "fig-a-barra" }),
    s("ellipse", { cx: 0, cy: -37.5, rx: 21.5, ry: 14.5, class: "fig-a-corpo" }),
    s("path", { d: "M-5.4 -62 C-3 -64 3 -64 5.4 -62 C5 -55 3.6 -52 3.8 -47 L-3.8 -47 C-3.6 -52 -5 -55 -5.4 -62Z", class: "fig-a-corpo" }),
    traco("M-16.5 -42 C-11 -50 3 -52.5 12 -48", "fig-a-luz", 1.3),
    s("path", { d: "M-1.7 -68 H1.7 L2.2 -61 H-2.2Z", class: "fig-pele" }),
    s("ellipse", { cx: 0, cy: -71.6, rx: 5, ry: 5.9, class: "fig-pele" }),
    s("path", { d: "M-5.5 -71.4 C-6 -80 6 -80 5.5 -71.4 C3 -75.4 -3 -75.4 -5.5 -71.4Z", class: "fig-cabelo" }),
    s("circle", { cx: 0, cy: -80, r: 2.9, class: "fig-cabelo" }));
}

/** Figurino B: manto em cone com listras que dão a volta, chapéu alto, braços abertos. */
export function figurinoB() {
  const meia = (y) => 22.5 * ((y + 66) / 54) ** 1.24;
  const faixa = (y1, y2) => {
    const [a, b] = [meia(y1), meia(y2)];
    return `M${-a} ${y1} Q0 ${y1 + a * 0.5} ${a} ${y1} L${b} ${y2} Q0 ${y2 + b * 0.5} ${-b} ${y2}Z`;
  };
  return s("g", { class: "fig-b" },
    s("path", { d: "M-7.6 -12 C-8 -8 -7.4 -3 -6 0 H-4 C-3.4 -4 -3.6 -8 -3.6 -12Z M3.6 -12 C3.6 -8 3.4 -4 4 0 H6 C7.4 -3 8 -8 7.6 -12Z", class: "fig-pele" }),
    traco("M-4 -55 C-13 -56 -22 -60 -30 -67 M4 -55 C13 -56 22 -60 30 -67", "fig-pele-t", 2.8),
    s("path", { d: "M0 -67 C4 -50 14 -27 22.5 -12 C14 -5.6 -14 -5.6 -22.5 -12 C-14 -27 -4 -50 0 -67Z", class: "fig-b-corpo" }),
    s("path", { d: [faixa(-56, -50), faixa(-43, -36.5), faixa(-29, -22)].join(" "), class: "fig-b-faixa" }),
    s("ellipse", { cx: 0, cy: -71.6, rx: 5, ry: 5.9, class: "fig-pele" }),
    s("path", { d: "M-6.4 -74.4 C-4 -83 -1.4 -92 0 -100 C1.4 -92 4 -83 6.4 -74.4 C3 -72.4 -3 -72.4 -6.4 -74.4Z", class: "fig-b-corpo" }),
    s("path", { d: "M-4.2 -81.5 Q0 -79.6 4.2 -81.5 L3 -86 Q0 -84.6 -3 -86Z", class: "fig-b-faixa" }));
}

const PERFIL = "M-18 -128 C-27 -140 -27 -168 -6 -174 C10 -178 20 -168 20 -157 L27 -146 L20 -143 C20 -138 21 -134 18 -131 C14 -126 6 -126 2 -125 L4 -110 L-16 -110Z";

const BRACOS = {
  mostra: ["M36 -96 L66 -62 L92 -96", [92, -98]],
  fala: ["M36 -96 L64 -52 L30 -62", [28, -63]],
  escuta: ["M38 -94 L54 -44 L44 -8", [44, -8]],
};

function bracos(classe, pele, objeto) {
  return Object.entries(BRACOS).map(([pose, [d, mao]]) =>
    s("g", { class: `pose pose-${pose}` },
      pose === "mostra" && objeto(mao),
      traco(d, `${classe}-manga`, 19),
      s("circle", { cx: mao[0], cy: mao[1], r: 10, class: pele })));
}

/** Nair, contrarregra: ombros largos, coque, avental. Olha para a direita. */
export function nair() {
  const colher = ([x, y]) => s("g", { transform: `translate(${x} ${y}) rotate(18)` },
    s("rect", { x: -2.2, y: -38, width: 4.4, height: 44, rx: 2, class: "metal" }),
    s("ellipse", { cx: 0, cy: -48, rx: 9, ry: 13, class: "metal" }));
  return s("g", { class: "gente nair" },
    s("path", { d: "M-56 4 C-62 -58 -54 -104 -22 -116 L20 -116 C52 -106 60 -58 56 4Z", class: "nair-roupa" }),
    s("path", { d: "M-28 4 L-25 -80 L25 -80 L28 4Z", class: "nair-avental" }),
    traco("M-25 -80 L-16 -114 M25 -80 L14 -114", "nair-tira", 4),
    traco("M-16 -38 L16 -38 L16 -14 L-16 -14Z", "nair-bolso", 1.6),
    s("path", { d: PERFIL, class: "pele-1" }),
    s("path", { d: "M-19 -132 C-34 -160 -18 -186 4 -181 C15 -179 21 -171 20 -162 C8 -166 -4 -162 -8 -146 C-10 -138 -13 -133 -19 -132Z", class: "cabelo-1" }),
    s("circle", { cx: -24, cy: -176, r: 13, class: "cabelo-1" }),
    traco("M8 -160 Q13 -163 18 -160", "rosto-t", 2),
    s("path", { d: "M10 -153.5 Q14 -157.5 18.5 -154 Q14 -151.5 10 -153.5Z", class: "rosto" }),
    traco("M-6 -156 C-12 -158 -12 -145 -6 -144", "rosto-t leve", 1.8),
    traco("M-16 -170 C-8 -177 4 -177 12 -172 M-20 -160 C-14 -170 -4 -172 4 -170", "cabelo-luz", 1.4),
    traco("M13 -136 Q17 -136 19 -138", "rosto-t", 1.8),
    bracos("nair", "pele-1", colher));
}

/** Tomé, iluminação: alto e estreito, óculos, rolo de cabo no ombro. Olha para a esquerda. */
export function tome() {
  const termometro = ([x, y]) => s("g", { transform: `translate(${x} ${y}) rotate(14)` },
    s("rect", { x: -5, y: -46, width: 10, height: 50, rx: 5, class: "termo-vidro" }),
    s("rect", { x: -1.4, y: -26, width: 2.8, height: 26, class: "termo-fio" }));
  return s("g", { class: "gente tome" },
    s("g", { transform: "scale(-1 1) translate(0 -22)" },
      s("path", { d: "M-40 26 C-44 -50 -42 -102 -18 -114 L18 -114 C42 -104 46 -50 42 26Z", class: "tome-roupa" }),
      traco("M0 -112 L2 22", "tome-ziper", 2),
      s("path", { d: PERFIL, class: "pele-2" }),
      s("path", { d: "M-19 -134 C-32 -150 -28 -182 -4 -184 C14 -186 24 -174 20 -164 C10 -170 2 -166 -2 -160 C-6 -150 -10 -140 -19 -134Z", class: "cabelo-2" }),
      traco("M-6 -153 L6 -153 M6 -158 h13 v9 h-13 z", "oculos", 2),
      traco("M11 -135 L19 -136", "rosto-t", 1.8),
      traco("M-8 -156 C-14 -158 -14 -145 -8 -144", "rosto-t leve", 1.8),
      traco("M-20 -168 C-12 -180 4 -182 14 -176", "cabelo-luz", 1.4),
      traco("M-30 -104 C-64 -84 -60 -30 -34 -26 C-8 -24 -4 -76 -26 -104", "cabo", 5),
      traco("M-32 -100 C-56 -80 -52 -38 -34 -34 C-16 -34 -14 -78 -28 -100", "cabo", 3),
      bracos("tome", "pele-2", termometro)));
}
