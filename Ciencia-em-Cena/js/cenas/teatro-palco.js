// Desenhos da Sala III: a cena com as testemunhas e a bancada do ensaio.

import { h, s, num, atributos, trocar } from "../nucleo/dom.js";
import { contato } from "../motores/contato.js";
import { nair, tome } from "./figuras.js";
import { arrastar, segurar } from "../nucleo/gestos.js";
import * as audio from "../nucleo/audio.js";
import { PecaDeLuz, MaosDeLuz } from "./teatro-luz.js";

const RITMO = 0.13; // s por palavra: a legenda, a boca e a voz andam juntas

export const NOMES = { nair: "Nair, contrarregra", tome: "Tomé, iluminação", rubrica: "Rubrica" };

/** Cena com as duas testemunhas. A luz separa quem fala de quem escuta. */
export class Cena {
  constructor() {
    const figura = (f, x) => s("g", { transform: `translate(${x} 344) scale(1.32)` }, f);
    this.gN = s("g", { class: "lugar lugar-nair" }, figura(nair(), 318));
    this.gT = s("g", { class: "lugar lugar-tome" }, figura(tome(), 588));
    this.svg = s("svg", { viewBox: "0 0 900 430", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true", class: "cena-svg" },
      s("rect", { width: 900, height: 430, fill: "url(#fundo-cena)" }),
      // a luz da rua entra por uma janela que não se vê e se deita na parede em faixas
      s("g", { class: "persiana" }, Array.from({ length: 9 }, (_, i) => s("path", { d: `M${560 + i * 3} ${46 + i * 27} L${832 + i * 3} ${12 + i * 27} v15 L${560 + i * 3} ${62 + i * 27}Z` })),
        s("path", { d: "M684 20 L692 19 L718 300 H710Z", class: "persiana-vao" })),
      s("path", { d: "M900 0 V250 L560 336 L520 60Z", fill: "url(#facho-gelo)", class: "fumaca" }),
      s("path", { d: "M150 0 h34 L470 344 H190Z", fill: "url(#facho-ouro)", class: "refletor refletor-nair" }),
      s("path", { d: "M716 0 h34 L710 344 H430Z", fill: "url(#facho-ouro)", class: "refletor refletor-tome" }),
      s("path", { d: "M418 84 H482 L640 344 H260Z", fill: "url(#facho-ouro)", class: "refletor refletor-mesa" }),
      s("ellipse", { cx: 450, cy: 86, rx: 70, ry: 34, fill: "url(#poca-ouro)" }),
      s("path", { d: "M450 20 V54", class: "fio-lampada" }),
      s("path", { d: "M414 86 A36 34 0 0 1 486 86Z", fill: "url(#ouro)" }),
      this.gN, this.gT,
      s("path", { d: "M120 336 H780 L900 430 H0Z", fill: "url(#mesa-longe)" }),
      s("path", { d: "M120 336 H780", class: "fio-mesa" }),
      s("path", { d: "M340 352 C400 346 520 346 590 352 C560 362 380 362 340 352Z", class: "sombra-mesa" }),
      s("ellipse", { cx: 450, cy: 341, rx: 250, ry: 14, fill: "url(#poca-ouro)", class: "luz-mesa" }),
      s("rect", { x: 372, y: 345, width: 80, height: 7, rx: 3.5, class: "metal" }), s("ellipse", { cx: 362, cy: 348, rx: 20, ry: 7.5, class: "metal" }),
      s("rect", { x: 496, y: 345, width: 72, height: 7, rx: 3.5, class: "madeira" }), s("ellipse", { cx: 488, cy: 348, rx: 20, ry: 8, class: "madeira" }));
    this.quem = h("p", { class: "quem" });
    this.texto = h("p", { class: "texto-fala" });
    this.legenda = h("div", { class: "legenda-fala", "aria-live": "polite" }, this.quem, this.texto);
    this.acoes = h("div", { class: "fila acoes-fala" });
    // a cena inteira é um botão só: tocar continua a peça; tocar numa pessoa fala com ela
    this.aoTocar = null;
    this.botao = h("button", {
      type: "button", class: "cena-toque",
      onClick: (e) => this.aoTocar?.(this.luz.palco ? this.luz.quemEm(e) : e.target.closest?.(".lugar-nair") ? "nair" : e.target.closest?.(".lugar-tome") ? "tome" : null),
    }, this.svg);
    this.lugarDica = h("div", { class: "com-dica" }, this.botao);
    this.luz = new PecaDeLuz(this.lugarDica);
    this.el = h("div", { class: "cena" }, this.lugarDica, h("div", { class: "faixa-fala" }, this.legenda, this.acoes));
  }

  entrar() { this.luz.entrar(); }
  sair() { this.luz.sair(); audio.calarCena(); }

  /** O que um toque na cena faz agora. Sem função, a cena fica só para olhar. */
  aoToque(rotulo, f) {
    this.aoTocar = f;
    this.botao.disabled = !f;
    this.botao.setAttribute("aria-label", rotulo);
  }

  dizer({ quem, texto, gesto }) {
    this.luz.dizer(quem, gesto ?? "fala", texto.split(" ").length * RITMO);
    audio.calarCena();
    audio.murmurar(quem, texto, RITMO);
    this.quem.textContent = NOMES[quem] ?? quem;
    // palavra por palavra, no ritmo de uma fala; o texto inteiro já está na página para quem usa leitor de tela
    this.texto.replaceChildren(...texto.split(" ").flatMap((w, i) => [i ? " " : "", h("span", { class: "palavra", style: `--i:${i}` }, w)]));
    this.el.dataset.fala = quem;
    const pose = (q) => `lugar lugar-${q} pose-ativa-${quem === q ? gesto ?? "fala" : "escuta"}`;
    this.gN.setAttribute("class", pose("nair"));
    this.gT.setAttribute("class", pose("tome"));
  }
}

const yT = (t) => 168 - ((t - 5) / 33) * 128; // escala do termômetro: 5 a 38 °C

/** Uma metade da bancada: colher, termômetro, mão e os fios de energia. */
class Posto {
  constructor(obj, nome) {
    this.obj = obj;
    const g = (cls, ...f) => s("g", { class: cls }, ...f);
    this.coluna = s("rect", { x: 41, y: 120, width: 6, height: 60, class: "termo-fio" });
    this.termo = g("termo-bancada",
      s("rect", { x: 35, y: 32, width: 18, height: 148, rx: 9, class: "termo-vidro" }),
      [10, 20, 30].map((t) => [s("path", { d: `M53 ${yT(t)} h7`, class: "risca" }), s("text", { x: 64, y: yT(t) + 5, class: "escala" }, `${t}`)]),
      this.coluna, s("circle", { cx: 44, cy: 182, r: 11, class: "termo-fio" }));
    // mão de perfil: punho no alto à direita, dedos estendidos sobre o cabo
    const dedo = (d) => [s("path", { d, class: "dedo-borda" }), s("path", { d, class: "dedo" })];
    this.mao = g("mao",
      s("path", { d: "M186 -20 L236 -6 L222 44 L172 28Z", class: "nair-roupa" }),
      s("path", { d: "M180 26 L216 38 C214 62 218 78 212 98 C206 120 184 130 160 126 C142 122 140 104 150 92 C164 76 174 52 180 26Z", class: "pele-1" }),
      dedo("M160 100 C142 102 122 112 100 128"),
      dedo("M166 106 C146 108 130 116 110 130"),
      dedo("M172 112 C154 114 140 120 124 131"),
      dedo("M178 116 C164 118 152 124 141 131"),
      s("path", { d: "M204 92 C200 110 190 120 178 128", class: "dedo-borda polegar" }), s("path", { d: "M204 92 C200 110 190 120 178 128", class: "dedo polegar" }));
    this.fios = g("fios-energia");
    const colher = obj === "metal"
      ? [s("path", { d: "M78 188 H222 Q229 193 222 198 H78Z", class: "metal" }), s("ellipse", { cx: 60, cy: 194, rx: 34, ry: 12, class: "metal" }), s("ellipse", { cx: 58, cy: 192, rx: 22, ry: 6, class: "metal-sombra" })]
      : [s("path", { d: "M78 186 H224 Q232 193 224 200 H78Z", class: "madeira" }), s("ellipse", { cx: 58, cy: 193, rx: 36, ry: 14, class: "madeira" }), s("path", { d: "M92 191 H216 M100 196 H206 M34 192 H80", class: "veio" })];
    // o desenho de reserva (mão e colher) só aparece quando não há placa para os grãos
    this.svg = s("svg", { viewBox: "0 -22 460 226", "aria-hidden": "true" },
      s("path", { d: "M-20 150 H480", class: "fio-mesa" }),
      s("ellipse", { cx: 230, cy: 154, rx: 220, ry: 12, fill: "url(#poca-gelo)", class: "luz-mesa" }),
      s("g", { class: "so-desenho", transform: "translate(86 -52)" }, colher, this.mao),
      this.fios, s("g", { transform: "translate(0 -46)" }, this.termo));
    this.dados = h("div", { class: "posto-dados" });
    this.svg.append(s("g", { class: "encosto", "aria-hidden": "true" }, [0, 1, 2].map((i) => s("ellipse", { cx: 200, cy: 140, rx: 52, ry: 11, class: "onda", style: `--i:${i}` }))));
    this.volta = s("circle", { cx: 200, cy: 118, r: 46, class: "volta", pathLength: 100, transform: "rotate(-90 200 118)" });
    this.svg.append(this.volta);
    this.botao = h("button", { type: "button", class: "posto-toque", "data-posto": obj }, this.svg);
    this.el = h("section", { class: `posto posto-${obj}` }, h("h3", {}, nome), this.botao, this.dados);
    this.nFios = -1;
    this.tocando(false);
  }

  tocando(v) {
    this.encosta = v;
    this.mao.classList.toggle("encosta", v);
    this.svg.classList.toggle("em-contato", v);
  }

  /** Quanto do toque já passou, de 0 a 1: o anel se fecha em volta do punho. */
  progresso(u) { this.volta.style.strokeDashoffset = 100 - 100 * (u ?? 0); this.volta.style.opacity = u == null ? 0 : 1; }

  mostrar({ leitura, antes, energia, pele, duracao, lente }) {
    this.aoMostrar?.({ encosta: this.encosta, joules: energia ?? 0, lente: !!lente, alvoFrio: pele != null ? (33 - pele) / 11 : 0 });
    // a ponta dos dedos esfria à vista: 0 = 33 °C, 1 = 22 °C
    this.mao.style.setProperty("--frio", lente && pele != null ? ((33 - pele) / 11).toFixed(3) : 0);
    this.termo.style.opacity = leitura == null ? 0.7 : 1; // apagado, mas a escala continua legível
    const y = yT(leitura ?? 5);
    atributos(this.coluna, { y, height: Math.max(0, 180 - y) });
    const n = lente && energia != null ? Math.round(energia) : 0;
    if (n !== this.nFios) {
      this.nFios = n;
      this.fios.replaceChildren(...Array.from({ length: n }, (_, i) => {
        return s("path", { d: `M${112 + (i % 22) * 13} 178 v8` });
      }));
    }
    this.botao.setAttribute("aria-label", `${this.obj === "metal" ? "Colher de metal" : "Colher de pau"}. ${leitura == null ? "Ainda sem medida" : `Termômetro em ${num(leitura, 1, 1)} graus Celsius`}.${n ? ` ${n} traços de energia.` : ""} Segure para Nair manter a mão encostada.`);
    trocar(this.dados,
      h("p", {}, h("strong", {}, leitura == null ? "Sem medida" : `${num(leitura, 1, 1)} °C`), leitura != null && h("span", {}, antes ? " antes do toque" : " depois do toque")),
      lente && h("p", {}, energia == null ? "Sem toque observado" : [h("strong", {}, `${num(energia, 0)} J`), h("span", {}, ` em ${num(duracao, 0)} s de toque`)]),
      lente && pele != null && h("p", {}, h("strong", {}, `${num(pele, 1, 1)} °C`), h("span", {}, " na pele que encosta")));
  }
}

export class Mesa {
  constructor() {
    this.postos = { metal: new Posto("metal", "Colher de metal"), madeira: new Posto("madeira", "Colher de pau") };
    this.grafico = h("div", { class: "grafico lente-grafico" });
    this.titulo = h("p", { class: "mesa-titulo" });
    this.bandeja = h("div", { class: "bandeja-objetos", role: "group", "aria-label": "Objetos da mesa" });
    this.el = h("div", { class: "mesa-ensaio" }, this.titulo, this.bandeja, (this.lugarDica = h("div", { class: "postos com-dica" }, this.postos.metal.el, this.postos.madeira.el)),
      (this.lenteEl = h("figure", { class: "lente" }, (this.legendaLente = h("figcaption", {})), (this.lugarGrandeza = h("div", {})), this.grafico,
        h("p", { class: "dica" }, "Cada traço aceso debaixo da colher vale cerca de 1 J, e 60 centelhas entram por joule. Quanto mais azuis os dedos, mais a pele esfriou. Valores ilustrativos do modelo."))));
    this.grandeza = "energia"; // ou "pele"
    this.luz = new MaosDeLuz(this.lugarDica, this.postos);
    for (const [k, p] of Object.entries(this.postos)) p.aoMostrar = (m) => this.luz.mostrar(k, m);
  }
  entrar() { this.luz.entrar(); }
  sair() { this.luz.sair(); }

  /**
   * Os objetos na mão de quem visita. O termômetro é levado até a colher (ou escolhido e
   * depois a colher). A mão encosta enquanto a pessoa segura a colher.
   */
  objetos({ aoMedir, aoEncostar, aoLargar, aoLente, aoRecomecar, lente }) {
    const icone = (...f) => s("svg", { viewBox: "0 0 40 56", "aria-hidden": "true" }, ...f);
    const termo = () => icone(s("rect", { x: 14, y: 3, width: 12, height: 40, rx: 6, class: "termo-vidro" }), s("rect", { x: 18, y: 22, width: 4, height: 22, class: "termo-fio" }), s("circle", { cx: 20, cy: 46, r: 8, class: "termo-fio" }));
    const t = (this.termometro = h("button", { type: "button", class: "objeto objeto-termometro", "aria-pressed": "false", "aria-label": "Termômetro. Escolha e depois toque numa colher" }, termo(), h("span", {}, "Termômetro")));
    const l = h("button", { type: "button", class: "objeto", id: "lente", "aria-pressed": String(lente) },
      icone(s("circle", { cx: 20, cy: 20, r: 14, class: "lupa" }), s("path", { d: "M20 34 V53", class: "lupa cabo-lupa" }), s("path", { d: "M14 14 q4 5 0 11 M20 13 q4 6 0 13 M26 14 q4 5 0 11", class: "lupa-fios" })), h("span", {}, "Lente de energia"));
    l.addEventListener("click", () => { const v = l.getAttribute("aria-pressed") !== "true"; l.setAttribute("aria-pressed", String(v)); aoLente(v); });
    const r = h("button", { type: "button", class: "objeto objeto-leve", onClick: aoRecomecar },
      icone(s("path", { d: "M31 30 A12 12 0 1 1 27 19 M28 10 V20 H18", class: "lupa" })), h("span", {}, "Recomeçar"));
    trocar(this.bandeja, t, l, r);

    const escolher = (v) => { t.setAttribute("aria-pressed", String(v)); this.el.classList.toggle("medindo", v); };
    const naMao = () => t.getAttribute("aria-pressed") === "true";
    t.addEventListener("click", () => escolher(!naMao()));
    t.addEventListener("keydown", (e) => { if (e.key === "Escape") escolher(false); });
    let solto = null;
    let alvo = null;
    const debaixo = (x, y) => Object.entries(this.postos).find(([, p]) => { const b = p.botao.getBoundingClientRect(); return x > b.left && x < b.right && y > b.top - 20 && y < b.bottom + 20; })?.[0] ?? null;
    arrastar(t, {
      aoPegar: () => {
        if (t.disabled) return false;
        escolher(false);
        solto = h("div", { class: "objeto-solto", "aria-hidden": "true" }, termo());
        document.body.append(solto);
        this.el.classList.add("medindo");
        t.classList.add("saiu");
      },
      aoMover: ({ x, y }) => {
        solto.style.transform = `translate(${x}px, ${y}px)`;
        alvo = debaixo(x, y);
        for (const [k, p] of Object.entries(this.postos)) p.el.classList.toggle("alvo", k === alvo);
      },
      aoSoltar: (_, cancelado) => {
        solto.remove();
        t.classList.remove("saiu");
        this.el.classList.remove("medindo");
        for (const p of Object.values(this.postos)) p.el.classList.remove("alvo");
        if (alvo && !cancelado) aoMedir(alvo);
        alvo = null;
      },
    });
    for (const [k, p] of Object.entries(this.postos)) {
      const b = p.botao.cloneNode(false); // um botão novo a cada montagem: nenhum ouvinte antigo fica para trás
      b.append(p.svg);
      p.botao.replaceWith(b);
      p.botao = b;
      b.addEventListener("click", () => { if (naMao()) { escolher(false); aoMedir(k); } });
      segurar(b, { aoComecar: () => (naMao() ? false : aoEncostar(k)), aoLargar });
    }
  }

  /** toques: { metal: {parametros, duracao}, madeira: ... }; tempo = instante do toque mostrado. */
  curvas(toques, tempo) {
    const ePele = this.grandeza === "pele";
    this.legendaLente.textContent = ePele ? "Temperatura da pele que encosta, em °C" : "Energia que saiu da pele, em joules (J)";
    const W = 520;
    const H = 190;
    const usados = Object.entries(toques).filter(([, q]) => q);
    const fim = Math.max(10, ...usados.map(([, q]) => q.duracao));
    const x = (t) => 40 + (t / fim) * 372;
    const [piso, teto, marcas] = ePele ? [21, 35, [22, 25, 28, 31, 34]] : [0, 20, [0, 5, 10, 15, 20]];
    const y = (v) => 156 - ((v - piso) / (teto - piso)) * 138;
    const valor = (q, t) => { const c = contato(q.parametros, t); return ePele ? c.pele : c.energia; };
    const linha = ([obj, q]) => {
      const ate = tempo == null ? q.duracao : Math.min(tempo, q.duracao);
      const pts = Array.from({ length: 41 }, (_, i) => { const t = (ate * i) / 40; return `${x(t).toFixed(1)} ${y(valor(q, t)).toFixed(1)}`; });
      const e = valor(q, ate);
      return [s("path", { d: "M" + pts.join(" L"), class: `energia-${obj}` }), s("text", { x: x(ate) + 8, y: y(e) + 5, class: "forte" }, obj === "metal" ? "metal" : "madeira")];
    };
    this.grafico.replaceChildren(s("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": usados.length ? usados.map(([o, q]) => `${o}: ${num(valor(q, q.duracao), ePele ? 1 : 0)} ${ePele ? "graus na pele" : "joules"} em ${q.duracao} segundos`).join("; ") : "Nenhum toque observado ainda." },
      ePele && s("path", { d: `M40 156 H412`, class: "eixo" }),
      marcas.map((v) => [s("path", { d: `M40 ${y(v)} H412`, class: v ? "nivel" : "eixo" }), s("text", { x: 32, y: y(v) + 5, "text-anchor": "end" }, v)]),
      [0, fim / 2, fim].map((t) => s("text", { x: x(t), y: 178, "text-anchor": "middle" }, t === fim ? `${num(t)} s` : num(t))),
      usados.map(linha)));
  }
}
