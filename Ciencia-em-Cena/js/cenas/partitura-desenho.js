// Desenho da Partitura: gráfico e pauta no MESMO eixo do tempo. A nota nasce no ponto
// em que a curva cruza um novo nível e desce por um fio até a pauta.

import { h, s, num, atributos } from "../nucleo/dom.js";
import { valorEm, passagens } from "../motores/partitura.js";
import { DURACAO } from "../dados/partitura.js";
import { movimentoReduzido } from "../nucleo/acesso.js";
import { pulsar } from "../nucleo/luz-viva.js";
import { arrastar, segurarRolagem } from "../nucleo/gestos.js";

const FORMA = {
  A: { cls: "serie-a", ponto: (x, y) => s("circle", { cx: x, cy: y, r: 5.5 }) },
  B: { cls: "serie-b", ponto: (x, y) => s("rect", { x: x - 5, y: y - 5, width: 10, height: 10 }) },
  C: { cls: "serie-c", ponto: (x, y) => s("path", { d: `M${x} ${y - 7} L${x + 7} ${y} L${x} ${y + 7} L${x - 7} ${y}Z` }) },
  E: { cls: "serie-e", ponto: (x, y) => s("circle", { cx: x, cy: y, r: 4.5 }) },
};

export class Desenho {
  constructor({ aoMover, aoTocar, aoEsfregar, aoTrecho, aoSolo } = {}) {
    this.aoMover = aoMover;
    this.aoTrecho = aoTrecho; // puxar as pontas da barra: (início, fim, acabou)
    this.aoSolo = aoSolo; // tocar na letra da série
    this.el = h("div", { class: "folha" });
    this.opcoes = { series: [], grafico: true, trecho: null, cego: false, alcas: null, janela: false, solo: null };
    this.reveladas = new Set();
    this.pos = 0;
    this.obs = new ResizeObserver(() => {
      const w = Math.round(this.el.clientWidth);
      if (w && w !== this.W) this.desenhar();
    });
    this.obs.observe(this.el);
    this.el.addEventListener("click", (ev) => {
      if (ev.target.closest(".alca, .ponta, .letra-botao") || performance.now() - (this.soltou ?? -1e9) < 250) return;
      aoTocar?.();
    });
    // a luz vem junto com o dedo, e as notas soam por onde ela passa
    arrastar(this.el, {
      aoPegar: (ev) => (ev.target.closest(".alca, .ponta, .letra-botao") ? false : (this.el.classList.add("levando"), aoEsfregar?.(this.pos, "inicio"))),
      aoMover: ({ x }) => aoEsfregar?.(this.tempoEm(x), "mover"),
      aoSoltar: () => { this.el.classList.remove("levando"); aoEsfregar?.(this.pos, "fim"); },
    });
  }

  /** Instante da folha debaixo de uma posição da tela. */
  tempoEm(clientX) {
    const b = this.svg.getBoundingClientRect();
    const k = b.width / this.W || 1; // a cena ampliada muda o tamanho na tela, não as medidas
    return Math.min(DURACAO, Math.max(0, (((clientX - b.left) / k - this.l) / (this.W - this.l - this.r)) * DURACAO));
  }

  destruir() { this.obs.disconnect(); }

  definir(op) {
    Object.assign(this.opcoes, op);
    this.desenhar();
  }

  x = (t) => this.l + (t / DURACAO) * (this.W - this.l - this.r);
  y = (n) => this.topo + this.alto * (1 - n / 10);

  desenhar() {
    const { series, grafico, trecho, cego, alcas, janela, solo } = this.opcoes;
    const W = (this.W = Math.round(this.el.clientWidth) || 360);
    const estreito = W < 560;
    const baixo = window.innerHeight < 860; // em telas de 768 px de altura, tudo tem de caber sem rolar
    this.l = estreito ? 40 : 54;
    this.r = estreito ? 16 : 24;
    this.topo = grafico ? 54 : 34;
    this.alto = grafico ? (estreito ? 220 : baixo ? 196 : 262) : 0;
    const base = this.topo + this.alto;
    const pautas = grafico ? base + 48 : this.topo + 26;
    const passo = grafico ? (baixo ? 70 : 78) : baixo ? 82 : 100;
    const H = pautas + series.length * passo + (grafico ? 8 : 32) + (janela ? 46 : 0);
    const { x, y } = this;
    const resumo = series.map((q) => `${q.nome}: ${passagens(q.pontos).length} notas em 20 segundos`).join("; ");
    const foco = ["alca", "ponta", "letra"].map((k) => [k, this.el.contains(document.activeElement) ? document.activeElement.dataset?.[k] : undefined]).find(([, v]) => v !== undefined);

    const svg = s("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": cego ? "Pauta vazia. As notas aparecem quando soam." : `Partitura. ${resumo}.` });

    if (trecho && (trecho[0] > 0 || trecho[1] < DURACAO))
      svg.append(s("rect", { x: x(trecho[0]), y: this.topo, width: x(trecho[1]) - x(trecho[0]), height: H - this.topo - (janela ? 24 : 6), class: "trecho" }));

    if (grafico) {
      for (let n = 0; n <= 10; n++) svg.append(s("path", { d: `M${this.l} ${y(n)} H${W - this.r}`, class: n === 0 ? "eixo" : "nivel" }));
      for (let n = 0; n <= 10; n += 2) svg.append(s("text", { x: this.l - 9, y: y(n) + 4.5, "text-anchor": "end", class: "num" }, n));
      svg.append(s("text", { x: 6, y: 18, class: "num" }, "Produto P acumulado (mmol)"));
    }
    for (let t = 0; t <= DURACAO; t += 5) {
      const ye = grafico ? base : pautas + series.length * passo - 14;
      svg.append(s("path", { d: `M${x(t)} ${ye} v7`, class: "eixo" }));
      svg.append(s("text", { x: x(t), y: ye + 23, "text-anchor": t === 20 ? "end" : "middle", class: "num" }, t === 20 ? "20 s" : t));
    }

    this.cordas = new Map(); // série -> as cinco linhas da pauta, que vibram quando a nota bate
    this.ondas = s("g", { class: "ondas", "aria-hidden": "true" });
    this.notas = new Map();
    this.pontos = []; // um ponto vivo corre em cada curva, junto com o cursor
    const tri = grafico && trecho && (trecho[0] > 0 || trecho[1] < DURACAO) ? this.triangulos(series.filter((q) => !q.apagada && !q.segredo), trecho) : null;
    if (tri) svg.append(tri.formas);
    series.forEach((q, i) => {
      const f = FORMA[q.forma ?? q.id];
      const y0 = pautas + i * passo + 14;
      const g = s("g", { class: f.cls + (q.apagada ? " apagada" : "") + (q.segredo ? " segredo" : "") });
      const linhas = Array.from({ length: 5 }, (_, k) => ({ y: y0 + k * 9, el: s("path", { d: `M${this.l - 6} ${y0 + k * 9} H${W - this.r}`, class: "pauta" }) }));
      this.cordas.set(q.id, linhas);
      g.append(...linhas.map((c) => c.el));
      const so = solo === q.id;
      const letra = s("g", { class: "letra-botao", role: "button", tabindex: 0, "data-letra": q.id, "aria-pressed": String(so), "aria-label": so ? `Voltar a ouvir as duas. Agora: só ${q.nome}` : `Ouvir só ${q.nome}` },
        s("rect", { x: 0, y: y0 - 4, width: this.l - 8, height: 44, rx: 8, class: "letra-alvo" }),
        s("text", { x: 6, y: y0 + 29, class: "letra" }, q.letra ?? q.id));
      letra.addEventListener("click", () => this.aoSolo?.(so ? "juntas" : q.id));
      letra.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); this.aoSolo?.(so ? "juntas" : q.id); } });
      g.append(letra);
      if (grafico && !q.segredo) {
        if (!q.apagada) {
          const vivo = s("circle", { r: 7, class: "vivo" });
          this.pontos.push({ vivo, pontos: q.pontos });
          queueMicrotask(() => g.append(vivo)); // por cima da curva
        }
        const tracado = q.pontos.map((p) => `${x(p.t)} ${y(p.n)}`).join(" L");
        if (!q.apagada) g.append(s("path", { d: `M${x(0)} ${y(0)} L${tracado} L${x(DURACAO)} ${y(0)}Z`, class: "sob-curva" }));
        g.append(s("path", { d: `M${tracado}`, class: "curva" }));
        if (trecho && !q.apagada && (trecho[0] > 0 || trecho[1] < DURACAO)) {
          const [a, b] = trecho;
          g.append(s("path", { d: `M${x(a)} ${y(valorEm(q.pontos, a))} L${x(b)} ${y(valorEm(q.pontos, b))}`, class: "corda" }));
        }
        q.pontos.forEach((p) => { const e = f.ponto(x(p.t), y(p.n)); e.setAttribute("class", "amostra"); g.append(e); });
      }
      const yn = y0 + 18;
      for (const e of passagens(q.pontos)) {
        const chave = q.id + e.k;
        const cx = x(e.t);
        const fio = grafico && !q.segredo ? s("path", { d: `M${cx} ${y(e.nivel)} V${yn - 6}`, class: "fio" + (q.fios ? " visto" : "") }) : null;
        const nota = s("g", { class: "nota" + (e.interpolado ? " interpolada" : " dada") + (q.segredo || (cego && !this.reveladas.has(chave)) ? " oculta" : "") },
          s("ellipse", { cx, cy: yn, rx: 6.6, ry: 4.9, transform: `rotate(-18 ${cx} ${yn})` }),
          s("path", { d: `M${cx + 5.8} ${yn - 2} V${yn - 30}` }));
        if (fio) g.append(fio);
        g.append(nota);
        this.notas.set(chave, { nota, fio, serie: q.id, t: e.t, cx, yn, cls: f.cls, yc: grafico && !q.segredo ? y(e.nivel) : null });
      }
      svg.append(g);
    });

    if (tri) svg.append(tri.rotulos);
    if (alcas) {
      const q = series.find((z) => z.id === alcas.serie);
      for (const i of alcas.indices) {
        const p = q.pontos[i];
        const g = s("g", {
          class: "alca", role: "slider", tabindex: 0, "data-alca": i,
          "aria-label": `Quantidade em ${p.t} segundos`, "aria-orientation": "vertical",
          "aria-valuemin": q.pontos[i - 1].n, "aria-valuemax": q.pontos[i + 1].n, "aria-valuenow": p.n, "aria-valuetext": `${num(p.n)} mmol`,
        },
          s("circle", { cx: x(p.t), cy: y(p.n), r: 24, class: "alca-alvo" }),
          s("circle", { cx: x(p.t), cy: y(p.n), r: 12, class: "alca-disco" }),
          s("path", { d: `M${x(p.t)} ${y(p.n) - 18} l-4 5 h8z M${x(p.t)} ${y(p.n) + 18} l-4 -5 h8z`, class: "alca-seta" }));
        g.addEventListener("pointerdown", (ev) => this.arrastar(ev, i));
        g.addEventListener("keydown", (ev) => this.tecla(ev, i, p.n));
        svg.append(g);
      }
    }

    if (janela) svg.append(this.barraDoTrecho(trecho, H - 24));
    svg.append(this.ondas);
    const yn0 = grafico ? base : pautas + series.length * passo - 14;
    this.cursor = s("g", { class: "cursor" },
      s("ellipse", { cx: 0, cy: H / 2, rx: 52, ry: H * 0.62, fill: "url(#facho-cursor)", class: "facho-cursor" }),
      s("path", { d: `M0 ${this.topo - 8} V${yn0 + 8} M0 ${yn0 + 29} V${Math.max(yn0 + 29, H - (janela ? 46 : 8))}` }), // interrompida onde estão os números do tempo
      (this.rotuloCursor = s("text", { x: 0, y: this.topo - 13, "text-anchor": "middle" })));
    svg.append(this.cursor);
    this.el.replaceChildren(svg);
    this.svg = svg;
    this.mover(this.pos);
    this.aoDesenhar?.();
    if (foco) svg.querySelector(`[data-${foco[0]}="${foco[1]}"]`)?.focus({ preventScroll: true });
  }

  /** Barra do trecho: puxe uma ponta para mudar o tamanho, ou o meio para levar o trecho inteiro. */
  barraDoTrecho([a, b], y) {
    const { x } = this;
    const g = s("g", { class: "barra-trecho" },
      s("path", { d: `M${x(0)} ${y} H${x(DURACAO)}`, class: "barra-fundo" }),
      s("path", { d: `M${x(a)} ${y} H${x(b)}`, class: "barra-meio ponta", "data-lado": "meio" }));
    const limitar = (lado, t) => (lado === "0" ? [Math.min(b - 1, Math.max(0, t)), b] : [a, Math.max(a + 1, Math.min(DURACAO, t))]);
    [a, b].forEach((t, i) => {
      const p = s("g", {
        class: "ponta", role: "slider", tabindex: 0, "data-ponta": i, "data-lado": i, "aria-label": i ? "Fim do trecho" : "Início do trecho",
        "aria-valuemin": i ? a + 1 : 0, "aria-valuemax": i ? DURACAO : b - 1, "aria-valuenow": t, "aria-valuetext": `${t} segundos`,
      }, s("circle", { cx: x(t), cy: y, r: 24, class: "alca-alvo" }), s("circle", { cx: x(t), cy: y, r: 15, class: "ponta-disco" }), s("text", { x: x(t), y: y + 5, "text-anchor": "middle", class: "ponta-n" }, t));
      p.addEventListener("keydown", (ev) => {
        const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5, Home: -99, End: 99 }[ev.key];
        if (d === undefined) return;
        ev.preventDefault();
        this.aoTrecho?.(...limitar(String(i), t + d), false);
      });
      g.append(p);
    });
    g.addEventListener("pointerdown", (ev) => {
      const lado = ev.target.closest(".ponta")?.dataset.lado;
      if (!lado || ev.button > 0) return;
      ev.preventDefault();
      segurarRolagem(ev);
      if (lado !== "meio") ev.target.closest(".ponta").focus({ preventScroll: true });
      const t0 = this.tempoEm(ev.clientX);
      let ultimo = [a, b];
      const mover = (e) => {
        const t = this.tempoEm(e.clientX);
        const d = Math.round(Math.min(DURACAO - b, Math.max(-a, t - t0)));
        const novo = lado === "meio" ? [a + d, b + d] : limitar(lado, Math.round(t));
        if (novo.join() === ultimo.join()) return;
        ultimo = novo;
        this.aoTrecho?.(...novo, false);
      };
      const soltar = () => {
        this.soltou = performance.now();
        for (const [n, f] of [["pointermove", mover], ["pointerup", soltar], ["pointercancel", soltar]]) window.removeEventListener(n, f);
        if (ultimo.join() !== [a, b].join()) this.aoTrecho?.(...ultimo, true);
      };
      for (const [n, f] of [["pointermove", mover], ["pointerup", soltar], ["pointercancel", soltar]]) window.addEventListener(n, f);
    });
    return g;
  }

  arrastar(ev, i) {
    ev.preventDefault();
    segurarRolagem(ev);
    this.svg.querySelector(`[data-alca="${i}"]`)?.focus({ preventScroll: true });
    this.aoMover(i, null, "inicio");
    const mover = (e) => {
      const b = this.svg.getBoundingClientRect();
      const yy = (e.clientY - b.top) * (this.svg.viewBox.baseVal.height / b.height);
      this.aoMover(i, 10 * (1 - (yy - this.topo) / this.alto), "mover");
    };
    const soltar = () => {
      this.soltou = performance.now();
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
      this.aoMover(i, null, "fim", true);
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
  }

  tecla(ev, i, n) {
    const d = { ArrowUp: 0.5, ArrowRight: 0.5, ArrowDown: -0.5, ArrowLeft: -0.5, PageUp: 2, PageDown: -2, Home: -99, End: 99 }[ev.key];
    if (d === undefined) return;
    ev.preventDefault();
    this.aoMover(i, null, "inicio");
    this.aoMover(i, n + d, "mover");
    this.aoMover(i, null, "fim");
  }

  mover(t) {
    this.pos = t;
    this.aoAndar?.();
    if (!this.cursor) return;
    const px = this.x(t);
    this.cursor.setAttribute("transform", `translate(${px} 0)`);
    for (const n of this.notas.values()) n.nota.classList.toggle("soou", t > 0 && n.t <= t + 1e-6);
    for (const { vivo, pontos } of this.pontos) atributos(vivo, { cx: px, cy: this.y(valorEm(pontos, t)) });
    this.rotuloCursor.textContent = `${num(t, 1, 1)} s`;
    atributos(this.rotuloCursor, { "text-anchor": px < this.l + 14 ? "start" : px > this.W - 40 ? "end" : "middle" });
  }

  /** Inclinação à vista: o mesmo Δt para todas, e o quanto cada curva subiu nele. */
  triangulos(series, [a, b]) {
    const g = s("g", { class: "triangulos", "aria-hidden": "true" });
    const { x, y } = this;
    const rotulos = [];
    for (const q of series) {
      const [na, nb] = [valorEm(q.pontos, a), valorEm(q.pontos, b)];
      const cls = FORMA[q.forma ?? q.id].cls;
      g.append(s("path", { d: `M${x(a)} ${y(na)} H${x(b)} V${y(nb)}Z`, class: `triangulo ${cls}` }));
      if (x(b) - x(a) > 62) rotulos.push({ cls, y: y((na + nb) / 2) + 5, t: `+${num(nb - na)} mmol` });
    }
    rotulos.sort((p, r) => p.y - r.y).forEach((r, i) => { if (i && r.y - rotulos[i - 1].y < 18) r.y = rotulos[i - 1].y + 18; });
    const direita = x(b) + 84 < this.W;
    const gr = s("g", { class: "triangulos", "aria-hidden": "true" });
    rotulos.forEach((r) => gr.append(s("text", { x: direita ? x(b) + 8 : x(b) - 10, y: r.y, "text-anchor": direita ? "start" : "end", class: `subida ${r.cls}` }, r.t)));
    return { formas: g, rotulos: gr };
  }

  /** Uma batida: revela a nota (na escuta às cegas) e acende o fio por um instante. */
  bater(chave) {
    this.reveladas.add(chave);
    const n = this.notas.get(chave);
    if (!n) return;
    if (!n.nota.closest(".segredo")) n.nota.classList.remove("oculta");
    if (!movimentoReduzido() && !n.nota.closest(".segredo")) {
      pulsar(0.45);
      this.vibrar(n.serie);
      this.ondular(n);
    }
    for (const e of [n.nota, n.fio]) {
      if (!e) continue;
      e.classList.add("bate");
      setTimeout(() => e.classList.remove("bate"), 420);
    }
  }

  revelar(chave) {
    this.reveladas.add(chave);
    const n = this.notas.get(chave);
    if (n && !n.nota.closest(".segredo")) n.nota.classList.remove("oculta");
  }

  /** Círculos de luz que se abrem na nota e no ponto da curva que a fez nascer. */
  ondular({ cx, yn, yc, cls }) {
    const el = s("g", { class: `onda-nota ${cls}` },
      [0, 1, 2].map((i) => s("circle", { cx, cy: yn, r: 46, style: `--i:${i}` })),
      yc != null && s("circle", { cx, cy: yc, r: 26, style: "--i:0" }));
    this.ondas.append(el);
    setTimeout(() => el.remove(), 1500);
  }

  /** A pauta balança como corda: grande no começo, some em menos de um segundo. */
  vibrar(serie) {
    this.tremores ??= new Map();
    const parada = !this.tremores.size;
    this.tremores.set(serie, performance.now());
    if (!parada) return;
    const quadro = (agora) => {
      for (const [id, t0] of this.tremores) {
        const t = Math.max(0, (agora - t0) / 1000);
        const fim = t > 0.9 || !this.el.isConnected;
        const [a, b] = [this.l - 6, this.W - this.r];
        (this.cordas.get(id) ?? []).forEach(({ y, el }, k) => {
          const amp = fim ? 0 : 7 * Math.exp(-5 * t) * Math.sin(t * 52 + k * 0.8);
          el.setAttribute("d", fim ? `M${a} ${y} H${b}` : `M${a} ${y} Q${(a + b) / 2} ${(y + amp * 2).toFixed(2)} ${b} ${y}`);
        });
        if (fim) this.tremores.delete(id);
      }
      if (this.tremores.size) requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
  }

  esquecer() { this.reveladas.clear(); }
}

/** Dois frascos graduados: cada nota é 1 mmol que cai. Os dois enchem até o mesmo traço. */
export class Frascos {
  constructor(series) {
    this.itens = series.map((q) => {
      const y = (n) => 206 - n * 19;
      const liquido = s("rect", { x: 11, y: y(10), width: 66, height: 190, class: "liquido" });
      const gota = s("path", { d: "M44 -12 C49 -4 51 0 51 3 A7 7 0 0 1 37 3 C37 0 39 -4 44 -12Z", class: "gota" });
      const dentro = s("rect", { x: 13, y: y(10), width: 62, height: 189, fill: "none" });
      const numero = h("strong", {}, "0");
      return {
        liquido, gota, numero, dentro, n: 0,
        el: h("div", { class: `frasco ${FORMA[q.id].cls}` },
          s("svg", { viewBox: "0 0 112 214", "aria-hidden": "true" },
            s("clipPath", { id: `c-frasco-${q.id}` }, s("path", { d: "M11 8 V190 Q11 206 27 206 H61 Q77 206 77 190 V8Z" })),
            s("g", { "clip-path": `url(#c-frasco-${q.id})` }, liquido),
            gota, dentro,
            s("path", { d: "M5 5 Q11 6 11 13 V190 Q11 206 27 206 H61 Q77 206 77 190 V13 Q77 6 83 5", class: "vidro" }),
            s("path", { d: "M19 18 V178", class: "vidro-luz" }),
            [2, 4, 6, 8, 10].map((n) => [s("path", { d: `M77 ${y(n)} h-11`, class: "graduacao" }), s("text", { x: 87, y: y(n) + 4, class: "grau" }, n)])),
          h("p", {}, h("span", {}, q.nome), h("span", { class: "frasco-n" }, numero, " mmol"))),
      };
    });
    this.el = h("div", { class: "frascos", role: "img", "aria-label": "Dois frascos. Cada nota acrescenta 1 mmol de P." }, this.itens.map((i) => i.el));
  }

  mostrar(quantos, tocando) {
    this.itens.forEach((it, k) => {
      const n = quantos[k];
      if (n === it.n) return;
      const caiu = tocando && n === it.n + 1;
      it.n = n;
      it.numero.textContent = n;
      it.liquido.style.transform = `scaleY(${n / 10})`;
      if (caiu) {
        it.gota.style.setProperty("--queda", `${202 - n * 19}px`);
        it.gota.classList.remove("cai");
        it.gota.getBoundingClientRect(); // reinicia a animação
        it.gota.classList.add("cai");
      }
    });
  }
}
