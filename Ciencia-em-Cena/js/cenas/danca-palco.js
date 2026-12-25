// Palco da Dança. A posição de cada bailarino é função pura do tempo do relógio:
// pausar, voltar e rever um ciclo mostram sempre a mesma cena.

import { h, s, num, atributos } from "../nucleo/dom.js";
import { movimentoReduzido } from "../nucleo/acesso.js";
import { SEGUNDOS_POR_CICLO as CICLO } from "../dados/danca.js";
import { ensaiar } from "../motores/danca.js";
import { arrastar } from "../nucleo/gestos.js";
import { figurinoA, figurinoB } from "./figuras.js";
import { CorpoDeBaile } from "./danca-corpo.js";

const TRAVESSIA = 2; // s
// três filas em profundidade: a da frente se enche primeiro
const LARGO = { W: 900, H: 540, xA: [78, 176, 274, 372], xB: [528, 626, 724, 822], y: [488, 366, 262], escala: 1, cx: 450, horizonte: 178, sobe: 218, desce: 500, perto: 1.12, longe: 0.8 };
const ESTREITO = { W: 390, H: 560, xA: [36, 90, 144], xB: [246, 300, 354], y: [522, 424, 326, 236], escala: 0.68, cx: 195, horizonte: 190, sobe: 225, desce: 530, perto: 0.84, longe: 0.62 };

/** Roteiro de movimentos a partir do ensaio: quem sai de onde, para onde e quando. */
export function roteiro(inicial, ciclos) {
  const { quadros, trocas } = ensaiar(inicial, ciclos);
  const lugar = {}; // id -> [lado, índice]
  quadros[0].elenco.forEach((b) => { lugar[b.id] = [b.estado, b.estado === "A" ? b.id - 1 : b.id - 1 - inicial.A]; });
  const marcas = [{ ...lugar }];
  const passos = [];
  trocas.forEach((t, c) => {
    const livres = { A: [], B: [] };
    t.ab.forEach((id) => livres.A.push(lugar[id][1]));
    t.ba.forEach((id) => livres.B.push(lugar[id][1]));
    const ocupado = (lado, i) => Object.values(lugar).some(([l, j]) => l === lado && j === i);
    const vaga = (lado) => {
      if (livres[lado].length) return livres[lado].shift();
      for (let i = 0; i < 12; i++) if (!ocupado(lado, i)) return i;
      throw new Error("Palco sem vaga");
    };
    const destinos = [...t.ab.map((id) => [id, "B"]), ...t.ba.map((id) => [id, "A"])];
    for (const [id, lado] of destinos) {
      const de = lugar[id];
      const para = [lado, vaga(lado)];
      const grupo = lado === "B" ? t.ab : t.ba;
      const i = grupo.indexOf(id);
      const ini = c * CICLO + 0.4 + (grupo.length > 1 ? i / (grupo.length - 1) : 0.4) * 1.1 + (lado === "A" ? 0.22 : 0);
      passos.push({ id, ciclo: c, de, para, ini, meio: ini + TRAVESSIA / 2, fim: ini + TRAVESSIA, ordem: i, sentido: lado === "B" ? "ab" : "ba" });
      lugar[id] = para;
    }
    marcas.push({ ...lugar });
  });
  return { quadros, trocas, marcas, passos, duracao: ciclos.length * CICLO, ciclos };
}

const suave = (u) => u * u * (3 - 2 * u);

export class Palco {
  constructor({ aoSeguir, aoTocar, aoEsfregar, aoPegar, aoMudarLado, aoLevar } = {}) {
    this.el = h("div", { class: "tablado-danca" });
    this.t = 0;
    this.seguido = null; // número do bailarino acompanhado
    this.el.addEventListener("click", (ev) => {
      const g = ev.target.closest(".bailarino");
      if (g) aoSeguir?.(Number(g.dataset.id));
      else aoTocar?.();
    });
    // na coreografia, quem está debaixo do dedo vem junto; no resto do palco, o dedo leva o tempo
    this.editavel = false;
    this.mao = null; // { id, x, y, lado } de quem está sendo levado
    let t0 = 0;
    let pega = null;
    arrastar(this.el, {
      aoPegar: (ev) => {
        this.el.classList.add("levando");
        const g = this.editavel && ev.target.closest(".bailarino");
        if (g) {
          const id = Number(g.dataset.id);
          aoPegar?.(id);
          const q = this.pose(id, this.t, false);
          const m = this.noPalco(ev.clientX, ev.clientY);
          pega = { id, ax: q.x - m.x, ay: q.y - m.y, x0: ev.clientX, y0: ev.clientY };
          this.mao = { id, x: q.x, y: q.y, lado: q.estado };
        } else { t0 = this.t; aoEsfregar?.(t0, "inicio"); }
      },
      aoMover: ({ x, y, dx }) => {
        if (!this.mao) { aoEsfregar?.(Math.min(this.rot.duracao, Math.max(0, t0 + (dx / this.el.getBoundingClientRect().width) * this.rot.duracao)), "mover"); return; }
        const m = this.noPalco(x, y);
        this.mao.x = Math.min(this.g.W - 20, Math.max(20, m.x + pega.ax));
        this.mao.y = Math.min(this.g.H - 20, Math.max(this.g.y.at(-1) - 6, m.y + pega.ay));
        const lado = this.mao.x < this.g.cx ? "A" : "B";
        if (lado !== this.mao.lado) { this.mao.lado = lado; this.mao.virou = performance.now(); aoMudarLado?.(lado); this.girar(); }
        this.mostrar(this.t);
      },
      aoSoltar: (_, cancelado) => {
        this.el.classList.remove("levando");
        if (!this.mao) { aoEsfregar?.(this.t, "fim"); return; }
        const { id, lado } = this.mao;
        this.mao = null;
        if (cancelado) this.mostrar(this.t); else aoLevar?.(id, lado);
      },
    });
    this.obs = new ResizeObserver(() => {
      const novo = this.el.clientWidth < 600 ? ESTREITO : LARGO;
      if (novo !== this.g) { this.g = novo; this.construir(); }
    });
    this.obs.observe(this.el);
    this.g = LARGO;
    this.desenho = h("div", { class: "desenho" });
    this.el.append(this.desenho);
    this.vivas = null; // id -> pose de cada um agora; o corpo de baile lê daqui
    this.baile = new CorpoDeBaile(this);
  }

  destruir() { this.obs.disconnect(); this.baile.parar(); }

  /** Quem está na frente é maior. */
  escalaEm(y) {
    const { y: filas, perto, longe } = this.g;
    return longe + ((perto - longe) * (y - filas.at(-1))) / (filas[0] - filas.at(-1));
  }

  /** Da tela para as medidas do desenho. */
  noPalco(x, y) {
    return new DOMPoint(x, y).matrixTransform(this.desenho.querySelector(".marcacao").getScreenCTM().inverse());
  }

  /** Redesenha até a troca de figurino na mão terminar o giro. */
  girar() {
    const passo = () => {
      if (!this.mao) return;
      this.mostrar(this.t);
      if (performance.now() - this.mao.virou < 720) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  editar(v) { this.editavel = v; this.el.classList.toggle("editavel", v); }

  encenar(rot) {
    this.rot = rot;
    this.g = (this.el.clientWidth || 800) < 600 ? ESTREITO : LARGO;
    this.construir();
  }

  construir() {
    if (!this.rot) return;
    const { W, H, cx, xA, xB, horizonte: hz } = this.g;
    const meioA = (xA[0] + xA.at(-1)) / 2;
    const meioB = (xB[0] + xB.at(-1)) / 2;
    const largo = this.g === LARGO;
    const r = largo ? 158 : 118; // meia lua no horizonte: uma metade para cada estado
    const meia = (lado, baixo) => `M${cx + lado * r} ${hz} A${r} ${baixo ? r * 1.7 : r} 0 0 ${(lado < 0) === !baixo ? 1 : 0} ${cx} ${hz + (baixo ? r * 1.7 : -r)} V${hz}Z`;
    const cenario = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "cenario", "aria-hidden": "true" },
      s("defs", {},
        s("radialGradient", { id: "halo-lua" }, s("stop", { offset: 0.5, "stop-color": "#ff86b0", "stop-opacity": 0.5 }), s("stop", { offset: 1, "stop-color": "#7a5cff", "stop-opacity": 0 })),
        s("linearGradient", { id: "chao-danca", x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: 0, "stop-color": "#1c0a26", "stop-opacity": 0.95 }), s("stop", { offset: 0.5, "stop-color": "#0c0412", "stop-opacity": 0.96 }), s("stop", { offset: 1, "stop-color": "#07020a", "stop-opacity": 0.6 })),
        s("linearGradient", { id: "borda-danca" }, [[0, 0], [0.12, 1], [0.88, 1], [1, 0]].map(([o, a]) => s("stop", { offset: o, "stop-color": "#fff", "stop-opacity": a }))),
        s("linearGradient", { id: "some-lua", x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: 0, "stop-color": "#fff" }), s("stop", { offset: 1, "stop-color": "#fff", "stop-opacity": 0 })),
        s("mask", { id: "m-chao" }, s("rect", { x: -40, y: hz, width: W + 80, height: H, fill: "url(#borda-danca)" })),
        s("mask", { id: "m-lua" }, s("rect", { x: 0, y: hz, width: W, height: r * 1.7, fill: "url(#some-lua)" }))),
      s("circle", { cx, cy: hz, r: r * 1.75, fill: "url(#halo-lua)", class: "lua-halo" }),
      s("g", { class: "lua" }, s("path", { d: meia(-1), fill: "url(#lua-a)" }), s("path", { d: meia(1), fill: "url(#lua-b)" })),
      s("g", { mask: "url(#m-chao)" },
        s("rect", { x: -40, y: hz, width: W + 80, height: H - hz + 40, fill: "url(#chao-danca)" }),
        s("g", { class: "lua-no-piso", mask: "url(#m-lua)" }, s("path", { d: meia(-1, true), fill: "url(#lua-a)" }), s("path", { d: meia(1, true), fill: "url(#lua-b)" })),
        s("path", { d: `M-40 ${hz} H${W + 40}`, class: "horizonte" })),
      s("g", { class: "fachos-palco" },
        s("path", { d: `M${meioA - 12} -40 h24 L${meioA + W * 0.2} ${H * 0.8} H${meioA - W * 0.2}Z`, fill: "url(#facho-rosa)" }),
        s("path", { d: `M${meioB - 12} -40 h24 L${meioB + W * 0.2} ${H * 0.8} H${meioB - W * 0.2}Z`, fill: "url(#facho-gelo)" })),
      s("ellipse", { cx: meioA, cy: H * 0.76, rx: W * 0.25, ry: H * 0.22, fill: "url(#poca-rosa)", class: "poca" }),
      s("ellipse", { cx: meioB, cy: H * 0.76, rx: W * 0.25, ry: H * 0.22, fill: "url(#poca-gelo)", class: "poca" }));
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: `marcacao ${largo ? "largo" : "estreito"}`, role: "img", "aria-label": "Palco visto de frente. Estado A à esquerda, estado B à direita. Quem cruza o centro troca de figurino." },
      s("rect", { width: W, height: H, fill: "transparent" }),
      s("path", { d: `M${cx} ${hz} V${H}`, class: "centro-chao" }),
      s("text", { x: meioA * (largo ? 0.62 : 0.9), y: 44, class: "estado" }, "Estado A"),
      s("text", { x: W - (W - meioB) * (largo ? 0.62 : 0.9), y: 44, class: "estado" }, "Estado B"),
      s("text", { x: meioA * (largo ? 0.62 : 0.9), y: 68, class: "estado-dica" }, "saia rosa, rasa"),
      s("text", { x: W - (W - meioB) * (largo ? 0.62 : 0.9), y: 68, class: "estado-dica" }, "vestido listrado"),
      s("text", { x: cx, y: hz - r * 0.5, class: "sentido" }, "A → B"),
      s("text", { x: cx, y: hz - r * 0.5 + (largo ? 28 : 22), class: "sentido" }, "B → A"));
    this.figuras = new Map();
    this.rastro = s("path", { class: "rastro" });
    this.reflexos = s("g", { class: "reflexos" });
    this.veus = s("g", { class: "veus" });
    svg.append(this.reflexos, this.rastro, this.veus);
    this.camada = s("g", {});
    for (const b of this.rot.quadros[0].elenco) {
      const a = figurinoA();
      const z = figurinoB();
      const corpo = s("g", { class: "corpo-svg" }, a, z);
      const halo = s("g", { class: "halo" }, s("ellipse", { cx: 0, cy: 2, rx: 42, ry: 15, fill: "url(#poca-ouro)" }), s("ellipse", { cx: 0, cy: 2, rx: 25, ry: 9, class: "halo-anel" }));
      const brilho = s("circle", { cx: 0, cy: -44, r: 10, class: "troca-brilho" });
      const g = s("g", { class: "bailarino", "data-id": b.id },
        s("ellipse", { cx: 0, cy: 2, rx: 30, ry: 11, class: "seguido-luz" }),
        s("ellipse", { cx: 0, cy: 2, rx: 17, ry: 5, class: "sombra" }), halo, corpo, brilho,
        s("rect", { x: -24, y: -100, width: 48, height: 128, class: "alvo-bailarino" }),
        s("circle", { cx: 0, cy: this.g === LARGO ? 16 : 20, r: 13, class: "numero-fundo" }),
        s("text", { x: 0, y: this.g === LARGO ? 22 : 26, class: "numero", "font-size": this.g === LARGO ? 18 : 17 }, b.id));
      const ra = figurinoA();
      const rz = figurinoB();
      const reflexo = s("g", {}, ra, rz);
      const veuA = s("path", { class: "veu veu-a" });
      const veuB = s("path", { class: "veu veu-b" });
      this.reflexos.append(reflexo);
      this.veus.append(veuA, veuB);
      this.figuras.set(b.id, { g, a, z, corpo, halo, brilho, ra, rz, reflexo, veuA, veuB });
      this.camada.append(g);
    }
    svg.append(this.camada);
    this.desenho.replaceChildren(cenario, svg);
    this.ordem = "";
    this.mostrar(this.t);
  }

  ponto([lado, i]) {
    const { xA, xB, y } = this.g;
    const xs = lado === "A" ? xA : xB;
    const col = i % xs.length;
    const lin = Math.floor(i / xs.length);
    const passo = this.g === LARGO ? (lin % 2 ? 26 : -22) : lin % 2 ? 10 : -10; // filas alternadas, para ninguém tapar ninguém
    return [lado === "A" ? xs[col] + passo : xs[xs.length - 1 - col] - passo, y[lin]];
  }

  /** Onde está e como está um bailarino no instante t. Não guarda nada: só calcula. */
  pose(id, t, reduzido) {
    if (this.mao?.id === id) {
      const u = Math.min(1, (performance.now() - (this.mao.virou ?? -1e9)) / 400);
      const virada = Math.min(1, (performance.now() - (this.mao.virou ?? -1e9)) / 700);
      return { x: this.mao.x, y: this.mao.y, estado: this.mao.lado, estadoFinal: this.mao.lado, virada, u: 0, giro: reduzido ? 1 : Math.max(0.06, Math.abs(Math.cos(Math.PI * (u < 0.5 ? 0.5 + u : u)))), salto: 10, halo: true, brilho: u < 1 ? u : 0, naMao: true };
    }
    const { marcas, passos } = this.rot;
    const n = marcas.length - 1;
    const c = Math.min(n, Math.floor(t / CICLO + 1e-9));
    const { cx, escala, sobe, desce } = this.g;
    {
      const p = c < n ? passos.find((q) => q.id === id && q.ciclo === c) : null;
      let [x, y] = this.ponto(marcas[c][id]);
      let estado = marcas[c][id][0];
      let giro = 1;
      let salto = 0;
      let halo = false;
      let brilho = 0;
      let anda = 0; // quanto da travessia já se fez
      if (p && t > c * CICLO + 0.02) {
        halo = true;
        const P0 = this.ponto(p.de);
        const P1 = this.ponto(p.para);
        const C = [cx, p.sentido === "ab" ? sobe + 40 : desce - 24];
        if (reduzido) {
          // três quadros parados: quem vai trocar, troca no centro, chegada
          if (t >= p.fim) { [x, y] = P1; estado = p.para[0]; }
          else if (t >= p.ini + 0.4) { x = C[0] + (p.ordem % 2 ? 26 : -26) * escala; y = C[1] + (p.sentido === "ab" ? 1 : -1) * Math.floor(p.ordem / 2) * 46; estado = p.para[0]; }
        } else {
          const u = Math.min(1, Math.max(0, (t - p.ini) / TRAVESSIA));
          anda = u;
          const e = suave(u);
          const k = [2 * C[0] - (P0[0] + P1[0]) / 2, 2 * C[1] - (P0[1] + P1[1]) / 2];
          x = (1 - e) ** 2 * P0[0] + 2 * e * (1 - e) * k[0] + e * e * P1[0];
          y = (1 - e) ** 2 * P0[1] + 2 * e * (1 - e) * k[1] + e * e * P1[1];
          if (u >= 0.5) estado = p.para[0];
          if (u > 0.36 && u < 0.64) giro = Math.max(0.06, Math.abs(Math.cos((Math.PI * (u - 0.36)) / 0.28)));
          brilho = u > 0.42 && u < 0.72 ? (u - 0.42) / 0.3 : 0;
          salto = u > 0 && u < 1 ? Math.abs(Math.sin(u * Math.PI * 5)) * 7 : 0;
        }
      }
      return { x, y, estado, giro, salto, halo, brilho, u: anda, sentido: p?.sentido, estadoFinal: p ? p.para[0] : estado };
    }
  }

  /** Acompanha um bailarino: luz própria e o caminho que ele fez até aqui. */
  seguir(id) {
    this.seguido = id;
    this.el.classList.toggle("seguindo", !!id);
    this.mostrar(this.t);
  }

  desenharRastro(t) {
    if (!this.seguido || t <= 0 || this.mao) { this.rastro.setAttribute("d", ""); return; }
    const reduzido = movimentoReduzido();
    const pts = [];
    for (let i = 0; i <= Math.ceil(t / 0.1); i++) {
      const { x, y } = this.pose(this.seguido, Math.min(t, i * 0.1), reduzido);
      const u = pts.at(-1);
      if (!u || Math.abs(u[0] - x) + Math.abs(u[1] - y) > 0.5) pts.push([x, y]);
    }
    this.rastro.setAttribute("d", `M${pts.map(([x, y]) => `${x.toFixed(1)} ${(y + 2).toFixed(1)}`).join(" L")}`);
  }

  /** Os véus: por onde o corpo passou há pouco, na cor do figurino daquele instante. */
  desenharVeus(id, f, t, voa) {
    const lados = { A: [], B: [] };
    if (voa) {
      const escala = this.g.escala;
      for (let j = 0; j <= 18; j++) {
        const q = this.pose(id, Math.max(0, t - j * 0.042), false);
        const x = q.x;
        const y = q.y - 50 * escala - q.salto * 0.5 + Math.sin(j * 0.62 - t * 7 + id) * j * 0.55 * escala;
        const meia = (1 - j / 18) ** 0.8 * (9 + 3 * Math.sin(j * 0.9 + t * 5)) * escala;
        lados[q.estado].push([x, y, meia]);
        const outro = q.estado === "A" ? "B" : "A";
        if (lados[outro].length && lados[q.estado].length === 1) lados[outro].push([x, y, meia]); // emenda as duas cores
      }
    }
    for (const [e, el] of [["A", f.veuA], ["B", f.veuB]]) {
      const p = lados[e];
      const anda = p.length > 1 && Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) > 5;
      el.setAttribute("d", anda ? `M${[...p.map(([x, y, m]) => `${x.toFixed(1)} ${(y - m).toFixed(1)}`), ...p.map(([x, y, m]) => `${x.toFixed(1)} ${(y + m).toFixed(1)}`).reverse()].join(" L")}Z` : "");
    }
  }

  mostrar(t) {
    this.t = t;
    if (!this.rot || !this.figuras) return;
    const { duracao } = this.rot;
    const reduzido = movimentoReduzido();
    const poses = [];
    this.vivas ??= new Map();
    this.desenharRastro(t);
    for (const [id, f] of this.figuras) {
      const q = this.pose(id, t, reduzido);
      this.vivas.set(id, q);
      const { x, y, estado, giro, salto, halo, brilho, naMao } = q;
      const escala = this.escalaEm(y);
      // quem espera respira no lugar; quem cruza salta
      const respiro = reduzido || halo || t <= 0 || t >= duracao ? 0 : Math.abs(Math.sin(t * 2.4 + id)) * 2.4;
      f.g.classList.toggle("seguido", this.seguido === id);
      atributos(f.brilho, { r: (8 + brilho * 38).toFixed(1), opacity: brilho ? (1 - brilho).toFixed(2) : 0 });
      f.g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${escala})`);
      f.corpo.setAttribute("transform", `translate(0 ${(-salto - respiro).toFixed(1)}) scale(${giro.toFixed(3)} 1)`);
      f.a.style.display = f.ra.style.display = estado === "A" ? "" : "none";
      f.z.style.display = f.rz.style.display = estado === "B" ? "" : "none";
      f.reflexo.setAttribute("transform", `translate(${x.toFixed(1)} ${(y + 4 + (salto + respiro) * escala).toFixed(1)}) scale(${(giro * escala).toFixed(3)} ${(-escala * 0.82).toFixed(3)})`);
      if (!this.baile.tela) this.desenharVeus(id, f, t, halo && !reduzido && !naMao);
      f.halo.style.display = halo && t < duracao ? "" : "none";
      poses.push([naMao ? 1e4 : y, id]);
    }
    poses.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const ordem = poses.map((q) => q[1]).join();
    if (ordem !== this.ordem) {
      this.ordem = ordem;
      poses.forEach(([, id]) => this.camada.append(this.figuras.get(id).g));
    }
    this.baile.pedir();
  }

  /** Conta o que está de fato no palco, por figurino. Serve para comparar com a previsão. */
  contarNoPalco() {
    let A = 0;
    let B = 0;
    for (const f of this.figuras.values()) f.a.style.display === "none" ? B++ : A++;
    return { A, B };
  }
}

/** Dois painéis independentes: quantos estão em cada estado, quantos trocam. */
export class Paineis {
  constructor() {
    this.q = h("div", { class: "grafico" });
    this.r = h("div", { class: "grafico" });
    this.el = h("div", { class: "paineis" },
      h("figure", {}, h("figcaption", {}, "Quantos estão em cada estado"), this.q),
      h("figure", {}, h("figcaption", {}, "Quantos trocam em cada ciclo"), this.r));
    this.chave = "";
  }

  mostrar(rot, t) {
    const feitos = Math.min(rot.ciclos.length, Math.floor(t / CICLO + 1e-6));
    const chave = `${feitos}|${JSON.stringify(rot.ciclos)}`;
    if (chave === this.chave) return;
    this.chave = chave;
    const n = rot.ciclos.length;
    const W = 360;
    const H = 168;
    const x = (i) => 26 + (i / n) * 262;
    const y = (v) => 134 - (v / 12) * 116;
    const fotos = rot.quadros.slice(0, feitos + 1).map((z) => z.contagem);
    const atual = fotos.at(-1);
    const caminho = (e) => "M" + fotos.map((f, i) => `${x(i)} ${y(f[e])}`).join(" L");
    const perto = Math.abs(y(atual.A) - y(atual.B)) < 18;
    this.q.replaceChildren(s("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Depois de ${feitos} ciclos: ${atual.A} em A e ${atual.B} em B, total 12.` },
      [0, 4, 8, 12].map((v) => [s("path", { d: `M26 ${y(v)} H288`, class: v ? "nivel" : "eixo" }), s("text", { x: 19, y: y(v) + 5, "text-anchor": "end" }, v)]),
      Array.from({ length: n + 1 }, (_, i) => s("text", { x: x(i), y: 156, "text-anchor": "middle" }, i === 0 ? "início" : i)),
      s("path", { d: caminho("A"), class: "linha-a" }),
      s("path", { d: caminho("B"), class: "linha-b" }),
      fotos.map((f, i) => [s("circle", { cx: x(i), cy: y(f.A), r: 6, class: "marca-a" }), s("path", { d: `M${x(i)} ${y(f.B) - 7} l7 12 h-14z`, class: "marca-b" })]),
      s("text", { x: x(feitos) + 13, y: y(atual.A) + (perto ? (atual.A >= atual.B ? -4 : 15) : 6), class: "forte rotulo-a" }, `A ${atual.A}`),
      s("text", { x: x(feitos) + 13, y: y(atual.B) + (perto ? (atual.A >= atual.B ? 15 : -4) : 6), class: "forte" }, `B ${atual.B}`)));

    const passo = 318 / n;
    const meio = 78;
    const maior = Math.max(4, ...rot.ciclos.flatMap((c) => [c.ab, c.ba]));
    const alt = (v) => (v / maior) * 50;
    this.r.replaceChildren(s("svg", {
      viewBox: `0 0 ${W} ${H}`, role: "img",
      "aria-label": feitos ? rot.ciclos.slice(0, feitos).map((c, i) => `Ciclo ${i + 1}: ${c.ab} de A para B, ${c.ba} de B para A`).join("; ") : "Nenhum ciclo completo ainda.",
    },
      s("path", { d: `M24 ${meio} H346`, class: "eixo" }),
      Array.from({ length: n }, (_, i) => {
        const cx = 34 + passo * (i + 0.5);
        const c = rot.ciclos[i];
        const l = 17;
        return [
          s("text", { x: cx, y: 162, "text-anchor": "middle" }, `${i + 1}`),
          i < feitos && [
            c.ab > 0 && s("path", { d: `M${cx - l} ${meio} V${meio - alt(c.ab) + 7} L${cx} ${meio - alt(c.ab) - 3} L${cx + l} ${meio - alt(c.ab) + 7} V${meio}Z`, class: "barra-ab" }),
            c.ba > 0 && s("path", { d: `M${cx - l} ${meio} V${meio + alt(c.ba) - 7} L${cx} ${meio + alt(c.ba) + 3} L${cx + l} ${meio + alt(c.ba) - 7} V${meio}Z`, class: "barra-ba" }),
            s("text", { x: cx + 26, y: meio - 8, "text-anchor": "middle", class: "forte rotulo-a" }, c.ab),
            s("text", { x: cx + 26, y: meio + 20, "text-anchor": "middle", class: "forte" }, c.ba),
          ],
        ];
      }),
      s("text", { x: 2, y: 14, class: "rotulo-a" }, "↑ A para B"),
      s("text", { x: 2, y: 144 }, "↓ B para A")));
  }
}

/** Fotografia sem números: só quantos há em cada figurino. */
export function fotografia({ A, B }, legenda) {
  return h("figure", { class: "fotografia" },
    s("svg", { viewBox: "0 0 324 66", role: "img", "aria-label": `${A} em A, ${B} em B` },
      Array.from({ length: A + B }, (_, i) => s("g", { transform: `translate(${14 + i * 27} 60) scale(.5)` }, i < A ? figurinoA() : figurinoB()))),
    h("figcaption", {}, legenda, `: ${A} A e ${B} B`));
}

/** Improviso: quem está em A e, embaixo, as passagens nos dois sentidos, em % do total. */
export function graficosImproviso(linhas, inicial) {
  const W = 420;
  const total = inicial.A + inicial.B;
  const pct = (v) => (100 * v) / total;
  const n = linhas.length;
  const x = (i) => 40 + (i / n) * (W - 52);
  const eixoX = [0, n / 4, n / 2, (3 * n) / 4, n].map((i) => s("text", { x: x(i), y: 152, "text-anchor": "middle" }, i === 0 ? "início" : Math.round(i)));
  const grade = (y, marcas) => marcas.map((v) => [s("path", { d: `M40 ${y(v)} H${W - 12}`, class: v ? "nivel" : "eixo" }), s("text", { x: 34, y: y(v) + 5, "text-anchor": "end" }, `${v}%`)]);
  const y1 = (v) => 130 - (v / 100) * 112;
  const serie = (pts, y) => "M" + pts.map(([i, v]) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" L");
  const q = s("svg", { viewBox: `0 0 ${W} 160`, class: "surge", role: "img", "aria-label": `Porcentagem em A: começa em ${num(pct(inicial.A), 0)}% e termina em ${num(pct(linhas.at(-1).A), 0)}%.` },
    grade(y1, [0, 50, 100]), eixoX,
    s("path", { d: serie([[0, pct(inicial.A)], ...linhas.map((l, i) => [i + 1, pct(l.A)])], y1), class: "linha-a" }));
  const alto = Math.max(6, Math.ceil(Math.max(...linhas.flatMap((l) => [pct(l.ab), pct(l.ba)])) / 4) * 4);
  const y2 = (v) => 130 - (v / alto) * 112;
  const r = s("svg", { viewBox: `0 0 ${W} 160`, class: "surge", role: "img", "aria-label": `Passagens por ciclo. No primeiro: ${num(pct(linhas[0].ab), 0)}% de A para B e ${num(pct(linhas[0].ba), 0)}% de B para A. No último: ${num(pct(linhas.at(-1).ab), 0)}% e ${num(pct(linhas.at(-1).ba), 0)}%.` },
    grade(y2, [0, alto / 2, alto].map((v) => Math.round(v * 10) / 10)), eixoX,
    s("path", { d: serie(linhas.map((l, i) => [i + 1, pct(l.ab)]), y2), class: "linha-a" }),
    s("path", { d: serie(linhas.map((l, i) => [i + 1, pct(l.ba)]), y2), class: "linha-b" }));
  return [q, r];
}
