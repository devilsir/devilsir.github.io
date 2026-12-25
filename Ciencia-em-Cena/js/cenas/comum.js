// Moldura compartilhada pelas salas: título, partes, rodapé, encerramento.

import { h, s, trocar } from "../nucleo/dom.js";
import { atos, anunciar, movimentoReduzido, pergunta as perguntaBase } from "../nucleo/acesso.js";
import { pref, definirPref } from "../nucleo/progresso.js";
import * as audio from "../nucleo/audio.js";
import { chuvaDePapel } from "./luz.js";

const PROXIMA = {
  partitura: ["danca", "Dança do Equilíbrio"],
  danca: ["teatro", "As Testemunhas do Frio"],
  teatro: ["partitura", "Partitura da Reação"],
};

/**
 * Monta a sala com palco fixo e painel que muda a cada parte.
 * partes: [{ id, nome, montar(painel) }]
 */
export function moldura(raiz, ctx, { nome, titulo, pergunta, partes, palco, aoTrocar, atalhos = {} }) {
  const painel = h("div", { class: "painel" });
  const navLugar = h("div", {});
  const ids = partes.map((p) => p.id);
  let atual = ids.includes(ctx.parte) ? ctx.parte : ids.includes(ctx.sala.ler().parte) ? ctx.sala.ler().parte : ids[0];
  const completas = () => (Array.isArray(ctx.sala.ler().completas) ? ctx.sala.ler().completas : []);

  // Tudo que a pessoa faz passa por gravar; é aí que o guia confere se o passo foi cumprido.
  let pintarGuia = () => {};
  const gravar = ctx.sala.gravar;
  ctx.sala.gravar = (m) => {
    gravar(m);
    if (pref().ultima !== nome) definirPref({ ultima: nome });
    pintarGuia();
  };

  /** Guia da parte: mostra só o passo de agora. passos: [{ t, ok: (estado) => boolean }] */
  function guia(passos) {
    const id = atual;
    const el = h("div", { class: "guia", role: "status" });
    let antes = null;
    pintarGuia = () => {
      const feitos = passos.map((x) => !!x.ok(ctx.sala.ler()));
      if (feitos.join() === antes) return;
      const avancou = antes !== null;
      antes = feitos.join();
      const i = feitos.indexOf(false);
      trocar(el,
        h("span", { class: "guia-luzes", "aria-hidden": "true" }, feitos.map((v, j) => h("i", { class: v ? "feito" : j === i ? "agora" : null }))),
        h("p", { class: avancou ? "novo" : null },
          h("strong", {}, i < 0 ? "Parte completa. " : `Passo ${i + 1} de ${passos.length}. `),
          i < 0 ? "Siga em frente ou continue explorando." : passos[i].t));
      el.classList.toggle("completa", i < 0);
      // uma coisa por vez: o que é de um passo adiante espera a vez dele
      const vez = i < 0 ? 99 : Math.max(i + 1, feitos.lastIndexOf(true) + 2); // quem pulou um passo não fica preso nele
      queueMicrotask(() => painel.querySelectorAll("[data-passo]").forEach((x) => { x.hidden = Number(x.dataset.passo) > vez; }));
      if (i < 0 && !completas().includes(id)) {
        gravar({ completas: [...completas(), id] });
        const b = navLugar.querySelector(`[data-parte="${id}"]`);
        b?.classList.add("feita", "acendeu");
        b?.append(h("span", { class: "so-leitor" }, " (completa)"));
      }
    };
    pintarGuia();
    return el;
  }

  function abrir(id, foco = true) {
    atual = id;
    pintarGuia = () => {};
    if (ctx.parte && id !== ctx.parte) { // saiu da parte do link de aula: o endereço deixa de prender a pessoa nela
      ctx.parte = null;
      history.replaceState(null, "", `#/${nome}`);
    }
    if (id !== ids[0] || ctx.sala.ler().iniciada) ctx.sala.gravar({ parte: id }); // só abrir a porta não conta como começar
    trocar(navLugar, atos(partes, id, abrir, completas()));
    painel.replaceChildren();
    aoTrocar?.(id);
    partes.find((p) => p.id === id).montar(painel);
    if (foco) {
      const t = painel.querySelector("h2");
      t?.setAttribute("tabindex", "-1");
      t?.focus({ preventScroll: true });
      const topo = navLugar.getBoundingClientRect().top;
      if (topo < 0) navLugar.scrollIntoView({ block: "start" });
      anunciar(partes.find((p) => p.id === id).nome);
    }
  }

  const proxima = () => {
    const i = ids.indexOf(atual);
    return i < ids.length - 1
      ? h("button", { type: "button", class: "botao", onClick: () => abrir(ids[i + 1]) }, `Seguir: ${partes[i + 1].nome}`)
      : null;
  };

  // Tela cheia do palco, para projetar em aula. Some onde o navegador não permite.
  const coluna = h("div", { class: "palco-coluna" }, palco);
  const alternarTela = () => (document.fullscreenElement ? document.exitFullscreen() : coluna.requestFullscreen())?.catch?.(() => {});
  const cheia = document.fullscreenEnabled ? h("button", { type: "button", class: "icone tela-cheia", onClick: alternarTela }) : null;
  const pintarTela = () => {
    if (!cheia) return;
    const dentro = !!document.fullscreenElement;
    trocar(cheia, desenhoIcone(dentro ? "encolher" : "expandir"), h("span", { class: "so-leitor" }, dentro ? "Sair da tela cheia" : "Palco em tela cheia"));
    cheia.title = dentro ? "Sair da tela cheia (F)" : "Tela cheia (F)";
  };
  if (cheia) (palco.querySelector(".barra-icones") ?? coluna).append(cheia);
  pintarTela();
  document.addEventListener("fullscreenchange", pintarTela);

  raiz.append(h("article", { class: `sala sala-${nome}` },
    h("div", { class: "sala-cabeca" },
      h("header", { class: "sala-topo" },
        h("h1", {}, titulo),
        h("p", { class: "sala-pergunta" }, pergunta)),
      navLugar),
    h("div", { class: "sala-corpo" }, coluna, painel),
    rodapeSala(nome, ctx)));

  // Só age quando o foco não está num controle que já usa a tecla.
  const tecla = (e) => {
    if (!pref().atalhos || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    if (e.target.closest?.("button, a, input, select, textarea, summary, [role=slider], .ajustes")) return;
    const k = e.key.toLowerCase();
    const n = Number(k);
    if (k === " " && atalhos.tocar) atalhos.tocar();
    else if (k === "r" && atalhos.inicio) atalhos.inicio();
    else if (k === "m" && coluna.querySelector(".som")) coluna.querySelector(".som").click();
    else if (k === "f" && cheia) alternarTela();
    else if (n >= 1 && n <= ids.length) abrir(ids[n - 1]);
    else return;
    e.preventDefault();
  };
  document.addEventListener("keydown", tecla);

  return {
    abrir, proxima, painel, guia, iniciar: () => abrir(atual, false), atual: () => atual,
    destruir() {
      document.removeEventListener("keydown", tecla);
      document.removeEventListener("fullscreenchange", pintarTela);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    },
  };
}

function rodapeSala(nome, ctx) {
  const lugar = h("div", { class: "fila" });
  const normal = () => trocar(lugar, h("button", { type: "button", class: "ligacao", onClick: confirmar }, "Reiniciar esta sala"));
  function confirmar() {
    trocar(lugar,
      h("span", {}, "Apagar só o que você fez nesta sala?"),
      h("button", { type: "button", class: "botao", onClick: async () => { ctx.sala.reiniciar(); await ctx.renderizar(); anunciar("Sala reiniciada."); } }, "Apagar e recomeçar"),
      h("button", { type: "button", class: "botao-2", onClick: () => { normal(); lugar.querySelector("button").focus(); } }, "Cancelar"));
    lugar.querySelector("button").focus();
  }
  normal();
  return h("footer", { class: "sala-rodape" },
    h("a", { class: "ligacao", href: "#/" }, "Voltar ao foyer"),
    lugar);
}

/** Encerramento: a pessoa fecha a sala quando quiser; nada é corrigido por máquina. */
export function encerramento({ nome, ctx, conclusao, pronto }) {
  const lugar = h("div", { class: "encerramento", role: "status" });
  const [rota, titulo] = PROXIMA[nome];
  const mostrar = () => {
    const feita = ctx.sala.ler().concluida;
    trocar(lugar,
      feita
        ? [
          h("p", { class: "encerrada" }, "Sala concluída. Suas respostas estão no caderno."),
          h("div", { class: "fila" },
            h("a", { class: "botao", href: `#/${rota}` }, `Ir para ${titulo}`),
            h("a", { class: "ligacao", href: "#/caderno" }, "Abrir o caderno"),
            h("a", { class: "ligacao", href: "#/epilogo" }, "Epílogo")),
        ]
        : h("button", {
          type: "button", class: "botao",
          onClick: () => {
            ctx.sala.gravar({ concluida: true, ...pronto?.() });
            ctx.atualizarTopo();
            audio.ativar();
            audio.aplaudir(3.4, 0.7);
            chuvaDePapel();
            mostrar();
            lugar.querySelector("a").focus();
          },
        }, "Concluir a sala"));
  };
  mostrar();
  return h("div", {},
    h("details", { class: "dobra" }, h("summary", {}, "Comparar com uma conclusão possível"), conclusao),
    lugar);
}

/** Marca um bloco do painel: só aparece quando a pessoa chega ao passo n da parte. 9 = depois de todos. */
export const passo = (n, el) => { el.dataset.passo = n; return el; };

/** Botão de som junto da cena; espelha o ajuste geral. */
export function botaoSom(ctx) {
  const b = h("button", { type: "button", class: "icone som" });
  const pintar = () => {
    trocar(b, desenhoIcone(pref().mudo ? "mudo" : "som"), h("span", { class: "so-leitor" }, pref().mudo ? "Som desligado" : "Som ligado"));
    b.title = pref().mudo ? "Ligar o som (M)" : "Desligar o som (M)";
    b.setAttribute("aria-pressed", String(!pref().mudo));
  };
  b.addEventListener("click", () => {
    definirPref({ mudo: !pref().mudo });
    audio.ativar();
    audio.atualizarVolume();
    if (pref().mudo) audio.pararTudo();
    ctx.atualizarTopo();
    pintar();
  });
  ctx.aoAjustar((o) => o === "som" && pintar());
  pintar();
  return b;
}

const ICONES = {
  tocar: "M8 5 L19 12 L8 19Z",
  pausar: "M7 5 H10.5 V19 H7Z M13.5 5 H17 V19 H13.5Z",
  som: "M4 9.5 H7.5 L12 5.5 V18.5 L7.5 14.5 H4Z M14.6 8.6 A5 5 0 0 1 14.6 15.4 L13.7 14.3 A3.4 3.4 0 0 0 13.7 9.7Z M17 6.2 A8.4 8.4 0 0 1 17 17.8 L16 16.7 A6.8 6.8 0 0 0 16 7.3Z",
  mudo: "M4 9.5 H7.5 L12 5.5 V18.5 L7.5 14.5 H4Z M14.5 9.2 L15.6 8.1 L17.6 10.1 L19.6 8.1 L20.7 9.2 L18.7 11.2 L20.7 13.2 L19.6 14.3 L17.6 12.3 L15.6 14.3 L14.5 13.2 L16.5 11.2Z",
  expandir: "M4 4 H10 V6 H6 V10 H4Z M14 4 H20 V10 H18 V6 H14Z M4 14 H6 V18 H10 V20 H4Z M18 14 H20 V20 H14 V18 H18Z",
  encolher: "M8 4 H10 V10 H4 V8 H8Z M14 4 H16 V8 H20 V10 H14Z M4 14 H10 V20 H8 V16 H4Z M14 14 H20 V16 H16 V20 H14Z",
};
const desenhoIcone = (nome) => s("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false" }, s("path", { d: ICONES[nome] }));

/** O único botão sempre à vista do palco. O palco inteiro faz o mesmo quando recebe um toque. */
export function botaoTocar(aoClicar) {
  const b = h("button", { type: "button", class: "tocar", onClick: aoClicar });
  return { el: b, pintar(tocando) { trocar(b, desenhoIcone(tocando ? "pausar" : "tocar"), h("span", { class: "so-leitor" }, tocando ? "Pausar" : "Tocar")); b.title = tocando ? "Pausar (Espaço)" : "Tocar (Espaço)"; } };
}

/** Barra fina do palco: tocar, régua e ícones. O resto mora em "Mais opções". */
export function barraDoPalco(rotulo, ctx, { tocar, regua, mais }) {
  return h("div", { class: "controles", role: "group", "aria-label": rotulo },
    h("div", { class: "barra" }, tocar, regua, h("div", { class: "barra-icones" }, botaoSom(ctx))),
    h("details", { class: "mais-opcoes" }, h("summary", {}, "Mais opções"), h("div", { class: "fila" }, mais)));
}

/** Dica de gesto sobre o palco. Ensina uma coisa por vez e some quando a pessoa a faz. */
export function dicaDeGesto(ctx) {
  const el = h("p", { class: "gesto-dica" });
  let fila = [];
  const feitos = () => { const g = ctx.sala.ler().gestos; return Array.isArray(g) ? g : []; };
  const pintar = () => {
    const d = fila.find(([chave]) => !feitos().includes(chave));
    el.hidden = !d;
    if (d) trocar(el, h("i", { class: `gesto gesto-${d[2]}`, "aria-hidden": "true" }), h("span", {}, d[1]));
  };
  return {
    el,
    /** lista: [[chave, texto, "toque" | "arraste" | "segure"]] */
    ensinar(lista) { fila = lista; pintar(); },
    cumprir(chave) { if (!feitos().includes(chave)) { ctx.sala.gravar({ gestos: [...feitos(), chave] }); pintar(); } },
  };
}

/** Grupo de botões de escolha única. */
export function seletor(rotulo, itens, valor, aoMudar) {
  const g = h("div", { class: "seletor", role: "group", "aria-label": rotulo });
  const pintar = (v) => [...g.children].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(v))));
  g.append(...itens.map(([v, t]) => h("button", { type: "button", class: "botao-2", "data-v": v, onClick: () => { pintar(v); aoMudar(v); } }, t)));
  pintar(valor);
  g.pintar = pintar;
  return g;
}

/** Régua do tempo: mostra a posição e deixa ir a qualquer instante. */
export function reguaDoTempo({ rotulo, fim, marcas, dizer, aoIr, passo = 0.1 }) {
  const r = h("input", { type: "range", class: "regua", min: 0, max: fim, step: passo, valor: 0, "aria-label": rotulo, onInput: (e) => aoIr(Number(e.target.value)) });
  const pintar = (t) => {
    r.value = t;
    r.style.setProperty("--p", `${((100 * t) / fim).toFixed(2)}%`);
    r.setAttribute("aria-valuetext", dizer(t));
  };
  pintar(0);
  return { el: h("div", { class: "regua-caixa" }, r, marcas && h("div", { class: "regua-marcas", "aria-hidden": "true" }, marcas.map((m) => h("span", {}, m)))), pintar };
}

/** Pergunta de transferência: a mesma ideia numa situação que não está na sala. */
export const levarParaFora = (ctx, p) => h("div", { class: "fora" },
  h("h3", {}, "Fora do teatro"),
  perguntaBase({ ...p, valor: ctx.sala.ler().fora, aoEscolher: (v) => ctx.sala.gravar({ fora: v }) }));

/**
 * Enquanto a cena corre, a casa escurece, o painel sai e o palco avança até tomar a tela.
 * É só uma lente (transform): nada muda de lugar na página, e tudo volta quando a cena para.
 */
export function emCena(v) {
  const corpo = document.body.classList;
  corpo.toggle("em-cena", v);
  const c = document.querySelector(".palco-coluna");
  const teclado = document.querySelector(".painel :focus-visible, .mais-opcoes :focus-visible"); // quem navega por teclado não perde o painel
  const avanca = !!(v && c && window.innerWidth > 900 && !movimentoReduzido() && !document.fullscreenElement && !teclado);
  if (avanca && corpo.contains("ampliado")) return;
  corpo.toggle("ampliado", avanca);
  if (!c) return;
  if (!avanca) { c.style.transform = ""; return; }
  const b = c.getBoundingClientRect();
  // vai até o último elemento que faz parte da cena; o resto do palco são anotações
  const ultimo = c.querySelector("[data-fim-da-cena]") ?? c.firstElementChild;
  const alto = ultimo.getBoundingClientRect().bottom - b.top;
  const folga = window.innerHeight * 0.045;
  const k = Math.max(0.8, Math.min(1.5, (window.innerWidth - 60) / c.offsetWidth, (window.innerHeight - 2 * folga) / alto));
  const cima = Math.max(folga, (window.innerHeight - alto * k) / 2);
  const w = document.documentElement.clientWidth;
  c.style.transform = `translate(${(w / 2 - b.left - c.offsetWidth / 2).toFixed(1)}px, ${(cima - b.top).toFixed(1)}px) scale(${k.toFixed(3)})`;
}

/** Laço de animação que só vive enquanto algo se move. */
export function laco(quadro) {
  let id = 0;
  const girar = () => { id = quadro() ? requestAnimationFrame(girar) : 0; };
  return {
    ligar() { if (!id) id = requestAnimationFrame(girar); },
    desligar() { cancelAnimationFrame(id); id = 0; },
  };
}
