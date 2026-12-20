// Foyer: a cortina se abre sobre três portais. Cada um mostra o quadro vivo da sua sala.

import { h, s } from "../nucleo/dom.js";
import { situacao, todasConcluidas, pref, definirPref, partesFeitas } from "../nucleo/progresso.js";
import { figurinoA, figurinoB, nair, tome } from "./figuras.js";
import { poeira } from "./luz.js";
import { aparelhoReduz } from "../nucleo/acesso.js";
import { luzViva, luzCorre } from "../nucleo/luz-viva.js";
import { CORDAS, VEUS, CALOR, FACHOS, VELUDO } from "./quadros.js";

const PARTES = { partitura: 4, danca: 4, teatro: 3 };
const situacaoEmTexto = (sala) => {
  const n = partesFeitas(sala);
  return { nova: "", concluida: "Concluída", andamento: n ? `${n} de ${PARTES[sala]} partes` : "Você já começou" }[situacao(sala)];
};
const ref = (id) => `url(#${id})`;
const PISO = 398;

// O fio entra em x = 0 e sai em x = 420, sempre na altura 236, para emendar.
const fio = (d, fino = false) => [
  s("path", { d, class: "fio-luz aura" + (fino ? " fino" : "") }),
  s("path", { d, class: "fio-luz" + (fino ? " fino" : "") })];

/** Um portal: quadro vivo ao fundo, silhueta na frente, moldura fina e reflexo no piso molhado. */
function portal(nome, numero, quadro, { forma, silhueta, aceso, cor, yNumero, trecho }) {
  const espelho = h("canvas", { class: "reflexo", "aria-hidden": "true" });
  const vivo = luzViva(quadro, { escala: 0.8, espelho });
  const id = `fig-${nome}`;
  const el = h("div", { class: "portal" },
    h("div", { class: "vao" }, vivo.el),
    espelho,
    s("svg", { viewBox: "0 20 420 444", "aria-hidden": "true", focusable: "false" },
      s("defs", {},
        s("clipPath", { id: `c-${nome}` }, s("path", { d: `${forma}Z` })),
        s("mask", { id: `m-${nome}` }, s("rect", { x: 0, y: PISO, width: 420, height: 66, fill: ref("some-baixo") }))),
      s("g", { "clip-path": ref(`c-${nome}`) },
        s("rect", { x: 80, y: PISO - 70, width: 260, height: 70, fill: ref("penumbra") }),
        s("g", { id }, aceso, s("g", { class: "silhueta" }, silhueta))),
      s("g", { mask: ref(`m-${nome}`) }, s("use", { href: `#${id}`, transform: `translate(0 ${PISO * 2}) scale(1 -1)` })),
      s("ellipse", { cx: 210, cy: PISO + 18, rx: 205, ry: 40, fill: ref(`poca-${cor}`), class: "luz-piso" }),
      s("path", { d: `M0 ${PISO} H84 M336 ${PISO} H420`, class: "quina" }),
      s("path", { d: forma, class: "moldura-sombra" }),
      s("path", { d: forma, stroke: ref("ouro"), class: "moldura-ouro" }),
      s("path", { d: forma, class: "moldura-friso" }),
      trecho,
      s("text", { x: 210, y: yNumero, class: "numeral" }, numero)));
  return { el, vivo };
}

const linha = (d, w) => s("path", { d, "stroke-width": w, class: "traco-figura" });

/** O maestro, de costas, diante das cordas de luz. */
function portaPartitura() {
  return portal("partitura", "I", CORDAS, {
    cor: "ouro", yNumero: 60, forma: "M84 398 V160 A126 126 0 0 1 336 160 V398",
    silhueta: [
      s("path", { d: "M201 250 C200 239 205 233 211 233 C218 233 221 240 220 250 C219 259 215 265 210 265 C205 265 202 259 201 250Z" }),
      s("path", { d: "M196 274 C202 272 206 270 206 262 H214 C214 270 218 272 224 274 C233 277 238 281 239 290 L234 318 C232 328 232 334 234 344 L240 374 C236 376 230 375 226 372 L211 336 H209 L194 372 C190 375 184 376 180 374 L186 344 C188 334 188 328 186 318 L181 290 C182 281 187 277 196 274Z" }),
      s("path", { d: "M196 344 L193 398 H206 L210 340 L214 398 H227 L224 344Z" }),
      linha("M189 283 C176 292 162 290 150 276", 10), linha("M150 276 C144 268 140 260 137 250", 7), linha("M137 250 L134 242 M137 250 L141 242", 3.4),
      linha("M231 283 C246 289 260 279 268 263", 10), linha("M268 263 C272 255 275 248 278 240", 7),
      linha("M277 243 L306 196", 1.8)],
    trecho: [0, 1, 2, 3, 4].map((i) => fio(`M0 236 C40 236 52 ${212 + i * 12} 80 ${212 + i * 12} M340 ${212 + i * 12} C368 ${212 + i * 12} 380 236 420 236`, true)),
  });
}

/** A dupla em contraluz, um véu para cada um. */
function portaDanca() {
  return portal("danca", "II", VEUS, {
    cor: "rosa", yNumero: 74, forma: "M84 398 V86 A126 52 0 0 1 336 86 V398",
    silhueta: [
      s("g", { transform: "translate(160 392) scale(1.75)" }, s("g", { class: "troca-1" }, figurinoA())),
      s("g", { transform: "translate(264 392) scale(1.75)" }, s("g", { class: "troca-2" }, figurinoB()))],
    trecho: [fio("M0 236 C40 236 56 250 80 262"), fio("M340 300 C356 268 380 236 420 236")],
  });
}

/** As duas testemunhas à mesa, sob uma única lâmpada. */
function portaTeatro() {
  return portal("teatro", "III", CALOR, {
    cor: "gelo", yNumero: 70, forma: "M84 398 V34 H336 V398",
    aceso: s("g", {},
      s("path", { d: "M194 152 H226 L300 348 H120Z", fill: ref("facho-ouro"), class: "cone" }),
      s("ellipse", { cx: 210, cy: 154, rx: 46, ry: 22, fill: ref("poca-ouro") })),
    silhueta: [
      linha("M210 80 V132", 1.6), s("path", { d: "M184 154 C186 136 200 130 210 130 C220 130 234 136 236 154Z" }),
      s("g", { transform: "translate(130 352) scale(.8)", class: "pose-ativa-fala" }, nair()),
      s("g", { transform: "translate(290 352) scale(.8)", class: "pose-ativa-escuta" }, tome()),
      s("path", { d: "M78 344 H342 V353 H78Z M96 353 H108 L104 398 H98Z M312 353 H324 L322 398 H316Z" }),
      s("path", { d: "M176 338 C176 333 196 333 198 337 L236 337.5 V340 L198 341 C194 345 176 344 176 338Z" })],
    trecho: [fio("M0 236 C40 236 56 250 80 260"), fio("M340 250 C360 240 390 236 420 236")],
  });
}

const PORTAS = [
  { rota: "partitura", nome: "Partitura da Reação", desenho: portaPartitura, tempo: "6 a 8 min", cta: "Entrar e ouvir",
    pergunta: "Se duas reações produzem a mesma quantidade no final, elas foram igualmente rápidas?",
    oque: "Ouça uma nota a cada tanto de produto formado e componha a sua." },
  { rota: "danca", nome: "Dança do Equilíbrio", desenho: portaDanca, tempo: "6 a 8 min", cta: "Entrar e coreografar",
    pergunta: "Como as quantidades podem ficar constantes se as transformações continuam?",
    oque: "Dirija doze bailarinos que trocam de figurino ao cruzar o palco." },
  { rota: "teatro", nome: "As Testemunhas do Frio", desenho: portaTeatro, tempo: "6 a 8 min", cta: "Entrar e dirigir",
    pergunta: "A colher de metal parece mais fria. Isso prova que ela está a uma temperatura mais baixa?",
    oque: "Dirija duas testemunhas, escolha o que medir e defenda um veredito." },
];

/** A cortina de veludo. Uma vez por visita, abre devagar; qualquer gesto apressa a abertura. */
function cortinaViva() {
  const v = luzViva(VELUDO, { classe: "cortina-viva", escala: 0.85 });
  let jaAbriu = true;
  try { jaAbriu = sessionStorage.getItem("ciencia-em-cena:pano") === "1"; sessionStorage.setItem("ciencia-em-cena:pano", "1"); } catch { /* sem guarda, sem abertura */ }
  if (jaAbriu || !luzCorre()) return v;
  v.p = 0;
  v.el.classList.add("pano-de-boca");
  let inicio = null;
  let pressa = 1;
  let u = 0;
  const gestos = ["pointerdown", "keydown", "wheel"];
  const apressar = () => { pressa = 4; };
  const fim = () => { v.p = 1; v.antes = null; v.el.classList.remove("pano-de-boca"); gestos.forEach((g) => window.removeEventListener(g, apressar)); };
  gestos.forEach((g) => window.addEventListener(g, apressar, { passive: true }));
  v.antes = (agora) => {
    const dt = Math.min(0.1, (agora - (inicio ?? agora)) / 1000);
    inicio = agora;
    u += (dt * pressa) / 4.2;
    const e = Math.max(0, (u - 0.36) / 0.64); // um respiro com a cortina fechada, só o título aceso
    v.p = e < 1 ? 1 - (1 - e * e * (3 - 2 * e)) ** 1.35 : 1;
    if (u >= 1) fim();
  };
  setTimeout(() => { if (v.antes) fim(); }, 7000); // aba em segundo plano não fica de cortina fechada
  return v;
}

export function montar(raiz, ctx) {
  const guiado = pref().guiado;
  const parada = PORTAS.find((p) => p.rota === pref().ultima && situacao(p.rota) === "andamento");
  const po = poeira();
  const parede = luzViva(FACHOS, { classe: "parede-viva", escala: 0.5 });
  const pano = cortinaViva();
  const desenhos = PORTAS.map((p) => p.desenho());
  const vivos = [parede, pano, ...desenhos.map((d) => d.vivo)];
  ctx.aoAjustar((o) => { if (o === "movimento") { po.acertar(); pano.acertar(); } });
  const ligar = h("button", { type: "button", class: "botao-2", onClick: () => {
    definirPref({ movimento: "completo" });
    try { sessionStorage.removeItem("ciencia-em-cena:pano"); } catch { /* segue sem a abertura */ }
    ctx.renderizar();
  } }, "Ligar as animações");
  raiz.append(
    h("div", { class: "saguao" },
      parede.el, po.el,
      h("section", { class: "cartaz" },
        h("h1", {}, "Ciência em Cena"),
        h("p", { class: "pergunta-mae" }, "O que você consegue perceber quando muda a forma de observar?"),
        parada && h("a", { class: `botao continuar continuar-${parada.rota}`, href: `#/${parada.rota}` }, `Continuar: ${parada.nome}`),
        aparelhoReduz() && pref().movimento === "sistema" && h("div", { class: "convite" }, h("p", {}, "Seu aparelho pede menos movimento, então a cena está parada."), ligar)),
      h("section", { class: "portas", "aria-label": "As três salas" },
        PORTAS.map((p, i) => {
          const sit = situacao(p.rota);
          return h("a", { class: `porta porta-${p.rota}`, href: `#/${p.rota}` },
            desenhos[i].el,
            h("div", { class: "legenda" },
              h("h2", {}, p.nome),
              h("p", { class: "legenda-pergunta" }, p.pergunta),
              h("p", { class: "legenda-oque" }, p.oque),
              h("p", { class: "legenda-tempo" }, h("span", { class: "entrar" }, p.cta), h("span", {}, p.tempo), sit !== "nova" && h("span", { class: `selo ${sit}` }, situacaoEmTexto(p.rota)))));
        })),
      pano.el),
    h("section", { class: "visita" },
      h("p", { class: "visita-texto" }, "Três salas, abertas em qualquer ordem. Numa você ouve, noutra coreografa, na última dirige uma peça."),
      h("div", { class: "modo", role: "group", "aria-label": "Jeito de visitar" },
        [[false, "Visita completa", "com números e contas à vista"], [true, "Visita guiada", "com palavras explicadas e menos números"]].map(([v, nome, dica]) =>
          h("button", {
            type: "button", "aria-pressed": String(guiado === v),
            onClick: async () => {
              const y = window.scrollY;
              definirPref({ guiado: v });
              await ctx.renderizar({ foco: false });
              if (!document.querySelector(".modo")) return; // a pessoa já saiu do foyer
              window.scrollTo(0, y);
              document.querySelectorAll(".modo button")[v ? 1 : 0]?.focus({ preventScroll: true });
            },
          }, h("strong", {}, nome), h("span", {}, dica)))),
      h("div", { class: "saida" },
        h("p", {}, todasConcluidas()
          ? "Você passou pelas três salas. O epílogo está aberto."
          : "Quando terminar, o epílogo compara o que você percebeu, mediu e deixou sem resposta."),
        h("a", { class: todasConcluidas() ? "botao" : "botao-2", href: "#/epilogo" }, "Ir ao epílogo"),
        h("a", { class: "ligacao", href: "#/caderno" }, "Ver meu caderno"))));
  // profundidade: luz, portais e título andam em velocidades diferentes
  const saguao = raiz.querySelector(".saguao");
  saguao.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    saguao.style.setProperty("--px", (e.clientX / window.innerWidth - 0.5).toFixed(3));
    saguao.style.setProperty("--py", (e.clientY / window.innerHeight - 0.5).toFixed(3));
  });
  // a porta em que se mexe brilha mais
  raiz.querySelectorAll(".porta").forEach((el, i) => {
    const v = desenhos[i].vivo;
    for (const [ev, e] of [["pointerenter", 0.9], ["pointerleave", 0], ["focus", 0.9], ["blur", 0]]) el.addEventListener(ev, () => { v.e = e; });
  });
  return () => { po.parar(); vivos.forEach((v) => v.parar()); };
}
